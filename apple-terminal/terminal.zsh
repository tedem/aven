# Aven for zsh: prompt, welcome line, and shortcuts. Sourced by the last line of ~/.zshrc.
# Runs in Apple Terminal only; other terminals are left alone.
[[ -o interactive && $TERM_PROGRAM == Apple_Terminal && $TERM != dumb ]] || return 0

zmodload zsh/datetime
autoload -Uz add-zsh-hook

typeset -g _aven_root=${${(%):-%x}:A:h}

# --- Language -----------------------------------------------------------------
# Turkish when the shell's locale is Turkish, English otherwise.

typeset -gA _aven_text
typeset -g _aven_lang=en
if [[ ${LC_ALL:-${LC_MESSAGES:-$LANG}} == tr* ]]; then
  _aven_lang=tr
  _aven_text=(
    second sn minute dk ahead ileride behind geride
    no_upstream 'uzak dal yok' clean 'değişiklik yok'
    now 'şimdi' ago_minute ' dk' ago_hour ' saat' ago_day ' gün' ago_week ' hafta' ago_month ' ay' ago_year ' yıl'
    usage 'Kullanım: gl [sayı]' not_found 'Proje bulunamadı:' ambiguous 'Birden fazla proje eşleşti:'
  )
else
  _aven_text=(
    second s minute m ahead ahead behind behind
    no_upstream 'no upstream' clean 'no changes'
    now now ago_minute m ago_hour h ago_day d ago_week w ago_month mo ago_year y
    usage 'Usage: gl [count]' not_found 'No such project:' ambiguous 'More than one project matches:'
  )
fi

# --- Light and dark -----------------------------------------------------------
# The aven helper switches profiles as soon as macOS does. If it isn't running,
# the check below switches at the next prompt. Nothing happens when the default
# profile isn't an Aven one.

typeset -g _aven_mode=''

_aven_apply() { /usr/bin/osascript $_aven_root/apply.applescript "$1" }

# Started from a subshell so it can leave this tab; a second copy exits by itself.
[[ -x $_aven_root/aven ]] && ( $_aven_root/aven </dev/null &>/dev/null & )

_aven_sync_mode() {
  local mode='Aven Light' current
  [[ $(/usr/bin/defaults read -g AppleInterfaceStyle 2>/dev/null) == Dark ]] && mode='Aven Dark'
  [[ $mode == $_aven_mode ]] && return
  _aven_mode=$mode

  current=$(/usr/bin/plutil -extract 'Default Window Settings' raw -o - - \
    < <(/usr/bin/defaults export com.apple.Terminal -) 2>/dev/null)
  if [[ $current == 'Aven '(Light|Dark) && $current != $mode ]]; then
    _aven_apply $mode &>/dev/null &!
  fi
}

# --- Prompt -------------------------------------------------------------------
# folder branch ±changes ❯                 exit code and duration, only when needed
# Colors come from the profile's palette; "cyan" holds the aqua accent.

typeset -gF _aven_started=0
typeset -gi _aven_cleared=0

# Puts "branch|number of changed files" in REPLY; empty outside a repository.
_aven_git() {
  REPLY=''
  local out line branch='' oid=''
  local -i changed=0
  out=$(command git --no-optional-locks status --porcelain=v2 --branch 2>/dev/null) || return 0
  for line in ${(f)out}; do
    case $line in
      '# branch.head '*) branch=${line#\# branch.head } ;;
      '# branch.oid '*)  oid=${line#\# branch.oid } ;;
      '#'*) ;;
      *) (( changed += 1 )) ;;
    esac
  done
  [[ $branch == '(detached)' ]] && branch=${oid[1,7]}
  REPLY="$branch|$changed"
}

_aven_preexec() {
  _aven_started=$EPOCHREALTIME
  [[ ${1//[[:space:]]/} == (clear|reset) ]] && _aven_cleared=1 || _aven_cleared=0
}

_aven_precmd() {
  local -i code=$? seconds
  local -F took=0
  local REPLY right='' duration arrow=cyan

  if (( _aven_started )); then
    (( took = EPOCHREALTIME - _aven_started, seconds = took ))
    # A blank line separates commands, except on a freshly cleared screen.
    (( _aven_cleared )) || print
  else
    # Empty Enter: Don't repeat the previous command's error.
    code=0
  fi
  _aven_started=0
  _aven_sync_mode

  if (( code )); then
    arrow=9
    right="%F{9}✗ $code%f"
  fi
  if (( took >= 2 )); then
    if (( took >= 60 )); then
      duration="$(( seconds / 60 ))$_aven_text[minute] $(( seconds % 60 ))$_aven_text[second]"
    else
      printf -v duration '%.1f%s' $took $_aven_text[second]
    fi
    right+="${right:+  }%F{8}$duration%f"
  fi

  # The branch goes through psvar, so a % or $ in its name is never expanded.
  _aven_git
  psvar=("${REPLY%|*}" "${REPLY##*|}")
  PROMPT='%B%F{cyan}%1~%f%b '
  [[ -n $psvar[1] ]] && PROMPT+='%F{12}%1v%f '
  (( psvar[2] )) && PROMPT+='%F{11}±%2v%f '
  PROMPT+="%F{$arrow}❯%f "
  RPROMPT=$right
}

PROMPT2="%F{8}...%f "

# Runs before other precmd hooks can change $?.
add-zsh-hook preexec _aven_preexec
precmd_functions=(_aven_precmd ${precmd_functions:#_aven_precmd})

# --- File list ----------------------------------------------------------------

export CLICOLOR=1
alias ls='ls -Gp'

# --- Git shortcuts ------------------------------------------------------------

# gs: branch, distance from upstream, and changed files.
function gs {
  local branch upstream changes
  local -a counts
  command git rev-parse --is-inside-work-tree >/dev/null || return
  branch=$(command git symbolic-ref --quiet --short HEAD) ||
    branch=$(command git rev-parse --short HEAD)
  if upstream=$(command git rev-parse --abbrev-ref '@{upstream}' 2>/dev/null); then
    counts=($(command git rev-list --left-right --count 'HEAD...@{upstream}'))
    (( counts[1] )) && upstream+=" · ${counts[1]} $_aven_text[ahead]"
    (( counts[2] )) && upstream+=" · ${counts[2]} $_aven_text[behind]"
  else
    upstream=$_aven_text[no_upstream]
  fi
  print -r -- $'\e[94m'"$branch"$'\e[0m  \e[90m'"$upstream"$'\e[0m'

  changes=$(command git -c color.status.added=brightgreen -c color.status.changed=brightyellow \
    -c color.status.untracked=brightblack -c color.status=always status --short "$@") || return
  print -r -- "${changes:-$_aven_text[clean]}"
}

# gl [count]: latest commits, one line each. 20 by default.
function gl {
  local limit=${1:-20} log line hash refs subject age tail
  local -a lines fields ages
  local -i room seconds width=0 i
  if [[ $limit != <1-> ]]; then
    print -u2 -r -- $_aven_text[usage]
    return 1
  fi
  log=$(command git log -$limit --format='%h%x1f%ct%x1f%D%x1f%s') || return
  lines=(${(f)log})

  # The times first: They stand in a column of their own, as wide as the longest.
  for line in $lines; do
    fields=("${(@ps:\x1f:)line}")
    (( seconds = EPOCHSECONDS - fields[2] ))
    if   (( seconds < 60 ));       then age=$_aven_text[now]
    elif (( seconds < 3600 ));     then age="$(( seconds / 60 ))$_aven_text[ago_minute]"
    elif (( seconds < 86400 ));    then age="$(( seconds / 3600 ))$_aven_text[ago_hour]"
    elif (( seconds < 604800 ));   then age="$(( seconds / 86400 ))$_aven_text[ago_day]"
    elif (( seconds < 2592000 ));  then age="$(( seconds / 604800 ))$_aven_text[ago_week]"
    elif (( seconds < 31536000 )); then age="$(( seconds / 2592000 ))$_aven_text[ago_month]"
    else age="$(( seconds / 31536000 ))$_aven_text[ago_year]"
    fi
    ages+=("$age")
    (( ${#age} > width )) && width=${#age}
  done

  for (( i = 1; i <= $#lines; i++ )); do
    fields=("${(@ps:\x1f:)lines[i]}")
    hash=$fields[1] refs=${fields[3]#HEAD -> } subject=${(V)fields[4]} age=${(l:width:)ages[i]}
    # Shorten long subjects so every commit stays on one line.
    (( room = COLUMNS - ${#hash} - ${#age} - ${#refs} - 6 ))
    (( room >= 20 && ${(m)#subject} > room )) && subject="${subject[1,room-3]}..."
    tail=''
    [[ -n $refs ]] && tail=$'  \e[36m'"$refs"$'\e[0m'
    print -r -- $'\e[93m'"$hash"$'\e[0m  \e[90m'"$age"$'\e[0m  '"$subject$tail"
  done
}

# --- Jump to a project --------------------------------------------------------

# p name: go to a project in $AVEN_PROJECTS (~/Code by default). Part of the name is enough.
function p {
  setopt local_options extended_glob
  local root=${AVEN_PROJECTS:-$HOME/Code} name=${1%/}
  local -a found
  if [[ -z $name || -d $root/$name ]]; then
    cd -- $root/$name
    return
  fi
  found=($root/(#i)$name*(N-/:t))
  (( $#found )) || found=($root/(#i)*$name*(N-/:t))
  case $#found in
    0) print -u2 -r -- "$_aven_text[not_found] $name"; return 1 ;;
    1) cd -- $root/$found[1] ;;
    *) print -r -- $_aven_text[ambiguous]; print -rC1 -- "  "$^found; return 1 ;;
  esac
}

# Tab completion. -i skips folders that others can write to, without asking.
if (( ! $+functions[compdef] )); then
  autoload -Uz compinit
  compinit -i
fi
_aven_p() { _path_files -W ${AVEN_PROJECTS:-$HOME/Code} -/ }
compdef _aven_p p
zstyle ':completion:*:*:p:*' matcher-list 'm:{a-zA-Z}={A-Za-z}'
zstyle ':completion:*:*:p:*' menu select

# --- History search -----------------------------------------------------------
# Up and Down walk through commands that start with what is already typed.

autoload -Uz up-line-or-beginning-search down-line-or-beginning-search
zle -N up-line-or-beginning-search
zle -N down-line-or-beginning-search
bindkey '^[[A' up-line-or-beginning-search
bindkey '^[OA' up-line-or-beginning-search
bindkey '^[[B' down-line-or-beginning-search
bindkey '^[OB' down-line-or-beginning-search

# --- Welcome line -------------------------------------------------------------
# Five aqua tones, your name, and the date. The tones are drawn as filled cells.

_aven_welcome() {
  local -a tones days months
  local tone bar='' day month weekday date
  source $_aven_root/tones.zsh
  if [[ $COLORTERM != (truecolor|24bit) ]]; then
    [[ $_aven_mode == 'Aven Dark' ]] && tones=(116 73 66 23 236) || tones=(29 36 79 116 194)
    tones=(5\;$^tones)
  fi
  for tone in $tones; do
    bar+=$'\e[48;'"${tone}m  "
  done

  strftime -s day '%d' $EPOCHSECONDS
  strftime -s month '%m' $EPOCHSECONDS
  strftime -s weekday '%u' $EPOCHSECONDS
  if [[ $_aven_lang == tr ]]; then
    days=(Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi Pazar)
    months=(Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık)
    date="$(( 10#$day )) ${months[10#$month]} ${days[weekday]}"
  else
    days=(Monday Tuesday Wednesday Thursday Friday Saturday Sunday)
    months=(January February March April May June July August September October November December)
    date="${days[weekday]}, ${months[10#$month]} $(( 10#$day ))"
  fi
  print -r -- "$bar"$'\e[0m  \e[1m'"$USER"$'\e[0m  \e[90m'"$date"$'\e[0m'
  print
}
if (( SHLVL == 1 )); then
  _aven_sync_mode
  _aven_welcome
fi

# --- Plugins ------------------------------------------------------------------
# Syntax highlighting has to load last.

ZSH_AUTOSUGGEST_HIGHLIGHT_STYLE='fg=8'
() {
  local root=${HOMEBREW_PREFIX:-/opt/homebrew}/share plugin
  for plugin in zsh-autosuggestions zsh-syntax-highlighting; do
    [[ -r $root/$plugin/$plugin.zsh ]] && source $root/$plugin/$plugin.zsh
  done
}
if (( ${+ZSH_HIGHLIGHT_STYLES} )); then
  ZSH_HIGHLIGHT_STYLES[unknown-token]='fg=9'
  ZSH_HIGHLIGHT_STYLES[path]='none'
  ZSH_HIGHLIGHT_STYLES[precommand]='fg=10'
fi

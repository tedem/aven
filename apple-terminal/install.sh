#!/bin/bash
# Installs Aven for Apple Terminal. Safe to run again.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROFILE="Aven Light"
[[ "$(defaults read -g AppleInterfaceStyle 2>/dev/null)" == Dark ]] && PROFILE="Aven Dark"
ZSHRC="$HOME/.zshrc"
LINE="[[ -r \"$ROOT/terminal.zsh\" ]] && source \"$ROOT/terminal.zsh\""
DOMAIN="com.apple.Terminal"
BACKUP="$ROOT/../backup"

command -v brew >/dev/null || { echo "Homebrew is required: https://brew.sh" >&2; exit 1; }

has_profile() {
  defaults export "$DOMAIN" - | plutil -extract "Window Settings.$1" xml1 -o /dev/null - >/dev/null 2>&1
}

# Writing defaults is not enough while Terminal is open; tell the running app too.
set_default() {
  defaults write com.apple.Terminal "Default Window Settings" -string "$1"
  defaults write com.apple.Terminal "Startup Window Settings" -string "$1"
  # -a finds Terminal even when this script runs inside it.
  pgrep -axq Terminal || return 0
  osascript - "$1" <<'APPLESCRIPT' >/dev/null || echo "Quit and reopen Terminal to finish" >&2
on run {wantedName}
  tell application "Terminal"
    set default settings to settings set wantedName
    set startup settings to settings set wantedName
  end tell
end run
APPLESCRIPT
}

for plugin in zsh-autosuggestions zsh-syntax-highlighting; do
  brew list --formula "$plugin" >/dev/null 2>&1 || brew install "$plugin"
done

if ! xcode-select -p >/dev/null 2>&1; then
  echo "Command Line Tools not found: light and dark will switch at the next prompt" >&2
elif [[ ! -x "$ROOT/aven" || "$ROOT/aven.swift" -nt "$ROOT/aven" ]]; then
  swiftc -O "$ROOT/aven.swift" -o "$ROOT/aven"
  pkill -x aven || true
fi

mkdir -p "$BACKUP"
touch "$ZSHRC"
if grep -qxF "$LINE" "$ZSHRC"; then
  echo ".zshrc is already set up"
else
  saved="$BACKUP/zshrc-$(date +%Y%m%d-%H%M%S)"
  cp -p "$ZSHRC" "$saved"
  # Do not glue the new line to a last line without a newline.
  [[ -s "$ZSHRC" && -n "$(tail -c 1 "$ZSHRC")" ]] && echo >> "$ZSHRC"
  printf '%s\n' "$LINE" >> "$ZSHRC"
  echo ".zshrc updated, backup: $saved"
fi

for name in "Aven Dark" "Aven Light"; do
  has_profile "$name" && continue
  open -g -a Terminal "$ROOT/$name.terminal"
  for _ in {1..50}; do
    has_profile "$name" && break
    sleep 0.2
  done
  has_profile "$name" || { echo "Could not import the Terminal profile: $name" >&2; exit 1; }
done

previous="$(defaults read "$DOMAIN" "Default Window Settings" 2>/dev/null || echo Basic)"
# Keep only the profile from before the first install; uninstall.sh returns to it.
if [[ ! -f "$BACKUP/profile" ]]; then
  printf '%s\n' "$previous" > "$BACKUP/profile"
fi
set_default "$PROFILE"
echo "Default profile: $PROFILE"

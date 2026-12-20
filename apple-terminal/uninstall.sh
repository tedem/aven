#!/bin/bash
# Removes the ~/.zshrc line and returns to the previous Terminal profile.
# Leaves the Homebrew plugins and the imported Aven profiles in place.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ZSHRC="$HOME/.zshrc"
BACKUP="$ROOT/../backup"
LINE="[[ -r \"$ROOT/terminal.zsh\" ]] && source \"$ROOT/terminal.zsh\""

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

pkill -x aven || true

if grep -qxF "$LINE" "$ZSHRC"; then
  rest="$(mktemp)"
  grep -vxF "$LINE" "$ZSHRC" > "$rest" || true
  cat "$rest" > "$ZSHRC"
  rm "$rest"
  echo ".zshrc line removed"
fi

if [[ -f "$BACKUP/profile" ]]; then
  previous="$(cat "$BACKUP/profile")"
  set_default "$previous"
  echo "Default profile: $previous"
fi

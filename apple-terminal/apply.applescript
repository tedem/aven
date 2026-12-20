-- Moves every Aven tab and the default profile to the given profile.
-- Does nothing when the default profile is not an Aven one.
on run {wantedName}
  tell application "Terminal"
    if name of default settings is not in {"Aven Light", "Aven Dark"} then return
    set wantedSet to settings set wantedName
    set default settings to wantedSet
    set startup settings to wantedSet
    repeat with w in windows
      try
        repeat with t in tabs of w
          if name of current settings of t is in {"Aven Light", "Aven Dark"} then
            set current settings of t to wantedSet
          end if
        end repeat
      end try
    end repeat
  end tell
end run

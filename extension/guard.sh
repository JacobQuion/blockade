#!/bin/bash
# Blockade guard: every 2 seconds, checks Chrome and Safari for frsim.com tabs.
# If it finds one, it swaps the tab for the "Not today" page, plays a sound and logs it.
DIR="$HOME/Library/Application Support/frsim-guard"
PAGE="file://$(echo "$DIR" | sed 's/ /%20/g')/blocked.html"
while true; do
  RESULT=$(/usr/bin/osascript <<OSA 2>/dev/null
set page to "$PAGE"
set caught to false
if application "Google Chrome" is running then
  tell application "Google Chrome"
    repeat with w in windows
      repeat with t in tabs of w
        try
          if (URL of t) contains "frsim.com" then
            set URL of t to page
            set caught to true
          end if
        end try
      end repeat
    end repeat
  end tell
end if
if application "Safari" is running then
  tell application "Safari"
    repeat with w in windows
      repeat with t in tabs of w
        try
          if (URL of t) contains "frsim.com" then
            set URL of t to page
            set caught to true
          end if
        end try
      end repeat
    end repeat
  end tell
end if
if caught then return "caught"
return ""
OSA
)
  if [ "$RESULT" = "caught" ]; then
    echo "$(date '+%Y-%m-%d %H:%M:%S') tried to open frsim.com" >> "$DIR/caught.log"
    /usr/bin/afplay "$DIR/trombone.mp3" &
  fi
  sleep 2
done

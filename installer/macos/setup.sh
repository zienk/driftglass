#!/bin/sh
# What "Khuc Xa Setup.app" runs: asks what to do, then lets install.sh do it.
INSTALL="$(cd "$(dirname "$0")" && pwd)/install.sh"
case $(defaults read -g AppleLocale 2>/dev/null) in
vi*) ASK="Ba theme có nền ánh sáng trôi chậm, panel chọn theme và dòng hạn mức cho Claude Code."; YES="Cài đặt"; NO="Gỡ"; STOP="Thoát" ;;
*) ASK="Three themes with slow moving light, a theme panel and a usage row for Claude Code."; YES="Install"; NO="Uninstall"; STOP="Quit" ;;
esac

# The words are handed over as arguments, so nothing in them is read as script.
PICK=$(osascript - "$ASK" "$STOP" "$NO" "$YES" <<'APPLE'
on run argv
  set answer to display dialog (item 1 of argv) with title "Khúc Xạ" buttons {item 2 of argv, item 3 of argv, item 4 of argv} default button 3
  return button returned of answer
end run
APPLE
) || exit 0

case $PICK in
"$YES") SAID=$(sh "$INSTALL" 2>&1) ;;
"$NO") SAID=$(sh "$INSTALL" --uninstall 2>&1) ;;
*) exit 0 ;;
esac
CODE=$?
osascript - "$SAID" <<'APPLE' >/dev/null 2>&1
on run argv
  display dialog (item 1 of argv) with title "Khúc Xạ" buttons {"OK"} default button 1
end run
APPLE
exit $CODE

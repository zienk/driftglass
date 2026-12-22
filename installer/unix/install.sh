#!/bin/sh
# Installs Khúc Xạ into Claude Code from the files beside this script. Needs no git and no network.
#   sh install.sh               install, or bring an older one up to date
#   sh install.sh --uninstall   take it off
#   sh install.sh --status      is it installed?
# KHUC_XA_CLAUDE names the claude program to use, KHUC_XA_HOME the folder the mod is kept in.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
HOME_DIR=${KHUC_XA_HOME:-${XDG_DATA_HOME:-$HOME/.local/share}/khuc-xa}
APP="$HOME_DIR/app"
ID=khuc-xa@khuc-xa

LOCALE=${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}
if [ "$(uname -s)" = Darwin ]; then LOCALE=$(defaults read -g AppleLocale 2>/dev/null || echo "$LOCALE"); fi
say() { # Vietnamese, English
  case $LOCALE in vi*) echo "$1" ;; *) echo "$2" ;; esac
}
fail() { say "$1" "$2" >&2; exit 1; }

candidates() {
  if [ -n "${KHUC_XA_CLAUDE:-}" ]; then echo "$KHUC_XA_CLAUDE"; return; fi
  command -v claude 2>/dev/null
  for one in "$HOME/.local/bin/claude" "$HOME/.claude/local/claude" /opt/homebrew/bin/claude /usr/local/bin/claude \
    "$HOME/.npm-global/bin/claude" "$HOME/.bun/bin/claude" "$HOME/.volta/bin/claude" \
    "$HOME/.nvm/versions/node"/*/bin/claude "$HOME/.asdf/installs/nodejs"/*/bin/claude \
    "$HOME/.local/share/mise/installs/node"/*/bin/claude \
    "$HOME/.local/share/fnm/node-versions"/*/installation/bin/claude \
    "$HOME/Library/Application Support/fnm/node-versions"/*/installation/bin/claude \
    "$HOME/.local/share/pnpm/claude" "$HOME/Library/pnpm/claude" \
    "$HOME/Library/Application Support/Claude/claude-code"/*/claude.app/Contents/MacOS/claude \
    "$HOME/Library/Application Support/Claude/claude-code"/*/claude \
    "${XDG_CONFIG_HOME:-$HOME/.config}/Claude/claude-code"/*/claude; do
    echo "$one"
  done
}
# A claude that npm installed needs the node beside it, which a Mac app's PATH does not hold.
run() { PATH="$(dirname "$1"):$PATH" "$@" </dev/null; }
# The newest Claude Code on this computer: the desktop app brings its own, beside any in the terminal.
find_claude() {
  candidates | while IFS= read -r one; do
    [ -x "$one" ] || continue
    version=$(run "$one" --version 2>/dev/null | sed -n '1s/^\([0-9][0-9.]*\).*/\1/p')
    [ -n "$version" ] && printf '%s\t%s\n' "$version" "$one"
  done | sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1 | cut -f 2-
}
is_listed() { run "$CLAUDE" plugin list --json 2>/dev/null | grep -q "\"$ID\""; }
is_ours() { grep -q '"name": "khuc-xa"' "$APP/.claude-plugin/marketplace.json" 2>/dev/null; }
# A copy is renamed before it is deleted, so being stopped halfway leaves a whole one or none.
clear_old() { rm -rf "$APP.old" "$APP.new"; }
remove_app() {
  if is_ours; then clear_old; mv "$APP" "$APP.old" || return 1; fi
  clear_old
  rmdir "$HOME_DIR" 2>/dev/null || true
}

CLAUDE=$(find_claude)
[ -n "$CLAUDE" ] || fail \
  "Không tìm thấy Claude Code. Hãy cài app Claude hoặc Claude Code, mở một lần, rồi chạy lại." \
  "Claude Code was not found. Install the Claude app or Claude Code, open it once, then run this again."

case ${1:-} in
--status)
  is_listed || { say "Khúc Xạ chưa được cài." "Khúc Xạ is not installed."; exit 1; }
  say "Khúc Xạ đang được cài." "Khúc Xạ is installed."
  exit 0
  ;;
--uninstall)
  if is_listed || is_ours; then run "$CLAUDE" plugin marketplace remove khuc-xa >/dev/null 2>&1; fi
  is_listed && fail "Claude Code chưa gỡ được Khúc Xạ." "Claude Code could not remove Khúc Xạ."
  remove_app || fail "Không xoá được $APP." "Could not delete $APP."
  say "Đã gỡ Khúc Xạ. Phiên mở sau sẽ về giao diện gốc." "Khúc Xạ is gone. The next session you open has the app's own look."
  exit 0
  ;;
"") ;;
*) fail "Không hiểu tuỳ chọn $1." "Unknown option $1." ;;
esac

[ -f "$HERE/app/.claude-plugin/marketplace.json" ] && [ -f "$HERE/app/plugin/hooks/register.tsx" ] || fail \
  "Thiếu thư mục app bên cạnh script này. Hãy giải nén lại toàn bộ gói." \
  "The app folder beside this script is missing. Unpack the whole archive again."
if [ -e "$APP" ] && ! is_ours; then
  fail "$APP có sẵn file khác, nên mình không ghi đè." "$APP already holds other files, so nothing was changed."
fi

replace_app() {
  clear_old
  mkdir -p "$HOME_DIR" && cp -R "$HERE/app" "$APP.new" || return 1
  if [ -e "$APP" ]; then mv "$APP" "$APP.old" || return 1; fi
  mv "$APP.new" "$APP" || { mv "$APP.old" "$APP"; return 1; }
  clear_old
}
replace_app || fail \
  "Không ghi được vào $HOME_DIR." "Could not write to $HOME_DIR."

install() { run "$CLAUDE" plugin install khuc-xa --marketplace "$APP" -y --json 2>&1; }
OUT=$(install)
case $OUT in
*name_taken*)
  # Installed before by another road, such as from GitHub: that one makes way.
  run "$CLAUDE" plugin marketplace remove khuc-xa >/dev/null 2>&1
  OUT=$(install)
  ;;
esac
# Files at the same place are read as they are. This only brings the version Claude Code shows up to date.
run "$CLAUDE" plugin update "$ID" >/dev/null 2>&1

if ! is_listed; then
  remove_app
  WHY=$(printf '%s\n' "$OUT" | sed -nE 's/.*"message":"(([^"\\]|\\.)*)".*/\1/p' | sed 's/\\\(.\)/\1/g' | head -n 1)
  fail "Claude Code không cài được: ${WHY:-$OUT}
Nếu Claude đã cũ, hãy cập nhật rồi thử lại." "Claude Code could not install it: ${WHY:-$OUT}
If your Claude is an old version, update it and try again."
fi
say "Đã cài Khúc Xạ. Mở một phiên mới trong app Claude, rồi gõ /khuc-xa để đổi theme." \
  "Khúc Xạ is installed. Open a new session in the Claude app, then type /khuc-xa to change themes."

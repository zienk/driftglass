#!/bin/sh
# Runs the shell installer against a real Claude Code, inside a throwaway folder.
# usage: KHUC_XA_CLAUDE=/path/to/claude sh installer/tests/unix.test.sh
set -u
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
: "${KHUC_XA_CLAUDE:?set it to the claude program to test with}"
REAL=$KHUC_XA_CLAUDE
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
BAD=0

check() { # name, command...
  name=$1; shift
  if "$@" >/dev/null 2>&1; then echo "ok   $name"; else echo "FAIL $name"; BAD=$((BAD + 1)); fi
}
fresh() { # a new home for Claude and for the mod, with marks and spaces in its path
  HOME_DIR="$WORK/$1 thư mục"
  mkdir -p "$HOME_DIR/cfg"
  export CLAUDE_CONFIG_DIR="$HOME_DIR/cfg" KHUC_XA_HOME="$HOME_DIR/nhà" KHUC_XA_CLAUDE="$REAL"
}
plugins() { "$REAL" plugin list --json; }
has() { plugins | grep -q "\"$1\""; }
lacks() { ! has "$1"; }
source_dir() { # name: a marketplace holding one empty mod
  mkdir -p "$WORK/$1/.claude-plugin" "$WORK/$1/skills/hello"
  printf '{"name":"%s","version":"9.0.0","description":"x"}' "$1" > "$WORK/$1/.claude-plugin/plugin.json"
  printf '{"name":"%s","owner":{"name":"x"},"plugins":[{"name":"%s","source":"./"}]}' "$1" "$1" > "$WORK/$1/.claude-plugin/marketplace.json"
  printf -- '---\nname: hello\ndescription: x\n---\nx\n' > "$WORK/$1/skills/hello/SKILL.md"
}

PACK="$WORK/pack"
sh "$ROOT/installer/unix/pack.sh" "$PACK"
check "the pack holds the mod and no tests" test -f "$PACK/app/plugin/hooks/register.tsx" -a ! -e "$PACK/app/plugin/tests"

fresh first
source_dir neighbour
"$REAL" plugin install neighbour --marketplace "$WORK/neighbour" -y --json >/dev/null 2>&1
check "installs" sh "$PACK/install.sh"
check "Claude Code lists the mod" has khuc-xa@khuc-xa
check "the pack can go afterwards" test -f "$KHUC_XA_HOME/app/plugin/hooks/register.tsx"
check "status says installed" sh "$PACK/install.sh" --status

sed 's/"version": "[^"]*"/"version": "9.9.9"/' "$PACK/app/plugin/.claude-plugin/plugin.json" > "$WORK/p.json"
cp "$WORK/p.json" "$PACK/app/plugin/.claude-plugin/plugin.json"
touch "$KHUC_XA_HOME/app/plugin/hooks/left-over.ts"
check "installs a newer one over it" sh "$PACK/install.sh"
check "Claude Code lists the newer one" has 9.9.9
check "nothing of the older one stays" test ! -e "$KHUC_XA_HOME/app/plugin/hooks/left-over.ts"

check "uninstalls" sh "$PACK/uninstall.sh"
check "Claude Code no longer lists it" lacks khuc-xa@khuc-xa
check "its files are gone" test ! -e "$KHUC_XA_HOME/app"
check "the neighbour is still there" has neighbour@neighbour
check "uninstalling again is no error" sh "$PACK/uninstall.sh"
if sh "$PACK/install.sh" --status >/dev/null 2>&1; then echo "FAIL status says not installed"; BAD=$((BAD + 1)); else echo "ok   status says not installed"; fi

fresh second
source_dir khuc-xa
"$REAL" plugin install khuc-xa --marketplace "$WORK/khuc-xa" -y --json >/dev/null 2>&1
check "takes over from an install by another road" sh "$PACK/install.sh"
check "and it is this one that loads" sh -c "'$REAL' plugin list --json | grep -A4 '\"khuc-xa@khuc-xa\"' | grep -q 9.9.9"

fresh third
export KHUC_XA_CLAUDE="$WORK/nowhere/claude"
if OUT=$(sh "$PACK/install.sh" 2>&1); then echo "FAIL no Claude Code is an error"; BAD=$((BAD + 1)); else check "no Claude Code is an error that says so" sh -c "printf %s \"\$1\" | grep -q 'Claude Code'" _ "$OUT"; fi
check "and nothing is left behind" test ! -e "$KHUC_XA_HOME/app"

fresh fourth
mkdir -p "$KHUC_XA_HOME/app"; echo mine > "$KHUC_XA_HOME/app/notes.txt"
if sh "$PACK/install.sh" >/dev/null 2>&1; then echo "FAIL a folder that is not ours is refused"; BAD=$((BAD + 1)); else echo "ok   a folder that is not ours is refused"; fi
check "and its files stay" test -f "$KHUC_XA_HOME/app/notes.txt"

fresh fifth
sh "$PACK/install.sh" >/dev/null 2>&1
mkdir "$WORK/killer"
# An rm that starts on a copy of the mod and is killed there, together with the installer.
cat > "$WORK/killer/rm" <<'RM'
#!/bin/sh
for one; do
  case $one in
  */app | */app.old)
    [ -d "$one" ] || continue
    /bin/rm -f "$one/.claude-plugin/marketplace.json"
    touch "${0%/*}/struck"
    kill -9 "$PPID"
    exit 1
    ;;
  esac
done
exec /bin/rm "$@"
RM
chmod +x "$WORK/killer/rm"
(PATH="$WORK/killer:$PATH" sh "$PACK/install.sh") >/dev/null 2>&1
check "the installer was killed on the way" test -e "$WORK/killer/struck"
check "an install killed halfway leaves the mod whole" test -f "$KHUC_XA_HOME/app/.claude-plugin/marketplace.json" -a -f "$KHUC_XA_HOME/app/plugin/hooks/register.tsx"
check "and the next install works" sh "$PACK/install.sh"
check "and clears what was left" test ! -e "$KHUC_XA_HOME/app.old" -a ! -e "$KHUC_XA_HOME/app.new"
/bin/rm "$WORK/killer/struck"
(PATH="$WORK/killer:$PATH" sh "$PACK/uninstall.sh") >/dev/null 2>&1
check "the uninstall was killed on the way" test -e "$WORK/killer/struck"
check "after an uninstall killed halfway, installing works" sh "$PACK/install.sh"

fresh sixth
echo '{ "theme": "dark", oops }' > "$CLAUDE_CONFIG_DIR/settings.json"
SAID=$(sh "$PACK/install.sh" 2>&1)
check "a failure names its cause" sh -c 'printf %s "$1" | grep -q "Invalid JSON syntax in settings file"' _ "$SAID"
check "in words, not in code" sh -c '! printf %s "$1" | grep -q failureCode' _ "$SAID"
check "and the settings are left alone" grep -q oops "$CLAUDE_CONFIG_DIR/settings.json"

fresh seventh
unset KHUC_XA_CLAUDE
# As nvm keeps it: a script beside the node it needs, neither on the PATH a Mac app is given.
BIN="$HOME_DIR/.nvm/versions/node/v24.1.0/bin"
mkdir -p "$BIN"
printf '#!/usr/bin/env khuc-xa-node\n' > "$BIN/claude"
cat > "$BIN/khuc-xa-node" <<NODE
#!/bin/sh
shift
if [ "\$1" = --version ]; then echo "99.0.0 (Claude Code)"; exit 0; fi
PATH='$PATH' exec '$REAL' "\$@"
NODE
chmod +x "$BIN/claude" "$BIN/khuc-xa-node"
check "finds a Claude Code that nvm keeps" env HOME="$HOME_DIR" PATH=/usr/bin:/bin sh "$PACK/install.sh"
check "and installs into it" has khuc-xa@khuc-xa

echo; [ "$BAD" -eq 0 ] && echo "all good" || { echo "$BAD failed"; exit 1; }

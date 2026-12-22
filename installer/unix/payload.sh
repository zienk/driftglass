#!/bin/sh
# Copies the files Claude Code needs, and no others, into a folder.
# usage: sh installer/unix/payload.sh <folder>
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=$1

mkdir -p "$OUT/.claude-plugin" "$OUT/plugin/.claude-plugin"
cp "$ROOT/.claude-plugin/marketplace.json" "$OUT/.claude-plugin/"
cp "$ROOT/plugin/.claude-plugin/plugin.json" "$ROOT/plugin/.claude-plugin/icon.png" "$OUT/plugin/.claude-plugin/"
cp "$ROOT/plugin/README.md" "$OUT/plugin/"
cp -R "$ROOT/plugin/hooks" "$OUT/plugin/hooks"
mkdir -p "$OUT/plugin/types"
cp "$ROOT/plugin/types/index.d.ts" "$OUT/plugin/types/"

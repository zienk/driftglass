#!/bin/sh
# Lays out what a person downloads: the two scripts and the mod.
# usage: sh installer/unix/pack.sh <new folder>
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=$1

mkdir -p "$OUT/app/plugin/.claude-plugin"
cp "$ROOT/installer/unix/install.sh" "$ROOT/installer/unix/uninstall.sh" "$ROOT/LICENSE" "$OUT/"
chmod +x "$OUT/install.sh" "$OUT/uninstall.sh"
sh "$ROOT/installer/unix/payload.sh" "$OUT/app"

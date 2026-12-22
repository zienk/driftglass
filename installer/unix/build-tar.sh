#!/bin/sh
# Builds dist/khuc-xa-linux.tar.gz.
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

sh "$ROOT/installer/unix/pack.sh" "$WORK/khuc-xa"
mkdir -p "$ROOT/dist"
tar -czf "$ROOT/dist/khuc-xa-linux.tar.gz" -C "$WORK" khuc-xa
ls -l "$ROOT/dist/khuc-xa-linux.tar.gz"

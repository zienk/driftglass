#!/bin/sh
# Builds dist/KhucXa-Setup.dmg. Runs on macOS alone: it uses clang, sips, iconutil, codesign and hdiutil.
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
VERSION=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' "$ROOT/plugin/.claude-plugin/plugin.json")
APP="$WORK/disk/Khuc Xa Setup.app"

mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$WORK/icon.iconset" "$ROOT/dist"
clang -Wall -Werror -O2 -arch arm64 -arch x86_64 -mmacosx-version-min=11.0 \
  "$ROOT/installer/macos/launcher.c" -o "$APP/Contents/MacOS/khuc-xa-setup"
cp "$ROOT/installer/macos/setup.sh" "$ROOT/installer/unix/install.sh" "$APP/Contents/Resources/"
sh "$ROOT/installer/unix/payload.sh" "$APP/Contents/Resources/app"

for size in 16 32 128 256 512; do
  sips -z $size $size "$ROOT/plugin/.claude-plugin/icon.png" --out "$WORK/icon.iconset/icon_${size}x${size}.png" >/dev/null
  sips -z $((size * 2)) $((size * 2)) "$ROOT/plugin/.claude-plugin/icon.png" --out "$WORK/icon.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$WORK/icon.iconset" -o "$APP/Contents/Resources/icon.icns"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Khuc Xa Setup</string>
  <key>CFBundleDisplayName</key><string>Khúc Xạ</string>
  <key>CFBundleIdentifier</key><string>io.github.khuc-xa.setup</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleExecutable</key><string>khuc-xa-setup</string>
  <key>CFBundleIconFile</key><string>icon</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
</dict></plist>
PLIST
plutil -lint "$APP/Contents/Info.plist"
codesign --force --deep --sign - "$APP"
codesign --verify --deep --strict "$APP"
rm -f "$ROOT/dist/KhucXa-Setup.dmg"
hdiutil create -volname "Khuc Xa" -srcfolder "$WORK/disk" -format UDZO -ov "$ROOT/dist/KhucXa-Setup.dmg"

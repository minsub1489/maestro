#!/bin/bash
set -eu
cd "$(dirname "$0")"
app=dist/ROUNDTABLE.app/Contents
mkdir -p "$app/MacOS" "$app/Resources" .build/AppIcon.iconset
swiftc -module-cache-path "$PWD/.build/modules" App/main.swift -o "$app/MacOS/ROUNDTABLE"
cp App/*.js App/*.cjs App/*.html App/*.css "$app/Resources/"
icons="$app/Resources/assets"
mkdir -p "$icons"
cp assets/Host-Profile.png assets/Roundtable-Mark.png "$icons/"
app_icon() {
 if [ -f "$1" ]; then
  sips -s format png -Z 256 "$1" --out "$icons/$2.png" >/dev/null
 elif [ -f "assets/$2.png" ]; then
  cp "assets/$2.png" "$icons/"
 fi
}
resources=/Applications/ChatGPT.app/Contents/Resources
app_icon "$resources/icon-codex-dark-color.png" Codex
app_icon "$resources/Spot.app/Contents/Resources/AppIcon.icns" dot
app_icon /Applications/Antigravity.app/Contents/Resources/icon.icns Antigravity
for name in Gemini Pickle Muse; do
 app_icon "/Applications/$name.app/Contents/Resources/AppIcon.icns" "$name"
done
for n in 16 32 128 256 512;do
 sips -Z $n assets/Roundtable-App.png --out ".build/AppIcon.iconset/icon_${n}x${n}.png" >/dev/null
 sips -z $((n*2)) $((n*2)) assets/Roundtable-App.png --out ".build/AppIcon.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns .build/AppIcon.iconset -o "$app/Resources/AppIcon.icns"
cat > "$app/Info.plist" <<'PLIST'
<plist version="1.0"><dict>
<key>CFBundleName</key><string>ROUNDTABLE</string>
<key>CFBundleExecutable</key><string>ROUNDTABLE</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundleIdentifier</key><string>local.maestro.desktop</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>1</string>
</dict></plist>
PLIST
codesign --force -s - dist/ROUNDTABLE.app
codesign --verify --deep --strict dist/ROUNDTABLE.app

A=$(ls -d dist/mac-universal/*.app); ls "$A/Contents/Resources" "$A/Contents/Resources/vi.lproj"; codesign --verify --deep --strict "$A" && echo KÝ OK
npm test -- "$A/Contents/MacOS/$(ls "$A/Contents/MacOS")"; echo "smoke $?"
hdiutil attach dist/Mot-Buoi-Mac.dmg >/dev/null; open "/Volumes/Một buổi"; sleep 4; screencapture -x dmg.png
for n in man-hinh app mini dmg; do sips -Z 1300 -s format jpeg -s formatOptions 55 $n.png --out $n.jpg >/dev/null; echo "ANH $n $(base64 < $n.jpg | tr -d '\n')"; done

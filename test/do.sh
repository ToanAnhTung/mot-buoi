export MOTBUOI_TEST=1 ELECTRON_ENABLE_LOGGING=1
D=/tmp/d; mkdir -p $D
hdiutil attach tai/Mot-Buoi-Mac.dmg -nobrowse -mountpoint /tmp/dia >/dev/null; cp -R /tmp/dia/*.app $D/A.app; hdiutil detach /tmp/dia >/dev/null
fix(){ C=$1; cd $C/Contents/Frameworks; for h in *Helper*.app; do n="MotBuoi Helper${h#*Helper}"; mv "$h" "$n"; o=$(ls "$n/Contents/MacOS"); b="${n%.app}"; mv "$n/Contents/MacOS/$o" "$n/Contents/MacOS/$b"; plutil -replace CFBundleExecutable -string "$b" "$n/Contents/Info.plist"; done; cd - >/dev/null
plutil -replace CFBundleName -string MotBuoi $C/Contents/Info.plist; plutil -replace CFBundleDisplayName -string 'Một buổi' $C/Contents/Info.plist; }
sg(){ codesign --force --deep --sign - $1 2>/dev/null; }
r(){ n=$1; MOTBUOI_DATA=/tmp/dt-$n "$D/$n.app/Contents/MacOS/$(ls $D/$n.app/Contents/MacOS)" >$D/$n.log 2>&1 & p=$!; sleep 7; screencapture -x $n.png; if kill -0 $p 2>/dev/null; then echo "[$n] SỐNG"; osascript -e 'tell application "System Events" to get name of every menu bar item of menu bar 1 of (first process whose frontmost is true)' & o=$!; sleep 3; kill $o 2>/dev/null; kill $p; else echo "[$n] CHẾT"; fi; sleep 1; }
fix $D/A.app; cp -R $D/A.app $D/V.app; sg $D/A.app
for l in vi en; do printf '"CFBundleName" = "Một buổi";\n"CFBundleDisplayName" = "Một buổi";\n' > $D/V.app/Contents/Resources/$l.lproj/InfoPlist.strings; done; ls $D/V.app/Contents/Resources; sg $D/V.app
r A; r V
npm test -- "$D/A.app/Contents/MacOS/$(ls $D/A.app/Contents/MacOS)" 2>&1 | grep -v '^  '
true

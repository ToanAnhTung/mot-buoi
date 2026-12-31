export MOTBUOI_TEST=1 ELECTRON_ENABLE_LOGGING=1
D=/tmp/d; mkdir -p $D; E=node_modules/electron/dist/Electron.app/Contents/MacOS/Electron
npx install-electron 2>&1 | tail -1; ls node_modules/electron/dist | head
t(){ n=$1; shift; "$@" >$D/$n.log 2>&1 & p=$!; sleep 8; if kill -0 $p 2>/dev/null; then echo "[$n] SỐNG"; kill $p; else wait $p; echo "[$n] CHẾT $?"; fi; tail -5 $D/$n.log; }
hdiutil attach tai/Mot-Buoi-Mac.dmg -nobrowse -mountpoint /tmp/dia >/dev/null; cp -R /tmp/dia/*.app $D/; hdiutil detach /tmp/dia >/dev/null
A="$D/$(ls $D | grep app$)"; X="$(ls "$A"/Contents/MacOS/*)"
mkdir $D/min; echo '{"main":"m.js"}' >$D/min/package.json; echo 'console.log("js");require("electron").app.whenReady().then(()=>console.log("ready"))' >$D/min/m.js
mk(){ mkdir $D/$1; cp -R main.js preload.js ui build package.json $D/$1/; }
mk nolang; sed -i '' "/appendSwitch('lang'/d" $D/nolang/main.js
mk trace; sed -i '' "s/^function boot(){/function boot(){const L=x=>console.log('BOOT',x);L(1);/; s/^  win=new BrowserWindow/  L(2);win=new BrowserWindow/; s/^  tray=new Tray/  L(3);tray=new Tray/; s/^  globalShortcut.reg/  L(4);globalShortcut.reg/; s/^  updates();/  L(5);updates();/" $D/trace/main.js
t electron-min $E $D/min & sleep 0; wait
t electron-repo $E .
t electron-nolang $E $D/nolang
t electron-trace $E $D/trace
t goi "$X"
t goi-en "$X" --lang=en-US
B=$D/B.app; cp -R "$A" $B; rm -f $B/Contents/Resources/app.asar; cp -R $D/min $B/Contents/Resources/app; t goi-min "$B/Contents/MacOS/$(ls $B/Contents/MacOS)"
C=$D/C.app; cp -R "$A" $C; cd $C/Contents/Frameworks; for h in *Helper*.app; do n="MotBuoi Helper${h#*Helper}"; mv "$h" "$n"; o=$(ls "$n/Contents/MacOS"); b="${n%.app}"; mv "$n/Contents/MacOS/$o" "$n/Contents/MacOS/$b"; plutil -replace CFBundleExecutable -string "$b" "$n/Contents/Info.plist"; done; cd - >/dev/null
plutil -replace CFBundleName -string MotBuoi $C/Contents/Info.plist; codesign --force --deep --sign - $C 2>&1 | tail -1
t goi-ten-khong-dau "$C/Contents/MacOS/$(ls $C/Contents/MacOS)"
sleep 20
for f in $(ls -t ~/Library/Logs/DiagnosticReports/*.ips | tr ' ' '?' | head -3); do echo "== $f"; python3 - "$f" <<'P'
import json,sys,glob
s=open(glob.glob(sys.argv[1])[0]).read().split('\n',1)[1];d=json.loads(s);print(d.get('procName'),d.get('exception'),d.get('asi'));im=d['usedImages']
for x in d['threads'][d.get('faultingThread',0)]['frames'][:22]:print(im[x['imageIndex']].get('name'),x.get('symbol'),x['imageOffset'])
P
done; true

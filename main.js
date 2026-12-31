const{app,BrowserWindow,Tray,Menu,nativeImage,ipcMain,protocol,net,globalShortcut,session,screen,shell,powerMonitor}=require('electron');
const path=require('path'),{pathToFileURL}=require('url');
// Hai dòng này quyết định chỗ lưu dữ liệu. KHÔNG đổi ở các bản sau, nếu đổi người dùng sẽ mất dữ liệu.
app.setPath('userData',process.env.MOTBUOI_DATA||path.join(app.getPath('appData'),'mot-buoi'));
const ORIGIN='app://mot-buoi';
app.commandLine.appendSwitch('lang','vi'); // ô chọn ngày hiện theo kiểu ngày/tháng/năm
const MAC=process.platform==='darwin';
const STORE=!!process.windowsStore; // bản cài từ Microsoft Store: Windows lo cập nhật và khởi động cùng máy
if(!STORE&&!MAC)app.setAppUserModelId('vn.motbuoi.app');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);

const UI=path.join(__dirname,'ui'),icon=path.join(__dirname,'build','icon.png');
let win,mini,tray,st={status:'idle',txt:'',mode:'',p:0},quitting=false,told=false,ready=false,trayKey='';
const cmd=(m,a)=>win&&!win.isDestroyed()&&win.webContents.send('cmd',m,a);
const show=()=>{if(!win||win.isDestroyed())return;const hid=!win.isVisible();if(win.isMinimized())win.restore();win.show();win.focus();if(hid)cmd('enter')};
const prefs={preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false};

if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',show);
  app.on('before-quit',()=>quitting=true);
  app.on('window-all-closed',()=>app.quit());
  app.on('will-quit',()=>globalShortcut.unregisterAll());
  app.on('web-contents-created',(_,c)=>{c.setWindowOpenHandler(()=>({action:'deny'}));c.on('will-navigate',(e,u)=>{if(!u.startsWith(ORIGIN+'/'))e.preventDefault()})});
  app.on('activate',()=>ready&&show()); // Mac: bấm biểu tượng ở Dock
  app.whenReady().then(boot);
}
function boot(){
  protocol.handle('app',q=>{const u=new URL(q.url),f=path.normalize(path.join(UI,decodeURIComponent(u.pathname)));
    if(u.host!=='mot-buoi'||!f.startsWith(UI+path.sep))return new Response('',{status:404});return net.fetch(pathToFileURL(f).toString())});
  const okay=['notifications','fullscreen','clipboard-sanitized-write'];
  session.defaultSession.setPermissionRequestHandler((_,p,cb)=>cb(okay.includes(p)));
  session.defaultSession.setPermissionCheckHandler((_,p)=>okay.includes(p));
  Menu.setApplicationMenu(MAC?macMenu():null);
  win=new BrowserWindow({width:1280,height:800,minWidth:420,minHeight:600,show:false,backgroundColor:'#0e2a35',icon,title:'Một buổi',webPreferences:prefs});
  const hidden=MAC?app.getLoginItemSettings().wasOpenedAtLogin:process.argv.includes('--hidden');
  win.once('ready-to-show',()=>{ready=true;if(!hidden)win.show()});
  win.loadURL(ORIGIN+'/index.html');
  // Đồng hồ đang chạy thì nút X chỉ thu app xuống khay, để không mất phiên. Trên Mac nút đỏ luôn chỉ ẩn cửa sổ, muốn thoát thì Cmd+Q
  win.on('close',e=>{if(quitting||!MAC&&st.status!=='run'){quitting=true;if(mini&&!mini.isDestroyed())mini.destroy();return}
    e.preventDefault();
    if(MAC){if(win.isFullScreen()){win.once('leave-full-screen',()=>win.hide());win.setFullScreen(false)}else win.hide();return} // ẩn lúc toàn màn hình sẽ để lại màn hình đen
    win.hide();if(!told){told=true;tray.displayBalloon({title:'Một buổi vẫn đang đếm giờ',content:'Bấm biểu tượng ở góc phải thanh tác vụ để mở lại.',iconType:'none'})}});
  tray=new Tray(MAC?path.join(__dirname,'build','thanhMenuTemplate.png'):nativeImage.createFromPath(icon).resize({width:16,height:16}));if(!MAC)tray.on('click',show);menu(); // Mac: bấm vào thì hiện menu
  globalShortcut.register('Control+Alt+P',()=>cmd('toggle'));
  // Khóa máy hoặc máy ngủ thì người cùng phòng Duet thấy bạn đang rời đi
  for(const[e,v]of[['lock-screen',true],['suspend',true],['unlock-screen',false],['resume',false]])powerMonitor.on(e,()=>cmd('away',v));
  updates();
}
// Mac cần menu này thì Cmd+C, Cmd+V, Cmd+Q, Cmd+W mới hoạt động
function macMenu(){
  const sep={type:'separator'};
  return Menu.buildFromTemplate([
    {label:'Một buổi',submenu:[{role:'about',label:'Giới thiệu Một buổi'},sep,{role:'hide',label:'Ẩn Một buổi'},{role:'hideOthers',label:'Ẩn các app khác'},{role:'unhide',label:'Hiện tất cả'},sep,{role:'quit',label:'Thoát Một buổi'}]},
    {label:'Sửa',submenu:[{role:'undo',label:'Hoàn tác'},{role:'redo',label:'Làm lại'},sep,{role:'cut',label:'Cắt'},{role:'copy',label:'Sao chép'},{role:'paste',label:'Dán'},{role:'selectAll',label:'Chọn tất cả'}]},
    {label:'Cửa sổ',submenu:[{label:'Mở Một buổi',accelerator:'Command+0',click:show},{label:'Cửa sổ nhỏ',click:toggleMini},sep,{role:'minimize',label:'Thu nhỏ'},{role:'togglefullscreen',label:'Toàn màn hình'},{role:'close',label:'Đóng cửa sổ'}]}]);
}
function menu(){
  const run=st.status==='run',login=!STORE&&app.getLoginItemSettings({args:['--hidden']}).openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Mở Một buổi',click:show},{label:run?'Tạm dừng':st.status==='pause'?'Tiếp tục':'Bắt đầu',accelerator:'Control+Alt+P',registerAccelerator:false,click:()=>cmd('toggle')},
    {label:'Cửa sổ nhỏ',type:'checkbox',checked:!!mini&&!mini.isDestroyed(),click:toggleMini},{type:'separator'},
    STORE?{label:'Mở cùng Windows…',click:()=>shell.openExternal('ms-settings:startupapps')}:{label:MAC?'Mở khi bật máy':'Mở cùng Windows',type:'checkbox',checked:login,enabled:app.isPackaged,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,args:['--hidden']})},
    {label:`Phiên bản ${app.getVersion()}`,enabled:false},{label:'Thoát',click:()=>{quitting=true;app.quit()}}]));
}
function toggleMini(){
  if(mini&&!mini.isDestroyed()){mini.close();return}
  const a=screen.getPrimaryDisplay().workArea;
  mini=new BrowserWindow({width:270,height:178,x:a.x+a.width-290,y:a.y+a.height-198,frame:false,resizable:false,maximizable:false,fullscreenable:false,alwaysOnTop:true,skipTaskbar:true,...(MAC?{type:'panel'}:{}),show:false,backgroundColor:'#0e2a35',icon,webPreferences:prefs});
  mini.setAlwaysOnTop(true,'screen-saver');
  if(MAC)mini.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:true,skipTransformProcessType:true}); // nổi cả trên app đang toàn màn hình
  mini.webContents.on('did-finish-load',()=>{mini.webContents.send('state',st);mini.show()});
  mini.on('closed',()=>{mini=null;if(!quitting)menu()});mini.loadURL(ORIGIN+'/mini.html');menu();
}
ipcMain.on('mini',toggleMini);
ipcMain.on('cmd',(_,m)=>{if(m==='toggle')cmd(m)});
ipcMain.on('state',(e,s)=>{
  if(!win||e.sender!==win.webContents||!s||typeof s.txt!=='string')return;const was=st.status;st=s;
  const on=s.status!=='idle';win.setProgressBar(on&&!s.up?Math.max(.01,s.p):-1,{mode:s.status==='pause'?'paused':'normal'});
  const key=s.txt+s.status;if(key!==trayKey){trayKey=key;tray.setToolTip(on?`${s.txt} ${s.mode}${s.status==='pause'?' (tạm dừng)':''}`:'Một buổi');
    if(MAC)tray.setTitle(on?(s.status==='pause'?'\u23F8\uFE0E ':'')+s.txt:'',{fontType:'monospacedDigit'})} // số đếm ngay trên thanh menu
  if(was!==s.status)menu();if(mini&&!mini.isDestroyed())mini.webContents.send('state',s)});

// Tự cập nhật từ GitHub Releases. Bản Mac chưa ký chứng chỉ nên không tự cài được: chỉ báo có bản mới rồi mở trang tải
const KHO='https://api.github.com/repos/ToanAnhTung/mot-buoi/releases/latest',TAI='https://github.com/ToanAnhTung/mot-buoi/releases/latest/download/Mot-Buoi-Mac.dmg';
let up,seen='';
async function macNew(){try{const q=await net.fetch(KHO);if(!q.ok)return;const d=await q.json(),v=String(d.tag_name).replace(/^v/,'');
  if(v!==seen&&v.localeCompare(app.getVersion(),'en',{numeric:true})>0&&d.assets.some(a=>a.name==='Mot-Buoi-Mac.dmg')){seen=v;cmd('update',v)}}catch(e){console.error('update',e?.message)}}
function updates(){
  if(STORE||!app.isPackaged||process.env.MOTBUOI_TEST)return;
  if(MAC){setTimeout(macNew,5000);setInterval(macNew,4*36e5);return}
  up=require('electron-updater').autoUpdater;
  up.on('update-downloaded',i=>cmd('update',i.version));up.on('error',e=>console.error('update',e?.message));
  const go=()=>up.checkForUpdates().catch(()=>{});setTimeout(go,5000);setInterval(go,4*36e5);
}
ipcMain.on('restart',()=>{if(MAC)shell.openExternal(TAI);else if(up){quitting=true;up.quitAndInstall(true,true)}});

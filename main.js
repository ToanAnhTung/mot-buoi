const{app,BrowserWindow,Tray,Menu,nativeImage,ipcMain,protocol,net,globalShortcut,session,screen,shell,powerMonitor}=require('electron');
const path=require('path'),{pathToFileURL}=require('url');
// Hai dòng này quyết định chỗ lưu dữ liệu. KHÔNG đổi ở các bản sau, nếu đổi người dùng sẽ mất dữ liệu.
app.setPath('userData',process.env.MOTBUOI_DATA||path.join(app.getPath('appData'),'mot-buoi'));
const ORIGIN='app://mot-buoi';
app.commandLine.appendSwitch('lang','vi'); // ô chọn ngày hiện theo kiểu ngày/tháng/năm
const STORE=!!process.windowsStore; // bản cài từ Microsoft Store: Windows lo cập nhật và khởi động cùng máy
if(!STORE)app.setAppUserModelId('vn.motbuoi.app');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);

const UI=path.join(__dirname,'ui'),icon=path.join(__dirname,'build','icon.png');
let win,mini,tray,st={status:'idle',txt:'',mode:'',p:0},quitting=false,told=false,trayKey='';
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
  app.whenReady().then(boot);
}
function boot(){
  protocol.handle('app',q=>{const u=new URL(q.url),f=path.normalize(path.join(UI,decodeURIComponent(u.pathname)));
    if(u.host!=='mot-buoi'||!f.startsWith(UI+path.sep))return new Response('',{status:404});return net.fetch(pathToFileURL(f).toString())});
  const okay=['notifications','fullscreen','clipboard-sanitized-write'];
  session.defaultSession.setPermissionRequestHandler((_,p,cb)=>cb(okay.includes(p)));
  session.defaultSession.setPermissionCheckHandler((_,p)=>okay.includes(p));
  Menu.setApplicationMenu(null);
  win=new BrowserWindow({width:1280,height:800,minWidth:420,minHeight:600,show:false,backgroundColor:'#0e2a35',icon,title:'Một buổi',webPreferences:prefs});
  const hidden=process.argv.includes('--hidden');
  win.once('ready-to-show',()=>{if(!hidden)win.show()});
  win.loadURL(ORIGIN+'/index.html');
  // Đồng hồ đang chạy thì nút X chỉ thu app xuống khay, để không mất phiên
  win.on('close',e=>{if(quitting||st.status!=='run'){quitting=true;if(mini&&!mini.isDestroyed())mini.destroy();return}
    e.preventDefault();win.hide();if(!told){told=true;tray.displayBalloon({title:'Một buổi vẫn đang đếm giờ',content:'Bấm biểu tượng ở góc phải thanh tác vụ để mở lại.',iconType:'none'})}});
  tray=new Tray(nativeImage.createFromPath(icon).resize({width:16,height:16}));tray.on('click',show);menu();
  globalShortcut.register('Control+Alt+P',()=>cmd('toggle'));
  // Khóa máy hoặc máy ngủ thì người cùng phòng Duet thấy bạn đang rời đi
  for(const[e,v]of[['lock-screen',true],['suspend',true],['unlock-screen',false],['resume',false]])powerMonitor.on(e,()=>cmd('away',v));
  updates();
}
function menu(){
  const run=st.status==='run',login=!STORE&&app.getLoginItemSettings({args:['--hidden']}).openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Mở Một buổi',click:show},{label:run?'Tạm dừng':st.status==='pause'?'Tiếp tục':'Bắt đầu',accelerator:'Control+Alt+P',registerAccelerator:false,click:()=>cmd('toggle')},
    {label:'Cửa sổ nhỏ',type:'checkbox',checked:!!mini&&!mini.isDestroyed(),click:toggleMini},{type:'separator'},
    STORE?{label:'Mở cùng Windows…',click:()=>shell.openExternal('ms-settings:startupapps')}:{label:'Mở cùng Windows',type:'checkbox',checked:login,enabled:app.isPackaged,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,args:['--hidden']})},
    {label:`Phiên bản ${app.getVersion()}`,enabled:false},{label:'Thoát',click:()=>{quitting=true;app.quit()}}]));
}
function toggleMini(){
  if(mini&&!mini.isDestroyed()){mini.close();return}
  const a=screen.getPrimaryDisplay().workArea;
  mini=new BrowserWindow({width:270,height:178,x:a.x+a.width-290,y:a.y+a.height-198,frame:false,resizable:false,maximizable:false,fullscreenable:false,alwaysOnTop:true,skipTaskbar:true,show:false,backgroundColor:'#0e2a35',icon,webPreferences:prefs});
  mini.setAlwaysOnTop(true,'screen-saver');
  mini.webContents.on('did-finish-load',()=>{mini.webContents.send('state',st);mini.show()});
  mini.on('closed',()=>{mini=null;if(!quitting)menu()});mini.loadURL(ORIGIN+'/mini.html');menu();
}
ipcMain.on('mini',toggleMini);
ipcMain.on('cmd',(_,m)=>{if(m==='toggle')cmd(m)});
ipcMain.on('state',(e,s)=>{
  if(!win||e.sender!==win.webContents||!s||typeof s.txt!=='string')return;const was=st.status;st=s;
  const on=s.status!=='idle';win.setProgressBar(on&&!s.up?Math.max(.01,s.p):-1,{mode:s.status==='pause'?'paused':'normal'});
  const key=s.txt+s.status;if(key!==trayKey){trayKey=key;tray.setToolTip(on?`${s.txt} ${s.mode}${s.status==='pause'?' (tạm dừng)':''}`:'Một buổi')}
  if(was!==s.status)menu();if(mini&&!mini.isDestroyed())mini.webContents.send('state',s)});

// Tự cập nhật từ GitHub Releases
let up;
function updates(){
  if(STORE||!app.isPackaged||process.env.MOTBUOI_TEST)return;up=require('electron-updater').autoUpdater;
  up.on('update-downloaded',i=>cmd('update',i.version));up.on('error',e=>console.error('update',e?.message));
  const go=()=>up.checkForUpdates().catch(()=>{});setTimeout(go,5000);setInterval(go,4*36e5);
}
ipcMain.on('restart',()=>{if(up){quitting=true;up.quitAndInstall(true,true)}});

// Mở app đã đóng gói và thử các chức năng chính
const{_electron}=require('playwright-core'),os=require('os'),fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
  const data=fs.mkdtempSync(path.join(os.tmpdir(),'mb-')),env={...process.env,MOTBUOI_DATA:data,MOTBUOI_TEST:'1'},exe=process.argv[2];
  const open=async()=>{const a=await _electron.launch({executablePath:exe,env}),w=await a.firstWindow();await w.waitForSelector('#start');await w.waitForTimeout(2600);return[a,w]};
  let[a,w]=await open();const errs=[];w.on('pageerror',e=>errs.push(String(e)));
  assert.ok(await w.isVisible('dialog.intro'));await w.screenshot({path:'intro.png'});await w.click('dialog >> text=Bỏ qua');await w.waitForTimeout(500);assert.equal(await w.evaluate(()=>S.intro),true);
  // nền sáng phải khớp nút chế độ kể cả khi phông chữ tải xong muộn
  const lech=await w.evaluate(async()=>{const m=document.querySelector('#modes'),z=()=>new Promise(r=>setTimeout(r,500));setMode('up');await z();m.style.fontFamily='monospace';await z();const r=q=>document.querySelector(q).getBoundingClientRect(),a=r('#modes [aria-pressed=true]'),b=r('#modes .pill');m.style.fontFamily='';setMode('focus');return Math.abs(a.left-b.left)+Math.abs(a.width-b.width)});assert.ok(lech<2,'nền nút chế độ lệch '+lech);
  await w.fill('#q','Ôn thi #hoctap ~2');await w.press('#q','Enter');
  await w.click('.tt');await w.waitForTimeout(400);await w.selectOption('.editor select','+');await w.keyboard.type('Dự án mới');await w.keyboard.press('Enter');await w.waitForTimeout(300);
  assert.equal(await w.evaluate(()=>S.tasks[0].list),'Dự án mới');
  await w.keyboard.press('Escape');await w.click('#start');await w.waitForTimeout(1600);
  assert.equal(await w.evaluate(()=>S.timer.status),'run');
  const[m]=await Promise.all([a.waitForEvent('window'),w.evaluate(()=>DESK.mini())]);await m.waitForTimeout(1500);
  const mt=await m.textContent('#t');console.log('mini',mt,await m.textContent('#task'));assert.match(mt,/^24:/);
  await m.screenshot({path:'mini.png'});await m.click('#go');await w.waitForTimeout(500);assert.equal(await w.evaluate(()=>S.timer.status),'pause');
  await m.click('#go');await w.waitForTimeout(500);
  await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(x=>x.getTitle()!=='Một buổi'||x.getBounds().width>400).close());await w.waitForTimeout(500);
  const vis=await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().filter(x=>x.getBounds().width>400).map(x=>x.isVisible()));console.log('close-to-tray',vis);assert.deepEqual(vis,[false]);
  if(process.platform==='darwin'){ // Mac: Dock mở lại cửa sổ, menu có Dán, ngôn ngữ Việt, đóng lúc toàn màn hình thì thoát ra rồi ẩn
    const big=f=>a.evaluate(({app,BrowserWindow},f)=>{const w=BrowserWindow.getAllWindows().find(x=>x.getBounds().width>400);if(f==='activate')app.emit('activate');else if(f)w[f](f==='setFullScreen'?true:undefined);return[w.isVisible(),w.isFullScreen()]},f);
    await big('activate');await w.waitForTimeout(800);assert.deepEqual(await big(),[true,false]);
    try{require('child_process').execFileSync('screencapture',['-x','man-hinh.png'])}catch(e){console.log('không chụp được màn hình',e.message)}
    await big('setFullScreen');await w.waitForTimeout(3000);console.log('fullscreen',await big());await big('close');await w.waitForTimeout(3000);assert.deepEqual(await big(),[false,false]);
    const roles=await a.evaluate(({Menu})=>Menu.getApplicationMenu().items.flatMap(i=>i.submenu.items.map(x=>x.role)));for(const r of['paste','copy','quit','close'])assert.ok(roles.includes(r),'thiếu '+r);
    console.log('mac',process.arch,await w.evaluate(()=>[navigator.language,DESK.mac]));assert.match(await w.evaluate(()=>navigator.language),/^vi/)}
  await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(x=>x.getBounds().width>400).show());
  await w.mouse.move(600,400);await w.mouse.move(640,420); // nút tự ẩn khi đồng hồ chạy, nhích chuột cho hiện lại
  await w.click('#dock [data-p=sound]');await w.click('text=Cắm trại');await w.waitForTimeout(2500);assert.ok(await w.evaluate(()=>!!bus.fire.src));
  await w.evaluate(()=>{S.timer.at-=S.timer.left-600});await w.waitForTimeout(2000);assert.ok(await w.isVisible('dialog.fin'));await w.keyboard.press('Escape');await w.waitForTimeout(400);
  await w.evaluate(()=>showWeek(0));await w.waitForTimeout(1200);await w.click('text=Sao chép ảnh');await w.waitForTimeout(1200);console.log('week',await w.evaluate(()=>[!!document.querySelector('.card canvas'),document.querySelector('.dlg-foot').innerText]));await w.keyboard.press('Escape');await w.waitForTimeout(400);
  await w.evaluate(()=>{S.events.push({id:'e',name:'Thi',date:dkey(plus(42))});save();countdown()});console.log('count',await w.innerText('#count'));
  const n=await w.evaluate(async()=>{const o=S.scene;for(const s in SCENES){S.scene=s;theme();await new Promise(r=>setTimeout(r,120))}S.scene=o;theme();return Object.keys(SCENES).length});console.log('scenes',n);
  await w.screenshot({path:'app.png'});await w.evaluate(()=>saveNow());await w.waitForTimeout(1500);
  await a.evaluate(({app})=>app.quit()).catch(()=>{});await new Promise(r=>setTimeout(r,2500));
  [a,w]=await open();assert.equal(await w.evaluate(()=>S.tasks[0].title),'Ôn thi');assert.equal(await w.evaluate(()=>S.events.length),1);assert.equal(await w.locator('dialog').count(),0);console.log('data kept, origin',await w.evaluate(()=>location.origin));
  await a.evaluate(({app})=>app.quit()).catch(()=>{});
  assert.deepEqual(errs,[]);console.log('SMOKE OK');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});

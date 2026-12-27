// Mở app đã đóng gói và thử các chức năng chính
const{_electron}=require('playwright-core'),os=require('os'),fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{
  const data=fs.mkdtempSync(path.join(os.tmpdir(),'mb-')),env={...process.env,MOTBUOI_DATA:data,MOTBUOI_TEST:'1'},exe=process.argv[2];
  const open=async()=>{const a=await _electron.launch({executablePath:exe,env}),w=await a.firstWindow();await w.waitForSelector('#start');await w.waitForTimeout(1500);return[a,w]};
  let[a,w]=await open();const errs=[];w.on('pageerror',e=>errs.push(String(e)));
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
  await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(x=>x.getBounds().width>400).show());
  await w.click('#dock [data-p=sound]');await w.click('text=Cắm trại');await w.waitForTimeout(2500);assert.ok(await w.evaluate(()=>!!bus.fire.src));
  const n=await w.evaluate(async()=>{const o=S.scene;for(const s in SCENES){S.scene=s;theme();await new Promise(r=>setTimeout(r,120))}S.scene=o;theme();return Object.keys(SCENES).length});console.log('scenes',n);
  await w.screenshot({path:'app.png'});await w.evaluate(()=>saveNow());await w.waitForTimeout(1500);
  await a.evaluate(({app})=>app.quit()).catch(()=>{});await new Promise(r=>setTimeout(r,2500));
  [a,w]=await open();assert.equal(await w.evaluate(()=>S.tasks[0].title),'Ôn thi');console.log('data kept, origin',await w.evaluate(()=>location.origin));
  await a.evaluate(({app})=>app.quit()).catch(()=>{});
  assert.deepEqual(errs,[]);console.log('SMOKE OK');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});

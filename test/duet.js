// Thử Duet với hai app chạy cùng lúc. Trước đó mở máy chủ thử: cd may-chu && npm run dev
// Chạy: node test/duet.js [đường dẫn app đã đóng gói]
const{_electron}=require('playwright-core'),os=require('os'),fs=require('fs'),path=require('path'),assert=require('assert');
const HOST=process.env.DUET||'127.0.0.1:8787',root=path.join(__dirname,'..'),exe=process.argv[2]||require('electron'),shots=process.env.ANH||'';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,msg,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return;await wait(100)}assert.fail('Chờ quá lâu: '+msg)};
(async()=>{
  const errs=[],dirs={};
  const open=async(name,skew=0)=>{dirs[name]||=fs.mkdtempSync(path.join(os.tmpdir(),'mb-duet-'));
    const a=await _electron.launch({executablePath:exe,args:[...(process.argv[2]?[]:[root]),'--no-proxy-server',...(process.platform==='linux'?['--no-sandbox']:[])],env:{...process.env,MOTBUOI_DATA:dirs[name],MOTBUOI_TEST:'1'}});
    const w=await a.firstWindow();w.on('pageerror',e=>errs.push(name+': '+e));w.setDefaultTimeout(8000);
    if(skew){await w.addInitScript(k=>{const n=Date.now;Date.now=()=>n()+k},skew);await w.reload()} // giả lập máy sai giờ
    await w.waitForSelector('#start');await w.waitForTimeout(1500);if(await w.isVisible('dialog.intro')){await w.click('dialog >> text=Bỏ qua');await wait(400)}return{a,w,ev:f=>w.evaluate(f)}};
  const[A,B]=await Promise.all([open('Tùng'),open('Linh',95000)]);
  const timer=()=>{const t=T();return JSON.stringify([t.n,t.mode,t.status,t.dur])},same=async m=>until(async()=>await A.ev(timer)===await B.ev(timer),m);
  const shot=async(x,n)=>shots&&x.w.screenshot({path:path.join(shots,n+'.png')});
  // nút tự ẩn khi đồng hồ chạy, nhích chuột cho hiện lại như người dùng thật
  const tap=async(x,q)=>{await x.w.mouse.move(500+Math.random()*50,560);await x.w.click(q)};
  const enter=async(x,name,code)=>{await x.w.evaluate(([h,n])=>{S.duet.url=h;S.duet.name=n;openP('duet')},[HOST,name]);
    if(code){await x.w.fill('.duet form input',code);await x.w.click('.duet form button')}else await x.w.click('text=Tạo phòng mới');await until(()=>x.ev(()=>D.on),name+' vào phòng')};

  await B.w.fill('#q','Ôn chương tích phân');await B.w.press('#q','Enter');
  await enter(A,'Tùng');const code=await A.w.textContent('.code strong');console.log('phòng',code);await shot(A,'1-cho');
  await enter(B,'Linh','ZZZZZZ').catch(()=>{});assert.match(await B.w.textContent('.duet .err'),/Không thấy phòng/);
  await enter(B,'Linh',code.toLowerCase());
  await until(async()=>/Linh/.test(await A.w.textContent('#pair')),'A thấy B');await same('khớp lúc vào');

  // 2. Đồng hồ chung, kể cả khi giờ hai máy lệch nhau 95 giây
  await tap(A,'#start');await until(()=>B.ev(()=>T().status==='run'),'B chạy theo');await same('chạy');await wait(1200);
  const l=await Promise.all([A.ev(()=>left()),B.ev(()=>left())]);console.log('còn lại',l);assert.ok(Math.abs(l[0]-l[1])<250,'lệch quá 0,25 giây');
  assert.match(await A.w.textContent('#pair'),/Linh.*Đang tập trung: Ôn chương tích phân/);
  await tap(B,'#start');await until(()=>A.ev(()=>T().status==='pause'),'A dừng theo');await tap(A,'#start');await until(()=>B.ev(()=>T().status==='run'),'B tiếp tục theo');
  // 3. Ẩn việc, rời đi, quay lại
  await B.w.click('.duet .sw');await until(async()=>!/tích phân/.test(await A.w.textContent('#pair')),'ẩn tên việc');
  await B.w.click('text=Mình rời đi một lát');await until(async()=>/Rời đi/.test(await A.w.textContent('#pair')),'rời đi');await wait(800);await shot(A,'2-roi-di');
  await B.w.mouse.click(640,300);await until(async()=>!/Rời đi/.test(await A.w.textContent('#pair')),'quay lại');
  if(await B.ev(()=>T().status)!=='run'){await tap(B,'#start');await until(()=>A.ev(()=>T().status==='run'),'chạy lại')}
  // 4. Mặt trời và mặt trăng lại gần nhau
  await A.ev(()=>{closeP('tasks');closeP('duet')});for(const[p,n]of[[.45,'3-giua-phien'],[.97,'4-sap-gap']]){await A.w.evaluate(p=>{const t=T();t.at=Date.now()-(t.dur-60000*0)*p;t.left=t.dur;t.since=t.at;t.joined=false;ui()},p);await same('đổi giờ');await until(()=>B.w.evaluate(p=>Math.abs(prog()-p)<.01,p),'B theo');await wait(2500);await shot(A,n)}
  const s=await A.ev(()=>({...sky}));console.log('bầu trời',s);assert.ok(s.b-s.a<.05);
  // hết giờ tự nhiên: cả hai cùng sang giờ nghỉ, mỗi máy ghi đúng một phiên
  for(const x of[A,B])await x.ev(()=>{S.sessions=[];T().since=T().at;T().joined=false});
  await A.ev(()=>{const t=T();t.at-=left()-1200;ui()});await until(()=>B.ev(()=>T().mode==='short'),'B nghỉ');await until(()=>A.ev(()=>T().mode==='short'),'A nghỉ');await same('nghỉ khớp');await wait(600);
  assert.deepEqual([await A.ev(()=>S.sessions.length),await B.ev(()=>S.sessions.length)],[1,1]);assert.deepEqual([await A.ev(()=>S.cycle),await B.ev(()=>S.cycle)],[1,1]);
  // 6. Cổ vũ lúc nghỉ
  await until(()=>A.w.isVisible('dialog.fin .cheer'),'nút cổ vũ');await A.w.click('dialog.fin .cheer >> nth=1');await until(()=>B.w.isVisible('.float'),'B nhận cổ vũ');await wait(700);await shot(B,'5-co-vu');
  await A.w.keyboard.press('Escape');await B.w.keyboard.press('Escape');await wait(400);await A.w.mouse.move(600,400);await wait(3500);await shot(A,'6-gio-nghi');
  await tap(A,'#finish');await same('hết nghỉ');assert.equal(await A.w.isVisible('#cheers'),false);
  // hai người bấm cùng lúc
  for(let i=0;i<4;i++){await Promise.all([tap(A,'#start'),tap(B,'#start')]);await wait(300);await same('bấm cùng lúc '+i)}
  if(await A.ev(()=>T().status)!=='run'){await tap(A,'#start');await same('chạy')}
  // đặt lại rồi hoàn tác
  await tap(A,'#reset');await until(()=>B.ev(()=>T().status==='idle'),'đặt lại');await A.w.click('.toast >> text=Hoàn tác');await until(()=>B.ev(()=>T().status==='pause'),'hoàn tác');await same('hoàn tác');
  // mất mạng: đồng hồ vẫn chạy, nối lại thì khớp
  await B.ev(()=>{D.ws.close()});await until(()=>B.ev(()=>!D.open),'mất mạng');await tap(B,'#start');await until(()=>B.ev(()=>D.open),'nối lại');await until(()=>A.ev(()=>T().status==='run'),'gửi phần đổi lúc mất mạng');await same('sau khi nối lại');
  // đóng hẳn app rồi mở lại
  await B.ev(()=>saveNow());await wait(500);await B.a.evaluate(({app})=>app.exit()).catch(()=>{});await until(async()=>/Mất kết nối/.test(await A.w.textContent('#pair')),'A thấy B mất kết nối');
  const B2=await open('Linh',95000);await B2.w.click('.toast >> text=Vào lại');await until(()=>B2.ev(()=>D.on&&T().status==='run'),'vào lại');assert.equal(await B2.ev(()=>D.role),1);
  await B2.ev(()=>{openP('duet')});await wait(400);await shot(B2,'7-bang-duet');await B2.w.click('text=Rời phòng');await until(async()=>/Đang chờ/.test(await A.w.textContent('#pair')),'A thấy B rời');
  assert.equal(await B2.ev(()=>T().status),'run'); // rời phòng thì đồng hồ riêng vẫn chạy
  assert.deepEqual(errs,[]);console.log('DUET OK');for(const x of[A,B2])await x.a.evaluate(({app})=>app.exit()).catch(()=>{});process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});

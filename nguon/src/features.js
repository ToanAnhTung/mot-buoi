/* ---------- Bản 1.2: chào người mới, kết thúc phiên, tổng kết tuần, đếm ngược ---------- */
function dialog(cls,label,...kids){ // hộp thoại dùng chung, Esc để đóng
  const d=h('dialog',{class:'dlg '+cls,'aria-label':label},...kids);let gone=0;
  d.bye=()=>{if(gone)return;gone=1;after(anim(d,[{},{opacity:0,transform:'translateY(10px) scale(.98)'}],150,{fill:'forwards'}),()=>{d.close();d.remove();d.onbye?.()})};
  d.addEventListener('cancel',e=>{e.preventDefault();d.bye()});
  document.body.append(d);d.showModal();document.body.classList.remove('quiet');anim(d,[{opacity:0,transform:'translateY(20px) scale(.97)'},{opacity:1,transform:'none'}],280);return d;
}
const thumb=(id,p,w=320,hh=200)=>{const c=h('canvas',{width:w,height:hh});paint(c.getContext('2d'),w,hh,id,p,3,0);return c};
const dayStart=d=>{d=new Date(d);d.setHours(0,0,0,0);return d};
const secOn=d=>S.sessions.reduce((a,s)=>a+(dkey(s.end)===dkey(d)?s.sec:0),0);
function streak(){const has=new Set(S.sessions.map(s=>dkey(s.end)));let n=0;for(let i=has.has(dkey())?0:1;has.has(dkey(plus(-i)));i++)n++;return n}

/* Mở app: cảnh hiện dần, các phần trượt nhẹ lên lần lượt. Dùng "translate" để không đè lên transform sẵn có */
async function enter(){
  const first=document.body.classList.contains('boot');
  if(first)await new Promise(r=>{const t=setTimeout(r,300);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(t);r()}))});
  document.body.classList.remove('boot');if(calm.matches)return;
  if(first)for(const e of[cv,$('#photo')])anim(e,[{opacity:0},{}],700,{easing:'ease-out'});
  const E=[['.where',0],['#tools',40],['#pair',70],['#current',90],['#time',130],['#modes',210],['.actions',270],['#under',330],['.dock',300]].map(([q,d])=>[$(q),d]);Object.keys(S.open).forEach((k,i)=>made[k]&&E.push([made[k].p,240+i*60]));
  await Promise.all(E.map(([e,d])=>{e.getAnimations().forEach(a=>a.id==='enter'&&a.cancel());const a=anim(e,[{opacity:0,translate:'0 30px'},{translate:'0 0'}],620,{delay:d,fill:'backwards',easing:'cubic-bezier(.16,.84,.3,1)'});a.id='enter';return a.finished.catch(()=>{})}));
}

/* 1. Chào người dùng mới */
function intro(){
  let step=0,task='',min=S.set.focus;const box=h('div',{class:'hello'});
  const end=go=>{S.intro=true;if(go&&task.trim()){const t=parse(task.trim());if(t){S.tasks.push(t);S.current=t.id}}
    if(go){if(min!==S.set.focus)S.set.focus=min;S.timer=mk('focus')}saveNow();ui();d.bye();if(go)start()};
  const d=dialog('intro','Làm quen với Một buổi',box);d.onbye=()=>{S.intro=true;saveNow()};
  const nav=(next,fn)=>h('div',{class:'dlg-foot'},step?h('button',{class:'btn',onclick:()=>{step--;show()}},'Quay lại'):h('button',{class:'btn',onclick:()=>end(false)},'Bỏ qua'),h('span',{class:'dots','aria-label':`Bước ${step+1} trong 3`},[0,1,2].map(i=>h('i',{class:i===step?'on':null}))),h('button',{class:'btn main',onclick:fn||(()=>{step++;show()})},next));
  function show(){
    if(step===0)fill(box,h('h2',{},'Chọn nơi bạn muốn ngồi'),h('p',{class:'soft'},'Mặt trời hoặc mặt trăng sẽ đi hết bầu trời cùng phiên làm việc. Đổi cảnh lúc nào cũng được.'),
      h('div',{class:'pick-sc'},Object.entries(SCENES).map(([id,s])=>h('button',{class:'sc','data-id':id,'aria-pressed':String(S.scene===id),onclick:()=>{S.scene=id;theme();save();box.querySelectorAll('.sc').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.id===id)))}},thumb(id,.78),s.name))),nav('Tiếp tục'));
    if(step===1){const q=h('input',{class:'field big',value:task,placeholder:'Ví dụ: Ôn chương tích phân','aria-label':'Việc muốn làm',autocomplete:'off',oninput:e=>task=e.target.value,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();step++;show()}}});
      const ch=h('div',{class:'chips'},[15,25,45,60].map(n=>h('button',{class:'chip','aria-pressed':String(min===n),onclick:e=>{min=n;[...ch.children].forEach(x=>x.setAttribute('aria-pressed',String(x===e.currentTarget)))}},n+' phút')));
      fill(box,h('h2',{},'Bạn muốn làm xong việc gì?'),h('p',{class:'soft'},'Chọn một việc thôi. Những việc khác thêm sau trong bảng Nhiệm vụ.'),q,h('h3',{},'Tập trung trong bao lâu'),ch,nav('Tiếp tục'));q.focus()}
    if(step===2)fill(box,h('h2',{},'Sẵn sàng'),h('p',{class:'soft'},`${(task.trim()&&parse(task.trim(),true)?.title)||'Chưa chọn việc'}, ${min} phút, ${S.scene==='custom'?'ảnh của bạn':SCENES[S.scene].name}.`),
      h('ul',{class:'tips'},[['play','Bấm phím cách để chạy hoặc tạm dừng'],['settings','Kéo lên xuống trên con số để đổi phút'],['sound','Mở Âm thanh để thêm tiếng mưa, tiếng sóng'],...(DESK?[['pip',DESK.mac?'Đóng cửa sổ thì đồng hồ vẫn chạy trên thanh menu, không mất phiên':'Đóng cửa sổ khi đang chạy thì app thu xuống khay, không mất phiên']]:[])].map(([i,t])=>h('li',{},icon(i),t))),nav('Bắt đầu',()=>end(true)));
    anim(box,[{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],220);
  }
  show();
}

/* 3. Màn hình kết thúc phiên */
let doneDlg=null,doneNow=null;
function showDone(sec){
  doneDlg?.bye();const td=secOn(new Date()),goal=S.set.goal*60,k=S.tasks.find(t=>t.id===S.current&&!t.done),n=S.sessions.filter(s=>dkey(s.end)===dkey()).length,st=streak(),was=Math.max(0,td-sec);
  const line=h('p',{class:'soft next','aria-live':'off'}),fillBar=h('i',{style:`width:${Math.min(100,td/goal*100)}%`});
  const tick=k&&h('button',{class:'done-task',role:'checkbox','aria-checked':'false',onclick:()=>{const on=!k.done;k.done=on?Date.now():0;S.current=on?null:k.id;tick.setAttribute('aria-checked',String(on));tick.firstChild.setAttribute('aria-checked',String(on));if(on)anim(tick.firstChild,[{transform:'scale(.8)'},{transform:'scale(1.18)'},{transform:'none'}],280);save();ui()}},h('span',{class:'check','aria-checked':'false'},icon('check')),h('span',{},h('b',{},k.title),h('small',{},'Bấm để đánh dấu đã xong')));
  const onBreak=()=>T().mode==='short'||T().mode==='long',main=h('button',{class:'btn main',onclick:()=>{if(onBreak()&&T().status!=='run')start();d.bye()}}),more=h('button',{class:'btn',onclick:()=>{S.timer=mk('focus');d.bye();start()}},'Làm tiếp luôn');
  const art=S.scene==='custom'?null:h('div',{class:'art'},thumb(S.scene,.97,960,340));
  const d=doneDlg=dialog('fin','Xong một phiên',art,h('div',{class:'fin-body'},h('h2',{},`Xong ${dur(sec)}`),h('p',{class:'soft'},`Phiên thứ ${n} hôm nay${st>1?`, ${st} ngày liên tiếp`:''}`),
    h('div',{class:'goal'},fillBar),h('p',{class:'soft'},td>=goal?(was<goal?`Vừa chạm mục tiêu ${dur(goal)} hôm nay!`:`Đã đạt mục tiêu, tổng ${dur(td)} hôm nay`):`${dur(td)} hôm nay, còn ${dur(goal-td)} nữa là đạt mục tiêu`),tick,line,h('div',{class:'cheers'},cheerRow()),h('div',{class:'dlg-foot'},more,main)));
  d.onbye=()=>{doneDlg=doneNow=null};anim(fillBar,[{width:Math.min(100,was/goal*100)+'%'},{width:fillBar.style.width}],900,{delay:250,fill:'backwards'});
  doneNow=()=>{if(!onBreak()){d.bye();return}const run=T().status==='run',s=Math.ceil(left()/1000),x=`${s/60|0}:${String(s%60).padStart(2,'0')}`;const a=run?`Đang nghỉ, còn ${x}`:'Đứng dậy, uống nước rồi quay lại.',b=run?'Nghỉ ngơi':`Nghỉ ${Math.round(T().dur/6e4)} phút`;if(line.textContent!==a)line.textContent=a;if(main.textContent!==b)main.textContent=b};
  doneNow();main.focus();
}

/* 6. Ảnh tổng kết tuần */
const monday=(off=0)=>{const d=dayStart(new Date());d.setDate(d.getDate()-(d.getDay()+6)%7+off*7);return d};
function weekData(off){
  const m=monday(off),end=plus(7,m),days=[...Array(7)].map((_,i)=>plus(i,m)),sec=days.map(secOn),ss=S.sessions.filter(s=>s.end>=+m&&s.end<+end),by={};for(const s of ss)if(s.list)by[s.list]=(by[s.list]||0)+s.sec;
  return{m,days,sec,tot:sec.reduce((a,b)=>a+b,0),n:ss.length,tasks:S.tasks.filter(t=>t.done>=+m&&t.done<+end).length,active:sec.filter(Boolean).length,top:Object.entries(by).sort((a,b)=>b[1]-a[1])[0]?.[0]};
}
async function weekCard(off){
  await Promise.all(['600 100px Phudu','500 100px Phudu','600 30px "Be Vietnam Pro"','400 30px "Be Vietnam Pro"'].map(f=>document.fonts.load(f,'Một buổi 0123 ổữđ')));
  const D=weekData(off),W=1080,H=1350,cv=h('canvas',{width:W,height:H}),c=cv.getContext('2d'),cu=S.scene==='custom',th=cu?{ink:'#1b2024',paper:'#fbf6ea',sun:'#ffc774'}:SCENES[S.scene];
  if(cu&&photo){const im=new Image();im.src=photo;await im.decode();const s=Math.max(W/im.width,H/im.height);c.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s)}
  else paint(c,W,H,cu?'halong':S.scene,.62,3,0);
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,th.ink+'55');g.addColorStop(.35,th.ink+'10');g.addColorStop(.55,th.ink+'99');g.addColorStop(.72,th.ink+'f2');g.addColorStop(1,th.ink);c.fillStyle=g;c.fillRect(0,0,W,H);
  const txt=(s,x,y,f,col=th.paper,al='left',mw)=>{c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y,mw)},dm=d=>`${d.getDate()}/${d.getMonth()+1}`,soft=th.paper+'c8';
  c.shadowColor='#0006';c.shadowBlur=24;
  const hr=D.tot/3600|0,mi=Math.round(D.tot%3600/60),big=hr?`${hr} giờ${mi?` ${mi} phút`:''}`:`${mi} phút`;
  txt(`Tuần ${dm(D.days[0])} đến ${dm(D.days[6])}`,80,528,'600 36px "Be Vietnam Pro"');{let z=170;c.font=`600 ${z}px Phudu`;while(z>80&&c.measureText(big).width>W-160)c.font=`600 ${z-=4}px Phudu`;txt(big,76,706,`600 ${z}px Phudu`)};txt(D.active===7?'tập trung, không nghỉ ngày nào':`tập trung trong ${D.active} ngày`,80,776,'600 38px "Be Vietnam Pro"',th.sun);c.shadowBlur=0;
  const mx=Math.max(...D.sec,1),bw=(W-160)/7,Y=1050;D.sec.forEach((s,i)=>{const x=80+i*bw+bw*.16,b=bw*.68,hh=Math.max(6,s/mx*190);c.fillStyle=s?(s===mx?th.sun:th.sun+'99'):th.paper+'30';c.beginPath();c.roundRect(x,Y-hh,b,hh,[10,10,0,0]);c.fill();txt(['T2','T3','T4','T5','T6','T7','CN'][i],x+b/2,Y+42,'600 27px "Be Vietnam Pro"',soft,'center')});
  [[D.n,'phiên'],[D.tasks,'việc đã xong'],[streak(),'ngày liên tiếp']].slice(0,off?2:3).forEach(([v,l],i)=>{const x=80+i*307;txt(String(v),x,1192,'600 72px Phudu');txt(l,x,1232,'400 28px "Be Vietnam Pro"',soft)});
  txt('Một buổi',80,1304,'600 34px Phudu',th.sun);if(D.top)txt(`Nhiều nhất: ${D.top}`,W-80,1302,'400 27px "Be Vietnam Pro"',soft,'right',520);
  return cv;
}
function showWeek(off=0){
  let cv=null;const hold=h('div',{class:'card'}),blob=()=>new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(),'image/png'));
  const tabs=h('div',{class:'chips'},[['Tuần này',0],['Tuần trước',-1]].map(([n,o])=>h('button',{class:'chip','data-o':o,onclick:()=>show(o)},n)));
  const sv=h('button',{class:'btn main',onclick:async()=>{const a=h('a',{href:URL.createObjectURL(await blob()),download:`mot-buoi-tuan-${dkey(monday(off))}.png`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}},'Lưu ảnh'),
    cp=h('button',{class:'btn',onclick:async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob()})]);cp.textContent='Đã sao chép';setTimeout(()=>cp.textContent='Sao chép ảnh',2000)}catch(e){cp.textContent='Không sao chép được, hãy lưu ảnh'}}},'Sao chép ảnh');
  const d=dialog('week','Tổng kết tuần',h('div',{class:'dlg-head'},h('h2',{},'Tổng kết tuần'),h('button',{class:'icon','aria-label':'Đóng',onclick:()=>d.bye()},icon('x'))),tabs,hold,h('div',{class:'dlg-foot'},cp,sv));
  async function show(o){off=o;[...tabs.children].forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.o===o)));const no=!weekData(o).tot;sv.disabled=cp.disabled=no;
    if(no){fill(hold,h('div',{class:'empty'},h('strong',{},'Tuần này chưa có phiên nào'.replace('này',o?'trước':'này')),'Hoàn thành một phiên tập trung để có ảnh tổng kết.'));return}
    const x=await weekCard(o);if(off!==o)return;cv=x;cv.setAttribute('role','img');cv.setAttribute('aria-label',`Ảnh tổng kết: ${dur(weekData(o).tot)}`);fill(hold,cv);anim(cv,[{opacity:0},{opacity:1}],240)}
  show(off);
}
function weekHello(){const k=dkey(monday());if(S.weekSeen===k)return;const old=S.weekSeen;S.weekSeen=k;save();if(old&&weekData(-1).tot)toast(`Tuần trước bạn tập trung ${dur(weekData(-1).tot)}`,'Xem tổng kết',()=>showWeek(-1),{ms:15000})}

/* 10. Đếm ngược tới ngày quan trọng */
const daysTo=s=>{const[y,m,d]=s.split('-').map(Number),n=new Date();return Math.round((Date.UTC(y,m-1,d)-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
const leftText=n=>n<0?`Đã qua ${-n} ngày`:n===0?'Hôm nay':n===1?'Ngày mai':`Còn ${n} ngày`;
const upcoming=()=>S.events.filter(e=>daysTo(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1);
function countdown(){const el=$('#count'),up=upcoming(),e=up.find(x=>x.id===S.pin)||up[0];const n=e&&daysTo(e.date),key=e?e.name+n:'';if(el.dataset.k===key)return;el.dataset.k=key;el.classList.toggle('none',!e);
  fill(el,e?[h('strong',{},leftText(n)),h('span',{},e.name)]:h('span',{},'Thêm ngày đếm ngược'));el.setAttribute('aria-label',e?`${e.name}: ${leftText(n)}`:'Thêm ngày đếm ngược')}
NAMES.events='Đếm ngược';
draw.events=init=>{const b=made.events?.b;if(!b)return;
  if(!b.firstChild){const n=h('input',{class:'field',placeholder:'Ví dụ: Thi cuối kỳ','aria-label':'Tên ngày quan trọng',maxlength:60,autocomplete:'off'}),d=h('input',{class:'field',type:'date','aria-label':'Ngày',required:true});
    b.append(h('form',{class:'ev-add',onsubmit:e=>{e.preventDefault();const v=n.value.trim();if(!v){n.focus();return}if(!d.value)return;S.events.push({id:uid(),name:v,date:d.value});n.value='';d.value='';save();countdown();draw.events()}},n,h('div',{class:'add'},d,h('button',{class:'btn main'},'Thêm'))),h('div',{}))}
  const L=[...upcoming(),...S.events.filter(e=>daysTo(e.date)<0).sort((a,c)=>a.date<c.date?1:-1)],shownId=(upcoming().find(x=>x.id===S.pin)||upcoming()[0])?.id;
  fill(b.lastChild,L.length?L.map(e=>{const n=daysTo(e.date),on=e.id===shownId;return h('div',{class:'ev'+(n<0?' past':'')},h('span',{},h('b',{},leftText(n)),h('small',{},`${e.name}, ${e.date.split('-').reverse().join('/')}`)),n>=0&&h('button',{class:'pick','aria-pressed':String(on),onclick:()=>{S.pin=e.id;save();countdown();draw.events()}},on?'Đang hiện':'Hiện'),
    h('button',{class:'icon','aria-label':'Xóa '+e.name,onclick:()=>{const i=S.events.indexOf(e);S.events.splice(i,1);save();countdown();draw.events();toast('Đã xóa ngày đếm ngược','Hoàn tác',()=>{S.events.splice(i,0,e);save();countdown();draw.events()})}},icon('trash')))}):h('div',{class:'empty'},h('strong',{},'Chưa có ngày nào'),'Thêm ngày thi hoặc hạn nộp, số ngày còn lại sẽ hiện ở góc trên.'));
};
$('#count').onclick=()=>flip('events');

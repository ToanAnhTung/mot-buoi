'use strict';
const DESK=window.desktop||null; // có khi chạy trong app Windows hoặc Mac
const $=s=>document.querySelector(s);
const P={
 tasks:'M4 6.5l1.5 1.5L8.5 5M4 13.5l1.5 1.5 3-3M4 20h4M12 6.5h8M12 13.5h8M12 20h8',sound:'M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11',notes:'M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h4',stats:'M4 20h16M7 16v-5M12 16V6M17 16v-8',scenes:'M3 19l6-9 4 5.500 2.500-3L21 19zM16.500 8a1.700 1.700 0 100-3.400 1.700 1.700 0 000 3.400',
 pip:'M4 5h16v14H4zM12 12h6v5h-6z',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',settings:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400',help:'M9.200 9a2.900 2.900 0 115 2c-1.200 1-2.200 1.500-2.200 3M12 17.500v.2M12 21a9 9 0 100-18 9 9 0 000 18',
 grip:'M9 6v.1M9 12v.1M9 18v.1M15 6v.1M15 12v.1M15 18v.1',
 duet:'M8.500 15.500a3.500 3.500 0 100-7 3.500 3.500 0 000 7M8.500 3.500v1.500M8.500 19v1.500M1.500 12h1M3.600 7.100l1 1M3.600 16.900l1-1M21 15.500A5.500 5.500 0 1116.500 7a4.500 4.500 0 004.500 8.500z',copy:'M9 9h11v11H9zM5 15H4V4h11v1',
 x:'M6 6l12 12M18 6L6 18',check:'M5 12.500l4.500 4.500L19 7.500',plus:'M12 5v14M5 12h14',trash:'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13',up:'M6 14l6-6 6 6',down:'M6 10l6 6 6-6',play:'M8 5.500v13l10.500-6.500z',pause:'M8.500 6v12M15.500 6v12',next:'M6 6v12l9-6zM18 6v12',
 rain:'M7 14a4 4 0 01.500-8 5 5 0 019.300 1A3.500 3.500 0 0117 14M8 17l-1 3M12.500 17l-1 3M17 17l-1 3',bolt:'M7 13a4 4 0 01.500-8 5 5 0 019.300 1A3.500 3.500 0 0117 13M12.500 11l-2.500 4.500h4L11.500 20',wave:'M3 9c3-3 5 0 9 0s5-3 9 0M3 15c3-3 5 0 9 0s5-3 9 0',wind:'M3 9h11a2.500 2.500 0 10-2.500-2.500M3 13h15a2.500 2.500 0 11-2.500 2.500M3 17h8',fire:'M12 3c1 4 5.500 6 5.500 11a5.500 5.500 0 01-11 0c0-2.500 1.500-4 2.500-5 .5 1.500 1 2 2 2.500C11 9 10.500 6 12 3z',leaf:'M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l8-8',train:'M6 4h12v12H6zM6 10.500h12M9 13.200v.1M15 13.200v.1M8 16l-2 4M16 16l2 4',fan:'M12 12m-1.500 0a1.500 1.500 0 103 0 1.500 1.500 0 10-3 0M12 10.500C10 4 17 3 16 7c-.5 2-2 3-4 3.500M13.500 12c6.500-2 7.500 5 3.500 4-2-.5-3-2-3.500-4M12 13.500c2 6.500-5 7.500-4 3.500.5-2 2-3 4-3.500M10.500 12C4 14 3 7 7 8c2 .5 3 2 3.500 4',noise:'M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',P[n]);s.append(p);return s};
function h(tag,a={},...kids){const e=document.createElement(tag);for(const k in a){const v=a[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='value')e.value=v;else if(k==='checked')e.checked=v;else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}e.append(...kids.flat(9).filter(x=>x!=null&&x!==false));return e}
const fill=(e,...k)=>e.replaceChildren(...k.flat(9).filter(x=>x!=null&&x!==false));
// Chuyển động: một chỗ duy nhất, tự tắt khi máy bật giảm chuyển động
const calm=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.2,.85,.25,1)';
const anim=(el,kf,ms=220,o={})=>calm.matches?{finished:Promise.resolve(),cancel(){}}:el.animate(kf,{duration:ms,easing:EASE,...o});
const after=(a,f)=>a.finished.then(f,()=>{});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const dkey=(d=new Date())=>{d=new Date(d);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const plus=(n,d=new Date())=>{d=new Date(d);d.setDate(d.getDate()+n);return d};
const dur=s=>{const m=Math.round(s/60);return m<60?`${m} phút`:`${m/60|0} giờ${m%60?' '+m%60+' phút':''}`};

/* ---------- Dữ liệu ---------- */
const KEY='mot-buoi-v1';
const fresh=()=>({set:{focus:25,short:5,long:15,every:4,autoBreak:true,autoFocus:false,goal:120,bell:'chuong',bellVol:.7,notify:false,sync:false,quiet:true,motion:true,done:true},
  scene:'halong',tasks:[],lists:['Công việc','Học tập','Cá nhân'],current:null,sessions:[],notes:[{id:uid(),text:''}],note:0,
  mix:{rain:{on:false,vol:.6}},music:{id:null,vol:.5},open:{tasks:true},pos:{},cycle:0,timer:null,intro:false,events:[],pin:null,weekSeen:'',duet:{name:'',hide:false,url:'',code:'',id:''}});
let S=fresh();
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function adopt(d){ // nhận dữ liệu đã lưu hoặc file nhập, bỏ phần sai kiểu
  const f=fresh();if(!obj(d))return f;const o={...f};
  for(const k in f)if(k in d&&(f[k]===null||(Array.isArray(f[k])?Array.isArray(d[k]):typeof d[k]===typeof f[k]&&!Array.isArray(d[k])&&d[k]!==null)))o[k]=d[k];
  o.set={...f.set};for(const k in f.set)if(typeof(d.set||{})[k]===typeof f.set[k])o.set[k]=d.set[k];
  o.tasks=o.tasks.filter(t=>obj(t)&&typeof t.title==='string').map(t=>({id:String(t.id||uid()),title:t.title,done:+t.done||0,list:String(t.list||''),due:/^\d{4}-\d\d-\d\d$/.test(t.due)?t.due:'',hi:!!t.hi,est:+t.est||0,note:String(t.note||''),subs:Array.isArray(t.subs)?t.subs.filter(obj).map(s=>({t:String(s.t),d:!!s.d})):[]}));
  o.sessions=o.sessions.filter(s=>obj(s)&&s.end>0&&s.sec>0);
  o.events=o.events.filter(e=>obj(e)&&typeof e.name==='string'&&/^\d{4}-\d\d-\d\d$/.test(e.date)).map(e=>({id:String(e.id||uid()),name:e.name.slice(0,60),date:e.date}));
  o.lists=o.lists.filter(x=>typeof x==='string'&&x);
  o.notes=o.notes.filter(obj).map(n=>({id:String(n.id||uid()),text:String(n.text||'')}));if(!o.notes.length)o.notes=f.notes;
  o.note=Math.min(Math.max(0,o.note|0),o.notes.length-1);if(o.scene!=='custom'&&!SCENES[o.scene])o.scene='halong';
  {const u=o.duet;o.duet={...f.duet};for(const k in f.duet)if(typeof u[k]===typeof f.duet[k])o.duet[k]=u[k]}
  if(!obj(o.music))o.music=f.music;if(!MUSIC[o.music.id])o.music.id=null;
  if(!obj(o.timer)||!MODES[o.timer.mode])o.timer=null;return o;
}
let saveT,saveBad=false;
function saveNow(){clearTimeout(saveT);try{localStorage.setItem(KEY,JSON.stringify(S));saveBad=false}catch(e){if(!saveBad)toast('Trình duyệt không cho lưu dữ liệu. Hãy xuất bản sao trong Cài đặt.');saveBad=true}}
const save=()=>{clearTimeout(saveT);saveT=setTimeout(saveNow,250)};
// IndexedDB cho ảnh nền và nhạc của bạn
const idb=(mode,fn)=>new Promise((ok,no)=>{const q=indexedDB.open('mot-buoi',1);q.onupgradeneeded=()=>q.result.createObjectStore('files');q.onerror=()=>no(q.error);q.onsuccess=()=>{const t=q.result.transaction('files',mode),r=fn(t.objectStore('files'));t.oncomplete=()=>{ok(r.result);q.result.close()};t.onerror=t.onabort=()=>no(t.error)}});

function toast(msg,act,fn,o={}){ // o.keep: giữ tới khi người dùng chọn
  const box=$('#toasts'),t=h('div',{class:'toast'},h('span',{},msg),act&&h('button',{onclick:()=>{fn();bye()}},act),o.keep&&h('button',{class:'later',onclick:()=>bye()},'Để sau'));let gone,tm;t.keep=o.keep;
  const bye=()=>{if(gone)return;gone=1;t.style.pointerEvents='none';after(anim(t,[{},{opacity:0,transform:'translateY(6px) scale(.97)'}],150,{fill:'forwards'}),()=>t.remove())};
  const arm=()=>tm=o.keep?0:setTimeout(bye,o.ms||(act?6000:3500));t.onpointerenter=()=>clearTimeout(tm);t.onpointerleave=arm;t.bye=bye;
  const old=[...box.children];old.filter(x=>!x.keep).slice(0,-1).forEach(x=>x.bye());
  const y=old.map(x=>x.getBoundingClientRect().top);box.append(t);old.forEach((x,i)=>anim(x,[{transform:`translateY(${y[i]-x.getBoundingClientRect().top}px)`},{transform:'none'}]));
  anim(t,[{opacity:0,transform:'translateY(14px) scale(.97)'},{opacity:1,transform:'none'}]);arm()}

/* ---------- Đồng hồ ---------- */
const MODES={focus:'Tập trung',short:'Nghỉ ngắn',long:'Nghỉ dài',up:'Bấm giờ'};
// Trạng thái phòng Duet (phần còn lại ở duet.js). Trong phòng, hai máy dùng chung số phút của phòng thay cho cài đặt riêng
const D={on:false,cfg:null,why:''},cfg=()=>D.on?D.cfg:S.set;
// n: số thứ tự lượt đồng hồ, để hai máy biết mình đang nói về cùng một phiên
const mk=(mode,min)=>({mode,status:'idle',dur:mode==='up'?0:(min||cfg()[mode])*6e4,left:mode==='up'?0:(min||cfg()[mode])*6e4,at:0,start:0,n:(S.timer?.n|0)+1});
const T=()=>S.timer;
// left: còn lại (đếm lùi) hoặc đã trôi (bấm giờ) tại lúc tạm dừng; at: mốc thời gian khi chạy
const left=(now=Date.now())=>{const t=T();return t.status!=='run'?t.left:t.mode==='up'?t.left+now-t.at:Math.max(0,t.left-(now-t.at))};
const worked=now=>{const t=T();return(t.mode==='up'?left(now):t.dur-left(now))/1000};
const prog=()=>{const t=T();return t.mode==='up'?left()/36e5%1:t.dur?1-left()/t.dur:0};
function start(){const t=T();if(t.status==='run')return;ac();D.why||='start';if(t.status==='idle')t.start=Date.now();t.since??=Date.now();t.at=Date.now();t.status='run';if(S.set.sync)setPlaying(t.mode==='focus'||t.mode==='up');saveNow();ui()}
function pause(){const t=T();D.why||='pause';t.left=left();t.status='pause';if(S.set.sync)setPlaying(false);saveNow();ui()}
const toggle=()=>T().status==='run'?pause():start();
function record(end){ // ghi phiên tập trung từ 1 phút trở lên
  const t=T();if(t.mode!=='focus'&&t.mode!=='up')return 0;let sec=Math.round(worked(end));if(t.joined)sec=Math.min(sec,Math.round((end-t.since)/1000));if(sec<60)return 0; // vào phòng giữa chừng thì chỉ tính từ lúc vào
  const k=S.tasks.find(x=>x.id===S.current);S.sessions.push({id:uid(),end,sec,task:k?k.id:null,title:k?k.title:'',list:k?k.list:''});return sec}
function setMode(m){const t=T();D.why='mode';if(t.status!=='idle'){const s=record(Date.now());if(s)toast(`Đã ghi ${dur(s)} tập trung`)}S.timer=mk(m);saveNow();ui()}
function reset(){const old=JSON.stringify(S.timer),was=T();if(was.status==='idle')return;D.why='reset';if(was.status==='run')pause();const keep=JSON.parse(JSON.stringify(S.timer));S.timer=mk(was.mode,was.mode==='up'?0:undefined);if(S.set.sync)setPlaying(false);saveNow();ui();toast('Đã đặt lại đồng hồ, không ghi phiên này','Hoàn tác',()=>{S.timer=keep;ui();save()})}
function finish(natural,end=Date.now(),chain=true){
  const m=T().mode,s=record(end);let next='focus';D.why=natural?'finish':'skip';
  if(m==='focus'){if(natural||s){S.cycle++;next=S.cycle%cfg().every===0?'long':'short'}else next='short'}
  else if(m==='up')next='up';
  S.timer=mk(next);
  if(natural){bell(S.set.bell,S.set.bellVol);const txt=m==='focus'?'Xong một phiên. Đến giờ nghỉ.':'Hết giờ nghỉ. Quay lại làm việc nhé.';if(!(m==='focus'&&S.set.done&&chain&&s))toast(txt);
    if(S.set.notify&&'Notification'in window&&Notification.permission==='granted'){try{new Notification('Một buổi',{body:txt})}catch(e){}}}
  else if(s)toast(`Đã ghi ${dur(s)} tập trung`);
  if(S.set.sync&&next!=='focus')setPlaying(false);
  if(chain&&(natural||m!=='up')&&(m==='focus'?cfg().autoBreak:next==='focus'&&cfg().autoFocus))start();
  saveNow();ui();if(natural&&m==='focus'&&S.set.done&&chain&&s)showDone(s);
}
function addMin(n){const t=T();if(t.mode==='up')return;D.why='time';const l=Math.max(6e4,left()+n*6e4);t.dur+=l-left();t.left=l;t.at=Date.now();save();ui()}

let lastTxt='',lastSec=-1;
function face(){
  const t=T(),ms=left(),s=t.mode==='up'?Math.floor(ms/1000):Math.ceil(ms/1000),H=t.mode==='up'||s>=6000?s/3600|0:0,M=(s-H*3600)/60|0,pad=n=>String(n).padStart(2,'0');
  const x=(H?H+':':'')+pad(M)+':'+pad(s%60);if(x!==lastTxt){lastTxt=x;const e=$('#time');e.classList.toggle('long',x.length>5);
    const jump=Math.abs(s-lastSec)>1,up=s>lastSec;lastSec=s;
    if(e.children.length!==x.length)e.replaceChildren(...[...x].map(c=>h('i',{class:c===':'?'c':null},h('span',{},c))));
    else[...x].forEach((c,i)=>{const cell=e.children[i],o=cell.lastChild;if(o.textContent===c)return;
      if(!jump&&i>=x.length-2){o.textContent=c;return} // giây chạy thì đổi thẳng cho đỡ xao nhãng
      const n=h('span',{},c),d=up?1:-1;[...cell.children].forEach(k=>k!==o&&k.remove());o.className='out';cell.append(n);
      after(anim(o,[{opacity:1},{opacity:0,transform:`translateY(${-d*.22}em)`}],200,{fill:'forwards'}),()=>o.remove());
      anim(n,[{opacity:0,transform:`translateY(${d*.22}em)`},{opacity:1,transform:'none'}],260)});
    e.setAttribute('aria-label',`${MODES[t.mode]}, ${x}`)}
  const title=t.status==='idle'?'Một buổi – Góc tập trung':`${x} ${MODES[t.mode]}`;if(document.title!==title)document.title=title;
  if(pip){pip.document.querySelector('b').textContent=x}
}
function ui(){
  const t=T(),k=S.tasks.find(x=>x.id===S.current&&!x.done),run=t.status==='run';
  $('#current').textContent=t.mode==='short'||t.mode==='long'?'Rời màn hình, uống nước, nhìn ra xa':k?k.title:'Chọn việc sẽ làm';
  const ms=$('#modes');if(!ms.firstChild)ms.append(h('i',{class:'pill'}),...Object.entries(MODES).map(([m,n])=>h('button',{'data-m':m,onclick:()=>T().mode!==m&&setMode(m)},n))),ms.querySelectorAll('button').forEach(b=>pillFit.observe(b));
  ms.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===t.mode)));pill();
  $('#start').textContent=run?'Tạm dừng':t.status==='pause'?'Tiếp tục':'Bắt đầu';
  const idle=t.status==='idle',up=t.mode==='up';
  $('#reset').textContent=idle&&!up?'Đổi số phút':'Đặt lại';$('#reset').onclick=idle&&!up?editTime:reset;
  $('#finish').textContent=idle?(t.mode==='focus'?'Nghỉ trước':'Bỏ qua nghỉ'):up?'Kết thúc':'Kết thúc sớm';$('#finish').onclick=()=>finish(false);
  $('#reset').style.visibility=$('#finish').style.visibility=idle&&up?'hidden':'';
  const today=S.sessions.filter(s=>dkey(s.end)===dkey()).reduce((a,s)=>a+s.sec,0);
  const n=S.cycle%cfg().every+(t.mode==='focus'?1:0),nth=t.mode==='focus'?`Phiên ${n} trong ${cfg().every}, `:'';
  $('#under').textContent=`${nth}hôm nay đã tập trung ${dur(today)}`.replace(/^h/,'H');
  if(pip){pip.document.querySelector('span').textContent=k?k.title:MODES[t.mode];pip.document.querySelector('button').textContent=$('#start').textContent}
  face();if(S.open.tasks)draw.tasks();if(S.open.stats)draw.stats();duetSync();
}
function pill(snap){const b=$('#modes [aria-pressed=true]'),p=$('#modes .pill');if(!b)return;if(snap)p.style.transition='none';p.style.width=b.offsetWidth+'px';p.style.transform=`translateX(${b.offsetLeft}px)`;if(snap){p.offsetWidth;p.style.transition=''}}
// Phông chữ có thể tải xong sau khi đã đo, làm nút đổi bề rộng: đo lại mỗi khi nút đổi cỡ, không trượt
const pillFit=new ResizeObserver(()=>pill(true));
function setMin(v){const t=T();if(t.status!=='idle'||t.mode==='up')return;v=Math.min(600,Math.max(1,Math.round(v)));if(v*6e4===t.dur)return;D.why='time';S.timer=mk(t.mode,v);save();face();duetSync()}
function editTime(){if(T().status!=='idle'||T().mode==='up')return;$('#time').hidden=true;$('#editTime').hidden=false;$('#editMin').value=T().dur/6e4;$('#editMin').focus();$('#editMin').select();anim($('#editTime'),[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],180)}
function closeEdit(){$('#time').hidden=false;$('#editTime').hidden=true}
$('#editTime').onsubmit=e=>{e.preventDefault();const v=Math.round(+$('#editMin').value);if(v>=1&&v<=600&&T().status==='idle'){D.why='time';S.timer=mk(T().mode,v);save()}closeEdit();ui()};
$('#editMin').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeEdit()}};
$('#editTime').addEventListener('focusout',e=>{if(!$('#editTime').contains(e.relatedTarget))setTimeout(closeEdit,120)});
$('#quick').append(...[15,25,45,60,90].map(n=>h('button',{type:'button',class:'chip',onpointerdown:e=>e.preventDefault(),onclick:()=>{setMin(n);closeEdit();ui()}},n)));
{ // kéo lên/xuống hoặc cuộn trên mặt số để đổi phút, bấm để gõ
  const e=$('#time');let d=null,acc=0,moved=false;
  e.addEventListener('pointerdown',v=>{moved=false;if(T().status==='idle'&&T().mode!=='up'){d={y:v.clientY,m:T().dur/6e4};e.setPointerCapture(v.pointerId)}});
  e.addEventListener('pointermove',v=>{if(!d)return;const dy=d.y-v.clientY;if(!moved&&Math.abs(dy)<6)return;moved=true;e.classList.add('grab');setMin(d.m+Math.round(dy/9))});
  const end=()=>{if(d){d=null;e.classList.remove('grab');if(moved)ui()}};e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
  e.addEventListener('wheel',v=>{if(T().status!=='idle')return;v.preventDefault();acc+=v.deltaY*(v.deltaMode?30:1);if(Math.abs(acc)>=30){const n=Math.trunc(acc/30);acc-=n*30;setMin(T().dur/6e4-Math.max(-5,Math.min(5,n)))}},{passive:false});
  e.onclick=()=>{if(moved){moved=false;return}T().status==='idle'?editTime():toggle()};
}
$('#start').onclick=toggle;$('#current').onclick=()=>{openP('tasks');$('#q')?.focus()};

/* ---------- Bảng công cụ ---------- */
const NAMES={tasks:'Nhiệm vụ',sound:'Âm thanh',notes:'Ghi chú',stats:'Thống kê',scenes:'Khung cảnh',duet:'Duet',settings:'Cài đặt',help:'Phím tắt'};
const draw={},made={};let z=10;
const small=()=>innerWidth<=760;
const home=(r,id)=>id==='tasks'||id==='settings'||id==='help'?[innerWidth-r.width-24,84]:[24,132];
const clampP=(r,x,y)=>[Math.max(8,Math.min(innerWidth-r.width-8,x)),Math.max(8,Math.min(innerHeight-120,y))];
function place(p,id){if(small())return;const r={width:p.offsetWidth,height:p.offsetHeight},[x,y]=clampP(r,...(S.pos[id]||home(r,id)));p.style.left=x+'px';p.style.top=y+'px'}
function settle(p,id,to){ // trượt mượt về vị trí mới
  const a=p.getBoundingClientRect();if(to)S.pos[id]=to;else delete S.pos[id];p.style.transform='';place(p,id);const b=p.getBoundingClientRect();
  anim(p,[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],260);save()}
function grabPanel(p,id,hd){
  let g=null;
  hd.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;const r=p.getBoundingClientRect();g={x:e.clientX,y:e.clientY,l:r.left,t:r.top,w:r.width,h:r.height,sm:small(),ts:e.timeStamp,dy:0};hd.setPointerCapture(e.pointerId)});
  hd.addEventListener('pointermove',e=>{if(!g)return;let dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on&&Math.hypot(dx,dy)<4)return;if(!g.on){g.on=true;p.getAnimations().forEach(a=>a.cancel());p.classList.add('held')}
    if(g.sm){g.dy=Math.max(0,dy);p.style.transform=`translateY(${g.dy}px)`;return}
    const[x,y]=clampP({width:g.w},g.l+dx,g.t+dy);g.nx=x;g.ny=y;p.style.transform=`translate(${x-g.l}px,${y-g.t}px)`});
  const up=e=>{const q=g;g=null;if(!q||!q.on)return;p.classList.remove('held');
    if(q.sm){const v=q.dy/Math.max(1,e.timeStamp-q.ts);if(e.type==='pointerup'&&(q.dy>110||q.dy>30&&v>.5))closeP(id,q.dy);else{p.style.transform='';anim(p,[{transform:`translateY(${q.dy}px)`},{transform:'none'}])}return}
    let x=q.nx,y=q.ny;const m=24,near=28;if(Math.abs(x-m)<near)x=m;if(Math.abs(innerWidth-q.w-m-x)<near)x=innerWidth-q.w-m;if(Math.abs(y-84)<near)y=84;settle(p,id,[x,y])};
  hd.addEventListener('pointerup',up);hd.addEventListener('pointercancel',up);
  hd.addEventListener('dblclick',e=>{if(!small()&&!e.target.closest('button'))settle(p,id,null)});
}
function openP(id){
  if(small()||id!=='tasks')for(const k in S.open)if(k!==id&&(small()||(k!=='tasks'&&!S.pos[k])))closeP(k); // bảng chưa được kéo chỗ khác thì thay nhau
  S.open[id]=true;
  if(!made[id]){const b=h('div',{class:'body'}),p=h('section',{class:'panel'+(id==='stats'?' wide':''),'aria-label':NAMES[id]},h('header',{},h('h2',{},NAMES[id]),h('button',{class:'icon','aria-label':'Đóng',onclick:()=>closeP(id)},icon('x'))),b);
    made[id]={p,b};p.addEventListener('pointerdown',()=>p.style.zIndex=++z);grabPanel(p,id,p.firstChild)}
  const p=made[id].p,was=p.isConnected&&!p.dataset.bye;delete p.dataset.bye;p.inert=false;p.getAnimations().forEach(a=>a.cancel());p.style.transform='';
  if(!p.isConnected){$('#panels').append(p);p.getAnimations().forEach(a=>a.cancel())}p.style.zIndex=++z;draw[id](true);place(p,id);dock();save();
  if(!was)anim(p,small()?[{transform:'translateY(105%)'},{transform:'none'}]:[{opacity:0,transform:'translateY(18px) scale(.965)'},{opacity:1,transform:'none'}],small()?320:240);
}
function closeP(id,from=0){delete S.open[id];const p=made[id]?.p;if(p&&p.isConnected&&!p.dataset.bye){p.dataset.bye=1;p.inert=true;
    after(anim(p,small()?[{transform:`translateY(${from}px)`},{transform:'translateY(115%)'}]:[{opacity:1},{opacity:0,transform:'translateY(10px) scale(.975)'}],small()?220:150,{fill:'forwards',easing:'cubic-bezier(.4,0,.8,.6)'}),()=>{if(p.dataset.bye){p.getAnimations().forEach(a=>a.cancel());p.remove();p.style.transform=''}})}
  dock();save()}
$('#stage').addEventListener('pointerdown',e=>{if(small()&&!e.target.closest('button,input'))Object.keys(S.open).forEach(k=>closeP(k))});
$('#scene').addEventListener('pointerdown',()=>{if(small())Object.keys(S.open).forEach(k=>closeP(k))});
const flip=id=>S.open[id]?closeP(id):openP(id);
function dock(){
  const d=$('#dock');if(!d.firstChild){
    d.append(...['tasks','sound','notes','stats','scenes','duet'].map(id=>h('button',{'data-p':id,onclick:()=>flip(id)},icon(id),NAMES[id])));
    const tool=(n,l,f)=>h('button',{class:'tool','aria-label':l,title:l,onclick:f},icon(n));
    $('#tools').append(tool('pip','Cửa sổ nổi (P)',openPip),tool('full','Toàn màn hình (F)',full),tool('settings','Cài đặt',()=>flip('settings')),tool('help','Phím tắt (?)',()=>flip('help')))}
  for(const b of d.children)b.setAttribute('aria-pressed',String(!!S.open[b.dataset.p]));
}
addEventListener('resize',()=>{pill();for(const k in S.open)if(made[k])place(made[k].p,k)});

/* ---------- Nhiệm vụ ---------- */
let pressed=false;addEventListener('pointerdown',()=>pressed=true,true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>pressed=false,true);
let view='todo',only='',editing=null,lifting=false,added=null,shownEd=null;
function parse(s,dry){
  const t={id:uid(),title:'',done:0,list:only||'',due:view==='today'?dkey():'',hi:false,est:0,note:'',subs:[]};
  t.title=s.split(/\s+/).filter(w=>{let m;
    if(w==='!')return!(t.hi=true);
    if(m=/^~(\d{1,2})$/.exec(w)){t.est=+m[1];return false}
    if(/^@(homnay|nay|hômnay)$/i.test(w)){t.due=dkey();return false}
    if(/^@mai$/i.test(w)){t.due=dkey(plus(1));return false}
    if((m=/^@(\d{1,2})\/(\d{1,2})$/.exec(w))&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12){const n=new Date();let d=new Date(n.getFullYear(),m[2]-1,+m[1]);if(dkey(d)<dkey())d=new Date(n.getFullYear()+1,m[2]-1,+m[1]);t.due=dkey(d);return false}
    if(m=/^#(\S+)$/.exec(w)){const raw=m[1].replace(/_/g,' '),fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g,'').replace(/đ/g,'d');let l=S.lists.find(x=>fold(x)===fold(raw))||S.lists.find(x=>fold(x).startsWith(fold(raw)));if(!l){l=raw;if(!dry)S.lists.push(l)}t.list=l;return false}
    return true}).join(' ');
  return t.title?t:null;
}
const dueText=d=>d===dkey()?'Hôm nay':d===dkey(plus(1))?'Ngày mai':d<dkey()?'Quá hạn '+d.slice(8)+'/'+d.slice(5,7):d.slice(8)+'/'+d.slice(5,7);
const pomos=id=>S.sessions.filter(s=>s.task===id).length;
const check=(on,hi,label,fn)=>h('button',{class:'check'+(hi?' hi':''),role:'checkbox','aria-checked':String(!!on),'aria-label':label,onclick:fn},icon('check'));
let doneT;
function doneTask(t,el){
  const was=S.current===t.id;t.done=t.done?0:Date.now();if(t.done&&was)S.current=null;save();
  if(!el){ui();return}
  // gạch ngang trước, thu dòng lại sau, để mắt kịp thấy việc vừa xong
  el.classList.toggle('done',!!t.done);el.classList.toggle('leaving');el.querySelector('.check').setAttribute('aria-checked',String(!!t.done));
  if(t.done)anim(el.querySelector('.check'),[{transform:'scale(.8)'},{transform:'scale(1.18)'},{transform:'none'}],280);
  clearTimeout(doneT);doneT=setTimeout(()=>{const L=[...document.querySelectorAll('.task.leaving')];
    Promise.all(L.map(x=>{x.style.overflow='hidden';return anim(x,[{height:x.offsetHeight+'px',opacity:1},{height:0,opacity:0}],200,{fill:'forwards'}).finished.catch(()=>{})})).then(()=>{L.forEach(x=>x.remove());ui()})},420);
  if(t.done)toast(`Xong: ${t.title.length>34?t.title.slice(0,33)+'…':t.title}`,'Hoàn tác',()=>{t.done=0;if(was)S.current=t.id;added=t.id;save();ui()});
}
function delTask(t){const i=S.tasks.indexOf(t),c=S.current;S.tasks.splice(i,1);if(c===t.id)S.current=null;editing=null;save();ui();toast('Đã xóa nhiệm vụ','Hoàn tác',()=>{S.tasks.splice(i,0,t);S.current=c;added=t.id;save();ui()})}
function move(t,n,still){const v=shown(),j=v.indexOf(t)+n;if(j<0||j>=v.length)return;const o=v[j];S.tasks.splice(S.tasks.indexOf(t),1);S.tasks.splice(S.tasks.indexOf(o)+(n>0?1:0),0,t);save();draw.tasks(true,still)}
const shown=()=>{const a=S.tasks.filter(t=>(!only||t.list===only)&&(view==='done'?t.done:!t.done&&(view!=='today'||t.due&&t.due<=dkey())));return view==='done'?a.sort((x,y)=>y.done-x.done):a};
draw.tasks=(init,still)=>{
  const b=made.tasks?.b;if(!b||lifting)return;
  if(!b.firstChild){const q=h('input',{id:'q',class:'field',placeholder:'Thêm nhiệm vụ','aria-label':'Thêm nhiệm vụ',autocomplete:'off',oninput:()=>preview(q),onfocus:()=>q.closest('.body').querySelector('.hint').classList.add('show'),onblur:()=>{const p=q.closest('.body')?.querySelector('.hint'),off=()=>setTimeout(()=>document.activeElement!==q&&p?.classList.remove('show'),60);pressed?addEventListener('pointerup',off,{once:true}):off()}}); // đợi nhả chuột rồi mới thu gợi ý, để cú bấm không bị trượt
    b.append(h('form',{class:'add',onsubmit:e=>{e.preventDefault();const t=parse(q.value.trim());if(!t)return;if(view==='done')view='todo';S.tasks.push(t);added=t.id;if(!S.current)S.current=t.id;q.value='';preview(q);save();ui();document.querySelector(`.task[data-id="${t.id}"]`)?.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}},q,h('button',{class:'btn main','aria-label':'Thêm'},icon('plus'))),
      h('p',{class:'hint'}),h('div',{}));preview(q)}
  const box=b.lastChild;if(!init&&editing&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  const pos=new Map([...box.querySelectorAll('.task')].map(e=>[e.dataset.id,e.getBoundingClientRect().top])),ae=document.activeElement,fid=box.contains(ae)&&ae.closest('.task')?.dataset.id,fc=fid&&['check','tt','pick'].find(c=>ae.classList.contains(c));
  const v=shown(),est=v.reduce((a,t)=>a+Math.max(0,t.est-pomos(t.id)),0);
  const f=(k,n)=>h('button',{'aria-pressed':String(view===k),onclick:()=>{view=k;editing=null;draw.tasks(true,true);anim(box.children[1],[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],200)}},n);
  fill(box,
    h('div',{class:'filters'},f('todo','Cần làm'),f('today','Hôm nay'),f('done','Đã xong'),h('select',{'aria-label':'Lọc theo danh sách',onchange:e=>{only=e.target.value;draw.tasks(true)}},h('option',{value:''},'Tất cả'),S.lists.map(l=>h('option',{value:l,selected:l===only},l)))),
    v.length?h('div',{},v.map(row)):h('div',{class:'empty'},h('strong',{},view==='done'?'Chưa có việc nào xong':view==='today'?'Không có việc nào hạn hôm nay':'Danh sách đang trống'),view==='done'?'Việc đã đánh dấu sẽ nằm ở đây.':'Viết việc đầu tiên vào ô phía trên.'),
    v.length>0&&h('div',{class:'foot'},view==='done'?h('span',{},`${v.length} việc đã xong`):h('span',{},`${v.length} việc${est?`, còn khoảng ${dur(est*S.set.focus*60)}`:''}`),view==='done'&&h('button',{class:'link',onclick:()=>{const old=S.tasks;S.tasks=S.tasks.filter(t=>!v.includes(t));save();ui();toast(`Đã xóa ${v.length} việc`,'Hoàn tác',()=>{S.tasks=old;save();ui()})}},'Dọn sạch')));
  for(const e of box.querySelectorAll('.task')){const id=e.dataset.id;
    if(id===added){anim(e,[{height:0,opacity:0},{height:e.offsetHeight+'px',opacity:1}],240);e.classList.add('new')}
    else if(!still&&!added&&pos.has(id)){const d=pos.get(id)-e.getBoundingClientRect().top;if(Math.abs(d)>1)anim(e,[{transform:`translateY(${d}px)`},{transform:'none'}],260)}}
  added=null;
  if(fc)box.querySelector(`.task[data-id="${fid}"] .${fc}`)?.focus({preventScroll:true});
  const ed=box.querySelector('.editor');if(ed&&shownEd!==editing){anim(ed,[{height:0,opacity:0,paddingBottom:0},{height:ed.offsetHeight+'px',opacity:1}],240);setTimeout(()=>ed.isConnected&&ed.parentNode.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'}),250)}shownEd=editing;
};
function preview(q){const p=q.closest('.body')?.querySelector('.hint');if(!p)return;const v=q.value.trim(),t=v&&parse(v,true),c=[];
  if(t){if(t.list)c.push(t.list);if(t.due)c.push(dueText(t.due));if(t.est)c.push(t.est+' phiên');if(t.hi)c.push('Ưu tiên')}
  c.length?fill(p,c.map(x=>h('span',{class:'tag'},x))):fill(p,'Gõ nhanh: ',h('b',{},'#hoctap'),' danh sách, ',h('b',{},'@mai'),' hoặc ',h('b',{},'@25/12'),' hạn, ',h('b',{},'~3'),' số phiên dự kiến, ',h('b',{},'!'),' ưu tiên')}
function openEd(id){const ed=document.querySelector('.editor');if(ed&&editing&&!id){ed.style.overflow='hidden';editing=null;after(anim(ed,[{height:ed.offsetHeight+'px',opacity:1},{height:0,opacity:0,paddingBottom:0}],180,{fill:'forwards'}),()=>draw.tasks(true,true))}else{editing=id;draw.tasks(true,true)}}
function row(t){
  const n=pomos(t.id),sd=t.subs.filter(s=>s.d).length,meta=[t.list,t.due&&h('span',{class:t.due<=dkey()&&!t.done?'late':null},dueText(t.due)),(n||t.est)?`${n}${t.est?'/'+t.est:''} phiên`:0,t.subs.length?`${sd}/${t.subs.length} bước`:0].filter(Boolean).flatMap((x,i)=>i?[', ',x]:[x]);
  const e=h('div',{class:'task'+(t.done?' done':''),'data-id':t.id},
    h('div',{class:'row'},check(t.done,t.hi,(t.done?'Mở lại: ':'Hoàn thành: ')+t.title,()=>doneTask(t,e)),
      h('button',{class:'tt','aria-expanded':String(editing===t.id),onclick:()=>openEd(editing===t.id?null:t.id)},h('span',{},t.title),meta.length>0&&h('small',{},meta)),
      !t.done&&h('button',{class:'pick','aria-pressed':String(S.current===t.id),onclick:()=>{S.current=S.current===t.id?null:t.id;save();ui()}},S.current===t.id?'Đang làm':'Làm'),!t.done&&h('span',{class:'grip','aria-hidden':'true'},icon('grip'))),
    editing===t.id&&editor(t));
  if(!t.done)lift(e,t);
  e.onkeydown=v=>{if(v.target.closest('.editor')||!/^(ArrowUp|ArrowDown|Delete)$/.test(v.key))return;v.preventDefault();const n=v.key==='ArrowUp'?-1:1;
    if(v.key==='Delete')return delTask(t);if(v.altKey)return move(t,n);(n<0?e.previousElementSibling:e.nextElementSibling)?.querySelector('.tt').focus()};
  return e;
}
// Kéo sắp xếp bằng con trỏ: chuột kéo cả dòng, cảm ứng kéo ở tay nắm
function lift(e,t){e.addEventListener('pointerdown',v=>{
  if(v.button||v.target.closest('.editor,.check,.pick')||(v.pointerType!=='mouse'&&!v.target.closest('.grip')))return;
  const sc=made.tasks.b,y0=v.clientY,s0=sc.scrollTop,L=[...e.parentNode.children],i=L.indexOf(e);let on=false,j=i,cy=y0,raf,hs,H,tops;
  const calc=()=>{const dy=cy-y0+sc.scrollTop-s0,lo=-tops[i],hi=tops[L.length-1]+hs[L.length-1]-tops[i]-H,D=Math.max(lo-8,Math.min(hi+8,dy)),mid=tops[i]+D+H/2;
    e.style.transform=`translateY(${D}px) scale(1.02)`;j=0;L.forEach((x,k)=>{if(k!==i&&tops[k]+hs[k]/2<mid+(k<i?-H/2+4:H/2-4))j++});
    L.forEach((x,k)=>{if(k!==i)x.style.transform=k>i&&k<=j?`translateY(${-H}px)`:k<i&&k>=j?`translateY(${H}px)`:''})};
  const loop=()=>{const r=sc.getBoundingClientRect(),m=44;const a=cy<r.top+m?cy-r.top-m:cy>r.bottom-m?cy-r.bottom+m:0;if(a){sc.scrollTop+=a*.18;calc()}raf=requestAnimationFrame(loop)};
  const mv=q=>{cy=q.clientY;if(!on){if(Math.abs(cy-y0)<5)return;on=lifting=true;const T0=L[0].offsetTop;tops=L.map(x=>x.offsetTop-T0);hs=L.map(x=>x.offsetHeight);H=hs[i];e.classList.add('held');L.forEach(x=>x!==e&&x.classList.add('slide'));document.body.classList.add('grabbing');loop()}calc()};
  const end=q=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!on)return;cancelAnimationFrame(raf);document.body.classList.remove('grabbing');
    const stop=c=>{c.stopPropagation();c.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),0);
    if(q.type!=='pointerup')j=i;const to=j>i?tops[j]+hs[j]-H-tops[i]:tops[j]-tops[i],a=anim(e,[{transform:e.style.transform},{transform:`translateY(${to}px)`}],180,{fill:'forwards'});
    if(j===i)L.forEach(x=>x!==e&&(x.style.transform=''));
    a.finished.catch(()=>{}).then(()=>{lifting=false;if(j!==i)move(t,j-i,true);else draw.tasks(true,true)})};
  addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)})}
function editor(t){
  const up=(k,v)=>{t[k]=v;save()},re=()=>{save();draw.tasks(true)};
  const ns=h('input',{class:'field',placeholder:'Thêm bước nhỏ','aria-label':'Thêm bước nhỏ'});
  return h('div',{class:'editor'},
    h('input',{class:'field','aria-label':'Tên nhiệm vụ',value:t.title,onchange:e=>{if(e.target.value.trim()){up('title',e.target.value.trim());ui()}else e.target.value=t.title}}),
    t.subs.map((s,i)=>h('div',{class:'sub'},check(s.d,0,s.t,()=>{s.d=!s.d;re()}),h('span',{},s.t),h('button',{class:'icon','aria-label':'Xóa bước '+s.t,onclick:()=>{t.subs.splice(i,1);re()}},icon('x')))),
    h('form',{onsubmit:e=>{e.preventDefault();if(ns.value.trim()){t.subs.push({t:ns.value.trim(),d:false});re();made.tasks.b.querySelector('.editor form input')?.focus()}}},ns),
    h('textarea',{class:'field',rows:2,placeholder:'Ghi chú','aria-label':'Ghi chú nhiệm vụ',value:t.note,oninput:e=>up('note',e.target.value)}),
    h('div',{class:'two'},h('label',{class:'lab'},'Danh sách',h('select',{class:'field',onchange:e=>{let v=e.target.value;if(v==='+'){const sel=e.target;let ok=false;const put=()=>{if(ok)return;ok=true;const n=i.value.trim().slice(0,40);if(n){if(!S.lists.includes(n))S.lists.push(n);up('list',n)}i.blur();re()},i=h('input',{class:'field',placeholder:'Tên danh sách','aria-label':'Tên danh sách mới',onkeydown:k=>{if(k.key==='Enter'){k.preventDefault();put()}if(k.key==='Escape'){k.stopPropagation();ok=true;i.blur();re()}},onblur:put});sel.replaceWith(i);i.focus();return}up('list',v);re()}},h('option',{value:''},'Không có'),S.lists.map(l=>h('option',{value:l,selected:l===t.list},l)),h('option',{value:'+'},'Tạo mới…'))),
      h('label',{class:'lab'},'Hạn',h('input',{class:'field',type:'date',value:t.due,onchange:e=>{up('due',e.target.value);re()}})),
      h('label',{class:'lab'},'Số phiên dự kiến',h('input',{class:'field',type:'number',min:0,max:50,value:t.est||'',onchange:e=>{up('est',Math.min(50,Math.max(0,e.target.value|0)));re()}})),
      h('label',{class:'lab'},'Ưu tiên',h('span',{style:'padding:8px 0'},h('input',{type:'checkbox',class:'sw',checked:t.hi,onchange:e=>{up('hi',e.target.checked);re()}})))),
    h('div',{class:'bar'},h('span',{style:'display:flex'},h('button',{class:'icon','aria-label':'Đưa lên',onclick:()=>move(t,-1)},icon('up')),h('button',{class:'icon','aria-label':'Đưa xuống',onclick:()=>move(t,1)},icon('down')),h('button',{class:'icon','aria-label':'Xóa nhiệm vụ',onclick:()=>delTask(t)},icon('trash'))),h('button',{class:'btn',onclick:()=>openEd(null)},'Xong')));
}

/* ---------- Âm thanh ---------- */
let playing=false,tracks=[],cur=-1,url;const au=new Audio();
au.onended=()=>playTrack((cur+1)%tracks.length);
function apply(){for(const id in SOUNDS){const m=S.mix[id];channel(id,playing&&m?.on?m.vol:0)}for(const id in MUSIC)channel(id,playing&&S.music.id===id?S.music.vol:0);if(cur>=0){au.volume=S.music.vol;playing?au.play().catch(()=>{}):au.pause()}}
function setPlaying(v){playing=v;const any=S.music.id||cur>=0||Object.values(S.mix).some(m=>m.on);if(v&&!any)playing=false;apply();if(S.open.sound)draw.sound()}
function playTrack(i){if(!tracks[i])return;cur=i;S.music.id=null;if(url)URL.revokeObjectURL(url);au.src=url=URL.createObjectURL(tracks[i].blob);playing=true;apply();save();if(S.open.sound)draw.sound()}
async function loadTracks(){try{tracks=await idb('readonly',s=>s.get('tracks'))||[]}catch(e){}}
const saveTracks=()=>idb('readwrite',s=>s.put(tracks,'tracks')).catch(()=>toast('Không đủ chỗ lưu nhạc, các bài sẽ mất khi đóng trang'));
const range=(v,label,fn)=>{const r=h('input',{type:'range',min:0,max:100,value:Math.round(v*100),'aria-label':label,style:`--v:${v*100}%`,oninput:()=>{cancelAnimationFrame(r.raf);r.style.setProperty('--v',r.value+'%');fn(r.value/100)}});
  r.glide=to=>{if(document.activeElement===r&&r.matches(':active'))return;cancelAnimationFrame(r.raf);const a=+r.value,b=to*100,t0=performance.now();if(Math.abs(a-b)<1)return;const st=()=>{const k=calm.matches?1:Math.min(1,(performance.now()-t0)/260),v=a+(b-a)*(1-(1-k)**3);r.value=v;r.style.setProperty('--v',v+'%');if(k<1)r.raf=requestAnimationFrame(st)};st()};return r};
let sndUI=null;
const mixOf=id=>S.mix[id]||(S.mix[id]={on:false,vol:.6});
draw.sound=()=>{const b=made.sound?.b;if(!b)return;if(!sndUI)sndUI=buildSound(b);sndUI()};
function buildSound(b){
  const tog=id=>{const m=mixOf(id);m.on=playing?!m.on:true;setPlaying(true);save()};
  const file=h('input',{type:'file',accept:'audio/*',multiple:true,hidden:true,onchange:async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;tracks.push(...fs.map(f=>({name:f.name.replace(/\.\w+$/,''),blob:f})));await saveTracks();playTrack(tracks.length-fs.length)}});
  const main=h('button',{class:'btn play',onclick:()=>{if(!playing&&!S.music.id&&cur<0&&!Object.values(S.mix).some(m=>m.on))S.music.id='lofi';setPlaying(!playing);save()}});
  const mus=Object.entries(MUSIC).map(([id,n])=>h('button',{class:'chip','data-id':id,onclick:()=>{const on=playing&&S.music.id===id;S.music.id=on?null:id;cur=-1;au.pause();setPlaying(true);save()}},n));
  const mv=range(S.music.vol,'Âm lượng nhạc',v=>{S.music.vol=v;apply();save()}),list=h('div',{});
  const rows=Object.entries(SOUNDS).map(([id,[n,ic]])=>{const bt=h('button',{onclick:()=>tog(id)},icon(ic)),r=range(mixOf(id).vol,'Âm lượng '+n,v=>{const m=mixOf(id),was=m.on&&playing;m.vol=v;if(!was&&v>0){if(!playing)for(const k in S.mix)S.mix[k].on=false;m.on=true;setPlaying(true)}else apply();save()}); // kéo thanh là bật luôn
    return{id,n,bt,r,e:h('div',{class:'snd'},bt,h('button',{tabindex:-1,onclick:()=>tog(id)},n),r)}});
  fill(b,main,h('h3',{},'Nhạc nền'),h('div',{class:'chips'},mus),h('div',{style:'margin-top:8px'},mv),list,file,h('button',{class:'link',onclick:()=>file.click()},'Thêm nhạc từ máy'),
    h('h3',{},'Phối sẵn'),h('div',{class:'chips'},Object.entries(PRESETS).map(([n,p])=>h('button',{class:'chip',onclick:()=>{for(const id in SOUNDS){const m=mixOf(id);m.on=!!p[id];if(p[id])m.vol=p[id]}setPlaying(true);save()}},n))),
    h('h3',{},'Tiếng môi trường'),rows.map(x=>x.e));
  return()=>{
    fill(main,icon(playing?'pause':'play'),playing?'Dừng tất cả':'Phát');main.classList.toggle('main',!playing);
    mus.forEach(x=>x.setAttribute('aria-pressed',String(playing&&S.music.id===x.dataset.id)));mv.glide(S.music.vol);
    for(const x of rows){const m=mixOf(x.id),on=!!m.on&&playing;x.e.classList.toggle('on',on);x.bt.setAttribute('aria-pressed',String(on));x.bt.setAttribute('aria-label',(on?'Tắt ':'Bật ')+x.n);x.r.glide(m.vol)}
    fill(list,tracks.map((t,i)=>h('div',{class:'track'+(playing&&cur===i?' on':'')},h('button',{onclick:()=>playing&&cur===i?setPlaying(false):playTrack(i)},t.name),h('button',{class:'icon','aria-label':'Bỏ bài '+t.name,onclick:()=>{tracks.splice(i,1);if(cur===i){au.pause();cur=-1}else if(cur>i)cur--;saveTracks();draw.sound()}},icon('x')))))};
}

/* ---------- Ghi chú ---------- */
draw.notes=()=>{const b=made.notes?.b;if(!b)return;b.classList.add('notes');const n=S.notes[S.note],nm=x=>x.text.trim().split('\n')[0].slice(0,40)||'Ghi chú trống';
  const opt=S.notes.map((x,i)=>h('option',{value:i,selected:i===S.note},nm(x)));
  fill(b,h('div',{class:'bar'},h('select',{class:'field','aria-label':'Chọn ghi chú',onchange:e=>{S.note=+e.target.value;save();draw.notes()}},opt),
    h('button',{class:'icon','aria-label':'Ghi chú mới',onclick:()=>{S.notes.unshift({id:uid(),text:''});S.note=0;save();draw.notes();b.querySelector('textarea').focus()}},icon('plus')),
    h('button',{class:'icon','aria-label':'Xóa ghi chú',onclick:()=>{const i=S.note,o=S.notes.splice(i,1)[0];if(!S.notes.length)S.notes.push({id:uid(),text:''});S.note=Math.min(i,S.notes.length-1);save();draw.notes();if(o.text.trim())toast('Đã xóa ghi chú','Hoàn tác',()=>{S.notes.splice(i,0,o);S.note=i;save();draw.notes()})}},icon('trash'))),
    h('textarea',{value:n.text,placeholder:'Ý chợt đến thì ghi vào đây, rồi quay lại việc đang làm.','aria-label':'Nội dung ghi chú',oninput:e=>{n.text=e.target.value;opt[S.note].textContent=nm(n);save()}}))};

/* ---------- Thống kê ---------- */
draw.stats=init=>{const b=made.stats?.b;if(!b)return;const y=b.scrollTop,by={};for(const s of S.sessions){const k=dkey(s.end);by[k]=(by[k]||0)+s.sec}
  const td=by[dkey()]||0,n=S.sessions.filter(s=>dkey(s.end)===dkey()).length;let st=0;for(let i=td?0:1;by[dkey(plus(-i))];i++)st++;
  const wk=(new Date().getDay()+6)%7,days=[...Array(7)].map((_,i)=>plus(i-wk)),mx=Math.max(3600,...days.map(d=>by[dkey(d)]||0)),tot=days.reduce((a,d)=>a+(by[dkey(d)]||0),0);
  const lists={};for(const s of S.sessions)if(s.end>plus(-30).getTime()){const l=s.list||'Khác';lists[l]=(lists[l]||0)+s.sec}const lm=Math.max(...Object.values(lists),1);
  const hm=s=>s<3600?Math.round(s/60)+'p':(s/3600).toFixed(1).replace('.0','').replace('.',',')+'h',goal=S.set.goal*60;
  fill(b,
    h('div',{class:'sum'},h('div',{},h('strong',{},dur(td)),h('span',{},'Hôm nay')),h('div',{},h('strong',{},n),h('span',{},'Phiên')),h('div',{},h('strong',{},st),h('span',{},'Ngày liên tiếp'))),
    h('div',{class:'goal'},h('i',{style:`width:${Math.min(100,td/goal*100)}%`})),h('p',{class:'soft'},td>=goal?`Đã đạt mục tiêu ${dur(goal)} hôm nay`:`Còn ${dur(goal-td)} để đạt mục tiêu ${dur(goal)}`),
    h('h3',{},`Tuần này: ${dur(tot)}`),
    h('div',{class:'week'},days.map((d,i)=>{const v=by[dkey(d)]||0;return h('div',{class:'day'+(i===wk?' now':''),title:`${d.toLocaleDateString('vi-VN')}: ${dur(v)}`},v?hm(v):'',h('i',{style:`height:${v/mx*100}px`}),['T2','T3','T4','T5','T6','T7','CN'][i])})),
    h('button',{class:'btn',style:'width:100%;margin-top:18px',onclick:()=>showWeek(0)},'Tạo ảnh tổng kết tuần'),
    h('h3',{},'20 tuần gần đây'),
    h('div',{class:'heat',role:'img','aria-label':'Số phút tập trung mỗi ngày trong 20 tuần'},[...Array(133+wk+1)].map((_,i)=>{const d=plus(i-133-wk),v=by[dkey(d)]||0;return h('i',{title:`${d.toLocaleDateString('vi-VN')}: ${dur(v)}`,style:v?`background:color-mix(in srgb,var(--sun) ${Math.round(30+70*Math.min(1,v/goal))}%,var(--ink))`:null})})),
    Object.keys(lists).length>0&&[h('h3',{},'Theo danh sách, 30 ngày'),Object.entries(lists).sort((a,c)=>c[1]-a[1]).map(([l,s])=>h('div',{class:'lst'},h('span',{},l),h('i',{style:`width:${s/lm*100}%`}),h('span',{},dur(s))))].flat(),
    h('h3',{},'Phiên gần đây'),
    S.sessions.length?[...S.sessions].reverse().slice(0,12).map(s=>h('div',{class:'log'},h('span',{},s.title||'Không gắn việc'),h('span',{class:'soft'},`${dur(s.sec)}, ${new Date(s.end).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})}`),h('button',{class:'icon','aria-label':'Xóa phiên này',onclick:()=>{const i=S.sessions.indexOf(s);S.sessions.splice(i,1);save();ui();toast('Đã xóa phiên','Hoàn tác',()=>{S.sessions.splice(i,0,s);save();ui()})}},icon('x')))):h('p',{class:'soft'},'Hoàn thành phiên đầu tiên để bắt đầu có số liệu.'));
  b.scrollTop=y;if(init){b.querySelectorAll('.day i').forEach((e,i)=>anim(e,[{transform:'scaleY(0)'},{transform:'none'}],420,{delay:i*25,fill:'backwards'}));b.querySelectorAll('.goal i,.lst i').forEach(e=>anim(e,[{transform:'scaleX(0)'},{transform:'none'}],480))}};

/* ---------- Khung cảnh ---------- */
let photo=null,scNow=null;
function setPhoto(b){if(photo)URL.revokeObjectURL(photo);photo=b?URL.createObjectURL(b):null;$('#photo').style.backgroundImage=photo?`url(${photo})`:''}
function theme(){
  if(scNow&&scNow!==S.scene&&cw&&!calm.matches){const o=h('canvas',{width:cw,height:ch,class:'ghost'});o.getContext('2d').drawImage(cv,0,0);cv.after(o);after(anim(o,[{opacity:1},{opacity:0}],700,{fill:'forwards',easing:'ease-in-out'}),()=>o.remove())}
  scNow=S.scene;const c=S.scene==='custom'?{ink:'#1b2024',paper:'#fbf6ea',sun:'#ffc774'}:SCENES[S.scene];for(const k of['ink','paper','sun'])document.documentElement.style.setProperty('--'+k,c[k]);document.body.classList.toggle('photo',S.scene==='custom');frame(true)}
draw.scenes=()=>{const b=made.scenes?.b;if(!b)return;
  const file=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;try{await createImageBitmap(f)}catch(x){toast('Không đọc được ảnh này. Hãy thử JPG, PNG hoặc WebP.');return}setPhoto(f);S.scene='custom';theme();save();draw.scenes();idb('readwrite',s=>s.put(f,'photo')).catch(()=>toast('Không lưu được ảnh, ảnh sẽ mất khi đóng trang'))}});
  const pick=id=>{S.scene=id;theme();save();b.querySelectorAll('.sc').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.id===id)))};
  fill(b,h('p',{class:'soft',style:'margin-bottom:14px'},'Mặt trời hoặc mặt trăng đi hết bầu trời là hết phiên. Ánh sáng đổi theo.'),
    h('div',{class:'scenes'},Object.entries(SCENES).map(([id,s])=>{const c=h('canvas',{width:320,height:200});paint(c.getContext('2d'),320,200,id,.78,3,0);return h('button',{class:'sc','data-id':id,'aria-pressed':String(S.scene===id),onclick:()=>pick(id)},c,s.name)}),
      photo&&h('button',{class:'sc','data-id':'custom','aria-pressed':String(S.scene==='custom'),onclick:()=>pick('custom')},h('div',{class:'ph',style:`background-image:url(${photo})`}),'Ảnh của bạn')),
    file,h('button',{class:'btn',style:'margin-top:16px;width:100%',onclick:()=>file.click()},photo?'Đổi ảnh của bạn':'Dùng ảnh của bạn'))};

/* ---------- Cài đặt ---------- */
draw.settings=()=>{const b=made.settings?.b;if(!b)return;const s=S.set;
  const num=(k,l,lo,hi,st=1)=>{
    const put=v=>{s[k]=Math.min(hi,Math.max(lo,Math.round(v)||lo));f.value=s[k];duetCfg(k,s[k]);if(T().status==='idle'&&T().mode===k)S.timer=mk(k);save();ui()};
    const f=h('input',{class:'field',type:'number',min:lo,max:hi,value:s[k],'aria-label':l,onchange:e=>put(+e.target.value)});
    const bt=(d,t)=>{let a,b2;const step=()=>put(d>0?Math.floor(s[k]/st)*st+st:Math.ceil(s[k]/st)*st-st),off=()=>{clearTimeout(a);clearInterval(b2)};return h('button',{type:'button',class:'step','aria-label':(d>0?'Tăng ':'Giảm ')+l,onpointerdown:()=>{off();a=setTimeout(()=>b2=setInterval(step,90),380)},onpointerup:off,onpointerleave:off,onpointercancel:off,onclick:step},t)};
    return h('div',{class:'set'},h('span',{},l),h('span',{class:'stepper'},bt(-1,'−'),f,bt(1,'+')))};
  const sw=(k,l,d,fn)=>h('label',{class:'set'},h('span',{},l,d&&h('small',{},d)),h('input',{type:'checkbox',class:'sw',checked:s[k],onchange:async e=>{s[k]=e.target.checked;duetCfg(k,s[k]);if(fn)await fn(e.target);save();ui()}}));
  const file=h('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!obj(d)||!Array.isArray(d.tasks)||!Array.isArray(d.sessions))throw 0;if(!confirm('Thay toàn bộ dữ liệu hiện tại bằng dữ liệu trong file này?'))return;swap(d)}catch(x){toast('File này không phải bản sao của Một buổi')}}});
  const swap=d=>{duetLeave();const open=S.open;S=adopt(d);S.intro=true;S.open=open;S.timer=mk('focus');if(S.scene==='custom'&&!photo)S.scene='halong';saveNow();theme();ui();for(const k in S.open)draw[k](true)};
  fill(b,h('h3',{},'Thời lượng (phút)'),num('focus','Tập trung',1,600,5),num('short','Nghỉ ngắn',1,120),num('long','Nghỉ dài',1,240,5),num('every','Nghỉ dài sau mấy phiên',2,12),num('goal','Mục tiêu mỗi ngày',5,960,15),
    h('h3',{},'Khi hết giờ'),sw('autoBreak','Tự bắt đầu giờ nghỉ'),sw('autoFocus','Tự bắt đầu phiên tiếp theo'),
    h('label',{class:'set'},h('span',{},'Chuông báo'),h('select',{class:'field',onchange:e=>{s.bell=e.target.value;bell(s.bell,s.bellVol);save()}},Object.entries(BELLS).map(([k,n])=>h('option',{value:k,selected:k===s.bell},n)))),
    h('div',{class:'set'},h('span',{},'Âm lượng chuông'),h('span',{style:'width:150px'},range(s.bellVol,'Âm lượng chuông',v=>{s.bellVol=v;save()}))),
    sw('notify','Thông báo trên máy','Hiện khi bạn đang ở cửa sổ khác',async el=>{if(!s.notify)return;const r='Notification'in window?await Notification.requestPermission():'denied';if(r!=='granted'){s.notify=el.checked=false;toast('Trình duyệt đang chặn thông báo. Hãy cho phép trong cài đặt trang.')}}),
    h('h3',{},'Không gian'),sw('sync','Âm thanh chạy theo đồng hồ','Phát khi tập trung, dừng khi nghỉ'),sw('done','Màn hình kết thúc phiên','Hiện tóm tắt sau mỗi phiên tập trung'),sw('quiet','Ẩn nút khi đang chạy','Di chuột để hiện lại'),sw('motion','Cảnh nền chuyển động','Tắt để đỡ tốn pin'),
    h('h3',{},'Dữ liệu'),h('p',{class:'soft',style:'margin-bottom:10px'},'Mọi thứ nằm trên máy này, trừ phần gửi cho người kia khi dùng Duet. Bản sao không gồm ảnh nền và nhạc.'),
    h('div',{class:'chips'},h('button',{class:'btn',onclick:()=>{const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'})),download:`mot-buoi-${dkey()}.json`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}},'Xuất bản sao'),h('button',{class:'btn',onclick:()=>file.click()},'Nhập bản sao'),h('button',{class:'btn',onclick:()=>{if(confirm('Xóa toàn bộ nhiệm vụ, ghi chú và thống kê? Không thể hoàn tác.'))swap({})}},'Xóa hết'),file))};
draw.help=()=>fill(made.help.b,...[['Phím cách','Bắt đầu hoặc tạm dừng'],['N','Thêm nhiệm vụ'],['1 – 6','Mở các bảng ở thanh dưới'],['M','Bật hoặc dừng âm thanh'],['+ / −','Thêm hoặc bớt 5 phút'],['↑ ↓','Chuyển giữa các việc, giữ Alt để đổi chỗ'],['Z','Ẩn mọi thứ, chỉ còn đồng hồ'],['F','Toàn màn hình'],['P','Cửa sổ nổi'],['Esc','Đóng bảng trên cùng']].map(([k,t])=>h('div',{class:'set'},t,h('kbd',{},k))),h('button',{class:'link',onclick:()=>{closeP('help');intro()}},'Xem lại phần làm quen'));

/* ---------- Cửa sổ nổi, toàn màn hình, phím tắt ---------- */
let pip=null;
async function openPip(){
  if(DESK){DESK.mini();return}
  if(pip){pip.close();return}
  if(!window.documentPictureInPicture){toast('Cửa sổ nổi cần Chrome hoặc Edge trên máy tính');return}
  try{const w=await documentPictureInPicture.requestWindow({width:300,height:190}),d=w.document,c=getComputedStyle(document.documentElement),v=k=>c.getPropertyValue(k);
    d.head.append(...[...document.querySelectorAll('style')].map(s=>s.cloneNode(true)));
    d.body.style.cssText=`--ink:${v('--ink')};--paper:${v('--paper')};--sun:${v('--sun')};background:${v('--ink')};color:${v('--paper')};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:12px;text-align:center`;
    d.body.append(h('span',{style:'max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600'}),h('b',{style:'font:500 24vw/1 Phudu'}),h('button',{class:'btn main',onclick:toggle}));
    pip=w;w.addEventListener('pagehide',()=>pip=null);ui()}catch(e){pip=null;toast('Không mở được cửa sổ nổi')}
}
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>toast('Trình duyệt không cho mở toàn màn hình ở đây'));
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){if(document.body.classList.contains('zen')){document.body.classList.remove('zen');return}const top=Object.keys(S.open).filter(k=>made[k]).sort((a,b)=>made[b].p.style.zIndex-made[a].p.style.zIndex)[0];if(top)closeP(top);return}
  if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const k=e.key.toLowerCase(),ids=['tasks','sound','notes','stats','scenes','duet'];
  if(k===' '){if(e.target.tagName==='BUTTON')return;e.preventDefault();toggle()}
  else if(k==='n'){e.preventDefault();document.body.classList.remove('zen');openP('tasks');$('#q').focus()}
  else if(ids[k-1])flip(ids[k-1]);
  else if(k==='m')setPlaying(!playing);else if(k==='+'||k==='=')addMin(5);else if(k==='-')addMin(-5);
  else if(k==='z')document.body.classList.toggle('zen');else if(k==='f')full();else if(k==='p')openPip();else if(k==='?')flip('help');
});
let idleT;function wake(){document.body.classList.remove('quiet');clearTimeout(idleT);idleT=setTimeout(()=>{if(S.set.quiet&&T().status==='run'&&!document.activeElement.closest?.('.panel'))document.body.classList.add('quiet')},4000)}
for(const ev of['pointermove','pointerdown','keydown'])addEventListener(ev,wake);

/* ---------- Vòng lặp ---------- */
const cv=$('#scene'),cx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)');let last=0,sp=0,cw,ch;
function frame(force){
  const now=performance.now(),mv=S.set.motion&&!still.matches;if(force!==true&&now-last<(mv?33:1000))return;last=now;
  const w=innerWidth,H=innerHeight,r=Math.min(devicePixelRatio||1,w>1800?1.25:1.75);if(cw!==w*r||ch!==H*r){cw=w*r;ch=H*r;cv.width=cw;cv.height=ch}
  const p=prog();sp=mv&&Math.abs(p-sp)>.0005?sp+(p-sp)*.08:p; // mặt trời trượt mượt khi đổi chế độ
  const t=T(),duo=duetSky(p,mv);cx.setTransform(r,0,0,r,0,0);paint(cx,w,H,S.scene,sp,mv?now/1000:3,t.mode==='up'?12:Math.max(1,Math.min(24,Math.round(t.dur/3e5))),duo);
}
let beat=0;
function tick(){tock();desk();doneNow?.();countdown();duetTick()}
function tock(){const t=T();if(t.status==='run'&&t.mode!=='up'&&left()<=0){const end=t.at+t.left;finish(true,end)}face();
  if(Date.now()-beat>15000){beat=Date.now();S.seen=beat;save()}
  const d=new Date(),c=d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});if($('#clock').textContent!==c){$('#clock').textContent=c;$('#today').textContent=d.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'})}}
// Cầu nối với app Windows: khay hệ thống, thanh tác vụ, cửa sổ nhỏ, cập nhật
let deskKey='';
function desk(){if(!DESK)return;const t=T(),k=S.tasks.find(x=>x.id===S.current),c=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const o={txt:lastTxt,mode:MODES[t.mode],status:t.status,up:t.mode==='up',p:Math.round(prog()*200)/200,task:k?k.title:'',btn:$('#start').textContent,ink:c('--ink'),paper:c('--paper'),sun:c('--sun')},key=JSON.stringify(o);
  if(key!==deskKey){deskKey=key;DESK.state(o)}}
if(DESK)DESK.onCmd((m,a)=>{if(m==='toggle')toggle();if(m==='enter')enter();if(m==='away')duetAway(a);if(m==='update')toast(DESK.mac?`Có bản ${a}`:`Đã tải bản ${a}`,DESK.mac?'Tải về':'Khởi động lại',()=>{saveNow();DESK.restart()},{keep:true})});
addEventListener('pagehide',()=>{S.seen=Date.now();saveNow()});

(async()=>{
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  S=adopt(raw);if(raw&&raw.intro!==false)S.intro=true;if(!S.timer)S.timer=mk('focus');
  const t=T();
  if(t.status==='run'){ // mở lại trang khi đồng hồ đang chạy
    if(t.mode==='up'){t.left+=Math.max(0,(raw.seen||t.at)-t.at);t.status='pause'}
    else if(Date.now()-t.at>=t.left)finish(true,t.at+t.left,false);
  }
  try{const b=await idb('readonly',s=>s.get('photo'));if(b)setPhoto(b)}catch(e){}
  if(S.scene==='custom'&&!photo)S.scene='halong';
  await loadTracks();
  const o=Object.keys(S.open).filter(k=>NAMES[k]);S.open={};theme();dock();for(const k of small()?[]:o)openP(k);
  ui();tick();sp=prog();setInterval(tick,250);(function loop(){frame();requestAnimationFrame(loop)})();wake();
  await enter();
  if(!S.intro)intro();else weekHello();duetBoot();
})();

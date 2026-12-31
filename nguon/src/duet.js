/* ---------- Duet: hai người, hai máy, một đồng hồ ---------- */
// Máy chủ Duet (thư mục may-chu, trên Cloudflare). Đổi địa chỉ này thì các bản app cũ không vào được Duet nữa.
const DUET_HOST='mot-buoi-duet.motbuoi.workers.dev',LOCAL=/^(127\.0\.0\.1|localhost)(:|$)/;
const CHEERS=[['👏','Vỗ tay'],['💪','Cố lên'],['❤️','Thương'],['☕','Uống nước nhé'],['🎉','Ăn mừng'],['😴','Nghỉ thôi']],ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const CFG=['focus','short','long','every','autoBreak','autoFocus'];
Object.assign(D,{state:'off',ws:null,open:false,role:0,rev:0,off:0,rtt:1e9,people:[null,null],sig:'',sent:'',wait:false,past:{},away:false,lock:false,me:'',err:'',tries:0,heard:0,pinged:0,held:[]});
const fmtCode=c=>c.slice(0,3)+'-'+c.slice(3),mate=()=>D.on?D.people[1-D.role]:null,onRest=()=>['short','long'].includes(T().mode);
const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]));
function duetUrl(){let u=(LOCAL.test(S.duet.url)?S.duet.url:DUET_HOST||S.duet.url).trim().replace(/^(https?|wss?):\/\//,'').replace(/\/.*$/,'');if(!/^[\w.-]+(:\d+)?$/.test(u))return'';return(LOCAL.test(u)?'ws://':'wss://')+u}

/* Kết nối */
const say=m=>{if(D.ws?.readyState===1)D.ws.send(JSON.stringify(m))};
const pack=()=>{const t=T();return{mode:t.mode,status:t.status,dur:t.dur,left:t.left,at:t.status==='run'?Math.max(0,t.at+D.off):0,n:t.n|0,cycle:S.cycle}};
const mine=()=>{const k=S.tasks.find(x=>x.id===S.current&&!x.done);return{name:S.duet.name.trim(),task:S.duet.hide||!k?'':k.title.slice(0,80),away:D.away||D.lock}};
function connect(make){
  const u=duetUrl();if(!u){D.state='off';D.err='Địa chỉ máy chủ chưa đúng.';duetUI();return}
  clearTimeout(D.again);let w;try{w=D.ws=new WebSocket(`${u}/phong/${S.duet.code}`)}catch(e){D.state='off';D.err='Địa chỉ máy chủ chưa đúng.';duetUI();return}
  const late=setTimeout(()=>{w.cut();w.close()},12000);D.rtt=1e9;
  w.onopen=()=>{const now=Date.now();D.heard=now;w.send(JSON.stringify({t:'ping',c:now}))}; // đo lệch giờ xong mới vào phòng
  const join=()=>w.send(JSON.stringify({t:'join',id:S.duet.id,...mine(),...(make?{make:true,timer:pack(),cfg:pick(S.set,CFG)}:{})}));let asked=false;
  w.onmessage=e=>{if(w!==D.ws)return;D.heard=Date.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t==='hello')clearTimeout(late);got(m,make);if(m.t==='pong'&&!asked){asked=true;join()}};
  w.cut=code=>{clearTimeout(late);if(w!==D.ws)return;D.ws=null;D.open=false;D.wait=false;
    if(code===4001){drop('Phòng này vừa được mở ở nơi khác.');return}
    if(D.on){D.again=setTimeout(()=>connect(),Math.min(30000,1000*2**D.tries++));duetUI()}
    else if(D.state==='joining'){D.state='off';if(make)S.duet.code='';D.err='Không nối được tới máy chủ. Kiểm tra mạng rồi thử lại.';duetUI()}};
  w.onclose=e=>w.cut(e.code);
}
function got(m,make){
  if(m.t==='pong'){const r=Date.now()-m.c;if(r<=Math.min(D.rtt*1.5+20,5000)){D.rtt=Math.min(D.rtt,r);const o=m.s+r/2-Date.now(),d=o-D.off;D.off=o;
      if(D.on&&T().status==='run'&&D.sig===sig()&&Math.abs(d)>40){T().at-=d;D.sig=sig()}}return} // chỉnh lệch giờ giữa hai máy
  if(m.t==='err'){
    if(m.code==='trung'&&make){const w=D.ws;D.ws=null;w.close();S.duet.code=newCode();connect(true);return}
    drop({khongco:D.on?'Phòng đã đóng.':'Không thấy phòng này. Kiểm tra lại mã, hoặc người kia đã rời phòng.',day:'Phòng đã đủ hai người.'}[m.code]||'Máy chủ không nhận yêu cầu này. Hãy cập nhật app.');return}
  if(m.t==='hello'){
    const back=D.on;D.role=m.role;D.people=m.people;D.open=true;D.tries=0;D.wait=false;D.state='on';D.err='';D.on=true;D.me=JSON.stringify(mine());
    if(make){D.cfg=m.cfg;D.rev=m.rev;T().room=S.duet.code;D.sig=sig();saveNow()}
    else if(back&&m.rev===D.rev)flush(); // không ai đổi gì lúc mất mạng: gửi phần mình đã đổi
    else take(m,!back);
    ui();duetUI();return}
  if(!D.on)return;
  if(m.t==='people'){const had=mate();D.people=m.people;const now=mate(),nm=now?.name||had?.name;
    if(now&&!had)toast(`${nm} đã vào phòng`);else if(!now&&had)toast(`${nm} đã rời phòng`);duetUI();return}
  if(m.t==='timer'){
    if(m.by===D.role){D.rev=m.rev;D.wait=false;D.sig=D.sent;flush();return}
    if(m.by<0)D.wait=false;take(m,false);return}
  if(m.t==='cheer'){D.held.push(m.e);if(D.held.length>5)D.held.shift();showCheers()}
}
function drop(msg){const w=D.ws;clearTimeout(D.again);D.ws=null;w?.close();Object.assign(D,{on:false,open:false,wait:false,state:'off',err:msg||'',people:[null,null],past:{},away:false,held:[]});S.duet.code='';save();ui();duetUI();if(msg&&!S.open.duet)toast(msg)}
function duetLeave(){if(D.state==='off')return;say({t:'leave'});drop('')}
const newCode=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(x=>ABC[x%ABC.length]).join('');
function enterRoom(make,code){
  S.duet.name=S.duet.name.trim().slice(0,24);if(!S.duet.name){D.err='Cho người kia biết tên bạn trước nhé.';duetUI();$('#duetName')?.focus();return}
  if(!S.duet.id)S.duet.id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
  S.duet.code=make?newCode():code;D.err='';D.state='joining';D.past={};save();connect(make);duetUI()}

/* Đồng hồ chung. Máy chủ giữ bản chung có số thứ tự (rev); máy nào đổi thì gửi bản mới kèm rev đang biết */
const sig=()=>{const t=T(),run=t.status==='run';return[t.n,t.mode,t.status,t.dur,Math.round(run?(t.mode==='up'?t.at-t.left:t.at+t.left):t.left),S.cycle,JSON.stringify(D.cfg)].join()};
let syncing=false;
function duetSync(){if(syncing)return;syncing=true;queueMicrotask(()=>{syncing=false;flush();strip()})} // gộp các thay đổi trong cùng một thao tác
function flush(){
  if(!D.on){D.why='';return}if(!D.open||D.wait||D.ws?.readyState!==1)return;
  const s=sig();if(s===D.sig){D.why='';return}
  D.sent=s;D.wait=true;T().room=S.duet.code;say({t:'timer',rev:D.rev,timer:pack(),cfg:D.cfg,why:D.why});D.why=''}
function duetCfg(k,v){if(D.on&&CFG.includes(k)){D.cfg={...D.cfg,[k]:v};duetSync()}}
function take(m,first){ // nhận đồng hồ chung
  const old=T(),now=Date.now(),t=m.timer,who=D.people[m.by]?.name,same=old.n===t.n&&(!first||old.room===S.duet.code);
  D.rev=m.rev;D.cfg=m.cfg;
  const nw={mode:t.mode,status:t.status,dur:t.dur,left:t.left,at:t.status==='run'?t.at-D.off:0,start:old.start,n:t.n,room:S.duet.code};
  if(first&&!same&&nw.status==='run'&&nw.mode!=='up'&&now-nw.at>=nw.left)Object.assign(nw,{status:'idle',left:nw.dur,at:0,n:nw.n+1}); // phiên cũ đã hết từ trước khi mình vào
  if(old.status!=='idle'&&!same&&!(m.why==='reset'&&!first)){ // lượt của mình kết thúc vì người kia đổi: vẫn ghi phần đã làm
    if(!first&&m.why==='finish'&&old.status==='run'&&old.mode!=='up'&&left()<=2000)finish(true,old.at+old.left);
    else{const s=record(now);if(s)toast(`Đã ghi ${dur(s)} tập trung`)}}
  if(!same&&old.room===S.duet.code)D.past[old.n]=[old.since,old.joined];
  const keep=same?[old.since,old.joined]:D.past[nw.n]||[];nw.since=keep[0];nw.joined=keep[1];
  if(nw.status!=='idle'&&nw.since==null){nw.since=now;nw.joined=true;nw.start=now}
  const moved=nw.status!==old.status||nw.mode!==old.mode;S.timer=nw;S.cycle=t.cycle;D.why='';
  const s=sig();D.sig=first&&nw.n!==t.n?'':s;if(nw.status!=='idle')closeEdit();
  if(S.set.sync&&moved)setPlaying(nw.status==='run'&&!onRest());
  if(who&&m.by!==D.role){const x={start:'bắt đầu',pause:'tạm dừng',reset:'đặt lại đồng hồ',skip:'kết thúc phiên sớm',mode:`chuyển sang ${MODES[t.mode].toLowerCase()}`}[m.why];if(x)toast(`${who} ${x}`)}
  saveNow();ui();
}

/* Trạng thái của nhau */
function duetAway(v){D.lock=!!v;if(D.on)tellMe()}
function tellMe(){const m=mine(),k=JSON.stringify(m);if(!D.open||k===D.me)return;D.me=k;say({t:'me',...m});duetUI()}
for(const e of['pointerdown','keydown'])addEventListener(e,x=>{if(D.away&&!x.target.closest?.('[data-away]')){D.away=false;tellMe();duetUI()}},true);
addEventListener('online',()=>{if(D.on&&!D.ws){D.tries=0;connect()}});
function doing(p){ // [chữ, có đang ở đó không]
  if(!p.on)return['Mất kết nối',false];if(p.away)return['Rời đi',false];const t=T();
  return[t.status==='pause'?'Tạm dừng':onRest()?'Đang nghỉ':t.status==='run'?'Đang tập trung':'Sẵn sàng',true]}
function duetTick(){
  if(!D.on)return;const now=Date.now();tellMe();
  if(D.open&&now-D.pinged>20000){D.pinged=now;say({t:'ping',c:now})}
  if(D.open&&now-D.heard>50000){const w=D.ws;w.cut();w.close()} // mạng chết thì sự kiện close tới rất muộn, tự cắt trước
  duetSync();strip();if(D.held.length)showCheers()}
const orb=r=>h('i',{class:'orb '+(r?'moon':'sun'),'aria-hidden':'true'});
let stripKey='';
function strip(){
  const el=$('#pair'),p=mate(),rest=D.on&&p&&onRest(),d=p&&doing(p),key=JSON.stringify([D.on,D.open,D.role,p?.name,p?.task,d,S.duet.code,rest]);if(key===stripKey)return;stripKey=key;
  el.hidden=!D.on;$('#cheers').hidden=!rest;document.querySelectorAll('dialog .cheers').forEach(x=>x.hidden=!rest);if(!D.on)return;
  const me=h('span',{},orb(D.role),'Bạn'),yo=p?h('span',{class:d[1]?null:'off'},orb(1-D.role),h('b',{},p.name),h('span',{class:'st'},[d[0],d[1]&&!rest&&p.task].filter(Boolean).join(': '))):h('span',{class:'off'},orb(1-D.role),`Đang chờ, mã ${fmtCode(S.duet.code)}`);
  fill(el,D.open?(D.role?[yo,me]:[me,yo]):h('span',{class:'off'},'Mất mạng, đang nối lại. Đồng hồ vẫn chạy.'));
  if(S.open.duet)draw.duet();
}
$('#pair').onclick=()=>openP('duet');

/* Mặt trời là người mở phòng, mặt trăng là người vào sau. Tập trung thì tiến lại gần, nghỉ thì về hai phía */
const sky={duo:false,m:0,a:0,b:1,oa:1,ob:0};
function duetSky(p,mv){
  if(!mate()){if(sky.duo){sky.duo=false;sp=sky.a}return null}
  const ok=x=>x&&x.on&&!x.away?1:.4,near=onRest()?1-p:p;
  if(!sky.duo)Object.assign(sky,{duo:true,m:near,a:sp,b:1,oa:1,ob:0});
  const go=(k,v)=>sky[k]=mv&&Math.abs(v-sky[k])>.0005?sky[k]+(v-sky[k])*.07:v;
  go('m',near);go('a',near/2);go('b',1-near/2);go('oa',ok(D.people[0]));go('ob',ok(D.people[1]));return sky}

/* Cổ vũ, chỉ trong giờ nghỉ */
const cheerRow=()=>CHEERS.map(([e,n])=>h('button',{class:'cheer','aria-label':n,title:n,onclick:x=>{const now=Date.now();D.hits=(D.hits||[]).filter(y=>now-y<5000);if(!mate()?.on){toast('Người kia đang không ở trong phòng');return}if(D.hits.length>=5)return;D.hits.push(now);say({t:'cheer',e});anim(x.currentTarget,[{transform:'scale(.8)'},{transform:'scale(1.25)'},{transform:'none'}],320)}},e));
$('#cheers').append(...cheerRow());
function showCheers(){
  if(!onRest()||document.hidden)return;const name=mate()?.name;if(!name){D.held=[];return} // đang tập trung hoặc cửa sổ đang ẩn thì giữ lại
  D.held.splice(0).forEach((e,i)=>{const x=h('div',{class:'float',role:'status'},h('span',{},e),h('small',{},name));x.style.left=`${50+(Math.random()-.5)*22}%`;
    (document.querySelector('dialog[open]')||document.body).append(x);
    const a=calm.matches?x.animate([{opacity:1},{opacity:1}],2600):x.animate([{opacity:0,transform:'translate(-50%,40px) scale(.5)'},{opacity:1,transform:'translate(-50%,0) scale(1.1)',offset:.16},{opacity:1,transform:'translate(-50%,-50px) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-110px) scale(.95)'}],{duration:3200,delay:i*260,fill:'backwards',easing:'ease-out'});
    after(a,()=>x.remove())});
}

/* Bảng Duet */
function duetUI(){strip();if(S.open.duet)draw.duet()}
draw.duet=init=>{const b=made.duet?.b;if(!b)return;b.classList.add('duet');const u=S.duet,busy=D.state==='joining';
  const view=JSON.stringify([D.state,D.open,D.role,D.people,D.err,D.away,u.code,u.hide]);if(!init&&b.dataset.v===view&&!D.on)return;b.dataset.v=view;
  const hide=h('label',{class:'set'},h('span',{},'Ẩn tên việc đang làm',h('small',{},'Người kia chỉ thấy bạn đang tập trung hay đang nghỉ')),h('input',{type:'checkbox',class:'sw',checked:u.hide,onchange:e=>{u.hide=e.target.checked;save();tellMe()}}));
  const err=D.err&&h('p',{class:'err',role:'alert'},D.err);
  if(D.on){const who=(p,r)=>{const me=r===D.role,d=p&&doing(p);return h('div',{class:'who'+(p&&(me||d[1])?'':' off')},orb(r),h('span',{},h('b',{},p?p.name+(me?' (bạn)':''):'Đang chờ người thứ hai'),h('small',{},p?[d[0],p.task].filter(Boolean).join(': '):'Gửi mã phòng để mời')))};
    const cp=h('button',{class:'btn',onclick:async()=>{try{await navigator.clipboard.writeText(fmtCode(u.code));cp.lastChild.textContent='Đã chép'}catch(e){cp.lastChild.textContent='Không chép được'}setTimeout(()=>cp.lastChild.textContent='Chép mã',2000)}},icon('copy'),h('span',{},'Chép mã'));
    fill(b,h('div',{class:'code'},h('strong',{'aria-label':'Mã phòng '+[...u.code].join(' ')},fmtCode(u.code)),cp),!D.open&&h('p',{class:'err'},'Mất mạng, đang nối lại…'),who(D.people[0],0),who(D.people[1],1),
      h('p',{class:'soft',style:'margin:12px 0 4px'},`Ai cũng chạy, dừng và đổi giờ được. Phòng dùng ${D.cfg.focus} phút tập trung, ${D.cfg.short} phút nghỉ.`),hide,
      h('div',{class:'bar',style:'margin-top:10px'},h('button',{class:'btn'+(D.away?' main':''),'data-away':true,'aria-pressed':String(D.away),title:'Tự tắt khi bạn bấm chuột hoặc gõ phím',onclick:()=>{D.away=!D.away;tellMe();duetUI()}},D.away?'Mình đã quay lại':'Mình rời đi một lát'),h('button',{class:'btn',onclick:duetLeave},'Rời phòng')));return}
  const code=h('input',{class:'field',placeholder:'Mã, ví dụ K7M-2QX','aria-label':'Mã phòng',maxlength:9,autocomplete:'off',spellcheck:'false',value:u.code?fmtCode(u.code):''});
  fill(b,h('p',{class:'soft',style:'margin-bottom:14px'},'Hai người ở hai máy cùng chạy một đồng hồ. Mỗi người là mặt trời hoặc mặt trăng, gặp nhau khi hết phiên.'),
    h('label',{class:'lab'},'Tên của bạn',h('input',{id:'duetName',class:'field',maxlength:24,autocomplete:'off',value:u.name,oninput:e=>{u.name=e.target.value;save()}})),
    !DUET_HOST&&h('label',{class:'lab',style:'margin-top:10px'},'Địa chỉ máy chủ (bản thử)',h('input',{class:'field',placeholder:'mot-buoi-duet….workers.dev',autocomplete:'off',spellcheck:'false',value:u.url,oninput:e=>{u.url=e.target.value;save()}})),
    h('button',{class:'btn main',style:'width:100%;margin-top:14px',disabled:busy,onclick:()=>enterRoom(true)},busy?'Đang nối…':'Tạo phòng mới'),
    h('h3',{},'Đã có mã mời'),h('form',{class:'add',onsubmit:e=>{e.preventDefault();const c=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6||[...c].some(x=>!ABC.includes(x))){D.err='Mã phòng gồm 6 chữ và số.';const v=code.value;duetUI();const i=b.querySelector('form input');i.value=v;i.focus();return}enterRoom(false,c)}},code,h('button',{class:'btn main',disabled:busy},'Vào')),err,hide,
    h('p',{class:'soft'},'Khi ở trong phòng, tên, trạng thái và việc đang làm được gửi qua mạng tới người kia. Ghi chú và thống kê vẫn chỉ ở máy bạn.'))};
function duetBoot(){const c=S.duet.code;if(!c||!/^[2-9A-Z]{6}$/.test(c)){S.duet.code='';return}toast(`Bạn đang ở phòng Duet ${fmtCode(c)}`,'Vào lại',()=>enterRoom(false,c),{ms:15000})}

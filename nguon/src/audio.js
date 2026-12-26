/* ---------- Âm thanh: tự tổng hợp, không cần mạng ---------- */
const SOUNDS={rain:['Mưa','rain'],thunder:['Sấm xa','bolt'],waves:['Sóng biển','wave'],wind:['Gió','wind'],fire:['Lửa trại','fire'],crickets:['Dế đêm','leaf'],train:['Tàu hỏa','train'],fan:['Quạt máy','fan'],brown:['Ồn nâu','noise']};
const MUSIC={lofi:'Lofi',piano:'Piano chậm',drift:'Ambient'};
const PRESETS={'Mưa hiên nhà':{rain:.6,thunder:.35,wind:.2},'Cắm trại':{fire:.6,crickets:.35,wind:.2},'Bờ biển':{waves:.65,wind:.25},'Tàu đêm':{train:.55,rain:.3},'Tập trung sâu':{brown:.6,fan:.25}};
let AC,master,bus={},bufs={};
function ac(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
const W=()=>Math.random()*2-1;
function lp(fc,sr){let y=0;const a=1-Math.exp(-2*Math.PI*fc/sr);return x=>y+=a*(x-y)}
// Tạo vòng lặp liền mạch: sinh dư 1,5 giây rồi hoà đuôi vào đầu
function loopBuf(sec,rms,make){
  const sr=AC.sampleRate,n=sec*sr|0,f=1.5*sr|0,b=AC.createBuffer(2,n,sr);let e=0;
  for(let ch=0;ch<2;ch++){const d=make(n+f,sr,ch),o=b.getChannelData(ch);for(let i=0;i<n;i++){let v=d[i];if(i<f){const t=i/f;v=v*Math.sqrt(t)+d[n+i]*Math.sqrt(1-t)}o[i]=v;e+=v*v}}
  const g=rms/Math.sqrt(e/(2*n)+1e-12);for(let ch=0;ch<2;ch++){const o=b.getChannelData(ch);for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*g)}
  return b;
}
function pings(d,sr,rate,fmin,fmax,dec,amp){const N=d.length/sr*rate|0;for(let k=0;k<N;k++){const s=Math.random()*(d.length-1)|0,f=fmin+Math.random()*(fmax-fmin),a=amp*Math.random()**2,D=dec*sr*(.5+Math.random()),L=Math.min(d.length-s,D*5|0);for(let i=0;i<L;i++)d[s+i]+=a*Math.exp(-i/D)*Math.sin(2*Math.PI*f*i/sr)}}
const GEN={
  rain:()=>loopBuf(14,.10,(n,sr)=>{const d=new Float32Array(n),a=lp(6500,sr),b=lp(500,sr);for(let i=0;i<n;i++){const x=a(W());d[i]=(x-b(x))*.55}pings(d,sr,170,1400,5200,.004,1);return d}),
  thunder:()=>loopBuf(42,.05,(n,sr)=>{const d=new Float32Array(n),a=lp(110,sr),b=lp(160,sr),ev=[4,19,31].map(s=>[s*sr,2+Math.random()*2]);for(let i=0;i<n;i++){let e=0;for(const[s,l]of ev){const t=(i-s)/sr;if(t>0&&t<14)e+=Math.min(1,t*3)*Math.exp(-t/l)*(.65+.35*Math.sin(t*7+Math.sin(t*13)))}d[i]=b(a(W()))*e*5}return d}),
  waves:()=>loopBuf(32,.10,(n,sr,ch)=>{const d=new Float32Array(n),a=lp(900,sr),b=lp(4200,sr);for(let i=0;i<n;i++){const t=i/sr,s=.5+.5*Math.sin(2*Math.PI*t/9.3+ch*.35),e=.18+s*s*s;const w=W();d[i]=(a(w)*1.4+b(w)*.3*s*s)*e}return d}),
  wind:()=>loopBuf(26,.08,(n,sr,ch)=>{const d=new Float32Array(n);let l=0,b=0;for(let i=0;i<n;i++){const t=i/sr,m=.5+.3*Math.sin(t*.53+ch*.5)+.2*Math.sin(t*1.31+1),f=2*Math.sin(Math.PI*(220+420*m)/sr);l+=f*b;const h=W()-l-.22*b;b+=f*h;d[i]=b*(.25+m)}return d}),
  fire:()=>loopBuf(18,.07,(n,sr)=>{const d=new Float32Array(n),a=lp(260,sr);for(let i=0;i<n;i++)d[i]=a(W())*(.8+.3*Math.sin(i/sr*2.1));pings(d,sr,9,700,3200,.0035,1.6);pings(d,sr,30,1500,6000,.0012,.7);return d}),
  crickets:()=>loopBuf(16,.045,(n,sr,ch)=>{const d=new Float32Array(n);for(const[f,per,ph,g]of[[4300,1.05,0,ch?.5:1],[4720,1.37,.4,ch?1:.45],[3900,2.2,.9,.5]])for(let i=0;i<n;i++){const t=(i/sr+ph)%per;if(t<.36){const e=Math.max(0,Math.sin(t*Math.PI*2*14))*Math.sin(t/.36*Math.PI);d[i]+=g*e*Math.sin(2*Math.PI*f*i/sr)}}return d}),
  train:()=>loopBuf(15.6,.10,(n,sr)=>{const d=new Float32Array(n),a=lp(180,sr),b=lp(900,sr);for(let i=0;i<n;i++){const w=W();d[i]=a(w)*1.6+b(w)*.12}for(let s=0;s<n;s+=1.3*sr|0)for(const o of[0,.17,.62,.79]){const st=s+o*sr|0;for(let i=0;i<.09*sr&&st+i<n;i++)d[st+i]+=.32*Math.exp(-i/(.018*sr))*(Math.sin(2*Math.PI*95*i/sr)+.35*W())}return d}),
  fan:()=>loopBuf(12,.08,(n,sr)=>{const d=new Float32Array(n),a=lp(650,sr);for(let i=0;i<n;i++){const t=i/sr;d[i]=a(W())*(.85+.15*Math.sin(2*Math.PI*11*t))+.03*Math.sin(2*Math.PI*100*t)}return d}),
  brown:()=>loopBuf(16,.13,(n,sr)=>{const d=new Float32Array(n);let y=0;for(let i=0;i<n;i++){y=(y+.02*W())/1.02;d[i]=y}return d})
};
const F=m=>440*2**((m-69)/12);
async function music(kind){
  const sr=AC.sampleRate,bpm={lofi:74,piano:58,drift:50}[kind],bar=240/bpm,bars=16,len=bar*bars,tail=5,O=new OfflineAudioContext(2,Math.ceil((len+tail)*sr),sr),r=rng({lofi:12,piano:5,drift:3}[kind]);
  const out=O.createGain(),wob=O.createBiquadFilter();wob.type='lowpass';wob.frequency.value={lofi:2300,piano:3200,drift:1300}[kind];wob.connect(out);out.connect(O.destination);
  const dl=O.createDelay(2),fb=O.createGain();dl.delayTime.value=bar*3/16;fb.gain.value=kind==='lofi'?.22:.42;wob.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
  const nb=O.createBuffer(1,sr,sr),nd=nb.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=W();
  const osc=(t,f,g,a,d,type='sine',dest=wob)=>{const o=O.createOscillator(),e=O.createGain();o.type=type;o.frequency.value=f;o.detune.value=(r()-.5)*9;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0004,t+a+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+a+d+.05)};
  const key=(t,m,g,d)=>{osc(t,F(m),g,.008,d);osc(t,F(m)*2,g*.22,.005,d*.5);osc(t,F(m)*3.01,g*.06,.003,d*.2)};
  const nz=(t,g,d,type,f)=>{const s=O.createBufferSource(),q=O.createBiquadFilter(),e=O.createGain();s.buffer=nb;q.type=type;q.frequency.value=f;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(q);q.connect(e);e.connect(out);s.start(t,r()*.5,d+.05)};
  const prog={lofi:[[50,65,69,72,76],[43,65,69,71,76],[48,64,67,71,74],[45,64,67,72,76],[50,65,69,72,77],[43,65,71,74,76],[48,64,67,71,74],[45,61,67,70,76]],piano:[[45,60,64,71],[41,60,64,69],[48,55,64,71],[43,59,62,69]],drift:[[38,57,62,66,73],[43,59,62,66,71],[35,54,62,66,69],[45,57,61,64,71]]}[kind];
  const pent=kind==='drift'?[74,76,78,81,83]:[72,74,76,79,81];
  for(let b=0;b<bars;b++){const t=b*bar,q=bar/4,c=prog[(kind==='lofi'?b:b>>1)%prog.length],root=c[0],up=c.slice(1);
    if(kind==='lofi'){
      [0,2.5].forEach((o,j)=>up.forEach((m,i)=>key(t+o*q+i*.014+r()*.01,m,j?.055:.085,j?1.3:2.2)));
      osc(t,F(root-12),.22,.01,1.1);osc(t+2.5*q,F(root-12+(r()<.4?7:0)),.17,.01,.8);
      for(const o of[0,2.5]){const o1=O.createOscillator(),e=O.createGain(),s=t+o*q;o1.frequency.setValueAtTime(120,s);o1.frequency.exponentialRampToValueAtTime(42,s+.13);e.gain.setValueAtTime(.42,s);e.gain.exponentialRampToValueAtTime(.001,s+.3);o1.connect(e);e.connect(out);o1.start(s);o1.stop(s+.32)}
      for(const o of[1,3])nz(t+o*q+.012,.15,.17,'bandpass',1700);
      for(let i=0;i<8;i++)nz(t+(i*.5+(i%2?.09:0))*q,i%2?.022:.04,.05,'highpass',7500);
      for(let i=0;i<4;i++)if(r()<.38)key(t+(i+(r()<.5?.5:0))*q,pent[r()*5|0],.055,1.1);
    }else if(kind==='piano'){
      if(!(b%2))key(t,root,.13,5);up.forEach((m,i)=>key(t+(b%2?.5:0)*q+i*q*.75,m,.09,3.4));if(r()<.6)key(t+3*q,pent[r()*5|0],.07,3);
    }else{
      if(!(b%2))c.forEach((m,i)=>{for(const dt of[-1,1]){const o=O.createOscillator(),e=O.createGain(),D=bar*2;o.type='sawtooth';o.frequency.value=F(m);o.detune.value=dt*(5+i);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.026,t+D*.4);e.gain.linearRampToValueAtTime(0,t+D+4);o.connect(e);e.connect(wob);o.start(t);o.stop(t+D+4.1)}});
      if(r()<.55)key(t+r()*3*q,pent[r()*5|0],.05,4);
    }}
  const R=await O.startRendering(),n=len*sr|0,B=AC.createBuffer(2,n,sr);let pk=0;
  for(let ch=0;ch<2;ch++){const a=R.getChannelData(ch),o=B.getChannelData(ch);for(let i=0;i<n;i++){o[i]=a[i]+(n+i<a.length?a[n+i]:0);if(kind==='lofi'&&Math.random()<.00012)o[i]+=W()*.06;pk=Math.max(pk,Math.abs(o[i]))}}
  for(let ch=0;ch<2;ch++){const o=B.getChannelData(ch);for(let i=0;i<n;i++)o[i]*=.6/pk}
  return B;
}
async function channel(id,vol){ // vol 0 = tắt
  const b=bus[id]||(bus[id]={});b.want=vol;
  if(vol>0&&!b.src){ac();if(!bufs[id]&&MUSIC[id])toast('Đang chuẩn bị nhạc, chờ vài giây');if(!bufs[id])bufs[id]=MUSIC[id]?music(id):new Promise(r=>setTimeout(()=>r(GEN[id]()),0));const buf=await bufs[id];
    if(b.src||!b.want){return}
    b.gain=AC.createGain();b.gain.gain.value=0;b.gain.connect(master);b.src=AC.createBufferSource();b.src.buffer=buf;b.src.loop=true;b.src.connect(b.gain);b.src.start(0,MUSIC[id]?0:Math.random()*buf.duration)}
  if(!b.src)return;
  const now=AC.currentTime,v=b.want;b.gain.gain.cancelScheduledValues(now);b.gain.gain.setTargetAtTime(v*v*1.6,now,.18);
  if(!v){const s=b.src;b.src=null;s.stop(now+1.2)}
}
const BELLS={chuong:'Chuông chùa',mo:'Mõ gỗ',pha:'Pha lê',tat:'Tắt'};
function bell(kind,vol){
  if(kind==='tat')return;const c=ac(),g=c.createGain();g.gain.value=vol;g.connect(c.destination);
  const hit=(t,f,a,d,ty='sine')=>{const o=c.createOscillator(),e=c.createGain();o.type=ty;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a,t+.004);e.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(e);e.connect(g);o.start(t);o.stop(t+d)};
  const n=c.currentTime+.05;
  if(kind==='chuong')for(const s of[0,2.4])[[1,.34,5],[2.01,.2,3.6],[2.74,.14,2.6],[4.1,.07,1.5],[5.4,.05,1]].forEach(([m,a,d])=>hit(n+s,196*m,a,d));
  if(kind==='mo')[0,.35,.7,1.4,1.75,2.1].forEach(s=>{hit(n+s,520,.5,.11);hit(n+s,830,.2,.06,'triangle')});
  if(kind==='pha')[76,80,83,88].forEach((m,i)=>{hit(n+i*.22,F(m),.24,2);hit(n+i*.22,F(m)*2.76,.05,.8)});
}

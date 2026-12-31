/* ---------- Khung cảnh: vẽ bằng canvas, ánh sáng đổi theo tiến độ phiên ---------- */
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const K=(top,bot,land,body)=>({top:hex(top),bot:hex(bot),land:hex(land),body:hex(body)});

// Mỗi cảnh có 3 mốc: đầu phiên, giữa phiên, cuối phiên
const SCENES={
  halong:{name:'Vịnh Hạ Long',hz:.70,ink:'#0e2a35',paper:'#fff1da',sun:'#ffb765',clouds:1,
    keys:[K('#163a55','#dd8a68','#0f2f3b','#ffd9a0'),K('#1b6078','#8cbcae','#12404a','#fff3cf'),K('#35234f','#e2694c','#1a1c35','#ffc06a')]},
  ruong:{name:'Ruộng bậc thang',hz:.62,ink:'#142d22',paper:'#fbf4d6',sun:'#f2c84b',clouds:1,
    keys:[K('#1c4650','#d8b36a','#17402f','#ffe9a8'),K('#256a72','#b5c878','#1c5136','#fff7cf'),K('#4b3148','#e08d45','#24331f','#ffcf6b')]},
  mua:{name:'Sài Gòn mưa đêm',hz:.74,ink:'#171a35',paper:'#f3ecff',sun:'#ff9f7a',stars:0,
    keys:[K('#171c3d','#5a4a80','#10122a','#d9d3f2'),K('#121a3a','#40578a','#0d1328','#e6ecff'),K('#1f1540','#8a4a70','#150f2a','#ffd3c4')]},
  tuyet:{name:'Rừng thông tuyết',hz:.68,ink:'#16293a',paper:'#f2f8fb',sun:'#a9dcf0',clouds:1,
    keys:[K('#22405f','#a99bb5','#17303f','#fbe3d6'),K('#2f6385','#a9c6d2','#1d4053','#ffffff'),K('#2a2c56','#c48a9c','#172540','#ffd8c2')]},
  bien:{name:'Biển đêm',hz:.64,ink:'#0c1c36',paper:'#eef4ff',sun:'#f4d98b',stars:1,
    keys:[K('#0c1f42','#4c6a8c','#0a1830','#f6e6b8'),K('#081631','#2b5575','#071226','#fffbe6'),K('#121a44','#7a6a92','#0d1430','#ffdca8')]},
  domdom:{name:'Đồng quê đom đóm',hz:.70,ink:'#13261f',paper:'#f4f6dc',sun:'#d6e36a',stars:.7,
    keys:[K('#1b3350','#8a7a72','#102a22','#f7e7bd'),K('#10263c','#3f6a62','#0c211b','#fdfbe0'),K('#141d38','#4a5a5e','#0b1a18','#ffe5a6')]}
};

const geoCache=new Map();
function hill(w,h,base,amp,seed,peaks=2){ // đường đồi mềm
  const r=rng(seed),ph=[r()*9,r()*9,r()*9];
  const f=x=>{const u=x/w*Math.PI*peaks;return base-amp*(.5+.5*(Math.sin(u+ph[0])*.6+Math.sin(u*2.3+ph[1])*.28+Math.sin(u*5.1+ph[2])*.12))};
  const p=new Path2D();p.moveTo(-5,h+5);for(let x=-5;x<=w+10;x+=6)p.lineTo(x,f(x));p.lineTo(w+10,h+5);p.closePath();
  return{p,f};
}
function geo(id,w,h){
  const key=id+w+'x'+h;if(geoCache.has(key))return geoCache.get(key);
  const s=SCENES[id],H=h*s.hz,L=[],r=rng(id.length*97+7),g={L,H},u=Math.min(w,h*1.8)/1400;
  g.u=u;
  const pine=(p,x,y,s)=>{for(let k=0;k<4;k++){const ty=y-s*(.95-k*.22),bw=s*(.1+k*.065);p.moveTo(x,ty-s*.12);p.lineTo(x+bw,ty+s*.23);p.lineTo(x-bw,ty+s*.23);p.closePath()}};
  const X=EXTRA[id];if(X)X.build({g,w,h,H,r,u});
  else if(id==='halong'){
    [[.16,.45,11],[.23,.72,7]].forEach(([ht,f,n],li)=>{
      const T=[];for(let i=0;i<n;i++)T.push({x:(i+.15+r()*.7)/n*w,W:h*(.05+r()*.07)*(li?1.15:1),H:h*ht*(.35+r()*.65),k:r()*2,a:(r()-.5)*.45});
      // chừa khoảng giữa thoáng hơn
      T.forEach(t=>{if(Math.abs(t.x/w-.5)<.2)t.H*=.45});
      const p=new Path2D();p.moveTo(-5,H);
      for(let x=-5;x<=w+5;x+=3){let y=0;for(const t of T){const v=Math.abs((x-t.x)/t.W);if(v<1){const X=x/h*900,q=(x-t.x)/t.W;y=Math.max(y,t.H*Math.pow(1-Math.pow(v,2.6+t.k),.42)*(1+t.a*q+.035*Math.sin(X*.075+t.x)+.02*Math.sin(X*.19+t.x*2)))}}p.lineTo(x,H-y)}
      p.lineTo(w+5,H);p.closePath();L.push({p,f});
    });
  }else if(id==='ruong'){
    L.push({...hill(w,h,H,h*.16,3,2.2),f:.3});L.push({...hill(w,h,H+h*.05,h*.13,9,2.8),f:.5});
    g.ter=[];const a=hill(w,h,H+h*.13,h*.13,21,1.7),b=hill(w,h,H+h*.40,h*.10,5,1.2);
    for(let k=0;k<11;k++){const t=k/10,p=new Path2D(),top=x=>{const y=a.f(x)*(1-t)+b.f(x)*t;return y+Math.sin(x/w*22+k*.9)*h*.006};
      p.moveTo(-5,h+5);for(let x=-5;x<=w+10;x+=6)p.lineTo(x,top(x));p.lineTo(w+10,h+5);p.closePath();
      const e=new Path2D();for(let x=-5;x<=w+10;x+=6)x<0?e.moveTo(x,top(x)):e.lineTo(x,top(x));g.ter.push({p,e,t})}
    g.hut=[w*.17,a.f(w*.17)+h*.012,h*.045];
  }else if(id==='mua'){
    g.win=[];[[.17,.45],[.30,.72],[.20,1]].forEach(([ht,f],li)=>{
      const p=new Path2D(),base=li===2?h*.93:H+h*.1;let x=-20;
      while(x<w+20){const bw=h*(.045+r()*.06)*(li?1.2:1);let bh=h*ht*(.4+r()*.6);if(li<2&&Math.abs((x+bw/2)/w-.5)<.24)bh*=.6;const y=base-bh;
        p.rect(x,y,bw+1,h-y);
        if(li&&r()<.45){const tx=x+bw*.25,tw=bw*.32;p.rect(tx,y-h*.022,tw,h*.016);p.rect(tx+2,y-h*.01,2,h*.012);p.rect(tx+tw-4,y-h*.01,2,h*.012)}
        else if(r()<.4)p.rect(x+bw*.6,y-h*.04,Math.max(1,h*.002),h*.045);
        const cw=h*.0085*(li?1.15:.9),gap=cw*2.1;
        for(let wy=y+gap;wy<Math.min(base+h*.08,h*.95)-gap;wy+=gap*1.25)for(let wx=x+gap*.6;wx<x+bw-cw*1.4;wx+=gap)if(r()<.3)g.win.push([li,wx,wy,cw,cw*1.25,r(),r()]);
        x+=bw+(r()<.2?h*.012:0)}
      L.push({p,f});
    });
    g.rain=Array.from({length:Math.round(230*Math.min(1.3,w/1200)+40)},()=>[r(),r(),.5+r()*.5]);
    g.drops=Array.from({length:70},()=>[r(),r(),1+r()*3.2]);
  }else if(id==='tuyet'){
    L.push({...hill(w,h,H,h*.30,14,3.3),f:.22,snow:1});
    [[0.02,.09,.42,31,.05],[.10,.08,.68,17,.085],[.24,.07,1,5,.17]].forEach(([dy,am,f,sd,sz])=>{const q=hill(w,h,H+h*dy,h*am,sd,1.8);
      const step=h*sz*.42;for(let x=-step;x<w+step;x+=step*(.7+r()*.9)){if(sz>.1&&Math.abs(x/w-.5)<.3)continue;pine(q.p,x,q.f(x)+h*.015,h*sz*(.65+r()*.6))}L.push({p:q.p,f})});
    g.snow=Array.from({length:150},()=>[r(),r(),.8+r()*2.4,r()*6]);
  }else if(id==='bien'){
    g.boats=Array.from({length:7},(_,i)=>[(i+.2+r()*.6)/7,r()*6,.6+r()*.6]);
    const a=hill(w,h,H+1,h*.06,40,1.3);const p=new Path2D();p.moveTo(w*.74,H+1);for(let x=w*.74;x<=w+5;x+=5)p.lineTo(x,H-h*.075*Math.pow(Math.sin((x/w-.74)/.26*1.9),1)*(.9+.1*Math.sin(x*.03)));p.lineTo(w+5,H+1);p.closePath();L.push({p,f:.6});
  }else{
    L.push({...hill(w,h,H,h*.10,8,2.4),f:.35});
    const q=hill(w,h,H+h*.035,h*.03,12,3);
    // hàng tre, cau và mái nhà
    for(let x=0;x<w;x+=h*.03){const c=Math.abs(x/w-.5);if(c<.22)continue;const y=q.f(x),s=h*(.03+r()*.05);q.p.moveTo(x+s,y);q.p.arc(x,y-s*.3,s,0,7)}
    [.1,.135,.17,.83,.87].forEach((x,i)=>{const X=w*x,y=q.f(X),s=h*(.19+.05*r());q.p.rect(X-h*.002,y-s,h*.004,s+9);for(let k=0;k<9;k++){const a=-Math.PI+.15+k*(Math.PI-.3)/8,len=h*.052;const ex=X+Math.cos(a)*len,ey=y-s+Math.sin(a)*len*.55+Math.abs(Math.cos(a))*h*.02;q.p.moveTo(X,y-s);q.p.quadraticCurveTo(X+Math.cos(a)*len*.6,y-s+Math.sin(a)*len-3,ex,ey);q.p.quadraticCurveTo(X+Math.cos(a)*len*.45,y-s+Math.sin(a)*len*.5,X,y-s)}});
    L.push({p:q.p,f:.78});g.house=[w*.215,q.f(w*.215)+h*.01,h*.05];
    L.push({...hill(w,h,H+h*.09,h*.02,2,3),f:.9});
    g.rice=Array.from({length:Math.round(w/5)},()=>[r(),.05+r()*.11,r()*6]);
    g.fly=Array.from({length:46},()=>[r(),.52+r()*.42,r()*6,.5+r(),1+r()*1.6]);
  }
  g.stars=Array.from({length:130},()=>[r(),r()*r(),.5+r()*1.1,r()*6]);
  g.clouds=Array.from({length:6},()=>[r(),.12+r()*.62,.10+r()*.2,.4+r()*.8]);
  if(geoCache.size>40)geoCache.delete(geoCache.keys().next().value);
  geoCache.set(key,g);return g;
}
function light(id,p){const k=SCENES[id].keys,t=Math.min(1,Math.max(0,p))*2,i=Math.min(1,t|0),f=t-i,o={};for(const n in k[0])o[n]=mix(k[i][n],k[i+1][n],f);return o}
function arcOf(w,h,H){const m=w<760;return{cx:w/2,rx:m?w*.42:Math.max(w*.25,Math.min(w*.4,w/2-400)),ry:H-h*(m?.13:.085),H}}

// Mặt trời và trăng khuyết của Duet. Khi gặp nhau, trăng ôm lấy mặt trời
function skyPair(c,[[sx,sy,sc,so],[mx,my,mc,mo]],R,m){
  const gl=(x,y,r,col,a)=>{if(a<=0)return;const g=c.createRadialGradient(x,y,R*.6,x,y,r);g.addColorStop(0,css(col,a));g.addColorStop(1,css(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
  const near=Math.max(0,1-Math.abs(mx-sx)/(R*5));mx+=R*.62*near;sx-=R*.34*near;
  gl(sx,sy,R*(6+near*3),sc,(.42+near*.2)*so);gl(mx,my,R*4.5,mc,.28*mo);
  c.fillStyle=css(sc,so);c.beginPath();c.arc(sx,sy,R*.92,0,7);c.fill();
  // trăng khuyết: phần nằm ngoài vòng tròn lệch trái
  const r1=R*1.2,r2=R*1.08,d=R*.52,x=(r1*r1-r2*r2+d*d)/(2*d),a1=Math.acos(-x/r1),a2=Math.acos((d-x)/r2);
  c.fillStyle=css(mc,mo);c.beginPath();c.arc(mx,my,r1,-a1,a1);c.arc(mx-d,my,r2,a2,-a2,true);c.closePath();c.fill();
}
// p: tiến độ 0..1, t: giây, ticks: số vạch trên quỹ đạo (mỗi vạch 5 phút)
// duo: chế độ Duet, {a,b} là chỗ của mặt trời và mặt trăng trên quỹ đạo, {oa,ob} độ rõ, m: 0 lúc xa nhau, 1 lúc gặp nhau
function paint(c,w,h,id,p,t,ticks,duo){
  const custom=id==='custom',s=custom?null:SCENES[id],g=custom?null:geo(id,w,h),H=custom?h*.72:g.H;
  const k=custom?{body:hex('#fff3dc')}:light(id,p),A=arcOf(w,h,H),u=h/900;
  c.clearRect(0,0,w,h);
  if(!custom){
    const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,css(k.top));q.addColorStop(.55,css(mix(k.top,k.bot,.38)));q.addColorStop(1,css(k.bot));c.fillStyle=q;c.fillRect(0,0,w,h);
    if(s.stars)for(const[x,y,z,a]of g.stars){c.fillStyle=css([255,250,235],s.stars*(.35+.3*Math.sin(t*.8+a)));c.fillRect(x*w,y*H*.95,z*u*1.6,z*u*1.6)}
    if(s.clouds)for(const[x,y,W,v]of g.clouds){const cx=((x+t*.0012*v)%1.4-.2)*w,cy=y*H,cw=W*w,ch=h*.012;c.fillStyle=css(k.body,.10);c.beginPath();c.roundRect(cx,cy,cw,ch,ch);c.roundRect(cx+cw*.2,cy-ch*.9,cw*.5,ch,ch);c.roundRect(cx-cw*.15,cy+ch*.9,cw*.6,ch,ch);c.fill()}
  }
  // quỹ đạo + mặt trời / mặt trăng
  const at=q=>[A.cx-Math.cos(Math.PI*q)*A.rx,H-Math.sin(Math.PI*q)*A.ry];
  if(ticks&&duo){const n=ticks*5;for(let i=0;i<=n;i++){const f=i/n,big=i%5===0;for(const q of[f/2,1-f/2]){const[x,y]=at(q);c.fillStyle=css(k.body,f<=duo.m?.95:big?.6:.32);c.beginPath();c.arc(x,y,(big?2.7:1.3)*Math.max(u,.7),0,7);c.fill()}}}
  else if(ticks){for(let i=0;i<=ticks*5;i++){const q=i/(ticks*5),big=i%5===0,[x,y]=at(q);c.fillStyle=css(k.body,q<=p?.95:big?.6:.32);c.beginPath();c.arc(x,y,(big?2.7:1.3)*Math.max(u,.7),0,7);c.fill()}}
  const R=h*.036,B=duo?[[...at(duo.a),mix(k.body,hex('#ffc15a'),.45),duo.oa],[...at(duo.b),mix(k.body,hex('#dfe9ff'),.7),duo.ob]]:[[...at(p),k.body,1]];
  if(duo)skyPair(c,B,R,duo.m);else{const[bx,by]=B[0];
  const gl=c.createRadialGradient(bx,by,R*.8,bx,by,R*6);gl.addColorStop(0,css(k.body,.42));gl.addColorStop(1,css(k.body,0));c.fillStyle=gl;c.fillRect(bx-R*6,by-R*6,R*12,R*12);
  c.fillStyle=css(k.body);c.beginPath();c.arc(bx,by,R,0,7);c.fill()}
  if(custom)return;
  const lay=f=>css(mix(k.bot,k.land,f));
  const water=()=>{const q=c.createLinearGradient(0,H,0,h);q.addColorStop(0,css(mix(k.bot,k.land,.28)));q.addColorStop(1,css(k.land));c.fillStyle=q;c.fillRect(0,H,w,h-H);
    for(const[bx,by,col,op]of B){const above=op*Math.max(0,Math.min(1,(H-by)/(h*.1)+.4));
    for(let i=0;i<26;i++){const d=i/26,y=H+3+Math.pow(d,1.5)*(h-H),ww=(R*.9+d*R*2.4)*(.5+.5*Math.abs(Math.sin(i*2.1+t*.7)));c.fillStyle=css(col,.5*above*(1-d));c.fillRect(bx-ww+Math.sin(i*1.7+t*.9)*8*u,y,ww*2,(1.4+d*3)*u)}}
    for(let i=0;i<34;i++){const d=(i*.618)%1,y=H+4+d*d*(h-H),x=((i*.377+t*.004*(1+d))%1.1-.05)*w;c.fillStyle=css(k.body,.10);c.fillRect(x,y,(30+90*d)*u,(1+1.6*d)*u)}};
  const X=EXTRA[id],V={c,w,h,H,u,k,t,g,lay};if(X?.back)X.back(V);
  if(id==='halong'||id==='bien'||X?.water)water();
  g.L.forEach((l,i)=>{
    c.fillStyle=lay(l.f);if(l.p.__clip){c.save();c.beginPath();c.rect(0,0,w,l.p.__clip);c.clip();c.fill(l.p);c.restore()}else c.fill(l.p);
    if(l.snow){c.save();c.clip(l.p);const q=c.createLinearGradient(0,H-h*.3,0,H-h*.02);q.addColorStop(0,css([255,255,255],.75));q.addColorStop(1,css([255,255,255],0));c.fillStyle=q;c.fillRect(0,0,w,H);c.restore()}
    else if(id==='tuyet'&&i===1){const q=c.createLinearGradient(0,H-h*.05,0,H+h*.12);q.addColorStop(0,css(k.bot,0));q.addColorStop(1,css(k.bot,.35));c.fillStyle=q;c.fillRect(0,H-h*.05,w,h*.17)}
    if(g.win){for(const[li,x,y,a,b,hue,tw]of g.win)if(li===i){if(tw<.05&&Math.sin(t*.2+hue*60)>0)continue;c.fillStyle=css(hue<.7?[255,206,130]:hue<.88?[190,220,255]:[255,150,140],[.45,.75,.85][li]);c.fillRect(x,y,a,b)}}
  });
  if(X){X.draw(V);X.front?.(V);return}
  if(id==='halong'){ // bóng núi dưới nước và thuyền buồm
    c.save();c.beginPath();c.rect(0,H,w,h-H);c.clip();c.translate(0,H*1.5);c.scale(1,-.5);c.globalAlpha=.3;c.fillStyle=lay(.8);c.fill(g.L[1].p);c.restore();
    const x=w*(.30+.02*Math.sin(t*.03)),y=H+h*.05+Math.sin(t*.8)*1.5*u,b=h*.05;c.fillStyle=css(mix(k.land,[0,0,0],.25));
    c.beginPath();c.moveTo(x-b*1.1,y-b*.16);c.quadraticCurveTo(x,y+b*.1,x+b*1.2,y-b*.24);c.lineTo(x+b*.85,y+b*.2);c.lineTo(x-b*.8,y+b*.2);c.fill();
    c.fillStyle=css(mix(k.body,hex('#c2502f'),.72));for(const[o,z]of[[-.5,.95],[.12,1.35],[.72,.85]]){c.beginPath();c.moveTo(x+o*b-b*.02,y-b*.14);c.lineTo(x+o*b,y-b*z);c.quadraticCurveTo(x+o*b+b*.52,y-b*z*.72,x+o*b+b*.42,y-b*.14);c.fill()}
  }
  if(id==='ruong'){
    for(const{p:q,e,t:f}of g.ter){c.fillStyle=css(mix(mix(k.bot,k.land,.45+f*.5),k.body,(.22-f*.16)));c.fill(q);c.strokeStyle=css(k.body,.42-f*.27);c.lineWidth=(1.6+f*2)*u;c.stroke(e)}
    const[x,y,z]=g.hut;c.fillStyle=css(k.land);c.fillRect(x-z*.6,y-z*.6,z*1.2,z*.75);c.beginPath();c.moveTo(x-z,y-z*.5);c.lineTo(x-z*.45,y-z*1.2);c.lineTo(x+z*.45,y-z*1.2);c.lineTo(x+z,y-z*.5);c.fill();c.fillStyle=css([255,205,120],.9);c.fillRect(x-z*.15,y-z*.36,z*.28,z*.3);
  }
  if(id==='mua'){
    c.strokeStyle=css([215,225,255],.26);c.lineWidth=1.1*u;c.beginPath();for(const[x,y,v]of g.rain){const yy=((y+t*v*1.25)%1.1-.05)*h,xx=((x-t*.05*v)%1+1)%1*w;c.moveTo(xx,yy);c.lineTo(xx-3*u,yy+24*v*u)}c.stroke();
    for(const[x,y,z]of g.drops){c.fillStyle=css([225,232,255],.20);c.beginPath();c.ellipse(x*w,((y+t*.002*z)%1)*h,z*u,z*1.35*u,0,0,7);c.fill()}
  }
  if(id==='tuyet'){c.fillStyle=css([255,255,255],.75);for(const[x,y,z,a]of g.snow){c.beginPath();c.arc(((x+Math.sin(t*.35+a)*.012+t*.003)%1)*w,((y+t*.018*z)%1)*h,z*u,0,7);c.fill()}}
  if(id==='bien'){
    for(const[x,a,z]of g.boats){const X=x*w,o=.75+.25*Math.sin(t*1.3+a),Y=H-1;const q=c.createRadialGradient(X,Y,0,X,Y,16*z*u);q.addColorStop(0,css([190,255,215],o));q.addColorStop(1,css([190,255,215],0));c.fillStyle=q;c.fillRect(X-16*u,Y-16*u,32*u,32*u);c.fillStyle=css([190,255,215],.22*o);c.fillRect(X-1.2*u,Y,2.4*u,h*.05*z)}
    for(let n=0;n<4;n++){const y0=H+(h-H)*(.42+n*.17);c.fillStyle=css(mix(mix(k.bot,k.land,.55),k.land,.3+n*.22),.85);c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+12;x+=12)c.lineTo(x,y0+Math.sin(x/w*(9-n)+t*(.35+n*.08)+n*2)*h*.012+Math.sin(x/w*23+t*.6+n)*h*.004);c.lineTo(w,h);c.fill()}
  }
  if(id==='domdom'){
    const[x,y,z]=g.house;c.fillStyle=css(mix(k.land,[0,0,0],.2));c.fillRect(x-z,y-z*.7,z*2,z*.9);c.beginPath();c.moveTo(x-z*1.35,y-z*.55);c.lineTo(x-z*.8,y-z*1.35);c.lineTo(x+z*.8,y-z*1.35);c.lineTo(x+z*1.35,y-z*.55);c.fill();c.fillStyle=css([255,200,110],.95);c.fillRect(x-z*.55,y-z*.45,z*.35,z*.4);c.fillRect(x+z*.2,y-z*.45,z*.35,z*.4);
    c.fillStyle=lay(1);c.fillRect(0,h*.92,w,h*.08);c.strokeStyle=css(mix(k.land,[90,130,70],.18));c.lineWidth=2.2*u;c.beginPath();for(const[X,l,a]of g.rice){const b=X*w,sw=Math.sin(t*.7+a*.3+X*9)*9*u;c.moveTo(b,h);c.quadraticCurveTo(b,h-l*h*.6,b+sw+(a-3)*3*u,h-l*h)}c.stroke();
    for(const[X,Y,a,v,z]of g.fly){const o=Math.max(0,Math.sin(t*v+a*3));if(!o)continue;const px=(X+Math.sin(t*.13*v+a)*.02)*w,py=(Y+Math.cos(t*.17+a)*.015)*h,rr=9*z*u;const q=c.createRadialGradient(px,py,0,px,py,rr);q.addColorStop(0,css([235,255,130],o));q.addColorStop(.25,css([220,245,110],o*.5));q.addColorStop(1,css([210,240,100],0));c.fillStyle=q;c.fillRect(px-rr,py-rr,rr*2,rr*2)}
  }
}

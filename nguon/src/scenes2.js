/* ---------- Khung cảnh thêm ở bản 1.1 ---------- */
Object.assign(SCENES,{
  hoguom:{name:'Hồ Gươm sáng sớm',hz:.66,ink:'#14302c',paper:'#fdf3dc',sun:'#f3a46b',clouds:1,
    keys:[K('#2a4a58','#d9a184','#16332f','#ffe2b8'),K('#2f6f74','#a8c8ae','#1b453a','#fff6d8'),K('#443456','#e08762','#1c2b30','#ffc986')]},
  hoian:{name:'Hội An đèn lồng',hz:.70,ink:'#2a1a2c',paper:'#fff0d6',sun:'#ffb14a',stars:.6,
    keys:[K('#27305c','#d5806a','#1d1a30','#ffdca8'),K('#1a2450','#7a5480','#17152b','#fff1cf'),K('#151a3e','#54406e','#120f24','#ffe3b0')]},
  sen:{name:'Đầm sen',hz:.56,ink:'#12302f',paper:'#fff4ea',sun:'#f5a3b5',clouds:1,
    keys:[K('#2b5566','#e6ae9d','#164039','#ffe5c0'),K('#2c7480','#b4d3b8','#1a5244','#fff8dd'),K('#453a66','#e58f8a','#1b3a3f','#ffcf9e')]},
  dao:{name:'Mùa hoa đào',hz:.68,ink:'#2b2036',paper:'#fff1f1',sun:'#ff9fb2',clouds:1,
    keys:[K('#3a4a70','#e3a9a6','#2c3148','#ffe6cf'),K('#3f7aa0','#e6cdd2','#3a4a68','#fffaf0'),K('#46335f','#e88a86','#2a2440','#ffcaa0')]},
  doicat:{name:'Đồi cát Mũi Né',hz:.66,ink:'#38202a',paper:'#fff0d8',sun:'#ffb057',
    keys:[K('#33406b','#e39a77','#7a4540','#ffe0ad'),K('#2f7391','#cfd0b4','#a0683f','#fff7dc'),K('#4a2b57','#ee7f4f','#6a3240','#ffc56e')]},
  sanho:{name:'Rạn san hô',hz:.80,ink:'#0b2c40',paper:'#eafaf7',sun:'#ff9d86',
    keys:[K('#1d7f97','#125073','#0a2c47','#dffcf0'),K('#2796a4','#14607f','#0b3450','#f6fff0'),K('#345f94','#263f74','#122448','#ffe0c4')]},
  cucquang:{name:'Cực quang',hz:.66,ink:'#0f2233',paper:'#ecfbf5',sun:'#86ebc0',stars:1,
    keys:[K('#101c40','#2f5a72','#0c1c2c','#f3f4e2'),K('#0a1533','#1f4d60','#081724','#ffffff'),K('#161640','#4b4c7c','#0e1730','#ffe6cf')]},
  vutru:{name:'Trạm ngoài không gian',hz:.80,ink:'#1b1836',paper:'#f4efff',sun:'#ffb38a',stars:1,
    keys:[K('#0e0f2c','#3a2f66','#1d1a3c','#ffe4b0'),K('#0a0c26','#2a3a74','#171a3c','#fff6da'),K('#140d2e','#6a3464','#231737','#ffc79a')]}
});
const blob=(p,x,y,r)=>{p.moveTo(x+r,y);p.arc(x,y,r,0,7)};
const glow=(c,x,y,r,col,a)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,css(col,a));q.addColorStop(1,css(col,0));c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)};
const mod=(v,m)=>((v%m)+m)%m;

const EXTRA={
  hoguom:{water:1,
    build({g,w,h,H,r}){
      const a=hill(w,h,H-h*.012,h*.05,31,4),p=a.p;for(let x=0;x<w;x+=h*.022){const s=h*(.018+r()*.03);blob(p,x,a.f(x)+s*.2,s)}
      g.L.push({p:clipTo(p,w,H),f:.34});
      const b=hill(w,h,H-h*.004,h*.03,12,3),q=b.p;for(let x=0;x<w;x+=h*.026){if(Math.abs(x/w-.5)<.17)continue;const s=h*(.02+r()*.04);blob(q,x,b.f(x)+s*.2,s)}
      g.L.push({p:clipTo(q,w,H),f:.56});
      g.wil=[];for(const side of[0,1])for(let i=0;i<30;i++){const d=Math.pow(r(),1.4);g.wil.push([side?w-d*w*.2:d*w*.2,h*(.03+r()*.05),h*(.55-d*.42+r()*.12)*(1-d*.35),r()*6,.6+r()*.4])}
    },
    draw({c,w,h,H,u,k,t,lay}){
      // Tháp Rùa
      const x=w*.27,y=H+h*.022,z=h*.052,st=css(mix(k.land,k.bot,.30)),dk=css(mix(k.land,[0,0,0],.15));
      c.fillStyle=css(k.land);c.beginPath();c.ellipse(x,y+z*.05,z*2.5,z*.32,0,0,7);c.fill();for(const[o,s]of[[-1.7,.5],[1.65,.58],[-1.25,.34],[1.2,.36]]){c.beginPath();c.arc(x+o*z,y-s*z*.6,s*z,0,7);c.fill()}
      const box=(W,Y,HH,n)=>{c.fillStyle=st;c.fillRect(x-W/2,y-Y-HH,W,HH);c.fillRect(x-W*.54,y-Y-HH-z*.06,W*1.08,z*.09);c.fillStyle=dk;for(let i=0;i<n;i++){const ax=x-W/2+W*(i+.5)/n,aw=W/n*.27;c.beginPath();c.moveTo(ax-aw,y-Y);c.lineTo(ax-aw,y-Y-HH*.45);c.arc(ax,y-Y-HH*.45,aw,Math.PI,0);c.lineTo(ax+aw,y-Y);c.fill()}};
      box(z*2,0,z*.8,3);box(z*1.55,z*.8,z*.66,3);box(z*1.05,z*1.46,z*.52,1);
      c.fillStyle=dk;c.beginPath();c.moveTo(x-z*.72,y-z*1.96);c.quadraticCurveTo(x-z*.4,y-z*2.05,x-z*.2,y-z*2.42);c.lineTo(x+z*.2,y-z*2.42);c.quadraticCurveTo(x+z*.4,y-z*2.05,x+z*.72,y-z*1.96);c.fill();c.fillRect(x-z*.03,y-z*2.62,z*.06,z*.22);
      c.fillStyle=css(k.land,.25);for(let i=0;i<7;i++){const d=i/7;c.fillRect(x-z*(1-d*.35)+Math.sin(t*.9+i)*3*u,y+z*(.45+d*1.9),z*2*(1-d*.35),z*.12)}
      // cầu Thê Húc
      const x0=w*.70,x1=w*1.02,yy=q=>H+h*.012-Math.sin(q*Math.PI)*h*.042,red=mix(hex('#c8402f'),k.land,.18);
      c.strokeStyle=css(red);c.lineCap='round';for(const[o,lw]of[[0,5.5],[-h*.022,2.6]]){c.lineWidth=lw*u;c.beginPath();for(let i=0;i<=30;i++){const q=i/30;c.lineTo(x0+(x1-x0)*q,yy(q)+o)}c.stroke()}
      c.lineWidth=1.7*u;c.beginPath();for(let i=0;i<=26;i++){const q=i/26,X=x0+(x1-x0)*q;c.moveTo(X,yy(q));c.lineTo(X,yy(q)-h*.022)}c.stroke();c.lineWidth=3*u;c.beginPath();for(let i=1;i<10;i++){const q=i/10,X=x0+(x1-x0)*q;c.moveTo(X,yy(q));c.lineTo(X,H+h*.05)}c.stroke();
      // sương là là mặt hồ
      for(let i=0;i<5;i++){const W=w*(.35+i*.07),X=mod(i*.31*w+t*(3+i)*u,w+W)-W,Y=H-h*.02+i*h*.022;const q=c.createLinearGradient(X,0,X+W,0);q.addColorStop(0,css(k.body,0));q.addColorStop(.5,css(k.body,.15));q.addColorStop(1,css(k.body,0));c.fillStyle=q;c.fillRect(X,Y,W,h*.02)}
    },
    front({c,h,u,k,t,g}){ // liễu rủ
      c.strokeStyle=css(mix(k.land,hex('#5f8f4e'),.38),.95);for(const[x,y,l,a,s]of g.wil){const sw=Math.sin(t*.55*s+a)*12*u;c.lineWidth=1.7*u;c.beginPath();c.moveTo(x,-5);c.quadraticCurveTo(x+sw*.3,l*.5,x+sw,l);c.stroke();c.lineWidth=3.4*u;c.setLineDash([7*u,5*u]);c.beginPath();c.moveTo(x+sw*.1,y+l*.2);c.quadraticCurveTo(x+sw*.4,l*.6,x+sw,l);c.stroke();c.setLineDash([])}
    }},
  hoian:{water:1,
    build({g,w,h,H,r}){
      g.house=[];let x=-h*.03;while(x<w+10){const W=h*(.10+r()*.07),c=Math.abs((x+W/2)/w-.5),T=h*(c<.22?.055+r()*.03:.10+r()*.09);g.house.push([x,W,T,r(),r()<.5,Math.round(W/(h*.034))]);x+=W}
      g.trees=Array.from({length:7},()=>[r()<.5?r()*.28:.72+r()*.28,.020+r()*.018]);
      const S=(x0,y0,x1,y1,sag,n)=>Array.from({length:n},(_,i)=>{const q=(i+.6)/(n+.2);return[x0+(x1-x0)*q,y0+(y1-y0)*q+Math.sin(q*Math.PI)*sag,r()*6,i]});
      g.str=[[-10,h*.13,w*.25,h*.47,h*.05],[-10,h*.30,w*.19,h*.52,h*.05],[w+10,h*.13,w*.75,h*.47,h*.05],[w+10,h*.30,w*.81,h*.52,h*.05]].map((s,i)=>({s,l:S(...s,i%2?4:6)}));
      g.fl=Array.from({length:30},()=>[r(),r(),r()*6]);
    },
    draw({c,w,h,H,u,k,t,g}){
      const wall=[hex('#d9a441'),hex('#c98a3a'),hex('#b9793f')],warm=[255,196,104];
      for(const[x,W,T,a,two,n]of g.house){
        c.fillStyle=css(mix(wall[a*3|0],k.land,.52));c.fillRect(x,H-T,W+1,T+1);
        c.fillStyle=css(mix(k.land,hex('#6b3a34'),.42));c.beginPath();c.moveTo(x-W*.05,H-T+h*.004);c.lineTo(x+W*.10,H-T-h*.03);c.lineTo(x+W*.90,H-T-h*.03);c.lineTo(x+W*1.05,H-T+h*.004);c.fill();
        const rows=T>h*.12?2:1;for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const ww=W/n*.5,hh=h*.028,X=x+W*(i+.5)/n-ww/2,Y=j?H-T+h*.02:H-hh-h*.004;const on=((a*97+i*31+j*17)|0)%5>0;c.fillStyle=on?css(warm,.88):css(k.land,.8);c.fillRect(X,Y,ww,hh);c.fillStyle=css(k.land,.55);c.fillRect(X+ww/2-.6*u,Y,1.2*u,hh)}
        if(rows>1){c.fillStyle=css(mix(k.land,hex('#6b3a34'),.3));c.fillRect(x-1,H-h*.045,W+2,h*.008)}
        glow(c,x+W/2,H-h*.02,h*.07,warm,.16);
      }
      c.fillStyle=css(mix(k.land,hex('#2f4a32'),.35));for(const[x,s]of g.trees){c.fillRect(x*w-h*.002,H-h*.05,h*.004,h*.05);for(const[a,b,z]of[[0,-1.6,1],[-.8,-1.1,.75],[.8,-1.2,.8]]){c.beginPath();c.arc(x*w+a*s*h,H-h*.02+b*s*h,z*s*h,0,7);c.fill()}}
      c.fillStyle=css(k.land);c.fillRect(0,H-1,w,h*.008);
      for(const[x,W,,a]of g.house)for(let i=0;i<6;i++){const d=i/6;c.fillStyle=css(warm,.20*(1-d));c.fillRect(x+W*.3+Math.sin(t*1.1+i*1.3+a*9)*4*u,H+h*(.016+d*.10),W*.4,h*.006)}
      // đèn hoa đăng trôi trên sông
      for(const[x,d,a]of g.fl){const y=H+h*.03+d*d*(h-H)*.9,X=mod(x*w+t*(3+7*d)*u,w+40)-20,z=(3+8*d)*u,f=.8+.2*Math.sin(t*3+a);glow(c,X,y,z*5,[255,180,90],.5*f);c.fillStyle=css([255,120+a*14,110],.95);c.beginPath();c.moveTo(X-z*1.3,y-z*.3);c.lineTo(X+z*1.3,y-z*.3);c.lineTo(X+z*.8,y+z*.6);c.lineTo(X-z*.8,y+z*.6);c.fill();c.fillStyle=css([255,240,190],f);c.beginPath();c.ellipse(X,y-z*.7,z*.32,z*.62,0,0,7);c.fill()}
    },
    front({c,h,u,t,g}){ // dây đèn lồng
      const C=['#e2473b','#f2a63a','#e86f8d','#3fa796','#f0d060','#8f6bc4'].map(hex);
      for(const{s:[x0,y0,x1,y1,sg],l}of g.str){c.strokeStyle='rgba(20,12,25,.75)';c.lineWidth=1.6*u;c.beginPath();for(let i=0;i<=24;i++){const q=i/24;c.lineTo(x0+(x1-x0)*q,y0+(y1-y0)*q+Math.sin(q*Math.PI)*sg)}c.stroke();
        for(const[x,y,a,i]of l){const col=C[(i*5+(x0<0?0:2)+(sg*0|0)+(y0>h*.2?1:0))%6],R=h*(i%2?.021:.027);c.save();c.translate(x,y);c.rotate(Math.sin(t*.8+a)*.09);const cy=R*1.5;glow(c,0,cy,R*3.4,col,.42);
          c.strokeStyle='rgba(20,12,25,.8)';c.lineWidth=1.3*u;c.beginPath();c.moveTo(0,0);c.lineTo(0,cy-R*.8);c.stroke();
          c.fillStyle=css(col);c.beginPath();i%3===1?c.ellipse(0,cy,R*.72,R*1.05,0,0,7):c.ellipse(0,cy,R,R*.82,0,0,7);c.fill();glow(c,0,cy+R*.1,R*.9,[255,240,190],.6);
          c.strokeStyle='rgba(60,15,20,.35)';c.lineWidth=u;for(const e of[.33,.7]){c.beginPath();c.ellipse(0,cy,R*e*(i%3===1?.72:1),R*(i%3===1?1.05:.82),0,0,7);c.stroke()}
          c.fillStyle='#3a1a20';const top=i%3===1?1.05:.82;c.fillRect(-R*.32,cy-R*top-R*.08,R*.64,R*.16);c.fillRect(-R*.32,cy+R*top-R*.08,R*.64,R*.16);c.strokeStyle=css(col);c.lineWidth=2*u;c.beginPath();c.moveTo(0,cy+R*top);c.lineTo(0,cy+R*(top+.8));c.stroke();c.restore()}}
    }},
  sen:{water:1,
    build({g,w,h,H,r}){
      const a=hill(w,h,H,h*.09,77,2.6);g.L.push({p:clipTo(a.p,w,H),f:.3});const b=hill(w,h,H-h*.002,h*.03,15,3.4);for(let x=0;x<w;x+=h*.022){const s=h*(.012+r()*.024);blob(b.p,x,b.f(x)+s*.3,s)}g.L.push({p:clipTo(b.p,w,H),f:.55});
      g.pads=[];for(let i=0;i<150;i++){const d=Math.pow((i+r())/150,1.25),y=H+h*.02+d*(h-H)*1.02,s=h*(.010+d*.062)*(.75+r()*.5);g.pads.push([r()*1.1*w-w*.05,y,s,r()*6,d,r()])}
      g.lot=[];for(let i=0;i<17;i++){const d=Math.pow((i+.5)/17,1.1);let x=r();if(d>.45&&Math.abs(x-.5)<.26)x=x<.5?x*.5:1-(1-x)*.5;g.lot.push([x*w,H+h*.035+d*(h-H)*.95,h*(.014+d*.052),r()*6,r()<.25,d])}
    },
    draw({c,w,h,H,u,k,t,g}){
      const A=hex('#3f8a5c'),pk=[hex('#f7b9c8'),hex('#ee8fa9'),hex('#fde1e4')];let li=0;
      const lotus=([x,y,s,a,bud,d])=>{const sw=Math.sin(t*.6+a)*s*.10,X=x+sw,Y=y-s*1.7,m=v=>css(mix(v,k.bot,.30-.22*d));c.strokeStyle=css(mix(A,k.land,.35));c.lineWidth=Math.max(1,s*.10);c.beginPath();c.moveTo(x,y+s*.3);c.quadraticCurveTo(x,y-s*.8,X,Y);c.stroke();
        const pet=(an,l,wd,col)=>{c.save();c.translate(X,Y);c.rotate(an);c.fillStyle=col;c.beginPath();c.moveTo(0,s*.12);c.quadraticCurveTo(-wd,-l*.5,0,-l);c.quadraticCurveTo(wd,-l*.5,0,s*.12);c.fill();c.restore()};
        if(bud){pet(0,s*1.05,s*.55,m(pk[1]));pet(.12,s*.95,s*.3,m(pk[0]));return}
        for(const n of[-1.25,1.25])pet(n,s*1.0,s*.42,m(pk[1]));for(const n of[-.85,.85])pet(n,s*1.12,s*.5,m(pk[0]));c.fillStyle=m(hex('#f3cf5b'));c.beginPath();c.ellipse(X,Y-s*.35,s*.3,s*.2,0,0,7);c.fill();for(const n of[-.45,.45])pet(n,s*1.12,s*.52,m(pk[2]));pet(0,s*1.0,s*.55,m(pk[0]))};
      for(const[x,y,s,a,d,q]of g.pads){while(li<g.lot.length&&g.lot[li][1]<y-s*.3)lotus(g.lot[li++]);
        const X=x+Math.sin(t*.3+a)*2*u,col=mix(mix(A,k.bot,.42*(1-d)),k.land,.30+.25*q);c.fillStyle=css(mix(col,[0,0,0],.28),.6);c.beginPath();c.ellipse(X,y+s*.09,s*1.02,s*.36,0,0,7);c.fill();
        c.fillStyle=css(col);c.beginPath();c.moveTo(X,y);c.ellipse(X,y,s,s*.35,0,a,a+5.95);c.fill();if(d>.25){c.strokeStyle=css(mix(col,k.body,.28),.7);c.lineWidth=Math.max(.6,s*.018);c.beginPath();for(let i=0;i<7;i++){const e=a+.5+i*.8;c.moveTo(X,y);c.lineTo(X+Math.cos(e)*s*.82,y+Math.sin(e)*s*.28)}c.stroke()}}
      while(li<g.lot.length)lotus(g.lot[li++]);
      // chuồn chuồn
      for(const[o,s]of[[0,1],[2.6,.75]]){const X=w*(.24+o*.2+.05*Math.sin(t*.23+o)),Y=H+h*(.05+.03*Math.sin(t*.4+o*2)),z=9*u*s,f=Math.abs(Math.sin(t*22+o));c.strokeStyle=css(hex('#c9473c'));c.lineWidth=2.2*u*s;c.beginPath();c.moveTo(X-z*1.5,Y+z*.2);c.lineTo(X+z*.7,Y);c.stroke();c.fillStyle='rgba(255,255,255,.55)';for(const e of[-1,1])for(const p of[.2,-.25]){c.beginPath();c.ellipse(X+p*z,Y+e*z*.6*(.35+.65*f),z*.22,z*.7*(.35+.65*f),p,0,7);c.fill()}}
    }},
  dao:{
    build({g,w,h,H,r}){
      for(const[dy,am,f,sd,n]of[[0,.24,.22,44,2.6],[.05,.13,.42,51,2.2],[.13,.09,.68,63,1.7]])g.L.push({...hill(w,h,H+h*dy,h*am,sd,n),f});
      const q=hill(w,h,H+h*.24,h*.035,71,1.4);g.L.push({p:q.p,f:1});g.gr=q.f;g.br=[];g.bl=[new Path2D(),new Path2D(),new Path2D()];
      const grow=(x,y,a,l,wd,n)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.br.push([x,y,X,Y,wd]);if(n<4){const m=n<2?9:4;for(let i=0;i<m;i++){const q=r();blob(g.bl[r()*3|0],x+(X-x)*q+(r()-.5)*l*.75,y+(Y-y)*q+(r()-.5)*l*.75,h*(.0045+r()*.0085))}}if(!n)return;const k=n>3?2:3;for(let i=0;i<k;i++)grow(X,Y,a+(i-(k-1)/2)*(.62+r()*.3)+(r()-.5)*.35,l*(.70+r()*.14),wd*.64,n-1)};
      grow(w*.085,g.gr(w*.085)+h*.02,-1.35,h*.135,h*.022,5);grow(w*.93,g.gr(w*.93)+h*.02,-1.85,h*.12,h*.019,5);
      if(w/h>1.2)grow(w*.285,g.gr(w*.285)+h*.01,-1.5,h*.05,h*.008,4);
      g.pt=Array.from({length:60},()=>[r(),r(),.5+r()*.9,r()*6]);g.hx=w*.73;g.hy=g.gr(w*.73);
    },
    draw({c,w,h,u,k,t,g}){
      const x=g.hx,y=g.hy+h*.006,z=h*.05,d=css(mix(k.land,[0,0,0],.22)); // nhà sàn
      c.fillStyle=d;for(const o of[-.85,-.3,.3,.85])c.fillRect(x+o*z-z*.04,y-z*.45,z*.08,z*.5);c.fillRect(x-z,y-z*1.05,z*2,z*.62);c.beginPath();c.moveTo(x-z*1.35,y-z*.95);c.lineTo(x-z*.75,y-z*1.8);c.lineTo(x+z*.75,y-z*1.8);c.lineTo(x+z*1.35,y-z*.95);c.fill();c.fillStyle=css([255,206,125],.95);c.fillRect(x-z*.6,y-z*.9,z*.32,z*.32);c.fillRect(x+z*.25,y-z*.9,z*.32,z*.32);
      for(let i=0;i<4;i++){const a=t*.12+i*.9,q=mod(a,4)/4;c.fillStyle=css(k.body,.16*(1-q));c.beginPath();c.arc(x+z*.4+q*z*1.3+Math.sin(a*3)*3*u,y-z*1.9-q*z*2.2,z*(.12+q*.4),0,7);c.fill()}
      c.lineCap='round';c.strokeStyle=css(mix(k.land,hex('#3a2328'),.6));for(const[a,b,X,Y,wd]of g.br){c.lineWidth=Math.max(1,wd);c.beginPath();c.moveTo(a,b);c.lineTo(X,Y);c.stroke()}
      ['#e8718f','#f7a6b9','#ffd5dc'].forEach((v,i)=>{c.fillStyle=css(mix(hex(v),k.bot,.12));c.fill(g.bl[i])});
      for(const[X,Y,s,a]of g.pt){const px=mod(X+t*.012*s+Math.sin(t*.5+a)*.012,1.05)*w,py=mod(Y+t*.022*s,1.05)*h;c.save();c.translate(px,py);c.rotate(t*.6*s+a);c.scale(1,.35+.6*Math.abs(Math.sin(t*.9+a)));c.fillStyle=css([255,196,208],.9);c.beginPath();c.ellipse(0,0,5.2*u*s,3.2*u*s,0,0,7);c.fill();c.restore()}
    }},
  doicat:{
    build({g,w,h,H,r}){
      g.sea=H-h*.018;g.d=[[.30,-.10,.03,1.1,.085],[.82,-.12,.06,1.14,.125],[.10,-.35,.15,1.1,.15],[.93,-.12,.24,1.4,.20],[.44,-.3,.38,1.3,.13]].map(([cx,a,by,b,ht],i)=>({cx:cx*w,x0:a*w,x1:b*w,y:H+by*h,t:ht*h,i}));
      g.sand=Array.from({length:46},()=>[r(),r(),.4+r(),r()*6]);
    },
    draw({c,w,h,H,u,k,t,g}){
      c.fillStyle=css(mix(k.top,k.bot,.45));c.fillRect(0,g.sea,w,h*.03);for(let i=0;i<14;i++){c.fillStyle=css(k.body,.28);c.fillRect(mod(i*.137*w+t*2*u,w),g.sea+h*(.003+.0018*i),(20+i*7%50)*u,1.3*u)}
      const sand=mix(hex('#e9a45e'),k.bot,.35);
      g.d.forEach((d,i)=>{const f=i/4,lit=mix(mix(sand,k.bot,.42*(1-f)),k.land,.10+f*.16),sh=mix(lit,k.land,.52+.1*f),top=d.y-d.t,B=h+5;
        const q=c.createLinearGradient(0,top,0,d.y+h*.14);q.addColorStop(0,css(mix(lit,k.body,.16)));q.addColorStop(1,css(mix(lit,k.land,.22)));c.fillStyle=q;c.beginPath();c.moveTo(d.x0,B);c.lineTo(d.x0,d.y);c.bezierCurveTo(d.x0+(d.cx-d.x0)*.5,d.y,d.cx-(d.cx-d.x0)*.22,top,d.cx,top);c.bezierCurveTo(d.cx+(d.x1-d.cx)*.25,top+d.t*.12,d.x1-(d.x1-d.cx)*.45,d.y,d.x1,d.y);c.lineTo(d.x1,B);c.fill();
        c.fillStyle=css(sh);c.beginPath();c.moveTo(d.cx,top);c.bezierCurveTo(d.cx+(d.x1-d.cx)*.25,top+d.t*.12,d.x1-(d.x1-d.cx)*.45,d.y,d.x1,d.y);c.lineTo(d.x1,d.y+h*.3);c.bezierCurveTo(d.cx+(d.x1-d.cx)*.55,d.y+h*.10,d.cx-(d.x1-d.cx)*.10,d.y+d.t*.25,d.cx+(d.x1-d.cx)*.06,top+d.t*.55);c.quadraticCurveTo(d.cx+(d.x1-d.cx)*.07,top+d.t*.2,d.cx,top);c.fill();
        if(i===3){ // người gánh hàng đi trên đồi cát
          const q=.60+.10*Math.sin(t*.02),B4=(a,b,e,f)=>(1-q)**3*a+3*(1-q)**2*q*b+3*(1-q)*q*q*e+q**3*f,z=h*.017,b=Math.sin(t*3)*z*.05,dx=d.cx-d.x0;c.save();c.translate(B4(d.x0,d.x0+dx*.5,d.cx-dx*.22,d.cx),B4(d.y,d.y,top,top)+b);c.fillStyle=c.strokeStyle=css(mix(k.land,[0,0,0],.45));c.lineWidth=z*.16;c.lineCap='round';c.beginPath();c.moveTo(-z*1.5,-z*1.5);c.quadraticCurveTo(0,-z*2.1,z*1.5,-z*1.5);c.stroke();c.lineWidth=z*.07;for(const e of[-1,1]){c.beginPath();c.moveTo(e*z*1.45,-z*1.5);c.lineTo(e*z*1.45,-z*.55);c.stroke();c.beginPath();c.ellipse(e*z*1.45,-z*.42,z*.42,z*.26,0,0,7);c.fill()}
          c.beginPath();c.moveTo(-z*.3,-z*1.75);c.lineTo(z*.3,-z*1.75);c.lineTo(z*.4,-z*.7);c.lineTo(-z*.4,-z*.7);c.fill();c.lineWidth=z*.18;const s=Math.sin(t*3)*z*.28;c.beginPath();c.moveTo(0,-z*.8);c.lineTo(s,0);c.moveTo(0,-z*.8);c.lineTo(-s,0);c.stroke();c.beginPath();c.moveTo(-z*.75,-z*1.98);c.lineTo(0,-z*2.6);c.lineTo(z*.75,-z*1.98);c.fill();c.restore()}
        c.strokeStyle=css(sh,.35);c.lineWidth=1.2*u;if(i>2)for(let n=0;n<7;n++){const Y=d.y+h*(.03+n*.032);c.beginPath();for(let e=0;e<=20;e++){const X=d.x0+(d.cx-d.x0)*(.35+e/20*.6);c.lineTo(X,Y+Math.sin(e*.9+n*1.7)*2.6*u-e*.4*u)}c.stroke()}});
      c.fillStyle=css(k.body,.38);for(const[x,y,s,a]of g.sand)c.fillRect(mod(x+t*.035*s,1.1)*w-w*.05,H+y*(h-H)+Math.sin(t*.8+a)*5*u,(9+18*s)*u,1.1*u);
      // cánh diều
      const X=w*(.17+.012*Math.sin(t*.5)),Y=h*(.33+.02*Math.sin(t*.7)),z=h*.022;c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=u;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(w*.18,h*.52,w*.265,H+h*.0);c.stroke();c.save();c.translate(X,Y);c.rotate(-.35+Math.sin(t*.9)*.08);c.fillStyle='#e4573d';c.beginPath();c.moveTo(0,-z);c.lineTo(z*.75,0);c.lineTo(0,z*1.3);c.lineTo(-z*.75,0);c.fill();c.fillStyle='#ffd267';c.beginPath();c.moveTo(0,-z);c.lineTo(z*.75,0);c.lineTo(0,0);c.fill();c.strokeStyle='#ffd267';c.lineWidth=2*u;c.beginPath();c.moveTo(0,z*1.3);for(let i=1;i<9;i++)c.lineTo(Math.sin(t*2-i*.7)*z*.28,z*1.3+i*z*.32);c.stroke();c.restore();
    }},
  sanho:{
    build({g,w,h,H,r}){
      g.L.push({...hill(w,h,H-h*.02,h*.17,23,2.7),f:.35});g.L.push({...hill(w,h,H+h*.04,h*.13,38,2.1),f:.68});const q=hill(w,h,H+h*.10,h*.05,9,2.4);g.L.push({p:q.p,f:.95});
      const C=['#ff8a73','#f7b267','#e56b9a','#a77bd6','#5fc9b5','#ffd07a'];g.co=[];for(let i=0;i<34;i++){let x=(i+r())/34;if(Math.abs(x-.5)<.2&&r()<.55)continue;const s=h*(.035+r()*.06)*(Math.abs(x-.5)>.3?1.35:.7);const T=r()*4|0,p=new Path2D(),X=x*w,Y=q.f(X)+h*.012,ln=[];
        if(T===0){const b=(x,y,a,l,n)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;ln.push([x,y,x1,y1,(n+1)*s*.045]);if(n)for(const e of[-.45,.38])b(x1,y1,a+e+(r()-.5)*.3,l*.74,n-1)};b(X,Y,-1.57,s*.42,3)}
        else if(T===1){for(let e=0;e<13;e++){const a=-Math.PI+.35+e*(Math.PI-.7)/12;ln.push([X,Y,X+Math.cos(a)*s*1.05,Y+Math.sin(a)*s*1.15,s*.05])}}
        else if(T===2){for(let e=0;e<5;e++)p.roundRect(X+(e-2.5)*s*.24,Y-s*(.45+r()*.7),s*.2,s*1.3,s*.1)}
        else{p.moveTo(X-s*.7,Y+4);p.arc(X,Y,s*.7,Math.PI,0)}
        g.co.push({p,ln,c:hex(C[r()*6|0]),T})}
      g.weed=[];for(const X of[.04,.065,.09,.13,.87,.9,.935,.965])for(let i=0;i<3;i++)g.weed.push([(X+r()*.015)*w,h*(.18+r()*.2),r()*6]);g.wy=q.f;
      const F=(n,c,s,v,y,sp)=>({c:hex(c),s,v,y,f:Array.from({length:n},()=>[(r()-.5)*sp,(r()-.5)*sp*.5,r()*6,.8+r()*.4])});g.fish=[F(20,'#ffd166',.0105,.011,.66,.17),F(15,'#ff8f70',.013,-.008,.74,.15),F(24,'#bfeaf0',.007,.015,.57,.2)];
      g.bub=Array.from({length:42},()=>[r(),r(),1+r()*3.4,r()*6]);
    },
    back({c,w,h,k,t}){ // tia nắng xuyên nước
      for(let i=0;i<8;i++){const x=w*(.06+i*.13)+Math.sin(t*.17+i*1.7)*w*.03,a=.055+.045*Math.sin(t*.4+i*2.1),W=w*(.02+.012*(i%3));const q=c.createLinearGradient(0,0,0,h*.8);q.addColorStop(0,css(k.body,a*2));q.addColorStop(1,css(k.body,0));c.fillStyle=q;c.beginPath();c.moveTo(x,0);c.lineTo(x+W,0);c.lineTo(x+W*4-w*.08,h*.8);c.lineTo(x-w*.10,h*.8);c.fill()}
    },
    draw({c,w,h,H,u,k,t,g}){
      c.lineCap='round';for(const[x,l,a]of g.weed){const y=g.wy(x)+8,s=e=>Math.sin(t*.7+a+e*2.4)*14*u*e;c.strokeStyle=css(mix(hex('#3d9b72'),k.land,.35));c.lineWidth=6*u;c.beginPath();c.moveTo(x,y);for(let e=.1;e<=1;e+=.1)c.lineTo(x+s(e),y-l*e);c.stroke()}
      for(const o of g.co){const col=css(mix(o.c,k.bot,.30));if(o.ln.length){c.strokeStyle=col;for(const[a,b,X,Y,W]of o.ln){c.lineWidth=W;c.beginPath();c.moveTo(a,b);c.lineTo(X,Y);c.stroke()}}else{c.fillStyle=col;c.fill(o.p)}}
      for(const G of g.fish){const dir=G.v>0?1:-1,X0=mod(.3+t*G.v,1.5)-.25;for(const[a,b,e,z]of G.f){const X=(X0+a)*w,Y=(G.y+b*w/h*.5+Math.sin(t*.9+e)*.006)*h,s=G.s*h*z,tl=Math.sin(t*7+e)*s*.35;c.fillStyle=css(mix(G.c,k.bot,.18));c.beginPath();c.ellipse(X,Y,s*1.25,s*.6,0,0,7);c.fill();c.beginPath();c.moveTo(X-dir*s,Y);c.lineTo(X-dir*s*2,Y-s*.6+tl);c.lineTo(X-dir*s*2,Y+s*.6+tl);c.fill();c.fillStyle='rgba(10,25,45,.8)';c.beginPath();c.arc(X+dir*s*.7,Y-s*.1,s*.12,0,7);c.fill()}}
      for(const[x,y,s,a]of[[.16,.40,1,0],[.86,.50,.75,2],[.78,.27,.5,4]]){const p=Math.sin(t*1.1+a),X=w*x+Math.sin(t*.2+a)*14*u,Y=h*(y+.015*Math.sin(t*.35+a)),R=h*.038*s;glow(c,X,Y,R*3,[255,190,225],.22);c.strokeStyle='rgba(255,205,230,.5)';c.lineWidth=1.8*u*s;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(X+i*R*.26,Y);for(let e=1;e<=6;e++)c.lineTo(X+i*R*(.26+e*.012)+Math.sin(t*1.3+a+e*.8+i)*R*.16,Y+e*R*.42);c.stroke()}
        c.fillStyle='rgba(255,196,226,.72)';c.beginPath();c.ellipse(X,Y,R*(1+.10*p),R*(.9-.10*p),0,Math.PI,0);c.quadraticCurveTo(X,Y+R*.35,X-R*(1+.10*p),Y);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(X-R*.3,Y-R*.45,R*.22,R*.13,-.5,0,7);c.fill()}
      for(const[x,y,s,a]of g.bub){const Y=mod(y-t*.02*(.5+s*.2),1.05)*h,X=x*w+Math.sin(t+a)*5*u;c.strokeStyle='rgba(235,255,255,.5)';c.lineWidth=u;c.beginPath();c.arc(X,Y,s*u,0,7);c.stroke()}
    }},
  cucquang:{water:1,
    build({g,w,h,H,r}){
      const peak=(sd,am,n)=>{const R=rng(sd),pt=[[-20,H-h*am*.4]];for(let i=0;i<n;i++){const x=(i+.5+(R()-.5)*.5)/n,m=.45+.55*Math.min(1,Math.abs(x-.5)*2.6);pt.push([(x-.5/n)*w,H-h*am*(.12+R()*.2)*m]);pt.push([x*w,H-h*am*(.55+R()*.45)*m])}pt.push([w+20,H-h*am*.3]);return pt};
      const path=pt=>{const p=new Path2D();p.moveTo(-20,H);pt.forEach(q=>p.lineTo(...q));p.lineTo(w+20,H);p.closePath();return p};
      const a=peak(8,.26,9),b=peak(19,.15,8);g.L.push({p:path(a),f:.45});g.sn=new Path2D();for(let i=2;i<a.length-1;i+=2){const[x,y]=a[i],[lx,ly]=a[i-1],[rx,ry]=a[i+1],e=.42;const A=[x+(lx-x)*e,y+(ly-y)*e],B=[x+(rx-x)*e,y+(ry-y)*e];g.sn.moveTo(x,y);g.sn.lineTo(...A);g.sn.lineTo(x+(A[0]-x)*.35,A[1]-(A[1]-y)*.25);g.sn.lineTo(x,y+(B[1]-y)*1.05);g.sn.lineTo(x+(B[0]-x)*.45,B[1]-(B[1]-y)*.3);g.sn.lineTo(...B);g.sn.closePath()}
      g.b2=path(b);g.pi=new Path2D();for(let x=0;x<w;x+=h*.017){if(Math.abs(x/w-.5)<.2&&r()<.8)continue;const s=h*(.03+r()*.05),y=H+h*.006;for(let q=0;q<3;q++){const ty=y-s*(1-q*.27),bw=s*(.12+q*.07);g.pi.moveTo(x,ty);g.pi.lineTo(x+bw,ty+s*.38);g.pi.lineTo(x-bw,ty+s*.38);g.pi.closePath()}}
    },
    back({c,w,h,H,u,t}){
      c.save();c.globalCompositeOperation='lighter';const st=8;
      [['#3fe0a0','#2a8fd0',.36,.30,0],['#58e8c0','#8a5be0',.25,.26,2.2],['#7af0a8','#d05ab8',.46,.20,4.1]].forEach(([a,b,y,l,o],i)=>{const L=h*l,q=c.createLinearGradient(0,0,0,-L);q.addColorStop(0,css(hex(a),0));q.addColorStop(.10,css(hex(a),.30));q.addColorStop(.45,css(hex(a),.13));q.addColorStop(1,css(hex(b),0));c.fillStyle=q;
        for(let x=0;x<w+st;x+=st){const v=x/w,Y=h*(y+.055*Math.sin(v*5.2+t*.11+o)+.028*Math.sin(v*12.5-t*.17+o*2)),m=(.55+.45*Math.sin(v*31+t*.6+o))*(.6+.4*Math.sin(v*7.3-t*.23+o*3));c.globalAlpha=Math.max(.05,m);c.save();c.translate(x,Y);c.scale(1,.75+.5*m);c.fillRect(0,-L,st,L);c.restore()}});c.restore();
    },
    draw({c,w,h,H,u,k,t,g,lay}){
      c.fillStyle=css(mix([255,255,255],k.bot,.32),.92);c.fill(g.sn);c.fillStyle=lay(.72);c.fill(g.b2);c.fillStyle=css(k.land);c.fill(g.pi);c.fillRect(0,H-1,w,h*.008);
      c.save();c.globalCompositeOperation='lighter';for(let i=0;i<22;i++){const d=i/22;c.fillStyle=`rgba(70,220,165,${.10*(1-d)})`;const W=w*(.10+.16*Math.abs(Math.sin(i*2.3)));c.fillRect(mod(i*.271*w+Math.sin(t*.4+i)*12*u,w)-W/2,H+h*.02+d*(h-H)*.9,W,(1.5+4*d)*u)}c.restore();
      const x=w*.22,y=H+h*.004,z=h*.03,d=css(mix(k.land,[0,0,0],.3));glow(c,x,y-z*.4,z*4,[255,190,100],.35);c.fillStyle=d;c.fillRect(x-z,y-z*.8,z*2,z*.85);c.fillStyle='#e6eef2';c.beginPath();c.moveTo(x-z*1.3,y-z*.7);c.lineTo(x,y-z*1.65);c.lineTo(x+z*1.3,y-z*.7);c.fill();c.fillStyle='#ffc765';c.fillRect(x-z*.6,y-z*.6,z*.4,z*.38);c.fillRect(x+z*.2,y-z*.6,z*.4,z*.38);for(let i=0;i<6;i++)c.fillRect(x-z*.5+Math.sin(t+i)*2*u,y+z*(.4+i*.45),z*(1-i*.11),1.6*u)
    }},
  vutru:{
    build({g,w,h,H,r}){
      const a=hill(w,h,H,h*.05,17,3),b=hill(w,h,H+h*.07,h*.035,29,2);g.L.push({p:a.p,f:.6});g.L.push({p:b.p,f:.95});g.cr=Array.from({length:12},()=>{const x=r()*w;return[x,b.f(x)+h*(.03+r()*.10),h*(.010+r()*.026)]});g.by=b.f;
      g.st2=Array.from({length:240},()=>[r(),r()*.82,.5+r()*1.5,r()*6,r()]);g.neb=[[.20,.24,.34,'#7a4fc0'],[.72,.20,.40,'#3a62c8'],[.50,.55,.36,'#b0508f'],[.90,.55,.28,'#d0705a']];
    },
    back({c,w,h,H,u,k,t,g}){
      for(const[x,y,s,q]of g.neb)glow(c,x*w,y*h,s*h*1.25,hex(q),.30);
      for(const[x,y,s,a,q]of g.st2){c.fillStyle=css(q<.7?[255,255,255]:q<.85?[190,210,255]:[255,215,180],.45+.4*Math.sin(t*(.5+q)+a));c.fillRect(x*w,y*h,s*u*1.4,s*u*1.4)}
      const m=mod(t,9)/1.1;if(m<1){const n=Math.floor(t/9),x=w*(.25+.5*mod(n*.37,1))+m*w*.18,y=h*(.08+.2*mod(n*.61,1))+m*h*.12,q=c.createLinearGradient(x,y,x-w*.07,y-h*.05);q.addColorStop(0,`rgba(255,255,255,${.9*(1-m)})`);q.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=q;c.lineWidth=2*u;c.beginPath();c.moveTo(x,y);c.lineTo(x-w*.07,y-h*.05);c.stroke()}
      // hành tinh có vành đai
      const X=w*.14,Y=h*.60,R=h*.125,ring=f=>{c.save();c.translate(X,Y);c.rotate(-.32);for(const[e,lw,q,o]of[[1.95,.10,'#f0c79a',.75],[1.68,.13,'#d99a86',.8],[1.45,.05,'#f7dfc0',.6]]){c.strokeStyle=css(hex(q),o);c.lineWidth=R*lw;c.beginPath();c.ellipse(0,0,R*e,R*e*.27,0,f?0:Math.PI,f?Math.PI:Math.PI*2);c.stroke()}c.restore()};
      ring(0);c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();const q=c.createLinearGradient(X-R,Y-R,X+R,Y+R);q.addColorStop(0,'#5a3f7e');q.addColorStop(1,'#f0a07c');c.fillStyle=q;c.fillRect(X-R,Y-R,R*2,R*2);c.translate(X,Y);c.rotate(-.32);for(const[e,s,o]of[[-.55,.16,.22],[-.15,.10,.16],[.22,.2,.2],[.65,.1,.18]]){c.fillStyle=`rgba(255,235,215,${o})`;c.fillRect(-R*1.2,e*R,R*2.4,s*R)}c.restore();ring(1);
      const X2=w*.86,Y2=h*.36,r2=h*.038;c.fillStyle='#8fb3d9';c.beginPath();c.arc(X2,Y2,r2,0,7);c.fill();c.fillStyle='rgba(20,20,60,.45)';c.beginPath();c.arc(X2,Y2,r2,-1.2,1.94);c.arc(X2-r2*.45,Y2+r2*.17,r2*.92,1.7,-1.0,true);c.fill();
    },
    draw({c,w,h,H,u,k,t,g}){
      for(const[x,y,s]of g.cr){c.fillStyle=css(mix(k.land,[0,0,0],.35));c.beginPath();c.ellipse(x,y,s,s*.32,0,0,7);c.fill();c.strokeStyle=css(mix(k.land,k.body,.28));c.lineWidth=1.5*u;c.beginPath();c.ellipse(x,y+s*.03,s,s*.32,0,.1,3);c.stroke()}
      const x=w*.78,y=g.by(x)+h*.018,z=h*.05,m=css(mix(hex('#cdd3e6'),k.land,.30)),d=css(mix(hex('#8b90b0'),k.land,.4)); // trạm nghiên cứu
      glow(c,x,y-z*.4,z*3.4,[255,195,120],.25);c.fillStyle=m;c.beginPath();c.arc(x,y,z,Math.PI,0);c.fill();c.beginPath();c.arc(x+z*1.75,y,z*.62,Math.PI,0);c.fill();c.fillStyle=d;c.fillRect(x+z*.7,y-z*.32,z*.7,z*.32);c.fillRect(x-z*1.1,y-z*.08,z*3.6,z*.1);c.fillStyle='#ffcf7d';for(const o of[-.5,0,.5]){c.beginPath();c.arc(x+o*z,y-z*.42,z*.13,0,7);c.fill()}c.fillRect(x+z*1.62,y-z*.36,z*.26,z*.3);c.strokeStyle=m;c.lineWidth=2*u;c.beginPath();c.moveTo(x-z*1.7,y);c.lineTo(x-z*1.7,y-z*1.7);c.stroke();c.beginPath();c.arc(x-z*1.7,y-z*1.75,z*.36,-.5,2.3);c.fill();if(Math.sin(t*2.4)>.2)glow(c,x-z*1.7,y-z*2.05,z*.4,[255,90,90],.95);
      const ax=w*.655,ay=g.by(ax)+h*.02,s=h*.022;c.fillStyle='#eef0f8';c.fillRect(ax-s*.42,ay-s*1.5,s*.84,s*.95);c.fillRect(ax-s*.4,ay-s*.6,s*.32,s*.6);c.fillRect(ax+s*.08,ay-s*.6,s*.32,s*.6);c.fillStyle='#b9bdd2';c.fillRect(ax-s*.68,ay-s*1.45,s*.26,s*.8);c.fillStyle='#eef0f8';c.beginPath();c.arc(ax,ay-s*1.85,s*.5,0,7);c.fill();c.fillStyle='#e79a5c';c.beginPath();c.ellipse(ax+s*.12,ay-s*1.85,s*.33,s*.27,0,0,7);c.fill();c.strokeStyle='#eef0f8';c.lineWidth=s*.24;c.lineCap='round';c.beginPath();c.moveTo(ax+s*.4,ay-s*1.3);c.lineTo(ax+s*.95,ay-s*(1.75+.3*Math.sin(t*2)));c.stroke();
    }}
};
// Cắt hình đồi/cây để không tràn xuống mặt nước
function clipTo(p,w,H){p.__clip=H;return p}

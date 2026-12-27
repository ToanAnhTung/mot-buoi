const $=i=>document.getElementById(i);
$('go').onclick=()=>desktop.cmd('toggle');$('x').onclick=()=>desktop.mini();
desktop.onState(s=>{
  const t=$('t');t.classList.toggle('long',s.txt.length>5);t.replaceChildren(...[...s.txt].map(c=>{const i=document.createElement('i');i.textContent=c;if(c===':')i.className='c';return i}));
  $('task').textContent=s.task||s.mode;$('go').textContent=s.btn;$('bar').style.transform=`scaleX(${s.p})`;for(const k of['ink','paper','sun'])document.body.style.setProperty('--'+k,s[k])});

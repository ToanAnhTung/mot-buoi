const $=i=>document.getElementById(i);
$('go').onclick=()=>desktop.cmd('toggle');$('x').onclick=()=>desktop.mini();
desktop.onState(s=>{$('t').textContent=s.txt;$('t').style.fontSize=s.txt.length>5?'44px':'';$('task').textContent=s.task||s.mode;$('go').textContent=s.btn;$('bar').style.transform=`scaleX(${s.p})`;for(const k of['ink','paper','sun'])document.body.style.setProperty('--'+k,s[k])});

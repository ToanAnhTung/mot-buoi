import base64,re
F='node_modules/@fontsource/'
def face(fam,pkg,sub,w,ur):
    b=base64.b64encode(open(f'{F}{pkg}/files/{pkg}-{sub}-{w}-normal.woff2','rb').read()).decode()
    return f'@font-face{{font-family:"{fam}";font-weight:{w};src:url(data:font/woff2;base64,{b}) format("woff2");unicode-range:{ur}}}'
V='U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'
L='U+0000-00FF,U+2000-206F,U+2212'
css='\n'.join(face(f,p,s,w,u) for f,p,ws in(('Phudu','phudu',(500,600)),('Be Vietnam Pro','be-vietnam-pro',(400,600))) for w in ws for s,u in(('latin',L),('vietnamese',V)))
r=lambda n:open('src/'+n).read()
h=r('index.html').replace('/*FONTS*/',css).replace('/*CSS*/',r('style.css')).replace('/*JS*/',r('scenes.js')+r('scenes2.js')+r('audio.js')+r('app.js')+r('features.js')+r('duet.js'))
open('mot-buoi.html','w').write(h);print(len(h)//1024,'KB')

import os
os.makedirs('../ui',exist_ok=True);open('../ui/index.html','w').write(h)
open('../ui/mini.html','w').write(r('mini.html').replace('/*FONTS*/',css))

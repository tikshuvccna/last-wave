"""Which buttons are visible on the screen after the storm (3 runs)."""
from kit import *
g=Game(); p=g.p; g.js(open('tests/bot.js',encoding='utf-8').read())
g.js("window.__lost=[];document.querySelectorAll('canvas').forEach(c=>c.addEventListener('webglcontextlost',()=>__lost.push(Math.round(performance.now()))))")
for i in range(3):
    g.js("__lw.land('w1')"); p.wait_for_timeout(400)
    g.js("(()=>{__lw.hold=true;const r=__lw.run;let n=0;while(!r.over&&n++<700){r.p.hp=r.p.max;__bot(1)}__lw.hold=false;__lw.input.clear()})()"); p.wait_for_timeout(600)
    print(i,g.js("[...document.querySelectorAll('.row .btn')].map(b=>{const h=b.closest('#cards,#screen,#pause,.panel')||b.parentElement.parentElement;return [b.textContent,h.id||h.className,b.offsetParent!==null]})"), flush=True)
    g.js("__lw.hub()"); p.wait_for_timeout(300)
print('lost',g.js('__lost'),'errors before close',len(g.err)); g.close()

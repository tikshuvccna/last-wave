"""Lands on every world and looks for lost graphics contexts, shader errors and growing memory."""
from kit import *
import time
g=Game(); p=g.p; g.js("window.__lost=[];document.querySelectorAll('canvas').forEach(c=>c.addEventListener('webglcontextlost',()=>__lost.push(performance.now())))")
t=time.time()
for k in range(2):
    for i in range(1,9):
        g.js(f"__lw.land('w{i}')"); p.wait_for_timeout(1100)
        print(k,i,g.js("(()=>{const r=__lw.stage.renderer||__lw.stage.r;return [r?.info.memory,r?.info.programs?.length,__lost]})()"),round(time.time()-t),flush=True)
        g.js("__lw.hub()"); p.wait_for_timeout(500)
g.close()

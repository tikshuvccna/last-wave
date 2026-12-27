"""Takes the graphics context away in the middle of a run and gives it back: the picture must return."""
from kit import *
g=Game(); p=g.p; g.js("document.getElementById('title').classList.add('hide');__lw.land('w1')"); p.wait_for_timeout(1500); g.js("__lw.run.xp=-9999;__lw.run.p.inv=60"); g.shot('ctx_before')
g.js("window.__x=__lw.stage.r.getContext().getExtension('WEBGL_lose_context');__x.loseContext()"); p.wait_for_timeout(900); print('lost, paused:',g.js("[__lw.run.paused,__lw.run.time]")); g.js("__x.restoreContext()"); p.wait_for_timeout(1500); g.shot('ctx_after'); print('back:',g.js("[__lw.run.paused,__lw.run.time,__lw.stage.r.getContext().isContextLost()]")); g.close()

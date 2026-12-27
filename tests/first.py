from kit import *
g=Game(); g.shot('a_title'); print(g.js("(()=>{const x=document.createElement('canvas').getContext('webgl2');const d=x.getExtension('WEBGL_debug_renderer_info');return x.getParameter(d.UNMASKED_RENDERER_WEBGL)})()"))
g.p.click('#title .go'); g.p.wait_for_timeout(1500); g.shot('a_intro')
for _ in range(3): g.p.keyboard.press('Space'); g.p.wait_for_timeout(250)
g.p.wait_for_timeout(2500); g.shot('a_run1'); print(g.js('[__lw.mode, __lw.run&&__lw.run.time]'))
g.js("__lw.hub()"); g.p.wait_for_timeout(1200); g.shot('a_hub'); g.close()

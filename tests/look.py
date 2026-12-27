"""Pictures of worlds after some minutes of bot play. look.py w1,w2 150"""
from kit import *
ws=sys.argv[1].split(','); sec=int(sys.argv[2]) if len(sys.argv)>2 else 150
g=Game(save="{started:true,admin:true,runs:5}"); g.js(open('tests/bot.js',encoding='utf-8').read())
for w in ws:
    g.js(f"__lw.land('{w}')"); g.js("document.getElementById('title').classList.add('hide')"); t=g.js(f"(()=>{{const a=performance.now();const r=__bot({sec});r.ms=Math.round(performance.now()-a);return r}})()"); print(w,t)
    g.js("__lw.hold=false"); g.js("__lw.input.clear()"); g.p.wait_for_timeout(500); g.shot('w_'+w)
    f=g.js("new Promise(q=>{let n=0;const a=performance.now();(function f(){if(++n<60)requestAnimationFrame(f);else q(Math.round(60000/(performance.now()-a)))})()})"); print('  fps',f, g.js("[__lw.stage.r.info.render.calls,__lw.stage.r.info.render.triangles,__lw.stage.q]"))
    g.js("__lw.hold=true")
g.close()

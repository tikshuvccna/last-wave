"""Frame time late in a landing, and whether memory is given back after many landings."""
from kit import *
g=Game(1600,900,save="{started:true,admin:true,runs:5,up:{hp:5,armor:4,dmg:3}}"); g.js(open('tests/bot.js',encoding='utf-8').read()); g.js("document.getElementById('title').classList.add('hide')")
FPS="new Promise(q=>{let n=0,w=0,l=performance.now();const a=l;(function f(t){const d=performance.now()-l;l=performance.now();w=Math.max(w,d);if(++n<150)requestAnimationFrame(f);else q([Math.round(150000/(performance.now()-a)),Math.round(w)])})()})"
for q in (3,1,0):
    g.js(f"__lw.save.opt.quality={q};__lw.app.quality();__lw.hold=true;__lw.land('w3')"); g.js("(()=>{const r=__lw.run;let n=0;while(r.time<385&&!r.over&&n++<500){r.p.hp=r.p.max;__bot(1)}__lw.input.clear();r.p.inv=60})()"); g.js("__lw.hold=false;__lw.run.xp=-9999"); g.p.wait_for_timeout(1200); print('quality',q,'foes',g.js("__lw.run.foes.length"),'fps,worst ms',g.js(FPS),'q now',g.js("__lw.stage.q")); g.shot(f'late_{q}')
g.js("__lw.hold=true")
for i in range(9): g.js(f"__lw.land('w{i%8+1}');__bot(20);__lw.step(.016)"); i%4==0 and print('memory',i,g.js("({...__lw.stage.r.info.memory,programs:__lw.stage.r.info.programs.length})"))
g.js("__lw.hub();__lw.step(.016)"); print('hub',g.js("({...__lw.stage.r.info.memory})")); g.close()

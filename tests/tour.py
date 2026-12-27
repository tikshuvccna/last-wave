"""Pictures of every world in the middle of a fight, plus the hub. Usage: tour.py w1,w2 [seconds]"""
from kit import *
ws=(sys.argv[1] if len(sys.argv)>1 else 'w1,w2,w3,w4,w5,w6,w7,w8').split(','); sec=int(sys.argv[2]) if len(sys.argv)>2 else 130
g=Game(1280,720,save="{started:true,admin:true,runs:5,up:{hp:5,armor:4,dmg:3}}"); p=g.p; g.js(open('tests/bot.js',encoding='utf-8').read()); g.js("document.getElementById('title').classList.add('hide')")
if 'hub' in ws: g.js("__lw.hub()"); p.wait_for_timeout(1200); g.shot('t_hub'); ws.remove('hub')
for w in ws:
    g.js(f"__lw.hold=true;__lw.land('{w}')"); g.js(f"(()=>{{const r=__lw.run;let n=0;while(r.time<{sec}&&!r.over&&n++<500){{r.p.hp=r.p.max;__bot(1)}}__lw.input.clear();r.p.inv=60;r.xp=-9999;__lw.ui.clear()}})()"); g.js("__lw.hold=false;document.getElementById('big').style.display='none'"); p.keyboard.down('KeyD'); p.wait_for_timeout(1300); p.keyboard.up('KeyD'); g.shot('t_'+w)
g.close()

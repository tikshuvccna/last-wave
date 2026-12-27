"""Pictures of a boss in action, and how long the bot needs. bosses.py w1,w2"""
from kit import *
g=Game(save="{started:true,admin:true,runs:5,up:{hp:5,armor:4,dmg:3}}"); g.js(open('tests/bot.js',encoding='utf-8').read()); g.js("document.getElementById('title').classList.add('hide')")
for w in sys.argv[1].split(','):
    g.js(f"__lw.hold=true;__lw.land('{w}')"); g.js("(()=>{const r=__lw.run;for(const k of ['ping','bcast','tcp','fiber'])for(let i=0;i<4;i++)r.take({kind:'tool',id:k,gold:false,lvl:1});r.lvl=16;r.callBoss()})()"); 
    for i in range(3):
        g.js(f"__bot({[3,9,16][i]})"); g.js("__lw.hold=false;__lw.input.clear()"); g.p.wait_for_timeout(420); g.shot(f'boss_{w}_{i}'); g.js("__lw.hold=true")
    print(w,g.js("(()=>{const q=__bot(200);const r=__lw.run;return [q.t,q.boss,q.over,r.hitN,r.right,r.asked,Math.round(r.p.hp)]})()")); g.js("document.getElementById('screen').classList.add('hide')")
g.close()

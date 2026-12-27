"""A boss fight, a barrel chain, and a phone."""
from kit import *
import sys
def go(w,h,touch,world,name,js):
    g=Game(w,h,touch,save="{started:true,admin:true,runs:5,seen:['toys'],up:{hp:5,armor:4,dmg:3}}"); p=g.p; g.js(open('tests/bot.js',encoding='utf-8').read()); g.js("document.getElementById('title').classList.add('hide')"); g.js(f"__lw.hold=true;__lw.land('{world}')"); g.js("(()=>{const r=__lw.run;let n=0;while(r.time<100&&n++<300){r.p.hp=r.p.max;__bot(1)};__lw.input.clear();__lw.ui.clear();r.xp=-9999;r.p.inv=60;"+js+"})()"); g.js("__lw.hold=false;document.getElementById('big').style.display='none'"); p.wait_for_timeout(int(sys.argv[1]) if len(sys.argv)>1 else 2600); g.shot(name); g.close()
go(1280,720,False,'w4','s_boss','r.callBoss()')
go(1280,720,False,'w2','s_chain',"const T=r.toys;for(let i=0;i<7;i++)T.boxes.push({x:r.p.x+4+i*1.6,z:r.p.z-3+(i%3)*2,vx:0,vz:0,f:0,w:0,kind:1,m:1,back:0,fuse:2.1+i*.07});for(let i=0;i<26;i++)r.spawn('drift',r.p.x+6+Math.random()*8,r.p.z-5+Math.random()*8)")
go(360,640,True,'w7','s_phone','')

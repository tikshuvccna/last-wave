"""Each new mechanic on its own: ball, barrel chain, crate, wall slam, perfect dodge, antenna, rain, hub goal."""
from kit import *
g=Game(1280,720,save="{started:true,admin:true,runs:5}"); p=g.p; g.js("document.getElementById('title').classList.add('hide')")
LAND="(()=>{__lw.hold=true;__lw.land('w2');const r=__lw.run;r.arms=[];r.events=[];r.spawnT=1e9;r.foes=[];r.p.inv=0;window.S=(t)=>{for(let i=0;i<t*60;i++){r.step(1/60);__lw.input.endFrame()}};return 1})()"
def t(n,js): 
    g.js(LAND); print(n,g.js("(()=>{const r=__lw.run,T=r.toys,P=r.p;"+js+"})()"),flush=True)
t('ball bowls over','const b=T.balls[0];b.x=P.x+1.6;b.z=P.z;for(let i=0;i<8;i++)r.spawn("drift",b.x+4+i*1.2,b.z);const n=r.kills;__lw.input.stick.on=true;__lw.input.stick.x=1;__lw.input.stick.z=0;__lw.input.press("dash");S(.3);const v=b.speed;S(1.5);__lw.input.clear();return {speed:v,kills:r.kills-n}')
t('barrel chain','T.boxes.length=0;for(let i=0;i<4;i++)T.boxes.push({x:20+i*2.5,z:5,vx:0,vz:0,f:0,w:0,kind:1,m:1,back:0,fuse:0});r.spawn("drift",27,6);r.grid.clear();S(.05);T.smash(T.boxes[0]);S(1);return {gone:T.boxes.filter(b=>b.m<=0).length,kills:r.kills}')
t('crate','T.boxes[0].kind=0;T.boxes[0].x=P.x;T.boxes[0].z=P.z-1.5;const d=r.drops.length;P.f=Math.PI;__lw.input.press("dash");S(.3);return {broken:T.boxes[0].m<=0,bits:T.bits.list.length}')
t('wall slam','const f=r.spawn("brute",0,3.6);const h=f.hp;f.kz=-20;S(.4);return {lost:Math.round(h-f.hp),z:+f.z.toFixed(1)}')
t('perfect dodge','P.x=20;P.z=20;S(.02);r.bullet(P.x+1.5,P.z,Math.PI,5);__lw.input.press("dash");const u=r.ult;S(.05);return {slow:r.slowmo,tempo:r.tempo(.016),ult:+(r.ult-u).toFixed(2)}')
t('antenna','r.raiseMast();const m=r.mast;P.x=m.x+2.6;P.z=m.z;r.foes=[];let k=0;while(r.mast&&k++<700){P.inv=9;P.hp=P.max;S(1/60)}return {secs:+(k/60).toFixed(1),chest:r.drops.some(d=>d.k==="chest")}')
t('rain','for(let i=0;i<5;i++)T.fall(P.x+4+i,P.z);const d=r.drops.length;S(1.5);return {drops:r.drops.length-d,left:T.falls.length}')
t('foe hop','const f=r.spawn("brute",P.x+4,P.z);S(.3);r.hit(f,1,P.x,P.z,8);let y=0;for(let i=0;i<40;i++){S(1/60);y=Math.max(y,f.y)}return {top:+y.toFixed(2),end:+f.y.toFixed(2)}')
print('hub goal',g.js("(()=>{__lw.hub();const s=__lw.station;s.ball.x=-5.5;s.ball.z=14;s.ball.vz=16;for(let i=0;i<60;i++)s.frame(1/60,true);return {goals:s.goals}})()"))
g.js("__lw.station.p.x=-5;__lw.station.p.z=10;__lw.hold=false"); p.wait_for_timeout(900); g.shot('t_hub'); g.close()

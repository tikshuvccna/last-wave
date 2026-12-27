// A careful but imperfect player: flees crowds and marked zones, collects, answers with a given skill.
window.__bot=(sec,skill=0.75,dt=1/30)=>{const T=window.__lw;T.hold=true;const out=[];let n=0;const r=T.run;if(!r)return null;const gd=T.input;let t0=r.time,safe=0;
while(r.time-t0<sec&&T.mode==='run'&&T.run===r&&safe++<sec*200){
 if(r.paused){const c=document.getElementById('cards');if(!c.classList.contains('hide')){const t=T.test;if(c.querySelector('.qs')){Math.random()<skill?0:0;const ok=Math.random()<skill;const a=c; // answer through the run directly, no timers
   T.ui.deal(r,ok,'');r.asked++;if(ok)r.right++;}
   if(t.cards&&c.querySelector('.deck')&&!c.querySelector('.btn:not(.alt)')){const l=t.cards;let b=0,bs=-1;l.forEach((k,i)=>{const s=(k.kind==='evo'?9:0)+(k.gold?2:0)+(k.kind==='tool'?1.6:1)+(k.lvl>1?1:0)+Math.random();if(s>bs){bs=s;b=i}});t.take(b)}else t.take&&t.take(0)}
  if(r.paused)break;continue}
 if(r.over&&!document.getElementById('screen').classList.contains('hide'))break;
 const p=r.p;let x=0,z=0;for(const f of r.foes){const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz)-f.r;if(d<6){const w=Math.pow((6-d)/6,2)*(1+f.r);x+=dx/(d+.5)*w;z+=dz/(d+.5)*w}}
 for(const b of r.bullets){const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);if(d<4){const s=Math.sign(dx*b.vz-dz*b.vx)||1,v=Math.hypot(b.vx,b.vz);x+=s*b.vz/v*(4-d)*.5;z-=s*b.vx/v*(4-d)*.5}}
 let danger=0;for(const q of (r.fx.zones||[])){if(q.k!==1)continue;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<q.r+1){x+=dx/(d+.1)*3;z+=dz/(d+.1)*3;danger=1}}
 const B=r.boss;if(B&&!B.dead){const dx=p.x-B.x,dz=p.z-B.z,d=Math.hypot(dx,dz);const w=d<6.5?2:d>11?-1.6:0;x+=dx/d*w+(-dz/d)*.7;z+=dz/d*w+dx/d*.7}
 if(r.quiz){const q=r.quiz.pads[Math.random()<2?r.quiz.a.correct:0];const d=Math.hypot(q.x-p.x,q.z-p.z)||1;x+=(q.x-p.x)/d*(d<1.3?0:2.2);z+=(q.z-p.z)/d*(d<1.3?0:2.2)}
 else{let g=null,gd2=1e9;for(const d of r.drops){const k=Math.hypot(d.x-p.x,d.z-p.z)*(d.k==='gem'?1:d.k==='relic'?3:.4);if(k<gd2&&k<30){gd2=k;g=d}}if(g){const d=Math.hypot(g.x-p.x,g.z-p.z)||1;x+=(g.x-p.x)/d*.9;z+=(g.z-p.z)/d*.9}}
 const R=Math.hypot(p.x,p.z);if(R>38){x-=p.x/R*2;z-=p.z/R*2}
 const m=Math.hypot(x,z);if(!window.__dir||n%4===0)window.__dir=m>.05?{x:x/m,z:z/m}:{x:0,z:0};gd.stick.on=true;gd.stick.x=window.__dir.x;gd.stick.z=window.__dir.z;
 if(r.p.cd<=0&&(m>2.4))gd.press('dash');if(r.ult>=1&&(r.foes.length>25||B))gd.press('ult');gd.release('dash');gd.release('ult');
 r.step(dt);if(n%3===0)r.fx.frame(dt*3);gd.endFrame();n++}
const r2=r;return{t:+r.time.toFixed(0),lvl:r.lvl,hp:Math.round(r.p.hp),max:r.p.max,kills:r.kills,foes:r.foes.length,over:r.over,how:r.how,arms:r.arms.map(a=>a.id+(a.evo?'*':a.lvl)).join(' '),boss:r.boss?+(r.boss.hp/r.boss.max).toFixed(2):null,hits:r.hitN,coins:r.coins,mode:T.mode}};

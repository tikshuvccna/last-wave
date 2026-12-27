"""Whole landings by the bot, with the upgrades a player has by then. balance.py w1,w2 [runs] [diff]"""
import functools; print=functools.partial(print,flush=True)
from kit import *
UP={'w1':{},'w2':dict(hp=1,dmg=2,rate=1,spd=1),'w3':dict(hp=2,dmg=2,rate=2,spd=1,armor=1),'w4':dict(hp=3,dmg=3,rate=2,spd=2,armor=1,mag=1),'w5':dict(hp=3,dmg=3,rate=3,spd=2,armor=2,mag=1),'w6':dict(hp=4,dmg=4,rate=3,spd=3,armor=2,mag=2,xp=1),'w7':dict(hp=4,dmg=4,rate=4,spd=3,armor=3,mag=2,xp=2),'w8':dict(hp=5,dmg=5,rate=4,spd=3,armor=4,mag=3,xp=3,revive=1)}
UP['max']=dict(hp=5,dmg=5,rate=5,spd=3,armor=4,mag=3,xp=3,revive=1)
ws=sys.argv[1].split(','); n=int(sys.argv[2]) if len(sys.argv)>2 else 6; diff=int(sys.argv[3]) if len(sys.argv)>3 else 0
g=Game(500,300,save="{started:true,admin:true,runs:5,opt:{quality:0}}"); g.js(open('tests/bot.js',encoding='utf-8').read()); import json,time
for w in ws:
    rs=[]
    for i in range(n):
        g.js(f"Object.assign(__lw.save.up,{{hp:0,dmg:0,rate:0,spd:0,armor:0,mag:0,xp:0,revive:0}},{json.dumps(UP['max' if diff else w])});__lw.hold=true;__lw.land('{w}',{{diff:{diff}}})")
        a=g.js("(()=>{const r=__lw.run,L=[];let b=null;for(let i=0;i<12;i++){const q=__bot(60);if(!q)break;L.push(q.lvl);if(r.boss&&!b){b={lvl:r.lvl,t:r.time}}if(r.over)break}return {L,win:!!(r.boss&&r.boss.dead),t:Math.round(r.time),at:r.ownBossAt,boss:r.boss?+(r.boss.hp/r.boss.max).toFixed(2):null,hits:r.hitN,k:r.kills,arms:r.arms.map(a=>a.id+(a.evo?'*':a.lvl)).join(' '),coins:r.coins}})()"); rs.append(a); g.js("document.getElementById('screen').classList.add('hide')")
    print(w,'wins',sum(r['win'] for r in rs),'/',n)
    for r in rs: print('  ','WIN ' if r['win'] else 'lose',r['t'],'boss at',r['at'],'left',r['boss'],'lvls',r['L'],'hits',r['hits'],'kills',r['k'],'coins',r['coins'],r['arms'])
g.close()

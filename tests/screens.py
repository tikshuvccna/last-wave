"""Every screen at one size, with an overlap check. screens.py 320 568"""
from kit import *
W,H=int(sys.argv[1]),int(sys.argv[2]); touch=W<800; T=f'{W}'
S="{started:true,runs:5,name:'נועה',coins:777,units:{w1:{step:5,quiz:true,medal:3},w2:{step:6,quiz:true,medal:1},w3:{step:2,quiz:false,medal:0}},won:{w1:2,w2:1},pets:['nitz','gahal'],pet:'nitz',relics:['w1.0','w1.2','w2.1'],ach:['kills100','evo1'],tools:['ping','tcp'],heroes:['noa','bit'],up:{hp:2,dmg:1},exam:64}"
g=Game(W,H,touch,save=S); p=g.p; g.shot(f's_title_{T}'); g.js("document.getElementById('title').classList.add('hide');__lw.hub()"); p.wait_for_timeout(900); g.js(open('tests/bot.js',encoding='utf-8').read())
HIT="""(ids)=>{const L=[];for(const s of ids)document.querySelectorAll(s).forEach(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.1)L.push([s,r])});const o=[];for(let i=0;i<L.length;i++){const[a,r]=L[i];if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(a+' off '+[r.left,r.top,r.right,r.bottom].map(Math.round));for(let j=i+1;j<L.length;j++){const[b,q]=L[j];const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>2&&h>2)o.push(a+' x '+b+' '+Math.round(w)+'x'+Math.round(h))}}return o}"""
def hits(n,ids):
    o=g.js(HIT,ids); print(T,n,o or 'ok')
g.js("__lw.station.p.x=0;__lw.station.p.z=-12"); p.wait_for_timeout(500); hits('hub',['#purse','#batt','#goal','#bMenu','#stick','#bUse']); g.shot(f's_hub_{T}')
WIDE="()=>{const s=document.querySelector('.panel');return s?[s.scrollWidth>s.clientWidth+1,s.scrollHeight>s.clientHeight+1]:null}"
for r in ['map','academy','workshop','heroes','pets','exam','archive','daily']:
    g.js(f"__lw.open('{r}')"); p.wait_for_timeout(120); w=g.js(WIDE); 
    if not w or w[0]: print(T,r,'WIDE',w)
    g.shot(f's_{r}_{T}'); p.keyboard.press('Escape')
g.js("__lw.land('w2')"); p.wait_for_timeout(300); g.js("__bot(100)")
g.js("""(()=>{const r=__lw.run;for(const k of ['tcp','bcast','wall','sat','fiber'])if(r.arms.length<5&&!r.arms.some(a=>a.id===k))r.take({kind:'tool',id:k,gold:false,lvl:1});for(const k of ['lat','area','buf','fcs','bw'])if(Object.keys(r.boosts).length<5)r.take({kind:'boost',id:k,gold:false,lvl:1});r.p.hp=r.p.max;r.callBoss();const a=r.question();r.pads(a,r.p.x,r.p.z,6,20,'מקדש ידע: עמדו על התשובה',()=>{});for(let i=0;i<30;i++)r.step(1/30);r.combo=60;r.comboT=9;__lw.ui.note('נכון! ping בודק אם יעד עונה, בעזרת הודעות ICMP.');__lw.ui.note('אויב עילית! הוא נושא תיבה.');__lw.step(.016);__lw.input.clear()})()"""); p.wait_for_timeout(150)
g.js("document.body.classList.add('playing','running')"); hits('fight',['#hp','#gear','#clock','#tally','#combo','#boss','#ask','#notes p','#bMenu','#stick','#pads button']); g.shot(f's_fight_{T}')
g.js("(()=>{const r=__lw.run;r.quiz=null;__lw.ui.ask(null);r.paused=true;document.getElementById('notes').textContent='';__lw.ui.level(r)})()"); p.wait_for_timeout(450); g.shot(f's_q_{T}'); g.js("__lw.test.wrong()"); p.wait_for_timeout(400); g.shot(f's_wrong_{T}'); print(T,'q scroll',g.js("(e=>[e.scrollHeight,e.clientHeight,e.scrollWidth>e.clientWidth])(document.getElementById('cards'))"))
g.js("__lw.ui.deal(__lw.run,true,'ping שולח הודעת ICMP ומחכה לתשובה.')"); p.wait_for_timeout(700); g.shot(f's_cards_{T}'); print(T,'cards scroll',g.js("(e=>[e.scrollHeight,e.clientHeight,e.scrollWidth>e.clientWidth])(document.getElementById('cards'))"))
g.js("__lw.test.take(0);__lw.hold=false"); p.wait_for_timeout(300); p.locator('#bMenu').click(); p.wait_for_timeout(200); g.shot(f's_pause_{T}'); p.keyboard.press('Escape'); p.wait_for_timeout(100); g.js("(()=>{const r=__lw.run;r.newGoals.push('goblin');r.boss.hp=1;r.boss.gates=[];r.boss.shield=false;r.boss.y=0;r.boss.hurt(99,false)})()"); p.wait_for_timeout(5200); g.shot(f's_win_{T}'); g.close()

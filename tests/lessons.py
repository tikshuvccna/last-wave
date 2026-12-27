"""Every step, check, quiz and mini-game of the units. lessons.py w1,w2"""
from kit import *
import time
W=int(sys.argv[2]) if len(sys.argv)>2 else 1200; H=int(sys.argv[3]) if len(sys.argv)>3 else 760
g=Game(W,H,touch=W<800,save="{started:true,runs:5,won:{w1:1,w2:1,w3:1,w4:1,w5:1,w6:1}}"); p=g.p; g.js("window.__learn={speed:6}")
OVER="""()=>{const s=document.querySelector('.sheet'),o=[];if(s.scrollWidth>s.clientWidth+1)o.push('sheet wider '+s.scrollWidth+'>'+s.clientWidth);s.querySelectorAll('button,p,h2,h3,li,.chip,.cap,svg').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1))o.push(e.className+' off screen '+Math.round(r.left)+'..'+Math.round(r.right))});return o.slice(0,4)}"""
def ans():
    a=g.js("window.__learn.answer"); 
    return a
def click_text(a): 
    return g.js("a=>{const b=[...document.querySelectorAll('#lessonsheet .opt:not(:disabled)')].find(x=>x.textContent===a);if(!b)return false;b.click();return true}",a)
for u in sys.argv[1].split(','):
    g.js(f"document.getElementById('title').classList.add('hide');__lw.hub();__lw.app.learn('{u}')"); p.wait_for_timeout(200); n=0
    while p.locator('.progress').count() and not p.locator('.checkbox.big').count():
        n+=1; o=g.js(OVER); 
        if o: print(u,'step',n,o)
        g.js("document.querySelectorAll('.widget button').forEach((b,i)=>i<3&&b.click())"); p.wait_for_timeout(120)
        if W==1200 or n%3==1: g.shot(f'les_{u}_{n}_{W}')
        if not click_text(ans()): print(u,n,'ANSWER NOT FOUND',ans()); break
        p.locator('.next').click(); p.wait_for_timeout(60)
    print(u,'steps',n)
    for q in range(8):
        if q in(0,): g.shot(f'quiz_{u}_{W}')
        o=g.js(OVER); 
        if o: print(u,'quiz',o)
        if p.locator('.typed').count(): p.locator('.typed input').fill(ans()); p.locator('.typed button').click()
        elif p.locator('.match').count(): g.js("window.__learn.game.match()")
        elif g.js("!!(window.__learn.game&&window.__learn.game.order)") and p.locator('.hint').count(): g.js("window.__learn.game.order()")
        elif not click_text(ans()): print('QUIZ ANSWER MISSING',ans())
        g.js("window.__learn.game=undefined"); p.locator('.next').click(); p.wait_for_timeout(40)
    print(u,'quiz passed',g.js(f"__lw.save.units.{u}.quiz")); 
    if not g.js(f"__lw.save.units.{u}.quiz"): continue
    p.locator('.next').click(); p.wait_for_timeout(80); g.shot(f'lev_{u}_{W}')
    for lv in range(3):
        g.js("window.__learn.speed=1"); p.locator('.glevel').nth(lv).click(); p.wait_for_timeout(700); o=g.js(OVER); 
        if o: print(u,'game',lv,o)
        g.shot(f'game_{u}_{lv}_{W}'); g.js("window.__learn.speed=5"); t=time.time()
        while time.time()-t<40 and not p.locator('.again,.won').count():
            g.js("""u=>{const L=window.__learn,G=L.game||{};if(u==='w1')G.ring&&G.ring();else if(u==='w2'){L.speed=2;if(!window.__aim){window.__aim=setInterval(()=>window.__learn.game&&window.__learn.game.aim&&window.__learn.game.aim(),16)}}else if(u==='w3')G.solve&&G.solve();else if(u==='w4'){const b=[...document.querySelectorAll('.wcmd')].find(x=>x.textContent.includes(L.answer));b&&b.click()}else if(u==='w5'){const i=document.querySelector('.cmdin input');if(i){i.value=L.answer;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))}}else if(u==='w6'){const b=[...document.querySelectorAll('.door,.two .wcmd')].find(x=>x.textContent===L.answer);b&&b.click()}else G.go&&G.go()}""",u); p.wait_for_timeout(110)
        won=p.locator('.won').count()>0; print(u,'game',lv,'WON' if won else 'not won: '+(p.locator('.gamehost').inner_text()[:120] if p.locator('.gamehost').count() else ''),round(time.time()-t,1),'s')
        if not won: break
        p.locator('.won').click(); p.wait_for_timeout(100)
    g.js("clearInterval(window.__aim);window.__aim=0;window.__learn.speed=6;window.__learn.game=undefined"); print(u,g.js(f"[__lw.save.units.{u},__lw.save.coins,__lw.save.skins]")); p.locator('.back').click(); p.wait_for_timeout(100)
g.close()

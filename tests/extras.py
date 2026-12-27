"""Exam, daily code, touch, pause, secrets, talk, teacher code."""
from kit import *
g=Game(360,640,True,save="{started:true,runs:5,won:{w1:1},units:{w1:{step:5,quiz:true,medal:1}},coins:900}"); p=g.p; p.tap('#title .go'); p.wait_for_timeout(1100); ok=lambda n,v:print('ok ' if v else 'BAD',n,v)
b=p.locator('#stick').bounding_box(); x,y=b['x']+b['width']/2,b['y']+b['height']/2; c=g.c.new_cdp_session(p); z=g.js("__lw.station.p.z")
c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]}); c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+45}]}); p.wait_for_timeout(500); ok('stick walks',g.js("__lw.station.p.z")-z>1.5); c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); p.wait_for_timeout(250); q=g.js("__lw.station.p.z"); p.wait_for_timeout(300); ok('stick stops',abs(g.js("__lw.station.p.z")-q)<.15)
g.js("__lw.station.p.x=3.4;__lw.station.p.z=6.4"); p.wait_for_timeout(250); p.tap('#bUse'); p.wait_for_timeout(150); ok('talk',g.js("document.getElementById('say').innerText.replace(/\\n+/g,' ')")); g.shot('x_say'); 
for _ in range(3): 
    if not g.js("document.getElementById('say').classList.contains('hide')"): p.tap('#say'); p.wait_for_timeout(80)
g.js("__lw.station.p.x=-21;__lw.station.p.z=1.5"); p.wait_for_timeout(250); p.tap('#bUse'); p.wait_for_timeout(120); ok('secret',g.js("__lw.save.secrets")); p.tap('#say')
g.js("__lw.open('workshop')"); p.locator('.tile .btn').first.tap(); ok('bought',g.js("[__lw.save.up,__lw.save.coins]")); g.js("document.querySelector('.phead .x').click();__lw.open('exam')"); p.locator('.row .btn').tap(); n=0
g.shot('x_exam')
while p.locator('.checkbox.big').count() and n<30:
    n+=1; a=g.js("window.__learn.answer")
    if p.locator('.typed').count(): p.locator('.typed input').fill(a if n%5 else 'x'); p.locator('.typed button').click()
    elif p.locator('.match').count(): g.js("window.__learn.game.match()")
    elif g.js("!!(window.__learn.game&&window.__learn.game.order)") and p.locator('.hint').count(): g.js("window.__learn.game.order()")
    else: g.js("a=>[...document.querySelectorAll('#lessonsheet .opt')].find(x=>x.textContent===a)?.click()",a)
    g.js("window.__learn.game=undefined"); p.locator('.next').click(); p.wait_for_timeout(30)
ok('exam questions '+str(n),g.js("[document.querySelector('.score')?.textContent,__lw.save.ach]")); g.shot('x_score'); p.locator('#lessonsheet .slot.big').click(); p.wait_for_timeout(100)
g.js("__lw.open('daily')"); p.locator('.row .btn').first.tap(); p.wait_for_timeout(900); ok('daily',g.js("[__lw.run.w.id,__lw.run.mode,__lw.run.w.lessons.length]")); g.js(open('tests/bot.js',encoding='utf-8').read()); g.js("(()=>{const r=__lw.run;while(!r.over){r.p.hp=r.p.max;__bot(5)}__bot(5)})()"); g.shot('x_daily'); cd=g.js("[...document.querySelectorAll('.pbody p')].map(e=>e.textContent).find(t=>t.startsWith('LW-'))"); ok('code',cd); g.js("__lw.hold=false;__lw.input.clear()"); p.locator('.row .btn.alt').tap(); p.wait_for_timeout(900)
g.js("__lw.open('daily')"); p.locator('.txt').nth(1).fill(cd.split('-')[0]+'-bad'); p.locator('.row .btn.alt').nth(1).tap(); ok('bad code refused',not g.js("__lw.save.friends.length")); p.locator('.txt').nth(1).fill('הקוד שלי: '+cd); p.locator('.row .btn.alt').nth(1).tap(); p.wait_for_timeout(80); ok('friend on the board',g.js("[...document.querySelectorAll('.list div')].map(e=>e.textContent)")); g.shot('x_board'); g.js("document.querySelector('.phead .x').click()")
g.js("__lw.land('w1')"); p.wait_for_timeout(600); p.tap('#bMenu'); p.wait_for_timeout(100); t=g.js("__lw.run.time"); p.wait_for_timeout(300); ok('paused',t==g.js("__lw.run.time")); p.locator('input[type=password]').fill('1234'); p.locator('.row .btn.alt.sm').first.tap(); ok('teacher',g.js("__lw.save.admin")); p.locator('.phead .x').tap(); p.wait_for_timeout(300); ok('resumed',g.js("__lw.run.time")>t); p.locator('[data-k=dash]').tap(); p.wait_for_timeout(60); ok('dash button',g.js("__lw.run.p.cd")>0); g.close()

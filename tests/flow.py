"""The whole road from a new game, through the real screens."""
from kit import *
g=Game(); p=g.p; bot=open('tests/bot.js',encoding='utf-8').read(); g.js(bot); st=lambda n:print(n,g.js("[__lw.mode,document.querySelector('.phead h2')?.textContent,!document.getElementById('say').classList.contains('hide')&&document.getElementById('say').innerText,!document.getElementById('lessonsheet').classList.contains('hide')&&document.querySelector('.stitle')?.textContent,Object.keys(__lw.save.won),__lw.save.coins,Math.round(__lw.save.used)]"))
def talk():
    for _ in range(9):
        if g.js("document.getElementById('say').classList.contains('hide')"): break
        p.keyboard.press('Space'); p.wait_for_timeout(120)
def play(sec=700):
    g.js("window.__god=setInterval(()=>{},1e9);__lw.hold=true"); 
    r=g.js(f"(()=>{{const r=__lw.run;let n=0;while(!r.over&&n++<{sec}){{r.p.hp=r.p.max;__bot(1);__lw.save.used+=1}}__bot(9);return [Math.round(r.time),r.lvl,r.how]}})()"); g.js("__lw.hold=false;__lw.input.clear()"); p.wait_for_timeout(300); return r
p.click('#title .go'); p.wait_for_timeout(900); st('intro'); talk(); p.wait_for_timeout(900); st('landed'); print(play()); st('after storm'); g.shot('f_storm'); p.locator('#screen .row .btn').first.click(); p.wait_for_timeout(900); st('lesson'); g.shot('f_lesson')
g.js("(()=>{const u=__lw.save.units.w1??={step:0,quiz:false,medal:0};u.step=5;u.quiz=true;u.medal=1;__lw.save.used=0})()"); p.locator('.back').click(); p.wait_for_timeout(500); st('hub with code'); g.shot('f_code')
g.js("__lw.station.p.x=0;__lw.station.p.z=-12.5"); p.wait_for_timeout(250); p.keyboard.press('KeyE'); p.wait_for_timeout(300); st('map'); p.keyboard.press('Enter'); p.wait_for_timeout(900); st('run 2'); print(play()); st('win'); g.shot('f_win'); p.locator('#screen .row .btn').first.click(); p.wait_for_timeout(1500); st('after'); g.shot('f_after'); talk(); p.wait_for_timeout(200); st('hub'); 
g.js("for(const w of ['w2','w3','w4','w5','w6','w7']){__lw.save.won[w]=1;__lw.save.units[w]={step:9,quiz:true,medal:1}}__lw.hub()"); p.wait_for_timeout(700); g.shot('f_all'); g.js("__lw.land('w8')"); p.wait_for_timeout(300); print(play()); p.wait_for_timeout(1900); st('ending'); g.shot('f_end'); talk(); p.wait_for_timeout(500); st('credits'); g.shot('f_credits'); p.keyboard.press('Escape'); p.wait_for_timeout(300); st('free'); print(g.js("[__lw.save.pets,__lw.save.skins,__lw.save.ach,__lw.save.ended]")); g.js("__lw.save.used=700;delete __lw.save.units.w7;__lw.hub()"); g.js("__lw.app.launch({id:'w1'},{})"); p.wait_for_timeout(300); st('battery'); talk(); p.wait_for_timeout(900); st('teleported'); g.close()

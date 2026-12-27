from kit import *
g=Game(save="{started:true,runs:3,units:{w1:{step:5,quiz:true,medal:1}}}"); p=g.p; p.click('#title .go'); p.wait_for_timeout(1200)
g.js("__lw.station.p.x=0;__lw.station.p.z=-12.5"); p.wait_for_timeout(250); print(g.js("[__lw.station.near,__lw.quiet(),__lw.station.p]")); p.keyboard.press('KeyE'); p.wait_for_timeout(300); print(g.js("[document.querySelector('.phead h2')?.textContent,__lw.station.near,document.activeElement.className]")); 
p.keyboard.down('KeyE'); p.wait_for_timeout(60); p.keyboard.up('KeyE'); p.wait_for_timeout(300); print(g.js("document.querySelector('.phead h2')?.textContent")); g.close()

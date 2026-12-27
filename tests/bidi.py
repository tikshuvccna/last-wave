from kit import *
g=Game(save="{started:true,runs:5,units:{w4:{step:2,quiz:false,medal:0}},won:{w1:1,w2:1,w3:1}}"); g.js("__lw.hub();__lw.app.learn('w4')"); g.p.wait_for_timeout(300)
print(g.js("[...document.querySelectorAll('.stext,.keybox li,.cq')].map(e=>[e.textContent.replace(/[\\u2066-\\u2069]/g,c=>'<'+c.charCodeAt(0).toString(16)+'>'),getComputedStyle(e).unicodeBidi,getComputedStyle(e).direction])")); g.close()

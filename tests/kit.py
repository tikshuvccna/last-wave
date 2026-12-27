"""A browser for the tests: page errors are collected, the game's own hooks are used to jump around."""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
URL='http://localhost:5220/'
class Game:
    def __init__(s,w=1200,h=760,touch=False,url=URL,save=None):
        s.pw=sync_playwright().start(); s.b=s.pw.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--mute-audio'])
        s.c=s.b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); s.p=s.c.new_page(); s.err=[]
        s.p.on('pageerror',lambda e:s.err.append(str(e)[:400])); s.p.on('console',lambda m:m.type in('error','warning') and s.err.append(m.text[:500]))
        if save: s.p.add_init_script(f"if(!localStorage.getItem('last-wave.v1'))localStorage.setItem('last-wave.v1',JSON.stringify({save}))")
        s.p.goto(url); s.p.wait_for_function('window.__lw',timeout=60000); s.p.wait_for_timeout(900)
    def js(s,c,*a): return s.p.evaluate(c,*a)
    def shot(s,n): s.p.screenshot(path=f'tmp/{n}.png')
    def close(s):
        try: s.b.close(); s.pw.stop()
        except Exception: pass
        if s.err: print('ERRORS',len(s.err)); [print(' ',e) for e in dict.fromkeys(s.err)]

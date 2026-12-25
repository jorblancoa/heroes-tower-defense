import sys
from playwright.sync_api import sync_playwright
def open_game(p,w=1440,h=912):
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=b.new_page(viewport={'width':w,'height':h}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/game/dist/knight-castle-defense.html'); return b,pg,errs
def clk(pg,x,y,**k):
    r=pg.evaluate("(()=>{const r=cv.getBoundingClientRect();return [r.left,r.top,r.width/W]})()"); pg.mouse.click(r[0]+x*r[2],r[1]+y*r[2],**k); pg.wait_for_timeout(120)

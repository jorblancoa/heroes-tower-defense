# queue, save/continue, monkey, armageddon targeting, mixed waves
import sys,random; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); AGG='/home/claude/game/test/HEROES2.AGG'
    pg.set_input_files('#one',AGG); pg.wait_for_timeout(1500); clk(pg,238,44+254+48+12); pg.keyboard.press('Enter')
    site=lambda i:pg.evaluate(f"[G.sites[{i}].x+16,G.sites[{i}].y+16]")
    clk(pg,*site(6)); pg.keyboard.press('2'); pg.keyboard.press('Escape'); clk(pg,*site(11)); pg.keyboard.press('1'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    pg.keyboard.press('c'); pg.evaluate("act({t:'build',k:'hut'});act({t:'recruitAll'})"); print('queue',pg.evaluate("orders.length")); pg.wait_for_timeout(1500)
    pg.evaluate("saveGame()"); pg.reload(); pg.wait_for_timeout(800); print('play again visible',pg.is_visible('#again')); pg.click('#again'); pg.wait_for_timeout(1200); clk(pg,238,44+402+12); pg.wait_for_timeout(9000)
    print('after continue',pg.evaluate("[G.sites.map(s=>s.s&&s.s.u+s.s.n).filter(Boolean).join(),Object.keys(G.built).join(),JSON.stringify(G.hero.army.filter(Boolean)),orders.length]"))
    pg.evaluate("ui=null;G.el={fire:1,water:1,earth:1,air:1};G.mp=40;G.day=12;launch(G);drain()"); pg.wait_for_timeout(5000); pg.keyboard.press('5'); pg.wait_for_timeout(150); pg.screenshot(path='shots/z1.png'); clk(pg,400,300); pg.wait_for_timeout(700); pg.screenshot(path='shots/z2.png')
    random.seed(4); keys=list('12345cmesltupbr ')+['Escape','Enter']
    for n in range(1400):
        q=random.random()
        if q<.55:
            r=[random.uniform(0,960),random.uniform(0,608)]; pg.mouse.click(*r,button='right' if random.random()<.1 else 'left')
        else: pg.keyboard.press(random.choice(keys))
        if n%140==0: pg.evaluate("G.hp=G.hpMax;for(let i=0;i<600&&!G.over;i++)step(G);drain()")
    print('monkey',pg.evaluate("[G.day,G.over,ui&&ui.k,G.res.every(x=>x>=0&&isFinite(x)),fx.length,G.enemies.length]"),errs[:4]); b.close()

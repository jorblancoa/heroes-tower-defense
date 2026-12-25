import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p)
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(2000)
    pg.keyboard.press('Enter'); shot=lambda n:pg.screenshot(path=f'shots/{n}.png')
    clk(pg,820,276); pg.wait_for_timeout(500)            # castle button
    clk(pg,160+533+40,56+400); clk(pg,250,110); shot('p1'); clk(pg,390,430-4); pg.wait_for_timeout(700); shot('p2')
    print(pg.evaluate("[JSON.stringify(G.built),G.res,ui&&ui.k,!!(ui&&ui.ask)]"))
    clk(pg,200,380); shot('p3'); clk(pg,400,400); print(pg.evaluate("[JSON.stringify(G.hero.army),G.res[0],JSON.stringify(G.avail)]"))
    clk(pg,740,505); pg.wait_for_timeout(200)
    clk(pg,16+20*32//1-3*32-0+16-0,16+6*32+20) ; 
    for i in (3,5): 
        s=pg.evaluate(f"[G.sites[{i}].x+16,G.sites[{i}].y+16]"); clk(pg,*s); pg.wait_for_timeout(3500); shot(f'p4_{i}'); clk(pg,310 if i==3 else 395,350); shot(f'p5_{i}'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    print(pg.evaluate("G.sites.map(s=>s.s&&s.s.u+s.s.n).join()"))
    pg.keyboard.press('e'); pg.wait_for_timeout(15000); shot('p6'); pg.wait_for_timeout(6000); shot('p7')
    print(pg.evaluate("[G.day,G.phase,G.hp,G.hero.xp,JSON.stringify(Snd.log.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})),[...A.missing]]"),errs[:5]); b.close()

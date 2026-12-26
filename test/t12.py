import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1500); clk(pg,238,44+254+48+12); pg.keyboard.press('Enter')
    pg.keyboard.press('m'); pg.wait_for_timeout(150); clk(pg,167,316); pg.wait_for_timeout(100); pg.screenshot(path='shots/f1.png'); pg.keyboard.press('Escape')
    pg.evaluate("G.built.mage=true;G.sites[1].s=mkStack(G.sites[1],'archer',14);G.sites[2].s=mkStack(G.sites[2],'archer',14)"); pg.keyboard.press('m'); pg.wait_for_timeout(150); clk(pg,167+156,316); pg.wait_for_timeout(1100); pg.screenshot(path='shots/f2.png')
    pg.wait_for_timeout(9000); print('after',pg.evaluate("[JSON.stringify(G.el),G.enemies.filter(e=>!e.dead).length]")); pg.screenshot(path='shots/f3.png')
    pg.evaluate("launch(G);drain()"); pg.wait_for_timeout(2500); pg.evaluate("banner=null;G.hero.pending=null;G.hero.xp=XP_FOR(G.hero.lvl+1);checkLevel(G);drain()"); t0=pg.evaluate("G.t"); pg.wait_for_timeout(1200); print('clock ran',pg.evaluate("G.t")-t0); pg.screenshot(path='shots/f4.png')
    lv=pg.evaluate("JSON.stringify(G.hero.skills)"); pg.keyboard.press('l'); pg.wait_for_timeout(150); clk(pg,300,300); print('hidden, unchanged',pg.evaluate("JSON.stringify(G.hero.skills)")==lv); pg.keyboard.press('l'); pg.wait_for_timeout(200); clk(pg,300,300); print(lv,'->',pg.evaluate("[JSON.stringify(G.hero.skills),G.hero.pending&&G.hero.pending.lvl]"))
    print(errs); b.close()
o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/f{i+1}.png'),((i%2)*960,(i//2)*608)) for i in range(4)]; o.save('shots/F.png')

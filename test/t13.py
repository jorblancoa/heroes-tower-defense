import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1500); clk(pg,238,44+254+48+12); pg.keyboard.press('Enter')
    pg.evaluate("G.built.mage=true;[1,2].forEach(i=>G.sites[i].s=mkStack(G.sites[i],'archer',14))"); pg.keyboard.press('m'); pg.wait_for_timeout(200); pg.screenshot(path='shots/g1.png'); clk(pg,167+156,316)
    for i in range(60):
        pg.wait_for_timeout(200)
        if pg.evaluate("G.guards.length"): break
    pg.wait_for_timeout(1500); pg.screenshot(path='shots/g2.png')
    pg.evaluate("G.day=12;G.el={fire:2,water:1,earth:1,air:3};syncGuards(G);[1,2].forEach(i=>G.sites[i].s=null);launch(G);G.enemies.forEach(e=>0);drain()"); pg.wait_for_timeout(3000); pg.screenshot(path='shots/g3.png')
    pg.evaluate("for(let i=0;i<30*24;i++)step(G);drain();banner=null;lvHide=G.hero.lvl"); pg.wait_for_timeout(600); pg.screenshot(path='shots/g4.png'); print(errs); b.close()
o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/g{i+1}.png'),((i%2)*960,(i//2)*608)) for i in range(4)]; o.save('shots/GG.png')

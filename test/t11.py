import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1500); clk(pg,238,44+254+48+12); pg.keyboard.press('Enter')
    pg.keyboard.press('m'); pg.wait_for_timeout(200); pg.screenshot(path='shots/e1.png'); clk(pg,60+34+73,40+84+192); pg.wait_for_timeout(300); pg.screenshot(path='shots/e2.png'); print('no guild',pg.evaluate("[ui&&ui.k,G.enemies.length,status&&status.s]")); pg.keyboard.press('Escape')
    pg.evaluate("G.built.mage=true"); pg.keyboard.press('m'); pg.wait_for_timeout(200); clk(pg,60+34+73,40+84+192)
    for i in range(6):
        pg.wait_for_timeout(700); print(i,pg.evaluate("[ui&&ui.k,G.enemies.map(e=>[e.m,e.d|0,e.x|0,e.n,e.pool|0]).join(';')]"))
        if i in(1,5): pg.screenshot(path=f'shots/e{3+(i>1)}.png')
    print(errs); b.close()
o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/e{i+1}.png'),((i%2)*960,(i//2)*608)) for i in range(4)]; o.save('shots/E.png')

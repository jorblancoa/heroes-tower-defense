import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p)
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(2500); print(errs[:5])
    pg.screenshot(path='shots/1.png'); clk(pg,480,1000/3)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300); pg.screenshot(path='shots/2.png')
    pg.keyboard.press('c'); pg.wait_for_timeout(700); pg.screenshot(path='shots/3.png')
    pg.evaluate("ui.build=true"); pg.wait_for_timeout(200); pg.screenshot(path='shots/4.png')
    print(errs[:5], pg.evaluate("[...A.missing]")); b.close()

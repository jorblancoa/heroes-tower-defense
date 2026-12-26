import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p,1920,1216); pg.set_input_files('#one',AGG); pg.wait_for_timeout(1500)
    pg.evaluate("setup('normal');paused=true;['halfling','ogre','griffin','unicorn'].forEach((m,i)=>{addFoe(G,{m,count:9,hp:50,def:1,spd:40,el:'fire'},120+i*110);if(i<3)stun(G.enemies[i],9)})"); pg.wait_for_timeout(300)
    pg.screenshot(path='shots/ice.png',clip={'x':900,'y':40,'width':900,'height':500}); print(errs); b.close()

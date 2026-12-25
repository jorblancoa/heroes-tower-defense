import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); shot=lambda n:pg.screenshot(path=f'shots/{n}.png')
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(2000); shot('s1')
    clk(pg,280,170+66+48+12); print(pg.evaluate("[G.diff,ui.k]")); pg.keyboard.press('Enter')
    pg.evaluate("G.res[0]=9000"); s=pg.evaluate("[G.sites[3].x+16,G.sites[3].y+16]"); clk(pg,*s); pg.wait_for_timeout(2500); clk(pg,230,350); clk(pg,558,250); clk(pg,558,250); shot('s2'); print(pg.evaluate("[G.sites[3].lvl,G.res[0],JSON.stringify(G.sites[3].s)]")); pg.keyboard.press('Escape')
    pg.evaluate("""()=>{G.day=13;const U=['ranger','vpikeman','swordsman','archer','cavalry','peasant','ranger'];G.sites.forEach((s,i)=>{if(i<11&&i!==0){s.s=mkStack(s,U[i%7],i%7==5?40:14);s.lvl=i%4}});endDay()}"""); pg.wait_for_timeout(300); pg.evaluate("{const o=checkLevel;checkLevel=()=>{}}"); pg.wait_for_timeout(9000); shot('s3'); pg.wait_for_timeout(5000); shot('s4')
    print(pg.evaluate("[G.day,G.hp,G.enemies.length]"),errs[:5],pg.evaluate("[...A.missing]")); b.close()
from PIL import Image
o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/s{i+1}.png'),((i%2)*960,(i//2)*608)) for i in range(4)]; o.save('shots/s.png')

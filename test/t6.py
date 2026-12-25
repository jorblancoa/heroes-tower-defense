import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); n=[0]
    def shot():
        n[0]+=1; pg.screenshot(path=f'shots/k{n[0]}.png')
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1800); clk(pg,238,44+254+48+12); pg.keyboard.press('Enter')
    pg.evaluate("G.res=[20000,40,40,40];G.built.mage=true"); pg.keyboard.press('m'); pg.wait_for_timeout(200); shot()
    pg.keyboard.press('Escape')
    pg.evaluate("""()=>{for(const k in BUILDINGS)G.built[k]=true;G.el={fire:2,water:2,earth:1,air:2};G.summons=2;for(const k of DW)G.avail[k]=5;G.day=10;G.timer=30;
      const U=['ranger','vpikeman','swordsman','archer','cavalry','peasant','ranger','crusader'],K=[['fire'],['water','air'],['fire','earth'],['air'],['earth','water'],['fire','air'],['fire','water'],['earth','air']];G.sites.forEach((s,i)=>{if(i<12){s.s=mkStack(s,U[i%8],i%8==5?40:14);s.lvl=i%4;s.els=K[i%8]}});}""")
    s=pg.evaluate("[G.sites[3].x+16,G.sites[3].y+16]"); clk(pg,*s); pg.wait_for_timeout(1800); shot(); pg.keyboard.press('Escape')
    pg.keyboard.press('e'); pg.wait_for_timeout(9000); shot()
    pg.keyboard.press('1'); pg.mouse.move(500,110); pg.wait_for_timeout(100); shot(); pg.mouse.click(500,110); pg.wait_for_timeout(550); shot()
    pg.evaluate("act({t:'summon',k:'earth'})"); pg.wait_for_timeout(500); shot(); pg.wait_for_timeout(4500); shot()
    pg.keyboard.press('5'); pg.wait_for_timeout(700); shot()
    pg.evaluate("G.day=14;launch(G)"); pg.wait_for_timeout(6000); shot(); pg.keyboard.press('c'); pg.wait_for_timeout(1500); shot()
    pg.keyboard.press('Escape'); pg.evaluate("G.sites.forEach(s=>s.s=null);G.day=20;for(let i=0;i<30*24;i++)step(G);drain()"); pg.wait_for_timeout(700); shot()
    pg.evaluate("G.over='win'"); pg.wait_for_timeout(200); shot()
    print(errs[:5],pg.evaluate("[[...A.missing],G.day]")); b.close()
for m in range(0,n[0],4):
    o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/k{m+i+1}.png'),((i%2)*960,(i//2)*608)) for i in range(4) if m+i<n[0]]; o.save(f'shots/K{m//4+1}.png')

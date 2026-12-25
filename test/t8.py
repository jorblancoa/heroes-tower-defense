import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
ns=[]
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608)
    def shot(n): ns.append(n); pg.screenshot(path=f'shots/{n}.png')
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1500); shot('w1'); clk(pg,470,130); clk(pg,238,44+254+48+12); print(pg.evaluate("[G.hid,G.diff,G.hero.army[1].n]")); pg.keyboard.press('Enter')
    # order from far away: click a post, then the castle and queue a build
    s=pg.evaluate("[G.sites[6].x+16,G.sites[6].y+16]"); clk(pg,*s); pg.keyboard.press('2'); shot('w2'); pg.wait_for_timeout(3500); print('post', pg.evaluate("[JSON.stringify(G.sites[6].s&&[G.sites[6].s.u,G.sites[6].s.n]),orders.length]")); pg.keyboard.press('Escape')
    pg.keyboard.press('c'); pg.wait_for_timeout(100); pg.keyboard.press('b'); pg.wait_for_timeout(100); clk(pg,80+22+60,56+32+30); pg.wait_for_timeout(100); clk(pg,270,428); shot('w3'); pg.wait_for_timeout(3500); print('built',pg.evaluate("[Object.keys(G.built),orders.length]")); shot('w4')
    pg.keyboard.press('Escape'); pg.evaluate("G.order=['wizard','sorceress','warlock'];for(const k in BUILDINGS)G.built[k]=true;G.el={fire:1,water:2,earth:2,air:1};const U=['ranger','vpikeman','swordsman','archer','cavalry','peasant'];G.sites.forEach((s,i)=>{if(i<12){s.s=mkStack(s,U[i%6],i%6==5?30:7);s.els=[['earth'],['water','earth'],['fire','water'],['air']][i%4]}})")
    for d,n in ((7,'w5'),(13,'w6'),(14,'w7'),(6,'w8')):
        pg.evaluate("d=>{G.enemies=[];G.spawns=[];fx=[];G.day=d;ui=null;banner=null;launch(G);drain();}",d); pg.wait_for_timeout(9000); shot(n)
    pg.evaluate("G.enemies=[];G.spawns=[];['aelem','felem','eelem','welem'].forEach((m,i)=>addFoe(G,{m,count:2,hp:9999,def:1,spd:1,el:['air','fire','earth','water'][i],boss:i<2,trial:i<2?['air','fire'][i]:null},100+i*90));G.enemies.forEach(e=>stun(e,3));ui=null"); pg.wait_for_timeout(700); shot('w9')
    pg.evaluate("ui={k:'mage'}"); pg.wait_for_timeout(200); shot('w10'); pg.evaluate("ui=null;G.over='win'"); pg.wait_for_timeout(200); shot('w11'); 
    print(errs[:5]); b.close()
for m in range(0,len(ns),4):
    o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/{d}.png'),((i%2)*960,(i//2)*608)) for i,d in enumerate(ns[m:m+4])]; o.save(f'shots/W{m//4+1}.png')

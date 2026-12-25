import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608)
    pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(2000)
    pg.keyboard.press('Enter'); shot=lambda n:pg.screenshot(path=f'shots/{n}.png')
    pg.evaluate("""()=>{G.day=16;G.res=[9000,30,30,30];for(const k in BUILDINGS)G.built[k]=true;for(const k of DW)G.avail[k]=5;
      const U=Object.keys(UNITS);G.sites.forEach((s,i)=>{if(i<13)s.s=mkStack(s,U[i%11],i%11===0?40:8)});G.hero.army=[{u:'peasant',n:30},{u:'archer',n:8},{u:'cavalry',n:5},{u:'crusader',n:3},{u:'vpikeman',n:9}];G.hero.skills={archery:2,luck:3,leadership:3}}""")
    pg.keyboard.press('c'); pg.wait_for_timeout(900); shot('q1'); pg.keyboard.press('Escape')
    pg.evaluate("for(const k of ['cathedral2','statue'])delete G.built[k];ui={k:'castle',build:true,ask:{build:'cathedral2'}}"); pg.wait_for_timeout(200); shot('q2'); pg.keyboard.press('Escape');pg.keyboard.press('Escape');pg.keyboard.press('Escape')
    pg.evaluate("ui={k:'site',i:1}"); pg.wait_for_timeout(200); shot('q3'); pg.keyboard.press('Escape')
    pg.evaluate("G.hero.pending=null;G.hero.xp=0;endDay()"); pg.wait_for_timeout(9000); shot('q4'); pg.wait_for_timeout(5000); shot('q5')
    pg.evaluate("G.sites.forEach(s=>s.s=null);for(let i=0;i<30*62;i++){step(G);G.hero.pending=null}drain();ui=null"); pg.wait_for_timeout(700); shot('q6')
    pg.evaluate("G.hero.pending={stat:'a',opts:['archery','estates'],lvl:7}"); pg.wait_for_timeout(200); shot('q7')
    pg.evaluate("G.hero.pending=null;G.over='win'"); pg.wait_for_timeout(200); shot('q8')
    print(errs[:5],pg.evaluate("[...A.missing]")); b.close()
from PIL import Image
for n,f in (('n1','q1 q2 q3 q7'),('n2','q4 q5 q6 q8')):
    o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/{k}.png'),((i%2)*960,(i//2)*608)) for i,k in enumerate(f.split())]; o.save(f'shots/{n}.png')

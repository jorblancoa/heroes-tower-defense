import sys; sys.path.insert(0,'/home/claude/game/test')
from ui import *
with sync_playwright() as p:
    b,pg,errs=open_game(p)
    pg.screenshot(path='shots/r0.png'); pg.set_input_files('#dir','/home/claude/game/test/inst'); pg.wait_for_timeout(3000)
    print('music',pg.evaluate("[Object.keys(audio.files),audio.track]")); pg.reload(); pg.wait_for_timeout(1200); print('play button',pg.is_visible('#again')); pg.click('#again'); pg.wait_for_timeout(1500); pg.keyboard.press('Enter')
    pg.keyboard.press('c'); pg.wait_for_timeout(1200); print('castle track',pg.evaluate("[audio.track,!!audio.el]")); pg.keyboard.press('Escape')
    pg.evaluate("""()=>{G.day=15;for(const k in BUILDINGS)G.built[k]=true;const U=Object.keys(UNITS);G.sites.forEach((s,i)=>s.s=mkStack(s,U[(i*3+1)%11],6));for(const k in SKILLS)G.hero.skills[k]=3;speed=1;endDay()}""")
    pg.evaluate("window.n=0;const d0=draw;window.ms=0;draw=function(){const a=performance.now();d0();ms+=performance.now()-a;n++}"); pg.wait_for_timeout(16000); print('draw ms',pg.evaluate("ms/n"),'frames',pg.evaluate("n")); pg.screenshot(path='shots/r1.png')
    # play the rest of the game out and make sure it ends cleanly with no errors
    print(pg.evaluate("""()=>{let c=0;while(!G.over&&c++<4e5){if(G.hero.pending)G.hero.pending=null;if(G.phase==='build')command(G,{t:'endDay'});step(G);if(G.ev.length)drain();if(ui&&ui.k==='msg')ui=null}return [G.over,G.day,Math.ceil(G.hp)]}""")); pg.wait_for_timeout(500)
    clk(pg,400,372); print('new game',pg.evaluate("[G.day,G.over]"),errs[:5],pg.evaluate("[...A.missing]")); b.close()

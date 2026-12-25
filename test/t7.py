import sys,json; sys.path.insert(0,'/home/claude/game/test')
from ui import *
from PIL import Image
M=json.load(open('/tmp/moments.json')); ds=list(M)[:8]
with sync_playwright() as p:
    b,pg,errs=open_game(p,960,608); pg.set_input_files('#one','/home/claude/game/test/HEROES2.AGG'); pg.wait_for_timeout(1500)
    for d in ds:
        pg.evaluate("s=>{G=JSON.parse(s);G.ev=[];reset();}",M[d]); pg.wait_for_timeout(1500); pg.screenshot(path=f'shots/m{d}.png')
    print(errs[:3]); b.close()
for m in range(0,len(ds),4):
    o=Image.new('RGB',(1920,1216)); [o.paste(Image.open(f'shots/m{d}.png'),((i%2)*960,(i//2)*608)) for i,d in enumerate(ds[m:m+4])]; o.save(f'shots/M{m//4+1}.png')

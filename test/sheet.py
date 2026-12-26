import sys,json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
# usage: sheet.py out.png NAME[:from-to][:m] ...
out=sys.argv[1]; specs=sys.argv[2:]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1300,'height':900})
    pg.route('http://x/**',lambda r:r.fulfill(path=ROOT+'/test/HEROES2.AGG') if r.request.url.endswith('AGG') else r.fulfill(body='<body style="margin:4px;background:#486">',content_type='text/html'))
    pg.goto('http://x/'); pg.add_script_tag(path=ROOT+'/src/assets.js')
    info=pg.evaluate('''async(specs)=>{const A=new Agg(await(await fetch('http://x/A.AGG')).arrayBuffer());window.A=A;const info={};
    for(const s of specs){const [n,r]=s.split(':');const l=A.icn(n);let a=0,b=l.length-1;if(r){[a,b]=r.split('-').map(Number)}info[n]=l.length+' '+l.slice(a,Math.min(b+1,a+4)).map(h=>[h.x,h.y,h.w,h.h].join(',')).join(' | ');
     const d=document.createElement('div');d.style='font:10px sans-serif;color:#fff;display:flex;flex-wrap:wrap;align-items:end;gap:3px;border-bottom:1px solid #fff';d.append(n);
     for(let i=a;i<=b;i++){const sp=A.sprite(n,i);const e=document.createElement('div');e.append(i+'');if(sp.c){sp.c.style='display:block;outline:1px solid #0005';e.append(sp.c)}d.append(e)}document.body.append(d)}
    return info}''',specs)
    print(json.dumps(info,indent=0)); pg.screenshot(path=out,full_page=True); b.close()

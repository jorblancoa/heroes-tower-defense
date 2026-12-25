import re
p='/home/claude/game/src/view.js';t=open(p).read()
def r(a,b):
    global t; assert a in t,a; t=t.replace(a,b)
r("const X0 = 160,","const X0 = 80,")
i=t.index("function drawAsk()"); j=t.index("// ---- flow ----"); s=t[i:j]
s=re.sub(r'\b480\b','400',s); s=re.sub(r'\b432\b','352',s)
for a,b in (("x = 320, y = 140","x = 240, y = 140"),("x = 240, y = 120, w = 400","x = 160, y = 120, w = 480"),("x = 280, y = 120","x = 200, y = 120"),("x = 330, y = 130","x = 250, y = 130"),("x = 290, y = 150","x = 210, y = 150")):
    assert a in s,a; s=s.replace(a,b)
t=t[:i]+s+t[j:]
r("panel(480 - w / 2, 548","panel(400 - w / 2, 548"); r("text(status.s, 480, 565","text(status.s, 400, 565")
r("} stacks left`","} to go`")
open(p,'w').write(t)
p='/home/claude/game/src/sim.js';t=open(p).read()
r("Math.max(Math.abs(x-sx), Math.abs(y-sy)) <= 1; }","Math.abs(x-sx) <= 1 && (y === sy || y === sy + 1); } // beside or in front, so the stack does not hide the hero")
open(p,'w').write(t)

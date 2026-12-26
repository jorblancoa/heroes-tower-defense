cd "$(dirname "$0")"; python3 - <<'P'
v=open('VERSION').read().strip(); h=open('src/index.html').read().replace('/*VERSION*/',v); s='const VERSION = "'+v+'";\n'+'\n'.join(open('src/'+f).read() for f in ('assets.js','sim.js','road_tiles.js','view.js'))
import os; os.makedirs('dist',exist_ok=True); open('dist/knight-castle-defense.html','w').write(h.replace('/*SCRIPT*/',s))
P

cd "$(dirname "$0")"; export PYTHONUTF8=1; PY=$(command -v python3 || command -v python); "$PY" - <<'P'
v=open('VERSION').read().strip(); h=open('src/index.html').read().replace('/*VERSION*/',v); s='const VERSION = "'+v+'";\n'+'\n'.join(open('src/'+f).read() for f in ('assets.js','sim.js','road_tiles.js','view.js'))
import os; os.makedirs('dist',exist_ok=True); open('dist/heroes-tower-defense.html','w',newline='\n').write(h.replace('/*SCRIPT*/',s))
P

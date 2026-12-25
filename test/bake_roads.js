const S=require('../src/sim.js'),R=require('./roads.json'),out=[];
const D=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
for(const k of S.ROAD_TILES){const[x,y]=k.split(',').map(Number);if(x>23||k==='4,5')continue;let m=0;D.forEach(([a,b],i)=>{if(S.ROAD_TILES.has((x+a)+','+(y+b)))m|=1<<i});for(const[i,a,b]of R[m+((x*7+y*3)%2?256:0)]||[])out.push([x+a,y+b,i]);}
require('fs').writeFileSync(__dirname+'/../src/road_tiles.js','// Which ROAD.ICN pieces make up this map\'s road: [tile x, tile y, sprite]\nconst ROAD_SPR = '+JSON.stringify(out)+';\n');
S.SITES.forEach((s,i)=>{if(!S.findPath([5,6],(x,y)=>Math.abs(x-s[0])<=1&&(y===s[1]||y===s[1]+1)))console.log('unreachable post',i);});

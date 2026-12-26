const fs=require('fs'),S=require('../src/sim.js');const b=require('./bot3.js');
// snapshot states at given days when the most enemies are on the road
const seed=+process.argv[2]||2,out={};const step=S.step;let best={};
S.step=G=>{step(G);const n=G.enemies.filter(e=>!e.dead).length;if([3,5,8,10,13,15,17,20,21].includes(G.day)&&n>(best[G.day]||3)){best[G.day]=n;out[G.day]=JSON.stringify({...G,ev:[]});}};
const r=b.play('full',seed,'normal');console.log(r.over,r.day,best);fs.writeFileSync(__dirname+'/moments.json',JSON.stringify(out));

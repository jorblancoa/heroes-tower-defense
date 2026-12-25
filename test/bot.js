const S=require('../src/sim.js');
const run=(G,f,max=1e5)=>{let n=0;while(!f()&&!G.over&&n++<max)S.step(G);};
const go=(G,c)=>{const r=S.command(G,{t:'ride',...c});if(!r.ok)throw Error(r.msg+JSON.stringify(c));run(G,()=>!G.hero.moving);};
const order=[2,8,5,3,9,6,11,10,1,4,7,13,0,12];
const PLANS={
 mixed:{b:['hut','archery','well','tavern','smith','statue','archery2','armory','smith2','lturret','joust','fort','rturret','cathedral','armory2','joust2','moat','farm'],u:null},
 sloppy:{b:['hut','tavern','statue','archery','farm','well','smith','armory','moat','lturret','archery2'],u:null,loot:false},
 peasant:{b:['hut','well','farm','statue','tavern','fort','lturret','rturret','moat'],u:['hut']},
 archer:{b:['hut','archery','well','archery2','statue','tavern','lturret','rturret','fort','moat'],u:['archery']},
 pike:{b:['hut','well','smith','smith2','statue','tavern'],u:['smith']},
 turret:{b:['lturret','rturret','fort','moat','statue'],u:[]},
 nothing:{b:[],u:[],loot:false,place:false}};
function play(name,seed,log,diff){const P=PLANS[name],G=S.newGame(seed,diff);const reach=[];
 while(!G.over){
  if(P.loot!==false)for(const l of [...G.loot]){if(G.loot.includes(l))go(G,{x:l.x,y:l.y});}
  if(name!=='nothing'){go(G,{gate:true});
   for(const b of P.b)if(S.buildStatus(G,b)==='ok'){const r=S.command(G,{t:'build',k:b});if(!r.ok)throw Error(r.msg);break;}
   const nxt=P.b.find(b=>!G.built[b]&&S.BUILDINGS[b].req.every(r=>G.built[r]));
   const save=nxt&&G.day>1?Math.max(0,S.BUILDINGS[nxt].cost[0]-1000)*.5:0;
   for(const d of ['cathedral','joust','armory','smith','archery','hut'])if(G.built[d]&&(!P.u||P.u.includes(d))){const u=S.curUnit(G,d),n=Math.min(G.avail[d],Math.floor((G.res[0]-save)/S.UNITS[u].cost));if(n>0)S.command(G,{t:'recruit',dw:d,n});}}
  if(P.place!==false){let guard=0;while(G.hero.army.some(Boolean)&&guard++<20){const sl=G.hero.army.findIndex(Boolean),u=G.hero.army[sl].u;
   let site=order.find(i=>!G.sites[i].s);if(site===undefined)site=order.find(i=>G.sites[i].s.u===u);if(site===undefined){site=order.filter(i=>G.sites[i].s.u==='peasant')[0];if(site===undefined)break;go(G,{site});S.command(G,{t:'place',site,slot:sl});G.hero.army[sl]=null;continue;}
   go(G,{site});const r=S.command(G,{t:'place',site,slot:sl});if(!r.ok)throw Error(r.msg);}
   for(const i of order){const s=G.sites[i].s;if(s){const c=S.upgradeCost(G,s);if(c!==null&&c<=G.res[0]*.6){go(G,{site:i});S.command(G,{t:'upgrade',site:i});}}}}
  if(P.b.length>10)for(let lv=0;lv<3;lv++)for(const i of order)if(G.sites[i].s&&G.sites[i].lvl===lv&&G.res[0]>S.TRAIN[lv]+(G.day<8?1500:2500)){go(G,{site:i});S.command(G,{t:'train',site:i});}
  const d=G.day,hp=G.hp,t=G.t;S.command(G,{t:'endDay'});let far=0;run(G,()=>{for(const e of G.enemies)if(!e.dead)far=Math.max(far,e.d/S.ROAD_LEN);if(G.hero.pending)S.command(G,{t:'learn',k:G.hero.pending.opts[0]});return G.phase==='build'&&G.day!==d});reach.push(Math.round(Math.min(1,far)*100));
  if(log)console.log('day',d,'hp',hp,'->',G.hp,'gold',G.res[0]|0,'res',G.res.slice(1).join('/'),'sec',(G.t-t)|0,'lvl',G.hero.lvl,'stacks',G.sites.filter(s=>s.s).length,Object.keys(G.built).length);
  if(G.t>5e4)return{over:'stuck',day:G.day};}
 return{over:G.over,day:G.day,hp:G.hp,reach};}
if(require.main===module)if(process.argv[2])console.log(play(process.argv[2],+process.argv[3]||1,true,process.argv[4]));
else for(const df of ['easy','normal','hard']){console.log('=='+df);for(const n in PLANS){const r=[1,2,3,4,5,6].map(s=>play(n,s,false,df));console.log(n.padEnd(8),r.map(x=>x.over==='win'?'WIN'+x.hp:'d'+x.day).join(' '),n==='mixed'?'  reach% '+r[0].reach.join(' '):'');}}
module.exports={play};

// A real-time player: rides, builds, recruits, infuses, summons and casts while the clock runs.
const S=require(process.env.SIM||'../src/sim.js');
const ORDER=[2,8,5,3,9,6,11,10,1,4,7,13,0,12];
const FULL=['hut','archery','mage','well','market','tavern','smith','archery2','statue','armory','lturret','joust','fort','rturret','cathedral','smith2','rturret','armory2','joust2','cathedral2','moat','farm'];
// Necromancer. necr: a bit of everything. lichrush, vamps: Liches or Vampires as soon as the money allows. bones: only Skeletons
const NECR=['excavation','graveyard','pyramid','mage','well','mansion','market','storm','mausoleum','statue','mansion2','pyramid2','mausoleum2','laboratory','lturret','graveyard2','rturret','moat','skullpile'];
const PLANS={
 necr:{hero:'sandro',b:NECR,el:true,spell:true,train:true},
 lichrush:{hero:'sandro',b:['excavation','graveyard','mage','mausoleum',...NECR],el:true,spell:true,train:true,save:['mausoleum']},
 vamps:{hero:'sandro',b:['excavation','pyramid','mage','mansion','well','market','mansion2',...NECR],el:true,spell:true,train:true,save:['mansion']},
 nostorm:{hero:'sandro',b:NECR.filter(x=>x!=='storm'),el:true,spell:true,train:true},
 necrnoel:{hero:'sandro',b:NECR.filter(x=>!['mage','mausoleum','mausoleum2','laboratory'].includes(x)),train:true},
 bones:{hero:'sandro',b:['excavation','mage','well','market','skullpile','storm','statue','lturret','rturret','moat'],u:['excavation'],el:true,spell:true,train:true},
 full:{b:FULL,el:true,spell:true,train:true},
 stack:{b:FULL,el:true,spell:true,train:true,stack:true},
 rich:{b:['hut','archery','well','market','mage','archery2','statue','tavern','smith','armory','lturret','joust','rturret','fort','cathedral','smith2','armory2','joust2','cathedral2','moat','farm'],el:true,spell:true,train:true},
 saver:{b:['hut','archery','market','well','mage','archery2','statue','tavern','smith','armory','lturret','joust','rturret','fort','cathedral','smith2','armory2','joust2','cathedral2','moat','farm'],el:true,spell:true,train:true,hold:[10000,14]}, // lives off the Marketplace: keeps 10000 gold until day 14
 knights:{b:['hut','archery','mage','well','smith','tavern','armory','joust','cathedral','market','archery2','statue','cathedral2','smith2','joust2','armory2','lturret','rturret','fort','moat','farm'],el:true,spell:true,train:true,save:['armory','cathedral','cathedral2']},
 noelem:{b:FULL.filter(x=>x!=='mage'),train:true},
 nospell:{b:FULL,el:true,train:true},
 onlyel:{b:FULL,el:true,spell:true},
 lazy:{b:['hut','archery','tavern','well','smith','statue','mage','armory'],el:true,spell:false,train:false,slow:6},
 archer:{b:['hut','archery','well','market','mage','archery2','statue','tavern','lturret','rturret','fort'],u:['archery'],el:true,spell:true,train:true},
 peasant:{b:['hut','well','farm','market','statue','tavern'],u:['hut'],train:true},
 rush:{b:FULL,el:true,spell:true,train:true,rush:true},
 nothing:{b:[],u:[],idle:true}};
function play(name,seed,diff,opt={}){const P=PLANS[name],G=S.newGame(seed,diff,P.hero),CHEAP=S.UNITS[G.hero.army[0].u].dw,log=[],stat={cast:0,early:0,reach:[]};let far=0,day=1,think=0;const C=c=>S.command(G,c);
 const elPref=['fire','water','air','earth'];
 while(!G.over&&G.t<6000){
  S.step(G);for(const e of G.enemies)if(!e.dead)far=Math.max(far,e.d/S.ROAD_LEN);
  if(G.day!==day){log.push({day,hp:Math.ceil(G.hp),far:Math.round(Math.min(1,far)*100),gold:G.res[0]|0,t:G.t|0,lvl:G.hero.lvl,posts:G.sites.filter(s=>s.s).length,el:Object.values(G.el).join('')});day=G.day;far=0;}
  G.ev.length=0;if(P.idle)continue;if((think-=1/30)>0)continue;think=P.slow?P.slow*.5:.5;
  if(G.hero.pending)C({t:'learn',k:G.hero.pending.opts.find(k=>['leadership','luck','archery'].includes(k))||G.hero.pending.opts[0]});
  if(P.spell)for(const k in S.SPELLS){if(S.spellLvl(G,k)<1||G.cds[k]>0||G.mp<S.SPELLS[k].mp)continue;const L=G.enemies.filter(e=>!e.dead&&e.d>40);if(!L.length)continue;if(k==='arma'){if(L.length>9||L.some(e=>e.d>S.ROAD_LEN*.8)&&L.length>3){C({t:'cast',k});stat.cast++;}continue;}
   const R=S.SPELLS[k].r||60;let b=null,bv=0;for(const e of L){const v=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<R).length*(e.d/S.ROAD_LEN+.3);if(v>bv){bv=v;b=e}}if(b&&(bv>1.6||b.d>S.ROAD_LEN*.6||G.mp>S.mpMax(G)*.9))if(C({t:'cast',k,x:b.x,y:b.y-(k==='chain'?25:0)}).ok)stat.cast++;}
  if(P.el&&G.built.mage&&G.summons&&!G.enemies.some(e=>e.trial&&!e.dead)&&G.timer>8){const k=elPref.slice().sort((a,b)=>G.el[a]-G.el[b])[0];const strong=G.sites.filter(s=>s.s).length>=Math.min(8,1+G.day*.6);if(G.el[k]<3&&strong&&G.enemies.filter(e=>!e.dead).length<8)C({t:'summon',k});}
  if(P.rush&&!G.enemies.some(e=>!e.dead)&&!G.spawns.length&&!G.final){C({t:'callWave'});stat.early++;}
  if(G.hero.moving)continue;const h=G.hero,near=i=>S.nearSite(G,i);
  // castle work. A plan can save gold for an expensive building
  const goal=P.save&&P.save.find(b=>!G.built[b]&&S.BUILDINGS[b].req.every(q=>G.built[q])),hold=P.hold&&G.built.market&&G.day<=P.hold[1]?P.hold[0]:0,keep=(goal?S.BUILDINGS[goal].cost[0]:0)+hold,gold=()=>G.res[0]-keep;
  const want=goal&&S.buildStatus(G,goal)==='ok'?goal:P.b.find(b=>S.buildStatus(G,b)==='ok'&&(!goal||gold()>=S.BUILDINGS[b].cost[0])),dws=S.castleOf(G).dws.filter(d=>G.built[d]&&(!P.u||P.u.includes(d)));if(P.save)dws.sort((a,b)=>(b==='archery')-(a==='archery')); // flyers: never without Archers

  const canBuy=dws.some(d=>G.avail[d]&&gold()>=S.UNITS[S.curUnit(G,d)].cost*Math.min(3,G.avail[d]))&&h.army.some(a=>!a);
  if(want||canBuy){if(!S.atGate(G)){C({t:'ride',gate:true});continue;}if(want)C({t:'build',k:want});for(const d of dws){const u=S.curUnit(G,d),n=Math.min(G.avail[d]||0,Math.floor(gold()/S.UNITS[u].cost));if(n>0){C({t:'recruit',dw:d,n});}}}
  // buy the missing wood, ore or crystal when there is enough gold
  if(G.built.market&&!G.builtToday){const b=P.b.find(b=>S.buildStatus(G,b)==='money'),c=b&&S.BUILDINGS[b].cost,miss=c?[0,1,2,3].map(i=>i&&Math.max(0,c[i]-G.res[i])):[],sum=miss.reduce((a,v)=>a+v,0);if(sum&&gold()>=c[0]+sum*S.TRADE_BUY){if(!S.atGate(G)){C({t:'ride',gate:true});continue;}miss.forEach((n,k)=>{if(n)C({t:'trade',k,n})});stat.trade=(stat.trade||0)+sum;continue;}}
  const sl=h.army.findIndex(Boolean);
  if(sl>=0){const u=h.army[sl].u;const fits=i=>G.sites[i].s&&G.sites[i].s.u===u&&G.sites[i].s.n<S.capOf(G.sites[i],u);let site=ORDER.find(i=>fits(i)&&(P.stack||G.sites.filter(s=>s.s).length>10));if(site===undefined&&P.stack){const t=ORDER.find(i=>G.sites[i].s&&G.sites[i].s.u===u&&G.sites[i].lvl<3);if(t!==undefined&&G.res[0]>=S.TRAIN[G.sites[t].lvl]){if(near(t))C({t:'train',site:t});else C({t:'ride',site:t});continue;}}if(site===undefined)site=ORDER.find(i=>!G.sites[i].s);if(site===undefined)site=ORDER.find(fits);if(site===undefined){const t=ORDER.find(i=>G.sites[i].s.u===u&&G.sites[i].lvl<3);if(t!==undefined&&G.res[0]>=S.TRAIN[G.sites[t].lvl]){if(near(t))C({t:'train',site:t});else C({t:'ride',site:t});continue;}}if(site===undefined)site=S.UNITS[u].dw===CHEAP?undefined:ORDER.find(i=>S.UNITS[G.sites[i].s.u].dw===CHEAP);if(site===undefined){h.army[sl]=null;continue;}
   if(!near(site)){C({t:'ride',site});continue;}const had=G.sites[site].s;const r=C({t:'place',site,slot:sl});if(!r.ok){h.army[sl]=null;}else if(had&&had.u!==u&&h.army[sl]&&h.army[sl].u===had.u)h.army[sl]=null;continue;}
  // improve posts
  const reserve=(G.day<6?400:900)+keep;let job=null;
  if(P.el){const have=S.ELEMENTS.filter(e=>G.el[e]);for(const i of ORDER){const st=G.sites[i];if(!st.s||st.els.length>1||!have.length)continue;const k=have.filter(e=>!st.els.includes(e)).sort((a,b)=>G.sites.filter(s=>s.els.includes(a)).length-G.sites.filter(s=>s.els.includes(b)).length)[0];if(k&&G.res[0]>=S.INFUSE_COST[st.els.length]+reserve-keep+hold){job={site:i,c:{t:'infuse',site:i,k}};break;}}}
  if(!job)for(const i of ORDER){const s=G.sites[i].s;if(s){const c=S.upgradeCost(G,s);if(c!==null&&c<=G.res[0]-reserve){job={site:i,c:{t:'upgrade',site:i}};break;}}}
  if(!job&&P.train)for(let l=0;l<3&&!job;l++)for(const i of ORDER)if(G.sites[i].s&&G.sites[i].lvl===l&&G.res[0]>=S.TRAIN[l]+reserve){job={site:i,c:{t:'train',site:i}};break;}
  if(job){if(near(job.site))C(job.c);else C({t:'ride',site:job.site});continue;}
  if(G.loot.length){const l=G.loot.slice().sort((a,b)=>Math.hypot(a.x-h.tx,a.y-h.ty)-Math.hypot(b.x-h.tx,b.y-h.ty))[0];C({t:'ride',x:l.x,y:l.y});}
 }
 return{over:G.over||'stuck',day:G.day,hp:Math.ceil(G.hp),min:Math.round(G.t/60),log,stat,G};}
if(require.main===module){const [,,n,seed,diff]=process.argv;
 if(n){const r=play(n,+seed||1,diff||'normal');r.log.forEach(l=>console.log(Object.entries(l).map(([k,v])=>k+' '+v).join('  ')));console.log(r.over,r.day,r.hp,r.min+'min',JSON.stringify(r.stat));}
 else for(const df of ['easy','normal','hard']){console.log('=='+df);for(const p in PLANS){const R=[1,2,3,4,5].map(s=>play(p,s,df));console.log(p.padEnd(8),R.map(r=>r.over==='win'?'WIN'+r.hp:'d'+r.day).join(' ').padEnd(36),p==='full'?'reach '+R[0].log.map(l=>l.far).join(' ')+' | '+R[0].min+'min':'');}}}
module.exports={play,PLANS};

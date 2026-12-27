// ---- Game rules. No drawing or browser code in here: a fixed-step simulation driven by commands. ----
// The state G is plain data, so it can be saved as JSON at any moment.
const TILE = 32, MW = 24, MH = 18;
const ROAD_PTS = [[26,3],[13,3],[10,6],[12,8],[19,8],[21,10],[21,12],[19,14],[7,14],[4,11],[4,5]];
const GATE = [4, 5];
const SITES = [[21,5],[16,5],[13,5],[8,5],[18,6],[13,10],[17,10],[19,11],[15,12],[10,12],[9,9],[7,11],[2,11],[6,8]];
// scenery: [kind, x, y]; footprints are listed so the hero rides around them
const SCENERY = [['bigA',21,0],['medB',17,0],['smA',19,0],['smB',10,1],['medA',9,3],['smB',23,5],['smB',23,7],['medA',22,9],['medB',11,10],['smB',15,10],['smA',23,11],['medA',22,16],['bigA',17,16],['medB',13,17],['smA',11,16],['smB',20,17],['bigB',4,16],['medA',1,16],['smA',7,16],['smB',9,17],['smA',1,8],['smB',1,13],['smA',9,7],['smA',0,6],['smB',0,3],['medA',0,10],['smB',6,10]];
const FOOT = { bigA: [[0,0],[-1,0],[0,1],[1,1],[-1,-1],[0,-1],[1,0]], bigB: [[0,0],[1,0],[-1,1],[0,1],[0,-1],[1,-1],[-1,0]], medA: [[0,0],[-1,-1],[0,-1],[1,0]], medB: [[0,0],[0,-1],[1,-1],[-1,0]], smA: [[0,0]], smB: [[0,0]] };

// Original HoMM2 values: attack, defense, damage, hp, cost, weekly growth. The rest is tower behaviour.
const UNITS = {
  peasant:   { name: 'Peasant', pl: 'Peasants', cap: 30, a: 1, d: 1, lo: 1, hi: 1, hp: 1, cost: 20, grow: 12, dw: 'hut', reach: 62, spd: 80, cd: 1.1, mul: 1.4, tax: 2, role: 'Cheap. Each one pays 2 gold a day.' },
  archer:    { name: 'Archer', pl: 'Archers', cap: 12, a: 5, d: 3, lo: 2, hi: 3, hp: 10, cost: 150, grow: 8, dw: 'archery', range: 175, cd: 2.4, mul: 2.3, air: 2, up: 'ranger', role: 'Very long range. Double damage to flyers.' },
  ranger:    { name: 'Ranger', pl: 'Rangers', cap: 12, a: 5, d: 3, lo: 2, hi: 3, hp: 10, cost: 200, grow: 8, dw: 'archery', range: 180, cd: 2.2, shots: 2, mul: 1.25, air: 2, role: 'Shoots twice, very long range. Double damage to flyers.' },
  pikeman:   { name: 'Pikeman', pl: 'Pikemen', cap: 10, a: 5, d: 9, lo: 3, hi: 4, hp: 15, cost: 200, grow: 5, dw: 'smith', reach: 80, spd: 95, cd: 1.2, mul: 1.73, pierce: 3, slow: .5, up: 'vpikeman', role: 'Hits up to 3 stacks and slows them.' },
  vpikeman:  { name: 'Veteran Pikeman', pl: 'Veteran Pikemen', cap: 10, a: 5, d: 9, lo: 3, hi: 4, hp: 20, cost: 250, grow: 5, dw: 'smith', reach: 86, spd: 115, cd: 1, mul: 1.73, pierce: 4, slow: .6, role: 'Hits up to 4 stacks and slows them.' },
  swordsman: { name: 'Swordsman', pl: 'Swordsmen', cap: 8, a: 7, d: 9, lo: 4, hi: 6, hp: 25, cost: 250, grow: 4, dw: 'armory', reach: 62, spd: 95, cd: 1.1, mul: 4.25, block: 2, hold: 2.5, up: 'mswordsman', role: 'Heavy damage. Holds 2 stacks on the road for a moment.' },
  mswordsman:{ name: 'Master Swordsman', pl: 'Master Swordsmen', cap: 8, a: 7, d: 9, lo: 4, hi: 6, hp: 30, cost: 300, grow: 4, dw: 'armory', reach: 66, spd: 115, cd: .9, mul: 4.25, block: 3, hold: 3, role: 'Very heavy damage. Holds 3 stacks on the road.' },
  cavalry:   { name: 'Cavalry', pl: 'Cavalry', cap: 7, a: 10, d: 9, lo: 5, hi: 10, hp: 30, cost: 300, grow: 3, dw: 'joust', reach: 92, spd: 190, cd: 1.4, mul: 4.48, charge: .8, up: 'champion', role: 'Long reach. First hit on each stack: 80% more damage.' },
  champion:  { name: 'Champion', pl: 'Champions', cap: 7, a: 10, d: 9, lo: 5, hi: 10, hp: 40, cost: 375, grow: 3, dw: 'joust', reach: 104, spd: 230, cd: 1.15, mul: 4.48, charge: 1, role: 'Longest reach. First hit on each stack is doubled.' },
  paladin:   { name: 'Paladin', pl: 'Paladins', cap: 5, a: 11, d: 12, lo: 10, hi: 20, hp: 50, cost: 600, grow: 2, dw: 'cathedral', reach: 72, spd: 110, cd: 1.3, mul: 3.48, aura: .15, up: 'crusader', role: 'Strikes twice. Nearby stacks attack faster. Cannot be cursed.', shots: 2 },
  // Necromancer. The three that fly have their own ids, because the enemy Vampire and Bone Dragon are drawn in the air
  skeleton:  { name: 'Skeleton', pl: 'Skeletons', cap: 30, a: 4, d: 3, lo: 2, hi: 3, hp: 4, cost: 75, grow: 8, dw: 'excavation', reach: 62, spd: 95, cd: 1.1, mul: .7, role: 'Cheap and many.' },
  zombie:    { name: 'Zombie', pl: 'Zombies', cap: 12, a: 5, d: 2, lo: 2, hi: 3, hp: 15, cost: 150, grow: 6, dw: 'graveyard', reach: 62, spd: 60, cd: 1.3, mul: 3.8, block: 2, hold: 2.5, up: 'mzombie', role: 'Holds 2 stacks on the road for a moment.' },
  mzombie:   { name: 'Mutant Zombie', pl: 'Mutant Zombies', cap: 12, a: 5, d: 2, lo: 2, hi: 3, hp: 20, cost: 200, grow: 6, dw: 'graveyard', reach: 66, spd: 80, cd: 1.1, mul: 3.8, block: 3, hold: 3, role: 'Holds 3 stacks on the road for a moment.' },
  mummy:     { name: 'Mummy', pl: 'Mummies', cap: 10, a: 6, d: 6, lo: 3, hi: 4, hp: 25, cost: 250, grow: 4, dw: 'pyramid', reach: 80, spd: 95, cd: 1.2, mul: 3, pierce: 3, curse: .15, up: 'rmummy', role: 'Hits up to 3 stacks and curses them: they take 15% more damage.' },
  rmummy:    { name: 'Royal Mummy', pl: 'Royal Mummies', cap: 10, a: 6, d: 6, lo: 3, hi: 4, hp: 30, cost: 300, grow: 4, dw: 'pyramid', reach: 86, spd: 115, cd: 1, mul: 3, pierce: 4, curse: .2, role: 'Hits up to 4 stacks and curses them: they take 20% more damage.' },
  vamp:      { name: 'Vampire', pl: 'Vampires', cap: 7, a: 8, d: 6, lo: 5, hi: 7, hp: 30, cost: 500, grow: 3, dw: 'mansion', reach: 96, spd: 190, cd: 1.2, mul: 7, fly: true, feed: .5, up: 'vlord', role: 'Hits flyers too. Each kill feeds them: 50% faster for 4 seconds.' },
  vlord:     { name: 'Vampire Lord', pl: 'Vampire Lords', cap: 7, a: 8, d: 6, lo: 5, hi: 7, hp: 40, cost: 650, grow: 3, dw: 'mansion', reach: 104, spd: 230, cd: 1, mul: 7.6, fly: true, feed: .6, drain: 1, brood: 5, role: 'Hits flyers too. Kills feed them and repair the castle. Every 5th adds one more.' },
  lich:      { name: 'Lich', pl: 'Liches', cap: 5, a: 7, d: 12, lo: 8, hi: 10, hp: 25, cost: 750, grow: 2, dw: 'mausoleum', range: 165, cd: 2.2, mul: 7, cloud: .5, up: 'plich', role: 'Shoots, also at flyers. The death cloud hurts everything close by.' },
  plich:     { name: 'Power Lich', pl: 'Power Liches', cap: 5, a: 7, d: 13, lo: 8, hi: 10, hp: 35, cost: 900, grow: 2, dw: 'mausoleum', range: 180, cd: 1.9, mul: 7, cloud: .6, role: 'Shoots farther, also at flyers. A stronger death cloud.' },
  bone:      { name: 'Bone Dragon', pl: 'Bone Dragons', cap: 2, a: 11, d: 9, lo: 25, hi: 45, hp: 150, cost: 1500, grow: 1, dw: 'laboratory', reach: 110, spd: 130, cd: 1.2, mul: 6, fly: true, pierce: 3, role: 'Hits up to 3 stacks at once, flyers too.' },
  // elementals you have beaten: they guard the gate and hold no post
  felem: { name: 'Fire Elemental', pl: 'Fire Elementals', a: 8, d: 6, lo: 4, hi: 6, hp: 40, cost: 0, grow: 0, leash: 140, spd: 85, cd: 1.1, mul: 1.5, role: 'Guards your castle.' },
  welem: { name: 'Water Elemental', pl: 'Water Elementals', a: 6, d: 8, lo: 3, hi: 7, hp: 45, cost: 0, grow: 0, leash: 140, spd: 85, cd: 1.1, mul: 1.5, role: 'Guards your castle.' },
  eelem: { name: 'Earth Elemental', pl: 'Earth Elementals', a: 8, d: 8, lo: 4, hi: 5, hp: 50, cost: 0, grow: 0, leash: 140, spd: 75, cd: 1.1, mul: 1.5, role: 'Guards your castle.' },
  aelem: { name: 'Air Elemental', pl: 'Air Elementals', a: 7, d: 7, lo: 2, hi: 8, hp: 35, cost: 0, grow: 0, leash: 140, spd: 110, cd: 1, mul: 1.5, role: 'Guards your castle.' },
  crusader:  { name: 'Crusader', pl: 'Crusaders', cap: 5, a: 11, d: 12, lo: 10, hi: 20, hp: 65, cost: 1000, grow: 2, dw: 'cathedral', reach: 78, spd: 130, cd: 1.05, mul: 3.85, aura: .25, shots: 2, role: 'Strikes twice. Stronger bonus to nearby stacks.' },
};
// cost: gold, wood, ore, crystal
const BUILDINGS = {
  hut:       { name: 'Thatched Hut', cost: [200,0,0,0], req: [], dwell: 'peasant', txt: 'The Thatched Hut provides Peasants.' },
  archery:   { name: 'Archery Range', cost: [1000,0,0,0], req: ['hut'], dwell: 'archer', txt: 'The Archery Range provides Archers.' },
  archery2:  { name: 'Upg. Archery Range', cost: [1500,5,0,0], req: ['archery'], upg: 'archery', txt: 'The Upg. Archery Range provides Rangers.' },
  well:      { name: 'Well', cost: [500,0,0,0], req: [], txt: 'The Well adds 2 creatures to the weekly growth of every dwelling.' },
  smith:     { name: 'Blacksmith', cost: [1000,0,5,0], req: ['hut','well'], dwell: 'pikeman', txt: 'The Blacksmith provides Pikemen.' },
  smith2:    { name: 'Upg. Blacksmith', cost: [1500,0,5,0], req: ['smith'], upg: 'smith', txt: 'The Upg. Blacksmith provides Veteran Pikemen.' },
  tavern:    { name: 'Tavern', cost: [500,5,0,0], req: [], txt: 'The Tavern raises morale. Stacks sometimes attack again at once.' },
  armory:    { name: 'Armory', cost: [2000,10,10,0], req: ['hut','tavern'], dwell: 'swordsman', txt: 'The Armory provides Swordsmen.' },
  armory2:   { name: 'Upg. Armory', cost: [2000,5,5,0], req: ['armory','smith2'], upg: 'armory', txt: 'The Upg. Armory provides Master Swordsmen.' },
  joust:     { name: 'Jousting Arena', cost: [2000,12,0,0], req: ['smith','armory'], dwell: 'cavalry', txt: 'The Jousting Arena provides Cavalry.' },
  joust2:    { name: 'Upg. Jousting Arena', cost: [2000,8,0,0], req: ['joust','smith2'], upg: 'joust', txt: 'The Upg. Jousting Arena provides Champions.' },
  cathedral: { name: 'Cathedral', cost: [2200,10,0,6], req: ['smith','armory'], dwell: 'paladin', txt: 'The Cathedral provides Paladins.' },
  cathedral2:{ name: 'Upg. Cathedral', cost: [2000,5,0,6], req: ['cathedral'], upg: 'cathedral', txt: 'The Upg. Cathedral provides Crusaders.' },
  mage:      { name: 'Mage Guild', cost: [1000,5,5,0], req: [], txt: 'The Mage Guild lets you challenge the elementals. Defeat one and it joins you.' },
  market:    { name: 'Marketplace', cost: [750,5,0,0], req: [], txt: 'The Marketplace pays 10% interest on your unspent gold when a new day starts, up to 1000. You can also trade wood, ore and crystal here.' },
  farm:      { name: 'Farm', cost: [1000,0,0,0], req: ['hut'], txt: 'The Farm adds 8 Peasants to the weekly growth.' },
  statue:    { name: 'Statue', cost: [1250,0,5,0], req: [], txt: 'The Statue earns your castle 250 more gold each day.' },
  lturret:   { name: 'Left Turret', cost: [1500,0,5,0], req: [], txt: 'The Left Turret shoots at enemies near the castle.' },
  rturret:   { name: 'Right Turret', cost: [1500,0,5,0], req: [], txt: 'The Right Turret shoots at enemies near the castle.' },
  moat:      { name: 'Moat', cost: [750,0,0,0], req: [], txt: 'The Moat slows enemies on the last stretch before the gate.' },
  fort:      { name: 'Fortifications', cost: [1500,5,15,0], req: [], txt: 'Fortifications add 60 hit points to the castle and improve daily repairs.' },
  // Necromancer
  excavation:{ name: 'Excavation', cost: [400,0,0,0], req: [], dwell: 'skeleton', txt: 'The Excavation provides Skeletons.' },
  graveyard: { name: 'Graveyard', cost: [1000,0,0,0], req: ['excavation'], dwell: 'zombie', txt: 'The Graveyard provides Zombies.' },
  graveyard2:{ name: 'Upg. Graveyard', cost: [1000,0,0,0], req: ['graveyard'], upg: 'graveyard', txt: 'The Upg. Graveyard provides Mutant Zombies.' },
  pyramid:   { name: 'Pyramid', cost: [1200,0,8,0], req: ['excavation'], dwell: 'mummy', txt: 'The Pyramid provides Mummies.' },
  pyramid2:  { name: 'Upg. Pyramid', cost: [1500,0,5,0], req: ['pyramid'], upg: 'pyramid', txt: 'The Upg. Pyramid provides Royal Mummies.' },
  mansion:   { name: 'Mansion', cost: [2000,10,0,0], req: ['pyramid'], dwell: 'vamp', txt: 'The Mansion provides Vampires.' },
  mansion2:  { name: 'Upg. Mansion', cost: [1800,5,0,0], req: ['mansion'], upg: 'mansion', txt: 'The Upg. Mansion provides Vampire Lords.' },
  mausoleum: { name: 'Mausoleum', cost: [2000,5,0,0], req: ['graveyard','mage'], dwell: 'lich', txt: 'The Mausoleum provides Liches.' },
  mausoleum2:{ name: 'Upg. Mausoleum', cost: [1800,0,5,3], req: ['mausoleum'], upg: 'mausoleum', txt: 'The Upg. Mausoleum provides Power Liches.' },
  laboratory:{ name: 'Laboratory', cost: [3500,8,8,5], req: ['mausoleum'], dwell: 'bone', txt: 'The Laboratory provides Bone Dragons.' },
  skullpile: { name: 'Skull Pile', cost: [1000,0,0,0], req: ['excavation'], txt: 'The Skull Pile adds 8 Skeletons to the weekly growth.' },
  storm:     { name: 'Storm', cost: [1000,0,8,0], req: [], txt: 'The Storm strikes the first flyer on the road with lightning, again and again.' },
};
// What belongs to a castle. The hero decides the castle, so the state needs no extra field. dws: best creatures first.
// air: how much harder the castle itself hits flyers. raise: chance that a killed stack rises as Skeletons on your side.
const COMMON = ['mage','market','well','statue','lturret','rturret','moat'];
const CASTLES = {
  knight: { name: 'Knight', b: [...COMMON, 'hut','archery','archery2','smith','smith2','armory','armory2','joust','joust2','cathedral','cathedral2','farm','tavern','fort'], dws: ['cathedral','joust','armory','smith','archery','hut'],
    army: [['peasant', 12], ['archer', 3]], skip: ['necromancy'], air: 1, raise: 0, flyTxt: 'Only Archers, Rangers, spells, elemental guards and the castle can hit flyers.', noAir: 'You have no Archers posted to hit them!', flyNote: 'Flying: only ranged hits', flyWarn: 'Only ranged can hit them',
    help: 'Get Archers first, then the Mage Guild. Only ranged stacks can hit flyers, and Swordsmen hold enemies on the road.' },
  necromancer: { name: 'Necromancer', b: [...COMMON, 'excavation','graveyard','graveyard2','pyramid','pyramid2','mansion','mansion2','mausoleum','mausoleum2','laboratory','skullpile','storm'], dws: ['laboratory','mausoleum','mansion','pyramid','graveyard','excavation'],
    army: [['skeleton', 12], ['zombie', 4]], skip: ['leadership'], air: 3, raise: .2, flyTxt: 'Only Vampires, Liches, Bone Dragons, spells, elemental guards, the Storm and the castle can hit flyers.', noAir: 'Only the castle, spells and guards can hit them!', flyNote: 'Flying: few can hit it', flyWarn: 'Only Vampires, Liches and Bone Dragons can hit them',
    help: 'Enemies you kill may rise and fight for you, more often with the skill Necromancy. Zombies hold enemies on the road. Your castle handles the first flyers. After that you need Vampires, from the Pyramid and the Mansion, or Liches, from the Graveyard, the Mage Guild and the Mausoleum.' },
};
const castleOf = G => CASTLES[HEROES[G.hid].castle || 'knight'];
const SKILLS = {
  archery:    { name: 'Archery', icon: 2, v: [.1,.25,.5], txt: v => `Creatures that shoot do ${v*100}% more damage.` },
  logistics:  { name: 'Logistics', icon: 3, v: [.2,.4,.6], txt: v => `The hero rides ${v*100}% faster.` },
  leadership: { name: 'Leadership', icon: 7, v: [.08,.16,.24], txt: v => `Stacks have a ${v*100}% chance of good morale and attack again.` },
  luck:       { name: 'Luck', icon: 10, v: [.08,.16,.24], txt: v => `Stacks have a ${v*100}% chance to do double damage.` },
  ballistics: { name: 'Ballistics', icon: 11, v: [.5,1,2], txt: v => `The castle keep and turrets do ${v*100}% more damage.` },
  estates:    { name: 'Estates', icon: 14, v: [100,250,500], txt: v => `The hero brings in ${v} gold each day.` },
  necromancy: { name: 'Necromancy', icon: 13, v: [.1,.2,.3], txt: v => `${Math.round(v*100)}% more of the enemies you kill rise and fight for you.` },
};
const LEVEL_NAME = ['Basic', 'Advanced', 'Expert'], LAST_DAY = 21;
const XP_FOR = l => Math.round(55 * Math.pow(l - 1, 1.55));

const px = t => t * TILE + 16, py = t => t * TILE + 32;
const ROAD_PX = ROAD_PTS.map(p => [px(p[0]), py(p[1])]);
const SEG = []; let ROAD_LEN = 0;
for (let i = 1; i < ROAD_PX.length; i++) { const a = ROAD_PX[i-1], b = ROAD_PX[i], l = Math.hypot(b[0]-a[0], b[1]-a[1]); SEG.push([a, b, l, ROAD_LEN]); ROAD_LEN += l; }
ROAD_LEN -= 14; // enemies stop just short of the gate
function roadAt(d) { let s = SEG[SEG.length-1]; for (const q of SEG) if (d < q[3] + q[2]) { s = q; break; } const t = (d - s[3]) / s[2]; return [s[0][0] + (s[1][0]-s[0][0])*t, s[0][1] + (s[1][1]-s[0][1])*t, s[1][0]-s[0][0]]; }
// Melee stacks stand at one fixed spot on the road beside their post, and hit whatever comes within reach.
const SPOT_D = [160, 320, 460, 530, 864, 676, 784, 988, 1240, 1400, 610, 1564, 1632, 1728];
const SPOTS = SITES.map((p, i) => { const q = roadAt(SPOT_D[i]), dx = px(p[0]) - q[0], dy = py(p[1]) - q[1], l = Math.hypot(dx, dy); return [q[0] + dx / l * 10, q[1] + dy / l * 10]; });
const reachOf = (st, u) => (UNITS[u].range || UNITS[u].reach || UNITS[u].leash) * (1 + st.lvl * TRAIN_RANGE); // pixels, with the post's training
const TRAIN_ROOM = .5, capOf = (st, u) => Math.round(UNITS[u].cap * (1 + st.lvl * TRAIN_ROOM)); // the most creatures a post can hold; training makes room
const baseOf = (st, u) => st.guard || UNITS[u].range ? [st.x, st.y] : SPOTS[st.i]; // the middle of that circle
const hitsAir = st => !!st && !!st.s && (!!st.guard || !!UNITS[st.s.u].range || !!UNITS[st.s.u].fly); // shooters, creatures that fly, elemental guards, spells and the castle reach flyers
const ROAD_TILES = new Set(); for (let i = 1; i < ROAD_PTS.length; i++) { let [x,y] = ROAD_PTS[i-1]; const [X,Y] = ROAD_PTS[i]; ROAD_TILES.add(x+','+y); while (x !== X || y !== Y) { x += Math.sign(X-x); y += Math.sign(Y-y); ROAD_TILES.add(x+','+y); } }
const BLOCKED = new Set();
for (let x = 2; x <= 6; x++) for (let y = 1; y <= 5; y++) if (!(x === 4 && y === 5)) BLOCKED.add(x+','+y);
for (const [k,x,y] of SCENERY) for (const [a,b] of FOOT[k]) BLOCKED.add((x+a)+','+(y+b));
for (const [x,y] of SITES) BLOCKED.add(x+','+y);
const passable = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !BLOCKED.has(x+','+y);

function findPath(from, goal) { // Dijkstra over 8 directions; goal(x,y) says when to stop
  const D = new Map(), prev = new Map(), open = [[0, from[0], from[1]]]; D.set(from[0]+','+from[1], 0);
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [c, x, y] = open.splice(bi, 1)[0], k = x+','+y; if (c > D.get(k)) continue;
    if (goal(x, y)) { const out = []; let q = k; while (prev.has(q)) { out.unshift(q.split(',').map(Number)); q = prev.get(q); } return out; }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy || !passable(x+dx, y+dy)) continue;
      const n = (x+dx)+','+(y+dy), nc = c + (dx && dy ? 1.42 : 1) * (ROAD_TILES.has(n) ? .8 : 1);
      if (nc < (D.has(n) ? D.get(n) : 1e9)) { D.set(n, nc); prev.set(n, k); open.push([nc, x+dx, y+dy]); }
    }
  }
  return null;
}

const HEROES = {
  gallant:  { name: 'Sir Gallant', port: 1, skill: 'leadership', txt: 'Leadership. His stacks sometimes attack again at once.' },
  kilburn:  { name: 'Lord Kilburn', port: 0, skill: 'estates', gold: 1000, txt: 'Estates. 100 more gold a day, and 1000 gold to start.' },
  ector:    { name: 'Ector', port: 2, skill: 'archery', txt: 'Archery. Starts with 8 Archers instead of 3.' },
  gwenneth: { name: 'Gwenneth', port: 3, skill: 'luck', summons: 1, txt: 'Luck. Starts with a second challenge.' },
  sandro:   { castle: 'necromancer', name: 'Sandro', port: 52, skill: 'necromancy', txt: 'Necromancy. More of the enemies you kill rise.' },
  zam:      { castle: 'necromancer', name: 'Zam', port: 47, skill: 'estates', gold: 1000, txt: 'Estates. 100 more gold a day, and 1000 gold to start.' },
  darlana:  { castle: 'necromancer', name: 'Darlana', port: 46, skill: 'luck', summons: 1, txt: 'Luck. Starts with a second challenge.' },
  celia:    { castle: 'necromancer', name: 'Celia', port: 53, skill: 'logistics', txt: 'Logistics. Rides faster.' },
};
function newGame(seed, diff, hid) {
  const G = { v: 9, diff: diff || 'normal', seed: seed >>> 0 || 1, day: 1, t: 0, timer: 70, spawns: [], delayed: [], res: [1500, 10, 10, 0], built: {}, builtToday: false, avail: {}, grow: {}, waves: [], hid: 'gallant', dmgEl: {},
    hp: 100, hpMax: 100, sites: SITES.map((p, i) => ({ i, x: px(p[0]), y: py(p[1]), s: null, lvl: 0, els: [] })), enemies: [], shots: [], loot: [], ev: [], nextId: 1, kills: 0, leaks: 0,
    el: { fire: 0, water: 0, earth: 0, air: 0 }, summons: 1, guards: [], cds: {}, mp: 32, wel: [], final: false, endless: false,
    hero: { x: px(5), y: py(6), tx: 5, ty: 6, path: [], dir: 4, moving: false, army: [null, null, null, null, null], a: 2, d: 2, lvl: 1, xp: 0, skills: {}, pending: null }, keepCd: 0, over: null };
  let bag = []; for (let d = 0; d < 100; d++) { if (!bag.length) bag = [...ELEMENTS]; G.wel.push(bag.splice(Math.floor(rnd(G) * bag.length), 1)[0]); }
  G.hid = HEROES[hid] ? hid : 'gallant'; G.hero.skills[HEROES[G.hid].skill] = 1; castleOf(G).army.forEach(([u, n], i) => { G.hero.army[i] = { u, n }; }); G.res[0] += HEROES[G.hid].gold || 0; G.summons += HEROES[G.hid].summons || 0; if (hid === 'ector') G.hero.army[1].n = 8;
  G.waves = pickWaves(G);
  spawnLoot(G); return G;
}
function rnd(G) { let t = G.seed = (G.seed + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
const week = d => Math.floor((d - 1) / 7) + 1, dow = d => (d - 1) % 7 + 1;
const skillV = (G, k) => { const l = G.hero.skills[k]; return l ? SKILLS[k].v[l-1] : 0; };
const curUnit = (G, dw) => { const b = Object.keys(BUILDINGS).find(k => BUILDINGS[k].upg === dw); const base = BUILDINGS[dw].dwell; return b && G.built[b] && UNITS[base].up ? UNITS[base].up : base; };
const growth = (G, dw) => UNITS[BUILDINGS[dw].dwell].grow + (G.built.well ? 2 : 0) + ((dw === 'hut' && G.built.farm) || (dw === 'excavation' && G.built.skullpile) ? 8 : 0);
const canPay = (G, c) => c.every((v, i) => G.res[i] >= v);
const pay = (G, c) => c.forEach((v, i) => G.res[i] -= v);
const atGate = G => Math.abs(G.hero.tx - GATE[0]) <= 1 && G.hero.ty >= GATE[1] && G.hero.ty <= GATE[1] + 1 && !G.hero.moving;
const nearSite = (G, i) => !G.hero.moving && Math.max(Math.abs(G.hero.tx - SITES[i][0]), Math.abs(G.hero.ty - SITES[i][1])) <= 1;
// Interest from the Marketplace, once, when a new day starts (by the clock or by calling the wave). Like TFT: one clear moment to save for.
const TRADE_BUY = 250, TRADE_SELL = 50; // gold for one wood, ore or crystal at the Marketplace
const INTEREST = .1, INTEREST_MAX = 1000;
const interest = G => G.built.market ? Math.min(INTEREST_MAX, Math.floor(G.res[0] * INTEREST)) : 0;
function income(G) { let tax = 0; for (const s of [...G.sites.map(q => q.s), ...G.hero.army]) if (s && UNITS[s.u].tax) tax += UNITS[s.u].tax * s.n; return { castle: 1000 + (G.built.statue ? 250 : 0), tax, estates: skillV(G, 'estates'), interest: interest(G) }; }

// Overall pace. Raise ATTACK_PACE to make your stacks strike faster, MOVE_PACE to make them run faster.
const ATTACK_PACE = 1.7, MOVE_PACE = 1.45;
const TRAIN = [600, 1200, 2400], TRAIN_SPEED = .25, TRAIN_RANGE = .08; // each level of a post: cost, faster attacks, longer reach
const DIFFS = { easy: { name: 'Easy', hp: .52, spd: .88, gap: 45 }, normal: { name: 'Normal', hp: 1, spd: 1, gap: 32 }, hard: { name: 'Hard', hp: 1.04, spd: 1.05, gap: 24 } };

// ---- elements ----
const ELEMENTS = ['fire', 'water', 'earth', 'air'];
const EL = { fire: { name: 'Fire', beats: 'air', m: 'felem' }, water: { name: 'Water', beats: 'fire', m: 'welem' }, earth: { name: 'Earth', beats: 'water', m: 'eelem' }, air: { name: 'Air', beats: 'earth', m: 'aelem' } };
const STRONG = 1.75, WEAK = .6;
function elFactor(els, foe) { if (!foe || !els.length) return 1; let best = 0; for (const e of els) best = Math.max(best, EL[e].beats === foe ? STRONG : EL[foe].beats === e ? WEAK : 1); return best; }
// What an infused post does with each hit. All numbers are at element level 1; EL_POWER scales them.
const EL_POWER = [0, 1.4, 2, 2.7];
const INFUSE_COST = [500, 1000];
const POWERS = {
  fire:  { name: 'Fire', splash: .6, r: 62, txt: 'Hits explode and burn everything close by.' },
  water: { name: 'Water', slow: .35, slowT: 2, bonus: .1, txt: 'Hits chill the target and slow it down.' },
  earth: { name: 'Earth', vuln: .2, vulnT: 3, bonus: .15, txt: 'Hits crack armor. The target takes more damage from everyone.' },
  air:   { name: 'Air', chain: 2, chainD: .55, txt: 'Lightning jumps from the target to other enemies.' },
  'fire+water': { name: 'Steam', dot: 1.8, slow: .3, slowT: 2.5, txt: 'Scalds: heavy burning damage over time, and a slow.' },
  'fire+earth': { name: 'Meteor', splash: .3, r: 60, nth: 4, mega: 'meteor', megaD: 1.7, megaR: 100, txt: 'Every 4th attack calls down a meteor.' },
  'fire+air': { name: 'Firestorm', splash: .4, r: 72, chain: 3, chainD: .3, txt: 'Explosions and lightning. Clears crowds.' },
  'water+earth': { name: 'Quagmire', slow: .42, slowT: 2.5, vuln: .18, vulnT: 3, r: 78, area: true, bonus: .1, txt: 'Everything near the target sinks: slowed and exposed.' },
  'water+air': { name: 'Blizzard', slow: .3, slowT: 2, nth: 5, mega: 'freeze', megaD: 1.4, megaR: 90, stun: 1.3, txt: 'Every 5th attack freezes a whole group solid.' },
  'earth+air': { name: 'Disruption', vuln: .4, vulnT: 4, strip: true, chain: 2, chainD: .45, txt: "Strips the target's element and exposes it badly." },
};
const powerKey = els => els.length > 1 ? ELEMENTS.filter(e => els.includes(e)).join('+') : els[0];
const powerLvl = (G, els) => els.length ? Math.max(1, Math.min(...els.map(e => G.el[e]))) : 0;
const SPELLS = {
  fireball: { name: 'Fireball', el: 'fire', cd: 5, mp: 9, r: 80, f: .5, txt: 'Burns everything in a circle.' },
  coldring: { name: 'Cold Ring', el: 'water', cd: 8, mp: 9, r: 100, f: .18, stun: 2, txt: 'Freezes everything in a circle.' },
  meteor:   { name: 'Meteor Shower', el: 'earth', cd: 8, mp: 15, r: 110, f: .22, hits: 4, txt: 'Four waves of falling rock over a wide area.' },
  chain:    { name: 'Chain Lightning', el: 'air', cd: 5, mp: 12, r: 40, f: .75, txt: 'Strikes one enemy, then jumps to five more.' },
  arma:     { name: 'Armageddon', el: null, cd: 30, mp: 30, f: .9, txt: 'Hits every enemy on the map. Needs all four elements.' },
};
const SPELL_POWER = 1.2; // hero spells, as a share of what one enemy stack can take
const mpMax = G => 30 + G.hero.lvl * 2;
const spellLvl = (G, k) => SPELLS[k].el ? G.el[SPELLS[k].el] : Math.min(...ELEMENTS.map(e => G.el[e]));

// ---- enemies ----  kind: n stacks, c creatures per stack, spd, gap. Toughness comes from toughOf()
const FOES = {
  goblin: { name: 'Goblin', pl: 'Goblins', n: 1, c: 1.2, spd: 1, gap: 1 },
  orc: { name: 'Orc', pl: 'Orcs', n: 1, c: 1, spd: .95, gap: 1 },
  wolf: { name: 'Wolf', pl: 'Wolves', n: 1.1, c: .6, spd: 1.65, gap: .9, trait: 'Very fast' },
  goblins: { m: 'goblin', name: 'Goblin', pl: 'Goblins', n: 1.9, c: .8, spd: 1.12, gap: .5, trait: 'A swarm of small stacks' },
  ogre: { name: 'Ogre', pl: 'Ogres', n: .7, c: .5, spd: .85, gap: 1.2, trait: 'Slow and very tough' },
  troll: { name: 'Troll', pl: 'Trolls', n: .9, c: .5, spd: 1, gap: 1, regen: .035, trait: 'Regenerates' },
  cyclops: { name: 'Cyclops', pl: 'Cyclopes', boss: 1, c: .15, p: 7.5, spd: .72, escort: 'orc', trait: 'Boss' },
  skeleton: { name: 'Skeleton', pl: 'Skeletons', n: 1.8, c: 1, spd: 1.1, gap: .5, trait: 'A swarm of small stacks' },
  zombie: { name: 'Zombie', pl: 'Zombies', n: .75, c: .8, spd: .75, gap: 1.2, trait: 'Slow and very tough' },
  ghost: { name: 'Ghost', pl: 'Ghosts', n: 1.1, c: .5, spd: 1.45, gap: .9, fly: true, noslow: true, trait: 'Flies fast and cannot be slowed' },
  mummy: { name: 'Mummy', pl: 'Mummies', n: 1, c: .6, spd: .95, gap: 1, curse: true, trait: 'Curses stacks that strike it: they attack slower' },
  vampire: { name: 'Vampire', pl: 'Vampires', n: .95, c: .4, spd: 1.12, gap: 1, fly: true, regen: .03, trait: 'Flies and drains life back' },
  lich: { name: 'Lich', pl: 'Liches', n: .85, c: .35, spd: .95, gap: 1.1, raise: true, trait: 'When it dies, skeletons rise in its place' },
  bonedragon: { name: 'Bone Dragon', pl: 'Bone Dragons', boss: 1, c: .1, p: 8, spd: .8, fly: true, escort: 'mummy', trait: 'Boss. Flies' },
  centaur: { name: 'Centaur', pl: 'Centaurs', n: 1.7, c: 1, spd: 1.25, gap: .5, trait: 'A fast swarm' },
  gargoyle: { name: 'Gargoyle', pl: 'Gargoyles', n: 1.1, c: .7, spd: 1.5, gap: .8, fly: true, trait: 'Flies fast' },
  griffin: { name: 'Griffin', pl: 'Griffins', n: 1, c: .5, spd: 1.1, gap: .9, fly: true, trait: 'Flies' },
  minotaur: { name: 'Minotaur King', pl: 'Minotaur Kings', n: .8, c: .5, spd: .95, gap: 1.1, trait: 'Very tough' },
  hydra: { name: 'Hydra', pl: 'Hydras', n: .7, c: .25, spd: .8, gap: 1.2, regen: .045, trait: 'Tough, and regenerates quickly' },
  reddragon: { name: 'Red Dragon', pl: 'Red Dragons', n: .5, p: .75, c: .12, spd: 1.05, gap: 1.5, fly: true, trait: 'Flies. Few, but huge' },
  blackdragon: { name: 'Black Dragon', pl: 'Black Dragons', boss: 2, c: .1, p: 1.95, spd: .85, fly: true, immune: true, escort: 'minotaur', trait: 'Two bosses. They fly, and your hero\'s spells do nothing' },
  sprite: { name: 'Sprite', pl: 'Sprites', n: 1.1, c: 1.2, spd: 1.1, gap: .9, fly: true, trait: 'Flies' },
  dwarf: { name: 'Dwarf', pl: 'Dwarves', n: .95, c: .9, spd: .85, gap: 1, noslow: true, trait: 'Stubborn: cannot be slowed' },
  elf: { name: 'Grand Elf', pl: 'Grand Elves', n: 1.1, c: .7, spd: 1.6, gap: .9, trait: 'Very fast' },
  sprites: { m: 'sprite', name: 'Sprite', pl: 'Sprites', n: 1.8, c: .9, spd: 1.2, gap: .5, trait: 'A flying swarm' },
  druid: { name: 'Druid', pl: 'Druids', n: .95, c: .5, spd: 1, gap: 1, heal: .022, trait: 'Heals enemies around it' },
  unicorn: { name: 'Unicorn', pl: 'Unicorns', n: .75, c: .4, spd: 1, gap: 1.2, trait: 'Very tough' },
  phoenix: { name: 'Phoenix', pl: 'Phoenixes', boss: 1, c: .1, p: 4.3, spd: .92, fly: true, regen: .006, escort: 'elf', trait: 'Boss. Flies fast and heals itself' },
  halfling: { name: 'Halfling', pl: 'Halflings', n: 1.1, c: 1.2, spd: 1.05, gap: .9 },
  boar: { name: 'Boar', pl: 'Boars', n: 1.1, c: .7, spd: 1.65, gap: .9, trait: 'Very fast' },
  halflings: { m: 'halfling', name: 'Halfling', pl: 'Halflings', n: 1.9, c: .9, spd: 1.15, gap: .5, trait: 'A swarm of small stacks' },
  golem: { name: 'Steel Golem', pl: 'Steel Golems', n: .75, c: .6, spd: .75, gap: 1.2, noslow: true, trait: 'Slow, very tough, cannot be slowed further' },
  roc: { name: 'Roc', pl: 'Rocs', n: 1, c: .5, spd: 1.2, gap: 1, fly: true, trait: 'Flies' },
  mage: { name: 'Archmage', pl: 'Archmagi', n: .85, c: .4, spd: .95, gap: 1.1, shield: .3, trait: 'Shields enemies around it: they take 30% less damage' },
  titan: { name: 'Titan', pl: 'Titans', boss: 1, c: .08, p: 9, spd: .72, escort: 'mage', trait: 'Boss. Enormous' },
  felem: { name: 'Fire Elemental', pl: 'Fire Elementals' }, welem: { name: 'Water Elemental', pl: 'Water Elementals' }, eelem: { name: 'Earth Elemental', pl: 'Earth Elementals' }, aelem: { name: 'Air Elemental', pl: 'Air Elementals' },
};
// The waves of a game, day by day. Each day picks one of its creatures, never the same twice, so games differ.
// They follow the creature levels of HoMM2: level 1 on days 1 to 3, up to level 5 and dragons in week 3. Every 7th day is a boss.
const LEVEL5 = ['troll', 'lich', 'mage', 'unicorn', 'hydra']; // all five come, in any order
const SCHEDULE = [
  ['goblin', 'halfling'], ['skeleton', 'centaur'], ['goblins', 'halflings'], ['orc', 'boar'], ['sprite', 'gargoyle'], ['dwarf', 'zombie'], ['cyclops'],
  ['wolf', 'elf'], ['mummy', 'golem'], ['griffin', 'ghost'], ['druid', 'ogre'], ['vampire', 'roc'], ['minotaur', 'ogre'], ['phoenix', 'bonedragon'],
  LEVEL5, LEVEL5, LEVEL5, LEVEL5, LEVEL5, ['reddragon'], ['titan', 'blackdragon'],
];
const FINAL_BOSS = ['phoenix', 'bonedragon', 'titan', 'blackdragon'], LATE = ['troll', 'lich', 'mage', 'unicorn', 'hydra', 'reddragon', 'vampire', 'roc', 'minotaur'];
function pickWaves(G) { const out = []; for (let d = 1; d <= 140; d++) { const all = d <= LAST_DAY ? SCHEDULE[d - 1] : d % 7 === 0 ? FINAL_BOSS : LATE, used = d <= LAST_DAY ? out : out.slice(-3), free = all.filter(k => !used.some(u => FOES[u].pl === FOES[k].pl)); out.push(pick(G, free.length ? free : all)); } return out; }
const waveId = (G, d) => G.waves[(d - 1) % G.waves.length];
// Health of one stack, compared with the day. Whatever makes a wave harder lowers it, so the days get harder evenly:
// flyers (only ranged can hit them), speed, healing. Slow creatures get more. Bosses and Red Dragons have their own p.
const WAVE = 1.1;
const toughOf = F => F.p || +(WAVE / F.n * Math.pow(F.spd, -.6) * (F.fly ? .55 : 1) * (F.regen ? 1 - F.regen * 7 : 1) * (F.heal ? .7 : 1) * (F.shield ? .8 : 1) * (F.raise ? .65 : 1)).toFixed(2);
const HP0 = 11.5, HPG = 1.2545;
const midHp = d => Math.pow(.97, Math.max(0, d - 12)) * (1 + .3 * Math.max(0, 1 - Math.abs(d - 12) / 5)); // days 8 to 16 are tougher, 30% at day 12, so gold kept for interest is a risk. After that health grows a little slower, like the gold from kills
const baseCount = d => 6 + d * 1.6, basePool = (G, d) => baseCount(d) * HP0 * Math.pow(HPG, d - 1) * midHp(d) * DIFFS[G.diff].hp;
function waveFor(G, d) {
  const id = waveId(G, d), F = FOES[id], D = DIFFS[G.diff], pool = basePool(G, d) * toughOf(F), count = Math.max(1, Math.round(baseCount(d) * F.c));
  return { id, m: F.m || id, name: F.name, pl: F.pl, trait: F.trait, boss: !!F.boss, escort: F.escort || null, el: d < 4 || F.immune ? null : G.wel[d % G.wel.length], el2: d < 9 || F.immune || F.boss ? null : ELEMENTS[(ELEMENTS.indexOf(G.wel[d % G.wel.length]) + 1 + d % 3) % 4], stacks: F.boss || Math.round((6 + d * .75) * F.n), count, hp: Math.max(1, Math.round(pool / count)), def: 1 + Math.floor(d / 3), spd: (52 + d * 1.5) * F.spd * D.spd, gap: F.boss ? 3 : Math.max(.7, 1.7 - d * .04) * F.gap };
}
function spawnLoot(G) {
  const n = 2 + (G.day === 1 ? 1 : 0); for (let i = 0; i < n && G.loot.length < 6; i++) {
    let x, y, tries = 0; do { x = Math.floor(rnd(G) * MW); y = Math.floor(rnd(G) * (MH - 4)) + 1; tries++; } while (tries < 200 && (!passable(x, y) || ROAD_TILES.has(x+','+y) || SITES.some(s => Math.abs(s[0]-x) <= 1 && (s[1] === y || s[1] === y + 1 || s[1] === y - 1)) || !passable(x, y + 1) || G.loot.some(l => l.x === x && l.y === y) || (x === G.hero.tx && y === G.hero.ty) || !findPath([4,6], (a, b) => a === x && b === y)));
    const z = rnd(G), k = G.day === 1 ? i : z < .36 ? 0 : z < .67 ? 1 : z < .88 ? 2 : 3; // more wood than crystal: buildings need 75 wood and only 12 crystal
    G.loot.push({ x, y, k, n: k === 0 ? 200 + Math.floor(rnd(G) * 5) * 50 + G.day * 10 : k === 3 ? 4 + Math.floor(rnd(G) * 4) : 6 + Math.floor(rnd(G) * 4) });
  }
}
function addTo(army, u, n) { const m = army.find(s => s && s.u === u); if (m) { m.n += n; return true; } const f = army.indexOf(null); if (f < 0) return false; army[f] = { u, n }; return true; }

const no = m => ({ ok: false, msg: m }), yes = m => ({ ok: true, msg: m });
function buildStatus(G, k) {
  const b = BUILDINGS[k]; if (G.built[k]) return 'built';
  if (b.req.some(r => !G.built[r])) return 'req'; if (G.builtToday) return 'today'; if (!canPay(G, b.cost)) return 'money'; return 'ok';
}
const GUARD_N = 1, GUARD_G = .12, GUARD_P = 1.065; // guards for each element level: at the start, more with each day, and stronger each day
const GUARD_HOME = { fire: [2, 7], water: [5, 8], earth: [3, 9.3], air: [5.3, 10.3] };
function syncGuards(G) { // one guard stack for each mastered element. It grows with the element and with the days
  G.guards = G.guards || []; for (const k of ELEMENTS) { if (!G.el[k]) continue; const n = Math.max(1, Math.round(G.el[k] * (GUARD_N + G.day * GUARD_G))); let q = G.guards.find(o => o.els[0] === k);
    if (q) { q.s.n = n; continue; } q = { i: 20 + ELEMENTS.indexOf(k), x: px(GUARD_HOME[k][0]), y: py(GUARD_HOME[k][1]), lvl: 0, els: [k], guard: true }; q.s = mkStack(q, EL[k].m, n); q.s.x = px(GATE[0]); q.s.y = py(GATE[1]) - 14; q.s.born = 1.2; G.guards.push(q); }
}
const SUMMON_AT = 150; // elementals appear on the road well inside the map, not at its edge
const trialPool = (G, k) => { const l = G.el[k] + 1, first = ELEMENTS.every(e => !G.el[e]); return basePool(G, Math.max(2, G.day)) * (first ? 1.5 : 1.6 + l * 1.5); };
const ROAD_COVER = {}; function roadCover(st, R) { const [bx, by] = baseOf(st, st.s.u), key = Math.round(bx) + '_' + Math.round(by) + '_' + Math.round(R); if (ROAD_COVER[key] === undefined) { let c = 0; for (let d = 0; d < ROAD_LEN; d += 8) { const p = roadAt(d); if (Math.hypot(p[0] - bx, p[1] - by) <= R) c += 8; } ROAD_COVER[key] = c; } return ROAD_COVER[key]; }
function trialOdds(G, k) { // expected damage on the way to the gate, compared with its health
  let dmg = 0; const def = 1 + Math.floor(G.day / 3), v = 44 * DIFFS[G.diff].spd; for (const st of G.sites) if (st.s) { const u = UNITS[st.s.u], R = reachOf(st, st.s.u), P = st.els.length ? POWERS[powerKey(st.els)] : {}; dmg += st.s.n * (u.lo + u.hi) / 2 * (1 + .1 * Math.max(0, u.a + G.hero.a - def)) * (u.mul || 1) * (u.shots || 1) / u.cd * ATTACK_PACE * (1 + st.lvl * TRAIN_SPEED) * elFactor(st.els, k) * (1 + (P.bonus || 0)) * roadCover(st, R) / v; }
  const q = dmg / trialPool(G, k); return q > 1.7 ? 'Easy' : q > 1 ? 'Fair' : 'Risky';
}
const COMMANDS = {
  ride(G, c) { // c.to: {site}|{gate}|{x,y}
    const h = G.hero, from = h.path.length ? h.path[0] : [h.tx, h.ty]; let goal;
    if (c.site !== undefined) { const [sx, sy] = SITES[c.site]; goal = (x, y) => Math.abs(x-sx) <= 1 && (y === sy || y === sy + 1); } // beside or in front, so the stack does not hide the hero
    else if (c.gate) goal = (x, y) => Math.abs(x - GATE[0]) <= 1 && y === GATE[1] + 1 || (x === GATE[0] && y === GATE[1]);
    else goal = (x, y) => x === c.x && y === c.y;
    const p = findPath(from, goal); if (!p) return no('The hero cannot reach that place.');
    h.path = h.path.length ? [from, ...p] : p; h.then = c.then || null; if (!h.path.length) { h.moving = false; if (h.then) { G.ev.push({ e: 'arrive', then: h.then }); h.then = null; } } else h.moving = true; return yes();
  },
  build(G, c) {
    if (!atGate(G)) return no('The hero must be at the castle.'); if (!castleOf(G).b.includes(c.k)) return no('This castle cannot build that.'); const s = buildStatus(G, c.k);
    if (s === 'built') return no('Already built.'); if (s === 'req') return no('Requires: ' + BUILDINGS[c.k].req.filter(r => !G.built[r]).map(r => BUILDINGS[r].name).join(', ')); if (s === 'today') return no('Only one building can be built each day.'); if (s === 'money') return no('You cannot afford this.');
    const b = BUILDINGS[c.k]; pay(G, b.cost); G.built[c.k] = true; G.builtToday = true;
    if (b.dwell) G.avail[c.k] = growth(G, c.k); if (c.k === 'fort') { G.hpMax += 60; G.hp += 60; } G.ev.push({ e: 'built', k: c.k }); return yes();
  },
  trade(G, c) { // c.k: 1 wood, 2 ore, 3 crystal. c.n above 0 buys, below 0 sells
    if (!atGate(G)) return no('The hero must be at the castle.'); if (!G.built.market) return no('Build the Marketplace first.'); if (![1, 2, 3].includes(c.k) || !Number.isInteger(c.n) || !c.n) return no('Nothing to trade.');
    if (c.n > 0 ? G.res[0] < c.n * TRADE_BUY : G.res[c.k] < -c.n) return no(c.n > 0 ? 'Not enough gold.' : 'You do not have that many.');
    G.res[c.k] += c.n; G.res[0] -= c.n > 0 ? c.n * TRADE_BUY : c.n * TRADE_SELL; G.ev.push({ e: 'trade' }); return yes();
  },
  recruit(G, c) {
    if (!atGate(G)) return no('The hero must be at the castle.'); if (!G.built[c.dw]) return no('Not built yet.');
    const u = curUnit(G, c.dw), n = Math.min(c.n, G.avail[c.dw] || 0); if (n < 1) return no('No creatures are available.'); if (G.res[0] < n * UNITS[u].cost) return no('Not enough gold.');
    if (!addTo(G.hero.army, u, n)) return no('The hero has no free army slot.'); G.res[0] -= n * UNITS[u].cost; G.avail[c.dw] -= n; G.ev.push({ e: 'recruit', u, n }); return yes();
  },
  place(G, c) {
    const st = G.sites[c.site], a = G.hero.army, s = a[c.slot]; if (!nearSite(G, c.site)) return no('The hero must ride to this post first.'); if (!s) return no('That slot is empty.');
    const cap = capOf(st, s.u), want = Math.max(1, Math.min(c.n || s.n, s.n)), same = st.s && st.s.u === s.u, n = Math.min(want, cap - (same ? st.s.n : 0));
    if (n < 1) return no(`This post is full: ${cap} ${UNITS[s.u].pl}. ${st.lvl < 3 ? 'Train it to make room.' : 'Use another post.'}`);
    if (st.s && !same) { if (want < s.n) return no('Swap the whole stack, or empty the post first.'); const old = st.s; if (n < s.n && !a.includes(null) && !a.some(q => q && q.u === old.u)) return no('The hero has no free army slot.'); s.n -= n; if (!s.n) a[c.slot] = null; addTo(a, old.u, old.n); st.s = mkStack(st, s.u, n); }
    else { if (st.s) st.s.n += n; else st.s = mkStack(st, s.u, n); s.n -= n; if (!s.n) a[c.slot] = null; }
    st.s.cd = Math.max(.3, (st.until || 0) - G.t) * ATTACK_PACE; G.ev.push({ e: 'place', u: st.s.u, site: c.site }); if (n < want) G.ev.push({ e: 'full', u: st.s.u, n, left: want - n }); return yes();
  },
  take(G, c) { const st = G.sites[c.site]; if (!nearSite(G, c.site)) return no('The hero must ride to this post first.'); if (!st.s) return no('Nobody is posted here.'); if (!addTo(G.hero.army, st.s.u, st.s.n)) return no('The hero has no free army slot.'); st.s = null; return yes(); },
  upgrade(G, c) { // c.site or c.slot
    const o = c.site !== undefined ? G.sites[c.site].s : G.hero.army[c.slot]; if (!o) return no('Nothing to upgrade.');
    if (c.site !== undefined ? !nearSite(G, c.site) : !atGate(G)) return no('The hero is too far away.');
    const cost = upgradeCost(G, o); if (cost === null) return no('This stack cannot be upgraded yet.'); if (G.res[0] < cost) return no('Not enough gold.');
    G.res[0] -= cost; o.u = UNITS[o.u].up; if (c.slot !== undefined) { const i = G.hero.army.findIndex((s, j) => s && j !== c.slot && s.u === o.u); if (i >= 0) { G.hero.army[i].n += o.n; G.hero.army[c.slot] = null; } }
    G.ev.push({ e: 'upgraded', u: o.u }); return yes();
  },
  recruitAll(G) { // best creatures first, as far as the gold goes
    if (!atGate(G)) return no('The hero must be at the castle.'); let any = 0, why = 'No creatures are available.';
    const mine = new Set([...G.sites.map(q => q.s), ...G.hero.army].filter(Boolean).map(q => UNITS[q.u].dw)), list = [...castleOf(G).dws].sort((a, b) => mine.has(b) - mine.has(a)); // types you already use come first
    for (const dw of list) { if (!G.built[dw]) continue; const n = Math.min(G.avail[dw] || 0, Math.floor(G.res[0] / UNITS[curUnit(G, dw)].cost)); if (n < 1) { if (G.avail[dw]) why = 'Not enough gold.'; continue; } const q = COMMANDS.recruit(G, { dw, n }); if (q.ok) any += n; else why = q.msg; }
    return any ? yes() : no(why);
  },
  summon(G, c) {
    if (!G.built.mage) return no('Build the Mage Guild first.'); if (!G.summons) return no('No challenge left. You get one every 3 days.'); if (G.el[c.k] >= 3) return no('You have already mastered this element.');
    if (G.enemies.some(e => e.trial === c.k && !e.dead)) return no('That elemental is already on the road.');
    const lvl = G.el[c.k] + 1, pool = trialPool(G, c.k); G.summons--; addFoe(G, { m: EL[c.k].m, count: Math.max(1, lvl * 2), hp: Math.round(pool / (lvl * 2)), def: 1 + Math.floor(G.day / 3), spd: 44 * DIFFS[G.diff].spd, el: c.k, boss: true, trial: c.k }, SUMMON_AT); { const e = G.enemies[G.enemies.length - 1]; e.rise = 2; G.ev.push({ e: 'summon', k: c.k, x: e.x, y: e.y }); } return yes();
  },
  infuse(G, c) {
    const st = G.sites[c.site]; if (!nearSite(G, c.site)) return no('The hero must ride to this post first.'); if (!G.el[c.k]) return no('Defeat the ' + EL[c.k].name + ' Elemental first.');
    if (st.els.includes(c.k)) return no('This post already has ' + EL[c.k].name + '.'); if (st.els.length > 1) return no('A post can hold two elements. Clear it first.'); const cost = INFUSE_COST[st.els.length];
    if (G.res[0] < cost) return no('Not enough gold.'); G.res[0] -= cost; st.els.push(c.k); st.hits = 0; G.ev.push({ e: 'infuse', k: c.k, x: st.x, y: st.y }); return yes();
  },
  clear(G, c) { const st = G.sites[c.site]; if (!nearSite(G, c.site)) return no('The hero must ride to this post first.'); if (!st.els.length) return no('Nothing to clear.'); G.res[0] += Math.round((INFUSE_COST[0] + (st.els.length > 1 ? INFUSE_COST[1] : 0)) / 2); st.els = []; return yes(); },
  cast(G, c) {
    const s = SPELLS[c.k], l = spellLvl(G, c.k); if (l < 1) return no(s.el ? `Defeat the ${EL[s.el].name} Elemental to learn this.` : 'Armageddon needs all four elements.'); if (G.cds[c.k] > 0) return no('This spell is not ready.'); if (G.mp < s.mp) return no(`Not enough spell points: ${s.name} needs ${s.mp}.`);
    const dmg = basePool(G, Math.min(Math.max(1, G.day - 1), LAST_DAY)) * SPELL_POWER * s.f * (.75 + l * .35), live = G.enemies.filter(e => !e.dead && e.d > 0); if (!live.length || (s.r && c.k !== 'chain' && !live.some(e => Math.hypot(e.x - c.x, (e.y - c.y) * 1.25) < s.r + 30))) return no('There is nobody to hit there.');
    if (c.k === 'chain') { const t = live.filter(e => !e.immune).sort((a, b) => Math.hypot(a.x - c.x, a.y - 25 - c.y) - Math.hypot(b.x - c.x, b.y - 25 - c.y))[0]; if (!t || Math.hypot(t.x - c.x, t.y - 25 - c.y) > 90) return no('Aim at an enemy.'); chain(G, { x: G.hero.x, y: G.hero.y - 50 }, t, dmg, 5, .75, ['air'], true); }
    else if (c.k === 'arma') { G.ev.push({ e: 'spell', k: 'arma' }); G.delayed.push({ t: .5, all: true, dmg }); }
    else { G.ev.push({ e: 'spell', k: c.k, x: c.x, y: c.y, r: s.r }); for (let i = 0; i < (s.hits || 1); i++) G.delayed.push({ t: .35 + i * .45, x: c.x, y: c.y, r: s.r, dmg, el: s.el, stun: s.stun ? s.stun + l * .4 : 0, spell: true }); }
    G.cds[c.k] = s.cd; G.mp -= s.mp; return yes();
  },
  train(G, c) { // the post itself improves, so the bonus stays when you change its stack
    const st = G.sites[c.site]; if (!nearSite(G, c.site)) return no('The hero must ride to this post first.'); if (st.lvl >= 3) return no('This post is fully trained.');
    if (G.res[0] < TRAIN[st.lvl]) return no('Not enough gold.'); G.res[0] -= TRAIN[st.lvl]; st.lvl++; G.ev.push({ e: 'trained' }); return yes();
  },
  learn(G, c) { const h = G.hero; if (!h.pending || !h.pending.opts.includes(c.k)) return no('Not on offer.'); h.skills[c.k] = (h.skills[c.k] || 0) + 1; h.pending = null; checkLevel(G); return yes(); },
  callWave(G) { if (G.final) return no('The last wave is already here.'); if (G.spawns.length > 2) return no('Wait until the last waves have marched out.'); const bonus = Math.ceil(G.timer * 8), m = Math.min(mpMax(G) - G.mp, G.timer * .3); G.res[0] += bonus; G.mp += Math.max(0, m); launch(G); G.ev.push({ e: 'early', g: bonus }); return yes(); },
  endless(G) { if (G.over !== 'win') return no(); G.over = null; G.final = false; G.endless = true; newDay(G); G.timer = 25; return yes(); },
};
function upgradeCost(G, o) { const u = UNITS[o.u]; if (!u.up) return null; const b = Object.keys(BUILDINGS).find(k => BUILDINGS[k].upg === u.dw); if (!G.built[b]) return null; return Math.round((UNITS[u.up].cost - u.cost) * 2) * o.n; }
function mkStack(st, u, n) { return { u, n, x: st.x, y: st.y, cd: .3, face: 1, act: 'idle', at: 0, target: null, run: 0, extra: 0 }; }
function command(G, c) { if (G.over && c.t !== 'endless') return no('The game is over.'); return COMMANDS[c.t](G, c); }

function checkLevel(G) {
  const h = G.hero; if (h.pending || h.xp < XP_FOR(h.lvl + 1)) return;
  h.lvl++; const stat = rnd(G) < .5 ? 'a' : 'd'; h[stat]++;
  const can = Object.keys(SKILLS).filter(k => (h.skills[k] || 0) < 3 && !castleOf(G).skip.includes(k)), opts = []; while (opts.length < 2 && can.length) opts.push(can.splice(Math.floor(rnd(G) * can.length), 1)[0]);
  if (opts.length) h.pending = { stat, opts, lvl: h.lvl }; G.ev.push({ e: 'level' });
}
function addFoe(G, w, d, pool) {
  const p = roadAt(d || 0), F = FOES[w.m] || {}; G.enemies.push({ id: G.nextId++, m: w.m, el: w.el || null, boss: !!w.boss, trial: w.trial || null, immune: !!F.immune || !!w.immune, d: d || 0, x: p[0], y: p[1], face: -1, n: w.count, n0: w.count, hp: w.hp, pool: pool || w.count * w.hp, max: w.count * w.hp, def: w.def, spd: w.spd * (.95 + rnd(G) * .1), slow: 0, slowT: 0, stunT: 0, stunR: 0, vuln: 0, vulnT: 0, dot: 0, dotT: 0, cd: .6, hitT: 0, act: 'walk', at: rnd(G) * 3, fly: !!F.fly, regen: F.regen || 0, noslow: !!F.noslow, curse: !!F.curse, raise: !!F.raise, heal: F.heal || 0, shield: F.shield || 0 });
}
const killGold = (G, boss) => Math.round(40 * Math.pow(1.12, Math.min(G.day, 10) - 1) * Math.pow(1.08, Math.max(0, G.day - 10)) * (boss ? 8 : 1)); // for a whole stack
// Necromancer: some killed stacks get up on the spot and fight on your side for a few seconds. They need no orders and no post.
const FEED_T = 4, RISE_T = 6, RISE_D = .08, RISE_R = 80; // Vampires: seconds of blood rush. Risen: seconds, damage of a hit as a share of what one enemy stack can take, reach
function rise(G, e) { const p = castleOf(G).raise; if (!p || rnd(G) >= p + skillV(G, 'necromancy')) return; (G.risen = G.risen || []).push({ x: e.x + (e.id % 3 - 1) * 9, y: e.y + (e.id % 2 ? 7 : -7), t: RISE_T, cd: 1, at: 0, hitAt: 9, face: -e.face || 1 }); G.ev.push({ e: 'rise', x: e.x, y: e.y }); }
function stepRisen(G, live, dt) {
  for (const q of G.risen) { q.t -= dt; q.at += dt; q.hitAt += dt; if ((q.cd -= dt) > 0) continue; const t = live.filter(e => !e.dead && !e.fly && Math.hypot(e.x - q.x, e.y - q.y) < RISE_R).sort((a, b) => b.d - a.d)[0]; if (!t) { q.cd = .2; continue; }
    q.cd = 1; q.hitAt = 0; q.face = t.x < q.x ? -1 : 1; chill(t, .5, 1); const had = t.pool; hurt(G, t, basePool(G, Math.min(G.day, LAST_DAY)) * RISE_D); G.riseDone = (G.riseDone || 0) + (had - t.pool) / basePool(G, G.day); G.ev.push({ e: 'strike', u: 'skeleton', x: q.x, y: q.y }); }
  G.risen = G.risen.filter(q => q.t > 0);
}
const STORM_D = 18, STORM_CD = 1.5; // the Storm: damage on day 1 (it grows like the castle) and seconds between strikes
function hurt(G, e, dmg, quiet) { // returns true if it died
  if (e.dead) return true; if (e.vulnT > 0) dmg *= 1 + e.vuln; if (G.shields && G.enemies.some(q => q.shield && q !== e && !q.dead && Math.hypot(q.x - e.x, q.y - e.y) < 95)) dmg *= .7; dmg = Math.min(dmg, e.pool); e.pool -= dmg; if (G.src) { G.src.done = (G.src.done || 0) + dmg / basePool(G, G.day); } G.hero.xp += dmg / basePool(G, G.day) * (e.trial ? 5 : 9); const n = Math.ceil(e.pool / e.hp - 1e-6), lost = e.n - n; e.n = n; e.sinceHit = 0;
  if (!quiet) { e.hitT = .25; G.ev.push({ e: 'hit', m: e.m, x: e.x, y: e.y, lost, id: e.id }); }
  if (e.pool <= 1e-6) {
    e.dead = true; e.deadT = 0; const g = killGold(G, e.boss); if (!e.risen) G.res[0] += g; G.kills += e.n0; G.ev.push({ e: 'die', m: e.m, x: e.x, y: e.y, g: e.risen ? 0 : g, boss: e.boss });
    if (e.raise) { addFoe(G, { m: 'skeleton', count: Math.max(1, Math.round(baseCount(G.day) * .8)), hp: Math.max(1, Math.round(e.max * .4 / (baseCount(G.day) * .8))), def: e.def, spd: e.spd * 1.1, el: e.el }, Math.min(e.d, ROAD_LEN - 1)); G.enemies[G.enemies.length - 1].risen = true; G.ev.push({ e: 'raise', x: e.x, y: e.y }); }
    if (G.src && G.src.s && UNITS[G.src.s.u].feed) { const v = G.src.s, u = UNITS[v.u]; v.fedT = FEED_T; const up = u.drain && G.hp < G.hpMax ? u.drain : 0; G.hp = Math.min(G.hpMax, G.hp + up); let born = 0; if (u.brood && v.n < capOf(G.src, v.u) && (v.prey = (v.prey || 0) + 1) >= u.brood) { v.prey = 0; v.n++; born = 1; } G.ev.push({ e: 'feed', x: v.x, y: v.y, up, born }); }
    if (!e.trial && !e.boss && !e.risen) rise(G, e);
    if (e.trial) { G.el[e.trial] = Math.min(3, G.el[e.trial] + 1); syncGuards(G); G.ev.push({ e: 'mastered', k: e.trial, lvl: G.el[e.trial] }); }
  }
  checkLevel(G); return e.dead;
}
function chain(G, from, t, dmg, jumps, keep, els, spell, ground) { const pts = [[from.x, from.y]], seen = new Set(); let e = t; while (e) { seen.add(e.id); pts.push([e.x, e.y - 30]); if (!spell || !e.immune) hurt(G, e, dmg * elFactor(els, e.el) * (spell && e.boss ? .5 : 1)); dmg *= keep; if (jumps-- <= 0) break; const c = e; e = G.enemies.filter(q => !q.dead && !seen.has(q.id) && !(ground && q.fly) && Math.hypot(q.x - c.x, q.y - c.y) < 125).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; } G.ev.push({ e: 'chain', pts, spell: !!spell }); }
function chill(e, slow, T) { if (e.noslow || e.immune) return; slow = Math.min(.75, slow) * (e.boss ? .5 : 1); if (e.slowT <= 0 || slow >= e.slow) { e.slow = slow; e.slowT = T; } }
function stun(e, T) { if (e.immune || e.stunT > 0 || e.stunR > 0) return; e.stunT = T * (e.boss ? .35 : 1); e.stunR = e.stunT + 4; } // cannot be frozen again for 4 seconds
function expose(e, v, T) { const cur = e.vulnT > 0 ? e.vuln : 0; if (v >= cur) { e.vuln = v; e.vulnT = T; } }
// One hit from a posted stack, with whatever elements its post holds.
function land(G, st, e, dmg, sub) { G.src = st; land2(G, st, e, dmg, sub); G.src = null; }
function land2(G, st, e, dmg, sub) {
  const els = st ? st.els : []; if (!els.length) { hurt(G, e, dmg); return; }
  const P = POWERS[powerKey(els)], k = EL_POWER[powerLvl(G, els)]; const f0 = elFactor(els, e.el); dmg *= f0 * (1 + (P.bonus || 0) * k); const air = !st || hitsAir(st), near = R => G.enemies.filter(q => q !== e && !q.dead && (air || !q.fly) && Math.hypot(q.x - e.x, q.y - e.y) < R);
  if (P.area) for (const q of [e, ...near(P.r)]) { chill(q, P.slow * (.7 + .3 * k), P.slowT); expose(q, P.vuln * k, P.vulnT); }
  else { if (P.slow) chill(e, P.slow * (.7 + .3 * k), P.slowT); if (P.vuln) expose(e, P.vuln * k, P.vulnT); }
  if (P.strip && !e.boss) e.el = null; if (P.dot) { e.dot = Math.max(e.dotT > 0 ? e.dot : 0, dmg * P.dot * k / 3); e.dotT = 3; e.dotBy = st.i; }
  const now = !st.fxT || G.t - st.fxT > .12; if (now) { st.fxT = G.t; G.ev.push({ e: 'elhit', k: powerKey(els), x: e.x, y: e.y, r: P.r || 0 }); }
  if (P.nth && !sub) { st.hits = (st.hits || 0) + 1; if (st.hits >= P.nth) { st.hits = 0; G.ev.push({ e: 'spell', k: P.mega, x: e.x, y: e.y, r: P.megaR, small: true }); G.delayed.push({ site: st.i, ground: !air, t: .3, x: e.x, y: e.y, r: P.megaR, dmg: dmg / f0 * P.megaD * (.6 + .4 * k), els, stun: (P.stun || 0) * (.7 + .3 * k) }); } }
  if (P.splash) for (const q of near(P.r)) hurt(G, q, dmg * P.splash * (.7 + .3 * k) * elFactor(els, q.el) / f0, true);
  hurt(G, e, dmg); if (P.chain && now) { const n = near(125).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (n) chain(G, { x: e.x, y: e.y - 30 }, n, dmg / f0 * P.chainD * (.7 + .3 * k), P.chain + powerLvl(G, els) - 2, .8, els, false, !air); }
}
function damage(G, s, e, mul) {
  const u = UNITS[s.u], h = G.hero, close = Math.hypot(h.x - s.x, h.y - s.y) < 160, atk = u.a + h.a * (close ? 1.5 : 1), diff = atk - e.def;
  let d = s.n * (u.lo + rnd(G) * (u.hi - u.lo)) * (diff >= 0 ? 1 + Math.min(.1 * diff, 3) : Math.max(.2, 1 + .05 * diff)) * (u.mul || 1) * (mul || 1);
  if (!u.cap) d *= Math.pow(GUARD_P, G.day); if (u.range) d *= (1 + skillV(G, 'archery')) * (e.fly && u.air ? u.air : 1); if (rnd(G) < skillV(G, 'luck')) { d *= 2; G.ev.push({ e: 'luck', x: s.x, y: s.y }); } return d * (1 + h.d * .02);
}
// Swordsmen stop ground stacks that walk into them. Each stack is stopped once per post, then pushes past.
function blocked(G, e, dt) {
  if (e.hold > 0) { const st = G.sites[e.heldBy], u = st.s && UNITS[st.s.u]; e.hold -= dt; if (e.hold > 0 && u && u.block) return true; e.hold = 0; e.heldBy = null; return false; }
  if (e.fly || e.boss || e.d >= ROAD_LEN) return false;
  for (const st of G.sites) { const u = st.s && UNITS[st.s.u]; if (!u || !u.block || (e.past || []).includes(st.i)) continue; const gap = SPOT_D[st.i] - e.d; if (gap > 24 || gap < 0 || st.s.act === 'walk') continue;
    if (G.enemies.filter(q => !q.dead && q.hold > 0 && q.heldBy === st.i).length >= u.block) continue; e.past = [...(e.past || []), st.i]; e.hold = u.hold; e.heldBy = st.i; e.at = 0; return true; }
  return false;
}
const CASTLE_G = 1.14; // the keep and turrets grow with the days, nearly as fast as the enemies
const STEP = 1 / 30;
function step(G) {
  if (G.over) return; const dt = STEP; G.t += dt; const h = G.hero;
  // hero
  if (h.path.length) {
    const [tx, ty] = h.path[0], X = px(tx), Y = py(ty), dx = X - h.x, dy = Y - h.y, l = Math.hypot(dx, dy), v = 190 * (1 + skillV(G, 'logistics')) * dt;
    if (l > .5) h.dir = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
    if (l <= v) { h.x = X; h.y = Y; h.tx = tx; h.ty = ty; h.path.shift(); let i; while ((i = G.loot.findIndex(o => Math.abs(o.x - tx) <= 1 && Math.abs(o.y - ty) <= 1)) >= 0) { const o = G.loot.splice(i, 1)[0]; G.res[o.k] += o.n; G.ev.push({ e: 'loot', ...o }); }
      if (!h.path.length) { h.moving = false; if (h.then) { G.ev.push({ e: 'arrive', then: h.then }); h.then = null; } } }
    else { h.x += dx / l * v; h.y += dy / l * v; }
  }
  // clock and enemies
  G.mp = Math.min(mpMax(G), G.mp + dt * .3);
  for (const k in G.cds) if (G.cds[k] > 0) G.cds[k] -= dt;
  if (!G.final && (G.timer -= dt) <= 0) launch(G);
  for (const s of G.spawns) if (s.left > 0 && (s.cd -= dt) <= 0) { s.left--; s.cd = s.gap; addFoe(G, s.el2 && s.left % 2 ? { ...s, el: s.el2 } : s); }
  G.spawns = G.spawns.filter(s => s.left > 0);
  for (const q of G.delayed) { q.t -= dt; if (q.t > 0) continue; q.done = true; G.src = q.site !== undefined ? G.sites[q.site] : null; for (const e of [...G.enemies]) { if (e.dead || e.d <= 0 || (e.immune && !q.els) || (q.ground && e.fly)) continue; if (!q.all && Math.hypot(e.x - q.x, (e.y - q.y) * 1.25) > q.r + (e.boss ? 14 : 0)) continue; if (q.stun) stun(e, q.stun); hurt(G, e, q.dmg * elFactor(q.els || (q.el ? [q.el] : []), e.el) * (!q.els && e.boss ? .5 : 1)); } }
  G.src = null; G.delayed = G.delayed.filter(q => !q.done);
  G.shields = G.enemies.some(e => e.shield && !e.dead);
  for (const e of [...G.enemies]) {
    if (e.stunR > 0) e.stunR -= dt; if (e.hitT > 0) e.hitT -= dt; if (e.dead) { e.deadT += dt; continue; } if (e.stunT > 0) { e.stunT -= dt; } else e.at += dt;
    e.sinceHit = (e.sinceHit || 0) + dt; if (e.slowT > 0) e.slowT -= dt; if (e.vulnT > 0) e.vulnT -= dt; if (e.dotT > 0) { e.dotT -= dt; G.src = G.sites[e.dotBy] || null; const gone = hurt(G, e, e.dot * dt, true); G.src = null; if (gone) continue; }
    if (e.heal && (e.healT = (e.healT || 0) + dt) > .5) { e.healT = 0; for (const q of G.enemies) if (!q.dead && q !== e && !q.boss && q.pool < q.max && Math.hypot(q.x - e.x, q.y - e.y) < 95) { q.pool = Math.min(q.max, q.pool + q.max * e.heal * .5); q.n = Math.ceil(q.pool / q.hp - 1e-6); } }
    if (e.regen && e.pool < e.max) { e.pool = Math.min(e.max, e.pool + e.max * e.regen * dt); e.n = Math.ceil(e.pool / e.hp - 1e-6); }
    if (e.rise > 0) { e.rise -= dt; continue; } if (e.stunT > 0) continue;
    if (blocked(G, e, dt)) continue;
    if (e.d < ROAD_LEN) { const moat = G.built.moat && !e.fly && e.d > ROAD_LEN - 190 ? .5 : 1; e.d += e.spd * dt * moat * (e.slowT > 0 ? 1 - e.slow : 1); const p = roadAt(Math.min(e.d, ROAD_LEN)); e.x = p[0]; e.y = p[1]; if (Math.abs(p[2]) > 1) e.face = Math.sign(p[2]); }
    else {
      if (e.act !== 'siege') { e.act = 'siege'; e.at = 9; G.leaks++; const used = new Set(G.enemies.filter(q => q.slot !== undefined && !q.dead).map(q => q.slot)); let s = 0; while (used.has(s)) s++; e.slot = s; const row = Math.floor(s / 5) % 5, col = [0, -1, 1, -2, 2][s % 5]; e.gx = px(4) + col * 34; e.gy = py(5) + 2 + row * 24 + Math.abs(col) * 4; }
      { const dx = e.gx - e.x, dy = e.gy - e.y, l = Math.hypot(dx, dy); if (l > 1) { const v = Math.min(l, e.spd * dt); e.x += dx / l * v; e.y += dy / l * v; e.d += v; e.walk = true; if (Math.abs(dx) > 2) e.face = Math.sign(dx); continue; } if (e.walk) { e.walk = false; e.at = 9; e.face = e.gx > px(4) + 5 ? -1 : 1; } }
      if ((e.cd -= dt) <= 0) {
        e.at = 0; if (e.trial) { G.hp -= 20; e.dead = true; e.deadT = 9; G.summons++; G.ev.push({ e: 'trialLost', k: e.trial, x: e.x, y: e.y }); } else { e.cd = 1.4; G.hp -= Math.max(1, Math.ceil((e.boss ? 10 : 3.4) * e.pool / e.max)); G.ev.push({ e: 'siege', m: e.m, x: e.x, y: e.y }); }
        if (G.hp <= 0) { G.hp = 0; G.over = 'lose'; G.ev.push({ e: 'lose' }); return; }
      }
    }
  }
  G.enemies = G.enemies.filter(e => !e.dead || e.deadT < 1.6);
  const live = G.enemies.filter(e => !e.dead && e.d > 6);
  // castle keep and turrets
  if (live.length && (G.keepCd -= dt) <= 0) {
    const kx = px(4), ky = py(3), t = live.filter(e => Math.hypot(e.x - kx, e.y - ky) < 260).sort((a, b) => b.d - a.d)[0];
    if (t) { const guns = 1 + (G.built.lturret ? 1 : 0) + (G.built.rturret ? 1 : 0); for (let i = 0; i < guns; i++) G.shots.push({ k: 'keep', x: kx + [0, -58, 58][i], y: ky - 40, t: t.id, dmg: (i ? 26 : 7) * Math.pow(CASTLE_G, G.day - 1) * (1 + skillV(G, 'ballistics')) * (t.fly ? castleOf(G).air : 1), tx: t.x, ty: t.y }); G.keepCd = 1.1; G.ev.push({ e: 'keepshot' }); } else G.keepCd = .2;
  }
  if (G.built.storm && (G.stormCd = (G.stormCd || 0) - dt) <= 0) { const t = live.filter(e => e.fly && !e.dead).sort((a, b) => b.d - a.d)[0]; G.stormCd = t ? STORM_CD : .2; if (t) { G.ev.push({ e: 'storm', x: t.x, y: t.y }); hurt(G, t, STORM_D * Math.pow(CASTLE_G, G.day - 1)); } }
  if (G.risen && G.risen.length) stepRisen(G, live, dt);
  const crowd = new Map(), posted = [...G.sites, ...(G.guards || [])]; for (const st of posted) if (st.s && !UNITS[st.s.u].range && st.s.target) crowd.set(st.s.target, (crowd.get(st.s.target) || 0) + 1);
  // stacks
  for (const st of posted) {
    const s = st.s; if (!s) continue; const u = UNITS[s.u]; s.at += dt; if (s.born > 0) s.born -= dt; if (s.actT > 0) s.actT -= dt;
    let haste = 1; for (const o of G.sites) if (o.s && o !== st && UNITS[o.s.u].aura && Math.hypot(o.x - st.x, o.y - st.y) < 150) haste = Math.max(haste, 1 + UNITS[o.s.u].aura); if (s.fedT > 0) { s.fedT -= dt; haste *= 1 + (u.feed || 0); }
    if (s.curseT > 0) s.curseT -= dt; s.cd -= dt * haste * (s.curseT > 0 ? .6 : 1) * ATTACK_PACE * (1 + st.lvl * TRAIN_SPEED);
    if (s.queue) { s.queue.t -= dt; if (s.queue.t <= 0) { const q = s.queue; s.queue = null; strike(G, s, u, q, st); } continue; }
    const R = reachOf(st, s.u), [bx, by] = baseOf(st, s.u), air = hitsAir(st);
    let t = live.find(e => e.id === s.target && !e.dead && Math.hypot(e.x - bx, e.y - by) <= R + 12);
    if (!t) { let best = -1; for (const e of live) { if (e.dead || (e.fly && !air)) continue; const r = Math.hypot(e.x - bx, e.y - by); if (r > R) continue; const v = e.d - (u.range ? 0 : (crowd.get(e.id) || 0) * (e.boss ? 40 : 130)) + 1e4 + (u.air && e.fly ? 5e3 : 0); if (v > best) { best = v; t = e; } } if (t && !u.range) crowd.set(t.id, (crowd.get(t.id) || 0) + 1); s.target = t ? t.id : null; }
    if (u.range) { if (t) { s.face = t.x < s.x ? -1 : 1; if (s.cd <= 0) attack(G, s, u, t, haste * (1 + st.lvl * TRAIN_SPEED), st); } if (!(s.actT > 0)) s.act = 'idle'; continue; }
    if (s.actT > 0) continue;
    if (!st.guard) { // walk to the spot once, then stand and fight there
      const dx = bx - s.x, dy = by - s.y, l = Math.hypot(dx, dy);
      if (l > 1) { const v = Math.min(l, u.spd * MOVE_PACE * dt); s.x += dx / l * v; s.y += dy / l * v; if (Math.abs(dx) > 3) s.face = Math.sign(dx); s.act = 'walk'; continue; }
      s.act = 'idle'; if (t) { s.face = t.x < s.x ? -1 : 1; if (s.cd <= 0) attack(G, s, u, t, haste * (1 + st.lvl * TRAIN_SPEED), st); } continue;
    }
    let gx = st.x, gy = st.y; if (t) { if (s.sideOf !== t.id) { s.sideOf = t.id; s.side = s.x < t.x ? -1 : 1; } const side = s.side; gx = t.x + side * ((u.charge !== undefined ? 46 : 34) + (st.i % 2) * 7); gy = t.y + [-13, 0, 13, -7, 7][st.i % 5]; }
    const dx = gx - s.x, dy = gy - s.y, l = Math.hypot(dx, dy);
    const reach = u.charge !== undefined ? 70 : 54;
    if (t && Math.abs(t.x - s.x) < reach && Math.abs(t.y - s.y) < 24) { // in reach: strike when ready, otherwise keep pace without shuffling
      if (s.cd <= 0) { s.face = t.x < s.x ? -1 : 1; s.follow = false; attack(G, s, u, t, haste * (1 + st.lvl * TRAIN_SPEED), st); }
      else { if (l > 20) s.follow = true; else if (l < 4) s.follow = false; if (s.follow) { const v = Math.min(l, u.spd * MOVE_PACE * dt * .8); s.x += dx / l * v; s.y += dy / l * v; s.act = 'walk'; s.face = Math.abs(dx) > 6 ? Math.sign(dx) : t.x < s.x ? -1 : 1; } else { s.act = 'idle'; s.face = t.x < s.x ? -1 : 1; } }
    }
    else if (l > 2) { const v = Math.min(l, u.spd * MOVE_PACE * dt); s.x += dx / l * v; s.y += dy / l * v; s.run += v; if (Math.abs(dx) > 3) s.face = Math.sign(dx); s.act = 'walk'; }
    else { s.act = 'idle'; s.run = 0; s.face = 1; }
  }
  // projectiles
  for (const b of G.shots) {
    const e = G.enemies.find(q => q.id === b.t && !q.dead); if (e) { b.tx = e.x; b.ty = e.y - 28; } const dx = b.tx - b.x, dy = b.ty - b.y, l = Math.hypot(dx, dy), v = 620 * dt; b.ang = Math.atan2(dy, dx);
    if (l <= v) { b.done = true; if (e) { if (b.cloud) cloud(G, b, e); if (b.site !== undefined) land(G, G.sites[b.site], e, b.dmg); else hurt(G, e, b.dmg); } } else { b.x += dx / l * v; b.y += dy / l * v; }
  }
  G.shots = G.shots.filter(b => !b.done);
  if (G.final && !G.spawns.length && !G.enemies.some(e => !e.dead) && !G.over) { G.over = 'win'; G.ev.push({ e: 'win' }); }
}
function cloud(G, b, e) { // the death cloud of a Lich: everything close to the target gets a part of the damage
  G.src = G.sites[b.site]; for (const q of G.enemies) if (q !== e && !q.dead && q.d > 0 && Math.hypot(q.x - e.x, q.y - e.y) < 62) hurt(G, q, b.dmg * b.cloud * elFactor(G.src.els, q.el), true); G.src = null; G.ev.push({ e: 'cloud', x: e.x, y: e.y });
}
function attack(G, s, u, t, sp, st) { const q = s.q = Math.min(1, u.cd / (ATTACK_PACE * sp) / (.67 + .24 * ((u.shots || 1) - 1))); s.act = 'attack'; s.at = 0; s.actT = .45 * q; s.cd = u.cd; st.until = G.t + u.cd / (ATTACK_PACE * sp); const vert = t.y - s.y; s.aim = u.range ? (vert < -60 ? 0 : vert > 60 ? 2 : 1) : 1; s.queue = { t: .22 * q, id: t.id, left: (u.shots || 1) - 1, charge: u.charge && s.hitId !== t.id ? 1 + u.charge : 1 }; s.hitId = t.id; s.run = 0; }
function strike(G, s, u, q, st) {
  const t = G.enemies.find(e => e.id === q.id && !e.dead);
  if (t) {
    G.ev.push({ e: u.range ? 'shoot' : 'strike', u: s.u, x: s.x, y: s.y });
    if (u.range) G.shots.push({ k: u.cloud ? 'lich' : 'arrow', cloud: u.cloud, x: s.x + s.face * [18, 26, 18][s.aim], y: s.y - [58, 46, 24][s.aim], t: t.id, site: st.i, v: Math.min(5, 1 + Math.floor(s.n / 5)), dmg: damage(G, s, t), tx: t.x, ty: t.y - 28 });
    else { let left = u.pierce || 1; for (const e of [t, ...G.enemies.filter(e => e !== t && !e.dead && (hitsAir(st) || !e.fly) && Math.hypot(e.x - t.x, e.y - t.y) < 60)]) { if (!left--) break; if (u.slow) chill(e, u.slow, 1.6); if (u.curse) expose(e, u.curse, 2.5); if (e.curse && !u.aura) s.curseT = 2; land(G, st, e, damage(G, s, e, q.charge), e !== t); } }
  }
  if (q.left > 0) { s.queue = { ...q, left: q.left - 1, t: .24 * (s.q || 1), charge: 1 }; s.actT = .45 * (s.q || 1); s.at = 0; }
  else if (t && !q.bonus && rnd(G) < skillV(G, 'leadership') + (G.built.tavern ? .08 : 0)) { s.queue = { ...q, t: .26, charge: 1, bonus: true }; s.actT = .5; s.at = 0; G.ev.push({ e: 'morale', x: s.x, y: s.y }); }
}
function launch(G) { // the timer ran out or the player called the wave: it marches, and the next day begins at once
  const w = waveFor(G, G.day); G.spawns.push({ ...w, left: w.stacks, cd: .4 });
  if (w.escort) { const F = FOES[w.escort]; G.spawns.push({ ...w, m: w.escort, boss: false, count: Math.round(baseCount(G.day) * F.c), hp: Math.max(1, Math.round(basePool(G, G.day) * toughOf(F) * .75 / (baseCount(G.day) * F.c))), spd: (52 + G.day * 1.5) * F.spd * DIFFS[G.diff].spd, left: Math.round((6 + G.day * .75) * F.n * .7), gap: Math.max(.7, 1.6 - G.day * .04) * F.gap, cd: 2 }); }
  G.ev.push({ e: 'wave', w }); if (G.day >= LAST_DAY && !G.endless) { G.final = true; G.timer = 0; return; }
  const len = Math.max(...G.spawns.map(s => s.left * s.gap)); newDay(G); G.timer = len + DIFFS[G.diff].gap * (G.day <= 8 && G.diff !== 'hard' ? .65 : 1);
}
function newDay(G) {
  G.day++; syncGuards(G); G.builtToday = false; const inc = income(G); G.res[0] += inc.castle + inc.tax + inc.estates + inc.interest; G.hp = Math.min(G.hpMax, G.hp + (G.built.fort ? 8 : 4)); G.mp = Math.min(mpMax(G), G.mp + 8); if (G.day % 3 === 0) G.summons++;
  const nw = dow(G.day) === 1; if (nw) for (const k in BUILDINGS) if (BUILDINGS[k].dwell && G.built[k]) G.avail[k] = (G.avail[k] || 0) + growth(G, k);
  if (!nw) for (const k in BUILDINGS) if (BUILDINGS[k].dwell && G.built[k]) { G.grow[k] = (G.grow[k] || 0) + growth(G, k) / 5; const a = Math.floor(G.grow[k]); G.grow[k] -= a; G.avail[k] = (G.avail[k] || 0) + a; }
  spawnLoot(G); G.ev.push({ e: nw ? 'week' : 'day', inc });
}
if (typeof module !== 'undefined') module.exports = { newGame, command, step, buildStatus, UNITS, BUILDINGS, SITES, SKILLS, ROAD_TILES, ROAD_PTS, passable, findPath, waveFor, syncGuards, curUnit, capOf, reachOf, hitsAir, SPOTS, growth, upgradeCost, atGate, nearSite, roadAt, ROAD_LEN, LAST_DAY, DIFFS, TRAIN, ELEMENTS, EL, POWERS, SPELLS, spellLvl, mpMax, INFUSE_COST, elFactor, FOES, SCHEDULE, toughOf, HEROES, trialOdds, launch, newDay, interest, TRADE_BUY, TRADE_SELL, CASTLES, castleOf };

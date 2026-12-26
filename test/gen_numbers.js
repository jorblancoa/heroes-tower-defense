// Writes docs/numbers.md from the real rules. Run after changing numbers: node test/gen_numbers.js
const S = require('../src/sim.js'), fs = require('fs'), path = require('path');
const o = ['# Numbers', '', 'Generated from `src/sim.js` by `node test/gen_numbers.js`. Do not edit by hand.', ''];
const table = (h, rows) => { o.push('| ' + h.join(' | ') + ' |', '|' + h.map(() => '---').join('|') + '|'); for (const r of rows) o.push('| ' + r.map(x => x === undefined || x === null ? '' : String(x)).join(' | ') + ' |'); o.push(''); };
o.push('## Creatures', '`cd` is seconds between attacks before pace and training. `reach` is arrow range from the post, or how far melee hits from its spot on the road. `most per post` is without training; each level adds half. `ap` arrows ignore armor.', '');
table(['id', 'attack', 'defense', 'damage', 'gold', 'weekly growth', 'dwelling', 'reach', 'most per post', 'speed', 'cd', 'special'], Object.entries(S.UNITS).map(([k, u]) => [k, u.a, u.d, u.lo + '-' + u.hi, u.cost, u.grow, u.dw, u.range ? u.range + ' (arrows)' : u.reach || u.leash, u.cap, u.spd, u.cd, ['mul', 'ap', 'air', 'block', 'hold', 'shots', 'pierce', 'slow', 'charge', 'aura', 'tax'].filter(q => u[q]).map(q => q + ' ' + u[q]).join(', ')]));
o.push('## Buildings', 'Cost is gold/wood/ore/crystal.', ''); table(['id', 'name', 'cost', 'requires'], Object.entries(S.BUILDINGS).map(([k, b]) => [k, b.name, b.cost.join('/'), b.req.join(', ')]));
o.push('## Element powers', 'At element level 1.', ''); table(['elements', 'name', 'values', 'text'], Object.entries(S.POWERS).map(([k, p]) => [k, p.name, Object.entries(p).filter(([q]) => !['name', 'txt'].includes(q)).map(([q, v]) => q + ' ' + v).join(', '), p.txt]));
o.push('## Hero spells', ''); table(['name', 'element', 'points', 'cooldown', 'radius', 'damage factor', 'hits'], Object.values(S.SPELLS).map(s => [s.name, s.el || 'all four', s.mp, s.cd, s.r, s.f, s.hits || 1]));
o.push('## Heroes', ''); table(['name', 'start'], Object.values(S.HEROES).map(h => [h.name, h.txt]));
o.push('## Hero skills', 'Values at Basic, Advanced, Expert.', ''); table(['skill', 'values'], Object.entries(S.SKILLS).map(([k, s]) => [k, s.v.join(' / ')]));
o.push('## Enemies', '`n` stacks, `c` creatures per stack, `p` total toughness, all relative to the day. `p` follows from the traits (`toughOf`), except for bosses.', ''); table(['id', 'n', 'c', 'p', 'speed', 'boss', 'trait'], Object.entries(S.FOES).filter(([, f]) => f.c).map(([k, f]) => [k, f.n, f.c, S.toughOf(f), f.spd, f.boss, f.trait]));
o.push('## Waves', 'One of these each day, never the same twice in a game.', ''); table(['day', 'one of'], S.SCHEDULE.map((w, i) => [i + 1, w.join(', ')]));
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'numbers.md'), o.join('\n').trimEnd() + '\n');

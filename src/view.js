// ---- Drawing, sound and input ----
const W = 960, H = 608, MX = 16, MY = 16, PX0 = 800, SCALE = 2;
let diff = 'normal', A, G, cv, g, audio, mapCv, frameCv, ui = null, hover = null, mouse = { x: 0, y: 0 }, press = null, hits = [], speed = 1, clock = 0, last = 0, acc = 0, fx = [], paused = false, status = '', sel = null, vol = { fx: .5, mu: .4 };

// ---- sound ----
class Snd {
  constructor() { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.fx = this.ctx.createGain(); this.fx.connect(this.ctx.destination); this.buf = new Map(); this.busy = new Map(); this.el = null; this.track = 0; this.files = {}; this.setVol(); }
  setVol() { this.fx.gain.value = vol.fx; if (this.el) this.el.volume = vol.mu; }
  play(n, v) { // at most 3 copies of a sound at once, never two in the same instant
    const now = this.ctx.currentTime, b = (this.busy.get(n) || []).filter(t => t.end > now); if (b.length >= 3 || b.some(t => now - t.at < .07)) return;
    let q = this.buf.get(n); if (q === undefined) { const p = A.pcm(n); q = null; if (p && p.length) { q = this.ctx.createBuffer(1, p.length, 22050); q.copyToChannel(p, 0); } this.buf.set(n, q); } if (!q) return;
    const s = this.ctx.createBufferSource(), a = this.ctx.createGain(); a.gain.value = v === undefined ? 1 : v; s.buffer = q; s.connect(a); a.connect(this.fx); s.start(); b.push({ at: now, end: now + q.duration }); this.busy.set(n, b); Snd.log.push(n);
  }
  music(id, once, then) {
    if (this.track === id) return; this.track = id; if (this.el) { this.el.pause(); this.el = null; } const f = this.files[id]; if (!f) { if (once && then) this.music(then); return; }
    const el = new Audio(URL.createObjectURL(f)); el.loop = !once; el.volume = vol.mu; this.el = el; el.play().catch(() => {}); if (once) el.onended = () => { if (this.track === id) this.music(then); };
  }
}
Snd.log = [];
const SND = { peasant: 'PSNT', archer: 'ARCH', ranger: 'ARCH', pikeman: 'PIKE', vpikeman: 'PIKE', swordsman: 'SWDM', mswordsman: 'SWDM', cavalry: 'CAVL', champion: 'CAVL', paladin: 'PLDN', crusader: 'PLDN' };
const SPR = { peasant: ['PEASANT','PEAS_FRM',0], archer: ['ARCHER','ARCHRFRM',1], ranger: ['ARCHER2','ARCHRFRM',2], pikeman: ['PIKEMAN','PIKMNFRM',3], vpikeman: ['PIKEMAN2','PIKMNFRM',4], swordsman: ['SWORDSMN','SWRDSFRM',5], mswordsman: ['SWORDSM2','SWRDSFRM',6], cavalry: ['CAVALRYR','CVLRYFRM',7], champion: ['CAVALRYB','CVLR2FRM',8], paladin: ['PALADIN','PALADFRM',9], crusader: ['PALADIN2','PALADFRM',10] };
const monPic = u => 'MONH' + String(SPR[u][2]).padStart(4, '0');
const anims = {}; const anim = u => anims[u] || (anims[u] = A.anim(SPR[u][1] + '.BIN'));

// ---- drawing helpers ----
const YEL = { key: 'y', remap: Array.from({ length: 256 }, (_, i) => i >= 10 && i <= 36 ? Math.min(130, 114 + Math.round((i - 10) * 16 / 26)) : i) };
const GRY = { key: 'g', remap: Array.from({ length: 256 }, (_, i) => i >= 10 && i <= 36 ? Math.min(35, i + 11) : i) };
const DRK = { key: 'd', remap: Array.from({ length: 256 }, (_, i) => i) }; // dark lettering for the light stone buttons, filled in at boot
function spr(n, i, x, y, o) { const s = A.sprite(n, i, o); if (s.c) g.drawImage(s.c, Math.round(x + s.x), Math.round(y + s.y)); return s; }
function raw(n, i, x, y) { const s = A.sprite(n, i); if (s.c) g.drawImage(s.c, Math.round(x), Math.round(y)); return s; }
const F = small => small ? 'SMALFONT' : 'FONT';
function textW(s, small) { let w = 0; for (const c of String(s)) { const k = c.charCodeAt(0) - 32; w += k <= 0 || k > 95 ? (small ? 4 : 6) : A.sprite(F(small), k).w + A.sprite(F(small), k).x; } return w; }
function text(s, x, y, o) { o = o || {}; s = String(s); const w = textW(s, o.small); if (o.c) x -= w / 2; if (o.r) x -= w; x = Math.round(x); for (const c of s) { const k = c.charCodeAt(0) - 32; if (k <= 0 || k > 95) { x += o.small ? 4 : 6; continue; } const q = spr(F(o.small), k, x, y, o.y ? YEL : o.g ? GRY : o.b ? DRK : undefined); x += q.w + q.x; } return w; }
function wrap(s, w, small) { const out = []; for (const para of String(s).split('\n')) { let l = ''; for (const t of para.split(' ')) { const n = l ? l + ' ' + t : t; if (l && textW(n, small) > w) { out.push(l); l = t; } else l = n; } out.push(l); } return out; }
function para(s, x, y, w, o) { const h = o && o.small ? 11 : 17; for (const l of wrap(s, w, o && o.small)) { text(l, x, y, o); y += h; } return y; }
function hit(x, y, w, h, fn, tip, o) { hits.push({ x, y, w, h, fn, tip, ...(o || {}) }); }
const down = h => press && press.x >= h[0] && press.y >= h[1] && press.x < h[0] + h[2] && press.y < h[1] + h[3];
function button(label, x, y, fn, tip, off) { const dn = !off && down([x, y, 96, 25]); g.globalAlpha = off ? .55 : 1; raw('SYSTEM', dn ? 12 : 11, x, y); g.globalAlpha = 1; text(label, x + 48 + (dn ? -1 : 0), y + 5 + (dn ? 1 : 0), { c: 1, b: 1 }); if (!off) hit(x, y, 96, 25, fn, tip); }
function icnBtn(n, i, x, y, fn, tip, off) { const s = A.sprite(n, i), dn = !off && down([x, y, s.w, s.h]); g.globalAlpha = off ? .5 : 1; raw(n, dn ? i + 1 : i, x, y); g.globalAlpha = 1; if (!off) hit(x, y, s.w, s.h, fn, tip); else hit(x, y, s.w, s.h, null, tip); }
function panel(x, y, w, h) { // framed stone dialog cut from the original window art
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 14, y + 14, w, h); const s = A.sprite('SURDRBKG', 0).c, B = 24, sx = 16, sy = 0, sw = 460, sh = 199;
  const seg = (L, S) => { const o = [[0, 0, B]]; let p = B; const mid = S - 2 * B; while (p < L - B) { const n = Math.min(mid, L - B - p); o.push([p, B, n]); p += n; } o.push([L - B, S - B, B]); return o; };
  for (const [dx, ux, ww] of seg(w, sw)) for (const [dy, uy, hh] of seg(h, sh)) g.drawImage(s, sx + ux, sy + uy, ww, hh, x + dx, y + dy, ww, hh);
}
const RES = [6, 0, 2, 4], RESN = ['Gold', 'Wood', 'Ore', 'Crystal'];
function count(n, x, y, own) { const w = Math.max(20, textW(n, true) + 8); g.fillStyle = '#c8b46c'; g.fillRect(Math.round(x - w / 2), y, w, 13); g.fillStyle = own ? '#40208c' : '#7c1414'; g.fillRect(Math.round(x - w / 2) + 1, y + 1, w - 2, 11); text(n, x, y + 2, { c: 1, small: 1 }); }

// ---- static map and frame ----
function bake() {
  mapCv = document.createElement('canvas'); mapCv.width = MW * TILE; mapCv.height = MH * TILE; const keep = g; g = mapCv.getContext('2d'); let r = 7; const rn = n => { r = (r * 1103515245 + 12345) & 0x7fffffff; return (r >> 8) % n; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const extra = !ROAD_TILES.has(x+','+y) && !SITES.some(s => s[0] === x && s[1] === y) && rn(6) === 0; g.drawImage(A.til('GROUND32', 30 + (extra ? 46 + rn(16) : 38 + rn(8)), extra ? 0 : rn(4)), x * TILE, y * TILE); }
  const T = (n, i, x, y) => spr(n, i, x * TILE, y * TILE);
  for (const [x, y, i] of ROAD_SPR) T('ROAD', i, x, y);
  // posts: the flat bare-earth patch from the original scenery set, so each one reads as a prepared spot
  for (const [x, y] of SITES) { const cx = x * TILE + 16, cy = y * TILE + 30; g.fillStyle = 'rgba(0,0,0,.35)'; el(cx, cy + 2, 25, 12); g.save(); g.beginPath(); g.ellipse(cx, cy, 23, 10, 0, 0, 7); g.clip(); g.drawImage(A.sprite('CASTBKGK', 1).c, 90, 60 + x * 7, 48, 24, cx - 24, cy - 12, 48, 24); g.restore(); g.strokeStyle = 'rgba(30,18,6,.8)'; g.beginPath(); g.ellipse(cx, cy, 23, 10, 0, 0, 7); g.stroke(); }
  // castle: basement, shadow
  const cx = 4, cy = 4, B = [[2,0,0],[0,-2,0],[1,-1,0],[3,1,0],[4,2,0],[5,-2,1],[6,-1,1],[7,0,1],[8,1,1],[9,2,1]]; for (const [i, a, b] of B) T('OBJNTWBA', i, cx + a, cy + b); T('ROAD', 31, 4, 5);
  const S = [[13,-3,1],[14,-2,1],[15,-1,1],[9,-4,0],[10,-3,0],[11,-2,0],[12,-1,0],[4,-5,-1],[5,-4,-1],[6,-3,-1],[7,-2,-1],[8,-1,-1],[0,-4,-2],[1,-3,-2],[2,-2,-2],[3,-1,-2]]; for (const [i, a, b] of S) T('OBJNTWSH', i, cx + a, cy + b);
  // low flowers and rocks
  for (const [i, x, y] of [[142,6,7],[144,14,3],[146,22,12],[148,9,5],[142,18,11],[146,3,14],[144,16,13],[148,12,11],[43,16,11],[47,1,15],[45,22,15],[146,12,15],[142,14,17],[148,19,5]]) T('OBJNGRAS', i, x, y);
  // shadows of trees
  for (const [k, x, y] of SCENERY) for (const [i, a, b] of TREE[k].sh) T('TREDECI', i, x + a, y + b);
  g = keep;
  // frame: stretch the original 640x480 border by repeating its middle
  frameCv = document.createElement('canvas'); frameCv.width = W; frameCv.height = H; const f = frameCv.getContext('2d'), b = A.sprite('ADVBORD', 0).c, st = A.sprite('STONEBAK', 0).c; f.drawImage(st, 0, 0, 144, 480, PX0, 16, 144, 480); f.drawImage(st, 160, 0, 144, 112, PX0, 496, 144, 112);
  const flip = (h, sx, sy, sw, sh, dx, dy) => { f.save(); if (h) { f.translate(dx + sw, dy); f.scale(-1, 1); } else { f.translate(dx, dy + sh); f.scale(1, -1); } f.drawImage(b, sx, sy, sw, sh, 0, 0, sw, sh); f.restore(); };
  const hs = (sy, dy) => { f.drawImage(b, 0, sy, 240, 16, 0, dy, 240, 16); f.drawImage(b, 240, sy, 160, 16, 240, dy, 160, 16); flip(1, 240, sy, 160, 16, 400, dy); f.drawImage(b, 240, sy, 400, 16, 560, dy, 400, 16); };
  const vs = (sx, dx) => { f.drawImage(b, sx, 0, 16, 240, dx, 0, 16, 240); f.drawImage(b, sx, 240, 16, 64, dx, 240, 16, 64); flip(0, sx, 240, 16, 64, dx, 304); f.drawImage(b, sx, 240, 16, 240, dx, 368, 16, 240); };
  vs(0, 0); vs(464, 784); vs(624, 944); hs(0, 0); hs(464, 592); for (const y of [176, 400]) f.drawImage(b, 480, 160, 144, 16, PX0, y, 144, 16);
}
const el = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
const TREE = { bigA: { t: [[5,0,0],[4,-1,0],[8,0,1],[9,1,1],[1,-1,-1],[2,0,-1],[6,1,0]], sh: [[0,-2,-1],[3,-2,0],[7,-1,1]], b: 1 }, bigB: { t: [[15,0,0],[16,1,0],[18,-1,1],[19,0,1],[11,0,-1],[12,1,-1],[14,-1,0]], sh: [[10,-1,-1],[13,-2,0],[17,-2,1]], b: 1 }, medA: { t: [[24,0,0],[21,-1,-1],[22,0,-1],[25,1,0]], sh: [[20,-2,-1],[23,-1,0]], b: 0 }, medB: { t: [[31,0,0],[27,0,-1],[28,1,-1],[30,-1,0]], sh: [[26,-1,-1],[29,-2,0]], b: 0 }, smA: { t: [[33,0,0]], sh: [[32,-1,0]], b: 0 }, smB: { t: [[35,0,0]], sh: [[34,-1,0]], b: 0 } };
const TOWN = [[13,0,0],[11,-2,0],[12,-1,0],[14,1,0],[15,2,0],[7,-1,-1],[8,0,-1],[9,1,-1],[6,-2,-1],[10,2,-1],[1,-2,-2],[2,-1,-2],[3,0,-2],[4,1,-2],[5,2,-2],[0,0,-3]];

// ---- units ----
// Walking frames carry their own forward shift inside each 44px battle hex. Take it back out so the body stays over its counter.
const walkFix = {};
function walkShift(u, i) {
  let w = walkFix[u]; if (!w) { const a = anim(u), I = A.icn(SPR[u][0]), mid = f => I[f].x + I[f].w / 2, m = a.seq[2], base = m.reduce((s, f, k) => s + mid(f) - a.xo[2][k], 0) / m.length - mid(a.seq[7][0] || 1); w = walkFix[u] = {}; m.forEach((f, k) => { w[f] = a.xo[2][k] + base; }); } return w[i] || 0;
}
function unitFrame(u, act, at, aim, v) {
  const S = anim(u).seq, L = (a, ms, loop) => { if (!a.length) return 1; const i = Math.floor(at * 1000 / ms); return a[loop ? i % a.length : Math.min(i, a.length - 1)]; };
  if (act === 'walk') return L(S[2], 44000 / v / S[2].length, true);
  if (act === 'die') return L(S[13], 110);
  if (act === 'attack') { const shoot = u === 'archer' || u === 'ranger', k = shoot ? 28 + (aim === undefined ? 1 : aim) * 2 : 20, a = [...S[k], ...S[k + 1]]; return L(a, 430 / Math.max(1, a.length)); }
  const q = S[8]; const c = at % 6; return q.length && c > 5 ? q[Math.min(q.length - 1, Math.floor((c - 5) * q.length))] : S[7][0] || 1;
}
function drawUnit(u, x, y, face, act, at, aim, v) { const i = unitFrame(u, act, at, aim, v || (UNITS[u].spd || 80) * MOVE_PACE); if (act === 'walk') x -= walkShift(u, i) * (face < 0 ? -1 : 1); spr(SPR[u][0], i, x, y, face < 0 ? { mirror: true } : undefined); }
function heroSprite(x, y) {
  const h = G.hero, D = [[18,0],[27,0],[36,0],[27,1],[18,1],[9,1],[0,0],[9,0]][h.dir], i = D[0] + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), o = D[1] ? { mirror: true } : undefined;
  const ox = D[1] ? 16 : -16; spr('SHADOW32', Math.min(D[0] + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), A.icn('SHADOW32').length - 1), x + ox, y + 3, o); spr('KNGT32', i, x + ox, y + 3, o); const fl = { 0: 0, 9: 9, 18: 18, 27: 27, 36: 36 }[D[0]]; if (fl !== undefined) spr('B-FLAG32', fl + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), x + ox, y + 3, o);
}

function drawMap() {
  g.save(); g.beginPath(); g.rect(MX, MY, MW * TILE, MH * TILE); g.clip(); g.translate(MX, MY); g.drawImage(mapCv, 0, 0);
  const overlayS = ui && ui.k === 'site' ? ui.i : hover && hover.site !== undefined ? hover.site : null;
  if (overlayS !== null) { const st = G.sites[overlayS]; let R = 0, u = st.s ? st.s.u : null; if (u) R = (UNITS[u].range || UNITS[u].leash) * (1 + st.lvl * TRAIN_RANGE); if (R) { g.fillStyle = 'rgba(255,240,150,.12)'; g.strokeStyle = 'rgba(255,240,150,.75)'; g.beginPath(); g.arc(st.x, st.y, R, 0, 7); g.fill(); g.stroke(); } g.strokeStyle = '#ffe66e'; g.beginPath(); g.ellipse(st.x, st.y - 2, 25, 12, 0, 0, 7); g.stroke(); }
  // hero's route, with the original green arrows
  if (G.hero.path.length) { const p = [[G.hero.tx, G.hero.ty], ...G.hero.path]; for (let i = 1; i < p.length; i++) { const e = p[i]; g.fillStyle = '#0a3c0a'; g.fillRect(px(e[0]) - 3, py(e[1]) - 9, 6, 6); g.fillStyle = '#5cf05c'; g.fillRect(px(e[0]) - 2, py(e[1]) - 8, 4, 4); } }
  const L = [];
  L.push([5 * TILE - 8, () => { for (const [i, a, b] of TOWN) spr('OBJNTOWN', i, (4 + a) * TILE, (4 + b) * TILE); spr('FLAG32', 0, 3 * TILE, 4 * TILE); spr('FLAG32', 1, 5 * TILE, 4 * TILE); }]);
  for (const [k, x, y] of SCENERY) L.push([(y + 1 + TREE[k].b) * TILE - 3, () => { for (const [i, a, b] of TREE[k].t) spr('TREDECI', i, (x + a) * TILE, (y + b) * TILE); }]);
  for (const o of G.loot) L.push([(o.y + 1) * TILE - 2, () => { const i = [13, 1, 5, 9][o.k]; spr('OBJNRSRC', i - 1, (o.x - 1) * TILE, o.y * TILE); spr('OBJNRSRC', i, o.x * TILE, o.y * TILE); }]);
  for (const st of G.sites) if (st.s) { const s = st.s; L.push([s.y, () => { drawUnit(s.u, s.x, s.y, s.face, s.act, s.at + (s.act === 'idle' ? st.i * 1.7 : 0), s.aim); count(s.n, s.x, s.y + 2, true); }]); }
  for (const st of G.sites) if (st.lvl) L.push([st.y + 30, () => { for (let k = 0; k < st.lvl; k++) { const X = st.x - (st.lvl * 9) / 2 + k * 9; g.fillStyle = '#000'; g.fillRect(X, st.y + 17, 8, 6); g.fillStyle = '#ffd840'; g.fillRect(X + 1, st.y + 18, 6, 4); } }]);
  for (const e of G.enemies) L.push([e.y - 1, () => { if (e.dead) { g.globalAlpha = Math.max(0, Math.min(1, (1.6 - e.deadT) * 2)); drawUnit('peasant', e.x, e.y, e.face, 'die', e.deadT); g.globalAlpha = 1; return; } const siege = e.act === 'siege'; if (e.slowT > 0) { g.fillStyle = 'rgba(120,170,255,.35)'; el(e.x, e.y - 1, 17, 6); } drawUnit('peasant', e.x, e.y, e.face, siege ? (e.at < .43 ? 'attack' : 'idle') : 'walk', siege ? e.at : e.d / 44, 1, 44);
    count(e.n, e.x, e.y + 2, false); const f = e.pool / (e.n0 * e.hp); g.fillStyle = '#000'; g.fillRect(Math.round(e.x) - 14, Math.round(e.y) - 72, 28, 4); g.fillStyle = f > .5 ? '#38c838' : f > .25 ? '#e8c020' : '#e03018'; g.fillRect(Math.round(e.x) - 13, Math.round(e.y) - 71, Math.round(26 * f), 2); }]);
  L.push([G.hero.y + 1, () => heroSprite(G.hero.x, G.hero.y)]);
  L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  for (const b of G.shots) { const a = b.ang || 0, up = -a, n = b.k === 'keep' ? 'KEEP' : 'ARCH_MSL', deg = Math.atan2(Math.sin(up), Math.abs(Math.cos(up))) * 180 / Math.PI, i = Math.max(0, Math.min(8, Math.round((90 - deg) / 22.5))); spr(n, i, b.x, b.y, Math.cos(a) < 0 ? { mirror: true } : undefined); }
  for (const f of fx) { const t = f.t; if (f.k === 'txt') { g.globalAlpha = Math.min(1, 2 - t * 2 / f.d); text(f.s, f.x, f.y - 40 - t * 26, { c: 1, small: 1, y: f.y2 }); g.globalAlpha = 1; } else if (f.k === 'mor') spr('MORALEG', Math.min(9, Math.floor(t * 12)), f.x, f.y); else if (f.k === 'luck') { const s = A.sprite('EXPMRL', 0); g.globalAlpha = Math.min(1, 2 - t * 2 / f.d); g.drawImage(s.c, f.x - 32, f.y - 104); g.globalAlpha = 1; } }
  // castle health
  const f = G.hp / G.hpMax; g.fillStyle = '#000'; g.fillRect(4 * TILE - 34, 14, 100, 8); g.fillStyle = f > .5 ? '#38c838' : f > .25 ? '#e8c020' : '#e03018'; g.fillRect(4 * TILE - 33, 15, Math.round(98 * f), 6);
  g.restore();
}
function drawPanel() {
  g.drawImage(frameCv, 0, 0); const h = G.hero, x = PX0; // --- hero
  g.fillStyle = '#c8a040'; g.fillRect(x + 20, 21, 105, 97); raw('PORT0001', 0, x + 22, 23); text('Sir Gallant', x + 72, 121, { c: 1, small: 1 });
  text(`Level ${h.lvl}   Atk ${h.a}   Def ${h.d}`, x + 72, 134, { c: 1, small: 1, y: 1 }); const a = XP_FOR(h.lvl), b = XP_FOR(h.lvl + 1); g.fillStyle = '#000'; g.fillRect(x + 12, 147, 120, 5); g.fillStyle = '#c8a040'; g.fillRect(x + 13, 148, Math.round(118 * Math.min(1, (h.xp - a) / (b - a))), 3);
  let i = 0; for (const k in h.skills) { const s = A.sprite('SECSKILL', SKILLS[k].icon).c; g.drawImage(s, 8, 4, 58, 56, x + 5 + i * 23, 154, 20, 20); hit(x + 5 + i * 23, 154, 20, 20, null, `${LEVEL_NAME[h.skills[k]-1]} ${SKILLS[k].name}: ${SKILLS[k].txt(SKILLS[k].v[h.skills[k]-1])}`); i++; }
  // --- army
  text('Army', x + 72, 194, { c: 1, small: 1, y: 1 }); for (let j = 0; j < 5; j++) { const s = h.army[j], X = x + 4 + j * 28; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, 206, 25, 46); if (s) { const q = A.sprite('MONS32', SPR[s.u][2]); g.save(); g.beginPath(); g.rect(X, 206, 25, 33); g.clip(); g.drawImage(q.c, X + 12 - q.w / 2, 239 - q.h); g.restore(); text(s.n, X + 13, 242, { c: 1, small: 1 }); hit(X, 206, 25, 46, null, `${s.n} ${s.n > 1 ? UNITS[s.u].pl : UNITS[s.u].name}. ${UNITS[s.u].role}`); } }
  const wave = G.phase === 'wave', idle = G.sites.filter(s => !s.s).length;
  icnBtn('ADVBTNS', 4, x + 0, 262, () => goCastle(), 'Ride to the castle to build and recruit (C)'); icnBtn('ADVBTNS', 8, x + 36, 262, endDay, wave ? 'The wave is on its way' : 'End the day: the wave attacks (E)', wave);
  icnBtn('ADVBTNS', 2, x + 72, 262, () => { speed = speed % 3 + 1; }, `Game speed: ${speed}x (S)`); icnBtn('ADVBTNS', 14, x + 108, 262, () => { ui = { k: 'menu' }; }, 'Options (Esc)');
  text(`${DIFFS[G.diff].name}, speed ${speed}x`, x + 72, 301, { c: 1, small: 1 });
  if (!wave) { const w = waveFor(G.day, G.diff); text(w.kind, x + 72, 318, { c: 1, small: 1, y: 1 }); text(`${w.stacks} stacks of ${w.count}`, x + 72, 331, { c: 1, small: 1 }); text(`Peasants, ${w.hp} hp each`, x + 72, 344, { c: 1, small: 1 }); button('End Day', x + 24, 364, endDay, 'The wave attacks (E)'); }
  else { text('Enemy at the gates!', x + 72, 318, { c: 1, small: 1, y: 1 }); text(`${G.spawn.left + G.enemies.filter(e => !e.dead).length} to go`, x + 72, 334, { c: 1 }); button(paused ? 'Resume' : 'Pause', x + 24, 364, () => { paused = !paused; }, 'Pause (Space)'); }
  // --- kingdom
  text(`Week ${week(G.day)}, Day ${dow(G.day)}`, x + 72, 420, { c: 1 }); text(`Castle ${Math.ceil(G.hp)}/${G.hpMax}`, x + 72, 440, { c: 1, small: 1, y: 1 });
  for (let r = 0; r < 4; r++) { const X = x + 36 + (r % 2) * 72, Y = 462 + (r >> 1) * 52, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y + 30 - s.h); text(G.res[r], X, Y + 34, { c: 1, small: 1 }); hit(X - 34, Y, 68, 44, null, RESN[r]); }
  const inc = income(G); text(`+${inc.castle + inc.tax + inc.estates} gold a day`, x + 72, 566, { c: 1, small: 1 }); if (!wave && G.builtToday === false) text('You can build today', x + 72, 579, { c: 1, small: 1, y: 1 });
}
// ---- castle screen ----
const ORDER = [['farm','TWNKWEL2'],['castle','TWNKCSTL'],['fort','TWNKSPEC'],['lturret','TWNKLTUR'],['rturret','TWNKRTUR'],['moat','TWNKMOAT'],['archery','TWNKDW_1'],['archery2','TWNKUP_1'],['tavern','TWNKTVRN'],['joust','TWNKDW_4'],['joust2','TWNKUP_4'],['cathedral','TWNKDW_5'],['cathedral2','TWNKUP_5'],['hut','TWNKDW_0'],['smith','TWNKDW_2'],['smith2','TWNKUP_2'],['armory','TWNKDW_3'],['armory2','TWNKUP_3'],['well','TWNKWELL'],['statue','TWNKSTAT']];
const ICON = { hut: 19, archery: 20, archery2: 25, smith: 21, smith2: 26, armory: 22, armory2: 27, joust: 23, joust2: 28, cathedral: 24, cathedral2: 29, tavern: 2, well: 4, statue: 7, lturret: 8, rturret: 9, farm: 11, moat: 12, fort: 13 };
const CELLS = ['hut','archery','smith','armory','joust','cathedral','well','farm','tavern','statue','lturret','rturret','moat','fort'];
const upgOf = k => Object.keys(BUILDINGS).find(b => BUILDINGS[b].upg === k);
const X0 = 80, Y0 = 56, DW = ['hut','archery','smith','armory','joust','cathedral'];
function drawTown() {
  raw('TOWNBKG0', 0, X0, Y0); const fadeK = ui.fade && clock - ui.fade.t < 1.6 ? ui.fade.k : null;
  for (const [k, n] of ORDER) { if (k !== 'castle' && !G.built[k]) continue; const u = upgOf(k); if (u && G.built[u] && u !== fadeK) continue; g.globalAlpha = k === fadeK ? Math.min(1, (clock - ui.fade.t) / 1.5) : 1; spr(n, 0, X0, Y0); const m = A.icn(n).length; if (m > 1) spr(n, 1 + Math.floor(clock * 7) % (m - 1), X0, Y0); g.globalAlpha = 1;
    const dw = BUILDINGS[k] && (BUILDINGS[k].upg || k); if (DW.includes(dw)) { const s = A.icn(n)[0]; hit(X0 + s.x, Y0 + s.y, s.w, s.h, () => openRecruit(dw), `${BUILDINGS[k].name}: recruit ${UNITS[curUnit(G, dw)].pl}`, { icn: n }); } }
}
function drawCastle() {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(MX, MY, MW * TILE, MH * TILE); g.fillStyle = '#000'; g.fillRect(X0 - 2, Y0 - 2, 644, 484);
  if (ui.build) return drawBuild();
  g.drawImage(A.sprite('STONEBAK', 0).c, 0, 0, 640, 224, X0, Y0 + 256, 640, 224); drawTown(); raw('CASLBAR', 0, X0, Y0 + 254); text('Castle of Sir Gallant', X0 + 320, Y0 + 256, { c: 1 });
  DW.forEach((k, j) => { const x = X0 + 8 + j * 86, y = Y0 + 280; g.fillStyle = '#c8a040'; g.fillRect(x, y, 82, 92); g.fillStyle = '#1c2c30'; g.fillRect(x + 1, y + 1, 80, 90); if (G.built[k]) { const u = curUnit(G, k), n = G.avail[k] || 0; g.drawImage(A.sprite('STRIP', 4).c, 0, 0, 80, 78, x + 1, y + 1, 80, 78); const s = A.sprite(monPic(u), 0), sc = Math.min(1, 74 / s.h); g.drawImage(s.c, x + 41 - s.w * sc / 2, y + 78 - s.h * sc, s.w * sc, s.h * sc); text(`${n} available`, x + 41, y + 81, { c: 1, small: 1, y: n > 0 }); hit(x, y, 82, 92, () => openRecruit(k), `Recruit ${UNITS[u].pl}: ${UNITS[u].cost} gold each. ${n} available, +${growth(G, k)} each week`); } else { let yy = y + 34; for (const l of wrap(BUILDINGS[k].name, 74, true)) { text(l, x + 41, yy, { c: 1, small: 1, g: 1 }); yy += 12; } text('not built', x + 41, yy, { c: 1, small: 1, g: 1 }); hit(x, y, 82, 92, () => { ui.build = true; }, `Build the ${BUILDINGS[k].name} first`); } });
  const aY = Y0 + 380; g.fillStyle = '#c8a040'; g.fillRect(X0 + 8, aY, 82, 92); g.drawImage(A.sprite('PORT0001', 0).c, 10, 0, 80, 90, X0 + 9, aY + 1, 80, 90);
  for (let j = 0; j < 5; j++) { const x = X0 + 94 + j * 86, s = G.hero.army[j]; g.fillStyle = '#c8a040'; g.fillRect(x, aY, 82, 92); g.fillStyle = '#5a3a1c'; g.fillRect(x + 1, aY + 1, 80, 90); if (s) { g.drawImage(A.sprite('STRIP', 4).c, 0, 0, 80, 78, x + 1, aY + 1, 80, 78); const q = A.sprite(monPic(s.u), 0), sc = Math.min(1, 74 / q.h); g.drawImage(q.c, x + 41 - q.w * sc / 2, aY + 78 - q.h * sc, q.w * sc, q.h * sc); text(s.n, x + 41, aY + 81, { c: 1, small: 1 }); const c = upgradeCost(G, s); hit(x, aY, 82, 92, c === null ? null : () => ask(`Upgrade ${s.n} ${UNITS[s.u].pl} to ${UNITS[UNITS[s.u].up].pl} for ${c} gold?`, () => act({ t: 'upgrade', slot: j })), `${s.n} ${UNITS[s.u].pl}. ${c === null ? UNITS[s.u].role : 'Click to upgrade for ' + c + ' gold'}`); } }
  const rx = X0 + 530; for (let r = 0; r < 4; r++) { const X = rx + 27 + (r % 2) * 52, Y = Y0 + 284 + (r >> 1) * 48, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y + 30 - s.h); text(G.res[r], X, Y + 32, { c: 1, small: 1 }); }
  button('Build', rx + 3, Y0 + 396, () => { ui.build = true; }, G.builtToday ? 'You have already built today' : 'Construct a building'); button('Exit', rx + 3, Y0 + 436, closeUi, 'Back to the map (Esc)');
}
function drawBuild() {
  g.drawImage(A.sprite('STONEBAK', 0).c, X0, Y0); raw('CASLBAR', 0, X0, Y0); text(G.builtToday ? 'You have already built today' : 'Choose a building', X0 + 320, Y0 + 2, { c: 1 });
  CELLS.forEach((k0, j) => { const u = upgOf(k0), k = G.built[k0] && u ? u : k0, row = Math.floor(j / 4), x = X0 + 22 + (j % 4) * 150 + (row === 3 ? 0 : 0), y = Y0 + 32 + row * 84, s = buildStatus(G, k); g.fillStyle = '#c8a040'; g.fillRect(x, y, 137, 59); raw('CSTLKNGT', ICON[k], x + 1, y + 1); raw('CASLXTRA', s === 'ok' || s === 'built' ? 1 : 2, x, y + 58); if (s === 'built') raw('BUILDING', 0, x, y + 58);
    const m = { built: 11, req: 12, today: 12, money: 13 }[s]; if (m) { const q = A.sprite('TOWNWIND', m); if (q.c) g.drawImage(q.c, x + 132 - q.w, y + 55 - q.h); } text(BUILDINGS[k].name, x + 68, y + 61, { c: 1, small: 1 }); hit(x, y, 137, 72, () => { if (s === 'built') return; ui.ask = { build: k }; }, `${BUILDINGS[k].name}: ` + { built: 'already built', ok: costStr(BUILDINGS[k].cost), today: 'you have already built today', money: 'not enough resources, ' + costStr(BUILDINGS[k].cost), req: 'requires ' + BUILDINGS[k].req.filter(r => !G.built[r]).map(r => BUILDINGS[r].name).join(', ') }[s]); });
  for (let r = 0; r < 4; r++) { const X = X0 + 60 + r * 90, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y0 + 446 - s.h); text(G.res[r], X, Y0 + 452, { c: 1, small: 1 }); } button('Back', X0 + 524, Y0 + 436, () => { ui.build = false; }, 'Back to the castle');
}
const costStr = c => c.map((v, i) => v ? v + ' ' + RESN[i].toLowerCase() : 0).filter(Boolean).join(', ');
function drawAsk() {
  const q = ui.ask; hits = []; const w = 360, x = 400 - w / 2;
  if (q.build) { const b = BUILDINGS[q.build], s = buildStatus(G, q.build), y = 130, need = b.req.filter(r => !G.built[r]).map(r => BUILDINGS[r].name); panel(x, y, w, 330); g.fillStyle = '#c8a040'; g.fillRect(400 - 69, y + 32, 137, 59); raw('CSTLKNGT', ICON[q.build], 400 - 68, y + 33); text(b.name, 400, y + 98, { c: 1, y: 1 }); let yy = y + 122; for (const l of wrap(b.txt, 290)) { text(l, 400, yy, { c: 1 }); yy += 17; }
    if (s !== 'ok') { yy += 4; for (const l of wrap(s === 'req' ? 'Requires: ' + need.join(', ') : s === 'today' ? 'Only one building each day' : 'You cannot afford this yet', 290)) { text(l, 400, yy, { c: 1, y: 1 }); yy += 17; } }
    const list = b.cost.map((v, i) => [v, i]).filter(v => v[0]); list.forEach(([v, r], i) => { const X = 400 + (i - (list.length - 1) / 2) * 80, p = A.sprite('RESOURCE', RES[r]); g.drawImage(p.c, X - p.w / 2, y + 262 - p.h); text(v, X, y + 265, { c: 1, small: 1, y: G.res[r] < v }); });
    button('Okay', x + 44, y + 285, () => { const k = q.build; ui.ask = null; if (act({ t: 'build', k })) { ui.build = false; ui.fade = { k, t: clock }; } }, '', s !== 'ok'); button('Cancel', x + w - 140, y + 285, () => { ui.ask = null; }); return; }
  const lines = wrap(q.s, 290), hgt = 110 + lines.length * 17 + (q.pic ? 40 : 0), y = 300 - hgt / 2; panel(x, y, w, hgt); let yy = y + 34; for (const l of lines) { text(l, 400, yy, { c: 1 }); yy += 17; }
  if (q.fn) { button('Yes', x + 44, y + hgt - 52, () => { ui.ask = null; if (ui.k === 'msg') ui = null; q.fn(); }); button('No', x + w - 140, y + hgt - 52, () => { ui.ask = null; if (ui && ui.k === 'msg') ui = null; }); } else button('Okay', 352, y + hgt - 52, () => { ui.ask = null; if (ui.k === 'msg') { ui = null; if (q.then) q.then(); } });
}
function openRecruit(dw) { ui.rec = { dw, n: 0 }; const u = UNITS[curUnit(G, dw)]; ui.rec.n = Math.min(G.avail[dw] || 0, Math.floor(G.res[0] / u.cost)); }
function drawRecruit() { // the original recruit window
  hits = []; const r = ui.rec, k = curUnit(G, r.dw), u = UNITS[k], x = 240, y = 140, max = Math.min(G.avail[r.dw] || 0, Math.floor(G.res[0] / u.cost)); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 14, y + 14, 321, 304); raw('RECRBKG', 0, x, y); r.n = Math.max(0, Math.min(max, r.n));
  text(`Recruit ${u.pl}`, x + 160, y + 25, { c: 1 }); drawUnit(k, x + 70, y + 130, 1, 'idle', clock); g.drawImage(A.sprite('RESOURCE', 6).c, x + 176, y + 74); text(u.cost, x + 204, y + 103, { c: 1, small: 1 }); text(`Available: ${G.avail[r.dw] || 0}`, x + 70, y + 145, { c: 1, small: 1 }); text('Number to buy:', x + 70, y + 163, { c: 1, small: 1 }); text(r.n, x + 167, y + 160, { c: 1 });
  let yy = y + 190; for (const l of wrap(u.role, 270, true)) { text(l, x + 160, yy, { c: 1, small: 1, y: 1 }); yy += 12; } text(`Attack ${u.a}   Damage ${u.lo === u.hi ? u.lo : u.lo + '-' + u.hi}   Total cost ${r.n * u.cost}`, x + 160, y + 222, { c: 1, small: 1 });
  hit(x + 208, y + 154, 22, 13, () => r.n++); hit(x + 208, y + 168, 22, 13, () => r.n--); hit(x + 234, y + 155, 62, 26, () => { r.n = max; }); hit(x + 34, y + 249, 96, 25, () => { if (!r.n || act({ t: 'recruit', dw: r.dw, n: r.n })) ui.rec = null; }); hit(x + 187, y + 249, 96, 25, () => { ui.rec = null; });
}
function drawSite() {
  const st = G.sites[ui.i], s = st.s, x = 160, y = 120, w = 480, h = 330; panel(x, y, w, h); text(s ? `${s.n} ${s.n > 1 ? UNITS[s.u].pl : UNITS[s.u].name}` : 'Empty post', 400, y + 30, { c: 1, y: 1 });
  if (s) { drawUnit(s.u, x + 74, y + 142, 1, 'idle', clock); const u = UNITS[s.u]; let yy = y + 54; for (const l of wrap(u.role, 290)) { text(l, x + 150, yy); yy += 17; } text(`Attack ${u.a} + ${G.hero.a} from the hero`, x + 150, yy + 4, { small: 1 }); text(`Damage ${u.lo === u.hi ? u.lo : u.lo + '-' + u.hi} for each creature`, x + 150, yy + 18, { small: 1 }); const c = upgradeCost(G, s); if (u.up) button('Upgrade', x + 248, y + 118, () => act({ t: 'upgrade', site: ui.i }), c === null ? '' : `${c} gold for ${UNITS[u.up].pl}`, c === null || c > G.res[0]); if (c !== null) text(`${c} gold`, x + 296, y + 146, { c: 1, small: 1, y: 1 }); button('Pick up', x + 146, y + 118, () => act({ t: 'take', site: ui.i }), 'Return this stack to the hero'); }
  else { let yy = y + 66; for (const l of wrap('Choose a stack from your army to guard this part of the road.', 380)) { text(l, 400, yy, { c: 1 }); yy += 17; } }
  { const l = st.lvl, max = l >= 3; button('Train', x + 350, y + 118, () => act({ t: 'train', site: ui.i }), max ? '' : `Train to level ${l + 1} for ${TRAIN[l]} gold: the stack here attacks ${Math.round(TRAIN_SPEED * 100)}% faster and reaches farther. Stays when you change the stack`, max || G.res[0] < TRAIN[l]); text(max ? 'fully trained' : `level ${l + 1}: ${TRAIN[l]} gold`, x + 398, y + 146, { c: 1, small: 1, y: 1 }); }
  text('Click a stack to post it here. Shift-click posts half.', 400, y + 164, { c: 1, small: 1 });
  for (let j = 0; j < 5; j++) { const X = x + 30 + j * 85, Y = y + 182, a = G.hero.army[j]; g.fillStyle = '#c8a040'; g.fillRect(X, Y, 80, 92); g.fillStyle = '#5a3a1c'; g.fillRect(X + 1, Y + 1, 78, 90); if (a) { g.drawImage(A.sprite('STRIP', 6).c, 0, 0, 78, 78, X + 1, Y + 1, 78, 78); const q = A.sprite(monPic(a.u), 0), sc = Math.min(1, 74 / q.h); g.drawImage(q.c, X + 40 - q.w * sc / 2, Y + 78 - q.h * sc, q.w * sc, q.h * sc); text(a.n, X + 40, Y + 81, { c: 1, small: 1 }); hit(X, Y, 80, 92, ev => act({ t: 'place', site: ui.i, slot: j, n: ev.shiftKey ? Math.ceil(a.n / 2) : a.n }), `${s && s.u !== a.u ? 'Swap in' : 'Post'} ${a.n} ${UNITS[a.u].pl}. ${UNITS[a.u].role}`); } }
  button('Exit', 352, y + 282, closeUi, 'Back to the map (Esc)');
}
function drawLevel() { hits = []; const p = G.hero.pending, x = 200, y = 120, w = 400; panel(x, y, w, 330); text(`Sir Gallant has reached level ${p.lvl}!`, 400, y + 32, { c: 1, y: 1 }); text(`${p.stat === 'a' ? 'Attack' : 'Defense'} +1`, 400, y + 54, { c: 1 }); text('Choose a skill to learn:', 400, y + 82, { c: 1 });
  p.opts.forEach((k, i) => { const X = 400 + (i - (p.opts.length - 1) / 2) * 170, l = (G.hero.skills[k] || 0) + 1, Y = y + 104; raw('SECSKILL', 15, X - 41, Y); raw('SECSKILL', SKILLS[k].icon, X - 38, Y + 3); text(`${LEVEL_NAME[l-1]}`, X, Y + 6, { c: 1, small: 1 }); text(SKILLS[k].name, X, Y + 76, { c: 1 }); let yy = Y + 98; for (const t of wrap(SKILLS[k].txt(SKILLS[k].v[l-1]), 150, true)) { text(t, X, yy, { c: 1, small: 1 }); yy += 12; } button('Learn', X - 48, y + 278, () => { act({ t: 'learn', k }); audio.play('NWHEROLV', .0); }); hit(X - 41, Y, 82, 72, () => act({ t: 'learn', k })); }); }
function drawMenu() { hits = []; const x = 250, y = 130, w = 300; panel(x, y, w, 320); text('Options', 400, y + 32, { c: 1, y: 1 }); [['Music', 'mu'], ['Effects', 'fx']].forEach(([n, k], i) => { const Y = y + 66 + i * 44; text(n, x + 40, Y); for (let j = 0; j <= 10; j++) { g.fillStyle = j / 10 <= vol[k] + .01 && (j || vol[k] < .01) ? '#e8c040' : '#3a2410'; g.fillRect(x + 118 + j * 13, Y - 2, 10, 16); hit(x + 118 + j * 13, Y - 4, 13, 20, () => { vol[k] = j / 10; audio.setVol(); try { localStorage.setItem('h2td-vol', JSON.stringify(vol)); } catch (e) {} audio.play('PICKUP01'); }); } });
  button('New Game', 352, y + 160, () => { ui.ask = { s: 'Start a new game? The current one will be lost.', fn: start }; }); button('How to play', 352, y + 196, () => { ui = null; help(); }); button('Back', 352, y + 254, closeUi); }
function drawEnd() { hits = []; const win = G.over === 'win', x = 210, y = 150, w = 380; panel(x, y, w, 260); const s = A.sprite('EXPMRL', win ? 2 : 3); g.drawImage(s.c, 400 - s.w / 2, y + 40); text(win ? 'Victory!' : 'Your castle has fallen', 400, y + 114, { c: 1, y: 1 }); let yy = y + 140; for (const l of wrap(win ? `You held the castle for three weeks. ${G.kills} attackers were defeated and ${Math.ceil(G.hp)} castle hit points remain.` : `You lasted until week ${week(G.day)}, day ${dow(G.day)}. ${G.kills} attackers were defeated.`, 310)) { text(l, 400, yy, { c: 1 }); yy += 17; } button('New Game', 352, y + 210, start); }

// ---- flow ----
const say = (s, fn, then) => { ui = { k: 'msg', ask: { s, fn, then } }; }, ask = (s, fn) => { ui.ask = { s, fn }; };
function act(c) { const r = command(G, c); if (!r.ok) status = { s: r.msg, t: clock }; drain(); return r.ok; }
function closeUi() { ui = null; if (audio.track === 8) audio.music(G.phase === 'wave' ? 2 + G.day % 3 : 18); }
function goCastle() { if (atGate(G)) openCastle(); else act({ t: 'ride', gate: true, then: 'castle' }); }
function openCastle() { ui = { k: 'castle' }; audio.music(8); }
function endDay() { if (G.phase !== 'build') return; const c = () => { if (act({ t: 'endDay' })) paused = false; }; const any = G.sites.some(s => s.s); if (!any) say('No stack is guarding the road. End the day anyway?', c); else c(); }
function help() { say('Protect the castle for three weeks. Each day one wave comes down the road.\n \nYour hero does the work: click the castle to build one building a day and to recruit. Click a stone post to ride there and station a stack.\n \nDwellings refill at the start of each week. Collect the resources on the map. Spend spare gold on training your posts. Stacks near the hero fight harder.'); }
function start() { setup(diff); ui = { k: 'diff' }; }
function setup(d) { diff = d; try { localStorage.setItem('h2td-diff', d); } catch (e) {} G = newGame((Math.random() * 1e9) | 0, d); fx = []; ui = null; paused = false; acc = 0; audio.music(18); }
function drawDiff() { hits = []; const x = 200, y = 170, w = 400; panel(x, y, w, 230); text('Choose a difficulty', 400, y + 36, { c: 1, y: 1 }); const D = { easy: 'Weaker, slower waves. Good for learning the game.', normal: 'Week 1 is calm. After that you need a mixed, trained defense.', hard: 'Fast, tough waves from the first day.' };
  Object.keys(D).forEach((k, i) => { const Y = y + 66 + i * 48; button(DIFFS[k].name, x + 36, Y, () => { setup(k); help(); }); let yy = Y + 2; for (const l of wrap(D[k], 220, true)) { text(l, x + 146, yy, { small: 1, y: k === diff }); yy += 12; } }); }
function drain() {
  for (const e of G.ev) switch (e.e) {
    case 'shoot': audio.play('ARCHSHOT', .8); break; case 'strike': audio.play(SND[e.u] + 'ATTK', .8); break; case 'keepshot': audio.play('KEEPSHOT', .5); break;
    case 'hit': if (e.lost > 0) fx.push({ k: 'txt', s: '-' + e.lost, x: e.x, y: e.y - 24, t: 0, d: .8 }); audio.play('PSNTWNCE', .35); break;
    case 'die': audio.play('PSNTKILL', .8); fx.push({ k: 'txt', s: '+' + e.g, x: e.x, y: e.y, t: 0, d: 1.2, y2: 1 }); break;
    case 'siege': audio.play('PSNTATTK', .9); fx.push({ k: 'txt', s: '!', x: e.x, y: e.y - 20, t: 0, d: .5, y2: 1 }); break;
    case 'morale': audio.play('GOODMRLE', .6); fx.push({ k: 'mor', x: e.x, y: e.y, t: 0, d: .85 }); break; case 'luck': audio.play('GOODLUCK', .6); fx.push({ k: 'luck', x: e.x, y: e.y, t: 0, d: 1 }); break;
    case 'loot': audio.play('PICKUP0' + (1 + (Math.random() * 7 | 0))); fx.push({ k: 'txt', s: `+${e.n} ${RESN[e.k].toLowerCase()}`, x: px(e.x), y: py(e.y), t: 0, d: 1.6, y2: 1 }); break;
    case 'trained': audio.play('GOODMRLE', .7); break; case 'built': case 'upgraded': audio.play('BUILDTWN'); break; case 'recruit': audio.play(SND[e.u] + 'MOVE'); break; case 'place': audio.play(SND[e.u] + 'ATTK', .7); break;
    case 'level': audio.play('NWHEROLV'); break; case 'wave': audio.play('PREBATTL'); audio.music(2 + G.day % 3); break;
    case 'day': audio.music(18); status = { s: `A new day. +${e.inc.castle + e.inc.tax + e.inc.estates} gold.`, t: clock }; break;
    case 'week': audio.music(20, true, 18); say(`Week ${week(G.day)} begins. Your dwellings have new creatures to recruit.`); break;
    case 'win': audio.music(43, true, 18); if (!audio.files[43]) audio.music(29, true, 18); ui = null; break; case 'lose': audio.play('KILLFADE'); audio.music(19, true, 0); ui = null; break;
    case 'arrive': if (e.then === 'castle') openCastle(); else if (e.then.site !== undefined) ui = { k: 'site', i: e.then.site }; break;
  } G.ev.length = 0;
}
function frame(now) {
  requestAnimationFrame(frame); tick(Math.min(.1, (now - last) / 1000 || 0)); last = now;
}
function tick(dt) {
  clock += dt; const hold = ui || paused || G.hero.pending || G.over;
  if (!hold) { acc += dt * (G.phase === 'wave' ? speed : 1); let n = 0; while (acc >= STEP && n++ < 12) { step(G); acc -= STEP; if (G.ev.length) drain(); if (ui || G.hero.pending || G.over) break; } if (n >= 12) acc = 0; } else if (G.ev.length) drain();
  if (!hold && G.hero.moving) { tick.h = (tick.h || 0) + dt; if (tick.h > .32) { tick.h = 0; audio.play('WSND0' + (Math.random() * 3 | 0), .6); } }
  for (const f of fx) f.t += dt * (hold ? 0 : 1); fx = fx.filter(f => f.t < f.d); draw();
}
function draw() {
  hits = []; g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.imageSmoothingEnabled = false; drawPanel(); drawMap();
  if (status && clock - status.t < 4 && !ui) { const w = textW(status.s) + 40; panel(400 - w / 2, 540, Math.max(w, 60), 48); text(status.s, 400, 556, { c: 1 }); }
  if (G.over) drawEnd(); else if (G.hero.pending) drawLevel(); else if (ui) { if (ui.k !== 'msg') hits = []; if (ui.k === 'castle') { drawCastle(); if (ui.rec) drawRecruit(); } else if (ui.k === 'site') drawSite(); else if (ui.k === 'menu') drawMenu(); else if (ui.k === 'diff') drawDiff(); if (ui && ui.ask) drawAsk(); if (ui && status && clock - status.t < 2.5) { const w = textW(status.s) + 60; panel(400 - w / 2, 548, w, 50); text(status.s, 400, 565, { c: 1 }); } }
  // tooltip
  const t = [...hits].reverse().find(q => mouse.x >= q.x && mouse.y >= q.y && mouse.x < q.x + q.w && mouse.y < q.y + q.h && (!q.icn || opaque(q))); let tip = t && t.tip, onMap = !ui && !G.over && !G.hero.pending && mouse.x >= MX && mouse.x < MX + MW * TILE && mouse.y >= MY && mouse.y < MY + MH * TILE; hover = onMap ? mapAt(mouse.x - MX, mouse.y - MY) : null;
  if (hover) tip = hover.site !== undefined ? (G.sites[hover.site].s ? `${G.sites[hover.site].s.n} ${UNITS[G.sites[hover.site].s.u].pl}: click to visit` : 'Empty post: click to ride here') : hover.castle ? `Castle, ${Math.ceil(G.hp)}/${G.hpMax} hit points: click to enter` : hover.loot ? `${hover.loot.n} ${RESN[hover.loot.k].toLowerCase()}: click to collect` : hover.enemy ? `${hover.enemy.n} Peasants, ${hover.enemy.hp} hp each` : null;
  if (tip) { const L = wrap(tip, 230, true), w = Math.max(...L.map(l => textW(l, true))) + 12, h = L.length * 11 + 8, x = Math.max(4, Math.min(W - w - 4, mouse.x + 14)), y = mouse.y + 20 + h > H ? mouse.y - h - 6 : mouse.y + 20; g.fillStyle = '#c8a040'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#2a1608'; g.fillRect(x, y, w, h); L.forEach((l, i) => text(l, x + 6, y + 5 + i * 11, { small: 1 })); }
  const cur = t && t.fn ? 0 : hover ? (hover.castle ? 3 : hover.loot || hover.site !== undefined ? 9 : hover.x !== undefined ? 4 : 0) : 0; setCursor(cur);
}
const curs = {}; let curNow = -1; function setCursor(i) { if (i === curNow) return; curNow = i; if (!curs[i]) curs[i] = `url(${A.sprite('ADVMCO', i).c.toDataURL()}) ${i === 0 ? '0 0' : '12 12'}, auto`; cv.style.cursor = curs[i]; }
function opaque(q) { const s = A.sprite(q.icn, 0), x = Math.floor(mouse.x - q.x), y = Math.floor(mouse.y - q.y); try { return s.c.getContext('2d').getImageData(x, y, 1, 1).data[3] > 0; } catch (e) { return true; } }
function mapAt(x, y) {
  const s = G.sites.findIndex(s => Math.abs(x - s.x) < 20 && y > s.y - (s.s ? 62 : 16) && y < s.y + 14), tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  const loot = G.loot.find(l => l.x === tx && l.y === ty); if (loot) return { loot, x: tx, y: ty }; if (s >= 0) return { site: s }; if (tx >= 2 && tx <= 6 && ty >= 1 && ty <= 5) return { castle: true };
  const e = G.enemies.find(e => !e.dead && Math.abs(x - e.x) < 16 && y > e.y - 60 && y < e.y + 14); if (e) return { enemy: e, x: tx, y: ty }; return passable(tx, ty) ? { x: tx, y: ty } : {};
}
function click(ev) {
  const q = [...hits].reverse().find(q => q.fn && mouse.x >= q.x && mouse.y >= q.y && mouse.x < q.x + q.w && mouse.y < q.y + q.h && (!q.icn || opaque(q))); if (q) return q.fn(ev);
  if (ui || G.over || G.hero.pending) return; const h = mouse.x >= MX && mouse.x < MX + MW * TILE && mouse.y >= MY && mouse.y < MY + MH * TILE ? mapAt(mouse.x - MX, mouse.y - MY) : null; if (!h) return;
  if (h.site !== undefined) { if (nearSite(G, h.site)) ui = { k: 'site', i: h.site }; else act({ t: 'ride', site: h.site, then: { site: h.site } }); } else if (h.castle) goCastle(); else if (h.x !== undefined) act({ t: 'ride', x: h.x, y: h.y });
}
function boot(agg, files) {
  A = agg; if (!audio) audio = new Snd(); audio.files = files; try { Object.assign(vol, JSON.parse(localStorage.getItem('h2td-vol') || '{}')); const d = localStorage.getItem('h2td-diff'); if (DIFFS[d]) diff = d; } catch (e) {} audio.setVol(); audio.ctx.resume();
  cv = document.getElementById('game'); cv.width = W * SCALE; cv.height = H * SCALE; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; document.body.classList.add('play'); fit(); addEventListener('resize', fit);
  const pos = e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; };
  cv.onpointermove = pos; cv.onpointerdown = e => { pos(e); press = { x: mouse.x, y: mouse.y }; }; cv.onpointerup = e => { pos(e); const p = press; press = null; if (p && e.button === 0 && Math.hypot(p.x - mouse.x, p.y - mouse.y) < 12) click(e); }; cv.oncontextmenu = e => e.preventDefault();
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape') { if (ui && ui.ask && ui.k !== 'msg') ui.ask = null; else if (ui && ui.rec) ui.rec = null; else if (ui && ui.build) ui.build = false; else if (ui && ui.k === 'diff') { } else if (ui) closeUi(); else ui = { k: 'menu' }; } else if (k === 'enter' && ui && ui.k === 'msg' && !ui.ask.fn) ui = null; else if (!ui && !G.over && !G.hero.pending) { if (k === 'e') endDay(); if (k === 'c') goCastle(); if (k === 's') speed = speed % 3 + 1; if (k === ' ' && G.phase === 'wave') { paused = !paused; e.preventDefault(); } } });
  let best = 0, bd = 1e9; for (let i = 10; i < 214; i++) { const c = A.pal[i], d = Math.hypot((c & 255) - 62, (c >> 8 & 255) - 30, (c >> 16 & 255) - 8); if (d < bd) { bd = d; best = i; } } for (let i = 10; i <= 36; i++) DRK.remap[i] = best;
  bake(); start(); requestAnimationFrame(frame);
}
function fit() { const s = Math.min(innerWidth / W, innerHeight / H); cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px'; }

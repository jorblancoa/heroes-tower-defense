// ---- Drawing, sound and input ----
const W = 960, H = 608, MX = 16, MY = 16, PX0 = 800, SCALE = 2;
let diff = 'normal', A, G, cv, g, audio, mapCv, frameCv, ui = null, hover = null, mouse = { x: 0, y: 0 }, press = null, hits = [], speed = 1, clock = 0, last = 0, acc = 0, fx = [], paused = false, status = '', aim = null, shake = 0, flash = 0, tips = {}, vol = { fx: .5, mu: .4 };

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
Object.assign(SPR, { goblin: ['GOBLIN','GOBLNFRM',11], orc: ['ORC','ORC__FRM',12], wolf: ['WOLF','WOLF_FRM',14], ogre: ['OGRE','OGRE_FRM',15], troll: ['TROLL','TROLLFRM',17], cyclops: ['CYCLOPS','CYCLOFRM',19], skeleton: ['SKELETON','SKEL_FRM',47], zombie: ['ZOMBIE','ZOMB_FRM',48], mummy: ['MUMMYW','MUMMYFRM',50], vampire: ['VAMPIRE','VAMPIFRM',52], lich: ['LICH','LICH_FRM',54], bonedragon: ['DRAGBONE','DRABNFRM',56], ghost: ['GHOST','GHOSTFRM',59], centaur: ['CENTAUR','CENTRFRM',29], gargoyle: ['GARGOYLE','GARGLFRM',30], griffin: ['GRIFFIN','GRIFFFRM',31], minotaur: ['MINOTAU2','MINOTFRM',33], hydra: ['HYDRA','HYDRAFRM',34], reddragon: ['DRAGRED','DRAGRFRM',36], blackdragon: ['DRAGBLAK','DRAGBFRM',37], sprite: ['SPRITE','SPRITFRM',20], dwarf: ['DWARF','DWARFFRM',21], elf: ['ELF2','ELF__FRM',24], druid: ['DRUID','DRUIDFRM',25], unicorn: ['UNICORN','UNICOFRM',27], phoenix: ['PHOENIX','PHOENFRM',28], halfling: ['HALFLING','HALFLFRM',38], boar: ['BOAR','BOAR_FRM',39], golem: ['GOLEM2','GOLEMFRM',41], roc: ['ROC','ROC__FRM',42], mage: ['MAGE2','MAGE1FRM',44], titan: ['TITANBLA','TITA2FRM',46], eelem: ['EELEM','FELEMFRM',62], aelem: ['AELEM','FELEMFRM',63], felem: ['FELEM','FELEMFRM',64], welem: ['WELEM','FELEMFRM',65] });
Object.assign(SND, { goblin: 'GBLN', orc: 'ORC_', wolf: 'WOLF', ogre: 'OGRE', troll: 'TRLL', cyclops: 'CYCL', skeleton: 'SKEL', zombie: 'ZOMB', mummy: 'MUMY', vampire: 'VAMP', lich: 'LICH', bonedragon: 'BONE', ghost: 'GHST', centaur: 'CNTR', gargoyle: 'GARG', griffin: 'GRIF', minotaur: 'MINO', hydra: 'HYDR', reddragon: 'DRGN', blackdragon: 'DRGN', sprite: 'SPRT', dwarf: 'DWRF', elf: 'ELF_', druid: 'DRUI', unicorn: 'UNIC', phoenix: 'PHOE', halfling: 'HALF', boar: 'BOAR', golem: 'GOLM', roc: 'ROC_', mage: 'MAGE', titan: 'TITN', eelem: 'EELM', aelem: 'AELM', felem: 'FELM', welem: 'WELM' });
const TALL = { cyclops: 82, lich: 88, bonedragon: 100, griffin: 82, minotaur: 82, hydra: 88, reddragon: 100, blackdragon: 100, vampire: 86, cavalry: 97, champion: 97, paladin: 87, crusader: 87 };
const ELC = { fire: ['#ff5a28', '#7c1408'], water: ['#5aa0ff', '#0c2c84'], earth: ['#c88a3c', '#4c2c08'], air: ['#f4ec9c', '#6c6420'] }, ELI = { fire: 8, water: 35, earth: 24, air: 4 }, SPI = { fireball: 9, coldring: 36, meteor: 24, chain: 5, arma: 16 };
function spellIcon(i, x, y, box) { const s = A.sprite('SPELLS', i); if (!s.c) return; const k = Math.min(1, box / Math.max(s.w, s.h)); g.imageSmoothingEnabled = k < 1; g.drawImage(s.c, Math.round(x - s.w * k / 2), Math.round(y - s.h * k / 2), Math.round(s.w * k), Math.round(s.h * k)); g.imageSmoothingEnabled = false; }
function gem(e, x, y, R) { R = R || 5; g.fillStyle = '#000'; g.beginPath(); g.moveTo(x, y - R - 1); g.lineTo(x + R + 1, y); g.lineTo(x, y + R + 1); g.lineTo(x - R - 1, y); g.fill(); g.fillStyle = ELC[e][0]; g.beginPath(); g.moveTo(x, y - R); g.lineTo(x + R, y); g.lineTo(x, y + R); g.lineTo(x - R, y); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 1, y - R + 2, 2, 2); }
const anims = {}; const anim = u => anims[u] || (anims[u] = A.anim(SPR[u][1] + '.BIN'));

// ---- drawing helpers ----
const YEL = { key: 'y', remap: Array.from({ length: 256 }, (_, i) => i >= 10 && i <= 36 ? Math.min(130, 114 + Math.round((i - 10) * 16 / 26)) : i) };
const WHT = Array.from({ length: 256 }, () => 12), BRN = { key: 'b', remap: Array.from({ length: 256 }, (_, i) => i) }; // mud colours for the earth effects, filled in at boot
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
function button(label, x, y, fn, tip, off) { const small = textW(label) > 92, dn = !off && down([x, y, 96, 25]); g.globalAlpha = off ? .55 : 1; raw('SYSTEM', dn ? 12 : 11, x, y); g.globalAlpha = 1; text(label, x + 48 + (dn ? -1 : 0), y + (small ? 9 : 5) + (dn ? 1 : 0), { c: 1, b: 1, small }); if (!off) hit(x, y, 96, 25, fn, tip); }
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
  for (const [i, x, y] of [[142,6,7],[144,15,2],[146,22,12],[148,9,5],[142,18,11],[146,3,14],[144,16,13],[148,12,11],[43,16,11],[47,1,15],[45,22,15],[146,12,15],[142,14,17],[148,19,5]]) T('OBJNGRAS', i, x, y);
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
// The standing frame, to measure the body. HALFLING 1 has one stray pixel far to the left, which makes it look 278 pixels wide: use the next frame there.
const standOf = (a, I) => { const f = a.seq[7][0] || 1; return I[f].w > 200 && a.seq[8].length ? a.seq[8][0] : f; };
const ICE = Array.from({ length: 256 }, () => 12);
function walkShift(u, i) {
  let w = walkFix[u]; if (!w) { const a = anim(u), I = A.icn(SPR[u][0]), mid = f => I[f].x + I[f].w / 2, m = a.seq[2], st = standOf(a, I), big = I[st].w > 50, base = m.reduce((s, f, k) => s + mid(f) - a.xo[2][k], 0) / m.length - mid(st); w = walkFix[u] = {}; m.forEach((f, k) => { w[f] = a.xo[2][k] + base + (big ? mid(st) : 0); }); w.idle = big ? mid(st) : 0; } return w[i] === undefined ? w.idle : w[i];
}
function unitFrame(u, act, at, aim, v) {
  const S = anim(u).seq, L = (a, ms, loop) => { if (!a.length) return 1; const i = Math.floor(at * 1000 / ms); return a[loop ? i % a.length : Math.min(i, a.length - 1)]; };
  if (act === 'walk') return L(S[2], (FOES[u] && FOES[u].fly ? 620 : 44000 / v) / S[2].length, true);
  if (act === 'die') return L(S[13], 90);
  if (act === 'attack') { const shoot = u === 'archer' || u === 'ranger', k = shoot ? 28 + (aim === undefined ? 1 : aim) * 2 : 20, a = [...S[k], ...S[k + 1]]; return L(a, 430 / Math.max(1, a.length)); }
  const q = S[8]; if (FOES[u] && FOES[u].fly) return L(S[2], 620 / S[2].length, true); const c = at % 6; return q.length && c > 5 ? q[Math.min(q.length - 1, Math.floor((c - 5) * q.length))] : S[7][0] || 1;
}
function drawUnit(u, x, y, face, act, at, aim, v, ice) { const i = unitFrame(u, act, at, aim, v || ((UNITS[u] && UNITS[u].spd) || 80) * MOVE_PACE); x -= walkShift(u, i) * (face < 0 ? -1 : 1); if (u === 'vampire' && act === 'walk') y += 14; if (u === 'aelem') { g.fillStyle = 'rgba(255,250,190,.32)'; el(x, y - 42, 17, 38); } spr(SPR[u][0], i, x, y, face < 0 ? { mirror: true } : undefined); if (u === 'aelem') { g.globalAlpha = .7; spr(SPR[u][0], i, x, y, { key: 'w', remap: WHT, mirror: face < 0 }); g.globalAlpha = 1; } if (ice) { g.globalAlpha = .5; spr(SPR[u][0], i, x, y, { key: 'ice', remap: ICE, mirror: face < 0 }); g.globalAlpha = 1; } }
function heroSprite(x, y) {
  const h = G.hero, D = [[18,0],[27,0],[36,0],[27,1],[18,1],[9,1],[0,0],[9,0]][h.dir], i = D[0] + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), o = D[1] ? { mirror: true } : undefined;
  const ox = D[1] ? 16 : -16; { const sh = A.sprite('SHADOW32', Math.min(D[0] + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), A.icn('SHADOW32').length - 1)); if (sh.c) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(sh.c, sh.x - 16, sh.y + 3); g.restore(); } } g.strokeStyle = 'rgba(255,240,140,.8)'; g.beginPath(); g.ellipse(x, y - 1, 17, 7, 0, 0, 7); g.stroke(); spr('KNGT32', i, x + ox, y + 3, o); const fl = { 0: 0, 9: 9, 18: 18, 27: 27, 36: 36 }[D[0]]; if (fl !== undefined) spr('B-FLAG32', fl + (h.moving ? 1 + Math.floor(clock * 14) % 8 : 0), x + ox, y + 3, o);
}

function drawMap() {
  g.save(); g.beginPath(); g.rect(MX, MY, MW * TILE, MH * TILE); g.clip(); g.translate(MX, MY); g.drawImage(mapCv, 0, 0);
  const overlayS = ui && ui.k === 'site' ? ui.i : hover && hover.site !== undefined ? hover.site : null;
  if (overlayS !== null) { const st = G.sites[overlayS]; const a0 = G.hero.army.find(Boolean); let R = 0, u = st.s ? st.s.u : a0 ? a0.u : null; if (u) R = reachOf(st, u); if (R) { const [bx, by] = baseOf(st, u); g.fillStyle = 'rgba(255,240,150,.12)'; g.strokeStyle = 'rgba(255,240,150,.75)'; g.beginPath(); g.arc(bx, by, R, 0, 7); g.fill(); g.stroke(); } g.strokeStyle = '#ffe66e'; g.beginPath(); g.ellipse(st.x, st.y - 2, 25, 12, 0, 0, 7); g.stroke(); }
  // hero's route, with the original green arrows
  if (G.hero.path.length) { const p = [[G.hero.tx, G.hero.ty], ...G.hero.path]; for (let i = 1; i < p.length; i++) { const e = p[i]; const X = px(e[0]), Y = py(e[1]) - 6; g.fillStyle = '#062806'; el(X, Y, i === p.length - 1 ? 9 : 5, i === p.length - 1 ? 6 : 3.6); g.fillStyle = '#6cff6c'; el(X, Y, i === p.length - 1 ? 7 : 3.4, i === p.length - 1 ? 4.4 : 2.4); } }
  const L = [];
  L.push([5 * TILE - 8, () => { for (const [i, a, b] of TOWN) spr('OBJNTOWN', i, (4 + a) * TILE, (4 + b) * TILE); spr('FLAG32', 0, 3 * TILE, 4 * TILE); spr('FLAG32', 1, 5 * TILE, 4 * TILE); }]);
  for (const [k, x, y] of SCENERY) L.push([(y + 1 + TREE[k].b) * TILE - 3, () => { for (const [i, a, b] of TREE[k].t) spr('TREDECI', i, (x + a) * TILE, (y + b) * TILE); }]);
  for (const o of G.loot) L.push([(o.y + 1) * TILE - 2, () => { const i = [13, 1, 5, 9][o.k]; spr('OBJNRSRC', i - 1, (o.x - 1) * TILE, o.y * TILE); spr('OBJNRSRC', i, o.x * TILE, o.y * TILE); }]);
  const tags = [], nw = G.final ? {} : waveFor(G, G.day), nextEls = [nw.el, nw.el2].filter(Boolean);
  for (const st of G.sites) if (st.els.length) { const c = st.els.map(e => ELC[e][0]), a = .75 + .25 * Math.sin(clock * 3 + st.i); g.lineWidth = 3; c.forEach((q, i) => { g.strokeStyle = q; g.globalAlpha = a; g.beginPath(); g.ellipse(st.x, st.y - 2, 25, 12, 0, i * Math.PI, c.length > 1 ? (i + 1) * Math.PI : 7); g.stroke(); }); g.globalAlpha = 1; g.lineWidth = 1; }
  for (const st of G.sites) { if (st.s) { const s = st.s; L.push([s.y, () => { drawUnit(s.u, s.x, s.y, s.face, s.act, s.act === 'attack' ? s.at / (s.q || 1) : s.at + (s.act === 'idle' ? st.i * 1.7 : 0), s.aim); if (s.curseT > 0) spr('BLUEFIRE', Math.floor(clock * 10) % 3, s.x, s.y - 74); }]); tags.push({ x: s.x, y: s.y + 2, n: s.n, own: 1 }); }
    if (st.els.length && !G.final) { const f = nextEls.length ? nextEls.reduce((q, e) => q * elFactor(st.els, e), 1) : 1; if (f !== 1) { const X = st.x - 31, Y = st.y - 1, u = f > 1 ? 1 : -1; g.fillStyle = '#000'; g.beginPath(); g.moveTo(X, Y - 6 * u); g.lineTo(X + 6, Y + 5 * u); g.lineTo(X - 6, Y + 5 * u); g.fill(); g.fillStyle = f > 1 ? '#50e850' : '#ff5040'; g.beginPath(); g.moveTo(X, Y - 4 * u); g.lineTo(X + 4, Y + 4 * u); g.lineTo(X - 4, Y + 4 * u); g.fill(); } }
  }
  for (const st of G.guards || []) { const s = st.s; L.push([s.y + (s.born > 0 ? 40 : 0), () => { g.strokeStyle = ELC[st.els[0]][0]; g.lineWidth = 2; g.globalAlpha = .7; g.beginPath(); g.ellipse(s.x, s.y - 1, 20, 8, 0, 0, 7); g.stroke(); g.lineWidth = 1; g.globalAlpha = s.born > 0 ? 1 - s.born / 1.2 : 1; drawUnit(s.u, s.x, s.y, s.face, s.act, s.act === 'attack' ? s.at / (s.q || 1) : s.at); g.globalAlpha = 1; }]); tags.push({ x: s.x, y: s.y + 2, n: s.n, own: 1, el: st.els[0] }); }
  for (const e of G.enemies) { if (e.d <= 0 && !e.dead) continue; L.push([e.y - 1 + (e.fly ? 8 : 0), () => {
      if (e.dead) { if (e.deadT > 1.6) return; g.globalAlpha = Math.max(0, Math.min(1, (1.6 - e.deadT) * 2)); drawUnit(e.m, e.x, e.y, e.face, 'die', e.deadT); g.globalAlpha = 1; return; }
      if (e.el) { g.fillStyle = ELC[e.el][0]; g.globalAlpha = .4; el(e.x, e.y - 1, e.boss ? 30 : 19, e.boss ? 11 : 7); g.globalAlpha = 1; } if (e.slowT > 0) { g.strokeStyle = '#9fd0ff'; g.beginPath(); g.ellipse(e.x, e.y - 1, e.boss ? 32 : 21, e.boss ? 12 : 8, 0, 0, 7); g.stroke(); }
      const siege = e.act === 'siege'; if (e.rise > 0) g.globalAlpha = Math.min(1, (2 - e.rise) / 1.2); drawUnit(e.m, e.x, e.y, e.face, siege && !e.walk ? (e.at < .43 ? 'attack' : 'idle') : e.hold > 0 ? (e.at % 1.2 < .43 ? 'attack' : 'idle') : 'walk', siege && !e.walk ? e.at : e.hold > 0 ? e.at % 1.2 : FOES[e.m] && FOES[e.m].fly ? e.at : e.d / 44, 1, 44, e.stunT > 0); g.globalAlpha = 1; if (e.trial) { const Y = e.y - 106 + Math.sin(clock * 5) * 3; g.fillStyle = '#000'; g.beginPath(); g.moveTo(e.x - 9, Y - 1); g.lineTo(e.x + 9, Y - 1); g.lineTo(e.x, Y + 11); g.fill(); g.fillStyle = '#ffd840'; g.beginPath(); g.moveTo(e.x - 6, Y + 1); g.lineTo(e.x + 6, Y + 1); g.lineTo(e.x, Y + 8); g.fill(); }
      if (e.stunT > 0) { g.fillStyle = 'rgba(150,215,255,.5)'; el(e.x, e.y - 2, e.boss ? 36 : 22, e.boss ? 13 : 9); } if (e.dotT > 0) spr('BLUEFIRE', 2 + Math.floor(clock * 12 + e.id) % 4, e.x, e.y - 10); }]);
    if (!e.dead) tags.push({ x: e.x, y: e.y + 2, n: e.n, f: e.pool / e.max, el: e.el, vuln: e.vulnT > 0 }); }
  L.push([G.hero.y + 1, () => heroSprite(G.hero.x, G.hero.y)]);
  L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  for (const b of G.shots) { const a = b.ang || 0, up = -a, n = b.k === 'keep' ? 'KEEP' : 'ARCH_MSL', deg = Math.atan2(Math.sin(up), Math.abs(Math.cos(up))) * 180 / Math.PI, ang = b.k === 'keep' ? [90, 67.5, 45, 22.5, 0, -22.5, -45, -67.5, -90] : [90, 45, 26.6, 18.3, 0, -18.3, -26.6, -45, -90], i = ang.reduce((q, v, j) => Math.abs(v - deg) < Math.abs(ang[q] - deg) ? j : q, 0); const els = b.site !== undefined ? G.sites[b.site].els : []; if (els.length) { const q = els[Math.floor(clock * 20) % els.length]; g.strokeStyle = ELC[q][0]; g.lineWidth = 3; g.globalAlpha = .55; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - Math.cos(a) * 26, b.y - Math.sin(a) * 26); g.stroke(); g.lineWidth = 1; g.globalAlpha = 1; } if (els.includes('fire') && !els.includes('air')) spr('FIREBALL', 0, b.x, b.y); else for (let j = 0; j < (b.v || 1); j++) spr(n, i, b.x - Math.cos(a) * [0, 9, 5, 16, 13][j] - Math.sin(a) * [0, 7, -8, 3, -4][j], b.y - Math.sin(a) * [0, 9, 5, 16, 13][j] + Math.cos(a) * [0, 7, -8, 3, -4][j], Math.cos(a) < 0 ? { mirror: true } : undefined); } // big stacks shoot a volley
  for (const f of fx) if (f.k === 'anim') drawFx(f); for (const st of G.sites) postBadge(st); drawTags(tags); for (const f of fx) if (f.k !== 'anim') drawFx(f);
  // castle health
  const f = G.hp / G.hpMax; g.fillStyle = '#000'; g.fillRect(4 * TILE - 34, 14, 100, 8); g.fillStyle = f > .5 ? '#38c838' : f > .25 ? '#e8c020' : '#e03018'; g.fillRect(4 * TILE - 33, 15, Math.round(98 * f), 6);
  g.restore();
}
// What a post itself has, also when it is empty: three training marks and the original spell icon of each element.
function postBadge(st) {
  if (!st.lvl && !st.els.length) return; const a = st.lvl ? 26 : 0, w = a + st.els.length * 17 + 3, X = Math.round(st.x - w / 2), Y = Math.round(st.y + 16);
  g.fillStyle = '#c8a040'; g.fillRect(X, Y, w, 19); g.fillStyle = '#2a1608'; g.fillRect(X + 1, Y + 1, w - 2, 17);
  if (st.lvl) for (let k = 0; k < 3; k++) { g.fillStyle = k < st.lvl ? '#ffd840' : '#5c4020'; g.fillRect(X + 4 + k * 8, Y + 13 - k * 3, 6, 3 + k * 3); }
  st.els.forEach((e, i) => { const x = X + a + 2 + i * 17; g.fillStyle = ELC[e][0]; g.fillRect(x, Y + 2, 16, 15); g.fillStyle = ELC[e][1]; g.fillRect(x + 1, Y + 3, 14, 13); spellIcon(ELI[e], x + 8, Y + 9.5, 13); });
}
const postInfo = st => (st.lvl ? ` Training ${st.lvl} of 3: attacks ${Math.round(st.lvl * TRAIN_SPEED * 100)}% faster, reaches ${Math.round(st.lvl * TRAIN_RANGE * 100)}% farther, holds ${Math.round(st.lvl * TRAIN_ROOM * 100)}% more.` : '') + (st.els.length ? ` ${st.els.map(e => EL[e].name).join(' and ')}: ${POWERS[powerKey(st.els)].txt}` : '');
// Counters are drawn last and nudged apart, so a melee never turns into a pile of unreadable numbers.
function drawTags(tags) {
  tags.sort((a, b) => a.y - b.y || a.x - b.x); const put = [], bad = (X, Y, w) => put.some(p => X < p.X + p.w + 1 && X + w + 1 > p.X && Y < p.Y + 14 && Y + 14 > p.Y);
  for (const t of tags) { t.w = Math.max(18, textW(t.n, true) + 7) + (t.el ? 9 : 0); const X = Math.round(Math.max(1, Math.min(MW * TILE - t.w - 1, t.x - t.w / 2))), Y = Math.round(t.y); t.X = X; t.Y = Y; for (const [a, b] of [[0, 0], [10, 0], [-10, 0], [0, 14], [18, 0], [-18, 0], [10, 14], [-10, 14], [0, 28], [18, 14], [-18, 14], [10, 28], [-10, 28]]) if (!bad(X + a, Y + b, t.w)) { t.X = X + a; t.Y = Y + b; break; } put.push(t); }
  for (const t of put) { g.fillStyle = t.vuln ? '#ffb040' : '#c8b46c'; g.fillRect(t.X, t.Y, t.w, 13); g.fillStyle = t.own ? '#40208c' : '#7c1414'; g.fillRect(t.X + 1, t.Y + 1, t.w - 2, 11); if (t.f !== undefined && t.f < .999) { g.fillStyle = '#1c0404'; g.fillRect(t.X + 1, t.Y + 10, t.w - 2, 2); g.fillStyle = t.f > .5 ? '#48e048' : t.f > .25 ? '#f0d030' : '#ff5030'; g.fillRect(t.X + 1, t.Y + 10, Math.max(1, Math.round((t.w - 2) * t.f)), 2); } if (t.el) gem(t.el, t.X + 6, t.Y + 6, 3); text(t.n, t.X + (t.el ? 9 : 0) + (t.w - (t.el ? 9 : 0)) / 2, t.Y + 1, { c: 1, small: 1 }); }
}
function drawOverlay() { // boss bars, spell bar and big announcements, over the map
  const B = G.enemies.filter(e => e.boss && !e.dead && e.d > 0).slice(0, 3); B.forEach((e, i) => { const w = B.length > 1 ? 172 : 260, x = Math.round(430 + (i - (B.length - 1) / 2) * (w + 8) - w / 2), y = 20; g.fillStyle = '#c8a040'; g.fillRect(x - 1, y - 1, w + 2, 16); g.fillStyle = '#2a0808'; g.fillRect(x, y, w, 14); g.fillStyle = e.trial ? ELC[e.trial][1] : '#b01c1c'; g.fillRect(x, y, Math.round(w * e.pool / e.max), 14); if (e.el) gem(e.el, x + 9, y + 7, 4); text(e.trial ? `Defeat the ${FOES[e.m].name}` : e.n > 1 ? FOES[e.m].pl : FOES[e.m].name, x + w / 2 + 5, y + 3, { c: 1, small: 1 }); });
  const ks = Object.keys(SPELLS), book = G.built.mage || ELEMENTS.some(e => G.el[e]); if (book) { const M = mpMax(G); g.fillStyle = '#c8a040'; g.fillRect(277, 530, 246, 10); g.fillStyle = '#0c1440'; g.fillRect(278, 531, 244, 8); g.fillStyle = '#3c6cf0'; g.fillRect(278, 531, Math.round(244 * G.mp / M), 8); text(`${Math.floor(G.mp)}/${M}`, 262, 531, { r: 1, small: 1 }); if (!ui) hit(277, 528, 246, 13, null, 'Spell points. They refill over time, each day, and when you call a wave early'); }
  if (book) ks.forEach((k, i) => { const x = 278 + i * 50, y = 542, l = spellLvl(G, k), cd = G.cds[k] > 0 ? G.cds[k] / SPELLS[k].cd : 0, poor = l && G.mp < SPELLS[k].mp, on = aim === k; g.fillStyle = on ? '#fff0a0' : '#c8a040'; g.fillRect(x, y, 44, 44); g.fillStyle = l ? '#243c44' : '#221a14'; g.fillRect(x + 1, y + 1, 42, 42); g.globalAlpha = !l ? .25 : poor ? .45 : 1; spellIcon(SPI[k], x + 22, y + 22, 38); g.globalAlpha = 1; if (cd) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x + 1, y + 1, 42, Math.ceil(42 * cd)); text(Math.ceil(G.cds[k]), x + 22, y + 15, { c: 1 }); } text(i + 1, x + 4, y + 3, { small: 1, y: 1 }); if (l) text(SPELLS[k].mp, x + 41, y + 34, { r: 1, small: 1, g: poor }); if (!ui && !G.over) hit(x, y, 44, 44, () => pickSpell(k), `${SPELLS[k].name}${l ? ' level ' + l : ' (locked)'}, ${SPELLS[k].mp} spell points. ${SPELLS[k].txt}${l ? '' : SPELLS[k].el ? ' Defeat the ' + EL[SPELLS[k].el].name + ' Elemental to learn it.' : ''}`, { bar: 1 }); });
  if (aim && SPELLS[aim]) { const s = SPELLS[aim], x = mouse.x, y = mouse.y; g.fillStyle = 'rgba(20,8,0,.8)'; g.fillRect(400 - 175, 508, 350, 16); text(s.r ? `${s.name}: click a target. Right-click cancels` : `${s.name}: click anywhere on the map. Right-click cancels`, 400, 512, { c: 1, small: 1, y: 1 }); if (s.r && x < 784 && y < 592) { g.save(); g.beginPath(); g.rect(MX, MY, MW * TILE, MH * TILE); g.clip(); g.strokeStyle = s.el ? ELC[s.el][0] : '#fff'; g.fillStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, s.r, s.r / 1.25, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1; g.restore(); } }
  if (paused) { if (!ui) drawPause(); } else if (banner && clock - banner.t < banner.d) { const t = clock - banner.t, a = Math.min(1, t * 5, (banner.d - t) * 2), w = Math.max(textW(banner.s), textW(banner.s2 || '', true)) + 70; g.globalAlpha = a; g.fillStyle = 'rgba(20,8,0,.82)'; g.fillRect(400 - w / 2, 42, w, banner.s2 ? 46 : 32); g.fillStyle = '#c8a040'; g.fillRect(400 - w / 2, 41, w, 1); g.fillRect(400 - w / 2, 42 + (banner.s2 ? 46 : 32), w, 1); text(banner.s, 400, 50, { c: 1, y: 1 }); if (banner.s2) text(banner.s2, 400, 70, { c: 1, small: 1 }); g.globalAlpha = 1; }
}
// While paused the hero does not ride, so orders never run: make it impossible to miss. At the top, to keep the road and the level-up card in view.
function resume() { paused = false; }
function drawPause() {
  const w = 300, h = 62, x = 400 - w / 2, y = 42; g.fillStyle = Math.sin(clock * 4) > 0 ? '#fff0a0' : '#c8a040'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#2a1608'; g.fillRect(x, y, w, h);
  g.save(); g.translate(400, y + 7); g.scale(2, 2); text('PAUSED', 0, 0, { c: 1, y: 1 }); g.restore();
  text(orders.length ? `Click here or press Space: ${orders.length} order${orders.length > 1 ? 's are' : ' is'} waiting` : 'Click here or press Space to continue', 400, y + 46, { c: 1, small: 1 }); hit(x, y, w, h, resume, 'Continue (Space)');
}
let banner = null; const shout = (s, s2, d) => { if (banner && banner.d > 3 && clock - banner.t < banner.d && !d) return; banner = { s, s2, t: clock, d: d || 2.6 }; };
function pickSpell(k) { if (spellLvl(G, k) < 1) { act({ t: 'cast', k }); return; } if (G.cds[k] > 0 || G.mp < SPELLS[k].mp) { status = { s: G.cds[k] > 0 ? 'This spell is not ready.' : `Not enough spell points: ${SPELLS[k].name} needs ${SPELLS[k].mp}.`, t: clock }; return; } aim = k; }
const port = () => 'PORT000' + HEROES[G.hid].port;
function drawPanel() {
  g.drawImage(frameCv, 0, 0); const h = G.hero, x = PX0; // --- hero
  g.fillStyle = '#c8a040'; g.fillRect(x + 20, 21, 105, 97); raw(port(), 0, x + 22, 23); text(HEROES[G.hid].name, x + 72, 121, { c: 1, small: 1 });
  text(`Level ${h.lvl}   Atk ${h.a}   Def ${h.d}`, x + 72, 134, { c: 1, small: 1, y: 1 }); const a = XP_FOR(h.lvl), b = XP_FOR(h.lvl + 1); g.fillStyle = '#000'; g.fillRect(x + 12, 147, 120, 5); g.fillStyle = '#c8a040'; g.fillRect(x + 13, 148, Math.round(118 * Math.min(1, (h.xp - a) / (b - a))), 3);
  let i = 0; for (const k in h.skills) { const s = A.sprite('SECSKILL', SKILLS[k].icon).c; g.drawImage(s, 8, 4, 58, 56, x + 5 + i * 23, 154, 20, 20); hit(x + 5 + i * 23, 154, 20, 20, null, `${LEVEL_NAME[h.skills[k]-1]} ${SKILLS[k].name}: ${SKILLS[k].txt(SKILLS[k].v[h.skills[k]-1])}`); i++; }
  // --- army
  text('Army', x + 72, 194, { c: 1, small: 1, y: 1 }); for (let j = 0; j < 5; j++) { const s = h.army[j], X = x + 4 + j * 28; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, 206, 25, 46); if (s) { const q = A.sprite('MONS32', SPR[s.u][2]); g.save(); g.beginPath(); g.rect(X, 206, 25, 33); g.clip(); g.drawImage(q.c, X + 12 - q.w / 2, 239 - q.h); g.restore(); text(s.n, X + 13, 242, { c: 1, small: 1 }); hit(X, 206, 25, 46, null, `${s.n} ${s.n > 1 ? UNITS[s.u].pl : UNITS[s.u].name}. ${UNITS[s.u].role}`); } }
  icnBtn('ADVBTNS', 4, x + 0, 262, () => goCastle(), 'Castle: build and recruit (C)'); if (!G.builtToday && CELLS.some(k0 => { const u = upgOf(k0), k = G.built[k0] && u ? u : k0; return buildStatus(G, k) === 'ok'; })) { g.fillStyle = G.timer < 15 && Math.sin(clock * 9) > 0 ? '#ff5020' : '#208c20'; el(x + 30, 268, 6, 6); text('+', x + 30, 263, { c: 1, small: 1 }); } icnBtn('ADVBTNS', 6, x + 36, 262, openMage, G.built.mage ? `Elements (M). ${G.summons} challenge${G.summons === 1 ? '' : 's'} left` : 'Elements (M): build the Mage Guild to challenge elementals');
  if (G.built.mage && G.summons > 0 && ELEMENTS.some(e => G.el[e] < 3)) { g.fillStyle = Math.sin(clock * 5) > 0 ? '#c03010' : '#801808'; el(x + 66, 268, 6, 6); text(G.summons, x + 66, 264, { c: 1, small: 1 }); }
  icnBtn('ADVBTNS', 2, x + 72, 262, () => { speed = speed % 3 + 1; }, `Game speed: ${speed}x (S)`); icnBtn('ADVBTNS', 14, x + 108, 262, () => { ui = { k: 'menu' }; }, 'Options (Esc)');
  text(`${DIFFS[G.diff].name}, speed ${speed}x`, x + 72, 301, { c: 1, small: 1 });
  if (G.final) { const left = G.spawns.reduce((a, s) => a + s.left, 0) + G.enemies.filter(e => !e.dead).length; text('The last wave!', x + 72, 326, { c: 1, y: 1 }); text(`${left} stack${left === 1 ? '' : 's'} left`, x + 72, 348, { c: 1 }); }
  else { const w = waveFor(G, G.day), q = A.sprite('MONS32', SPR[w.m][2]); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 4, 315, 38, 40); if (q.c) g.drawImage(q.c, x + 23 - q.w / 2, 352 - q.h); if (w.el) gem(w.el, x + 36, 321, 4); if (w.el2) gem(w.el2, x + 36, 332, 4);
    text(w.pl, x + 47, 316, { small: 1, y: 1 }); text(w.boss ? w.stacks > 1 ? 'Two bosses' : 'Boss + escort' : `${w.stacks} stacks of ${w.count}`, x + 47, 329, { small: 1 }); if (w.el2) { const cs = [w.el, w.el2].map(q => ELEMENTS.find(e => EL[e].beats === q)), n = text('Weak to', x + 47, 342, { small: 1 }); gem(cs[0], x + 47 + n + 7, 346, 4); gem(cs[1], x + 47 + n + 18, 346, 4); } else if (w.el) { const c = ELEMENTS.find(e => EL[e].beats === w.el), n = text('Weak:', x + 47, 342, { small: 1 }); gem(c, x + 47 + n + 9, 346, 4); text(EL[c].name, x + 47 + n + 17, 342, { small: 1, y: 1 }); } else text(G.day > 3 ? 'No element' : `${w.hp} hp each`, x + 47, 342, { small: 1 }); hit(x + 4, 315, 138, 40, null, `Next wave: ${w.pl}, ${w.hp} hp each. ${w.boss ? 'The boss' : 'Each stack'} pays ${killGold(G, w.boss)} gold. ${w.trait ? w.trait + '. ' : ''}${FOES[w.m].fly ? 'Only Archers, Rangers, spells, elemental guards and the castle can hit flyers. ' : ''}${w.el ? [w.el, w.el2].filter(Boolean).map(q => `${EL[q].name} stacks are weak to ${EL[ELEMENTS.find(e => EL[e].beats === q)].name} and resist ${EL[EL[q].beats].name}.`).join(' ') : 'No element.'}`);
    const urgent = G.timer < 8 && Math.sin(clock * 9) > 0; button(`${Math.floor(Math.max(0, G.timer) / 60)}:${String(Math.floor(Math.max(0, G.timer)) % 60).padStart(2, '0')}   +${Math.ceil(G.timer * 8)}`, x + 24, 364, callWave, `Call the wave now for ${Math.ceil(G.timer * 8)} gold (E)`); if (urgent) { g.strokeStyle = '#ff4020'; g.lineWidth = 2; g.strokeRect(x + 24, 364, 96, 25); g.lineWidth = 1; } }
  if (paused || !G.final) { const F = G.final ? {} : FOES[waveFor(G, G.day).m]; text(paused ? 'PAUSED (Space)' : F.fly ? 'Flying: only ranged hits' : 'click to call early', x + 72, 390, { c: 1, small: 1, y: paused || F.fly || F.armor }); }
  if (h.pending) { const Y = 124 + Math.sin(clock * 6) * 1.5; g.fillStyle = '#7c1414'; g.fillRect(x + 22, 95, 101, 20); text('Level up!', x + 72, 98, { c: 1, y: Math.sin(clock * 6) > 0 }); hit(x + 20, 21, 105, 97, () => { lvHide = 0; }, 'Choose a new skill (L)'); }
  // --- kingdom
  text(`Week ${week(G.day)}, Day ${dow(G.day)}`, x + 72, 420, { c: 1 }); text(`Castle ${Math.ceil(G.hp)}/${G.hpMax}`, x + 72, 440, { c: 1, small: 1, y: 1 });
  for (let r = 0; r < 4; r++) { const X = x + 36 + (r % 2) * 72, Y = 462 + (r >> 1) * 52, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y + 30 - s.h); text(G.res[r], X, Y + 34, { c: 1, small: 1 }); hit(X - 34, Y, 68, 44, null, RESN[r]); }
  const inc = income(G); text(`+${inc.castle + inc.tax + inc.estates} a day, +${killsToday()} kills`, x + 72, 566, { c: 1, small: 1 }); hit(x + 2, 562, 140, 14, null, `Gold: ${inc.castle + inc.tax + inc.estates} each new day, and ${killsToday()} from kills today`);
  if (G.built.market && !G.final) { const paid = clock - intPaid.t < 3 && clock >= intPaid.t; text(paid ? `Interest: +${intPaid.n}!` : `Interest: +${interest(G)} next day`, x + 72, 451, { c: 1, small: 1, y: paid }); hit(x + 2, 449, 140, 12, null, `The Marketplace pays 10% of your unspent gold when the next day starts, at most ${INTEREST_MAX}. Call the wave early to get it now`); }
  if (G.builtToday === false) text('You can build today', x + 72, 579, { c: 1, small: 1, y: 1 });
}
// ---- castle screen ----
const ORDER = [['farm','TWNKWEL2'],['castle','TWNKCSTL'],['fort','TWNKSPEC'],['lturret','TWNKLTUR'],['rturret','TWNKRTUR'],['moat','TWNKMOAT'],['archery','TWNKDW_1'],['archery2','TWNKUP_1'],['market','TWNKMARK'],['tavern','TWNKTVRN'],['mage','TWNKMAGE'],['joust','TWNKDW_4'],['joust2','TWNKUP_4'],['cathedral','TWNKDW_5'],['cathedral2','TWNKUP_5'],['hut','TWNKDW_0'],['smith','TWNKDW_2'],['smith2','TWNKUP_2'],['armory','TWNKDW_3'],['armory2','TWNKUP_3'],['well','TWNKWELL'],['statue','TWNKSTAT']];
const ICON = { mage: 0, market: 10, hut: 19, archery: 20, archery2: 25, smith: 21, smith2: 26, armory: 22, armory2: 27, joust: 23, joust2: 28, cathedral: 24, cathedral2: 29, tavern: 2, well: 4, statue: 7, lturret: 8, rturret: 9, farm: 11, moat: 12, fort: 13 };
const CELLS = ['hut','archery','smith','armory','joust','cathedral','mage','market','well','farm','tavern','statue','lturret','rturret','moat','fort'];
const upgOf = k => Object.keys(BUILDINGS).find(b => BUILDINGS[b].upg === k);
const X0 = 80, Y0 = 56, DW = ['hut','archery','smith','armory','joust','cathedral'];
function drawTown() {
  raw('TOWNBKG0', 0, X0, Y0); const fadeK = ui.fade && clock - ui.fade.t < 1.6 ? ui.fade.k : null;
  for (const [k, n] of ORDER) { if (k !== 'castle' && !G.built[k]) continue; const u = upgOf(k); if (u && G.built[u] && u !== fadeK) continue; g.globalAlpha = k === fadeK ? Math.min(1, (clock - ui.fade.t) / 1.5) : 1; spr(n, k === 'mage' ? Math.min(4, Math.floor(ELEMENTS.reduce((a, e) => a + G.el[e], 0) / 2)) : 0, X0, Y0); const m = A.icn(n).length; if (m > 1 && k !== 'mage') spr(n, 1 + Math.floor(clock * 7) % (m - 1), X0, Y0); g.globalAlpha = 1;
    const dw = BUILDINGS[k] && (BUILDINGS[k].upg || k); if (DW.includes(dw)) { const s = A.icn(n)[0]; hit(X0 + s.x, Y0 + s.y, s.w, s.h, () => openRecruit(dw), `${BUILDINGS[k].name}: recruit ${UNITS[curUnit(G, dw)].pl}`, { icn: n }); } if (k === 'market') { const s = A.icn(n)[0]; hit(X0 + s.x, Y0 + s.y, s.w, s.h, () => { ui.trade = true; }, 'Marketplace: buy or sell wood, ore and crystal', { icn: n }); } }
}
function drawCastle() {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(MX, MY, MW * TILE, MH * TILE); g.fillStyle = '#000'; g.fillRect(X0 - 2, Y0 - 2, 644, 484);
  if (ui.build) return drawBuild();
  g.drawImage(A.sprite('STONEBAK', 0).c, 0, 0, 640, 224, X0, Y0 + 256, 640, 224); drawTown(); raw('CASLBAR', 0, X0, Y0 + 254); text(atGate(G) ? 'Castle of ' + HEROES[G.hid].name : HEROES[G.hid].name + (paused ? ' cannot ride while paused' : ' is riding home') + (orders.length ? `: ${orders.length} order${orders.length > 1 ? 's' : ''} waiting` : '...'), X0 + 320, Y0 + 256, { c: 1 });
  DW.forEach((k, j) => { const x = X0 + 8 + j * 86, y = Y0 + 280; g.fillStyle = '#c8a040'; g.fillRect(x, y, 82, 92); g.fillStyle = '#1c2c30'; g.fillRect(x + 1, y + 1, 80, 90); if (G.built[k]) { const u = curUnit(G, k), n = G.avail[k] || 0; g.drawImage(A.sprite('STRIP', 4).c, 0, 0, 80, 78, x + 1, y + 1, 80, 78); const q = A.sprite(monPic(u), 0), sc = Math.min(1, 74 / q.h); g.drawImage(q.c, x + 41 - q.w * sc / 2, y + 79 - q.h * sc, q.w * sc, q.h * sc); text(`${n} available`, x + 41, y + 81, { c: 1, small: 1, y: n > 0 }); hit(x, y, 82, 92, () => openRecruit(k), `Recruit ${UNITS[u].pl}: ${UNITS[u].cost} gold each. ${UNITS[u].role} ${n} available, +${growth(G, k)} each week`); } else { let yy = y + 34; for (const l of wrap(BUILDINGS[k].name, 74, true)) { text(l, x + 41, yy, { c: 1, small: 1, g: 1 }); yy += 12; } text('not built', x + 41, yy, { c: 1, small: 1, g: 1 }); hit(x, y, 82, 92, () => { ui.build = true; }, `Build the ${BUILDINGS[k].name} first`); } });
  const aY = Y0 + 380; g.fillStyle = '#c8a040'; g.fillRect(X0 + 8, aY, 82, 92); g.drawImage(A.sprite(port(), 0).c, 10, 0, 80, 90, X0 + 9, aY + 1, 80, 90);
  for (let j = 0; j < 5; j++) { const x = X0 + 94 + j * 86, s = G.hero.army[j]; g.fillStyle = '#c8a040'; g.fillRect(x, aY, 82, 92); g.fillStyle = '#5a3a1c'; g.fillRect(x + 1, aY + 1, 80, 90); if (s) { g.drawImage(A.sprite('STRIP', 4).c, 0, 0, 80, 78, x + 1, aY + 1, 80, 78); const q = A.sprite(monPic(s.u), 0), sc = Math.min(1, 74 / q.h); g.drawImage(q.c, x + 41 - q.w * sc / 2, aY + 78 - q.h * sc, q.w * sc, q.h * sc); text(s.n, x + 41, aY + 81, { c: 1, small: 1 }); const c = upgradeCost(G, s); hit(x, aY, 82, 92, c === null ? null : () => ask(`Upgrade ${s.n} ${UNITS[s.u].pl} to ${UNITS[UNITS[s.u].up].pl} for ${c} gold?`, () => act({ t: 'upgrade', slot: j })), `${s.n} ${UNITS[s.u].pl}. ${c === null ? UNITS[s.u].role : 'Click to upgrade for ' + c + ' gold'}`); } }
  const rx = X0 + 530; for (let r = 0; r < 4; r++) { const X = rx + 27 + (r % 2) * 52, Y = Y0 + 284 + (r >> 1) * 48, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y + 30 - s.h); text(G.res[r], X, Y + 32, { c: 1, small: 1 }); }
  if (G.built.market) { text('Trade', rx + 53, Y0 + 274, { c: 1, small: 1, y: 1 }); hit(rx, Y0 + 274, 104, 98, () => { ui.trade = true; }, 'Buy or sell wood, ore and crystal at the Marketplace (T)'); }
  button('Buy all', rx + 3, Y0 + 378, () => act({ t: 'recruitAll' }), `Recruit everything you can afford, best creatures first (R). All of them cost ${DW.reduce((a, k) => a + (G.built[k] ? (G.avail[k] || 0) * UNITS[curUnit(G, k)].cost : 0), 0)} gold`, !DW.some(k => G.built[k] && G.avail[k])); button('Build', rx + 3, Y0 + 410, () => { ui.build = true; }, G.builtToday ? 'You have already built today' : 'Construct a building'); button('Exit', rx + 3, Y0 + 442, closeUi, 'Back to the map (Esc)');
}
function drawBuild() {
  g.drawImage(A.sprite('STONEBAK', 0).c, X0, Y0); raw('CASLBAR', 0, X0, Y0); text(G.builtToday ? 'You have already built today' : 'Choose a building', X0 + 320, Y0 + 2, { c: 1 });
  CELLS.forEach((k0, j) => { const u = upgOf(k0), k = G.built[k0] && u ? u : k0, row = Math.floor(j / 4), x = X0 + 22 + (j % 4) * 150 + (row === 3 ? 0 : 0), y = Y0 + 32 + row * 84, s = buildStatus(G, k); g.fillStyle = '#c8a040'; g.fillRect(x, y, 137, 59); raw('CSTLKNGT', ICON[k], x + 1, y + 1); raw('CASLXTRA', s === 'ok' || s === 'built' ? 1 : 2, x, y + 58); if (s === 'built') raw('BUILDING', 0, x, y + 58);
    const m = { built: 11, req: 12, today: 12, money: 13 }[s]; if (m) { const q = A.sprite('TOWNWIND', m); if (q.c) g.drawImage(q.c, x + 132 - q.w, y + 55 - q.h); } text(BUILDINGS[k].name, x + 68, y + 61, { c: 1, small: 1 }); hit(x, y, 137, 72, () => { if (s === 'built') { if (k === 'market') ui.trade = true; return; } ui.ask = { build: k }; }, `${BUILDINGS[k].name}: ` + { built: k === 'market' ? 'click to trade' : 'already built', ok: costStr(BUILDINGS[k].cost), today: 'you have already built today', money: 'not enough resources, ' + costStr(BUILDINGS[k].cost), req: 'requires ' + BUILDINGS[k].req.filter(r => !G.built[r]).map(r => BUILDINGS[r].name).join(', ') }[s]); });
  for (let r = 0; r < 4; r++) { const X = X0 + 60 + r * 90, s = A.sprite('RESOURCE', RES[r]); g.drawImage(s.c, X - s.w / 2, Y0 + 446 - s.h); text(G.res[r], X, Y0 + 452, { c: 1, small: 1 }); } button('Back', X0 + 524, Y0 + 436, () => { ui.build = false; }, 'Back to the castle');
}
const costStr = c => c.map((v, i) => v ? v + ' ' + RESN[i].toLowerCase() : 0).filter(Boolean).join(', ');
function drawAsk() {
  const q = ui.ask; hits = []; const w = 360, x = 400 - w / 2;
  if (q.build) { const b = BUILDINGS[q.build], s = buildStatus(G, q.build), y = 130, need = b.req.filter(r => !G.built[r]).map(r => BUILDINGS[r].name); panel(x, y, w, 330); g.fillStyle = '#c8a040'; g.fillRect(400 - 69, y + 32, 137, 59); raw('CSTLKNGT', ICON[q.build], 400 - 68, y + 33); text(b.name, 400, y + 98, { c: 1, y: 1 }); let yy = y + 122; for (const l of wrap(b.txt, 290)) { text(l, 400, yy, { c: 1 }); yy += 17; }
    if (s !== 'ok') { yy += 4; for (const l of wrap(s === 'req' ? 'Requires: ' + need.join(', ') : s === 'today' ? 'Only one building each day' : 'You cannot afford this yet', 290)) { text(l, 400, yy, { c: 1, y: 1 }); yy += 17; } }
    const list = b.cost.map((v, i) => [v, i]).filter(v => v[0]); list.forEach(([v, r], i) => { const X = 400 + (i - (list.length - 1) / 2) * 80, p = A.sprite('RESOURCE', RES[r]); g.drawImage(p.c, X - p.w / 2, y + 262 - p.h); text(v, X, y + 265, { c: 1, small: 1, y: G.res[r] < v }); });
    button('Okay', x + 44, y + 285, () => { const k = q.build; ui.ask = null; const done = act({ t: 'build', k }); if (!ui) return; if (done) { ui.build = false; ui.fade = { k, t: clock }; } }, '', s !== 'ok'); if (G.built.market && b.cost.some((v, i) => i && G.res[i] < v)) button('Trade', 352, y + 285, () => { ui.ask = null; ui.trade = true; }, 'Buy what is missing at the Marketplace'); button('Cancel', x + w - 140, y + 285, () => { ui.ask = null; }); return; }
  const lines = wrap(q.s, 290), hgt = 110 + lines.length * 17 + (q.pic ? 40 : 0), y = 300 - hgt / 2; panel(x, y, w, hgt); let yy = y + 34; for (const l of lines) { text(l, 400, yy, { c: 1 }); yy += 17; }
  if (q.fn) { button('Yes', x + 44, y + hgt - 52, () => { ui.ask = null; if (ui.k === 'msg') ui = null; q.fn(); }); button('No', x + w - 140, y + hgt - 52, () => { ui.ask = null; if (ui && ui.k === 'msg') ui = null; }); } else button('Okay', 352, y + hgt - 52, () => { ui.ask = null; if (ui.k === 'msg') { ui = null; if (q.then) q.then(); } });
}
function drawTrade() { // the Marketplace: buy what a building needs, sell what is left over
  hits = []; const w = 440, h = 306, x = 400 - w / 2, y = 140; panel(x, y, w, h); text('Marketplace', 400, y + 28, { c: 1, y: 1 }); text(`You have ${G.res[0]} gold`, 400, y + 48, { c: 1 });
  [1, 2, 3].forEach((r, i) => { const Y = y + 76 + i * 50, s = A.sprite('RESOURCE', RES[r]), name = RESN[r].toLowerCase(), sell = Math.min(5, G.res[r]); g.drawImage(s.c, x + 62 - s.w / 2, Y + 26 - s.h); text(`${G.res[r]} ${name}`, x + 62, Y + 28, { c: 1, small: 1 });
    [1, 5].forEach((n, j) => button(`Buy ${n}`, x + 108 + j * 100, Y + 4, () => act({ t: 'trade', k: r, n }), `Buy ${n} ${name} for ${n * TRADE_BUY} gold`, G.res[0] < n * TRADE_BUY)); button(`Sell ${sell || 5}`, x + 308, Y + 4, () => act({ t: 'trade', k: r, n: -sell }), `Sell ${sell} ${name} for ${sell * TRADE_SELL} gold`, !sell); });
  text(`Buy for ${TRADE_BUY} gold each, sell for ${TRADE_SELL}`, 400, y + 230, { c: 1, small: 1, y: 1 }); button('Okay', 352, y + 254, () => { ui.trade = false; });
}
function openRecruit(dw) { ui.rec = { dw, n: 0 }; const u = UNITS[curUnit(G, dw)]; ui.rec.n = Math.min(G.avail[dw] || 0, Math.floor(G.res[0] / u.cost)); }
function drawRecruit() { // the original recruit window
  hits = []; const r = ui.rec, k = curUnit(G, r.dw), u = UNITS[k], x = 240, y = 140, max = Math.min(G.avail[r.dw] || 0, Math.floor(G.res[0] / u.cost)); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 14, y + 14, 321, 304); raw('RECRBKG', 0, x, y); r.n = Math.max(0, Math.min(max, r.n));
  text(`Recruit ${u.pl}`, x + 160, y + 25, { c: 1 }); drawUnit(k, x + 70, y + 130, 1, 'idle', clock); g.drawImage(A.sprite('RESOURCE', 6).c, x + 176, y + 74); text(u.cost, x + 204, y + 103, { c: 1, small: 1 }); text(`Available: ${G.avail[r.dw] || 0}`, x + 70, y + 145, { c: 1, small: 1 }); text('Number to buy:', x + 70, y + 163, { c: 1, small: 1 }); text(r.n, x + 167, y + 160, { c: 1 });
  let yy = y + 190; for (const l of wrap(u.role, 270, true)) { text(l, x + 160, yy, { c: 1, small: 1, y: 1 }); yy += 12; } text(`Attack ${u.a}   Damage ${u.lo === u.hi ? u.lo : u.lo + '-' + u.hi}   Total cost ${r.n * u.cost}`, x + 160, y + 222, { c: 1, small: 1 });
  hit(x + 208, y + 154, 22, 13, () => r.n++); hit(x + 208, y + 168, 22, 13, () => r.n--); hit(x + 234, y + 155, 62, 26, () => { r.n = max; }); hit(x + 34, y + 249, 96, 25, () => { if (r.n) act({ t: 'recruit', dw: r.dw, n: r.n }); ui.rec = null; }); hit(x + 187, y + 249, 96, 25, () => { ui.rec = null; });
}
function drawSite() {
  const st = G.sites[ui.i], s = st.s, x = 160, y = 70, w = 480, h = 420, cx = 400; panel(x, y, w, h); text(s ? `${s.n}/${capOf(st, s.u)} ${UNITS[s.u].pl}` : 'Empty post', cx, y + 26, { c: 1, y: 1 }); if (!nearSite(G, ui.i)) text(HEROES[G.hid].name + (paused ? ' cannot ride while paused' : ' is riding there') + (orders.length ? `: ${orders.length} order${orders.length > 1 ? 's' : ''} waiting` : '. You can already give orders'), cx, y + 43, { c: 1, small: 1 });
  if (s) { drawUnit(s.u, x + 78, y + 146, 1, 'idle', clock); const u = UNITS[s.u]; let yy = y + 58; for (const l of wrap(u.role, 290)) { text(l, x + 150, yy); yy += 17; } text(`Attack ${u.a} + ${G.hero.a} from the hero.  Damage ${u.lo === u.hi ? u.lo : u.lo + '-' + u.hi} each`, x + 150, yy + 3, { small: 1 }); const c = upgradeCost(G, s); if (u.up) button('Upgrade', x + 248, y + 112, () => act({ t: 'upgrade', site: ui.i }), c === null ? '' : `Upgrade to ${UNITS[u.up].pl} for ${c} gold (U)`, c === null || c > G.res[0]); if (u.up) text(c !== null ? `${c} gold` : 'needs building', x + 296, y + 139, { c: 1, small: 1, y: c !== null }); button('Pick up', x + 146, y + 112, () => act({ t: 'take', site: ui.i }), 'Return this stack to the hero (P)'); }
  else { let yy = y + 60; for (const l of wrap('Choose a stack from your army to guard this part of the road.', 380)) { text(l, cx, yy, { c: 1 }); yy += 17; } }
  { const l = st.lvl, max = l >= 3; button('Train', x + 350, y + 112, () => act({ t: 'train', site: ui.i }), max ? '' : `Train to level ${l + 1} for ${TRAIN[l]} gold: the stack here attacks ${Math.round(TRAIN_SPEED * 100)}% faster, reaches farther${s ? ` and has room for ${capOf({ lvl: l + 1 }, s.u)}` : ' and can be larger'} (T)`, max || G.res[0] < TRAIN[l]); text(max ? 'fully trained' : `level ${l + 1}: ${TRAIN[l]} gold`, x + 398, y + 139, { c: 1, small: 1, y: 1 }); }
  // elements
  const Y = y + 158; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 28, Y, w - 56, 84); const P = st.els.length ? POWERS[powerKey(st.els)] : null, lv = powerLvl(G, st.els);
  ELEMENTS.forEach((e, i) => { const X = x + 38 + i * 48, has = st.els.includes(e), can = G.el[e] > 0 && !has && st.els.length < 2; g.fillStyle = has ? ELC[e][0] : '#c8a040'; g.fillRect(X, Y + 8, 42, 42); g.fillStyle = has ? ELC[e][1] : '#243c44'; g.fillRect(X + (has ? 2 : 1), Y + (has ? 10 : 9), has ? 38 : 40, has ? 38 : 40); g.globalAlpha = G.el[e] ? (has || can ? 1 : .5) : .2; spellIcon(ELI[e], X + 21, Y + 29, 34); g.globalAlpha = 1; if (!G.el[e]) text('?', X + 21, Y + 22, { c: 1 }); hit(X, Y + 8, 42, 42, can ? () => act({ t: 'infuse', site: ui.i, k: e }) : null, has ? `${EL[e].name} is active here` : G.el[e] ? (st.els.length > 1 ? 'This post already holds two elements' : `Add ${EL[e].name} for ${INFUSE_COST[st.els.length]} gold. ${st.els.length ? 'Together: ' + POWERS[powerKey([...st.els, e])].name + '. ' + POWERS[powerKey([...st.els, e])].txt : POWERS[e].txt}`) : `Defeat the ${EL[e].name} Elemental to unlock this`); });
  if (P) { text(`${P.name}  level ${lv}`, x + 240, Y + 10, { y: 1 }); let yy = Y + 29; for (const l of wrap(P.txt, 200, true)) { text(l, x + 240, yy, { small: 1 }); yy += 11; } const g0 = Math.round((INFUSE_COST[0] + (st.els.length > 1 ? INFUSE_COST[1] : 0)) / 2); text('Clear', x + 414, Y + 68, { small: 1, y: 1 }); hit(x + 408, Y + 62, 40, 20, () => act({ t: 'clear', site: ui.i }), `Remove the elements and get ${g0} gold back`); }
  else { let yy = Y + 12; for (const l of wrap(ELEMENTS.some(e => G.el[e]) ? 'Infuse this post with one element, or combine two into a new power.' : G.built.mage ? 'No elements yet. Press M, challenge an elemental and defeat it to unlock its power.' : 'No elements yet. Build the Mage Guild and defeat an elemental to unlock its power.', 205, true)) { text(l, x + 240, yy, { small: 1 }); yy += 12; } }
  text(st.els.length < 2 && ELEMENTS.some(e => G.el[e]) ? `${INFUSE_COST[st.els.length]} gold each` : '', x + 130, Y + 58, { c: 1, small: 1, y: 1 });
  text('Click a stack to post it here. Shift-click posts half. Keys 1-5 work too.', cx, y + 252, { c: 1, small: 1 });
  for (let j = 0; j < 5; j++) { const X = x + 30 + j * 85, Z = y + 268, a = G.hero.army[j]; g.fillStyle = '#c8a040'; g.fillRect(X, Z, 80, 92); g.fillStyle = '#5a3a1c'; g.fillRect(X + 1, Z + 1, 78, 90); if (a) { g.drawImage(A.sprite('STRIP', 6).c, 0, 0, 78, 78, X + 1, Z + 1, 78, 78); const q = A.sprite(monPic(a.u), 0), sc = Math.min(1, 74 / q.h); g.drawImage(q.c, X + 40 - q.w * sc / 2, Z + 78 - q.h * sc, q.w * sc, q.h * sc); text(a.n, X + 40, Z + 81, { c: 1, small: 1 }); hit(X, Z, 80, 92, ev => act({ t: 'place', site: ui.i, slot: j, n: ev && ev.shiftKey ? Math.ceil(a.n / 2) : a.n }), `${s && s.u !== a.u ? 'Swap in' : 'Post'} ${a.n} ${UNITS[a.u].pl} (room for ${capOf(st, a.u)}). ${UNITS[a.u].role}`); } }
  button('Exit', 352, y + h - 50, closeUi, 'Back to the map (Esc)');
}
function openMage() { ui = { k: 'mage' }; }
function drawMage() {
  const x = 60, y = 40, w = 680, h = 510; panel(x, y, w, h); text('The Four Elements', 400, y + 30, { c: 1, y: 1 });
  let yy = y + 50; for (const l of wrap(G.built.mage ? `Challenge an elemental and defeat it on the road. It then guards your castle, and you can add its power to your posts. Challenges left: ${G.summons}. ${G.summons ? 'You get another every 3 days.' : `Next one in ${3 - G.day % 3} day${3 - G.day % 3 > 1 ? 's' : ''}.`}` : 'You need the Mage Guild first. Build it at your castle for 1000 gold, 5 wood and 5 ore, then come back here.', 600, true)) { text(l, 400, yy, { c: 1, small: 1 }); yy += 12; }
  ELEMENTS.forEach((e, i) => { const X = x + 34 + i * 156, Y = y + 84, l = G.el[e]; g.fillStyle = ELC[e][0]; g.fillRect(X, Y, 146, 214); g.fillStyle = '#2a1a0e'; g.fillRect(X + 2, Y + 2, 142, 210); g.fillStyle = ELC[e][1]; g.globalAlpha = .6; g.fillRect(X + 2, Y + 2, 142, 98); g.globalAlpha = 1; drawUnit(EL[e].m, X + 72, Y + 96, 1, 'idle', clock + i); text(EL[e].name, X + 73, Y + 106, { c: 1, y: 1 }); for (let k = 0; k < 3; k++) { g.globalAlpha = k < l ? 1 : .2; gem(e, X + 55 + k * 18, Y + 131, 6); g.globalAlpha = 1; } let q = Y + 143; const sp = Object.values(SPELLS).find(s => s.el === e); for (const t of wrap(`Beats ${EL[EL[e].beats].name}. Teaches ${sp.name}.`, 134, true)) { text(t, X + 73, q, { c: 1, small: 1 }); q += 11; }
    if (l < 3 && G.built.mage) { const o = trialOdds(G, e); text(`Trial ${l + 1}: ${o.toLowerCase()} right now`, X + 73, Y + 168, { c: 1, small: 1, y: o !== 'Risky' }); } const run = G.enemies.some(q => q.trial === e && !q.dead), off = !G.built.mage || !G.summons || l >= 3 || run; button(l >= 3 ? 'Mastered' : run ? 'Fighting' : !G.built.mage ? 'No guild' : !G.summons ? 'None left' : 'Challenge', X + 25, Y + 180, () => { if (act({ t: 'summon', k: e })) closeUi(); }, `Fight a level ${l + 1} ${EL[e].name} Elemental. It appears on the road right away`, off); if (off) hit(X + 25, Y + 180, 96, 25, () => { status = { s: l >= 3 ? 'You have mastered this element.' : run ? 'It is on the road now. Defeat it!' : !G.built.mage ? 'Build the Mage Guild at your castle first.' : `No challenges left. Next one in ${3 - G.day % 3} day${3 - G.day % 3 > 1 ? 's' : ''}.`, t: clock }; audio.play('PICKUP03', .4); }); });
  text('Combinations: infuse one post with two elements', 400, y + 308, { c: 1, y: 1 });
  const combos = Object.keys(POWERS).filter(k => k.includes('+')); combos.forEach((k, i) => { const X = x + 34 + (i % 3) * 208, Y = y + 330 + Math.floor(i / 3) * 58, es = k.split('+'), ok = es.every(e => G.el[e]); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X, Y, 202, 54); g.globalAlpha = ok ? 1 : .55; gem(es[0], X + 12, Y + 11, 5); gem(es[1], X + 25, Y + 11, 5); text(POWERS[k].name, X + 38, Y + 6, { small: 1, y: 1 }); let q = Y + 20; for (const t of wrap(POWERS[k].txt, 192, true).slice(0, 3)) { text(t, X + 6, q, { small: 1 }); q += 11; } g.globalAlpha = 1; });
  button('Exit', 352, y + h - 52, closeUi, 'Back to the map (Esc)');
}
let lvSeen = 0, lvAt = 0, lvHide = 0;
function drawLevel() { // a card in the middle of the map. The battle goes on around it
  const p = G.hero.pending; if (!p || lvHide === p.lvl) return; if (lvSeen !== p.lvl) { lvSeen = p.lvl; lvAt = clock; } const age = clock - lvAt, live = age > .5, w = 372, h = 216, x = 400 - w / 2, y = 196 + Math.round(Math.max(0, .25 - age) * 60);
  g.save(); g.globalAlpha = Math.min(1, age * 5); panel(x, y, w, h); g.restore(); hit(x, y, w, h, () => {}); text(`${HEROES[G.hid].name} reached level ${p.lvl}!   ${p.stat === 'a' ? 'Attack' : 'Defense'} +1`, 400, y + 26, { c: 1, small: textW(`${HEROES[G.hid].name} reached level ${p.lvl}!   Defense +1`) > w - 50, y: 1 });
  p.opts.forEach((k, i) => { const X = x + 26 + i * 162, Y = y + 48, l = (G.hero.skills[k] || 0) + 1, on = mouse.x >= X && mouse.x < X + 158 && mouse.y >= Y && mouse.y < Y + 124; g.fillStyle = on ? '#fff0a0' : '#c8a040'; g.fillRect(X, Y, 158, 124); g.fillStyle = on ? '#4a2c14' : '#2a1608'; g.fillRect(X + 1, Y + 1, 156, 122); g.drawImage(A.sprite('SECSKILL', SKILLS[k].icon).c, X + 41, Y + 4); text(`${LEVEL_NAME[l-1]} ${SKILLS[k].name}`, X + 79, Y + 71, { c: 1, small: 1, y: 1 }); let yy = Y + 84; for (const s of wrap(SKILLS[k].txt(SKILLS[k].v[l-1]), 148, true)) { text(s, X + 79, yy, { c: 1, small: 1 }); yy += 11; } hit(X, Y, 158, 124, () => { if (live) act({ t: 'learn', k }); }); });
  text('Click a skill to learn it.', x + 28, y + h - 34, { small: 1 }); text('Later (L)', x + w - 28, y + h - 34, { r: 1, small: 1, y: 1 }); hit(x + w - 90, y + h - 42, 70, 26, () => { if (live) lvHide = p.lvl; });
}
function drawMenu() { hits = []; const x = 250, y = 130, w = 300; panel(x, y, w, 320); text('Options', 400, y + 32, { c: 1, y: 1 }); text('version ' + VERSION, 400, y + 292, { c: 1, small: 1 }); [['Music', 'mu'], ['Effects', 'fx']].forEach(([n, k], i) => { const Y = y + 66 + i * 44; text(n, x + 40, Y); for (let j = 0; j <= 10; j++) { g.fillStyle = (j ? j / 10 <= vol[k] + .01 : vol[k] < .01) ? '#e8c040' : '#3a2410'; g.fillRect(x + 118 + j * 13, Y - 2, 10, 16); hit(x + 118 + j * 13, Y - 4, 13, 20, () => { vol[k] = j / 10; audio.setVol(); try { localStorage.setItem('h2td-vol', JSON.stringify(vol)); } catch (e) {} audio.play('PICKUP01'); }); } });
  button('New Game', 352, y + 160, () => { ui.ask = { s: 'Start a new game? The current one will be lost.', fn: start }; }); button('Help', 352, y + 196, () => { ui = null; help(); }); button('Back', 352, y + 254, closeUi); }
function score() { return Math.round((G.day * 100 + G.kills / 2 + (G.over === 'win' || G.endless ? 1000 + G.hp * 5 : 0)) * { easy: .6, normal: 1, hard: 1.6 }[G.diff]); }
function drawEnd() {
  hits = []; const win = G.over === 'win', x = 170, y = 90, w = 460, h = 400; panel(x, y, w, h); const s = A.sprite('EXPMRL', win ? 2 : 3); g.drawImage(s.c, 400 - s.w / 2, y + 28); text(win ? 'Victory!' : 'Your castle has fallen', 400, y + 94, { c: 1, y: 1 });
  let yy = y + 116; for (const l of wrap(win ? `Three weeks held, and ${Math.ceil(G.hp)} castle hit points left.` : `You held until week ${week(G.day)}, day ${dow(G.day)}${G.endless ? ' of the endless siege' : ''}.`, 390)) { text(l, 400, yy, { c: 1 }); yy += 17; }
  text(`Score ${score()}`, 400, yy + 8, { c: 1, y: 1 }); text(`${G.kills} creatures defeated.  ${G.leaks} stacks reached the gate.  Hero level ${G.hero.lvl}`, 400, yy + 30, { c: 1, small: 1 });
  const top = G.sites.filter(q => q.done).sort((a, b) => b.done - a.done).slice(0, 3), sum = G.sites.reduce((a, q) => a + (q.done || 0), 0) || 1; if (top.length) text('Best posts', 400, yy + 50, { c: 1, small: 1, y: 1 });
  top.forEach((q, i) => { const X = 400 + (i - (top.length - 1) / 2) * 136, Y = yy + 64; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X - 65, Y, 130, 56); if (q.s) { const m = A.sprite('MONS32', SPR[q.s.u][2]); g.drawImage(m.c, X - 42 - m.w / 2 + 6, Y + 44 - m.h); } text(q.s ? UNITS[q.s.u].name.replace('Veteran ', 'Vet. ').replace('Master ', 'M. ') : 'Empty now', X + 14, Y + 8, { c: 1, small: 1 }); text(q.els.length ? POWERS[powerKey(q.els)].name : 'No element', X + 14, Y + 22, { c: 1, small: 1, y: q.els.length }); text(`${Math.round(q.done / sum * 100)}% of damage`, X + 14, Y + 36, { c: 1, small: 1 }); });
  const b = best(); text(`Best on ${DIFFS[G.diff].name}: ${b.score || score()}`, 400, yy + 130, { c: 1, small: 1, y: 1 });
  if (win) { button('Fight on', 290, y + h - 54, () => { act({ t: 'endless' }); ui = null; audio.music(18); shout('Endless siege', 'How long can you hold?'); }, 'Keep playing. The waves never stop'); button('New Game', 414, y + h - 54, start); } else button('New Game', 352, y + h - 54, start);
}
function best() { let b = {}; try { b = JSON.parse(localStorage.getItem('h2td-best') || '{}') || {}; } catch (e) {} return b[G.diff] || { day: G.day }; }
function record() { try { const b = JSON.parse(localStorage.getItem('h2td-best') || '{}') || {}, o = b[G.diff] || { day: 0 }; b[G.diff] = { score: Math.max(o.score || 0, score()), day: Math.max(o.day, G.day), won: o.won || G.over === 'win' || G.endless }; localStorage.setItem('h2td-best', JSON.stringify(b)); } catch (e) {} }

// ---- flow ----
const say = (s, fn, then) => { status = null; ui = { k: 'msg', ask: { s, fn, then } }; }, ask = (s, fn) => { ui.ask = { s, fn }; };
// Windows open at once. If the hero is not there yet, orders wait and run when he arrives.
let orders = [];
const orderPlace = c => c.t === 'visit' ? c.p : ['build', 'recruit', 'recruitAll', 'trade'].includes(c.t) || (c.t === 'upgrade' && c.slot !== undefined) ? 'castle' : ['place', 'take', 'train', 'infuse', 'clear', 'upgrade'].includes(c.t) ? c.site : null;
const isThere = p => p === 'castle' ? atGate(G) : nearSite(G, p);
const rideTo = p => { command(G, p === 'castle' ? { t: 'ride', gate: true, then: 'castle' } : { t: 'ride', site: p, then: { site: p } }); };
function goTo(p) { // with orders still waiting elsewhere, the hero finishes those first
  if (isThere(p) && !orders.length) return; if (orders.length) { if (!orders.some(o => orderPlace(o) === p)) orders.push({ t: 'visit', p }); if (!G.hero.moving) rideTo(orderPlace(orders[0])); } else rideTo(p);
}
function act(c) {
  const p = orderPlace(c);
  if (p !== null && (!isThere(p) || orders.length)) {
    if (orders.length >= 14) { status = { s: 'Too many orders are waiting.', t: clock }; return false; }
    if (c.t === 'build') orders = orders.filter(o => o.t !== 'build'); if (c.slot !== undefined && G.hero.army[c.slot]) c = { ...c, u: G.hero.army[c.slot].u };
    orders.push(c); if (!G.hero.moving) rideTo(orderPlace(orders[0])); status = { s: paused ? 'The game is paused. Press Space to continue.' : 'Order given. It happens when the hero arrives.', t: clock }; audio.play('PICKUP02', .4); return false;
  }
  if (c.t === 'ride' && orders.length) { orders = []; status = { s: 'New destination. The waiting orders were cancelled.', t: clock }; }
  const q = command(G, c); if (!q.ok && q.msg) status = { s: q.msg, t: clock }; drain(); return q.ok;
}
function runOrders() {
  const go = orders.filter(o => isThere(orderPlace(o))); orders = orders.filter(o => !go.includes(o));
  for (const c of go) { if (c.t === 'visit') continue; if (c.u) { c.slot = G.hero.army.findIndex(s => s && s.u === c.u); if (c.slot < 0) continue; } const q = command(G, c); if (!q.ok && q.msg) status = { s: q.msg, t: clock }; else if (c.t === 'build' && ui && ui.k === 'castle') { ui.build = false; ui.fade = { k: c.k, t: clock }; } }
  if (orders.length) rideTo(orderPlace(orders[0]));
}
let escAt = 0; function closeUi() { ui = null; escAt = clock; tune(); }
function tune() { if (ui && ui.k === 'castle') audio.music(8); else audio.music(G.enemies.some(e => !e.dead) || G.spawns.length ? 2 + G.day % 3 : 18); }
function goCastle() { goTo('castle'); openCastle(); }
function openSite(i) { goTo(i); ui = { k: 'site', i }; }
function openCastle() { ui = { k: 'castle' }; audio.music(8); }
function callWave() { if (!G.final) act({ t: 'callWave' }); }
function help() { say('Hold the castle for three weeks. The creatures get stronger every day, and each week ends with a boss. A new wave marches whenever the clock runs out.\n \nYour hero does the work. Click the castle to build and recruit, or a stone post to station a stack. Give orders right away: they happen when he arrives. Space pauses.\n \nGet Archers first, then the Mage Guild. Only ranged stacks can hit flyers, Swordsmen hold enemies on the road, and training a post makes room for more creatures. Challenge an elemental: defeat it and it guards your castle, and you can add its power to your posts. Each element beats one other, and two on one post make something new.'); }
function start() { setup(diff); ui = { k: 'diff' }; }
function setup(d) { diff = d; try { localStorage.setItem('h2td-diff', d); } catch (e) {} G = newGame((Math.random() * 1e9) | 0, d, heroPick); reset(); }
function reset() { fx = []; dayGold = { d: 0, n: 0 }; intPaid = { t: -9, n: 0 }; orders = []; ui = null; paused = false; aim = null; banner = null; lvSeen = lvHide = 0; acc = 0; shake = flash = 0; audio.music(18); }
function saveGame() { try { if (G && !G.over && (G.t > 1)) { const ev = G.ev; G.ev = []; G.orders = orders; G.speed = speed; localStorage.setItem('h2td-save', JSON.stringify(G)); G.ev = ev; } } catch (e) {} }
function dropSave() { try { localStorage.removeItem('h2td-save'); } catch (e) {} }
function savedGame() { try { const s = JSON.parse(localStorage.getItem('h2td-save') || 'null'); return s && s.v === 9 && HEROES[s.hid] && DIFFS[s.diff] && s.hero && s.sites ? s : null; } catch (e) { return null; } }
let heroPick = 'gallant'; try { heroPick = localStorage.getItem('h2td-hero') || 'gallant'; } catch (e) {}
function drawDiff() {
  hits = []; const sv = ui.sv === undefined ? (ui.sv = savedGame()) : ui.sv, x = 120, y = 44, w = 560, h = sv ? 490 : 446; panel(x, y, w, h); text('Choose your hero', 400, y + 30, { c: 1, y: 1 });
  Object.keys(HEROES).forEach((k, i) => { const H0 = HEROES[k], X = x + 38 + i * 126, Y = y + 54, on = k === heroPick; g.fillStyle = on ? '#fff0a0' : '#8a6a30'; g.fillRect(X - 2, Y - 2, 105, 97); raw('PORT000' + H0.port, 0, X, Y); if (!on) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X, Y, 101, 93); } text(H0.name, X + 50, Y + 100, { c: 1, small: 1, y: on }); let yy = Y + 114; for (const l of wrap(H0.txt, 112, true)) { text(l, X + 50, yy, { c: 1, small: 1 }); yy += 11; } hit(X - 2, Y - 2, 105, 97, () => { heroPick = k; try { localStorage.setItem('h2td-hero', k); } catch (e) {} audio.play('PICKUP01', .5); }); });
  text('Choose a difficulty to begin', 400, y + 226, { c: 1, y: 1 }); const D = { easy: 'Weaker, slower waves, and the clock stops while a window is open.', normal: 'The clock never waits. You will need elements by week 2.', hard: 'Tougher and faster, with less time between waves.' };
  Object.keys(D).forEach((k, i) => { const Y = y + 254 + i * 48; button(DIFFS[k].name, x + 70, Y, () => { const go = () => { dropSave(); setup(k); help(); }; if (sv) ui.ask = { s: 'Start a new game? Your saved game will be lost.', fn: go }; else go(); }); let yy = Y + 2; for (const l of wrap(D[k], 300, true)) { text(l, x + 184, yy, { small: 1, y: k === diff }); yy += 12; } });
  if (sv) { button('Continue', x + 70, y + 402, () => { G = sv; G.ev = []; diff = G.diff; reset(); orders = G.orders || []; syncGuards(G); speed = G.speed || 1; if (orders.length && !G.hero.moving) rideTo(orderPlace(orders[0])); shout(`Week ${week(G.day)}, Day ${dow(G.day)}`, 'Welcome back'); }); text(`${HEROES[sv.hid].name}, ${DIFFS[sv.diff].name}: week ${week(sv.day)}, day ${dow(sv.day)}`, x + 184, y + 408, { small: 1, y: 1 }); }
}
function dmgText(e) { // merge hits on the same enemy into one rising number
  const o = fx.find(f => f.k === 'txt' && f.id === e.id && f.t < .45); if (o) { o.n += e.lost; o.s = '-' + o.n; o.t = Math.min(o.t, .12); o.x = e.x; return; } fx.push({ k: 'txt', id: e.id, n: e.lost, s: '-' + e.lost, x: e.x + (e.id % 3 - 1) * 9, y: e.y - 26, t: 0, d: .9 }); }
let intPaid = { t: -9, n: 0 }; // the last interest, shown for a moment
let dayGold = { d: 0, n: 0 }; const killsToday = () => dayGold.d === G.day ? dayGold.n : 0;
function goldText(e) { // gold for a kill, with a coin. Kills close together share one number
  dayGold = { d: G.day, n: killsToday() + e.g }; const o = fx.find(f => f.gold && f.t < .4 && Math.abs(f.x - e.x) < 44 && Math.abs(f.y - e.y) < 30);
  if (o) { o.gold += e.g; o.s = '+' + o.gold; o.t = Math.min(o.t, .15); } else fx.push({ k: 'txt', gold: e.g, s: '+' + e.g, x: e.x, y: e.y - 6, t: 0, d: 1.8, y2: 1 }); }
const once = (k, s) => { if (tips[k]) return; tips[k] = 1; status = { s, t: clock + 3 }; };
function drain() {
  for (const e of G.ev) { if (e.inc && e.inc.interest) intPaid = { t: clock, n: e.inc.interest }; } for (const e of G.ev) switch (e.e) {
    case 'shoot': audio.play('ARCHSHOT', .7); break; case 'strike': audio.play(SND[e.u] + 'ATTK', .7); break; case 'keepshot': audio.play('KEEPSHOT', .4); break;
    case 'hit': if (e.lost > 0) dmgText(e); audio.play(SND[e.m] + 'WNCE', .3); break;
    case 'die': audio.play(SND[e.m] + 'KILL', e.boss ? 1 : .7); if (e.g) goldText(e); if (e.boss) { shake = .5; shout('The boss has fallen!', `+${e.g} gold`); } break;
    case 'siege': audio.play(SND[e.m] + 'ATTK', .9); shake = Math.max(shake, .15); once('leak', 'Enemies are at the gate! Posts near the castle can still stop them.'); break;
    case 'morale': audio.play('GOODMRLE', .5); fx.push({ k: 'mor', x: e.x, y: e.y, t: 0, d: .85 }); break; case 'luck': audio.play('GOODLUCK', .4); fx.push({ k: 'luck', x: e.x, y: e.y, t: 0, d: .8 }); break;
    case 'loot': audio.play('PICKUP0' + (1 + (Math.random() * 7 | 0))); fx.push({ k: 'txt', s: `+${e.n} ${RESN[e.k].toLowerCase()}`, x: px(e.x), y: py(e.y), t: 0, d: 1.6, y2: 1 }); break;
    case 'trained': audio.play('GOODMRLE', .7); break; case 'trade': audio.play('PICKUP02', .5); break; case 'built': case 'upgraded': audio.play('BUILDTWN'); if (e.k === 'mage') once('mage', 'The Mage Guild is ready. Press M to challenge your first elemental.'); break; case 'recruit': audio.play(SND[e.u] + 'MOVE'); break; case 'place': audio.play(SND[e.u] + 'ATTK', .7); break;
    case 'full': status = { s: `The post is full. ${e.left} ${UNITS[e.u].pl} stay with the hero. Training a post makes room.`, t: clock }; break;
    case 'level': audio.play('NWHEROLV'); break;
    case 'wave': audio.play('PREBATTL'); tune(); shout(`${e.w.pl} attack!`, [FOES[e.w.m].fly ? (G.sites.some(q => q.s && UNITS[q.s.u].range) ? 'Only ranged can hit them' : 'You have no Archers posted to hit them!') : '',e.w.el ? EL[e.w.el].name + (e.w.el2 ? ' and ' + EL[e.w.el2].name : ' element') : '', e.w.trait || ''].filter(Boolean).join('.  ')); break;
    case 'early': fx.push({ k: 'txt', s: `+${e.g} gold`, x: 700, y: 400, t: 0, d: 1.6, y2: 1 }); status = { s: `Wave called early. +${e.g} gold.`, t: clock }; break;
    case 'day': tune(); saveGame(); break;
    case 'week': saveGame(); if (G.day <= LAST_DAY) { if (!audio.files[20]) tune(); else audio.music(20, true, 18); shout(`Week ${week(G.day)}: stronger creatures are coming`, 'Your dwellings have new creatures to recruit'); } break;
    case 'summon': status = null; audio.play('SUMNELM'); shake = .5; flash = .25; for (let i = 0; i < 3; i++) fx.push({ k: 'anim', n: 'MAGIC01', x: e.x, y: e.y - 30, t: -i * .35, d: .8, sc: 1.3 }); fx.push({ k: 'halo', c: ELC[e.k][0], x: e.x, y: e.y - 2, t: 0, d: 2 }); shout(`The ${EL[e.k].name} Elemental accepts your challenge!`, 'Defeat it before it reaches the castle, and it will join you', 5); break;
    case 'mastered': audio.play('EXPERNCE'); flash = .35; fx.push({ k: 'halo', c: ELC[e.k][0], x: px(4), y: py(5), t: 0, d: 2 }); shout(e.lvl > 1 ? `${EL[e.k].name} is now level ${e.lvl}!` : `The ${EL[e.k].name} Elemental joins you!`, `${e.lvl > 1 ? 'Your guard grows.' : 'It guards your castle.'} Click a post to add ${EL[e.k].name} to it. ${Object.values(SPELLS).find(s => s.el === e.k).name} is ${e.lvl > 1 ? 'stronger' : 'ready'}`, 5); break;
    case 'trialLost': audio.play('KILLFADE'); shake = .5; shout('The elemental broke through!', 'The castle lost 20 hit points. You can challenge it again', 5); break;
    case 'infuse': audio.play('BLESS'); fx.push({ k: 'anim', n: 'MAGIC01', x: e.x, y: e.y - 20, t: 0, d: .8 }); break; case 'raise': audio.play('RESURTRU', .4); fx.push({ k: 'anim', n: 'BLUEFIRE', x: e.x, y: e.y - 20, t: 0, d: .7 }); break;
    case 'elhit': { const q = ELHIT[e.k]; if (q && fx.length < 90) fx.push({ k: 'anim', n: q[0], x: e.x, y: e.y - (q[2] || 26), t: 0, d: q[1], sc: q[3], mud: q[5] }); if (q && q[4]) audio.play(q[4], .22); break; }
    case 'chain': fx.push({ k: 'bolt', pts: e.pts.map(p => [p[0], p[1]]), t: 0, d: e.spell ? .45 : .22, seed: Math.random() * 99, big: e.spell }); audio.play(e.spell ? 'CHAINLTE' : 'LIGHTBLT', e.spell ? .9 : .18); if (e.spell) flash = .12; break;
    case 'spell': spellFx(e); break;
    case 'win': status = null; record(); dropSave(); audio.music(audio.files[43] ? 43 : 29, true, 18); ui = null; aim = null; break; case 'lose': status = null; record(); dropSave(); audio.play('KILLFADE'); shake = .8; audio.music(19, true, 0); ui = null; aim = null; break;
    case 'arrive': setTimeout(() => { runOrders(); drain(); }, 0); break;
  } G.ev.length = 0;
}
// original effect sprite, seconds, height above the feet, scale, sound
const ELHIT = { fire: ['FIREBALL', .4, 26, .5, 'FIREBALL'], water: ['COLDRAY', .4, 30, .8], earth: ['PHYSICAL', .35, 28, .36, null, 1], air: ['SPARKS', .4, 24, 1], 'fire+water': ['BLUEFIRE', .4, 32, .55], 'fire+earth': ['FIREBALL', .4, 26, .6, 'FIREBALL'], 'fire+air': ['FIREBAL2', .45, 26, .5, 'FIREBALL'], 'water+earth': ['PHYSICAL', .35, 20, .48, null, 1], 'water+air': ['COLDRAY', .4, 30, .9], 'earth+air': ['ELECTRIC', .45, 28, .6] };
function spellFx(e) {
  const at = (n, x, y, d, sc, dl) => fx.push({ k: 'anim', n, x, y, t: -(dl || 0), d, sc });
  if (e.k === 'fireball') { audio.play('FIREBALL', .9); at('FIREBAL2', e.x, e.y - 6, .8, 1.1); shake = .15; }
  else if (e.k === 'coldring' || e.k === 'freeze') { audio.play('COLDRING', e.small ? .4 : .9); fx.push({ k: 'ring', x: e.x, y: e.y - 6, t: 0, d: .7, sc: e.small ? .85 : 1 }); }
  else if (e.k === 'meteor') { audio.play(e.small ? 'FIREBALL' : 'STORM', e.small ? .4 : .9); for (let i = 0; i < (e.small ? 1 : 4); i++) { at('METEOR', e.x + (i ? (Math.random() - .5) * 90 : 0), e.y - 20 + (i ? (Math.random() - .5) * 60 : 0), .6, e.small ? .8 : 1.1, i * .45); at('FIREBALL', e.x + (Math.random() - .5) * 40, e.y - 6, .5, 1, .35 + i * .45); } shake = Math.max(shake, e.small ? .08 : .4); }
  else if (e.k === 'arma') { audio.play('ARMGEDN'); flash = .6; shake = 1.2; const live = G.enemies.filter(q => !q.dead && q.d > 0); for (let i = 0; i < 20; i++) { const q = live[i % Math.max(1, live.length)], p = q && i < 14 ? [q.x, q.y] : roadAt(Math.random() * ROAD_LEN); at(i % 3 ? 'FIREBAL2' : 'METEOR', p[0] + (Math.random() - .5) * 50, p[1] - 20 + (Math.random() - .5) * 30, .7, .9, Math.random() * .7); } }
}
function drawFx(f) {
  const t = f.t; if (t < 0) return; g.save();
  if (f.k === 'txt') { g.globalAlpha = Math.max(0, Math.min(1, 2 - t * 2 / f.d)); if (f.gold) { const c = A.sprite('RESOURCE', RES[0]), k = 20 / c.w, w = textW(f.s), X = Math.max(w / 2 + 26, Math.min(MW * TILE - w / 2 - 6, f.x + 11)), Y = Math.max(4, f.y - 44 - t * 20); g.drawImage(c.c, Math.round(X - w / 2 - 23), Math.round(Y + 6 - c.h * k / 2), 20, c.h * k); text(f.s, X, Y, { c: 1, y: 1 }); } else text(f.s, Math.max(20, Math.min(MW * TILE - 20, f.x)), Math.max(4, f.y - 40 - t * 26), { c: 1, small: 1, y: f.y2 }); }
  else if (f.k === 'mor') { const s = A.sprite('MORALEG', Math.min(9, Math.floor(t * 12))); if (s.c) g.drawImage(s.c, Math.round(f.x + s.x * .6), Math.round(f.y - 40 + s.y * .6), s.w * .6, s.h * .6); }
  else if (f.k === 'luck') { const s = A.sprite('HSICONS', 2); g.globalAlpha = Math.min(1, 2 - t * 2 / f.d); if (s.c) g.drawImage(s.c, Math.round(f.x - s.w / 2), Math.round(f.y - 96 - t * 8)); }
  else if (f.k === 'anim') { const N = A.icn(f.n).length, s = A.sprite(f.n, Math.min(N - 1, Math.floor(t / f.d * N)), f.mud ? BRN : undefined), k = f.sc || 1; if (s.c) g.drawImage(s.c, Math.round(f.x + s.x * k), Math.round(f.y + s.y * k), Math.round(s.w * k), Math.round(s.h * k)); }
  else if (f.k === 'halo') { g.strokeStyle = f.c; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i / 3) % 1; g.globalAlpha = (1 - q) * Math.min(1, (f.d - t) * 2); g.beginPath(); g.ellipse(f.x, f.y, 10 + q * 60, 4 + q * 25, 0, 0, 7); g.stroke(); } }
  else if (f.k === 'ring') { const s = A.sprite('COLDRING', Math.min(9, Math.floor(t / f.d * 10))), k = f.sc; if (s.c) for (const m of [1, -1]) { g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.scale(m * k, k); g.drawImage(s.c, s.x, s.y); g.restore(); } }
  else if (f.k === 'bolt') { const fl = Math.floor(t * 24); let r = f.seed * 1000 + fl * 77; const rn = () => ((r = (r * 9301 + 49297) % 233280) / 233280 - .5); for (const [w, c] of [[f.big ? 5 : 3, 'rgba(120,150,255,.55)'], [f.big ? 2 : 1, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 1; i < f.pts.length; i++) { const [ax, ay] = f.pts[i-1], [bx, by] = f.pts[i], n = Math.max(3, Math.round(Math.hypot(bx-ax, by-ay) / 14)); g.moveTo(ax, ay); r = f.seed * 1000 + fl * 77 + i * 13; for (let q = 1; q <= n; q++) { const z = q / n, j = q === n ? 0 : f.big ? 18 : 11; g.lineTo(ax + (bx-ax) * z + rn() * j, ay + (by-ay) * z + rn() * j); } } g.stroke(); } }
  g.restore();
}
function frame(now) {
  requestAnimationFrame(frame); tick(Math.min(.1, (now - last) / 1000 || 0)); last = now;
}
function tick(dt) {
  clock += dt; const modal = ui && (['menu', 'msg', 'diff'].includes(ui.k) || ui.ask && ui.k !== 'castle'), hold = modal || paused || G.over || (ui && G.diff === 'easy' && !G.hero.moving);
  if (!hold) { acc += dt * speed; let n = 0; while (acc >= STEP && n++ < 14) { step(G); acc -= STEP; if (G.ev.length) drain(); if (G.over) break; } if (n >= 14) acc = 0; if ((tick.s = (tick.s || 0) + dt) > 10) { tick.s = 0; saveGame(); } } else if (G.ev.length) drain();
  if (!hold && G.hero.moving && !ui) { tick.h = (tick.h || 0) + dt; if (tick.h > .32) { tick.h = 0; audio.play('WSND0' + (Math.random() * 3 | 0), .6); } }
  if (!hold && !G.final && G.timer < 5 && Math.ceil(G.timer) !== tick.c) { tick.c = Math.ceil(G.timer); audio.play('PICKUP01', .25); }
  shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt); for (const f of fx) f.t += dt * (hold ? (G.over ? 1 : 0) : 1); fx = fx.filter(f => f.t < f.d); draw();
}
function draw() {
  hits = []; g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.imageSmoothingEnabled = false; drawPanel(); g.save(); if (shake > 0 && !ui) { g.beginPath(); g.rect(MX, MY, MW * TILE, MH * TILE); g.clip(); g.translate(Math.round(Math.sin(clock * 90) * Math.min(4, shake * 8)), Math.round(Math.cos(clock * 71) * Math.min(3, shake * 6))); } drawMap(); g.restore(); if (flash > 0) { g.fillStyle = `rgba(255,250,220,${Math.min(.55, flash)})`; g.fillRect(MX, MY, MW * TILE, MH * TILE); } if (!G.over) { drawOverlay(); if (!ui && !aim) drawLevel(); }
  if (status && clock - status.t < 3.5 && !ui) { const w = textW(status.s, true) + 24; g.fillStyle = '#c8a040'; g.fillRect(399 - w / 2, 487, w + 2, 22); g.fillStyle = '#2a1608'; g.fillRect(400 - w / 2, 488, w, 20); text(status.s, 400, 493, { c: 1, small: 1 }); }
  if (G.over) drawEnd(); else if (ui) { if (ui.k !== 'msg') hits = []; if (ui.k === 'castle') { drawCastle(); if (ui.rec) drawRecruit(); else if (ui.trade) drawTrade(); } else if (ui.k === 'site') drawSite(); else if (ui.k === 'mage') drawMage(); else if (ui.k === 'menu') drawMenu(); else if (ui.k === 'diff') drawDiff(); if (ui && ui.ask) drawAsk(); if (ui && status && clock - status.t < 2.5) { const w = textW(status.s) + 60; g.fillStyle = '#c8a040'; g.fillRect(399 - w / 2, 557, w + 2, 26); g.fillStyle = '#2a1608'; g.fillRect(400 - w / 2, 558, w, 24); text(status.s, 400, 562, { c: 1 }); } }
  if (paused && ui && ['castle', 'site', 'mage'].includes(ui.k) && !G.over) { g.fillStyle = '#c8a040'; g.fillRect(249, 529, 302, 24); g.fillStyle = '#2a1608'; g.fillRect(250, 530, 300, 22); text('PAUSED: click here or press Space', 400, 533, { c: 1, y: 1 }); if (!ui.ask) hit(249, 529, 302, 24, resume); }
  // tooltip
  const t = [...hits].reverse().find(q => mouse.x >= q.x && mouse.y >= q.y && mouse.x < q.x + q.w && mouse.y < q.y + q.h && (!q.icn || opaque(q))); let tip = t && t.tip, onMap = !ui && !G.over && !t && !aim && mouse.x >= MX && mouse.x < MX + MW * TILE && mouse.y >= MY && mouse.y < MY + MH * TILE; hover = onMap ? mapAt(mouse.x - MX, mouse.y - MY) : null;
  if (hover) tip = hover.site !== undefined ? (G.sites[hover.site].s ? `${G.sites[hover.site].s.n} ${UNITS[G.sites[hover.site].s.u].pl}: click to visit.` : 'Empty post: click to ride here.') + postInfo(G.sites[hover.site]) : hover.castle ? `Castle, ${Math.ceil(G.hp)}/${G.hpMax} hit points: click to enter` : hover.loot ? `${hover.loot.n} ${RESN[hover.loot.k].toLowerCase()}: click to collect` : hover.guard ? `${hover.guard.s.n} ${UNITS[hover.guard.s.u].pl}, on your side. They guard the castle and grow every few days` : hover.enemy ? `${hover.enemy.n} ${hover.enemy.n > 1 ? FOES[hover.enemy.m].pl : FOES[hover.enemy.m].name}, ${hover.enemy.hp} hp each.${hover.enemy.el ? ' ' + EL[hover.enemy.el].name + '.' : ''}${FOES[hover.enemy.m].trait ? ' ' + FOES[hover.enemy.m].trait + '.' : ''}` : null;
  if (tip) { const L = wrap(tip, 230, true), w = Math.max(...L.map(l => textW(l, true))) + 12, h = L.length * 11 + 8, x = Math.max(4, Math.min(W - w - 4, mouse.x + 14)), y = t ? (t.y - h - 5 > 4 ? t.y - h - 5 : t.y + t.h + 5) : mouse.y + 20 + h > H ? mouse.y - h - 6 : mouse.y + 20; g.fillStyle = '#c8a040'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#2a1608'; g.fillRect(x, y, w, h); L.forEach((l, i) => text(l, x + 6, y + 5 + i * 11, { small: 1 })); }
  const cur = t && t.fn ? 0 : hover ? (hover.castle ? 3 : hover.loot || hover.site !== undefined ? 9 : hover.x !== undefined ? 4 : 0) : 0; setCursor(cur);
}
const curs = {}; let curNow = -1; function setCursor(i) { if (i === curNow) return; curNow = i; if (!curs[i]) curs[i] = `url(${A.sprite('ADVMCO', i).c.toDataURL()}) ${i === 0 ? '0 0' : '12 12'}, auto`; cv.style.cursor = curs[i]; }
function opaque(q) { const s = A.sprite(q.icn, 0), x = Math.floor(mouse.x - q.x), y = Math.floor(mouse.y - q.y); try { return s.c.getContext('2d').getImageData(x, y, 1, 1).data[3] > 0; } catch (e) { return true; } }
function mapAt(x, y) {
  const s = G.sites.findIndex(s => Math.abs(x - s.x) < 20 && y > s.y - (s.s ? 62 : 16) && y < s.y + 14), tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  const gd = (G.guards || []).find(q => Math.abs(x - q.s.x) < 16 && y > q.s.y - 70 && y < q.s.y + 12);
  const loot = G.loot.find(l => l.x === tx && l.y === ty); if (loot) return { loot, x: tx, y: ty }; if (s >= 0) return { site: s }; if (tx >= 2 && tx <= 6 && ty >= 1 && ty <= 5) return { castle: true };
  const e = G.enemies.find(e => !e.dead && Math.abs(x - e.x) < 16 && y > e.y - 60 && y < e.y + 14); if (e) return { enemy: e, x: tx, y: ty }; if (gd) return { guard: gd, x: tx, y: ty }; return passable(tx, ty) ? { x: tx, y: ty } : {};
}
function click(ev) {
  const q = [...hits].reverse().find(q => q.fn && mouse.x >= q.x && mouse.y >= q.y && mouse.x < q.x + q.w && mouse.y < q.y + q.h && (!q.icn || opaque(q))); if (q) { hits = []; return q.fn(ev); } // the buttons are gone until the next frame is drawn
  if (ui || G.over) return; if (aim) { if (mouse.x < 784) { const k = aim; if (act({ t: 'cast', k, x: mouse.x - MX, y: mouse.y - MY })) aim = null; } else aim = null; return; } const h = mouse.x >= MX && mouse.x < MX + MW * TILE && mouse.y >= MY && mouse.y < MY + MH * TILE ? mapAt(mouse.x - MX, mouse.y - MY) : null; if (!h) return;
  if (h.site !== undefined) { openSite(h.site); } else if (h.castle) goCastle(); else if (h.x !== undefined) act({ t: 'ride', x: h.x, y: h.y });
}
function boot(agg, files) {
  A = agg; if (!audio) audio = new Snd(); audio.files = files; try { Object.assign(vol, JSON.parse(localStorage.getItem('h2td-vol') || '{}')); const d = localStorage.getItem('h2td-diff'); if (DIFFS[d]) diff = d; } catch (e) {} audio.setVol(); audio.ctx.resume();
  cv = document.getElementById('game'); cv.width = W * SCALE; cv.height = H * SCALE; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; document.body.classList.add('play'); fit(); addEventListener('resize', fit);
  const pos = e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; };
  cv.onpointermove = pos; cv.onpointerdown = e => { pos(e); press = { x: mouse.x, y: mouse.y }; }; cv.onpointerup = e => { pos(e); const p = press; press = null; if (p && e.button === 0 && Math.hypot(p.x - mouse.x, p.y - mouse.y) < 12) click(e); }; cv.oncontextmenu = e => { e.preventDefault(); if (aim) aim = null; else if (ui && !['msg', 'diff'].includes(ui.k)) back(); };
  addEventListener('keydown', e => {
    hits = []; const k = e.key.toLowerCase(); if (e.repeat || e.ctrlKey || e.metaKey) return; const num = +k >= 1 && +k <= 5 ? +k : 0;
    if (k === 'escape') { if (aim) aim = null; else if (ui && ui.k === 'diff') ui.ask = null; else if (ui) back(); else if (clock - escAt > .35) ui = { k: 'menu' }; }
    else if (k === 'enter' && ui && ui.k === 'msg' && !ui.ask.fn) ui = null;
    else if (G.over) return;
    else if (k === ' ') { e.preventDefault(); if (!ui || ['castle', 'site', 'mage'].includes(ui.k)) paused = !paused; }
    else if (!ui) { if (num) pickSpell(Object.keys(SPELLS)[num - 1]); else if (k === 'e') callWave(); else if (k === 'c') goCastle(); else if (k === 'm') openMage(); else if (k === 's') speed = speed % 3 + 1; else if (k === 'l' && G.hero.pending) lvHide = lvHide === G.hero.pending.lvl ? 0 : G.hero.pending.lvl; }
    else if (ui.k === 'site' && !ui.ask) { const i = ui.i; if (num && G.hero.army[num - 1]) { const a = G.hero.army[num - 1], s = G.sites[i].s, go = () => act({ t: 'place', site: i, slot: num - 1 }); if (s && s.u !== a.u) ask(`Swap ${s.n} ${UNITS[s.u].pl} for ${a.n} ${UNITS[a.u].pl}?`, go); else go(); } else if (k === 't') act({ t: 'train', site: i }); else if (k === 'u') act({ t: 'upgrade', site: i }); else if (k === 'p') act({ t: 'take', site: i }); }
    else if (ui.k === 'castle' && !ui.ask && !ui.rec) { if (k === 't') { if (G.built.market) ui.trade = !ui.trade; } else if (ui.trade) ; else if (k === 'r') act({ t: 'recruitAll' }); else if (k === 'b') ui.build = !ui.build; }
    else if (ui.k === 'mage' && k === 'm') closeUi();
  });
  addEventListener('beforeunload', saveGame); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); if (G && !G.over && !ui) paused = true; } });
  for (let i = 0; i < 256; i++) { const c = A.pal[i], L = (c & 255) * .75 + (c >> 8 & 255) * .25 + 20; let q = i, qd = 1e9; for (let j = 10; j < 214; j++) { const p = A.pal[j], dd = Math.hypot((p & 255) - L * .95, (p >> 8 & 255) - L * .62, (p >> 16 & 255) - L * .28); if (dd < qd) { qd = dd; q = j; } } BRN.remap[i] = q; }
  { let q = 12, qd = 1e9; for (let j = 10; j < 214; j++) { const p = A.pal[j], dd = Math.hypot((p & 255) - 110, (p >> 8 & 255) - 170, (p >> 16 & 255) - 240); if (dd < qd) { qd = dd; q = j; } } ICE.fill(q); }
  let best = 0, bd = 1e9; for (let i = 10; i < 214; i++) { const c = A.pal[i], d = Math.hypot((c & 255) - 62, (c >> 8 & 255) - 30, (c >> 16 & 255) - 8); if (d < bd) { bd = d; best = i; } } for (let i = 10; i <= 36; i++) DRK.remap[i] = best;
  bake(); start(); requestAnimationFrame(frame);
}
function back() { if (ui.ask && ui.k !== 'msg') ui.ask = null; else if (ui.rec) ui.rec = null; else if (ui.trade) ui.trade = false; else if (ui.build) ui.build = false; else if (ui.k === 'msg' && ui.ask.fn) ui = null; else closeUi(); }
function fit() { const s = Math.min(innerWidth / W, innerHeight / H); cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px'; }

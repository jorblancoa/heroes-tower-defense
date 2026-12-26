// ---- HoMM2 data reader: AGG archive, KB.PAL, ICN sprites, TIL terrain, 82M sounds, FRM.BIN animations ----
class Agg {
  constructor(buf) {
    this.u8 = new Uint8Array(buf); this.dv = new DataView(buf); this.files = new Map();
    const n = this.dv.getUint16(0, true), names = buf.byteLength - n * 15;
    if (n < 1 || names < 2 + n * 12) throw new Error('This is not a HoMM2 AGG file.');
    for (let i = 0; i < n; i++) {
      let s = ''; for (let k = 0; k < 15; k++) { const c = this.u8[names + i * 15 + k]; if (!c) break; s += String.fromCharCode(c); }
      const off = this.dv.getUint32(2 + i * 12 + 4, true), size = this.dv.getUint32(2 + i * 12 + 8, true);
      this.files.set(s.toUpperCase(), [off, size]);
    }
    const p = this.raw('KB.PAL'); if (!p) throw new Error('KB.PAL is missing from this AGG file.');
    this.pal = new Uint32Array(256);
    for (let i = 0; i < 256; i++) this.pal[i] = (255 << 24 | (p[i*3+2] << 2) << 16 | (p[i*3+1] << 2) << 8 | p[i*3] << 2) >>> 0;
    this.icnCache = new Map(); this.sprCache = new Map(); this.tilCache = new Map(); this.missing = new Set();
  }
  raw(name) { const f = this.files.get(name); return f ? this.u8.subarray(f[0], f[0] + f[1]) : null; }
  icn(name) {
    if (this.icnCache.has(name)) return this.icnCache.get(name);
    const d = this.raw(name + '.ICN'); let r = [];
    if (!d) this.missing.add(name + '.ICN');
    else {
      const v = new DataView(d.buffer, d.byteOffset, d.length), n = v.getUint16(0, true), total = v.getUint32(2, true);
      for (let i = 0; i < n; i++) { const o = 6 + i * 13; r.push({ x: v.getInt16(o, true), y: v.getInt16(o+2, true), w: v.getUint16(o+4, true), h: v.getUint16(o+6, true), t: d[o+8], off: v.getUint32(o+9, true) }); }
      r.forEach((h, i) => { h.data = d.subarray(6 + h.off, 6 + (i + 1 < n ? r[i+1].off : total)); });
    }
    this.icnCache.set(name, r); return r;
  }
  // opts.mirror flips; opts.remap is a 256-entry colour table; opts.font recolours text
  sprite(name, idx, opts) {
    const key = name + ':' + idx + (opts ? (opts.mirror ? 'm' : '') + (opts.key || '') : '');
    let s = this.sprCache.get(key); if (s) return s;
    const h = this.icn(name)[idx];
    if (!h || !h.w || !h.h) { s = { x: 0, y: 0, w: 0, h: 0, c: null }; this.sprCache.set(key, s); return s; }
    const img = new ImageData(h.w, h.h), px = new Uint32Array(img.data.buffer), d = h.data, pal = opts && opts.remap ? opts.remap.map(i => this.pal[i]) : this.pal;
    let p = 0, x = 0, y = 0; const put = (c) => { if (x < h.w && y < h.h) px[y * h.w + x] = c; x++; };
    const mono = h.t & 0x20;
    while (p < d.length) {
      const b = d[p];
      if (b === 0) { x = 0; y++; p++; }
      else if (b < 0x80) { p++; if (mono) for (let k = 0; k < b; k++) put(0xff000000); else { for (let k = 0; k < b; k++) put(pal[d[p + k]]); p += b; } }
      else if (b === 0x80) break;
      else if (mono || b < 0xC0) { x += b - 0x80; p++; }
      else if (b === 0xC0) {
        const v = d[++p]; let n = v & 3; if (!n) n = d[++p]; p++;
        const t = ((v & 0x3C) >> 2) + 2;
        if ((v & 0x40) && t < 11) { const dark = t < 6, a = dark ? (7 - t) * 26 : (12 - t) * 18; const col = ((a << 24) | (dark ? 0 : 0xffffff)) >>> 0; for (let k = 0; k < n; k++) put(col); } else x += n;
      }
      else { const n = b === 0xC1 ? d[++p] : b - 0xC0; const c = pal[d[++p]]; p++; for (let k = 0; k < n; k++) put(c); }
    }
    const c = document.createElement('canvas'); c.width = h.w; c.height = h.h; c.getContext('2d').putImageData(img, 0, 0);
    let out = c, ox = h.x;
    if (opts && opts.mirror) { out = document.createElement('canvas'); out.width = h.w; out.height = h.h; const g = out.getContext('2d'); g.translate(h.w, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); ox = -h.x - h.w; }
    s = { x: ox, y: h.y, w: h.w, h: h.h, c: out }; this.sprCache.set(key, s); return s;
  }
  til(name, idx, shape) {
    const key = name + ':' + idx + '_' + (shape | 0); let c = this.tilCache.get(key); if (c) return c;
    const d = this.raw(name + '.TIL'), v = new DataView(d.buffer, d.byteOffset, d.length), w = v.getUint16(2, true), h = v.getUint16(4, true);
    c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer), o = 6 + idx * w * h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = this.pal[d[o + ((shape & 1) ? h - 1 - y : y) * w + ((shape & 2) ? w - 1 - x : x)]];
    g.putImageData(img, 0, 0); this.tilCache.set(key, c); return c;
  }
  anim(name) { // monster FRM.BIN
    const d = this.raw(name); if (!d) { this.missing.add(name); return null; }
    const v = new DataView(d.buffer, d.byteOffset, d.length), seq = [];
    for (let i = 0; i < 34; i++) { const n = Math.min(16, d[243 + i]), a = []; for (let k = 0; k < n; k++) a.push(d[277 + i * 16 + k]); seq.push(a); }
    const xo = []; for (let m = 0; m < 7; m++) { const a = []; for (let k = 0; k < 16; k++) a.push(v.getInt8(5 + m * 16 + k)); xo.push(a); }
    return { seq, xo, moveMs: v.getUint32(162, true), shootMs: v.getUint32(166, true), proj: [0,1,2].map(i => [v.getInt16(174 + i*4, true), v.getInt16(176 + i*4, true)]) };
  }
  pcm(name) { const d = this.raw(name + '.82M'); if (!d) { this.missing.add(name + '.82M'); return null; } const f = new Float32Array(d.length); for (let i = 0; i < d.length; i++) f[i] = (d[i] - 128) / 128; return f; }
}

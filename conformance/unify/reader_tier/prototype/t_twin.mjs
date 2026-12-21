// t_twin.mjs: a JS twin of every rd_ export, written in the contract's stated order
// (SPEC_READER sections 2 to 6 and Appendix R), run beside the scratch prototype on G-RD3's script.
// After every step it compares the bytes G-RD3 lists: the header (0 to 255), both buffers of every
// tier and every view over the tier's volume, TW and ROT; RDTAB entries 0 to l - 1 after rd_mode and
// rd_kick and bytes 0 to 47 after rd_read; the records, the count and the cap after rd_marks; and
// every return. RDHEAP and the staging rows are not compared.
// The twin takes nothing from kernel memory: trig is the contract's cis, addresses are section 2's.
import { readFileSync } from 'node:fs';
import * as R from '/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(process.argv[2] ?? `${W}/kernel_reader_simd.wasm`), {})).instance.exports;

const TAU = 6.283185307179586, INV = 0.19245008972987526;
const nearest = (x) => { const t = Math.trunc(x); if (Math.abs(x - t) === 0.5) return 2 * Math.round(x / 2); return Math.round(x); };
function cis(x) {
  const n = nearest(x * 0.63661977236758134308);
  const r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11;
  const q = (n | 0) & 3, u = r * r; let c = 1, s = 1;
  for (let k = 12; k >= 1; k--) { const d = 2 * k; c = 1 - (u * c) / (d * (d - 1)); s = 1 - (u * s) / (d * (d + 1)); }
  let v = [c, r * s]; if (q & 1) v = [v[1] * -1, v[0]]; if (q & 2) v = [-v[0], -v[1]]; return v;
}
const rotc = (alpha) => { let [c, s] = cis(alpha), sign = 1; if (c < 0) { c = -c; s = -s; sign = -1; } return [s / (1 + c), s, sign]; };
const cmul = (a, b) => [a[0] * b[0] + (-a[1]) * b[1], a[1] * b[0] + a[0] * b[1]];
const sq = (re, im) => re * re + im * im;

// section 2: the header, RDTAB, the marks, and [view, field A, field B] of each tier
const RDH = 0x300000, RDTAB = 0x301000, MARKS = 0x20000, TWA = 0x2e8000, ROTA = 0x2e8040;
const BASE = [[0, 0x570000, 0x13e0000], [0x330000, 0x450000, 0x4e0000], [0x311000, 0x31c000, 0x322000], [0x310000, 0x310800, 0x310c00]];

function Twin(side, tiers, encmask, schedule, theta, q, mix) {
  const T = { tiers, encmask, schedule, beats: 0, lit: 0, res: [0, 0, 0, 0], tw: [...cis(0), ...cis(0), ...cis(0)], rot: [...rotc(theta * q), 0, ...rotc(theta * mix), 0], tab: null, count: 0, cap: 0, recs: null, t: [] };
  let l = side, p = 1;
  for (let j = 0; j < tiers; j++) { const V = l ** 3; T.t.push({ side: l, hop: 0, sub: 0, period: p, o: [0, 0, 0], par: 0, f: new Float64Array(12 * V), g: new Float64Array(12 * V), v: j ? new Float64Array(24 * V) : null }); l /= 3; p *= 3; }
  T.twist = (a, b, c) => { T.tw = [...cis(a), ...cis(b), ...cis(c)]; };
  T.header = () => {
    const d = new DataView(new ArrayBuffer(256));
    d.setUint32(0, 0x31304452, true); d.setUint32(4, tiers, true); d.setInt32(8, T.beats, true); d.setUint32(12, encmask, true); d.setUint32(16, T.lit, true);
    for (let k = 0; k < 4; k++) d.setFloat64(32 + 8 * k, T.res[k], true);
    T.t.forEach((t, j) => { const o = 64 + 48 * j; [t.side, t.hop, t.sub, t.period, BASE[j][1 + t.par], BASE[j][2 - t.par], BASE[j][0], t.o[0], t.o[1], t.o[2], t.side ** 3, 0].forEach((w, k) => d.setUint32(o + 4 * k, w, true)); });
    return new Uint8Array(d.buffer);
  };
  T.reduce = (j) => {
    const t = T.t[j], lc = t.side, lf = 3 * lc, fine = j === 1, src = fine ? T.t[0].f : T.t[j - 1].v, st = fine ? 12 : 24, out = t.v; let I = 0;
    for (let bz = 0; bz < lc; bz++) for (let by = 0; by < lc; by++) for (let bx = 0; bx < lc; bx++) {
      for (let c = 0; c < 6; c++) {
        let sr = 0, si = 0, total = 0;
        for (let dz = 0; dz < 3; dz++) { let z = 3 * bz + t.o[2] + dz; const wz = z >= lf; if (wz) z -= lf;
          for (let dy = 0; dy < 3; dy++) { let y = 3 * by + t.o[1] + dy; const wy = y >= lf; if (wy) y -= lf;
            for (let dx = 0; dx < 3; dx++) { let x = 3 * bx + t.o[0] + dx; const wx = x >= lf; if (wx) x -= lf;
              const p = st * (x + lf * (y + lf * z)); let v = [src[p + 2 * c], src[p + 2 * c + 1]];
              total = total + (fine ? sq(v[0], v[1]) : src[p + 12 + c]);
              if (wx) v = cmul(v, [T.tw[0], T.tw[1]]); if (wy) v = cmul(v, [T.tw[2], T.tw[3]]); if (wz) v = cmul(v, [T.tw[4], T.tw[5]]);
              sr = sr + v[0]; si = si + v[1]; } } }
        const ar = sr * INV, ai = si * INV;
        out[24 * I + 2 * c] = ar; out[24 * I + 2 * c + 1] = ai; out[24 * I + 12 + c] = total; out[24 * I + 18 + c] = total - sq(ar, ai);
      }
      I++;
    }
  };
  T.views = () => { for (let j = 1; j < tiers; j++) T.reduce(j); return 0; };
  T.sync = () => { T.views(); for (let j = 1; j < tiers; j++) { const t = T.t[j]; for (let I = 0; I < t.side ** 3; I++) for (let k = 0; k < 12; k++) t.f[12 * I + k] = t.v[24 * I + k]; t.hop = 0; t.sub = 0; } return 0; };
  // a shift writes the other buffer and the two exchange; the pulse works in place (3.2, 3.4, Appendix R)
  T.step = (j) => { const t = T.t[j], [a, w] = R.HOPS[t.hop]; const nf = R.shift(t.f, t.side, a, w, T.tw, false); t.g = t.f; t.f = nf; t.par ^= 1;
    if (((T.encmask >> j) & 1) && R.fdHit(T.schedule, t.hop)) R.encounter(t.f, T.rot.slice(0, 3).concat(T.rot.slice(4, 7)), false); t.hop++; if (t.hop === 15) { t.hop = 0; if (j === 0) T.beats++; } };
  T.unstep = (j) => { const t = T.t[j]; if (t.hop === 0) { t.hop = 14; if (j === 0) T.beats--; } else t.hop--;
    if (((T.encmask >> j) & 1) && R.fdHit(T.schedule, t.hop)) R.encounter(t.f, T.rot.slice(0, 3).concat(T.rot.slice(4, 7)), true);
    const [a, w] = R.HOPS[t.hop]; const nf = R.shift(t.f, t.side, a, w, T.tw, true); t.g = t.f; t.f = nf; t.par ^= 1; };
  T.hop = (n) => { for (let k = 0; k < n; k++) for (let j = 0; j < tiers; j++) { const t = T.t[j], s = t.sub + 1; if (s === t.period) { t.sub = 0; T.step(j); } else t.sub = s; } return T.t[0].hop; };
  T.hopInv = (n) => { for (let k = 0; k < n; k++) for (let j = tiers - 1; j >= 0; j--) { const t = T.t[j]; if (t.sub === 0) { t.sub = t.period - 1; T.unstep(j); } else t.sub--; } return T.t[0].hop; };
  T.defect = (j) => { T.views(); const t = T.t[j]; let d0 = 0, d1 = 0, d2 = 0, d3 = 0;
    for (let I = 0; I < t.side ** 3; I++) for (let c = 0; c < 6; c++) { const ar = t.v[24 * I + 2 * c], ai = t.v[24 * I + 2 * c + 1], fr = t.f[12 * I + 2 * c], fi = t.f[12 * I + 2 * c + 1];
      d0 = d0 + sq(ar - fr, ai - fi); d1 = d1 + sq(ar, ai); d2 = d2 + t.v[24 * I + 12 + c]; d3 = d3 + sq(fr, fi); }
    T.res = [d0, d1, d2, d3]; return 0; };
  const wrap = (m, l) => ((m % l) + l) % l;
  T.mode = (j, mx, my, mz, axis) => { const t = T.t[j], l = t.side, f = t.f, step = TAU / l, tab = []; for (let i = 0; i < l; i++) tab.push(cis(i * step + 0));
    mx = wrap(mx, l); my = wrap(my, l); mz = wrap(mz, l); let r0 = 0, r1 = 0, r2 = 0, r3 = 0, p = 0;
    for (let z = 0; z < l; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++, p += 12) { const ph = tab[(mx * x + my * y + mz * z) % l];
      const cw = (k) => sq(f[p + 2 * k], f[p + 2 * k + 1]) + sq(f[p + 6 + 2 * k], f[p + 7 + 2 * k]);
      const c0 = cw(0), c1 = cw(1), c2 = cw(2), rho = c0 + (c1 + c2); let s = 0;
      for (let k = 0; k < 3; k++) { const ur = f[p + 2 * k], ui = f[p + 2 * k + 1], dr = f[p + 6 + 2 * k], di = f[p + 7 + 2 * k];
        const term = axis === 0 ? 2 * (ur * dr + ui * di) : axis === 1 ? 2 * ((-ui) * dr + ur * di) : sq(ur, ui) - sq(dr, di); s = s + term; }
      r0 = r0 + rho * ph[0]; r1 = r1 - rho * ph[1]; r2 = r2 + s * ph[0]; r3 = r3 - s * ph[1]; }
    T.res = [r0, r1, r2, r3]; T.tab = new Float64Array(tab.flat()); return 0; };
  T.kick = (j, axis, mx, my, mz, s, chi) => { const t = T.t[j], l = t.side, f = t.f, step = TAU / l, tab = []; for (let i = 0; i < l; i++) tab.push(cis(s * cis(i * step + chi)[0]));
    mx = wrap(mx, l); my = wrap(my, l); mz = wrap(mz, l); let p = 0;
    for (let z = 0; z < l; z++) for (let y = 0; y < l; y++) for (let x = 0; x < l; x++, p += 12) { const [co, si] = tab[(mx * x + my * y + mz * z) % l];
      for (let k = 0; k < 3; k++) { const ur = f[p + 2 * k], ui = f[p + 2 * k + 1], dr = f[p + 6 + 2 * k], di = f[p + 7 + 2 * k]; let nu, nd;
        if (axis === 0) { nu = [ur * co + (-di) * si, ui * co + dr * si]; nd = [(-ui) * si + dr * co, ur * si + di * co]; }
        else if (axis === 1) { nu = [ur * co + dr * si, ui * co + di * si]; nd = [dr * co - ur * si, di * co - ui * si]; }
        else { nu = cmul([ur, ui], [co, si]); nd = cmul([dr, di], [co, -si]); }
        f[p + 2 * k] = nu[0]; f[p + 2 * k + 1] = nu[1]; f[p + 6 + 2 * k] = nd[0]; f[p + 7 + 2 * k] = nd[1]; } }
    T.tab = new Float64Array(tab.flat()); return 0; };
  // 5.4: RDTAB + 0 co, 8 si, 16 ax, 24 ay, 32 az, 40 az again
  T.read = (j, nx, ny, nz, angle) => { const t = T.t[j], f = t.f, r = Math.sqrt((nx * nx + ny * ny) + nz * nz), ax = nx / r, ay = ny / r, az = nz / r, [co, si] = cis(angle);
    T.tab = new Float64Array([co, si, ax, ay, az, az]);
    for (let p = 0; p < f.length; p += 12) for (let k = 0; k < 3; k++) { const u = [f[p + 2 * k], f[p + 2 * k + 1]], d = [f[p + 6 + 2 * k], f[p + 7 + 2 * k]];
      const du = cmul(d, [ax, -ay]), ud = cmul(u, [ax, ay]), au = [u[0] * az + du[0], u[1] * az + du[1]], ad = [ud[0] - d[0] * az, ud[1] - d[1] * az];
      f[p + 2 * k] = u[0] * co - (-au[1]) * si; f[p + 2 * k + 1] = u[1] * co - au[0] * si; f[p + 6 + 2 * k] = d[0] * co - (-ad[1]) * si; f[p + 7 + 2 * k] = d[1] * co - ad[0] * si; }
    return 0; };
  // section 6: the marks of one tier, heaviest first, as 52-byte records
  T.marks = (cap, j, what, scale) => {
    T.cap = (cap >>> 0) <= 2048 ? (cap >>> 0) : 2048; T.count = 0; T.lit = 0; T.recs = new Uint8Array(0);
    if ((j >>> 0) >= tiers || (what >>> 0) > 2 || (j === 0 && what !== 0)) return 0;
    const t = T.t[j], l = t.side, V = l ** 3, x = what === 0 ? t.f : t.v, st = what === 0 ? 12 : 24, rows = [];
    const copyW = (o, k) => sq(x[o + 2 * k], x[o + 2 * k + 1]) + sq(x[o + 6 + 2 * k], x[o + 7 + 2 * k]);
    const six = (o) => ((((x[o] + x[o + 1]) + x[o + 2]) + x[o + 3]) + x[o + 4]) + x[o + 5];
    for (let s = 0; s < V; s++) { const o = st * s, w = what === 2 ? six(o + 18) : copyW(o, 0) + (copyW(o, 1) + copyW(o, 2)); if (w > 1e-8) rows.push([w, s]); }
    T.lit = rows.length; rows.sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
    const n = Math.min(T.cap, rows.length), P = t.period, inv = 1 / T.t[0].side, half = 0.5 * P, edge = P * inv, O = [0, 0, 0];
    for (let i = 1, p3 = 1; i <= j; i++, p3 *= 3) for (let a = 0; a < 3; a++) O[a] += p3 * T.t[i].o[a];
    const buf = new ArrayBuffer(52 * n), d = new DataView(buf);
    for (let i = 0; i < n; i++) { const [w, s] = rows[i], o = st * s, b = 52 * i, X = [s % l, Math.floor(s / l) % l, Math.floor(s / (l * l))];
      const c0 = copyW(o, 0), c1 = copyW(o, 1), c2 = copyW(o, 2), kept = c0 + (c1 + c2), fine = what ? six(o + 12) : 0, lost = what ? six(o + 18) : 0;
      for (let a = 0; a < 3; a++) { let p = ((P * X[a] + O[a]) + half) * inv - 0.5; if (p >= 0.5) p = p - 1; d.setFloat32(b + 4 * a, p, true); }
      [Math.sqrt(w) * scale, edge, 0, kept, fine, lost, 0].forEach((v, k) => d.setFloat32(b + 12 + 4 * k, v, true));
      const rgba = what === 2 ? [0xf4, 0x3f, 0x5e, 0xff] : (c0 >= c1 && c0 >= c2) ? [0x38, 0xbd, 0xf8, 0xff] : (c1 >= c2 ? [0xf5, 0x9e, 0x0b, 0xff] : [0x34, 0xd3, 0x99, 0xff]);
      rgba.forEach((v, k) => d.setUint8(b + 40 + k, v)); d.setUint32(b + 44, s + 1, true); d.setUint8(b + 48, 7); d.setUint8(b + 49, j); d.setUint8(b + 50, n > 512 ? 2 : 0); d.setUint8(b + 51, 0); }
    T.count = n; T.recs = new Uint8Array(buf); return n; };
  return T;
}

const bytes = (f) => new Uint8Array(f.buffer, f.byteOffset, f.byteLength);
const diff = (a, b) => { if (a.length !== b.length) return Math.max(a.length, b.length); let d = 0; const n4 = a.length & ~3;
  const A = new Uint32Array(a.buffer, a.byteOffset, n4 >> 2), B = (b.byteOffset & 3) === 0 ? new Uint32Array(b.buffer, b.byteOffset, n4 >> 2) : null;
  if (A.byteOffset % 4 === 0 && B) { for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) for (let k = 4 * i; k < 4 * i + 4; k++) if (a[k] !== b[k]) d++; for (let k = n4; k < a.length; k++) if (a[k] !== b[k]) d++; return d; }
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const mem = (p, n) => new Uint8Array(e.memory.buffer, p, n);
function randomState(L, seed) { const g = R.rng(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; return R.normalize(f); }

const tally = {}; let returns = 0, stacks = 0;
const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25;
const MARKS14 = [[64, 0, 0, 0.055], [5000, 0, 0, 0.055], [512, 0, 0, 0.055], [513, 0, 0, 0.055], [2048, 1, 1, 0.1], [100, 1, 2, 0.1], [2048, 2, 1, 0.1], [3, 2, 2, 0.1], [2048, 1, 0, 0.1], [2048, 2, 0, 0.1], [0, 0, 0, 0.055], [10, 3, 0, 1], [10, 0, 1, 1], [10, 1, 3, 1]];
for (const [side, tiers, mask, sched, tw, org] of [[18, 3, 5, 1, [0.3, -0.7, 1.1], [[1, 2, 0], [2, 0, 1]]], [18, 3, 7, 0, [0, 0, 0], [[0, 0, 0], [0, 0, 0]]], [12, 2, 1, 2, [1.9, 0.4, -2.2], [[2, 2, 2]]], [54, 4, 0, 1, [0.05, 0.02, -0.03], [[1, 0, 2], [0, 1, 1], [2, 2, 0]]]]) {
  const T = Twin(side, tiers, mask, sched, TH, Q, MIX);
  // every step compares the header, both buffers of every tier, every view, TW and ROT
  const cmp = (key, extra = 0) => {
    let d = diff(mem(RDH, 256), T.header());
    T.t.forEach((t, j) => { const n = 96 * t.side ** 3; d += diff(mem(BASE[j][1 + t.par], n), bytes(t.f)) + diff(mem(BASE[j][2 - t.par], n), bytes(t.g)); if (j) d += diff(mem(BASE[j][0], 2 * n), bytes(t.v)); });
    d += diff(mem(TWA, 48), bytes(new Float64Array(T.tw))) + diff(mem(ROTA, 64), bytes(new Float64Array(T.rot)));
    tally[key] = (tally[key] ?? 0) + d + extra; };
  const ret = (a, b) => { if (!Object.is(a, b)) returns++; };
  const tab = () => diff(mem(RDTAB, T.tab.byteLength), bytes(T.tab));
  ret(e.rd_init(side, tiers, mask, sched, TH, Q, MIX), 0);
  e.fd_set_twist(tw[0], tw[1], tw[2]); T.twist(tw[0], tw[1], tw[2]);
  org.forEach((o, i) => { ret(e.rd_set_origin(i + 1, o[0], o[1], o[2]), 0); T.t[i + 1].o = o; });
  const f = randomState(side, 4000 + stacks); new Float64Array(e.memory.buffer, BASE[0][1], f.length).set(f); T.t[0].f.set(f);
  cmp('setup');
  ret(e.rd_view(), T.views()); cmp('view');
  ret(e.rd_sync(), T.sync()); cmp('sync');
  const nh = side === 54 ? 9 : 22;
  ret(e.rd_hop(nh), T.hop(nh)); cmp('hop');
  for (let j = 1; j < tiers; j++) { ret(e.rd_defect(j), T.defect(j)); cmp('defect'); }
  for (let j = 0; j < tiers; j++) for (const [m, a] of [[[0, 0, 0], 0], [[1, -2, 3], 1], [[0, 1, 0], 2], [[-5, 7, 40], 0]]) { ret(e.rd_mode(j, m[0], m[1], m[2], a), T.mode(j, m[0], m[1], m[2], a)); cmp('mode', tab()); }
  for (let j = 0; j < Math.min(tiers, 2); j++) for (let a = 0; a < 3; a++) { ret(e.rd_kick(j, a, 1, -2, 3, 0.37 - 0.1 * a, 0.2 * a), T.kick(j, a, 1, -2, 3, 0.37 - 0.1 * a, 0.2 * a)); cmp('kick', tab()); }
  ret(e.rd_read(0, 0.3, -1.1, 0.7, 0.37), T.read(0, 0.3, -1.1, 0.7, 0.37)); cmp('read', tab());
  if (tiers > 1) { ret(e.rd_read(1, 1, 1, 1, -0.05), T.read(1, 1, 1, 1, -0.05)); cmp('read', tab()); }
  const nb = side === 54 ? 5 : 31;
  ret(e.rd_hop_inv(nb), T.hopInv(nb)); cmp('hopInv');
  for (const [cap, j, what, scale] of MARKS14) {
    ret(e.rd_marks(cap, j, what, scale), T.marks(cap, j, what, scale));
    const cnt = new DataView(e.memory.buffer, 16, 8), words = (cnt.getUint32(0, true) !== T.count ? 4 : 0) + (cnt.getUint32(4, true) !== T.cap ? 4 : 0);
    cmp('marks', words + diff(mem(MARKS, T.recs.length), T.recs));
  }
  stacks++;
}
const total = Object.values(tally).reduce((a, b) => a + b, 0) + returns;
console.log(`twin of the rd_ exports, ${stacks} stacks (18x3 twisted with origins, 18x3 every tier pulsed, 12x2 schedule 2, 54x4): differing bytes ` + Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(', ') + `; differing returns ${returns}; total ${total}`);
process.exit(total === 0 ? 0 : 1);

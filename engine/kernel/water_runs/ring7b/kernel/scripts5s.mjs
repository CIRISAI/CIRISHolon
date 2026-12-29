// The S5s scripts (briefs/FINE.md B12) on the module of the fine law, one file for the gate, the planted faults and
// the hosts: the module's map, the record of numbers, the pins, the hashes, the record after a call, and a run; and
// law 7 in this file's own lines, for a few waters and for a slab, which the gate and the hosts read the module
// against. An instance, law 6 and the maps come from scripts5u.mjs and scripts5j.mjs. The steps of a script are the
// pins' `calls` (PINS5S_SHAPE.md), a call of an export or a write of the gate's whose name begins with @. A record is
// an array in the order of the pins' fields; the return of a call that returns an f64 is its bits. A field and its
// pin are compared by their texts. A trap ends a script: its record is one text.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as J5 from './scripts5j.mjs';
import * as P5 from './scripts5u.mjs';
import * as X5 from './scripts5x.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// ---- the module's map (src_s5s/00_memory.wat; the head of water5/fine5.rs) ----------------------------------------
export { REC, REC_BYTES, R5, F5, bits, fromBits, fnv, fresh, text, TERM5, KICE5, LBANK5, LNODE5, NODE_BYTES,
  MAP_BYTES, XMAP5, SEAT5, WU5, UTAB5, UCON5, YMAP5, ZMAP5, WORDS, word, setWord, headOf, rowsLaid, rowsOf, rowOf,
  rowAt, layRow, layHead, layMaps, readMaps, mapsOf, mapHash, older, room, baseOf, wholeOf, PARTS } from
  './scripts5u.mjs';
const REC1 = X5.REC(1);   // the bank's record of the walls
export const SNUM5 = 0xAF60000, SW5 = 0xAF67000, STAB5 = 0xAF67400, STURN5 = 0xAF67C00, SQ5 = 0xAF68400;
export const SROWS5 = 0xCFA0000, PAGES = 5058;
// the regions that this tier adds, in the order of the memory: a name of the text, its base and its bytes
export const REGIONS = [['SNUM5', SNUM5, 25376], ['SW5', SW5, 1024], ['STAB5', STAB5, 2048], ['STURN5', STURN5, 2048],
  ['SQ5', SQ5, 22944], ['SROOM5', 0xAF70000, 589824], ['SF5', 0xB000000, 1440 * 1280], ['SG5', 0xB1D0000,
    1440 * 1280],
  ['SLIST5', 0xB3A0000, 1440 * 128 * 16], ['SSPIN5', 0xB670000, 1440 * 32], ['SROW5', 0xB67B400, 1441 * 8],
  ['SPHI5', 0xB680000, 26214400], ['SROWS5', SROWS5, 2048 * 256], ['SFOLD5', 0xD020000, 46137344],
  ['SWORK5', 0xFC20000, 67108864]];
// the bits of s_law's mask: law 6's and two more. Each leaves its part out
export const OFF = { ...P5.OFF, own: 16384, sources: 32768 };
// the words of $SW5: an offset and its kind
export const FINE = { refusals: [0, 'i'], why: [4, 'i'], off: [16, 'i'], gathered: [20, 'i'], contacts: [24, 'i'],
  near: [32] };
export const fine = ({ d }, name) => {
  const [o, kind] = FINE[name];
  return kind ? d.getInt32(SW5 + o, true) : d.getFloat64(SW5 + o, true);
};
export const setFine = ({ d }, name, x) => d.setFloat64(SW5 + FINE[name][0], x, true);

// ---- the record of numbers ($SNUM5) -------------------------------------------------------------------------------
// the head of the record, and its 3,154 numbers, each an offset and how many
export const NUMBERS = { C: [128, 1434], D: [11600, 1434], contacts: [23072, 204], turnings: [24704, 76],
  sources: [25312, 4], pull: [25344, 3] };
export const DIGEST = 25368, RECORD_BYTES = 25376, WORDS_OF_IT = 3171;
export const HEAD = [...P5.HEAD, ['c9', 104]];
export const KINDS = [28, 20, 15, 5], FIRST = [19, 12, 8, 3];   // a kind's columns, and the first of its field's
// a list of 1,434 numbers as four squares, row by row
export function squaresOf(v) {
  let at = 0;
  return KINDS.map((n) => { at += n * n; return Float64Array.from(v.slice(at - (n * n), at)); });
}
// the record as it stands: { rows, source, head, C, D, contacts, turnings, sources, pull, digest }
export function recordOf({ d }, base = SNUM5) {
  const f = (o) => d.getFloat64(base + o, true), of = ([o, n]) => Array.from({ length: n }, (_, i) => f(o + (8 * i)));
  const all = Object.fromEntries(Object.entries(NUMBERS).map(([w, p]) => [w, of(p)]));
  return { rows: d.getInt32(base, true), source: d.getInt32(base + 4, true),
    head: Object.fromEntries(HEAD.map(([n, o]) => [n, n === 'bend' ? [f(o), f(o + 8), f(o + 16)] : f(o)])),
    ...all, C: squaresOf(all.C), D: squaresOf(all.D), digest: d.getBigUint64(base + DIGEST, true) };
}
// a head laid in the record's place, the numbers after it as they stand
export function layRecordHead({ d }, head, rows, source) {
  d.setInt32(SNUM5, rows, true); d.setInt32(SNUM5 + 4, source, true);
  for (let o = 8; o < 128; o += 8) d.setFloat64(SNUM5 + o, 0.0, true);
  for (const [w, o] of HEAD) [head[w] ?? 0.0].flat().forEach((x, i) => d.setFloat64(SNUM5 + o + (8 * i), x, true));
}
// the record as the data segment that the module's text takes
export function fragment({ u8 }) {
  const b = u8.subarray(SNUM5, SNUM5 + RECORD_BYTES), lines = [];
  for (let i = 0; i < b.length; i += 32) {
    lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`);
  }
  return `;; written by map5s.mjs --lay: $SNUM5, the numbers of law 7 as the kernel forms them of map5s.bin's rows\n`
    + `;; briefs/FINE.md B11: the head, 128 bytes; C and D, four squares each; the pair's 287; the digest.\n`
    + `(data (i32.const 0x${SNUM5.toString(16).toUpperCase()})\n${lines.join('\n')})\n`;
}

// ---- law 7 in this file's own lines -------------------------------------------------------------------------------
// The near third, the pair's function and the far third in bohr and hartree (FINE.md B4 to B8), and law 6's answer
// from scripts5u.mjs. Waters are nine coordinates each, O, H, H, in one flat list. No line of the kernel's text or
// of the referee's stands here.
//   law: { head, C, D, contacts, turnings, sources, pull, rs, c6, c9, damp, wall }
//     C, D       the near third's four squares and the pair's own, row by row, symmetric
//     contacts   204 numbers, a power's 34 together; turnings 76, a power's 19 together; sources 4; pull 3
//     c6, c9     what is left of the far pull, and the far third's strength
//   at:  { side, cloud, rounds } as in scripts5u.mjs
// the squares of the seat's three field numbers have no number in either form: [kind, place]
export const SEATS = [[0, 19], [1, 12], [2, 8]];
// the places (kind, a, b), a <= b, of the near third's 748 numbers and of the pair's own 109
const listOf = (from) => KINDS.flatMap((n, k) => Array.from({ length: n * n }, (_, q) => [k, Math.floor(q / n),
  q % n])
  .filter(([, a, b]) => a >= from[k] && b >= a && !SEATS.some(([s, at]) => s === k && a === at && b === at)));
export const PLACES = listOf([0, 0, 0, 0]), OWN = listOf(FIRST);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const plus = (a, k, b) => { a[0] += k * b[0]; a[1] += k * b[1]; a[2] += k * b[2]; };
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const NIL = [0.0, 0.0, 0.0];
// a switch from a to b, 1 before and 0 past
export const fade = (r, a, b) => {
  const t = Math.min(1.0, Math.max(0.0, (r - a) / (b - a)));
  return 1.0 - (t * t * t * (10.0 - (t * (15.0 - (6.0 * t)))));
};
// a water's three sites, its axes and its arms' lines
export function waterOf({ arm, sin, cos, seat }, r, o = 0) {
  const [O, P, Q] = [0, 3, 6].map((k) => [r[o + k], r[o + k + 1], r[o + k + 2]]), w = seat / (2.0 * arm * cos);
  const x = P.map((p, c) => (p - Q[c]) / (2.0 * arm * sin));
  const z = P.map((p, c) => ((p + Q[c]) - (2.0 * O[c])) / (2.0 * arm * cos));
  const y = [(z[1] * x[2]) - (z[2] * x[1]), (z[2] * x[0]) - (z[0] * x[2]), (z[0] * x[1]) - (z[1] * x[0])];
  return { at: [O, P, Q], sites: [O.map((v, c) => ((1.0 - (2.0 * w)) * v) + (w * (P[c] + Q[c]))), P, Q],
    axes: [x, y, z], arms: [P, Q].map((h) => h.map((v, c) => (v - O[c]) / arm)) };
}
// the four sources at a seat with the axes x, y, z: the potential of each at the place d from the seat, and with
// `field` minus its slope
export function sourcesAt([x, y, z], d, field = false) {
  const r2 = dot(d, d), r = Math.sqrt(r2), r5 = r2 * r2 * r, r7 = r5 * r2, r9 = r7 * r2;
  const a = dot(d, z), b = dot(d, x), e = dot(d, y), q = (b * b) - (e * e), t = (3.0 * a * a) - r2;
  const u = (5.0 * a * a * a) - (3.0 * a * r2);
  if (!field) return [(100.0 * t) / r5, (100.0 * q) / r5, (300.0 * u) / r7, (300.0 * a * q) / r7];
  const F = [0, 1, 2, 3].map(() => [0.0, 0.0, 0.0]);
  plus(F[0], (-600.0 * a) / r5, z); plus(F[0], (200.0 / r5) + ((500.0 * t) / r7), d);
  plus(F[1], (-200.0 * b) / r5, x); plus(F[1], (200.0 * e) / r5, y); plus(F[1], (500.0 * q) / r7, d);
  plus(F[2], (-300.0 * ((15.0 * a * a) - (3.0 * r2))) / r7, z);
  plus(F[2], ((1800.0 * a) / r7) + ((2100.0 * u) / r9), d);
  plus(F[3], (-300.0 * q) / r7, z); plus(F[3], (-600.0 * a * b) / r7, x); plus(F[3], (600.0 * a * e) / r7, y);
  plus(F[3], (2100.0 * a * q) / r9, d);
  return F;
}
const none = () => KINDS.map((n) => new Float64Array(n));
// What water a gathers of water b, whose image stands `to` past its own place, but for the nine numbers of the plain
// field (B4): the contacts, the oxygens' line, the field's slopes and the sources
function gathered(law, a, b, to) {
  const v = none(), [x, y, z] = a.axes, { q } = law.head, Q = [-2.0 * q, q, q], back = to.map((t) => -t);
  const line = (from, by, h) => {   // from an oxygen to a hydrogen: the unit line and the contact's two weights
    const d = from.map((o, c) => (h[c] + by[c]) - o), L = Math.sqrt(dot(d, d)), on = L < 8.0 ? fade(L, 6.0, 8.0)
      : 0.0;
    return { e: d.map((t) => t / L), s: on * Math.exp(3.6 - L), t: on * Math.exp(1.5 * (3.6 - L)) };
  };
  for (const h of [0, 1]) {
    const g = line(b.at[0], back, a.at[1 + h]), sh = h ? -1.0 : 1.0;   // a gives its hydrogen to b
    if (g.s) {
      const c = -dot(g.e, a.arms[h]), p = dot(g.e, b.axes[2]), e = -dot(g.e, y);
      for (const [w, at0, at1] of [[g.s, 0, 0], [g.t, 13, 8]]) {
        [w, w * c, w * p].forEach((n, k) => { v[0][at0 + k] += n; v[1][at1 + k] += sh * n; });
      }
      v[2][1] += g.s * e; v[2][7] += g.t * e; v[3][1] += sh * g.s * e;
    }
    const k = line(a.at[0], to, b.at[1 + h]);   // a takes b's
    if (k.s) {
      const { s, t, e } = k, c = -dot(e, b.arms[h]), [nx, ny, p] = [dot(e, x), dot(e, y), dot(e, z)];
      [s, s * c, s * p, s * p * p, s * nx * nx, s * c * p].forEach((n, i) => { v[0][3 + i] += n; });
      [t, t * c, t * p].forEach((n, i) => { v[0][16 + i] += n; });
      [s * nx, s * nx * p, s * nx * c].forEach((n, i) => { v[1][3 + i] += n; });
      v[1][11] += t * nx;
      v[2][0] += s * ny; v[2][2] += s * ny * p; v[2][3] += s * ny * c; v[2][6] += t * ny;
      v[3][0] += s * nx * ny;
    }
  }
  const d = b.at[0].map((o, c) => (o + to[c]) - a.at[0][c]), R = Math.sqrt(dot(d, d));
  if (R < 10.0) {
    const on = fade(R, 8.0, 10.0), w = Math.exp(5.0 - R) * on, [ux, uy, uz] = [x, y, z].map((n) => dot(d, n) / R);
    [Math.exp(1.4 * (5.0 - R)) * on, w * uz, w * uz * uz, w * ux * ux].forEach((n, k) => { v[0][9 + k] += n; });
    v[1][6] += w * ux; v[1][7] += w * ux * uz; v[2][4] += w * uy; v[2][5] += w * uy * uz; v[3][2] += w * ux * uy;
  }
  const on = fade(R, 12.0, 14.0);
  if (on) {
    const plain = P5.chargeOf(law.rs), from = b.sites.map((s) => s.map((n, c) => n + to[c]));
    from.forEach((s, m) => {
      const r = less(a.sites[0], s), [b1, b2] = plain(dot(r, r)), [px, py, pz] = [x, y, z].map((n) => dot(r, n));
      const w = on * Q[m];
      v[0][22] += w * ((b2 * pz * pz) - b1); v[0][23] += w * ((b2 * px * px) - b1);
      v[1][15] += w * b2 * px * pz; v[2][10] += w * b2 * py * pz; v[3][4] += w * b2 * px * py;
    });
    sourcesAt(b.axes, less(a.sites[0], from[0]), true).forEach((F, m) => {
      v[0][24 + m] += on * dot(F, z); v[1][16 + m] += on * dot(F, x); v[2][11 + m] += on * dot(F, y);
    });
  }
  return v;
}
// the field's nine numbers of a water, from the field at its three sites, w times
function felt([x, y, z], F, v, w = 1.0) {
  const e = F.map((f) => [dot(f, x), dot(f, y), dot(f, z)]), two = (c) => (e[1][c] + e[2][c]) - (2.0 * e[0][c]);
  const put = (k, at, ...n) => n.forEach((t, i) => { v[k][at + i] += w * t; });
  put(0, 19, e[0][2], two(2), e[1][0] - e[2][0]); put(1, 12, e[0][0], two(0), e[1][2] - e[2][2]);
  put(2, 8, e[0][1], two(1)); put(3, 3, e[1][1] - e[2][1]);
  return v;
}
const square = (C, u, v) => KINDS.reduce((e, n, k) => {
  for (let a = 0; a < n; a++) if (u[k][a]) for (let b = 0; b < n; b++) e += u[k][a] * C[k][(a * n) + b] * v[k][b];
  return e;
}, 0.0);
// The waters of a list, the field at every one's three sites and each one's partners under 14 bohr with what it
// gathers of each: { w, F, of }, `of` a list a water of { j, v, on }, v whole of the plain field and with no switch
// on it, `on` the switch. With `every` a partner past 14 bohr stands in the list too, with its plain field alone
export function around(law, r, { side = 0.0, cloud = Infinity, every = false } = {}) {
  const { head, rs } = law, { q } = head, Q = [-2.0 * q, q, q], n = r.length / 9, most = cloud + 4.0;
  const w = Array.from({ length: n }, (_, i) => waterOf(head, r, 9 * i)), rule = P5.chargeOf(rs, cloud);
  const plain = P5.chargeOf(rs), zero = () => [0, 1, 2].map(() => [0.0, 0.0, 0.0]);
  const F = w.map(zero), of = w.map(() => []), image = (d) => (side ? -side * Math.round(d / side) : 0.0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = less(w[j].at[0], w[i].at[0]), to = [image(d[0]), image(d[1]), 0.0], R = Math.hypot(d[0] + to[0],
      d[1] + to[1], d[2]), near = every || R < 14.0;
    if (R >= most && !near) continue;
    const f = [zero(), zero()];   // the plain field of each on the other
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const s = less(less(w[i].sites[a], w[j].sites[b]), to), s2 = dot(s, s), [b1] = rule(s2);
      plus(F[i][a], Q[b] * b1, s); plus(F[j][b], -Q[a] * b1, s);
      if (near) { const [g] = plain(s2); plus(f[0][a], Q[b] * g, s); plus(f[1][b], -Q[a] * g, s); }
    }
    if (!near) continue;
    const on = fade(R, 12.0, 14.0);
    [[i, j, to], [j, i, to.map((x) => -x)]].forEach(([a, b, by], e) => {
      of[a].push({ j: b, on, f: f[e], v: gathered(law, w[a], w[b], by) });
    });
  }
  return { w, F, of };
}
// the near third of a list of waters, hartree (B5)
export function nearOf(law, r, at) {
  const { w, F, of } = around(law, r, at), { C, D } = law, off = C.map((c, k) => c.map((x, i) => x - D[k][i]));
  return 0.5 * w.reduce((e, a, i) => {
    const all = felt(a.axes, F[i], none());
    for (const { on, f, v } of of[i]) {
      KINDS.forEach((_, k) => v[k].forEach((x, m) => { all[k][m] += x; }));
      felt(a.axes, f, v, on);
      e -= square(off, v, v);
    }
    return e + square(C, all, all);
  }, 0.0);
}
// The parts of the answer's energy, hartree: the charges and the bending of law 6, the near third with the pairs' own
// squares, and the far third at the head's strength. A law with no C has no near third
export function answerOf(law, r, at = {}) {
  const a = P5.answerOf({ head: law.head, C: null, rs: law.rs, c9: law.c9, damp: law.damp }, r, at);
  return { charges: a.charges, bend: a.bend, far: a.far, near: law.C ? nearOf(law, r, at) : 0.0 };
}

// what this file's lines read of a module: the record that stands, the head's damping, the small cloud and C9, what
// the bending leaves of the far pull, and record 1's walls, hartree and one over bohr
export function lawOf(m) {
  const r = recordOf(m), { q, bend, arm, cos, seat, c6, rs, damp, c9 } = r.head, mu = 2.0 * q * ((arm * cos) - seat);
  const at = REC1 + 176, f = (o) => m.d.getFloat64(o, true);
  return { ...r, rs, damp, c9, c6: c6 - ((2.0 * (bend[0] + bend[1] + bend[2]) * mu * mu) / 3.0),
    wall: [0, 1, 2].map((s) => [f(at + (32 * s)), f(at + (32 * s) + 8)]) };
}

// ---- the pair's function (B6) and the forming's lines (B7), hartree -----------------------------------------------
const RATE = 0.6, CUT = 12.0, SHAPES = [];
for (let d = 0; d < 3; d++) for (let b = 0; b < 6 - (2 * d); b++) for (let i = 0; i < 6 - (2 * d) - b; i++) {
  SHAPES.push([i, b, d]);
}
const TURNS = ([a, b, g, p, q]) => [1.0, a + b, (a * a) + (b * b), a * b, g, g * g, g * (a + b), p + q,
  (p * a) + (q * b), (p * b) + (q * a), p * q, (a ** 3) + (b ** 3), a * b * (a + b), g * a * b,
  g * ((a * a) + (b * b)), g * g * (a + b), (a ** 4) + (b ** 4), a * a * b * b, g * (p + q)];
// The 287 columns of a pair's function at eighteen coordinates: 34 shapes of the contacts for the powers 1 to 6,
// 19 of the turnings for the powers 1 to 4, the four sources and the finer pull. `walk` ends the sources at 14 bohr
export function functionOf(law, c, { walk = false } = {}) {
  const { head } = law, w = [0, 9].map((o) => waterOf(head, c, o)), out = new Float64Array(287), { q } = head;
  for (const [g, t] of [[0, 1], [1, 0]]) for (const h of [0, 1]) {
    const d = less(w[g].at[1 + h], w[t].at[0]), L = Math.sqrt(dot(d, d));
    if (L >= CUT) continue;
    const [cd, p, un] = [w[g].arms[h], w[t].axes[2], w[t].axes[1]].map((n) => dot(d, n) / L);
    const e = Math.exp(-RATE * L), on = fade(L, CUT - 2.0, CUT), f = ((2.0 * un * un) + (p * p)) - 1.0;
    for (let k = 0; k < 6; k++) SHAPES.forEach(([i, b, n], s) => {
      out[(34 * k) + s] += on * (e ** (k + 1)) * (cd ** i) * (p ** b) * (f ** n);
    });
  }
  const d = less(w[1].at[0], w[0].at[0]), R = Math.sqrt(dot(d, d)), on = fade(R, 12.0, 14.0);
  if (on) {
    const u = d.map((x) => x / R), [, y, z] = w[0].axes, [, y1, z1] = w[1].axes, e = Math.exp(-RATE * R);
    const T = TURNS([dot(u, z), -dot(u, z1), dot(z, z1), dot(u, y) ** 2, dot(u, y1) ** 2]);
    for (let k = 0; k < 4; k++) T.forEach((x, s) => { out[204 + (19 * k) + s] = on * (e ** (k + 1)) * x; });
    [6, 8, 10].forEach((n, i) => {
      let t = 1.0, s = 1.0;
      for (let m = 1; m <= n; m++) { t *= R / m; s += t; }
      out[284 + i] = on * (1.0 - (Math.exp(-R) * s)) * ((9.0 / R) ** n);
    });
  }
  const damped = (walk ? on : 1.0) / (1.0 + ((4.0 / R) ** 8));
  if (damped) for (const [i, j] of [[0, 1], [1, 0]]) [-2.0 * q, q, q].forEach((x, a) => {
    const V = sourcesAt(w[j].axes, less(w[i].sites[a], w[j].sites[0]));
    V.forEach((v, m) => { out[280 + m] += damped * x * v; });
  });
  return out;
}
const numbersOf = (law) => [...law.contacts, ...law.turnings, ...law.sources, ...law.pull];
const span = (c, a, b) => Math.hypot(...[0, 1, 2].map((x) => c[(3 * a) + x] - c[(3 * b) + x]));
// a lone pair but for its function and its near third: the walls, the pull, the charges and the bending
export function bare(law, c) {
  const a = P5.answerOf({ head: law.head, C: null, rs: law.rs }, c);
  let e = (a.charges + a.bend) - (law.c6 / (span(c, 0, 3) ** 6));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const [size, rate] = law.wall[(i > 0) + (j > 0)];
    e += size * Math.exp(-rate * span(c, i, 3 + j));
  }
  return e;
}
// the law's energy of a lone pair, hartree, as a row reads it, or as the walk does
export function pairOf(law, c, how) {
  const x = numbersOf(law), f = functionOf(law, c, how);
  return bare(law, c) + nearOf(law, c) + f.reduce((e, v, i) => e + (v * x[i]), 0.0);
}
// The columns of a pair's own squares, half of φᵀDφ of both waters, in the order of OWN, a number off the diagonal
// standing at its two places; and what the square C leaves two waters past 12 bohr
export function ownOf(law, c) {
  const { w, of } = around(law, c, { every: true }), out = new Float64Array(OWN.length);
  let left = 0.0;
  w.forEach((a, i) => of[i].forEach(({ on, f, v }) => {
    const u = felt(a.axes, f, v.map((x) => x.slice()));
    felt(a.axes, f, v, on);
    if (law.C) left += 0.5 * (square(law.C, u, u) - square(law.C, v, v));
    OWN.forEach(([k, p, q], m) => { out[m] += (p === q ? 0.5 : 1.0) * v[k][p] * v[k][q]; });
  }));
  return { own: out, left };
}
// the 748 columns of a triple, in the order of PLACES: what each water gathers of one partner times what it gathers
// of the other, the plain field with no switch
export function thirdOf(law, c) {
  const { w, of } = around(law, c, { every: true }), out = new Float64Array(PLACES.length);
  w.forEach((a, i) => {
    const [u, v] = of[i].map((p) => felt(a.axes, p.f, p.v));
    PLACES.forEach(([k, p, q], m) => {
      out[m] += (u[k][p] * v[k][q]) + (p === q ? 0.0 : u[k][q] * v[k][p]);
    });
  });
  return out;
}
// what three waters hold past their pairs, hartree, by the part: the near third, the bending's, the far pull's
export function partsOf(law, c) {
  const w = [0, 1, 2].map((i) => c.slice(9 * i, 9 * (i + 1))), all = answerOf(law, c);
  const two = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => answerOf(law, [...w[a], ...w[b]]));
  return Object.fromEntries(['near', 'bend', 'far'].map((k) => [k, two.reduce((s, t) => s - t[k], all[k])]));
}

// ---- the pins -----------------------------------------------------------------------------------------------------
const PINS = join(here, 'pins5s.json');
export const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8')) : null;
// the scripts, in the order of the pins
export const NAMES = pins ? Object.keys(pins.calls) : [];
// the 73 fields of every record of S5u, seven of this module, and the law's eight of a frame
const EVERY = 73, LAST = [['s_refused', 'refusals'], ['s_reason', 'why'], ['s_off', 'off'], ['s_pairs', 'gathered'],
  ['s_near', 'contacts'], ['s_third', 'near']];
export const FIELDS = [...P5.FIELDS.slice(0, EVERY), ...LAST.map(([n]) => n), 's_hash', ...P5.FIELDS.slice(EVERY)];
// the calls that return an f64: a record holds its bits
const REAL = ['s_number', 's_energy', 's_left', 's_sixth', 's_ninth', 's_two', 's_three'];
const hex = (x) => `0x${BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0')}`;
export function record(m, ret, reads) {
  const r = P5.record(m, ret, reads), frame = r.splice(EVERY);
  const words = LAST.map(([, w]) => (FINE[w][1] ? fine(m, w) : hex(X5.bits(fine(m, w)))));
  return [...r, ...words, hex(m.X.s_hash()), ...frame];
}
export function call(m, step, e) {
  const ret = P5.call(m, step, e);
  return REAL.includes(step[0]) ? X5.bits(ret) : ret;
}
// a script starts with no number laid: @numbers lays the pins' record, and no @back takes it away
function begun(mod) {
  const m = X5.fresh(mod);
  m.u8.fill(0, SNUM5, SNUM5 + RECORD_BYTES);
  return m;
}
function put(m, step) {
  if (step[0] === '@numbers') m.u8.set(Buffer.from(pins.numbers, 'hex'), SNUM5);
  else X5.write(m, step);
}

// ---- the hashes that the scripts name -----------------------------------------------------------------------------
// what a call hashes, over the bytes that stand when it is made
function hashed(m, [name, args]) {
  const over = (at, n) => X5.fnv(m.u8, at, n), n = args[0], rows = (w) => n > 0 && n <= P5.room(w);
  if (name === 'x_fit') return over(X5.XMAP5, X5.MAP_BYTES);
  if (name === 'y_fit') return rows('pairs') ? P5.mapHash(m, 'pairs', n) : null;
  if (name === 'z_fit') return rows('thirds') ? P5.mapHash(m, 'thirds', n) : null;
  if (name === 's_law' && n === 7) return over(SNUM5, DIGEST);
  if (name.endsWith('_law')) return n >= 0 && n <= 6 ? over(X5.REC(n), X5.REC_BYTES) : null;
  return name === 'l_dimer' ? over(X5.LNODE5, X5.NODE_BYTES) : over(X5.KICE5, 4096);
}
// Each hash that the pins name, over this module's own bytes, by the rule of scripts5u.mjs: a name is the pins' where
// a call that hands it stands on bytes of that hash. Else it is the first such bytes' own.
export function hashes(mod) {
  const out = {}, same = (a, b) => BigInt.asUintN(64, BigInt(a)) === BigInt.asUintN(64, BigInt(b));
  for (const nm of NAMES) {
    const m = begun(mod);
    for (const s of pins.calls[nm]) {
      if (s[0].startsWith('@')) { put(m, s); continue; }
      for (const a of s[1].filter((x) => x in pins.hashes)) {
        if (a in out && same(out[a], pins.hashes[a])) continue;
        const h = hashed(m, s);
        if (h !== null && (!(a in out) || same(h, pins.hashes[a]))) out[a] = BigInt.asUintN(64, h);
      }
      try { call(m, s, pins.hashes); } catch { break; }
    }
  }
  return out;
}

// ---- a run --------------------------------------------------------------------------------------------------------
// a script of the pins on a new instance: the calls' records and the instance at its end. A trap is a record of one
// text. e is the hashes, the module's own or the pins'
export function run(mod, nm, e) {
  const m = begun(mod), recs = [];
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { put(m, s); continue; }
    let ret;
    try { ret = call(m, s, e); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    recs.push(record(m, ret, s[2]));
  }
  return { recs, m };
}
// the first field of a run's records that is not the pin's, as a text, or null where every record is
export const apart = (nm, recs) => P5.apart(nm, recs, { of: pins, fields: FIELDS });
// S5u's own scripts under laws 3 to 6 on this module, against S5u's records, and S5j's by that file's own list. The
// maps stand at S5u's places here, so no write moves
export function backwards(mod) {
  const older = P5.backwards(mod), out = { apart: older.apart, count: older.count, names: pins.back.scripts };
  for (const nm of out.names) {
    const { recs } = P5.run(mod, nm, P5.pins.hashes);
    out.count += recs.length;
    out.apart ??= P5.apart(nm, recs);
  }
  return out;
}

// ---- the forming's pins -------------------------------------------------------------------------------------------
// row i of a stream of the pins, laid in the room at `at`: a map's row with a flag, a draw and a count by its place
function layPinned({ d, u8 }, at, kind, n) {
  const pair = kind === 3, f = (p) => d.getFloat64(p, true);
  for (let i = 0; i < n; i++) {
    const r = P5.rowAt(pair ? 'pairs' : 'thirds', i), o = at + (256 * i), g = i >> 2, q = i & 3;
    u8.fill(0, o, o + 256);
    u8.copyWithin(o, r, r + (pair ? 144 : 216));
    d.setFloat64(o + 216, pair ? (f(r + 144) + f(r + 152)) + f(r + 160) : f(r + (kind === 2 ? 240 : 216)), true);
    d.setFloat64(o + 224, pair ? 0.0 : f(r + 240), true);
    d.setFloat64(o + 232, 1 + (g % 7), true);
    d.setInt32(o + 240, g % 5, true);
    if (kind === 2) continue;
    d.setInt32(o + 244, [1, 2, 0, 0][q] + (!pair && g % 2 === 0 ? 4 : 0), true);
    d.setFloat64(o + 248, q < 2 ? 0.03 : 0.0, true);
  }
}
// The pins of the forming on two new instances, `refuse` and `formed`: how many answers stand, and the first that is
// not the referee's
export function formings(mod) {
  const out = { apart: null, count: 0 };
  const same = (nm, what, x, y) => {
    out.count += 1;
    if (x !== y) out.apart ??= `the forming's ${nm}, ${what}: ${x} against ${y}`;
  };
  for (const [nm, { steps, left, hash, refused }] of Object.entries(pins.forming)) {
    const m = X5.fresh(mod), at = m.X.s_room();
    for (const [i, [name, args, answer]] of steps.entries()) {
      if (name === '@room') layPinned(m, at, ...args);
      else if (name === '@head') m.u8.copyWithin(at, P5.baseOf('thirds'), P5.baseOf('thirds') + 128);
      else if (name === '@flag') m.d.setInt32(at + args[0], args[1], true);
      else {
        const x = m.X[name](...args.map((v) => (typeof v === 'string' ? X5.fromBits(v) : v)));
        same(nm, `step ${i + 1}, ${name}(${args.join()})`, typeof answer === 'string' ? hex(X5.bits(x)) : x, answer);
      }
    }
    (left ?? []).forEach((w, i) => same(nm, `s_left(${i})`, hex(X5.bits(m.X.s_left(i))), w));
    if (hash) same(nm, 's_hash()', hex(m.X.s_hash()), hash);
    if (refused !== undefined) same(nm, 'the refusals', m.X.s_refused(), refused);
  }
  return out;
}

// The S5u scripts (briefs/WHOLE.md B12) on the module of the whole's law, one file for the gate, the planted faults
// and the hosts: the module's map, the two maps' forms, the pins, the hashes, the record after a call, and a run; and
// law 6 in this file's own lines, for a few waters and for a slab, which the gate and the hosts read the module
// against. An instance and the words of the earlier tiers come from scripts5j.mjs. The steps of a script are the
// pins' `calls` (PINS5U_SHAPE.md), a call of an export or a write of the gate's whose name begins with @. A record is
// an array in the order of the pins' fields; the return of a call that returns an f64 is its bits. A field and its
// pin are compared by their texts. A trap ends a script: its record is one text.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as J5 from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/scripts5j.mjs';
import * as X5 from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/scripts5x.mjs';

const here = dirname(fileURLToPath('file:///tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/scripts5u.mjs'));

// ---- the module's map (src_s5u/00_memory.wat; the head of water5/whole5.rs) ---------------------------------------
export { REC, REC_BYTES, R5, F5, bits, fromBits, fnv, fresh, text, TERM5, KICE5, LBANK5, LNODE5, NODE_BYTES, XMAP5,
  MAP_BYTES, ZCON5, JW5, JHEAD5, JROW5, SEAT5, FAR_ROW, SEAT_ROW, TERM_BYTES, PAIR_KINDS, APART, AFAR, VISITED, FELL,
  PARTS, wholeOf } from '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/scripts5j.mjs';
export const WU5 = 0x68F0000, UTAB5 = 0x68F0400, UCON5 = 0x68F3400, YMAP5 = 0x8F80000, YWORK5 = 0x9040000;
export const ZMAP5 = 0x96C0000, ZWORK5 = 0x9790000, UWORK5 = 0x9950000, UDOUBT5 = 0xA350000, PAGES = 2806;
// the regions that this tier adds, in the order of the memory: a name of the text, its base and its bytes
const N = 1440;
export const REGIONS = [['WU5', WU5, 1024], ['UTAB5', UTAB5, 4096], ['UPASS5', 0x68F1400, 8192],
  ['UCON5', UCON5, 12288], ['UFAR5', 0x68F6400, 65584], ['UPOS5', 0x6910000, N * 96], ['USITE5', 0x6931C00, N * 96],
  ['UAXIS5', 0x6953800, N * 96], ['UFW5', 0x6975400, N * 96], ['UFN5', 0x6997000, N * 96],
  ['UPW5', 0x69B8C00, N * 96], ['UPN5', 0x69DA800, N * 96], ['USLOPE5', 0x69FC400, N * 96],
  ['UTURN5', 0x6A1E000, N * 96], ['UATOM5', 0x6A3FC00, N * 96], ['UDIP5', 0x6A61800, 6 * N * 32],
  ['UBENT5', 0x6AA5000, 4 * N * 32], ['UGATH5', 0x6AD2000, N * 640], ['UHEAD5', 0x6BB3000, 64],
  ['UROWS5', 0x6BB3040, 1441 * 4], ['UFROM5', 0x6BB4700, N * 24], ['ULIST5', 0x6BBCE00, 460800],
  ['ULOOK5', 0x6C2D600, 3686400], ['UPACK5', 0x6FB1600, 99840], ['UPROW5', 0x6FC9C00, 1441 * 4],
  ['UNROW5', 0x6FCB2C0, 1441 * 4], ['UNEAR5', 0x7360000, 23040 * 288],
  ['UPHI5', 0x79C0000, 23040 * 640], ['UWAVE5', 0x87D0000, 2048 * 160], ['UPHASE5', 0x8820000, 6635520],
  ['UWORKW5', 0x8E74000, 974848], ['UNB5', 0x8F62000, N * 64], ['YMAP5', YMAP5, 128 + (4096 * 176)],
  ['YWORK5', YWORK5, 6815744], ['ZMAP5', ZMAP5, 128 + (3072 * 256)], ['ZWORK5', ZWORK5, 1805984],
  ['UWORK5', UWORK5, 10485760], ['UDOUBT5', UDOUBT5, 1572864],
  ['UPAIR5', 0xA4D0000, 115200 * 96]];
// the bits of u_law's mask: each leaves its part out
export const OFF = { contacts: 128, near: 256, far: 1024, waves: 4096, second: 8192 };
// the words of $WU5: an offset and its kind
export const WORDS = { refusals: [0, 'i'], why: [4, 'i'], fitted: [8, 'i'], stands: [12, 'i'], off: [16, 'i'],
  waves: [20, 'i'], pairs: [24, 'i'], contacts: [28, 'i'], RC: [32], R1: [40], kmax: [48], rs: [56], damp: [64],
  c9: [72], q: [80], w0: [88], arm: [96], sin: [104], cos: [112], bendX: [120], bendY: [128], bendZ: [136], E: [144],
  L: [152], near: [160], bend: [168], far: [176], charges: [184], height: [192], side: [200], energy: [208] };
export const word = ({ d }, name) => {
  const [o, kind] = WORDS[name];
  return kind ? d.getInt32(WU5 + o, true) : d.getFloat64(WU5 + o, true);
};
export const setWord = ({ d }, name, x) => d.setFloat64(WU5 + WORDS[name][0], x, true);
// the near third's four squares, row by row, from the table that u_fit lays, whose rows have an even count
export function squaresOf({ d }) {
  let at = UTAB5;
  return KINDS.map((n) => {
    const wide = n + (n % 2), from = at;
    at += 8 * n * wide;
    return Float64Array.from({ length: n * n }, (_, i) => {
      return d.getFloat64(from + (8 * ((wide * Math.floor(i / n)) + (i % n))), true);
    });
  });
}

// ---- the maps -----------------------------------------------------------------------------------------------------
// The two maps have JOINED.md's rows and two more words in the head: the small cloud's radius and the far third's
// damping (B2). A map of the hosts is scripts5j.mjs's: { source, by, head, molecule, names, pairs, thirds }, in bohr,
// cubic bohr, e and hartree; a pair is { k, solved, limit, arms, c } and a triple { k, mean, more, flag, limit, arms,
// c }.
export const HEAD = [...J5.HEAD, ['rs', 88], ['damp', 96]];
const HEAD_BYTES = 128, { PARTS } = J5;
const FORM = {
  pairs: { at: YMAP5, words: { solved: 18, limit: 19, arms: 20, k: 21 }, ints: {}, bytes: 176, rows: 4096, c: 18 },
  thirds: { at: ZMAP5, words: { mean: 27, more: 29, limit: 30, arms: 31 }, ints: { k: 224, flag: 228 }, bytes: 256,
    rows: 3072, c: 27 } };
export const baseOf = (which) => FORM[which].at;
export const rowAt = (which, i) => FORM[which].at + HEAD_BYTES + (FORM[which].bytes * i);
export const rowsLaid = ({ d }, which) => d.getInt32(FORM[which].at, true);
export const room = (which) => FORM[which].rows;
// law 5's own fits, which law 6 stands on, have room for fewer: they are formed on the first rows of a longer map
export const older = (m, which) => Math.min(rowsLaid(m, which), { pairs: 2048, thirds: 1536 }[which]);
// the hash of a map's head and its first n rows, as the fits take it
export function mapHash(m, which, n) {
  const at = baseOf(which);
  return BigInt.asIntN(64, X5.fnv(m.u8, at, rowAt(which, n) - at));
}
export function headOf({ d }, which = 'pairs') {
  const f = (o) => d.getFloat64(FORM[which].at + o, true);
  return Object.fromEntries(HEAD.map(([n, o]) => [n, n === 'bend' ? [f(o), f(o + 8), f(o + 16)] : f(o)]));
}
export function layHead({ d }, which, n, source, head) {
  const { at } = FORM[which];
  for (let o = 0; o < HEAD_BYTES; o += 8) d.setFloat64(at + o, 0.0, true);
  d.setInt32(at, n, true); d.setInt32(at + 4, source, true);
  for (const [w, o] of HEAD) [head[w] ?? 0.0].flat().forEach((x, i) => d.setFloat64(at + o + (8 * i), x, true));
}
export function layRow({ d }, which, i, p) {
  const at = rowAt(which, i), { words, ints, bytes } = FORM[which];
  for (let o = 0; o < bytes; o += 8) d.setFloat64(at + o, 0.0, true);
  p.c.forEach((x, q) => d.setFloat64(at + (8 * q), x, true));
  for (const [w, o] of Object.entries(words)) d.setFloat64(at + (8 * o), p[w] ?? 0.0, true);
  for (const [w, o] of Object.entries(ints)) d.setInt32(at + o, p[w] ?? 0, true);
}
export function rowOf({ d }, which, i) {
  const at = rowAt(which, i), { words, ints, c } = FORM[which], f = (o) => d.getFloat64(at + (8 * o), true);
  return { ...Object.fromEntries(Object.entries(words).map(([w, o]) => [w, f(o)])),
    ...Object.fromEntries(Object.entries(ints).map(([w, o]) => [w, d.getInt32(at + o, true)])),
    c: Array.from({ length: c }, (_, q) => f(q)) };
}
export const rowsOf = (m, which) => Array.from({ length: rowsLaid(m, which) }, (_, i) => rowOf(m, which, i));
export function layMaps(m, map) {
  for (const w of ['pairs', 'thirds']) {
    const n = map[w].length;
    if (n > FORM[w].rows) throw new Error(`${n} ${w}, and the map has room for ${FORM[w].rows}`);
    layHead(m, w, n, map.source, map.head);
    map[w].forEach((p, i) => layRow(m, w, i, p));
  }
}
// the maps that a module's own bytes lay, with the names of map5u.json where its head and its counts are the module's
export function mapsOf(m) {
  const file = join(here, 'map5u.json'), j = existsSync(file) ? readMaps(file) : null, head = headOf(m);
  const [pairs, thirds] = ['pairs', 'thirds'].map((w) => rowsOf(m, w));
  const same = j && JSON.stringify(j.head) === JSON.stringify(head) && j.pairs.length === pairs.length
    && j.thirds.length === thirds.length;
  const { by, molecule, names } = same ? j
    : { by: 'the module', molecule: null, names: { pairs: J5.PAIR_KINDS, thirds: null } };
  return { source: m.d.getInt32(YMAP5 + 4, true), by, head, molecule, names, pairs, thirds };
}
export const writeMaps = J5.writeMaps, readMaps = J5.readMaps;
// the two maps as the data segments that the module's text takes
export function fragments(map) {
  const { u8 } = bytesOf(map);
  return [['9r_map5u.wat', 'pairs', '$YMAP5'], ['9u_map5u.wat', 'thirds', '$ZMAP5']].map(([name, w, base]) => {
    const { at } = FORM[w], b = u8.subarray(at, rowAt(w, map[w].length)), lines = [];
    for (let i = 0; i < b.length; i += 32) {
      lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`);
    }
    const what = `${map[w].length} solved ${w === 'pairs' ? 'pairs' : 'triples'}`;
    return [name, `;; generated by map5u.mjs: ${base}, ${what} of waters and the molecule's head, briefs/WHOLE.md B1 `
      + `and B2\n(data (i32.const 0x${at.toString(16).toUpperCase()})\n${lines.join('\n')})\n`];
  });
}
// a memory that holds the two maps and nothing else
export function bytesOf(map) {
  const u8 = new Uint8Array(PAGES * 65536), m = { u8, d: new DataView(u8.buffer) };
  layMaps(m, map);
  return m;
}

// ---- law 6 in this file's own lines -------------------------------------------------------------------------------
// The whole of the answer in bohr and hartree (B4 to B8): the charges, the bending in two rounds, the near third and
// the far third. Waters are nine coordinates each, O, H, H, in one flat list. No line of the kernel's text or of the
// referee's stands here.
//   law: { head, C, rs, c9, damp }   the maps' head, the near third's four squares row by row, the small cloud, C9,
//                                    and the far third's damping, 0 for none
//   at:  { side, cloud }             the side of a box that repeats across, 0 for none; the radius of the clouds that
//                                    the far charges wear, Infinity for the plain field
export const KINDS = [16, 11, 8, 4], CONTACTS = [13, 8, 6, 3];
// the squares of the seat's three field numbers have no number in the form (choice 3): [kind, place]
export const SEATS = [[0, 13], [1, 8], [2, 6]];
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const plus = (a, k, b) => { a[0] += k * b[0]; a[1] += k * b[1]; a[2] += k * b[2]; };
// a contact's switch from a to b, 1 before and 0 past
const fade = (r, a, b) => {
  const t = Math.min(1.0, Math.max(0.0, (r - a) / (b - a)));
  return 1.0 - (t * t * t * (10.0 - (t * (15.0 - (6.0 * t)))));
};
// a unit charge's push over the distance, its second word, and its potential, at a squared distance (B5)
const cloudOf = (R) => (r2) => {
  const u = r2 / (R * R);
  return [(4.375 - (u * (5.25 - (1.875 * u)))) / (R ** 3), (10.5 - (7.5 * u)) / (R ** 5),
    (2.1875 - (u * (2.1875 - (u * (1.3125 - (0.3125 * u)))))) / R];
};
export function chargeOf(rs, far = Infinity) {
  const small = cloudOf(rs), wide = cloudOf(far);
  return (r2) => {
    if (r2 >= far * far) return [0.0, 0.0, 0.0];
    const r = Math.sqrt(r2), a = r < rs ? small(r2) : [1.0 / (r2 * r), 3.0 / (r2 * r2 * r), 1.0 / r];
    if (far === Infinity) return a;
    const b = wide(r2);
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  };
}
// a water's three sites, its axes and its arms' lines
function waterOf({ arm, sin, cos, seat }, r, o) {
  const [O, P, Q] = [0, 3, 6].map((k) => [r[o + k], r[o + k + 1], r[o + k + 2]]), w = seat / (2.0 * arm * cos);
  const x = P.map((p, c) => (p - Q[c]) / (2.0 * arm * sin));
  const z = P.map((p, c) => ((p + Q[c]) - (2.0 * O[c])) / (2.0 * arm * cos));
  const y = [(z[1] * x[2]) - (z[2] * x[1]), (z[2] * x[0]) - (z[0] * x[2]), (z[0] * x[1]) - (z[1] * x[0])];
  return { at: [O, P, Q], sites: [O.map((v, c) => ((1.0 - (2.0 * w)) * v) + (w * (P[c] + Q[c]))), P, Q],
    axes: [x, y, z], arms: [P, Q].map((h) => h.map((v, c) => (v - O[c]) / arm)) };
}
const none = () => KINDS.map((n) => new Float64Array(n));
// what water a gathers of contacts and of the oxygen of water b, whose image stands `to` past its own place
function gathered(a, b, to) {
  const v = none(), [x, y, z] = a.axes;
  const line = (from, by, h) => {   // from an oxygen to a hydrogen: the unit line and the contact's weight
    const d = from.map((o, c) => (h[c] + by[c]) - o), L = Math.sqrt(dot(d, d));
    return { e: d.map((t) => t / L), s: L >= 8.0 ? 0.0 : Math.exp(-L) * fade(L, 6.0, 8.0) };
  };
  const back = to.map((t) => -t);
  for (const h of [0, 1]) {
    const g = line(b.at[0], back, a.at[1 + h]), sh = h ? -1.0 : 1.0;   // a gives its hydrogen to b
    if (g.s) {
      const c = -dot(g.e, a.arms[h]), p = dot(g.e, b.axes[2]), e = -dot(g.e, y);
      [g.s, g.s * c, g.s * p].forEach((t, k) => { v[0][k] += t; v[1][k] += sh * t; });
      v[2][1] += g.s * e; v[3][1] += sh * g.s * e;
    }
    const t = line(a.at[0], to, b.at[1 + h]);   // a takes b's
    if (t.s) {
      const { s, e } = t, c = -dot(e, b.arms[h]), [nx, ny, p] = [dot(e, x), dot(e, y), dot(e, z)];
      [s, s * c, s * p, s * p * p, s * nx * nx, s * c * p].forEach((q, k) => { v[0][3 + k] += q; });
      [s * nx, s * nx * p, s * nx * c].forEach((q, k) => { v[1][3 + k] += q; });
      v[2][0] += s * ny; v[2][2] += s * ny * p; v[2][3] += s * ny * c;
      v[3][0] += s * nx * ny;
    }
  }
  const d = b.at[0].map((o, c) => (o + to[c]) - a.at[0][c]), R = Math.sqrt(dot(d, d));
  if (R < 10.0) {
    const on = fade(R, 8.0, 10.0), w = Math.exp(5.0 - R) * on, u = d.map((t) => t / R);
    const [ux, uy, uz] = [dot(u, x), dot(u, y), dot(u, z)];
    [Math.exp(1.4 * (5.0 - R)) * on, w * uz, w * uz * uz, w * ux * ux].forEach((q, k) => { v[0][9 + k] += q; });
    v[1][6] += w * ux; v[1][7] += w * ux * uz; v[2][4] += w * uy; v[2][5] += w * uy * uz; v[3][2] += w * ux * uy;
  }
  return v;
}
// the field's numbers of a water, from the field at its three sites
function felt([x, y, z], F, v) {
  const e = F.map((f) => [dot(f, x), dot(f, y), dot(f, z)]);
  v[0].set([e[0][2], (e[1][2] + e[2][2]) - (2.0 * e[0][2]), e[1][0] - e[2][0]], 13);
  v[1].set([e[0][0], (e[1][0] + e[2][0]) - (2.0 * e[0][0]), e[1][2] - e[2][2]], 8);
  v[2].set([e[0][1], (e[1][1] + e[2][1]) - (2.0 * e[0][1])], 6);
  v[3].set([e[1][1] - e[2][1]], 3);
  return v;
}
// What the near third is a line in: a kind's square, its place (a, b) with a <= b the slope of the energy on that
// number of the form, both halves of the square together.
const slopes = (S, v, w, contactsOnly) => KINDS.forEach((n, k) => {
  const m = contactsOnly ? CONTACTS[k] : n;
  for (let a = 0; a < m; a++) if (v[k][a]) {
    for (let b = a; b < n; b++) S[k][(a * n) + b] += w * v[k][a] * v[k][b] * (a === b ? 0.5 : 1.0);
  }
});
export const formed = (C, S) => KINDS.reduce((e, n, k) => {
  for (let a = 0; a < n; a++) for (let b = a; b < n; b++) e += C[k][(a * n) + b] * S[k][(a * n) + b];
  return e;
}, 0.0);
// the parts of the answer's energy, and the near third's slopes S on the numbers of its form
export function answerOf(law, r, { side = 0.0, cloud = Infinity, rounds = 2, rd = 0.0, each = null } = {}) {
  const { head, C, rs, c9 = 0.0, damp = 0.0 } = law;
  const n = r.length / 9, w = Array.from({ length: n }, (_, i) => waterOf(head, r, 9 * i)), { q, bend } = head;
  const Q = [-2.0 * q, q, q], rule = chargeOf(rs, cloud), plain = chargeOf(rs), own = chargeOf(rd || rs, cloud), pairs = [];
  const F = w.map(() => [0, 1, 2].map(() => [0.0, 0.0, 0.0])), v = w.map(none);
  const S = KINDS.map((m) => new Float64Array(m * m));
  const image = (d) => (side ? -side * Math.round(d / side) : 0.0), most = cloud + 4.0;
  let charges = 0.0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = w[j].at[0].map((x, c) => x - w[i].at[0][c]), to = [image(d[0]), image(d[1]), 0.0];
    const R2 = ((d[0] + to[0]) ** 2) + ((d[1] + to[1]) ** 2) + (d[2] ** 2), near = R2 < 169.0;
    if (R2 >= most * most && !near) continue;
    const f = [0, 1].map(() => [0, 1, 2].map(() => [0.0, 0.0, 0.0]));   // the plain field of each on the other
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const s = w[i].sites[a].map((x, c) => x - (w[j].sites[b][c] + to[c])), s2 = dot(s, s), [b1, b2, p] = rule(s2);
      charges += Q[a] * Q[b] * p;
      plus(F[i][a], Q[b] * b1, s); plus(F[j][b], -Q[a] * b1, s);
      if (near) { const [g] = plain(s2); plus(f[0][a], Q[b] * g, s); plus(f[1][b], -Q[a] * g, s); }
      if (!a && !b && b1) { const [d1, d2] = own(s2); pairs.push({ i, j, s, b1: d1, b2: d2 }); }
    }
    if (!near) continue;
    [[i, j, to], [j, i, to.map((x) => -x)]].forEach(([a, b, by], e) => {
      const g = gathered(w[a], w[b], by);
      KINDS.forEach((_, k) => g[k].forEach((x, m) => { v[a][k][m] += x; }));
      slopes(S, felt(w[a].axes, f[e], g), -1.0, true);   // the pair's own part of the contacts comes off
    });
  }
  w.forEach((a, i) => slopes(S, felt(a.axes, F[i], v[i]), 1.0, false));
  // the bending, in rounds: each seat's dipole is its bending of the field and of the dipoles of the round before
  const bent = (E) => E.map((e, i) => {
    const m = [0.0, 0.0, 0.0];
    w[i].axes.forEach((a, c) => plus(m, (each ? each[i][c] : bend[c]) * dot(e, a), a));
    return m;
  });
  const push = (m) => {
    const G = m.map(() => [0.0, 0.0, 0.0]);
    for (const { i, j, s, b1, b2 } of pairs) {
      plus(G[i], b2 * dot(m[j], s), s); plus(G[i], -b1, m[j]);
      plus(G[j], b2 * dot(m[i], s), s); plus(G[j], -b1, m[i]);
    }
    return G;
  };
  const seat = F.map((f) => f[0]), m0 = bent(seat), all = (a, b) => a.reduce((e, x, i) => e + dot(x, b[i]), 0.0);
  let bending = all(seat, m0), m = m0;
  for (let k = 0; k < rounds; k++) { const G = push(m); bending += all(m0, G); m = bent(G); }
  return { charges, bend: -0.5 * bending, near: C ? formed(C, S) : 0.0,
    far: c9 ? farThird(w.map((a) => a.sites[0]), c9, damp, image) : 0.0, S };
}
// the far pull's third over the seats under 14 bohr (B8)
function farThird(at, c9, damp, image) {
  const f = (r) => {
    if (r >= 14.0) return 0.0;
    let t = 1.0, s = 1.0;
    for (let m = 1; m < 7; m++) { t *= (damp * r) / m; s += t; }
    return (fade(r, 12.1, 14.0) * (damp ? 1.0 - (Math.exp(-damp * r) * s) : 1.0)) / (r ** 3);
  };
  const near = at.map((a, i) => at.flatMap((b, j) => {
    if (j <= i) return [];
    const d = b.map((x, c) => x - a[c]), v = [d[0] + image(d[0]), d[1] + image(d[1]), d[2]], r = Math.sqrt(dot(v, v));
    return r < 14.0 ? [{ v, r }] : [];
  }));
  let e = 0.0;
  for (const l of near) for (let a = 0; a < l.length; a++) for (let b = 0; b < a; b++) {
    const [u, v] = [l[a], l[b]], r = Math.sqrt(((u.v[0] - v.v[0]) ** 2) + ((u.v[1] - v.v[1]) ** 2)
      + ((u.v[2] - v.v[2]) ** 2));
    if (r >= 14.0) continue;
    const [x, y, z] = [u.r * u.r, v.r * v.r, r * r];
    const turn = (((x + y) - z) * ((x + z) - y) * ((y + z) - x)) / (8.0 * x * y * z);
    e += c9 * f(u.r) * f(v.r) * f(r) * (1.0 + (3.0 * turn));
  }
  return e;
}

// ---- the pins -----------------------------------------------------------------------------------------------------
const PINS = join(here, 'pins5u.json');
export const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8')) : null;
// the scripts, in the order of the pins
export const NAMES = pins ? Object.keys(pins.calls) : [];
// the 58 fields of every record of S5j, fifteen of this module, and the law's eight of a frame
const EVERY = 58, LAST = [['u_refused', 'refusals'], ['u_reason', 'why'], ['u_off', 'off'], ['u_waves', 'waves'],
  ['u_seats', 'pairs'], ['u_close', 'contacts'], ['u_near', 'near'], ['u_bend', 'bend'], ['u_far', 'far'],
  ['u_charges', 'charges'], ['u_high', 'height'], ['u_side', 'side'], ['u_pot', 'energy'], ['u_sizes', 216]];
export const FIELDS = [...J5.FIELDS.slice(0, EVERY), ...LAST.map(([n]) => n), 'u_hash', ...J5.FIELDS.slice(EVERY)];
// the calls that return an f64: a record holds its bits
const REAL = ['u_const', 'u_number', 'u_left', 'u_pair', 'u_third', 'u_doubt', 'u_gain', 'u_energy', 'u_high'];
const hex = (x) => `0x${BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0')}`;
// the words of $WU5 are read by their places, so a wide word is its bits
export function record(m, ret, reads) {
  const r = J5.record(m, ret, reads), frame = r.splice(EVERY), { d } = m;
  const words = LAST.map(([, w]) => {
    const [o, kind] = WORDS[w] ?? [w];
    return kind ? d.getInt32(WU5 + o, true) : hex(d.getBigUint64(WU5 + o, true));
  });
  return [...r, ...words, hex(m.X.u_hash()), ...frame];
}
export function call(m, step, e) {
  const ret = J5.call(m, step, e);
  return REAL.includes(step[0]) ? X5.bits(ret) : ret;
}

// ---- the hashes that the scripts name -----------------------------------------------------------------------------
// what a call hashes, over the bytes that stand when it is made
function hashed(m, [name, args]) {
  const over = (at, n) => X5.fnv(m.u8, at, n), n = args[0], rows = (w) => n > 0 && n <= room(w);
  if (name === 'x_fit') return over(X5.XMAP5, X5.MAP_BYTES);
  if (name === 'y_fit') return rows('pairs') ? mapHash(m, 'pairs', n) : null;
  if (name === 'z_fit') return rows('thirds') ? mapHash(m, 'thirds', n) : null;
  if (name.endsWith('_law')) return n >= 0 && n <= 6 ? over(X5.REC(n), X5.REC_BYTES) : null;
  return name === 'l_dimer' ? over(X5.LNODE5, X5.NODE_BYTES) : over(X5.KICE5, 4096);
}
// Each hash that the pins name, over this module's own bytes: the scripts are walked with the pins' hashes, and a
// name is the pins' where a call that hands it stands on bytes of that hash. Else it is the first such bytes' own.
export function hashes(mod) {
  const out = {}, same = (a, b) => BigInt.asUintN(64, BigInt(a)) === BigInt.asUintN(64, BigInt(b));
  for (const nm of NAMES) {
    const m = X5.fresh(mod);
    for (const s of pins.calls[nm]) {
      if (s[0].startsWith('@')) { X5.write(m, s); continue; }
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
// a list of steps on a new instance: the calls' records and the instance at its end. A trap is a record of one text
function walked(mod, steps, { put, make, read }) {
  const m = X5.fresh(mod), recs = [];
  for (const s of steps) {
    if (s[0].startsWith('@')) { put(m, s); continue; }
    let ret;
    try { ret = make(m, s); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    recs.push(read(m, ret, s[2]));
  }
  return { recs, m };
}
// run a script of the pins: e is the hashes, the module's own or the pins'
export const run = (mod, nm, e) => walked(mod, pins.calls[nm],
  { put: X5.write, make: (m, s) => call(m, s, e), read: record });
// the first field of a run's records that is not the pin's, as a text, or null where every record is
export function apart(nm, recs, { of = pins, fields = FIELDS } = {}) {
  const pin = of.scripts[nm], steps = of.calls[nm].filter(([name]) => !name.startsWith('@'));
  for (let i = 0; i < Math.max(pin.length, recs.length); i++) {
    const r = recs[i] ?? [], p = pin[i] ?? [], n = Math.max(r.length, p.length);
    const j = Array.from({ length: n }).findIndex((_, q) => String(r[q]) !== String(p[q]));
    if (j < 0) continue;
    const say = r.length === 1 ? r[0] : `${fields[j]} ${r[j]} against ${p[j]}`;
    return `${nm} call ${i + 1}, ${steps[i] ? X5.text(steps[i]) : 'none'}: ${say}`;
  }
  return null;
}
// S5j's own scripts under laws 3 to 5 on this module, against S5j's records. The two maps stand at other places here,
// so a write of theirs moves with them.
export function backwards(mod) {
  const old = J5.pins, whole = { pairs: [J5.YMAP5, YMAP5, 360576], thirds: [J5.ZMAP5, ZMAP5, 393344] }, laid = {};
  const moved = (at) => {
    const w = Object.values(whole).find(([from, , n]) => at >= from && at < from + n);
    return w ? (at - w[0]) + w[1] : at;
  };
  const bytes = (key) => {
    if (key in old) return (laid[key] ??= Buffer.from(old[key], 'hex'));
    if (!(key in laid)) {
      const map = J5.olderMaps(), u8 = new Uint8Array(J5.PAGES * 65536), m = { u8, d: new DataView(u8.buffer) };
      J5.layMaps(m, map);
      laid.older_pairs = u8.slice(J5.YMAP5, J5.rowAt('pairs', map.pairs.length));
      laid.older_triples = u8.slice(J5.ZMAP5, J5.rowAt('thirds', map.thirds.length));
    }
    return laid[key];
  };
  const put = (m, [name, [at, ...rest]]) => {
    if (name === '@map') m.u8.set(bytes(rest[0]), moved(at));
    else X5.write(m, [name, [name === '@back' ? at : moved(at), ...rest]]);
  };
  const names = pins.back.scripts, out = { apart: null, count: 0, names };
  for (const nm of names) {
    const { recs } = walked(mod, old.calls[nm], { put, make: (m, s) => J5.call(m, s, old.hashes), read: J5.record });
    out.count += recs.length;
    out.apart ??= apart(nm, recs, { of: old, fields: J5.FIELDS });
  }
  return out;
}

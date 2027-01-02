// HAND-9 amendment 3: light's exterior as one tree of boxes, and the tree as data.
// The tree is laid from two things alone: the four-band half-gap of a carrier, and the closed cones of its nodes
// (../hand_ladder1_runs/cone_law.mjs). It evaluates no point of the kernel and forms no zone integral of a carrier.
// Node v22. The file it writes is the layout; the driver and its twin read the file and repeat none of these tests.
//
// THE FILE. Lines starting with '#' are comments. Then one line "shift <s>", s = 0 or 1, then 64 lines, one for each first
// cell in the order 16 a + 4 b + c (a, b, c in 0..3 on axes 0, 1, 2). A line is a tree in pre-order: 'x', 'y' or 'z' halves the box
// along axis 0, 1 or 2, the lower half first; '.' is a box of the layout; '-' is a box left out (inside the origin's ball).
// A box is (l, i) on each axis: side = S0 2^-l, S0 = PI / 2, centre = (-PI + s S0 / 3) + (i + 0.5) side.
//
// usage: node layout.mjs lay <form> <strength> <shift> [--q q] [--tol t] [--cap l] [--edge l] [--stop name side] > file
//        node layout.mjs cones <form> <strength> <file> <order> [reference order]
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { U, MASS, cones, cone6 } from '../hand_ladder1_runs/cone_law.mjs';
import './beside.mjs'; // K10 and K11, the two carriers read beside (item 13)
const PI = Math.PI, TWO_PI = 2 * PI, S0 = PI * 0.5, AX = 'xyz';
const wrap = (d) => d - TWO_PI * Math.round(d / TWO_PI);
const tor = (x) => Math.abs(wrap(x));

/** the boxes of a layout's text, in the file's order: centre and sides, and how many were left out */
export function decode(text) {
  const L = text.split('\n').filter((l) => l && l[0] !== '#'), m = /^shift ([01])$/.exec(L[0]);
  if (!m || L.length !== 65) throw new Error('not a layout');
  const org = -PI + Number(m[1]) * (S0 / 3), out = []; let dropped = 0;
  for (let c = 0; c < 64; c++) { const s = L[1 + c]; let p = 0;
    const go = (l, i) => { const ch = s[p++], a = AX.indexOf(ch);
      if (a >= 0) for (const u of [0, 1]) { const l2 = [...l], i2 = [...i]; l2[a]++; i2[a] = 2 * i[a] + u; go(l2, i2); }
      else if (ch === '.') out.push(boxOf(org, l, i)); else if (ch === '-') dropped++; else throw new Error(`cell ${c}, place ${p}: '${ch}'`); };
    go([0, 0, 0], [c >> 4, (c >> 2) & 3, c & 3]); if (p !== s.length) throw new Error(`cell ${c}: text left over`); }
  return { shift: Number(m[1]), boxes: out, dropped };
}
export const boxOf = (org, l, i) => { const s = l.map((x) => S0 * 2 ** -x); return [...i.map((x, a) => org + (x + 0.5) * s[a]), ...s]; };

/** the n-point Gauss-Legendre rule on [-1, 1] */
export const gl = (n) => { const x = [], w = [];
  for (let i = 0; i < n; i++) { let t = Math.cos(PI * (i + 0.75) / (n + 0.5)), d = 1;
    for (let it = 0; it < 60; it++) { let a = 1, b = t; for (let k = 2; k <= n; k++) [a, b] = [b, ((2 * k - 1) * t * b - (k - 1) * a) / k];
      d = n * (t * b - a) / (t * t - 1); const u = b / d; t -= u; if (Math.abs(u) < 1e-16) break; }
    x.push(t); w.push(2 / ((1 - t * t) * d * d)); } return [x, w]; };
/** (2 pi)^-3 times the integral of a cone's six lines over a box, by a product rule; d the box's centre from the node */
const o6 = new Float64Array(6);
export function coneBox(c, d, s, [x, w], [x1, w1] = [x, w], [x2, w2] = [x, w]) { const S = [0, 0, 0, 0, 0, 0], v = s[0] * s[1] * s[2] / 8 / TWO_PI ** 3;
  for (let i = 0; i < x.length; i++) for (let j = 0; j < x1.length; j++) { const wij = w[i] * w1[j] * v, p0 = d[0] + s[0] / 2 * x[i], p1 = d[1] + s[1] / 2 * x1[j];
    for (let l = 0; l < x2.length; l++) { cone6(c, p0, p1, d[2] + s[2] / 2 * x2[l], o6); const W = wij * w2[l]; for (let t = 0; t < 6; t++) S[t] += W * o6[t]; } } return S; }
const apart = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
const REACH = 0.7; // a cone is followed this far from its node
/** the least distance from a box to a point, on the torus */
const near = (d, s) => Math.hypot(...[0, 1, 2].map((a) => Math.max(0, Math.abs(d[a]) - s[a] / 2)));

/** the half-gap (a beat) of the carrier: cos(half) = |cos omega cos m| */
const halfGap = (mass, k) => { const u = U(k), m = mass(k), v2 = u[1] ** 2 + u[2] ** 2 + u[3] ** 2;
  return Math.atan2(Math.sqrt(v2 + (1 - v2) * Math.sin(m) ** 2), Math.abs(Math.cos(m) * u[0])); };

/** lay a tree: {lines, kept, dropped}. cap and edge are levels: every side at most S0 2^-cap, and S0 2^-edge across 0.22 < |k| < 0.68 */
export function lay(form, lam, shift, { q = 1, tol = 1e-9, cap = 2, edge = 4, order = 5, stop = null } = {}) {
  const mass = (k) => MASS[form](lam, k), org = -PI + shift * (S0 / 3), C = cones(form, lam), g = gl(order), h = gl(order + 2);
  let kept = 0, dropped = 0;
  // the gap along an axis is c0 + c2 t^2 near its least value: its complex closing stands at (c0 / c2)^(1/2)
  const reach = (k, s) => { const c0 = halfGap(mass, k) ** 2; return [0, 1, 2].map((a) => { const t = Math.min(0.25 * s[a], 0.05), at = (u) => { const p = [...k]; p[a] += u; return halfGap(mass, p) ** 2; };
    const c2 = (at(t) + at(-t) - 2 * c0) / (2 * t * t); return c2 > 1e-9 ? Math.sqrt(c0 / c2) : 1e9; }); };
  // a planted layout: no side below `side` within 0.25 of the named node
  const held = (k, s, a) => stop && s[a] <= stop.side && C.some((c) => c.name === stop.name && near(k.map((x, b) => wrap(x - c.k[b])), s) < 0.25);
  const first = (k, s, l) => { const r0 = Math.hypot(...k.map((x, a) => Math.max(0, tor(x) - s[a] / 2))), r1 = Math.hypot(...k.map((x, a) => tor(x) + s[a] / 2));
    if (r1 < 0.18) return '-';                                                          // 1 - psi = erfc(5.4) / 2 = 1e-14 there and less inside
    const long = s.indexOf(Math.max(...s));
    if (r0 < 0.18) return s[long] > 0.05 ? AX[long] : '';
    if (l.some((x) => x < cap)) return AX[long];
    let worst = -1, w = 1; const see = (p) => { const d = reach(p, s); for (let a = 0; a < 3; a++) { const r = q * s[a] / d[a]; if (r > w) { w = r; worst = a; } } };
    if (q > 0) { see(k); if (worst < 0) for (let b = 0; b < 8 && worst < 0; b++) see(k.map((x, a) => x + ((b >> a) & 1 ? 0.5 : -0.5) * s[a])); }
    if (r0 < 0.68 && r1 > 0.22) for (let a = 0; a < 3; a++) { const r = s[a] / (1.02 * S0 * 2 ** -edge); if (r > w) { w = r; worst = a; } }
    return worst < 0 || held(k, s, worst) ? '' : AX[worst]; };
  const second = (k, s) => { let e = tol, bad = null; for (const c of C) { const d = k.map((x, a) => wrap(x - c.k[a])); if (near(d, s) > REACH) continue;
      const r = apart(coneBox(c, d, s, g), coneBox(c, d, s, h)); if (r > e) { e = r; bad = [c, d]; } }
    if (!bad) return ''; const [c, d] = bad, full = coneBox(c, d, s, g), one = [coneBox(c, d, s, h, g, g), coneBox(c, d, s, g, h, g), coneBox(c, d, s, g, g, h)].map((v) => apart(v, full)), a = one.indexOf(Math.max(...one));
    return held(k, s, a) ? '' : AX[a]; };
  const go = (l, i, stage) => { const b = boxOf(org, l, i), k = b.slice(0, 3), s = b.slice(3); let t = stage === 1 ? first(k, s, l) : '';
    if (t === '-') { dropped++; return '-'; }
    if (t === '') { stage = 2; t = tol > 0 ? second(k, s) : ''; }
    if (t === '' || Math.max(...l) > 40) { kept++; return '.'; }
    const a = AX.indexOf(t), l2 = [...l]; l2[a]++; return t + [0, 1].map((u) => { const i2 = [...i]; i2[a] = 2 * i[a] + u; return go(l2, i2, stage); }).join(''); };
  const lines = []; for (let c = 0; c < 64; c++) lines.push(go([0, 0, 0], [c >> 4, (c >> 2) & 3, c & 3], 1));
  return { lines, kept, dropped };
}

/** each node's cone summed over a layout at two orders: [name, largest of the six |Q_n - Q_m|], and the sums over the nodes */
export function onCones(form, lam, boxes, n, m = 10) { const g = gl(n), h = gl(m), tot = [0, 0, 0, 0, 0, 0];
  const rows = cones(form, lam).map((c) => { const S = [0, 0, 0, 0, 0, 0]; for (const b of boxes) { const s = b.slice(3), d = [0, 1, 2].map((a) => wrap(b[a] - c.k[a])); if (near(d, s) > REACH) continue;
      const p = coneBox(c, d, s, g), r = coneBox(c, d, s, h); for (let t = 0; t < 6; t++) S[t] += p[t] - r[t]; }
    for (let t = 0; t < 6; t++) tot[t] += Math.abs(S[t]); return [c.name, Math.max(...S.map(Math.abs)), c]; });
  return { rows, sum: Math.max(...tot) }; }

if (process.argv[1].endsWith('layout.mjs')) { const a = process.argv.slice(2), opt = {}; for (let i = a.length - 1; i >= 0; i--) if (a[i].startsWith('--')) { const k = a[i].slice(2);
    if (k === 'stop') { opt.stop = { name: a[i + 1], side: Number(a[i + 2]) }; a.splice(i, 3); } else { opt[k] = Number(a[i + 1]); a.splice(i, 2); } }
  if (a[0] === 'lay') { const [form, lam, shift] = [a[1], Number(a[2]), Number(a[3])], r = lay(form, lam, shift, opt), body = `shift ${shift}\n${r.lines.join('\n')}\n`, d = decode(body);
    const vol = d.boxes.reduce((s, b) => s + b[3] * b[4] * b[5], 0), least = d.boxes.reduce((s, b) => Math.min(s, b[3], b[4], b[5]), 9);
    process.stdout.write(`# light's exterior, carrier ${form} at strength ${a[2]}, laid by layout.mjs ${process.argv.slice(2).join(' ')}\n# ${r.kept} boxes, ${r.dropped} left out inside the origin's ball, least side ${least.toExponential(3)}, volume ${(vol / TWO_PI ** 3).toFixed(9)} of the zone\n${body}`);
    process.stderr.write(`${form} ${lam} shift ${shift}: ${r.kept} boxes, ${r.dropped} out, least side ${least.toExponential(2)}, sha256 ${createHash('sha256').update(body).digest('hex').slice(0, 16)}\n`); }
  else if (a[0] === 'cones') { const [form, lam, n, m] = [a[1], Number(a[2]), Number(a[4]), Number(a[5] ?? 10)], { boxes } = decode(readFileSync(a[3], 'utf8')), r = onCones(form, lam, boxes, n, m), W = r.rows.reduce((p, x) => (x[1] > p[1] ? x : p));
    console.log(`${a[3]}: ${boxes.length} boxes; order ${n} against ${m} on the 35 cones: 3/2 of the largest node ${(1.5 * W[1]).toExponential(2)} at ${W[0]}; 3/2 of the sum over the nodes ${(1.5 * r.sum).toExponential(2)}; at (pi,pi,pi) ${(1.5 * r.rows.find((x) => x[0] === '(pi,pi,pi)')[1]).toExponential(2)}; G-BALL against b / (12 x 27) = 6.17e-8 at the largest node: ${1.5 * W[1] <= 2e-5 / (12 * 27) ? 'green' : 'RED'}`); }
  else throw new Error('usage'); }

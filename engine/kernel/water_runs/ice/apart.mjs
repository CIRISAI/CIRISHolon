// Law 7's ice at rest laid apart (notes/ICE.md, task 6): at each side the whole law's energy inside a column, and
// the same lattice read with pairs alone, with pairs and triples, and with the whole answer.
// usage: node apart.mjs side SIDE     one side: columns of 2 and 5 cells brought to rest, their sums to apart/SIDE.json
//        node apart.mjs read          the table, and each reading's least side by a parabola through three sides
// A pair's energy is the law's own reading of a lone pair (s_two), and a triple's what the law holds of three past
// their pairs (s_three, the near third and the bending's). The charges' energy is read whole from the pass, so a
// pair's sum is the pass's charges and each pair's reading less its charges' own energy, to REACH between oxygens.
// Past a reach a pair's sum has the far pull's own tail, -(2 pi / 3) C6 over the volume a molecule and the reach cubed.
// The sums are those of the 120 molecules of a column's middle cell, half a pair and a third of a triple each.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), argv = process.argv.slice(2);
const G = await import(join(K, 'grow5s.mjs')), S = await import(join(K, 'scripts5s.mjs'));
const KJ = 2625.499639479163, BOHR = 0.529177210903, HEAVY = 18.015 * 1.66053907, say = (s) => console.log(s);
const sum = (v) => v.reduce((a, x) => a + x, 0.0);
export const REACH = [7.4, 9.0, 11.0], THIRD_REACH = [5.6, 6.6, 7.6, 8.6];   // angstrom: pairs by the oxygens, triples by
                                                                        // their two shorter sides
const STILL = 1.0, RESTED = 6.0;
// the energy of two waters' charges, hartree: q at each hydrogen and -2q at the seat on the bisector
function chargesOf({ q, seat }, c) {
  const sites = (o) => {
    const O = c.slice(o, o + 3), P = c.slice(o + 3, o + 6), Q = c.slice(o + 6, o + 9);
    const z = O.map((x, k) => (P[k] + Q[k]) - (2.0 * x)), l = Math.hypot(...z);
    return [[-2.0 * q, O.map((x, k) => x + ((seat * z[k]) / l))], [q, P], [q, Q]];
  };
  let e = 0.0;
  for (const [a, p] of sites(0)) for (const [b, r] of sites(9)) e += (a * b) / Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]);
  return e;
}
function rested(mod, nz, side) {
  const m = G.column(G.opened(mod), nz, side, G.rise(side)), n = m.X.m_n(), { E } = G.unitsOf(m);
  G.bathed(m, STILL, RESTED, G.HOT);
  const f = G.frameOf(m);
  return { m, n, f, e: m.X.m_e_pot(), parts: Object.fromEntries(['near', 'bend', 'far', 'charges'].map((w) => [w,
    S.word(m, w) * E])), tall: nz >= 4 ? G.cellOf(f, nz) : null };
}
function side(at) {
  const mod = new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm')));
  const two = rested(mod, 2, at), five = rested(mod, 5, at), dn = five.n - two.n, { head } = S.lawOf(five.m);
  const inside = { e: (five.e - two.e) / dn, ...Object.fromEntries(Object.keys(five.parts).map((w) => [w,
    (five.parts[w] - two.parts[w]) / dn])) };
  // the middle cell's molecules and every neighbour's image, angstrom
  const { r, side: L } = five.f, n = five.n, mid = Array.from({ length: 120 }, (_, i) => 240 + i);
  const water = (q, by) => Array.from({ length: 9 }, (_, k) => (r[(9 * q) + k] + by[k % 3]) / BOHR);
  const top = Math.max(...REACH), near = new Map();
  for (const i of mid) {
    const list = [];
    for (let q = 0; q < n; q++) for (const sx of [-1, 0, 1]) for (const sy of [-1, 0, 1]) {
      if (q === i && !sx && !sy) continue;
      const by = [sx * L, sy * L, 0.0], d = Math.hypot(...[0, 1, 2].map((x) => (r[(9 * q) + x] + by[x]) - r[(9 * i) + x]));
      if (d < top) list.push({ q, by, d });
    }
    near.set(i, list);
  }
  const pairs = [], thirds = [], cut3 = Math.max(...THIRD_REACH);
  for (const i of mid) {
    const own = water(i, [0, 0, 0]), list = near.get(i);
    for (const a of list) pairs.push({ c: [...own, ...water(a.q, a.by)], d: a.d });
    const close = list.filter((a) => a.d < cut3);
    close.forEach((a, p) => close.slice(p + 1).forEach((b) => {
      const ab = Math.hypot(...[0, 1, 2].map((x) => (r[(9 * a.q) + x] + a.by[x]) - (r[(9 * b.q) + x] + b.by[x])));
      // a triple by its two shorter sides: its middle side is under the reach where the centre's two are, or one of
      // them and the far side
      const [, middle] = [a.d, b.d, ab].sort((u, v) => u - v);
      // each triple is met at its three waters, where two of its sides stand under the reach: its share is one over
      // the count of its waters that see it so
      const seen = [a.d < cut3 && b.d < cut3, a.d < cut3 && ab < cut3, b.d < cut3 && ab < cut3].filter(Boolean).length;
      thirds.push({ c: [...own, ...water(a.q, a.by), ...water(b.q, b.by)], middle, share: 1.0 / seen,
        sides: [a.d, b.d, ab] });
    }));
  }
  const e2 = G.pairsBy(five.m, pairs), e3 = G.thirdsBy(five.m, thirds);
  const volume = ((at * at * five.tall) / 120) / (BOHR ** 3), { c6 } = S.lawOf(five.m);
  const tail = REACH.map((R) => (-KJ * ((2.0 * Math.PI) / 3.0) * c6) / (volume * ((R / BOHR) ** 3)));
  const two_ = REACH.map((R) => sum(pairs.map((p, k) => (p.d < R ? 0.5 * KJ * (e2[k] - chargesOf(head, p.c)) : 0.0))) / 120);
  // a triple whose two sides at the centre stand under R is counted at each of its waters that sees it so
  const three_ = THIRD_REACH.map((R) => sum(thirds.map((t, k) => {
    const [x, y, z] = t.sides, seen = [x < R && y < R, x < R && z < R, y < R && z < R].filter(Boolean).length;
    return x < R && y < R ? (KJ * e3[k]) / seen : 0.0;
  })) / 120);
  const out = { side: at, tall: five.tall, rho: (120 * HEAVY) / (at * at * five.tall), inside, reach: REACH,
    pairs_less_charges: two_, tail, third_reach: THIRD_REACH, triples: three_, pairs: pairs.length, thirds: thirds.length };
  mkdirSync(join(here, 'apart'), { recursive: true });
  writeFileSync(join(here, 'apart', `${at.toFixed(2)}.json`), `${JSON.stringify(out)}\n`);
  say(JSON.stringify(out));
}
const least = (rows, f) => {
  const at = rows.reduce((b, r, i) => (f(r) < f(rows[b]) ? i : b), 0), mid = Math.min(Math.max(at, 1), rows.length - 2);
  const [a, b, c] = rows.slice(mid - 1, mid + 2), bend = (f(a) + f(c)) - (2.0 * f(b)), x = (0.5 * (f(a) - f(c))) / bend;
  const on = (w) => b[w] + (0.5 * x * (c[w] - a[w]));
  return { inside: at === mid, e: f(b) - ((0.125 * ((f(a) - f(c)) ** 2)) / bend), side: on('side'), rho: on('rho') };
};
function read() {
  const dir = join(here, 'apart'), rows = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(
    readFileSync(join(dir, f), 'utf8'))).sort((a, b) => a.side - b.side), last = (v) => v[v.length - 1];
  // the tail by the head's whole C6, the bending's part with it: a far pair's reading less its charges holds both
  const { c6 } = JSON.parse(readFileSync(join(K, 'map5s.json'), 'utf8')).head;
  for (const r of rows) {
    const volume = ((r.side * r.side * r.tall) / 120) / (BOHR ** 3);
    r.tail = r.reach.map((R) => (-KJ * ((2.0 * Math.PI) / 3.0) * c6) / (volume * ((R / BOHR) ** 3)));
  }
  const READS = [
    ['pairs alone', (r) => r.inside.charges + last(r.pairs_less_charges) + last(r.tail)],
    ['pairs and triples', (r) => (r.inside.charges + last(r.pairs_less_charges) + last(r.tail)) + last(r.triples) + r.inside.far],
    ['pairs and the whole answer, no near third', (r) => (r.inside.e - r.inside.near) - r.inside.far],
    ['the whole law', (r) => r.inside.e],
  ];
  say('law 7\'s ice at rest, kJ/mol a molecule inside a column, at the places where the whole law rests');
  say(`side, angstrom          ${rows.map((r) => r.side.toFixed(2).padStart(9)).join('')}   the least: kJ/mol, side, g/cm3`);
  for (const [name, f] of READS) {
    const l = least(rows, f);
    say(`${name.padEnd(44).slice(0, 44)}${rows.map((r) => f(r).toFixed(3).padStart(9)).join('')}   `
      + `${l.e.toFixed(2)}, ${l.side.toFixed(2)}, ${l.rho.toFixed(3)}${l.inside ? '' : ' (at the end of the sides)'}`);
  }
  say('the parts of the whole law\'s pass: near third, bending, far third, charges');
  for (const r of rows) say(`  ${r.side.toFixed(2)}: ${['near', 'bend', 'far', 'charges'].map((w) => r.inside[w].toFixed(3)).join(', ')}`
    + `; a cell ${r.tall.toFixed(3)} angstrom tall, ${r.rho.toFixed(4)} g/cm3`);
  say(`how the sums stand as their reach grows: pairs less their charges to ${rows[0].reach.join(', ')} angstrom, `
    + `triples to ${rows[0].third_reach.join(', ')}`);
  for (const r of rows) say(`  ${r.side.toFixed(2)}: ${r.pairs_less_charges.map((x, k) => (x + r.tail[k]).toFixed(3)).join(', ')} with the tail; `
    + `${r.triples.map((x) => x.toFixed(3)).join(', ')}`);
}
if (argv[0] === 'side') side(Number(argv[1])); else if (argv[0] === 'read') read(); else say('one of side, read');

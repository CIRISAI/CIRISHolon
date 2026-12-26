// The gate of the whole's law (briefs/WHOLE.md, part 5): U0 to U8.
// usage: node gate5u.mjs [kernel_s5u.wasm] [--no-cost] [--no-older] [--part a|b] [--round file]
//   the module is the first argument that is no flag
//   --no-cost leaves FU1's time unread; --no-older leaves out U0's run of the older scripts, law 5's box and all
//   --part a reads U0, U1, U2, U4, U5, U7 and U8 alone, --part b the walks' U3 and U6
//   --round names the file of grow5u.mjs --read, s5u_runs/round.json where none is named
//   U0 bits        the pins' records, and laws 3 to 5 on this module against S5j's own records
//   U1 slope       the force and the turning of a molecule as the slope of the energy, near, whole and weighed
//   U2 the solves  the pass on two waters and on three against the fits' own readings, the field plain
//   U3 the reach   waves to 0.62, and the charges' push against a whole sum
//   U4 the wall    the least of a descent at four approaches
//   U5 the walk's  what a round of solves found, as grow5u.mjs --read keeps it
//   U6 it stands   forty beats and back, and 4 ps at the pick
//   U7 the doubt   u_doubt, u_gain and u_enter against this file's own inverse
//   U8 the rest    the refusals, the exports, the memory and the regions
// The answer in the gate's own lines is answerOf of scripts5u.mjs; the whole sum, the inverse and the slopes stand
// here. No number of the module's stands in them but its maps' head, its near third's numbers and its unit. A test
// runs in a guard: a trap in the module is that test's red, and the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5u.mjs';
import * as G5 from './grow5y.mjs';
import * as GZ from './grow5z.mjs';
import * as K from './look5o.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5u.mjs';
import * as T from './step_time5u.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const take = (f) => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; };
const part = take('--part'), roundFile = resolve(take('--round') ?? join(here, 's5u_runs', 'round.json'));
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5u.wasm'));
const COST = !args.includes('--no-cost') && !part, OLDER = !args.includes('--no-older');
const ALL = { U0: 'bits', U1: 'slope', U2: 'the solves', U3: 'the reach', U4: 'the wall', U5: 'the walk\'s own',
  U6: 'it stands', U7: 'the doubt', U8: 'the rest' };
const WALKS = ['U3', 'U6'];
const GATES = Object.keys(ALL).filter((g) => !part || WALKS.includes(g) === (part === 'b')), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => {
  if (!GATES.includes(g)) return;
  try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const sci = (x, n = 1) => x.toExponential(n), sum = (v) => v.reduce((a, b) => a + b, 0.0);
const mean = (v) => sum(v) / v.length, most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0);
if (!existsSync(wasmPath)) { console.log(`gate5u: ${wasmPath} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasmPath)), { pins } = S;
const words = (m, at, n) => new Float64Array(m.u8.slice(at, at + (8 * n)).buffer);
const lay = (m, at, v) => m.u8.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), at);
const MPA = 1660.53906717;             // a kJ/mol an angstrom^3
const HEAVY = 18.015 * 1.66053907;     // g/cm3, a molecule an angstrom^3
const OPUSH5 = 0x6340000, PUSH = 103680, V5 = 0x1EAA000, MASSES = 0x1E8F900 + 32;   // S5's and S5o's own places

// ---- the module's state -------------------------------------------------------------------------------------------
// law 6 on the module's own maps, with no scene
let one = null;
const six = () => (one ??= G.opened(mod));
// a twin that holds the same bytes
let mate = null;
function twin(m) {
  if (!mate) mate = S.fresh(mod);
  mate.u8.set(m.u8);
  return mate;
}
// a module whose liquid answers nothing: no charge, no bending, no near third, no far one, no wave
const quiet = (m, { charge = false } = {}) => {
  for (const w of ['bendX', 'bendY', 'bendZ']) S.setWord(m, w, 0.0);
  if (!charge) S.setWord(m, 'q', 0.0);
  m.d.setInt32(S.WU5 + S.WORDS.off[0], S.OFF.near | S.OFF.far | (charge ? 0 : S.OFF.waves), true);
  return m;
};
const placesOf = (m) => words(m, S.R5, 9 * m.X.m_n());
const forcesOf = (m) => words(m, S.F5, 9 * m.X.m_n());
// the pushes of the near pairs and of the far ones at the places that stand (o_look lays them)
function partsOf(m) {
  K.need(m, m.X.o_beat(K.LOOK, 1, 1) === 0, 'o_beat');
  K.need(m, m.X.o_look() >= 0, 'o_look');
  return [0, 1].map((p) => words(m, OPUSH5 + (p * PUSH), 9 * m.X.m_n()));
}
const pot = (m) => G.passAt(m).X.m_e_pot();
// waters laid at the angstrom places of a list, each nine coordinates, in the box of 64 angstrom
function lone(m, waters) {
  GZ.layWaters(m, waters);
  lay(m, S.R5, Float64Array.from(waters.flat()));
  return m;
}
// a molecule moved by s angstrom along an axis, or turned by s about it at its oxygen, k its six ways
function moved(r, i, k, s) {
  const out = r.slice(), at = 9 * i, [a, b, c] = [k % 3, (k + 1) % 3, (k + 2) % 3];
  const [cs, sn] = [Math.cos(s), Math.sin(s)];
  for (let q = 0; q < 3; q++) {
    if (k < 3) { out[at + (3 * q) + a] += s; continue; }
    const v = [0, 1, 2].map((x) => r[at + (3 * q) + x] - r[at + x]);
    out[at + (3 * q) + b] = r[at + b] + ((cs * v[b]) - (sn * v[c]));
    out[at + (3 * q) + c] = r[at + c] + ((sn * v[b]) + (cs * v[c]));
  }
  return out;
}
// what a list of sites' forces does along that move
function along(r, f, i, k) {
  const at = 9 * i, [a, b, c] = [k % 3, (k + 1) % 3, (k + 2) % 3];
  return sum([0, 1, 2].map((q) => {
    const o = at + (3 * q);
    return k < 3 ? f[o + a] : ((r[o + b] - r[at + b]) * f[o + c]) - ((r[o + c] - r[at + c]) * f[o + b]);
  }));
}
// the slope of an energy along a move, from eight places about the point, whose miss is of the step's eighth power, and
// of its square where a contact passes an end of its switch within the step
const H = 2 ** -12;
function slopeOf(energy, r, i, k) {
  const e = (s) => energy(moved(r, i, k, s * H)) - energy(moved(r, i, k, -s * H));
  return ((((0.8 * e(1)) - (0.2 * e(2))) + ((4 / 105) * e(3))) - ((1 / 280) * e(4))) / H;
}
// the largest miss of six moves of each of some waters against the energy's slope, over the largest force
function missOf(energy, r, f, moves) {
  const off = moves.map(([i, k]) => Math.abs(along(r, f, i, k) + slopeOf(energy, r, i, k)));
  return Math.max(...off) / most(f);
}
// a column of 120 waters, warmed
let little = null;
function box() {
  if (!little) {
    little = G.clocked(G.column(G.opened(mod), 1, ...G.MELT));
    G.bathed(little, 400.0, 0.5);
  }
  return little;
}

// ---- U0: the pins -------------------------------------------------------------------------------------------------
let records = 0;
test('U0', () => {
  L.need(pins, 'pins5u.json is absent');
  want('U0', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(),
    'the pins name other scripts or fields');
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('U0', BigInt.asUintN(64, BigInt(pins.hashes[n])) === BigInt.asUintN(64, BigInt(v)),
      `the hash ${n} is ${L.hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
for (const nm of S.NAMES) test('U0', () => {
  const { recs } = S.run(mod, nm, pins.hashes), apart = S.apart(nm, recs);
  want('U0', apart === null, apart);
  records += recs.length;
});
if (OLDER && pins) test('U0', () => {
  const back = S.backwards(mod);
  want('U0', back.apart === null, back.apart);
  records += back.count;
  read('U0', `${back.count} records of S5j's ${back.names.join(', ')} are S5j's own, by bits`);
});

// ---- U1: the force as the slope of the energy ---------------------------------------------------------------------
// The whole force is the slope of the module's own energy. The near look leaves no energy of the answer in memory:
// its force is the slope of this file's near energy, the field of the near clouds, the bending in it and the near
// third. The weighed force is the near one and the beat's steps times the far one.
test('U1', () => {
  const m = box(), r = placesOf(m), n = m.X.m_n(), t = S.fresh(mod);
  t.u8.set(m.u8);
  const f = forcesOf(G.passAt(t)), top = most(f), at = (x) => { lay(t, S.R5, x); return pot(t); };
  const moves = Array.from({ length: 18 }, (_, k) => [((7 * k) + 3) % n, k % 6]), whole = missOf(at, r, f, moves);
  lay(t, S.R5, r);
  want('U1', whole <= 1e-9, `a molecule's force or turning is ${whole} of the largest force off the energy's slope`);
  const law = G.lawOf(m), { E, L: A } = G.unitsOf(m), side = m.X.m_side() / A, R1 = S.word(m, 'R1');
  const near = (x) => {
    const a = S.answerOf({ ...law, c9: 0.0 }, Array.from(x, (v) => v / A), { side, cloud: R1 });
    return ((a.charges + a.bend) + a.near) * E;
  };
  const [full, far] = partsOf(t), none = partsOf(quiet(twin(t)))[0], own = full.map((x, i) => x - none[i]);
  const off = missOf(near, r, own, moves.slice(0, 6));
  want('U1', off <= 1e-9, `the near answer's force is ${off} of its largest off this file's near energy's slope`);
  let weighed = most(f.map((x, i) => (full[i] + far[i]) - x)) / top;
  for (const beat of [2, 8]) {
    K.need(t, t.X.o_beat(0.00125, beat, 1) === 0, 'o_beat');
    weighed = Math.max(weighed, most(forcesOf(t).map((x, i) => (full[i] + (beat * far[i])) - x)) / (beat * top));
    const e = t.X.m_e_pot();
    want('U1', Math.abs(e - pot(twin(m))) <= 1e-9 * top, 'the potential of a weighed look is not the whole\'s');
  }
  want('U1', weighed <= 1e-9, `a weighed force is ${weighed} of the largest off its two parts`);
  // three waters whose charges stand inside each other's small clouds
  const { x, z } = G.shapeOf(S.headOf(m)), s = { x: x * A, z: z * A }, draw = G5.draws(5);
  const close = [[0.0, 0.0, 0.0], [1.7, 0.4, 0.2], [0.3, 1.5, 1.0]].map((o) => {
    return G5.pairOf(s, draw.unit(4), o).slice(9);
  });
  const l = lone(G.opened(mod), close), r3 = placesOf(l), ways = Array.from({ length: 18 }, (_, k) => k);
  const f3 = forcesOf(G.passAt(l)), tight = missOf((v) => { lay(l, S.R5, v); return pot(l); }, r3, f3,
    ways.map((k) => [Math.floor(k / 6), k % 6]));
  want('U1', tight <= 1e-9, `three waters inside each other's clouds: a force is ${tight} of the largest `
    + 'off the slope');
  // the whole answer with no wave against this file's own lines, part by part
  const o = twin(m);
  S.setWord(o, 'kmax', 0.0);
  G.passAt(o);
  const mine = S.answerOf(law, Array.from(r, (v) => v / A), { side, cloud: S.word(m, 'RC') });
  const apart = ['near', 'bend', 'far', 'charges'].map((w) => Math.abs(mine[w] - S.word(o, w)) / Math.abs(mine[w]));
  want('U1', Math.max(...apart) <= 1e-9, `the near third, the bending, the far third and the charges are ${apart} of `
    + 'their sizes off this file\'s own');
  read('U1', `120 waters, the largest force ${top.toFixed(0)} kJ/mol an angstrom: ${moves.length} forces and `
    + `turnings are the whole energy's slope within ${sci(whole)} of it, the near ones this file's near energy's `
    + `within ${sci(off)}, a beat of 2 and of 8 weighs the two within ${sci(weighed)}; three waters inside `
    + `each other's clouds within ${sci(tight)}; the four parts of the energy are this file's own within `
    + `${sci(Math.max(...apart))}`);
});

// ---- U2: the solves -----------------------------------------------------------------------------------------------
test('U2', () => {
  // no far third and no wave, and clouds so wide that the field is plain. The pass takes the walls off from 12 to 14
  // bohr, and the fit reads them whole: the rows are those with every line under 12
  const m = G.lay(G.opened(mod), 6, S.OFF.waves), { E, L: A } = G.unitsOf(m), law = G.lawOf(m);
  for (const w of ['RC', 'R1']) S.setWord(m, w, 1e6);
  S.setWord(m, 'c9', 0.0);
  // a row keeps the places of the frame it was drawn from: its waters are laid about its first oxygen
  const kept = m.u8.slice(), waters = (c) => Array.from({ length: c.length / 9 }, (_, i) => {
    return c.slice(9 * i, 9 * (i + 1)).map((x, k) => (x - c[k % 3]) * A);
  });
  const energy = (w) => { m.u8.set(kept); const e = pot(lone(m, w)); return e - m.X.j_sheet(); };
  // the longest and the least line from an atom of one water to an atom of another
  const lines = (c) => {
    const at = Array.from({ length: c.length / 3 }, (_, i) => c.slice(3 * i, 3 * (i + 1)));
    const long = (a, b) => Math.hypot(...a.map((x, k) => x - b[k])), of = (i) => Math.floor(i / 3);
    return at.flatMap((a, i) => at.filter((_, j) => of(j) > of(i)).map((b) => long(a, b)));
  };
  const some = (list, n) => {
    const v = list.filter((p) => Math.max(...lines(p.c)) < 12.0), step = Math.ceil(v.length / n);
    return v.filter((_, i) => i % step === 0);
  };
  const all = { pairs: S.rowsOf(m, 'pairs'), thirds: S.rowsOf(m, 'thirds') }, bare = G.bare(law);
  const off = [0.0, 0.0, 0.0, 0.0];
  const two = some(all.pairs, 60), three = some(all.thirds, 40), place = (w, p) => all[w].indexOf(p);
  for (const p of two) {
    const line = m.X.u_pair(place('pairs', p));
    off[0] = Math.max(off[0], Math.abs(energy(waters(p.c)) - (line * E)));
  }
  // where no two atoms meet inside the contacts' cut a pair is the walls, the charges, the pull and the answer in
  // this file's own lines
  const apart = all.pairs.filter((p) => Math.min(...lines(p.c)) > law.head.cut).slice(0, 40);
  for (const p of apart) off[1] = Math.max(off[1], Math.abs((m.X.u_pair(place('pairs', p)) - bare(p.c)) * E));
  for (const p of three) {
    const w = waters(p.c), line = m.X.u_third(place('thirds', p)) * E, t = G.partsOf(law, p.c);
    const third = energy(w) - sum([[0, 1], [0, 2], [1, 2]].map(([a, b]) => energy([w[a], w[b]])));
    off[2] = Math.max(off[2], Math.abs(third - line));
    off[3] = Math.max(off[3], Math.abs(((t.near + t.bend) * E) - line));
  }
  want('U2', two.length >= 40 && off[0] <= 1e-9, `the pass on ${two.length} pairs is ${off[0]} kJ/mol off the fit's `
    + 'own reading of the pair\'s line');
  want('U2', apart.length >= 20 && off[1] <= 1e-9, `the fit's reading of ${apart.length} pairs past the contacts is `
    + `${off[1]} kJ/mol off this file's`);
  want('U2', three.length >= 30 && off[2] <= 1e-9, `the pass on ${three.length} triples is ${off[2]} kJ/mol off the `
    + 'fit\'s own reading of the third');
  want('U2', off[3] <= 1e-9, `the fit's reading of a third is ${off[3]} kJ/mol off this file's`);
  read('U2', `the field plain: the pass on ${two.length} pairs is the fit's reading within ${sci(off[0])} kJ/mol, on `
    + `${three.length} triples within ${sci(off[2])}; this file's own lines within ${sci(off[1])} `
    + `and ${sci(off[3])}`);
});

// ---- U4: the wall -------------------------------------------------------------------------------------------------
test('U4', () => {
  const m = six(), told = [];
  for (const [d, bar] of [[0.7, 40.0], [0.9, 40.0], [1.1, 30.0], [1.25, 10.0]]) {
    const [least] = G.wallAt(m, d, { draw: G5.draws(41), each: 1, from: 1000 });
    want('U4', least.law > bar, `at an approach of ${d} angstrom a descent ends at ${least.law} kJ/mol, the oxygens `
      + `${least.R} angstrom apart; the bar is ${bar}`);
    told.push(`${least.law.toFixed(1)} at ${d}`);
  }
  read('U4', `the least of a descent, kJ/mol at an approach in angstrom: ${told.join(', ')}; the bars 40, 40, 30, `
    + '10');
});

// ---- U5: a round --------------------------------------------------------------------------------------------------
test('U5', () => {
  L.need(existsSync(roundFile), `${basename(roundFile)} is absent: no round stands, and grow5u.mjs --read keeps one`);
  const r = JSON.parse(readFileSync(roundFile, 'utf8')), [pairs, thirds] = ['pairs', 'thirds'].map((w) => {
    return S.rowsLaid(six(), w);
  });
  want('U5', thirds >= r.formed[1] + r.thirds && pairs >= r.formed[0] + r.pairs, `the round's ${r.thirds} triples `
    + `after ${r.formed[1]} are not in the module's ${thirds}`);
  const wide = r.shells.filter((s) => !(s.miss < 1.5 * s.error));
  want('U5', r.shells.length >= 4 && !wide.length, `the thirds to ${wide[0]?.to} angstrom miss by ${wide[0]?.miss} `
    + `kJ/mol, the shell's own error ${wide[0]?.error}; ${r.shells.length} shells are read`);
  want('U5', Math.abs(r.energy) < 0.5 && Math.abs(r.push) < 30.0, `the mean miss is ${r.energy} kJ/mol a molecule `
    + `and ${r.push} MPa; the bars are 0.5 and 30`);
  read('U5', `${r.thirds} thirds solved after the law was formed on ${r.formed[1]}: miss over the shell's own error `
    + `${r.shells.map((s) => `${(s.miss / s.error).toFixed(2)} to ${s.to}`).join(', ')}; the bar is 1.5; in the mean `
    + `${r.energy.toFixed(2)} kJ/mol a molecule and ${r.push.toFixed(0)} MPa`);
});

// ---- U7: the doubt ------------------------------------------------------------------------------------------------
// The 245 slopes of a list of waters on the numbers of the form, from the answer's own four squares
const PLACES = S.KINDS.flatMap((n, k) => Array.from({ length: n * n }, (_, q) => [k, q, Math.floor(q / n), q % n])
  .filter(([, , a, b]) => b >= a && !S.SEATS.some(([s, at]) => s === k && a === at && b === at)));
const listed = (Q) => Float64Array.from(PLACES, ([k, q]) => Q[k][q]);
// the lower triangle of a square's root, and the answer of two triangles
function rootOf(M, n) {
  const R = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = j; i < n; i++) {
    let s = M[(n * i) + j];
    for (let k = 0; k < j; k++) s -= R[(n * i) + k] * R[(n * j) + k];
    R[(n * i) + j] = i === j ? Math.sqrt(s) : s / R[(n * j) + j];
  }
  return R;
}
function solved(R, n, b) {
  const x = Float64Array.from(b);
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= R[(n * i) + k] * x[k]; x[i] /= R[(n * i) + i]; }
  for (let i = n - 1; i >= 0; i--) {
    for (let k = i + 1; k < n; k++) x[i] -= R[(n * k) + i] * x[k];
    x[i] /= R[(n * i) + i];
  }
  return x;
}
test('U7', () => {
  const m = G.opened(mod), law = { ...G.lawOf(m), c9: 0.0 }, { E, L: A } = G.unitsOf(m), N = PLACES.length, { X } = m;
  want('U7', N === 245, `the form holds ${N} numbers`);
  const alone = (c) => listed(S.answerOf(law, c, { rounds: 0 }).S), rows = S.rowsOf(m, 'thirds');
  const three = (c) => {
    const w = [0, 1, 2].map((i) => c.slice(9 * i, 9 * (i + 1))), v = alone(c);
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) alone([...w[a], ...w[b]]).forEach((x, i) => { v[i] -= x; });
    return v;
  };
  // a row over its shell's weight, and its scale
  const shellOf = (c) => G.SHELLS.slice(1).filter((e) => G.middleOf(c, A) >= e).length;
  const over = (c) => { const g = X.u_const(34 + shellOf(c)); return three(c).map((x) => x / g); };
  const Z = rows.map((p) => over(p.c)), scale = new Float64Array(N);
  for (const z of Z) for (let i = 0; i < N; i++) scale[i] += z[i] * z[i];
  for (let i = 0; i < N; i++) scale[i] = 1.0 / Math.sqrt(scale[i] / Z.length);
  const M = new Float64Array(N * N), enter = (z) => {
    for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) M[(N * i) + j] += z[i] * scale[i] * z[j] * scale[j];
  };
  Z.forEach(enter);
  for (let i = 0; i < N; i++) M[(N * i) + i] += X.u_const(2) * Z.length;
  // two frames of 120 waters, the waves left out, and their slopes in this file's lines
  const ones = [0.0, 0.0].map(() => new Float64Array(N)), masses = words(m, MASSES, 2), FRAMES = 2;
  G.clocked(G.column(m, 1, ...G.MELT));
  for (let q = 0; q < FRAMES; q++) {
    G.bathed(m, 400.0, 0.3);
    const r = placesOf(m), side = X.m_side(), n = r.length / 9, was = S.word(m, 'kmax');
    S.setWord(m, 'kmax', 0.0);
    want('U7', X.u_watch() === 1, `u_watch refused, code ${X.u_reason()}`);
    S.setWord(m, 'kmax', was);
    const at = (s) => {
      const v = Array.from(r, (x, i) => {
        const o = 9 * Math.floor(i / 9), c = i % 3;
        return (x + ((s * ((masses[0] * r[o + c]) + (masses[1] * (r[o + 3 + c] + r[o + 6 + c]))))
          / (masses[0] + (2.0 * masses[1])))) / A;
      });
      return listed(S.answerOf(law, v, { side: (side * (1.0 + s)) / A, cloud: S.word(m, 'RC'), rounds: 0 }).S);
    };
    const z = Array.from({ length: n }, (_, i) => r[(9 * i) + 2]), mid = mean(z);
    const room = side * side * Math.sqrt(12.0 * mean(z.map((x) => (x - mid) ** 2)));
    const [here0, up, down] = [0.0, 0.004, -0.004].map(at);
    for (let i = 0; i < N; i++) {
      ones[0][i] += (here0[i] * E) / (n * FRAMES);
      ones[1][i] -= ((up[i] - down[i]) * E * MPA) / (0.008 * 3.0 * room * FRAMES);
    }
  }
  const w = ones.map((v) => v.map((x, i) => x * scale[i]));
  const said = (R) => w.map((v) => Math.sqrt(solved(R, N, v).reduce((s, x, i) => s + (x * v[i]), 0.0)));
  const R = rootOf(M, N), first = said(R), theirs = [0, 1].map((p) => X.u_doubt(p));
  const near = (a, b) => Math.abs((a / b) - 1.0);
  const off = Math.max(near(theirs[0], first[0]), near(theirs[1], first[1]));
  want('U7', off <= 1e-6, `u_doubt says ${theirs.join(' kJ/mol and ')} MPa, this file's inverse `
    + `${first.join(' and ')}`);
  // what a third takes off: seven rows of the map and one laid past it
  const both = (v) => ((v[0] / 0.2) ** 2) + ((v[1] / 10.0) ** 2), gainOf = (c) => {
    const a = over(c).map((x, i) => x * scale[i]), u = solved(R, N, a);
    const dot = (v) => v.reduce((s, x, i) => s + (x * u[i]), 0.0);
    return (((dot(w[0]) / 0.2) ** 2) + ((dot(w[1]) / 10.0) ** 2)) / (1.0 + dot(a));
  };
  const some = Array.from({ length: 8 }, (_, q) => Math.floor((q * rows.length) / 8));
  const gains = some.map((i) => [X.u_gain(i), gainOf(rows[i].c), i]);
  const wide = Math.max(...gains.map(([a, b]) => near(a, b)));
  want('U7', wide <= 1e-6, `u_gain is ${wide} of its size off this file's`);
  const [gain, , best] = gains.reduce((a, b) => (b[0] > a[0] ? b : a));
  want('U7', X.u_enter(best) === 0, `u_enter refused, code ${X.u_reason()}`);
  const after = [0, 1].map((p) => X.u_doubt(p)), fell = both(theirs) - both(after);
  enter(Z[best]);
  const second = said(rootOf(M, N)), on = Math.max(near(after[0], second[0]), near(after[1], second[1]));
  want('U7', near(fell, gain) <= 1e-6 && gain > 0.0, `a third entered takes ${fell} off, and u_gain said ${gain}`);
  want('U7', on <= 1e-6, `after u_enter the doubt is ${after.join(' and ')}, this file's ${second.join(' and ')}`);
  read('U7', `${FRAMES} frames of 120 waters: the doubt ${theirs[0].toFixed(3)} kJ/mol and ${theirs[1].toFixed(1)} `
    + `MPa is this file's inverse of ${rows.length} rows within ${sci(off)}, eight gains within ${sci(wide)}, and a `
    + `third entered takes off what was said within ${sci(near(fell, gain))}`);
});

// ---- the walks: the liquid that U3 and U6 share, and the ice ------------------------------------------------------
let liquid = null;
const melt = () => {
  if (!liquid) {
    const m = G.clocked(G.column(G.opened(mod), 5, ...G.MELT));
    G.bathed(m, 500.0, 1.0); G.bathed(m, 300.0, 1.5);
    liquid = m;
  }
  return liquid;
};
const freeze = () => {
  const m = G.clocked(G.column(G.opened(mod), 5, G.ICE_SIDE, G.rise(G.ICE_SIDE)));
  return G.bathed(m, 60.0, 0.2);
};

// ---- U3: the reach ------------------------------------------------------------------------------------------------
// what is left of 1 past the error's function of x, by the series whose terms are all positive
function rest(x) {
  let t = x, s = x;
  for (let k = 1; t > 1e-17 * s; k++) { t *= (2.0 * x * x) / ((2 * k) + 1); s += t; }
  return 1.0 - ((2.0 / Math.sqrt(Math.PI)) * Math.exp(-x * x) * s);
}
// The pushes along z of three charges a molecule in a column that repeats across and stands alone along z: near pairs
// with a Gaussian's share, waves for the rest, and an empty height past the column. A pair of charges under the small
// cloud's radius has the cloud's push in the place of the point's. A molecule has no charge, so the whole column's
// pull on itself through the ends of the tall box has no push. Charges in e, lengths in angstrom, pushes in e^2 an
// angstrom^2.
const RATE = 0.36, REACH = 3.6 / RATE, WAVES = 7.2 * RATE, GAP = 45.0;
function wholePush(at, Q, side, small) {
  const N = 3 * at.length, R = Float64Array.from(at.flat()), fz = new Float64Array(at.length);
  const rule = S.chargeOf(small);
  const near = (x) => x - (side * Math.round(x / side)), c = (2.0 * RATE) / Math.sqrt(Math.PI);
  for (let i = 0; i < N; i++) for (let j = 3 * (Math.floor(i / 3) + 1); j < N; j++) {
    const z = R[(3 * i) + 2] - R[(3 * j) + 2];
    if (Math.abs(z) >= REACH) continue;
    const x = near(R[3 * i] - R[3 * j]), y = near(R[(3 * i) + 1] - R[(3 * j) + 1]), r2 = (x * x) + (y * y) + (z * z);
    if (r2 >= REACH * REACH) continue;
    const r = Math.sqrt(r2), share = (rest(RATE * r) / r) + (c * Math.exp(-RATE * RATE * r2));
    const k = Q[i % 3] * Q[j % 3] * ((share / r2) + (r < small ? rule(r2)[0] - (1.0 / (r2 * r)) : 0.0));
    fz[(i / 3) | 0] += k * z; fz[(j / 3) | 0] -= k * z;
  }
  // the waves: half of them, for a wave and the one against it give the same
  const z = Float64Array.from({ length: N }, (_, i) => R[(3 * i) + 2]);
  const tall = (Math.max(...z) - Math.min(...z)) + GAP, g = (2.0 * Math.PI) / side, gz = (2.0 * Math.PI) / tall;
  const V = side * side * tall, last = Math.floor(WAVES / g), re = new Float64Array(N), im = new Float64Array(N);
  const cz = z.map((v) => Math.cos(gz * v)), sz = z.map((v) => Math.sin(gz * v));
  for (let a = 0; a <= last; a++) for (let b = a ? -last : 0; b <= last; b++) {
    const flat = g * g * ((a * a) + (b * b));
    if (flat > WAVES * WAVES) continue;
    const top = Math.floor(Math.sqrt((WAVES * WAVES) - flat) / gz), from = a || b ? -top : 1;
    for (let i = 0; i < N; i++) {
      const t = (g * ((a * R[3 * i]) + (b * R[(3 * i) + 1]))) + (from * gz * z[i]);
      re[i] = Math.cos(t); im[i] = Math.sin(t);
    }
    for (let k = from; k <= top; k++) {
      let C0 = 0.0, D0 = 0.0;
      for (let i = 0; i < N; i++) { C0 += Q[i % 3] * re[i]; D0 += Q[i % 3] * im[i]; }
      const kz = k * gz, k2 = flat + (kz * kz);
      const w = ((8.0 * Math.PI) / V) * (Math.exp(-k2 / (4.0 * RATE * RATE)) / k2);
      for (let i = 0; i < N; i++) {
        fz[(i / 3) | 0] += w * kz * Q[i % 3] * ((im[i] * C0) - (re[i] * D0));
        const t = (re[i] * cz[i]) - (im[i] * sz[i]);
        im[i] = (re[i] * sz[i]) + (im[i] * cz[i]); re[i] = t;
      }
    }
  }
  return fz;
}
// the push across a column, its mean over the planes of the middle half, from the molecules' own pushes
function acrossOf(fz, z, side) {
  const h = Float64Array.from(z).sort(), lo = h[h.length >> 2], hi = h[(3 * h.length) >> 2];
  return sum(Array.from(fz, (f, i) => f * Math.min(1.0, Math.max(0.0, (z[i] - lo) / (hi - lo))))) / (side * side);
}
// each molecule's nine coordinates with its oxygen's in the place of its charge's
function seated({ arm, cos, seat }, r) {
  const w = seat / (2.0 * arm * cos);
  return Array.from({ length: r.length / 9 }, (_, i) => Array.from({ length: 9 }, (_x, c) => {
    const v = r[(9 * i) + c];
    return c > 2 ? v : ((1.0 - (2.0 * w)) * v) + (w * (r[(9 * i) + 3 + c] + r[(9 * i) + 6 + c]));
  }));
}
const netUp = (f) => Array.from({ length: f.length / 9 }, (_, i) => f[(9 * i) + 2] + f[(9 * i) + 5] + f[(9 * i) + 8]);
test('U3', () => {
  const head = S.headOf(six()), { E, L: A } = G.unitsOf(six()), told = [], far = [], waves = [], FRAMES = 3;
  for (const [name, m, kelvin, wait] of [['a liquid', melt(), 300.0, 0.3], ['an ice', freeze(), 60.0, 0.1]]) {
    const off = [], sums = [];
    for (let q = 0; q < FRAMES; q++) {
      if (q) G.bathed(m, kelvin, wait);
      const r = placesOf(m), side = m.X.m_side(), at = seated(head, r), z = at.map((w) => w[2]);
      const [all, none] = [true, false].map((charge) => netUp(forcesOf(G.passAt(quiet(twin(m), { charge })))));
      sums.push(acrossOf(wholePush(at, [-2.0 * head.q, head.q, head.q], side, head.rs * A), z, side) * E * A * MPA);
      off.push((acrossOf(all.map((x, i) => x - none[i]), z, side) * MPA) - sums.at(-1));
    }
    if (Math.abs(mean(off)) >= 3.0) far.push(`${mean(off)} MPa across ${name}`);
    told.push(`${mean(off).toFixed(2)} MPa off the whole sum's ${mean(sums).toFixed(0)} across ${name}, the frames `
      + `${off.map((x) => x.toFixed(2)).join(', ')}`);
    // the answer with waves to 0.62, and its push by a spread of the heights
    const r = placesOf(m), n = m.X.m_n(), side = m.X.m_side(), t = twin(m), rho = G.middle({ r, side }) / HEAVY;
    const at = (s) => {
      lay(t, S.R5, r.map((x, i) => (i % 3 === 2 ? x + (s * r[(9 * Math.floor(i / 9)) + 2]) : x)));
      const e = pot(t) / n;
      return [e, S.word(t, 'waves')];
    };
    const read3 = (kmax) => {
      S.setWord(t, 'kmax', kmax);
      const [[lo], [hi], [mid, count]] = [-0.004, 0.004, 0.0].map(at);
      return [mid, -((hi - lo) / 0.008) * rho * MPA, count];
    };
    const [a, b] = [S.word(m, 'kmax'), 0.62].map(read3), [de, dp] = [b[0] - a[0], b[1] - a[1]];
    waves.push(`${de.toFixed(4)} kJ/mol a molecule and ${dp.toFixed(2)} MPa across ${name}, ${a[2]} waves `
      + `and ${b[2]}`);
    want('U3', b[2] > 4 * a[2] && Math.abs(de) < 0.03 && Math.abs(dp) < 2.0, `waves to 0.62 move the answer by `
      + `${waves.at(-1)}; the bars are 0.03 and 2`);
  }
  want('U3', !far.length, `the bar is 3: the charges' push is off the whole sum by ${far.join('; ')}`);
  read('U3', `600 molecules: waves to 0.62 move the answer by ${waves.join('; ')}; the bars are 0.03 and 2`);
  read('U3', `the charges' push ${told.join('; ')}; the bar is 3`);
});

// ---- U6: it stands ------------------------------------------------------------------------------------------------
// A step leaves the velocity half a step past its look. So the walk back starts from the sites of the last common
// look, the pass made there by o_beat, and the velocities of the step after it, turned.
test('U6', () => {
  const told = [], warm = box().u8.slice(), m = S.fresh(mod), { X } = m;
  for (const [beat, n] of [[0.005, 1], [0.01, 4], [0.01, 2]]) {
    m.u8.set(warm);
    const sites = 9 * X.m_n(), tau = beat / n;
    G.bathed(m, 300.0, 0.2, { tau: 0.0025, m: 2, j: 1 }); K.free(m);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    const from = placesOf(m);
    X.o_beats(40);
    const at = placesOf(m);
    X.m_advance(1);
    const turned = words(m, V5, sites).map((x) => -x);
    lay(m, S.R5, at);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    lay(m, V5, turned);
    X.o_beats(40);
    const [off, gone] = [placesOf(m), at].map((v) => most(v.map((x, i) => x - from[i])));
    want('U6', off <= 1e-6 && gone > 0.1, `at ${1000 * beat} fs in ${n} a site stands ${off} angstrom off where it `
      + `stood, ${gone} at the turn`);
    told.push(`${1000 * beat} fs in ${n} within ${sci(off)}`);
  }
  read('U6', `120 waters, 40 beats out and 40 back, angstrom: ${told.join(', ')}`);
});
// Over 4 ps the slope of one walk scatters by 6 J/mol a molecule a ps, so it is read over 12
test('U6', () => {
  const SPAN = 12.0, m = melt(), { X } = m;
  K.free(m);
  K.looked(m, 400);
  K.need(m, X.o_pick() >= 0, 'o_pick');
  const pick = K.picked(m);
  const { slope, noise } = K.readings(K.levels(m, Math.round(SPAN / pick.beat)), pick.beat);
  want('U6', Math.abs(slope) < 0.008, `the energy goes ${1000 * slope} J/mol a molecule a ps at `
    + `${K.clockText(pick)}; the bar is 8`);
  read('U6', `600 molecules, ${SPAN} ps at the pick, ${K.clockText(pick)}: the energy goes `
    + `${(1000 * slope).toFixed(1)} `
    + `J/mol a molecule a ps, its noise ${(1000 * noise).toFixed(1)}; ${X.m_temp().toFixed(0)} K at its end`);
});

// ---- U8: the refusals ---------------------------------------------------------------------------------------------
test('U8', () => {
  const m = G.opened(mod), { X, d } = m, at = (w) => S.baseOf(w), hash = () => C.hashAt(m, S.REC(6), S.REC_BYTES);
  let count = X.u_refused(), told = 0;
  const no = (code, name, ...a) => {
    const was = X.u_hash(), got = X[name](...a), where = `${name}(${a.join(', ')})`;
    count++; told++;
    want('U8', got === (name === 'u_watch' ? 0 : -1) && X.u_reason() === code && X.u_refused() === count, `${where} `
      + `gives ${got}, code ${X.u_reason()}, ${X.u_refused()} refusals; the brief's is code ${code}, ${count}`);
    want('U8', X.u_hash() === was, `${where} is refused, and a byte of the law moved`);
  };
  const held = (o, bytes, x, body) => {
    const [f, g] = bytes === 4 ? ['getInt32', 'setInt32'] : ['getFloat64', 'setFloat64'], was = d[f](o, true);
    d[g](o, x, true); body(); d[g](o, was, true);
  };
  // the bits of a mask, and the record's bytes
  for (const off of [512, 2048, 16384]) no(7, 'u_law', 6, off, hash());
  want('U8', X.u_law(6, 0, hash() + 1n) === -1, 'u_law takes a record of another hash');
  want('U8', X.u_law(6, 0, hash()) === 0, 'u_law refuses the record that stands');
  no(10, 'u_watch');
  for (const p of [-1, 2]) want('U8', X.u_doubt(p) === 0.0, `u_doubt(${p}) reads`);
  count = X.u_refused();
  // the maps: no room, too few rows, two heads
  for (const [w, most2, least] of [['pairs', 4096, 137], ['thirds', 3072, 58]]) {
    want('U8', S.room(w) === most2, `the map has room for ${S.room(w)} ${w}`);
    held(at(w), 4, most2 + 1, () => no(11, 'u_fit'));
    held(at(w), 4, least - 1, () => no(3, 'u_fit'));
  }
  for (const [, by] of S.HEAD) {
    const o = at('thirds') + by;
    held(o, 8, d.getFloat64(o, true) + 0.25, () => no(9, 'u_fit'));
  }
  // a scene that lives, and a frame under the law
  G.column(m, 1, ...G.MELT);
  no(1, 'u_fit');
  const digest = X.m_state_digest();
  X.m_set_frame(14.75, 14.75, 5.11, 6.0); X.m_use_alloc?.(0.0);
  want('U8', X.m_state_digest() === digest && X.u_reason() === 12 && X.u_refused() > count, 'a frame is laid under '
    + `law 6, code ${X.u_reason()}`);
  read('U8', `${told + 2} calls refused by the codes 1, 3, 7, 9, 10, 11 and 12`);
});
// the regime
test('U8', () => {
  want('U8', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('U8', pages === S.PAGES && !grew, `the memory holds ${pages} pages, the map ${S.PAGES}`
    + `${grew ? ', and it grows' : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('U8', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const was = names(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5j.wasm'))));
  const lost = was.filter((n) => !got.includes(n));
  const own = ['fit', 'law', 'const', 'number', 'hash', 'left', 'pair', 'third', 'watch', 'doubt', 'gain', 'enter',
    'refused', 'reason', 'energy', 'waves', 'high'].map((n) => `u_${n}`), more = got.filter((n) => !was.includes(n));
  want('U8', !lost.length && [...own].sort().join() === [...more].sort().join(), `the exports: S5j's ${lost} absent; `
    + `more than the brief's ${more.filter((n) => !own.includes(n))}; missing `
    + `${own.filter((n) => !more.includes(n))}`);
  // the regions that the text names stand where the scripts have them, and none runs into the next
  const wat = readFileSync(join(here, 'src_s5u', '00_memory.wat'), 'utf8');
  const base = Object.fromEntries([...wat.matchAll(/\(global \$(\w+)\s+i32 \(i32\.const (0x[0-9A-Fa-f]+|\d+)\)\)/g)]
    .map((x) => [x[1], Number(x[2])]));
  S.REGIONS.forEach(([n, a, size], i) => {
    const next = S.REGIONS[i + 1]?.[1] ?? pages * 65536;
    want('U8', base[n] === a && a % 64 === 0 && a + size <= next, `the region ${n} stands at ${base[n]}, the map's `
      + `${a}, and ends at ${a + size} before ${next}`);
  });
  read('U8', `${got.length} exports, S5j's and ${more.length} more, ${pages} pages, no import, ${S.REGIONS.length} `
    + 'regions in their places');
});

// ---- the lines ----------------------------------------------------------------------------------------------------
if (!OLDER) read('U0', 'laws 3 to 5 not read (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('U8', () => {
  const c = T.costs(wasmPath);
  cost = `${T.costLine(c)}${c.law6 < T.BAR ? '' : ', and FU1 is over its bar'}`;
  want('U8', c.law6 < T.BAR, `FU1: a picosecond takes ${c.law6} s of processor, the bar ${T.BAR}`);
});
for (const g of GATES) {
  // a red test's own readings stand after its miss
  const all = (reads[g] ?? []).join('; ');
  console.log(`${g} ${ALL[g]}: ${g in fails ? `FAIL (${fails[g]}${all && `; read: ${all}`})` : `PASS (${all})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5u kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);

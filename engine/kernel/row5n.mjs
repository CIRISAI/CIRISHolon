// The nuclei's motion held in counts, put on the row (briefs/COUNT.md B10): the walk's own motions are heard in ice
// and in the liquid at several temperatures, each share of the heat is weighed by the count, and what that adds goes
// on c_s, c_l, the heat of melting, T_m and the heat of boiling of briefs/ROW.md.
//
//   node row5n.mjs hear <ice | liquid> <kelvin> <laying>    one unit, one process      (from engine/kernel)
//   node row5n.mjs demo                                     the two spectra at 250 K side by side
//   node row5n.mjs read                                     the numbers from the units' files, each beside its bar
//   node row5n.mjs list                                     the units
//   options: --module kernel_s5n.wasm  --law 3  --row s5y_runs/row  --out s5n_runs/out  --side Å --rise Å  --scale S
//
// `hear` with nothing after it is the demo. A unit is one fixed list of the kernel's calls from the boot. It keeps a
// line every 2 ps in <out>/<unit>.txt as it goes, and at its end it writes <out>/<unit>.json. The demo runs the two
// units it lacks side by side.
// --law is the record of the bank that the walk stands on, laid by row5y.mjs's `Own`; or a program of the row for
// another law, <file>.mjs or <file>.mjs:<record>, whose class `Own` lays it. --row is the folder of ROW.md's files:
// R1.json holds the lattice and row.json the row that the count is put on. Without R1.json the lattice is --side and
// --rise, and without those the trial's, 22.7 Å.
// --scale S shortens every span by S for a trial of the program, but for the 512 takes that a count asks for. A file
// made so says so, and `read` takes files of one scale alone.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as S from './scripts5k.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const flag = (name, or) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : or; };
const words = argv.filter((a, i) => !a.startsWith('--') && !(argv[i - 1] ?? '').startsWith('--'));
const OUT = resolve(flag('--out', join(HERE, 's5n_runs', 'out')));
const ROW = resolve(flag('--row', join(HERE, 's5y_runs', 'row')));
const WASM = resolve(flag('--module', join(HERE, 'kernel_s5n.wasm'))), SCALE = Number(flag('--scale', '1'));
const [, program, record] = /^(.*\.mjs)?:?(\d+)?$/.exec(flag('--law', '3')) ?? [];
const PROGRAM = program ? resolve(program) : join(HERE, 'row5y.mjs');
const LAW = record === undefined ? undefined : Number(record), TRIAL = `, A TRIAL at scale ${SCALE} and no reading`;
const MARK = SCALE === 1 ? '' : TRIAL;

// ---- the numbers of the units -------------------------------------------------------------------------------------
export const GAP = 2, NEED = 512;                        // steps from a take to the next; the takes a count needs
export const TEMPS = { ice: [160, 200, 225, 250], liquid: [230, 244, 258, 272, 286, 300] }, LAYINGS = 4;
export const DEMO = 250, HEARD = 20, LINE = 2;           // the demo's temperature; the spans heard and a line, ps
export const NZ = 5, HEAD = { ice: 40.0, liquid: 10.0 };           // ROW.md's column of 600 molecules and its room
export const SETTLE = [100.0, 40], MELT = [290.0, 20], BATH = 20;  // its settle and its melt, then 20 ps at T
// the temperatures each spectrum is counted at, K, and the frequencies a file keeps, to 1,665 waves a cm
export const GRID = Array.from({ length: 35 }, (_, i) => 145 + (5 * i));
export const KEPT = 512;
const LIGHT = 0.0299792458, EVERY = 8;

// ---- the kernel's calls -------------------------------------------------------------------------------------------
// the row's program and the bench's, which read --wasm when they are loaded
async function programs() {
  if (!process.argv.includes('--wasm')) process.argv.push('--wasm', WASM);
  const P = await import(pathToFileURL(PROGRAM).href), K = await import('./row5k.mjs');
  return { P, K, sha: createHash('sha256').update(fs.readFileSync(WASM)).digest('hex') };
}
const stepsOf = (ps) => Math.max(EVERY, Math.round((ps * SCALE) / (S.DT * EVERY)) * EVERY);
// a call of the count's; its text goes where every call's text goes
function told(c, name, ...a) {
  const word = (v) => (Number.isInteger(v) && name !== 'u_count' ? String(v) : S.f64hex(v));
  const text = `${name} ${a.map(word).join(' ')};`;
  const u8 = Buffer.from(text, 'utf8');
  c.h = S.fnv(u8, 0, u8.length, c.h); c.calls++;
  const ret = c.X[name](...a);
  if (ret < 0) throw new Error(`${name}(${a.join(', ')}) refused: code ${c.X.u_why()}`);
  return ret;
}
// n steps by 8, heard or not; the means of the potential energy a molecule and of the temperature
function walk(c, n, heard = false) {
  let u = 0.0, t = 0.0;
  for (let i = 0; i < n; i += EVERY) {
    if (heard) told(c, 'u_steps', EVERY);
    else if (c.k('k_steps', EVERY) !== 0) throw new Error(`k_steps refused: code ${c.X.k_why()}`);
    c.steps += EVERY;
    u += c.X.m_e_pot() / c.n; t += c.X.m_temp();
  }
  const reads = Math.ceil(n / EVERY);
  return { u: u / reads, t: t / reads };
}
const at = (c, T, ps) => { c.bath(1, T); return walk(c, stepsOf(ps)); };

// ---- the files ----------------------------------------------------------------------------------------------------
let LOG = null;
const say = (s) => { console.log(s); if (LOG) fs.appendFileSync(LOG, `${s}\n`); };
const nameOf = (phase, T, k) => `hear_${phase}_${T}_${k}`, fileOf = (unit) => join(OUT, `${unit}.json`);
function begin(name) {
  fs.mkdirSync(OUT, { recursive: true });
  LOG = join(OUT, `${name}.txt`);
  fs.writeFileSync(LOG, '');
}
const load = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
function get(unit) {
  const j = load(fileOf(unit));
  if (j && j.scale !== SCALE) throw new Error(`${unit} was made at scale ${j.scale} and this run is at ${SCALE}`);
  return j;
}
function lattice() {
  const r = load(join(ROW, 'R1.json'));
  if (argv.includes('--side')) {
    const side = Number(flag('--side')), rise = Number(flag('--rise', String((side * Math.sqrt(3.0)) / 5.0)));
    return { side, rise, from: 'the command' };
  }
  if (r) return { side: r.side_star, rise: r.rise_star, from: 'R1' };
  return { side: 22.7, rise: (22.7 * Math.sqrt(3.0)) / 5.0, from: 'the trial' };
}

// ---- a unit -------------------------------------------------------------------------------------------------------
// the count of what has been heard at T: the whole's four reads, the free energy of each motion, and the two nuclei's
// widths squared. Reads 0, 1 and 3 are kJ/mol a molecule and read 2 kJ/mol/K
function countAt(c, T, KB) {
  told(c, 'u_count', T);
  const kT = KB * T, unit = [kT, kT, KB, kT], r = (k, m) => c.X.u_read(k, m) * unit[k];
  return { T, whole: [0, 1, 2, 3].map((k) => r(k, 4)), free: [0, 1, 2, 3].map((m) => r(0, m)),
    width2: [c.X.u_width(0), c.X.u_width(1)] };
}
async function hear(phase, T, laying) {
  const unit = nameOf(phase, T, laying), { P, K, sha } = await programs(), KB = K.KB;
  begin(unit);
  const { side, rise, from } = lattice(), c = LAW === undefined ? new P.Own() : new P.Own(LAW);
  c.lay(NZ, side * (1.0 + (laying * 1e-4)), rise, HEAD[phase]);
  say(`${unit}: ${c.n} molecules at side ${c.side.toFixed(4)} Å and rise ${rise.toFixed(4)} Å (${from}), `
    + `law ${c.law.k}${MARK}`);
  if (phase === 'ice') at(c, ...SETTLE);
  else {
    let ps = MELT[1], four;
    at(c, ...MELT);
    for (let q = 0; q < 10 && (four = Math.max(...K.layers16(c.oxygens(), c.n, c.side).share)) > 0.45; q++) {
      at(c, MELT[0], 10); ps += 10;
    }
    const most = `four neighbours in ${four.toFixed(2)} of a layer at the most`;
    // a column that still stands as ice is no liquid: a run stops here, and a trial says so and goes on
    if (four > 0.45 && SCALE === 1) throw new Error(`${unit}: not melted in ${ps} ps at ${MELT[0]} K, ${most}`);
    say(`${unit}: ${four > 0.45 ? 'NOT melted' : 'melted'} in ${ps} ps at ${MELT[0]} K${MARK}, ${most}`);
  }
  const bath = at(c, T, BATH);
  say(`${unit}: ${BATH} ps in the bath at ${T} K, ${bath.u.toFixed(3)} kJ/mol a molecule, ${bath.t.toFixed(1)} K`);
  // free from here; the molecules from a fifth to four fifths of the oxygens in the order of their heights
  c.bath(0, T);
  const o = c.oxygens(), z = Array.from({ length: c.n }, (_, q) => o[(3 * q) + 2]).sort((a, b) => a - b);
  const lo = z[Math.floor(c.n / 5)], hi = z[Math.floor((4 * c.n) / 5)], named = told(c, 'u_start', GAP, lo, hi);
  const all = Math.max(NEED * GAP, stepsOf(HEARD)), part = Math.max(256, stepsOf(LINE)), blocks = [];
  for (let done = 0; done < all; done += part) {
    const n = Math.min(part, all - done), b = walk(c, n, true), takes = (done + n) / GAP;
    blocks.push({ steps: n, ...b });
    const now = takes >= NEED ? countAt(c, T, KB) : null;
    say(`${unit} ${((done + n) * S.DT).toFixed(2)} ps heard, ${takes} takes: ${b.u.toFixed(3)} kJ/mol, `
      + `${b.t.toFixed(1)} K${now ? `; the count at ${T} K adds ${now.whole[0].toFixed(3)} to the free energy and `
        + `${now.whole[1].toFixed(3)} to the energy, the shares held` : ''}`);
  }
  const over = (k) => blocks.reduce((s, b) => s + (b[k] * b.steps), 0.0) / all;
  const counts = GRID.map((g) => countAt(c, g, KB)), here = countAt(c, T, KB);
  // at frequency j: travel's share, which sums to 3, and the three turnings', which sum to 1 each
  const share = (j) => [0, 1, 2, 3].map((m) => Number(c.X.u_power(j, m).toPrecision(8)));
  const power = Array.from({ length: KEPT }, (_, j) => share(j));
  fs.writeFileSync(fileOf(unit), `${JSON.stringify({ unit, phase, T, laying, kernel_sha256: sha, law: c.law,
    scale: SCALE, side: c.side, rise, lattice: from, named, lo, hi, gap: GAP, takes: all / GAP,
    action: c.X.u_action(),
    wave: c.X.u_wave(1), t: over('t'), u: over('u'), bath, blocks, here, counts, power, ...c.seal() })}\n`);
  say(`${unit}: ${named} molecules heard at ${over('t').toFixed(1)} K; the widths a direction oxygen `
    + `${Math.sqrt(here.width2[0]).toFixed(3)} and hydrogen ${Math.sqrt(here.width2[1]).toFixed(3)} Å; `
    + `${c.steps} steps, ${(process.cpuUsage().user / (1000 * c.steps)).toFixed(2)} ms of processor a step`);
}

// ---- the demo -----------------------------------------------------------------------------------------------------
// the heat that a band of frequencies holds, kJ/mol a molecule, as a classical body holds it and in counts of h nu
export function bands(j, wide, KB) {
  const kT = KB * j.T, hb = j.action, out = [];
  j.power.forEach((row, i) => {
    const cm = i * j.wave, b = Math.floor(cm / wide), s = row[0] + row[1] + row[2] + row[3];
    const h = (hb * 2.0 * Math.PI * LIGHT * cm) / (2.0 * kT), held = i ? h / Math.tanh(h) : 1.0;
    const o = (out[b] ??= { from: b * wide, classical: 0.0, counted: 0.0 });
    o.classical += kT * s; o.counted += kT * s * held;
  });
  return out;
}
async function demo() {
  const units = ['ice', 'liquid'].map((p) => [p, DEMO, 0]), lack = units.filter((u) => !get(nameOf(...u)));
  const rest = argv.flatMap((a, i) => (a.startsWith('--') ? [a, argv[i + 1]] : []));
  await Promise.all(lack.map((u) => new Promise((done, stop) => {
    const p = spawn(process.execPath, [me, 'hear', ...u.map(String), ...rest], { stdio: 'inherit' });
    p.on('close', (code) => (code === 0 ? done() : stop(new Error(`hear ${u.join(' ')} stopped with ${code}`))));
  })));
  const { K } = await programs(), two = units.map((u) => get(nameOf(...u))), b = two.map((j) => bands(j, 50, K.KB));
  begin('demo');
  say(`the heat a molecule of the kernel's water holds at ${DEMO} K by frequency, kJ/mol a band of 50 waves a cm:`);
  say(`= as a classical body, + what the count of hν adds${MARK}`);
  const marks = (sign, x) => sign.repeat(Math.max(0, Math.round(12 * x)));
  const pic = (o) => marks('=', o.classical) + marks('+', o.counted - o.classical);
  const cell = (o) => `${o.classical.toFixed(2)} ${o.counted.toFixed(2)}  ${pic(o)}`;
  say(`${'cm-1'.padEnd(6)}${'ice'.padEnd(55)}liquid`);
  for (let i = 0; i < 24; i++) say(`${String(50 * i).padEnd(6)}${cell(b[0][i]).padEnd(55)}${cell(b[1][i])}`);
  two.forEach((j) => {
    const [a, e] = j.here.whole, sum = (k) => bands(j, 1e9, K.KB)[0][k].toFixed(2);
    const widths = j.here.width2.map((w) => Math.sqrt(w).toFixed(3)).join(' and ');
    say(`${j.phase}: ${sum('classical')} classical and ${sum('counted')} counted; the count adds ${a.toFixed(3)} `
      + `kJ/mol to the free energy and ${e.toFixed(3)} to the energy with the shares held; widths ${widths} Å`);
  });
}

// ---- the numbers from the files -----------------------------------------------------------------------------------
const STEP = GRID[1] - GRID[0];
const nearest = (T) => Math.min(GRID.length - 2, Math.max(1, Math.round((T - GRID[0]) / STEP)));
// a function of the grid's three temperatures about T, by the parabola through them
function parab(f, T) {
  const i = nearest(T), x = (T - GRID[i]) / STEP, b = f(i), a = f(i - 1), c = f(i + 1);
  const one = (c - a) / 2.0, two = c - (2.0 * b) + a;
  return { at: b + (x * one) + (x * x * two / 2.0), slope: (one + (x * two)) / STEP, bend: two / (STEP * STEP) };
}
// B10's A(T) of one laying: every spectrum's count at T, the line through the spectra's own temperatures, read at T.
// E = A - T dA/dT and c = dE/dT = -T d2A/dT2, by the grid's differences
export function laid(units, line) {
  const value = (pick) => (i) => {
    const f = line(units.map((u) => u.t), units.map((u) => pick(u.counts[i])));
    return f.at0 + (f.slope * GRID[i]);
  };
  const A = value((c) => c.whole[0]);
  return {
    A: (T) => parab(A, T).at,
    E: (T) => { const p = parab(A, T); return p.at - (T * p.slope); },
    c: (T) => -T * parab(A, T).bend,
    held: (T) => parab(value((c) => c.whole[1]), T).at,
    heat: (T) => parab(value((c) => c.whole[2]), T).at,
    width: (site) => (T) => Math.sqrt(parab(value((c) => c.width2[site]), T).at),
  };
}
// the units' files of a phase, laying by laying; a laying with fewer than two temperatures gives no line
export function phase(p, unit, line) {
  const lay = [];
  for (let k = 0; k < LAYINGS; k++) {
    const u = TEMPS[p].map((T) => unit(nameOf(p, T, k))).filter(Boolean);
    if (u.length >= 2) lay.push(laid(u, line));
  }
  return lay;
}
// what the count gives, from the files and from the row it is put on; `of` gives a mean and its error over layings
export function reading(unit, row, { mean, sem, line, KB }) {
  const R = { rows: [], bars: [] }, fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
  const ice = phase('ice', unit, line), liq = phase('liquid', unit, line);
  const of = (lay, f) => { const v = lay.map(f); return { mean: mean(v), err: sem(v), each: v }; };
  const add = (what, unitOf, classical, counted, water = '', k = 3) => R.rows.push({ what, unit: unitOf, water,
    classical: typeof classical === 'number' ? fx(classical, k) : classical ?? 'not read',
    counted: counted ? `${fx(counted.mean, k)} ± ${fx(counted.err, k)}` : 'not read' });
  const bar = (part, what, ok, text) => R.bars.push({ part, what, ok, text });
  const plus = (c, e, q) => (
    c === null || c === undefined ? null : { mean: c + q.mean, err: Math.hypot(e ?? 0.0, q.err) });
  const [, , ell, cs, cl, tm] = row?.row ?? [], [, , ellErr, csErr, clErr, tmErr] = row?.errors ?? [];
  if (ice.length && liq.length) {
    const T = 250.0, As = of(ice, (l) => l.A(T)), Al = of(liq, (l) => l.A(T));
    const Es = of(ice, (l) => l.E(T)), El = of(liq, (l) => l.E(T));
    add('free energy added, ice at 250 K', 'kJ/mol', 0.0, As);
    add('free energy added, liquid at 250 K', 'kJ/mol', 0.0, Al);
    add('energy added, ice at 250 K', 'kJ/mol', 0.0, Es); add('energy added, liquid at 250 K', 'kJ/mol', 0.0, El);
    bar('FN2', 'the errors of the two free energies under 0.05 kJ/mol', As.err < 0.05 && Al.err < 0.05,
      `ice ${fx(As.mean)} ± ${fx(As.err)}, liquid ${fx(Al.mean)} ± ${fx(Al.err)} kJ/mol at 250 K`);
    // c: the classical one of the row and what the count adds, which is negative
    const ds = of(ice, (l) => l.c(T)), dl = of(liq, (l) => l.c(275.0));
    add('c_s at 250 K', 'kJ/mol/K', cs, plus(cs, csErr, ds), '0.035', 4);
    add('  the count\'s part of it', 'kJ/mol/K', 0.0, ds, '', 4);
    add('  the same with the spectrum held', 'kJ/mol/K', 0.0, of(ice, (l) => l.heat(T)), '', 4);
    add('c_l at 275 K', 'kJ/mol/K', cl, plus(cl, clErr, dl), '0.0753', 4);
    add('  the count\'s part of it', 'kJ/mol/K', 0.0, dl, '', 4);
    add('  the same with the spectrum held', 'kJ/mol/K', 0.0, of(liq, (l) => l.heat(275.0)), '', 4);
    bar('FN4', 'c_s at 250 K under the classical one by over three errors', ds.mean < -3.0 * ds.err,
      `the count's part ${fx(ds.mean, 4)} ± ${fx(ds.err, 4)} kJ/mol/K`);
    // the heat of melting where the front stands still, or at 250 K while the row has no T_m
    const Tm = tm ?? T, dE = { mean: of(liq, (l) => l.E(Tm)).mean - of(ice, (l) => l.E(Tm)).mean,
      err: Math.hypot(of(liq, (l) => l.E(Tm)).err, of(ice, (l) => l.E(Tm)).err) };
    add(`ℓ at ${fx(Tm, 0)} K`, 'kJ/mol', ell, plus(ell, ellErr, dE), '6.01');
    bar('FN5', 'the error of ℓ counted less classical under 0.3 kJ/mol', dE.err < 0.3,
      `${fx(dE.mean)} ± ${fx(dE.err)} kJ/mol at ${fx(Tm, 0)} K`);
    // T_m: the classical free energies part by ℓ (T/T_m - 1) near T_m, and the count's by A_s - A_l
    const a = of(ice, (l) => l.A(Tm)), b = of(liq, (l) => l.A(Tm));
    const dA = a.mean - b.mean, eA = Math.hypot(a.err, b.err);
    if (tm && ell) {
      const move = (-dA * tm) / ell, err = Math.hypot((eA * tm) / ell, (dA * tm * (ellErr ?? 0.0)) / (ell * ell));
      // where the counted free energies meet, their own move with temperature followed
      let meet = tm;
      const gap = (t) => mean(ice.map((l) => l.A(t))) - mean(liq.map((l) => l.A(t)));
      for (let i = 0; i < 40; i++) meet = tm - ((gap(meet) * tm) / ell);
      add('T_m', 'K', tm, { mean: tm + move, err: Math.hypot(err, tmErr ?? 0.0) }, '273', 1);
      bar('FN3', 'the error of the move of T_m under 3 K', err < 3.0,
        `${fx(move, 1)} ± ${fx(err, 1)} K; the free energies meet at ${fx(meet, 1)} K`);
      R.move = { mean: move, err, meet };
    } else {
      bar('FN3', 'the error of the move of T_m under 3 K', false,
        `the row has no T_m and no ℓ; A_s − A_l is ${fx(dA)} ± ${fx(eA)} kJ/mol at ${fx(Tm, 0)} K`);
    }
    // boiling: a molecule of steam holds 3 kT of heat, takes kT to push its room, and turns free with its own count
    const Tb = 300.0, u = unit(nameOf('liquid', 300, 0)), e = of(liq, (l) => l.E(Tb)), kT = KB * Tb;
    const ends = row?.el ? line(row.el.map((x) => x.t), row.el.map((x) => x.mean)) : null;
    const boil = ends ? (4.0 * kT) - (ends.at0 + (ends.slope * Tb)) : null;
    const counted = boil === null ? null : { mean: boil + STEAM - e.mean, err: e.err };
    add('heat of boiling at 300 K', 'kJ/mol', boil, counted, '44.0', 1);
    if (u) add('width added a direction at 300 K, oxygen', 'Å', 0.0, of(liq, (l) => l.width(0)(Tb)));
    if (u) add('width added a direction at 300 K, hydrogen', 'Å', 0.0, of(liq, (l) => l.width(1)(Tb)));
    Object.assign(R, { As, Al, Es, El, dcs: ds, dcl: dl, dE, dA: { mean: dA, err: eA, T: Tm }, boil });
  }
  R.layings = { ice: ice.length, liquid: liq.length };
  return R;
}
// a free molecule's own count, kJ/mol: the turning's exact first order, the same at every temperature (choice 3)
const STEAM = -0.0334;
async function read() {
  const { K, sha } = await programs(), seen = [];
  const unit = (n) => { const j = get(n); if (j && !seen.some((s) => s.unit === n)) seen.push(j); return j; };
  const row = load(join(ROW, 'row.json')), R = reading(unit, row, K);
  begin('read');
  const kernels = new Set(seen.map((j) => j.kernel_sha256));
  if (kernels.size > 1) throw new Error(`the units' files come from ${kernels.size} modules`);
  const due = [...Object.values(TEMPS)].flat().length * LAYINGS;
  say(`row5n read: ${seen.length} units of ${due}, module sha256 ${[...kernels][0] ?? sha}${MARK}`);
  say(`the row that the count is put on: ${row ? join(ROW, 'row.json') : 'not written'}`);
  if (!R.rows.length) {
    const { ice, liquid } = R.layings;
    say(`no number is formed: the layings with two temperatures are ${ice} of ice and ${liquid} of liquid`);
  } else {
    say(`${'a molecule'.padEnd(46)}${'unit'.padEnd(10)}${'classical'.padEnd(12)}${'counted'.padEnd(20)}real water`);
    for (const r of R.rows) {
      say(`${r.what.padEnd(46)}${r.unit.padEnd(10)}${r.classical.padEnd(12)}${r.counted.padEnd(20)}${r.water}`);
    }
    for (const b of R.bars) say(`${b.part} ${b.ok ? 'held' : 'MISSED'}: ${b.what}. ${b.text}`);
  }
  const kept = { kernel_sha256: [...kernels][0] ?? null, scale: SCALE, units: seen.length, ...R };
  fs.writeFileSync(join(OUT, 'read.json'), `${JSON.stringify(kept)}\n`);
}

// ---- the commands -------------------------------------------------------------------------------------------------
if (fs.realpathSync(process.argv[1]) === me) {
  const [what, p, T, k] = words, usage = () => {
    console.log('usage: node row5n.mjs <hear <ice | liquid> <kelvin> <laying> | demo | read | list>\n'
      + '  [--module kernel_s5n.wasm] [--law 3 | program.mjs[:record]] [--row DIR] [--out DIR]\n'
      + '  [--side Å --rise Å] [--scale S]');
    process.exit(2);
  };
  if (what === 'list') {
    for (const q of Object.keys(TEMPS)) for (const t of TEMPS[q]) {
      for (let i = 0; i < LAYINGS; i++) console.log(`hear ${q} ${t} ${i}`);
    }
  } else if (what === 'read') await read();
  else if (what === 'demo' || (what === 'hear' && p === undefined)) await demo();
  else if (what === 'hear') {
    if (!(p in TEMPS) || !(Number(T) >= 1) || !Number.isInteger(Number(k)) || !(Number(k) >= 0)) usage();
    await hear(p, Number(T), Number(k));
  } else usage();
}

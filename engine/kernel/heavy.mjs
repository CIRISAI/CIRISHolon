// Heavy water under law 7 (briefs/HEAVY.md): the lone water's ten states at a mass, and what build_heavy.sh needs
// of them.
// usage: node heavy.mjs lone [--mass 2] [--wasm FILE] [--runs DIR] [--out DIR]
//   The lone water of ARMS.md with its two light nuclei at --mass times hydrogen's. The module is S4d's with that
//   mass in its one global of it, build/kernel_s4d_heavy.wasm (build_heavy.sh builds it), and the solved places are
//   the lines of --runs, water_runs/heavy/s4d. A place that no line holds is solved here by kernel_s4b.wasm and
//   kernel_s4l.wasm and joins the lines: the places of a lone water are laid by its own widths, so a mass has its
//   own. It writes into --out, water_runs/heavy:
//     lone_puts.json  the arm and every v_put of the laying, in its order, by bits: the referee replays them
//     water.json      the ten levels, hartree, the matrices of x and of x squared of the two arms and the angle in
//                     the ten states, and the steps of the states' levels, 1/cm
//     rows4r.json     s4r_runs/rows4r.json with the levels and the matrices of this mass under `water`, and its
//                     rows4r.bin beside it, a copy. The step of the pulls stays the one their solves were moved by
//   With --mass 1 the module is kernel_s4d.wasm and the lines are s4d_runs: the levels and the matrices are then
//   those that s4r_runs/rows4r.json holds, by bits, and the gate reads that.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const XK = 0x5F282280, CM = 219474.6313705, HEAVY = join(here, 'water_runs', 'heavy');
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const bits = (x) => {
  const d = new DataView(new ArrayBuffer(8));
  d.setFloat64(0, x, true);
  return `0x${d.getBigUint64(0, true).toString(16).padStart(16, '0')}`;
};
const word = (i) => `0x${BigInt(i).toString(16).padStart(16, '0')}`;

// the lone water laid on a module of S4d's calls: its puts, its levels and its matrices
export async function loneOf(wasm, runs, file = null) {
  const [D, S4] = await Promise.all(['run4d', 'scripts4d'].map((n) => import(`./${n}.mjs`)));
  const book = D.opened({ runs, file }), V = S4.load(wasm), puts = [];
  const heard = { ...V, v_put: (kind, i, e) => { puts.push([kind, i, e]); return V.v_put(kind, i, e); } };
  D.lone(book, heard);
  const X = new DataView(V.memory.buffer), at = (q) => upTo(100, (i) => X.getFloat64(XK + (800 * q) + (8 * i), true));
  const levels = upTo(10, (j) => V.v_level(2, j));
  return { arm: [...book.arm], puts, levels, places: [0, 1, 2].map(at), squares: [3, 4, 5].map(at),
    step: [V.v_place(2, 198, 0), V.v_place(2, 200, 2)], solves: book.solves };
}

async function lone(run) {
  const light = run.mass === 1;
  const wasm = run.wasm ?? join(here, light ? 'kernel_s4d.wasm' : 'build/kernel_s4d_heavy.wasm');
  const runs = run.runs ?? (light ? join(here, 's4d_runs') : join(HEAVY, 's4d'));
  mkdirSync(run.out, { recursive: true });
  const w = await loneOf(wasm, runs, light ? null : 'lone_1of1.jsonl');
  const steps = w.levels.slice(1).map((x) => (x - w.levels[0]) * CM);
  console.log(`the lone water at ${run.mass} times hydrogen's mass, ${w.puts.length} places, ${w.solves} solved here`);
  console.log(`  its zero stands ${(w.levels[0] * CM).toFixed(1)} 1/cm over its rest; its steps `
    + `${steps.map((x) => x.toFixed(1)).join(', ')} 1/cm`);
  console.log(`  its own places are moved by ${w.step.map((x) => x.toFixed(6)).join(' bohr and ')} radians`);
  writeFileSync(join(run.out, 'lone_puts.json'), `${JSON.stringify({ mass: run.mass, arm: w.arm.map(bits),
    puts: w.puts.flatMap(([k, i, e]) => [word(k), word(i), bits(e)]) })}\n`);
  writeFileSync(join(run.out, 'water.json'), `${JSON.stringify({ mass: run.mass, levels: w.levels, steps,
    places: w.places, squares: w.squares, own_step: w.step })}\n`);
  const from = join(here, 's4r_runs', 'rows4r.json'), rows = JSON.parse(readFileSync(from, 'utf8'));
  const same = (a, b) => a.flat().every((x, i) => Object.is(x, b.flat()[i]));
  if (light) {
    const ok = same(w.levels, rows.water.levels) && same(w.places, rows.water.places)
      && same(w.squares, rows.water.squares) && same(w.step, rows.water.step);
    console.log(`  the levels, the matrices and the step are rows4r.json's by bits: ${ok ? 'yes' : 'NO'}`);
    if (!ok) process.exitCode = 1;
  }
  rows.water = { ...rows.water, levels: w.levels, places: w.places, squares: w.squares };
  writeFileSync(join(run.out, 'rows4r.json'), `${JSON.stringify(rows)}\n`);
  copyFileSync(join(here, 's4r_runs', 'rows4r.bin'), join(run.out, 'rows4r.bin'));
}

// ---- a walk, heard -------------------------------------------------------------------------------------------------
// usage: node heavy.mjs walk NAME KELVIN PS HOT [--heavy] [--ice] [--side A] [--count n] [--out DIR]
//   One slab of law 7, or of its heavy fork with --heavy, on build/kernel_count_{light,heavy}.wasm: HOT ps at 500 K,
//   1 ps on the way, then PS in a bath at KELVIN on a step of 5 fs with a whole look at each, as walk5s.mjs walks
//   (briefs/FINE.md). --ice lays the crystal at --side, 22.2 A, and warms it over a fifth of HOT. The light and the
//   heavy walk of one NAME have one recipe and one HOT. The lines go to DIR/NAME_{h,d}.txt and the readings to
//   DIR/NAME_{h,d}.json, water_runs/heavy/walks:
//     rows    every 2.5 ps: the density as light water's g/cm3 (a count of molecules: 18.015 u each), the energy,
//             the bath's temperature and the places' own, and for ice the push on its sides
//     parts   every 5 ps the count of S5n hears the inner three fifths of the molecules and counts at the walk's own
//             temperature: for travel, the three turnings and the whole, the free energy, the energy with the
//             spectrum held and the first order, kJ/mol; and the free energy with each frequency W put back to the
//             spring's own w = (2/t) sin(W t/2) of a leapfrog of step t (`right`)
//     shares  the mean share of the heat at each of 1,025 frequencies, for travel and the three turnings
//     other   every 0.5 ps the other law's energy of the same places less this law's, kJ/mol a molecule, and the
//             same difference of the push on the sides, MPa: what the arms' words at the other mass change
const R = 0.0083144626, MPA = 1660.53906717, U18 = 18.015 * 1.66053907, SPREAD = 0.002, TAKES = 1000;
const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
// a spring's count over its classical free energy, in kT, at half its quantum over kT
const free = (h) => (h < 1e-9 ? 0.0 : h + Math.log(-Math.expm1(-2 * h) / (2 * h)));
// the count of a motion's shares again: as heard, and with the step's frequencies put right
export function recount(X, motion, T, tau) {
  const act = X.u_action();
  let heard = 0.0, right = 0.0;
  for (let j = 1; j <= 1024; j++) {
    const s = X.u_power(j, motion), W = (Math.PI * j) / (1024 * tau), w = (2 / tau) * Math.sin(0.5 * W * tau);
    heard += s * free((act * W) / (2 * R * T)); right += s * free((act * w) / (2 * R * T));
  }
  return [heard, right];
}
async function walk(run, [name, kelvin, ps, hot]) {
  const [G, S] = await Promise.all(['grow5s', 'scripts5s'].map((n) => import(`./${n}.mjs`)));
  const iso = run.heavy ? 'd' : 'h', dir = run.out === HEAVY ? join(HEAVY, 'walks') : run.out;
  const file = join(dir, `${name}_${iso}.txt`), tau = 0.005, every = 2.5;
  mkdirSync(dir, { recursive: true });
  const say = (l, first) => { (first ? writeFileSync : (f, t) => writeFileSync(f, t, { flag: 'a' }))(file, `${l}\n`); };
  const mods = ['light', 'heavy'].map((w) => new WebAssembly.Module(readFileSync(run.wasm?.[w]
    ?? join(here, 'build', `kernel_count_${w}.wasm`))));
  const mod = mods[run.heavy ? 1 : 0], m = G.start(mod, 7), { X } = m;
  const cells = Math.round(run.count / 120), [side, up] = run.ice ? [run.side, G.rise(run.side)] : G.MELT;
  G.column(m, cells, side, up);
  if (run.ice) G.bathed(m, kelvin, 0.2 * hot, G.HOT);
  else { G.bathed(m, 500.0, hot); G.bathed(m, Math.min(kelvin, 350.0), 1.0, G.HOT); }
  const picked = G.picked(m).clock;
  m.clock = { ...picked, tau, m: 1, j: 1, beat: tau };
  G.clocked(m, m.clock);
  X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
  const n = X.m_n(), { E } = G.unitsOf(m);
  const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  // the twins: both laws on the scene, and both again at the two spreads of the sides
  const twins = new Map(), twin = (w, s) => {
    const key = `${w} ${s}`;
    if (!twins.has(key)) twins.set(key, G.column(G.start(mods[w], 7), cells, side * (1 + s), up));
    return twins.get(key);
  };
  const energyBy = (w, s, r) => {
    const t = twin(w, s), at = s === 0 ? r : r.map((x, i) => (i % 3 === 2 ? x : x + (s * r[(9 * Math.floor(i / 9))
      + (i % 3)])));
    t.u8.set(new Uint8Array(at.buffer, at.byteOffset, at.byteLength), S.R5);
    return G.passAt(t).X.m_e_pot() / n;
  };
  const places = () => new Float64Array(m.u8.slice(S.R5, S.R5 + (72 * n)).buffer);
  const pushOf = (w, r, rho) => (((2 * R * kelvin) - ((energyBy(w, SPREAD, r)
    - energyBy(w, -SPREAD, r)) / (2 * SPREAD))) / (2 * (U18 / rho))) * MPA;
  say(`${n} waters, law 7${run.heavy ? ', the heavy fork' : ''}, ${kelvin} K, side ${side}, ${1000 * tau} fs x 1; `
    + `the pick was ${(1000 * picked.tau).toFixed(2)} fs${run.ice ? '; the density by its cells' : ''}`, true);
  const out = { name, iso, kelvin, ps, hot, n, side, ice: run.ice, tau, masses: null, rows: [], parts: [],
    other: [], shares: null };
  const sums = upTo(4, () => new Float64Array(1025));
  let since = 0, on = false, tsum = 0.0, named = 0;
  const who = () => {
    const f = G.frameOf(m), z = Array.from({ length: n }, (_, q) => f.r[(9 * q) + 2]).sort((a, b) => a - b);
    const cut = (part) => { const k = Math.round(part * n); return 0.5 * (z[k - 1] + z[k]); };
    return [cut(0.2), cut(0.8)];
  };
  const need = (r, what) => { if (r < 0) throw new Error(`${what} refused, code ${X.u_why()}`); return r; };
  const steps = Math.round(every / tau), me = run.heavy ? 1 : 0;
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [];
    for (let i = 1; i <= steps; i++) {
      if (!on) { named = need(X.u_start(1, ...who()), 'u_start'); on = true; since = 0; tsum = 0.0; }
      if (X.k_steps(1) !== 0) throw new Error('k_steps refused');
      need(X.u_take(), 'u_take'); tsum += X.m_temp(); since++;
      if (i % 10 === 0) {
        const f = G.frameOf(m), rho = run.ice ? G.crystal(f, cells) : G.middle(f);
        at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn()]);
        if (i % 100 === 0) {
          const r = places(), e = [0, 1].map((w) => energyBy(w, 0, r)), p = [0, 1].map((w) => pushOf(w, r, rho));
          out.other.push([e[1 - me] - e[me], p[1 - me] - p[me]]);
          if (run.ice) push.push(p[me]);
        }
      }
      if (since === TAKES) {
        const T = tsum / since, kT = R * T;
        need(X.u_count(T), 'u_count');
        const part = { t: T, named, a: [], e: [], first: [], right: [] };
        for (let k = 0; k < 5; k++) {
          part.a.push(X.u_read(0, k) * kT); part.e.push(X.u_read(1, k) * kT); part.first.push(X.u_read(3, k) * kT);
        }
        for (let k = 0; k < 4; k++) {
          const [heard, right] = recount(X, k, T, tau);
          part.heard = [...(part.heard ?? []), heard * kT]; part.right.push(right * kT);
          for (let j = 0; j <= 1024; j++) sums[k][j] += X.u_power(j, k);
        }
        out.parts.push(part); on = false;
      }
    }
    const [rho, e, t, own] = at[0].map((_, c) => mean(at.map((x) => x[c])));
    out.rows.push([q * every, rho, e, t, own, ...(push.length ? [mean(push)] : [])]);
    say(`${(q * every).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  ${t.toFixed(1)} K  `
      + `places at ${own.toFixed(1)} K${push.length ? `  push ${mean(push).toFixed(0)} MPa` : ''}  other `
      + `${mean(out.other.slice(-5).map((x) => x[0])).toFixed(4)} kJ/mol ${mean(out.other.slice(-5).map((x) => x[1]))
        .toFixed(1)} MPa${out.parts.length ? `  count ${out.parts.at(-1).a[4].toFixed(3)}` : ''}`);
    out.shares = sums.map((v) => Array.from(v, (x) => +(x / Math.max(1, out.parts.length)).toExponential(5)));
    out.words = { action: X.u_action(), wave1: X.u_wave(1) };
    writeFileSync(join(dir, `${name}_${iso}.json`), `${JSON.stringify(out)}\n`);
  }
  say('ended');
}

const VERBS = { lone, walk };
async function main(args) {
  const after = (name, or) => { const k = args.indexOf(name); return k < 0 ? or : args.splice(k, 2)[1]; };
  const path = (name, or) => { const p = after(name, or); return p && resolve(p); };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  const run = { mass: Number(after('--mass', 2)), wasm: path('--wasm'), runs: path('--runs'),
    out: path('--out', HEAVY), heavy: flag('--heavy'), ice: flag('--ice'), side: Number(after('--side', 22.2)),
    count: Number(after('--count', 600)) };
  if (!(args[0] in VERBS)) { console.log(`usage: node heavy.mjs <${Object.keys(VERBS).join(' | ')}>`); process.exit(2); }
  await VERBS[args[0]](run, [args[1], ...args.slice(2).map(Number)]);
}
if (process.argv[1] === me) main(process.argv.slice(2)).catch((e) => { console.log(`heavy: ${e.message ?? e}`); process.exit(1); });

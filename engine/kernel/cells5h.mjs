// The beats beside S5f's own ticks on one scene (briefs/CELLS.md, B10 and part 2's table).
//   node cells5h.mjs scene[,scene] [kernel_s5h.wasm] [--side n] [--from s] [--to s] [--m n] [--acuity dT,dR,dP]
//        [--unfolded] [--sheet DIR] [--medium atm] [--pool K]
// A scene is S5f's script of that name at any side from 3 to 27: still, wave, freeze, boil, triple, ice6, ice7, sc;
// fall, a pool under 600 atmospheres in a vented box whose medium is let down to 5 from the first second; and tilt, a
// pool whose pull is turned by 10 degrees along x, with every wall held, or in tiltfloor the floor alone.
// S5f's ticks bring the scene to `from` seconds of the water, and both runs start from that one state in memory. They
// run in turns, a sixth of the stretch at a time, on the module's own f_tick and its f_beats, so that a busy host is
// the same for both, and each ends at `to` itself. The medium moves by the scene's factor before every tick, and by
// that factor to the power of the next beat's ticks before every beat.
// A row reads the ticks a beat, how far the beats end from S5f over the composites wet in both (the root mean square
// and the most, K and kg/m3), and the host's seconds of processor a second of the water for each.
// --m holds every beat at that many ticks; without it the kernel picks. --acuity lays the reader's three bars:
// kelvins, a share of the density, a share of the pressure's span. --unfolded keeps the box whole. --sheet takes the
// walk's own sheet: a folder with sheet5v.bin and sheet5v.json, whose six numbers and guards are handed with it.
// --medium and --pool lay the pool under another pressure and at another temperature.
import v8 from 'node:v8';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATM, NAMES, Run, apart, cpu, fresh, head, must, open, scene, state, view, water } from './scripts5h.mjs';
import { shares } from './scenes5f.mjs';

v8.setFlagsFromString('--no-liftoff');   // a short run is timed on the compiler's one tier, not on two
const args = process.argv.slice(2), VALUED = ['--side', '--from', '--to', '--m', '--acuity', '--sheet', '--medium', '--pool'];
const free = args.filter((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]));
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null), num = (n, d) => (opt(n) === null ? d : Number(opt(n)));
const odd = args.filter((a) => a.startsWith('--') && !VALUED.includes(a) && a !== '--unfolded'), names = (free.find((a) => !a.endsWith('.wasm')) ?? '').split(',');
const SIDE = num('--side', 27), HELD = num('--m', 0), ACUITY = opt('--acuity')?.split(',').map(Number) ?? null;
if (odd.length || names.some((n) => !NAMES.includes(n)) || !(Number.isInteger(SIDE) && SIDE >= 3 && SIDE <= 27) || !(Number.isInteger(HELD) && HELD >= 0 && HELD <= 8) || (ACUITY && ACUITY.length !== 3)) {
  console.log(`usage: node cells5h.mjs scene [--side 3..27] [--from s] [--to s] [--m 1..8] [--acuity dT,dR,dP] [--unfolded] [--sheet DIR]\n  scenes: ${NAMES.join(', ')}`);
  process.exit(2);
}
// part 2's stretches of the water's time, s; another scene's is its first ten
const STRETCH = { wave: [5.4, 7.4], freeze: [10.2, 11.7], boil: [10.4, 12.4], fall: [7.6, 9.6], tilt: [0.0, 8.0], tiltfloor: [0.0, 8.0] };
const here = dirname(fileURLToPath(import.meta.url)), W = water(opt('--sheet'));
const mod = new WebAssembly.Module(readFileSync(free.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5h.wasm')));
const p3 = (x) => (x === 0 ? '0' : x >= 1e-3 && x < 1e4 ? String(Number(x.toPrecision(3))) : x.toExponential(1));
const WHO = ['none', 'temperature', 'density', 'pressure'], TURNS = 6;

function row(name) {
  const more = {}; if (opt('--medium')) more.medium = num('--medium') * ATM; if (opt('--pool')) more.T = num('--pool');
  const from = num('--from', opt('--to') ? 0.0 : STRETCH[name]?.[0] ?? 0.0), to = num('--to', (STRETCH[name] ?? [0.0, from + 10.0])[1]);
  if (!(to > from)) throw new Error(`--to ${to} is not after --from ${from}`);
  const a = new Run(fresh(mod, W), scene(name, SIDE, to, more), { ticks: true });
  a.go(from);
  must(a.m, 'f_open'); a.folded = false;
  const seen = [0, 0, 0, 0], hist = Array(9).fill(0);
  let last = 0, most = 0.0;
  const each = (m) => { const h = head(m); seen[h.who]++; hist[h.sticks - last]++; last = h.sticks; if (h.look > most) most = h.look; };
  const b = a.branch(fresh(mod, W), { held: HELD, folded: !args.includes('--unfolded'), each });
  last = head(b.m).sticks;
  if (ACUITY) must(b.m, 'f_acuity', ...ACUITY);
  const t0 = a.m.X.f_time(), k0 = head(b.m), n0 = a.m.X.f_count(0), host = [0.0, 0.0];
  for (let i = 1; i <= TURNS; i++) {
    const t = i === TURNS ? to : t0 + (((to - t0) * i) / TURNS);
    for (const j of i % 2 ? [0, 1] : [1, 0]) { const u = cpu(); [a, b][j].go(t, i === TURNS); host[j] += cpu() - u; }
  }
  const h = head(b.m), wide = to - t0, beats = h.beats - k0.beats, sticks = h.sticks - k0.sticks, bad = [];
  for (const [who, r] of [['S5f', a], ['the beats', b]]) {
    must(r.m, 'f_open'); open(r.m).forEach((x) => bad.push(`${who}: ${x}`));
    const c = [1, 2, 3, 4].map((i) => Number(r.m.X.f_count(i)));
    if (c.some((x) => x)) bad.push(`${who}: ${c[0]} reads off the sheet, ${c[1]} guards, ${c[2]} failed reads at the medium's pressure, ${c[3]} amounts refused`);
  }
  const o = apart(state(b.m), state(a.m)), sa = shares(view(a.m)), sb = shares(view(b.m)), pc = (x) => `${(100 * x).toFixed(2)}%`;
  console.log(`| ${name}, ${SIDE}, ${t0.toFixed(1)} s, ${wide.toFixed(1)} s | ${(sticks / beats).toFixed(1)} | ${p3(o.rmsT)}, ${p3(o.mostT)} | ${p3(o.rmsR)}, ${p3(o.mostR)} | ${(host[0] / wide).toFixed(3)}, ${(host[1] / wide).toFixed(3)} |`);
  console.log(`  ${beats} beats of ${hist.map((n, m) => (n ? `${m}: ${n}` : '')).filter(Boolean).join(', ')} ticks against S5f's ${a.m.X.f_count(0) - n0}; ${b.folded ? `the box folded ${['not at all', 'along x', 'along y', 'along x and y'][h.fold]}` : 'the box whole'}`);
  console.log(`  the look that led: ${seen.map((n, i) => `${WHO[i]} ${n}`).join(', ')}; the greatest ${p3(most)} of its bar, at ${p3(h.aT)} K, ${p3(h.aR)}, ${p3(h.aP)}`);
  console.log(`  a beat's composite ${((host[1] * 1e9) / (sticks * (SIDE ** 3))).toFixed(1)} ns a tick, S5f's ${((host[0] * 1e9) / (Number(a.m.X.f_count(0) - n0) * (SIDE ** 3))).toFixed(1)}; ice ${pc(sb.ice)} against ${pc(sa.ice)}, steam ${pc(sb.steam)} against ${pc(sa.steam)}; ${o.kinds} of ${SIDE ** 3} composites filled otherwise`);
  bad.forEach((x) => console.log(`  ${x}`));
  return bad.some((x) => /ledger|f_book|f_acc/.test(x)) ? 1 : 0;
}
console.log(`${W.name}; ${HELD ? `${HELD} ticks a beat, held` : 'the kernel\'s own pick'}\n| scene, side, from, for | ticks a beat | K | kg/m3 | host's s a s: S5f, beats |\n|---|---|---|---|---|`);
process.exit(names.reduce((red, n) => row(n) | red, 0));

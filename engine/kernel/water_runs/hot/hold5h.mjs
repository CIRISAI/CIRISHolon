// Line hot (issue #552), task 4: the sheet's function held to the slabs' critical point. The builder is
// examples/sheet5h/ of the referee's crate, sheet5v.rs and fluid5v.rs with one reading more; those two stand byte
// for byte.
//
//   node hold5h.mjs readings [--from FILE] [--critical FILE] [--out DIR]
//       the classical readings of main (s5s_runs/press/readings.json) with three things more, as <out>/readings.json:
//       1. T0, "where a slab goes to one fluid", is the slabs' critical temperature;
//       2. the hot slabs are W2's rows and join the fit: the liquid's density, the steam's push, and their balance;
//       3. `critical`, the slabs' critical temperature, density and pressure with their errors: the builder holds
//          the function's push there to the read one, and its isotherm there to no slope and no curve.
//   node hold5h.mjs table [--main FILE] [--held FILE]
//       every row of the table of COUNTED_RESULTS.md from the two sheets' numbers, the classical column
// The sheet: cargo run --release -p holon-kernel-ref --example sheet5h -- <out>/readings.json --out <out>
// No number of this file is read from water.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), KERNEL = resolve(HERE, '..', '..'), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };

// main's readings, the slabs as read5h.mjs reads them and the critical point by the universal law: the held readings
export function held(from, slabs, c) {
  const out = JSON.parse(JSON.stringify(from));
  out.T0 = c.Tc;
  for (const s of slabs) out.W2.push({ T: s.T, p: [s.walls.mean, s.walls.err], rhoL: [s.rhoL.mean, s.rhoL.err], join: true });
  out.critical = { T: [c.Tc, c.Tc_err], rho: [c.rhoc / 1000.0, c.rhoc_err / 1000.0], p: [c.pc, c.pc_err] };
  return out;
}

// the table of COUNTED_RESULTS.md: its words, the number's name in sheet5v.json, a factor and the digits
export const TABLE = [
  ['the liquid at 280 K and one atmosphere, g/cm³', 'liquid at 280 K and 1 atm: density', 1, 3],
  ['at 300 K', 'liquid at 300 K and 1 atm: density', 1, 3],
  ['at 350 K', 'liquid at 350 K and 1 atm: density', 1, 4],
  ['at 300 K and 600 atm', 'liquid at 300 K and 600 atm: density', 1, 3],
  ['it boils at one atmosphere, K', 'the liquid boils at 1 atm', 1, 1],
  ['its heat of boiling at 300 K, kJ/mol', 'line at 300 K: heat', 1, 2],
  ['the same where it boils at one atmosphere', 'heat of boiling at 1 atm', 1, 2],
  ['its steam at 300 K, kPa', 'line at 300 K: pressure', 1000, 2],
  ['its heat at 300 K, J/kg/K', 'liquid at 300 K and 1 atm: heat at constant pressure', 1, 0],
  ['its expansion at 300 K, 1e-4 a K', 'liquid at 300 K and 1 atm: expansion', 1e4, 1],
  ['its stiffness at 300 K, GPa', 'liquid at 300 K and 1 atm: stiffness', 1, 2],
  ['the critical point, K', 'critical temperature', 1, 1],
  ['its pressure, MPa', 'critical pressure', 1, 1],
  ['its density, g/cm³', 'critical density', 1, 3],
  ['ice melts, K', 'triple temperature', 1, 0],
  ['the heat of melting, kJ/mol', 'heat of melting', 1, 2],
  ['ice where it melts, g/cm³', 'ice at the triple point', 1, 3],
  ["ice's heat, J/kg/K", "ice's heat", 1, 0],
  ["ice's expansion, 1e-4 a K", "ice's expansion", 1e4, 2],
];
const REAL = ['1.000', '0.997', '0.9737', '1.022', '373.1', '43.91', '40.65', '3.54', '4,181', '2.7', '2.22', '647.1', '22.1', '0.322', '273.2', '6.01', '0.917', '1,476', '0.99'];
export function table(main, mine) {
  const pm = (q, f, k) => (q && q.value !== null && q.value !== undefined ? `${(f * q.value).toFixed(k)} ± ${(f * (q.error ?? NaN)).toFixed(k)}` : 'none');
  return TABLE.map(([words, name, f, k], i) => `| ${words} | ${pm(main.numbers[name], f, k)} | ${pm(mine.numbers[name], f, k)} | ${REAL[i]} |`);
}

if (process.argv[1] && resolve(process.argv[1]) === me) {
  const what = argv[0], load = (f) => JSON.parse(fs.readFileSync(resolve(f), 'utf8'));
  if (what === 'readings') {
    const crit = load(flag('--critical', join(HERE, 'critical.json'))), out = resolve(flag('--out', join(HERE, 'held')));
    const r = held(load(flag('--from', join(KERNEL, 's5s_runs', 'press', 'readings.json'))), crit.slabs.filter((s) => s.cells === 5 && s.none === 0), crit.critical);
    fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(join(out, 'readings.json'), `${JSON.stringify(r, null, 1)}\n`);
    console.log(`hold5h: T0 ${r.T0.toFixed(2)} K; ${r.W2.filter((q) => q.join).length} slabs join; critical ${JSON.stringify(r.critical)}; ${join(out, 'readings.json')}`);
  } else if (what === 'table') {
    const main = load(flag('--main', join(KERNEL, 's5s_runs', 'press', 'sheet5v.json'))), mine = load(flag('--held', join(HERE, 'held', 'sheet5v.json')));
    console.log('| | main\'s sheet, classical | held to the slabs\' critical point | real water |\n|---|---|---|---|');
    console.log(table(main, mine).join('\n'));
  } else { console.log('hold5h: readings | table'); process.exit(1); }
}

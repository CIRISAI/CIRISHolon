// The map of two waters solved by the kernel (briefs/PAIR.md, parts 1 and 5): the 65 pairs of the engine's record at
// depth 3, in the order of compare0/served.json, and the 48 geometries its walls were read at, at depth 1, in the
// order of the engine's own list (holon-render/examples/field9_harvest.rs): the tilts by distance and angle, then the
// twists.
// usage: node map4p.mjs [kernel_s4p.wasm] [--out file]
//   Four processes of this file take the pairs one by one, each on a module of its own; every pair starts at p_init.
//   gate4p.mjs holds the file to the record (P6). A refused pair ends the run, and nothing is written.
// It writes map4p.json, one row a line:
//   { "pairs": [ {"node", "donor", "acceptor", "de", "ct", "energies"} x 65 ],
//     "walls": [ {"node", "donor", "acceptor", "exch", "energies"} x 48 ],
//     "q", "module", "passes", "seconds", "processor_seconds" }
//   An f64 is the string "0x" and the 16 hex digits of its bits, and its decimal stands beside it under the same name
//   with its unit behind: donor_bohr, de_hartree, energies_hartree, q_e. donor and acceptor are the places of O, H
//   and H in bohr. energies are E_A, E_B, E_es, E_HL and, for a pair, E_no and E, in hartree, with the nuclei in.
//   de is E - E_A - E_B, ct is E - E_no, exch is E_HL - E_A - E_B - E_es. q is the charge a hydrogen of the module's
//   own water, by e_bent from (1.5, 1.0). module is the module's sha-256, passes the sum over the 113 solves, seconds
//   the time of the whole run, processor_seconds what its processes took of the processors in it.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fork } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me), WORKERS = 4;
const record = (file) => {
  return JSON.parse(readFileSync(join(here, '../../conformance/water_observatory', file), 'utf8'));
};

// ---- what is solved: a row of the record with its depth, its donor and its acceptor
const TURNS = [0, 30, 60, 90, 120, 180];
const WALLS = [['field8/orient_close', '2.5'], ['field7/orient', '2.7'], ['field7/orient', '2.9'],
  ['field7/orient', '3.1'], ['field7/orient', '3.4'], ['field8/orient_twist', '2.7'], ['field8/orient_twist', '3.0'],
  ['field8/orient_twist', '3.4']];
const job = (depth) => (row) => {
  return { node: row.node, depth, donor: row.donor_centers, acceptor: row.acceptor_centers, row };
};
export const jobs = () => ({
  pairs: record('compare0/served.json').rows.map(job(3)),
  walls: WALLS.flatMap(([name, r]) => TURNS.map((t) => record(`${name}_R${r}_t${t}.json`))).map(job(1)),
});

// ---- a pair on a module: its energies and its passes
const O = [8, 16], H = [1, 1];
export function solve(X, { node, depth, donor, acceptor }) {
  X.p_init();
  [donor, acceptor].forEach((water, side) => water.forEach((at, i) => {
    if (X.p_atom(side, ...(i ? H : O), ...at) !== i) throw new Error(`${node}: p_atom refused, code ${X.p_why()}`);
  }));
  if (X.p_solve(depth) !== 1) throw new Error(`${node}: p_solve refused, code ${X.p_why()}`);
  return { energies: Array.from({ length: depth > 1 ? 6 : 4 }, (_, k) => X.p_energy(k)), passes: X.p_passes() };
}
// the charge a hydrogen of the module's own water, in e
export function charge(X) {
  X.e_init();
  if (X.e_bent(...O, ...H, 1.5, 1.0) !== 1) throw new Error(`e_bent refused, code ${X.e_why()}`);
  return X.e_charge();
}
export const load = (path) => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;
export const digest = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

// ---- numbers: an f64 by its bits, and a list of them of any depth
const cell = new DataView(new ArrayBuffer(8));
export const bits = (x) => {
  if (Array.isArray(x)) return x.map(bits);
  cell.setFloat64(0, x);
  return `0x${cell.getBigUint64(0).toString(16).padStart(16, '0')}`;
};
const both = (name, unit, x) => ({ [name]: bits(x), [`${name}_${unit}`]: x });
// the seconds that this process has had of a processor
const used = () => Object.values(process.cpuUsage()).reduce((s, v) => s + v, 0) / 1e6;

// ---- the run
async function main(args) {
  const o = args.indexOf('--out'), out = o < 0 ? join(here, 'map4p.json') : args.splice(o, 2)[1];
  const wasm = args[0] ?? join(here, 'kernel_s4p.wasm'), start = performance.now();
  const { pairs, walls } = jobs(), todo = [...pairs, ...walls], done = [];
  const spent = Array(WORKERS).fill(0);
  let next = 0;
  const q = charge(load(wasm));
  await Promise.all(spent.map((_, w) => new Promise((end, fail) => {
    const worker = fork(me, ['--worker', wasm]);
    const hand = () => (next < todo.length ? worker.send(next++) : worker.disconnect());
    worker.on('message', ({ i, said, seconds, had, ...got }) => {
      if (said) return fail(new Error(said));
      [done[i], spent[w]] = [got, had];
      const [a, b, es, hl, no, e] = got.energies, { node, depth } = todo[i];
      const step = depth > 1 ? `E - E_A - E_B ${(e - a - b).toFixed(9)}, E - E_no ${(e - no).toFixed(9)}`
        : `E_HL - E_A - E_B - E_es ${(hl - a - b - es).toFixed(9)}`;
      console.log(`${node.padEnd(28)}${step} hartree, ${got.passes} passes, ${seconds.toFixed(2)} s`);
      return hand();
    });
    worker.on('exit', (code) => (code ? fail(new Error(`a process ended with ${code}`)) : end()));
    hand();
  })));
  const line = (list, from, steps) => list.map(({ node, donor, acceptor }, i) => {
    const { energies } = done[from + i];
    return JSON.stringify({ node, ...both('donor', 'bohr', donor), ...both('acceptor', 'bohr', acceptor),
      ...steps(energies), ...both('energies', 'hartree', energies) });
  }).join(',\n');
  const passes = done.reduce((s, d) => s + d.passes, 0), seconds = (performance.now() - start) / 1000;
  const processor = spent.reduce((s, v) => s + v, used());
  const taken = ([a, b, , , no, e]) => ({ ...both('de', 'hartree', e - a - b), ...both('ct', 'hartree', e - no) });
  const wall = ([a, b, es, hl]) => both('exch', 'hartree', hl - a - b - es);
  const last = { ...both('q', 'e', q), module: digest(wasm), passes, seconds: +seconds.toFixed(1),
    processor_seconds: +processor.toFixed(1) };
  writeFileSync(out, `{"pairs": [\n${line(pairs, 0, taken)}\n],\n"walls": [\n${line(walls, pairs.length, wall)}\n],\n`
    + `${JSON.stringify(last).slice(1, -1).replaceAll(',"', ', "')}}\n`);
  console.log(`S4p map: ${pairs.length} pairs and ${walls.length} walls, ${passes} passes, ${seconds.toFixed(0)} s `
    + `on ${WORKERS} processes, ${processor.toFixed(0)} s of the processors; q ${q} e; wrote ${out}`);
}

if (process.argv[2] === '--worker') {
  const X = load(process.argv[3]), { pairs, walls } = jobs(), todo = [...pairs, ...walls];
  process.on('message', (i) => {
    const start = performance.now();
    try {
      const got = solve(X, todo[i]);
      process.send({ i, ...got, seconds: (performance.now() - start) / 1000, had: used() });
    } catch (e) {
      process.send({ i, said: `${todo[i].node}: ${e.message}` });
    }
  });
} else if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`S4p map: ${e.message}`); process.exit(1); });
}

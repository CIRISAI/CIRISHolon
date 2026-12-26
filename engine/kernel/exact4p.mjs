// Two waters at one hydrogen bond, their electrons solved together in the kernel: the energies, the four steps from
// two waters alone to the pair, and the time each took (briefs/PAIR.md, part 1).
// usage: node exact4p.mjs                              the bond of the engine's record, oxygens 2.9 angstrom apart
//        node exact4p.mjs F 0 0 0 H 0 0 1.75 + H 0.7 0 5.25 H -0.7 0 5.25
//                                                      any two molecules: a symbol, hydrogen to neon, and its place
//                                                      x y z in bohr, a nucleus after a nucleus, a + between the two
//        --kernel path                                 another build of the module
// Energies are exact in STO-3G and nowhere else (PAIR.md, part 6). Times are this process's own, after a warm start.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), k = args.indexOf('--kernel');
const path = k < 0 ? join(dirname(fileURLToPath(import.meta.url)), 'kernel_s4p.wasm') : args.splice(k, 2)[1];
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;

// S3's ten nuclei, from the module's own table: Z and A of a row of 32 bytes
const NUC3 = 0x1E20000, SYMBOLS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
const table = new DataView(X.memory.buffer), i32 = (at) => table.getInt32(NUC3 + at, true);
const NUCLEI = Object.fromEntries(SYMBOLS.map((s, i) => [s, [i32(64 + 32 * i), i32(68 + 32 * i)]]));
const KJ = 2625.49964; // kJ/mol a hartree
const WHY = { 1: 'the words do not close to such a nucleus', 2: 'no element of the basis',
              3: 'ten nuclei stand in that molecule already',
              4: 'a place that is no number, or a nucleus within 0.01 bohr of another', 5: 'no electron',
              6: 'a molecule past 10 orbitals', 7: 'the functions are not independent',
              8: 'the passes do not settle a state', 9: 'past the pair\'s 14 orbitals or 1,001 strings a spin',
              10: 'an electron without its pair, or a lowest state that is not symmetric' };

// the bond: the first water's hydrogen points at the second's oxygen, whose own two point away
const BOND = 'O 0 0 0 H 0 0 1.94357384 H 1.9300704789 0 -0.2287077129 + '
  + 'O 0 0 5.4802057614 H 1.4529262884 0 6.7711296445 H -1.4529262884 0 6.7711296445';
const read = (words) => {
  const list = [];
  for (let i = 0; i < words.length; i += 4) {
    const place = words.slice(i + 1, i + 4).map(Number);
    if (!NUCLEI[words[i]] || place.length !== 3 || !place.every(Number.isFinite)) {
      const said = words.slice(i, i + 4).join(' ');
      console.log(`no nucleus in "${said}": a symbol of ${SYMBOLS.join(' ')} and three numbers in bohr`);
      process.exit(2);
    }
    list.push([words[i], ...place]);
  }
  return list;
};
const words = args.length ? args : BOND.split(' '), plus = words.indexOf('+');
if (plus < 0) { console.log('two molecules, and a + between them'); process.exit(2); }
const pair = [words.slice(0, plus), words.slice(plus + 1)].map(read);

const stop = (why) => { console.log(`refused, code ${why}: ${WHY[why]}`); process.exit(1); };
// the seconds f takes: the median of its runs in a quarter of a second, or of its one run
const timed = (f) => {
  const all = [];
  for (let spent = 0; spent < 0.25; spent += all.at(-1)) {
    const s = performance.now();
    f();
    all.push((performance.now() - s) / 1000);
  }
  return all.sort((p, q) => p - q)[all.length >> 1];
};
const alone = (molecule) => timed(() => {
  X.e_init();
  for (const [s, ...r] of molecule) if (X.e_atom(...NUCLEI[s], ...r) < 0) stop(X.e_why());
  if (X.e_solve() !== 1) stop(X.e_why());
});
const solve = (depth) => timed(() => { if (X.p_solve(depth) !== 1) stop(X.p_why()); });
const lay = () => {
  X.p_init();
  pair.forEach((m, side) => m.forEach(([s, ...r]) => {
    if (X.p_atom(side, ...NUCLEI[s], ...r) < 0) stop(X.p_why());
  }));
};

// a warm start; then each molecule alone, and the pair at each depth from its beginning
lay();
solve(1);
const [ta, tb] = pair.map(alone), [t1, t2, t3] = [1, 2, 3].map(solve);

const signed = (x) => `${x > 0 ? '+' : ''}${x.toFixed(3)}`;
const took = (s) => (s < 0.0995 ? `${(1000 * s).toFixed(2)} ms` : `${s.toFixed(2)} s`);
const row = (what, energy, step, time, law = '') => {
  const cells = [what.padEnd(40), energy.padStart(16), ...step.map((v) => v.padStart(12)), time.padStart(10)];
  console.log(`${cells.join('')}  ${law}`.trimEnd());
};
pair.forEach((m, side) => {
  const at = m.map(([s, ...r]) => `${s} (${r.join(', ')})`).join(', ');
  console.log(`the ${side ? 'second' : 'first'} molecule, in bohr: ${at}`);
});
const many = (n) => n.toLocaleString('en');
console.log(`together ${X.p_electrons()} electrons, ${many(X.p_strings())} strings a spin, ${many(X.p_dets())} `
  + `determinants; ${X.p_passes()} passes, the last residual ${X.p_resid().toExponential(1)} hartree`);
const [a, b, es, hl, no, e] = [0, 1, 2, 3, 4, 5].map((i) => X.p_energy(i));
const step = (i) => [signed(1000 * X.p_step(i)), signed(KJ * X.p_step(i))], none = ['', ''];
row('', 'hartree', ['mhartree', 'kJ/mol'], 'time', 'the law\'s column');
row('the first molecule alone', a.toFixed(9), none, took(ta));
row('the second molecule alone', b.toFixed(9), none, took(tb));
row('the two alone, added', (a + b).toFixed(9), none, '');
row('the two clouds as they stand', (a + b + es).toFixed(9), step(0), '', 'the field, its time in the next');
row('their product, made antisymmetric', hl.toFixed(9), step(1), took(t1 - ta - tb), 'the walls');
row('each cloud bent to the other', no.toFixed(9), step(2), took(t2 - t1), 'the contacts');
row('an electron let across', e.toFixed(9), step(3), took(t3 - t2), 'the seventh, charge transfer');
row('all four steps', '', [signed(1000 * (e - a - b)), signed(KJ * (e - a - b))], took(t3));

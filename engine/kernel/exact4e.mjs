// Water from its three nuclei, solved in the kernel: every tier's number and the time it took (briefs/EXACT.md).
// usage: node exact4e.mjs                               water: its words, nuclei, electrons, shape and charge
//        node exact4e.mjs O 0 0 0 H 1.5 0 1.2 H ...     any molecule of ten orbitals or fewer: a symbol, hydrogen to
//                                                       neon, and its place x y z in bohr, a nucleus after a nucleus
//        --kernel path                                  another build of the module
// Energies are exact in STO-3G and nowhere else (EXACT.md, part 2). Times are this process's own, after a warm start.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), k = args.indexOf('--kernel');
const path = k < 0 ? join(dirname(fileURLToPath(import.meta.url)), 'kernel_s4e.wasm') : args.splice(k, 2)[1];
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;

// S3's ten nuclei, from the module's own table: Z and A of a row of 32 bytes
const NUC3 = 0x1E20000, SYMBOLS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
const table = new DataView(X.memory.buffer), i32 = (at) => table.getInt32(NUC3 + at, true);
const row = (i) => [i32(64 + 32 * i), i32(68 + 32 * i)];
const NUCLEI = Object.fromEntries(SYMBOLS.map((s, i) => [s, row(i)]));
const DEBYE = 2.541746473, EV = 27.211386246, DEGREES = 180 / Math.PI; // a debye an e bohr, an eV a hartree
const WHY = { 1: 'the words do not close to such a nucleus', 2: 'no element of the basis',
              3: 'ten nuclei stand already',
              4: 'a place that is no number, or a nucleus within 0.01 bohr of another', 5: 'no electron',
              6: 'past the limits: 10 orbitals, 252 strings a spin', 7: 'the functions are not independent',
              8: '200 passes do not settle the state', 9: 'no shape of least energy is found' };

const took = (ms) => {
  if (ms < 0.001) return `${(1e6 * ms).toFixed(0)} ns`;
  return ms < 1 ? `${(1000 * ms).toFixed(1)} us` : `${ms.toFixed(1)} ms`;
};
// what f gives, and the time of one call: the median of nine turns of n calls
const timed = (n, f) => {
  let out;
  const t = Array.from({ length: 9 }, () => {
    const s = performance.now();
    for (let i = 0; i < n; i++) out = f();
    return (performance.now() - s) / n;
  });
  return [out, took(t.sort((a, b) => a - b)[4])];
};
const line = (what, said, time = '') => {
  console.log(`${what.padEnd(26)}${said.padEnd(74)}${time.padStart(9)}`.trimEnd());
};
const lay = (list) => { X.e_init(); for (const a of list) if (X.e_atom(...a) < 0) stop(); };
const stop = () => { console.log(`refused, code ${X.e_why()}: ${WHY[X.e_why()]}`); process.exit(1); };
const solve = () => { if (X.e_solve() !== 1) stop(); return X.e_energy(); };
const dipole = () => [0, 1, 2].map((i) => X.e_dipole(i));
const signed = (x, d) => { const s = x.toFixed(d); return +s === 0 ? (0).toFixed(d) : +s > 0 ? `+${s}` : s; };
const many = (n, one, more = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`;

// the electrons of what stands, and its energy under its atoms one by one
function electrons(list) {
  const [energy, time] = timed(20, solve), mu = dipole();
  const state = [`${X.e_electrons()} in ${many(X.e_orbitals(), 'orbital')}`, many(X.e_dets(), 'determinant'),
    many(X.e_steps(), 'pass', 'passes')];
  const [resid, push] = [X.e_resid(), X.e_repulsion()];
  line('the electrons', state.join(', '), time);
  line('  their energy', `${energy.toFixed(9)} hartree, the nuclei's repulsion of ${push.toFixed(6)} in it`);
  line('  the state\'s residual', `${resid.toExponential(1)} hartree`);
  const debye = (DEBYE * Math.hypot(...mu)).toFixed(4);
  line('  the dipole', `(${mu.map((v) => signed(v, 6)).join(', ')}) e bohr, ${debye} D`);
  const alone = {};
  for (const [z, a] of list) alone[z] ??= (lay([[z, a, 0, 0, 0]]), solve());
  const under = list.reduce((s, [z]) => s + alone[z], 0) - energy;
  if (list.length > 1) line('  under its atoms', `${under.toFixed(6)} hartree, ${(EV * under).toFixed(3)} eV`);
}

if (args.length) {
  const list = [];
  for (let i = 0; i < args.length; i += 4) {
    const nucleus = NUCLEI[args[i]], place = args.slice(i + 1, i + 4).map(Number);
    if (!nucleus || place.length !== 3 || place.some((v) => !Number.isFinite(v))) {
      const said = args.slice(i, i + 4).join(' ');
      console.log(`no nucleus in "${said}": a symbol of ${SYMBOLS.join(' ')} and three numbers in bohr`);
      process.exit(2);
    }
    list.push([...nucleus, ...place]);
  }
  for (const [z, a, ...r] of list) {
    line(SYMBOLS[z - 1], `${many(z, 'proton')}, ${many(a, 'nucleon')}, at (${r.join(', ')}) bohr`);
  }
  lay(list);
  electrons(list);
} else {
  // the walk's words, in sixths of a charge: bits 0 to 2 the colour places, bit 3 the beat
  const [q, tw] = timed(2000, () => [14, 5, 0].map((w) => X.c_word(w)));
  const [up, down, beat] = q.map((v) => signed(v, 0));
  line('the words', `in sixths of a charge, an up ${up}, a down ${down}, an electron ${beat}`, tw);
  for (const [name, s] of [['oxygen', 'O'], ['hydrogen', 'H']]) {
    const [z, a] = NUCLEI[s], [, tn] = timed(2000, () => X.c_nucleus(z, a));
    const what = `charge ${X.c_charge6() / 6} e, mass ${X.c_mass()} u, ${many(X.c_leptons(), 'electron')}`;
    line(name, `${X.c_words()} words in ${many(a, 'closed set')}: ${what}`, tn);
  }
  // the shape, by Newton's steps on the module's own energy
  const { O, H } = NUCLEI;
  const [, ts] = timed(1, () => { X.e_init(); if (X.e_bent(...O, ...H, 1.5, 1.0) !== 1) stop(); });
  const [x, z, charge, solves] = [X.e_arm_x(), X.e_arm_z(), X.e_charge(), X.e_solves()];
  const arm = Math.sqrt(x * x + z * z), angle = 2 * DEGREES * Math.atan2(x, z);
  line('the shape', `the arms from (1.5, 1.0) to (${x.toFixed(9)}, ${z.toFixed(9)}) bohr, ${solves} solves`, ts);
  line('  its last slopes', `${X.e_slope(0).toExponential(1)} and ${X.e_slope(1).toExponential(1)} hartree a bohr`);
  const list = [[...O, 0, 0, 0], [...H, x, 0, z], [...H, -x, 0, z]];
  lay(list);
  electrons(list);
  console.log('what it hands up to the molecule\'s law:');
  line('  the arm', `${arm.toFixed(9)} bohr`);
  const half = `sine ${(x / arm).toFixed(9)}, cosine ${(z / arm).toFixed(9)}`;
  line('  the half angle', `${half}: ${angle.toFixed(3)} degrees between the arms`);
  line('  the charge', `${charge.toFixed(9)} e a hydrogen, ${(-2 * charge).toFixed(9)} e the oxygen`);
  line('the measured molecule', 'an arm of 1.8088 bohr, 104.52 degrees, 1.855 D: the basis owes what is between');
}

// The two kernels of the slope's bound against what they come from. At the whole strength, every bit of HAND-9's two certified
// kernels; below it, the mass against its closed form and the two link vertices against the mass's own differences.
// Plant: the strength as a multiplier of the whole mass in place of its place inside each hop's keep, which the closed form convicts.
// usage: node slope_check.mjs <outdir of build_slope.sh>
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MASS } from '../cone_law.mjs';
const dir = process.argv[2], K = fileURLToPath(new URL('../../../../engine/kernel/', import.meta.url)), OUTE = 0x1F50100;
const open = (p) => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(p)), {}).exports;
const light = (p) => { const X = open(p); X.h5_init(); return X; }, elec = (p) => { const X = open(p); X.l2_init(); if (X.l2_world(0, 0, 0) !== 1) throw new Error('refused'); X.h5e_init(); return X; };
let s = 12345n; const rnd = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(s >> 11n) / 2 ** 53; }, pt = (z) => [0, 1, 2].map(() => (2 * rnd() - 1) * z);
const A = light(`${K}kernel_h9.wasm`), B = light(`${dir}/slope_light.wasm`), C = elec(`${K}kernel_h9e.wasm`), D = elec(`${dir}/slope_electron.wasm`);
const bits = (X, at, n) => [...new BigUint64Array(X.memory.buffer, at, n)].join();
let bad = 0, n = 0; B.h12_lin(1.0); for (const f of [3, 5]) { A.h5_form(f); B.h5_form(f); for (let i = 0; i < 400; i++) { const k = pt(Math.PI), q = [0, 0, 0]; q[i % 3] = 1e-3 * (rnd() - 0.5); for (const X of [A, B]) X.h5_eval_args(i % 4, 0, 1.0, ...q, ...k); n++; if (bits(A, A.h5_out_ptr(), 2) !== bits(B, B.h5_out_ptr(), 2)) bad++; } }
console.log(`light, at the whole strength: ${bad} of ${n} points differ from kernel_h9.wasm in a bit`); let red = bad;
bad = 0; n = 0; D.h12e_lin(1.0); for (const f of [3, 5]) { for (const X of [C, D]) if (X.h5e_form(f) !== 1 || X.h5e_set(1.0, 0) !== 1) throw new Error('refused'); for (let i = 0; i < 300; i++) { const k = pt(0.6); C.h5e_point(...k); D.h5e_point(...k); n++; if (bits(C, OUTE, 3) !== bits(D, OUTE, 3)) bad++; } }
console.log(`the electron, at the whole strength: ${bad} of ${n} points differ from kernel_h9e.wasm in a bit`); red += bad;
// floors, the rounding of a mass of size 5 and of its differences at the step 1e-3: 64 units of the last place, 1e-13; (18/6) of them over the step, 1e-10; (64/3) over its square, 1e-6
const near = (a, b) => Math.min(Math.abs(a - b), Math.abs(a + b)); let plant = 0;
for (const [who, X, mass, m1, m2, z] of [['light', B, (f, k) => B.h12_mass(f, ...k), (f, a, k) => B.h12_mass1(f, a, ...k, 0, 0, 0), (f, a, k) => B.h12_mass2(f, a, ...k, 0, 0, 0), Math.PI], ['the electron', D, (f, k) => D.h5e_mass(...k), (f, a, k) => D.h5e_mass1(a, 0, 0, 0, ...k), (f, a, k) => D.h5e_mass2(a, 0, 0, 0, ...k), 2.4]])
  for (const lam of [0.003, 0.2, 0.55, 0.9]) { if (who === 'light') X.h12_lin(lam); else X.h12e_lin(lam);
    for (const f of [3, 5]) { if (who === 'light') X.h5_form(f); else { X.h5e_form(f); X.h5e_set(1.0, 0); } const M = MASS[`F${f}`]; let e0 = 0, e1 = 0, e2 = 0;
      for (let i = 0; i < 300; i++) { const k = pt(z), a = i % 3, d = 1e-3, at = (x) => M(lam, k.map((v, j) => v + (j === a ? x : 0))), v = mass(f, k);
        e0 = Math.max(e0, Math.abs(v - at(0))); plant = Math.max(plant, Math.abs(lam * M(1, k) - at(0)));
        e1 = Math.max(e1, near(m1(f, a, k), (8 * (at(d / 2) - at(-d / 2)) - (at(d) - at(-d))) / (6 * d))); e2 = Math.max(e2, near(m2(f, a, k), (16 * (at(d / 2) + at(-d / 2) - 2 * at(0)) - (at(d) + at(-d) - 2 * at(0))) / (3 * d * d))); }
      const ok = e0 < 1e-13 && e1 < 1e-10 && e2 < 1e-6; if (!ok) red++; console.log(`${who}, F${f} at ${lam}: the mass ${e0.toExponential(1)}, the first vertex ${e1.toExponential(1)}, the second ${e2.toExponential(1)}: ${ok ? 'green' : 'RED'}`); } }
console.log(`plant, the strength as a multiplier: the mass is off its closed form by ${plant.toExponential(1)}: ${plant > 1e-13 ? 'convicted' : 'MISSED'}`);
console.log(red === 0 && plant > 1e-13 ? 'ALL AS WANTED' : 'NOT AS WANTED');

// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of 01_check_kernel.mjs that imports fdref_places_amend.mjs (bit h + 1 after hop h).
// Item 1: the hop-level Node reference against kernel_relational_simd.wasm at beat ends, random states.
// Two variants of the reference's coefficients: (a) Math.cos / Math.sin; (b) the kernel's own tables ($ROT, $TW).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as R from './fdref_places_amend.mjs';

const K = await R.loadKernel();
console.log('kernel sha256', createHash('sha256').update(readFileSync(R.WASM)).digest('hex'));
const bytesDiffer = (a, b) => { const x = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), y = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); let n = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) n++; return n; };
const rows = []; let worstA = 0, worstB = 0, bytesB = 0, worstInv = 0, cases = 0;
const twists = [[0, 0, 0], [0.3, -0.7, 1.1], [1.9, 0.4, -2.2]];
for (const L of [6, 12, 18]) for (const schedule of [0, 1, 2]) for (const [ti, twist] of twists.entries()) {
  const opt = { schedule, theta: Math.PI / 24, q: -1 / 3, mix: 0.25, twist };
  K.init(L, opt);
  const Pmath = R.makeParams(opt), Pkern = K.params();
  const rnd = R.rng(1000 * L + 10 * schedule + ti);
  const f0 = new Float64Array(12 * L ** 3); for (let i = 0; i < f0.length; i++) f0[i] = rnd() - 0.5;
  const psi = R.normalize(f0);
  for (const beats of [1, 3]) {
    K.init(L, opt);
    const k = K.beat(psi, beats);
    const a = R.beat(psi, L, Pmath, beats), b = R.beat(psi, L, Pkern, beats);
    const dA = R.maxdiff(k, a), dB = R.maxdiff(k, b), nb = bytesDiffer(k, b);
    // the reference's inverse returns the reference's beat
    let back = b; for (let i = 0; i < beats; i++) back = R.beatInv(back, L, Pkern);
    const dInv = R.maxdiff(back, psi);
    worstA = Math.max(worstA, dA); worstB = Math.max(worstB, dB); bytesB += nb; worstInv = Math.max(worstInv, dInv); cases++;
    rows.push({ L, schedule, twist: twist.join(','), beats, 'max|kernel-ref(Math)|': dA.toExponential(2), 'max|kernel-ref(kernel tables)|': dB.toExponential(2), 'bytes differing (tables)': nb, 'ref inverse error': dInv.toExponential(2) });
  }
}
console.table(rows);
console.log(`cases ${cases}; worst |kernel - reference(Math coefficients)| = ${worstA.toExponential(3)}`);
console.log(`worst |kernel - reference(kernel coefficient tables)| = ${worstB.toExponential(3)}; differing bytes over all cases = ${bytesB}`);
console.log(`worst reference inverse round trip = ${worstInv.toExponential(3)}`);
// free walk (theta = 0) too, the regime of the tier runs
let worstF = 0, bytesF = 0;
for (const L of [6, 12, 18]) {
  const opt = { schedule: 1, theta: 0, q: -1 / 3, mix: 0.25, twist: [0.11, 0.07, -0.05] };
  K.init(L, opt); const P = K.params();
  const rnd = R.rng(77 + L); const f0 = new Float64Array(12 * L ** 3); for (let i = 0; i < f0.length; i++) f0[i] = rnd() - 0.5;
  const psi = R.normalize(f0); const k = K.beat(psi, 1), b = R.beat(psi, L, P, 1);
  worstF = Math.max(worstF, R.maxdiff(k, b)); bytesF += bytesDiffer(k, b);
}
console.log(`free walk (theta 0, twist 0.11,0.07,-0.05), L 6,12,18, 1 beat: worst ${worstF.toExponential(3)}, differing bytes ${bytesF}`);

// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of 01b_sanity.mjs that imports fdref_places_amend.mjs (bit h + 1 after hop h).
// Its schedule plant changes with it: in 01b_sanity.mjs the plant 'onebased' reads bit h + 1, which is now the reference itself.
// The copy keeps 'onebased' (it now reads 0) and adds 'oldplaces', which reads bit h: the committed family's places, one sub-step late.
// Sanity of the item-1 check: it is not vacuous.
import * as R from './fdref_places_amend.mjs';
const K = await R.loadKernel();
const L = 12, opt = { schedule: 1, theta: Math.PI / 24, q: -1 / 3, mix: 0.25, twist: [0.3, -0.7, 1.1] };
K.init(L, opt);
const Pm = R.makeParams(opt), Pk = K.params();
console.log('coefficients Math  :', JSON.stringify(Pm));
console.log('coefficients kernel:', JSON.stringify(Pk));
console.log('rot equal bitwise:', Pm.rot.every((v, i) => Object.is(v, Pk.rot[i])), ' tw equal bitwise:', Pm.tw.every((v, i) => Object.is(v, Pk.tw[i])));
const rnd = R.rng(5); const f0 = new Float64Array(12 * L ** 3); for (let i = 0; i < f0.length; i++) f0[i] = rnd() - 0.5;
const psi = R.normalize(f0);
const k = K.beat(psi, 1);
console.log('max|kernel beat - input| =', R.maxdiff(k, psi).toExponential(3), ' (the beat moves the state)');
console.log('max|kernel - ref| =', R.maxdiff(k, R.beat(psi, L, Pk, 1)).toExponential(3));
// plants: a 1-based schedule, a reversed encounter layer order, a swapped twist sign
const P1 = { ...Pk, schedule: 9 }; // not 0,1,2: build by hand below
function beatPlant(f, kind) {
  let g = f;
  for (let h = 0; h < 15; h++) {
    const [axis, w] = R.HOPS[h];
    const tw = kind === 'twist' ? Pk.tw.map((v, i) => i % 2 ? -v : v) : Pk.tw;
    g = R.shift(g, L, axis, w, tw, false);
    const hit = kind === 'onebased' ? ((R.MASK_B >> (h + 1)) & 1) : kind === 'oldplaces' ? ((R.MASK_B >> h) & 1) : R.fdHit(1, h);
    if (hit) { if (kind === 'layers') { const rot = [Pk.rot[3], Pk.rot[4], Pk.rot[5], Pk.rot[0], Pk.rot[1], Pk.rot[2]]; // wrong: copy layer angle on the spin planes
        R.encounter(g, rot, false); } else R.encounter(g, Pk.rot, false); }
  }
  return g;
}
for (const kind of ['none', 'onebased', 'oldplaces', 'layers', 'twist']) console.log(`plant ${kind}: max|kernel - planted ref| = ${R.maxdiff(k, beatPlant(psi, kind)).toExponential(3)}`);
// the kernel's inverse against the reference's forward
console.log('max|kernel inverse(kernel beat) - input| =', R.maxdiff(K.beatInv(k, 1), psi).toExponential(3));
console.log('max|kernel inverse - ref inverse| =', R.maxdiff(K.beatInv(k, 1), R.beatInv(k, L, Pk)).toExponential(3));

// on trial: a lone water's moment by the slope of its energy in a field, with each part of the word
//   the field, the outer sum, the whole sum, and the light by its share; S4b's rigid water, the moment along z
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/';
const I = await import(`${K}scripts4i.mjs`);
const X = I.load(I.KERNEL), F = 2 ** -8;
const WATER = [0, 0, 0, 1.4386685438495574, 0, 1.1252246469366878, -1.4386685438495574, 0, 1.1252246469366878];
const at = (share, f) => {
  X.b_basis(I.INNER); X.b_reach(1);
  I.lay(X, 'e', I.sidesOf(WATER));
  X.b_light(share); X.b_field(0, 0, f, 0, 0, 0);
  if (X.e_solve() !== 1) throw new Error(`refused ${X.e_why()}`);
  return I.levels(X, 1)[0];
};
const mu = (share) => { const [p, m] = [at(share, F), at(share, -F)]; return p.map((e, k) => -(e - m[k]) / (2 * F)); };
const [zero, plus, minus] = I.SHARES.map(mu), light = plus.map((x, k) => (x - minus[k]) * 2);
const pc = (x) => `${(100 * x).toFixed(4)}%`;
console.log(`the moment by the field ${zero[0].toFixed(6)}, with the outer sum ${zero[1].toFixed(6)}, with the whole sum `
  + `${zero[2].toFixed(6)} atomic units`);
console.log(`the inner electrons add ${pc((zero[2] - zero[1]) / zero[0])} of the field's moment; the light adds `
  + `${pc(light[2] / zero[0])} with the whole sum and ${pc(light[0] / zero[0])} on the field alone`);
// two waters far apart hold the product of their moments: each part of the word as a share of the field's product
const f2 = zero[0] * zero[0], inner = ((zero[2] * zero[2]) - (zero[1] * zero[1])) / f2, lit = (2 * zero[2] * light[2]) / f2;
console.log(`the product of two such moments, as a share of the field's: the inner electrons ${inner.toFixed(5)}, the light `
  + `${lit.toFixed(5)}, the word ${(inner + lit).toFixed(5)}`);

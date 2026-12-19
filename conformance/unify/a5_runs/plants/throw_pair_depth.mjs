// The kernel's pair_depth.mjs, unchanged, except that pairBasis throws at A5_PLANT_THROW = "n,S,j" for depth >= j.
import * as real from '../../../../engine/kernel/pair_depth.mjs';
export * from '../../../../engine/kernel/pair_depth.mjs';
const [pn,pS,pj]=(process.env.A5_PLANT_THROW??'').split(',').map(Number);
export function pairBasis(n,S,depth,q) {
  if(n===pn&&S===pS&&depth>=pj) throw new RangeError('pair basis exceeds construction budget (planted throw)');
  return real.pairBasis(n,S,depth,q);
}

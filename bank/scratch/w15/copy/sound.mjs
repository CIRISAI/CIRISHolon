// the forming again with the rest that stands is the module's own record by its bits
import { R, standing, formedAt, sealOf, kindOf } from './form4r.mjs';
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; }, t0 = cpu();
const own = standing(), again = formedAt();
const same = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const head = (m) => Array.from({ length: 648 }, (_, i) => R.recordOf(m).word(i));
console.log(`the module's seal ${sealOf(own)}, formed again ${sealOf(again.m)}: ${sealOf(own) === sealOf(again.m) ? 'the same' : 'ANOTHER'}`);
console.log(`the head's 648 words ${same(head(own), head(again.m)) ? 'by their bits' : 'DIFFER'}; kinds that differ: `
  + `${R.KINDS.filter((k) => !same(kindOf(own, k), kindOf(again.m, k))).join(', ') || 'none'}; ${(cpu() - t0).toFixed(1)} s`);

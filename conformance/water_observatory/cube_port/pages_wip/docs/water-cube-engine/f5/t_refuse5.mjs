import { bootSheet } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { refuse } from '../../../../../../../engine/kernel/refuse5f.mjs';
const ph = bootSheet(SHEET);
const K = new FlowModel(ph, false); const digs = [];
const out = refuse(K, () => { K.booted = true; }, (l, K) => digs.push([l, K.f_digest().toString(16)]));
let badn = 0; for (const o of out) { const [ret, why] = o.want; const okr = String(o.ret) === String(ret) || (Number.isNaN(ret) && Number.isNaN(o.ret)); const okw = o.ret === -2 ? o.why === why : true; if (!okr || !okw) { badn++; console.log('MISS', JSON.stringify(o)); } }
console.log(out.length, 'calls;', K.f_refusals(), 'refusals;', badn, 'misses'); console.log(digs.map((d) => d.join(' ')).join('\n'));
process.exit(0);

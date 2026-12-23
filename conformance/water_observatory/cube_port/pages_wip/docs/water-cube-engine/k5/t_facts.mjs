// Scratch: the sheet's packed bytes and the model's boot products, for the brief's tables.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pack, Phases } from './phases_model.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')), bytes = pack(S);
if (process.argv[3]) writeFileSync(process.argv[3], bytes);
const t0 = performance.now(), M = new Phases(), r = M.boot(bytes), tb = performance.now() - t0;
console.log(`nodes ${M.nn}, elements ${M.ne} (boot returned ${r}), bytes ${bytes.length}, sha256 ${createHash('sha256').update(bytes).digest('hex')}`);
console.log(`boot ${tb.toFixed(0)} ms in this model; lists ${M.list[0].length} and ${M.list[1].length} entries; longest bucket ${Math.max(...Array.from({ length: 4096 }, (_, b) => M.start[0][b + 1] - M.start[0][b]))} and ${Math.max(...Array.from({ length: 4096 }, (_, b) => M.start[1][b + 1] - M.start[1][b]))}`);
console.log(`v ${M.vmin} .. ${M.vmax} m3/kg; u ${M.umin} .. ${M.umax} J/kg; p ${M.pmin} .. ${M.pmax} Pa; h ${M.hmin} .. ${M.hmax} J/kg`);
console.log(`digest ${M.digest()} (0x${BigInt.asUintN(64, M.digest()).toString(16)})`);
const kinds = [0, 0, 0], shapes = [0, 0, 0, 0], byPh = {}; for (let e = 0; e < M.ne; e++) { kinds[M.EK[e]]++; shapes[M.SH[e]]++; if (M.EK[e] === 0) byPh[S.phases[M.EA[e]]] = (byPh[S.phases[M.EA[e]]] || 0) + 1; }
console.log(`kinds: one phase ${kinds[0]}, two ${kinds[1]}, three ${kinds[2]}; shapes: four corners ${shapes[0]}, a and d at one place ${shapes[1]}, b and c at one place ${shapes[2]}, three nodes ${shapes[3]}`);
console.log('one-phase elements by phase: ' + JSON.stringify(byPh)); console.log('rows ' + S.rows.length + ': ' + S.rows[0] + ' .. ' + S.rows[S.rows.length - 1] + ' K; triples ' + JSON.stringify(S.triples));

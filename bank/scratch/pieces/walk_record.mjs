// A short walk under a newly formed record, to see that the kernel walks it: node walk_record.mjs RECORD.bin RULE.json [PS]
// 600 waters in the column (no walls moved), a bath at 300 K, the pass's clock. The last frame's energy under the record, less law 7's, is
// set beside the rule heard on that frame. To walk a record for a reading: write its 25,376 bytes at scripts5s.mjs's SNUM5 and call lay(m, 7).
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { wholeBox } from './form_rule.mjs';
const G = await import(`${L.K}grow5s.mjs`), S = await import(`${L.K}scripts5s.mjs`), mod = new WebAssembly.Module(readFileSync(`${L.K}kernel_s5s.wasm`));
const rec = new Uint8Array(readFileSync(process.argv[2])), rule = JSON.parse(readFileSync(process.argv[3], 'utf8')), ps = Number(process.argv[4] ?? 0.25), PASS = { tau: 0.005, m: 1, j: 1 }, t0 = L.cpu();
const start = (r) => { const m = G.start(mod, 7); if (r) { m.u8.set(r, S.SNUM5); G.lay(m, 7); } G.column(m, 5, 22.9, 0.33 * 22.9); m.clock = PASS; return m; };
const a = start(rec), n = a.X.m_n(); G.bathed(a, 300.0, ps, PASS);
const f = G.frameOf(a), eNew = a.X.m_e_pot() / n, tNew = a.X.m_temp();
// the same places under law 7: the walk's own frame laid in a machine of law 7
const b = start(null); for (let i = 0; i < 9 * n; i++) b.d.setFloat64(S.R5 + (8 * i), f.r[i], true); const e7 = G.passAt(b).X.m_e_pot() / n;
const c = start(rec); for (let i = 0; i < 9 * n; i++) c.d.setFloat64(S.R5 + (8 * i), f.r[i], true); const eAgain = G.passAt(c).X.m_e_pot() / n;
const u = wholeBox([rule], { r: Array.from(f.r), side: f.side });
console.log(`${ps} ps walked under the record: ${n} waters, the bath's ${tNew.toFixed(1)} K, ${eNew.toFixed(4)} kJ/mol a molecule; the last frame laid anew ${eAgain.toFixed(4)}; under law 7 ${e7.toFixed(4)}`);
console.log(`the record less law 7 on that frame ${(eAgain - e7).toFixed(5)} kJ/mol; the rule heard on it ${u.toFixed(5)}; apart ${(eAgain - e7 - u).toExponential(1)}; ${(L.cpu() - t0).toFixed(0)} s of a processor`);

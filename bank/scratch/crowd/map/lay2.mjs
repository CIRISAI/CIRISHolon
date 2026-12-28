// lay the trial's words of the arms on every row of law 7's map, form the law, and put its record into the spread walk's module, on trial
// usage: node lay2.mjs NAME COEF.json|law7 [INNER.json|-] [LAG.json|-]     COEF: [per molecule, pairs, both, own]; law7 lays the words as they stand, for the control
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/';
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), [name, coef, innerFile, lagFile] = process.argv.slice(2), sha = (b) => createHash('sha256').update(b).digest('hex');
const file = M.readRows(K + 'map5a.json'), parts = { pairs: [], thirds: [] };
for (const f of ['w1.json', 'w2.json']) { const t = JSON.parse(readFileSync(D + f)); if (t.rows !== M.boundOf(file)) throw new Error('other rows'); for (const k of ['pairs', 'thirds']) for (const [i, ...v] of t[k]) parts[k][i] = v; }
const c = coef === 'law7' ? null : JSON.parse(readFileSync(coef)), was = { pairs: [], thirds: [] }, now = { pairs: [], thirds: [] }; let held = 0, high = [];
for (const which of ['pairs', 'thirds']) for (let i = 0; i < file.counts[which]; i++) {
  const p = M.rowOf(file, which, i), f = parts[which][i]; was[which].push(p.arms); let v = p.arms;
  if (c && which === 'pairs') { if (Math.abs(f[0] - p.arms) < 1e-3) v = c[1] * f[0]; else { held++; high.push([p.solve + p.limit, f[0], p.arms]); } }
  if (c && which === 'thirds') v = (c[2] * f[0]) + (c[3] * f[1]);
  now[which].push(v);
}
if (c) { high.sort((a, b) => a[0] - b[0]); console.log(held, 'pairs keep their word: their solves from', high[0]?.map((x) => x.toFixed(2)).join(' '), 'to', high.at(-1)?.map((x) => x.toFixed(1)).join(' '), 'the tenth', high[Math.floor(held / 10)]?.map((x) => x.toFixed(2)).join(' ')); M.armed(file, { rows: M.boundOf(file), by: 'a trial', head: { q: file.head.q, bend: file.head.bend }, ...now }); }
// the inner electrons' word and the electrons' lag on every pair; the lag's form is read where a pair's solves stand under 25 kJ/mol, 0 on the wall
if (innerFile && innerFile !== '-') { const t = JSON.parse(readFileSync(innerFile)); if (t.pairs.length !== file.counts.pairs) throw new Error('other pairs'); M.innered(file, { rows: M.boundOf(file), by: t.by, pairs: t.pairs }); }
if (lagFile && lagFile !== '-') { const t = JSON.parse(readFileSync(lagFile)); if (t.rows !== M.boundOf(file)) throw new Error('other rows'); let off = 0; const L = t.pairs.map((q, k) => { const r = M.rowOf(file, 'pairs', k); if (r.solve + r.limit + r.step > 25 || Math.hypot(r.c[9] - r.c[0], r.c[10] - r.c[1], r.c[11] - r.c[2]) * 0.529177210903 > 7.5) { off++; return [0, 0]; } return q; }); M.lagged(file, { rows: M.boundOf(file), by: t.by, pairs: L }); console.log(off, 'pairs of the wall or past 7.5 A have no lag'); }
const law7 = readFileSync(K + 'kernel_s5a.wasm'), m = S.fresh(new WebAssembly.Module(law7)); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
const cost = M.formed(m, file), record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)); console.log('formed', JSON.stringify(cost), 'digest', S.recordOf(m).digest.toString(16), 'the same as law 7:', record.equals(own));
for (const w of ['pairs', 'thirds', 'wide']) console.log(w, 'left a shell', M.leftOf(m, w).shells.map((x) => x.toFixed(3)).join(' '));
const walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0 || walk.indexOf(own, at + 1) >= 0) throw new Error('the record has no one place in the walk\'s module'); const out = Buffer.from(walk); record.copy(out, at);
writeFileSync(`${D}${name}.wasm`, out); writeFileSync(`${D}${name}.record.bin`, record); console.log(name, out.length, 'bytes sha256', sha(out));

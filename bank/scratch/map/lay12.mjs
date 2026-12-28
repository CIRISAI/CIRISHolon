// the final law on trial from the kernel's own words (S4f): node lay11.mjs NAME --line a,b,c [--words words4f.json] [--word PAST.json] [--no-inner] [--no-lag] [--no-kept]
//   a pair's word a * pairs, whole where the pair is kept; a triple's b * both + c * own + the word past second order
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K = T + 'l8/engine/kernel/', D = T + 'crowd/map/';
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), args = process.argv.slice(2), name = args[0], opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; }, has = (k) => args.includes(k), J = (f) => JSON.parse(readFileSync(f)), sha = (b) => createHash('sha256').update(b).digest('hex');
const file = M.readRows(K + 'map5a.json'), rows = M.boundOf(file), w = J(opt('--words', T + 'f46/words4f.json')), [a, b, c] = opt('--line').split(',').map(Number), pw = opt('--word', null), PW = pw ? J(pw) : null;
if (w.rows !== rows || (PW && PW.rows !== rows)) throw new Error('words of other rows');
if (w.pairs.length !== file.counts.pairs || w.both.length !== file.counts.thirds || w.own.length !== file.counts.thirds) throw new Error('counts');
const kept = new Set(w.kept), pairs = w.pairs.map((v, i) => (kept.has(i) ? (has('--no-kept') ? 0 : v) : a * v)), thirds = w.both.map((v, i) => (b * v) + (c * w.own[i]) + (PW ? PW.thirds[i] : 0));
M.armed(file, { rows, by: `on trial: ${a} ${b} ${c}`, head: w.head, pairs, thirds });
if (!has('--no-inner')) { const t = J(D + 'inner5s.json'); M.innered(file, { rows, by: t.by, pairs: t.pairs }); }
if (!has('--no-lag')) { const t = J(D + 'lag5s.json'), L = t.pairs.map((q, k) => { const r = M.rowOf(file, 'pairs', k); return r.solve + r.limit + r.step > 25 || Math.hypot(r.c[9] - r.c[0], r.c[10] - r.c[1], r.c[11] - r.c[2]) * 0.529177210903 > 7.5 ? [0, 0] : q; }); M.lagged(file, { rows, by: t.by, pairs: L }); }
const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
if (PW?.deep) { const v = new DataView(file.rows.thirds.buffer, file.rows.thirds.byteOffset, file.rows.thirds.byteLength); for (const [i, x] of PW.deep) { if (M.rowOf(file, 'thirds', i).deep === null) throw new Error('no deep row ' + i); v.setFloat32((M.BYTES.thirds * i) + (4 * 17), x, true); if (Math.abs(M.rowOf(file, 'thirds', i).deep - x) > 1e-6) throw new Error('place'); } }
M.formed(m, file); const said = [`${name} line ${a} ${b} ${c}${PW ? ` past ${PW.solves} solves` : ''}${has('--no-inner') ? ' no inner' : ''}${has('--no-lag') ? ' no lag' : ''}`]; for (const q of ['pairs', 'thirds']) said.push(`${q} left ${M.leftOf(m, q).shells.map((x) => x.toFixed(3)).join(' ')}`);
const record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)), walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0 || walk.indexOf(own, at + 1) >= 0) throw new Error('the record has no one place in the walk\'s module');
const out = Buffer.from(walk); record.copy(out, at); mkdirSync(D + 'ten', { recursive: true }); writeFileSync(`${D}ten/${name}.wasm`, out); const hd = S.recordOf(m).head; said.push(`C9 ${hd.c9} C6 ${hd.c6}`); console.log(said.join('\n  '), '\n  digest', S.recordOf(m).digest.toString(16), 'sha256', sha(out));

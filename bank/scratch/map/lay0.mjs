// the triples' map of the second-order thirds alone: no words, no wider space, no deep triple, for a check on fresh triples: node lay0.mjs NAME
import { readFileSync, writeFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/';
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), [name] = process.argv.slice(2);
const file = M.readRows(K + 'map5a.json'), rows = M.boundOf(file), z = (n) => Array.from({ length: n }, () => 0.0);
M.armed(file, { rows, by: 'none', head: JSON.parse(readFileSync(D + 'words5s_46.json')).head, pairs: z(file.counts.pairs), thirds: z(file.counts.thirds) });
const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
M.formed(m, file, { streams: ['thirds', 'pairs'] }); const record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
for (const q of ['pairs', 'thirds']) console.log(q, 'left a shell', M.leftOf(m, q).shells.map((x) => x.toFixed(3)).join(' '), JSON.stringify(M.leftOf(m, q)).slice(0, 400));
const walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0 || walk.indexOf(own, at + 1) >= 0) throw new Error('no one place'); const out = Buffer.from(walk); record.copy(out, at); writeFileSync(`${D}${name}.wasm`, out); console.log(name, 'laid');

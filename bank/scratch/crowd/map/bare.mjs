// a law formed on the second-order thirds of a file with no word of the arms, the inner electrons, the lag or past second order: node bare.mjs NAME MAP.json [CUT] (CUT: the first rows alone are kept)
import { readFileSync, writeFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K = T + 'l8/engine/kernel/', D = T + 'crowd/map/', M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), [name, map] = process.argv.slice(2);
const file = M.readRows(map), rows = M.boundOf(file), zero = (n) => new Array(n).fill(0); M.armed(file, { rows, by: 'none', head: file.head, pairs: zero(file.counts.pairs), thirds: zero(file.counts.thirds) });
const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)); M.formed(m, file);
console.log(name, JSON.stringify(file.counts), 'thirds left', M.leftOf(m, 'thirds').shells.map((x) => x.toFixed(4)).join(' '), 'C9', S.recordOf(m).head.c9);
const record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)), walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0) throw new Error('no place'); const out = Buffer.from(walk); record.copy(out, at); writeFileSync(`${D}ten/${name}.wasm`, out);

// S4m's columns of the own pull for triples of law 7's map: node mapcols.mjs OUT EACH FROM   -> OUT.f32 (rows of 2969 + 1195, three a triple) and OUT.json (the places, bohr)
import { writeFileSync, openSync, writeSync, closeSync } from 'node:fs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', L8 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/';
const R = await import(KR + 'scripts4r.mjs'), W = await import(KR + 'scripts4m.mjs'), M = await import(L8 + 'map5a.mjs'), file = M.readRows(L8 + 'map5a.json');
const [out, each, from] = process.argv.slice(2), m = W.opened(KR + 'kernel_s4m.wasm'), n = file.counts.thirds, ids = []; for (let i = Number(from); i < n; i += Number(each)) ids.push(i);
const fd = openSync(out + '.f32', 'w'), places = [];
for (let at = 0; at < ids.length; at += 80) {
  const some = ids.slice(at, at + 80), xs = some.map((i) => Array.from(M.rowOf(file, 'thirds', i).c)), rows = xs.flatMap((x) => [0, 1, 2].map((w) => ({ x: W.first(x, w) })));
  R.layRows(m, rows); const b = new Float32Array(rows.length * 4164); rows.forEach((_, q) => { const c = W.columnsOf(m, q); b.set(c.even, q * 4164); b.set(c.odd, (q * 4164) + 2969); });
  writeSync(fd, new Uint8Array(b.buffer)); xs.forEach((x, k) => places.push({ i: some[k], x }));
}
closeSync(fd); writeFileSync(out + '.json', JSON.stringify(places)); console.log(places.length, 'triples');

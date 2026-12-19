// psl_sections.mjs (SPEC_PARTNER_SPEED_L section 0): the fork's base checks, on the binaries' sections.
//   node psl_sections.mjs base <rebuilt.wasm> <kernel_h8.wasm>   every section other than custom sections byte-equal
//   node psl_sections.mjs fork <fork.wasm> <base.wasm> <pages>   the base's function bodies, data and start/element
//       sections byte-equal; type, function, global and export vectors extend the base's (its entries first, unchanged);
//       the memory section one memory of <pages> pages, min = max
// Exit 0 with one line per check, nonzero at the first failure.
import { readFileSync } from 'node:fs';

function leb(b, o) { let r = 0, s = 0, x; do { x = b[o++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return [r, o]; }
function sections(p) {
  const b = readFileSync(p);
  if (b.readUInt32LE(0) !== 0x6d736100 || b.readUInt32LE(4) !== 1) throw new Error(`${p}: not a wasm module`);
  const m = new Map(); let o = 8;
  while (o < b.length) {
    const id = b[o++]; let n; [n, o] = leb(b, o);
    if (id !== 0) { if (m.has(id)) throw new Error(`${p}: section ${id} twice`); m.set(id, b.subarray(o, o + n)); }
    o += n;
  }
  return m;
}
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function fail(msg) { console.log(`FAIL ${msg}`); process.exit(1); }
const NAMES = { 1: 'type', 2: 'import', 3: 'function', 4: 'table', 5: 'memory', 6: 'global', 7: 'export', 8: 'start', 9: 'element', 10: 'code', 11: 'data', 12: 'datacount' };

const [mode, a, b, pages] = process.argv.slice(2);
if (mode === 'base') {
  const x = sections(a), y = sections(b);
  const ids = [...new Set([...x.keys(), ...y.keys()])].sort((p, q) => p - q);
  for (const id of ids) {
    if (!x.has(id) || !y.has(id) || !eq(x.get(id), y.get(id))) fail(`base: section ${id} (${NAMES[id]}) differs from kernel_h8's`);
    console.log(`base: section ${id} (${NAMES[id]}) ${x.get(id).length} B equal`);
  }
} else if (mode === 'fork') {
  const f = sections(a), s = sections(b);
  for (const id of new Set([...f.keys(), ...s.keys()])) {
    if (![1, 3, 5, 6, 7, 10].includes(id) && (!f.has(id) || !s.has(id) || !eq(f.get(id), s.get(id)))) fail(`fork: section ${id} (${NAMES[id]}) differs`);
  }
  if (s.has(2) || f.has(2)) fail('fork: an import section');
  // vectors that extend: the count grows, the base's entry bytes come first
  for (const id of [1, 3, 6, 7]) {
    const [nf, of] = leb(f.get(id), 0), [ns, os] = leb(s.get(id), 0);
    const bodyS = s.get(id).subarray(os);
    if (!(nf >= ns) || !eq(f.get(id).subarray(of, of + bodyS.length), bodyS)) fail(`fork: section ${id} (${NAMES[id]}) does not extend the base's`);
    console.log(`fork: section ${id} (${NAMES[id]}) ${ns} -> ${nf} entries, the base's ${ns} first and equal`);
  }
  // code: the first n_base bodies byte-equal
  const cf = f.get(10), cs = s.get(10);
  let [nf, of] = leb(cf, 0), [ns, os] = leb(cs, 0);
  for (let i = 0; i < ns; i++) {
    let lf, ls; [lf, of] = leb(cf, of); [ls, os] = leb(cs, os);
    if (lf !== ls || !eq(cf.subarray(of, of + lf), cs.subarray(os, os + ls))) fail(`fork: function body ${i} differs`);
    of += lf; os += ls;
  }
  console.log(`fork: code ${ns} -> ${nf} bodies, the base's ${ns} byte-equal`);
  const mem = f.get(5);
  const want = Number(pages);
  let o = 0, n, flag, mn, mx; [n, o] = leb(mem, o); flag = mem[o++]; [mn, o] = leb(mem, o);
  if (flag === 1) [mx, o] = leb(mem, o);
  if (n !== 1 || flag !== 1 || mn !== want || mx !== want) fail(`fork: memory ${JSON.stringify({ n, flag, mn, mx })}, not ${want} pages min = max`);
  console.log(`fork: memory ${mn} pages, min = max`);
  for (const id of [...s.keys()].filter(id => ![1, 3, 5, 6, 7, 10].includes(id))) console.log(`fork: section ${id} (${NAMES[id]}) equal`);
} else fail('usage');
console.log('OK');

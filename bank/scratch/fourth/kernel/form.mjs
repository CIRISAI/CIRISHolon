// The trial's forming: the law's rows formed again under another answer. Reads the tree's rows, writes a record here.
// usage: node form.mjs MODULE TAG [--c c0,c1,..,cK] [--rs bohr] [--rd bohr] [--bend x,y,z] [--test]
// The record goes to record_TAG.bin with its words in record_TAG.json; pass, forming and double are compared by --test.
import { readFileSync, writeFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', K0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel';
const S = await import(`${T}/scripts5s.mjs`), M = await import(`${T}/map5a.mjs`), U = await import(`${T}/scripts5u.mjs`);
const [wasm, tag, ...args] = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const WU5 = 0x68F0000, KJ = 2625.499639479163, B0 = 0.529177210903;
const words = { c: opt('--c') ? opt('--c').split(',').map(Number) : null, rd: Number(opt('--rd', 0)) };
const m = S.fresh(new WebAssembly.Module(readFileSync(wasm))), { X } = m; m.d ??= new DataView(X.memory.buffer);
export const lay = (m, { c, rd }) => { m.d.setInt32(WU5 + 256, c ? c.length - 1 : 0, true); (c ?? []).forEach((x, k) => m.d.setFloat64(WU5 + 264 + (8 * k), x, true)); m.d.setFloat64(WU5 + 376, rd, true); };
X.m_boot(); X.k_reset(); lay(m, words);
const file = M.readRows(`${T}/map5a.json`);
if (opt('--rs')) file.head.rs = Number(opt('--rs'));
if (opt('--bend')) file.head.bend = opt('--bend').split(',').map(Number);
const cost = M.formed(m, file), all = Object.values(cost).reduce((a, b) => a + b, 0), hash = X.s_hash();
writeFileSync(`${K0}/record_${tag}.bin`, m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES));
const left = Object.fromEntries(['thirds', 'wide', 'pairs'].map((s) => [s, M.leftOf(m, s)])), deep = M.leftOf(m, 'deep');
writeFileSync(`${K0}/record_${tag}.json`, JSON.stringify({ words, rs: file.head.rs, bend: file.head.bend, digest: `0x${BigInt.asUintN(64, hash).toString(16)}`, cost, left, deep }));
const f4 = (v) => v.map((x) => x.toFixed(4)).join(' ');
console.log(`${tag}: the forming ${all.toFixed(1)} s of processor (${Object.entries(cost).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}), digest 0x${BigInt.asUintN(64, hash).toString(16)}, C9 ${deep.c9.toFixed(1)}`);
for (const s of ['thirds', 'pairs']) console.log(`  ${s}: ridge ${left[s].ridge.toExponential(0)}, the folds leave ${f4(left[s].shells)}; of the liquid ${left[s].energy.map((x) => x.toFixed(3)).join(' +- ')} kJ/mol, ${left[s].push.map((x) => x.toFixed(1)).join(' +- ')} MPa`);
if (args.includes('--test')) {
  // the forming's reading of its own rows less the double's, whose parts the shipped gate holds the pass to
  const law = { ...S.lawOf(m), C: null }, K = words.c ? words.c.length - 1 : 2, at = X.s_room();
  const put = (c) => { m.u8.fill(0, at, at + 256); Array.from(c).forEach((x, k) => m.d.setFloat64(at + (8 * k), x, true)); };
  const two = S.fresh(new WebAssembly.Module(readFileSync(wasm))); two.d ??= new DataView(two.X.memory.buffer);
  two.X.m_boot(); two.X.k_reset(); two.u8.set(m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), S.SNUM5); lay(two, { c: null, rd: words.rd });
  two.X.s_law(7, 0, two.X.s_hash()); X.s_law(7, 0, X.s_hash()); lay(m, words); lay(two, { c: null, rd: words.rd });
  let off = [0, 0], size = [0, 0], n = 0;
  const bent = (c, k) => U.answerOf(law, Array.from(c), { rounds: k }).bend;
  for (let i = 5; i < 6000; i += 97) {
    const p = M.rowOf(file, 'pairs', i).c, t = M.rowOf(file, 'thirds', i).c; n++;
    put(p); const a = X.s_two(0); two.u8.set(m.u8.slice(at, at + 256), two.X.s_room()); const b = two.X.s_two(0);
    const want = bent(p, K) - bent(p, 2); off[0] = Math.max(off[0], KJ * Math.abs(a - b - want)); size[0] = Math.max(size[0], KJ * Math.abs(want));
    put(t); const a3 = X.s_three(0); two.u8.set(m.u8.slice(at, at + 256), two.X.s_room()); const b3 = two.X.s_three(0);
    const part = (k) => { const w = [0, 1, 2].map((q) => Array.from(t.slice(9 * q, (9 * q) + 9))); return bent(t, k) - bent([...w[0], ...w[1]], k) - bent([...w[0], ...w[2]], k) - bent([...w[1], ...w[2]], k); };
    const w3 = part(K) - part(2); off[1] = Math.max(off[1], KJ * Math.abs(a3 - b3 - w3)); size[1] = Math.max(size[1], KJ * Math.abs(w3));
  }
  console.log(`  the forming's rounds past the second against the double's on ${n} pairs and ${n} triples: apart ${off.map((x) => x.toExponential(1)).join(' | ')} kJ/mol at most, their size ${size.map((x) => x.toFixed(3)).join(' | ')}`);
}

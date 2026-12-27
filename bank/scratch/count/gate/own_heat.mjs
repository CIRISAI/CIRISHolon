// On trial: the gate's kept walks counted at three thermometers: node own_heat.mjs KERNEL_DIR MODULE HEARD [FROM]
//   as the gate does, T' = T / u_heat(4), T the bath's reading; at the takes' own heat, where the bath's reading is
//   replaced by the mean of the four motions' own heats of speeds (row 0 of the sums), part by part; and the same
//   with one ratio for the whole walk. FROM leaves the first parts out.
import { readFileSync } from 'node:fs';
const [K, wasm, file, FROM = '0'] = process.argv.slice(2), from = Number(FROM);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), UW5 = S.regions(wasm).UW5, kept = JSON.parse(readFileSync(file, 'utf8'));
const KB = 0.0083144626, ACCEL = 100.0;
const m = G7.start(mod, 7); G7.column(m, 2, ...G7.MELT); m.X.u_start(1, -1e5, 1e5);
const { X } = m, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length - 1) / v.length);
const out = [];
for (const [name, w] of Object.entries(kept.walks)) {
  const I = w.moments, rows = [];
  X.u_step(w.fs / 1000);
  const parts = w.parts.slice(from).map((p) => {
    const page = Buffer.from(p.page, 'base64'), named = page.readInt32LE(16), cnt = Number(page.readBigInt64LE(0x1800 + 32));
    const sq = [0, 1, 2, 3].map((q) => page.readDoubleLE(0x1800 + (8 * q)) / (cnt * named));
    const Tq = [(w.mass * sq[0]) / (3 * KB * ACCEL), ...I.map((x, a) => (x * sq[1 + a]) / (KB * ACCEL))];
    return { p, page, takes: ((3 * Tq[0]) + Tq[1] + Tq[2] + Tq[3]) / 6 };
  });
  const ratio = mean(parts.map((q) => q.takes)) / mean(parts.map((q) => q.p.T));
  for (const { p, page, takes } of parts) {
    m.u8.set(page.subarray(8), UW5 + 8);
    X.u_count(p.T); const h = X.u_heat(4), at = (T) => { X.u_count(T); return KB * T * X.u_read(0, 4); };
    rows.push({ T: p.T, takes, h, gate: [p.T / h, at(p.T / h)], own: [takes / h, at(takes / h)], walk: [(p.T * ratio) / h, at((p.T * ratio) / h)] });
  }
  const col = (k, i) => rows.map((r) => r[k][i]);
  const o = { name, n: rows.length, T: mean(rows.map((r) => r.T)), takes: mean(rows.map((r) => r.takes)), ratio };
  for (const k of ['gate', 'own', 'walk']) o[k] = { T: mean(col(k, 0)), a: mean(col(k, 1)), err: sem(col(k, 1)) };
  out.push(o);
  console.log(`${name}: ${o.n} parts; the bath's reading ${o.T.toFixed(2)} K, the takes' own heat ${o.takes.toFixed(2)} K, ${(100 * (ratio - 1)).toFixed(2)}% apart`);
  for (const [k, words] of [['gate', 'the bath\'s reading over u_heat(4), as the gate has it'], ['own', 'the takes\' own heat over u_heat(4), part by part'], ['walk', 'the same with the walk\'s one ratio']]) console.log(`   ${words}: places at ${o[k].T.toFixed(2)} K, the count ${o[k].a.toFixed(4)} ± ${o[k].err.toFixed(4)} kJ/mol`);
}
for (const k of ['gate', 'own', 'walk']) {
  const a = out.map((o) => o[k].a), pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => (a[i] / a[j]) - 1);
  console.log(`${k}: ${a.map((x) => x.toFixed(4)).join(', ')} kJ/mol; the pairs ${pairs.map((x) => `${(100 * x).toFixed(2)}%`).join(', ')}; ${(100 * Math.max(...pairs.map(Math.abs))).toFixed(2)}% apart at the most`);
}

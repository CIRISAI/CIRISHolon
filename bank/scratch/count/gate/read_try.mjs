// On trial: S5n's count and S5c's on the gate's kept walks, both at each part's places' heat: node read_try.mjs KERNEL_DIR MODULE HEARD
import { readFileSync } from 'node:fs';
const [K, wasm, file] = process.argv.slice(2);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), UW5 = S.regions(wasm).UW5, kept = JSON.parse(readFileSync(file, 'utf8')), KB = 0.0083144626;
const m = G7.start(mod, 7); G7.column(m, 2, ...G7.MELT); m.X.u_start(1, -1e5, 1e5);
const { X } = m, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length - 1) / v.length);
const out = [];
for (const [name, w] of Object.entries(kept.walks)) {
  const c = [], n = [], nT = [];
  for (const p of w.parts) {
    m.u8.set(Buffer.from(p.page, 'base64').subarray(8), UW5 + 8);
    X.u_step(w.fs / 1000); X.u_count(p.T); const Tp = p.T / X.u_heat(4); X.u_count(Tp); c.push(KB * Tp * X.u_read(0, 4));
    X.u_step(0.0); X.u_count(Tp); n.push(KB * Tp * X.u_read(0, 4)); X.u_count(p.T); nT.push(KB * p.T * X.u_read(0, 4));
  }
  out.push({ name, c: mean(c), n: mean(n) });
  console.log(`${name}: ${c.length} parts; S5c at the places' heat ${mean(c).toFixed(4)} ± ${sem(c).toFixed(4)}; S5n there ${mean(n).toFixed(4)} ± ${sem(n).toFixed(4)} (${(100 * ((mean(n) / mean(c)) - 1)).toFixed(2)}% over S5c); S5n at the bath's reading ${mean(nT).toFixed(4)}`);
}
const fine = (out[1].c + out[2].c) / 2;
console.log(`the two finer steps' S5c ${fine.toFixed(4)}: S5n at 5 fs stands ${(100 * ((out[0].n / fine) - 1)).toFixed(2)}% from it, S5c at 5 fs ${(100 * ((out[0].c / fine) - 1)).toFixed(2)}%; S5n at 2.5 fs ${(100 * ((out[1].n / fine) - 1)).toFixed(2)}%, at 1.25 fs ${(100 * ((out[2].n / fine) - 1)).toFixed(2)}%`);

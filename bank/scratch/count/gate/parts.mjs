// On trial: every part of the walks that the gate kept, weighed again: node parts.mjs KERNEL_DIR MODULE HEARD
import { readFileSync } from 'node:fs';
const [K, wasm, file] = process.argv.slice(2);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), UW5 = S.regions(wasm).UW5, kept = JSON.parse(readFileSync(file, 'utf8'));
const KB = 0.0083144626, ACCEL = 100.0, E_IN_U = 1822.888486;
const m = G7.start(mod, 7); G7.column(m, 2, ...G7.MELT); m.X.u_start(1, -1e5, 1e5);
const { X } = m, rec = S.REC(X.l_now()), hb = m.d.getFloat64(rec + 40, true) * Math.sqrt(m.d.getFloat64(rec + 32, true) / (ACCEL * E_IN_U));
const fx = (v, k = 4) => v.map((x) => x.toFixed(k)).join(' ');
for (const [name, w] of Object.entries(kept.walks)) {
  const I = w.moments, free = [0, ...I.map((x, a) => (hb * hb * ACCEL / 24) * ((I[(a + 1) % 3] - I[(a + 2) % 3]) ** 2) / (x * I[(a + 1) % 3] * I[(a + 2) % 3]))];
  console.log(`${name}: bath ${w.bath} K, ${w.n} waters, gap ${w.gap}, ${w.steps} steps; moments ${fx(I)}; the free turning's part ${fx(free)} kJ/mol`);
  const tq = [], offs = [], bares = [], owns = [], hq = [];
  w.parts.forEach((p, i) => {
    const page = Buffer.from(p.page, 'base64'), named = page.readInt32LE(16), cnt = Number(page.readBigInt64LE(0x1800 + 32));
    const sq = [0, 1, 2, 3].map((q) => page.readDoubleLE(0x1800 + (8 * q)) / (cnt * named));
    const Tq = [(w.mass * sq[0]) / (3 * KB * ACCEL), ...I.map((x, a) => (x * sq[1 + a]) / (KB * ACCEL))];
    m.u8.set(page.subarray(8), UW5 + 8);
    X.u_count(p.T); const heat = [0, 1, 2, 3, 4].map((q) => X.u_heat(q)), Tp = p.T / heat[4];
    X.u_count(Tp); const kT = KB * Tp, ear = [0, 1, 2, 3].map((q) => kT * X.u_read(5, q)), a = kT * X.u_read(0, 4), e = kT * X.u_read(1, 4), first = kT * X.u_read(3, 4);
    X.u_step(0.0); X.u_count(p.T); const an = KB * p.T * X.u_read(0, 4), r3 = [0, 1, 2, 3].map((q) => KB * p.T * X.u_read(3, q));
    X.u_step(w.fs / 1000);
    let more = '';
    if (p.sq.some((x) => x > 0)) {
      const push = p.sq.map((x, q) => ((hb * hb * ACCEL) / (24 * kT * kT)) * x + free[q]), bare = p.sq.map((x) => ((hb * hb * ACCEL) / (24 * (KB * p.T) ** 2)) * x);
      offs.push(ear.map((x, q) => (x / push[q]) - 1)); bares.push(r3.map((x, q) => (x / bare[q]) - 1));
      // the same with each motion's own heat of speeds, row 0 of the sums, where read 5 has u_heat's times T'
      owns.push(ear.map((x, q) => (((x * Tq[q]) / (heat[q] * Tp)) / push[q]) - 1));
      more = `\n      read 5 ${fx(ear)} | pushes with the free part ${fx(push)} | off % ${fx(ear.map((x, q) => 100 * (x / push[q] - 1)), 2)} | S5n read 3 at T over bare pushes % ${fx(r3.map((x, q) => 100 * (x / bare[q] - 1)), 2)}`;
    }
    tq.push(Tq); hq.push(heat.slice(0, 4).map((x) => x * Tp)); console.log(`  part ${String(i).padStart(2)}: T ${p.T.toFixed(2)} K, by motion ${fx(Tq, 1)} K, heats ${fx(heat)}, T' ${Tp.toFixed(2)} K; a ${a.toFixed(4)} e ${e.toFixed(4)} first ${first.toFixed(4)} kJ/mol; S5n's a at T ${an.toFixed(4)} (${(100 * (a / an - 1)).toFixed(2)}%)${more}`);
  });  const col = (v, q) => v.map((x) => x[q]), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length - 1) / v.length);
  const T = mean(w.parts.map((p) => p.T));
  console.log(`  the whole walk: the bath's reading ${T.toFixed(2)} K; by motion ${[0, 1, 2, 3].map((q) => `${mean(col(tq, q)).toFixed(1)} ± ${sem(col(tq, q)).toFixed(1)}`).join(', ')} K, over the bath's ${[0, 1, 2, 3].map((q) => (mean(col(tq, q)) / T).toFixed(4)).join(', ')}`);
  if (offs.length > 1) console.log(`  read 5 over the pushes, the mean of the parts: ${[0, 1, 2, 3].map((q) => `${(100 * mean(col(offs, q))).toFixed(2)} ± ${(100 * sem(col(offs, q))).toFixed(2)}%`).join(', ')}; S5n's read 3 over the bare pushes: ${[0, 1, 2, 3].map((q) => `${(100 * mean(col(bares, q))).toFixed(2)}%`).join(', ')}`);
  if (owns.length > 1) console.log(`  read 5 with each motion's own heat of speeds, over the pushes: ${[0, 1, 2, 3].map((q) => `${(100 * mean(col(owns, q))).toFixed(2)} ± ${(100 * sem(col(owns, q))).toFixed(2)}%`).join(', ')}; the speeds' heat over u_heat's times T': ${[0, 1, 2, 3].map((q) => `${(100 * ((mean(col(tq, q)) / mean(col(hq, q))) - 1)).toFixed(2)}%`).join(', ')}`);
}

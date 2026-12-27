// On trial: a kept part's sums read directly: the second moment from rows 0 and 1, beside the pushes and read 5.
import { readFileSync } from 'node:fs';
const [file] = process.argv.slice(2), kept = JSON.parse(readFileSync(file, 'utf8')), KB = 0.0083144626, ACCEL = 100.0, HB = 0.0635078;
for (const [name, w] of Object.entries(kept.walks)) {
  const tau = (w.fs / 1000) * w.gap, I = w.moments;
  w.parts.forEach((p, i) => {
    const page = Buffer.from(p.page, 'base64'), named = page.readInt32LE(16), taken = Number(page.readBigInt64LE(24));
    const row = (k) => ({ s: [0, 1, 2, 3].map((q) => page.readDoubleLE(0x1800 + (40 * k) + (8 * q))), n: Number(page.readBigInt64LE(0x1800 + (40 * k) + 32)) });
    const r0 = row(0), r1 = row(1), r2 = row(2), C = (r) => r.s.map((x) => x / (r.n * named));
    const c0 = C(r0), c1 = C(r1), win1 = (1 + Math.cos(Math.PI / 256)) / 2;
    const Tq = [(w.mass * c0[0]) / (3 * KB * ACCEL), ...I.map((x, a) => (x * c0[1 + a]) / (KB * ACCEL))];
    const second = c0.map((x, q) => (2 * (x - (c1[q] * win1))) / (tau * tau));           // <(dv/t)^2>
    const direct = [p.sq[0] * ACCEL * ACCEL / w.mass, ...I.map((x, a) => (p.sq[1 + a] * ACCEL * ACCEL) / x)];   // <F2>/M2 summed over 3; <tau2>/I2
    console.log(`${name} part ${i}: taken ${taken}, named ${named}, counts of rows 0, 1, 2: ${r0.n}, ${r1.n}, ${r2.n}; T ${p.T.toFixed(2)}; by motion ${Tq.map((x) => x.toFixed(1)).join(' ')}`);
    console.log(`   <(dv/t)2> by rows 0 and 1: ${second.map((x) => x.toPrecision(6)).join(' ')}; the pushes over the mass or the moment, squared: ${direct.map((x) => x.toPrecision(6)).join(' ')}; the first over the second less 1: ${second.map((x, q) => `${(100 * ((x / direct[q]) - 1)).toFixed(2)}%`).join(' ')}`);
  });
}

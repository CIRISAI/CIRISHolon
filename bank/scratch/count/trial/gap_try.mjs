// On trial: what the heard shares hold of sin²y, by motion and for the whole, beside rule 1's thermometer.
import { readFileSync } from 'node:fs';
const [file, molecule] = process.argv.slice(2), j = JSON.parse(readFileSync(file, 'utf8')), MOL = JSON.parse(readFileSync(molecule, 'utf8'));
const KB = 0.0083144626, ACCEL = 100.0, rows = j.counted ?? [j.row.counted];
for (const r of rows) {
  const per = r.parts.map((p) => {
    const s = p.s5c, gap = s.squares.gap, sin2 = [0, 1, 2, 3].map((q) => { let a = 0, b = 0; s.shares.forEach((x, k) => { const y = (Math.PI * k) / (2048 * gap); a += x[q] * (Math.sin(y) ** 2); b += x[q]; }); return a / b; });
    const tan = [0, 1, 2, 3].map((q) => { let a = 0, b = 0; s.shares.forEach((x, k) => { const y = (Math.PI * k) / (2048 * gap); a += x[q] * (k ? (y * Math.cos(y)) / Math.sin(y) : 1); b += x[q]; }); return b / a; });
    const sq = s.squares.sums.map((x) => x / (s.squares.count * s.squares.named)), Tq = [(MOL.mass * sq[0]) / (3 * KB * ACCEL), ...MOL.moments.map((x, k) => (x * sq[1 + k]) / (KB * ACCEL))];
    const w = [3 * Tq[0], Tq[1], Tq[2], Tq[3]], all = w.reduce((a, b) => a + b, 0);
    return { t: p.t, sin2, tan, Tq, whole: w.reduce((a, x, q) => a + (x * sin2[q]), 0) / all, even: ((3 * sin2[0]) + sin2[1] + sin2[2] + sin2[3]) / 6, takes: all / 6 };
  });
  const mean = (f) => per.reduce((a, p) => a + f(p), 0) / per.length;
  console.log(`${j.unit} ${r.t.toFixed(1)} K: sin²y by motion ${[0, 1, 2, 3].map((q) => mean((p) => p.sin2[q]).toFixed(4)).join(' ')}; the heats by the shares ${[0, 1, 2, 3].map((q) => mean((p) => p.tan[q]).toFixed(4)).join(' ')}; the takes' heats over t ${[0, 1, 2, 3].map((q) => mean((p) => p.Tq[q] / p.t).toFixed(3)).join(' ')}, their mean ${mean((p) => p.takes / p.t).toFixed(4)}`);
  console.log(`     the whole's sin²y, each motion by its own takes' heat: ${mean((p) => p.whole).toFixed(4)}, a third of it ${(mean((p) => p.whole) / 3).toFixed(4)}; with even heats ${mean((p) => p.even).toFixed(4)}`);
}

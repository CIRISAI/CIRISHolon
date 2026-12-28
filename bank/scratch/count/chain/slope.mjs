// On trial: the liquid's rows of two folders side by side, and the slope of a in density at each temperature
import fs from 'node:fs';
const [A, B] = process.argv.slice(2);
const rows = (dir) => { const out = []; for (const f of fs.readdirSync(`${dir}/press`).filter((x) => /^W1_.*\.json$/.test(x)).sort()) { const j = JSON.parse(fs.readFileSync(`${dir}/press/${f}`, 'utf8')); for (const q of j.counted ?? []) if (q) out.push({ unit: j.unit, t: q.t, rho: q.rho[0], a: q.a[0], da: q.a[1], e: q.e[0], c: q.c[0], f: q.restated?.factor }); } return out; };
const a = rows(A), b = rows(B);
for (const T of [350, 300]) {
  const ia = a.map((q, i) => i).filter((i) => Math.abs(a[i].t - T) < 3 && a[i].rho > 0.9);
  console.log(`${T} K:`);
  for (const i of ia) console.log(`  ${a[i].unit.padEnd(9)} ${a[i].rho.toFixed(4)} g/cm3  a ${a[i].a.toFixed(4)} ± ${a[i].da.toFixed(4)} -> ${b[i].a.toFixed(4)}  less ${(b[i].a - a[i].a).toFixed(4)}  factor a ${b[i].f ? (100 * (b[i].f.a - 1)).toFixed(3) : ''}%  e ${a[i].e.toFixed(3)} -> ${b[i].e.toFixed(3)}  c ${a[i].c.toFixed(4)} -> ${b[i].c.toFixed(4)}`);
  const fit = (rows, idx, key) => { const x = idx.map((i) => rows[i].rho), y = idx.map((i) => rows[i][key]), n = x.length, mx = x.reduce((p, q) => p + q, 0) / n, my = y.reduce((p, q) => p + q, 0) / n; return x.reduce((s, xi, k) => s + ((xi - mx) * (y[k] - my)), 0) / x.reduce((s, xi) => s + ((xi - mx) ** 2), 0); };
  console.log(`  the slope of a in density: ${fit(a, ia, 'a').toFixed(3)} -> ${fit(b, ia, 'a').toFixed(3)} kJ/mol a g/cm3; of e: ${fit(a, ia, 'e').toFixed(3)} -> ${fit(b, ia, 'e').toFixed(3)}`);
}

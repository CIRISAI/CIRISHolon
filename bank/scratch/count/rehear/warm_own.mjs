// On trial: the thermometer's table from the rows heard again: node warm_own.mjs FACTOR.json PASS_WARM.json OUT.json
// A place is every reheard row's own T'/t by S5c's heats, 1/u_heat(4); rows within 6 K of each other are one place,
// their mean. The chain reads the table by lines in t, as it reads rule 1's three places.
import fs from 'node:fs';
const [F, PASS, OUT] = process.argv.slice(2), rows = JSON.parse(fs.readFileSync(F, 'utf8')).rows, w = JSON.parse(fs.readFileSync(PASS, 'utf8'));
const pts = rows.filter((r) => r.of === 'ice' || r.rho >= 0.2).map((r) => ({ t: r.t, c: r.own[0] / r.t, of: r.of, unit: r.unit })).sort((a, b) => a.t - b.t), places = [];
for (const p of pts) {
  const last = places.at(-1);
  if (last && p.t - last.ts[0] < 6.0) { last.ts.push(p.t); last.cs.push(p.c); last.units.push(p.unit); } else places.push({ ts: [p.t], cs: [p.c], units: [p.unit] });
}
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
w.places = places.map((p) => ({ name: `${[...new Set(p.units)].join(', ')} at ${mean(p.ts).toFixed(0)} K, by its own heats`, t: mean(p.ts), c: mean(p.cs), c_err: p.cs.length > 1 ? Math.sqrt(p.cs.reduce((s, x) => s + ((x - mean(p.cs)) ** 2), 0) / (p.cs.length - 1) / p.cs.length) : 0.0003 }));
w.on_trial = 'the places are the reheard rows\' own, by S5c\'s heats';
fs.writeFileSync(OUT, `${JSON.stringify(w)}\n`);
for (const p of w.places) console.log(`${p.t.toFixed(1).padStart(6)} K  c ${p.c.toFixed(4)} ± ${p.c_err.toFixed(4)}  ${p.name}`);

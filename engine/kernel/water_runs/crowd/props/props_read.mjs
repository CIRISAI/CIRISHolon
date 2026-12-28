// What a folder of props5g.mjs's walks reads beside walk5g.mjs's own reading: the pull of a face and what the other law
// holds at the same places. usage: node props_read.mjs DIR [--from ps]
//   A group is NAME_1, NAME_2, ...; an error is over the walks' own means. The product of the push and the thickness
//   does not take the density read, so the pull stands on the potential's slope alone.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2), dir = argv[0], from = argv.includes('--from') ? Number(argv[argv.indexOf('--from') + 1]) : 10;
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => (v.length < 2 ? NaN : Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1))));
const say = (v, k) => `${mean(v).toFixed(k)} ± ${sem(v).toFixed(k)}`;
const groups = new Map();
for (const f of readdirSync(dir).filter((x) => /_\d+\.txt$/.test(x)).sort()) {
  const lines = readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => / ps {2}/.test(l) && Number(l.trim().split(' ')[0]) > from);
  if (!lines.length) continue;
  const get = (re) => lines.map((l) => re.exec(l)).filter(Boolean).map((q) => Number(q[1]));
  const one = { rho: get(/ps {2}(\S+) g\/cm3/), e: get(/g\/cm3 {2}(\S+) kJ\/mol/), pull: get(/pull (\S+) mN\/m/),
    twice: get(/twice the strain (\S+) mN\/m/), other: get(/other (\S+) kJ\/mol/), push: get(/push (\S+) MPa/) };
  const name = f.replace(/_\d+\.txt$/, '');
  if (!groups.has(name)) groups.set(name, []);
  groups.get(name).push(Object.fromEntries(Object.entries(one).map(([k, v]) => [k, v.length ? mean(v) : NaN])));
}
for (const [name, w] of groups) {
  const c = (k) => w.map((x) => x[k]), has = (k) => c(k).every(Number.isFinite);
  console.log(`${name}: ${w.length} walks past ${from} ps: ${say(c('rho'), 4)} g/cm3, ${say(c('e'), 3)} kJ/mol a molecule`
    + `${has('pull') ? `, the pull of a face ${say(c('pull'), 1)} mN/m, at twice the strain ${say(c('twice'), 1)}` : ''}`
    + `${has('push') ? `, the push on the sides ${say(c('push'), 0)} MPa` : ''}`
    + `${has('other') ? `, the other law less its own ${say(c('other'), 4)} kJ/mol a molecule` : ''}`);
}

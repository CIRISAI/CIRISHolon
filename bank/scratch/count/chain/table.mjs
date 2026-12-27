// On trial: the rows of COUNTED_RESULTS.md's table from the chain's 7_read.txt of two or more folders, side by side.
// usage: node table.mjs BASE FOLDER [FOLDER ...]
import fs from 'node:fs';
const ROWS = [
  ['the liquid at 280 K and one atmosphere, g/cm3', 'liquid at 280 K and 1 atm: density', 1],
  ['at 300 K', 'liquid at 300 K and 1 atm: density', 1],
  ['at 350 K', 'liquid at 350 K and 1 atm: density', 1],
  ['at 300 K and 600 atm', 'liquid at 300 K and 600 atm: density', 1],
  ['it boils at one atmosphere, K', 'the liquid boils at 1 atm', 1],
  ['its heat of boiling at 300 K, kJ/mol', 'line at 300 K: heat', 1],
  ['the same where it boils at one atmosphere', 'heat of boiling at 1 atm', 1],
  ['its steam at 300 K, kPa', 'line at 300 K: pressure', 1000],
  ['its heat at 300 K, J/kg/K', 'liquid at 300 K and 1 atm: heat at constant pressure', 1],
  ['its expansion at 300 K, 1e-4 a K', 'liquid at 300 K and 1 atm: expansion', 1e4],
  ['its stiffness at 300 K, GPa', 'liquid at 300 K and 1 atm: stiffness', 1],
  ['the critical point, K', 'critical temperature', 1],
  ['its pressure, MPa', 'critical pressure', 1],
  ['ice melts, K', 'triple temperature', 1],
  ['the heat of melting, kJ/mol', 'heat of melting', 1],
  ['ice where it melts, g/cm3', 'ice at the triple point', 1],
  ['ice\'s heat, 157 to 216 K, J/kg/K', 'ice\'s heat', 1],
  ['ice\'s expansion, 99 to 265 K, 1e-4 a K', 'ice\'s expansion', 1e4],
];
const read = (dir) => {
  const m = new Map();
  for (const l of fs.readFileSync(`${dir}/log/7_read.txt`, 'utf8').split('\n')) {
    const name = l.slice(0, 57).trim(), cols = [l.slice(65, 91), l.slice(91, 117), l.slice(117)].map((c) => { const [x, , dx] = c.trim().split(/\s+/); return [Number(x), dx === undefined ? null : Number(dx)]; });
    if (name) m.set(name, cols);
  }
  return m;
};
const dirs = process.argv.slice(2), sheets = dirs.map(read), fx = (x) => (x === null || Number.isNaN(x) ? 'none' : Number(x.toPrecision(5)).toString());
console.log(`row | classical | ${dirs.map((d) => d.split('/').at(-1)).join(' | ')} | real | ${dirs.slice(1).map((d) => `${d.split('/').at(-1)} less ${dirs[0].split('/').at(-1)}`).join(' | ')}`);
for (const [label, name, k] of ROWS) {
  const c = sheets.map((s) => s.get(name));
  if (c.some((x) => !x)) { console.log(`${label} | not in every sheet`); continue; }
  const cell = ([x, dx]) => `${fx(k * x)}${dx === null ? '' : ` ± ${fx(k * dx)}`}`;
  console.log(`${label} | ${cell(c[0][0])} | ${c.map((x) => cell(x[1])).join(' | ')} | ${fx(k * c[0][2][0])} | ${c.slice(1).map((x) => fx(k * (x[1][0] - c[0][1][0]))).join(' | ')}`);
}
const fd = (s) => { const g = (n) => s.get(n); return { density: 100 * (1 - (g('liquid at 300 K and 1 atm: density')[1][0] / g('liquid at 300 K and 1 atm: density')[0][0])), boil: g('line at 300 K: heat')[0][0] - g('line at 300 K: heat')[1][0], melt: g('triple temperature')[0][0] - g('triple temperature')[1][0] }; };
dirs.forEach((d, i) => { const f = fd(sheets[i]); console.log(`${d.split('/').at(-1)}: the density at 300 K and one atmosphere ${f.density.toFixed(2)}% under the classical one; the heat of boiling at 300 K ${f.boil.toFixed(2)} kJ/mol less; ice melts ${f.melt.toFixed(1)} K lower`); });

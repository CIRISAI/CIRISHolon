// On trial: the rows of COUNTED_RESULTS.md's table as markdown: counted as on main, restated, their difference, and
// more sheets beside them. usage: node md.mjs BASE RESTATED [MORE ...]
import fs from 'node:fs';
const ROWS = [
  ['the liquid at 280 K and one atmosphere, g/cm³', 'liquid at 280 K and 1 atm: density', 1, 3, 4],
  ['at 300 K', 'liquid at 300 K and 1 atm: density', 1, 3, 4],
  ['at 350 K', 'liquid at 350 K and 1 atm: density', 1, 4, 4],
  ['at 300 K and 600 atm', 'liquid at 300 K and 600 atm: density', 1, 3, 4],
  ['it boils at one atmosphere, K', 'the liquid boils at 1 atm', 1, 1, 1],
  ['its heat of boiling at 300 K, kJ/mol', 'line at 300 K: heat', 1, 2, 2],
  ['the same where it boils at one atmosphere', 'heat of boiling at 1 atm', 1, 2, 2],
  ['its steam at 300 K, kPa', 'line at 300 K: pressure', 1000, 2, 2],
  ['its heat at 300 K, J/kg/K', 'liquid at 300 K and 1 atm: heat at constant pressure', 1, 0, 0],
  ['its expansion at 300 K, 1e-4 a K', 'liquid at 300 K and 1 atm: expansion', 1e4, 1, 2],
  ['its stiffness at 300 K, GPa', 'liquid at 300 K and 1 atm: stiffness', 1, 2, 2],
  ['the critical point, K', 'critical temperature', 1, 0, 1],
  ['its pressure, MPa', 'critical pressure', 1, 1, 2],
  ['ice melts, K', 'triple temperature', 1, 0, 1],
  ['the heat of melting, kJ/mol', 'heat of melting', 1, 2, 3],
  ['ice where it melts, g/cm³', 'ice at the triple point', 1, 3, 4],
  ['ice\'s heat, 157 to 216 K, J/kg/K', 'ice\'s heat', 1, 0, 0],
  ['ice\'s expansion, 99 to 265 K, 1e-4 a K', 'ice\'s expansion', 1e4, 2, 3],
];
const read = (dir) => {
  const m = new Map();
  for (const l of fs.readFileSync(`${dir}/log/7_read.txt`, 'utf8').split('\n')) {
    const name = l.slice(0, 57).trim(), cols = [l.slice(65, 91), l.slice(91, 117), l.slice(117)].map((c) => { const [x, , dx] = c.trim().split(/\s+/); return [Number(x), dx === undefined ? null : Number(dx)]; });
    if (name) m.set(name, cols);
  }
  return m;
};
const dirs = process.argv.slice(2), sheets = dirs.map(read);
const num = (x, d) => { const s = Math.abs(x).toFixed(d), [a, b] = s.split('.'); return `${x < 0 && Number(s) !== 0 ? '−' : ''}${a.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${b ? `.${b}` : ''}`; };
const signed = (x, d) => (Number(Math.abs(x).toFixed(d)) === 0 ? num(0, d) : `${x < 0 ? '−' : '+'}${num(Math.abs(x), d)}`);
console.log(`| | counted, as on \`main\` | restated, on trial | the difference |${dirs.slice(2).map((d) => ` ${d.split('/').at(-1)} |`).join('')}`);
console.log(`|---|---|---|---|${dirs.slice(2).map(() => '---|').join('')}`);
for (const [label, name, k, d, dd] of ROWS) {
  const c = sheets.map((s) => s.get(name)[1]), cell = ([x, dx]) => `${num(k * x, d)} ± ${num(k * dx, d)}`;
  console.log(`| ${label} | ${cell(c[0])} | ${cell(c[1])} | ${signed(k * (c[1][0] - c[0][0]), dd)} |${c.slice(2).map((x) => ` ${cell(x)} |`).join('')}`);
}
const g = (s, n, col) => s.get(n)[col];
for (const [i, s] of sheets.entries()) {
  const rho = g(s, 'liquid at 300 K and 1 atm: density', 1), rc = g(s, 'liquid at 300 K and 1 atm: density', 0), h = g(s, 'line at 300 K: heat', 1), hc = g(s, 'line at 300 K: heat', 0), m = g(s, 'triple temperature', 1), mc = g(s, 'triple temperature', 0);
  console.log(`${dirs[i].split('/').at(-1)}: the density at 300 K and one atmosphere ${(100 * (1 - (rho[0] / rc[0]))).toFixed(2)} ± ${(100 * rho[1] / rc[0]).toFixed(2)}% under the classical one; the heat of boiling at 300 K ${(hc[0] - h[0]).toFixed(2)} ± ${h[1].toFixed(2)} kJ/mol less; ice melts ${(mc[0] - m[0]).toFixed(1)} ± ${m[1].toFixed(1)} K lower (each error the counted number's own)`);
}

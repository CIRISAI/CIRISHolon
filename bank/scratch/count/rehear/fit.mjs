// On trial: the factor right over read as smooth functions, with their error. usage: node fit.mjs [--from DIR]
// It reads factor.json (factor.mjs) and writes fit.json. For the fluid and for ice, and for each of a, e, c and
// first, it lays every form of its list by least squares and keeps the one that misses a left-out row by the least:
// a row is one walk at its own heat, and an ice's counts at other temperatures are left out with it. That miss, root
// mean square, is the function's error. The fluid's function is laid from 0.2 g/cm3 up: every thinner row of the
// pass is heard again and takes its own factor. Its error is formed for the fluid under 0.8 g/cm3 and for the liquid
// over it, each from its own left-out rows.
import fs from 'node:fs';
import { lay, left, value, REGION } from './basis.mjs';

const S = '/tmp/claude-0/s/584917408965/scratchpad', W = `${S}/tmp/gap/build/count`, argv = process.argv.slice(2);
const flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const FROM = flag('--from', `${W}/rehear`), { rows } = JSON.parse(fs.readFileSync(`${FROM}/factor.json`, 'utf8'));
const FORMS = {
  fluid: [['1'], ['1', 'r'], ['1', 's'], ['1', 's', 'u'], ['1', 's', 'su'], ['1', 'r', 'ru'], ['1', 's', 'ru'], ['1', 's', 'r', 'ru'], ['1', 's', 'su', 'ru'],
    ['1', 's', 'r', 'u', 'ru'], ['1', 's', 'T', 'r', 'ru'], ['1', 's', 'sT', 'r', 'ru'], ['1', 's', 'su', 'r', 'ru', 'r2'], ['1', 's', 'T', 'r', 'ru', 'ru2'], ['1', 's', 'sT', 'r', 'ru', 'ru2'],
    ['1', 's', 's2', 'r', 'ru'], ['1', 's', 's2', 'r', 'ru', 'ru2'], ['1', 's', 's2', 'sT', 'r', 'ru', 'ru2']],
  ice: [['1'], ['1', 't'], ['1', 't', 'v'], ['1', 't', 't2'], ['1', 't', 't2', 'v'], ['1', 't', 't2', 't3', 'v'], ['1', 't', 't2', 'v', 'tv'], ['1', 't', 'v', 'w'], ['1', 't', 't2', 'v', 'w'],
    ['1', 't', 't2', 't3'], ['1', 't', 't2', 't3', 'v', 'w']],
};
// a point is a row at its own temperature, or an ice's spectrum counted at another one (`also`), which holds the
// walk's temperature as Tw
const points = { fluid: [], ice: [] };
for (const r of rows) {
  const of = r.of === 'ice' ? 'ice' : 'fluid', walk = `${r.unit}/${r.i}`;
  if (of === 'fluid' && r.rho < 0.2) continue;
  points[of].push({ walk, T: r.t, Tw: r.t, r: r.rho, v: r.v, a: r.Fa, e: r.Fe, c: r.Fc, first: r.F1, own: true, name: `${walk} ${r.T} K` });
  for (const x of r.also) points[of].push({ walk, T: x.T, Tw: r.t, r: r.rho, v: r.v, a: x.Fa, e: x.Fe, own: false, name: `${walk} ${r.T} K counted at ${x.T.toFixed(0)} K` });
}
const out = { P: Math.max(...rows.map((r) => r.frees[0])), fluid: {}, ice: {} };
for (const of of ['fluid', 'ice']) {
  if (!points[of].length) continue;
  for (const k of ['a', 'e', 'c', 'first']) {
    const pts = points[of].filter((p) => p[k]), y = pts.map((p) => p[k][0] - 1.0), tried = [];
    for (const terms of FORMS[of]) {
      const miss = left(terms, pts, y, (p) => p.walk), f = lay(terms, pts, y);
      if (!miss || !f) continue;
      const res = Math.sqrt(pts.reduce((s, p, i) => s + ((value(f, p) - y[i]) ** 2), 0.0) / Math.max(1, pts.length - terms.length));
      tried.push({ terms, coef: f.coef, left: miss.rms, most: miss.most, res, each: miss.each });
    }
    tried.sort((a, b) => a.left - b.left);
    const best = tried[0];
    if (!best) { console.log(`${of} ${k}: ${pts.length} points of ${new Set(pts.map((p) => p.walk)).size} walks hold no form`); continue; }
    const by = {};
    if (of === 'fluid') for (const name of ['mid', 'liquid']) { const d = best.each.filter((x, i) => REGION(pts[i].r) === name); if (d.length >= 3) by[name] = Math.sqrt(d.reduce((s2, x) => s2 + (x * x), 0.0) / d.length); }
    out[of][k] = { terms: best.terms, coef: best.coef, err: best.left, err_by: by, most: best.most, res: best.res, points: pts.length, walks: new Set(pts.map((p) => p.walk)).size,
      span: { T: [Math.min(...pts.map((p) => p.T)), Math.max(...pts.map((p) => p.T))], x: of === 'ice' ? [Math.min(...pts.map((p) => p.v)), Math.max(...pts.map((p) => p.v))] : [Math.min(...pts.map((p) => p.r)), Math.max(...pts.map((p) => p.r))] } };
    console.log(`${of} ${k}: ${pts.length} points of ${out[of][k].walks} walks; the form [${best.terms.join(', ')}] misses a left-out row by ${(100 * best.left).toFixed(3)}% (root mean square; ${(100 * best.most).toFixed(3)}% at the most) ${Object.entries(by).map(([n2, x]) => `, ${n2} ${(100 * x).toFixed(3)}%`).join('')} and its own by ${(100 * best.res).toFixed(3)}%`);
    for (const t of tried.slice(1, 6)) console.log(`      [${t.terms.join(', ')}]: ${(100 * t.left).toFixed(3)}% left out, ${(100 * t.res).toFixed(3)}% its own`);
    if (argv.includes('--points')) for (const [i, p] of pts.entries()) console.log(`      ${p.name.padEnd(40)} ${(100 * y[i]).toFixed(3)}%  the function ${(100 * value(best, p)).toFixed(3)}%  off ${(100 * (value(best, p) - y[i])).toFixed(3)}  left out ${(100 * best.each[i]).toFixed(3)}`);
  }
}
fs.writeFileSync(`${FROM}/fit.json`, `${JSON.stringify(out, null, 1)}\n`);
console.log(`-> ${FROM}/fit.json; the free turning's part ${out.P.toFixed(6)} kJ/mol`);

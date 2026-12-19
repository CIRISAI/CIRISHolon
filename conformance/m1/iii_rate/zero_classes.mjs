// III-rate: the zero classes of MOVING-READ-1 read-a at L = 12, from per-mode dumps.
//
// Usage: node zero_classes.mjs NAME=DUMP:PHI [NAME=DUMP:PHI ...] [--qnorm NAME=DUMP:QNORM ...]
//   DUMP: one line per mode off the cone, in the read's mode order: k0 k1 k2 r0 r1 r2 (%.17e), where r_c is the class
//         rate `rates(...).first` of copy class c (the dump the scratch build of moving_read1 writes under MR1_DUMP).
//   PHI:  the floor that build's own g0 printed.
//   QNORM: one line per mode, same order: delta_0 delta_1 delta_2 mean pred, where delta_r = |q|^2 - 1 of the computed
//         period quaternion at the copy q_r = r 4pi/3 (double-double) and pred = -(3/h) mean, h = 2/512 (the scratch
//         probe qnorm writes it). Prints how well the walk's non-unitarity predicts the zero classes.
// DUMP and QNORM may be gzipped (.gz).
// Read class 0 (the record's "class 2 sigma mod 3 = 0"); the zero classes are 1 and 2. A mode passes AS1 (iii) as the
// driver tests it: r0 > 100 phi, |r1|, |r2| <= 100 phi, |r1 - r2| <= 100 phi. Each build is judged at its own bar and
// at the record's bar 100 * 3.543173e-15.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const load = (p) => (p.endsWith('.gz') ? gunzipSync(readFileSync(p)) : readFileSync(p)).toString('utf8');
const RECORD_BAR = 100 * 3.543173e-15;
const argv = process.argv.slice(2);
const qi = argv.indexOf('--qnorm');
const qargs = qi < 0 ? [] : argv.slice(qi + 1);
const runs = (qi < 0 ? argv : argv.slice(0, qi)).map((a) => {
  const [name, rest] = a.split('=');
  const [path, phi] = rest.split(':');
  const rows = load(path).trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number));
  return { name, phi: Number(phi), rows };
});
const fmt = (x) => x.toExponential(3);
const q = (s, p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))];
const pass = (r, bar) => r[3] > bar && Math.abs(r[4]) <= bar && Math.abs(r[5]) <= bar && Math.abs(r[4] - r[5]) <= bar;
console.log('build\tbar\tpass@own\tpass@record\tfail_by_size\tfail_by_diff_only\tmin|z|\tmedian|z|\tp90|z|\tmax|z|\tmean z\tz>0\tin[bar/2,2bar]\tmax|z1-z2|\tGamma1 range');
for (const R of runs) {
  const bar = 100 * R.phi;
  const z = R.rows.flatMap((r) => [r[4], r[5]]);
  const a = z.map(Math.abs).sort((x, y) => x - y);
  const mean = z.reduce((s, x) => s + x, 0) / z.length;
  let bySize = 0, byDiff = 0;
  for (const r of R.rows) if (!pass(r, bar)) { if (Math.abs(r[4]) > bar || Math.abs(r[5]) > bar) bySize++; else byDiff++; }
  const g = R.rows.map((r) => r[3]);
  const dz = Math.max(...R.rows.map((r) => Math.abs(r[4] - r[5])));
  console.log([R.name, fmt(bar), R.rows.filter((r) => pass(r, bar)).length, R.rows.filter((r) => pass(r, RECORD_BAR)).length, bySize, byDiff,
    fmt(a[0]), fmt(q(a, 0.5)), fmt(q(a, 0.9)), fmt(a[a.length - 1]), fmt(mean), z.filter((x) => x > 0).length + '/' + z.length,
    a.filter((x) => x >= bar / 2 && x <= 2 * bar).length, fmt(dz), `[${Math.min(...g).toPrecision(10)}, ${Math.max(...g).toPrecision(10)}]`].join('\t'));
}
// Structure: do the same modes fail on every arithmetic? Correlation of the per-mode zero-class values between builds.
const base = runs[0];
console.log('\nper-mode comparison with ' + base.name + ' (values r1, r2 over all modes)');
console.log('build\tcorr(r)\tmedian|r - r_base|\tmax|r - r_base|\tfailing modes shared with base (at record bar)\tmax|Gamma1 - Gamma1_base|');
const failSet = (R) => new Set(R.rows.map((r, i) => (pass(r, RECORD_BAR) ? -1 : i)).filter((i) => i >= 0));
const fb = failSet(base);
for (const R of runs.slice(1)) {
  const x = base.rows.flatMap((r) => [r[4], r[5]]), y = R.rows.flatMap((r) => [r[4], r[5]]);
  const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const d = x.map((v, i) => Math.abs(v - y[i])).sort((p, s) => p - s);
  const f = failSet(R);
  const shared = [...f].filter((i) => fb.has(i)).length;
  const dg = Math.max(...R.rows.map((r, i) => Math.abs(r[3] - base.rows[i][3])));
  console.log([R.name, (sxy / Math.sqrt(sxx * syy)).toFixed(3), fmt(q(d, 0.5)), fmt(d[d.length - 1]), `${shared} of ${f.size} (base fails ${fb.size})`, fmt(dg)].join('\t'));
}
// Pattern in k for the base build: the failing modes by |k| class and by the number of components equal to each other.
const key = (k) => { const t = k.map((v) => Math.round((v / (2 * Math.PI)) * 12 + 1e-9)); return t; };
console.log('\n' + base.name + ': failing modes at the record bar by pattern of k (in units of 2 pi / 12): sorted |m| triple -> failing / modes');
const pat = new Map();
base.rows.forEach((r, i) => {
  const m = key(r.slice(0, 3)).map((v) => Math.min(((v % 12) + 12) % 12, 12 - (((v % 12) + 12) % 12))).sort((p, s) => p - s).join(',');
  const e = pat.get(m) || [0, 0, 0];
  e[1]++;
  if (fb.has(i)) e[0]++;
  e[2] = Math.max(e[2], Math.abs(r[4]), Math.abs(r[5]));
  pat.set(m, e);
});
const pr = [...pat.entries()].sort((p, s) => s[1][0] / s[1][1] - p[1][0] / p[1][1]);
for (const [m, [f, n, mx]] of pr) console.log(`  (${m})\t${f} / ${n}\tmax |z| ${fmt(mx)}`);

// The walk's non-unitarity against the zero classes: G(h) = G(h/2) = -delta per beat gives rate = -(3/h) delta.
if (qargs.length) console.log('\nzero classes against -(3/h) * mean_r (|q_r|^2 - 1): build, corr, mean |z - pred|, max |z - pred|, mean delta range in eps');
for (const a of qargs) {
  const [name, rest] = a.split('=');
  const [dp, qp] = rest.split(':');
  const d = load(dp).trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number));
  const qn = load(qp).trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number));
  const z = d.map((r) => (r[4] + r[5]) / 2), p = qn.map((r) => r[4]);
  const mz = z.reduce((s, v) => s + v, 0) / z.length, mp = p.reduce((s, v) => s + v, 0) / p.length;
  let sxy = 0, sxx = 0, syy = 0, se = 0, me = 0;
  for (let i = 0; i < z.length; i++) { sxy += (z[i] - mz) * (p[i] - mp); sxx += (z[i] - mz) ** 2; syy += (p[i] - mp) ** 2; const e = Math.abs(z[i] - p[i]); se += e; me = Math.max(me, e); }
  const eps = 2.220446049250313e-16, md = qn.map((r) => r[3] / eps);
  console.log([name, (sxy / Math.sqrt(sxx * syy)).toFixed(4), fmt(se / z.length), fmt(me), `[${Math.min(...md).toFixed(2)}, ${Math.max(...md).toFixed(2)}]`].join('\t'));
}

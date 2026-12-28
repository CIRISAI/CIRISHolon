// The electrons' lag heard on law 7's liquid and ice (briefs/LAG.md, part 6: FG5 and FG6).
// usage: node hear4g.mjs [--reach A]
// The places are walk4g.mjs's frames (s4g_runs/walk_*.json and .f32). The form is run4g.mjs fit's
// (s4g_runs/form.json): a pair's part as a sum over the sites of its two waters. A molecule takes half of each of
// its pairs' parts, the pairs whose oxygens stand under --reach, 7.4 A, the reach of the pairs the form was made
// on, by the nearest image across the box's two sides. The molecules heard are the middle ones by their heights: a
// liquid's middle half, and an ice's from a fifth to four fifths. A walk's number is the mean over its frames and
// its error is that of four blocks of frames. The slope in the logarithm of the density is a line through the
// walks of a kind, and the push is the density in molecules times the slope. s4g_runs/heard.json holds it.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), out = join(here, 's4g_runs');
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const REACH = Number(flag('--reach', 7.4)), SHELLS = [3.4, 5.0, REACH], MOLE = 18.015;
const form = JSON.parse(readFileSync(join(out, 'form.json'), 'utf8'));
const FIT = form.hydrogens.shells;
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
// the two tables of a pair's part, by the oxygens' squares and by the hydrogens', kJ/mol at hydrogen's mass
const KIND = (i, j) => (i % 3 ? 1 : 0) + (j % 3 ? 1 : 0);
const pairOf = (r, a, b, side, f) => {
  let s = 0.0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const p = (9 * a) + (3 * i), q = (9 * b) + (3 * j);
      let x = r[p] - r[q], y = r[p + 1] - r[q + 1];
      x -= side * Math.round(x / side); y -= side * Math.round(y / side);
      const k = KIND(i, j);
      const d = Math.hypot(x, y, r[p + 2] - r[q + 2]);
      s += (f.strengths[k] * Math.exp(-f.rates[k] * (d - 2.0))) + (f.far[k] / d);
    }
  }
  return s;
};
// one frame: kJ/mol a molecule over the heard ones, [the oxygens' squares, the hydrogens'] a shell
const frame = (r, side, ice) => {
  const n = r.length / 9, [lo, hi] = ice ? [0.2, 0.8] : [0.25, 0.75];
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => r[(9 * a) + 2] - r[(9 * b) + 2]);
  const heard = new Set(order.slice(Math.round(lo * n), Math.round(hi * n)));
  const sums = SHELLS.map(() => [0.0, 0.0]), near = FIT.map(() => 0);
  for (const a of heard) {
    for (let b = 0; b < n; b++) {
      if (b === a) continue;
      let x = r[9 * a] - r[9 * b], y = r[(9 * a) + 1] - r[(9 * b) + 1];
      x -= side * Math.round(x / side); y -= side * Math.round(y / side);
      const d = Math.hypot(x, y, r[(9 * a) + 2] - r[(9 * b) + 2]);
      if (d >= REACH) continue;
      const k = SHELLS.findIndex((s) => d < s), s = FIT.findIndex((t) => d < t.to);
      if (s >= 0) near[s] += 1;
      sums[k][0] += 0.5 * pairOf(r, a, b, side, form.oxygens);
      sums[k][1] += 0.5 * pairOf(r, a, b, side, form.hydrogens);
    }
  }
  return { sums: sums.map((s) => s.map((v) => v / heard.size)), near: near.map((v) => v / heard.size) };
};
const walks = readdirSync(out).filter((f) => /^walk_.*\.json$/.test(f)).sort().map((f) => {
  const w = JSON.parse(readFileSync(join(out, f), 'utf8')), raw = readFileSync(join(out, f.replace(/json$/, 'f32')));
  const all = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), per = 9 * w.n;
  const got = w.frames.map((_, q) => frame(all.subarray(q * per, (q + 1) * per), w.side, w.kind === 'ice'));
  // a molecule's lag past its own water's, for hydrogen's mass h: the oxygens' squares stay and the hydrogens' go
  // as 1/h
  const of = (h, shells = SHELLS.map((_, k) => k)) => got.map((g) => shells.reduce((s, k) => s + g.sums[k][0]
    + (g.sums[k][1] / h), 0));
  const cut = (v, b) => Math.floor((b * v.length) / 4);
  const blocks = (v) => [0, 1, 2, 3].map((b) => mean(v.slice(cut(v, b), cut(v, b + 1))));
  const told = (v) => [mean(v), v.length >= 8 ? sem(blocks(v)) : null];
  // the form's doubt: a shell's pairs a molecule, halved, times what the folds leave of the shell's mean (the mean
  // left and the rms over the root of its pairs, together), the shells together; for hydrogen, and half for deuterium
  const near = FIT.map((_, s) => mean(got.map((g) => g.near[s])));
  const doubt = Math.hypot(...FIT.map((s, q) => 0.5 * near[q] * Math.hypot(s.mean, s.rms / Math.sqrt(s.pairs))));
  return { name: f.slice(5, -5), near, doubt, kind: w.kind, frames: w.frames.length,
    rho: told(w.frames.map((x) => x.rho)),
    t: mean(w.frames.map((x) => x.t)), H: told(of(1)), D: told(of(2)),
    shells: SHELLS.map((s, k) => ({ under: s, H: mean(of(1, [k])), D: mean(of(2, [k])) })) };
});
const heard = { what: 'the electrons\' lag past the lone waters\', kJ/mol a molecule, on law 7\'s walked places; '
  + 'the form of form.json, the mean field, aug-cc-pVDZ', reach: REACH, walks, slopes: {} };
for (const w of walks) {
  console.log(`${w.name}: ${w.rho[0].toFixed(4)} g/cm3, ${w.t.toFixed(1)} K, ${w.frames} frames: H `
    + `${w.H[0].toFixed(4)} ± ${(w.H[1] ?? NaN).toFixed(4)}, D ${w.D[0].toFixed(4)} `
    + `± ${(w.D[1] ?? NaN).toFixed(4)} `
    + `kJ/mol a molecule, the form's doubt ${w.doubt.toFixed(4)}; by shells `
    + `${w.shells.map((s) => `under ${s.under} A ${s.H.toFixed(4)}`).join(', ')}`);
}
for (const kind of ['liquid', 'ice']) {
  const set = walks.filter((w) => w.kind === kind);
  if (set.length < 3) continue;
  heard.slopes[kind] = {};
  for (const h of ['H', 'D']) {
    // a line by least squares in ln density; its error from each walk's own error, each moved alone
    const x = set.map((w) => Math.log(w.rho[0])), mx = mean(x), sxx = x.reduce((s, v) => s + ((v - mx) ** 2), 0);
    const slope = set.reduce((s, w, i) => s + ((x[i] - mx) * w[h][0]), 0) / sxx;
    const err = Math.sqrt(set.reduce((s, w, i) => s + ((((x[i] - mx) / sxx) * w[h][1]) ** 2), 0));
    const rho = Math.exp(mx), push = (1000.0 * rho) / MOLE;
    heard.slopes[kind][h] = { slope: [slope, err], at: rho, push: [push * slope, push * err] };
    console.log(`${kind}, ${h}: the slope in ln density ${slope.toFixed(4)} ± ${err.toFixed(4)} kJ/mol, the push `
      + `${(push * slope).toFixed(2)} ± ${(push * err).toFixed(2)} MPa at ${rho.toFixed(4)} g/cm3`);
  }
}
writeFileSync(join(out, 'heard.json'), `${JSON.stringify(heard)}\n`);

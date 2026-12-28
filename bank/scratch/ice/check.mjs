// The one check of the line of machine 9 (briefs/ICE.md, part 5): C1 to C5 on the host's own words.
// usage: node check.mjs [--host FILE]    the host, ice9.mjs beside this file; plants.mjs names a planted one
// A line a test, and a last line with the count. The check forms each thing again in its own arithmetic: a bond, a
// class and a strain are read here from a place's coordinates alone.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), argv = process.argv.slice(2);
const host = resolve(argv.includes('--host') ? argv[argv.indexOf('--host') + 1] : join(here, 'ice9.mjs'));
const I = await import(pathToFileURL(host).href), M = await import(join(K, 'map5s.mjs'));
const { f64 } = await import(join(K, 'scripts4l.mjs'));
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), KJ = 2625.499639479163, BOHR = 0.529177210903;
const lines = (f) => readFileSync(join(K, f), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  .filter((l) => l.why === 0);
const results = [];
const test = (name, what, run) => {
  let bad = [], told = '';
  try { told = run((ok, why) => { if (!ok && bad.length < 3) bad.push(why); }); } catch (e) { bad.push(`${e.message}`); }
  results.push(!bad.length);
  console.log(`${name} ${what}: ${bad.length ? `RED, ${bad.join('; ')}` : `green, ${told}`}`);
};
const file = M.readRows(join(K, 'map5s.json')), { head } = file;
const key = (c) => c.slice(9).map((v) => (Math.round(v * 500) / 500).toFixed(3)).join();
const norm = (x) => M.placed(head, M.packed(head, x).map(Math.fround));
const rowsBy = (which) => new Map(Array.from({ length: file.counts[which] }, (_, i) => M.rowOf(file, which, i))
  .map((p) => [key(p.c), p]));

// ---- C1: the host's words are the map's on the rows whose lines the tree keeps
test('C1', 'the line', (want) => {
  const pairs = rowsBy('pairs'), thirds = rowsBy('thirds');
  let n = 0, worst = [0, 0, 0];
  for (const l of lines('s4h_runs/pairs_liquid.jsonl')) {
    const p = pairs.get(key(norm(l.x))), d = f64(l.narrower.flat());
    if (!p) continue;
    const off = Math.abs((KJ * (I.limitOf(f64(l.said)) - (d[0] + d[1]))) - p.limit);
    n++; worst[0] = Math.max(worst[0], off);
    want(off < 1e-6, `a limit word is ${off} kJ/mol off the map's`);
  }
  const held = new Map(json(join(K, 's4n_runs/held_deep.json')).pairs.map((r) => [key(norm(r.slice(-18))), r[0]]));
  for (const l of lines('s4n_runs/pairs_deep.jsonl')) {
    const k = key(norm(l.x)), p = pairs.get(k);
    if (!p || !held.has(k)) continue;
    const off = Math.abs((KJ * (I.stepOf(f64(l.said)) - held.get(k))) - p.step);
    n++; worst[1] = Math.max(worst[1], off);
    want(off < 1e-6, `a step word is ${off} kJ/mol off the map's`);
  }
  for (const l of lines('s4w_runs/wide_1of1.jsonl')) {
    const p = thirds.get(key(norm(l.c)));
    if (!p || p.wide === null) continue;
    const off = Math.abs((KJ * I.thirdOf(f64(l.said))) - (p.third + p.wide));
    n++; worst[2] = Math.max(worst[2], off);
    want(off < 2e-4, `a triple's limit is ${off} kJ/mol off the map's third with its shift`);
  }
  want(n > 900, `${n} kept lines meet the map`);
  return `${n} kept lines; the limit within ${worst[0].toExponential(1)}, the step ${worst[1].toExponential(1)}, the `
    + `triple ${worst[2].toExponential(1)} kJ/mol`;
});

// ---- the check's own reading of a place, angstrom
const at = (x, w, a) => [0, 1, 2].map((k) => BOHR * x[(9 * w) + (3 * a) + k]);
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const gives = (x, a, b) => Math.min(far(at(x, a, 1), at(x, b, 0)), far(at(x, a, 2), at(x, b, 0))) < 2.4;
const bond = (x, a, b) => far(at(x, a, 0), at(x, b, 0)) < 3.2 && (gives(x, a, b) || gives(x, b, a));
function kindOf(x) {
  // two bonds of under 3.2 angstrom each reach under 6.4
  if (x.length === 18) return bond(x, 0, 1) ? 'bond' : (far(at(x, 0, 0), at(x, 1, 0)) < 6.4 ? 'second' : 'far');
  if (!bond(x, 0, 1) || !bond(x, 0, 2)) return 'no triple';
  return ['none', 'one', 'both'][Number(gives(x, 0, 1)) + Number(gives(x, 0, 2))];
}
const places = json(join(here, 'places.json')), frames = Object.fromEntries(['rest', 'i240', 'l300'].map((n) => [n,
  json(join(here, 'frames', `${n}.json`))]));

// ---- C2: the places are the head's rigid waters, of the kinds that their names say; and so is every candidate
test('C2', 'the places', (want) => {
  const again = I.drawn().file;
  want(JSON.stringify(again) === JSON.stringify(places), 'the host does not draw the places that stand');
  for (const p of places.places) {
    const b = M.packed(head, p.x);
    want(typeof b !== 'string', `${p.id}: ${b}`);
    want(kindOf(p.x) === p.kind, `${p.id} reads as ${kindOf(p.x)}`);
  }
  let n = 0;
  for (const [name, f] of [['rest', frames.rest.frames[0]], ['i240', frames.i240.frames[0]],
    ['l300', frames.l300.frames[0]]]) {
    const all = I.candidates(f, name !== 'l300');
    for (const [kind, lists] of Object.entries(all)) for (const list of lists) {
      const x = I.placeOf(head, f, list), read = kindOf(x);
      n++;
      want(read === kind, `a candidate ${kind} of ${name} reads as ${read}`);
    }
  }
  return `${places.places.length} places and ${n} candidates of three frames read as their kinds`;
});

// ---- C3: a strain scales the oxygens' distances and keeps each water's turning
test('C3', 'the strain', (want) => {
  let n = 0, worst = 0;
  const flat = new Map(places.places.filter((p) => !p.strain).map((p) => [p.id.slice(0, -2), p]));
  for (const p of places.places.filter((q) => q.strain)) {
    const o = flat.get(p.id.slice(0, -2)), f = Math.cbrt(1.0 + (0.02 * p.strain)), waters = p.x.length / 9;
    const made = I.strained(o.x, 0.02 * p.strain);
    want(made.every((v, k) => v === p.x[k]), `${p.id} is not the host's strain of its unstrained place`);
    for (let a = 0; a < waters; a++) {
      for (let b = 0; b < a; b++) {
        const ratio = far(at(p.x, a, 0), at(p.x, b, 0)) / far(at(o.x, a, 0), at(o.x, b, 0));
        worst = Math.max(worst, Math.abs(ratio - f));
        want(Math.abs(ratio - f) < 1e-9, `${p.id}: two oxygens stand ${ratio} apart of the unstrained, for ${f}`);
      }
      for (const h of [1, 2]) for (let k = 0; k < 3; k++) {
        const arm = (x) => x[(9 * a) + (3 * h) + k] - x[(9 * a) + k];
        want(Math.abs(arm(p.x) - arm(o.x)) < 1e-12, `${p.id}: an arm of water ${a + 1} is turned`);
      }
    }
    n++;
  }
  want(n === 360, `${n} strained places stand`);
  return `${n} strained places, the oxygens' distances within ${worst.toExponential(1)} of the factor`;
});

// ---- C4: what a middle molecule of ice at rest meets, counted here from the oxygens and hydrogens alone
test('C4', 'the lattice', (want) => {
  const f = frames.rest.frames[0], n = f.r.length / 9, m = I.meetsOf(f, true), near = Array.from({ length: n }, () => []);
  const img = (d) => d - (f.side * Math.round(d / f.side));
  const sep = (i, a, j, b) => Math.hypot(img(f.r[(9 * i) + (3 * a)] - f.r[(9 * j) + (3 * b)]),
    img(f.r[(9 * i) + (3 * a) + 1] - f.r[(9 * j) + (3 * b) + 1]), f.r[(9 * i) + (3 * a) + 2] - f.r[(9 * j) + (3 * b) + 2]);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j || sep(i, 0, j, 0) >= 3.2) continue;
    const g = Math.min(sep(i, 1, j, 0), sep(i, 2, j, 0)) < 2.4, t = Math.min(sep(j, 1, i, 0), sep(j, 2, i, 0)) < 2.4;
    if (g || t) near[i].push({ j, g });
  }
  const count = { bond: 0, second: 0, both: 0, none: 0, one: 0 };
  let mid = 0;
  for (let i = 120; i < 480; i++) {
    mid++;
    count.bond += near[i].length / 2;
    const second = new Set(near[i].flatMap(({ j }) => near[j].map((k) => k.j)));
    second.delete(i); near[i].forEach(({ j }) => second.delete(j));
    count.second += second.size / 2;
    near[i].forEach((a, p) => near[i].slice(p + 1).forEach((b) => { count[['none', 'one', 'both'][a.g + b.g]]++; }));
  }
  for (const [w, x] of Object.entries(count)) {
    want(x / mid === m[w], `the host counts ${m[w]} of ${w} a molecule, and the check ${x / mid}`);
  }
  const ice = [2, 6, 1, 1, 4];
  ['bond', 'second', 'both', 'none', 'one'].forEach((w, k) => want(m[w] === ice[k], `${w}: ${m[w]}, and ice has `
    + `${ice[k]}`));
  return `${mid} middle molecules meet ${Object.values(m).slice(1).join(', ')}`;
});

// ---- C5: law 7's readings by the host say the map's own rows as the folds leave them
{
  const G = await import(join(K, 'grow5s.mjs')), bad = [], told = [];
  const law = G.opened(new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm')))), { left } = file.json;
  for (const [which, by, draw] of [['pairs', G.pairsBy, 3], ['thirds', G.thirdsBy, 3]]) {
    const rows = Array.from({ length: file.counts[which] }, (_, i) => M.rowOf(file, which, i))
      .filter((p) => p.draw === draw && (which === 'thirds' || M.lineOf(which, p) < 9.74)).slice(0, 1000);
    const e = by(law, rows), shells = M.SHELLS[which].map(() => []);
    rows.forEach((p, i) => {
      const O = (a, b) => BOHR * Math.hypot(...[0, 1, 2].map((x) => p.c[(9 * a) + x] - p.c[(9 * b) + x]));
      const d = which === 'pairs' ? O(0, 1) : [O(0, 1), O(0, 2), O(1, 2)].sort((a, b) => a - b)[1];
      shells[M.SHELLS[which].findIndex((hi) => d < hi)].push(I.lawOf(e[i]) - M.lineOf(which, p));
    });
    const ratios = shells.map((v, s) => (v.length < 8 ? null : Math.sqrt(v.reduce((a, x) => a + (x * x), 0) / v.length)
      / Math.hypot(left[which].shells[s], which === 'thirds' ? left.wide?.shells[s] ?? 0 : 0)));
    ratios.forEach((r, s) => { if (r !== null && !(r < 3.0)) bad.push(`a shell of the ${which} is ${r.toFixed(1)} of `
      + 'what the folds leave out'); });
    told.push(`${rows.length} ${which}, ${ratios.filter((r) => r !== null).map((r) => r.toFixed(2)).join(' ')}`);
  }
  results.push(!bad.length);
  console.log(`C5 the law: ${bad.length ? `RED, ${bad.slice(0, 3).join('; ')}` : `green, the rows' miss over what the `
    + `folds leave out, a shell: ${told.join('; ')}; the bar 3`}`);
}
const green = results.filter(Boolean).length;
console.log(`ice checks: ${green}/${results.length}`);
process.exit(green === results.length ? 0 : 1);

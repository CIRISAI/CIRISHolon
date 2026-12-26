// The two maps of the joined law (briefs/JOINED.md, B10): the molecule's head, the pairs and the triples, from what
// the kernel solves in the wider space, and the pairs of its own that form the far pull.
// usage: node map5j.mjs [--from map4b.json] [--solved dir] [--solver kernel_s4b.wasm] [--limit file] [--arms file]
//          [--out map5j.json] [--wat dir] [--runs dir] [--seed n] [--workers n] [--far n] [--near n] [--cut n]
//        node map5j.mjs --older [--out file] [--wat dir]
//        node map5j.mjs --lay map5j.json [--wat dir]
//   --from    the map that run4b.mjs joins, map4b.json beside this file where none is named: the molecule, the pairs
//             by CCSD(T), the triples by the mean field and by CCSD
//   --solved  a folder of places solved one by one, in the place of map4b.json or beside it: places.json, a list of
//             { i, kind: "p" or "t", src, at: x 18 or x 27, reach }; solved_*.jsonl, a line a solve, { i, why, said,
//             module }, said the energy past the parts' by each method; runs/molecule_1of1.jsonl, run4b.mjs's line of
//             the molecule. A place whose src begins with "far" is a pair of this map's own, so none is drawn. With
//             --short the places that are not solved are left out and told; without it they stop the run
//   --solver  the module that solves a pair, kernel_s4b.wasm beside this file where none is named
//   --far     the pairs at 18 bohr that form C6, 40 where none is named, each less what its two waters gain in each
//             other's functions; --near those from 8 to 15 bohr, 180. A seeded draw lays them, and each solve goes to
//             <runs>/solved.jsonl at once; a run that meets it there does not solve it again
//   --limit   what the space's limit adds to a row, and --arms what the arms answer (choice 7): a file
//             {"pairs": [[hartree, x 18], ...], "thirds": [[hartree, x 27], ...]}, a row found by its coordinates in
//             bohr. A row that no line names has 0.0 there
//   --cut     the pairs' cut in bohr, 10 where none is named
//   --out     the maps' file, map5j.json beside this file where none is named
//   --wat     writes the fragments 9r_map5j.wat and 9u_map5j.wat too, in the folder named
//   --older   the maps of the third water's module in the new head: no seat, no far pull, the cut at 8 bohr
//   --lay     writes the fragments of a file of maps, which grow5j.mjs has grown
// The seat is the length up the bisector whose three charges, with the solved dipole, stand nearest the solved second
// moments. A far charge feels the moments less their mean alone, so those are what the seat is read from.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G5 from './grow5y.mjs';
import * as G from './grow5j.mjs';
import { rebuilt } from './grow5z.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5j.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), KJ = 2625.49963948, DEBYE = 2.541746473;
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x)));

// ---- the head -----------------------------------------------------------------------------------------------------
// moments along x, y, z less their mean
const evened = (v) => v.map((x) => x - mean(v));
// the charge of a hydrogen that gives the dipole with the seat d up the bisector
const chargeAt = (dipole, z, d) => dipole / (2.0 * (z - d));
// the seat: the least sum of squares between the charges' evened moments and the solved ones, by golden sections
export function seatOf({ arm: [x, z], dipole, moments }) {
  const solved = evened(moments), g = (Math.sqrt(5.0) - 1.0) / 2.0;
  const miss = (d) => {
    const q = chargeAt(dipole, z, d), own = evened([2.0 * q * x * x, 0.0, 2.0 * q * ((z * z) - (d * d))]);
    return sum(own.map((v, i) => (v - solved[i]) ** 2));
  };
  let lo = 0.0, hi = 0.9 * z;
  while (hi - lo > 1e-9) {
    const a = hi - (g * (hi - lo)), b = lo + (g * (hi - lo));
    if (miss(a) < miss(b)) hi = b; else lo = a;
  }
  const d = 0.5 * (lo + hi), size = Math.sqrt(sum(solved.map((v) => v * v)));
  return { d, off: Math.sqrt(miss(d)) / size, without: Math.sqrt(miss(0.0)) / size };
}
// the field of two waters of eighteen coordinates by the head's charges, each negative one on its seat, hartree
export function fieldOf({ q, arm, cos, seat }, c) {
  const w = seat / (2.0 * arm * cos), charge = [-2.0 * q, q, q];
  const sites = [0, 9].map((o) => [0, 1, 2].map((a) => [0, 1, 2].map((x) => (a ? c[o + (3 * a) + x]
    : ((1.0 - (2.0 * w)) * c[o + x]) + (w * c[o + 3 + x]) + (w * c[o + 6 + x])))));
  return sum(sites[0].flatMap((a, i) => sites[1].map((b, j) => (charge[i] * charge[j])
    / Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))));
}

// The far pull's strength from pairs at one distance R: C6 and its error, hartree bohr^6. Over all turns of two
// waters what their moments do to each other averages to nothing. So what the head's charges miss of the quadrupole,
// two numbers, and of the octupole, two more, is taken out by least squares, and the level that is left is C6.
const HALF = 0.5;   // bohr, the size of the charges that stand for a moment
const MOMENTS = [[[1, 1, 0], [1, -1, 0], [-2, 0, 0]], [[1, 0, 1], [1, 0, -1], [-2, 0, 0]],
  [[1, 0, 2], [-2, 0, 1], [2, 0, -1], [-1, 0, -2]],
  [[1, 1, 1], [1, -1, 1], [-2, 0, 1], [-1, 1, -1], [-1, -1, -1], [2, 0, -1]]];   // a charge, its x and z in HALF
export function pullOf(head, far, R) {
  const { q, arm, sin, cos, seat } = head, own = [[-2.0 * q, 0.0, seat], [q, arm * sin, arm * cos],
    [q, -arm * sin, arm * cos]];
  const axes = (c) => {
    const [o, a, b] = [0, 3, 6].map((k) => c.slice(k, k + 3));
    const unit = (v) => v.map((x) => x / Math.hypot(...v));
    return { o, x: unit(a.map((v, i) => v - b[i])), z: unit(a.map((v, i) => (0.5 * (v + b[i])) - o[i])) };
  };
  const set = (w, list, h) => list.map(([e, x, z]) => {
    return [e, w.o.map((v, i) => v + (h * ((x * w.x[i]) + (z * w.z[i]))))];
  });
  const pull = (A, B) => sum(A.flatMap(([e, a]) => B.map(([f, b]) => (e * f)
    / Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))));
  const rows = far.map(({ c, e }) => {
    const [a, b] = [axes(c.slice(0, 9)), axes(c.slice(9))];
    const [ca, cb] = [set(a, own, 1.0), set(b, own, 1.0)];
    return { y: (fieldOf(head, c) - e) * (R ** 6), g: [1.0, ...MOMENTS.map((m) => (R ** 6)
      * (pull(ca, set(b, m, HALF)) + pull(set(a, m, HALF), cb)))] };
  });
  const n = far.length, k = n >= 12 ? 1 + MOMENTS.length : 1;
  // (G^T G) v = G^T y and the first column of its inverse, by elimination with the largest pivot
  const M = Array.from({ length: k }, (_, i) => [...Array.from({ length: k }, (__, j) => sum(rows.map((r) => r.g[i]
    * r.g[j]))), sum(rows.map((r) => r.g[i] * r.y)), i === 0 ? 1.0 : 0.0]);
  for (let i = 0; i < k; i++) {
    const at = Array.from({ length: k - i }, (_, j) => i + j).reduce((a, j) => (Math.abs(M[j][i])
      > Math.abs(M[a][i]) ? j : a), i);
    [M[i], M[at]] = [M[at], M[i]];
    for (let j = 0; j < k; j++) if (j !== i) {
      const f = M[j][i] / M[i][i];
      M[j] = M[j].map((v, l) => v - (f * M[i][l]));
    }
  }
  const v = M.map((r, i) => r[k] / r[i]), left = rows.map((r) => r.y - sum(v.map((x, i) => x * r.g[i])));
  return { c6: v[0], error: Math.sqrt((sum(left.map((x) => x * x)) / (n - k)) * (M[0][k + 1] / M[0][0])) };
}

// ---- the parts of choice 7 ----------------------------------------------------------------------------------------
const place = (c) => createHash('sha256').update(JSON.stringify(c)).digest('hex').slice(0, 16);
function partOf(file) {
  const none = { pairs: new Map(), thirds: new Map(), read: { pairs: 0, thirds: 0 } };
  if (!file) return none;
  const j = JSON.parse(readFileSync(file, 'utf8'));
  for (const w of ['pairs', 'thirds']) for (const [e, ...c] of j[w] ?? []) none[w].set(place(c), e);
  return none;
}
const taken = (part, w, c) => {
  const e = part[w].get(place(c));
  if (e !== undefined) part.read[w]++;
  return e ?? 0.0;
};

// ---- the pairs of the map's own -----------------------------------------------------------------------------------
const FAR = 18.0, NEAR = [8.0, 15.0];   // bohr
function drawn({ arm: [x, z] }, { far, near, seed }) {
  const draw = G5.draws(seed), s = { x, z };
  return [...Array.from({ length: far }, () => ({ k: S.AFAR, c: G5.placed(draw, s, FAR) })),
    ...Array.from({ length: near }, () => {
      return { k: S.APART, c: G5.placed(draw, s, NEAR[0] + ((NEAR[1] - NEAR[0]) * draw.u())) };
    })];
}

// ---- the solves ---------------------------------------------------------------------------------------------------
// each reads into { molecule, module, pairs: [{ k, solved, c }], thirds: [{ k, mean, more, flag, c }], names }
function fromMap(path) {
  const j = JSON.parse(readFileSync(path, 'utf8')), { counts } = JSON.parse(readFileSync(join(here, 'map5z.json')));
  // a triple's mean field and CCSD stand beside each other in thirds_by, its row in the triples' map first
  return { molecule: j.molecule, module: j.module, names: Object.keys(counts),
    pairs: j.pairs.map(([k, solved, ...c]) => ({ k, solved, c })),
    thirds: j.thirds.map(([third, k, ...c], i) => {
      return { k, mean: j.thirds_by[i][1], more: third - j.thirds_by[i][1], flag: 1, c };
    }) };
}
const linesOf = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l));
function fromPlaces(dir, short, say) {
  const lone = linesOf(join(dir, 'runs/molecule_1of1.jsonl')).find((l) => l.why === 0);
  const [x, z] = lone.arm.map(L.fromBits);
  const places = JSON.parse(readFileSync(join(dir, 'places.json'), 'utf8')), by = new Map();
  for (const f of readdirSync(dir).filter((n) => /^solved_.*jsonl$/.test(n))) {
    for (const l of linesOf(join(dir, f))) if (l.module === lone.module && l.why === 0) by.set(l.i, l.said);
  }
  const left = places.filter((p) => !by.has(p.i));
  L.need(short || !left.length, `${left.length} of ${places.length} places are not solved; --short leaves them out`);
  if (left.length) say(`${left.length} of ${places.length} places are not solved, and the maps are without them`);
  // each water stands at the molecule's own shape, as it was solved
  const laid = (at) => Array.from({ length: at.length / 9 }, (_, w) => {
    return rebuilt({ x, z }, ...[0, 3, 6].map((o) => at.slice((9 * w) + o, (9 * w) + o + 3)));
  }).flat();
  const done = places.filter((p) => by.has(p.i)).map((p) => ({ ...p, c: laid(p.at), said: by.get(p.i) }));
  const names = [...new Set(done.filter((p) => p.kind === 't').map((p) => p.src))];
  const OO = (c) => Math.hypot(...[0, 1, 2].map((a) => c[a] - c[9 + a]));
  const kindOf = ({ src, c }) => {
    if (!src.startsWith('far')) return S.VISITED;
    return Math.abs(OO(c) - FAR) < 1e-3 ? S.AFAR : S.APART;
  };
  return { molecule: { arm: [x, z], response: lone.response.map(L.fromBits) }, module: lone.module, names,
    pairs: done.filter((p) => p.kind === 'p').map((p) => ({ k: kindOf(p), solved: p.said[3], c: p.c })),
    thirds: done.filter((p) => p.kind === 't').map(({ src, reach, said, c }) => ({ k: names.indexOf(src),
      mean: said[0], more: reach === 2 ? said[2] - said[0] : 0.0, flag: reach === 2 ? 1 : 0, c })) };
}
function gathered(run, say) {
  const all = [];
  if (existsSync(run.from)) all.push(fromMap(run.from));
  if (run.solved) all.push(fromPlaces(resolve(run.solved), run.short, say));
  L.need(all.length, `${run.from} is absent, which run4b.mjs join writes, and --solved names no folder`);
  const [a, b] = all;
  if (!b) return a;
  const same = JSON.stringify([a.molecule.arm, a.molecule.response]) === JSON.stringify([b.molecule.arm,
    b.molecule.response]) && a.module.slice(0, 16) === b.module.slice(0, 16);
  L.need(same, 'map4b.json and the places are of two molecules or of two modules');
  return { ...a, names: [...a.names, ...b.names], pairs: [...a.pairs, ...b.pairs],
    thirds: [...a.thirds, ...b.thirds.map((p) => ({ ...p, k: p.k + a.names.length }))] };
}

// ---- the program --------------------------------------------------------------------------------------------------
async function joined(run, say) {
  const j = gathered(run, say), { arm: [x, z], response } = j.molecule, arm = Math.hypot(x, z);
  const lone = { arm: [x, z], dipole: response[0], moments: response.slice(4, 7) };
  const { d, off, without } = seatOf(lone);
  const q = chargeAt(lone.dipole, z, d);
  const head = { q, bend: response.slice(1, 4), arm, sin: x / arm, cos: z / arm, seat: d, c6: 0.0, cut: run.cut };
  say(`the molecule: arm ${arm.toFixed(4)} bohr, ${((Math.atan2(x, z) * 360.0) / Math.PI).toFixed(2)} degrees, `
    + `${(lone.dipole * DEBYE).toFixed(3)} D; its negative charge on a seat ${d.toFixed(4)} bohr up the bisector, `
    + `${q.toFixed(5)} e a hydrogen`);
  say(`  the three charges leave the second moments ${(100.0 * off).toFixed(1)}% short, and with the charge on the `
    + `oxygen ${(100.0 * without).toFixed(1)}%`);
  const [limit, arms] = [partOf(run.limit), partOf(run.arms)];
  const parts = (w, c) => ({ limit: taken(limit, w, c), arms: taken(arms, w, c) });
  const pairs = j.pairs.map((p) => ({ ...p, ...parts('pairs', p.c) }));
  const thirds = j.thirds.map((p) => ({ ...p, ...parts('thirds', p.c) }));
  // the pairs of this map's own
  let own = [];
  if (!pairs.some((p) => p.k === S.AFAR)) {
    const list = drawn(lone, run), alone = (p) => p.k === S.AFAR;
    const got = await G.solve(list.map((p) => ({ ...p, reach: 3, alone: alone(p) })), run);
    say(`  ${got.say}`);
    own = list.map((p, i) => ({ ...p, solved: got.e[i]?.at(-1) })).filter((p) => p.solved !== undefined)
      .map((p) => ({ ...p, ...parts('pairs', p.c) }));
  }
  const whole = (p) => S.wholeOf('pairs', p), far = [...pairs, ...own].filter((p) => p.k === S.AFAR);
  L.need(far.length > 1, 'no pair at 18 bohr is solved, and C6 is not formed');
  const { c6, error } = pullOf(head, far.map((p) => ({ c: p.c, e: whole(p) })), FAR);
  head.c6 = c6;
  const left = far.map((p) => ((fieldOf(head, p.c) - (c6 / (FAR ** 6))) - whole(p)) * KJ);
  say(`  C6 is ${c6.toFixed(2)} hartree bohr^6 by ${far.length} pairs at ${FAR} bohr, ${error.toFixed(2)} its error; `
    + `the charges and the pull read them within ${rms(left).toFixed(5)} kJ/mol rms`);
  for (const [name, part] of [['the space\'s limit', limit], ['the arms', arms]]) {
    say(`  ${name}: ${part.read.pairs} pairs and ${part.read.thirds} triples hold its part`);
  }
  return { source: 1, by: `kernel_s4b.wasm, sha-256 ${j.module.slice(0, 16)}, aug-cc-pVDZ`, head,
    molecule: { dipole: lone.dipole, moments: lone.moments }, names: { pairs: S.PAIR_KINDS, thirds: j.names },
    pairs: [...pairs, ...own], thirds };
}
async function main(args) {
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const number = (f, or) => (args.includes(f) ? Number(after(f)) : or), beside = (f) => join(here, f);
  const run = { from: resolve(after('--from', beside('map4b.json'))), solved: after('--solved'),
    short: args.includes('--short'), limit: after('--limit'), arms: after('--arms'),
    solver: resolve(after('--solver', beside('kernel_s4b.wasm'))),
    dir: resolve(after('--runs', beside('s5j_runs/out'))), far: number('--far', 40), near: number('--near', 180),
    seed: number('--seed', 18), workers: number('--workers', 1), cut: number('--cut', 10.0) };
  const say = (s) => console.log(s), lay = after('--lay'), wat = after('--wat');
  let map;
  if (lay) map = S.readMaps(resolve(lay));
  else {
    if (args.includes('--older')) map = S.olderMaps();
    else { mkdirSync(run.dir, { recursive: true }); map = await joined(run, say); }
    const to = resolve(after('--out', beside('map5j.json')));
    S.writeMaps(to, map);
    say(`${map.pairs.length} pairs and ${map.thirds.length} triples are in ${basename(to)}`);
  }
  if (wat) {
    for (const [name, text] of S.fragments(map)) writeFileSync(join(resolve(wat), name), text);
    say('the fragments 9r_map5j.wat and 9u_map5j.wat are written');
  }
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`map5j: ${e.message ?? e}`); process.exit(1); });
}

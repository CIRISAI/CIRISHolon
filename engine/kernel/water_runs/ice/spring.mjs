// The turning's spring (briefs/ICE.md, part 8): a water of ice at rest turned about its own axes and moved along
// them, its four bonded neighbours standing still, solved fresh and read by law 7.
// usage: node spring.mjs draw     spring.json: five central waters, each at rest and at 18 moved places, and for
//                                 each the four pairs and six triples that hold the central water
//        node spring.mjs read     the second slopes, solved and by the law, part by part, and their ratio
// A turning is about the water's centre of mass: x from its second hydrogen to its first, z its bisector, y = z
// cross x. Lengths in spring.json are bohr.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';

const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), argv = process.argv.slice(2);
const say = (s) => console.log(s), json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const KJ = 2625.499639479163, BOHR = 0.529177210903, MO = 15.9949146196, MH = 1.00782503223;
export const TURNS = [-20, -10, 10, 20], TRAVELS = [-0.15, 0.15], AXES = ['x', 'y', 'z'], WATERS = 5, SEED = 551;
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length * (v.length - 1)));
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
// a water's own axes and its centre of mass, from nine coordinates
export function frameOf(w) {
  const O = w.slice(0, 3), P = w.slice(3, 6), Q = w.slice(6, 9), z = unit(O.map((x, k) => (P[k] + Q[k]) - (2.0 * x)));
  const d = P.map((x, k) => x - Q[k]), along = dot(d, z), x = unit(d.map((v, k) => v - (along * z[k])));
  return { axes: { x, y: cross(z, x), z }, com: O.map((o, k) => ((MO * o) + (MH * (P[k] + Q[k]))) / (MO + (2.0 * MH))) };
}
// the water turned by degrees about an axis through its centre of mass (Rodrigues), or moved along it by angstrom
export function moved(w, axis, { turn = 0.0, travel = 0.0 }) {
  const { axes, com } = frameOf(w), n = axes[axis], t = (Math.PI * turn) / 180.0, c = Math.cos(t), s = Math.sin(t);
  const out = [];
  for (let a = 0; a < 3; a++) {
    const v = [0, 1, 2].map((k) => w[(3 * a) + k] - com[k]), nv = cross(n, v), nd = dot(n, v);
    for (let k = 0; k < 3; k++) out.push(com[k] + (v[k] * c) + (nv[k] * s) + (n[k] * nd * (1.0 - c)) + ((travel / BOHR) * n[k]));
  }
  return out;
}
export const MOVES = [{ name: 'rest' }, ...AXES.flatMap((axis) => TURNS.map((turn) => ({ name: `turn.${axis}.${turn}`,
  axis, turn }))), ...AXES.flatMap((axis) => TRAVELS.map((travel) => ({ name: `go.${axis}.${travel}`, axis, travel })))];
function draw() {
  const { head } = json(join(K, 'map5s.json')), f = json(join(here, 'frames', 'rest.json')).frames[0];
  const near = I.bondsOf(f), u = I.draws(SEED), mid = I.middlesOf(f, true), seen = new Set(), places = [], waters = [];
  // a water's surroundings: which of its four bonds it gives, and each neighbour's bisector on its own
  const sign = (i) => {
    const own = frameOf(I.placeOf(head, f, [{ q: i, by: [0, 0, 0] }])).axes.z;
    return near[i].map((b) => { const z = frameOf(I.placeOf(head, f, [b])).axes.z; return `${b.gives ? 'g' : 't'}`
      + `${Math.round(2.0 * dot(own, z))}`; }).sort().join(' ');
  };
  while (waters.length < WATERS) {
    const i = mid[Math.floor(u() * mid.length)], s = sign(i);
    if (near[i].length !== 4 || seen.has(s)) continue;
    seen.add(s); waters.push({ i, sign: s });
  }
  waters.forEach(({ i, sign: s }, w) => {
    const x = I.placeOf(head, f, [{ q: i, by: [0, 0, 0] }, ...near[i]]), centre = x.slice(0, 9);
    const nb = [1, 2, 3, 4].map((k) => x.slice(9 * k, 9 * (k + 1)));
    for (const mv of MOVES) {
      const c = mv.axis ? moved(centre, mv.axis, mv) : centre;
      nb.forEach((a, p) => places.push({ id: `s${w}.${mv.name}.p${p}`, w, move: mv.name, kind: 'bond', x: [...c, ...a] }));
      nb.forEach((a, p) => nb.slice(p + 1).forEach((b, q) => places.push({ id: `s${w}.${mv.name}.t${p}${p + 1 + q}`, w,
        move: mv.name, kind: 'triple', x: [...c, ...a, ...b] })));
    }
    say(`water ${w}: molecule ${i} of the rest, its surroundings ${s}`);
  });
  writeFileSync(join(here, 'spring.json'), `${JSON.stringify({ what: 'a water of ice at rest turned about its own axes '
    + 'and moved along them among its four bonded neighbours (spring.mjs): bohr, the central water first', seed: SEED,
  head, waters, places })}\n`);
  say(`${places.length} places are in spring.json`);
}
// the second slope at 0 of five points at -2h, -h, 0, h, 2h, and of the three at -2h, 0, 2h
const curve5 = ([a, b, c, d, e], h) => ((-a + (16.0 * b)) - (30.0 * c) + ((16.0 * d) - e)) / (12.0 * h * h);
const curve3 = ([a, , c, , e], h) => ((a - (2.0 * c)) + e) / (4.0 * h * h);
async function read() {
  const G = await import(join(K, 'grow5s.mjs')), R = await import(join(K, 'scripts4r.mjs'));
  const { places, head } = json(join(here, 'spring.json')), by = new Map();
  for (const l of I.linesOf()) if (l.why === 0) by.set(`${l.id} ${l.tier}`, l);
  const law = G.opened(new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm'))));
  const r = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm'))));
  r.X.m_boot(); r.X.k_reset();
  const two = places.filter((p) => p.kind === 'bond'), three = places.filter((p) => p.kind === 'triple');
  const e2 = G.pairsBy(law, two.map((p) => ({ c: p.x }))), e3 = G.thirdsBy(law, three.map((p) => ({ c: p.x })));
  const a2 = R.wordsOf(r, two.map((p) => ({ x: p.x }))), a3 = R.wordsOf(r, three.map((p) => ({ x: p.x })));
  // a place's parts, kJ/mol, summed over the pairs and the triples of a water at a move; null where a solve is absent
  const at = new Map(), cell = (p) => { const k = `${p.w} ${p.move}`; if (!at.has(k)) at.set(k, { lawPairs: 0, lawThirds: 0,
    lawFar: 0, limit: 0, step: 0, third: 0, arms2: 0, arms3: 0, hasStep: true, whole: true }); return at.get(k); };
  two.forEach((p, i) => {
    const c = cell(p), h = by.get(`${p.id} h`), n = by.get(`${p.id} n`);
    c.lawPairs += I.lawOf(e2[i]); c.arms2 += a2[i];
    if (h) c.limit += KJ * I.limitOf(h.said); else c.whole = false;
    if (n) c.step += KJ * I.stepOf(n.said); else c.hasStep = false;
  });
  three.forEach((p, i) => {
    const c = cell(p), w = by.get(`${p.id} w`);
    c.lawThirds += I.lawOf(e3[i]); c.arms3 += a3[i]; c.lawFar += KJ * I.farOf(head, p.x);
    if (w) c.third += KJ * I.thirdOf(w.said); else c.whole = false;
  });
  // the whole law on the five waters alone: the pass as it walks, waves off, in the box of 64 angstrom. A move leaves
  // the neighbours' own pairs and triples still, so its second slope less the central water's pairs and triples is
  // the slope of the law's answer among four and five
  const GZ = await import(join(K, 'grow5z.mjs')), S = await import(join(K, 'scripts5s.mjs'));
  const five = G.lay(G.opened(new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm')))), 7, S.OFF.waves);
  const kept = five.u8.slice(0, S.REGIONS.find(([n]) => n === 'SROOM5')[1]);
  for (const k of at.keys()) {
    const [w, move] = k.split(' '), ps = [0, 1, 2, 3].map((j) => two.find((p) => p.id === `s${w}.${move}.p${j}`).x);
    const waters = [ps[0].slice(0, 9), ...ps.map((x) => x.slice(9, 18))].map((v) => v.map((x) => x * BOHR));
    five.u8.set(kept); GZ.layWaters(five, waters);
    const flat = Float64Array.from(waters.flat());
    five.u8.set(new Uint8Array(flat.buffer), S.R5);
    at.get(k).lawWhole = G.passAt(five).X.m_e_pot() - five.X.j_sheet();   // kJ/mol
  }
  const RAD = Math.PI / 180.0, PARTS = { 'solved: pairs\' limit': (c) => c.limit, 'solved: triples': (c) => c.third,
    'solved: arms\' words': (c) => c.arms2 + c.arms3, 'solved, no step': (c) => c.limit + c.third + c.arms2 + c.arms3,
    'law: pairs': (c) => c.lawPairs, 'law: three-water part': (c) => c.lawThirds, 'law: far third': (c) => c.lawFar,
    'law: among four, five': (c) => c.lawWhole - (c.lawPairs + c.lawThirds + c.lawFar),
    'law: the five whole': (c) => c.lawWhole, 'law': (c) => c.lawPairs + c.lawThirds + c.lawFar };
  say('the second slope of the energy of a water of ice at rest among its four neighbours: a turning in kJ/mol a '
    + 'radian squared, a travel in kJ/mol an angstrom squared; a mean over the waters that stand, with its error');
  const rows = [];
  for (const [kind, moves, h] of [['turn', [-20, -10, 0, 10, 20], 10.0 * RAD], ['go', [-0.15, 0, 0.15], 0.15]]) {
    for (const axis of AXES) {
      const per = [];
      for (let w = 0; w < WATERS; w++) {
        const cells = moves.map((mv) => at.get(`${w} ${mv === 0 ? 'rest' : `${kind}.${axis}.${mv}`}`));
        if (!cells.every((c) => c && c.whole)) continue;
        const curve = (f) => (kind === 'turn' ? curve5(cells.map(f), h) : ((f(cells[0]) - (2.0 * f(cells[1]))) + f(cells[2]))
          / (h * h));
        const ends = kind === 'turn' ? [cells[0], cells[2], cells[4]] : cells;
        const step = ends.every((c) => c.hasStep) ? ((ends[0].step - (2.0 * ends[1].step)) + ends[2].step)
          / ((kind === 'turn' ? 4.0 : 1.0) * h * h) : null;
        per.push({ w, step, ...Object.fromEntries(Object.entries(PARTS).map(([n, f]) => [n, curve(f)])),
          coarse: kind === 'turn' ? curve3(cells.map(PARTS['solved, no step']), h) : null });
      }
      // the law's own slopes need no solve: every water, every axis
      const LAW = Object.keys(PARTS).filter((n) => n.startsWith('law')), own = [];
      for (let w = 0; w < WATERS; w++) {
        const cells = moves.map((mv) => at.get(`${w} ${mv === 0 ? 'rest' : `${kind}.${axis}.${mv}`}`));
        own.push(Object.fromEntries(LAW.map((n) => [n, kind === 'turn' ? curve5(cells.map(PARTS[n]), h)
          : ((PARTS[n](cells[0]) - (2.0 * PARTS[n](cells[1]))) + PARTS[n](cells[2])) / (h * h)])));
      }
      say(`${kind} about ${axis}`.replace('go about', 'travel along') + ', the law alone, five waters');
      for (const n of LAW) say(`  ${n.padEnd(24)} ${mean(own.map((p) => p[n])).toFixed(1)} ± ${sem(own.map((p) => p[n])).toFixed(1)}`
        + `   each: ${own.map((p) => p[n].toFixed(1)).join(', ')}`);
      if (!per.length) continue;
      const pm = (v) => (v.length > 1 ? `${mean(v).toFixed(1)} ± ${sem(v).toFixed(1)}` : v.length ? v[0].toFixed(1) : 'none');
      say(`${kind} about ${axis}`.replace('go about', 'travel along') + `, ${per.length} waters`);
      for (const n of Object.keys(PARTS)) say(`  ${n.padEnd(24)} ${pm(per.map((p) => p[n]))}   each: `
        + per.map((p) => p[n].toFixed(1)).join(', '));
      const full = per.filter((p) => p.step !== null);
      if (full.length) {
        say(`  ${'solved: pairs\' step'.padEnd(24)} ${pm(full.map((p) => p.step))}   each: ${full.map((p) => p.step.toFixed(1))
          .join(', ')}   (by the ends and the rest)`);
        const ratio = full.map((p) => p.law / (p['solved, no step'] + p.step));
        const bare = full.map((p) => (p['law: pairs'] + p['law: far third']) / (p['solved, no step'] + p.step));
        say(`  the law over the solved  ${mean(ratio).toFixed(3)} ± ${full.length > 1 ? sem(ratio).toFixed(3) : 'none'}`
          + `   each: ${ratio.map((x) => x.toFixed(3)).join(', ')}; with the law's three-water part left out `
          + `${mean(bare).toFixed(3)}`);
        const solved = full.map((p) => p['solved, no step'] + p.step);
        say(`  the solved slopes stand within ${(100 * (Math.max(...solved) - Math.min(...solved)) / mean(solved))
          .toFixed(0)}% of their mean, lowest to highest`);
        rows.push({ kind, axis, n: full.length, ratio: mean(ratio), error: full.length > 1 ? sem(ratio) : null,
          solved: mean(solved), law: mean(full.map((p) => p.law)), bare: mean(bare) });
      } else {
        const ratio = per.map((p) => p.law / p['solved, no step']);
        say(`  the law over the solved without the pairs' step  ${mean(ratio).toFixed(3)}`
          + ` ± ${per.length > 1 ? sem(ratio).toFixed(3) : 'none'}   each: ${ratio.map((x) => x.toFixed(3)).join(', ')}`);
      }
    }
  }
  writeFileSync(join(here, 'spring_readings.json'), `${JSON.stringify({ what: 'spring.mjs read', rows })}\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const verb = { draw, read }[argv[0]];
  if (!verb) say('one of draw, read');
  else Promise.resolve(verb()).catch((e) => { console.log(`spring: ${e.message ?? e}`); process.exit(1); });
}

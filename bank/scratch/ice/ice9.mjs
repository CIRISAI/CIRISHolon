// Law 7 at ice's own places against fresh solves (briefs/ICE.md): the frames, the draw, the list of solves and the
// tables of water_runs/ice/REPORT.md.
// usage: node ice9.mjs frames rest|i240|l300    one walk of law 7, its frames to frames/<name>.json
//        node ice9.mjs draw                     places.json from the frames, by a seeded draw
//        node ice9.mjs solve [--jobs n] [--gb n] [--only h,n,w,c] [--most n]
//                                               the list of solves, a process a solve, a line each in
//                                               runs/solves.jsonl; a stopped list goes on where it stood
//        node ice9.mjs one ID TIER              one solve, the list's own child
//        node ice9.mjs read                     the tables: the miss by kind, summed, strained, and the control
//        node ice9.mjs map                      what law 7's map holds of ice, one table
//   --dir DIR   the folder of the frames, the places and the runs, this file's own where none is named
// Lengths in places.json are bohr, O H H a water; a frame's are angstrom. Energies are kJ/mol where a name does not
// say hartree.
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me), K = resolve(here, '..', '..');
const argv = process.argv.slice(2), flag = (f, or) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : or);
const DIR = resolve(flag('--dir', here)), say = (s) => console.log(s);
export const KJ = 2625.499639479163, BOHR = 0.529177210903, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907;
const need = (ok, what) => { if (!ok) throw new Error(what); };
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const sem = (v) => (v.length > 1 ? Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length * (v.length - 1)))
  : NaN);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const digestOf = (f) => execFileSync('sha256sum', [f]).toString().slice(0, 16);
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

// ---- the frames ---------------------------------------------------------------------------------------------------
// ice at rest and at 240 K at the sides that S5S_RESULTS.md reads, and the liquid of the melt at 300 K
export const REST_SIDE = 21.85, WARM_SIDE = 22.26, CELLS = 5;
const WALKS = {
  rest: { ice: true, side: REST_SIDE, kelvin: 1.0, ps: 6.0 },
  i240: { ice: true, side: WARM_SIDE, kelvin: 240.0, from: 10.0, ps: 25.0, every: 5.0 },
  l300: { ice: false, kelvin: 300.0, hot: 4.0, from: 30.0, ps: 45.0, every: 5.0 },
};
async function frames(name) {
  const w = WALKS[name];
  need(w, `one of ${Object.keys(WALKS).join(', ')}`);
  const G = await import(join(K, 'grow5s.mjs')), wasm = join(K, 'kernel_s5s.wasm');
  const mod = new WebAssembly.Module(readFileSync(wasm)), m = G.start(mod, 7), { X } = m, out = [];
  const [side, up] = w.ice ? [w.side, G.rise(w.side)] : G.MELT;
  G.column(m, CELLS, side, up);
  const keep = (ps) => {
    const f = G.frameOf(m), n = X.m_n();
    out.push({ name, kelvin: w.kelvin, ps, side: f.side, cells: CELLS, r: Array.from(f.r),
      e: X.m_e_pot() / n, temp: X.m_temp(), tall: w.ice ? G.cellOf(f, CELLS) : null });
    say(`${name} ${ps} ps: ${(X.m_e_pot() / n).toFixed(3)} kJ/mol a molecule, ${X.m_temp().toFixed(1)} K`
      + `${w.ice ? `, a cell ${G.cellOf(f, CELLS).toFixed(4)} angstrom tall, ${G.crystal(f, CELLS).toFixed(4)} g/cm3`
        : `, ${G.middle(f).toFixed(4)} g/cm3 in the middle half`}; ${cpu().toFixed(0)} s`);
  };
  if (name === 'rest') { G.bathed(m, w.kelvin, w.ps, G.HOT); keep(w.ps); } else {
    if (w.ice) G.bathed(m, w.kelvin, 1.0, G.HOT);
    else { G.bathed(m, 500.0, w.hot); G.bathed(m, w.kelvin, 1.0, G.HOT); }
    G.picked(m).clock.m = 1;
    for (let ps = w.every; ps <= w.ps; ps += w.every) {
      G.bathed(m, w.kelvin, w.every, m.clock);
      if (ps >= w.from) keep(ps); else say(`${name} ${ps} ps; ${cpu().toFixed(0)} s`);
    }
  }
  mkdirSync(join(DIR, 'frames'), { recursive: true });
  writeFileSync(join(DIR, 'frames', `${name}.json`), `${JSON.stringify({ module: digestOf(wasm), walk: w,
    frames: out })}\n`);
  say(`${out.length} frames of ${name} are in frames/${name}.json`);
}

// ---- the bonds of a frame -----------------------------------------------------------------------------------------
// A bond (briefs/ICE.md, choice 2): two oxygens under OO with a hydrogen of one under OH of the other's oxygen.
// near[i] is a list of { q, by, gives }: the neighbour, the step that brings its image beside i, angstrom, and
// whether i gives the hydrogen. A frame repeats along x and y by its side and has free ends along z
export const OO = 3.2, OH = 2.4, STRAIN = 0.02;
export function bondsOf({ r, side }) {
  const n = r.length / 9, near = Array.from({ length: n }, () => []);
  const at = (i, a) => [0, 1, 2].map((x) => r[(9 * i) + (3 * a) + x]);
  for (let i = 0; i < n; i++) for (let q = 0; q < i; q++) {
    const d = [0, 1, 2].map((x) => r[(9 * q) + x] - r[(9 * i) + x]);
    if (Math.abs(d[2]) >= OO) continue;
    const by = [-side * Math.round(d[0] / side), -side * Math.round(d[1] / side), 0.0];
    if (Math.hypot(...d.map((x, a) => x + by[a])) >= OO) continue;
    const off = (o, h, s) => Math.hypot(...h.map((x, a) => (x - o[a]) + (s * by[a])));
    // a hydrogen of i to q's oxygen as it stands beside i, and a hydrogen of q, moved beside i, to i's oxygen
    const gives = Math.min(off(at(q, 0), at(i, 1), -1), off(at(q, 0), at(i, 2), -1)) < OH;
    const takes = Math.min(off(at(i, 0), at(q, 1), 1), off(at(i, 0), at(q, 2), 1)) < OH;
    if (!gives && !takes) continue;
    near[i].push({ q, by, gives }); near[q].push({ q: i, by: by.map((x) => -x), gives: takes });
  }
  return near;
}
// the second neighbours of i: those that share a bonded neighbour with it and no bond, each image once
export function secondsOf(near, i) {
  const seen = new Map(), name = (q, by) => q + ',' + by.map((x) => Math.round(x)).join();
  const own = new Set([name(i, [0, 0, 0]), ...near[i].map((b) => name(b.q, b.by))]);
  for (const j of near[i]) for (const k of near[j.q]) {
    const by = k.by.map((x, a) => x + j.by[a]), key = name(k.q, by);
    if (!own.has(key) && !seen.has(key)) seen.set(key, { q: k.q, by, over: j.q });
  }
  return [...seen.values()];
}
// the class of a triple by the bonds that its centre gives to the two: 'both', 'none', 'one'
export const classOf = (a, b) => ['none', 'one', 'both'][Number(a.gives) + Number(b.gives)];
export const CLASSES = ['both', 'none', 'one'];
// the molecules that no free end touches: of a crystal the middle three cells of five, of a liquid those whose
// oxygens stand in the middle half of the slab's height
export function middlesOf({ r, cells }, ice) {
  const n = r.length / 9, all = Array.from({ length: n }, (_, i) => i);
  if (ice) return all.filter((i) => i >= 120 && i < 120 * (cells - 1));
  const z = all.map((i) => r[(9 * i) + 2]).sort((a, b) => a - b), at = (t) => z[Math.round(t * (n - 1))];
  const tall = (at(0.95) - at(0.05)) / 0.9, mid = 0.5 * (at(0.95) + at(0.05));
  return all.filter((i) => Math.abs(r[(9 * i) + 2] - mid) < 0.25 * tall);
}
// what a middle molecule meets of each kind: bonds and second neighbours count once a pair
export function meetsOf(frame, ice) {
  const near = bondsOf(frame), mid = middlesOf(frame, ice), by = { both: 0, none: 0, one: 0 };
  let bonds = 0, seconds = 0;
  for (const i of mid) {
    bonds += near[i].length / 2; seconds += secondsOf(near, i).length / 2;
    near[i].forEach((a, p) => near[i].slice(p + 1).forEach((b) => { by[classOf(a, b)]++; }));
  }
  return { n: mid.length, bond: bonds / mid.length, second: seconds / mid.length,
    ...Object.fromEntries(CLASSES.map((c) => [c, by[c] / mid.length])) };
}

// ---- a place ------------------------------------------------------------------------------------------------------
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), less = (a, b) => a.map((x, i) => x - b[i]);
const unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
// a water of the head's rigid shape from three sites, as grow5z.mjs rebuilds one: the oxygen, the bisector, the plane
export function rebuilt({ arm, sin, cos }, o, h1, h2) {
  const [a, b] = [unit(less(h1, o)), unit(less(h2, o))], up = unit(a.map((v, i) => v + b[i]));
  const flat = less(h1, h2), on = dot(flat, up), over = unit(flat.map((v, i) => v - (on * up[i])));
  return [o, ...[1.0, -1.0].map((s) => o.map((v, i) => v + ((s * arm * sin) * over[i]) + ((arm * cos) * up[i])))]
    .flat();
}
// the waters { q, by } of a frame as one place, bohr, from the first one's oxygen
export function placeOf(head, { r }, list) {
  const [first] = list, o = [0, 1, 2].map((x) => r[(9 * first.q) + x] + first.by[x]);
  return list.flatMap(({ q, by }) => rebuilt(head, ...[0, 1, 2].map((a) => [0, 1, 2].map((x) => (
    ((r[(9 * q) + (3 * a) + x] + by[x]) - o[x]) / BOHR)))));
}
// a place strained in volume by s (choice 3): the oxygens scaled about the first, each water carried whole
export function strained(x, s) {
  const f = Math.cbrt(1.0 + s), out = x.slice();
  for (let w = 1; w < x.length / 9; w++) {
    const move = [0, 1, 2].map((a) => (f - 1.0) * (x[(9 * w) + a] - x[a]));
    for (let k = 0; k < 9; k++) out[(9 * w) + k] = x[(9 * w) + k] + move[k % 3];
  }
  return out;
}
// a seeded draw, grow5y.mjs's own
export function draws(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffled = (v, u) => {
  const out = v.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};

// ---- the draw -----------------------------------------------------------------------------------------------------
// what is drawn of a source, each kind and class: ice's half from the rest and half from the walk
export const DRAWN = { rest: { bond: 30, second: 30, both: 10, none: 10, one: 10 },
  i240: { bond: 30, second: 30, both: 10, none: 10, one: 10 },
  l300: { bond: 30, second: 30, both: 10, none: 10, one: 10 } };
export const SEED = 548;
// every candidate of a frame by its kind: a list of waters, the centre first
export function candidates(frame, ice) {
  const near = bondsOf(frame), out = { bond: [], second: [], both: [], none: [], one: [] }, zero = [0.0, 0.0, 0.0];
  for (const i of middlesOf(frame, ice)) {
    const self = { q: i, by: zero };
    for (const b of near[i]) if (b.q > i) out.bond.push([self, b]);
    for (const k of secondsOf(near, i)) if (k.q > i) out.second.push([self, k]);
    near[i].forEach((a, p) => near[i].slice(p + 1).forEach((b) => out[classOf(a, b)].push([self, a, b])));
  }
  return out;
}
export function drawn() {
  const { head } = json(join(K, 'map5s.json')), u = draws(SEED), places = [], meets = {}, told = [];
  for (const [src, counts] of Object.entries(DRAWN)) {
    const file = json(join(DIR, 'frames', src + '.json')), ice = file.walk.ice;
    const all = file.frames.map((f) => candidates(f, ice)), met = file.frames.map((f) => meetsOf(f, ice));
    meets[src] = Object.fromEntries(['bond', 'second', ...CLASSES].map((w) => [w, mean(met.map((x) => x[w]))]));
    meets[src].volume = ice ? mean(file.frames.map((f) => (f.side * f.side * f.tall) / 120)) : null;
    for (const [kind, n] of Object.entries(counts)) {
      const pool = shuffled(all.flatMap((c, f) => c[kind].map((list) => ({ f, list }))), u);
      need(pool.length >= n, src + ' has ' + pool.length + ' of the kind ' + kind + ', and ' + n + ' are drawn');
      pool.slice(0, n).forEach(({ f, list }, k) => {
        const x = placeOf(head, file.frames[f], list), id = src + '.' + kind + '.' + k;
        const base = { src, kind, k, ps: file.frames[f].ps, waters: list.map((w) => w.q) };
        if (ice) [-1, 0, 1].forEach((s) => places.push({ id: id + ':' + 'm0p'[s + 1], ...base, strain: s,
          x: s ? strained(x, s * STRAIN) : x }));
        else places.push({ id: id + ':0', ...base, strain: 0, x });
      });
      told.push(src + ' ' + kind + ' ' + n + ' of ' + pool.length);
    }
  }
  return { told, file: { what: 'places of law 7\'s ice and liquid for fresh solves '
    + '(briefs/ICE.md): bohr, O H H a water, the centre first; strain -1, 0, 1 is -2%, 0, +2% in volume; meets is '
    + 'what a middle molecule of a source meets of each kind, and volume its angstrom^3 a molecule', seed: SEED,
  head, meets, places } };
}
function draw() {
  const { told, file } = drawn(), { meets, places } = file;
  writeFileSync(join(DIR, 'places.json'), JSON.stringify(file) + '\n');
  say('drawn, seed ' + SEED + ': ' + told.join('; '));
  for (const [src, m] of Object.entries(meets)) say('  a molecule of ' + src + ' meets '
    + Object.entries(m).map(([w, x]) => w + ' ' + (x === null ? 'none' : x.toFixed(3))).join(', '));
  say(places.length + ' places are in places.json');
}

// ---- the solves ---------------------------------------------------------------------------------------------------
// a tier: its module, what a process of it takes, GB, and which places it solves
export const TIERS = { h: { wasm: 'kernel_s4h.wasm', gb: 1.6 }, n: { wasm: 'kernel_s4n.wasm', gb: 3.6 },
  w: { wasm: 'kernel_s4w.wasm', gb: 1.0 }, c: { wasm: 'kernel_s4c.wasm', gb: 1.8 } };
// a share's solves stand in a folder of its own, shares/K/, and the first list's in runs/; a reading takes them all
const SHARE = flag('--share', null);
const LINES = () => (SHARE === null ? join(DIR, 'runs', 'solves.jsonl') : join(DIR, 'shares', SHARE, 'solves.jsonl'));
export const lineFiles = (dir = DIR) => [join(dir, 'runs', 'solves.jsonl'), ...(existsSync(join(dir, 'shares'))
  ? readdirSync(join(dir, 'shares')).sort().map((k) => join(dir, 'shares', k, 'solves.jsonl')) : [])];
export function linesOf(file = null) {
  if (file === null) return lineFiles().flatMap((f) => linesOf(f));
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').flatMap((l) => { try { return l ? [JSON.parse(l)] : []; } catch {
    return []; } });
}
const pair = (p) => p.kind === 'bond' || p.kind === 'second';
// The list in its order (briefs/ICE.md, B4), by rounds, so that what stands at any time is whole places: round k
// takes bond k and second neighbour k of each source and, in the first ten rounds, a triple of each class; rounds 10
// to 19 take ice's triples past second order. A bond of
// ice has its limit and its step at three volumes, a second neighbour its limit at three and its step at one, a
// triple its third at three. After the rounds come the strained second neighbours' steps
export function listOf(places, spring = []) {
  const jobs = [], at = new Map(places.map((p) => [p.id, p]));
  const add = (tier, src, kind, k, strains) => strains.forEach((s) => {
    const id = src + '.' + kind + '.' + k + ':' + s;
    if (at.has(id)) jobs.push({ id, tier });
  });
  for (let k = 0; k < 30; k++) {
    // a water of the turning's spring before every third round of the first fifteen
    if (k % 3 === 0 && k < 15) jobs.push(...springOf(spring, k / 3));
    for (const src of ['rest', 'i240']) {
      add('h', src, 'bond', k, ['0', 'm', 'p']); add('n', src, 'bond', k, ['0', 'm', 'p']);
      add('h', src, 'second', k, ['0', 'm', 'p']); add('n', src, 'second', k, ['0']);
      for (const c of CLASSES) add('w', src, c, k, ['0', 'm', 'p']);
      if (k >= 10 && k < 20) for (const c of CLASSES) add('c', src, c, k - 10, ['0']);
    }
    add('h', 'l300', 'bond', k, ['0']); add('n', 'l300', 'bond', k, ['0']);
    add('h', 'l300', 'second', k, ['0']); add('n', 'l300', 'second', k, ['0']);
    for (const c of CLASSES) add('w', 'l300', c, k, ['0']);
  }
  for (let k = 0; k < 30; k++) for (const src of ['rest', 'i240']) add('n', src, 'second', k, ['m', 'p']);
  for (let w = 0; w < 5; w++) jobs.push(...springOf(spring, w, true));
  return jobs;
}
// the places of the lattice's list and of the turning's spring (spring.mjs)
const everyPlace = () => [...json(join(DIR, 'places.json')).places, ...(existsSync(join(DIR, 'spring.json'))
  ? json(join(DIR, 'spring.json')).places : [])];
// The spring's solves of one water: every pair's limit and every triple's third at the rest and the 18 moves, and
// the pairs' step at the rest and at the turnings of 20 degrees. The travels' steps come last of all
export function springOf(places, w, last = false) {
  const jobs = [], mine = places.filter((p) => p.w === w);
  if (last) {
    for (const p of mine) if (p.kind === 'bond' && p.move.startsWith('go.')) jobs.push({ id: p.id, tier: 'n' });
    return jobs;
  }
  for (const p of mine) jobs.push({ id: p.id, tier: p.kind === 'bond' ? 'h' : 'w' });
  for (const p of mine) if (p.kind === 'bond' && (p.move === 'rest' || /^turn\..\.-?20$/.test(p.move))) jobs.push({
    id: p.id, tier: 'n' });
  return jobs;
}
async function one(id, tier) {
  const p = everyPlace().find((q) => q.id === id), wasm = join(K, TIERS[tier].wasm);
  need(p, 'no place ' + id);
  const module = digestOf(wasm), from = cpu();
  const [H, N, W] = await Promise.all(['scripts4h', 'scripts4n', 'scripts4w'].map((f) => import(join(K, f + '.mjs'))));
  const X = H.load(wasm);
  const got = tier === 'h' ? H.nextOf(X, H.sidesOf(p.x)) : tier === 'n' ? N.solved(X, p.x) : tier === 'w'
    ? W.wide(X, p.x) : W.deep(X, p.x);
  const line = { id, tier, module, why: got.why, said: got.why ? null : got.said, seconds: +(cpu() - from).toFixed(1) };
  mkdirSync(dirname(LINES()), { recursive: true });
  appendFileSync(LINES(), JSON.stringify(line) + '\n');
}
function solve() {
  const { places } = json(join(DIR, 'places.json')), only = flag('--only', 'h,n,w,c').split(',');
  const most = Number(flag('--most', Infinity)), width = Number(flag('--jobs', 4)), room = Number(flag('--gb', 13));
  const done = new Set(linesOf().filter((l) => l.why === 0 && l.module === digestOf(join(K, TIERS[l.tier].wasm)))
    .map((l) => l.id + ' ' + l.tier));
  const spring = existsSync(join(DIR, 'spring.json')) ? json(join(DIR, 'spring.json')).places : [];
  const mine = SHARE === null ? null : new Set(readFileSync(join(DIR, 'shares', 'share_' + SHARE + '.list'), 'utf8')
    .split('\n').filter(Boolean));
  const todo = listOf(places, spring).filter((j) => only.includes(j.tier) && !done.has(j.id + ' ' + j.tier)
    && (!mine || mine.has(j.id + ' ' + j.tier))).slice(0, most);
  say('the list: ' + todo.length + ' solves to go, ' + done.size + ' stand');
  const running = new Set();
  let used = 0.0, ended = 0;
  const next = () => {
    for (;;) {
      const k = todo.findIndex((j) => used + TIERS[j.tier].gb <= room);
      if (running.size >= width || k < 0) break;
      const [j] = todo.splice(k, 1), kid = spawn('nice', ['-n', '19', process.execPath, me, 'one', j.id, j.tier,
        '--dir', DIR, ...(SHARE === null ? [] : ['--share', SHARE])], { stdio: 'inherit' });
      used += TIERS[j.tier].gb; running.add(kid);
      kid.on('exit', (code) => {
        used -= TIERS[j.tier].gb; running.delete(kid); ended++;
        if (code) say('the solve ' + j.id + ' ' + j.tier + ' ended with ' + code);
        if (ended % 20 === 0) say(ended + ' solves ended, ' + todo.length + ' to go');
        next();
      });
    }
    if (!running.size && !todo.length) say('the list is done: ' + ended + ' solves ended');
  };
  next();
}

// ---- the readings -------------------------------------------------------------------------------------------------
// a place's words from its lines (briefs/ICE.md, part 2), hartree: a pair's limit and step, a triple's limit and what
// stands past second order. The edits of plants.mjs stand on these four lines
export const limitOf = (said) => said[1];
export const stepOf = (said) => said[0];
export const thirdOf = (said) => said[1];
export const pastOf = (said) => said[3] - said[1];
// the far pull's own third of a place under law 7's head, hartree, as scripts4w.mjs has it of law 6's
export function farOf(head, c) {
  const w = head.seat / (2 * head.arm * head.cos), damped = (r) => {
    let term = 1, t = 1;
    for (let m = 1; m <= 6; m++) { term *= (head.damp * r) / m; t += term; }
    return 1 - (Math.exp(-head.damp * r) * t);
  };
  const at = [0, 9, 18].map((o) => [0, 1, 2].map((k) => ((1 - (2 * w)) * c[o + k]) + (w * (c[o + 3 + k] + c[o + 6 + k]))));
  const r = [[0, 1], [0, 2], [1, 2]].map(([a, d]) => Math.hypot(...at[a].map((v, k) => v - at[d][k])));
  const [x, y, z] = r.map((v) => v * v), turn = ((x + y - z) * (x + z - y) * (y + z - x)) / (8 * x * y * z);
  return r.reduce((e, v) => (e * damped(v)) / (v ** 3), head.c9 * (1 + (3 * turn)));
}
// every place with what stands of it, kJ/mol: law, arms, the line's parts, the solve and the miss, null where a
// part is not solved. law7 and arms are the modules' own readings of the places
export async function readings(dir = DIR) {
  const G = await import(join(K, 'grow5s.mjs')), R = await import(join(K, 'scripts4r.mjs'));
  const { places, meets, head } = json(join(dir, 'places.json'));
  const law = G.opened(new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm'))));
  const r = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm'))));
  r.X.m_boot(); r.X.k_reset();
  const by = new Map();
  for (const l of lineFiles(dir).flatMap((f) => linesOf(f))) {
    if (l.why === 0 && l.module === MODULES()[l.tier]) by.set(l.id + ' ' + l.tier, l);
  }
  const two = places.filter(pair), three = places.filter((p) => !pair(p));
  const e2 = G.pairsBy(law, two.map((p) => ({ c: p.x }))), e3 = G.thirdsBy(law, three.map((p) => ({ c: p.x })));
  const a2 = R.wordsOf(r, two.map((p) => ({ x: p.x }))), a3 = R.wordsOf(r, three.map((p) => ({ x: p.x })));
  const out = new Map();
  two.forEach((p, i) => {
    const h = by.get(p.id + ' h'), n = by.get(p.id + ' n'), limit = h ? KJ * limitOf(h.said) : null;
    const step = n ? KJ * stepOf(n.said) : null, solve = h && n ? (limit + step) + a2[i] : null;
    out.set(p.id, { ...p, law: lawOf(e2[i]), arms: a2[i], limit, step, solve,
      miss: solve === null ? null : solve - lawOf(e2[i]), short: h ? (limit + a2[i]) - lawOf(e2[i]) : null,
      seconds: { h: h?.seconds, n: n?.seconds } });
  });
  three.forEach((p, i) => {
    const w = by.get(p.id + ' w'), c = by.get(p.id + ' c'), limit = w ? KJ * thirdOf(w.said) : null;
    const solve = w ? limit + a3[i] : null;
    out.set(p.id, { ...p, law: lawOf(e3[i]), arms: a3[i], limit, solve, miss: w ? solve - lawOf(e3[i]) : null,
      past: c ? KJ * pastOf(c.said) : null, far: KJ * farOf(head, p.x), seconds: { w: w?.seconds, c: c?.seconds } });
  });
  return { places: out, meets, head };
}
// law 7's reading of a row, hartree, in kJ/mol
export const lawOf = (e) => KJ * e;
let modules = null;
const MODULES = () => (modules ??= Object.fromEntries(Object.entries(TIERS).map(([t, { wasm }]) => [t,
  digestOf(join(K, wasm))])));
// what a molecule of a source meets of a kind
export const metOf = (meets, src, kind) => meets[src][kind];
const KINDS = ['bond', 'second', ...CLASSES], f3 = (x) => (x >= 0 ? ' ' : '') + x.toFixed(3);
const pm = (v, d = 3) => (v.length ? mean(v).toFixed(d) + ' ± ' + sem(v).toFixed(d) : 'none');
const rmsOf = (v) => Math.sqrt(mean(v.map((x) => x * x)));
// the sum over what a molecule meets of the kinds' means, with its error: [sum, error, kinds that stand]
function summed(rows, meets, srcs, word) {
  let total = 0.0, square = 0.0, stand = 0;
  for (const kind of KINDS) {
    const v = rows.filter((p) => srcs.includes(p.src) && p.kind === kind && p[word] !== null && p[word] !== undefined)
      .map((p) => p[word]), met = mean(srcs.map((s) => metOf(meets, s, kind)));
    if (v.length < 2) continue;
    stand++; total += met * mean(v); square += (met * sem(v)) ** 2;
  }
  return [total, Math.sqrt(square), stand];
}
const LNS = Math.log(1.0 + STRAIN) - Math.log(1.0 - STRAIN);
async function read() {
  const { places, meets } = await readings(), all = [...places.values()], flat = all.filter((p) => !p.strain);
  const groups = [['ice at rest', ['rest']], ['ice at 240 K', ['i240']], ['ice, both', ['rest', 'i240']],
    ['the liquid at 300 K', ['l300']]];
  say('the miss is the solve less the law, kJ/mol; an error is the places\' scatter over the root of their count');
  say('source                kind      n   the law   the solve    the miss            rms    a molecule meets');
  for (const [name, srcs] of groups) {
    for (const kind of KINDS) {
      const v = flat.filter((p) => srcs.includes(p.src) && p.kind === kind && p.miss !== null);
      if (!v.length) continue;
      say(name.padEnd(22) + kind.padEnd(8) + String(v.length).padStart(3) + '  ' + mean(v.map((p) => p.law)).toFixed(3)
        .padStart(8) + '  ' + mean(v.map((p) => p.solve)).toFixed(3).padStart(8) + '    ' + pm(v.map((p) => p.miss))
        .padEnd(18) + '  ' + rmsOf(v.map((p) => p.miss)).toFixed(3) + '  ' + mean(srcs.map((s) => metOf(meets, s, kind)))
        .toFixed(3));
    }
    const [e, d, n] = summed(flat, meets, srcs, 'miss');
    say('  ' + name + ', summed over ' + n + ' of ' + KINDS.length + ' kinds: ' + e.toFixed(3) + ' ± ' + d.toFixed(3)
      + ' kJ/mol a molecule');
    const [es, ds] = summed(flat, meets, srcs, 'short');
    say('    the pairs without their step, where only the limit stands: ' + es.toFixed(3) + ' ± ' + ds.toFixed(3)
      + ' with the triples');
  }
  // the strain: a place's slope by its two strained twins
  say('the strain, -2% and +2% in volume: the slope of the miss in ln V, kJ/mol, a place at a time');
  for (const [name, srcs] of groups.slice(0, 3)) {
    const slopes = [];
    for (const word of ['miss', 'short', 'law', 'solve']) {
      for (const p of flat.filter((q) => srcs.includes(q.src))) {
        const [lo, hi] = ['m', 'p'].map((s) => places.get(p.id.replace(/:0$/, ':' + s)));
        const ok = [lo, hi].every((q) => q && q[word] !== null && q[word] !== undefined);
        slopes.push({ src: p.src, kind: p.kind, word, slope: ok ? (hi[word] - lo[word]) / LNS : null });
      }
    }
    const v = mean(srcs.map((s) => meets[s].volume));
    for (const word of ['miss', 'short', 'law', 'solve']) {
      const rows = slopes.filter((x) => x.word === word), [e, d, n] = summed(rows, meets, srcs, 'slope');
      const each = KINDS.map((k) => { const u = rows.filter((x) => x.kind === k && x.slope !== null).map((x) => x.slope);
        return k + ' ' + u.length + ': ' + pm(u); }).join('; ');
      say('  ' + name + ', ' + word + ': ' + each);
      say('    summed over ' + n + ' kinds: ' + e.toFixed(3) + ' ± ' + d.toFixed(3) + ' kJ/mol a molecule a unit of ln V; at '
        + v.toFixed(2) + ' angstrom^3 a molecule the push inward is ' + ((MPA * e) / v).toFixed(0) + ' ± '
        + ((MPA * d) / v).toFixed(0) + ' MPa');
    }
  }
  // past second order among three, against the law's far third
  const deep = flat.filter((p) => p.past !== null && p.past !== undefined);
  if (deep.length) {
    say('ice\'s triples past second order, CCSD(T) less second order in aug-cc-pVDZ, and the law\'s far third there');
    for (const kind of CLASSES) {
      const v = deep.filter((p) => p.kind === kind);
      if (v.length) say('  ' + kind.padEnd(6) + String(v.length).padStart(3) + '  past ' + pm(v.map((p) => p.past))
        + '  the far third ' + pm(v.map((p) => p.far)) + '  the one less the other ' + pm(v.map((p) => p.past - p.far)));
    }
    const rows = deep.map((p) => ({ ...p, gap: p.past - p.far })), [e, d, n] = summed(rows, meets, ['rest', 'i240'], 'gap');
    say('  summed over ' + n + ' classes: ' + e.toFixed(3) + ' ± ' + d.toFixed(3) + ' kJ/mol a molecule');
  }
  const cost = (t) => all.map((p) => p.seconds?.[t]).filter((x) => x !== undefined);
  say('a solve\'s cost here, s of a processor, mean of those that stand: ' + Object.keys(TIERS).map((t) => t + ' '
    + (cost(t).length ? mean(cost(t)).toFixed(0) + ' (' + cost(t).length + ')' : 'none')).join(', '));
  writeFileSync(join(DIR, 'readings.json'), JSON.stringify({ what: 'every place of places.json with what stands of '
    + 'it, kJ/mol (ice9.mjs read)', rows: all.map(({ x, waters, ...p }) => p) }) + '\n');
}

// ---- what the map holds of ice ------------------------------------------------------------------------------------
// The draws of map5s.json by their names, and law 6's own rows by the kinds that map5u.json names for them: a row of
// the older map is found in the file by its place
async function map() {
  const M = await import(join(K, 'map5s.mjs')), file = M.readRows(join(K, 'map5s.json')), older = json(join(K, 'map5u.json'));
  const key = (c) => c.slice(9).map((v) => (Math.round(v * 500) / 500).toFixed(3)).join();
  const norm = (x) => { const b = M.packed(file.head, x); return typeof b === 'string' ? null : M.placed(file.head,
    b.map(Math.fround)); };
  say('what law 7\'s map holds, by draw; a twin is two rows, and a twin\'s slope enters the forming');
  say('kind    draw                                                           rows  twins');
  for (const which of M.KINDS) {
    const draws = M.drawsOf(file, which), rows = draws.map(() => 0), twins = draws.map(() => 0);
    const held = new Map();
    for (let i = 0; i < file.counts[which]; i++) {
      const p = M.rowOf(file, which, i);
      rows[p.draw]++; if (p.flag === 1) twins[p.draw]++;
      if (p.draw === 0) held.set(key(p.c), i);
    }
    draws.forEach((d, k) => say(which.padEnd(8) + d.name.padEnd(62) + String(rows[k]).padStart(5) + String(twins[k])
      .padStart(7)));
    const names = older.names[which], count = names.map(() => 0), stand = names.map(() => 0);
    for (const row of older[which]) {
      const c = norm(row.slice(which === 'pairs' ? -18 : -27));
      count[row[0]]++;
      if (c && held.has(key(c))) stand[row[0]]++;
    }
    say('  law 6\'s own rows by the kinds of map5u.json: in that map, and found among law 7\'s rows by their places');
    names.forEach((n, k) => say('    ' + n.padEnd(40) + String(count[k]).padStart(5) + String(stand[k]).padStart(6)
      + (/ice|I240|I0/.test(n) ? '   ice' : '')));
    say('    in all ' + sum(count) + ' and ' + sum(stand) + ' of law 7\'s ' + rows[0]);
  }
}

// ---- the map's rows against ice's own shapes ----------------------------------------------------------------------
// A bond's shape, angstrom and degrees: the oxygens' distance, the giver's turn (its giving arm off the oxygens'
// line) and the taker's (its bisector off the line to the giver). A triple's: its two bonds' shapes and the angle of
// the two neighbours at the centre. null where the waters of a place are not so joined
const ang = (u, v) => (180.0 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, dot(u, v) / Math.hypot(...u)
  / Math.hypot(...v))));
export function bondShape(x, a, b) {
  const at = (w, k) => [0, 1, 2].map((c) => BOHR * x[(9 * w) + (3 * k) + c]);
  const far = (p, q) => Math.hypot(...less(p, q)), R = far(at(a, 0), at(b, 0));
  if (R >= OO) return null;
  for (const [g, t] of [[a, b], [b, a]]) {
    const arm = [1, 2].map((k) => at(g, k)).sort((p, q) => far(p, at(t, 0)) - far(q, at(t, 0)))[0];
    if (far(arm, at(t, 0)) >= OH) continue;
    const line = less(at(t, 0), at(g, 0)), z = at(t, 1).map((v, c) => (v + at(t, 2)[c]) - (2.0 * at(t, 0)[c]));
    return { giver: g, v: [R, ang(less(arm, at(g, 0)), line), ang(z, line.map((v) => -v))] };
  }
  return null;
}
export function tripleShape(x, centre) {
  const [a, b] = [0, 1, 2].filter((w) => w !== centre), one = bondShape(x, centre, a), two = bondShape(x, centre, b);
  if (!one || !two) return null;
  const O = (w) => [0, 1, 2].map((c) => x[(9 * w) + c]);
  return { kind: ['none', 'one', 'both'][Number(one.giver === centre) + Number(two.giver === centre)],
    bonds: [one.v, two.v], angle: ang(less(O(a), O(centre)), less(O(b), O(centre))) };
}
async function census() {
  const M = await import(join(K, 'map5s.mjs')), file = M.readRows(join(K, 'map5s.json')), { head } = file;
  // ice's own ranges, from the 1st to the 99th hundredth of every candidate of the rest and of the walk at 240 K
  const span = (v) => { const u = v.slice().sort((p, q) => p - q); return [u[Math.floor(0.01 * (u.length - 1))],
    u[Math.ceil(0.99 * (u.length - 1))]]; };
  const bonds = [], angles = [];
  for (const src of ['rest', 'i240']) for (const f of json(join(DIR, 'frames', src + '.json')).frames) {
    const c = candidates(f, true);
    for (const list of c.bond) bonds.push(bondShape(placeOf(head, f, list), 0, 1).v);
    for (const k of CLASSES) for (const list of c[k]) angles.push(tripleShape(placeOf(head, f, list), 0).angle);
  }
  const range = [0, 1, 2].map((k) => span(bonds.map((v) => v[k]))), wide = span(angles);
  const inIce = (v) => v.every((x, k) => x >= range[k][0] && x <= range[k][1]);
  say('ice\'s own bonds, ' + bonds.length + ' of the rest and the walk at 240 K, from their 1st to their 99th '
    + 'hundredth: the oxygens ' + range[0].map((x) => x.toFixed(3)).join(' to ') + ' angstrom apart, the giver\'s arm '
    + range[1].map((x) => x.toFixed(1)).join(' to ') + ' degrees off the line, the taker\'s bisector '
    + range[2].map((x) => x.toFixed(1)).join(' to ') + '; the two neighbours at a centre '
    + wide.map((x) => x.toFixed(1)).join(' to ') + ' degrees apart');
  say('the map\'s rows against them: a row alone, and a twin\'s two rows');
  for (const which of M.KINDS) {
    const draws = M.drawsOf(file, which), tally = draws.map(() => ({ rows: 0, joined: 0, ice: 0, twinIce: 0 }));
    for (let i = 0; i < file.counts[which]; i++) {
      const p = M.rowOf(file, which, i), t = tally[p.draw];
      t.rows++;
      if (which === 'pairs') {
        const b = bondShape(p.c, 0, 1);
        if (!b) continue;
        t.joined++;
        if (inIce(b.v)) { t.ice++; if (p.flag) t.twinIce++; }
      } else {
        const shapes = [0, 1, 2].map((c) => tripleShape(p.c, c)).filter(Boolean);
        if (!shapes.length) continue;
        t.joined++;
        if (shapes.some((q) => q.bonds.every(inIce) && q.angle >= wide[0] && q.angle <= wide[1])) {
          t.ice++; if (p.flag) t.twinIce++;
        }
      }
    }
    say(which + ': draw'.padEnd(64) + ' rows  ' + (which === 'pairs' ? 'bonds' : 'a water with two bonded') + '  in ice\'s '
      + 'ranges  of them twins\' rows');
    draws.forEach((d, k) => say('  ' + d.name.padEnd(66).slice(0, 66) + String(tally[k].rows).padStart(6)
      + String(tally[k].joined).padStart(8) + String(tally[k].ice).padStart(8) + String(tally[k].twinIce).padStart(8)));
    const all = (w) => sum(tally.map((t) => t[w]));
    say('  in all'.padEnd(68) + String(all('rows')).padStart(6) + String(all('joined')).padStart(8)
      + String(all('ice')).padStart(8) + String(all('twinIce')).padStart(8));
  }
  // the drawn places of this build, read the same way
  const { places } = json(join(DIR, 'places.json'));
  for (const src of ['rest', 'i240', 'l300']) {
    const flat = places.filter((p) => p.src === src && !p.strain), two = flat.filter((p) => p.kind === 'bond');
    const three = flat.filter((p) => CLASSES.includes(p.kind));
    say('  this build\'s places of ' + src + ': ' + two.filter((p) => inIce(bondShape(p.x, 0, 1).v)).length + ' of '
      + two.length + ' bonds and ' + three.filter((p) => { const q = tripleShape(p.x, 0); return q.bonds.every(inIce)
      && q.angle >= wide[0] && q.angle <= wide[1]; }).length + ' of ' + three.length + ' triples stand in ice\'s ranges');
  }
}

const VERBS = { frames: () => frames(argv[1]), draw, solve, one: () => one(argv[1], argv[2]), read, map, census };
if (process.argv[1] === me) {
  need(VERBS[argv[0]], `one of ${Object.keys(VERBS).join(', ')}`);
  Promise.resolve(VERBS[argv[0]]()).catch((e) => { console.log(`ice9: ${e.message ?? e}`); process.exit(1); });
}

// The turning's spring past the four neighbours, and at two volumes. spring.mjs reads it for a water among its
// four at the rest volume. The crystal's spring is a third stiffer: a neighbour's own neighbour lends its pull
// through the chain of three, and no solve of a turned chain stands. How a spring stiffens as ice is pressed is what
// the bodies' zero-point push stands on.
// usage: node springv.mjs draw    springv/chain, springv/pressed, springv/four and springv/second, each with the
//                                 lists of four shares: ice9.mjs solve --share K --dir springv/chain --only h,w
//        node springv.mjs read    the second slopes, solved and by law 7, by part and by volume
// chain: a turned water, its neighbour, and that one's own neighbour, twelve a water. second: the twelve pairs.
// Moves are turns of 20 degrees and, for the four, travels of 0.15 angstrom. Lengths are bohr.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as I from './ice9.mjs';
import { moved } from './spring.mjs';

const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), AXES = ['x', 'y', 'z'];
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), say = (s) => console.log(s);
const TURN = 20, TRAVEL = 0.15, SHARES = 4;
const TURNS = [{ name: 'rest' }, ...AXES.flatMap((axis) => [-TURN, TURN].map((turn) => ({
  name: `turn.${axis}.${turn}`, axis, turn })))];
const TRAVELS = AXES.flatMap((axis) => [-TRAVEL, TRAVEL].map((travel) => ({ name: `go.${axis}.${travel}`, axis,
  travel })));
// a folder: its part, the blocks [water of spring.json, strain in volume], and its moves
const FOLDERS = { chain: ['chain', [[0, 0.0], [1, 0.0]], TURNS],
  pressed: ['chain', [[0, -0.03], [0, 0.03], [1, -0.03], [1, 0.03]], TURNS],
  four: ['four', [[0, -0.03], [0, 0.03], [1, -0.03], [1, 0.03]], [...TURNS, ...TRAVELS]],
  second: ['second', [[0, 0.0], [1, 0.0]], TURNS] };
const folderOf = (name) => join(here, 'springv', name);

function draw() {
  const { head } = json(join(K, 'map5s.json')), f = json(join(here, 'frames', 'rest.json')).frames[0];
  const { waters } = json(join(here, 'spring.json')), near = I.bondsOf(f);
  for (const [name, [part, blocks, moves]] of Object.entries(FOLDERS)) {
    const places = [];
    blocks.forEach(([q, s], w) => {
      const { i } = waters[q], first = near[i], second = I.secondsOf(near, i);
      const x = I.strained(I.placeOf(head, f, [{ q: i, by: [0, 0, 0] }, ...first, ...second]), s);
      const at = (k) => x.slice(9 * k, 9 * (k + 1)), four = [1, 2, 3, 4];
      const sets = part === 'four' ? [...four.map((k) => [k]), ...four.flatMap((k) => four.filter((l) => l > k)
        .map((l) => [k, l]))] : second.map((b, k) => (part === 'second' ? [5 + k]
        : [1 + first.findIndex((a) => a.q === b.over), 5 + k]));
      for (const mv of moves) {
        const c = mv.axis ? moved(at(0), mv.axis, mv) : at(0);
        sets.forEach((set, k) => places.push({ id: `s${w}.${mv.name}.${k}`, w, move: mv.name, water: q, strain: s,
          kind: set.length === 1 ? 'bond' : 'triple', x: [...c, ...set.flatMap(at)] }));
      }
    });
    mkdirSync(join(folderOf(name), 'shares'), { recursive: true });
    const write = (file, v) => writeFileSync(join(folderOf(name), file), `${JSON.stringify(v)}\n`);
    write('places.json', { what: 'none of its own (springv.mjs)', head, places: [], meets: {} });
    write('spring.json', { what: `springv.mjs draw, ${name}: bohr, the turned water first`, head, places });
    const jobs = I.listOf([], places).filter((j) => j.tier !== 'n'), dealt = {};
    const shares = Array.from({ length: SHARES }, () => []);
    for (const j of jobs) { dealt[j.tier] ??= 0; shares[dealt[j.tier]++ % SHARES].push(`${j.id} ${j.tier}`); }
    shares.forEach((v, k) => writeFileSync(join(folderOf(name), 'shares', `share_${k + 1}.list`),
      `${v.join('\n')}\n`));
    say(`${name}: ${places.length} places, ${jobs.length} solves, h ${dealt.h ?? 0}, w ${dealt.w ?? 0}`);
  }
}

// a move's energies, kJ/mol: the law's, the arms' words that it shares with the solves, and the electrons' solves
async function read() {
  const G = await import(join(K, 'grow5s.mjs')), R = await import(join(K, 'scripts4r.mjs'));
  const law = G.opened(new WebAssembly.Module(readFileSync(join(K, 'kernel_s5s.wasm'))));
  const r = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm')))), rows = [];
  r.X.m_boot(); r.X.k_reset();
  for (const name of Object.keys(FOLDERS)) {
    const dir = folderOf(name), { places, head } = json(join(dir, 'spring.json')), by = new Map(), at = new Map();
    const files = readdirSync(join(dir, 'shares')).map((k) => join(dir, 'shares', k, 'solves.jsonl'))
      .filter(existsSync);
    for (const l of files.flatMap((f) => I.linesOf(f))) if (l.why === 0) by.set(`${l.id} ${l.tier}`, l.said);
    for (const kind of ['bond', 'triple']) {
      const list = places.filter((p) => p.kind === kind), bond = kind === 'bond';
      if (!list.length) continue;
      const e = (bond ? G.pairsBy : G.thirdsBy)(law, list.map((p) => ({ c: p.x })));
      const arms = R.wordsOf(r, list.map((p) => ({ x: p.x })));
      list.forEach((p, i) => {
        const k = `${p.w} ${p.move}`, said = by.get(`${p.id} ${bond ? 'h' : 'w'}`);
        if (!at.has(k)) at.set(k, { p, law: 0.0, arms: 0.0, solved: 0.0, whole: true });
        const c = at.get(k); c.arms += arms[i]; c.law += I.lawOf(e[i]) + (bond ? 0.0 : I.KJ * I.farOf(head, p.x));
        if (said) c.solved += arms[i] + (I.KJ * (bond ? I.limitOf : I.thirdOf)(said)); else c.whole = false;
      });
    }
    const KINDS = [['turn', TURN], ['go', TRAVEL]];
    for (const [w, [q, s]] of FOLDERS[name][1].entries()) for (const [kind, size] of KINDS) {
      const h = kind === 'turn' ? (size * Math.PI) / 180.0 : size;
      for (const axis of AXES) {
        const c = [`${kind}.${axis}.${-size}`, 'rest', `${kind}.${axis}.${size}`].map((m) => at.get(`${w} ${m}`));
        if (!c.every(Boolean)) continue;
        const bend = (n) => ((c[0][n] - (2.0 * c[1][n])) + c[2][n]) / (h * h);
        rows.push({ name, water: q, strain: s, kind, axis, law: bend('law'), arms: bend('arms'),
          solved: c.every((x) => x.whole) ? bend('solved') : null });
      }
    }
  }
  writeFileSync(join(here, 'springv', 'readings.json'), `${JSON.stringify({ what: 'springv.mjs read: second slopes, '
    + 'kJ/mol a radian squared or an angstrom squared; the pairs\' step is not in', rows })}\n`);
  const f = (x) => (x === null ? 'none' : x.toFixed(1)).padStart(7);
  say('part      water  volume   move      law  solved  of both, the arms');
  for (const z of rows) say(`${z.name.padEnd(10)}${z.water}   ${(100 * z.strain).toFixed(0).padStart(4)}%   `
    + `${(z.kind + ' ' + z.axis).padEnd(6)}${f(z.law)} ${f(z.solved)} ${f(z.arms)}`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const verb = { draw, read }[process.argv[2]];
  if (verb) await verb(); else say('one of draw, read');
}

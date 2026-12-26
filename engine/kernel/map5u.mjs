// The maps of the whole's law (briefs/WHOLE.md, B1, B2, B9 and B13): the joined law's pairs and triples in a head
// with two more words, the small cloud's radius and the far third's damping, joined with what the kernel solves
// after.
// usage: node map5u.mjs [--from map5u.json] [--cloud n] [--damp n] [--cut n] [--add file]... [--name text]
//          [--thirds file] [--limit file] [--arms file] [--answers arms4d.json] [--known] [--out map5u.json]
//        node map5u.mjs --lay [map5u.json] [--wat dir]
//   --from    a file of maps in map5j.json's form or in map5u.json's; map5u.json beside this file where none is named
//   --cloud   the small cloud's radius, bohr, and --damp the far third's damping, one over bohr, 0 for none. A head
//             that comes without a radius takes it here
//   --cut     where the contacts' function ends, bohr: a contact inside it has its oxygens inside the pass's 14
//   --add     solved rows. A row is one of a file of maps, or a line of the solver's: a pair [hartree, x 18], what
//             the two hold past the two alone, or a triple [hartree, x 27], its third in one word. A row whose
//             coordinates stand in the map takes the place of its older solve and keeps its kind, and its other
//             words where the line has none. Any other row joins after the last. The flag is named once a file
//   --name    the kind of the rows that join from a solver's line, a new name after the older ones where none has it;
//             "a round's" where none is named
//   --thirds  a triple's third by second order in the three's own functions (l_third), lines [hartree, x 27]: it is
//             the row's first word, the flag of a second one is taken off, and the limit's part, which belonged to
//             the older solve, is 0.0
//   --limit   what the space's limit adds to a row (S4l), and --arms what the arms answer, a word a line
//   --answers what the arms answer, from the file that run4d.mjs formed (S4D_RESULTS.md), for every row and for the
//             head, whose charge and bendings become those of the water with its arms in their count. It stands
//             beside kernel_s4d.wasm and scripts4d.mjs, and it goes last: a triple's word is read on its other words
//   --known   a control, and no part of the law: a published rigid water in the place of every solve, on the same
//             places. Its density is known, so grow5u.mjs --slab --map reads on it what the fits, the walk and the
//             slab bring of their own. It goes alone and to a file of its own, by --out
//   --out     the maps' file, map5u.json beside this file where none is named
//   --lay     writes the fragments 9r_map5u.wat and 9u_map5u.wat of a file of maps, in src_s5u/ or --wat's folder
// The files of --thirds, --limit and --arms are {"pairs": [[hartree, x 18], ...], "thirds": [[hartree, x 27], ...]},
// bohr, O, H, H a water. A row is found by its coordinates, bit for bit, and one that no line names keeps its word.
// The parts are laid in the order --add, --thirds, --limit, --arms, --answers.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { draws, pairOf } from './grow5y.mjs';
import { shapeOf } from './grow5j.mjs';
import * as S from './scripts5u.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const WHICH = ['pairs', 'thirds'], SITES = { pairs: 18, thirds: 27 };
const need = (ok, what) => { if (!ok) throw new Error(what); };
const place = (c) => createHash('sha256').update(JSON.stringify(c)).digest('hex').slice(0, 16);
const parsed = (file) => JSON.parse(readFileSync(file, 'utf8'));
// the lines of a file, each with its number first and its coordinates after
function linesOf(file) {
  const j = parsed(file);
  return Object.fromEntries(WHICH.map((w) => [w, (j[w] ?? []).map((v) => {
    need(v.length === 1 + SITES[w] && v.every(Number.isFinite), `${basename(file)}: a line of ${w} has ${v.length} `
      + `words, and a number and ${SITES[w]} coordinates are ${1 + SITES[w]}`);
    return { e: v[0], c: v.slice(1) };
  })]));
}
const placesOf = (map) => Object.fromEntries(WHICH.map((w) => [w, new Map(map[w].map((p, i) => [place(p.c), i]))]));

// ---- the parts ----------------------------------------------------------------------------------------------------
// a kind's number by its name, the name after the last where the map has none of it
function kindOf(map, w, name) {
  const at = map.names[w].indexOf(name);
  return at < 0 ? map.names[w].push(name) - 1 : at;
}
// solved rows join the map: { joined, again } a list
export function added(map, file, name) {
  const j = parsed(file), whole = j.head !== undefined, from = whole ? S.readMaps(file) : linesOf(file);
  const at = placesOf(map), told = {};
  for (const w of WHICH) {
    told[w] = { joined: 0, again: 0 };
    for (const p of from[w]) {
      const own = whole ? { ...p, k: kindOf(map, w, from.names[w][p.k]) }
        : { ...(w === 'pairs' ? { solved: p.e } : { mean: p.e, more: 0.0, flag: 0 }), c: p.c };
      const i = at[w].get(place(p.c));
      if (i === undefined) {
        const bare = { k: whole ? own.k : kindOf(map, w, name), limit: 0.0, arms: 0.0 };
        at[w].set(place(p.c), map[w].push({ ...bare, ...own }) - 1);
        told[w].joined++;
      } else {
        map[w][i] = { ...map[w][i], ...own, k: map[w][i].k };
        told[w].again++;
      }
    }
  }
  return told;
}
// the lines of a file laid on the rows that they name, each by `lay(row, number)`: { laid, apart } a list, apart the
// lines whose coordinates no row has
export function laid(map, file, lay) {
  const from = linesOf(file), at = placesOf(map), told = {};
  for (const w of WHICH) {
    told[w] = { laid: 0, apart: 0 };
    for (const { e, c } of from[w]) {
      const i = at[w].get(place(c));
      if (i === undefined) { told[w].apart++; continue; }
      lay(map[w][i], e, w);
      told[w].laid++;
    }
  }
  return told;
}
// What the arms answer, laid on every row. The law bends each water by the head's bendings, and the arms' count makes
// them larger. So a triple's word is what the bending's third gains by that, and `share` times what the third holds
// past the bending's: the share that the solved triples of the file give. A pair's word is the file's own function of
// its place, and 0.0 over 30 kJ/mol, past the pairs that formed it. A head that has the held water keeps it.
export async function answered(map, file) {
  const A = await import('./scripts4d.mjs'), J = parsed(file), { charge, dipole, bend } = J.molecule, { head } = map;
  const V = A.load(join(here, 'kernel_s4d.wasm')), near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
  const grown = dipole[1] / dipole[0], [bare, whole] = bend.map((b) => near(head.bend, b));
  need(bare || whole, `the head's bendings ${head.bend} are neither the rigid water's nor the held one's`);
  need(J.third.share !== null, `${basename(file)} holds no share of a third by CCSD`);
  const q = whole ? head.q / grown : head.q, rigid = { ...head, q, bend: bend[0] };
  const held = whole ? head : { ...head, q: q * grown, bend: bend[1] };
  const waters = (c, l) => l.flatMap((w) => c.slice(9 * w, (9 * w) + 9));
  const of = (h, c, l) => S.answerOf({ head: h, rs: head.rs }, waters(c, l), {}).bend;
  const bending = (h, c) => [[0, 1], [0, 2], [1, 2]].reduce((s, l) => s - of(h, c, l), of(h, c, [0, 1, 2]));
  // a triple's two parts: what the bending's third gains, and what the third t holds past the rigid water's bending
  const parts = (c, t) => { const b = bending(rigid, c); return [bending(held, c) - b, t - b]; };
  const [xy, xx] = J.thirds.reduce(([p, r], [, field, , a, ...c]) => {
    const [gain, past] = parts(c, field);
    return [p + (past * ((J.third.share * a) - gain)), r + (past * past)];
  }, [0.0, 0.0]);
  const share = xy / xx;
  A.formed(V, { charge: charge[0], held: dipole[1], rest: dipole[0] },
    J.pairs.map(([, e, a, ...c]) => ({ e, a, c })));
  for (const p of map.pairs) p.arms = A.KJ * (p.solved + p.limit) < 30.0 ? A.part(V, p.c) : 0.0;
  for (const p of map.thirds) {
    const [gain, past] = parts(p.c, p.mean + p.more + p.limit);
    p.arms = gain + (share * past);
  }
  map.head = held;
  return share;
}
const third = (p, e, w) => {
  need(w === 'thirds', '--thirds names a pair');
  Object.assign(p, { mean: e, more: 0.0, flag: 0, limit: 0.0 });
};

// The published water of --known, TIP4P/2005: the arm and the seat, angstrom, half the angle, degrees, the charge of
// a hydrogen, the well, kelvin, and the size, angstrom. It is rigid, so no row has a third, and nothing bends.
const KNOWN = { arm: 0.9572, half: 52.26, seat: 0.1546, q: 0.5564, well: 93.2, size: 3.1589 };
const BOHR = 0.529177210903, HARTREE = 2625.49963948, KB = 0.0083144626, WALL = 600;
export function known(map) {
  const [arm, seat, size] = ['arm', 'seat', 'size'].map((w) => KNOWN[w] / BOHR), { q } = KNOWN;
  const half = (KNOWN.half * Math.PI) / 180.0, well = (KNOWN.well * KB) / HARTREE;
  const head = { ...map.head, q, arm, seat, bend: [1e-9, 1e-9, 1e-9], sin: Math.sin(half), cos: Math.cos(half),
    c6: 4.0 * well * (size ** 6) };
  const over = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  // each water of a row in the model's shape: its oxygen, its bisector and its plane stay
  const relaid = (c) => Array.from({ length: c.length / 9 }, (_, w) => {
    const at = (a) => c.slice((9 * w) + (3 * a), (9 * w) + (3 * a) + 3), [O, a, b] = [0, 1, 2].map(at);
    const z = over(O.map((x, k) => (a[k] + b[k]) - (2.0 * x))), d = a.map((x, k) => x - b[k]);
    const along = d.reduce((s, x, k) => s + (x * z[k]), 0.0), x = over(d.map((v, k) => v - (along * z[k])));
    const arms = [1.0, -1.0].map((s) => O.map((v, k) => v + (arm * ((head.cos * z[k]) + (s * head.sin * x[k])))));
    return [O, ...arms];
  });
  const up = seat / (2.0 * arm * head.cos), apart = (u, v) => Math.hypot(...u.map((x, k) => x - v[k]));
  const sites = ([O, a, b]) => [O.map((v, k) => ((1.0 - (2.0 * up)) * v) + (up * (a[k] + b[k]))), a, b];
  const energy = ([one, two]) => {
    const [s, t] = [one, two].map(sites), Q = [-2.0 * q, q, q], r6 = (size / apart(one[0], two[0])) ** 6;
    const pull = s.flatMap((u, i) => t.map((v, j) => (Q[i] * Q[j]) / apart(u, v))).reduce((e, x) => e + x, 0.0);
    return pull + (4.0 * well * ((r6 * r6) - r6));
  };
  // its own wall beside the map's places: pairs drawn at every turn, their oxygens 1.6 to 2.7 angstrom apart
  const draw = draws(26), shape = shapeOf(head), wall = Array.from({ length: WALL }, (_, i) => {
    const to = draw.unit(3).map((x) => (x * (1.6 + ((1.1 * i) / WALL))) / BOHR);
    return { k: 0, c: pairOf(shape, draw.unit(4), to) };
  });
  const pairs = [...map.pairs, ...wall].map((p) => [p, relaid(p.c)]).map(([p, w]) => ({ ...p, solved: energy(w),
    limit: 0.0, arms: 0.0, c: w.flat(2) })).filter((p) => p.solved * HARTREE < 1000.0);
  const thirds = map.thirds.map((p) => ({ ...p, mean: 0.0, more: 0.0, limit: 0.0, arms: 0.0, flag: 0,
    c: relaid(p.c).flat(2) }));
  return { ...map, by: 'a published rigid water on the same places, a control', head, pairs, thirds };
}

// ---- the call -----------------------------------------------------------------------------------------------------
async function main(args) {
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or), beside = (f) => join(here, f);
  const say = (s) => console.log(s), own = beside('map5u.json');
  if (args.includes('--lay')) {
    const file = after('--lay'), map = S.readMaps(file && !file.startsWith('--') ? resolve(file) : own);
    const wat = resolve(after('--wat', beside('src_s5u')));
    for (const [name, text] of S.fragments(map)) writeFileSync(join(wat, name), text);
    say(`${map.pairs.length} pairs and ${map.thirds.length} triples are in 9r_map5u.wat and 9u_map5u.wat`);
    return;
  }
  const from = resolve(after('--from', own));
  need(existsSync(from), `no file of maps at ${from}`);
  const map = S.readMaps(from), { head } = map;
  const word = (w, flag, or) => (args.includes(flag) ? Number(after(flag)) : head[w] ?? or);
  const rs = word('rs', '--cloud'), damp = word('damp', '--damp', 0), cut = word('cut', '--cut');
  need(rs > 0.0 && damp >= 0.0, `the small cloud's radius is ${rs} and the damping ${damp}`);
  need(cut > 2.0 && cut + head.arm <= 14.0, `the contacts' function ends at ${cut} bohr, and 14 less an arm is the `
    + 'farthest');
  map.head = Object.fromEntries(S.HEAD.map(([w]) => [w, { rs, damp, cut }[w] ?? head[w]]));
  args.forEach((a, i) => {
    if (a !== '--add') return;
    const told = added(map, resolve(args[i + 1]), after('--name', "a round's"));
    for (const w of WHICH) {
      say(`${basename(args[i + 1])}: ${told[w].joined} ${w} join and ${told[w].again} are solved again`);
    }
  });
  const parts = [['--thirds', third], ['--limit', (p, e) => { p.limit = e; }], ['--arms', (p, e) => { p.arms = e; }]];
  for (const [flag, lay] of parts) {
    if (!args.includes(flag)) continue;
    const told = laid(map, resolve(after(flag)), lay);
    for (const w of WHICH) {
      say(`${flag}: ${told[w].laid} ${w} take their word, and ${told[w].apart} lines name no row`);
    }
  }
  if (args.includes('--answers')) {
    const share = await answered(map, resolve(after('--answers')));
    say(`--answers: the head holds the water with its arms in their count, every row its word; a third holds `
      + `${share.toFixed(3)} more of what it is past the bending's`);
  }
  for (const w of WHICH) {
    need(map[w].length <= S.room(w), `${map[w].length} ${w}, and the map has room for ${S.room(w)}`);
  }
  const to = resolve(after('--out', own));
  if (args.includes('--known')) {
    need(to !== own, '--known is a control, and it is written by --out to a file of its own');
    Object.assign(map, known(map));
  }
  S.writeMaps(to, map);
  say(`${map.pairs.length} pairs and ${map.thirds.length} triples are in ${basename(to)}`);
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`map5u: ${e.message ?? e}`); process.exit(1); });
}

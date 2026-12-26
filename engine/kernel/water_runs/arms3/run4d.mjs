// The runs of what the arms answer (briefs/ARMS.md, parts 3 and 4): one water, the pairs and the triples of
// s4d_runs/places4d.json with their arms moved, the function, and each row's part of a map.
// usage: node run4d.mjs lone          one water by CCSD(T): its curves, its 196 places and its five, the 196 again in
//                                     the wider space, then the held water in a field of 2^-8 along x, y, z: where
//                                     it rests, its colours, dipole, charge, bendings, in aug-cc-pVDZ and at the limit
//        node run4d.mjs pairs a/b     slice a of b of the pairs, twelve solves each by CCSD(T); the energy at rest is
//                                     the file's
//        node run4d.mjs shifts a/b    each pair of the file at its thirteen places, the way to the limit alone
//        node run4d.mjs limit a/b     twelve of the bound pairs again: at each of their thirteen places the pair's way
//                                     to the limit of its space, l_part(0) of kernel_s4l.wasm
//        node run4d.mjs thirds a/b    slice a of b of the triples, at rest and eighteen solves each by second order,
//                                     every part in the three's functions, by l_third of kernel_s4l.wasm
//        node run4d.mjs share a/b     four of the triples again by CCSD and by second order off the same solves, each
//                                     part in its own functions: the lowest third, the highest, the eighth in from each
//        node run4d.mjs bond          the deepest pair of the map, i 315, by second order on that method's own lone
//                                     water and by CCSD(T): its given arm, its answer
//        node run4d.mjs form          the function of the pairs' answers and the thirds' share, into arms4d.json. Two
//                                     shares carry a few solves of a higher kind to the many: a pair's answer at its
//                                     limit over its answer in aug-cc-pVDZ, and a third's by CCSD over second order's
//        node run4d.mjs rows --map FILE --out FILE     each row's part of a map, for map5j.mjs --arms:
//                                     {"pairs": [[hartree, x 18], ...], "thirds": [[hartree, x 27], ...]}, the
//                                     coordinates as the map has them
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --only i,j      a slice takes these places alone, by their i
//   --kernel path   the module of the arms, kernel_s4d.wasm beside this file where none is named
//   --solver path   the module that solves, kernel_s4b.wasm beside this file, whose fragments the arms' module holds.
//                   kernel_s4l.wasm stands beside this file too
//   --runs dir      the folder of the solves, s4d_runs beside this file where none is named
//   --answers path  what `form` writes and `rows` reads, arms4d.json beside this file where none is named
//   --short         `form` writes with places missing and says how many; without it nothing is written
// `pairs`, `limit`, `thirds` and `share` begin with `lone`, whose curves say how far an arm is moved.
//
// A solve is a line of <runs>/<verb>_<a>of<b>.jsonl the moment it stands, so a slice that stopped goes on, under the
// same b or another. A line is a JSON object:
//   { "part", "i", "at", "place", "by", "module", "arm", "why", "level", "seconds" }
//   i is the body's i in places4d.json, 0 for one water. at is the first 16 digits of the sha-256 of its coordinates
//   as JSON. place is the place in the body's list (PINS4D_SHAPE.md), "kind.place" for one water and
//   "axis.sign.place" for one in a field. by is how far the moved water's arms and angle stand off rest, bohr and
//   radians; a line stands where they are the asked ones within 1e-10. module is the first 16 digits of the sha-256 of
//   the module that solved it: kernel_s4l.wasm for the parts `wide`, `shift` and `three`, the solver for the others.
//   arm is (x, z) of an arm's end. why is 0, or the code of a refusal, and then the line ends there. level holds
//   b_level(j, k), a row a solve j, by the mean field, second order, CCSD and CCSD(T) as far as the solve went, or
//   l_part(0) alone for `shift`. seconds are a processor's. arm and level are f64 by their bits.
//
// arms4d.json; a decimal is the shortest that gives the f64 back, lengths in bohr, energies in hartree:
//   { "what", "solver", "module", "missing", "arm": [x, z],
//     "lone": { "colours" cm^-1, "widths", "means" },   the bend, then the two stretches, at the limit of its space
//     "molecule": { "dipole", "charge", "bend" },       each [rigid, held]
//     "limit": { "share", "pairs" },                    a pair's answer at its limit over the other, and on how many
//     "function": { "rate", "ridge", "left", "numbers", "factor" },   the charges' factor times the nine charge terms
//     "third": { "number", "second", "share" },     a third's answer over its mean-field energy; by second order
//                                                    alone; CCSD's share of second order's answer
//     "pairs": [ [i, E, A at the limit, x 18] ], "limits": [ [i, A in aug-cc-pVDZ, A at the limit] ],
//     "thirds": [ [i, mean field's third, the third by second order, A by second order, x 27] ],
//     "shares": [ [i, A by CCSD, A by second order] ] }
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts4d.mjs';
import { BOHR, DEBYE, FLAT, KJ, bits, f64, here, moved, rms, solved, upTo, used, with1 } from './scripts4d.mjs';

const me = fileURLToPath(import.meta.url), FIELD = 2 ** -8, WIDE = join(here, 'kernel_s4l.wasm');
const stop = (why) => { console.log(`S4d runs: ${why}`); process.exit(1); };
const sum = (list, f) => list.reduce((s, v, i) => s + f(v, i), 0), kj = (v, n = 3) => (KJ * v).toFixed(n);
const place = (c) => createHash('sha256').update(JSON.stringify(c)).digest('hex').slice(0, 16);

// ---- the lines that stand, and the solves that are missing --------------------------------------------------------
// a book of the runs of one solver: its molecule's shape, and level(part, i, at, place, by, solve), a kept solve or a
// new one. A book with no solver (`read`) says no to a solve that no line holds.
export function opened({ runs = join(here, 's4d_runs'), solver = join(here, 'kernel_s4b.wasm'), file = null } = {}) {
  const module = S.digest(solver).slice(0, 16), wide = S.digest(WIDE).slice(0, 16), X = {};
  // `wide`, one water in the wider space, `shift`, a pair's way to its limit, and `three`, a third in the three's
  // functions, are kernel_s4l.wasm's; every other part is the solver's
  const spaces = { wide: 2, shift: 1, three: 1 };
  const of = (part) => (part in spaces ? { by: wide, path: WIDE } : { by: module, path: solver });
  const read = (path) => readFileSync(path, 'utf8').split('\n').flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  });
  const S4b = join(here, 's4b_runs', 'molecule_1of1.jsonl');
  const molecule = read(S4b).find((l) => l.why === 0 && l.module === module);
  if (!molecule) throw new Error(`no line of the molecule by ${solver} in ${S4b}`);
  const lines = new Map(), names = existsSync(runs) ? readdirSync(runs).filter((f) => f.endsWith('.jsonl')) : [];
  const key = (part, at, where) => `${part} ${at} ${where}`;
  for (const l of names.flatMap((f) => read(join(runs, f)))) {
    if (l.why !== 0 || l.module !== of(l.part).by || l.arm.join() !== molecule.arm.join()) continue;
    lines.set(key(l.part, l.at, l.place), l);
  }
  const own = file && join(runs, file), arm = f64(molecule.arm);
  if (own && existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  const book = { runs, module, arm, charge: f64(molecule.charge), solves: 0 };
  book.level = (part, i, at, where, by, solve) => {
    const k = lines.get(key(part, at, where));
    if (k && k.by.every((v, c) => Math.abs(v - by[c]) < 1e-10)) return f64(k.level);
    if (!own) throw new Error(`no line of ${part} ${i}, place ${where}, in ${runs}`);
    const { by: name, path } = of(part);
    if (!X[name]) {
      mkdirSync(runs, { recursive: true });
      X[name] = S.load(path);
    }
    X[name].b_basis(spaces[part] ?? 1);
    const head = { part, i, at, place: where, by, module: name, arm: molecule.arm }, from = used();
    const write = (l) => { appendFileSync(own, `${JSON.stringify(l)}\n`); };
    let level;
    try { level = solve(X[name]); } catch (e) {
      if (e.why) write({ ...head, why: e.why });
      throw e;
    }
    const line = { ...head, why: 0, level: bits(level), seconds: +(used() - from).toFixed(2) };
    write(line);
    lines.set(key(part, at, where), line);
    book.solves++;
    return level;
  };
  return book;
}

// ---- the bodies ---------------------------------------------------------------------------------------------------
// two or three waters laid on kernel_s4l.wasm and solved by its l_pair or its l_third
function called(X, kind, body) {
  S.lay(X, kind === 'pair' ? 'p' : 't', body.map(S.nuclei));
  if (X[`l_${kind}`]() !== 1) {
    throw Object.assign(new Error(`l_${kind} refused, code ${X.p_why()}`), { why: X.p_why() });
  }
  return X;
}
// one water at a reach: its curves and places by CCSD(T), its five places by any method
const alone = (book, reach) => (kind, i, by) => {
  const part = reach === 3 ? 'lone' : `lone${reach}`;
  return book.level(part, 0, 'water', `${kind}.${i}`, by, (X) => {
    X.b_reach(reach);
    return solved(X, 'e', [moved(FLAT, book.arm, by)]).map((l) => l.slice(0, reach + 1));
  })[0];
};
// the same place at the limit of its space: CCSD(T) here, and what second order gains from here to the limit. The mean
// field is the wider space's; the correlation goes on as the cube of the space's number, 2 here and 3 there
const limit = (book) => (kind, i, by) => {
  const [field, second, , whole] = alone(book, 3)(kind, i, by);
  const [far, last] = book.level('wide', 0, 'water', `${kind}.${i}`, by, (X) => {
    X.b_reach(1);
    return solved(X, 'e', [moved(FLAT, book.arm, by)]).map((l) => l.slice(0, 2));
  })[0];
  return whole - second + last + (8 / 19) * ((last - far) - (second - field));
};
const narrow = (book) => (...a) => alone(book, 3)(...a)[3];
// the lone water: its curves in aug-cc-pVDZ, which say how far an arm is moved, and its levels on the surface at the
// limit. Its last five places are the bodies' own method's
const surface = (book) => (kind, i, by) => (kind === 2 && i < S.EVEN ? limit : narrow)(book)(kind, i, by);
export const lone = (book, V) => S.lone(V, book.arm, surface(book));
export const five = (book, V, reach) => S.five(V, (...a) => alone(book, reach)(...a)[reach]);
// a pair's answer, its places by CCSD(T); at the limit of its space each place takes its own shift
export function pairOf(book, V, { i, c, e }, limit = false) {
  const body = S.body(c, book.arm), at = place(c);
  const shift = (n, by, w) => book.level('shift', i, at, n, by, (X) => {
    X.b_reach(1);
    return [[called(X, 'pair', with1(body, book.arm, w, by)).l_part(0)]];
  })[0][0];
  return S.pair(V, (n, by, w) => (limit ? shift(n, by, w) : 0) + (n === 0 && e ? f64(e[2])
    : book.level('pairs', i, at, n, by, (X) => {
      X.b_reach(3);
      return solved(X, 'p', with1(body, book.arm, w, by)).slice(2);
    })[0][3]));
}
export const energy = ({ e }) => (e ? f64(e[2]) - f64(e[0]) - f64(e[1]) : 0);
// a third's answer by second order, every part in the three's functions. A moved water gains by the others' functions
// alone, and that gain is taken off its move: what it gains is its energy there less its energy in its own functions
export const thirdOf = (book, V, { i, c }) => {
  const body = S.body(c, book.arm), at = place(c), rest = [];
  const own = upTo(5, (k) => alone(book, 1)(2, S.EVEN + k, S.moves(V, 2, S.EVEN + k))[1]);
  return S.third(V, (n, by, w) => {
    const l = book.level('three', i, at, n, by, (X) => {
      X.b_reach(1);
      called(X, 'third', with1(body, book.arm, w, by));
      return upTo(7, (j) => upTo(2, (k) => X.b_level(j, k)));
    }).map((r) => r[1]);
    if (n === 0) rest.push(...l);
    const gain = n === 0 ? 0 : (l[w] - rest[w]) - (own[[1, 2, 1, 2, 3, 4][(n - 1) % 6]] - own[0]);
    return [l[6] - gain, ...S.TWO.map((two, p) => l[3 + p] - (two.includes(w) ? gain : 0))];
  });
};
// what three waters at rest hold past their pairs in the three's functions: the mean field's third, and second order's
export const heldBy = (book, { i, c }) => {
  const l = book.level('three', i, place(c), 0, [0, 0, 0], () => { throw new Error(`no triple ${i} at rest`); });
  return [0, 1].map((k) => l[6][k] - l[3][k] - l[4][k] - l[5][k] + l[0][k] + l[1][k] + l[2][k]);
};
// the same by CCSD and by second order off the same solves, each part in its own functions: CCSD's share is one over
// the other
const sharedOf = (book, V, { i, c }) => [2, 1].map((method) => {
  const body = S.body(c, book.arm), at = place(c);
  five(book, V, method);
  return S.third(V, (n, by, w) => {
    const l = book.level('share', i, at, n, by, (X) => {
      X.b_reach(2);
      return solved(X, 't', with1(body, book.arm, w, by)).map((r) => r.slice(0, 3));
    }).map((r) => r[method]);
    return [l[6], l[3], l[4], l[5]];
  });
});
// the held water: the solves in fields along x, y, z, each at rest and with a coordinate moved by -h and +h
function held(book, V) {
  const at = (n) => (n === 0 ? [0, 0, 0] : S.moves(V, 3, n));
  const one = (axis, s, n) => book.level('field', 0, 'water', `${axis}.${s}.${n}`, at(n), (X) => {
    X.b_reach(3);
    return solved(X, 'e', [moved(FLAT, book.arm, at(n))], 3, upTo(3, (k) => (k === axis ? s * FIELD : 0)));
  })[0][3];
  const e = upTo(3, (axis) => [-1, 1].map((s) => upTo(7, (n) => one(axis, s, n))));
  const rest = alone(book, 3)(2, S.EVEN, [0, 0, 0])[3];
  const mu = [0, 1, 2, 5, 6].map((n) => (e[2][0][n] - e[2][1][n]) / (2 * FIELD)), mean = V.v_held(...mu);
  const bend = e.map((two) => {
    const rigid = -(two[0][0] + two[1][0] - 2 * rest) / FIELD ** 2;
    const arms = sum(two, (l) => V.v_answer(...l.slice(1).map((v) => v - l[0])));
    return [rigid, rigid - arms / FIELD ** 2];
  });
  if (V.v_refusals()) throw new Error(`the held water is refused, code ${V.v_why()}`);
  return { dipole: [mu[0], mean], charge: [book.charge, book.charge * mean / mu[0]],
    bend: [0, 1].map((k) => bend.map((b) => b[k])) };
}
// where one water rests: the least place of the surface through its places, seven an arm and seven the angle, its two
// arms one length. The arm in bohr past the given one, the angle in radians past the given angle
function least(V, at) {
  const by = upTo(S.EVEN, (i) => S.moves(V, 2, i)), e = by.map((b, i) => at(2, i, b)), low = Math.min(...e);
  const [X, T] = [0, 2].map((c) => [...new Set(by.map((b) => b[c]))].sort((a, b) => a - b)), seen = new Map();
  by.forEach(([x, y, t], i) => [[x, y, t], [y, x, t]].forEach((k) => seen.set(k.join(), e[i] - low)));
  const through = (L, x) => L.map((p) => L.reduce((w, q) => (q === p ? w : (w * (x - q)) / (p - q)), 1));
  const E = (x, t) => {
    const a = through(X, x), c = through(T, t);
    return sum(X, (p, i) => sum(X, (q, j) => sum(T, (u, k) => a[i] * a[j] * c[k] * seen.get([p, q, u].join()))));
  };
  const h = 1e-3;
  let [x, t] = [0, 0];
  for (let turn = 0; turn < 8; turn++) {
    const o = E(x, t), [r, l, u, d] = [E(x + h, t), E(x - h, t), E(x, t + h), E(x, t - h)];
    const cross = (E(x + h, t + h) - E(x + h, t - h) - E(x - h, t + h) + E(x - h, t - h)) / 4;
    const [gx, gt, xx, tt] = [(r - l) / 2, (u - d) / 2, r + l - 2 * o, u + d - 2 * o], D = xx * tt - cross * cross;
    x -= (h * (gx * tt - gt * cross)) / D;
    t -= (h * (gt * xx - gx * cross)) / D;
  }
  return [x, t];
}
// the lone water's own numbers, read where it stands and nothing has pulled it since
const own = (V) => ({ colours: S.colours(V), widths: [V.v_width(0), V.v_width(1)],
  means: upTo(3, (k) => V.v_mean(k)) });

// what the lines of the runs hold of the pairs, for the gate: a row a pair whose places all stand, and the charge
export function kept(V, book = opened()) {
  let water;
  try { lone(book, V); water = held(book, V); } catch { return { pairs: [] }; }
  const { dipole: [rest, mean] } = water, pairs = S.places().pairs.flatMap((p) => {
    try {
      return [{ i: p.i, c: S.body(p.c, book.arm).flat(2), e: energy(p), a: pairOf(book, V, p) }];
    } catch { return []; }
  });
  return { charge: { charge: book.charge, held: mean, rest }, pairs };
}

// ---- the verbs ----------------------------------------------------------------------------------------------------
// the bond of the first measurements: its waters are laid at the kernel's own shape
const BOND = { i: 315, c: [0, 0, 0, 0.4711002345948365, -0.9042287939195027, -1.515361816947709,
  1.5830111380208018, 0.2408600835398365, 0.8786061325251264, -3.8238263463220523, -2.61386779841133,
  3.232759505027077, -2.4536936058386942, -1.8311148040075702, 2.313020084180606, -5.113891851818703,
  -1.3219725498834316, 3.2839868162018853] };
// four thirds in the order of their energies, and twelve pairs evenly over those bound by 6 kJ/mol and more
const four = (list) => {
  const l = [...list].sort((a, b) => a.third - b.third);
  return [0, 8, l.length - 9, l.length - 1].map((k) => l[k]);
};
const twelve = (list) => {
  const l = list.filter((p) => KJ * energy(p) < -6).sort((a, b) => energy(a) - energy(b));
  return upTo(12, (k) => l[Math.round((k * (l.length - 1)) / 11)]);
};
const over = (list, x, y) => sum(list, (l) => x(l) * y(l)) / sum(list, (l) => x(l) ** 2);
const VERBS = {
  lone(V, { book }) {
    const say = (v, n) => v.map((x) => x.toFixed(n)).join(', ');
    for (const [where, at] of [['in aug-cc-pVDZ', narrow], ['at the limit of its space', surface]]) {
      S.lone(V, book.arm, at(book));
      const w = own(V), m = held(book, V), [x, t] = least(V, at(book)), r = Math.hypot(...book.arm);
      console.log(`S4d lone, ${where}: it rests with its arms at ${(r + x).toFixed(4)} bohr, `
        + `${(BOHR * (r + x)).toFixed(4)} angstrom, and ${(S.DEGREES * (2 * Math.atan2(...book.arm) + t)).toFixed(2)} `
        + 'degrees apart');
      console.log(`  its bend and its two stretches ${say(w.colours, 0)} a cm, its mean arm `
        + `${(w.means[0]).toFixed(4)} bohr past the given one, the widths ${say(w.widths, 4)} bohr and radians`);
      console.log(`  rigid and held: the dipole ${say(m.dipole.map((v) => v * DEBYE), 4)} D, the charge `
        + `${say(m.charge, 5)} e, the bendings ${say(m.bend[0], 3)} and ${say(m.bend[1], 3)} bohr^3`);
    }
    console.log(`  ${book.solves} solves`);
  },
  bond(V, { book }) {
    const at = place(BOND.c), body = S.body(BOND.c, book.arm);
    const read = (method, reach, water, part) => {
      S.lone(V, book.arm, water);
      const alone = [S.colours(V), V.v_mean(1)], e = [];
      const a = S.pair(V, (n, by, w) => {
        e[n] = book.level(part, BOND.i, at, n, by, (X) => {
          X.b_reach(reach);
          return solved(X, 'p', with1(body, book.arm, w, by)).map((l) => l.slice(0, reach + 1));
        }).map((l) => l[reach]);
        return e[n][2];
      });
      // the first water's one arm or the other gives the bond: the one that grows the most
      const each = [0, 1].flatMap((w) => { V.v_water(3, w); const c = S.colours(V);
        return [0, 1].map((k) => ({ grown: V.v_mean(k) - alone[1], c })); });
      const { grown, c } = each.reduce((p, q) => (q.grown > p.grown ? q : p));
      console.log(`S4d bond, ${method}: one water ${alone[0].map((v) => v.toFixed(0)).join(', ')} a cm; the pair `
        + `${kj(e[0][2] - e[0][0] - e[0][1], 2)} kJ/mol, its arms answer ${kj(a)}; the given arm grows by `
        + `${(BOHR * grown).toFixed(4)} angstrom, its water's colours move by `
        + `${c.map((v, k) => (v - alone[0][k]).toFixed(0)).join(', ')}`);
    };
    read('second order', 1, (kind, i, by) => book.level('second', 0, 'water', `${kind}.${i}`, by, (X) => {
      X.b_reach(1);
      return solved(X, 'e', [moved(FLAT, book.arm, by)]).map((l) => l.slice(0, 2));
    })[0][1], 'bond1');
    read('CCSD(T)', 3, narrow(book), 'bond3');
    read('CCSD(T), one water at its limit', 3, surface(book), 'bond3');
  },
  pairs(V, { book, mine }) {
    lone(book, V);
    const list = mine(S.places().pairs), got = each('pair', list, (p) => pairOf(book, V, p), energy);
    console.log(`S4d pairs: ${got.length} of ${list.length} stand, ${book.solves} solves; the answers `
      + `${kj(sum(got, (g) => g.a) / got.length)} kJ/mol in the mean, `
      + `${kj(Math.min(...got.map((g) => g.a)))} the lowest`);
  },
  // the pair's way to its limit at each of its thirteen places, and no other solve
  shifts(V, { book, mine }) {
    lone(book, V);
    for (const { i, c } of mine(S.places().pairs)) {
      const body = S.body(c, book.arm), at = place(c), from = Date.now();
      S.pair(V, (n, by, w) => book.level('shift', i, at, n, by, (X) => {
        X.b_reach(1);
        return [[called(X, 'pair', with1(body, book.arm, w, by)).l_part(0)]];
      })[0][0]);
      console.log(`${i}: the way to the limit at thirteen places, ${((Date.now() - from) / 1000).toFixed(0)} s`);
    }
  },
  limit(V, { book, mine }) {
    lone(book, V);
    const two = [], list = mine(twelve(S.places().pairs)), got = each('pair', list, (p) => {
      two.push([pairOf(book, V, p), pairOf(book, V, p, true)]);
      return two.at(-1)[1];
    }, energy);
    console.log(`S4d limit: ${got.length} of ${list.length} stand, ${book.solves} solves; at the limit of its space a `
      + `pair's answer is ${over(two, (t) => t[0], (t) => t[1]).toFixed(3)} of its answer in aug-cc-pVDZ`);
  },
  thirds(V, { book, mine }) {
    lone(book, V);
    five(book, V, 1);
    const list = mine(S.places().thirds), got = each('triple', list, (p) => thirdOf(book, V, p), (p) => p.third);
    const field = ({ p }) => heldBy(book, p)[0], k = over(got, field, ({ a }) => a);
    console.log(`S4d thirds: ${got.length} of ${list.length} stand, ${book.solves} solves; a third's answer is `
      + `${k.toFixed(3)} of its mean field's, ${kj(rms(got.map((g) => g.a - k * field(g))))} kJ/mol rms left`);
  },
  share(V, { book, mine }) {
    lone(book, V);
    const two = [], list = mine(four(S.places().thirds)), got = each('triple', list, (p) => {
      two.push(sharedOf(book, V, p));
      return two.at(-1)[0];
    }, (p) => p.third);
    console.log(`S4d share: ${got.length} of ${list.length} stand, ${book.solves} solves; by CCSD a third's answer is `
      + `${over(two, (t) => t[1], (t) => t[0]).toFixed(3)} of second order's`);
  },
  form(V, { book, short, answers, wasm }) {
    lone(book, V);
    const w = own(V), m = held(book, V), missing = {};
    const charge = { charge: book.charge, held: m.dipole[1], rest: m.dipole[0] };
    const all = (name, list, f) => {
      const got = list.flatMap((p) => { try { return [{ p, a: f(p) }]; } catch { return []; } });
      missing[name] = list.length - got.length;
      return got;
    };
    const { pairs, thirds } = S.places(), P = all('pairs', pairs, (p) => pairOf(book, V, p));
    const L = all('limit', twelve(pairs), (p) => [pairOf(book, V, p), pairOf(book, V, p, true)]);
    five(book, V, 1);
    const T = all('thirds', thirds, (p) => thirdOf(book, V, p));
    const C = all('share', four(thirds), (p) => sharedOf(book, V, p));
    const lacks = Object.entries(missing).filter(([, n]) => n).map(([name, n]) => `${n} of ${name}`).join(', ');
    if (lacks && !short) stop(`missing ${lacks}; --short writes what stands`);
    // the shares that a few solves of a higher kind give the many: a pair's at its limit, a third's by CCSD
    const reach = over(L, ({ a }) => a[0], ({ a }) => a[1]), share = over(C, ({ a }) => a[1], ({ a }) => a[0]);
    if (!Number.isFinite(reach)) stop('no pair stands at its limit');
    const held3 = T.map(({ p, a }) => ({ p, a, e: heldBy(book, p) })), k = over(held3, ({ e }) => e[0], ({ a }) => a);
    const rows = P.map(({ p, a }) => ({ i: p.i, c: S.body(p.c, book.arm).flat(2), e: energy(p), a: reach * a }));
    const left = S.formed(V, charge, rows), bound = rows.flatMap((r, i) => (r.e < 0 ? [V.v_left(i)] : []));
    const known = Number.isFinite(share);
    const put = [['what', 'what the arms of water answer to a neighbour, by the kernel\'s own solves '
      + '(briefs/ARMS.md)'], ['solver', book.module], ['module', S.digest(wasm)], ['missing', missing],
    ['arm', book.arm], ['lone', w], ['molecule', m], ['limit', { share: reach, pairs: L.length }],
      ['function', { rate: V.v_const(1), ridge: V.v_const(2), left, numbers: upTo(14, (j) => V.v_number(j)),
        factor: book.charge ** 2 * ((charge.held / charge.rest) ** 2 - 1) }],
      ['third', { number: known ? k * share : null, second: k, share: known ? share : null }]];
    const tables = [['pairs', rows.map((r) => [r.i, r.e, r.a, ...r.c])],
      ['limits', L.map(({ p, a }) => [p.i, ...a])],
      ['thirds', held3.map(({ p, a, e }) => [p.i, ...e, a, ...S.body(p.c, book.arm).flat(2)])],
      ['shares', C.map(({ p, a }) => [p.i, ...a])]];
    writeFileSync(answers, `{${[...put.map(([n, v]) => `"${n}":${JSON.stringify(v)}`),
      ...tables.map(([n, r]) => `"${n}":[\n${r.map((v) => JSON.stringify(v)).join(',\n')}\n]`)].join(',\n')}}\n`);
    console.log(`S4d form: ${rows.length} pairs, at their limit ${reach.toFixed(3)} of the answer in aug-cc-pVDZ on `
      + `${L.length}, ${kj(rms(L.map(({ a }) => a[1] - reach * a[0])))} of ${kj(rms(L.map(({ a }) => a[1])))} kJ/mol `
      + `rms left; the rate ${V.v_const(1).toFixed(1)} a bohr, the ridge ${V.v_const(2).toExponential(0)}; a pair left `
      + `out ${kj(left)} rms by the weights, a bound one ${kj(rms(bound))}`);
    const misses = held3.map(({ a, e }) => a - k * e[0]);
    console.log(`  a third's answer is ${k.toFixed(3)} of its mean field's by second order, ${kj(rms(misses))} of `
      + `${kj(rms(T.map(({ a }) => a)))} rms left; CCSD's share ${share.toFixed(3)} on ${C.length}; wrote ${answers}`
      + `${lacks ? `, without ${lacks}` : ''}`);
  },
  rows(V, { answers, map, out }) {
    if (!map || !out) stop('rows takes --map FILE and --out FILE');
    const [J, M] = [answers, map].map((path) => JSON.parse(readFileSync(path, 'utf8'))), k = J.third.number;
    if (k === null) stop(`${answers} holds no share of a third by CCSD`);
    S.formed(V, { charge: J.molecule.charge[0], held: J.molecule.dipole[1], rest: J.molecule.dipole[0] },
      J.pairs.map(([, e, a, ...c]) => ({ e, a, c })));
    const pairs = M.pairs.map((r) => { const c = r.slice(-18); return [S.part(V, c), ...c]; });
    // a triple's row is its kind and its mean field's third, or, in map4b.json's form, its third and its kind
    const thirds = M.thirds.map((r) => [k * (r.length > 29 ? r[1] : r[0]), ...r.slice(-27)]);
    const table = (n, r) => `"${n}":[\n${r.map((v) => JSON.stringify(v)).join(',\n')}\n]`;
    writeFileSync(out, `{"what":"what the arms answer, hartree, a row of ${map.split('/').pop()}",\n`
      + `${table('pairs', pairs)},\n${table('thirds', thirds)}}\n`);
    const said = (list) => {
      const v = list.map((r) => r[0]);
      return `${v.length}, ${kj(rms(v))} kJ/mol rms, ${kj(Math.min(...v))} to ${kj(Math.max(...v))}`;
    };
    console.log(`S4d rows: the pairs ${said(pairs)}; the thirds ${said(thirds)}; wrote ${out}`);
  },
};
// a list's answers, a line a body; a body that is refused is told, and the rest go on
function each(what, list, f, e) {
  return list.flatMap((p) => {
    const from = used();
    try {
      const a = f(p);
      console.error(`${what} ${p.i}: ${kj(e(p), 2)} kJ/mol, its arms answer ${kj(a)}; `
        + `${(used() - from).toFixed(0)} s`);
      return [{ p, a }];
    } catch (x) { console.error(`${what} ${p.i}: ${x.message}`); process.exitCode = 1; return []; }
  });
}
export function options(args) {
  const after = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  return { wasm: after('--kernel', join(here, 'kernel_s4d.wasm')), solver: after('--solver'), runs: after('--runs'),
    answers: after('--answers', join(here, 'arms4d.json')), map: after('--map'), out: after('--out'),
    only: after('--only')?.split(',').map(Number), short: flag('--short') };
}
function main(args) {
  const run = options(args), [verb, slice = '1/1'] = args;
  const [, a, b] = slice.match(/^(\d+)\/(\d+)$/)?.map(Number) ?? [];
  if (!(verb in VERBS)) stop(`one of ${Object.keys(VERBS).join(', ')}`);
  if (!(a >= 1 && a <= b)) stop(`"${slice}" is no slice a/b`);
  const solves = !['form', 'rows'].includes(verb), book = verb === 'rows' ? null
    : opened({ runs: run.runs, solver: run.solver, file: solves ? `${verb}_${a}of${b}.jsonl` : null });
  const mine = (list) => list.filter((p, k) => (run.only ? run.only.includes(p.i) : k % b === a - 1));
  VERBS[verb](S.load(run.wasm), { ...run, book, mine });
}
if (process.argv[1] === me) {
  try { main(process.argv.slice(2)); } catch (e) { stop(e.message); }
}

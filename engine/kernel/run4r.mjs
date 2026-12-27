// The runs of what pulls an arm (briefs/PULLS.md, B7 to B9): the solves of waters with their arms moved, the file of
// their rows, the forming, the arms' words of a file of law 7's rows, and the demo.
// usage: node run4r.mjs pairs a/b --places FILE --runs DIR     each pair at rest and at its twelve moves. --by says
//                                    how: second, second order by kernel_s4b.wasm, where none is named; triples, to
//                                    CCSD(T) by the same; next, the limit of NEXT.md by kernel_s4h.wasm
//        node run4r.mjs triples a/b --places FILE --runs DIR   each triple by second order, l_third of
//                                    kernel_s4l.wasm: at rest and at its eighteen moves, or at its two ways
//        node run4r.mjs deep a/b --places FILE --runs DIR      each triple at its two ways to CCSD(T), w_solve of
//                                    kernel_s4c.wasm
//        node run4r.mjs rows --add FILE       s4r_runs/rows4r.bin and its head rows4r.json, from the gathered lines
//        node run4r.mjs form [--lay]          the forming on kernel_s4r.wasm and what it reads; --lay writes
//                                             src_s4r/9n_pulls4.wat
//        node run4r.mjs words --file map5s.json --out FILE     the arms' word of every row of law 7's file and the
//                                             held water, for map5s.mjs --arms
//        node run4r.mjs bond                  the demo: one bond, each arm's growth, and what a third water adds
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE   {"pairs": [[x 18], ...], "thirds": [[x 27] or [x 27, way 9], ...]}, bohr, O H H a water. A way is
//                   how far each water's arm 1, arm 2 and angle stand from the rigid ones, bohr and radians: such a
//                   triple is solved with all nine moved at once by the way, and by minus the way
//   --rows FILE     the file of rows, s4r_runs/rows4r.json where none is named
//   --head FILE     with rows: the file of law 7 whose head the 68 numbers are gathered by. The file of rows keeps
//                   the head that it has; a first one takes map5s.json's
//   --wasm FILE     the module, kernel_s4r.wasm; --wat DIR  the text's folder, src_s4r
//   --most n        a slice ends after n solves
//
// A slice appends a line a place to <DIR>/<verb>_<a>of<b>.jsonl the moment it is solved. At its start it reads every
// file of its verb, so a slice that stopped goes on where it stood, under the same b or another. A line is a JSON
// object: { "part", "by", "module", "i", "move", "x", "why", "said", "seconds" }.
//   i is the body's place in the file, from 0. move is 0 at rest, and 1 + 6 w + 2 c + s where water w's coordinate c
//   stands at -h, s 0, or at +h, s 1; "+way" and "-way" are the two ways. x are the coordinates that were solved, and
//   the line stands for them. module is the first 16 digits of the module's sha-256, and a line of another module is
//   passed over. why is 0, or the code of a refusal, and a refused place is tried again. said are hartree, f64 by
//   their bits: of a pair the levels of both waters by the field, second order and on, or h_pair's twelve numbers and
//   the four of aug-cc-pVDZ; of a triple l_part(0) to (2) and the seven levels
//   by second order, the waters' three, the pairs' three and the whole; of a deep one the third by the four methods.
//   seconds are a processor's.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from './map5s.mjs';
import * as R from './scripts4r.mjs';
import { KJ, cpu, need, rms, sum, upTo } from './scripts4r.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const say = (s) => console.log(s), f4 = (v) => v.map((x) => x.toFixed(4)).join(', ');

// ---- the solves (B9) ----------------------------------------------------------------------------------------------
// a method: the module, and what it says of a body of waters whose arms are moved
async function solver(verb, by) {
  const [L, H, D, W] = await Promise.all(['scripts4l', 'scripts4h', 'scripts4d', 'scripts4w'].map((n) => (
    import(`./${n}.mjs`))));
  const flat = (body) => body.flat(2), refused = (X) => ({ why: X.p_why() });
  const pair = (reach) => ['kernel_s4b.wasm', (X, body) => {
    X.b_basis(1); X.b_reach(reach);
    try { return { why: 0, said: D.solved(X, 'p', body).slice(2)[0].slice(0, reach + 1) }; } catch (e) {
      if (e.why) return { why: e.why };
      throw e;
    }
  }];
  const how = { pairs: { second: pair(1), triples: pair(3), next: ['kernel_s4h.wasm', (X, body) => {
    const sides = body.map(H.nuclei), one = H.spaceOf(X, 1, sides);
    if (one.why) return one;
    const { why, said } = H.nextOf(X, sides);
    return why ? { why } : { why, said: [...said, ...one.numbers] };
  }] }, triples: { second: ['kernel_s4l.wasm', (X, body) => {
    const { why, said } = L.solved(X, 'third', flat(body));
    return why ? { why } : { why, said: [...said.slice(0, 3), ...upTo(7, (j) => X.b_level(j, 1))] };
  }] }, deep: { triples: ['kernel_s4c.wasm', (X, body) => {
    X.b_basis(1); X.b_reach(3);
    L.lay(X, 't', body.map(L.nuclei));
    return X.w_solve() === 1 ? { why: 0, said: W.thirds(L.levels(X, 7)) } : refused(X);
  }] } }[verb];
  need(by in how, `--by is one of ${Object.keys(how).join(', ')}`);
  return { file: join(here, how[by][0]), solve: how[by][1], load: L.load, digest: L.digest, bits: L.bits };
}
// a body's places: { move, body }, its waters laid at the rigid arm and moved from there
async function movesOf(head, step, row, size) {
  const { moved, waters } = await import('./scripts4d.mjs'), arm = [head.arm * head.sin, head.arm * head.cos];
  const w = waters(row.slice(0, size)), at = (by) => w.map((o, k) => moved(o, arm, by(k)));
  need([0, 9].includes(row.length - size) && size % 9 === 0, `a row has ${row.length} numbers`);
  if (row.length > size) return [1.0, -1.0].map((s) => ({ move: s > 0.0 ? '+way' : '-way',
    body: at((k) => row.slice(size + (3 * k), size + (3 * k) + 3).map((x) => s * x)) }));
  return upTo(1 + (6 * w.length), (n) => {
    const q = n - 1, [who, c, s] = [Math.floor(q / 6), Math.floor((q % 6) / 2), q % 2];
    const by = upTo(3, (k) => (n && k === c ? (s ? 1.0 : -1.0) * step[k === 2 ? 1 : 0] : 0.0));
    return { move: n, body: at((k) => (n && k === who ? by : [0.0, 0.0, 0.0])) };
  });
}
async function slice(verb, [one, of], run) {
  need(run.places && run.runs, `${verb} takes --places FILE and --runs DIR`);
  const { json } = R.readRows(run.rows), by = run.by ?? { pairs: 'second', triples: 'second', deep: 'triples' }[verb];
  const { file, solve, load, digest, bits } = await solver(verb, by), module = digest(file).slice(0, 16);
  const size = verb === 'pairs' ? 18 : 27, list = JSON.parse(readFileSync(run.places, 'utf8'))[verb === 'pairs'
    ? 'pairs' : 'thirds'];
  need(Array.isArray(list), `${basename(run.places)} has no places of ${verb}`);
  need(verb !== 'deep' || list.every((r) => r.length === 36), 'a deep triple has its way beside it');
  const key = (x) => JSON.stringify(x), files = () => readdirSync(run.runs).filter((f) => f.startsWith(`${verb}_`)
    && f.endsWith('.jsonl'));
  mkdirSync(run.runs, { recursive: true });
  const done = new Set(files().flatMap((f) => readFileSync(join(run.runs, f), 'utf8').split('\n').flatMap((l) => {
    let r;
    try { r = l && JSON.parse(l); } catch { return []; }
    return r && r.why === 0 && r.module === module && r.by === by ? [key(r.x)] : [];
  })));
  const todo = [];
  for (const [i, row] of list.entries()) {
    if (i % of !== one - 1) continue;
    for (const { move, body } of await movesOf(json.head, json.water.step, row, size)) {
      const x = body.flat(2);
      if (!done.has(key(x))) todo.push({ i, move, body, x });
    }
  }
  const own = join(run.runs, `${verb}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  say(`S4r ${verb} ${one}/${of}, ${by}, by ${basename(file)} ${module}: ${todo.length} places to solve`);
  let X = null, refused = 0;
  for (const { i, move, body, x } of todo.slice(0, run.most)) {
    X ??= load(file);
    const from = cpu(), { why, said } = solve(X, body), seconds = +(cpu() - from).toFixed(2);
    appendFileSync(own, `${JSON.stringify({ part: verb, by, module, i, move, x, why, ...(why ? {}
      : { said: bits(said) }), seconds })}\n`);
    refused += +(why !== 0);
    const told = why ? `refused, code ${why}` : said.slice(0, 4).map((v) => v.toFixed(8)).join(' ');
    say(`${verb} ${i}, ${move}: ${told}; ${seconds} s`);
  }
  if (refused) process.exitCode = 1;
}

// ---- the file of rows ---------------------------------------------------------------------------------------------
async function rows(run) {
  need(run.add, 'rows takes --add FILE, the gathered lines');
  const has = existsSync(run.rows) && !run.head, head = has ? R.readRows(run.rows).json.head
    : M.readRows(run.head ?? join(here, 'map5s.json')).head;
  mkdirSync(dirname(run.rows), { recursive: true });
  const its = R.gathered(JSON.parse(readFileSync(run.add, 'utf8')), head, await R.lonely(head));
  R.writeRows(run.rows, its);
  const { counts, solved, bytes, sha256, water } = its.json;
  for (const s of solved) {
    say(`${s.part}${s.of === undefined ? '' : ` ${s.of}`}: ${s.rows} rows by ${s.module} ${s.digest}, ${s.calls}, `
      + `${s.method}; their lines ${s.sha256.slice(0, 16)}`);
  }
  say(`the wider space moves a lone water's rest by ${water.rest[0].toFixed(5)} bohr an arm and `
    + `${water.rest[2].toFixed(5)} of the angle, from ${(R.BOHR * water.rests.arms[0]).toFixed(4)} angstrom and `
    + `${((180.0 / Math.PI) * water.rests.arms[1]).toFixed(2)} degrees to `
    + `${(R.BOHR * water.rests.next[0]).toFixed(4)} and ${((180.0 / Math.PI) * water.rests.next[1]).toFixed(2)}`);
  say(`${basename(run.rows)}: ${counts.pulls} pairs, ${counts.own} triples at nineteen places, ${counts.moved} at `
    + `two, ${counts.deep} at two to CCSD(T); ${bytes} bytes, sha-256 ${sha16(sha256)}`);
}
const sha16 = (s) => s.slice(0, 16);

// ---- the forming --------------------------------------------------------------------------------------------------
function opened(wasm) {
  need(existsSync(wasm), `${wasm} is absent: build_s4r.sh builds it`);
  const m = R.FRESH(new WebAssembly.Module(readFileSync(wasm)));
  m.X.m_boot(); m.X.k_reset();
  return m;
}
const ends = (which) => M.SHELLS[which].map((x) => (x === Infinity ? 'past' : x.toFixed(2))).join(', ');
function form(run) {
  const file = R.readRows(run.rows), m = opened(run.wasm), t0 = cpu();
  const folds = R.foldsOf(m, file);
  const { cost, held, k, s, own, third } = R.formed(m, file, { closed: folds.hold });
  const all = cpu() - t0, { water } = file.json;
  const aside = R.ofPart(file, 0, 1).length;
  say(`${basename(run.rows)}, sha-256 ${sha16(file.json.sha256)}: ${R.PART.map((p, i) => (
    `${R.ofPart(file, i).length} pairs of ${p}`)).join(', ')}, ${third.length} triples; ${aside} pairs of second `
    + 'order stand aside');
  say(`the pairs' shells end at, angstrom: ${ends('pairs')}`);
  for (const kind of R.KINDS.slice(0, 18)) {
    const l = R.leftOf(m, kind), [p, t] = [Math.floor((kind - 4) / 6), (kind - 4) % 6];
    if (!t) say(`${R.PART[p]}: ${l.rows} rows, by shell ${l.count.join(', ')}`);
    say(`  ${R.TARGETS[t]}: the ridge ${l.ridge.toExponential(0)}, left out ${f4(l.shells)} of ${f4(l.size)}; `
      + `${cost[kind].toFixed(1)} s`);
  }
  const o = R.leftOf(m, R.OWN);
  say(`the three's own word: ${o.rows} rows, ${o.twins} twins, the ridge ${o.ridge.toExponential(0)}, mu `
    + `${o.mu.toFixed(2)}; ${cost[R.OWN].toFixed(1)} s`);
  say(`  its shells end at, angstrom: ${ends('thirds')}; rows ${o.count.join(', ')}`);
  say(`  the word, kJ/mol rms ${f4(o.size)}; left out ${f4(o.shells)}`);
  const both = R.bothOf(file), off = both.map((r) => KJ * (own[r.of] - ((k * (r.plus - r.minus)) / (2.0 * KJ))));
  const leaves = M.SHELLS.thirds.map((_, j) => rms(off.filter((_x, i) => R.shellOf(both[i].x) === j)));
  say(`k is ${k.toFixed(4)} on ${both.length} triples, and it leaves by shell ${f4(leaves)} kJ/mol; s is `
    + `${s.toFixed(4)} on ${file.deep.length}`);
  const kept = folds.read();
  say(`a pair's answer by the folds that never read it, ${kept.n} pairs: ${kept.size.toFixed(3)} kJ/mol rms, and `
    + `they leave out ${kept.off.toFixed(4)}; by shell ${f4(kept.shells)}`);
  const fresh = R.freshOf(m, file).filter((v) => v.n), many = (key) => Math.sqrt(sum(fresh.map((v) => v.n
    * (v[key] ** 2))) / sum(fresh.map((v) => v.n)));
  say(`a pair's answer on the ${sum(fresh.map((v) => v.n))} pairs aside: ${many('size').toFixed(3)} kJ/mol rms, and `
    + `the form misses ${many('miss').toFixed(4)}; by shell ${f4(fresh.map((v) => v.miss))}`);
  say(`the lone water's rest is moved by ${water.rest.map((x) => x.toFixed(5)).join(', ')}; held, its charge is `
    + `${held.charge.toFixed(5)} e of ${water.charge.toFixed(5)}, its bendings ${held.bend.map((x) => x.toFixed(3))
      .join(', ')} bohr^3 of ${held.rigid.map((x) => x.toFixed(3)).join(', ')}`);
  say(`the digest ${R.hexOf(R.recordOf(m).digest)}; ${all.toFixed(1)} s of processor in all`);
  if (!run.lay) return;
  const wat = join(run.wat, '9n_pulls4.wat');
  writeFileSync(wat, R.fragment(m));
  say(`${basename(wat)} holds the record: build_s4r.sh lays it in the module`);
}

// ---- the words of law 7's rows ------------------------------------------------------------------------------------
function words(run) {
  need(run.file && run.out, 'words takes --file FILE and --out FILE');
  const m = opened(run.wasm), file = M.readRows(run.file), out = {}, record = R.recordOf(m), cost = {};
  need(record.bits === R.ALL, 'the module holds no formed numbers: run4r.mjs form --lay writes them');
  for (const which of M.KINDS) {
    const list = upTo(file.counts[which], (i) => M.rowOf(file, which, i)), t0 = cpu();
    out[which] = R.wordsOf(m, list.map((p) => ({ x: p.c, e: which === 'pairs' ? p.solve + p.limit : 0.0 })));
    cost[which] = cpu() - t0;
    const by = M.SHELLS[which].map(() => []), draws = M.drawsOf(file, which), share = M.sharesOf(file, which);
    list.forEach((p, i) => by[R.shellOf(p.c)].push([out[which][i], out[which][i] - p.arms]));
    say(`${list.length} ${which}, the shells to ${ends(which)} angstrom; ${cost[which].toFixed(1)} s of processor`);
    say(`  the words, kJ/mol rms      ${f4(by.map((v) => rms(v.map((x) => x[0]))))}`);
    say(`  past the file's own words  ${f4(by.map((v) => rms(v.map((x) => x[1]))))}`);
    draws.forEach((d, k) => {
      const one = list.flatMap((p, i) => (p.draw === k && p.flag === 1 ? [[p.meets, ...[0, 1].map((q) => (
        out[which][i + q]))]] : []));
      if (!one.length) return;
      const e = share[k].share * sum(one.map(([c, a, b]) => 0.5 * c * (a + b)));
      const push = (-19.6 * share[k].share * sum(one.map(([c, a, b]) => c * (b - a)))) / d.ln;
      say(`  of the liquid, "${d.name}", ${one.length} twins: ${e.toFixed(3)} kJ/mol a molecule, ${push.toFixed(0)} `
        + 'MPa');
    });
  }
  const q = record.word(33), bend = [34, 35, 36].map((i) => record.word(i));
  writeFileSync(run.out, `${JSON.stringify({ rows: file.json.sha256, by: `${basename(run.wasm)}, the digest `
    + `${R.hexOf(record.digest)} of its numbers`, head: { q, bend }, ...out })}\n`);
  say(`the held water's charge is ${q.toFixed(5)} e, its bendings ${bend.map((x) => x.toFixed(3)).join(', ')} `
    + 'bohr^3');
  say(`the words of ${M.KINDS.map((w) => `${out[w].length} ${w}`).join(' and ')} are in ${basename(run.out)}, for `
    + `map5s.mjs --arms; ${sum(Object.values(cost)).toFixed(1)} s of processor`);
}

// ---- the demo -----------------------------------------------------------------------------------------------------
// two waters of a ring of three, and then the third beside them
async function bond(run) {
  const { RING } = await import('./scripts4l.mjs'), m = opened(run.wasm), record = R.recordOf(m);
  need(record.bits === R.ALL, 'the module holds no formed numbers: run4r.mjs form --lay writes them');
  const lone = upTo(3, (k) => record.word(28 + k) + record.word(48 + (100 * k)));
  const told = (x, w, j) => {
    const { means, a } = R.saidOf(m, x, w, j), by = means.map((v, k) => v - lone[k]);
    return `its arms grow by ${by.slice(0, 2).map((v) => (1000.0 * R.BOHR * v).toFixed(1)).join(' and ')} mA, its `
      + `angle by ${((180.0 / Math.PI) * by[2]).toFixed(2)} degrees, and it answers ${a.toFixed(3)} kJ/mol`;
  };
  const two = RING.slice(0, 18), three = [...two, ...RING.slice(18)];
  say(`one bond, its oxygens ${(R.BOHR * R.oxygens(two)).toFixed(2)} angstrom apart; mA is a thousandth of an `
    + 'angstrom');
  ['the first water', 'the second'].forEach((w, i) => say(`  ${w}: ${told(i ? [...two.slice(9), ...two.slice(0, 9)]
    : two, 0)}`));
  say('a third water closes the ring; both neighbours pull each');
  ['the first water', 'the second', 'the third'].forEach((w, i) => say(`  ${w}: ${told(three, i, 2)}`));
  const pairs = R.wordsOf(m, [[0, 1], [0, 2], [1, 2]].map(([a, b]) => ({ x: [a, b].flatMap((w) => three.slice(9 * w,
    (9 * w) + 9)) }))), [word] = R.wordsOf(m, [{ x: three }]);
  R.layRows(m, [{ x: three }]);
  const own = KJ * m.X.r_third(0);
  say(`the pairs' words are ${pairs.map((x) => x.toFixed(3)).join(', ')} kJ/mol. Past them the three hold `
    + `${word.toFixed(3)}: ${(word - own).toFixed(3)} where each answers both at once, and ${own.toFixed(3)} where `
    + 'three do to an arm what no two of them do');
}

// ---- the call -----------------------------------------------------------------------------------------------------
const VERBS = { pairs: slice, triples: slice, deep: slice, rows, form, words, bond };
async function main(args) {
  const after = (name, or) => { const k = args.indexOf(name); return k < 0 ? or : args.splice(k, 2)[1]; };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  const path = (name, or) => { const p = after(name, or); return p && resolve(p); };
  const run = { places: path('--places'), runs: path('--runs'), rows: path('--rows', R.ROWS), add: path('--add'),
    head: path('--head'), wasm: path('--wasm', join(here, 'kernel_s4r.wasm')), wat: path('--wat', join(here,
      'src_s4r')), file: path('--file'), out: path('--out'), by: after('--by'), most: +after('--most', Infinity),
    lay: flag('--lay') };
  const [verb, share = '1/1'] = args, part = share.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  need(verb in VERBS, `one of ${Object.keys(VERBS).join(', ')} is asked`);
  if (VERBS[verb] !== slice) return VERBS[verb](run);
  need(part[0] >= 1 && part[0] <= part[1], `"${share}" is no slice a/b`);
  return slice(verb, part, run);
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`run4r: ${e.message ?? e}`); process.exit(1); });
}

// The way to a law (INNER.md B7), outside the tree, on trial: node law.mjs WORDS.json OUT_DIR [--plant]
//   WORDS.json   run4i.mjs rows: the word of every pair of map5s.bin's rows, kJ/mol
//   OUT_DIR      where the copy of the map goes, map5s.json and map5s.bin, and law.json, what was read
//   1. a copy of law 7's map takes each pair's word into its line: the row has four words and no fifth, so the word
//      is added to the third, CCSD(T)'s step; the arms' forming reads the first two alone, as law 7's does
//   2. S4r's record, in an instance, takes the lone water's rest moved by the inner electrons and by the light:
//      (a) the rest's three words and the seal formed again, the numbers as they stand (B7 as it is written);
//      (b) S4r's whole forming run again at the moved rest, so that the three's own form is formed at it too.
//      Every row's arms' word is formed again both ways (r_words); the copy takes the words of (b)
//   3. law 7's forming runs on the copy (kernel_s5s.wasm), and the law is read on the 600 solved pairs
//   --plant      the seal's fault: the rest is moved and the seal is not formed again; the words have to be refused
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { R, standing, formedAt, sealOf, kindOf } from './form4r.mjs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel/';
const M = await import(`${K}map5s.mjs`), S5 = await import(`${K}scripts5s.mjs`), G = await import(`${K}grow5s.mjs`);
const I = await import(`${K}scripts4i.mjs`), { rests } = await import(`${K}run4i.mjs`);
const [wordsFile, out, flag] = process.argv.slice(2), KJ = M.KJ;
const RUNS = process.env.W15_RUNS ?? '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15/runs';
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; }, t0 = cpu();
const need = (ok, why) => { if (!ok) { console.log(`law: ${why}`); process.exit(1); } };
const sum = (v) => v.reduce((s, x) => s + x, 0), read = { a: {}, b: {} };

// ---- 1. the copy of the map
const file = M.readRows(`${K}map5s.json`), words = JSON.parse(readFileSync(wordsFile, 'utf8'));
need(words.rows === file.json.sha256 && words.pairs.length === file.counts.pairs, 'the words are of other rows');
const BYTES = 52, STEP = 36, b = file.rows.pairs = file.rows.pairs.slice(), d = new DataView(b.buffer, b.byteOffset);
for (let i = 0; i < file.counts.pairs; i++) {
  const was = M.rowOf(file, 'pairs', i).step;
  need(was === null || was === d.getFloat32((BYTES * i) + STEP, true), `row ${i}: the step is not where it is read`);
  d.setFloat32((BYTES * i) + STEP, (was ?? 0.0) + words.pairs[i], true);
}
mkdirSync(out, { recursive: true });
const to = join(out, 'map5s.json');
M.writeRows(to, file);
let copy = M.readRows(to);
const law7 = M.readRows(`${K}map5s.json`), wordOnly = M.readRows(to);
console.log(`1. the copy of the map: ${copy.counts.pairs} pairs take their word, ${words.solved} of them as solved; `
  + `sha-256 ${copy.json.sha256.slice(0, 16)}, law 7's ${law7.json.sha256.slice(0, 16)}`);

// ---- 2. S4r's record with the rest moved
const m = standing(), rec = R.recordOf(m), at = R.RNUM4, d0 = [28, 29, 30].map((i) => rec.word(i));
need(rec.bits === R.ALL && rec.digest === BigInt.asUintN(64, m.X.r_hash()), "S4r's record is not sealed as it stands");
const seal = () => m.d.setBigInt64(at + R.DIGEST, m.X.r_hash(), true);
const lay = (v, sealed = true) => { v.forEach((x, k) => m.d.setFloat64(at + 224 + (8 * k), x, true));
  if (sealed) seal(); };
const moved = rests({ dir: RUNS, kernel: I.KERNEL }, false);
need(moved, 'the lone water\'s 39 solves do not stand: run4i.mjs water');
const three = ([arm, angle]) => [arm, arm, angle];
const MOVES = { stands: [0, 0, 0], inner: three(moved.record.inner), light: three(moved.record.light),
  both: three(moved.record.both) };
console.log(`2. the rest stands moved by ${d0.map((x) => x.toFixed(6)).join(', ')} bohr, bohr, radians; the inner `
  + `electrons add ${MOVES.inner.slice(1).map((x) => x.toFixed(6)).join(' and ')}, the light `
  + `${MOVES.light.slice(1).map((x) => x.toFixed(6)).join(' and ')}`);
const rowsOf = (which) => Array.from({ length: copy.counts[which] }, (_, i) => M.rowOf(copy, which, i));
const wordsBy = (on, which, list) => R.wordsOf(on, list.map((p) => ({ x: p.c, e: which === 'pairs' ? p.solve + p.limit
  : 0.0 })));
if (flag === '--plant') {
  // the seal's fault: a moved rest under the old seal
  lay(d0.map((x, k) => x + MOVES.both[k]), false);
  let refused = null;
  try { wordsBy(m, 'pairs', rowsOf('pairs').slice(0, 4)); } catch (e) { refused = e.message; }
  console.log(refused ? `CAUGHT the_seal_not_formed_again: ${refused}` : 'MISSED the_seal_not_formed_again');
  process.exit(refused ? 0 : 1);
}
// what a molecule of the liquid holds of a change of the words, by the draws of twins: kJ/mol, and its push at
// places that stand still, MPa; the draws against each other give the error, where three or more stand
function liquid(which, list, now, was) {
  const draws = M.drawsOf(copy, which), share = M.sharesOf(copy, which);
  const by = draws.map((dr, k) => {
    const one = list.flatMap((p, i) => (p.draw === k && p.flag === 1 ? [[p.meets, ...[0, 1].map((q) => (
      now[i + q] - was[i + q]))]] : []));
    if (!one.length) return null;
    return { name: dr.name, twins: one.length, energy: share[k].share * sum(one.map(([c, x, y]) => 0.5 * c * (x + y))),
      push: (-19.6 * share[k].share * sum(one.map(([c, x, y]) => c * (y - x)))) / dr.ln };
  }).filter(Boolean), n = sum(by.map((x) => x.twins)), mean = (key) => sum(by.map((x) => x.twins * x[key])) / n;
  const error = by.length > 2 ? Math.sqrt(sum(by.map((x) => (x.energy - mean('energy')) ** 2)) / (by.length - 1)
    / by.length) : NaN;
  return { energy: mean('energy'), error, push: mean('push'), draws: by };
}
const told = (r) => `${r.energy.toFixed(4)} +- ${r.error.toFixed(4)} kJ/mol a molecule, ${r.push.toFixed(1)} MPa at `
  + `places that stand still; by draw ${r.draws.map((x) => x.energy.toFixed(3)).join(' ')}`;
const W = {}, lists = {};
console.log('   (a) the three words and the seal, the numbers as they stand');
for (const which of M.KINDS) {
  const list = lists[which] = rowsOf(which);
  W[which] = {};
  for (const [name, v] of Object.entries(MOVES)) { lay(d0.map((x, k) => x + v[k])); W[which][name] = wordsBy(m, which, list); }
  const own = Math.max(...list.map((p, i) => Math.abs(W[which].stands[i] - p.arms)));
  need(own < 1e-5, `the words as they stand are ${own} kJ/mol off the map's own`);
  read.a[which] = {};
  for (const name of ['inner', 'light', 'both']) {
    read.a[which][name] = liquid(which, list, W[which][name], W[which].stands);
    console.log(`       ${which}, ${name.padEnd(6)}: ${told(read.a[which][name])}`);
  }
}
lay(d0.map((x, k) => x + MOVES.both[k]));
const sealedA = sealOf(m);
lay(d0);
console.log(`   (b) S4r's forming run again at the rest moved by both`);
const t1 = cpu(), again = formedAt(MOVES.both), recB = R.recordOf(again.m);
const same = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
const differ = R.KINDS.filter((k) => !same(kindOf(m, k), kindOf(again.m, k)));
need(recB.bits === R.ALL && recB.digest === BigInt.asUintN(64, again.m.X.r_hash()), 'the record formed again is not sealed');
console.log(`       ${(cpu() - t1).toFixed(1)} s of a processor; the kinds whose numbers differ from those that stand: `
  + `${differ.join(', ') || 'none'} (22 is the three's own form); the seal ${sealOf(again.m)}`);
const q = recB.word(33), bend = [34, 35, 36].map((i) => recB.word(i));
console.log(`       the held water's charge ${q.toFixed(6)} e, as it stands ${rec.word(33).toFixed(6)}; its bendings `
  + `${bend.map((x) => x.toFixed(4)).join(', ')} bohr^3, as they stand ${[34, 35, 36].map((i) => rec.word(i).toFixed(4)).join(', ')}`);
for (const which of M.KINDS) {
  W[which].again = wordsBy(again.m, which, lists[which]);
  read.b[which] = liquid(which, lists[which], W[which].again, W[which].stands);
  console.log(`       ${which}, both  : ${told(read.b[which])}`);
}
const fi7 = { a: read.a.pairs.both.energy + read.a.thirds.both.energy, b: read.b.pairs.energy + read.b.thirds.energy };
const inIt = (x) => (Math.abs(x - 0.09) <= 0.03 ? 'in' : 'PAST');
console.log(`   FI7 (a): the moved rest adds ${read.a.pairs.both.energy.toFixed(3)} in pairs and `
  + `${read.a.thirds.both.energy.toFixed(3)} in triples, ${fi7.a.toFixed(3)} kJ/mol a molecule; foretold +0.09, bar 0.03: `
  + `${inIt(fi7.a)} it`);
console.log(`   FI7 (b): ${read.b.pairs.energy.toFixed(3)} in pairs and ${read.b.thirds.energy.toFixed(3)} in triples, `
  + `${fi7.b.toFixed(3)} kJ/mol a molecule: ${inIt(fi7.b)} it`);
M.armed(copy, { rows: copy.json.sha256, by: `kernel_s4r.wasm formed again with the rest moved, the digest `
  + `${sealOf(again.m)} of its numbers`, head: { q, bend }, pairs: W.pairs.again, thirds: W.thirds.again });
M.writeRows(to, copy);
copy = M.readRows(to);
console.log(`   the record's seal: as it stands ${sealOf(standing())}; (a) ${sealedA}; (b) ${sealOf(again.m)}; the copy's `
  + `sha-256 ${copy.json.sha256.slice(0, 16)}`);

// ---- 3. law 7's forming on the copies: the word alone, then the word with the moved rest; and each law on the
// solved pairs
const mod5 = new WebAssembly.Module(readFileSync(`${K}kernel_s5s.wasm`)), hex = (x) => `0x${x.toString(16).padStart(16, '0')}`;
const lines = I.lines(RUNS, 'pairs').filter((l) => l.file === 'pairs_liquid.jsonl' && l.why === 0);
const places = lines.map((l) => ({ c: l.x }));
const formedOn = (file_) => { const m5 = S5.fresh(mod5); m5.X.m_boot();
  const was = S5.recordOf(m5), e0 = G.pairsBy(m5, places), cost = M.formed(m5, file_);
  return { was, e0, e: G.pairsBy(m5, places), now: S5.recordOf(m5), left: M.leftOf(m5, 'pairs').shells,
    cost: sum(Object.values(cost)) }; };
const alone = formedOn(wordOnly), whole = formedOn(copy), now = whole.now, kept = { shells: whole.left };
console.log(`3. law 7 formed again on the copies, ${alone.cost.toFixed(1)} and ${whole.cost.toFixed(1)} s of a processor: `
  + `the word alone, digest ${hex(alone.now.digest)}; the word and the moved rest, ${hex(whole.now.digest)}; law 7's `
  + `${hex(whole.was.digest)}`);
const shells = (v) => v.map((x) => x.toFixed(4)).join(', ');
console.log(`   what the pairs' forming leaves out by shell, kJ/mol: law 7's own ${shells(law7.json.left?.pairs?.shells ?? [])}`);
console.log(`     with the word alone ${shells(alone.left)}`);
console.log(`     with the word and the moved rest ${shells(whole.left)}`);
if (lines.length) {
  const twins = JSON.parse(readFileSync(join(RUNS, 'twins.json'), 'utf8'));
  const word = lines.map((l) => KJ * l.said[0]), d1 = alone.e.map((x, i) => KJ * (x - alone.e0[i]));
  const d2 = whole.e.map((x, i) => KJ * (x - alone.e[i]));
  const over = (v) => sum(twins.weights.map((w, t) => w * 0.5 * (v[2 * t] + v[(2 * t) + 1])));
  const rms = (v) => Math.sqrt(sum(v.map((x) => x * x)) / v.length);
  read.law = { pairs: lines.length, word: over(word), alone: over(d1), rms: rms(d1.map((x, i) => x - word[i])),
    size: rms(word), rest: over(d2) };
  console.log(`   on the ${lines.length} solved pairs, a molecule of their liquid: the word as solved ${over(word).toFixed(3)} `
    + `kJ/mol; the law with the word alone less law 7 ${over(d1).toFixed(3)}; a pair's change less its word `
    + `${read.law.rms.toFixed(4)} kJ/mol rms, the word ${read.law.size.toFixed(4)}`);
  console.log(`   the law with the moved rest as well, less the law with the word alone: ${over(d2).toFixed(3)} kJ/mol a `
    + `molecule in these pairs`);
}
writeFileSync(join(out, 'law.json'), `${JSON.stringify({ moves: MOVES, rest: d0, read, fi7, seals: { a: sealedA,
  b: sealOf(again.m) }, copy: copy.json.sha256, digest: hex(now.digest), digestAlone: hex(alone.now.digest), left: kept.shells, differ })}\n`);
console.log(`law.json is written; ${(cpu() - t0).toFixed(1)} s of a processor in all`);

// The gate of line pieces: each test has a bar written before its run and a planted fault that it catches.   node gate.mjs
import { readFileSync, existsSync } from 'node:fs';
import * as L from './lib.mjs';
import { densities, fitOf, told, N0, RHO0 } from './read.mjs';
import { sums } from './hear_w15.mjs';
const E = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/electrons/', out = [];
const test = (name, bar, f) => { const t0 = L.cpu(), r = f(); out.push({ name, bar, ...r }); console.log(`${r.pass && r.caught ? 'ok  ' : 'MISS'} ${name}\n       bar: ${bar}\n       read: ${r.read}\n       planted fault: ${r.fault} -> ${r.caught ? 'caught' : 'NOT caught'}; ${(L.cpu() - t0).toFixed(1)} s`); };
// G1 the reader finds a planted slope on the boxes' own densities
test('G1 the reader finds a planted slope', 'the slope read stands within 3 of its own errors of the planted −0.2500 kJ/mol, and the push kept is 56.17 MPa a kJ/mol of it', () => {
  const dens = densities(); let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed / 2147483648) - 0.5; };
  const rows = (swap) => Object.entries(dens).flatMap(([box, d]) => { const slow = 0.004 * rnd(); return d.layer.map((r, q) => { const X = swap && d.set !== 'mid' ? -d.X + (2 * L.mean(Object.values(dens).map((z) => z.X))) : d.X; return { box, set: d.set, X, dx: Math.log(r) - d.X, y: 0.3 - (0.25 * (d.X - Math.log(RHO0))) + (0.05 * (Math.log(r) - d.X)) + slow + (0.006 * rnd()) }; }); });
  const good = fitOf(rows(false)), t = told(good), bad = fitOf(rows(true)), ok = (f) => Math.abs(f.slope + 0.25) < 3 * f.err.slope;
  return { pass: ok(good) && Math.abs((t.push / t.slope) - 56.17) < 0.01, read: `slope ${good.slope.toFixed(4)} ± ${good.err.slope.toFixed(4)} kJ/mol, quick ${good.fast.toFixed(3)} (planted 0.050), ${(t.push / t.slope).toFixed(2)} MPa a kJ/mol, ${good.frames} frames of ${good.boxes} boxes`, fault: `the boxes' densities mirrored about their mean (slope read ${bad.slope.toFixed(4)})`, caught: !ok(bad) };
});
// G2 W15's hearer says what the trial's own program said of the trial's box
test("G2 W15's pairs on the trial's own box", "the rule 'both' on the trial's box_hi.json reads −0.2465 kJ/mol and −41.8 MPa at still places (queue.log of the trial), within 0.0002 and 0.2", () => {
  const fs = L.framesOf(`${E}box_hi.json`), rule = JSON.parse(readFileSync(`${E}rules.json`, 'utf8')).both, NM = ['c2', 'c3', 'c4', 'R2', 'R3', 'R4', 'r6', 'n33'];
  const say = (half) => { const all = fs.map(sums), u = L.mean(all.map((a) => rule[0].reduce((s, n, k) => s + (rule[1][k] * a.F[NM.indexOf(n)]), 0))) * half, p = L.mean(all.map((a) => rule[0].reduce((s, n, k) => s + (rule[1][k] * a.D[NM.indexOf(n)]), 0))) * half, rho = L.mean(fs.map((f) => f.rho)); return [u, -(rho / L.MOLAR) * (1000 / 3) * p]; };
  const [u, p] = say(1), [u2, p2] = say(2), ok = (a, b) => Math.abs(a + 0.2465) < 0.0002 && Math.abs(b + 41.8) < 0.2;
  return { pass: ok(u, p), read: `${u.toFixed(4)} kJ/mol, ${p.toFixed(1)} MPa on ${fs.length} frames`, fault: `a pair given whole to each of its waters (${u2.toFixed(4)} kJ/mol)`, caught: !ok(u2, p2) };
});
// G3 the spread: a piece that falls as the sixth power of the oxygens' distance has the slope -6 u exactly
test('G3 the push at still places of a sixth power', 'd/ds of the sum of (3/R)^6 is −6.000 times the sum within 0.002, on every frame heard', () => {
  const l = L.heardOf('w15'), worst = Math.max(...l.map((x) => Math.abs((x.D[6] / x.F[6]) + 6))), two = Math.max(...l.map((x) => Math.abs(((2 / 3) * x.D[6] / x.F[6]) + 6)));
  return { pass: worst < 0.002, read: `the ratio stands within ${worst.toExponential(1)} of −6 on ${l.length} frames`, fault: `a spread of two of the three axes (the ratio −4, ${two.toFixed(2)} off)`, caught: !(two < 0.002) };
});
// G4 the arms' hearer says what the trial's own program said, to the last figure
const A = await import('./hear_arms.mjs');
test("G4 the arms' words on the trial's own frame", "P1, W3, R3, D and O of a frame of the trial's boxes equal the trial's own line of arms.jsonl within 1e-9 kJ/mol", () => {
  const lines = readFileSync(`${E}arms.jsonl`, 'utf8').split('\n').filter(Boolean).map((t) => JSON.parse(t)); let hit = null;
  for (const [nm, file] of [['zero', 'box_zero.json'], ['hi', 'box_hi.json']]) { const fs = L.framesOf(`${E}${file}`); for (const l of lines) if (!hit && l.name === nm && fs[l.q] && Math.abs(fs[l.q].rho - l.rho) < 1e-13) hit = { l, f: fs[l.q], file }; }
  if (!hit) return { pass: false, read: 'no line of arms.jsonl is of a frame of the trial\'s boxes', fault: 'none run', caught: false };
  const M = A.machine(), sc = A.scene(hit.f), u = A.words(M, sc, 0), worst = Math.max(...['P1', 'W3', 'R3', 'D', 'O'].map((k) => Math.abs(u[k] - hit.l[k])));
  const bad = { ...sc, near: sc.near.map((l) => l.filter((p) => p.r < 13.0)), tri: [] }, v = A.words(M, bad, 0), off = Math.max(...['P1', 'W3', 'R3', 'D'].map((k) => Math.abs(v[k] - hit.l[k])));
  return { pass: worst < 1e-9, read: `${hit.file} frame ${hit.l.q}: P1 ${u.P1.toFixed(6)}, W3 ${u.W3.toFixed(6)}, O ${u.O.toFixed(6)}; the furthest of the five from the trial's line ${worst.toExponential(1)} kJ/mol`, fault: `the neighbours cut at 13 bohr for 14 (${off.toExponential(1)} kJ/mol off)`, caught: !(off < 1e-9) };
});
// G5 the forming's doubt stands on law 7 itself: the whole file forms the module's record, and a kept frame has the walk's own energy
const D = await import('./doubt.mjs');
test("G5 law 7 formed whole, and a kept frame's energy", "the whole file's forming leaves 0 bytes of the module's record apart; a pass at a kept frame's places gives the walk's own energy within 0.001 kJ/mol a molecule", () => {
  const log = existsSync(`${L.HERE}doubt.log`) ? readFileSync(`${L.HERE}doubt.log`, 'utf8') : '', whole = /law 7: 7837 pairs, 28085 triples; 0 bytes of the record apart/.test(log);
  const rec = D.records(() => {}), m = D.laid(rec, 0), b = L.boxes().find((x) => x.set === 'zero'), f = L.framesOf(b)[7], e = D.energyOf(m, f), hi = L.framesOf(L.boxes().find((x) => x.set === 'hi'))[0], e2 = D.energyOf(m, { ...f, walls: hi.walls });
  const m1 = D.laid(rec, 1), e1 = D.energyOf(m1, f);
  return { pass: whole && Math.abs(e - f.e) < 1e-3, read: `0 bytes apart: ${whole}; ${b.name} frame 7: ${e.toFixed(5)} kJ/mol by a pass, ${f.e.toFixed(5)} by the walk; without fold 0 of both kinds ${(e1 - e).toFixed(4)} kJ/mol more`, fault: `the frame laid between the walls of the densest set (${(e2 - f.e).toFixed(3)} kJ/mol off)`, caught: !(Math.abs(e2 - f.e) < 1e-3) };
});
// G6 the jackknife's doubt of a mean is the mean's own standard error, exactly
test("G6 the jackknife's doubt", 'ten numbers, each left out in turn: the doubt of their mean equals its standard error within 1e-12', () => {
  const v = [0.49, -2.7, 2.21, -0.3, 3.27, -0.38, 0.39, -2.66, 4.63, -2.9], t = v.map((_, k) => L.mean(v.filter((__, i) => i !== k))), d = L.jack(t), bad = L.jack(t, 1);
  return { pass: Math.abs(d - L.sem(v)) < 1e-12, read: `doubt ${d.toFixed(6)}, standard error ${L.sem(v).toFixed(6)}`, fault: `the factor (g − 1) / g left out (${bad.toFixed(6)})`, caught: !(Math.abs(bad - L.sem(v)) < 1e-12) };
});
// G7 a record given as a file is heard as the forming's doubt heard it
const HR = await import('./hear_record.mjs'), Dm = await import('./doubt.mjs'), S5 = await import(`${L.K}scripts5s.mjs`), fsn = await import('node:fs');
test("G7 a new record heard from a file", "law 7's record without fold 0 of both kinds, written to a file and read back, reads on three kept frames what heard/doubt.jsonl holds for them within 1e-9 kJ/mol; law 7's own record reads 0", () => {
  const lines = L.heardOf('doubt'), pick = ['zero_0', 'mid_0', 'hi_0'].map((b, k) => lines.find((l) => l.box === b && l.q === 3 + (4 * k))), frames = pick.map((l) => L.framesOf(`${L.FRAMES}box_${l.box}.json`)[l.q]);
  const all = Dm.records(), tmp = `${L.HERE}gate_record.bin`, rec = (v) => { fsn.writeFileSync(tmp, all.subarray(v * S5.RECORD_BYTES, (v + 1) * S5.RECORD_BYTES)); const r = new Uint8Array(fsn.readFileSync(tmp)); fsn.unlinkSync(tmp); return r; };
  const e7 = HR.under(HR.law7(), frames), e1 = HR.under(rec(1), frames), e2 = HR.under(rec(2), frames);
  const worst = Math.max(...pick.map((l, k) => Math.abs((e1[k] - e7[k]) - l.u['both 0']))), own = Math.max(...pick.map((l, k) => Math.abs(e7[k] - l.base))), off = Math.max(...pick.map((l, k) => Math.abs((e2[k] - e7[k]) - l.u['both 0'])));
  return { pass: worst < 1e-9 && own < 1e-9, read: `the furthest of three frames ${worst.toExponential(1)} kJ/mol from the doubt's own line; law 7's own record ${own.toExponential(1)} from its own energy`, fault: `the record without fold 1 given for fold 0 (${off.toExponential(1)} kJ/mol off)`, caught: !(off < 1e-9) };
});
// G8 a rule of the pairs' sums put in the map's pairs' rows comes back out of the formed record
const FR = await import('./form_rule.mjs');
test("G8 the map's pairs' lines hold W15's rule", "law 7's map formed with W15's rule added to its pairs' rows reads, on three kept frames, law 7's energy and the rule's own within 1e-4 kJ/mol a molecule", () => {
  const rule = JSON.parse(readFileSync(`${L.HERE}w15rule.json`, 'utf8')), two = JSON.parse(readFileSync(`${L.HERE}tworule.json`, 'utf8')), file = `${L.HERE}record_w15.bin`;
  const rec = fsn.existsSync(file) ? new Uint8Array(fsn.readFileSync(file)) : FR.formedWith([rule]).rec, frames = [['zero_1', 5], ['mid_2', 9], ['hi_3', 14]].map(([b, q]) => L.framesOf(`${L.FRAMES}box_${b}.json`)[q]);
  const e7 = HR.under(HR.law7(), frames), e = HR.under(rec, frames), d = frames.map((f, k) => (e[k] - e7[k]) - FR.wholeBox([rule], f)), bad = frames.map((f, k) => (e[k] - e7[k]) - FR.wholeBox([rule, two], f)), worst = Math.max(...d.map(Math.abs)), off = Math.max(...bad.map(Math.abs));
  return { pass: worst < 1e-4, read: `the record less the rule on three frames: ${d.map((x) => x.toExponential(1)).join(', ')} kJ/mol a molecule; the record's piece ${(e[0] - e7[0]).toFixed(4)} on the first`, fault: `the rule of two waters' arms counted in the rule and not in the record (${off.toExponential(1)} kJ/mol off)`, caught: !(off < 1e-4) };
});
// G9 the reader of a record's own walk finds a push planted on law 7's own boxes
const WR = await import('./walk_read.mjs');
test("G9 a record's walk read beside law 7's", "law 7's zero boxes of seeds 3 to 5 with 20 MPa planted on their walls' push, read beside seeds 0 to 2: +20 MPa within 3 of the reading's errors", () => {
  const of = (b, add) => { const fs = L.framesOf(b).slice(0, 20); return { push: L.mean(fs.map((f) => 0.5 * (f.push[0] + f.push[1]))) + add, rho: L.mean(fs.map((f) => f.rho10)), e: L.mean(fs.map((f) => f.e10)) }; };
  const zero = L.boxes().filter((b) => b.set === 'zero'), a = zero.filter((b) => b.seed < 3).map((b) => of(b, 0)), b = zero.filter((b) => b.seed >= 3).map((b) => of(b, 20));
  const o = WR.readWalk({ zero: a }, { zero: b }).zero, bad = WR.readWalk({ zero: b }, { zero: a }).zero;
  return { pass: Math.abs(o.dp - 20) < 3 * o.ep, read: `${o.dp.toFixed(2)} ± ${o.ep.toFixed(2)} MPa kept for +20 planted (three boxes each side, 10 ps kept each)`, fault: `law 7's boxes and the record's changed places (${bad.dp.toFixed(2)} MPa)`, caught: !(Math.abs(bad.dp - 20) < 3 * bad.ep) };
});
const ok = out.every((r) => r.pass && r.caught);
console.log(ok ? `\ngate pieces: ok (${out.length} tests, each with its planted fault caught)` : `\ngate pieces: MISS (${out.filter((r) => !(r.pass && r.caught)).map((r) => r.name).join('; ')})`);

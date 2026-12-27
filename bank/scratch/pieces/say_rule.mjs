// A rule of a few numbers on the pairs' sums, heard on the kept places, with the rule's own doubt: node say_rule.mjs RULE.json "name" [--json OUT]
// RULE.json: { cols: ['c4', 'R4'], rule: [numbers, kJ/mol a pair], drops: [the rule formed again without each twin] }. The sums are heard/w15.jsonl's.
// The rule's doubt of a reading is the jackknife over the twins left out: sqrt((T - 1) / T sum (reading_t - mean)^2).
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { densities, fitOf, told, pm, N0, KT } from './read.mjs';
const NAMES = ['c2', 'c3', 'c4', 'R2', 'R3', 'R4', 'r6', 'n33'];
export function heardBy(cols, rule, lines, dens) {
  const k = cols.map((c) => NAMES.indexOf(c)), val = (v) => k.reduce((t, a, i) => t + (rule[i] * v[a]), 0);
  const rows = lines.filter((l) => dens[l.box] && l.q < dens[l.box].n).map((l) => { const d = dens[l.box]; return { box: l.box, set: d.set, X: d.X, dx: Math.log(d.layer[l.q]) - d.X, y: val(l.F), s: -((1000 * d.layer[l.q]) / L.MOLAR / 3) * val(l.D) }; });
  const fit = fitOf(rows), t = told(fit), st = fitOf(rows.map((r) => ({ ...r, y: r.s })));
  return { ...t, still: st.at, estill: st.err.at, frames: rows.length, boxes: fit.boxes, second: -(300 * fit.res) / (2 * KT), off: fit.off };   // 300 waters of the middle half a frame
}
if (process.argv[1].endsWith('/say_rule.mjs')) {
  const R = JSON.parse(readFileSync(process.argv[2], 'utf8')), name = process.argv[3] ?? 'the rule', dens = densities(), lines = L.heardOf('w15');
  const all = heardBy(R.cols, R.rule, lines, dens), drops = (R.drops ?? []).map((b) => heardBy(R.cols, b, lines, dens)), T = drops.length;
  const doubt = (k) => (T ? L.jack(drops.map((x) => x[k])) : NaN);
  const out = { name, cols: R.cols, rule: R.rule, frames: all.frames, u: all.u, eu: all.eu, du: doubt('u'), push: all.push, epush: all.epush, dpush: doubt('push'), move: all.move, emove: all.emove, dmove: doubt('move'), still: all.still, estill: all.estill, dstill: doubt('still'), twins: T, second: all.second, off: all.off, boxes: all.boxes };
  console.log(`${name}: the rule ${R.cols.map((c, i) => `${R.rule[i].toFixed(5)} ${c}`).join(' + ')} kJ/mol a pair, on ${all.frames} frames`);
  console.log(`  energy at 1.0119 g/cm3 ${pm(all.u, all.eu, 4)} (the places) ± ${out.du.toFixed(4)} (the rule, ${T} ${R.unit ?? 'twins'} left out in turn) kJ/mol a molecule`);
  console.log(`  the push kept ${pm(all.push, all.epush, 2)} ± ${out.dpush.toFixed(2)} MPa; the density's move ${pm(all.move, all.emove, 3)} ± ${out.dmove.toFixed(3)} %; at still places ${pm(all.still, all.estill, 1)} ± ${out.dstill.toFixed(1)} MPa; the share kept ${(all.push / all.still).toFixed(2)}`);
  const to = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null; if (to) writeFileSync(to, JSON.stringify(out, null, 1));
}

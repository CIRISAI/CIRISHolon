// Law 7's map formed anew with a rule of the pairs' sums added to every pair's row: the rule's word enters the pairs' lines.
//   node form_rule.mjs OUT.bin RULE.json [RULE.json ...]      OUT.bin: the 25,376 bytes of the new record, for hear_record.mjs
// A rule is { cols, rule }: kJ/mol a pair, on c2, c3, c4 = sum over the four contacts O...H of exp(-k (c - 2 A)), R2, R3, R4 = exp(-k (R - 3 A)),
// r6 = (3 A / R)^6, as hear_w15.mjs has them. The word is added to the row's step, a 32-bit float. Nothing of the tree is written.
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from './lib.mjs';
const S = await import(`${L.K}scripts5s.mjs`), M = await import(`${L.K}map5s.mjs`), mod = new WebAssembly.Module(readFileSync(`${L.K}kernel_s5s.wasm`));
const NAMES = ['c2', 'c3', 'c4', 'R2', 'R3', 'R4', 'r6'];
// the seven sums of one pair, from its eighteen coordinates in bohr
export function sumsOf(c) {
  const p = (k) => [c[3 * k], c[(3 * k) + 1], c[(3 * k) + 2]].map((x) => x * L.BOHR), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const R = far(p(0), p(3)), cs = [far(p(0), p(4)), far(p(0), p(5)), far(p(3), p(1)), far(p(3), p(2))], F = [0, 0, 0, 0, 0, 0, 0];
  for (const x of cs) { F[0] += Math.exp(-2 * (x - 2)); F[1] += Math.exp(-3 * (x - 2)); F[2] += Math.exp(-4 * (x - 2)); }
  F[3] = Math.exp(-2 * (R - 3)); F[4] = Math.exp(-3 * (R - 3)); F[5] = Math.exp(-4 * (R - 3)); F[6] = (3 / R) ** 6; return F;
}
export const wordOf = (rules, c) => { const F = sumsOf(c); return rules.reduce((t, r) => t + r.cols.reduce((s, n, k) => s + (r.rule[k] * F[NAMES.indexOf(n)]), 0), 0); };
// the rules heard on a whole frame: every pair under 9 A once, kJ/mol a molecule of the whole box
export function wholeBox(rules, f) {
  const N = f.r.length / 9; let t = 0;
  for (let i = 0; i < N; i++) { const A = L.bodyOf(f, i); for (const { j, d, r } of L.nearOf(f, i, 9.0)) { if (j < i) continue; const Bw = L.bodyOf(f, j), F = [0, 0, 0, 0, 0, 0, 0];
    for (const k of [1, 2]) for (const x of [Math.hypot(d[0] + Bw[k][0], d[1] + Bw[k][1], d[2] + Bw[k][2]), Math.hypot(A[k][0] - d[0], A[k][1] - d[1], A[k][2] - d[2])]) { F[0] += Math.exp(-2 * (x - 2)); F[1] += Math.exp(-3 * (x - 2)); F[2] += Math.exp(-4 * (x - 2)); }
    F[3] = Math.exp(-2 * (r - 3)); F[4] = Math.exp(-3 * (r - 3)); F[5] = Math.exp(-4 * (r - 3)); F[6] = (3 / r) ** 6; t += rules.reduce((u, q) => u + q.cols.reduce((v, n, k) => v + (q.rule[k] * F[NAMES.indexOf(n)]), 0), 0); } }
  return t / N;
}
// the record of the map with the rules' words added to its pairs' rows; with no rule, law 7's own
export function formedWith(rules) {
  const file = M.readRows(), pairs = file.rows.pairs.slice(), d = new DataView(pairs.buffer), words = [];
  for (let i = 0; i < file.counts.pairs; i++) { const p = M.rowOf(file, 'pairs', i), w = rules.length ? wordOf(rules, p.c) : 0; words.push({ w, meets: p.meets, flag: p.flag }); if (rules.length) d.setFloat32((52 * i) + 36, p.step + w, true); }
  const m = S.fresh(mod); m.X.m_boot(); m.X.k_reset(); M.formed(m, { ...file, rows: { pairs, thirds: file.rows.thirds } });
  return { rec: m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), words };
}
if (process.argv[1].endsWith('/form_rule.mjs')) {
  const [out, ...files] = process.argv.slice(2), rules = files.map((f) => JSON.parse(readFileSync(f, 'utf8'))), t0 = L.cpu(), { rec, words } = formedWith(rules);
  const law7 = new Uint8Array(readFileSync(`${L.HERE}doubt_records.bin`)).subarray(0, S.RECORD_BYTES), apart = rec.reduce((s, x, i) => s + (x !== law7[i] ? 1 : 0), 0), w = words.map((x) => x.w);
  writeFileSync(out, rec);
  console.log(`${words.length} pairs' rows; the rules' word of a row: mean ${L.mean(w).toFixed(4)}, from ${Math.min(...w).toFixed(4)} to ${Math.max(...w).toFixed(4)} kJ/mol; ${apart} bytes of the record apart from law 7's; ${(L.cpu() - t0).toFixed(0)} s; ${out}`);
}

#!/usr/bin/env node
// m6_sh_test.mjs: the tests of m6_sh.mjs. Node 22, built-in modules only. Run through the slot wrapper:
//   SLOTS=2 /home/user/sched/bin/slot node m6_sh_test.mjs [--sh <file>] [--work <dir>] [--only i|ii|iii]
//
// The made file, n = 8 windows, worked by hand. P_w = 6 + e_w with e = 0,1,0,1,0,1,0,1 (P varies; every paired
// quantity cancels it). c_w = P_w - M_w = 2,2,2,2,4,4,4,4 (mean 3). For each reading a_w = P_w - B_w = S c_w + r_w with
// sum r = 0, so S(H) = mean(a) / mean(c) exactly and d_w = r_w:
//   alone  S = -1/2  r = 0                          a = -1,-1,-1,-1,-2,-2,-2,-2   se_delta = 0
//   h127   S =  0    r = 1,-1,0,0,0,0,0,0           a =  1,-1, 0, 0, 0, 0, 0, 0   se_delta = sqrt(2/7)/(sqrt 8 * 3) = 1/(6 sqrt 7)
//   h15    S =  1/2  r = 0                          a =  1, 1, 1, 1, 2, 2, 2, 2   se_delta = 0
//   h5     S =  1    r = 0,0,0,0,1,1,-1,-1          a =  2, 2, 2, 2, 5, 5, 3, 3   se_delta = sqrt(4/7)/(sqrt 8 * 3) = 1/(3 sqrt 14)
//   h1     S =  1/4  r = 1/2,-1/2,1/2,-1/2,0,0,0,0  a =  1, 0, 1, 0, 1, 1, 1, 1   se_delta = sqrt(1/7)/(sqrt 8 * 3) = 1/(6 sqrt 14)
// Means: P = 6.5, M = 3.5, B = 6.5 - mean(a). Paired errors, sd with n - 1 over sqrt 8:
//   se(P - M) = sd(c)/sqrt 8 = sqrt(8/7)/sqrt 8 = 1/sqrt 7 for every reading;
//   se(P - B) = sd(a)/sqrt 8: alone, h127, h15 sum of squares 2: 1/(2 sqrt 7); h5 12 (1,1,1,1,4,4,0,0): sqrt(3/14); h1 3/2: sqrt(3/112);
//   se(B - M) = sd(c - a)/sqrt 8: alone c - a = 3,3,3,3,6,6,6,6, 18: 3/(2 sqrt 7); h127 1,3,2,2,4,4,4,4, 10:
//   sqrt(5/28); h15 1,1,1,1,2,2,2,2, 2: 1/(2 sqrt 7); h5 0,0,0,0,-1,-1,1,1, 4: 1/sqrt 14; h1 1,2,1,2,3,3,3,3, 11/2: sqrt(11/112).
// The bootstrap: where r = 0 every resample has a = S c term by term (S a power of two), so S* = S and se_boot = 0
// exactly; elsewhere se_boot lies within [0.5, 1.5] times se_delta (a bound fixed before the first run). Two runs of
// the script print the same bytes.
//
// i.   The known answer: every mean, S and paired error of the made file within 1e-15 of the forms above; se_boot 0
//      where r = 0 and in its band elsewhere; the output the same bytes on a second run.
// ii.  The brief's plant: the made file with the M entries of windows 0 and 4 exchanged (M_0 = 4 and M_4 = 2 become 2
//      and 4; B and P stay). Every mean and every S stays (the test checks they are equal by bits); the pairing of
//      B with M moves: c becomes 4,2,2,2,2,4,4,4 and d_w = a_w - S c_w becomes, by hand,
//        alone 1,0,0,0,-1,0,0,0: 1/(6 sqrt 7); h127 unchanged (S = 0: d = a): 1/(6 sqrt 7); h15 -1,0,0,0,1,0,0,0:
//        1/(6 sqrt 7); h5 -2,0,0,0,3,1,-1,-1, 16: 2/(3 sqrt 14); h1 0,-1/2,1/2,-1/2,1/2,0,0,0, 1: 1/(6 sqrt 14).
//      The test reads the planted output against the unplanted forms: it must find exactly the paired errors that
//      move (se_delta of alone, h15, h5; se_B_M of alone, h127, h15, h5, not h1, whose c - a becomes 3,2,1,2,1,3,3,3, the
//      same values in another order; se_boot of alone and h15, 0 no more) and name them, and
//      it must find the planted output equal to the planted forms above. Green when both hold.
// iii. Determinism of the seed: --seed 1 moves se_boot of h127 and keeps every other field.
// Exit 0 when every test run is green. One JSON line a test.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (f, def) => { const i = argv.indexOf('--' + f); return i >= 0 ? argv[i + 1] : def; };
const SH = resolve(opt('sh', join(here, 'm6_sh.mjs')));
const WORK = resolve(opt('work', join(tmpdir(), 'm6_sh_test')));
const ONLY = opt('only', null);
mkdirSync(WORK, { recursive: true });

const e = [0, 1, 0, 1, 0, 1, 0, 1], c = [2, 2, 2, 2, 4, 4, 4, 4];
const A = { alone: [-1, -1, -1, -1, -2, -2, -2, -2], h127: [1, -1, 0, 0, 0, 0, 0, 0], h15: [1, 1, 1, 1, 2, 2, 2, 2], h5: [2, 2, 2, 2, 5, 5, 3, 3], h1: [1, 0, 1, 0, 1, 1, 1, 1] };
const RD = ['alone', 'h127', 'h15', 'h5', 'h1'];
const s7 = Math.sqrt(7), s14 = Math.sqrt(14);
const WANT = {
  alone: { S: -0.5, se_delta: 0, se_P_B: 1 / (2 * s7), se_B_M: 3 / (2 * s7) },
  h127: { S: 0, se_delta: 1 / (6 * s7), se_P_B: 1 / (2 * s7), se_B_M: Math.sqrt(5 / 28) },
  h15: { S: 0.5, se_delta: 0, se_P_B: 1 / (2 * s7), se_B_M: 1 / (2 * s7) },
  h5: { S: 1, se_delta: 1 / (3 * s14), se_P_B: Math.sqrt(3 / 14), se_B_M: 1 / s14 },
  h1: { S: 0.25, se_delta: 1 / (6 * s14), se_P_B: Math.sqrt(3 / 112), se_B_M: Math.sqrt(11 / 112) },
};
const PLANTED_SE = { alone: 1 / (6 * s7), h127: 1 / (6 * s7), h15: 1 / (6 * s7), h5: 2 / (3 * s14), h1: 1 / (6 * s14) };
const ZERO_BOOT = ['alone', 'h15'];

function madeFile(name, swap) {
  const P = e.map((x) => 6 + x), M = P.map((p, w) => p - c[w]);
  if (swap) { const t = M[0]; M[0] = M[4]; M[4] = t; }
  const names = [...RD, 'M', 'P'];
  const rows = ['# w npos ' + names.join(' ') + ' ' + names.map((n) => (n === 'M' ? 'sum_M_nats' : 'sum_' + n)).join(' ')];
  for (let w = 0; w < 8; w++) {
    const means = [...RD.map((h) => P[w] - A[h][w]), M[w], P[w]];
    const sums = [...means.slice(0, 5), M[w] * Math.LN2, P[w]];
    rows.push([100 + w, 1, ...means, ...sums].map((v) => v.toPrecision(17)).join(' '));
  }
  const p = join(WORK, name); writeFileSync(p, rows.join('\n') + '\n'); return p;
}
function runSh(file, extra = []) {
  const r = spawnSync(process.execPath, [SH, '--bits', file, ...extra], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`m6_sh exited ${r.status}: ${r.stderr.slice(0, 400)}`);
  return r.stdout;
}
const parse = (out) => Object.fromEntries(out.trim().split('\n').map((l) => JSON.parse(l)).filter((l) => l.kind === 'S').map((l) => [l.reading, l]));
const close = (a, b) => Math.abs(a - b) <= 1e-15;

// the fields of an output that depart from the unplanted forms
function departures(S) {
  const out = [];
  for (const h of RD) {
    const g = S[h], w = WANT[h];
    if (!g) { out.push(`${h} missing`); continue; }
    if (!close(g.P.d, 6.5)) out.push(`${h} P`);
    if (!close(g.M.d, 3.5)) out.push(`${h} M`);
    if (!close(g.B.d, 6.5 - A[h].reduce((s, x) => s + x, 0) / 8)) out.push(`${h} B`);
    if (!close(g.S.d, w.S)) out.push(`${h} S`);
    for (const f of ['se_delta', 'se_P_B', 'se_B_M']) if (!close(g[f].d, w[f])) out.push(`${h} ${f}`);
    if (!close(g.se_P_M.d, 1 / s7)) out.push(`${h} se_P_M`);
    if (ZERO_BOOT.includes(h)) { if (g.se_boot.d !== 0) out.push(`${h} se_boot`); }
    else if (!(g.se_boot.d >= 0.5 * w.se_delta && g.se_boot.d <= 1.5 * w.se_delta)) out.push(`${h} se_boot`);
  }
  return out;
}

function testI() {
  const f = madeFile('made.bits', false), o1 = runSh(f), o2 = runSh(f);
  const dep = departures(parse(o1));
  const same = o1 === o2;
  const S = parse(o1);
  return { test: 'i', green: dep.length === 0 && same, departures: dep, same_bytes: same,
    S: Object.fromEntries(RD.map((h) => [h, S[h]?.S.d])), se_delta: Object.fromEntries(RD.map((h) => [h, S[h]?.se_delta.d])),
    se_boot: Object.fromEntries(RD.map((h) => [h, S[h]?.se_boot.d])) };
}
function testII() {
  const S0 = parse(runSh(madeFile('made.bits', false))), S1 = parse(runSh(madeFile('planted.bits', true)));
  const bad = [];
  for (const h of RD) for (const f of ['B', 'P', 'M', 'S']) if (S0[h][f].x !== S1[h][f].x) bad.push(`${h} ${f} moved by the plant`);
  for (const h of RD) {
    if (!close(S1[h].se_delta.d, PLANTED_SE[h])) bad.push(`${h} planted se_delta ${S1[h].se_delta.d}, by hand ${PLANTED_SE[h]}`);
    if (!close(S1[h].se_P_M.d, 1 / s7)) bad.push(`${h} planted se_P_M`);
    if (!close(S1[h].se_P_B.d, WANT[h].se_P_B)) bad.push(`${h} planted se_P_B`);
  }
  const named = departures(S1);
  const want = ['alone se_delta', 'alone se_B_M', 'alone se_boot', 'h127 se_B_M', 'h15 se_delta', 'h15 se_B_M', 'h15 se_boot', 'h5 se_delta', 'h5 se_B_M'];
  // h5's and h127's, h1's bootstrap bands are not part of the named set: a moved se_boot there stays inside or leaves its band
  const core = named.filter((n) => !['h127 se_boot', 'h5 se_boot', 'h1 se_boot'].includes(n));
  const caught = JSON.stringify(core) === JSON.stringify(want);
  if (!caught) bad.push(`named ${JSON.stringify(named)}, want ${JSON.stringify(want)}`);
  return { test: 'ii', green: bad.length === 0, plant: 'M of windows 0 and 4 exchanged', caught, named, first: bad[0] ?? null };
}
function testIII() {
  const f = madeFile('made.bits', false), a = parse(runSh(f)), b = parse(runSh(f, ['--seed', '1']));
  const bad = [];
  if (a.h127.se_boot.x === b.h127.se_boot.x) bad.push('--seed 1 left se_boot of h127 unmoved');
  for (const h of RD) for (const f of ['B', 'P', 'M', 'S', 'se_delta', 'se_P_B', 'se_P_M', 'se_B_M']) if (a[h][f].x !== b[h][f].x) bad.push(`${h} ${f} moved by the seed`);
  return { test: 'iii', green: bad.length === 0, first: bad[0] ?? null };
}

const TESTS = { i: testI, ii: testII, iii: testIII };
let all = true;
for (const [n, f] of Object.entries(TESTS)) {
  if (ONLY && ONLY !== n) continue;
  let r; try { r = f(); } catch (err) { r = { test: n, green: false, first: String(err.message).slice(0, 600) }; }
  all &&= r.green;
  process.stdout.write(JSON.stringify(r) + '\n');
}
process.exit(all ? 0 : 1);

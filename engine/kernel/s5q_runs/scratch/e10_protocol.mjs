// E10: the build's measurement as PRICE.md states it (B10, `worth5`), emulated on kernel_s5f.wasm through q_emul.mjs.
// One unframed run of scene 1; twenty starts 40 frames apart, from frame OFFSET; at each start the unframed
// instance's memory is copied into the arm's instance.
// Arms: O(B) = read = 1 at budget B (selector 0);
//       P(B) = the price at the marks selector 0 spends on the same state (the build's arm);
//       Pb(B) = the price at budget B; D(B) = the distance alone at selector 0's marks; Po(B) = the oxygens'
//       part of the motion and Pe(B) = the whole energy of it, at selector 0's marks: scratch only.
// usage: node e10_protocol.mjs RULE B1,B2,... [OFFSET] [per] [extra]
import { fresh, fnv1, mol, meanZ, oxy, rms } from './lib.mjs';
import { qAlloc, QTOP } from './q_emul.mjs';

const RULE = Number(process.argv[2] ?? 1), BS = (process.argv[3] ?? '216').split(',').map(Number);
const OFFSET = Number(process.argv[4] ?? 10), PER = process.argv.includes('per'), EXTRA = process.argv.includes('extra');
if (OFFSET !== 10) throw new Error('the scratch reads the starts from frame 10 only: the build reads its own');
const GUARD = 1.0e-6, READS = [1, 2, 4, 8, 16, 32], H = 32, STARTS = Array.from({ length: 20 }, (_, i) => OFFSET + 40 * i);
const OB = [...BS, Math.max(...BS) + 72];

const U = fresh();
U.X.m_boot(); U.X.m_init(1, fnv1); U.X.m_set_bath(0, 300.0, 0.5);
const A = fresh();
const n = U.X.m_n(), S = [...Array(n).keys()], L = U.X.m_side();
const res = [];
let frame = 0;
function arm(snap, Uo, kind, budget) {
  new Uint8Array(A.mem).set(snap);
  if (A.X.m_set_rule(RULE) !== 0) throw new Error('rule refused');
  if (RULE === 3 && A.X.m_set_guard(GUARD) !== 0) throw new Error('guard refused');
  A.X.m_set_focus(0.5 * L, 0.5 * L, meanZ(A));
  const r = { fu: [], fine: 0, spent: 0, calls: 0, held: 0, over: 0, cands: 0, least: QTOP, most: 0n, tops: 0, ties: 0 };
  const alloc = () => {
    let a;
    if (kind === 'O') a = qAlloc(A, 0, budget);
    else if (kind === 'Pb') a = qAlloc(A, 1, budget);
    else { const o = qAlloc(A, 0, budget); a = qAlloc(A, kind === 'P' ? 1 : kind === 'Po' ? 3 : kind === 'Pe' ? 5 : 2, o.spent); }
    r.spent += a.spent; r.calls++; r.held += a.held; r.over += a.over; r.cands += a.rows.length;
    if (kind === 'P') {
      const free = a.rows.filter((c) => !c.held), seen = new Map();
      for (const c of free) {
        if (c.price < r.least) r.least = c.price;
        if (c.price > r.most) r.most = c.price;
        if (c.price === QTOP) r.tops++;
        const key = `${(c.price * 4608n) / c.work}:${(c.price * 4608n) % c.work}`;
        seen.set(key, (seen.get(key) ?? 0) + 1);
      }
      for (const v of seen.values()) if (v > 1) r.ties += v - 1;
    }
  };
  alloc();
  A.X.m_use_alloc();
  for (let h = 1; h <= H; h++) {
    A.X.m_frame(1); A.X.m_drain();
    for (let m = 0; m < n; m++) if (!mol(A, m).coarse) r.fine++;
    if (READS.includes(h)) r.fu.push(rms(oxy(A), Uo[h], S));
    if (h < H) alloc();
  }
  r.fine /= H; r.spent /= r.calls; r.held /= r.calls; r.cands /= r.calls;
  r.trans = Number(A.X.m_transitions()); r.refusals = A.X.m_refusals(); r.work = A.X.m_work();
  return r;
}
for (const w of STARTS) {
  while (frame < w) { U.X.m_frame(1); U.X.m_drain(); frame++; }
  const snap = new Uint8Array(U.mem.slice(0));
  const o0 = oxy(U), Uo = [];
  for (let h = 1; h <= H; h++) { U.X.m_frame(1); U.X.m_drain(); frame++; if (READS.includes(h)) Uo[h] = oxy(U); }
  const out = { w, uu: READS.map((h) => rms(Uo[h], o0, S)), O: {}, P: {}, Pb: {}, D: {}, Po: {}, Pe: {} };
  for (const b of OB) out.O[b] = arm(snap, Uo, 'O', b);
  for (const b of BS) {
    out.P[b] = arm(snap, Uo, 'P', b);
    if (EXTRA) { out.Pb[b] = arm(snap, Uo, 'Pb', b); out.D[b] = arm(snap, Uo, 'D', b); out.Po[b] = arm(snap, Uo, 'Po', b); out.Pe[b] = arm(snap, Uo, 'Pe', b); }
  }
  res.push(out);
}
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : 0.5 * (b[b.length / 2 - 1] + b[b.length / 2]); };
const line = (tag, get) => console.log(`  ${tag}: fu, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => get(r).fu[i])).toFixed(4)}`).join(' ')}; marks a call ${med(res.map((r) => get(r).spent)).toFixed(2)}; fine molecules a frame ${med(res.map((r) => get(r).fine)).toFixed(2)}; transitions ${med(res.map((r) => get(r).trans))}; booked ${med(res.map((r) => get(r).work)).toFixed(1)} kJ/mol; refusals ${Math.max(...res.map((r) => get(r).refusals))}`);
const ratio = (tag, ga, gb) => {
  const cols = READS.map((h, i) => { const q = res.map((r) => ga(r).fu[i] / gb(r).fu[i]); return `${med(q).toFixed(4)} [${String(q.filter((x) => x < 1).length).padStart(2)}] (${Math.min(...q).toFixed(3)}..${Math.max(...q).toFixed(3)})`; });
  console.log(`  ${tag}: median [starts below 1 of 20] (least..most) at frames ${READS.join(', ')}:\n     ${cols.join('  ')}`);
};
console.log(`rule ${RULE}${RULE === 3 ? ', guard 1.0e-6' : ''}: 20 starts w = ${OFFSET} + 40 i of one unframed run of scene 1 (${frame} frames run)`);
console.log(`uu, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.uu[i])).toFixed(4)}`).join(' ')}`);
for (const b of OB) line(`O(${b})`, (r) => r.O[b]);
for (const b of BS) {
  console.log(`budget ${b}:`);
  line(`P(${b})`, (r) => r.P[b]);
  ratio('P / O', (r) => r.P[b], (r) => r.O[b]);
  for (const hi of [3, 4]) {
    const mo = med(res.map((r) => r.O[b].fu[hi])), mp = med(res.map((r) => r.P[b].fu[hi])), mn = med(res.map((r) => r.O[b + 72] ? r.O[b + 72].fu[hi] : NaN));
    const worth = 72.0 * ((mo - mp) / (mo - mn)), extra = med(res.map((r) => r.P[b].spent)) - med(res.map((r) => r.O[b].spent));
    console.log(`  at frame ${READS[hi]}: the price is worth ${worth.toFixed(1)} marks (read = 1 at ${b} reads ${mo.toFixed(4)}, at ${b + 72} ${mn.toFixed(4)}; the price at ${b} ${mp.toFixed(4)}); it spent ${extra.toFixed(2)} marks a call more than read = 1`);
  }
  const P = res.map((r) => r.P[b]);
  console.log(`  the price's calls: ${P.reduce((a, s) => a + s.calls, 0)}; candidates a call ${med(P.map((s) => s.cands)).toFixed(1)}; held marks a call ${med(P.map((s) => s.held)).toFixed(1)} (most in a run's mean ${Math.max(...P.map((s) => s.held)).toFixed(1)}); marks over the budget ${P.reduce((a, s) => a + s.over, 0)}; least price ${P.reduce((a, s) => (s.least < a ? s.least : a), QTOP)}, most ${P.reduce((a, s) => (s.most > a ? s.most : a), 0n)} units of 2^-20 kJ/mol; at the cap ${P.reduce((a, s) => a + s.tops, 0)}; ties of price a mark ${P.reduce((a, s) => a + s.ties, 0)}`);
  if (EXTRA) { line(`Pb(${b})`, (r) => r.Pb[b]); ratio('Pb / O', (r) => r.Pb[b], (r) => r.O[b]); line(`D(${b})`, (r) => r.D[b]); ratio('D / O', (r) => r.D[b], (r) => r.O[b]); line(`Po(${b})`, (r) => r.Po[b]); ratio('Po / O', (r) => r.Po[b], (r) => r.O[b]); line(`Pe(${b})`, (r) => r.Pe[b]); ratio('Pe / O', (r) => r.Pe[b], (r) => r.O[b]); }
  if (PER) for (const r of res) console.log(`    w ${String(r.w).padStart(3)}: P/O ${READS.map((h, i) => (r.P[b].fu[i] / r.O[b].fu[i]).toFixed(3)).join(' ')}   marks P ${r.P[b].spent.toFixed(1)} O ${r.O[b].spent.toFixed(1)}`);
}
process.exit(0);

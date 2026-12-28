// on trial: the arms' level of drawn waters of the spread walk's whole slabs under two own pulls, own6's and own9's, and their direct words: node wholeq9.mjs FRAMES.json OWN9.json OUT.jsonl a/b EACH
// a line: { f, ln, w, L6, L9, A, B, O9, near, triples }, kJ/mol
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import { listsOf } from './run4m.mjs';
import { own9 } from './own9.mjs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', O = await import(KR + 'water_runs/arms/own6_box.mjs'), KJ = R.KJ, B0 = 0.529177210903;
const [file, form, to, share, each] = process.argv.slice(2), [a, b] = share.split('/').map(Number), m = V.opened(), law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(KR + 'water_runs/arms/own6.json')), own = own9(form), F = JSON.parse(readFileSync(file)), n = F.n, mo = 15.9949146196, mh = 1.00782503223;
const ans = (p) => m.X.r_answer(...p), plus = (x, y) => x.map((v, k) => v + y[k]), pull = (i, j) => { m.X.r_pull(i, 0, j); return [0, 1, 2, 3, 4, 5].map((k) => m.X.r_said(k)); }, key = (x) => x.slice(9, 18).map((v) => v.toFixed(9)).join(' ');
const done = new Set(existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => { const d = JSON.parse(l); return `${d.f} ${d.ln} ${d.w}`; }) : []), jobs = F.frames.flatMap((_, f) => (f % 4 < 2 ? [-0.005, 0.005] : []).map((ln) => ({ f, ln })));
jobs.filter((_, i) => i % b === a - 1).forEach(({ f, ln }) => { const s = Math.exp(ln), r0 = F.frames[f].r, r = new Array(9 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const mid = ((mo * r0[(9 * i) + c]) + (mh * (r0[(9 * i) + 3 + c] + r0[(9 * i) + 6 + c]))) / (mo + (2 * mh)); for (let k = 0; k < 3; k++) r[(9 * i) + (3 * k) + c] = (r0[(9 * i) + (3 * k) + c] + ((s - 1) * mid)) / B0; }
  const box = [F.side * s / B0, F.side * s / B0, 400], { of } = O.gathers(law, r, box), lists = listsOf(Float64Array.from(r), F.side * s / B0);
  let seed = (1000 * f) + 17; const draw = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; }, picks = new Set(); for (let q = 0; q < 50; q++) draw(); while (picks.size < Number(each)) picks.add(Math.floor(draw() * n));
  for (const w of picks) { if (done.has(`${f} ${ln} ${w}`)) continue; const near = [...of[w].keys()].sort((x, y) => x - y), { pairs, triples } = lists(w); let P6 = [0, 0, 0, 0, 0, 0]; const P9 = [0, 0, 0, 0, 0, 0], at = new Map(); let A = 0, B = 0, O9 = 0;
    R.layRows(m, pairs.map((x) => ({ x }))); pairs.forEach((x, i) => { const p = pull(i, 0), e = ans(p); at.set(key(x), { p, e }); p.forEach((v, k) => { P9[k] += v; }); A += e; }); P6 = [...P9];
    near.forEach((j, x) => { for (const k of near.slice(x + 1)) said(of, w, j, k).forEach((v, q) => { P6[q] += v; }); for (const k of of[j].keys()) if (k !== w && !of[w].has(k)) said(of, w, j, k).forEach((v, q) => { P6[q] += v; }); });
    for (let i = 0; i < triples.length; i += R.ROOM) { const some = triples.slice(i, i + R.ROOM); R.layRows(m, some); some.forEach(({ x, far }, q) => { const one = at.get(key(x)), two = far ? null : at.get(key(x.slice(9))), o = own(m, q, x), g = two ? plus(one.p, two.p) : one.p, e = ans(g); if (two) B += e - one.e - two.e; O9 += ans(plus(g, o)) - e; o.forEach((v, k) => { P9[k] += v; }); }); }
    appendFileSync(to, `${JSON.stringify({ f, ln, w, L6: ans(P6) * KJ, L9: ans(P9) * KJ, A: A * KJ, B: B * KJ, O9: O9 * KJ, near: pairs.length, was: near.length, triples: triples.length })}\n`); }
});

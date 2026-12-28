// the arms' level on every water of the spread walk's kept slabs, at three volumes: node wholeq.mjs FRAMES.json OUT.jsonl a/b
// a line: { f, ln (of a length), W (mean level a molecule), A (mean of the pairs' own answers), P (mean pull, six) }, kJ/mol
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', R = await import(KR + 'scripts4r.mjs'), O = await import(KR + 'water_runs/arms/own6_box.mjs'), KJ = R.KJ, B0 = 0.529177210903;
const m = R.FRESH(new WebAssembly.Module(readFileSync(KR + 'kernel_s4r.wasm'))); m.X.m_boot(); m.X.k_reset(); const law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(KR + 'water_runs/arms/own6.json'));
const ans = (p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]), [file, to, share] = process.argv.slice(2), [a, b] = share.split('/').map(Number), F = JSON.parse(readFileSync(file)), n = F.n, mo = 15.9949146196, mh = 1.00782503223;
const done = new Set(existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter(Boolean).map((l) => { const d = JSON.parse(l); return `${d.f} ${d.ln}`; }) : []), jobs = F.frames.flatMap((_, f) => (f % 4 < 2 ? [-0.005, 0.005] : []).map((ln) => ({ f, ln })));
jobs.filter((_, i) => i % b === a - 1).forEach(({ f, ln }) => { if (done.has(`${f} ${ln}`)) return; const t0 = Date.now(), s = Math.exp(ln), r0 = F.frames[f].r, r = new Array(9 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const mid = ((mo * r0[(9 * i) + c]) + (mh * (r0[(9 * i) + 3 + c] + r0[(9 * i) + 6 + c]))) / (mo + (2 * mh)); for (let k = 0; k < 3; k++) r[(9 * i) + (3 * k) + c] = (r0[(9 * i) + (3 * k) + c] + ((s - 1) * mid)) / B0; }
  const box = [F.side * s / B0, F.side * s / B0, 400], { of } = O.gathers(law, r, box), img = (p, q) => [0, 1, 2].map((c) => { const d = r[(9 * q) + c] - r[(9 * p) + c]; return -box[c] * Math.round(d / box[c]); }); let W = 0, A = 0; const S6 = [0, 0, 0, 0, 0, 0];
  for (let w = 0; w < n; w++) { const near = [...of[w].keys()].sort((x, y) => x - y), P = [0, 0, 0, 0, 0, 0];
    R.layRows(m, near.map((j) => { const t = img(w, j); return { x: [...r.slice(9 * w, (9 * w) + 9), ...r.slice(9 * j, (9 * j) + 9).map((v, c) => v + t[c % 3])] }; }));
    near.forEach((j, i) => { m.X.r_pull(i, 0, 0); const p = [0, 1, 2, 3, 4, 5].map((k) => m.X.r_said(k)); p.forEach((v, k) => { P[k] += v; }); A += ans(p); });
    near.forEach((j, x) => { for (const k of near.slice(x + 1)) said(of, w, j, k).forEach((v, q) => { P[q] += v; }); for (const k of of[j].keys()) if (k !== w && !of[w].has(k)) said(of, w, j, k).forEach((v, q) => { P[q] += v; }); });
    W += ans(P); P.forEach((v, k) => { S6[k] += v; }); }
  appendFileSync(to, `${JSON.stringify({ f, ln, W: W * KJ / n, A: A * KJ / n, P: S6.map((v) => v * KJ / n) })}\n`); if (a === 1) console.log(f, ln, (W * KJ / n).toFixed(4), ((Date.now() - t0) / 1000).toFixed(1), 's'); });

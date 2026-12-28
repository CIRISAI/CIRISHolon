// the pull of a whole box's neighbours on every water's arms: node flexpull.mjs IN.json OUT.json      IN: [{ key, box: [3], r: [9n] (stiff waters, bohr), picks }]
import { readFileSync, writeFileSync } from 'node:fs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', R = await import(KR + 'scripts4r.mjs'), O = await import(KR + 'water_runs/arms/own6_box.mjs'), KJ = R.KJ;
const m = R.FRESH(new WebAssembly.Module(readFileSync(KR + 'kernel_s4r.wasm'))); m.X.m_boot(); m.X.k_reset(); const law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(KR + 'water_runs/arms/own6.json')), L = JSON.parse(readFileSync(process.argv[2])), out = [];
const ans = (p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]);
for (const { key, box, r, picks } of L) {
  const { of } = O.gathers(law, r, box), n = r.length / 9, img = (a, b) => [0, 1, 2].map((c) => { const d = r[(9 * b) + c] - r[(9 * a) + c]; return -box[c] * Math.round(d / box[c]); }), rec = { key, P: [], O: [], A: [], W: [] };
  for (const w of picks ?? Array.from({ length: n }, (_, i) => i)) {
    const near = [...of[w].keys()].sort((a, b) => a - b), P = [0, 0, 0, 0, 0, 0], T = [0, 0, 0, 0, 0, 0]; let A = 0;
    R.layRows(m, near.map((j) => { const t = img(w, j); return { x: [...r.slice(9 * w, (9 * w) + 9), ...r.slice(9 * j, (9 * j) + 9).map((v, c) => v + t[c % 3])] }; }));
    near.forEach((j, i) => { m.X.r_pull(i, 0, 0); const p = [0, 1, 2, 3, 4, 5].map((k) => m.X.r_said(k)); p.forEach((v, k) => { P[k] += v; }); A += ans(p); });
    near.forEach((j, a) => { for (const k of near.slice(a + 1)) said(of, w, j, k).forEach((v, q) => { T[q] += v; }); for (const k of of[j].keys()) if (k !== w && !of[w].has(k)) said(of, w, j, k).forEach((v, q) => { T[q] += v; }); });
    rec.P.push(P.map((v) => v * KJ)); rec.O.push(T.map((v) => v * KJ)); rec.A.push(A * KJ); rec.W.push(ans(P.map((v, k) => v + T[k])) * KJ);
  }
  out.push(rec);
}
writeFileSync(process.argv[3], JSON.stringify(out));

// triples drawn by what their own pull does to the arms' level, from frames of a slab: whole triples for run4r.mjs triples (nineteen places), at two volumes, each with its chance
// usage: node owndraw.mjs FRAMES.json NAME DRAWS SEED FIRST OUT.json
// a draw: a frame and a water w by chance alike, then a triple of w with a chance that goes as the size of (the level's slopes at w) x (its own pull by own6's numbers) and a floor; the same triple can come by w, j or k, so its chance is the sum of the three
import { readFileSync, writeFileSync } from 'node:fs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', R = await import(KR + 'scripts4r.mjs'), O = await import(KR + 'water_runs/arms/own6_box.mjs'), KJ = R.KJ, B0 = 0.529177210903;
const m = R.FRESH(new WebAssembly.Module(readFileSync(KR + 'kernel_s4r.wasm'))); m.X.m_boot(); m.X.k_reset(); const law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(KR + 'water_runs/arms/own6.json'));
const [file, name, draws, seed, first, to] = process.argv.slice(2), F = JSON.parse(readFileSync(file)), n = F.n, mo = 15.9949146196, mh = 1.00782503223, FLOOR = 0.0003, LN = 0.015;
let z = Number(seed) >>> 0; const rnd = () => { z = (z + 0x6D2B79F5) >>> 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ans = (p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]), H = [2e-4, 2e-4, 2e-4, 2e-4, 2e-4, 2e-4];
const slopes = (P) => H.map((h, k) => { const u = [...P], v = [...P]; u[k] += h; v[k] -= h; return (ans(u) - ans(v)) / (2 * h); });
function boxed(f, ln) { const s = Math.exp(ln), r0 = F.frames[f].r, r = new Array(9 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const mid = ((mo * r0[(9 * i) + c]) + (mh * (r0[(9 * i) + 3 + c] + r0[(9 * i) + 6 + c]))) / (mo + (2 * mh)); for (let k = 0; k < 3; k++) r[(9 * i) + (3 * k) + c] = (r0[(9 * i) + (3 * k) + c] + ((s - 1) * mid)) / B0; }
  const box = [F.side * s / B0, F.side * s / B0, 400], { of } = O.gathers(law, r, box); return { r, box, of }; }
const img = ({ r, box }, p, q) => [0, 1, 2].map((c) => { const d = r[(9 * q) + c] - r[(9 * p) + c]; return -box[c] * Math.round(d / box[c]); });
const name3 = (w, j, k) => [w, j, k].sort((x, y) => x - y).join(' ');
function water(B, w, list = false) { const { r, of } = B, near = [...of[w].keys()].sort((x, y) => x - y), P = [0, 0, 0, 0, 0, 0], T = [];
  R.layRows(m, near.map((j) => { const t = img(B, w, j); return { x: [...r.slice(9 * w, (9 * w) + 9), ...r.slice(9 * j, (9 * j) + 9).map((v, c) => v + t[c % 3])] }; }));
  near.forEach((j, i) => { m.X.r_pull(i, 0, 0); for (let k = 0; k < 6; k++) P[k] += m.X.r_said(k); });
  near.forEach((j, x) => { for (const k of near.slice(x + 1)) T.push([j, k, said(of, w, j, k)]); for (const k of of[j].keys()) if (k !== w && !of[w].has(k)) T.push([j, k, said(of, w, j, k)]); });
  T.forEach(([, , o]) => o.forEach((v, q) => { P[q] += v; })); const D = slopes(P); let M = 0; const at = new Map(), seen = [];
  T.forEach(([j, k, o]) => { const a = o.reduce((s, v, q) => s + (KJ * Math.abs(D[q] * v)), 0) + FLOOR; M += a; seen.push([j, k, a]); at.set(name3(w, j, k), { a, o }); }); return { D, M, seen: list ? seen : null, at, own: T.reduce((s, [, , o]) => s + o.reduce((u, v, q) => u + (KJ * D[q] * v), 0), 0) }; }
const out = [], t0 = Date.now(), frames = Array.from({ length: F.frames.length }, (_, i) => i); let sums = 0, owns = 0, waters = 0;
const per = 10; for (let d = 0; d < Number(draws); d += per) { const f = frames[Math.floor(d / per) % frames.length], B = boxed(f, 0), S = [boxed(f, -LN), boxed(f, LN)], memo = new Map(), get = (w) => { if (!memo.has(w)) memo.set(w, water(B, w, true)); return memo.get(w); }, side = [new Map(), new Map()], gets = (v, w) => { if (!side[v].has(w)) side[v].set(w, water(S[v], w)); return side[v].get(w); };
  for (let q = 0; q < per && d + q < Number(draws); q++) { const w = Math.floor(rnd() * n), W = get(w); let u = rnd() * W.M, i = 0; while (u > W.seen[i][2] && i < W.seen.length - 1) { u -= W.seen[i][2]; i++; } const [j, k] = W.seen[i], key = name3(w, j, k), who = [w, j, k]; sums += W.M; owns += W.own; waters++;
    const chance = who.reduce((s, x) => { const X = get(x); return s + ((X.at.get(key)?.a ?? 0) / X.M); }, 0);
    // the place: w at home, j and k by their images nearest to w, or k nearest to j where only j is near w
    const lay = (Bx) => { const tj = img(Bx, w, j), nearw = Bx.of[w].has(k) || !Bx.of[j].has(k), tk = nearw ? img(Bx, w, k) : img(Bx, j, k).map((v, c) => v + tj[c]), o = Bx.r.slice(9 * w, (9 * w) + 3); return [[0, 0, 0], tj, tk].flatMap((t, a) => Bx.r.slice(9 * who[a], (9 * who[a]) + 9).map((v, c) => +((v + t[c % 3]) - o[c % 3]).toFixed(9))); };
    out.push({ i: Number(first) + out.length, name, f, who, chance, x: S.map(lay), D: S.map((_, v) => who.map((x) => gets(v, x).D)), own6: S.map((_, v) => who.map((x) => gets(v, x).at.get(key)?.o ?? null)), own: S.map((_, v) => who.map((x) => gets(v, x).own)) }); }
  if (d % 40 === 0) console.log(name, d + per, 'draws', ((Date.now() - t0) / 1000).toFixed(0), 's; the measure a water', (sums / waters).toFixed(3), 'own part', (owns / waters).toFixed(3)); }
writeFileSync(to, JSON.stringify(out)); console.log(name, out.length, 'draws written', ((Date.now() - t0) / 1000).toFixed(0), 's; the measure a water', (sums / waters).toFixed(3), 'kJ/mol; the own part by slopes', (owns / waters).toFixed(3));

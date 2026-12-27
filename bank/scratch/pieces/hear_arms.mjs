// What the waters' arms answer on law 7's kept places, by S4r's numbers (kernel_s4r.wasm, read alone): the words that law 7 holds, and
// what the same pulls answer when a water takes all its neighbours at once.
//   node hear_arms.mjs OUT BOX q,q,q [--spread]      appends a line a frame to heard/OUT.jsonl; --spread adds the push at still places
// A water of the middle half and its neighbours to 14 bohr, each water of the law's own shape:
//   P1  each neighbour's pull answered alone (law 7's words of pairs)
//   W3  two neighbours' pulls answered together, less each alone (law 7's words of triples, the part of the pair pulls)
//   O   the own form's word of the triples whose middle side is under 4.6 A, a third to each water (law 7's words of triples, the own part)
//   R3  all the neighbours' pair pulls answered at once, less P1 and W3: four waters and more, by the pair pulls alone (not in law 7)
//   D   the change of the whole answer where the molecule's rest shape moves by the inner electrons and the light (not in law 7)
// kJ/mol a molecule of the middle half. A neighbour past 5.2 A is answered in one sum with the others past it.
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
const R = await import(`${L.K}scripts4r.mjs`), KJ = 2625.4996394799, B = L.BOHR;
const ARM = 1.826444257670242, SIN = 0.78766998466527, COS = 0.6160973910490234, AT = 0x13C20000;
const J = JSON.parse(readFileSync('/tmp/claude-0/s/584917408965/scratchpad/tmp/restshape/steprest.json')), ie = J['the inner electrons'], li = J['the speed of light'], MOVE = [ie[0] + li[0], ie[0] + li[0], ie[1] + li[1]];
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
export function machine() {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(`${L.K}kernel_s4r.wasm`))), { X } = m; X.m_boot(); X.k_reset();
  const rec = R.recordOf(m), d0 = [28, 29, 30].map((i) => rec.word(i));
  const lay = (v) => { v.forEach((x, k) => m.d.setFloat64(AT + 224 + (8 * k), x, true)); m.d.setBigInt64(AT + 78976, X.r_hash(), true); };
  return { m, X, d0, lay };
}
// the frame's waters in the law's own shape, bohr; the middle half; each one's neighbours to 14 bohr; its triples to 4.6 A
export function scene(f, list = null) {   // list: the waters heard; the middle half where none is given
  const side = f.side / B, n = f.r.length / 9, w = Array.from({ length: n }, (_, i) => { const r = f.r.slice(9 * i, (9 * i) + 9), O = r.slice(0, 3), a = unit([0, 1, 2].map((k) => r[3 + k] - O[k])), b = unit([0, 1, 2].map((k) => r[6 + k] - O[k])); const z = unit(a.map((x, k) => x + b[k])), x = unit(a.map((v, k) => v - b[k])); return { O: O.map((v) => v / B), a: z.map((v, k) => ARM * ((COS * v) + (SIN * x[k]))), b: z.map((v, k) => ARM * ((COS * v) - (SIN * x[k]))) }; });
  const mid = list ?? L.middleOf(f).mid;
  const near = mid.map((i) => { const l = []; for (let j = 0; j < n; j++) { if (j === i) continue; const d = [0, 1, 2].map((k) => w[j].O[k] - w[i].O[k]); d[0] -= side * Math.round(d[0] / side); d[1] -= side * Math.round(d[1] / side); const r = Math.hypot(...d); if (r < 14) l.push({ j, d, r }); } return l.sort((a, b) => a.r - b.r); });
  const cut = 4.6 / B, tri = []; mid.forEach((i, u) => { const l = near[u]; for (let a = 0; a < l.length; a++) { if (l[a].r >= cut) break; for (let b = a + 1; b < l.length; b++) { const c = Math.hypot(...[0, 1, 2].map((k) => l[a].d[k] - l[b].d[k])), s = [l[a].r, l[b].r, c].sort((x, y) => x - y); if (s[1] < cut) tri.push([u, a, b]); } } });
  return { w, mid, near, tri };
}
// the pieces at a spread s of every oxygen's line, each water whole
// per, where given, takes a line a water of the middle half: [one, two, past two, own], hartree
export function words({ m, X, d0, lay }, { w, mid, near, tri }, s = 0, per = null) {
  const row = (i, js) => { const A = w[i], out = [0, 0, 0, ...A.a, ...A.b]; for (const { j, d } of js) { const e = d.map((x) => x * (1 + s)); out.push(...e, ...e.map((v, k) => v + w[j].a[k]), ...e.map((v, k) => v + w[j].b[k])); } return out; };
  lay(d0); const list = mid.flatMap((i, u) => near[u].map((v) => ({ u, v, x: row(i, [v]) }))), pull = mid.map(() => []);
  for (let a = 0; a < list.length; a += 2048) { const part = list.slice(a, a + 2048); R.layRows(m, part); part.forEach((p, k) => { const A = X.r_pull(k, 0, 0); pull[p.u].push({ r: p.v.r, A, v: [0, 1, 2, 3, 4, 5].map((t) => X.r_said(t)) }); }); }
  const add = (l) => l.reduce((t, p) => t.map((x, k) => x + p.v[k]), [0, 0, 0, 0, 0, 0]), ans = (v) => X.r_answer(...v); let P1 = 0, W3 = 0, R3 = 0, D = 0; const whole = [];
  for (const l of pull) { const e = l.filter((p) => p.r < 5.2 / B), far = l.filter((p) => p.r >= 5.2 / B), g = [...e, { A: 0, v: add(far) }]; g[g.length - 1].A = ans(g[g.length - 1].v); const one = g.reduce((t, p) => t + p.A, 0); let two = 0; for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length; b++) two += ans(g[a].v.map((x, k) => x + g[b].v[k])) - g[a].A - g[b].A; const all = ans(add(g)); P1 += one; W3 += two; R3 += all - one - two; whole.push([add(g), all]); if (per) per.push([one, two, all - one - two, 0]); }
  const z0 = ans([0, 0, 0, 0, 0, 0]); lay(d0.map((x, k) => x + MOVE[k])); X.r_pull(0, 0, 0); const z1 = ans([0, 0, 0, 0, 0, 0]); for (const [v, all] of whole) D += (ans(v) - z1) - (all - z0); lay(d0);
  let O = 0; for (let a = 0; a < tri.length; a += 2048) { const part = tri.slice(a, a + 2048).map(([u, p, q]) => ({ x: row(mid[u], [near[u][p], near[u][q]]) })); R.layRows(m, part); for (let k = 0; k < part.length; k++) { const t = X.r_third(k) / 3; O += t; if (per) per[tri[a + k][0]][3] += t; } }
  const k = KJ / mid.length;
  return { P1: k * P1, W3: k * W3, O: k * O, R3: k * R3, D: k * D };
}
export const NAMES = { P1: "arms' words of pairs (P1)", W3: "arms' words of triples, the pair pulls together (W3)", O: "arms' words of triples, the own part (O)", T: "arms' words of triples (W3 + O)", R3: 'arms, all pair pulls at once past two (R3)', D: 'arms, the rest shape moved (D)' };
export const WALLS = { P1: "walls' test: the arms' words of pairs, the inner 150 less the outer 150", T: "walls' test: the arms' words of triples, the inner 150 less the outer 150", A: "walls' test: the answer to every pair pull at once, the inner 150 less the outer 150" };
const named = (o) => Object.fromEntries(Object.entries({ ...o, T: o.W3 + o.O }).map(([k, v]) => [NAMES[k], v]));
if (process.argv[1].endsWith('/hear_arms.mjs')) {
  const [out, box, which] = process.argv.slice(2), spread = process.argv.includes('--spread'), M = machine(), fs = L.framesOf(`${L.FRAMES}box_${box}.json`);
  for (const q of which.split(',').map(Number)) {
    const t0 = L.cpu(), sc = scene(fs[q]), per = [], u = words(M, sc, 0, per), line = { box, q, mid: sc.mid.length, pairs: sc.near.reduce((t, l) => t + l.length, 0), triples: sc.tri.length, u: named(u) };
    if (spread) { const lo = words(M, sc, -L.DS), hi = words(M, sc, L.DS); line.s = named(Object.fromEntries(Object.keys(u).map((k) => [k, (hi[k] - lo[k]) / (2 * L.DS)]))); }
    // the walls' test: a piece a molecule of the inner 150 of the middle half by height, less a molecule of the outer 150
    const zs = sc.mid.map((i, k) => [sc.w[i].O[2], k]).sort((a, b) => a[0] - b[0]), qq = Math.floor(zs.length / 4), inner = new Set(zs.slice(qq, zs.length - qq).map((x) => x[1]));
    const wall = (c) => { let a = 0, b = 0; per.forEach((p, k) => { if (inner.has(k)) a += c(p); else b += c(p); }); return KJ * ((a / inner.size) - (b / (per.length - inner.size))); };
    line.u[WALLS.P1] = wall((p) => p[0]); line.u[WALLS.T] = wall((p) => p[1] + p[3]); line.u[WALLS.A] = wall((p) => p[0] + p[1] + p[2]);
    line.cpu = L.cpu() - t0; L.hear(out, line);
    console.log(`${box} ${q}: ${Object.entries(u).map(([k, v]) => `${k} ${v.toFixed(4)}`).join('  ')}  pairs ${line.pairs} triples ${line.triples}  ${line.cpu.toFixed(0)} s`);
  }
}

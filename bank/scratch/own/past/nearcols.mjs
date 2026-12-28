// the near third's 748 columns of a list of triples, kJ/mol a unit of the record's numbers: node nearcols.mjs ROWS.json OUT.f32 ; a row { x or c: 27 numbers, bohr, O H H a water }
import { readFileSync, openSync, writeSync, closeSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K7 = T + 'walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), KJ = 2625.499639479163;
const law = S.lawOf(G.start(new WebAssembly.Module(readFileSync(T + 'crowd/map/plain3.wasm')), 7)), dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
export const N = S.PLACES.length;
function felt([x, y, z], F, v, w) { const e = F.map((f) => [dot(f, x), dot(f, y), dot(f, z)]), two = (c) => (e[1][c] + e[2][c]) - (2.0 * e[0][c]), put = (k, at, ...n) => n.forEach((t, i) => { v[k][at + i] += w * t; }); put(0, 19, e[0][2], two(2), e[1][0] - e[2][0]); put(1, 12, e[0][0], two(0), e[1][2] - e[2][2]); put(2, 8, e[0][1], two(1)); put(3, 3, e[1][1] - e[2][1]); return v; }
export function colsOf(c) { const { w, of } = S.around(law, c, { every: true }), out = new Float64Array(N); w.forEach((a, i) => { const p = of[i].map(({ f, v }) => felt(a.axes, f, v, 1.0)); if (p.length < 2) return; const [u, v] = p; S.PLACES.forEach(([k, m, n], q) => { out[q] += m === n ? u[k][m] * v[k][m] : (u[k][m] * v[k][n]) + (u[k][n] * v[k][m]); }); }); return out.map((x) => x * KJ); }
if (process.argv[2]) {
  const rows = JSON.parse(readFileSync(process.argv[2])), f = openSync(process.argv[3], 'w'); let buf = [];
  rows.forEach((r, i) => { buf.push(Buffer.from(Float32Array.from(colsOf(r.x ?? r.c)).buffer)); if (buf.length === 500 || i === rows.length - 1) { writeSync(f, Buffer.concat(buf)); buf = []; } }); closeSync(f);
  // proof on the first rows: the columns times the record's numbers against the law's own near third
  const num = S.PLACES.map(([k, a, b]) => { const n = [28, 20, 15, 5][k]; return law.C[k][(a * n) + b]; }); let worst = 0, big = 0;
  for (const r of rows.slice(0, 40)) { const c = r.x ?? r.c, w = [0, 1, 2].map((i) => c.slice(9 * i, (9 * i) + 9)), e = KJ * (S.nearOf(law, c) - S.nearOf(law, [...w[0], ...w[1]]) - S.nearOf(law, [...w[0], ...w[2]]) - S.nearOf(law, [...w[1], ...w[2]])), g = colsOf(c).reduce((s, x, q) => s + (x * num[q]), 0); worst = Math.max(worst, Math.abs(e - g)); big = Math.max(big, Math.abs(e)); }
  console.log(rows.length, 'rows,', N, 'columns; the law by the columns differs by', worst, 'kJ/mol at most, of', big);
}

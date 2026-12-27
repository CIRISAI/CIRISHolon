// The reader: any piece as a function of the kept places, its mean, its slope in ln rho, the push it keeps and what that does to the
// density at one pressure, beside its push at places that stand still.
//   node read.mjs [FILE.jsonl ...] [--only a,b] [--json OUT]      with no file: every file of heard/
// A heard line is { box, q, u: { piece: kJ/mol a molecule of the middle half }, s: { piece: du/ds } }, s the spread of every oxygen's line.
// First order: a small piece du adds dA(T, rho) = <du>, the mean over law 7's own places at that density. So
//   the push kept       dp = n d<du>/d ln rho,  n the molecules a volume at 1.0119 g/cm3, 56.17 MPa a kJ/mol
//   the density's move  -dp / K, K = 2,330 +- 100 MPa, law 7's own classical stiffness at 300 K (S5V_RESULTS.md)
//   at still places     -(n / 3) <d du/ds>
// A set is a wall's distance, a box is a seed. The middle half's density wanders slowly, so every box has its own: X, the mean of
// ln rho of the layer over the box's kept time. A frame's own layer stands dx off it. The fit is u = a + b (X - x0) + f dx over the frames:
// b is the slope the places keep, f what a frame's quick squeeze answers. The errors leave each box out once (a jackknife).
// Second order: what the piece's own scatter adds past its mean, -n var(u of a frame) / 2kT, n the molecules of the frame's mean, at 294.6 K.
// Where it is small beside the mean, the first order is the piece and the sheet can carry it; where it is not, only a walk hears the piece.
import { existsSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import * as L from './lib.mjs';
export const RHO0 = 1.0119, STIFF = 2330.0, STIFF_ERR = 100.0, N0 = (1000 * RHO0) / L.MOLAR, KT = 0.0083144626 * 294.6;
// the boxes' own readings, a frame at a time; kept in heard/_dens.json until a box's file is newer
export function densities() {
  const file = `${L.HEARD}_dens.json`, boxes = L.boxes();
  let got = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const old = !existsSync(file) || boxes.some((b) => !got[b.name] || statSync(b.file).mtimeMs > statSync(file).mtimeMs) || Object.keys(got).length !== boxes.length;
  if (old) {
    got = {};
    for (const b of boxes) { const fs = L.framesOf(b); got[b.name] = { set: b.set, rho10: fs.map((f) => f.rho10 ?? f.rho), layer: fs.map((f) => L.middleOf(f).rho), push: fs.map((f) => 0.5 * (f.push[0] + f.push[1])), e: fs.map((f) => f.e10 ?? f.e), own: fs.map((f) => f.own) }; }
    writeFileSync(file, JSON.stringify(got));
  }
  for (const d of Object.values(got)) Object.assign(d, { X: L.mean(d.layer.map(Math.log)), rho: Math.exp(L.mean(d.layer.map(Math.log))), r10: L.mean(d.rho10), p: L.mean(d.push), en: L.mean(d.e), temp: L.mean(d.own), n: d.layer.length });
  return got;
}
// least squares of y on columns X (rows of numbers): the numbers of the columns
export function lsq(X, y) {
  const k = X[0].length, A = Array.from({ length: k }, () => new Float64Array(k + 1));
  X.forEach((r, i) => { for (let a = 0; a < k; a++) { for (let b = 0; b < k; b++) A[a][b] += r[a] * r[b]; A[a][k] += r[a] * y[i]; } });
  for (let a = 0; a < k; a++) { let p = a; for (let r = a + 1; r < k; r++) if (Math.abs(A[r][a]) > Math.abs(A[p][a])) p = r; [A[a], A[p]] = [A[p], A[a]]; for (let r = 0; r < k; r++) if (r !== a) { const f = A[r][a] / A[a][a]; for (let c = a; c <= k; c++) A[r][c] -= f * A[a][c]; } }
  return A.map((r, a) => r[k] / r[a]);
}
// rows = [{ box, set, X, dx, y }]: the value and the slope at x0 by the line, the slope and the bend by the curve, a frame's quick answer
export function fitOf(rows, x0 = Math.log(RHO0)) {
  const boxes = [...new Set(rows.map((r) => r.box))], sets = L.SETS.filter((s) => rows.some((r) => r.set === s));
  const of = (v) => {
    const many = new Set(v.map((r) => r.set)).size, y = v.map((r) => r.y), quick = v.some((r) => Math.abs(r.dx) > 1e-12) && v.length > 2 * boxes.length;
    const cols = (r, deg) => [1, ...(deg > 0 ? [r.X - x0] : []), ...(deg > 1 ? [(r.X - x0) ** 2] : []), ...(quick ? [r.dx] : [])];
    const a = lsq(v.map((r) => cols(r, many > 1 ? 1 : 0)), y), c = many > 2 ? lsq(v.map((r) => cols(r, 2)), y) : [NaN, NaN, NaN];
    const k = cols(v[0], many > 1 ? 1 : 0).length, res = v.reduce((t, r, i) => t + ((y[i] - cols(r, many > 1 ? 1 : 0).reduce((u, x, j) => u + (x * a[j]), 0)) ** 2), 0) / Math.max(1, v.length - k);
    return { at: a[0], slope: many > 1 ? a[1] : NaN, fast: quick ? a.at(-1) : NaN, curve: c[1], bent: 2 * c[2], res };
  };
  const all = of(rows), drop = boxes.map((b) => of(rows.filter((r) => r.box !== b))), err = {}, g = boxes.length;
  for (const k of Object.keys(all)) { const m = L.mean(drop.map((r) => r[k])); err[k] = Math.sqrt(((g - 1) / g) * drop.reduce((t, r) => t + ((r[k] - m) ** 2), 0)); }
  const pts = sets.map((s) => { const by = boxes.filter((b) => rows.some((r) => r.box === b && r.set === s)).map((b) => rows.filter((r) => r.box === b)); return { s, n: by.length, x: L.mean(by.map((v) => v[0].X)), y: L.mean(by.map((v) => L.mean(v.map((r) => r.y)))), ey: L.sem(by.map((v) => L.mean(v.map((r) => r.y)))) }; });
  return { ...all, pts, err, off: all.bent / err.bent, boxes: g, frames: rows.length };
}
// what a fit says of a piece: energy at 1.0119, slope, the push kept, the density's move in percent
export function told(fit) {
  const { at, slope, err } = fit, dp = N0 * slope, edp = N0 * err.slope, move = (-100 * dp) / STIFF;
  return { u: at, eu: err.at, slope, eslope: err.slope, push: dp, epush: edp, move, emove: Math.hypot((100 * edp) / STIFF, (move * STIFF_ERR) / STIFF), fast: N0 * fit.fast, efast: N0 * err.fast };
}
export const pm = (x, e, k) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(k)} ± ${e.toFixed(k)}`;
export function readPieces(files, only = null) {
  const dens = densities(), pieces = {};
  for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n').filter(Boolean).map((t) => JSON.parse(t))) {
    const d = dens[l.box];
    if (!l.u || !d || l.q >= d.n) continue;
    for (const [p, u] of Object.entries(l.u)) {
      if (only && !only.includes(p)) continue;
      const row = { box: l.box, set: d.set, n: l.waters ?? (l.base !== undefined ? 600 : l.mid ?? 300), X: d.X, dx: Math.log(d.layer[l.q]) - d.X, y: u, s: l.s && Number.isFinite(l.s[p]) ? -((1000 * d.layer[l.q]) / L.MOLAR / 3) * l.s[p] : NaN };
      (pieces[p] ??= []).push(row);
    }
  }
  const out = {};
  for (const [p, rows] of Object.entries(pieces)) {
    const fit = fitOf(rows), t = told(fit), has = rows.filter((r) => Number.isFinite(r.s)), st = has.length > 2 * new Set(has.map((r) => r.box)).size ? fitOf(has.map((r) => ({ ...r, y: r.s }))) : null;
    out[p] = { ...t, second: -(L.mean(rows.map((r) => r.n)) * fit.res) / (2 * KT), off: fit.off, curve: N0 * fit.curve, ecurve: N0 * fit.err.curve, still: st ? st.at : NaN, estill: st ? st.err.at : NaN, frames: fit.frames, boxes: fit.boxes, sets: fit.pts.map((q) => ({ set: q.s, n: q.n, rho: Math.exp(q.x), u: q.y, eu: q.ey })) };
  }
  return { dens, out };
}
export function print({ dens, out }) {
  const sets = L.SETS.map((s) => { const v = Object.values(dens).filter((d) => d.set === s); return v.length ? `${s}: ${v.length} boxes, the layer ${L.mean(v.map((d) => d.rho)).toFixed(4)} ± ${L.sem(v.map((d) => d.rho)).toFixed(4)} g/cm3 (the walk's ten looks ${L.mean(v.map((d) => d.r10)).toFixed(4)}), walls push ${L.mean(v.map((d) => d.p)).toFixed(1)} ± ${L.sem(v.map((d) => d.p)).toFixed(1)} MPa, ${L.mean(v.map((d) => d.en)).toFixed(3)} kJ/mol, places at ${L.mean(v.map((d) => d.temp)).toFixed(1)} K` : null; }).filter(Boolean);
  console.log(`law 7, classical, a bath at 300 K, 600 waters between walls; the middle half\n  ${sets.join('\n  ')}`);
  console.log(`a piece | its energy at ${RHO0} g/cm3, kJ/mol a molecule | d<u>/d ln rho, kJ/mol | the push kept, MPa | the density's move at one pressure, % | the push at still places, MPa | the share kept | a frame's quick squeeze, MPa | second order, kJ/mol | the curve's bend in its own errors | the push kept by the curve's slope, MPa | the sets' means | frames, boxes`);
  for (const [p, r] of Object.entries(out)) {
    console.log(`${p.padEnd(24)} | ${pm(r.u, r.eu, 4)} | ${pm(r.slope, r.eslope, 4)} | ${pm(r.push, r.epush, 2)} | ${pm(r.move, r.emove, 3)} | ${Number.isFinite(r.still) ? pm(r.still, r.estill, 1) : 'n/a'} | ${Number.isFinite(r.still) ? (r.push / r.still).toFixed(2) : 'n/a'} | ${Number.isFinite(r.fast) ? pm(r.fast, r.efast, 1) : 'n/a'} | ${r.second.toFixed(4)} | ${Number.isFinite(r.off) ? r.off.toFixed(1) : 'n/a'} | ${Number.isFinite(r.curve) ? pm(r.curve, r.ecurve, 1) : 'n/a'} | ${r.sets.map((s) => `${s.u.toFixed(4)}±${Number.isFinite(s.eu) ? s.eu.toFixed(4) : '?'}`).join(' ')} | ${r.frames}, ${r.boxes}`);
  }
}
if (process.argv[1].endsWith('/read.mjs')) {
  const args = process.argv.slice(2), flag = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null), only = flag('--only')?.split(',') ?? null;
  const files = args.filter((a, i) => a.endsWith('.jsonl') && args[i - 1] !== '--json');
  const got = readPieces(files.length ? files : readdirSync(L.HEARD).filter((f) => f.endsWith('.jsonl')).map((f) => `${L.HEARD}${f}`), only);
  print(got);
  if (flag('--json')) writeFileSync(flag('--json'), JSON.stringify(got.out, null, 1));
}

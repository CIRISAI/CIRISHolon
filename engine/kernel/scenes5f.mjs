// The scenes' readings (engine/kernel/briefs/FLOW.md, part 5): what a test reads from the flow's arrays at a record.
// V is a view: { nx, ny, nz, dx, dz, M, T, PT, XI, XV, ST, ICE } with M in units of 2^-40 kg/m3.
const R40 = 2 ** -40;
export function shares(V) {
  let m = 0, mi = 0, mv = 0, tl = Infinity, th = 0; const n = [0, 0, 0], ice = {};
  for (let c = 0; c < V.nx * V.ny * V.nz; c++) { const s = V.ST[c]; n[s]++; if (s === 0) continue; const mm = Number(V.M[c]) * R40; m += mm; mi += mm * V.XI[c]; mv += mm * V.XV[c];
    if (V.T[c] < tl) tl = V.T[c]; if (V.T[c] > th) th = V.T[c]; if (V.XI[c] > 0) ice[V.ICE[c]] = (ice[V.ICE[c]] || 0) + mm * V.XI[c]; }
  return { mass: m, ice: mi / m, steam: mv / m, tLow: tl, tHigh: th, cells: n, iceBy: Object.fromEntries(Object.entries(ice).map(([k, v]) => [k, v / m])) };
}
// a layer's mean temperature by mass, its ice and steam by mass, and how many of its composites hold water
export function layers(V) {
  const out = []; const SZ = V.nx * V.ny;
  for (let k = 0; k < V.nz; k++) { let m = 0, t = 0, mi = 0, mv = 0, w = 0; for (let q = 0; q < SZ; q++) { const c = k * SZ + q; if (V.ST[c] === 0) continue; const mm = Number(V.M[c]) * R40; m += mm; t += mm * V.T[c]; mi += mm * V.XI[c]; mv += mm * V.XV[c]; w++; }
    out.push(w ? { k, wet: w, mass: m, T: t / m, ice: mi / m, steam: mv / m } : { k, wet: 0, mass: 0, T: 0, ice: 0, steam: 0 }); }
  return out;
}
// the water's centre of mass along x, metres from the middle
export function xCentre(V) { let s = 0, m = 0; for (let c = 0; c < V.nx * V.ny * V.nz; c++) { const mm = Number(V.M[c]); s += mm * ((c % V.nx) + 0.5); m += mm; } return (s / m - 0.5 * V.nx) * V.dx; }
// the weight law: the worst miss of a full composite's pressure against the medium's plus the weight above its middle
export function weightLaw(V, pamb, g) {
  let worst = 0; const SZ = V.nx * V.ny;
  for (let q = 0; q < SZ; q++) { let above = 0; for (let k = V.nz - 1; k >= 0; k--) { const c = k * SZ + q, m = Number(V.M[c]) * R40; if (V.ST[c] === 2) { const want = pamb + g * V.dz * (above + 0.5 * m), r = Math.abs(V.PT[c] / want - 1); if (r > worst) worst = r; } above += m; } }
  return worst;
}
// the first sloshing mode of a basin L long and H deep (Lamb, Hydrodynamics): the period
export const sloshPeriod = (L, H, g) => { const k = Math.PI / L; return 2 * Math.PI / Math.sqrt(g * k * Math.tanh(k * H)); };
// the periods between the upward crossings of zero of a series [time, value]
export function periods(series, after) { const up = []; for (let i = 1; i < series.length; i++) { const [t0, x0] = series[i - 1], [t1, x1] = series[i]; if (t0 >= after && x0 < 0 && x1 >= 0) up.push(t0 + (t1 - t0) * (-x0) / (x1 - x0)); }
  const p = []; for (let i = 1; i < up.length; i++) p.push(up[i] - up[i - 1]); return p; }

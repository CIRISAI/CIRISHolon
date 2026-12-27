// shared by the isotope trials: law 7 laid with one isotope's arms, the masses, the pushes' first order
import { readFileSync } from 'node:fs';
export const S0 = (process.env.TRIAL_ROOT ?? '.') + '/', K = `${S0}wt/tip/engine/kernel/`, me = `${S0}tmp/gap/isotopes/`;
export const [G, S, S5, H, M] = await Promise.all(['grow5s.mjs', 'scripts5s.mjs', 'scripts5k.mjs', 'hear5v.mjs', 'map5s.mjs'].map((f) => import(K + f)));
export const mod = new WebAssembly.Module(readFileSync(`${S0}tmp/fine7w/count7.wasm`)), MOLTYPE5 = 0x1E8F900, F5 = 0x1EC4000;
// amu: the walk's own oxygen and hydrogen, the heavy ones beside them
export const MASSES = { H: [15.9994, 1.008], D: [15.9994, 2.014], T: [15.9994, 3.016], O18: [17.9992, 1.008] };
export const KB = 0.0083144626, HB = 0.0635078, ACC = 100.0, mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
export const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
export function made(which) {
  if (which === 'tree') return G.start(mod, 7);
  const m = S.fresh(mod); m.X.m_boot(); m.X.k_reset();
  const file = M.readRows(`${K}map5s.json`), w = JSON.parse(readFileSync(`${me}words_${which}.json`));
  M.armed(file, { rows: file.json.sha256, by: null, head: w.head, pairs: w.pairs, thirds: w.thirds });
  M.formed(m, file); return G.lay(m, 7);
}
export const weigh = (m, w) => { const [o, h] = MASSES[w]; [[32, o], [40, h], [48, h], [64, (o + h) + h]].forEach(([at, x]) => m.d.setFloat64(MOLTYPE5 + at, x, true)); };
export const places = (m, n) => new Float64Array(m.u8.slice(S5.R5, S5.R5 + (72 * n)).buffer), pushesOf = (m, n) => new Float64Array(m.u8.slice(F5, F5 + (72 * n)).buffer);
export const oxygens = (r) => { const n = r.length / 9, o = new Float64Array(3 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[(3 * i) + k] = r[(9 * i) + k]; return o; };
// hbar^2 (F^2/M + sum tau_a^2/I_a) / 24 (kT)^2, kJ/mol a molecule: travel and the three turnings, for the masses of `w`, over the molecules between two heights
export function firstOrder(r, f, w, kelvin, [lo, hi]) {
  const n = r.length / 9, z = (HB * HB * ACC) / (24 * (KB * kelvin) ** 2), [mo, mh] = MASSES[w], Mt = mo + 2 * mh, s = [0, 0, 0, 0]; let many = 0;
  for (let i = 0; i < n; i++) {
    const q = 9 * i; if (r[q + 2] < lo || r[q + 2] > hi) continue; many++;
    const P = [0, 1, 2].map((j) => [r[q + 3 * j], r[q + 3 * j + 1], r[q + 3 * j + 2]]), g = [0, 1, 2].map((k) => (mo * P[0][k] + mh * (P[1][k] + P[2][k])) / Mt);
    const u = [0, 1, 2].map((k) => P[1][k] - P[2][k]), v = [0, 1, 2].map((k) => 0.5 * (P[1][k] + P[2][k]) - P[0][k]), lu = Math.hypot(...u), lv = Math.hypot(...v), ex = u.map((x) => x / lu), ez = v.map((x) => x / lv), ey = [ez[1] * ex[2] - ez[2] * ex[1], ez[2] * ex[0] - ez[0] * ex[2], ez[0] * ex[1] - ez[1] * ex[0]];
    const zo = (-2 * mh * lv) / Mt, zh = lv + zo, xh = lu / 2, I = [2 * mh * zh * zh + mo * zo * zo, 2 * mh * (zh * zh + xh * xh) + mo * zo * zo, 2 * mh * xh * xh];
    const ft = [0, 0, 0], t = [0, 0, 0];
    for (let j = 0; j < 3; j++) { const d = P[j].map((x, k) => x - g[k]), e = [f[q + 3 * j], f[q + 3 * j + 1], f[q + 3 * j + 2]]; for (let k = 0; k < 3; k++) { ft[k] += e[k]; t[k] += d[(k + 1) % 3] * e[(k + 2) % 3] - d[(k + 2) % 3] * e[(k + 1) % 3]; } }
    s[0] += (ft[0] ** 2 + ft[1] ** 2 + ft[2] ** 2) / Mt; [ex, ey, ez].forEach((e, k) => { const y = t[0] * e[0] + t[1] * e[1] + t[2] * e[2]; s[1 + k] += (y * y) / I[k]; });
  }
  return s.map((x) => (z * x) / many);
}

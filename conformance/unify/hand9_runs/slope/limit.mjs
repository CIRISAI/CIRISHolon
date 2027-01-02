// The limit of lam N and lam Pchi on the staked carrier (f = 9) as the strength goes to 0, from the slow places' cones alone: no kernel, no zone
// integral. Near a slow place the mass is gamma lam^2 (gamma lam^4 at (pi, pi, pi)) and the velocity matrix does not move, so light's
// integrand is the cone S(p; g) with lam dS/dlam = a g dS/dg, a = 2 or 4. The members of one family have gaps of their own here, so the
// mean over the 24 images mixes cones of one matrix and unlike gaps. Its integral converges, as g^2 / p^5 far out.
// usage: node limit.mjs <place:radius[,place:radius]|none> <radial points a factor of two> <polar points>
import { cones, cone6 } from '../../hand_ladder1_runs/cone_law.mjs';
import { G24, PI, TWO, wrap, key, gl } from './common.mjs';
const keep = new Map(process.argv[2] === 'none' ? [] : process.argv[2].split(',').map((z) => z.split(':'))), nr = Number(process.argv[3]), nt = Number(process.argv[4]);
const lam0 = 0.01, cs = cones('K9', lam0).map((c) => ({ ...c, c: [0, 0, 0] })), find = (k) => cs.find((c) => Math.hypot(...k.map((x, i) => wrap(x - c.k[i]))) < 1e-9);
const up2 = cones('K9', 2 * lam0), pw = new Map(cs.map((c, i) => [c.name + c.k, Math.log2(up2[i].g / c.g)]));
const chol = (G) => { const L = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { let s = G[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; } return L; };
const [xr, wr] = gl(nr), [xt, wt] = gl(nt); let N = 0, P = 0, W = 0;
for (const name of [...new Set(cs.map((c) => c.name))]) { const orb = cs.filter((c) => c.name === name), c0 = orb[0], L = chol(c0.G), gs = orb.map((c) => c.g), lo = Math.min(...gs), hi = Math.max(...gs), im = G24.map((act) => { const c = find(act(c0.k)); if (!c) throw new Error('image'); return [act, c, Math.round(pw.get(c.name + c.k))]; });
  const solve = (u) => { const z = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let t = u[i]; for (let k = i + 1; k < 3; k++) t -= L[k][i] * z[k]; z[i] = t / L[i][i]; } return z; };
  const e = 1e-4, R = Number(keep.get(key(name)) ?? 0); let neg = 0, pos = 0, all = 0;
  const oct = Math.ceil(Math.log2(hi / lo)) + 14, a0 = lo * 2 ** -5; // from a 32nd of the least gap to 2^9 of the largest
  for (let s = 0; s < oct; s++) for (let a = 0; a < nr; a++) { const r = a0 * 2 ** (s + (xr[a] + 1) / 2), wrr = wr[a] / 2 * Math.LN2 * r, x = Math.max(0, 2 * (r / hi) / (R || 1) - 1), chi = R && r < R * hi ? (1 - x * x) ** 2 : 0;
    for (let b = 0; b < nt; b++) for (let d = 0; d < 2 * nt; d++) { const ct = xt[b], st = Math.sqrt(1 - ct * ct), ph = PI * (d + 0.5) / nt, p = solve([r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct]);
      let D = 0; for (const [act, c, a2] of im) { const q = act(p), A = cone6({ ...c, g: c.g * (1 + e) }, ...q, []), B = cone6({ ...c, g: c.g * (1 - e) }, ...q, []); for (let i = 0; i < 6; i++) D += a2 * (A[i] - B[i]); } D /= 24 * 12 * 2 * e;
      const w = wrr * r * r / c0.det * wt[b] * PI / nt; all += w * D; if (D < 0) neg -= w * D; else pos += w * chi * D; } }
  const f = orb.length / TWO ** 3; N += f * neg; W += f * all; P += f * pos;
  console.log(`${name.padEnd(10)} ${orb.length} places, gap as the strength to the ${im[0][2]}, gaps apart by ${(hi / lo).toFixed(2)}: lam times the slope ${(f * all).toFixed(5)}, falling part ${(f * neg).toFixed(5)}, in the weight ${(f * pos).toFixed(5)}`); }
console.log(`f = 9 as the strength goes to 0: lam N -> ${N.toFixed(4)}, lam Pchi -> ${P.toFixed(4)}, ratio ${(P / N).toFixed(2)}; lam times the whole slope -> ${W.toFixed(5)}; from the record's weights ${(2 * 218.569 / (24 * PI * PI) + 2 * (8 / 3) / (24 * PI * PI)).toFixed(5)}`);

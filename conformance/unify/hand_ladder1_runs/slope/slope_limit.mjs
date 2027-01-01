// The limit of lam N and lam Pchi on F3 as the strength goes to 0, from the slow places' cones alone: no kernel, no zone integral.
// Near a slow place c the mass is g = gamma lam to first order and the velocity matrix G does not move, so light's integrand is the
// cone S(p; g) with g^3 S a function of p / g alone, and lam dS/dlam = g dS/dg at fixed p. Its integral converges absolutely, as
// g^2 / p^5 far out, so the limit is the sum over the 35 places of an integral with no number in it. Averaged over the 24 images first.
// usage: node slope_limit.mjs <place:radius> <radial points> <polar points>
import { cones, cone6 } from '../cone_law.mjs';
import { G24, TWO, wrap, gl } from './common.mjs';
const [nm, rad] = process.argv[2].split(':'), R = Number(rad), nr = Number(process.argv[3]), nt = Number(process.argv[4]);
const cs = cones('F3', 1e-6).map((c) => ({ ...c, c: [0, 0, 0] })), find = (k) => cs.find((c) => Math.hypot(...k.map((x, i) => wrap(x - c.k[i]))) < 1e-9); // the cone's centre moves at second order in lam
const chol = (G) => { const L = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { let s = G[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; } return L; };
const [xr, wr] = gl(nr), [xt, wt] = gl(nt); let N = 0, P = 0, W = 0;
for (const name of [...new Set(cs.map((c) => c.name))]) { const orb = cs.filter((c) => c.name === name), c0 = orb[0], L = chol(c0.G), g = c0.g, im = G24.map((act) => { const c = find(act(c0.k)); if (!c) throw new Error('image'); return [act, c]; });
  const up = (u) => { const z = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let t = u[i]; for (let k = i + 1; k < 3; k++) t -= L[k][i] * z[k]; z[i] = t / L[i][i]; } return z.map((x) => x * g); }; // p with p G p = g^2 u^2
  const S = (p, f) => { let t = 0; for (const [act, c] of im) for (const x of cone6({ ...c, g: c.g * f }, ...act(p), [])) t += x; return t / 24 / 12; };
  let neg = 0, pos = 0, all = 0; const e = 1e-4, chi1 = name.replace(/[^a-z0-9-]/gi, '') === nm;
  for (let a = 0; a < nr; a++) { const t = (xr[a] + 1) / 2, r = t / (1 - t), z = Math.max(0, 2 * r / R - 1), chi = chi1 && r < R ? (1 - z * z) ** 2 : 0;
    for (let b = 0; b < nt; b++) for (let d = 0; d < 2 * nt; d++) { const ct = xt[b], st = Math.sqrt(1 - ct * ct), ph = Math.PI * (d + 0.5) / nt, p = up([r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct]);
      const D = (S(p, 1 + e) - S(p, 1 - e)) / (2 * e), w = g ** 3 / c0.det * wr[a] / 2 / (1 - t) ** 2 * r * r * wt[b] * Math.PI / nt; all += w * D; if (D < 0) neg -= w * D; else pos += w * chi * D; } }
  const f = orb.length / TWO ** 3; N += f * neg; W += f * all; P += f * pos; }
console.log(`F3 as the strength goes to 0, ${nm} to ${R} gaps, ${nr} x ${nt} x ${2 * nt} points a place: lam N -> ${N.toFixed(4)}, lam Pchi -> ${P.toFixed(4)}, lam (Pchi - N) -> ${(P - N).toFixed(4)}`);
console.log(`known: lam times the whole slope of light's price -> ${W.toFixed(6)}; the record 1.845477 / 2 = ${(1.845477 / 2).toFixed(6)} (HAND6_STAKE.md)`);

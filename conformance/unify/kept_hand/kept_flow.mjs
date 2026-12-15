// KEPT-HAND flow host (forms FORMS.md K11, committed alone at 2ea5872d): the corners' velocity matrices from the beat,
// their (s, e, b), W(c), its zero and the flow's slope there; W_Q beside.
// usage: node kept_flow.mjs
const PI = Math.PI;
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const SUBS = [...FR[0], ...FR[1], ...FR[2]];
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rotQ = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[1 + a] = Math.sin(th); return q; };
const beatQ = (k) => SUBS.reduce((A, [a, w]) => qmul(rotQ(a, w * k[a] / 2), A), [1, 0, 0, 0]);
// U = s (1 - i sigma.(J dk)): quaternion vector part ~ -s (J dk) up to the convention; G = V^t V with V = J/3 (per frame)
function cone(c) { const s = Math.sign(beatQ(c)[0]); const h = 1e-6; const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let b = 0; b < 3; b++) { const kp = c.slice(), km = c.slice(); kp[b] += h; km[b] -= h; const P = beatQ(kp), M = beatQ(km); for (let a = 0; a < 3; a++) J[a][b] = (P[1 + a] - M[1 + a]) / (2 * h) * s; }
  const V = J.map((r) => r.map((x) => x / 3)); const G = [0, 1, 2].map((i) => [0, 1, 2].map((j) => V[0][i] * V[0][j] + V[1][i] * V[1][j] + V[2][i] * V[2][j]));
  const det = Math.abs(V[0][0] * (V[1][1] * V[2][2] - V[1][2] * V[2][1]) - V[0][1] * (V[1][0] * V[2][2] - V[1][2] * V[2][0]) + V[0][2] * (V[1][0] * V[2][1] - V[1][1] * V[2][0]));
  let e = 0, b = 0, n = 0; for (let j = 0; j < 3; j++) for (let a = 0; a < 3; a++) if (a !== j) { e += G[j][j]; b += G[j][j] * G[a][a] - G[j][a] ** 2; n++; }
  return { s, e: e / n / det, b: b / n / det, det, speeds: [0, 1, 2].map((i) => Math.sqrt(G[i][i])) }; }
console.log('KEPT-HAND flow (forms 2ea5872d)');
let se = 0, sb = 0, seQ = 0, sbQ = 0;
for (let m = 0; m < 8; m++) { const c = [0, 1, 2].map((b) => ((m >> b) & 1) ? PI : 0); const n = [0, 1, 2].filter((b) => (m >> b) & 1).length; const Q2 = [0, 1].reduce((t, bb) => t + (bb + n / 3 - 1) ** 2, 0);
  const k = cone(c); se += k.s * k.e; sb += k.s * k.b; seQ += k.s * k.e * Q2; sbQ += k.s * k.b * Q2;
  console.log(`corner ${c.map((x) => (x / PI).toFixed(0)).join(',')}: s ${k.s > 0 ? '+1' : '-1'}, |det V| ${k.det.toFixed(9)}, speeds along x,y,z ${k.speeds.map((v) => v.toFixed(9)).join(', ')}, e ${k.e.toFixed(9)}, b ${k.b.toFixed(9)}, Q0^2+Q1^2 ${Q2.toFixed(6)}`); }
const W = (c) => se * c - sb / c;
console.log(`sum s e = ${se.toFixed(9)} (form -4), sum s b = ${sb.toFixed(9)} (form -4/9 = ${(-4 / 9).toFixed(9)}); W(1) = ${W(1).toFixed(9)} (form -32/9 = ${(-32 / 9).toFixed(9)})`);
const cs = Math.sqrt(sb / se);
console.log(`zero of W: c* = ${cs.toFixed(9)} (form 1/3); flow -c W(c) = ${(-se).toFixed(6)} c^2 + ${sb.toFixed(6)}; its slope at c*: ${(-2 * se * cs).toFixed(9)} (> 0: repels)`);
const den = 24 * PI * PI;
console.log(`rate at c = 1: d c / d ln(1/q) = ${(-W(1) / den).toFixed(7)} e^2 (words), ${(-1.5 * W(1) / den).toFixed(7)} e^2 (partners)`);
console.log(`beside, with the forced charges: sum s e Q^2 = ${seQ.toFixed(9)} (-28/9 = ${(-28 / 9).toFixed(9)}; the forms' 17/9 was a slip), sum s b Q^2 = ${sbQ.toFixed(9)} (4/81 = ${(4 / 81).toFixed(9)}); W_Q(1) = ${(seQ - sbQ).toFixed(9)} (-256/81 = ${(-256 / 81).toFixed(9)}); W_Q < 0 at every speed: no fixed point`);

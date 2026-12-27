// IAPWS-95: water's Helmholtz energy as a function of density and temperature, with its first derivatives.
// The formulation is the International Association for the Properties of Water and Steam's "Revised Release on the IAPWS
// Formulation 1995 for the Thermodynamic Properties of Ordinary Water Substance for General and Scientific Use" (2016);
// Wagner and Pruss, J. Phys. Chem. Ref. Data 31, 387 (2002). The coefficients below are its Tables 1 and 2 as the Python
// package iapws 1.5.5 prints them; check() reads the release's own check values.
export const R = 461.51805, TC = 647.096, RHOC = 322;      // J/kg/K, K, kg/m^3
const N0 = [-8.3204464837497, 6.6832105275932, 3.00632, 0.012436, 0.97315, 1.2795, 0.96956, 0.24873], G0 = [1.28728967, 3.53734222, 7.74073708, 9.24437796, 27.5075105];
const N1 = [0.012533547935523, 7.8957634722828, -8.7803203303561, 0.31802509345418, -0.26145533859358, -0.0078199751687981, 0.0088089493102134], D1 = [1, 1, 1, 2, 2, 3, 4], T1 = [-0.5, 0.875, 1, 0.5, 0.75, 0.375, 1];
const N2 = [-0.66856572307965, 0.20433810950965, -0.000066212605039687, -0.19232721156002, -0.25709043003438, 0.16074868486251, -0.040092828925807, 3.9343422603254e-7, -0.0000075941377088144, 0.00056250979351888, -0.000015608652257135, 1.1537996422951e-9, 3.6582165144204e-7, -1.3251180074668e-12, -6.2639586912454e-10, -0.10793600908932, 0.017611491008752, 0.22132295167546, -0.40247669763528, 0.58083399985759, 0.0049969146990806, -0.031358700712549, -0.74315929710341, 0.4780732991548, 0.020527940895948, -0.13636435110343, 0.014180634400617, 0.0083326504880713, -0.029052336009585, 0.038615085574206, -0.020393486513704, -0.0016554050063734, 0.0019955571979541, 0.00015870308324157, -0.00001638856834253, 0.043613615723811, 0.034994005463765, -0.076788197844621, 0.022446277332006, -0.000062689710414685, -5.5711118565645e-10, -0.19905718354408, 0.31777497330738, -0.11841182425981],
  C2 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 6, 6, 6, 6], D2 = [1, 1, 1, 2, 2, 3, 4, 4, 5, 7, 9, 10, 11, 13, 15, 1, 2, 2, 2, 3, 4, 4, 4, 5, 6, 6, 7, 9, 9, 9, 9, 9, 10, 10, 12, 3, 4, 4, 5, 14, 3, 6, 6, 6],
  T2 = [4, 6, 12, 1, 5, 4, 2, 13, 9, 3, 4, 11, 4, 13, 1, 7, 1, 9, 10, 10, 3, 7, 10, 10, 6, 10, 10, 1, 2, 3, 4, 8, 6, 9, 8, 16, 22, 23, 23, 10, 50, 44, 46, 50];
const N3 = [-31.306260323435, 31.546140237781, -2521.3154341695], D3 = [3, 3, 3], T3 = [0, 1, 4], AL3 = [20, 20, 20], BE3 = [150, 150, 250], GA3 = [1.21, 1.21, 1.25], EP3 = [1, 1, 1];
const N4 = [-0.14874640856724, 0.31806110878444], A4 = [3.5, 3.5], B4 = [0.85, 0.95], BB = [0.2, 0.2], CC = [28, 32], DD = [700, 800], AA = [0.32, 0.32], BE4 = [0.3, 0.3];

// phi0, phi0_tau, phir, phir_delta, phir_tau at (delta, tau); S the sum of the sizes of the terms of phir_delta * delta
export function phi(delta, tau) {
  let f0 = Math.log(delta) + N0[0] + N0[1] * tau + N0[2] * Math.log(tau), f0t = N0[1] + N0[2] / tau;
  for (let i = 0; i < 5; i++) { const e = Math.exp(-G0[i] * tau); f0 += N0[3 + i] * Math.log(1 - e); f0t += N0[3 + i] * G0[i] * (1 / (1 - e) - 1); }
  let fr = 0, frd = 0, frt = 0, S = 0;
  for (let i = 0; i < N1.length; i++) { const x = N1[i] * Math.pow(delta, D1[i]) * Math.pow(tau, T1[i]); fr += x; frd += x * D1[i] / delta; frt += x * T1[i] / tau; S += Math.abs(x * D1[i]); }
  for (let i = 0; i < N2.length; i++) { const dc = Math.pow(delta, C2[i]), x = N2[i] * Math.pow(delta, D2[i]) * Math.pow(tau, T2[i]) * Math.exp(-dc); fr += x; frd += x * (D2[i] - C2[i] * dc) / delta; frt += x * T2[i] / tau; S += Math.abs(x * D2[i]) + Math.abs(x * C2[i] * dc); }
  for (let i = 0; i < N3.length; i++) { const x = N3[i] * Math.pow(delta, D3[i]) * Math.pow(tau, T3[i]) * Math.exp(-AL3[i] * (delta - EP3[i]) ** 2 - BE3[i] * (tau - GA3[i]) ** 2);
    fr += x; frd += x * (D3[i] / delta - 2 * AL3[i] * (delta - EP3[i])); frt += x * (T3[i] / tau - 2 * BE3[i] * (tau - GA3[i])); S += Math.abs(x * D3[i]) + Math.abs(x * 2 * AL3[i] * (delta - EP3[i]) * delta); }
  for (let i = 0; i < N4.length; i++) {
    const d1 = (delta - 1) ** 2, th = (1 - tau) + AA[i] * Math.pow(d1, 1 / (2 * BE4[i])), De = th * th + BB[i] * Math.pow(d1, A4[i]); if (De === 0) continue;
    const psi = Math.exp(-CC[i] * d1 - DD[i] * (tau - 1) ** 2), Db = Math.pow(De, B4[i]);
    const dDe = d1 === 0 ? 0 : (delta - 1) * (AA[i] * th * 2 / BE4[i] * Math.pow(d1, 1 / (2 * BE4[i]) - 1) + 2 * BB[i] * A4[i] * Math.pow(d1, A4[i] - 1));
    const dDb = B4[i] * Math.pow(De, B4[i] - 1) * dDe, dpsi = -2 * CC[i] * (delta - 1) * psi;
    const x = N4[i] * Db * delta * psi; fr += x; frd += N4[i] * (Db * (psi + delta * dpsi) + dDb * delta * psi);
    frt += N4[i] * delta * (-2 * th * B4[i] * Math.pow(De, B4[i] - 1) * psi + Db * (-2 * DD[i] * (tau - 1) * psi)); S += Math.abs(N4[i] * Db * psi * delta) + Math.abs(N4[i] * Db * delta * delta * dpsi) + Math.abs(N4[i] * dDb * delta * delta * psi);
  }
  return { f0, f0t, fr, frd, frt, S };
}
// pressure (Pa), energy (J/kg), entropy (J/kg/K), Gibbs energy (J/kg) at a density (kg/m^3) and a temperature (K);
// pScale is the size of the terms the pressure is summed from
export function state(rho, T) {
  const delta = rho / RHOC, tau = TC / T, q = phi(delta, tau);
  const p = rho * R * T * (1 + delta * q.frd), u = R * T * tau * (q.f0t + q.frt), s = R * (tau * (q.f0t + q.frt) - q.f0 - q.fr);
  return { p, u, s, g: R * T * (1 + q.f0 + q.fr + delta * q.frd), pScale: rho * R * T * (1 + q.S) };
}
// the square of the sound speed, from differences of the pressure and the energy (steps of 1e-5)
export function sound2(rho, T) {
  const h = 1e-5, pr = (state(rho * (1 + h), T).p - state(rho * (1 - h), T).p) / (2 * h * rho), a = state(rho, T * (1 + h)), b = state(rho, T * (1 - h));
  const pT = (a.p - b.p) / (2 * h * T), cv = (a.u - b.u) / (2 * h * T);
  return pr + T * pT * pT / (rho * rho * cv);
}
// the release's check values (its Table 7, as the package quotes them): [T, rho, p in MPa, s in kJ/kg/K]
export const CHECK = [[300, 996.5560, 0.0992418350, 0.393062643], [500, 0.435, 0.0999679423, 7.944882714]];

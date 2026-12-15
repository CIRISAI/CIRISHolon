// MATCHING-CARRIER (MATCHING_CARRIER_OBJECT.md, 4ec26f94): the origin cone's electric constants c^ball for the word and
// the selectron (gate G-BALL), their tails (G-TAIL), DR-bar's constants from the same forms (G-SOURCE), and the matching
// constant Delta for SO(10) under the two candidates for the gauge carrier's own loop. Forms and quadrature copied from
// origin_constants.mjs (ef6ba3b1). usage: node matching_constant.mjs [--plant P-BALL|P-TAIL|P-SOURCE]
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : 'none';
const PI = Math.PI;
function gl(n) { // Gauss-Legendre nodes and weights on [-1, 1] by Newton
  const x = [], w = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos(PI * (i - 0.25) / (n + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      pp = n * (z * p1 - p2) / (z * z - 1);
      const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-16) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}
const GR = gl(32), GT = gl(64), GP = gl(48);
const norm = (v) => Math.hypot(v[0], v[1], v[2]);
// the forms; u in a frame whose z axis is the field's q direction; the polarisation a is x where it is transverse
const word = {
  E: (u) => { let s = 0; const nu = norm(u); for (const sg of [1, -1]) { const w = [u[0], u[1], u[2] + sg], nw = norm(w); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += (1 - c) / (2 * (nu + nw)); } return s; },
  B: (u, plant) => { let s = 0; const nu = norm(u); for (const sg of [1, -1]) { const w = [u[0], u[1], u[2] + sg], nw = norm(w); const ua = u[0] / nu, wa = w[0] / nw, c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += ((1 - 2 * ua * wa + c) / 2) / (nu + nw); } return -(s - (plant ? 0 : (1 - (u[0] / nu) ** 2) / nu)); },
};
const sel = {
  E: (u) => { const nu = norm(u); let s = 1 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= 1 / (nu + nw); } return s; },
  B: (u) => { const nu = norm(u); let s = (u[0] / nu) ** 2 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= u[0] * u[0] / (nu * nw * (nu + nw)); } return s; },
  L: (u) => { const nu = norm(u); let s = (u[2] / nu) ** 2 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= (u[2] + sg / 2) ** 2 / (nu * nw * (nu + nw)); } return s; },
};
function ball(f, U) {
  const edges = [0, 0.5, 0.9, 1, 1.1, 1.5, 2, 3, 4];
  for (let e = 8; e <= U; e *= 2) edges.push(e);
  if (edges[edges.length - 1] < U) edges.push(U);
  let tot = 0;
  for (let p = 0; p + 1 < edges.length && edges[p] < U; p++) {
    const a = edges[p], b = Math.min(edges[p + 1], U);
    for (let i = 0; i < GR.x.length; i++) {
      const r = a + (b - a) * (GR.x[i] + 1) / 2, wr = GR.w[i] * (b - a) / 2;
      for (let j = 0; j < GT.x.length; j++) {
        const ct = GT.x[j], st = Math.sqrt(1 - ct * ct);
        for (let k = 0; k < GP.x.length; k++) {
          const ph = PI * (GP.x[k] + 1), wp = GP.w[k] * PI;
          tot += wr * GT.w[j] * wp * r * r * f([r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct]);
        }
      }
    }
  }
  return tot / (8 * PI * PI * PI);
}

const Us = [20, 40, 80, 160];
const rich = (v) => (4 * v[3] - v[2]) / 3;
const selE = plant === 'P-BALL' ? (u) => { const nu = norm(u); let s = 0; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= 1 / (nu + nw); } return s; } : sel.E;
const wordE = plant === 'P-TAIL' ? (u) => { let s = 0; const nu = norm(u); for (const sg of [1, -1]) { const w = [u[0], u[1], u[2] + sg], nw = norm(w); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += (1 - c) / (nu + nw); } return s; } : word.E;
console.log(`MATCHING-CARRIER host; plant ${plant}`);
let green = true;
const say = (g, ok, d) => { console.log(`${g}: ${ok ? 'GREEN' : 'RED'} ${d}`); green = green && ok; };
// G-BALL
const Aw = 1 / (12 * PI * PI), As = 1 / (24 * PI * PI);
const vw = Us.map((U) => ball(wordE, U) / Aw - Math.log(U)), vs = Us.map((U) => ball(selE, U) / As - Math.log(U));
const cf = rich(vw), cs = rich(vs);
say('G-BALL', Math.abs(cf - Math.LN2) <= 1e-5 && Math.abs(cs - 1 - Math.LN2) <= 1e-5,
  `c_f^ball ${vw.map((x) => x.toFixed(6)).join(', ')} -> ${cf.toFixed(8)} (ln 2 = ${Math.LN2.toFixed(8)}); c_s^ball ${vs.map((x) => x.toFixed(6)).join(', ')} -> ${cs.toFixed(8)} (1 + ln 2 = ${(1 + Math.LN2).toFixed(8)})`);
// G-TAIL: fit alpha + beta c^2 to r^3 Phi at r = 1e3, 1e4 on ten angles (c = u.e/|u|, e the field's q along z)
function tail(f, r) {
  let s0 = 0, s1 = 0, s2 = 0, t0 = 0, t1 = 0;
  for (let k = 0; k < 10; k++) {
    const c = -0.95 + k * 0.2, st = Math.sqrt(1 - c * c);
    const y = r ** 3 * f([r * st * 0.6, r * st * 0.8, r * c]), x = c * c;
    s0 += 1; s1 += x; s2 += x * x; t0 += y; t1 += x * y;
  }
  const beta = (s0 * t1 - s1 * t0) / (s0 * s2 - s1 * s1), alpha = (t0 - beta * s1) / s0;
  return [alpha, beta];
}
const closed = { word: [0.25, -0.25], sel: [0.25, -0.5] };
let tok = true, tdet = '';
const tails = {};
for (const [nm, f] of [['word', wordE], ['sel', selE]]) {
  for (const r of [1e3, 1e4]) {
    const [a, b] = tail(f, r);
    const ok = Math.abs(a / closed[nm][0] - 1) <= 1e-3 && Math.abs(b / closed[nm][1] - 1) <= 1e-3;
    tok = tok && ok; tdet += `${nm} r ${r}: alpha ${a.toFixed(7)} beta ${b.toFixed(7)}; `;
    if (r === 1e4) tails[nm] = [a, b];
  }
}
say('G-TAIL', tok, tdet + `(closed: word 1/4, -1/4; selectron 1/4, -1/2)`);
// G-SOURCE: DR-bar constants from the forms; U0 fixed by the source's fermion 5/6
const shift = ([a, b]) => plant === 'P-SOURCE' ? 0 : (b / 9) / (a + b / 3);
const [a0, b0] = closed.word, [a1, b1] = closed.sel;
const shf = shift([a0, b0]), shs = shift([a1, b1]);
const U0 = 5 / 6 - (cf + shf);
const csDR = cs + shs + U0;
say('G-SOURCE', Math.abs(csDR - 4 / 3) <= 1e-5, `shifts word ${shf.toFixed(8)} selectron ${shs.toFixed(8)}; U0 ${U0.toFixed(8)} (1 - ln 2 = ${(1 - Math.LN2).toFixed(8)}); c_s^DR ${csDR.toFixed(8)} (4/3; MS-bar = DR-bar for scalars)`);
console.log(`gates: ${green ? 'ALL GREEN' : 'RED'}`);
if (green && plant === 'none') {
  const cfDR = 5 / 6, cVDR = 31 / 66 - 1 / 22, CA = 8;
  for (const [nm, cV] of [['candidate (a), the word\'s form', cf], ['candidate (b), the selectron\'s form', cs]]) {
    const kf = cf - cfDR, ks = cs - csDR, kV = cV - cVDR; // the common zone remainder Z cancels
    const D = CA / (2 * PI) * ((8 / 3) * (kf - kV) + (ks - kV));
    console.log(`Delta ${nm}: kappa_f - kappa_V ${(kf - kV).toFixed(8)}, kappa_s - kappa_V ${(ks - kV).toFixed(8)}; Delta = ${D.toFixed(8)}`);
  }
  console.log(`closed forms: (a) -4/pi = ${(-4 / PI).toFixed(8)}; (b) -56/(3 pi) = ${(-56 / (3 * PI)).toFixed(8)}; c_V^DR = 14/33 = ${(14 / 33).toFixed(8)}`);
}
console.log('DONE');

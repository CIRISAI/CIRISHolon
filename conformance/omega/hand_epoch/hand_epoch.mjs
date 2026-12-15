// HAND-EPOCH arithmetic (campaigns 44, 117): the hand's size against the frame, from the record's numbers.
// Committed before it is run. Node, no inputs. Every constant below is quoted from the record and named.

const nu = 0.5129;                 // PLACE-MOVE-1: n eps = 0.5129 at X_0/2 and X_0 (PLACE_MOVE1_RESULTS.md)
const X0 = 0.0213699295377;        // HAND-5: delta_f(1), the electron's deficit at the walk's strength, per unit of e^2
const Xstar = 0.021683;            // LAMBDA_STAR_PREDICTIONS.md: the electron's price at lambda* = 0.9457
const XF = 0.0205139;              // step 2: delta_f(0), the price per unit of e^2
const e2light = 3 / 16;            // Whole.whole_of_sixteen: light's coupling squared from the whole on the sixteen
const g2force = 1 / 2;             // Whole.whole_of_sixteen: a force's coupling squared
const alphaMZ = 1 / 127.95;        // measured: alpha_em at M_Z (PDG), the low end of the running below M*
const e2MZ = 4 * Math.PI * alphaMZ;
const tJoin = 2.140e4, tJoinLo = 21330, tJoinHi = 21480;  // RIPPLES_EPOCH_NOTE.md, epoch_window as corrected at 4793e01b (holder radius 6 t)
const tFF = 116.55, tFFerr = 0.41;  // RIPPLES_SIZE notes: the first-frame law's last holder
// H0 (FIRST_HEAT3_STAKE.md): T(n) = M_Pl / sqrt(2 h a n)
const MPl = 1.220890e19, h = 25.1067, a = Math.sqrt(16 * Math.log(2) / 9);  // cell a^2 = 16 ln 2 / 9
const Mstar = 1.3529e16;           // the meeting scale (FORCE_WHOLE_CARRY.md)

const f = (x, d = 4) => x.toPrecision(d);
console.log("# the hand eps = e^2 X (a slowing per unit of e^2; LORENTZ3C_ROUTE_R.md, SURVEY_LAST_COUPLING.md)");
for (const [name, X] of [["X_0 (lambda=1)", X0], ["X* (lambda*)", Xstar], ["X_F (lambda=0)", XF]]) {
  const eps = e2light * X;
  console.log(`${name}: eps = ${f(eps, 6)}; gap nu/eps = ${f(nu / eps, 6)} frames; ` +
    `meets nu/(2t) at t = nu/(2 eps) = ${f(nu / (2 * eps), 6)}; ` +
    `ratio to nu/(2 t) at 2.140e4: ${f(eps / (nu / (2 * tJoin)), 5)}; at 116.55: ${f(eps / (nu / (2 * tFF)), 5)}`);
}
console.log(`force's coupling 1/2: eps = X_0/2 = ${f(g2force * X0, 6)}, gap ${f(nu / (g2force * X0), 5)} (PLACE-MOVE-1 read 48)`);

console.log("# the bound nu/(2t)");
console.log(`at 2.140e4: ${f(nu / (2 * tJoin), 5)} (window ${f(nu / (2 * tJoinHi), 5)} .. ${f(nu / (2 * tJoinLo), 5)})`);
console.log(`at 116.55 +- 0.41: ${f(nu / (2 * tFF), 5)} (${f(nu / (2 * (tFF + tFFerr)), 5)} .. ${f(nu / (2 * (tFF - tFFerr)), 5)})`);
console.log(`frame met by X_0 hand, 64.0, against 116.55: off by ${f((tFF - nu / (2 * e2light * X0)) / tFFerr, 4)} of the error`);

console.log("# the frame against the bath (H0)");
const T = n => MPl / Math.sqrt(2 * h * a * n);
const nStar = (MPl / Mstar) ** 2 / (2 * h * a);
console.log(`a = ${f(a, 5)}; frame of M*: ${f(nStar, 5)}; T(116.55) = ${f(T(tFF), 4)} GeV; T(2.140e4) = ${f(T(tJoin), 4)} GeV; T(1e5) = ${f(T(1e5), 4)} GeV`);
console.log(`below M*: e^2 in [${f(e2MZ, 4)}, ${f(e2light, 4)}]; eps in [${f(e2MZ * X0, 4)}, ${f(e2light * X0, 4)}]; ` +
  `ratio at 2.140e4 in [${f(e2MZ * X0 / (nu / (2 * tJoin)), 4)}, ${f(e2light * X0 / (nu / (2 * tJoin)), 4)}]`);

console.log("# the move at the beat, unread Fejer form (PLACE_MOVE1_STAKE.md section 2): w0 = sin^2(3Dt)/(9 sin^2(Dt)), D = 2 pi eps");
for (const eps of [X0 / 2, X0, e2light * X0]) {
  const D = 2 * Math.PI * eps, w = t => Math.sin(3 * D * t) ** 2 / (9 * Math.sin(D * t) ** 2);
  let tm = null;
  for (let t = 1; t < 400; t++) if (w(t) < w(t - 1 || 1e-12) && w(t) <= w(t + 1) && w(t) < 0.5) { tm = t; break; }
  console.log(`eps = ${f(eps, 5)}: n* = 1/(2 eps) = ${f(1 / (2 * eps), 5)} frames; at the beat t_m = ${tm}, n = ${3 * tm}, c = ${f(w(tm), 3)}, n eps = ${f(3 * tm * eps, 4)}`);
}

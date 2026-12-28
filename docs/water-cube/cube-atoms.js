// docs/water-cube/cube-atoms.js: the page's molecule engine with every atom in it.
//
// Rigid molecules of published models, moved by Newton's law in a box with no walls (what leaves one side comes in at
// the other). It is JavaScript and floating point, and it claims no certified result.
//
//   water      TIP4P/2005 (Abascal and Vega, J. Chem. Phys. 123, 234505 (2005)): O-H 0.9572 A, H-O-H 104.52 degrees,
//              +0.5564 e on each hydrogen, -1.1128 e on a point M 0.1546 A from the oxygen toward the hydrogens, and
//              one Lennard-Jones centre on the oxygen (sigma 3.1589 A, epsilon 0.1852 kcal/mol). The numbers are as
//              the LAMMPS manual tabulates them (doc/src/Howto_tip4p.rst).
//   nitrogen, oxygen, argon
//              the set of Martin-Calvo, Garcia-Perez, Calero and co-workers (Phys. Chem. Chem. Phys. 13, 11165
//              (2011)) as the RASPA2 package ships it (ExampleMoleculeForceField): N2 with its atoms 1.10 A apart,
//              -0.405 e on each and +0.810 e between them, epsilon/k 38.298 K, sigma 3.306 A; O2 1.20 A, -0.112 e and
//              +0.224 e, 53.023 K, 3.045 A; Ar 124.070 K, 3.38 A. Unlike centres mix by the Lorentz-Berthelot rule.
//
// Forces: Lennard-Jones, cut and shifted at RC; charges by the damped shifted force of Fennell and Gezelter
// (J. Chem. Phys. 124, 234104 (2006)) with ALPHA and the same cut, between sites of different molecules. Motion:
// velocity Verlet with the bond lengths held (SHAKE and RATTLE), DT a step. Heat: the stochastic velocity rescaling
// of Bussi, Donadio and Parrinello (J. Chem. Phys. 126, 014101 (2007)), which holds the temperature it is given.
//
// Units: angstrom, picosecond, atomic mass unit, kJ/mol, kelvin, elementary charge.
export const KB = 0.0083144626, COUL = 1389.35458, ACC = 100, BAR = 16605.39, KCAL = 4.184, NA = 0.602214076;
export const RC = 9.0, ALPHA = 0.2, DT = 0.002, TAU = 0.1;

const W_R = 0.9572, W_TH = 104.52 * Math.PI / 180, W_OM = 0.1546, W_QH = 0.5564;
const W_A = W_OM / (2 * W_R * Math.cos(W_TH / 2));          // M = O + W_A (H1 - O) + W_A (H2 - O)
export const WATER_HH = 2 * W_R * Math.sin(W_TH / 2);
// The Lennard-Jones centres: sigma (A), epsilon (kJ/mol)
export const LJ = [
  { name: 'water O', sig: 3.1589, eps: 0.1852 * KCAL },
  { name: 'N of N2', sig: 3.306, eps: 38.298 * KB },
  { name: 'O of O2', sig: 3.045, eps: 53.023 * KB },
  { name: 'Ar', sig: 3.38, eps: 124.070 * KB },
];
// The kinds of molecule. atoms: element and mass; bonds: held distances; sites: a charge and a Lennard-Jones centre
// (-1: none), each placed as a weighted sum of the molecule's atoms.
export const SPECIES = [
  { name: 'water', mass: 18.0154, atoms: [['O', 15.9994], ['H', 1.008], ['H', 1.008]], bonds: [[0, 1, W_R], [0, 2, W_R], [1, 2, WATER_HH]],
    sites: [{ q: 0, lj: 0, w: [1, 0, 0] }, { q: W_QH, lj: -1, w: [0, 1, 0] }, { q: W_QH, lj: -1, w: [0, 0, 1] }, { q: -2 * W_QH, lj: -1, w: [1 - 2 * W_A, W_A, W_A] }] },
  { name: 'nitrogen', mass: 28.01348, atoms: [['N', 14.00674], ['N', 14.00674]], bonds: [[0, 1, 1.10]],
    sites: [{ q: -0.405, lj: 1, w: [1, 0] }, { q: -0.405, lj: 1, w: [0, 1] }, { q: 0.810, lj: -1, w: [0.5, 0.5] }] },
  { name: 'oxygen', mass: 31.9988, atoms: [['O', 15.9994], ['O', 15.9994]], bonds: [[0, 1, 1.20]],
    sites: [{ q: -0.112, lj: 2, w: [1, 0] }, { q: -0.112, lj: 2, w: [0, 1] }, { q: 0.224, lj: -1, w: [0.5, 0.5] }] },
  { name: 'argon', mass: 39.948, atoms: [['Ar', 39.948]], bonds: [], sites: [{ q: 0, lj: 3, w: [1] }] },
];
export const WATER = 0, N2 = 1, O2 = 2, AR = 3;
export const ELEMENTS = ['O', 'H', 'N', 'Ar'];

// ---- numbers by chance, from a seed ----
export function rng(seed) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare = null;
  const g = () => { if (spare !== null) { const s = spare; spare = null; return s; } let x, y, r; do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y; } while (r >= 1 || r === 0); const m = Math.sqrt(-2 * Math.log(r) / r); spare = y * m; return x * m; };
  // a sum of k squared normal numbers (Marsaglia and Tsang's gamma for k over 2)
  const chi2 = (k) => { if (k <= 0) return 0; if (k < 2) { const x = g(); return x * x + (k > 1 ? g() ** 2 : 0); } const d = k / 2 - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = g(); v = 1 + c * x; } while (v <= 0); v = v * v * v; const w = u(); if (w < 1 - 0.0331 * x * x * x * x || Math.log(w) < 0.5 * x * x + d * (1 - v + Math.log(v))) return 2 * d * v; } };
  return { u, g, chi2 };
}
function erfc(x) {   // W. J. Cody's rational forms are not needed: this is the complementary error function to 1e-15 by its series and continued fraction
  if (x < 0) return 2 - erfc(-x);
  if (x < 2.5) { let s = x, t = x; for (let n = 1; n < 80; n++) { t *= -x * x / n; const d = t / (2 * n + 1); s += d; if (Math.abs(d) < 1e-17 * Math.abs(s)) break; } return 1 - 2 / Math.sqrt(Math.PI) * s; }
  let f = 0; for (let n = 60; n >= 1; n--) f = n / 2 / (x + f); return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f);
}

// ---- the air's law, solved from the electrons ----
// Where a start brings an air law (d.air, the numbers of air-law.js), nitrogen, oxygen and argon push each other by it,
// and no longer by the Lennard-Jones centres and charges above. Water with any of them stays with those.
// The law is { half, damping, pairs: { "N2 O2": { s, exps, powers, over }, ... } }, each table a matrix [i][j] over the
// sites of the first kind and of the second. The energy, kJ/mol, with D the angstroms between two sites, is the sum of
//   exps[a][i][j] exp(-a (D - 3.0)) - powers[n][i][j] damp(D, n) (4 / D)^n + over[i][j] / D
// where damp(D, n) is 1 - exp(-x) times the sum of x^k / k! to k = n, with x = damping D.
export const AIR_KINDS = ["N2 N2", "N2 O2", "O2 O2", "N2 Ar", "O2 Ar", "Ar Ar"], AIR_CUT = 15, AIR_EASE = 12;
const AIR_SP = { N2: 1, O2: 2, Ar: 3 };
// Two atoms of two molecules nearer than this, angstrom: the solves say nothing there, and the sums turn over and fall.
// Two middles at a start stand at least AIR_START apart, so that no two atoms begin so near.
export const AIR_NEAR = 2.0, AIR_START = 4.2;
// a molecule's sites along its line from its middle, its first atom ahead: the two atoms, the pair s times as far, the middle
export const airSites = (kind, s, half) => (kind === "Ar" ? [0] : [half[kind], -half[kind], s * half[kind], -s * half[kind], 0]);
const airDamp = (x, n) => { let t = 1, u = 1; for (let k = 1; k <= n; k++) { t *= x / k; u += t; } return 1 - Math.exp(-x) * u; };
// a pair of kinds as the engine asks it: its sites, and for each two of them their energy at r
export function airPairs(law, kind) {
  const L = law.pairs[kind], [A, B] = kind.split(" "), za = airSites(A, L.s, law.half), zb = airSites(B, L.s, law.half), exps = Object.entries(L.exps).map(([a, m]) => [Number(a), m]), powers = Object.entries(L.powers).map(([n, m]) => [Number(n), m]);
  const terms = za.map((_, i) => zb.map((__, j) => { const e = exps.map(([a, m]) => [a, m[i][j]]), p = powers.map(([n, m]) => [n, m[i][j]]), o = L.over[i][j];
    return Object.assign((r) => { let u = o / r; for (const [a, c] of e) u += c * Math.exp(-a * (r - 3.0)); for (const [n, c] of p) if (c) u -= c * airDamp(law.damping * r, n) * (4 / r) ** n; return u; }, { key: JSON.stringify([e, p, o]) }); }));
  return { A, B, za, zb, terms, atomsA: A === "Ar" ? 1 : 2, atomsB: B === "Ar" ? 1 : 2 };
}
// the energy of two molecules by the law itself, no table and no cut, kJ/mol: R the first's middle from the second's,
// lines along ua and ub; Infinity where two atoms are nearer than AIR_NEAR and near is asked
export function airEnergy(P, R, ua, ub, near = false) {
  let e = 0; for (let i = 0; i < P.za.length; i++) for (let j = 0; j < P.zb.length; j++) {
    const r = Math.hypot(R[0] + P.za[i] * ua[0] - P.zb[j] * ub[0], R[1] + P.za[i] * ua[1] - P.zb[j] * ub[1], R[2] + P.za[i] * ua[2] - P.zb[j] * ub[2]); if (near && r < AIR_NEAR && i < P.atomsA && j < P.atomsB) return Infinity; e += P.terms[i][j](r); }
  return e;
}
// The engine's tables of it: for each two sites the energy over the distance squared, as cubics that meet with one
// slope (values and slopes at the knots). The push is the slope of the same cubic, so the energy it keeps is the one
// that is counted.
const AIR_N = 8192, AIR_LO = 0.36;
export class AirLaw {
  constructor(law) {
    this.hi = (AIR_CUT + 3) ** 2; this.dk = (this.hi - AIR_LO) / AIR_N; this.of = []; const made = new Map(), table = (T) => { if (!made.has(T.key)) made.set(T.key, this.table(T)); return made.get(T.key); };   // sites that are alike share one
    for (const kind of AIR_KINDS) { if (!law.pairs[kind]) throw new Error("the air's law has no pair " + kind);
      const P = airPairs(law, kind), rows = []; P.terms.forEach((row, i) => row.forEach((T, j) => rows.push([P.za[i], P.zb[j], table(T), i < P.atomsA && j < P.atomsB])));
      const a = AIR_SP[P.A], b = AIR_SP[P.B]; this.of[4 * a + b] = rows; if (a !== b) this.of[4 * b + a] = rows.map(([x, y, t, near]) => [y, x, t, near]); }
  }
  table(T) {
    const e = (s) => T(Math.sqrt(s)), F = new Float64Array(2 * (AIR_N + 2)), h = this.dk;
    for (let k = 0; k <= AIR_N + 1; k++) { const s = AIR_LO + k * h, q = 1e-3 * h; F[2 * k] = e(s); F[2 * k + 1] = h * (e(s + q) - e(s - q)) / (2 * q); }
    return F;
  }
}

// ---- the engine ----
// new Atoms({ box: [Lx, Ly, Lz], mols: [{ sp, x: [[x, y, z] an atom] }], T, seed, rc, thermostat, air: the air's law })
export class Atoms {
  constructor(o) {
    const mols = o.mols, nm = mols.length; this.nm = nm; this.box = Float64Array.from(o.box);
    this.rc = Math.min(o.rc || RC, 0.5 * Math.min(...o.box) - 1e-9); this.alpha = o.alpha === undefined ? ALPHA : o.alpha; this.dt = o.dt || DT;
    this.T = o.T; this.tau = o.tau || TAU; this.thermostat = o.thermostat !== false; this.R = rng(o.seed === undefined ? 1 : o.seed);
    this.sp = new Uint8Array(nm); this.a0 = new Int32Array(nm + 1); this.s0 = new Int32Array(nm + 1);
    let na = 0, ns = 0, nc = 0;
    for (let i = 0; i < nm; i++) { const S = SPECIES[mols[i].sp]; this.sp[i] = mols[i].sp; this.a0[i] = na; this.s0[i] = ns; na += S.atoms.length; ns += S.sites.length; nc += S.bonds.length; }
    this.a0[nm] = na; this.s0[nm] = ns; this.na = na; this.ns = ns; this.nc = nc;
    this.x = new Float64Array(3 * na); this.v = new Float64Array(3 * na); this.f = new Float64Array(3 * na); this.xo = new Float64Array(3 * na);
    this.m = new Float64Array(na); this.el = new Uint8Array(na); this.molOf = new Int32Array(na);
    for (let i = 0; i < nm; i++) { const S = SPECIES[this.sp[i]]; for (let k = 0; k < S.atoms.length; k++) { const a = this.a0[i] + k; this.m[a] = S.atoms[k][1]; this.el[a] = ELEMENTS.indexOf(S.atoms[k][0]); this.molOf[a] = i; for (let d = 0; d < 3; d++) this.x[3 * a + d] = mols[i].x[k][d]; } }
    this.com = new Float64Array(3 * nm); this.com0 = new Float64Array(3 * nm); this.so = new Float64Array(3 * ns); this.sf = new Float64Array(3 * ns);
    this.dof = 3 * na - nc - 3;
    // which sites of two kinds of molecule act on each other
    const NS = SPECIES.length; this.pt0 = new Int32Array(NS * NS + 1); const pa = [], pb = [], pqq = [], pl = [];
    this.ljs2 = []; this.lje = []; this.ljsh = [];
    for (let a = 0; a < LJ.length; a++) for (let b = 0; b < LJ.length; b++) { const sig = 0.5 * (LJ[a].sig + LJ[b].sig), eps = Math.sqrt(LJ[a].eps * LJ[b].eps), sr6 = (sig / this.rc) ** 6; this.ljs2.push(sig * sig); this.lje.push(eps); this.ljsh.push(4 * eps * (sr6 * sr6 - sr6)); }
    for (let s = 0; s < NS; s++) for (let t = 0; t < NS; t++) { this.pt0[s * NS + t] = pa.length;
      SPECIES[s].sites.forEach((A, ia) => SPECIES[t].sites.forEach((B, ib) => { const qq = COUL * A.q * B.q, l = A.lj >= 0 && B.lj >= 0 ? A.lj * LJ.length + B.lj : -1; if (qq !== 0 || l >= 0) { pa.push(ia); pb.push(ib); pqq.push(qq); pl.push(l); } })); }
    this.pt0[NS * NS] = pa.length; this.pa = Int32Array.from(pa); this.pb = Int32Array.from(pb); this.pqq = Float64Array.from(pqq); this.pl = Int32Array.from(pl);
    // the charges' pair energy and force over distance, tabled against the distance squared
    const al = this.alpha, rc = this.rc, tp = 2 * al / Math.sqrt(Math.PI);
    this.fsh = erfc(al * rc) / (rc * rc) + tp * Math.exp(-al * al * rc * rc) / rc; this.esh = erfc(al * rc) / rc;
    this.NT = 32768; this.sMin = 0.25; this.sInv = this.NT / (rc * rc - this.sMin); this.tE = new Float64Array(this.NT + 2); this.tF = new Float64Array(this.NT + 2);
    for (let k = 0; k <= this.NT + 1; k++) { const s = this.sMin + k / this.sInv, r = Math.sqrt(s); this.tE[k] = this.pairE(r); this.tF[k] = this.pairF(r) / r; }
    // a molecule's own share of the charges' energy (the pairs inside it are left out of the forces, and the method counts this for them)
    this.eOwn = SPECIES.map((S) => { const X = shapeOf(S), P = S.sites.map((st) => [0, 1, 2].map((d) => st.w.reduce((acc, w, k) => acc + w * X[k][d], 0))); let e = 0;
      S.sites.forEach((A, i) => { e -= (0.5 * (this.esh + rc * this.fsh) + al / Math.sqrt(Math.PI)) * COUL * A.q * A.q; for (let j = i + 1; j < S.sites.length; j++) { const B = S.sites[j], r = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]); if (A.q * B.q !== 0) e += COUL * A.q * B.q * (this.pairE(r) - 1 / r); } }); return e; });
    // the held distances of each kind of molecule: p and q the two atoms, d2 the distance squared, and K[c][e]: how
    // far the bond c opens for a unit of the multiplier of bond e (by the atoms they share and those atoms' masses)
    this.CON = SPECIES.map((S) => { const B = S.bonds, G = (a, e) => (a === B[e][0] ? 1 / S.atoms[a][1] : a === B[e][1] ? -1 / S.atoms[a][1] : 0);
      return { n: B.length, p: B.map((t) => t[0]), q: B.map((t) => t[1]), d2: B.map((t) => t[2] * t[2]), K: B.map((t) => B.map((_, e) => G(t[0], e) - G(t[1], e))) }; });
    this.reach = Math.max(...SPECIES.map((S) => { const X = shapeOf(S), M = S.atoms.reduce((a, t) => a + t[1], 0), c = [0, 1, 2].map((d) => S.atoms.reduce((a, t, k) => a + t[1] * X[k][d], 0) / M); return Math.max(...X.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))); }));
    { const q = SPECIES[WATER].sites.slice(1).map((t) => t.q); this.wQ = Float64Array.from([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => COUL * q[i] * q[j]))); }
    // the air's law: whole molecules, let go between AIR_EASE and AIR_CUT from middle to middle
    this.air = o.air ? new AirLaw(o.air) : null; this.airCut = Math.min(AIR_CUT, 0.5 * Math.min(...o.box) - 1e-9); this.airEase = Math.min(AIR_EASE, 0.8 * this.airCut); this.eair = 0;
    this.wantE = o.energies !== false;                // false: the forces alone (the page's picture needs no energy)
    this.skin = o.skin || 1.0; this.pairs = new Int32Array(1024); this.np = 0; this.listed = false;
    this.time = 0; this.steps = 0; this.epot = 0; this.ecoul = 0; this.eljRaw = 0; this.vir = 0; this.builds = 0;
    this.centre(); this.forces();
    if (o.velocities !== false) this.heat(o.T);
  }
  pairE(r) { return erfc(this.alpha * r) / r - this.esh + this.fsh * (r - this.rc); }
  pairF(r) { const al = this.alpha; return erfc(al * r) / (r * r) + 2 * al / Math.sqrt(Math.PI) * Math.exp(-al * al * r * r) / r - this.fsh; }
  // each molecule's centre of mass, and its sites from that centre
  centre() {
    const { x, com, so, sp, a0, s0, m } = this;
    for (let i = 0; i < this.nm; i++) {
      const S = SPECIES[sp[i]], A = a0[i]; let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < S.atoms.length; k++) { const a = A + k; cx += m[a] * x[3 * a]; cy += m[a] * x[3 * a + 1]; cz += m[a] * x[3 * a + 2]; }
      cx /= S.mass; cy /= S.mass; cz /= S.mass; com[3 * i] = cx; com[3 * i + 1] = cy; com[3 * i + 2] = cz;
      for (let t = 0; t < S.sites.length; t++) { const w = S.sites[t].w, s = s0[i] + t; let px = 0, py = 0, pz = 0; for (let k = 0; k < w.length; k++) { const a = A + k; px += w[k] * x[3 * a]; py += w[k] * x[3 * a + 1]; pz += w[k] * x[3 * a + 2]; } so[3 * s] = px - cx; so[3 * s + 1] = py - cy; so[3 * s + 2] = pz - cz; }
    }
  }
  list() {
    const { com, com0, box, nm } = this, rl = Math.max(this.rc + 2 * this.reach, this.air ? this.airCut : 0) + this.skin, rl2 = rl * rl, Lx = box[0], Ly = box[1], Lz = box[2]; let np = 0;
    for (let i = 0; i < nm; i++) for (let j = i + 1; j < nm; j++) {
      let dx = com[3 * i] - com[3 * j], dy = com[3 * i + 1] - com[3 * j + 1], dz = com[3 * i + 2] - com[3 * j + 2];
      dx -= Lx * Math.round(dx / Lx); dy -= Ly * Math.round(dy / Ly); dz -= Lz * Math.round(dz / Lz);
      if (dx * dx + dy * dy + dz * dz < rl2) { if (2 * np + 2 > this.pairs.length) { const p = new Int32Array(this.pairs.length * 2); p.set(this.pairs); this.pairs = p; } this.pairs[2 * np] = i; this.pairs[2 * np + 1] = j; np++; }
    }
    this.np = np; com0.set(com); this.listed = true; this.builds++;
  }
  forces() {
    const { com, com0, box, nm, sp, s0, a0, so, sf, f, pt0, pa, pb, pqq, pl, tE, tF, ljs2, lje, ljsh } = this, NS = SPECIES.length;
    this.centre();
    let far = 0; if (this.listed) for (let i = 0; i < 3 * nm; i++) { const d = Math.abs(com[i] - com0[i]); if (d > far) far = d; }
    if (!this.listed || 2 * far * Math.sqrt(3) > this.skin) this.list();
    sf.fill(0); f.fill(0); this.eair = 0; const air = this.air;
    const Lx = box[0], Ly = box[1], Lz = box[2], hx = 0.5 * Lx, hy = 0.5 * Ly, hz = 0.5 * Lz, rc2 = this.rc * this.rc, rm = this.rc + 2 * this.reach, rm2 = rm * rm, sMin = this.sMin, sInv = this.sInv, pairs = this.pairs;
    const wantE = this.wantE, wS2 = ljs2[0], wE4 = 4 * lje[0], wSh = ljsh[0], wQ = this.wQ;
    let ecoul = 0, eljs = 0, eraw = 0, vir = 0;
    for (let p = 0; p < this.np; p++) {
      const i = pairs[2 * p], j = pairs[2 * p + 1];
      let Dx = com[3 * i] - com[3 * j], Dy = com[3 * i + 1] - com[3 * j + 1], Dz = com[3 * i + 2] - com[3 * j + 2];
      Dx -= Lx * Math.round(Dx / Lx); Dy -= Ly * Math.round(Dy / Ly); Dz -= Lz * Math.round(Dz / Lz);
      if (air && sp[i] > 0 && sp[j] > 0) { vir += this.airPush(i, j, Dx, Dy, Dz); continue; }
      if (Dx * Dx + Dy * Dy + Dz * Dz >= rm2) continue;
      const si = s0[i], sj = s0[j], k = sp[i] * NS + sp[j];
      if (k === 0) {
        // water with water: the two oxygens' Lennard-Jones, then the nine pairs of charges (two hydrogens and M each)
        const A0 = 3 * si, B0 = 3 * sj;
        { const ox = so[A0] - so[B0], oy = so[A0 + 1] - so[B0 + 1], oz = so[A0 + 2] - so[B0 + 2]; let dx = Dx + ox, dy = Dy + oy, dz = Dz + oz;
          if (dx > hx) dx -= Lx; else if (dx < -hx) dx += Lx; if (dy > hy) dy -= Ly; else if (dy < -hy) dy += Ly; if (dz > hz) dz -= Lz; else if (dz < -hz) dz += Lz;
          const s = dx * dx + dy * dy + dz * dz;
          if (s < rc2) { const r2 = wS2 / s, r6 = r2 * r2 * r2, e4 = wE4 * (r6 * r6 - r6), fr = 6 * (e4 + wE4 * r6 * r6) / s, fx = fr * dx, fy = fr * dy, fz = fr * dz; eljs += e4 - wSh; eraw += e4;
            sf[A0] += fx; sf[A0 + 1] += fy; sf[A0 + 2] += fz; sf[B0] -= fx; sf[B0 + 1] -= fy; sf[B0 + 2] -= fz; vir += fx * (dx - ox) + fy * (dy - oy) + fz * (dz - oz); } }
        for (let pa_ = 1; pa_ < 4; pa_++) { const a = A0 + 3 * pa_, ax = Dx + so[a], ay = Dy + so[a + 1], az = Dz + so[a + 2]; let fxa = 0, fya = 0, fza = 0;
          for (let pb_ = 1; pb_ < 4; pb_++) { const b = B0 + 3 * pb_; let dx = ax - so[b], dy = ay - so[b + 1], dz = az - so[b + 2]; const ox = dx - Dx, oy = dy - Dy, oz = dz - Dz;
            if (dx > hx) dx -= Lx; else if (dx < -hx) dx += Lx; if (dy > hy) dy -= Ly; else if (dy < -hy) dy += Ly; if (dz > hz) dz -= Lz; else if (dz < -hz) dz += Lz;
            const s = dx * dx + dy * dy + dz * dz; if (s >= rc2) continue;
            const qq = wQ[3 * pa_ + pb_ - 4]; let u = (s - sMin) * sInv; if (u < 0) u = 0; const n = u | 0, w = u - n, fr = qq * (tF[n] + w * (tF[n + 1] - tF[n]));
            if (wantE) ecoul += qq * (tE[n] + w * (tE[n + 1] - tE[n]));
            const fx = fr * dx, fy = fr * dy, fz = fr * dz; fxa += fx; fya += fy; fza += fz; sf[b] -= fx; sf[b + 1] -= fy; sf[b + 2] -= fz; vir += fx * (dx - ox) + fy * (dy - oy) + fz * (dz - oz); }
          sf[a] += fxa; sf[a + 1] += fya; sf[a + 2] += fza; }
        continue;
      }
      for (let e = pt0[k], e1 = pt0[k + 1]; e < e1; e++) {
        const a = si + pa[e], b = sj + pb[e];
        const ox = so[3 * a] - so[3 * b], oy = so[3 * a + 1] - so[3 * b + 1], oz = so[3 * a + 2] - so[3 * b + 2];
        let dx = Dx + ox, dy = Dy + oy, dz = Dz + oz;
        if (dx > hx) dx -= Lx; else if (dx < -hx) dx += Lx;
        if (dy > hy) dy -= Ly; else if (dy < -hy) dy += Ly;
        if (dz > hz) dz -= Lz; else if (dz < -hz) dz += Lz;
        const s = dx * dx + dy * dy + dz * dz; if (s >= rc2) continue;
        let fr = 0; const qq = pqq[e], l = pl[e];
        if (qq !== 0) { let u = (s - sMin) * sInv; if (u < 0) u = 0; const n = u | 0, w = u - n; fr = qq * (tF[n] + w * (tF[n + 1] - tF[n])); ecoul += qq * (tE[n] + w * (tE[n + 1] - tE[n])); }
        if (l >= 0) { const r2 = ljs2[l] / s, r6 = r2 * r2 * r2, e4 = 4 * lje[l] * (r6 * r6 - r6); fr += 6 * (e4 + 4 * lje[l] * r6 * r6) / s; eljs += e4 - ljsh[l]; eraw += e4; }
        const fx = fr * dx, fy = fr * dy, fz = fr * dz;
        sf[3 * a] += fx; sf[3 * a + 1] += fy; sf[3 * a + 2] += fz; sf[3 * b] -= fx; sf[3 * b + 1] -= fy; sf[3 * b + 2] -= fz;
        vir += fx * (dx - ox) + fy * (dy - oy) + fz * (dz - oz);
      }
    }
    // each site's force goes to the atoms it is made of
    for (let i = 0; i < nm; i++) { const S = SPECIES[sp[i]], A = a0[i]; for (let t = 0; t < S.sites.length; t++) { const w = S.sites[t].w, s = s0[i] + t; for (let q = 0; q < w.length; q++) if (w[q] !== 0) { const a = A + q; f[3 * a] += w[q] * sf[3 * s]; f[3 * a + 1] += w[q] * sf[3 * s + 1]; f[3 * a + 2] += w[q] * sf[3 * s + 2]; } } }
    this.epot = ecoul + eljs + this.eair; this.ecoul = ecoul; this.eljRaw = eraw; this.vir = vir;
  }
  // two molecules of the air by its law: D, the first's middle from the second's. A point z along a molecule's line
  // hands its push to the two atoms, (1/2 + z/b) to the first and (1/2 - z/b) to the second. Gives the push's share of the virial
  airPush(i, j, Dx, Dy, Dz) {
    const D2 = Dx * Dx + Dy * Dy + Dz * Dz, cut = this.airCut, ease = this.airEase; if (D2 >= cut * cut) return 0;
    const { x, f, a0, sp, air } = this, rows = air.of[4 * sp[i] + sp[j]], A = 3 * a0[i], B = 3 * a0[j], two = sp[i] < 3, twoB = sp[j] < 3, bi = two ? SPECIES[sp[i]].bonds[0][2] : 1, bj = twoB ? SPECIES[sp[j]].bonds[0][2] : 1;
    const ax = two ? (x[A] - x[A + 3]) / bi : 0, ay = two ? (x[A + 1] - x[A + 4]) / bi : 0, az = two ? (x[A + 2] - x[A + 5]) / bi : 0, bx = twoB ? (x[B] - x[B + 3]) / bj : 0, by = twoB ? (x[B + 1] - x[B + 4]) / bj : 0, bz = twoB ? (x[B + 2] - x[B + 5]) / bj : 0;
    let e = 0, Fx = 0, Fy = 0, Fz = 0, Ax = 0, Ay = 0, Az = 0, Bx = 0, By = 0, Bz = 0;                                  // the push, and its sums weighed by z
    for (const [za, zb, T, atoms] of rows) {
      const dx = Dx + za * ax - zb * bx, dy = Dy + za * ay - zb * by, dz = Dz + za * az - zb * bz, s = dx * dx + dy * dy + dz * dz; if (atoms && s < AIR_NEAR * AIR_NEAR) throw new Error("two atoms of the air came nearer than 2 angstrom, where its law was not solved"); let u = (s - AIR_LO) / air.dk; if (u < 0) u = 0; const n = u | 0, w = u - n, k = 2 * n;
      const y0 = T[k], m0 = T[k + 1], y1 = T[k + 2], m1 = T[k + 3], c2 = 3 * (y1 - y0) - 2 * m0 - m1, c3 = 2 * (y0 - y1) + m0 + m1;
      e += y0 + w * (m0 + w * (c2 + w * c3)); const g = -2 * (m0 + w * (2 * c2 + 3 * w * c3)) / air.dk, fx = g * dx, fy = g * dy, fz = g * dz;
      Fx += fx; Fy += fy; Fz += fz; Ax += za * fx; Ay += za * fy; Az += za * fz; Bx += zb * fx; By += zb * fy; Bz += zb * fz;
    }
    if (D2 > ease * ease) { const r = Math.sqrt(D2), t = (r - ease) / (cut - ease), S = 1 - t * t * t * (10 - 15 * t + 6 * t * t), G = 30 * t * t * (1 - t) * (1 - t) / (cut - ease) * e / r;
      Fx = Fx * S + G * Dx; Fy = Fy * S + G * Dy; Fz = Fz * S + G * Dz; Ax *= S; Ay *= S; Az *= S; Bx *= S; By *= S; Bz *= S; e *= S; }
    if (two) { const q = 1 / bi; f[A] += 0.5 * Fx + q * Ax; f[A + 1] += 0.5 * Fy + q * Ay; f[A + 2] += 0.5 * Fz + q * Az; f[A + 3] += 0.5 * Fx - q * Ax; f[A + 4] += 0.5 * Fy - q * Ay; f[A + 5] += 0.5 * Fz - q * Az; } else { f[A] += Fx; f[A + 1] += Fy; f[A + 2] += Fz; }
    if (twoB) { const q = 1 / bj; f[B] -= 0.5 * Fx + q * Bx; f[B + 1] -= 0.5 * Fy + q * By; f[B + 2] -= 0.5 * Fz + q * Bz; f[B + 3] -= 0.5 * Fx - q * Bx; f[B + 4] -= 0.5 * Fy - q * By; f[B + 5] -= 0.5 * Fz - q * Bz; } else { f[B] -= Fx; f[B + 1] -= Fy; f[B + 2] -= Fz; }
    this.eair += e; return Fx * Dx + Fy * Dy + Fz * Dz;
  }
  // The held distances. After a move every molecule's atoms are put back on their distances along the lines the
  // bonds had before the move (SHAKE), and after a push its velocities are freed of any part along a bond (RATTLE).
  // Each molecule's few multipliers are found together: by Newton's method for the places (the equations are of the
  // second degree), in one solve for the velocities (they are of the first).
  shake() {
    const { x, xo, v, m, sp, a0, dt, CON } = this, lam = [0, 0, 0], sig = [0, 0, 0], r = new Float64Array(9), s = new Float64Array(9), J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < this.nm; i++) { const C = CON[sp[i]], nc = C.n; if (!nc) continue; const A = a0[i];
      for (let c = 0; c < nc; c++) { const p = 3 * (A + C.p[c]), q = 3 * (A + C.q[c]); for (let d = 0; d < 3; d++) { s[3 * c + d] = xo[p + d] - xo[q + d]; r[3 * c + d] = x[p + d] - x[q + d]; } lam[c] = 0; }
      for (let it = 0; it < 30; it++) {
        let worst = 0;
        for (let c = 0; c < nc; c++) { let rx = r[3 * c], ry = r[3 * c + 1], rz = r[3 * c + 2];
          for (let e = 0; e < nc; e++) { const k = C.K[c][e] * lam[e]; rx -= k * s[3 * e]; ry -= k * s[3 * e + 1]; rz -= k * s[3 * e + 2]; }
          sig[c] = rx * rx + ry * ry + rz * rz - C.d2[c]; if (Math.abs(sig[c]) > worst * C.d2[c]) worst = Math.abs(sig[c]) / C.d2[c];
          for (let e = 0; e < nc; e++) J[c][e] = -2 * C.K[c][e] * (rx * s[3 * e] + ry * s[3 * e + 1] + rz * s[3 * e + 2]); }
        if (worst < 1e-13) break;
        solve(J, sig, nc); for (let c = 0; c < nc; c++) lam[c] -= sig[c];
      }
      for (let c = 0; c < nc; c++) { const p = A + C.p[c], q = A + C.q[c], gp = lam[c] / m[p], gq = lam[c] / m[q];
        for (let d = 0; d < 3; d++) { const sd = s[3 * c + d]; x[3 * p + d] -= gp * sd; x[3 * q + d] += gq * sd; v[3 * p + d] -= gp * sd / dt; v[3 * q + d] += gq * sd / dt; } } }
  }
  rattle() {
    const { x, v, m, sp, a0, CON } = this, b = [0, 0, 0], r = new Float64Array(9), J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < this.nm; i++) { const C = CON[sp[i]], nc = C.n; if (!nc) continue; const A = a0[i];
      for (let c = 0; c < nc; c++) { const p = 3 * (A + C.p[c]), q = 3 * (A + C.q[c]); let rv = 0; for (let d = 0; d < 3; d++) { r[3 * c + d] = x[p + d] - x[q + d]; rv += r[3 * c + d] * (v[p + d] - v[q + d]); } b[c] = rv; }
      for (let c = 0; c < nc; c++) for (let e = 0; e < nc; e++) J[c][e] = C.K[c][e] * (r[3 * c] * r[3 * e] + r[3 * c + 1] * r[3 * e + 1] + r[3 * c + 2] * r[3 * e + 2]);
      solve(J, b, nc);
      for (let c = 0; c < nc; c++) { const p = A + C.p[c], q = A + C.q[c], gp = b[c] / m[p], gq = b[c] / m[q]; for (let d = 0; d < 3; d++) { const rd = r[3 * c + d]; v[3 * p + d] -= gp * rd; v[3 * q + d] += gq * rd; } } }
  }
  kinetic() { const { v, m } = this; let k = 0; for (let a = 0; a < this.na; a++) k += m[a] * (v[3 * a] * v[3 * a] + v[3 * a + 1] * v[3 * a + 1] + v[3 * a + 2] * v[3 * a + 2]); return 0.5 * k / ACC; }
  temperature() { return 2 * this.kinetic() / (this.dof * KB); }
  // velocities by chance at a temperature, with no drift of the whole and the held distances kept
  heat(T) {
    const { v, m, R } = this;
    for (let a = 0; a < this.na; a++) { const s = Math.sqrt(KB * T * ACC / m[a]); for (let d = 0; d < 3; d++) v[3 * a + d] = s * R.g(); }
    this.rattle(); this.still(); const t = this.temperature(); if (t > 0) { const c = Math.sqrt(T / t); for (let i = 0; i < 3 * this.na; i++) v[i] *= c; }
  }
  still() { const { v, m } = this; let M = 0; const P = [0, 0, 0]; for (let a = 0; a < this.na; a++) { M += m[a]; for (let d = 0; d < 3; d++) P[d] += m[a] * v[3 * a + d]; } for (let a = 0; a < this.na; a++) for (let d = 0; d < 3; d++) v[3 * a + d] -= P[d] / M; }
  step(n = 1) {
    const { x, xo, v, f, m, dt } = this, h = 0.5 * dt * ACC;
    for (let it = 0; it < n; it++) {
      for (let a = 0; a < this.na; a++) { const c = h / m[a]; for (let d = 0; d < 3; d++) { const i = 3 * a + d; v[i] += c * f[i]; xo[i] = x[i]; x[i] += dt * v[i]; } }
      this.shake(); this.forces();
      for (let a = 0; a < this.na; a++) { const c = h / m[a]; for (let d = 0; d < 3; d++) v[3 * a + d] += c * f[3 * a + d]; }
      this.rattle();
      if (this.thermostat) { const K = this.kinetic(), nf = this.dof, Kt = 0.5 * nf * KB * this.T, c = Math.exp(-dt / this.tau), r1 = this.R.g(), s = this.R.chi2(nf - 1);
        const a2 = c + Kt / (nf * K) * (1 - c) * (r1 * r1 + s) + 2 * Math.sqrt(c * Kt / (nf * K) * (1 - c)) * r1, sc = Math.sqrt(Math.max(a2, 0)); for (let i = 0; i < 3 * this.na; i++) v[i] *= sc; }
      this.time += dt; this.steps++;
    }
  }
  // the energy of position, a molecule (kJ/mol): as the forces count it, and as papers give it (the Lennard-Jones part
  // not shifted, with the part beyond the cut for an even fluid of water added)
  energy() { let own = 0; for (let i = 0; i < this.nm; i++) own += this.eOwn[this.sp[i]]; return (this.epot + own) / this.nm; }
  energyPaper() { let own = 0, nw = 0; for (let i = 0; i < this.nm; i++) { own += this.eOwn[this.sp[i]]; if (this.sp[i] === WATER) nw++; }
    const V = this.box[0] * this.box[1] * this.box[2], sr3 = (LJ[0].sig / this.rc) ** 3, tail = nw * (8 / 3) * Math.PI * (nw / V) * LJ[0].eps * LJ[0].sig ** 3 * (sr3 * sr3 * sr3 / 3 - sr3);
    return (this.ecoul + this.eljRaw + own + tail) / this.nm; }
  total() { return this.epot + this.kinetic(); }
  // pressure in bar, by the molecules' centres
  pressure() { const { v, m, a0, sp } = this; let kc = 0; for (let i = 0; i < this.nm; i++) { const S = SPECIES[sp[i]]; let px = 0, py = 0, pz = 0; for (let k = 0; k < S.atoms.length; k++) { const a = a0[i] + k; px += m[a] * v[3 * a]; py += m[a] * v[3 * a + 1]; pz += m[a] * v[3 * a + 2]; } kc += (px * px + py * py + pz * pz) / S.mass; }
    const V = this.box[0] * this.box[1] * this.box[2]; return (kc / ACC + this.vir) / (3 * V) * BAR; }
  density() { let M = 0; for (let a = 0; a < this.na; a++) M += this.m[a]; return M / (NA * this.box[0] * this.box[1] * this.box[2]) * 1000; }   // kg/m3
}
// a few equations in as many unknowns, by elimination: J y = b, with y left in b
function solve(J, b, n) {
  if (n === 1) { b[0] /= J[0][0]; return; }
  for (let c = 0; c < n; c++) { let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(J[r][c]) > Math.abs(J[piv][c])) piv = r;
    if (piv !== c) { const t = J[c]; J[c] = J[piv]; J[piv] = t; const u = b[c]; b[c] = b[piv]; b[piv] = u; }
    for (let r = c + 1; r < n; r++) { const k = J[r][c] / J[c][c]; for (let e = c; e < n; e++) J[r][e] -= k * J[c][e]; b[r] -= k * b[c]; } }
  for (let c = n - 1; c >= 0; c--) { let t = b[c]; for (let e = c + 1; e < n; e++) t -= J[c][e] * b[e]; b[c] = t / J[c][c]; }
}
export function shapeOf(S) {
  if (S.name === 'water') { const c = Math.cos(W_TH / 2), s = Math.sin(W_TH / 2); return [[0, 0, 0], [W_R * s, W_R * c, 0], [-W_R * s, W_R * c, 0]]; }
  if (S.atoms.length === 2) return [[0, 0, -0.5 * S.bonds[0][2]], [0, 0, 0.5 * S.bonds[0][2]]];
  return [[0, 0, 0]];
}

// ---- how a start is made ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / len(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const image = (d, box) => [d[0] - box[0] * Math.round(d[0] / box[0]), d[1] - box[1] * Math.round(d[1] / box[1]), d[2] - box[2] * Math.round(d[2] / box[2])];
// a water molecule at O whose two hydrogens point, as nearly as its own angle lets them, along u1 and u2
export function waterToward(O, u1, u2) {
  const b = unit(add(u1, u2)), p = unit(sub(u1, u2)), c = W_R * Math.cos(W_TH / 2), s = W_R * Math.sin(W_TH / 2);
  return [O, add(O, add(mul(b, c), mul(p, s))), add(O, sub(mul(b, c), mul(p, s)))];
}
// a molecule of a kind at a place, turned by chance
export function turned(sp, at, R) {
  let q; do { q = [R.g(), R.g(), R.g(), R.g()]; } while (dot(q, q) + q[3] * q[3] === 0); const n = Math.hypot(...q), [w, x, y, z] = q.map((t) => t / n);
  const M = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  const S = SPECIES[sp], X = shapeOf(S), mass = S.atoms.reduce((a, t) => a + t[1], 0), c = [0, 1, 2].map((d) => S.atoms.reduce((a, t, k) => a + t[1] * X[k][d], 0) / mass);
  return { sp, x: X.map((p) => { const r = sub(p, c); return add(at, [dot(M[0], r), dot(M[1], r), dot(M[2], r)]); }) };
}

// The three crystals. Each is the oxygens' published arrangement, sized so that the box holds the density asked for
// (kg/m3), with the hydrogens put by the ice rules (hydrogens below).
//   ice Ih    the ideal hexagonal arrangement: every oxygen has four others at one distance, at the corners of a
//             regular tetrahedron. 8 molecules a cell.
//   ice VI    space group P4_2/nmc, 10 molecules a cell, c/a = 5.698/6.181 (Kuhs, Finney, Vettier and Bliss,
//             J. Chem. Phys. 81, 3612 (1984)): one oxygen at (3/4, 1/4, 3/4) and one at (1/4, y, z) with their
//             partners by the group, y = 0.4707 and z = 0.8663, read from the GenIce package's lattice (MIT licence,
//             M. Matsumoto; it credits Petrenko and Whitworth, Physics of Ice (1999)). Two nets that pass through
//             each other and share no bond.
//   ice VII   the oxygens on a body-centred cubic lattice, 2 a cell, each bonded to four of its eight neighbours:
//             two nets of the kind ordinary cubic ice has, one inside the other (Kuhs and co-workers, the same paper).
const IH = [[0, 1 / 3, 1 / 16], [0, 1 / 3, 7 / 16], [1 / 2, 1 / 6, 9 / 16], [1 / 2, 1 / 6, 15 / 16], [1 / 2, 5 / 6, 1 / 16], [1 / 2, 5 / 6, 7 / 16], [0, 2 / 3, 9 / 16], [0, 2 / 3, 15 / 16]];
const VI_Y = 0.4707, VI_Z = 0.8663;
const VI = [[3 / 4, 1 / 4, 3 / 4], [1 / 4, 3 / 4, 1 / 4], [1 / 4, VI_Y, VI_Z], [1 / 4, 1 / 2 - VI_Y, VI_Z], [VI_Y, 1 / 4, VI_Z - 1 / 2], [1 / 2 - VI_Y, 1 / 4, VI_Z - 1 / 2],
  [3 / 4, VI_Y + 1 / 2, 1 - VI_Z], [3 / 4, 1 - VI_Y, 1 - VI_Z], [VI_Y + 1 / 2, 3 / 4, 3 / 2 - VI_Z], [1 - VI_Y, 3 / 4, 3 / 2 - VI_Z]];
export const CRYSTALS = {
  Ih: { name: 'ordinary ice (Ih)', cell: [1, Math.sqrt(3), Math.sqrt(8 / 3)], frac: IH, reps: [5, 3, 3], near: 1.2 },
  VI: { name: 'ice VI', cell: [6.181, 6.181, 5.698], frac: VI, reps: [3, 3, 4], near: 1.1 },
  VII: { name: 'ice VII', cell: [1, 1, 1], frac: [[0, 0, 0], [1 / 2, 1 / 2, 1 / 2]], reps: [6, 6, 6], net: true, near: 1.05 },
};
export function crystal(kind, rho, seed = 1, reps = null) {
  const C = CRYSTALS[kind], n = reps || C.reps, nc = C.frac.length, N = nc * n[0] * n[1] * n[2];
  const vol = N * 18.0154 / (NA * rho / 1000), k = Math.cbrt(vol / (C.cell[0] * C.cell[1] * C.cell[2] * n[0] * n[1] * n[2])), cell = C.cell.map((c) => c * k), box = cell.map((c, d) => c * n[d]);
  const sites = [], id = (i, j, l, t) => ((((i + n[0]) % n[0]) * n[1] + (j + n[1]) % n[1]) * n[2] + (l + n[2]) % n[2]) * nc + t;
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) for (let t = 0; t < nc; t++) sites.push([(i + C.frac[t][0]) * cell[0], (j + C.frac[t][1]) * cell[1], (l + C.frac[t][2]) * cell[2]]);
  // the bonds: in ice VII by the two nets (a body centre with four of the corners round it); in the others, every pair
  // nearer than the nearest pair's distance times C.near
  const bonds = []; let dmin = Infinity;
  if (C.net) { for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) for (const [a, b, c] of [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]]) bonds.push([id(i, j, l, 1), id(i + a, j + b, l + c, 0)]); dmin = len(image(sub(sites[bonds[0][0]], sites[bonds[0][1]]), box)); }
  else { const d = []; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { const r = len(image(sub(sites[a], sites[b]), box)); if (r < dmin) dmin = r; if (r < 4) d.push([a, b, r]); } for (const [a, b, r] of d) if (r < dmin * C.near) bonds.push([a, b]); }
  // every molecule within 1.2 nearest distances of a site: the ones a hydrogen there can point at
  const around = sites.map(() => []); for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (a !== b && len(image(sub(sites[a], sites[b]), box)) < 1.2 * dmin) around[a].push(b);
  const H = hydrogens(sites, bonds, box, rng(seed));
  const mols = sites.map((O, i) => ({ sp: WATER, x: waterToward(O, unit(image(sub(sites[H.to[i][0]], O), box)), unit(image(sub(sites[H.to[i][1]], O), box))) }));
  return { kind, box, mols, sites, bonds, to: H.to, around, dmin, lean: H.lean, tries: H.tries, cell, reps: n };
}
// The ice rules: every bond carries one hydrogen, and every molecule gives two and takes two. The bonds are walked as
// closed rounds (each molecule has an even number of bonds, so a walk that never takes a bond twice ends where it
// began) and every round is given one sense. Then rounds are turned about while that brings the sum of all the
// molecules' directions nearer nothing, so that the crystal has no electric lean of its own. to[i]: the two molecules
// that molecule i's hydrogens point at; lean: what is left of that sum, in molecules.
export function hydrogens(sites, bonds, box, R) {
  const N = sites.length, adj = sites.map(() => []); bonds.forEach(([a, b], e) => { adj[a].push([b, e]); adj[b].push([a, e]); });
  for (let i = 0; i < N; i++) if (adj[i].length !== 4) throw new Error('molecule ' + i + ' has ' + adj[i].length + ' bonds, not 4');
  let best = null, tries = 0;
  for (; tries < 6 && !(best && best.lean < 1e-9); tries++) {
    const used = new Uint8Array(bonds.length), rounds = [];
    for (let s = 0; s < N; s++) for (;;) {
      const free = adj[s].filter(([, e]) => !used[e]); if (!free.length) break;
      const round = []; let at = s;
      do { const f = adj[at].filter(([, e]) => !used[e]), [to, e] = f[Math.floor(R.u() * f.length)]; used[e] = 1; round.push([at, to]); at = to; } while (at !== s);
      rounds.push(round);
    }
    const D = rounds.map((r) => r.reduce((acc, [a, b]) => add(acc, unit(image(sub(sites[b], sites[a]), box))), [0, 0, 0])), sign = rounds.map(() => (R.u() < 0.5 ? 1 : -1));
    let M = D.reduce((acc, d, t) => add(acc, mul(d, sign[t])), [0, 0, 0]);
    for (let moved = true; moved;) { moved = false; for (let t = 0; t < rounds.length; t++) { const M2 = sub(M, mul(D[t], 2 * sign[t])); if (dot(M2, M2) < dot(M, M) - 1e-12) { M = M2; sign[t] = -sign[t]; moved = true; } } }
    // the same again with each molecule's own direction (midway between its two hydrogens), which is what its charges lean along
    const to = sites.map(() => []); rounds.forEach((r, t) => r.forEach(([a, b]) => (sign[t] > 0 ? to[a].push(b) : to[b].push(a))));
    const dir = (i, list) => unit(add(unit(image(sub(sites[list[0]], sites[i]), box)), unit(image(sub(sites[list[1]], sites[i]), box))));
    let m = to.map((l, i) => dir(i, l)), T = m.reduce(add, [0, 0, 0]);
    for (let moved = true; moved;) { moved = false; for (let t = 0; t < rounds.length; t++) {
      const next = new Map(), get = (i) => next.get(i) || next.set(i, to[i].slice()).get(i);
      for (const [a, b] of rounds[t]) { const [from, onto] = sign[t] > 0 ? [a, b] : [b, a]; const lf = get(from); lf.splice(lf.indexOf(onto), 1); get(onto).push(from); }
      let T2 = T; const md = new Map(); for (const [i, l] of next) { const d = dir(i, l); md.set(i, d); T2 = add(sub(T2, m[i]), d); }
      if (dot(T2, T2) < dot(T, T) - 1e-12) { T = T2; sign[t] = -sign[t]; for (const [i, l] of next) { to[i] = l; m[i] = md.get(i); } moved = true; } } }
    // and with short rounds: from a molecule by chance, follow hydrogens until the walk meets itself; the loop it closed
    // is turned about if that brings the sum nearer nothing
    for (let k = 0; k < 4000 && dot(T, T) > 1e-18; k++) {
      const seen = new Map(), path = []; let at = Math.floor(R.u() * N);
      while (!seen.has(at)) { seen.set(at, path.length); path.push(at); at = to[at][R.u() < 0.5 ? 0 : 1]; }
      const loop = path.slice(seen.get(at)); loop.push(at);
      const next = new Map(), get = (i) => next.get(i) || next.set(i, to[i].slice()).get(i);
      for (let q = 0; q + 1 < loop.length; q++) { const from = loop[q], onto = loop[q + 1], lf = get(from); lf.splice(lf.indexOf(onto), 1); get(onto).push(from); }
      let T2 = T; const md = new Map(); for (const [i, l] of next) { const d = dir(i, l); md.set(i, d); T2 = add(sub(T2, m[i]), d); }
      if (dot(T2, T2) < dot(T, T) - 1e-12) { T = T2; for (const [i, l] of next) { to[i] = l; m[i] = md.get(i); } }
    }
    const lean = len(T);
    if (!best || lean < best.lean) best = { to: to.map((l) => l.slice()), lean };
  }
  for (let i = 0; i < N; i++) if (best.to[i].length !== 2) throw new Error('the ice rules failed at molecule ' + i);
  return { to: best.to, lean: best.lean, tries };
}
// A gas: molecules of each kind put by chance in a box, none nearer another than `apart` (centre to centre), each
// turned by chance. counts: [water, nitrogen, oxygen, argon].
export function gas(counts, box, seed = 1, apart = 3.4) {
  const R = rng(seed), order = []; counts.forEach((c, sp) => { for (let i = 0; i < c; i++) order.push(sp); });
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const at = [], mols = [];
  for (const sp of order) { let p, tries = 0; do { p = [R.u() * box[0], R.u() * box[1], R.u() * box[2]]; if (++tries > 200000) throw new Error('no room for a gas this dense'); } while (at.some((q) => len(image(sub(p, q), box)) < apart)); at.push(p); mols.push(turned(sp, p, R)); }
  return { box, mols };
}

// ---- readings of an arrangement ----
const atomAt = (A, a) => [A.x[3 * a], A.x[3 * a + 1], A.x[3 * a + 2]];
// A crystal watched over a stretch of time. add() takes one reading of where every oxygen is and where every hydrogen
// points; read() answers from the mean of the readings since the last reset(), so that a molecule's shaking about its
// place is not counted as leaving it:
//   left     oxygens whose mean place is nearer another site of the crystal than their own
//   turned   hydrogens whose mean direction is nearer the line to another molecule than to the one they were given
//            (of the molecules within 1.2 nearest distances of the site)
//   rms      the oxygens' mean distance from their sites (root mean square), with `nearest` the nearest sites' distance
// The crystal's own slow drift as a whole is taken out first.
export class CrystalWatch {
  constructor(A, C) { this.A = A; this.C = C; this.pos = new Float64Array(3 * A.nm); this.dir = new Float64Array(6 * A.nm); this.n = 0; }
  reset() { this.pos.fill(0); this.dir.fill(0); this.n = 0; }
  add() {
    const { A, C, pos, dir } = this;
    for (let i = 0; i < A.nm; i++) { const o = atomAt(A, A.a0[i]), d = image(sub(o, C.sites[i]), A.box); pos[3 * i] += d[0]; pos[3 * i + 1] += d[1]; pos[3 * i + 2] += d[2];
      for (let h = 0; h < 2; h++) { const u = unit(sub(atomAt(A, A.a0[i] + 1 + h), o)); dir[6 * i + 3 * h] += u[0]; dir[6 * i + 3 * h + 1] += u[1]; dir[6 * i + 3 * h + 2] += u[2]; } }
    this.n++;
  }
  read() {
    const { A, C, pos, dir, n } = this, N = A.nm, box = A.box; if (!n) this.add();
    const k = 1 / this.n, drift = [0, 0, 0]; for (let i = 0; i < N; i++) for (let d = 0; d < 3; d++) drift[d] += pos[3 * i + d] * k / N;
    let left = 0, turnedH = 0, msd = 0;
    for (let i = 0; i < N; i++) {
      const d = [pos[3 * i] * k - drift[0], pos[3 * i + 1] * k - drift[1], pos[3 * i + 2] * k - drift[2]], own = dot(d, d); msd += own;
      for (const j of C.around[i]) { const e = add(image(sub(C.sites[i], C.sites[j]), box), d); if (dot(e, e) < own) { left++; break; } }
      for (let h = 0; h < 2; h++) { const u = [dir[6 * i + 3 * h], dir[6 * i + 3 * h + 1], dir[6 * i + 3 * h + 2]]; let bj = -1, bc = -Infinity;
        for (const j of C.around[i]) { const c = dot(u, unit(image(sub(C.sites[j], C.sites[i]), box))); if (c > bc) { bc = c; bj = j; } } if (!C.to[i].includes(bj)) turnedH++; }
    }
    return { left, turned: turnedH, rms: Math.sqrt(msd / N), nearest: C.dmin, readings: this.n };
  }
}
// hydrogen bonds by the usual rule of place (Luzar and Chandler, Nature 379, 55 (1996)): the two oxygens nearer than
// 3.5 A and the O-H line within 30 degrees of the line between them. Gives each bond as [hydrogen atom, oxygen atom].
export function hbonds(A, rOO = 3.5, deg = 30) {
  const W = []; for (let i = 0; i < A.nm; i++) if (A.sp[i] === WATER) W.push(A.a0[i]);
  const out = [], c0 = Math.cos(deg * Math.PI / 180), X = A.x, bx = A.box[0], by = A.box[1], bz = A.box[2], r2max = rOO * rOO, n = W.length;
  for (let p = 0; p < n; p++) { const a = 3 * W[p], ox = X[a], oy = X[a + 1], oz = X[a + 2];
    for (let q = 0; q < n; q++) { if (p === q) continue; const b = 3 * W[q]; let dx = X[b] - ox, dy = X[b + 1] - oy, dz = X[b + 2] - oz;
      dx -= bx * Math.round(dx / bx); if (dx >= rOO || dx <= -rOO) continue; dy -= by * Math.round(dy / by); dz -= bz * Math.round(dz / bz);
      const r2 = dx * dx + dy * dy + dz * dz; if (r2 >= r2max) continue; const r = Math.sqrt(r2);
      for (let h = 1; h <= 2; h++) { const ux = X[a + 3 * h] - ox, uy = X[a + 3 * h + 1] - oy, uz = X[a + 3 * h + 2] - oz; if ((ux * dx + uy * dy + uz * dz) / (Math.sqrt(ux * ux + uy * uy + uz * uz) * r) > c0) out.push([W[p] + h, W[q]]); } } }
  return out;
}
// molecules joined where their centres are nearer than r: the share of all molecules in the largest group, how many
// groups there are, and the share of the molecules that are alone
export function groups(A, r = 3.5) {
  const N = A.nm, par = Int32Array.from({ length: N }, (_, i) => i), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }, C = A.com, bx = A.box[0], by = A.box[1], bz = A.box[2], r2 = r * r;
  for (let i = 0; i < N; i++) { const x = C[3 * i], y = C[3 * i + 1], z = C[3 * i + 2];
    for (let j = i + 1; j < N; j++) { let dx = C[3 * j] - x; dx -= bx * Math.round(dx / bx); if (dx >= r || dx <= -r) continue; let dy = C[3 * j + 1] - y, dz = C[3 * j + 2] - z; dy -= by * Math.round(dy / by); dz -= bz * Math.round(dz / bz);
      if (dx * dx + dy * dy + dz * dz < r2) par[find(i)] = find(j); } }
  const size = new Int32Array(N); let most = 0, count = 0, alone = 0; for (let i = 0; i < N; i++) size[find(i)]++;
  for (let i = 0; i < N; i++) if (size[i] > 0) { count++; if (size[i] > most) most = size[i]; if (size[i] === 1) alone++; }
  return { largest: most / N, count, alone: alone / N };
}
// how many other oxygens each water's oxygen has within r, as a tally: out[k] = molecules with k of them
export function neighbours(A, r) {
  const W = []; for (let i = 0; i < A.nm; i++) if (A.sp[i] === WATER) W.push(3 * A.a0[i]); const out = [], X = A.x, bx = A.box[0], by = A.box[1], bz = A.box[2], r2 = r * r, n = W.length;
  for (let p = 0; p < n; p++) { let k = 0; const a = W[p];
    for (let q = 0; q < n; q++) { if (p === q) continue; const b = W[q]; let dx = X[b] - X[a]; dx -= bx * Math.round(dx / bx); if (dx >= r || dx <= -r) continue; let dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2]; dy -= by * Math.round(dy / by); dz -= bz * Math.round(dz / bz); if (dx * dx + dy * dy + dz * dz < r2) k++; }
    out[k] = (out[k] || 0) + 1; }
  return Array.from(out, (v) => v || 0);
}
// the oxygens' pair spread g(r) for the waters, in steps of dr out to rmax
export function spread(A, dr = 0.05, rmax = 8) {
  const W = []; for (let i = 0; i < A.nm; i++) if (A.sp[i] === WATER) W.push(i); const nb = Math.floor(Math.min(rmax, 0.5 * Math.min(...A.box)) / dr), h = new Float64Array(nb), box = A.box;
  for (let a = 0; a < W.length; a++) for (let b = a + 1; b < W.length; b++) { const r = len(image(sub(atomAt(A, A.a0[W[a]]), atomAt(A, A.a0[W[b]])), box)), k = Math.floor(r / dr); if (k < nb) h[k] += 2; }
  const V = box[0] * box[1] * box[2], n = W.length; return Array.from(h, (c, k) => c / (n * (n - 1) / V * 4 * Math.PI * ((k + 0.5) * dr) ** 2 * dr));
}
// the electric lean of the whole box, in units of one water molecule's own (its charges times their places)
export function lean(A) {
  let mx = 0, my = 0, mz = 0; for (let i = 0; i < A.nm; i++) { const S = SPECIES[A.sp[i]]; for (let t = 0; t < S.sites.length; t++) { const s = A.s0[i] + t, q = S.sites[t].q; mx += q * A.so[3 * s]; my += q * A.so[3 * s + 1]; mz += q * A.so[3 * s + 2]; } }
  const one = 2 * W_QH * (W_R * Math.cos(W_TH / 2) - W_OM); return Math.hypot(mx, my, mz) / one;
}

// ---- what the page runs ----
export const N_GAS = 512, DRY_AIR = [0.78084, 0.20946, 0.00934];        // dry air's nitrogen, oxygen and argon, by count of molecules
export const SETTLE = { ice: 250, water: 500, steam: 1500, air: 500 };   // steps run before the molecules are shown
export const ICE_OF = { 2: 'Ih', 4: 'VI', 5: 'VII' };                    // the sheet's number of an ice to its crystal here
// how many of each kind an air of N molecules holds, with water vapour as the share xw of them
export function airCounts(xw, N = N_GAS) {
  const w = Math.max(0, Math.min(N, Math.round(N * xw))), dry = N - w, s = DRY_AIR[0] + DRY_AIR[1] + DRY_AIR[2];
  const ar = Math.round(dry * DRY_AIR[2] / s), o2 = Math.round(dry * DRY_AIR[1] / s);
  return [w, dry - o2 - ar, o2, ar];
}
// the side of a box that holds N molecules of a thin gas at a pressure (Pa) and a temperature, by the ideal gas law
export const gasBox = (N, T, p) => Math.cbrt(N * KB * T * BAR / (p / 1e5));
// the saved liquid (make_liquid.mjs), sized to a density: whole molecules, their centres moved apart or together
export function liquid(bytes, rho) {
  const f = new Float32Array(bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), N = f[0], box0 = [f[1], f[2], f[3]];
  const rho0 = N * 18.0154 / (NA * box0[0] * box0[1] * box0[2]) * 1000, k = Math.cbrt(rho0 / rho), mols = [];
  for (let i = 0; i < N; i++) { const X = [0, 1, 2].map((a) => [f[4 + 9 * i + 3 * a], f[5 + 9 * i + 3 * a], f[6 + 9 * i + 3 * a]]);
    // put the molecule back on its exact shape about its oxygen (the file holds single-precision numbers)
    const h1 = unit(sub(X[1], X[0])), h2 = unit(sub(X[2], X[0])), O = mul(X[0], k); mols.push({ sp: WATER, x: waterToward(O, h1, h2) }); }
  return { box: box0.map((v) => v * k), mols };
}
// The box a start will have (its three sides in angstroms), without building it. LIQUID_BOX: the saved liquid's box
// (make_liquid.mjs: the ordinary-ice crystal's box at 997 kg/m3).
export const LIQUID_N = 360, LIQUID_RHO = 997;
export function boxFor(d) {
  if (d.phase === 'ice' || d.phase === 'water') { const C = CRYSTALS[d.phase === 'ice' ? d.crystal : 'Ih'], n = C.reps, N = C.frac.length * n[0] * n[1] * n[2];
    const vol = N * 18.0154 / (NA * d.rho / 1000), k = Math.cbrt(vol / (C.cell[0] * C.cell[1] * C.cell[2] * n[0] * n[1] * n[2])); return C.cell.map((c, a) => c * k * n[a]); }
  if (d.phase === 'steam') { const L = Math.cbrt(N_GAS * 18.0154 / (NA * d.rho / 1000)); return [L, L, L]; }
  const L = gasBox(N_GAS, d.T, d.p); return [L, L, L];
}
// A start. d: { phase: 'ice' | 'water' | 'steam' | 'air', T, rho (kg/m3: the ice's, the water's or the steam's own),
// crystal ('Ih', 'VI', 'VII'), p (Pa) and xw (the vapour's share of the molecules) for air, air (its law, AirLaw above,
// or none: the model's), seed }.
export function begin(d, liquidBytes) {
  const seed = d.seed === undefined ? 1 : d.seed; let S, C = null, counts = [0, 0, 0, 0];
  if (d.phase === 'ice') { C = crystal(d.crystal, d.rho, seed); S = C; counts[0] = C.mols.length; }
  else if (d.phase === 'water') { S = liquid(liquidBytes, d.rho); counts[0] = S.mols.length; }
  else if (d.phase === 'steam') { counts[0] = N_GAS; const L = Math.cbrt(N_GAS * 18.0154 / (NA * d.rho / 1000)); S = gas(counts, [L, L, L], seed); }
  else if (d.phase === 'air') { counts = airCounts(d.xw); const L = gasBox(N_GAS, d.T, d.p); S = gas(counts, [L, L, L], seed, d.air ? AIR_START : 3.4); }
  else throw new Error('no start for ' + d.phase);
  const thin = S.box[0] > 40;
  const A = new Atoms({ box: S.box, mols: S.mols, T: d.T, seed: seed + 100, energies: d.energies === true, air: d.air || null, skin: thin ? Math.min(8, 0.1 * S.box[0]) : 1.0 });
  return { A, C, counts, settle: d.settle === undefined ? SETTLE[d.phase] : d.settle };
}
// The page's runner: a start, its steps, and what is read off it. The same object runs in a worker or on the page.
// A crystal is watched in windows of WATCH_STEPS steps (CrystalWatch): the page is told the last whole window's answer.
export const WATCH_STEPS = 500;
export class Runner {
  constructor() { this.A = null; }
  start(d, liquidBytes) {
    const b = begin(d, liquidBytes), A = b.A; this.begun(d, A, b.C, b.counts, b.settle);
    const sticks = []; for (let i = 0; i < A.nm; i++) { const S = SPECIES[A.sp[i]]; for (const [p, q] of S.bonds) if (!(S.name === 'water' && p > 0)) sticks.push(A.a0[i] + p, A.a0[i] + q); }
    return { atoms: A.na, molecules: A.nm, box: Array.from(A.box), el: A.el, sticks: Uint16Array.from(sticks), counts: b.counts, crystal: b.C ? b.C.kind : null, nearest: b.C ? b.C.dmin : 0, rc: A.rc, dt: A.dt, settle: this.of, density: A.density() };
  }
  // the runner's own words at a start. stride: the most steps in one turn of the settling
  begun(d, A, C, counts, settle) {
    this.A = A; this.C = C; this.d = d; this.counts = counts; this.left = settle; this.of = Math.max(1, settle); this.owed = 0; this.ms = 8; this.shown = 0; this.stride = 5;
    this.watch = C ? new CrystalWatch(A, C) : null; this.sinceAdd = 0; this.inWin = 0; this.kept = null; this.read = null; this.hb = new Uint16Array(0); this.win = { steps: 0, ms: 0 }; this.rate = 0;
    this.pos = new Float32Array(3 * A.na);
  }
  // the steps a crystal's watch takes its readings from
  stepped(k) {
    if (!this.watch) return; this.sinceAdd += k; this.inWin += k;
    if (this.sinceAdd >= 10) { this.watch.add(); this.sinceAdd = 0; }
    if (this.inWin >= WATCH_STEPS) { this.kept = this.watch.read(); this.kept.ps = this.inWin * this.A.dt; this.watch.reset(); this.inWin = 0; }
  }
  // run for up to `ms` milliseconds: the settling first, then the steps that `ps` picoseconds a second of the page's
  // time ask for (dtWall: seconds since the last call)
  advance(ms, ps, dtWall) {
    const A = this.A; if (!A) return; const t0 = now();
    if (this.left > 0) { while (this.left > 0 && now() - t0 < ms) { const k = Math.min(this.stride, this.left); A.step(k); this.left -= k; } if (this.left <= 0 && this.watch) { this.watch.reset(); this.inWin = 0; this.sinceAdd = 0; } return; }
    this.owed = Math.min(this.owed + ps * dtWall / A.dt, 4000); this.win.ms += dtWall * 1000;
    while (this.owed >= 1 && now() - t0 < ms) { const k = Math.min(Math.floor(this.owed), 10, Math.max(1, Math.floor(4 / this.ms))), t1 = now(); A.step(k); this.ms = 0.8 * this.ms + 0.2 * (now() - t1) / k; this.owed -= k; this.win.steps += k; this.shown += k; this.stepped(k); }
    if (now() - t0 >= ms && this.owed > 2) this.owed = 2;                 // the device gives what it can
    if (this.win.ms >= 1000) { const r = this.win.steps * A.dt / (this.win.ms / 1000); this.rate = this.rate > 0 ? 0.5 * this.rate + 0.5 * r : r; this.win.steps = 0; this.win.ms = 0; }
  }
  // where every atom is, each molecule whole with its centre inside the box, counted from the box's middle
  frame() {
    const A = this.A, P = this.pos, B = A.box; A.centre();
    for (let i = 0; i < A.nm; i++) { const sx = -B[0] * Math.floor(A.com[3 * i] / B[0]) - 0.5 * B[0], sy = -B[1] * Math.floor(A.com[3 * i + 1] / B[1]) - 0.5 * B[1], sz = -B[2] * Math.floor(A.com[3 * i + 2] / B[2]) - 0.5 * B[2];
      for (let a = A.a0[i]; a < A.a0[i + 1]; a++) { P[3 * a] = A.x[3 * a] + sx; P[3 * a + 1] = A.x[3 * a + 1] + sy; P[3 * a + 2] = A.x[3 * a + 2] + sz; } }
    return P;
  }
  // What the page says of the molecules (taken about once a second). T: their temperature now; time: picoseconds
  // shown; hbonds: hydrogen bonds a water molecule has (a bond counts for both its molecules); rate: picoseconds a
  // second. For a crystal: left, turned, rms and ps of the watch's last whole window (or of the window so far, with
  // whole false), and near, the tally of oxygens within 1.2 nearest distances. For a fluid: largest, groups, alone
  // (groups above). speed: each kind's mean speed now, in metres a second (0 where the box holds none).
  readings() {
    const A = this.A, h = hbonds(A), nw = this.counts[0], r = { T: A.temperature(), time: this.shown * A.dt, hbonds: nw ? 2 * h.length / nw : 0, rate: this.rate, settle: Math.max(0, this.left), of: this.of };
    this.hb = Uint16Array.from(h.flat());
    if (this.watch) { const w = this.kept || this.watch.read(); r.left = w.left; r.turned = w.turned; r.rms = w.rms; r.whole = !!this.kept; r.ps = this.kept ? w.ps : this.inWin * A.dt; r.near = neighbours(A, 1.2 * this.C.dmin); }
    else { A.centre(); const g = groups(A, 3.5); r.largest = g.largest; r.groups = g.count; r.alone = g.alone; }
    r.speed = SPECIES.map((S, sp) => { let s = 0, c = 0; for (let i = 0; i < A.nm; i++) if (A.sp[i] === sp) { let px = 0, py = 0, pz = 0; for (let a = A.a0[i]; a < A.a0[i + 1]; a++) { px += A.m[a] * A.v[3 * a]; py += A.m[a] * A.v[3 * a + 1]; pz += A.m[a] * A.v[3 * a + 2]; } s += Math.hypot(px, py, pz) / S.mass; c++; } return c ? 100 * s / c : 0; });
    this.read = r; return r;
  }
}
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// In a worker this file runs the molecules itself (serve). cube-own.js serves its own runner in this one's place, and
// there `liquid` is what that runner starts from. The page sends { t: 'start', id, d, liquid }, { t: 'rate', ps,
// paused } and { t: 'stop' }; it gets { t: 'ready', id, info }, then { t: 'frame', id, pos, hb, read } about 30 times
// a second, and { t: 'error', id, msg }.
export function serve(R) {
  let id = 0, ps = 1, paused = false, last = 0, lastFrame = 0, lastRead = 0, timer = null, going = false;
  const loop = () => {
    timer = null; if (!going) return; const t = now(), dtWall = Math.min(0.25, (t - last) / 1000); last = t;
    try {
      R.advance(14, paused ? 0 : ps, dtWall);
      if (t - lastRead > (R.left > 0 ? 250 : 1000) || !R.read) { R.readings(); lastRead = t; }
      if (t - lastFrame > 30) { lastFrame = t; const pos = R.frame().slice(), hb = R.hb.slice(); self.postMessage({ t: 'frame', id, pos, hb, read: R.read }, [pos.buffer, hb.buffer]); }
    } catch (e) { going = false; self.postMessage({ t: 'error', id, msg: String((e && e.message) || e) }); return; }
    timer = setTimeout(loop, paused && R.left <= 0 ? 60 : 0);
  };
  self.onmessage = (ev) => {
    const m = ev.data;
    if (m.t === 'start') { going = false; if (timer) clearTimeout(timer); id = m.id;
      try { const info = R.start(m.d, m.liquid); self.postMessage({ t: 'ready', id, info }); going = true; last = now(); lastFrame = 0; lastRead = 0; loop(); } catch (e) { self.postMessage({ t: 'error', id, msg: String((e && e.message) || e) }); } }
    else if (m.t === 'rate') { ps = m.ps; paused = !!m.paused; }
    else if (m.t === 'stop') { going = false; if (timer) clearTimeout(timer); R.A = null; }
  };
}
if (typeof WorkerGlobalScope !== 'undefined' && typeof self !== 'undefined' && self instanceof WorkerGlobalScope) serve(new Runner());

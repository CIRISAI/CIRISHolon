// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of 02_tier_closure.mjs that imports fdref_places_amend.mjs (bit h + 1 after hop h).
// Item 2: closure of the tier map on the lattice.
// reduce(U_fine^(1 beat) psi) against U_coarse^(1 frame c)(reduce psi), c = 0, 1, 2.
// Fine beats and coarse beats: the kernel (fd_beat). Coarse frames and hops: the Node reference (bit-equal at beat ends).
import * as R from './fdref_places_amend.mjs';
const K = await R.loadKernel();
const part = process.argv[2] || 'all';
const FREE = { schedule: 1, theta: 0, q: -1 / 3, mix: 0.25 };
const KERN = { schedule: 1, theta: Math.PI / 24, q: -1 / 3, mix: 0.25 };

// ---- 2x2 plane-wave algebra (the lead's tier_closure.mjs form), quaternion q = [w, x, y, z] for w + i(x sx + y sy + z sz)
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]), a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]), a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1])];
// (w + i a.s)(v + i b.s) = wv - a.b + i(w b + v a - a x b).s
const qhop = (k, a, w) => { const q = [Math.cos(w * k[a]), 0, 0, 0]; q[1 + a] = -Math.sin(w * k[a]); return q; }; // exp(-i w k_a sigma_a)
const qprod = (k, list) => { let U = [1, 0, 0, 0]; for (const [a, w] of list) U = qmul(qhop(k, a, w), U); return U; };
const qdist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]); // = Frobenius / sqrt 2 = operator norm
const BEAT = R.HOPS, FR = (c) => R.HOPS.slice(5 * c, 5 * c + 5);

function planeWave(L, kappa, chi) {
  const V = L ** 3, f = new Float64Array(12 * V);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = Math.cos(ph), s = Math.sin(ph), i = x + L * (y + L * z);
    for (let m = 0; m < 6; m++) { f[12 * i + 2 * m] = chi[2 * m] * c - chi[2 * m + 1] * s; f[12 * i + 2 * m + 1] = chi[2 * m] * s + chi[2 * m + 1] * c; }
  }
  return R.normalize(f);
}
function randomChi(seed) { const r = R.rng(seed), c = []; for (let i = 0; i < 12; i++) c.push(r() - 0.5); return c; }

// one closure measurement. Returns the retained fractions and the three defects (absolute, state of norm 1).
function closure(psi, L, optF, optC, twist) {
  K.init(L, { ...optF, twist }); const U = K.beat(psi, 1);
  const r0 = R.reduce27(psi, L), r1 = R.reduce27(U, L), Lc = L / 3, Pc = R.makeParams({ ...optC, twist });
  const d = [0, 1, 2].map((c) => R.dist(r1.a, R.frame(r0.a, Lc, c, Pc)));
  return { keep0: R.norm2(r0.a), keep1: R.norm2(r1.a), W0: R.sum(r0.W), D0: R.sum(r0.D), D1: R.sum(r1.D), d, r0, r1, U };
}
const E = (x, n = 3) => x.toExponential(n);

const DIRS = { '(1,0,0)': [1, 0, 0], '(1,1,0)/r2': [Math.SQRT1_2, Math.SQRT1_2, 0], '(1,1,1)/r3': [1, 1, 1].map((x) => x / Math.sqrt(3)), '(2,1,-1)/r6': [2, 1, -1].map((x) => x / Math.sqrt(6)), '(0.36,0.48,0.8)': [0.36, 0.48, 0.8] };

if (part === 'all' || part === 'A') {
  console.log('== A. Twisted plane waves, free walk (theta 0). kappa = r n per site, twist = kappa L on both grids, coarse wave number 3 kappa.');
  console.log('   defect_c = |reduce(U_fine psi) - F_c(reduce psi)| / |reduce psi|; algebra = |U_beat(kappa) - F_c(3 kappa)| (operator norm = Frobenius / sqrt 2)');
  for (const L of [18, 12]) {
    for (const [name, n] of Object.entries(DIRS)) {
      const rows = [];
      for (const r of [0.4, 0.2, 0.1, 0.05, 0.025, 0.0125]) {
        const kappa = n.map((x) => r * x), twist = kappa.map((x) => x * L), K3 = kappa.map((x) => 3 * x);
        const psi = planeWave(L, kappa, randomChi(11));
        const m = closure(psi, L, FREE, FREE, twist);
        const rel = m.d.map((x) => x / Math.sqrt(m.keep0));
        const alg = [0, 1, 2].map((c) => qdist(qprod(kappa, BEAT), qprod(K3, FR(c))));
        const S = n[0] ** 2 * n[1] ** 2 + n[1] ** 2 * n[2] ** 2 + n[0] ** 2 * n[2] ** 2;
        const phFine = Math.acos(Math.max(-1, Math.min(1, qprod(kappa, BEAT)[0]))), phCoarse = Math.acos(Math.max(-1, Math.min(1, qprod(K3, FR(0))[0])));
        const keepPred = kappa.reduce((p, k) => p * ((1 + 2 * Math.cos(k)) / 3) ** 2, 1);
        rows.push({ r, 'discarded/W': E(m.D0 / m.W0), '1-prod((1+2cos k)/3)^2': E(1 - keepPred), 'disc/r^2': (m.D0 / m.W0 / r ** 2).toFixed(4), 'disc after beat': E(m.D1), 'd0/r^3': (rel[0] / r ** 3).toFixed(4), 'd1/r^3': (rel[1] / r ** 3).toFixed(4), 'd2/r^3': (rel[2] / r ** 3).toFixed(4), 'max|lattice-algebra|': E(Math.max(...rel.map((x, c) => Math.abs(x - alg[c]))), 1), '(phase fine - phase coarse)/r^3': ((phFine - phCoarse) / r ** 3).toFixed(4), '32 S': (32 * S).toFixed(4) });
      }
      console.log(`L = ${L} -> ${L / 3}, direction ${name}`); console.table(rows);
    }
  }
  // spinor independence, one point
  { const L = 18, n = DIRS['(0.36,0.48,0.8)'], r = 0.1, kappa = n.map((x) => r * x), twist = kappa.map((x) => x * L);
    const v = [11, 12, 13].map((s) => { const m = closure(planeWave(L, kappa, randomChi(s)), L, FREE, FREE, twist); return m.d[0] / Math.sqrt(m.keep0); });
    console.log('spinor independence (L 18, r 0.1, direction (0.36,0.48,0.8), three random spin-copy vectors): d0 =', v.map((x) => x.toPrecision(12)).join(', ')); }
}

function gaussian(L, sigma, n, chi, center) { // amplitude exp(-x^2/(4 sigma^2)), periodised; carrier 2 pi n / L
  const img = (d) => { let s = 0; for (let m = -3; m <= 3; m++) s += Math.exp(-((d + m * L) ** 2) / (4 * sigma * sigma)); return s; };
  const g = [0, 1, 2].map((a) => Array.from({ length: L }, (_, x) => img(x - center[a])));
  const kappa = n.map((x) => 2 * Math.PI * x / L), V = L ** 3, f = new Float64Array(12 * V);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const amp = g[0][x] * g[1][y] * g[2][z], ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = amp * Math.cos(ph), s = amp * Math.sin(ph), i = x + L * (y + L * z);
    for (let m = 0; m < 6; m++) { f[12 * i + 2 * m] = chi[2 * m] * c - chi[2 * m + 1] * s; f[12 * i + 2 * m + 1] = chi[2 * m] * s + chi[2 * m + 1] * c; }
  }
  return R.normalize(f);
}
function oneSite(L, site, spin = 0, copy = 0) { const f = new Float64Array(12 * L ** 3); f[12 * (site[0] + L * (site[1] + L * site[2])) + 2 * (3 * spin + copy)] = 1; return f; }

if (part === 'all' || part === 'B') {
  console.log('\n== B. Packets and one-site starts, untwisted. State norm 1. defect_c = |reduce(U_fine psi) - F_c(reduce psi)| (absolute).');
  console.log('   free: theta 0. kernel: theta pi/24, q -1/3, mix 0.25, schedule 1 on both grids. tripled: the coarse grid runs theta 3 pi/24.');
  for (const L of [18, 12]) {
    const c0 = [L / 2, L / 2, L / 2], chi = randomChi(21), states = [];
    for (const sigma of (L === 18 ? [1, 2, 3] : [1, 2])) for (const n of [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]) {
      const k2 = n.reduce((s, x) => s + (2 * Math.PI * x / L) ** 2, 0) + 3 / (4 * sigma * sigma);
      states.push({ name: `gauss sigma ${sigma} n (${n})`, psi: gaussian(L, sigma, n, chi, c0), k2 });
    }
    states.push({ name: `one site (${c0}) up c0 (block corner)`, psi: oneSite(L, c0), k2: NaN });
    states.push({ name: `one site (${c0.map((x) => x + 1)}) up c0 (block centre)`, psi: oneSite(L, c0.map((x) => x + 1)), k2: NaN });
    { const f = new Float64Array(12 * L ** 3); for (let dz = -1; dz <= 0; dz++) for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) f[12 * ((c0[0] + dx) + L * ((c0[1] + dy) + L * (c0[2] + dz)))] = 1; states.push({ name: 'one cell: 2x2x2 sites, up c0', psi: R.normalize(f), k2: NaN }); }
    { const f = oneSite(L, c0, 0, 0); f[12 * ((c0[0] + 1) + L * (c0[1] + L * c0[2])) + 2 * 3 + 1] = 1; f[12 * (c0[0] + L * (c0[1] + L * c0[2]))] = 1; states.push({ name: 'page state (two sites, live_simd.html)', psi: R.normalize(f), k2: NaN }); }
    const rows = [];
    for (const s of states) {
      const m = closure(s.psi, L, FREE, FREE, [0, 0, 0]);
      const mk = closure(s.psi, L, KERN, KERN, [0, 0, 0]);
      const m3 = closure(s.psi, L, KERN, { ...KERN, theta: 3 * KERN.theta }, [0, 0, 0]);
      rows.push({ state: s.name, '<k^2>': Number.isNaN(s.k2) ? '' : s.k2.toFixed(4), 'discarded': m.D0.toFixed(6), '(2/3)<k^2>': Number.isNaN(s.k2) ? '' : (2 * s.k2 / 3).toFixed(4), 'disc after 1 beat': m.D1.toFixed(6), 'free d0': E(m.d[0]), 'free d1': E(m.d[1]), 'free d2': E(m.d[2]), 'kernel d0': E(mk.d[0]), 'tripled d0': E(m3.d[0]), 'tripled d1': E(m3.d[1]), 'tripled d2': E(m3.d[2]) });
    }
    console.log(`L = ${L} -> ${L / 3}`); console.table(rows);
  }
}

if (part === 'all' || part === 'C') {
  console.log('\n== C. Lemma 2.21 on the lattice: the driven frame X3 Y3 Z6 Y3 X3 on the fine grid against coarse frame 0, random states.');
  for (const L of [6, 12, 18]) {
    for (const [nm, opt, twist] of [['free', FREE, [0, 0, 0]], ['free, twist', FREE, [0.3, -0.7, 1.1]], ['kernel encounter, twist', KERN, [0.3, -0.7, 1.1]]]) {
      const rnd = R.rng(300 + L), f0 = new Float64Array(12 * L ** 3); for (let i = 0; i < f0.length; i++) f0[i] = rnd() - 0.5; const psi = R.normalize(f0);
      const P = R.makeParams({ ...opt, twist });
      const out = [];
      for (const c of [0, 1, 2]) {
        const driven = R.HOPS.slice(5 * c, 5 * c + 5).map(([a, w], j) => [a, 3 * w, R.fdHit(opt.schedule, 5 * c + j) && opt.theta !== 0]);
        const lhs = R.reduce27(R.walk(psi, L, driven, P), L).a, rhs = R.frame(R.reduce27(psi, L).a, L / 3, c, P);
        out.push(R.dist(lhs, rhs));
      }
      console.log(`L ${L} -> ${L / 3}, ${nm}: |reduce(driven frame c psi) - F_c(reduce psi)| for c = 0,1,2: ${out.map((x) => E(x, 2)).join(', ')}   (|reduce psi| = ${Math.sqrt(R.norm2(R.reduce27(psi, L).a)).toFixed(4)})`);
    }
  }
}

if (part === 'all' || part === 'D') {
  console.log('\n== D. Frames in turn: three fine beats against three coarse frames in a stated order. Twisted plane waves, free walk, L = 18 -> 6.');
  console.log('   value = |reduce(U_fine^3 psi) - F_c3 F_c2 F_c1 (reduce psi)| / |reduce psi| / r^3. Order 012 is the coarse beat (also run on the kernel at L = 6).');
  const L = 18, seqs = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [0, 0, 0], [1, 1, 1], [2, 2, 2]];
  for (const name of ['(1,1,0)/r2', '(1,1,1)/r3', '(2,1,-1)/r6', '(0.36,0.48,0.8)']) {
    const n = DIRS[name], rows = [];
    for (const r of [0.1, 0.05, 0.025, 0.0125]) {
      const kappa = n.map((x) => r * x), twist = kappa.map((x) => x * L), psi = planeWave(L, kappa, randomChi(11));
      K.init(L, { ...FREE, twist }); const U3 = K.beat(psi, 3);
      const a0 = R.reduce27(psi, L).a, a3 = R.reduce27(U3, L).a, nrm = Math.sqrt(R.norm2(a0)), Pc = R.makeParams({ ...FREE, twist });
      const row = { r };
      for (const s of seqs) { let g = a0; for (const c of s) g = R.frame(g, 6, c, Pc); row[s.join('')] = (R.dist(a3, g) / nrm / r ** 3).toFixed(3); }
      K.init(6, { ...FREE, twist }); row['012 kernel'] = (R.dist(a3, K.beat(a0, 1)) / nrm / r ** 3).toFixed(3);
      // per fine beat: beat b against coarse frame c, each started from the reduce of the state before that beat
      K.init(L, { ...FREE, twist }); const U1 = K.beat(psi, 1);
      const a1 = R.reduce27(U1, L).a; row['1 beat vs F0,F1,F2'] = [0, 1, 2].map((c) => (R.dist(a1, R.frame(a0, 6, c, Pc)) / nrm / r ** 3).toFixed(3)).join(' ');
      // the continuum yardstick: the fine beat against exp(-6 i kappa.sigma); ratio of the three-beat defect to it
      const cont = (() => { const a = 6 * r, q = [Math.cos(a), -Math.sin(a) * n[0], -Math.sin(a) * n[1], -Math.sin(a) * n[2]]; return qdist(qprod(kappa, BEAT), q); })();
      const ub = qprod(kappa, BEAT), u3 = qmul(ub, qmul(ub, ub)), cb = qprod(kappa.map((x) => 3 * x), BEAT);
      row['fine beat vs continuum /r^3'] = (cont / r ** 3).toFixed(3); row['(3 beats vs coarse beat)/(beat vs continuum)'] = (qdist(u3, cb) / cont).toFixed(3);
      rows.push(row);
    }
    console.log(`direction ${name}`); console.table(rows);
  }
}

if (part === 'all' || part === 'E') {
  console.log('\n== E. Two tiers stacked, L = 18 -> 6 -> 2. Free walk. Tier-2 frame 0 on L = 2 against (i) three fine beats on L = 18, (ii) one beat on L = 6.');
  const L = 18;
  const run = (psi, twist, label, r) => {
    K.init(18, { ...FREE, twist }); const U3 = K.beat(psi, 3), U1 = K.beat(psi, 1);
    const t1 = R.reduce27(psi, 18), t2 = R.reduce27(t1.a, 6);
    const a1 = t1.a, a2 = t2.a;
    K.init(6, { ...FREE, twist }); const mid = K.beat(a1, 1);
    const Pc = R.makeParams({ ...FREE, twist });
    const lhsFine = R.reduce27(R.reduce27(U3, 18).a, 6).a, lhsMid = R.reduce27(mid, 6).a;
    const row = { state: label, 'fine norm': R.norm2(psi).toFixed(6), 'kept tier 1': R.norm2(a1).toFixed(6), 'kept tier 2': R.norm2(a2).toFixed(6), 'tier-1 discarded': R.sum(t1.D).toFixed(6), 'tier-2 discarded (of tier 1)': R.sum(t2.D).toFixed(6) };
    for (const c of [0, 1, 2]) { const rhs = R.frame(a2, 2, c, Pc); row[`(i) F${c}`] = E(R.dist(lhsFine, rhs)); row[`(ii) F${c}`] = E(R.dist(lhsMid, rhs)); }
    row['tier 1: 1 fine beat vs F0 on 6'] = E(R.dist(R.reduce27(U1, 18).a, R.frame(a1, 6, 0, Pc)));
    if (r) { row['(i) F0 / r^3'] = (R.dist(lhsFine, R.frame(a2, 2, 0, Pc)) / Math.sqrt(R.norm2(a2)) / r ** 3).toFixed(2); }
    return row;
  };
  const rows = [];
  for (const r of [0.02, 0.01, 0.005]) { const n = DIRS['(0.36,0.48,0.8)'], kappa = n.map((x) => r * x), twist = kappa.map((x) => x * L); rows.push(run(planeWave(L, kappa, randomChi(11)), twist, `plane wave r ${r} (0.36,0.48,0.8)`, r)); }
  rows.push(run(gaussian(18, 3, [0, 0, 0], randomChi(21), [9, 9, 9]), [0, 0, 0], 'gauss sigma 3 n (0,0,0)'));
  rows.push(run(gaussian(18, 3, [1, 1, 1], randomChi(21), [9, 9, 9]), [0, 0, 0], 'gauss sigma 3 n (1,1,1)'));
  rows.push(run(oneSite(18, [9, 9, 9]), [0, 0, 0], 'one site (9,9,9)'));
  console.table(rows);
}

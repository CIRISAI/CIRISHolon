// A9a LOCAL-STATE-2, amendment 1: the values of the plants the amendment adds for the walk regime, computed exactly
// from the definitions of lean/CIRISHolon/LocalState.lean (the frozen statements of LocalStateDraft.lean), at the
// stake's rational turn (cos t, sin t) = (4/5, 3/5). It first reproduces the stake's P-HW and P-HSW values
// (plant_values.mjs, mend 4) and stops if they differ. It is a plant-value check, not the second instrument: its
// author has seen the Lean file, so it cannot stand in for enumerate.mjs (G5).
//
// The number type and the helpers Q, C, cadd, cmul, conj are those of ../plant_values.mjs, carried over and widened
// to the field Q(sqrt 2, sqrt 3) (four rational coordinates over 1, sqrt 2, sqrt 3, sqrt 6), which the classes
// walkOn and walkAll need (nAxis has entries 1/sqrt 3 and sqrt(2/3)). Every number below is exact.
//
// The object, as in LocalState.lean:
//   WalkMode = Fin 3 x Fin 2 (site, spin); walkTravel: spin 0 one site forward, spin 1 one site back.
//   readOne A t i (per walker, its own bit) and siteReadOne A t site i (per site, the bit of the site of the
//   occupant's input mode): 1 - (1 - cos t) (A A) (x) 1 - i sin t A (x) sigma_x on occupant i, identity elsewhere.
//   frameRead = readOne 0 * readOne 1 * ... * readOne (N-1) (as matrices; the factor N-1 acts on a vector first).
//   frameW e A t = frameRead * lift e; beat = frameW e3 * frameW e2 * frameW e1 (travel then read, three times).
//   keptW U rho = traceW (K rho K^H), K = U * attach0 (readers start at false); keptS the same with site readers.
//   freshBeatW / freshBeatS: keptX of one frame, three times.
//   loneCarriedS A rho: each occupant with three site readers of its own (bit 3 i + site), traced.
//   classA: spin = diag(spinSign); walkOn = nAxis on the spin at site 0, 0 elsewhere; walkAll = nAxis at every site.
//   sectorProj eps = (1/N!) sum_pi signC eps pi relabelMat pi; pairMargR k; readersW, readersS; JointSeesW/S.
// Usage: node plant_values_amend1.mjs   (prints every value; exits 1 if a reproduced or a claimed value fails)

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  neg() { return new Q(-this.n, this.d); }
  isZ() { return this.n === 0n; }
  eq(o) { return this.n === o.n && this.d === o.d; }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}
const QZ = new Q(0n), Q1 = new Q(1n);
// F: an element a + b sqrt2 + c sqrt3 + d sqrt6 of Q(sqrt 2, sqrt 3)
const F = (a = QZ, b = QZ, c = QZ, d = QZ) => [a, b, c, d];
const fadd = (x, y) => x.map((v, k) => v.add(y[k]));
const fneg = (x) => x.map((v) => v.neg());
const fmul = (x, y) => {
  const [a1, b1, c1, d1] = x, [a2, b2, c2, d2] = y, two = new Q(2n), three = new Q(3n), six = new Q(6n);
  return [
    a1.mul(a2).add(two.mul(b1.mul(b2))).add(three.mul(c1.mul(c2))).add(six.mul(d1.mul(d2))),
    a1.mul(b2).add(b1.mul(a2)).add(three.mul(c1.mul(d2).add(d1.mul(c2)))),
    a1.mul(c2).add(c1.mul(a2)).add(two.mul(b1.mul(d2).add(d1.mul(b2)))),
    a1.mul(d2).add(d1.mul(a2)).add(b1.mul(c2)).add(c1.mul(b2)),
  ];
};
const fisZ = (x) => x.every((v) => v.isZ());
const fstr = (x) => {
  const names = ['', 'sqrt2', 'sqrt3', 'sqrt6'];
  const parts = x.map((v, k) => (v.isZ() ? null : (k === 0 ? `${v}` : `${v} ${names[k]}`))).filter(Boolean);
  return parts.length ? parts.join(' + ') : '0';
};
const FZ = F(), F1 = F(Q1);
const fq = (q) => F(q);
// complex over F
const C = (re, im = FZ) => ({ re, im });
const cadd = (x, y) => C(fadd(x.re, y.re), fadd(x.im, y.im));
const csub = (x, y) => C(fadd(x.re, fneg(y.re)), fadd(x.im, fneg(y.im)));
const cmul = (x, y) => C(fadd(fmul(x.re, y.re), fneg(fmul(x.im, y.im))), fadd(fmul(x.re, y.im), fmul(x.im, y.re)));
const conj = (x) => C(x.re, fneg(x.im));
const cisZ = (x) => fisZ(x.re) && fisZ(x.im);
const ceq = (x, y) => cisZ(csub(x, y));
const cstr = (x) => (fisZ(x.im) ? fstr(x.re) : fisZ(x.re) ? `i (${fstr(x.im)})` : `${fstr(x.re)} + i (${fstr(x.im)})`);
const CZ = C(FZ), C1 = C(F1);
const cq = (q) => C(fq(q));

// ---------------------------------------------------------------- the walk's cell
const COS = new Q(4n, 5n), SIN = new Q(3n, 5n);
const MODES = []; for (let s = 0; s < 3; s++) for (let t = 0; t < 2; t++) MODES.push([s, t]);
const mi = (s, t) => s * 2 + t;                 // mode index
const site = (m) => MODES[m][0], spin = (m) => MODES[m][1];
const travel = (m) => { const [s, t] = MODES[m]; return mi(t === 0 ? (s + 1) % 3 : (s + 2) % 3, t); };

// nAxis = [[1/sqrt3, sqrt(2/3)], [sqrt(2/3), -1/sqrt3]]: 1/sqrt3 = sqrt3/3, sqrt(2/3) = sqrt6/3
const third = new Q(1n, 3n);
const NAX = [[C(F(QZ, QZ, third)), C(F(QZ, QZ, QZ, third))], [C(F(QZ, QZ, QZ, third)), C(F(QZ, QZ, third.neg()))]];
const spinSign = (m) => (spin(m) === 0 ? 1n : -1n);
const aDeg = (m) => (site(m) === 0 ? 1n : -1n);
const diagA = (a) => (x, y) => (x === y ? cq(new Q(a(x))) : CZ);
const CLASS = {
  spin: diagA(spinSign),
  walkOn: (x, y) => (site(x) === 0 && site(y) === 0 ? NAX[spin(x)][spin(y)] : CZ),
  walkAll: (x, y) => (site(x) === site(y) ? NAX[spin(x)][spin(y)] : CZ),
};
function opTables(A) {   // A(x, y), (A A)(x, y) on the six modes, exact
  const a = [], a2 = [];
  for (let x = 0; x < 6; x++) { a.push([]); for (let y = 0; y < 6; y++) a[x].push(A(x, y)); }
  for (let x = 0; x < 6; x++) {
    a2.push([]);
    for (let y = 0; y < 6; y++) { let s = CZ; for (let z = 0; z < 6; z++) s = cadd(s, cmul(a[x][z], a[z][y])); a2[x].push(s); }
  }
  return { a, a2 };
}

// ---------------------------------------------------------------- the exact integer engine
// Amplitudes are kept as integers of Z[sqrt 2, sqrt 3][i] (eight BigInt coordinates: re and im over 1, sqrt 2,
// sqrt 3, sqrt 6), every read scaled by 15 = 5 * 3 so that its entries are integers at (4/5, 3/5):
//   15 readOne = 15 delta - 15 (1 - 4/5) (A A) (x) 1 - i 15 (3/5) A (x) sigma_x = 15 delta - B B / 3 - 3 i B (x) sigma_x,
// with B = 3 A, an integer matrix of Z[sqrt 2, sqrt 3] for every class (3 nAxis = [[sqrt3, sqrt6], [sqrt6, -sqrt3]]).
// A matrix on R carries one BigInt denominator; scales are divided out only when a value is printed.
const zero8 = () => [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
const zisZ = (x) => x.every((v) => v === 0n);
const zadd = (x, y) => x.map((v, k) => v + y[k]);
function fm(a1, b1, c1, d1, a2, b2, c2, d2) {
  return [a1 * a2 + 2n * b1 * b2 + 3n * c1 * c2 + 6n * d1 * d2, a1 * b2 + b1 * a2 + 3n * (c1 * d2 + d1 * c2),
    a1 * c2 + c1 * a2 + 2n * (b1 * d2 + d1 * b2), a1 * d2 + d1 * a2 + b1 * c2 + c1 * b2];
}
function zmul(x, y) {
  const rr = fm(x[0], x[1], x[2], x[3], y[0], y[1], y[2], y[3]), ii = fm(x[4], x[5], x[6], x[7], y[4], y[5], y[6], y[7]);
  const ri = fm(x[0], x[1], x[2], x[3], y[4], y[5], y[6], y[7]), ir = fm(x[4], x[5], x[6], x[7], y[0], y[1], y[2], y[3]);
  return [rr[0] - ii[0], rr[1] - ii[1], rr[2] - ii[2], rr[3] - ii[3], ri[0] + ir[0], ri[1] + ir[1], ri[2] + ir[2], ri[3] + ir[3]];
}
const zconj = (x) => [x[0], x[1], x[2], x[3], -x[4], -x[5], -x[6], -x[7]];
const lcm = (a, b) => (a / gcd(a, b)) * b;
function toZ(c, D) {  // a C value times D, which must be integral
  const v = [...c.re, ...c.im].map((q) => { const n = q.n * D; if (n % q.d !== 0n) throw new Error('not integral'); return n / q.d; });
  return v;
}
const fromZ = (z, D) => C(F(new Q(z[0], D), new Q(z[1], D), new Q(z[2], D), new Q(z[3], D)), F(new Q(z[4], D), new Q(z[5], D), new Q(z[6], D), new Q(z[7], D)));
const zput = (mp, k, v) => { const w = mp.has(k) ? zadd(mp.get(k), v) : v; if (zisZ(w)) mp.delete(k); else mp.set(k, w); };
// a matrix: { D: BigInt, m: Map "f;g" -> Z8 }
function toZM(rho) { let D = 1n; for (const v of rho.values()) for (const q of [...v.re, ...v.im]) D = lcm(D, q.d); const m = new Map(); for (const [k, v] of rho) m.set(k, toZ(v, D)); return { D, m }; }
function fromZM(M) { const o = new Map(); for (const [k, v] of M.m) o.set(k, fromZ(v, M.D)); return o; }

function opTablesZ(A) {  // integer read coefficients: same[x][y] = 15 delta - (B B)/3, off[x][y] = -3 i B
  const T = opTables(A), same = [], off = [];
  for (let x = 0; x < 6; x++) {
    same.push([]); off.push([]);
    for (let y = 0; y < 6; y++) {
      let s = cmul(cq(new Q(-3n)), T.a2[x][y]); if (x === y) s = cadd(s, cq(new Q(15n)));
      same[x].push(toZ(s, 1n));
      off[x].push(toZ(cmul(C(FZ, fq(new Q(-9n))), T.a[x][y]), 1n));
    }
  }
  return { same, off };
}

// states: Map "m0.m1...|bits" -> Z8 (scaled by 15 per read)
const key = (ms, b) => `${ms.join('.')}|${b}`;
const unkey = (k) => { const [m, b] = k.split('|'); return [m === '' ? [] : m.split('.').map(Number), Number(b)]; };
// which(i, m): the reader bit occupant i at (input) mode m reads. per walker: i; per site: site(m); lone: 3 i + site(m)
const WHICH = { walker: (i) => i, site: (i, m) => site(m), lone: (i, m) => 3 * i + site(m) };
function readOne(vec, T, i, which) {
  const out = new Map();
  for (const [k, amp] of vec) {
    const [ms, b] = unkey(k), y = ms[i], w = which(i, y), flip = b ^ (1 << w);
    for (let x = 0; x < 6; x++) {
      const nm = ms.slice(); nm[i] = x;
      const s = T.same[x][y]; if (!zisZ(s)) zput(out, key(nm, b), zmul(amp, s));
      const o = T.off[x][y]; if (!zisZ(o)) zput(out, key(nm, flip), zmul(amp, o));
    }
  }
  return out;
}
function frame(vec, T, which, N) {
  let v = new Map();
  for (const [k, amp] of vec) { const [ms, b] = unkey(k); zput(v, key(ms.map(travel), b), amp); }
  for (let i = N - 1; i >= 0; i--) v = readOne(v, T, i, which);
  return v;
}
const ONE8 = [1n, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
const start = (ms) => new Map([[key(ms, 0), ONE8]]);
const beatK = (ms, T, which) => { let v = start(ms); for (let k = 0; k < 3; k++) v = frame(v, T, which, ms.length); return v; };
const frameK = (ms, T, which) => frame(start(ms), T, which, ms.length);

const ks = (ms) => ms.join('.');
const unks = (s) => (s === '' ? [] : s.split('.').map(Number));
function byBits(vec) { const g = new Map(); for (const [k, a] of vec) { const [m, b] = k.split('|'); if (!g.has(b)) g.set(b, []); g.get(b).push([m, a]); } return g; }
function channelZ(M, Kof, scale) {  // traceX (K rho K^H); the result's denominator is M.D * scale
  const cache = new Map(), get = (s) => { if (!cache.has(s)) cache.set(s, byBits(Kof(unks(s)))); return cache.get(s); };
  const out = new Map();
  for (const [k, r] of M.m) {
    const [fs, gs] = k.split(';'), Kf = get(fs), Kg = get(gs);
    for (const [b, lf] of Kf) {
      const lg = Kg.get(b); if (!lg) continue;
      for (const [fp, af] of lf) { const ar = zmul(af, r); for (const [gp, ag] of lg) zput(out, `${fp};${gp}`, zmul(ar, zconj(ag))); }
    }
  }
  return { D: M.D * scale, m: out };
}
const Nof = (rho) => unks(rho.keys().next().value.split(';')[0]).length;
const keptZ = (rho, A, which) => { const T = opTablesZ(A), N = Nof(rho); return fromZM(channelZ(toZM(rho), (ms) => beatK(ms, T, which), 15n ** BigInt(6 * N))); };
const freshZ = (rho, A, which) => { const T = opTablesZ(A), N = Nof(rho); let M = toZM(rho); for (let k = 0; k < 3; k++) M = channelZ(M, (ms) => frameK(ms, T, which), 15n ** BigInt(2 * N)); return fromZM(M); };
// readers record: sum over final modes f' of (K rho K^H)((f', b), (f', b')), computed as W = K rho, then W K^H
function readersZ(rho, A, which) {
  const T = opTablesZ(A), M = toZM(rho), N = Nof(rho);
  const cache = new Map(), Kof = (s) => { if (!cache.has(s)) cache.set(s, beatK(unks(s), T, which)); return cache.get(s); };
  const W = new Map();   // y -> Map "f'|b" -> Z8
  for (const [k, r] of M.m) {
    const [xs, ys] = k.split(';');
    if (!W.has(ys)) W.set(ys, new Map());
    const col = W.get(ys);
    for (const [fb, a] of Kof(xs)) zput(col, fb, zmul(a, r));
  }
  const out = new Map();
  for (const [ys, col] of W) {
    const Ky = new Map(); for (const [fb, a] of Kof(ys)) { const [m, b] = fb.split('|'); if (!Ky.has(m)) Ky.set(m, []); Ky.get(m).push([b, zconj(a)]); }
    for (const [fb, w] of col) { const [m, b] = fb.split('|'); const l = Ky.get(m); if (!l) continue; for (const [b2, a2] of l) zput(out, `${b};${b2}`, zmul(w, a2)); }
  }
  return fromZM({ D: M.D * 15n ** BigInt(6 * N), m: out });
}
const put = (mp, k, v) => { const w = mp.has(k) ? cadd(mp.get(k), v) : v; if (cisZ(w)) mp.delete(k); else mp.set(k, w); };
function matDiff(R1, R2) { const d = new Map(R1); for (const [k, v] of R2) put(d, k, C(fneg(v.re), fneg(v.im))); return d; }
const getE = (R, k) => R.get(k) || CZ;
const kept = (rho, A, which) => keptZ(rho, A, which);
const fresh = (rho, A, which) => freshZ(rho, A, which);

// ---------------------------------------------------------------- sector projector, states of the set
function perms(n) { if (n === 0) return [[]]; const out = []; for (const p of perms(n - 1)) for (let j = 0; j <= p.length; j++) out.push([...p.slice(0, j), n - 1, ...p.slice(j)]); return out; }
function permSign(p) { let s = 1; const seen = p.map(() => false); for (let i = 0; i < p.length; i++) { if (seen[i]) continue; let j = i, len = 0; while (!seen[j]) { seen[j] = true; j = p[j]; len++; } if (len % 2 === 0) s = -s; } return s; }
const fact = (n) => (n <= 1 ? 1n : BigInt(n) * fact(n - 1));
// (P v)(x) = (1/N!) sum_pi sgn(pi) v(x o pi); as a map on basis lists: P|f> = (1/N!) sum_pi sgn(pi) |f o pi^-1>
function projVec(ms, eps) {
  const N = ms.length, out = new Map(), w = new Q(1n, fact(N));
  for (const p of perms(N)) {
    const inv = []; p.forEach((pj, j) => { inv[pj] = j; });
    const img = inv.map((j) => ms[j]);            // f o pi^-1
    const sg = eps === 'minus' ? permSign(p) : 1;
    put(out, ks(img), cq(sg === 1 ? w : w.neg()));
  }
  return out;
}
function sectorRank1(f, g, eps) { // P |f><g| P
  const pf = projVec(f, eps), pg = projVec(g, eps), out = new Map();
  for (const [a, x] of pf) for (const [b, y] of pg) put(out, `${a};${b}`, cmul(x, conj(y)));
  return out;
}
function applyP(rho, eps) { // P rho P (exact check of sector membership)
  const out = new Map();
  for (const [k, r] of rho) {
    const [fs, gs] = k.split(';'), pf = projVec(unks(fs), eps), pg = projVec(unks(gs), eps);
    for (const [a, x] of pf) for (const [b, y] of pg) put(out, `${a};${b}`, cmul(cmul(x, r), conj(y)));
  }
  return out;
}
const matEq = (A, B) => matDiff(A, B).size === 0;
const trace = (rho) => { let s = CZ; for (const [k, v] of rho) { const [f, g] = k.split(';'); if (f === g) s = cadd(s, v); } return s; };
const scale = (rho, c) => { const o = new Map(); for (const [k, v] of rho) put(o, k, cmul(v, c)); return o; };
const addM = (A, B) => { const o = new Map(A); for (const [k, v] of B) put(o, k, v); return o; };
function inv(c) { // inverse of a nonzero RATIONAL complex number (used for traces, which are rational here)
  if (!fisZ(c.im) || !c.re.slice(1).every((v) => v.isZ())) throw new Error('trace not rational');
  const q = c.re[0]; return cq(new Q(q.d, q.n));
}

// ---------------------------------------------------------------- reporting
let bad = 0;
const out = (s) => console.log(s);
function check(label, ok) { if (!ok) bad++; out(`${ok ? 'OK ' : 'BAD'} ${label}`); }
const mstr = (ms) => `(${ms.map((m) => `(${MODES[m][0]},${MODES[m][1]})`).join(',')})`;
// first entry (in a fixed order: f, then g, lexicographic on mode indices) where two matrices differ
function firstDiff(R1, R2) {
  const d = matDiff(R1, R2); if (d.size === 0) return null;
  const keys = [...d.keys()].sort((a, b) => { const [fa, ga] = a.split(';').map(unks), [fb, gb] = b.split(';').map(unks); const x = [...fa, ...ga], y = [...fb, ...gb]; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; });
  return keys[0];
}
const entryName = (k) => { const [f, g] = k.split(';').map(unks); return `<${mstr(f)}| . |${mstr(g)}>`; };

// ================================================================ 1. the stake's P-HW and P-HSW, reproduced
out('== 1. reproduce the stake\'s P-HW and P-HSW (plant_values.mjs, mend 4) with this script\'s operators');
{
  const f = [mi(0, 0)], g = [mi(0, 1)], rho = new Map([[`${ks(f)};${ks(g)}`, C1]]);
  const T = CLASS.spin, e = `${ks(f)};${ks(g)}`;
  const kv = getE(kept(rho, T, WHICH.walker), e), fv = getE(fresh(rho, T, WHICH.walker), e);
  check(`P-HW kept  spin, per walker, N = 1, ${mstr(f)} vs ${mstr(g)}: ${cstr(kv)} (stated -11753/15625)`, ceq(kv, cq(new Q(-11753n, 15625n))));
  check(`P-HW fresh spin, per walker, N = 1: ${cstr(fv)} (stated 343/15625)`, ceq(fv, cq(new Q(343n, 15625n))));
  const f2 = [mi(0, 0)], g2 = [mi(1, 0)], rho2 = new Map([[`${ks(f2)};${ks(g2)}`, C1]]), e2 = `${ks(f2)};${ks(g2)}`;
  const TD = diagA(aDeg);
  const kv2 = getE(kept(rho2, TD, WHICH.site), e2), fv2 = getE(fresh(rho2, TD, WHICH.site), e2);
  check(`P-HSW kept  aDeg, per site, N = 1, ${mstr(f2)} vs ${mstr(g2)}: ${cstr(kv2)} (stated 1)`, ceq(kv2, C1));
  check(`P-HSW fresh aDeg, per site, N = 1: ${cstr(fv2)} (stated 4096/15625)`, ceq(fv2, cq(new Q(4096n, 15625n))));
  const kv3 = getE(kept(rho2, TD, WHICH.walker), e2), fv3 = getE(fresh(rho2, TD, WHICH.walker), e2);
  check(`per-walker contrast kept ${cstr(kv3)} (stated 1), fresh ${cstr(fv3)} (stated 49/625)`, ceq(kv3, C1) && ceq(fv3, cq(new Q(49n, 625n))));
  // the classes' operators: A^2 = 1 for spin and walkAll, A^2 = P_0 for walkOn
  for (const c of ['spin', 'walkOn', 'walkAll']) {
    const t = opTables(CLASS[c]); let ok = true;
    for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) {
      const want = x === y && (c !== 'walkOn' || site(x) === 0) ? C1 : CZ;
      if (!ceq(t.a2[x][y], want)) ok = false;
    }
    check(`class ${c}: A A = ${c === 'walkOn' ? 'P_0' : '1'} exactly`, ok);
  }
}
if (bad) { out(`STOP: the stake's values are not reproduced (${bad})`); process.exit(1); }

// ================================================================ 2. the plants
// Each plant asserts a FALSE equality of two matrices on R (or of two reader records). Printed: the instance, the
// entry where the two first differ in a fixed order (f, then g, lexicographic on mode indices 2 site + spin), the
// value the plant asserts there (its false side), the true value (the kept beat's), and their difference.
const plants = [];
function plant(id, statement, cls, N, eps, witness, trueM, falseM, trueName, falseName) {
  const k = firstDiff(trueM, falseM);
  if (!k) { out(`ZERO ${id}: ${statement} at ${cls}, N = ${N}, ${eps}: the plant is ZERO on ${witness} (not nonzero where planted)`); bad++; return; }
  const t = getE(trueM, k), f = getE(falseM, k), d = csub(t, f);
  plants.push({ id, statement, cls, N, eps, witness, entry: entryName(k), t: cstr(t), f: cstr(f), d: cstr(d) });
  out(`PLANT ${id}  ${statement}  class ${cls}  N = ${N}  sector ${eps}\n  witness ${witness}\n  entry ${entryName(k)}\n` +
      `  asserted (${falseName}) ${cstr(f)}\n  true     (${trueName}) ${cstr(t)}\n  difference ${cstr(d)}   NONZERO`);
}

out('\n== 2a. READER-W, walker_kept_not_divisible_walk, N = 1 (both sectors are the whole space at N = 1)');
// witness: rho = |f><g|, f = (1,0) read at site 0 in frame 2, g = (2,0) read at site 0 in frame 1 (walkOn reads a
// branch at most once a beat, so the two branches must be read in different frames)
for (const c of ['walkOn', 'walkAll']) {
  const T = CLASS[c], f = [mi(1, 0)], g = [mi(2, 0)], rho = new Map([[`${ks(f)};${ks(g)}`, C1]]);
  plant(`P-HW-${c === 'walkOn' ? 'ON' : 'ALL'}`, 'walker_kept_not_divisible_walk', c, 1, 'plus = minus', `rho = |${mstr(f)}><${mstr(g)}|`,
    kept(rho, T, WHICH.walker), fresh(rho, T, WHICH.walker), 'keptW (walkBeatW (classA c)) rho', 'freshBeatW ... rho, claimed equal');
}

out('\n== 2b. READER-S kept, site_kept_not_divisible_walk, N = 1 (P-HSW is at aDeg, which is no class)');
for (const c of ['spin', 'walkOn', 'walkAll']) {
  const T = CLASS[c];
  const [f, g] = c === 'spin' ? [[mi(0, 0)], [mi(0, 1)]] : [[mi(1, 0)], [mi(2, 0)]];
  const rho = new Map([[`${ks(f)};${ks(g)}`, C1]]);
  plant(`P-HSW-${c === 'spin' ? 'SPIN' : c === 'walkOn' ? 'ON' : 'ALL'}`, 'site_kept_not_divisible_walk', c, 1, 'plus = minus', `rho = |${mstr(f)}><${mstr(g)}|`,
    kept(rho, T, WHICH.site), fresh(rho, T, WHICH.site), 'keptS (walkBeatS (classA c)) rho', 'freshBeatS ... rho, claimed equal');
}
{ // the closed form at the class spin, N = 1, (0,0) vs (0,1): kept cos(2t)^3, fresh cos(t)^4 cos(2t)
  const c2 = COS.mul(COS).sub(SIN.mul(SIN)), kc = c2.mul(c2).mul(c2), fc = COS.mul(COS).mul(COS).mul(COS).mul(c2);
  const T = CLASS.spin, e = `${mi(0, 0)};${mi(0, 1)}`, rho = new Map([[e, C1]]);
  check(`closed form, spin, per site, N = 1: kept cos(2t)^3 = ${kc}, fresh cos(t)^4 cos(2t) = ${fc}, equal to the operator's`,
    ceq(getE(kept(rho, T, WHICH.site), e), cq(kc)) && ceq(getE(fresh(rho, T, WHICH.site), e), cq(fc)));
}

out('\n== 2c. READER-S sharing, site_walk_not_lone, N = 2, both sectors');
for (const c of ['spin', 'walkOn', 'walkAll']) {
  const T = CLASS[c];
  for (const eps of ['plus', 'minus']) {
    // f: both occupants on spin 0 at sites 0, 1; g: both on spin 1 at sites 0, 1 (distinct modes: in both sectors)
    const f = [mi(0, 0), mi(1, 0)], g = [mi(0, 1), mi(1, 1)];
    const rho = sectorRank1(f, g, eps);
    check(`P rho P = rho for the witness, ${c}, ${eps}`, matEq(applyP(rho, eps), rho));
    plant(`P-SWL-${c === 'spin' ? 'SPIN' : c === 'walkOn' ? 'ON' : 'ALL'}-${eps === 'plus' ? 'P' : 'M'}`, 'site_walk_not_lone', c, 2, eps,
      `rho = P_${eps} |${mstr(f)}><${mstr(g)}| P_${eps}`,
      kept(rho, T, WHICH.site), kept(rho, T, WHICH.lone), 'keptS (walkBeatS (classA c)) rho', 'loneCarriedS (classA c) rho, claimed equal');
  }
}
{ // the closed form at spin: every occupant meets every site once a beat, so each shared reader turns by t (sum a);
  // kept factor cos(t (sum a_f - sum a_g))^3 = cos(4t)^3; lone: prod_i cos(t (a_fi - a_gi))^3 = cos(2t)^6
  const c2 = COS.mul(COS).sub(SIN.mul(SIN)), c4 = c2.mul(c2).mul(new Q(2n)).sub(Q1);
  const kc = c4.mul(c4).mul(c4), lc = c2.mul(c2).mul(c2).mul(c2).mul(c2).mul(c2);
  const T = CLASS.spin, f = [mi(0, 0), mi(1, 0)], g = [mi(0, 1), mi(1, 1)];
  let ok = true;
  for (const eps of ['plus', 'minus']) {
    const rho = sectorRank1(f, g, eps);
    ok = ok && matEq(kept(rho, T, WHICH.site), scale(rho, cq(kc))) && matEq(kept(rho, T, WHICH.lone), scale(rho, cq(lc)));
  }
  check(`closed form, spin, sharing, N = 2: kept = cos(4t)^3 rho = ${kc} rho, lone = cos(2t)^6 rho = ${lc} rho, both sectors`, ok);
}

out('\n== 2d. JOINT, N = 3, both sectors: the parity witnesses (section 8), occupant i at site i');
// S(+1), S(-1): the spin's eigenprojectors of the class's two-valued spin operator: spin: |0><0|, |1><1|;
// walkOn, walkAll: (1 +- nAxis)/2 (exact in Q(sqrt 3, sqrt 6); at walkOn these are A's eigenprojectors at site 0).
const proj = (c, s) => (c === 'spin' || c === 'z'
  ? (x, y) => (x === y && x === (s === 1 ? 0 : 1) ? C1 : CZ)
  : (x, y) => { const h = cq(new Q(1n, 2n)); let v = cmul(NAX[x][y], s === 1 ? h : C(fneg(h.re))); if (x === y) v = cadd(v, h); return v; });
function patternState(c, pat, eps) {  // c: the class whose spin projectors are used, or 'z' for the spin sign's  // P X P, X = prod_i |site i><site i| (x) S(pat_i)
  const X = new Map();
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
    const sa = [a & 1, (a >> 1) & 1, (a >> 2) & 1], sb = [b & 1, (b >> 1) & 1, (b >> 2) & 1];
    let v = C1; for (let i = 0; i < 3; i++) v = cmul(v, proj(c, pat[i])(sa[i], sb[i]));
    if (!cisZ(v)) put(X, `${ks([0, 1, 2].map((i) => mi(i, sa[i])))};${ks([0, 1, 2].map((i) => mi(i, sb[i])))}`, v);
  }
  return applyP(X, eps);
}
const PATS = []; for (const p0 of [1, -1]) for (const p1 of [1, -1]) for (const p2 of [1, -1]) PATS.push([p0, p1, p2]);
function parityState(c, parity, eps) {
  let r = new Map();
  for (const p of PATS) if (p.filter((x) => x === -1).length % 2 === parity) r = addM(r, patternState(c, p, eps));
  return scale(r, inv(trace(r)));
}
function pairMarg(rho, k) {
  const o = new Map();
  for (const [kk, v] of rho) {
    const [f, g] = kk.split(';').map(unks);
    if (f[k] !== g[k]) continue;
    put(o, `${ks(f.filter((_, j) => j !== k))};${ks(g.filter((_, j) => j !== k))}`, v);
  }
  return o;
}
function firstDiffBits(R1, R2) { const d = matDiff(R1, R2); if (!d.size) return null; return [...d.keys()].sort((a, b) => { const [x1, y1] = a.split(';').map(Number), [x2, y2] = b.split(';').map(Number); return x1 - x2 || y1 - y2; })[0]; }
const bitsName = (k, nb) => { const [b, b2] = k.split(';').map(Number); const s = (x) => [...Array(nb).keys()].map((i) => (x >> i) & 1).join(''); return `<${s(b)}| . |${s(b2)}> (reader i's bit at place i)`; };
const jointList = [['site', 'spin'], ['site', 'walkOn'], ['site', 'walkAll'], ['walker', 'walkOn'], ['walker', 'walkAll']];
for (const [place, c] of jointList) {
  const T = CLASS[c];
  for (const eps of ['plus', 'minus']) {
    // the class's own spin projectors first; where their records are equal (seen at walkOn, minus sector, both
    // placements), the spin sign's projectors |0><0|, |1><1| (the class spin's eigenprojectors), stated in advance
    let basis = c, even = parityState(c, 0, eps), odd = parityState(c, 1, eps);
    if (!firstDiffBits(readersZ(even, T, WHICH[place]), readersZ(odd, T, WHICH[place]))) {
      out(`  ${place} ${c} ${eps}: the parity witnesses on ${c}'s spin projectors give EQUAL records (seen); the spin sign's projectors are used`);
      basis = 'z'; even = parityState('z', 0, eps); odd = parityState('z', 1, eps);
    }
    const wit = `even/odd parity mixtures, ${eps} sector, ${basis === 'z' ? 'spin-sign (|0><0|, |1><1|)' : basis === 'spin' ? 'spin-sign' : 'n-axis ((1 +- nAxis)/2)'} spin projectors, occupant i at site i`;
    check(`${place} ${c} ${eps}: both witnesses in the sector, trace 1, equal pairMargR for k = 0, 1, 2`,
      matEq(applyP(even, eps), even) && matEq(applyP(odd, eps), odd) && ceq(trace(even), C1) && ceq(trace(odd), C1) &&
      [0, 1, 2].every((k) => matEq(pairMarg(even, k), pairMarg(odd, k))));
    const Re = readersZ(even, T, WHICH[place]), Ro = readersZ(odd, T, WHICH[place]);
    const id = `P-JT${place === 'site' ? 'S' : 'W'}-${c === 'spin' ? 'SPIN' : c === 'walkOn' ? 'ON' : 'ALL'}-${eps === 'plus' ? 'P' : 'M'}`;
    const k = firstDiffBits(Re, Ro);
    if (!k) { out(`ZERO ${id}: the parity witnesses' records are EQUAL: the plant is zero here`); bad++; continue; }
    const t = getE(Re, k), f = getE(Ro, k);
    plants.push({ id, statement: `${place}_joint_triple_sees`, cls: c, N: 3, eps, witness: wit, entry: bitsName(k, 3), t: cstr(t), f: cstr(f), d: cstr(csub(t, f)) });
    out(`PLANT ${id}  ${place === 'site' ? 'site' : 'walker'}_joint_triple_sees  class ${c}  N = 3  sector ${eps}\n  witness ${wit}\n` +
        `  entry ${bitsName(k, 3)} of readers${place === 'site' ? 'S' : 'W'} (keptState (walkBeat (classA c)) rho)\n` +
        `  asserted (the record fixed by the pairs: the even record equals the odd) ${cstr(f)} (odd)\n  true (even) ${cstr(t)}\n  difference ${cstr(csub(t, f))}   NONZERO`);
  }
}
{ // closed form, spin, per site: every site reader turns by t S, S = sum of the three spin signs; the record entry
  // <000| . |111> is -i cos^3 sin^3 (t S) averaged: even -i [ (1/4) c^3 s^3 (3t) - (3/4) c^3 s^3 (t) ], odd its negative
  const c2 = COS.mul(COS).sub(SIN.mul(SIN)), s2 = new Q(2n).mul(SIN).mul(COS);
  const c3 = COS.mul(new Q(4n).mul(COS).mul(COS).sub(new Q(3n))), s3 = SIN.mul(new Q(3n).sub(new Q(4n).mul(SIN).mul(SIN)));
  const cs1 = COS.mul(SIN), cs3 = c3.mul(s3), cube = (x) => x.mul(x).mul(x);
  const X = new Q(1n, 4n).mul(cube(cs3)).sub(new Q(3n, 4n).mul(cube(cs1)));
  const T = CLASS.spin; let ok = true;
  for (const eps of ['plus', 'minus']) {
    const Re = readersZ(parityState('spin', 0, eps), T, WHICH.site), Ro = readersZ(parityState('spin', 1, eps), T, WHICH.site);
    ok = ok && ceq(getE(Re, '0;7'), C(FZ, fq(X.neg()))) && ceq(getE(Ro, '0;7'), C(FZ, fq(X)));
  }
  void c2; void s2;
  check(`closed form, spin, per site, JOINT: record <000|.|111> even = -i X, odd = +i X, X = (1/4)(cs(3t))^3 - (3/4)(cs(t))^3 = ${X}, both sectors`, ok);
}

out('\n== 3. summary');
for (const p of plants) out(`${p.id}\t${p.statement}\t${p.cls}\tN=${p.N}\t${p.eps}\tasserted ${p.f}\ttrue ${p.t}\tdiff ${p.d}`);
out(bad ? `FAILED: ${bad}` : `all ${plants.length} plants nonzero where planted; P-HW and P-HSW reproduced`);
process.exit(bad ? 1 : 0);

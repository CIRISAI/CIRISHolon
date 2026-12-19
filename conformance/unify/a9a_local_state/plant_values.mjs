// A9a stake 2, mend 4: the values of plants P-HW and P-HSW (section 7), computed exactly from the definitions of
// lean/CIRISHolon/LocalStateDraft.lean at N = 1, at the rational turn (cos t, sin t) = (4/5, 3/5). Not a read of any
// staked statement: it checks the plant table's numbers (a sixth reader disputed P-HSW's) before the freeze.
//
// The object, as in the draft: WalkMode = Fin 3 x Fin 2 (site, spin); walkTravel moves spin 0 one site forward and
// spin 1 one site back; a frame is the travel and then the read; the beat is three frames. For A diagonal with
// entries a = +-1 the read of the occupant is cos t - i a sin t sigma_x on the bit it reads: per walker its own bit
// (readOne), per site the bit of the site it is at after the travel (siteReadOne, three site readers).
// Kept (keptW, keptS): readers start at 0, the whole beat acts, readers traced at the end.
// Fresh (freshBeatW, freshBeatS): one frame with readers at 0, trace, three times.
// The coherence factor of a witness pair (f, g) is R(|f><g|) at (f', g'), f', g' the modes after the beat (the
// travel returns every mode in three frames, so f' = f and g' = g).
// Usage: node plant_values.mjs   (prints each value as an exact fraction; exits 1 if a stated value differs)

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  neg() { return new Q(-this.n, this.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}
const Z = new Q(0n), ONE = new Q(1n);
const C = (re, im = Z) => ({ re, im });
const cadd = (x, y) => C(x.re.add(y.re), x.im.add(y.im));
const cmul = (x, y) => C(x.re.mul(y.re).sub(x.im.mul(y.im)), x.re.mul(y.im).add(x.im.mul(y.re)));
const conj = (x) => C(x.re, x.im.neg());
const CZ = C(Z), C1 = C(ONE);

const COS = new Q(4n, 5n), SIN = new Q(3n, 5n);
const modes = []; for (let s = 0; s < 3; s++) for (let t = 0; t < 2; t++) modes.push([s, t]);
const mi = ([s, t]) => s * 2 + t;
const travel = ([s, t]) => [t === 0 ? (s + 1) % 3 : (s + 2) % 3, t];
const spinSign = ([, t]) => (t === 0 ? 1 : -1);
const aDeg = ([s]) => (s === 0 ? 1 : -1);

// A state: Map key "mode|bits" -> complex amplitude. nb reader bits; which(m) = the bit the occupant at m reads.
function frame(state, a, which) {
  const out = new Map();
  const put = (k, v) => out.set(k, cadd(out.get(k) || CZ, v));
  for (const [k, amp] of state) {
    const [mStr, bStr] = k.split('|');
    const m = travel(modes[+mStr]);
    const b = +bStr; const w = which(m);
    put(`${mi(m)}|${b}`, cmul(amp, C(COS)));
    put(`${mi(m)}|${b ^ (1 << w)}`, cmul(amp, C(Z, a(m) === 1 ? SIN.neg() : SIN))); // -i a sin t
  }
  return out;
}
const start = (m) => new Map([[`${mi(m)}|0`, C1]]);
// R(|f><g|)(f',g') for K = U attach0: sum over reader bits of K|f>(f',b) conj(K|g>(g',b))
function coh(Kf, Kg, fp, gp) {
  let s = CZ;
  for (const [k, v] of Kf) {
    const [mStr, b] = k.split('|');
    if (+mStr !== mi(fp)) continue;
    const w = Kg.get(`${mi(gp)}|${b}`);
    if (w) s = cadd(s, cmul(v, conj(w)));
  }
  return s;
}
function kept(f, g, a, which) {
  let Kf = start(f), Kg = start(g);
  for (let k = 0; k < 3; k++) { Kf = frame(Kf, a, which); Kg = frame(Kg, a, which); }
  return coh(Kf, Kg, f, g);
}
function fresh(f, g, a, which) {
  // R stays |f_k><g_k| times a factor (each frame maps |f><g| to a multiple of |e f><e g| for diagonal A).
  let fac = C1, fk = f, gk = g;
  for (let k = 0; k < 3; k++) {
    const Kf = frame(start(fk), a, which), Kg = frame(start(gk), a, which);
    fk = travel(fk); gk = travel(gk);
    fac = cmul(fac, coh(Kf, Kg, fk, gk));
  }
  return fac;
}
const perWalker = () => 0;          // one bit, the occupant's own
const perSite = ([s]) => s;         // bit s = the reader of site s

let bad = 0;
function show(label, x, want) {
  const ok = x.im.eq(Z) && x.re.eq(want);
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'BAD'} ${label}: ${x.re}${x.im.eq(Z) ? '' : ` + i ${x.im}`}  (stated ${want})`);
}
const sites = (m) => { const v = []; let c = m; for (let k = 0; k < 3; k++) { c = travel(c); v.push(c[0]); } return v.join(','); };

// P-HW: class spin, per walker, N = 1, witness (0,0) against (0,1).
show('P-HW kept, spin, per walker, (0,0) vs (0,1)', kept([0, 0], [0, 1], spinSign, perWalker), new Q(-11753n, 15625n));
show('P-HW fresh, spin, per walker, (0,0) vs (0,1)', fresh([0, 0], [0, 1], spinSign, perWalker), new Q(343n, 15625n));
// P-HSW: the site-degenerate read aDeg, per SITE, N = 1, witness (0,0) against (1,0).
console.log(`branches (0,0) and (1,0) visit sites [${sites([0, 0])}] and [${sites([1, 0])}] after each travel`);
show('P-HSW kept, aDeg, per site, (0,0) vs (1,0)', kept([0, 0], [1, 0], aDeg, perSite), ONE);
show('P-HSW fresh, aDeg, per site, (0,0) vs (1,0)', fresh([0, 0], [1, 0], aDeg, perSite), new Q(4096n, 15625n));
// The same witness per WALKER (one bit read by both branches): the sixth reader's value. Not P-HSW's placement.
show('per-walker contrast: kept, aDeg, (0,0) vs (1,0)', kept([0, 0], [1, 0], aDeg, perWalker), ONE);
show('per-walker contrast: fresh, aDeg, (0,0) vs (1,0)', fresh([0, 0], [1, 0], aDeg, perWalker), new Q(49n, 625n));
process.exit(bad ? 1 : 0);

// A9a stake 2, mend 3: the fifth reader's counterexample (hole 1), computed exactly. Not a read of any staked
// statement of the walk's classes: it computes the site-degenerate class only, which the stake makes a CONTROL
// (joint_siteOnly_blind, siteOnly_kept_fixes_R), and it was run before the freeze (section 10, "seen").
//
// The object, as in lean/CIRISHolon/LocalStateDraft.lean: the walk's cell WalkMode = Fin 3 x Fin 2 (site, spin);
// walkTravel moves spin 0 one site forward and spin 1 one site back, cyclically; a frame is the travel and then the
// read of every occupant; the beat is three frames. The read of occupant i is readOne with A = diagonal(a):
// 1 - (1 - cos t) A^2 (x) 1 - i sin t A (x) sigma_x, which for a = +-1 is cos t - i a sin t sigma_x on its bit.
// Per walker the bit is the occupant's own; per site it is the bit of the site the occupant is at after the travel.
// Readers start at false (0). K = beat * attach0 sends a labelled mode list f to a state of modes and readers.
//
// The reader's claim: for a(site 0, either spin) = +1 and a = -1 at sites 1 and 2, K|f> = |f> (x) |r> with ONE
// reader state r for every f (the modes return after three frames; every occupant is read once at each site), per
// walker and per site, so the readers' record tr(rho) |r><r| is the same for every trace-one state (the JOINT
// statements in their mend-2 "every a" form are false there) and kept R = rho.
//
// Exact arithmetic: complex numbers with BigInt rational parts, at the rational turns (cos, sin) = (4/5, 3/5) and
// (12/13, 5/13). The algebra the claim rests on holds at every turn; pi/12 is checked in floating point beside it.
// Usage: node degenerate_joint.mjs   (prints one line per case and exits 1 if any claim fails)

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
}
// exact complex
const C = (re, im) => ({ re, im });
const cadd = (x, y) => C(x.re.add(y.re), x.im.add(y.im));
const cmul = (x, y) => C(x.re.mul(y.re).sub(x.im.mul(y.im)), x.re.mul(y.im).add(x.im.mul(y.re)));
const ceq = (x, y) => x.re.eq(y.re) && x.im.eq(y.im);
const Z = new Q(0n), ONE = new Q(1n);
// floating complex
const F = { add: (x, y) => [x[0] + y[0], x[1] + y[1]], mul: (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]] };

const modes = []; for (let s = 0; s < 3; s++) for (let t = 0; t < 2; t++) modes.push([s, t]);
const travel = ([s, t]) => [t === 0 ? (s + 1) % 3 : (s + 2) % 3, t];

// one arithmetic: exact or float
function arith(exact, c, s) {
  if (exact) return {
    zero: C(Z, Z), one: C(ONE, Z), add: cadd, mul: cmul, eq: ceq,
    rot: (a) => ({ c: C(c, Z), off: C(Z, a === 1 ? new Q(-s.n, s.d) : s) }), // cos t, -i a sin t
  };
  return {
    zero: [0, 0], one: [1, 0], add: F.add, mul: F.mul,
    eq: (x, y) => Math.abs(x[0] - y[0]) < 1e-12 && Math.abs(x[1] - y[1]) < 1e-12,
    rot: (a) => ({ c: [c, 0], off: [0, -a * s] }),
  };
}

// The reader state after the beat for the labelled list f; also the final modes.
// nb = number of reader bits: N per walker, 3 per site. which(i, m) = the bit occupant i at mode m reads.
function beatOn(A, a, f, nb, which) {
  let cur = f.map((m) => m.slice());
  let vec = new Array(1 << nb).fill(A.zero); vec[0] = A.one;
  for (let k = 0; k < 3; k++) {
    cur = cur.map(travel);
    for (let i = 0; i < cur.length; i++) {
      const bit = which(i, cur[i]);
      const r = A.rot(a(cur[i]));
      const out = new Array(1 << nb).fill(A.zero);
      for (let x = 0; x < (1 << nb); x++) {
        out[x] = A.add(out[x], A.mul(r.c, vec[x]));
        const y = x ^ (1 << bit);
        out[y] = A.add(out[y], A.mul(r.off, vec[x]));
      }
      vec = out;
    }
  }
  return { modes: cur, vec };
}

function lists(N) {
  if (N === 0) return [[]];
  const out = [];
  for (const rest of lists(N - 1)) for (const m of modes) out.push([m, ...rest]);
  return out;
}

const aDeg = ([s]) => (s === 0 ? 1 : -1); // the reader's a: +1 at site 0, -1 at sites 1 and 2, both spins
const aSpin = ([, t]) => (t === 0 ? 1 : -1); // the spin sign, for contrast (not the degenerate class)

let bad = 0;
const turns = [
  ["exact (4/5, 3/5)", true, new Q(4n, 5n), new Q(3n, 5n)],
  ["exact (12/13, 5/13)", true, new Q(12n, 13n), new Q(5n, 13n)],
  ["float pi/12", false, Math.cos(Math.PI / 12), Math.sin(Math.PI / 12)],
];
for (const [tname, exact, c, s] of turns) {
  const A = arith(exact, c, s);
  for (const N of [1, 2, 3]) {
    for (const [place, nb, which] of [["perWalker", N, (i) => i], ["perSite", 3, (i, m) => m[0]]]) {
      for (const [aname, a] of [["site-degenerate a", aDeg], ["spin sign (contrast)", aSpin]]) {
        let ref = null, sameReader = true, modesBack = true;
        for (const f of lists(N)) {
          const { modes: g, vec } = beatOn(A, a, f, nb, which);
          if (g.some((m, i) => m[0] !== f[i][0] || m[1] !== f[i][1])) modesBack = false;
          if (ref === null) ref = vec;
          else if (vec.some((v, x) => !A.eq(v, ref[x]))) sameReader = false;
        }
        const claim = aname.startsWith("site") ? sameReader && modesBack : null;
        if (claim === false) bad++;
        console.log(`${tname}  N=${N}  ${place.padEnd(9)}  ${aname.padEnd(21)}  modes return: ${modesBack}  ` +
          `one reader state for every f: ${sameReader}` + (claim === null ? "" : `  claim ${claim ? "HOLDS" : "FAILS"}`));
      }
    }
  }
}
console.log(bad ? `FAILED: ${bad} case(s)` : "the site-degenerate claim HOLDS in every case: K|f> = |f> (x) |r>, r the same for every f");
process.exit(bad ? 1 : 0);

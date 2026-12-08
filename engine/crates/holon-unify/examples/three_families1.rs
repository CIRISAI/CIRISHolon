//! THREE-FAMILIES-1: the instrument of `conformance/unify/THREE_FAMILIES1_STAKE.md` (frozen 2026-12-06) as amended by
//! `THREE_FAMILIES1_AMEND1.md`: where `three_families_prefreeze/STAKE_PASS3.md` differs from the stake, the pass governs
//! (overall table NOT READ, F, S, Q, P, T, U, N with S = L-FAMILY; arm M defined and not run, printed M-OWED; LS3
//! reported beside L's branch). No bar, gate or plant changed. Every `AMBIGUOUS` point below is ruled as implemented in
//! `conformance/unify/THREE_FAMILIES1_RULINGS.md`.
//!
//! Run from `engine/`:
//!
//! ```text
//! cargo run --release -p holon-unify --example three_families1 -- gates
//! cargo run --release -p holon-unify --example three_families1 -- gates --plant NAME
//! cargo run --release -p holon-unify --example three_families1 -- read
//! ```
//!
//! `--out DIR` sets the output directory (default `../conformance/unify/three_families1/`).
//!
//! - `gates` runs every clean gate (G0 instrument checks, GL1, GL2, GA1, GA2, GA3, GA-L, GA4, GC1, GC2, GB1, GB2) and
//!   every plant. It writes `GATES.txt` and `B_VALUES.txt`, and the fingerprinted marker `GATES.marker` only when G0
//!   and every gate of arms L and A are green and every plant turns its gate red. The marker records the state of the
//!   gates of arms C and B (the stake: their failure blocks only their own outcome). Exit 0 iff the marker is written.
//! - `gates --plant NAME` runs one plant; exit 0 iff it turns its gate red.
//! - `read` refuses without a marker whose fingerprints match this source file, `GATES.txt` and `B_VALUES.txt`. It
//!   prints every staked statement (LS1, LS2, LS3, AS1, AS2, CS1, CS2, CS3, BS1), exactly one branch per arm, and the
//!   overall outcome by the stake's table, and writes them to `READ.txt`.
//!
//! Arithmetic. Arms L, A and C are exact: rationals are checked `i128` (an overflow stops the run with a message that
//! names it; nothing wraps), over the fields `Q(sqrt 3)(i)` and `Q(c)(i)` with `c^4 + c^2 - 1 = 0` (`c = cos theta`,
//! `sin theta = c^2`, NODES.md finding 3). LS2 is exact in `Q(sqrt 2)` through `holon_closure::held_charge`. Arm B is
//! f64 (CELL1's correlation-matrix instrument, `holon_unify::cell`). The frame is NODES.md finding 1's closed form in the
//! full angles, `F(a,b,c) = C_aC_bC_c - i[C_bC_c S_a s_a + C_c S_b s_b + S_c s_c]`; G0 checks it exactly against the
//! product of the five sub-step rotations and in f64 against `walk3::frame_matrix`, `walk3::beat_p_s` and
//! `held_reads::beat`.
//!
//! Threads: none of this file's own. LS2's held list is `held_charge::held_list(32, Plant::None, 1)` (pinned code); its
//! survey runs through `held_reads::par_map` with `threads = 1`, which is one scoped worker thread and no parallelism.
//! Deterministic; std only plus the crate's dev-dependency `holon-closure`.

use holon_closure::held_charge as hc;
use holon_closure::held_reads as hr;
use holon_closure::walk3;
use holon_unify::cell::{chain_len, chain_segment_entropy, fourier_points, walk_quat};
use holon_unify::generations::{exact_group, signed_perms, Elem, Step};
use std::cell::OnceCell;
use std::path::{Path, PathBuf};

const SRC: &str = include_str!("three_families1.rs");

fn fnv(b: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for x in b {
        h ^= *x as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

// =====================================================================================================================
// exact numbers: checked i128 rationals, two number fields, complex entries, 2x2 matrices
// =====================================================================================================================

fn gcd(a: i128, b: i128) -> i128 {
    let (mut a, mut b) = (a.abs(), b.abs());
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}
fn cmul(a: i128, b: i128) -> i128 {
    a.checked_mul(b).expect("OVERFLOW: an i128 product of the exact arithmetic left the range; the instrument stops (no wrap)")
}
fn cadd(a: i128, b: i128) -> i128 {
    a.checked_add(b).expect("OVERFLOW: an i128 sum of the exact arithmetic left the range; the instrument stops (no wrap)")
}

/// A rational in lowest terms, positive denominator: equality is equality.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct Q {
    n: i128,
    d: i128,
}

impl Q {
    const Z: Q = Q { n: 0, d: 1 };
    const ONE: Q = Q { n: 1, d: 1 };
    fn new(n: i128, d: i128) -> Q {
        assert!(d != 0, "rational with a zero denominator");
        if n == 0 {
            return Q::Z;
        }
        let g = gcd(n, d);
        let (mut n, mut d) = (n / g, d / g);
        if d < 0 {
            n = -n;
            d = -d;
        }
        Q { n, d }
    }
    fn int(n: i128) -> Q {
        Q { n, d: 1 }
    }
    fn is_zero(self) -> bool {
        self.n == 0
    }
    fn add(self, o: Q) -> Q {
        if self.n == 0 {
            return o;
        }
        if o.n == 0 {
            return self;
        }
        let g = gcd(self.d, o.d);
        let a = cmul(self.n, o.d / g);
        let b = cmul(o.n, self.d / g);
        Q::new(cadd(a, b), cmul(self.d, o.d / g))
    }
    fn neg(self) -> Q {
        Q { n: -self.n, d: self.d }
    }
    fn sub(self, o: Q) -> Q {
        self.add(o.neg())
    }
    fn mul(self, o: Q) -> Q {
        if self.n == 0 || o.n == 0 {
            return Q::Z;
        }
        let g1 = gcd(self.n, o.d);
        let g2 = gcd(o.n, self.d);
        Q::new(cmul(self.n / g1, o.n / g2), cmul(self.d / g2, o.d / g1))
    }
    fn inv(self) -> Q {
        assert!(self.n != 0, "inverse of a zero rational");
        Q::new(self.d, self.n)
    }
    fn f(self) -> f64 {
        self.n as f64 / self.d as f64
    }
}

/// The real number fields: `S3 = Q(x)`, `x^2 = 3`; `G = Q(x)`, `x^4 + x^2 - 1 = 0` (`x = cos theta` of the golden nodes).
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Fld {
    S3,
    G,
}

impl Fld {
    fn deg(self) -> usize {
        match self {
            Fld::S3 => 2,
            Fld::G => 4,
        }
    }
    /// `m_0 .. m_{n-1}` of the monic minimal polynomial `x^n + m_{n-1} x^{n-1} + ... + m_0`.
    fn low(self) -> [i128; 4] {
        match self {
            Fld::S3 => [-3, 0, 0, 0],
            Fld::G => [-1, 0, 1, 0],
        }
    }
    fn xval(self) -> f64 {
        match self {
            Fld::S3 => 3f64.sqrt(),
            Fld::G => ((5f64.sqrt() - 1.0) / 2.0).sqrt(),
        }
    }
}

/// An element `sum c_j x^j` of a real field (coefficients above the degree are zero).
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct K {
    f: Fld,
    c: [Q; 4],
}

impl K {
    fn zero(f: Fld) -> K {
        K { f, c: [Q::Z; 4] }
    }
    fn q(f: Fld, q: Q) -> K {
        let mut c = [Q::Z; 4];
        c[0] = q;
        K { f, c }
    }
    fn int(f: Fld, n: i128) -> K {
        K::q(f, Q::int(n))
    }
    fn x(f: Fld) -> K {
        let mut c = [Q::Z; 4];
        c[1] = Q::ONE;
        K { f, c }
    }
    fn add(self, o: K) -> K {
        assert!(self.f == o.f, "field mismatch");
        let mut c = [Q::Z; 4];
        for j in 0..4 {
            c[j] = self.c[j].add(o.c[j]);
        }
        K { f: self.f, c }
    }
    fn neg(self) -> K {
        let mut c = self.c;
        for v in c.iter_mut() {
            *v = v.neg();
        }
        K { f: self.f, c }
    }
    fn sub(self, o: K) -> K {
        self.add(o.neg())
    }
    fn mul(self, o: K) -> K {
        assert!(self.f == o.f, "field mismatch");
        let n = self.f.deg();
        let mut p = [Q::Z; 8];
        for i in 0..n {
            if self.c[i].is_zero() {
                continue;
            }
            for j in 0..n {
                if o.c[j].is_zero() {
                    continue;
                }
                p[i + j] = p[i + j].add(self.c[i].mul(o.c[j]));
            }
        }
        let low = self.f.low();
        for k in (n..=2 * n - 2).rev() {
            let ck = p[k];
            if ck.is_zero() {
                continue;
            }
            p[k] = Q::Z;
            for j in 0..n {
                if low[j] != 0 {
                    p[k - n + j] = p[k - n + j].sub(ck.mul(Q::int(low[j])));
                }
            }
        }
        let mut c = [Q::Z; 4];
        c[..n].copy_from_slice(&p[..n]);
        K { f: self.f, c }
    }
    fn mulq(self, q: Q) -> K {
        let mut c = self.c;
        for v in c.iter_mut() {
            *v = v.mul(q);
        }
        K { f: self.f, c }
    }
    fn is_zero(self) -> bool {
        self.c.iter().all(|v| v.is_zero())
    }
    fn is_rational(self) -> bool {
        self.c[1..].iter().all(|v| v.is_zero())
    }
    fn val(self) -> f64 {
        let x = self.f.xval();
        let (mut s, mut p) = (0.0f64, 1.0f64);
        for j in 0..self.f.deg() {
            s += self.c[j].f() * p;
            p *= x;
        }
        s
    }
}

/// `a + b i`, `a, b` in a real field.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct C {
    a: K,
    b: K,
}

impl C {
    fn zero(f: Fld) -> C {
        C { a: K::zero(f), b: K::zero(f) }
    }
    fn re(a: K) -> C {
        C { a, b: K::zero(a.f) }
    }
    fn int(f: Fld, n: i128) -> C {
        C::re(K::int(f, n))
    }
    fn i(f: Fld) -> C {
        C { a: K::zero(f), b: K::int(f, 1) }
    }
    fn add(self, o: C) -> C {
        C { a: self.a.add(o.a), b: self.b.add(o.b) }
    }
    fn neg(self) -> C {
        C { a: self.a.neg(), b: self.b.neg() }
    }
    fn mul(self, o: C) -> C {
        C { a: self.a.mul(o.a).sub(self.b.mul(o.b)), b: self.a.mul(o.b).add(self.b.mul(o.a)) }
    }
    fn mulk(self, k: K) -> C {
        C { a: self.a.mul(k), b: self.b.mul(k) }
    }
    fn conj(self) -> C {
        C { a: self.a, b: self.b.neg() }
    }
    fn is_zero(self) -> bool {
        self.a.is_zero() && self.b.is_zero()
    }
    fn fld(self) -> Fld {
        self.a.f
    }
    fn val(self) -> (f64, f64) {
        (self.a.val(), self.b.val())
    }
    /// The inverse of a nonzero Gaussian rational (both parts rational).
    fn inv_gauss(self) -> C {
        assert!(self.a.is_rational() && self.b.is_rational(), "inv_gauss: the entry is not a Gaussian rational");
        let (x, y) = (self.a.c[0], self.b.c[0]);
        let n = x.mul(x).add(y.mul(y)).inv();
        let f = self.fld();
        C { a: K::q(f, x.mul(n)), b: K::q(f, y.neg().mul(n)) }
    }
}

/// A 2x2 matrix, row major.
type M = [C; 4];

fn m_id(f: Fld) -> M {
    [C::int(f, 1), C::zero(f), C::zero(f), C::int(f, 1)]
}
fn m_mul(a: &M, b: &M) -> M {
    [
        a[0].mul(b[0]).add(a[1].mul(b[2])),
        a[0].mul(b[1]).add(a[1].mul(b[3])),
        a[2].mul(b[0]).add(a[3].mul(b[2])),
        a[2].mul(b[1]).add(a[3].mul(b[3])),
    ]
}
fn m_add(a: &M, b: &M) -> M {
    [a[0].add(b[0]), a[1].add(b[1]), a[2].add(b[2]), a[3].add(b[3])]
}
fn m_neg(a: &M) -> M {
    [a[0].neg(), a[1].neg(), a[2].neg(), a[3].neg()]
}
fn m_sub(a: &M, b: &M) -> M {
    m_add(a, &m_neg(b))
}
fn m_dag(a: &M) -> M {
    [a[0].conj(), a[2].conj(), a[1].conj(), a[3].conj()]
}
fn m_scale(a: &M, x: C) -> M {
    [a[0].mul(x), a[1].mul(x), a[2].mul(x), a[3].mul(x)]
}
fn m_scalek(a: &M, k: K) -> M {
    [a[0].mulk(k), a[1].mulk(k), a[2].mulk(k), a[3].mulk(k)]
}
fn m_tr(a: &M) -> C {
    a[0].add(a[3])
}
fn m_is_scalar(a: &M) -> Option<C> {
    if a[1].is_zero() && a[2].is_zero() && a[0] == a[3] {
        Some(a[0])
    } else {
        None
    }
}
fn sigma(f: Fld, ax: usize) -> M {
    let (o, z, i) = (C::int(f, 1), C::zero(f), C::i(f));
    match ax {
        0 => [z, o, o, z],
        1 => [z, i.neg(), i, z],
        _ => [o, z, z, o.neg()],
    }
}
/// `s0 - i v.sigma`.
fn su2(s0: K, v: [K; 3]) -> M {
    [C { a: s0, b: v[2].neg() }, C { a: v[1].neg(), b: v[0].neg() }, C { a: v[1], b: v[0].neg() }, C { a: s0, b: v[2] }]
}
/// `cos - i sin sigma_ax` from `(cos, sin)`.
fn rotm(f: Fld, ax: usize, cs: (K, K)) -> M {
    let mut v = [K::zero(f); 3];
    v[ax] = cs.1;
    su2(cs.0, v)
}
/// Colour's constant spin rotation `V = (1 - i(s1 + s2 + s3))/2` (stake, Definitions).
fn vmat(f: Fld) -> M {
    let s = m_add(&m_add(&sigma(f, 0), &sigma(f, 1)), &sigma(f, 2));
    let m = m_sub(&m_id(f), &m_scale(&s, C::i(f)));
    m_scalek(&m, K::q(f, Q::new(1, 2)))
}
/// The projective representative with first nonzero entry 1 (entries must be Gaussian rationals).
fn normalize(a: &M) -> M {
    let idx = (0..4).find(|&i| !a[i].is_zero()).expect("normalize: zero matrix");
    let inv = a[idx].inv_gauss();
    m_scale(a, inv)
}
fn fmt_m(a: &M) -> String {
    let e: Vec<String> = a.iter().map(|x| { let (r, i) = x.val(); format!("{:+.4}{:+.4}i", r, i) }).collect();
    format!("[{} {}; {} {}]", e[0], e[1], e[2], e[3])
}

// =====================================================================================================================
// momenta (cos and sin of the full angles), the frame, the beat, the dynamics
// =====================================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct Pt {
    c: [K; 3],
    s: [K; 3],
}

/// Half-angle cos and sin per axis.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
struct Hp {
    c: [K; 3],
    s: [K; 3],
}

fn dbl(c: K, s: K) -> (K, K) {
    (c.mul(c).sub(s.mul(s)), c.mul(s).mulq(Q::int(2)))
}
fn trip(c: K, s: K) -> (K, K) {
    (c.mul(c).mul(c).mulq(Q::int(4)).sub(c.mulq(Q::int(3))), s.mulq(Q::int(3)).sub(s.mul(s).mul(s).mulq(Q::int(4))))
}
fn full(h: &Hp) -> Pt {
    let mut p = Pt { c: h.c, s: h.s };
    for a in 0..3 {
        let (c, s) = dbl(h.c[a], h.s[a]);
        p.c[a] = c;
        p.s[a] = s;
    }
    p
}
/// The point `3k` from the half angles of `k`.
fn triple_full(h: &Hp) -> Pt {
    let mut p = full(h);
    for a in 0..3 {
        let (c, s) = trip(p.c[a], p.s[a]);
        p.c[a] = c;
        p.s[a] = s;
    }
    p
}

/// `rho(k0, k1, k2) = (k2, k0, k1)` (stake, Definitions).
fn rho(p: &Pt) -> Pt {
    Pt { c: [p.c[2], p.c[0], p.c[1]], s: [p.s[2], p.s[0], p.s[1]] }
}

fn r3h(f: Fld) -> K {
    assert!(f == Fld::S3, "sqrt 3 is needed and is not in this field");
    K::x(f).mulq(Q::new(1, 2))
}
/// `cos(m pi / 6)`.
fn cos6(f: Fld, m: i64) -> K {
    let half = Q::new(1, 2);
    match m.rem_euclid(12) {
        0 => K::int(f, 1),
        1 | 11 => r3h(f),
        2 | 10 => K::q(f, half),
        3 | 9 => K::zero(f),
        4 | 8 => K::q(f, half.neg()),
        5 | 7 => r3h(f).neg(),
        _ => K::int(f, -1),
    }
}
/// `(cos, sin)(m pi / 6)`.
fn cs6(f: Fld, m: i64) -> (K, K) {
    (cos6(f, m), cos6(f, m - 3))
}

/// The affine map of an element on momenta (GENERATIONS1's convention, extended): `k'_j = sign_j k_{perm[j]} + n_j t pi/3`,
/// `t` the dynamics' translation scale (3 for the designed beat read at `kappa = 3k`).
fn transform(p: &Pt, perm: [usize; 3], sign: [i64; 3], n: [i64; 3], tscale: i64) -> Pt {
    let f = p.c[0].f;
    let mut out = *p;
    for j in 0..3 {
        let c0 = p.c[perm[j]];
        let s0 = if sign[j] > 0 { p.s[perm[j]] } else { p.s[perm[j]].neg() };
        let m = (n[j] * tscale).rem_euclid(6);
        if m == 0 {
            out.c[j] = c0;
            out.s[j] = s0;
            continue;
        }
        let (ct, st) = cs6(f, 2 * m);
        out.c[j] = c0.mul(ct).sub(s0.mul(st));
        out.s[j] = s0.mul(ct).add(c0.mul(st));
    }
    out
}
fn inv_perm(perm: [usize; 3], sign: [i64; 3]) -> ([usize; 3], [i64; 3]) {
    let (mut ip, mut is) = ([0usize; 3], [1i64; 3]);
    for j in 0..3 {
        ip[perm[j]] = j;
        is[perm[j]] = sign[j];
    }
    (ip, is)
}
/// Half angles shifted by `n pi / 6` (a full-angle shift of `n pi / 3`).
fn htrans(h: &Hp, n: [i64; 3]) -> Hp {
    let f = h.c[0].f;
    let mut o = *h;
    for j in 0..3 {
        let (ct, st) = cs6(f, n[j]);
        o.c[j] = h.c[j].mul(ct).sub(h.s[j].mul(st));
        o.s[j] = h.s[j].mul(ct).add(h.c[j].mul(st));
    }
    o
}

/// `walk3::beat_p_s`'s factors in its order: `P_s = F(ORD[s]) F(ORD[s+1]) F(ORD[s+2])`; `P_0` is walk3's beat
/// (`F(3,1,2) F(2,3,1) F(1,2,3)`, 0-based axes). `F_first(s) = F(ORD[s])` is the leftmost factor.
const ORD: [[usize; 3]; 3] = [[2, 0, 1], [1, 2, 0], [0, 1, 2]];

/// The frame `F(a,b,c) = A_a B_b C_c B_b A_a` in NODES.md finding 1's closed form.
fn frame_cf(p: &Pt, o: [usize; 3]) -> M {
    let (a, b, c) = (o[0], o[1], o[2]);
    let f = p.c[0].f;
    let mut v = [K::zero(f); 3];
    v[a] = p.c[b].mul(p.c[c]).mul(p.s[a]);
    v[b] = p.c[c].mul(p.s[b]);
    v[c] = p.s[c];
    su2(p.c[a].mul(p.c[b]).mul(p.c[c]), v)
}
/// The same frame as the product of its five sub-step rotations (half angles), for G0.
fn frame_prod(h: &Hp, o: [usize; 3]) -> M {
    let f = h.c[0].f;
    let (a, b, c) = (o[0], o[1], o[2]);
    let ra = rotm(f, a, (h.c[a], h.s[a]));
    let rb = rotm(f, b, (h.c[b], h.s[b]));
    let rc = rotm(f, c, dbl(h.c[c], h.s[c]));
    m_mul(&ra, &m_mul(&rb, &m_mul(&rc, &m_mul(&rb, &ra))))
}
fn beat(p: &Pt, s: usize) -> M {
    let f0 = frame_cf(p, ORD[s % 3]);
    let f1 = frame_cf(p, ORD[(s + 1) % 3]);
    let f2 = frame_cf(p, ORD[(s + 2) % 3]);
    m_mul(&f0, &m_mul(&f1, &f2))
}

/// The dynamics the finder reads.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Dy {
    /// The single frame `F(0,1,2)` (GENERATIONS1's `Split([0,1,2])`), one start.
    Frame,
    /// GENERATIONS1's symmetric Cayley step, one start.
    Cayley,
    /// The record's beat on the three-start carrier.
    Beat,
    /// A2. AMBIGUOUS: "the nine-frame products in which beat j starts on frame j" is read as
    /// `B_s = P_{s+2} P_{s+1} P_s` (beat `j` in time is `P_{s+j}`); the other reading (`P_s` three times) is the beat
    /// cubed, whose exact group contains the beat's.
    BeatOfBeats,
    /// The designed beat `U(3k)` on the three-start carrier, evaluated at test points `kappa = 3k`; a translation of `k`
    /// by `n pi/3` is a translation of `kappa` by `n pi`.
    Beat3k,
}

impl Dy {
    fn ns(self) -> usize {
        match self {
            Dy::Frame | Dy::Cayley => 1,
            _ => 3,
        }
    }
    fn tscale(self) -> i64 {
        if self == Dy::Beat3k {
            3
        } else {
            1
        }
    }
    fn name(self) -> &'static str {
        match self {
            Dy::Frame => "single frame",
            Dy::Cayley => "symmetric Cayley step",
            Dy::Beat => "record beat, three starts",
            Dy::BeatOfBeats => "beat of beats, three starts",
            Dy::Beat3k => "designed beat U(3k), three starts",
        }
    }
}

/// `(u, nrm)` with the step `U = u / nrm` and `u u^dagger = nrm^2`.
fn dyn_eval(d: Dy, s: usize, p: &Pt) -> (M, K) {
    let f = p.c[0].f;
    match d {
        Dy::Frame => (frame_cf(p, [0, 1, 2]), K::int(f, 1)),
        Dy::Cayley => {
            // U = (1 - i h.s/2)/(1 + i h.s/2) = ((1 - |h|^2/4) - i h.s)/(1 + |h|^2/4), h = (sin q_a)
            let hh = p.s[0].mul(p.s[0]).add(p.s[1].mul(p.s[1])).add(p.s[2].mul(p.s[2])).mulq(Q::new(1, 4));
            let one = K::int(f, 1);
            (su2(one.sub(hh), p.s), one.add(hh))
        }
        Dy::Beat | Dy::Beat3k => (beat(p, s), K::int(f, 1)),
        Dy::BeatOfBeats => {
            let b0 = beat(p, s);
            let b1 = beat(p, s + 1);
            let b2 = beat(p, s + 2);
            (m_mul(&b2, &m_mul(&b1, &b0)), K::int(f, 1))
        }
    }
}

// =====================================================================================================================
// elements: the constant class, the local class (frame depth one), words, the finder
// =====================================================================================================================

/// The `k`-dependent factor of an element's spin map: `W_s(k) = w0 G_s(k)`.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Gk {
    One,
    /// `F(ORD[s])^(+-1)`, the leftmost frame of `P_s`.
    First(i8),
    /// `F(ORD[s+1])^(+-1)`.
    Mid(i8),
    /// `F(ORD[s+2])^(+-1)`, the rightmost frame of `P_s`.
    Last(i8),
    /// `U_s(k)^(+-1)` itself (only to write `D` and `D^-1` in words).
    Dyn(i8),
}

/// AMBIGUOUS (the local class, F1): "W_s(k) may be at most one frame times a constant rotation" is read as
/// `W = w0 G`, `G` one of the identity and the three frames of `P_s` at the source momentum, each to the power +-1,
/// the constant on the left (L's `V F_first^-1` is of this form; so is `L^-1`, `V^-1 F_last`).
const GOPTS_LOCAL: [Gk; 7] = [Gk::One, Gk::First(1), Gk::First(-1), Gk::Mid(1), Gk::Mid(-1), Gk::Last(1), Gk::Last(-1)];

/// `(s, k, psi) -> (s + j, P k + t, W_s(k) psi)`; `eta`, `tau` say how it intertwines the dynamics
/// (`U_{s+j}(Pk + t) = eta W U_s(k)^tau W^-1`); `reg` is a register permutation (GA3).
#[derive(Clone, Copy, Debug)]
struct El {
    j: usize,
    perm: [usize; 3],
    sign: [i64; 3],
    n: [i64; 3],
    eta: i64,
    tau: i64,
    w0: M,
    g: Gk,
    reg: usize,
}

const ID3: [usize; 3] = [0, 1, 2];
const RHO: [usize; 3] = [2, 0, 1];
const PLUS: [i64; 3] = [1, 1, 1];
const N0: [i64; 3] = [0, 0, 0];

fn el(j: usize, perm: [usize; 3], sign: [i64; 3], n: [i64; 3], w0: M, g: Gk) -> El {
    El { j, perm, sign, n, eta: 1, tau: 1, w0, g, reg: 0 }
}
/// `K`: `(s, k) -> (s - 1, rho k)`, `W = V`.
fn el_k(v: &M) -> El {
    el(2, RHO, PLUS, N0, *v, Gk::One)
}
/// `L`: `(s, k) -> (s, rho k)`, `W = V F_first(s, k)^-1` (with `g = First(-1)`).
fn el_l(v: &M, g: Gk) -> El {
    el(0, RHO, PLUS, N0, *v, g)
}
/// `T`: `(s, k) -> (s + 1, k)`, `W = F_first(s, k)^-1` (with `g = First(-1)`).
fn el_t(f: Fld, g: Gk) -> El {
    el(1, ID3, PLUS, N0, m_id(f), g)
}
fn el_d(f: Fld, x: i8) -> El {
    el(0, ID3, PLUS, N0, m_id(f), Gk::Dyn(x))
}
fn ident(f: Fld) -> El {
    el(0, ID3, PLUS, N0, m_id(f), Gk::One)
}

fn pw(m: M, x: i8) -> M {
    if x > 0 {
        m
    } else {
        m_dag(&m)
    }
}
fn gmat(g: Gk, d: Dy, s: usize, p: &Pt) -> M {
    match g {
        Gk::One => m_id(p.c[0].f),
        Gk::First(x) => pw(frame_cf(p, ORD[s % 3]), x),
        Gk::Mid(x) => pw(frame_cf(p, ORD[(s + 1) % 3]), x),
        Gk::Last(x) => pw(frame_cf(p, ORD[(s + 2) % 3]), x),
        Gk::Dyn(x) => {
            let (u, nrm) = dyn_eval(d, s, p);
            assert!(nrm == K::int(p.c[0].f, 1), "a Dyn element needs a unitary step");
            pw(u, x)
        }
    }
}
fn apply_fwd(e: &El, d: Dy, s: usize, p: &Pt) -> (usize, Pt, M) {
    let ns = d.ns();
    let s2 = (s + e.j) % ns;
    let p2 = transform(p, e.perm, e.sign, e.n, d.tscale());
    (s2, p2, m_mul(&e.w0, &gmat(e.g, d, s, p)))
}
fn apply_inv(e: &El, d: Dy, s2: usize, p2: &Pt) -> (usize, Pt, M) {
    let ns = d.ns();
    let s = (s2 + ns - e.j % ns) % ns;
    let q = transform(p2, ID3, PLUS, [-e.n[0], -e.n[1], -e.n[2]], d.tscale());
    let (ip, is) = inv_perm(e.perm, e.sign);
    let p = transform(&q, ip, is, N0, d.tscale());
    (s, p, m_dag(&m_mul(&e.w0, &gmat(e.g, d, s, &p))))
}
/// A word `[(e_1, inv_1), ..., (e_m, inv_m)]` is `e_1 o ... o e_m` (the rightmost acts first).
fn eval_word(w: &[(El, bool)], d: Dy, s: usize, p: &Pt) -> (usize, Pt, M) {
    let (mut st, mut pt, mut acc) = (s, *p, m_id(p.c[0].f));
    for (e, inv) in w.iter().rev() {
        let (s2, p2, we) = if *inv { apply_inv(e, d, st, &pt) } else { apply_fwd(e, d, st, &pt) };
        acc = m_mul(&we, &acc);
        st = s2;
        pt = p2;
    }
    (st, pt, acc)
}
/// Words equal exactly (`Some(1)`) or exactly up to one global sign (`Some(-1)`) at every sample, else `None`.
fn rel_exact(a: &[(El, bool)], b: &[(El, bool)], d: Dy, smp: &[(usize, Pt)]) -> Option<i64> {
    let (mut plus, mut minus) = (true, true);
    for (s, p) in smp {
        let (sa, pa, wa) = eval_word(a, d, *s, p);
        let (sb, pb, wb) = eval_word(b, d, *s, p);
        if sa != sb || pa != pb {
            return None;
        }
        if wa != wb {
            plus = false;
        }
        if wa != m_neg(&wb) {
            minus = false;
        }
        if !plus && !minus {
            return None;
        }
    }
    if plus {
        Some(1)
    } else if minus {
        Some(-1)
    } else {
        None
    }
}
/// Words equal up to one global scalar at every sample (for spin factors known only up to a scalar). For unitary
/// spin parts a common scalar is a sign: this is "up to sign".
fn rel_proj(a: &[(El, bool)], b: &[(El, bool)], d: Dy, smp: &[(usize, Pt)]) -> bool {
    let mut r: Option<(C, C)> = None;
    let mut e0 = 0usize;
    for (s, p) in smp {
        let (sa, pa, wa) = eval_word(a, d, *s, p);
        let (sb, pb, wb) = eval_word(b, d, *s, p);
        if sa != sb || pa != pb {
            return false;
        }
        if r.is_none() {
            e0 = match (0..4).find(|&e| !wb[e].is_zero()) {
                Some(e) => e,
                None => return false,
            };
            if wa[e0].is_zero() {
                return false;
            }
            r = Some((wa[e0], wb[e0]));
        }
        let (ra, rb) = r.unwrap();
        for e in 0..4 {
            if wa[e].mul(rb) != wb[e].mul(ra) {
                return false;
            }
        }
    }
    let _ = e0;
    true
}

/// Exactness of an element at the points, every start: `nrm_1 u_{s+j}(Pk+t) W = eta nrm_2 W u_s(k)^(tau)`.
fn is_exact_el(e: &El, d: Dy, pts: &[Pt]) -> bool {
    let ns = d.ns();
    for p in pts {
        let f = p.c[0].f;
        for s in 0..ns {
            let (s2, p2, w) = apply_fwd(e, d, s, p);
            let (u2, n2) = dyn_eval(d, s2, &p2);
            let (u1, n1) = dyn_eval(d, s, p);
            let u1t = if e.tau > 0 { u1 } else { m_dag(&u1) };
            let lhs = m_scalek(&m_mul(&u2, &w), n1);
            let rhs = m_scalek(&m_mul(&w, &u1t), n2.mul(K::int(f, e.eta as i128)));
            if lhs != rhs {
                return false;
            }
        }
    }
    true
}

/// The spin rotations of the constant class: the 24 projective classes of the binary octahedral group (spin covers of
/// the 24 rotations among the signed permutations), generated by `1 - i s3` (a quarter turn) and `1 - i(s1+s2+s3)`.
/// AMBIGUOUS (F1's default class, "a constant W solved exactly"): W is searched exactly over these 24 classes, not
/// solved by linear algebra. An exact element whose spin rotation is not a cube rotation would be missed; GA1 checks
/// the search against GENERATIONS1's own solver on the single frame (64) and the Cayley step (384).
fn spin_table(f: Fld) -> Vec<M> {
    let g1 = m_sub(&m_id(f), &m_scale(&sigma(f, 2), C::i(f)));
    let s = m_add(&m_add(&sigma(f, 0), &sigma(f, 1)), &sigma(f, 2));
    let g2 = m_sub(&m_id(f), &m_scale(&s, C::i(f)));
    let mut out = vec![m_id(f)];
    let mut k = 0;
    while k < out.len() {
        for g in [g1, g2] {
            let c = normalize(&m_mul(&g, &out[k]));
            if !out.iter().any(|x| *x == c) {
                out.push(c);
            }
        }
        k += 1;
        assert!(out.len() <= 200, "spin table did not close");
    }
    out
}

/// A survivor of the scalar stage: point part, translation, start shift and `eta` that keep the half-trace.
#[derive(Clone, Copy, Debug)]
struct Surv {
    perm: [usize; 3],
    sign: [i64; 3],
    n: [i64; 3],
    j: usize,
    eta: i64,
}

/// Scalar stage of the finder: every signed permutation (48), translation in `(pi/3) Z^3 / 2 pi` (216), start shift and
/// `eta`, kept when `nrm_1 tr u_{s+j}(Pk+t) = eta nrm_2 tr u_s(k)` at every point and start (conjugation and inversion
/// keep the half-trace of an SU(2) step).
fn survivors(d: Dy, pts: &[Pt]) -> Vec<Surv> {
    let ns = d.ns();
    let f = pts[0].c[0].f;
    let base: Vec<Vec<(C, K)>> =
        pts.iter().map(|p| (0..ns).map(|s| { let (u, nr) = dyn_eval(d, s, p); (m_tr(&u), nr) }).collect()).collect();
    let mut out = Vec::new();
    for (perm, sign) in signed_perms() {
        for nidx in 0..216usize {
            let n = [(nidx / 36) as i64, ((nidx / 6) % 6) as i64, (nidx % 6) as i64];
            let mut cache: Vec<Option<Vec<(C, K)>>> = vec![None; pts.len()];
            for j in 0..ns {
                for eta in [1i64, -1] {
                    let mut ok = true;
                    'pts: for (pi, p) in pts.iter().enumerate() {
                        if cache[pi].is_none() {
                            let p2 = transform(p, perm, sign, n, d.tscale());
                            cache[pi] = Some((0..ns).map(|s2| { let (u, nr) = dyn_eval(d, s2, &p2); (m_tr(&u), nr) }).collect());
                        }
                        let tr = cache[pi].as_ref().unwrap();
                        for s in 0..ns {
                            let s2 = (s + j) % ns;
                            let (t2, n2) = tr[s2];
                            let (t1, n1) = base[pi][s];
                            if t2.mulk(n1) != t1.mulk(n2.mul(K::int(f, eta as i128))) {
                                ok = false;
                                break 'pts;
                            }
                        }
                    }
                    if ok {
                        out.push(Surv { perm, sign, n, j, eta });
                    }
                }
            }
        }
    }
    out
}

/// Matrix stage: for each survivor, `tau`, spin factor `G` and constant `w0` in the table, the full exactness test.
fn matrix_stage(d: Dy, pts: &[Pt], surv: &[Surv], table: &[M], gopts: &[Gk], taus: &[i64]) -> Vec<El> {
    let ns = d.ns();
    let f = pts[0].c[0].f;
    let base: Vec<Vec<(M, K)>> = pts.iter().map(|p| (0..ns).map(|s| dyn_eval(d, s, p)).collect()).collect();
    let mut out = Vec::new();
    for sv in surv {
        let mut cache: Vec<Option<Vec<(M, K)>>> = vec![None; pts.len()];
        for &tau in taus {
            for &g in gopts {
                for w0 in table {
                    let mut ok = true;
                    'pts: for (pi, p) in pts.iter().enumerate() {
                        if cache[pi].is_none() {
                            let p2 = transform(p, sv.perm, sv.sign, sv.n, d.tscale());
                            cache[pi] = Some((0..ns).map(|s2| dyn_eval(d, s2, &p2)).collect());
                        }
                        let tr = cache[pi].as_ref().unwrap();
                        for s in 0..ns {
                            let s2 = (s + sv.j) % ns;
                            let (u2, n2) = &tr[s2];
                            let (u1, n1) = &base[pi][s];
                            let w = m_mul(w0, &gmat(g, d, s, p));
                            let u1t = if tau > 0 { *u1 } else { m_dag(u1) };
                            let lhs = m_scalek(&m_mul(u2, &w), *n1);
                            let rhs = m_scalek(&m_mul(&w, &u1t), n2.mul(K::int(f, sv.eta as i128)));
                            if lhs != rhs {
                                ok = false;
                                break 'pts;
                            }
                        }
                    }
                    if ok {
                        out.push(El { j: sv.j, perm: sv.perm, sign: sv.sign, n: sv.n, eta: sv.eta, tau, w0: *w0, g, reg: 0 });
                    }
                }
            }
        }
    }
    out
}

fn describe(e: &El) -> String {
    format!(
        "j={} P=perm{:?}sign{:?} n={:?}(pi/3) eta={:+} tau={:+} G={:?} reg={:?} W0={}",
        e.j,
        e.perm,
        e.sign,
        e.n,
        e.eta,
        e.tau,
        e.g,
        PERMS3[e.reg],
        fmt_m(&e.w0)
    )
}

// ------------------------------------------------------------------- the constant class as a group (symbolic)

const PERMS3: [[usize; 3]; 6] = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];
const REG_X: usize = 1;
const REG_T2: usize = 3;

fn perm_mul(a: &[usize; 3], b: &[usize; 3]) -> [usize; 3] {
    [a[b[0]], a[b[1]], a[b[2]]]
}
fn perm_inv(a: &[usize; 3]) -> [usize; 3] {
    let mut o = [0usize; 3];
    for i in 0..3 {
        o[a[i]] = i;
    }
    o
}
fn reg_idx(p: &[usize; 3]) -> usize {
    PERMS3.iter().position(|q| q == p).expect("not a permutation of three")
}

/// `e2 o e1` for constant-class elements.
fn compose(e2: &El, e1: &El, ns: usize) -> El {
    assert!(e1.g == Gk::One && e2.g == Gk::One, "symbolic composition is for the constant class");
    let (mut perm, mut sign, mut n) = ([0usize; 3], [1i64; 3], [0i64; 3]);
    for j in 0..3 {
        perm[j] = e1.perm[e2.perm[j]];
        sign[j] = e2.sign[j] * e1.sign[e2.perm[j]];
        n[j] = (e2.sign[j] * e1.n[e2.perm[j]] + e2.n[j]).rem_euclid(6);
    }
    El {
        j: (e1.j + e2.j) % ns,
        perm,
        sign,
        n,
        eta: e1.eta * e2.eta,
        tau: e1.tau * e2.tau,
        w0: normalize(&m_mul(&e2.w0, &e1.w0)),
        g: Gk::One,
        reg: reg_idx(&perm_mul(&PERMS3[e2.reg], &PERMS3[e1.reg])),
    }
}
/// Equality up to sign (projective spin part).
fn el_eq(a: &El, b: &El) -> bool {
    a.j == b.j
        && a.perm == b.perm
        && a.sign == b.sign
        && a.n.map(|x| x.rem_euclid(6)) == b.n.map(|x| x.rem_euclid(6))
        && a.g == b.g
        && a.reg == b.reg
        && normalize(&a.w0) == normalize(&b.w0)
}
/// The group extended by a register `r` (GA3): `(e, pi)` with `pi r pi^-1 = r^tau`.
fn reg_extend(g: &[El], r: usize) -> Vec<El> {
    let rp = PERMS3[r];
    let rinv = perm_inv(&rp);
    let mut out = Vec::new();
    for e in g {
        for (pi, p) in PERMS3.iter().enumerate() {
            let conj = perm_mul(&perm_mul(p, &rp), &perm_inv(p));
            let target = if e.tau > 0 { rp } else { rinv };
            if conj == target {
                let mut x = *e;
                x.reg = pi;
                out.push(x);
            }
        }
    }
    out
}
/// The order-3 elements (up to sign) of the centralizer of `K` (up to sign), outside `<K>`.
fn order3_outside_k(g: &[El], ksym: &El, ns: usize, f: Fld) -> Vec<El> {
    let id = ident(f);
    let k2 = compose(ksym, ksym, ns);
    g.iter()
        .filter(|e| {
            if !el_eq(&compose(e, ksym, ns), &compose(ksym, e, ns)) {
                return false;
            }
            if el_eq(e, &id) || el_eq(e, ksym) || el_eq(e, &k2) {
                return false;
            }
            let e2 = compose(e, e, ns);
            el_eq(&compose(e, &e2, ns), &id)
        })
        .cloned()
        .collect()
}
fn centralizer_k(g: &[El], ksym: &El, ns: usize) -> Vec<El> {
    g.iter().filter(|e| el_eq(&compose(e, ksym, ns), &compose(ksym, e, ns))).cloned().collect()
}

/// F0', F4, F5 of a candidate (F1, F2, F3 hold by its selection: constant class, order three, colour-commuting and not
/// in `<K>`). AMBIGUOUS: F4 ("acts trivially on the word labels") is read as `j = 0` (the words are the start phase:
/// "L fixes the start, so it acts trivially on every word label"); F5 ("no fixed copy") as: the register permutation is
/// fixed-point free, or the affine part `(j, P, t)` is not the identity (then no sector of the generic carrier is fixed).
struct FCheck {
    f0p: bool,
    f4: bool,
    f5: bool,
}
fn f_check(c: &El, g: &[El], ksym: &El, ns: usize, f: Fld) -> FCheck {
    let id = ident(f);
    let k2 = compose(ksym, ksym, ns);
    let c2 = compose(c, c, ns);
    let f4 = c.j == 0;
    let affine_id = c.j == 0 && c.perm == ID3 && c.sign == PLUS && c.n.iter().all(|x| x.rem_euclid(6) == 0);
    let reg_free = PERMS3[c.reg].iter().enumerate().all(|(i, &x)| i != x);
    let f5 = reg_free || !affine_id;
    let mut comm = true;
    for h in g {
        if el_eq(h, &id) || el_eq(h, ksym) || el_eq(h, &k2) || el_eq(h, c) || el_eq(h, &c2) {
            continue;
        }
        if !el_eq(&compose(c, h, ns), &compose(h, c, ns)) {
            comm = false;
            break;
        }
    }
    FCheck { f0p: comm && f4, f4, f5 }
}

// =====================================================================================================================
// test points
// =====================================================================================================================

fn rat_point(t: Q) -> (Q, Q) {
    let t2 = t.mul(t);
    let den = Q::ONE.add(t2).inv();
    (Q::ONE.sub(t2).mul(den), Q::int(2).mul(t).mul(den))
}
/// GL1's 40 points: rational `cos(k_a/2)`, `sin(k_a/2)` (Pythagorean half angles), from GENERATIONS1's ten parameters
/// and its index rule, kept when distinct.
fn gl1_points(f: Fld) -> Vec<Hp> {
    let ts = [Q::new(1, 2), Q::new(1, 3), Q::new(2, 3), Q::new(1, 4), Q::new(3, 4), Q::new(2, 1), Q::new(-1, 2), Q::new(-2, 3), Q::new(3, 1), Q::new(-1, 3)];
    let l = ts.len();
    let mut out: Vec<Hp> = Vec::new();
    let mut k = 0usize;
    while out.len() < 40 {
        let idx = [(k * 3 + 1) % l, (k * 7 + k / 5 + 2) % l, (k * 11 + k / 3 + 5) % l];
        let mut h = Hp { c: [K::zero(f); 3], s: [K::zero(f); 3] };
        for a in 0..3 {
            let (c, s) = rat_point(ts[idx[a]]);
            h.c[a] = K::q(f, c);
            h.s[a] = K::q(f, s);
        }
        if !out.contains(&h) {
            out.push(h);
        }
        k += 1;
        assert!(k < 10_000, "could not draw 40 distinct points");
    }
    out
}
/// 40 triples of the eight hypotenuse-5 values `(+-3/5, +-4/5)`, `(+-4/5, +-3/5)`: as full angles (A2, whose nine
/// frames would leave i128 at GL1's points) or as half angles (GC2's frame-level identity).
fn five_values() -> [Q; 8] {
    [Q::new(1, 2), Q::new(2, 1), Q::new(1, 3), Q::new(3, 1), Q::new(-1, 2), Q::new(-2, 1), Q::new(-1, 3), Q::new(-3, 1)]
}
fn five_triples() -> Vec<[usize; 3]> {
    (0..40usize).map(|k| { let m = (k * 13 + 7) % 512; [m / 64, (m / 8) % 8, m % 8] }).collect()
}
fn five_full(f: Fld) -> Vec<Pt> {
    let v = five_values();
    five_triples()
        .iter()
        .map(|t| {
            let mut p = Pt { c: [K::zero(f); 3], s: [K::zero(f); 3] };
            for a in 0..3 {
                let (c, s) = rat_point(v[t[a]]);
                p.c[a] = K::q(f, c);
                p.s[a] = K::q(f, s);
            }
            p
        })
        .collect()
}
fn five_half(f: Fld) -> Vec<Hp> {
    five_full(f).iter().map(|p| Hp { c: p.c, s: p.s }).collect()
}
/// GC2's sparse points: one axis at a hypotenuse-5 half angle, the others at zero.
fn sparse_points(f: Fld) -> Vec<Hp> {
    let mut out = Vec::new();
    for a in 0..3 {
        for t in [Q::new(1, 2), Q::new(1, 3), Q::new(2, 1)] {
            let mut h = Hp { c: [K::int(f, 1); 3], s: [K::zero(f); 3] };
            let (c, s) = rat_point(t);
            h.c[a] = K::q(f, c);
            h.s[a] = K::q(f, s);
            out.push(h);
        }
    }
    out
}
fn angles(p: &Pt) -> [f64; 3] {
    [0usize, 1, 2].map(|a| p.s[a].val().atan2(p.c[a].val()))
}
/// `(s, p)` for every start.
fn samples3(pts: &[Pt]) -> Vec<(usize, Pt)> {
    let mut v = Vec::new();
    for p in pts {
        for s in 0..3 {
            v.push((s, *p));
        }
    }
    v
}
/// GL1: "at 40 such points and their colour images": `(s, rho^i p)`.
fn samples_orbits(pts: &[Pt]) -> Vec<(usize, Pt)> {
    let mut v = Vec::new();
    for p in pts {
        let mut q = *p;
        for _ in 0..3 {
            for s in 0..3 {
                v.push((s, q));
            }
            q = rho(&q);
        }
    }
    v
}

// =====================================================================================================================
// the 36 nodes (NODES.md finding 3) and the node fibres
// =====================================================================================================================

#[derive(Clone, Debug)]
struct Node {
    p: Pt,
    ang: [f64; 3],
    name: String,
}

fn node_list() -> Vec<Node> {
    let f = Fld::S3;
    let pi = std::f64::consts::PI;
    let mk = |m: [i64; 3], name: String| -> Node {
        let mut p = Pt { c: [K::zero(f); 3], s: [K::zero(f); 3] };
        let mut ang = [0.0f64; 3];
        for a in 0..3 {
            let (c, s) = cs6(f, m[a]);
            p.c[a] = c;
            p.s[a] = s;
            ang[a] = m[a] as f64 * pi / 6.0;
        }
        Node { p, ang, name }
    };
    let mut out = vec![mk([0, 0, 0], "origin".to_string())];
    for a in 0..3 {
        for nn in [1i64, 2, -1, -2] {
            let mut m = [0i64; 3];
            m[a] = 2 * nn;
            out.push(mk(m, format!("({}pi/3)e_{}", nn, a + 1)));
        }
    }
    for b in 1..8usize {
        let m = [0usize, 1, 2].map(|j| if b & (1 << j) != 0 { 6i64 } else { 0 });
        out.push(mk(m, format!("pi{:?}", m.map(|x| x / 6))));
    }
    for b in 0..8usize {
        let m = [0usize, 1, 2].map(|j| if b & (1 << j) != 0 { -3i64 } else { 3 });
        out.push(mk(m, format!("(pi/2){:?}", m.map(|x| x / 3))));
    }
    let g = Fld::G;
    let c = K::x(g);
    let s = c.mul(c);
    let th = ((5f64.sqrt() - 1.0) / 2.0).asin();
    for e in [[1i64, 1, -1], [1, -1, 1], [-1, 1, 1], [-1, -1, -1]] {
        let sv = |x: i64| if x > 0 { s } else { s.neg() };
        out.push(Node {
            p: Pt { c: [c; 3], s: [sv(e[0]), sv(e[1]), sv(e[2])] },
            ang: [0usize, 1, 2].map(|a| e[a] as f64 * th),
            name: format!("theta{:?}", e),
        });
        out.push(Node {
            p: Pt { c: [c.neg(); 3], s: [sv(e[0]), sv(e[1]), sv(e[2])] },
            ang: [0usize, 1, 2].map(|a| e[a] as f64 * (pi - th)),
            name: format!("(pi-theta){:?}", e),
        });
    }
    out
}

/// One node fibre at start 0 as blocks `(target sector, 2x2 block)`; the test for "the three cube roots of one sign,
/// each with equal multiplicity": `L^3 = eps 1` on every sector with one `eps`, `dim` divisible by 3 and `tr L = tr L^2 = 0`
/// (for `L^3 = eps`, the multiplicity of each cube root of `eps` is `(dim + tr L conj(l) + tr L^2 conj(l)^2)/3`).
#[derive(Clone, Debug)]
struct Fib {
    eq_mult: bool,
    eps: Option<i64>,
    tr1: C,
    tr2: C,
    dim: usize,
}
fn fibre_test(blocks: &[(usize, M)]) -> Fib {
    let n = blocks.len();
    let f = blocks[0].1[0].fld();
    let mut eps: Option<i64> = None;
    let mut cube_ok = true;
    for i in 0..n {
        let t1 = blocks[i].0;
        let t2 = blocks[t1].0;
        let t3 = blocks[t2].0;
        let w3 = m_mul(&blocks[t2].1, &m_mul(&blocks[t1].1, &blocks[i].1));
        let e = if t3 != i {
            None
        } else if w3 == m_id(f) {
            Some(1)
        } else if w3 == m_neg(&m_id(f)) {
            Some(-1)
        } else {
            None
        };
        match (e, eps) {
            (None, _) => cube_ok = false,
            (Some(x), None) => eps = Some(x),
            (Some(x), Some(y)) => {
                if x != y {
                    cube_ok = false;
                }
            }
        }
    }
    let (mut tr1, mut tr2) = (C::zero(f), C::zero(f));
    for i in 0..n {
        let t1 = blocks[i].0;
        if t1 == i {
            tr1 = tr1.add(m_tr(&blocks[i].1));
        }
        if blocks[t1].0 == i {
            tr2 = tr2.add(m_tr(&m_mul(&blocks[t1].1, &blocks[i].1)));
        }
    }
    let dim = 2 * n;
    let eq_mult = cube_ok && eps.is_some() && dim % 3 == 0 && tr1.is_zero() && tr2.is_zero();
    Fib { eq_mult, eps: if cube_ok { eps } else { None }, tr1, tr2, dim }
}
fn fib_mults(fb: &Fib) -> String {
    let e = match fb.eps {
        Some(x) => x as f64,
        None => return "L^3 is not +-1".to_string(),
    };
    let (a1, b1) = fb.tr1.val();
    let (a2, b2) = fb.tr2.val();
    let mut v = Vec::new();
    for m in 0..3 {
        let th = 2.0 * std::f64::consts::PI * m as f64 / 3.0;
        let (lr, li) = (e * th.cos(), e * th.sin());
        // conj(l) = (lr, -li); conj(l)^2 = (lr^2 - li^2, -2 lr li)
        let (c1r, c1i) = (lr, -li);
        let (c2r, c2i) = (lr * lr - li * li, -2.0 * lr * li);
        let re = fb.dim as f64 + (a1 * c1r - b1 * c1i) + (a2 * c2r - b2 * c2i);
        v.push(format!("{:.3}", re / 3.0));
    }
    format!("eps {:+} multiplicities {}", e as i64, v.join(","))
}

struct NodeRead {
    count: usize,
    plus: usize,
    minus: usize,
    all_nodes: bool,
    closed: bool,
    fixed: Vec<usize>,
    triples: Vec<[usize; 3]>,
    trip_f: Vec<Fib>,
    fixed_f: Vec<Fib>,
}
/// `L` on the node fibres at start 0: `W(k) = V F_first(0, k)^-1` from `k` to `rho k`. `pad` is GL2's plant: the first
/// triple's fibre is replaced by the origin's fibre padded to dimension 6 with two copies of itself.
fn node_read(nodes: &[Node], pad: bool) -> NodeRead {
    let n = nodes.len();
    let (mut plus, mut minus, mut all_nodes) = (0, 0, true);
    for nd in nodes {
        let f = nd.p.c[0].f;
        match m_is_scalar(&beat(&nd.p, 0)) {
            Some(x) if x == C::int(f, 1) => plus += 1,
            Some(x) if x == C::int(f, -1) => minus += 1,
            _ => all_nodes = false,
        }
    }
    let img: Vec<Option<usize>> = (0..n).map(|i| { let r = rho(&nodes[i].p); (0..n).find(|&j| nodes[j].p == r) }).collect();
    let closed = img.iter().all(|x| x.is_some());
    let w_at = |i: usize| -> M {
        let f = nodes[i].p.c[0].f;
        m_mul(&vmat(f), &m_dag(&frame_cf(&nodes[i].p, ORD[0])))
    };
    let (mut fixed, mut triples) = (Vec::new(), Vec::new());
    let mut seen = vec![false; n];
    for i in 0..n {
        if seen[i] || img[i].is_none() {
            continue;
        }
        let j = img[i].unwrap();
        if j == i {
            fixed.push(i);
            seen[i] = true;
            continue;
        }
        let k = match img[j] {
            Some(k) => k,
            None => continue,
        };
        seen[i] = true;
        seen[j] = true;
        seen[k] = true;
        triples.push([i, j, k]);
    }
    let mut trip_f = Vec::new();
    for (ti, t) in triples.iter().enumerate() {
        let blocks: Vec<(usize, M)> = if pad && ti == 0 {
            let w = w_at(0);
            vec![(0, w), (1, w), (2, w)]
        } else {
            (0..3).map(|i| ((i + 1) % 3, w_at(t[i]))).collect()
        };
        trip_f.push(fibre_test(&blocks));
    }
    let fixed_f: Vec<Fib> = fixed.iter().map(|&i| fibre_test(&[(0, w_at(i))])).collect();
    NodeRead { count: n, plus, minus, all_nodes, closed, fixed, triples, trip_f, fixed_f }
}

/// Float census of the node orbits under a list of constant-class elements (reported, not staked).
fn node_census(nodes: &[Node], els: &[El]) -> (Vec<usize>, usize) {
    let n = nodes.len();
    let mut parent: Vec<usize> = (0..n).collect();
    fn find(p: &mut Vec<usize>, x: usize) -> usize {
        let mut r = x;
        while p[r] != r {
            r = p[r];
        }
        r
    }
    let mut off = 0usize;
    let pi = std::f64::consts::PI;
    for e in els {
        for i in 0..n {
            let a = nodes[i].ang;
            let img: [f64; 3] = [0usize, 1, 2].map(|j| e.sign[j] as f64 * a[e.perm[j]] + e.n[j] as f64 * pi / 3.0);
            let hit = (0..n).find(|&m| (0..3).all(|j| (img[j].cos() - nodes[m].ang[j].cos()).abs() < 1e-9 && (img[j].sin() - nodes[m].ang[j].sin()).abs() < 1e-9));
            match hit {
                Some(m) => {
                    let (x, y) = (find(&mut parent, i), find(&mut parent, m));
                    if x != y {
                        parent[x.max(y)] = x.min(y);
                    }
                }
                None => off += 1,
            }
        }
    }
    let mut sizes = std::collections::BTreeMap::new();
    for i in 0..n {
        let r = find(&mut parent, i);
        *sizes.entry(r).or_insert(0usize) += 1;
    }
    let mut v: Vec<usize> = sizes.values().cloned().collect();
    v.sort();
    (v, off)
}

// =====================================================================================================================
// LS2: the turn fraction after one frame (place 5), exact in Q(sqrt 2), on L-orbits and K-orbits
// =====================================================================================================================

/// The SUBS frame (time order, `held_reads::SUBS`) on which the beat started at `s` begins: `P_s`'s time order is
/// `ORD[s+2], ORD[s+1], ORD[s]`, which is SUBS's frames `(3 - s) mod 3, ...` (checked against SUBS in G0).
fn subs_offset(s: usize) -> usize {
    (3 - s % 3) % 3
}

struct Ls2 {
    n_modes: usize,
    on_grid: bool,
    n_lorb: usize,
    l_fixed: usize,
    l_open: usize,
    l_third: usize,
    n_korb: usize,
    k_third: usize,
    k_single: usize,
    lines: Vec<String>,
}
fn ls2() -> Ls2 {
    let list = hc::held_list(32, hc::Plant::None, 1);
    let third = hc::Qs2::new(1, 0, 3);
    let cum5 = |m: [usize; 3], s: usize| -> Option<hc::Qs2> {
        let f0 = subs_offset(s);
        let mut acc = hc::Qs2::ZERO;
        for t in 0..5 {
            acc = acc.add(hc::g_exact(m, (5 * f0 + t) % 15)?);
        }
        Some(acc)
    };
    let phi = |m: [usize; 3]| -> Option<hc::Qs2> {
        let mut acc = hc::Qs2::ZERO;
        for t in 0..15 {
            acc = acc.add(hc::g_exact(m, t)?);
        }
        Some(acc)
    };
    let on_grid = list.iter().all(|h| h.m32.iter().all(|x| x % 4 == 0));
    let mut lines = Vec::new();
    let (mut n_lorb, mut l_fixed, mut l_open, mut l_third) = (0, 0, 0, 0);
    if on_grid {
        for o in hc::orbits(&list, hc::sigma_cyc::<usize>) {
            if o.open {
                l_open += 1;
                continue;
            }
            if o.members.len() == 1 {
                l_fixed += 1;
                continue;
            }
            n_lorb += 1;
            let (mut c, mut p) = (hc::Qs2::ZERO, hc::Qs2::ZERO);
            for &m in &o.members {
                c = c.add(cum5(list[m].m32, 0).unwrap());
                p = p.add(phi(list[m].m32).unwrap());
            }
            let fr = c.div(p);
            if fr == third {
                l_third += 1;
            }
            if n_lorb <= 3 {
                lines.push(format!("  L-orbit through m32 {:?} at start 0: fraction {} = {:.9}", list[o.members[0]].m32, fr.show(), fr.to_f64()));
            }
        }
    }
    let (mut n_korb, mut k_third, mut k_single) = (0, 0, 0);
    if on_grid {
        for h in &list {
            let m0 = h.m32;
            let m1 = hc::sigma_cyc(m0);
            let m2 = hc::sigma_cyc(m1);
            // K: (k, 0) -> (rho k, 2) -> (rho^2 k, 1)
            let c = cum5(m0, 0).unwrap().add(cum5(m1, 2).unwrap()).add(cum5(m2, 1).unwrap());
            let p = phi(m0).unwrap().add(phi(m1).unwrap()).add(phi(m2).unwrap());
            let fr = c.div(p);
            let single = cum5(m0, 0).unwrap().div(phi(m0).unwrap());
            n_korb += 1;
            if fr == third {
                k_third += 1;
            }
            if fr == single {
                k_single += 1;
            }
            if n_korb <= 3 {
                lines.push(format!("  K-orbit through m32 {:?}: fraction {} = {:.9}; single copy {} = {:.9}", m0, fr.show(), fr.to_f64(), single.show(), single.to_f64()));
            }
        }
    }
    Ls2 { n_modes: list.len(), on_grid, n_lorb, l_fixed, l_open, l_third, n_korb, k_third, k_single, lines }
}

// =====================================================================================================================
// arm C: point groups (GC1, CS1) and the designed beat (GC2)
// =====================================================================================================================

fn id_i(n: usize) -> Vec<i64> {
    (0..n * n).map(|i| if i / n == i % n { 1 } else { 0 }).collect()
}
fn mm_i(a: &[i64], b: &[i64], n: usize) -> Vec<i64> {
    let mut o = vec![0i64; n * n];
    for i in 0..n {
        for k in 0..n {
            if a[i * n + k] == 0 {
                continue;
            }
            for j in 0..n {
                o[i * n + j] += a[i * n + k] * b[k * n + j];
            }
        }
    }
    o
}
fn closure_i(gens: &[Vec<i64>], n: usize) -> Vec<Vec<i64>> {
    let mut out = vec![id_i(n)];
    let mut k = 0;
    while k < out.len() {
        for g in gens {
            let c = mm_i(g, &out[k], n);
            if !out.contains(&c) {
                out.push(c);
            }
        }
        k += 1;
        assert!(out.len() <= 5000, "integer group closure too large");
    }
    out
}
fn order_i(a: &[i64], n: usize) -> usize {
    let id = id_i(n);
    let mut p = a.to_vec();
    for k in 1..=64usize {
        if p == id {
            return k;
        }
        p = mm_i(&p, a, n);
    }
    0
}
/// Does the group hold `Z_3 x Z_3` (two commuting order-3 elements, neither a power of the other)? And how many
/// order-3 elements.
fn holds_z3z3(g: &[Vec<i64>], n: usize) -> (bool, usize) {
    let o3: Vec<usize> = (0..g.len()).filter(|&i| order_i(&g[i], n) == 3).collect();
    for &ia in &o3 {
        let a2 = mm_i(&g[ia], &g[ia], n);
        for &ib in &o3 {
            if ib == ia || g[ib] == a2 {
                continue;
            }
            if mm_i(&g[ia], &g[ib], n) == mm_i(&g[ib], &g[ia], n) {
                return (true, o3.len());
            }
        }
    }
    (false, o3.len())
}
fn o_h() -> Vec<Vec<i64>> {
    let gens: Vec<Vec<i64>> = signed_perms()
        .iter()
        .map(|(perm, sign)| {
            let mut m = vec![0i64; 9];
            for j in 0..3 {
                m[j * 3 + perm[j]] = sign[j];
            }
            m
        })
        .collect();
    closure_i(&gens, 3)
}
/// `D_6h` in a hexagonal lattice basis `(a1, a2, c)`: the sixfold turn, a mirror swapping `a1` and `a2`, the inversion.
fn d_6h() -> Vec<Vec<i64>> {
    let c6 = vec![0, -1, 0, 1, 1, 0, 0, 0, 1];
    let mir = vec![0, 1, 0, 1, 0, 0, 0, 0, 1];
    let inv = vec![-1, 0, 0, 0, -1, 0, 0, 0, -1];
    closure_i(&[c6, mir, inv], 3)
}
/// GC1's plant: `<rho> x <rho>` on `R^6`.
fn rho_x_rho() -> Vec<Vec<i64>> {
    let r = [0i64, 0, 1, 1, 0, 0, 0, 1, 0];
    let (mut a, mut b) = (id_i(6), id_i(6));
    for i in 0..3 {
        for j in 0..3 {
            a[i * 6 + j] = r[i * 3 + j];
            b[(i + 3) * 6 + (j + 3)] = r[i * 3 + j];
        }
    }
    closure_i(&[a, b], 6)
}

/// The designed frame: every sub-step of `F(a,b,c)` moves three half-cells (its angle tripled). `plant` (GC2): the
/// first sub-step in time of the frame `(0,1,2)` (the rightmost `A`) is left at its original size.
fn designed_frame(h: &Hp, o: [usize; 3], plant: bool) -> M {
    let f = h.c[0].f;
    let (a, b, c) = (o[0], o[1], o[2]);
    let ra = rotm(f, a, trip(h.c[a], h.s[a]));
    let rb = rotm(f, b, trip(h.c[b], h.s[b]));
    let (tc, ts) = trip(h.c[c], h.s[c]);
    let rc = rotm(f, c, dbl(tc, ts));
    let ra_first = if plant && o == [0, 1, 2] { rotm(f, a, (h.c[a], h.s[a])) } else { ra };
    m_mul(&ra, &m_mul(&rb, &m_mul(&rc, &m_mul(&rb, &ra_first))))
}
fn designed_beat(h: &Hp, s: usize, plant: bool) -> M {
    let f0 = designed_frame(h, ORD[s % 3], plant);
    let f1 = designed_frame(h, ORD[(s + 1) % 3], plant);
    let f2 = designed_frame(h, ORD[(s + 2) % 3], plant);
    m_mul(&f0, &m_mul(&f1, &f2))
}

// =====================================================================================================================
// arm B: CELL1's correlation-matrix instrument on the beat's filled band (f64)
// =====================================================================================================================

/// Which band: the single frame (GB1), CELL1's plant P4 (one outer half-step's phase reversed), the beat at start `s`.
#[derive(Clone, Copy, Debug)]
enum Band {
    Frame,
    FrameWrong,
    Beat(usize),
}
fn nh_from_v(v: [f64; 3]) -> ([f64; 3], f64) {
    let s = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if s < 1e-300 {
        ([0.0, 0.0, 1.0], 0.0)
    } else {
        ([v[0] / s, v[1] / s, v[2] / s], s)
    }
}
fn beat_q(s: usize, k: [f64; 3]) -> hr::Q {
    hr::mul(hr::frame(ORD[s % 3], k), hr::mul(hr::frame(ORD[(s + 1) % 3], k), hr::frame(ORD[(s + 2) % 3], k)))
}
fn band(b: Band, q: [f64; 3]) -> ([f64; 3], f64) {
    match b {
        Band::Frame => nh_from_v(walk_quat(q, false).1),
        Band::FrameWrong => nh_from_v(walk_quat(q, true).1),
        Band::Beat(s) => {
            let u = beat_q(s, q);
            nh_from_v([u[1], u[2], u[3]])
        }
    }
}
// `qvec`, `proj` and the gap search are copies of `cell.rs`'s private `qvec`, `proj` and `chain_gap` (which takes a
// `Row`, not a band); `chain_len`, `fourier_points` and `chain_segment_entropy` are called from `cell.rs`.
fn qvec(axis: usize, qa: f64, qb: f64, qc: f64) -> [f64; 3] {
    match axis {
        0 => [qa, qb, qc],
        1 => [qb, qa, qc],
        _ => [qb, qc, qa],
    }
}
fn proj(n: [f64; 3]) -> Vec<(f64, f64)> {
    vec![((1.0 - n[2]) / 2.0, 0.0), (-n[0] / 2.0, n[1] / 2.0), (-n[0] / 2.0, -n[1] / 2.0), ((1.0 + n[2]) / 2.0, 0.0)]
}
fn chain_gap_b(b: Band, axis: usize, qb: f64, qc: f64) -> f64 {
    let pi = std::f64::consts::PI;
    let f = |qa: f64| band(b, qvec(axis, qa, qb, qc)).1;
    let n = 512;
    let (mut best, mut bq) = (f64::MAX, 0.0);
    for j in 0..n {
        let q = 2.0 * pi * (j as f64) / (n as f64) - pi;
        let v = f(q);
        if v < best {
            best = v;
            bq = q;
        }
    }
    let h = 2.0 * pi / n as f64;
    let (mut lo, mut hi) = (bq - h, bq + h);
    for _ in 0..40 {
        let m1 = lo + (hi - lo) / 3.0;
        let m2 = hi - (hi - lo) / 3.0;
        if f(m1) < f(m2) {
            hi = m2;
        } else {
            lo = m1;
        }
    }
    f(0.5 * (lo + hi)).min(best)
}
fn s_cut_b(b: Band, axis: usize, qb: f64, qc: f64, lfac: f64, lcap: usize) -> f64 {
    let delta = chain_gap_b(b, axis, qb, qc);
    let l = chain_len(delta, lfac, lcap);
    let m = fourier_points(l);
    let p = |qa: f64| proj(band(b, qvec(axis, qa, qb, qc)).0);
    0.5 * chain_segment_entropy(&p, 2, l, m)
}
/// Nats per boundary cell: midpoint `g x g` grid over `[0, 2 pi)^2`, summed as `cell::k_cell_rows`.
fn k_cell_b(b: Band, axis: usize, g: usize, lfac: f64, lcap: usize) -> f64 {
    let pi = std::f64::consts::PI;
    let mut s = 0.0;
    for i in 0..g {
        let qb = 2.0 * pi * (i as f64 + 0.5) / g as f64;
        for j in 0..g {
            let qc = 2.0 * pi * (j as f64 + 0.5) / g as f64;
            s += s_cut_b(b, axis, qb, qc, lfac, lcap);
        }
    }
    s / (g * g) as f64
}
const BG: [usize; 3] = [64, 128, 256];
const LFAC: f64 = 16.0;
const LCAP: usize = 96;
const CELL1_K: [f64; 3] = [0.19387, 0.38874, 0.72030];
/// `E(s, a)` at `G = 64, 128, 256`, index `3 s + a`.
fn b_values() -> Vec<[f64; 3]> {
    let mut out = Vec::new();
    for s in 0..3 {
        for a in 0..3 {
            let mut row = [0.0f64; 3];
            for (gi, &g) in BG.iter().enumerate() {
                eprintln!("[arm B] E(s={}, a={}) at G = {}", s, a, g);
                row[gi] = k_cell_b(Band::Beat(s), a, g, LFAC, LCAP);
            }
            out.push(row);
        }
    }
    out
}
fn gb2_dev(bv: &[[f64; 3]], swap: bool) -> f64 {
    let mut worst = 0.0f64;
    for gi in 0..3 {
        for s in 0..3 {
            for a in 0..3 {
                let a2 = if swap { [1usize, 0, 2][a] } else { (a + 1) % 3 };
                let d = (bv[3 * s + a][gi] - bv[3 * ((s + 2) % 3) + a2][gi]).abs();
                worst = worst.max(d);
            }
        }
    }
    worst
}

// =====================================================================================================================
// the context: points, table, nodes, finder outputs (each computed once)
// =====================================================================================================================

struct Ctx {
    f: Fld,
    v: M,
    pts40: Vec<Pt>,
    half40: Vec<Hp>,
    pts5: Vec<Pt>,
    half5: Vec<Hp>,
    table: Vec<M>,
    nodes: Vec<Node>,
    s_frame: OnceCell<Vec<Surv>>,
    s_cayley: OnceCell<Vec<Surv>>,
    s_beat: OnceCell<Vec<Surv>>,
    s_bob: OnceCell<Vec<Surv>>,
    s_u3k: OnceCell<Vec<Surv>>,
    g_frame: OnceCell<Vec<El>>,
    g_cayley: OnceCell<Vec<El>>,
    g_beat: OnceCell<Vec<El>>,
    g_bob: OnceCell<Vec<El>>,
    g_u3k: OnceCell<Vec<El>>,
    loc: OnceCell<Vec<El>>,
    bvals: OnceCell<Vec<[f64; 3]>>,
    gb1: OnceCell<[f64; 3]>,
}

impl Ctx {
    fn new() -> Ctx {
        let f = Fld::S3;
        let half40 = gl1_points(f);
        let pts40 = half40.iter().map(full).collect();
        Ctx {
            f,
            v: vmat(f),
            pts40,
            half40,
            pts5: five_full(f),
            half5: five_half(f),
            table: spin_table(f),
            nodes: node_list(),
            s_frame: OnceCell::new(),
            s_cayley: OnceCell::new(),
            s_beat: OnceCell::new(),
            s_bob: OnceCell::new(),
            s_u3k: OnceCell::new(),
            g_frame: OnceCell::new(),
            g_cayley: OnceCell::new(),
            g_beat: OnceCell::new(),
            g_bob: OnceCell::new(),
            g_u3k: OnceCell::new(),
            loc: OnceCell::new(),
            bvals: OnceCell::new(),
            gb1: OnceCell::new(),
        }
    }
    fn pts_for(&self, d: Dy) -> &[Pt] {
        if d == Dy::BeatOfBeats {
            &self.pts5
        } else {
            &self.pts40
        }
    }
    fn surv(&self, d: Dy) -> &[Surv] {
        let cell = match d {
            Dy::Frame => &self.s_frame,
            Dy::Cayley => &self.s_cayley,
            Dy::Beat => &self.s_beat,
            Dy::BeatOfBeats => &self.s_bob,
            Dy::Beat3k => &self.s_u3k,
        };
        cell.get_or_init(|| {
            eprintln!("[finder] scalar stage: {}", d.name());
            survivors(d, self.pts_for(d))
        })
    }
    /// The exact group in the constant class (GENERATIONS1's class extended: carrier `(s, k)`, translations in
    /// `(pi/3) Z^3`, `eta`, `tau`, start shift, constant `W`).
    fn grp(&self, d: Dy) -> &[El] {
        let cell = match d {
            Dy::Frame => &self.g_frame,
            Dy::Cayley => &self.g_cayley,
            Dy::Beat => &self.g_beat,
            Dy::BeatOfBeats => &self.g_bob,
            Dy::Beat3k => &self.g_u3k,
        };
        cell.get_or_init(|| {
            let s = self.surv(d);
            eprintln!("[finder] matrix stage (constant class): {} ({} scalar survivors)", d.name(), s.len());
            matrix_stage(d, self.pts_for(d), s, &self.table, &[Gk::One], &[1, -1])
        })
    }
    /// The exact elements of the local class (frame depth one) on the record beat.
    fn local(&self) -> &[El] {
        self.loc.get_or_init(|| {
            let s = self.surv(Dy::Beat);
            eprintln!("[finder] matrix stage (local class, frame depth one): record beat ({} scalar survivors)", s.len());
            matrix_stage(Dy::Beat, &self.pts40, s, &self.table, &GOPTS_LOCAL, &[1, -1])
        })
    }
    fn bvals(&self) -> &[[f64; 3]] {
        self.bvals.get_or_init(b_values)
    }
    fn gb1vals(&self) -> [f64; 3] {
        *self.gb1.get_or_init(|| {
            let mut v = [0.0f64; 3];
            for a in 0..3 {
                eprintln!("[arm B] GB1: the frame, axis {}, G = 256", a);
                v[a] = k_cell_b(Band::Frame, a, 256, LFAC, LCAP);
            }
            v
        })
    }
    fn ksym(&self) -> El {
        el_k(&normalize(&self.v))
    }
}

// =====================================================================================================================
// the gates
// =====================================================================================================================

fn sg(x: Option<i64>) -> String {
    match x {
        Some(1) => "+".to_string(),
        Some(-1) => "-".to_string(),
        Some(_) => "?".to_string(),
        None => "FAILS".to_string(),
    }
}

/// G0, the instrument's own checks (they block like a gate of arms L and A).
fn g0(ctx: &Ctx) -> (bool, String) {
    let f = ctx.f;
    let tab_ok = ctx.table.len() == 24;
    let v = ctx.v;
    let v_ok = m_mul(&v, &m_mul(&v, &v)) == m_neg(&m_id(f)) && m_mul(&v, &m_dag(&v)) == m_id(f);
    let mut cf_ok = true;
    let mut dev = 0.0f64;
    for (p, h) in ctx.pts40.iter().zip(ctx.half40.iter()) {
        for o in ORD {
            if frame_prod(h, o) != frame_cf(p, o) {
                cf_ok = false;
            }
        }
        let k = angles(p);
        let pb = beat(p, 0);
        dev = dev.max((m_tr(&pb).a.val() / 2.0 - walk3::beat_p_s(k)).abs());
        let fm = walk3::frame_matrix(k);
        let mine = frame_cf(p, [0, 1, 2]);
        for r in 0..2 {
            for c in 0..2 {
                let (x, y) = mine[2 * r + c].val();
                dev = dev.max((x - fm[r][c].0).abs()).max((y - fm[r][c].1).abs());
            }
        }
        let q = hr::beat(true, k);
        let qm = [(q[0], -q[3]), (-q[2], -q[1]), (q[2], -q[1]), (q[0], q[3])];
        for e in 0..4 {
            let (x, y) = pb[e].val();
            dev = dev.max((x - qm[e].0).abs()).max((y - qm[e].1).abs());
        }
    }
    // LS2's start convention against held_reads::SUBS (time order of the fifteen sub-steps)
    let mut subs_ok = true;
    for s in 0..3 {
        for i in 0..3 {
            let fi = (subs_offset(s) + i) % 3;
            let axes = [hr::SUBS[5 * fi].0, hr::SUBS[5 * fi + 1].0, hr::SUBS[5 * fi + 2].0];
            if axes != ORD[(s + 5 - i) % 3] {
                subs_ok = false;
            }
        }
    }
    let ok = tab_ok && v_ok && cf_ok && dev < 1e-12 && subs_ok;
    (
        ok,
        format!(
            "spin table {} classes (24 wanted); V^3 = -1 and V unitary: {}; closed-form frame = product of sub-steps exactly at 40 points, 3 orders: {}; f64 against walk3::beat_p_s, walk3::frame_matrix, held_reads::beat: max dev {:.2e} (bar 1e-12); start offsets agree with held_reads::SUBS: {}",
            ctx.table.len(), v_ok, cf_ok, dev, subs_ok
        ),
    )
}

struct Gl1 {
    green: bool,
    kd: Option<i64>,
    ld: Option<i64>,
    td: Option<i64>,
    kl: Option<i64>,
    kt: Option<i64>,
    lt: Option<i64>,
    k3: Option<i64>,
    l3: Option<i64>,
    t3: Option<i64>,
    klt: Option<i64>,
}
/// GL1. AMBIGUOUS: "up to sign" relations (`L^3 = +-D^-1`, `T^3 = +-D^-1`, `K = +-L T^-1`) are required with ONE sign
/// over all 40 points (an operator relation), not a sign per point; the signs found are reported.
fn gl1(ctx: &Ctx, plant: Option<&str>) -> Gl1 {
    let f = ctx.f;
    let smp = samples_orbits(&ctx.pts40);
    let d = Dy::Beat;
    let k = el_k(&ctx.v);
    let l = el_l(&ctx.v, if plant == Some("gl1-l-noinv") { Gk::First(1) } else { Gk::First(-1) });
    let t = el_t(f, if plant == Some("gl1-t-right") { Gk::Last(-1) } else { Gk::First(-1) });
    let dd = el_d(f, 1);
    let di = el_d(f, -1);
    let re = |a: &[(El, bool)], b: &[(El, bool)]| rel_exact(a, b, d, &smp);
    let kd = re(&[(k, false), (dd, false)], &[(dd, false), (k, false)]);
    let ld = re(&[(l, false), (dd, false)], &[(dd, false), (l, false)]);
    let td = re(&[(t, false), (dd, false)], &[(dd, false), (t, false)]);
    let kl = re(&[(k, false), (l, false)], &[(l, false), (k, false)]);
    let kt = re(&[(k, false), (t, false)], &[(t, false), (k, false)]);
    let lt = re(&[(l, false), (t, false)], &[(t, false), (l, false)]);
    let k3 = re(&[(k, false), (k, false), (k, false)], &[]);
    let l3 = re(&[(l, false), (l, false), (l, false)], &[(di, false)]);
    let t3 = re(&[(t, false), (t, false), (t, false)], &[(di, false)]);
    let klt = re(&[(k, false)], &[(l, false), (t, true)]);
    let green = kd == Some(1)
        && ld == Some(1)
        && td == Some(1)
        && kl == Some(1)
        && kt == Some(1)
        && lt == Some(1)
        && k3 == Some(-1)
        && l3.is_some()
        && t3.is_some()
        && klt.is_some();
    Gl1 { green, kd, ld, td, kl, kt, lt, k3, l3, t3, klt }
}
fn gl1_detail(r: &Gl1) -> String {
    format!(
        "at 40 points x 3 colour images x 3 starts: [K,D]=0 {} [L,D]=0 {} [T,D]=0 {} [K,L]=0 {} [K,T]=0 {} [L,T]=0 {} (each must be +); K^3 = {}1 (must be -); L^3 = {}D^-1; T^3 = {}D^-1; K = {}L T^-1",
        sg(r.kd), sg(r.ld), sg(r.td), sg(r.kl), sg(r.kt), sg(r.lt), sg(r.k3), sg(r.l3), sg(r.t3), sg(r.klt)
    )
}

/// GL2: the 36 nodes are exact nodes (14 at +1, 22 at -1), colour maps them to themselves, and L on each triple's
/// fibre has the three cube roots of one sign with equal multiplicity.
fn gl2(ctx: &Ctx, pad: bool) -> (bool, String, NodeRead) {
    let nr = node_read(&ctx.nodes, pad);
    let all_eq = nr.trip_f.iter().all(|x| x.eq_mult);
    let ok = nr.count == 36 && nr.all_nodes && nr.plus == 14 && nr.minus == 22 && nr.closed && nr.triples.len() == 10 && all_eq;
    let mut d = format!(
        "{} nodes, all exact: {} (+1: {}, -1: {}); colour-closed: {}; {} fixed, {} triples; equal multiplicity on {} of {} triple fibres",
        nr.count,
        nr.all_nodes,
        nr.plus,
        nr.minus,
        nr.closed,
        nr.fixed.len(),
        nr.triples.len(),
        nr.trip_f.iter().filter(|x| x.eq_mult).count(),
        nr.trip_f.len()
    );
    if pad {
        d.push_str(&format!("; PLANT fibre (origin padded to 6): {}", fib_mults(&nr.trip_f[0])));
    }
    (ok, d, nr)
}

/// GA1: the record reproduced (single frame 64, Cayley 384), element for element against GENERATIONS1's own finder.
fn ga1(ctx: &Ctx) -> (bool, String) {
    type Key = ([usize; 3], [i64; 3], [bool; 3], i64, i64);
    let mine = |g: &[El]| -> Option<Vec<Key>> {
        let mut v = Vec::new();
        for e in g {
            if e.n.iter().any(|&x| x != 0 && x != 3) {
                return None;
            }
            v.push((e.perm, e.sign, [e.n[0] == 3, e.n[1] == 3, e.n[2] == 3], e.eta, e.tau));
        }
        v.sort();
        Some(v)
    };
    let rec = |g: &[Elem]| -> Vec<Key> {
        let mut v: Vec<Key> = g.iter().map(|e| (e.perm, e.sign, e.shift, e.eta, e.tau)).collect();
        v.sort();
        v
    };
    let fr = ctx.grp(Dy::Frame);
    let ca = ctx.grp(Dy::Cayley);
    let rf = exact_group(Step::Split([0, 1, 2]));
    let rc = exact_group(Step::Cayley);
    let same_f = mine(fr) == Some(rec(&rf));
    let same_c = mine(ca) == Some(rec(&rc));
    let ok = fr.len() == 64 && ca.len() == 384 && rf.len() == 64 && rc.len() == 384 && same_f && same_c;
    (
        ok,
        format!(
            "single frame: {} elements (record finder {}; same set {}); Cayley step: {} (record finder {}; same set {})",
            fr.len(), rf.len(), same_f, ca.len(), rc.len(), same_c
        ),
    )
}

/// GA2: `K` is found, `W = V`, `j = -1`.
fn ga2(ctx: &Ctx) -> (bool, String) {
    let g = ctx.grp(Dy::Beat);
    let kn = normalize(&ctx.v);
    let found = g.iter().any(|e| e.j == 2 && e.perm == RHO && e.sign == PLUS && e.n == N0 && e.eta == 1 && e.tau == 1 && normalize(&e.w0) == kn);
    (found, format!("record beat, three starts: exact group of order {}; K (P = rho, j = -1, W = V) found: {}", g.len(), found))
}

/// GA3: on `P (x) X` the finder returns `1 (x) X`; on `U(3k)` it returns the diagonal translation `(2 pi/3)(1,1,1)` as a
/// colour-commuting order-3 element. AMBIGUOUS: the in-class "positive plant" is a control that must come out green, so
/// it is part of the clean gate; the negative plant `P (x) T2` is the gate's plant (it must return 0).
fn ga3(ctx: &Ctx) -> (bool, String) {
    let f = ctx.f;
    let ks = ctx.ksym();
    let gx = reg_extend(ctx.grp(Dy::Beat), REG_X);
    let ox = order3_outside_k(&gx, &ks, 3, f);
    let mut ix = ident(f);
    ix.reg = REG_X;
    let has_x = ox.iter().any(|e| el_eq(e, &ix));
    let gu = ctx.grp(Dy::Beat3k);
    let ou = order3_outside_k(gu, &ks, 3, f);
    let diag = el(0, ID3, PLUS, [2, 2, 2], m_id(f), Gk::One);
    let has_diag = ou.iter().any(|e| el_eq(e, &diag));
    (
        has_x && has_diag,
        format!(
            "P (x) X: {} order-3 colour-commuting elements outside <K>, 1 (x) X among them: {}; U(3k): group of order {}, {} order-3 colour-commuting elements outside <K>, the diagonal translation among them (matched as the element with start shift j = 0): {}",
            ox.len(), has_x, gu.len(), ou.len(), has_diag
        ),
    )
}

/// GA-L: the local class returns `L` and `T`, and (GL1) `L^3 = +-D^-1`, `K = +-L T^-1` exactly.
fn ga_l(ctx: &Ctx, g1: &Gl1, els: &[El]) -> (bool, String) {
    let smp = samples3(&ctx.pts40);
    let l = el_l(&ctx.v, Gk::First(-1));
    let t = el_t(ctx.f, Gk::First(-1));
    let has_l = els.iter().any(|e| rel_proj(&[(*e, false)], &[(l, false)], Dy::Beat, &smp));
    let has_t = els.iter().any(|e| rel_proj(&[(*e, false)], &[(t, false)], Dy::Beat, &smp));
    (
        has_l && has_t && g1.l3.is_some() && g1.klt.is_some(),
        format!("{} exact elements of the class; L returned: {}; T returned: {}; L^3 = {}D^-1; K = {}L T^-1", els.len(), has_l, has_t, sg(g1.l3), sg(g1.klt)),
    )
}

/// GA4: every reported element holds at the 40 points exactly (re-verified).
fn ga4(ctx: &Ctx) -> (bool, String) {
    let all: Vec<El> = ctx.grp(Dy::Beat).iter().chain(ctx.local().iter()).cloned().collect();
    let bad = all.iter().filter(|e| !is_exact_el(e, Dy::Beat, &ctx.pts40)).count();
    (bad == 0 && !all.is_empty(), format!("{} reported elements (constant and local, record beat) re-verified at 40 points x 3 starts; {} fail", all.len(), bad))
}

/// GC1: `|O_h| = 48`, `|D_6h| = 24`, with 8 and 2 order-3 elements.
fn gc1() -> (bool, String) {
    let oh = o_h();
    let dh = d_6h();
    let (_, o3h) = holds_z3z3(&oh, 3);
    let (_, o3d) = holds_z3z3(&dh, 3);
    (oh.len() == 48 && dh.len() == 24 && o3h == 8 && o3d == 2, format!("|O_h| = {} ({} of order 3); |D_6h| = {} ({} of order 3)", oh.len(), o3h, dh.len(), o3d))
}

/// GC2: `U(3k)` equals the record's beat at `3k` exactly (frame by frame, at 40 points), and its 27 translations by
/// `(2 pi/3) n` are exact (pure translations, `W = 1`, at 9 sparse points, every start). AMBIGUOUS: the equality is
/// checked frame by frame (the beat is the product of the three frames; the whole beat at these points would leave
/// i128), and the translation count uses `W = 1`.
fn gc2(ctx: &Ctx, plant: bool) -> (bool, usize, String) {
    let f = ctx.f;
    let mut a_ok = true;
    for h in &ctx.half5 {
        let p3 = triple_full(h);
        for o in ORD {
            if designed_frame(h, o, plant) != frame_cf(&p3, o) {
                a_ok = false;
            }
        }
    }
    let sparse = sparse_points(f);
    let mut count = 0usize;
    for nidx in 0..27usize {
        let n = [2 * (nidx / 9) as i64, 2 * ((nidx / 3) % 3) as i64, 2 * (nidx % 3) as i64];
        let mut ok = true;
        'q: for h in &sparse {
            let h2 = htrans(h, n);
            for s in 0..3 {
                if designed_beat(&h2, s, plant) != designed_beat(h, s, plant) {
                    ok = false;
                    break 'q;
                }
            }
        }
        if ok {
            count += 1;
        }
    }
    (a_ok && count == 27, count, format!("designed frames = record frames at 3k on 40 points: {}; exact translations by (2pi/3)n: {} of 27", a_ok, count))
}

/// GB1: the frame at `s = 0` reproduces CELL1's `0.19387, 0.38874, 0.72030` within `1e-4` relative (at G = 256).
fn gb1(ctx: &Ctx) -> (bool, String) {
    let v = ctx.gb1vals();
    let rel: Vec<f64> = (0..3).map(|a| ((v[a] - CELL1_K[a]) / CELL1_K[a]).abs()).collect();
    (rel.iter().all(|&r| r <= 1e-4), format!("frame cut entropies {:.6} {:.6} {:.6}; relative deviations {:.1e} {:.1e} {:.1e} (bar 1e-4)", v[0], v[1], v[2], rel[0], rel[1], rel[2]))
}

/// GB2: `|E(s, a) - E(s - 1, a + 1)| <= 1e-10` at every grid.
fn gb2(ctx: &Ctx) -> (bool, String) {
    let d = gb2_dev(ctx.bvals(), false);
    (d <= 1e-10, format!("max |E(s,a) - E(s-1,a+1)| over 9 pairs x 3 grids = {:.3e} (bar 1e-10)", d))
}

// =====================================================================================================================
// the plants
// =====================================================================================================================

const PLANTS: [(&str, &str, &str); 13] = [
    ("gl1-l-noinv", "GL1", "L built with V F_first in place of V F_first^-1 must fail [L, D] = 0"),
    ("gl1-t-right", "GL1", "T built with the rightmost frame in place of the leftmost must fail [T, D] = 0"),
    ("gl2-pad", "GL2", "a fixed node's fibre padded to dimension 6 with two copies of itself must fail the equal-multiplicity test"),
    ("ls3-flip-now", "LS3", "the even sign flip with its spin rotation omitted (W = 1) must fail to be exact"),
    ("ga1-tau", "GA1", "tau fixed at +1 must give 32 on the single frame"),
    ("ga2-vinv", "GA2", "V^-1 in place of V must fail at every point"),
    ("ga3-t2", "GA3", "on P (x) T2 the finder must return 0 order-3 elements outside <K>"),
    ("gal-depth0", "GA-L", "depth zero must return neither L nor T"),
    ("ga4-eta", "GA4", "one element with eta flipped must be rejected"),
    ("gc1-rho2", "GC1/CS1", "<rho> x <rho> on R^6 must be found to hold Z_3 x Z_3"),
    ("gc2-substep", "GC2", "one sub-step left at its original size must break the 27 translations"),
    ("gb1-p4", "GB1", "CELL1's P4 (one outer half-step's phase reversed) must give ln 2 to 1e-5"),
    ("gb2-swap", "GB2", "a swap of two axes in place of the cycle must exceed the bar at least once"),
];

/// Runs one plant; `true` when it turns its gate red as the stake requires.
fn run_plant(ctx: &Ctx, name: &str) -> (bool, String) {
    let f = ctx.f;
    match name {
        "gl1-l-noinv" | "gl1-t-right" => {
            let r = gl1(ctx, Some(name));
            let hit = if name == "gl1-l-noinv" { r.ld != Some(1) } else { r.td != Some(1) };
            (hit && !r.green, gl1_detail(&r))
        }
        "gl2-pad" => {
            let (ok, d, _) = gl2(ctx, true);
            (!ok, d)
        }
        "ls3-flip-now" => {
            let e = el(0, ID3, [-1, -1, 1], N0, m_id(f), Gk::One);
            let ex = is_exact_el(&e, Dy::Beat, &ctx.pts40);
            (!ex, format!("z flip with W = 1 exact: {}", ex))
        }
        "ga1-tau" => {
            let fr = matrix_stage(Dy::Frame, &ctx.pts40, ctx.surv(Dy::Frame), &ctx.table, &[Gk::One], &[1]);
            (fr.len() == 32, format!("tau fixed at +1: {} elements (clean 64, plant must give 32)", fr.len()))
        }
        "ga2-vinv" => {
            let mut e = el_k(&ctx.v);
            e.w0 = m_dag(&ctx.v);
            let fails = ctx.pts40.iter().filter(|p| !is_exact_el(&e, Dy::Beat, std::slice::from_ref(*p))).count();
            (fails == ctx.pts40.len(), format!("K with V^-1 fails at {} of {} points", fails, ctx.pts40.len()))
        }
        "ga3-t2" => {
            let gt = reg_extend(ctx.grp(Dy::Beat), REG_T2);
            let ot = order3_outside_k(&gt, &ctx.ksym(), 3, f);
            (ot.is_empty(), format!("P (x) T2: group of order {}; {} order-3 colour-commuting elements outside <K>", gt.len(), ot.len()))
        }
        "gal-depth0" => {
            let g0els = matrix_stage(Dy::Beat, &ctx.pts40, ctx.surv(Dy::Beat), &ctx.table, &[Gk::One], &[1, -1]);
            let smp = samples3(&ctx.pts40);
            let l = el_l(&ctx.v, Gk::First(-1));
            let t = el_t(f, Gk::First(-1));
            let has_l = g0els.iter().any(|e| rel_proj(&[(*e, false)], &[(l, false)], Dy::Beat, &smp));
            let has_t = g0els.iter().any(|e| rel_proj(&[(*e, false)], &[(t, false)], Dy::Beat, &smp));
            (!has_l && !has_t, format!("depth zero: {} elements; L returned: {}; T returned: {}", g0els.len(), has_l, has_t))
        }
        "ga4-eta" => {
            let id = ident(f);
            match ctx.grp(Dy::Beat).iter().find(|e| !el_eq(e, &id)) {
                Some(e) => {
                    let mut x = *e;
                    x.eta = -x.eta;
                    let ex = is_exact_el(&x, Dy::Beat, &ctx.pts40);
                    (!ex, format!("{} with eta flipped exact: {}", describe(e), ex))
                }
                None => (false, "no non-identity element to plant on".to_string()),
            }
        }
        "gc1-rho2" => {
            let g = rho_x_rho();
            let (h, o3) = holds_z3z3(&g, 6);
            (h, format!("<rho> x <rho> on R^6: order {}, {} of order 3, holds Z_3 x Z_3: {}", g.len(), o3, h))
        }
        "gc2-substep" => {
            let (_, count, d) = gc2(ctx, true);
            (count < 27, d)
        }
        "gb1-p4" => {
            eprintln!("[arm B] GB1 plant P4: wrong-sign frame, axis 0, G = 128");
            let v = k_cell_b(Band::FrameWrong, 0, 128, LFAC, LCAP);
            let ln2 = std::f64::consts::LN_2;
            let red = ((v - CELL1_K[0]) / CELL1_K[0]).abs() > 1e-4;
            ((v - ln2).abs() <= 1e-5 && red, format!("P4 gives {:.7} (ln 2 = {:.7}, |diff| {:.1e}, bar 1e-5); GB1 red under it: {}", v, ln2, (v - ln2).abs(), red))
        }
        "gb2-swap" => {
            let d = gb2_dev(ctx.bvals(), true);
            (d > 1e-10, format!("max |E(s,a) - E(s-1,swap(a))| = {:.3e} (bar 1e-10)", d))
        }
        _ => (false, format!("unknown plant {}", name)),
    }
}

// =====================================================================================================================
// log and files
// =====================================================================================================================

struct Log {
    buf: String,
}
impl Log {
    fn new() -> Log {
        Log { buf: String::new() }
    }
    fn p(&mut self, s: impl AsRef<str>) {
        let s = s.as_ref();
        println!("{}", s);
        self.buf.push_str(s);
        self.buf.push('\n');
    }
}

struct GateR {
    name: &'static str,
    arm: char,
    green: bool,
    detail: String,
}

fn cmd_gates(out: &Path, plant: Option<String>) -> i32 {
    let ctx = Ctx::new();
    if let Some(name) = plant {
        if !PLANTS.iter().any(|p| p.0 == name) {
            eprintln!("unknown plant {}; plants: {}", name, PLANTS.iter().map(|p| p.0).collect::<Vec<_>>().join(", "));
            return 2;
        }
        let (conv, d) = run_plant(&ctx, &name);
        println!("PLANT {} -> {}: {}", name, if conv { "its gate RED (convicted)" } else { "its gate NOT red (NOT convicted)" }, d);
        return if conv { 0 } else { 1 };
    }
    std::fs::create_dir_all(out).expect("cannot create the output directory");
    let _ = std::fs::remove_file(out.join("GATES.marker"));
    let mut log = Log::new();
    log.p("THREE-FAMILIES-1 gates (conformance/unify/THREE_FAMILIES1_STAKE.md)");
    log.p(format!("source fnv64 {:016x}", fnv(SRC.as_bytes())));
    let mut gates: Vec<GateR> = Vec::new();
    let mut push = |log: &mut Log, name: &'static str, arm: char, green: bool, detail: String| {
        log.p(format!("GATE {:<5} [{}] {}  {}", name, arm, if green { "GREEN" } else { "RED" }, detail));
        gates.push(GateR { name, arm, green, detail });
    };
    let (ok, d) = g0(&ctx);
    push(&mut log, "G0", 'I', ok, d);
    let r1 = gl1(&ctx, None);
    push(&mut log, "GL1", 'L', r1.green, gl1_detail(&r1));
    let (ok, d, _) = gl2(&ctx, false);
    push(&mut log, "GL2", 'L', ok, d);
    let (ok, d) = ga1(&ctx);
    push(&mut log, "GA1", 'A', ok, d);
    let (ok, d) = ga2(&ctx);
    push(&mut log, "GA2", 'A', ok, d);
    let (ok, d) = ga3(&ctx);
    push(&mut log, "GA3", 'A', ok, d);
    let (ok, d) = ga_l(&ctx, &r1, ctx.local());
    push(&mut log, "GA-L", 'A', ok, d);
    let (ok, d) = ga4(&ctx);
    push(&mut log, "GA4", 'A', ok, d);
    let (ok, d) = gc1();
    push(&mut log, "GC1", 'C', ok, d);
    let (ok, _, d) = gc2(&ctx, false);
    push(&mut log, "GC2", 'C', ok, d);
    // arm B: the run itself (GB2 is a gate on it), then GB1
    let bv: Vec<[f64; 3]> = ctx.bvals().to_vec();
    let g1v = ctx.gb1vals();
    let mut bt = String::new();
    bt.push_str("# THREE-FAMILIES-1 arm B: E(s, a) nats per boundary cell, beat started at s, cut normal to axis a; columns G = 64, 128, 256 (Lfac 16, Lcap 96)\n");
    for s in 0..3 {
        for a in 0..3 {
            let r = bv[3 * s + a];
            bt.push_str(&format!("E {} {} {:.17e} {:.17e} {:.17e}\n", s, a, r[0], r[1], r[2]));
        }
    }
    bt.push_str(&format!("GB1 frame G=256 {:.17e} {:.17e} {:.17e}\n", g1v[0], g1v[1], g1v[2]));
    std::fs::write(out.join("B_VALUES.txt"), &bt).expect("cannot write B_VALUES.txt");
    let (ok, d) = gb1(&ctx);
    push(&mut log, "GB1", 'B', ok, d);
    let (ok, d) = gb2(&ctx);
    push(&mut log, "GB2", 'B', ok, d);
    drop(push);
    let mut conv_all = true;
    for (name, gate, what) in PLANTS.iter() {
        let (conv, d) = run_plant(&ctx, name);
        conv_all &= conv;
        log.p(format!("PLANT {:<13} gate {:<7} {}  ({}): {}", name, gate, if conv { "CONVICTED (gate red)" } else { "NOT CONVICTED" }, what, d));
    }
    let arm_green = |arms: &[char]| gates.iter().filter(|g| arms.contains(&g.arm)).all(|g| g.green);
    let la = arm_green(&['I', 'L', 'A']);
    let c_ok = arm_green(&['C']);
    let b_ok = arm_green(&['B']);
    let red: Vec<&str> = gates.iter().filter(|g| !g.green).map(|g| g.name).collect();
    log.p(format!("SUMMARY gates I/L/A {}; C {}; B {}; red: {:?}; plants {}", if la { "GREEN" } else { "RED" }, if c_ok { "GREEN" } else { "RED" }, if b_ok { "GREEN" } else { "RED" }, red, if conv_all { "all convicted" } else { "NOT all convicted" }));
    // AMBIGUOUS: the stake says a failure of arm C's or B's gates blocks only its own outcome ("Arms C and B report NOT
    // READ on their own rows"); the marker is therefore written when G0 and arms L and A are green and every plant is
    // convicted, and records C's and B's gate state for `read`. Under the brief's stricter reading (every clean gate)
    // a red C or B gate would withhold the marker.
    let write_marker = la && conv_all;
    if !write_marker {
        log.p("NO MARKER: a gate of G0, arm L or arm A is red, or a plant is not convicted");
    } else {
        log.p("MARKER written: GATES.marker");
    }
    std::fs::write(out.join("GATES.txt"), &log.buf).expect("cannot write GATES.txt");
    if write_marker {
        let m = format!(
            "three_families1 gates marker\nsource_fnv={:016x}\nlog_fnv={:016x}\nbvalues_fnv={:016x}\narm_L_A_gates=GREEN\narm_C_gates={}\narm_B_gates={}\nplants_convicted={}/{}\n",
            fnv(SRC.as_bytes()),
            fnv(log.buf.as_bytes()),
            fnv(bt.as_bytes()),
            if c_ok { "GREEN" } else { "RED" },
            if b_ok { "GREEN" } else { "RED" },
            PLANTS.len(),
            PLANTS.len()
        );
        std::fs::write(out.join("GATES.marker"), m).expect("cannot write GATES.marker");
        0
    } else {
        1
    }
}

// =====================================================================================================================
// read
// =====================================================================================================================

fn cmd_read(out: &Path) -> i32 {
    let marker = match std::fs::read_to_string(out.join("GATES.marker")) {
        Ok(s) => s,
        Err(_) => {
            eprintln!("REFUSED: no GATES.marker in {}. Run `gates` first; the marker is written only when G0 and the gates of arms L and A are green and every plant is convicted.", out.display());
            return 3;
        }
    };
    let kv = |key: &str| -> Option<String> {
        let pre = format!("{}=", key);
        marker.lines().find_map(|l| l.strip_prefix(pre.as_str()).map(|s| s.trim().to_string()))
    };
    let src = format!("{:016x}", fnv(SRC.as_bytes()));
    if kv("source_fnv") != Some(src.clone()) {
        eprintln!("REFUSED: the marker was written by a different source (marker {:?}, this file {})", kv("source_fnv"), src);
        return 3;
    }
    let logtxt = std::fs::read_to_string(out.join("GATES.txt")).unwrap_or_default();
    if kv("log_fnv") != Some(format!("{:016x}", fnv(logtxt.as_bytes()))) {
        eprintln!("REFUSED: GATES.txt does not match the marker's fingerprint");
        return 3;
    }
    let btxt = std::fs::read_to_string(out.join("B_VALUES.txt")).unwrap_or_default();
    if kv("bvalues_fnv") != Some(format!("{:016x}", fnv(btxt.as_bytes()))) {
        eprintln!("REFUSED: B_VALUES.txt does not match the marker's fingerprint");
        return 3;
    }
    let c_gates = kv("arm_C_gates") == Some("GREEN".to_string());
    let b_gates = kv("arm_B_gates") == Some("GREEN".to_string());
    let ctx = Ctx::new();
    let f = ctx.f;
    let mut log = Log::new();
    log.p("THREE-FAMILIES-1 read (conformance/unify/THREE_FAMILIES1_STAKE.md)");
    log.p(format!("marker: source fnv64 {}, gates of G0/L/A GREEN, C {}, B {}, plants {}", src, if c_gates { "GREEN" } else { "RED" }, if b_gates { "GREEN" } else { "RED" }, kv("plants_convicted").unwrap_or_default()));
    log.p("Every count below is exact (arms L, A, C) unless marked f64 (arm B and the node census).");
    log.p("");

    // ------------------------------------------------------------------ arm L
    log.p("== Arm L, the screw");
    let nr = node_read(&ctx.nodes, false);
    let f5_trip = nr.trip_f.iter().filter(|x| x.eq_mult).count();
    let f5_fix = nr.fixed_f.iter().filter(|x| x.eq_mult).count();
    let ls1 = nr.fixed.len() == 6 && nr.triples.len() == 10 && f5_trip == 10 && f5_fix == 0;
    log.p(format!(
        "LS1 (count): L-orbits on the 36 nodes at start 0: {} of size 1, {} of size 3; F5 holds on {} of {} triples and on {} of {} fixed nodes. Staked: 6, 10; 10 and 0. -> {}",
        nr.fixed.len(), nr.triples.len(), f5_trip, nr.triples.len(), f5_fix, nr.fixed.len(), if ls1 { "HOLDS" } else { "FAILS" }
    ));
    for (t, fb) in nr.triples.iter().zip(nr.trip_f.iter()) {
        log.p(format!("  triple {} / {} / {}: {}", ctx.nodes[t[0]].name, ctx.nodes[t[1]].name, ctx.nodes[t[2]].name, fib_mults(fb)));
    }
    for (&i, fb) in nr.fixed.iter().zip(nr.fixed_f.iter()) {
        let (a1, b1) = fb.tr1.val();
        log.p(format!("  fixed {}: fibre dimension {}, W^3 sign {}, tr W = {:.4}{:+.4}i", ctx.nodes[i].name, fb.dim, sg(fb.eps), a1, b1));
    }
    let l2 = ls2();
    // AMBIGUOUS: the L-orbits of LS2 are read at start 0 (the held list is the start-0 beat's); a K-orbit through a held
    // pattern is (k, 0), (rho k, 2), (rho^2 k, 1), read together as (sum of cumulative turns at place 5)/(sum of totals).
    let ls2_holds = l2.on_grid && l2.n_modes == 108 && l2.n_lorb == 36 && l2.l_third == 36 && l2.n_korb == 108 && l2.k_third == 0 && l2.k_single == 108;
    log.p(format!(
        "LS2 (colour): {} held patterns (all on the 2pi/8 grid: {}); L-orbits of size 3: {} (fixed {}, open {}), fraction 1/3 on {} of them; K-orbits: {}, fraction 1/3 on {}, equal to the pattern's single-copy fraction on {}. Staked: 36 of 36; 0 of 108; 108 of 108 (exact, Q(sqrt 2)). -> {}",
        l2.n_modes, l2.on_grid, l2.n_lorb, l2.l_fixed, l2.l_open, l2.l_third, l2.n_korb, l2.k_third, l2.k_single, if ls2_holds { "HOLDS" } else { "FAILS" }
    ));
    for s in &l2.lines {
        log.p(s.clone());
    }
    // LS3
    let smp = samples3(&ctx.pts40);
    let d = Dy::Beat;
    let k = el_k(&ctx.v);
    let l = el_l(&ctx.v, Gk::First(-1));
    let t = el_t(f, Gk::First(-1));
    let loc = ctx.local();
    // AMBIGUOUS: "elements outside <K> and <L>" is read literally: in neither <K> nor <L> (so T, which is in <K, L>,
    // counts as outside). Membership is tested against 1, K, K^2, L, L^-1, L^2 up to sign at the 40 points.
    let members: Vec<Vec<(El, bool)>> = vec![vec![], vec![(k, false)], vec![(k, false), (k, false)], vec![(l, false)], vec![(l, true)], vec![(l, false), (l, false)]];
    let mut outside: Vec<(El, bool)> = Vec::new();
    for e in loc {
        if members.iter().any(|m| rel_proj(&[(*e, false)], m, d, &smp)) {
            continue;
        }
        let c = rel_exact(&[(*e, false), (l, false)], &[(l, false), (*e, false)], d, &smp).is_some();
        outside.push((*e, c));
    }
    let is_flip = |e: &El| e.g == Gk::One && e.j == 0 && e.perm == ID3 && e.n == N0 && e.sign.iter().filter(|&&x| x < 0).count() == 2;
    let flips: Vec<&El> = loc.iter().filter(|e| is_flip(*e)).collect();
    let fl_l = flips.iter().filter(|e| rel_exact(&[(***e, false), (l, false)], &[(l, false), (***e, false)], d, &smp).is_some()).count();
    let fl_t = flips.iter().filter(|e| rel_exact(&[(***e, false), (t, false)], &[(t, false), (***e, false)], d, &smp).is_some()).count();
    let ls3_staked = flips.len() == 3 && fl_l == 0 && fl_t == 3;
    let l_comm_all = outside.iter().all(|x| x.1);
    let l_fails_some = outside.iter().any(|x| !x.1);
    log.p(format!(
        "LS3 (F0'): the local-class finder returns {} exact elements on the three-start carrier; {} lie outside <K> and <L>, of which {} commute with L up to sign. Even sign flips found: {}; commuting with L: {}; with T: {}. Staked: 0 with L, 3 with T (exact, 40 points). -> {}",
        loc.len(), outside.len(), outside.iter().filter(|x| x.1).count(), flips.len(), fl_l, fl_t, if ls3_staked { "HOLDS" } else { "FAILS" }
    ));
    for e in loc {
        log.p(format!("  exact: {}", describe(e)));
    }
    for (e, c) in &outside {
        log.p(format!("  outside <K>, <L>: commutes with L: {}  {}", c, describe(e)));
    }
    let l_branch = if !ls1 {
        "L-OTHER"
    } else if l_comm_all && (l2.k_third > 0 || l2.l_third < 36) {
        "L-FAMILY"
    } else if ls2_holds {
        "L-IS-COLOUR"
    } else if l_fails_some {
        "L-SPATIAL"
    } else {
        // AMBIGUOUS: the table has no row for (LS1 holds, LS2 not as staked, L commutes with every outside element,
        // and the thirds still single out L); named here rather than forced into a row.
        "L-NO-ROW"
    };
    log.p(format!("Arm L branch: {} (GL1, GL2 green per the marker)", l_branch));
    // STAKE_PASS3 (AMEND1): LS3's sign-flip count is reported beside the branch; it decides between L-FAMILY and
    // L-SPATIAL only if LS2 fails. The L table's rows and order are unchanged by the pass.
    log.p(format!("  beside it, LS3: {} of {} even sign flips commute with L up to sign, {} with T ({})", fl_l, flips.len(), fl_t, if ls3_staked { "as staked" } else { "NOT as staked" }));
    log.p("");

    // ------------------------------------------------------------------ arm A
    log.p("== Arm A, a second threefold with a constant W");
    let ks = ctx.ksym();
    let g1 = ctx.grp(Dy::Beat);
    let c1 = order3_outside_k(g1, &ks, 3, f);
    let g2 = ctx.grp(Dy::BeatOfBeats);
    let c2 = order3_outside_k(g2, &ks, 3, f);
    let cz = centralizer_k(g1, &ks, 3);
    let (census, off) = node_census(&ctx.nodes, &cz);
    let as1 = c1.is_empty();
    let as2 = c2.is_empty();
    log.p(format!("Reported: exact group of the record beat (three starts, constant class) of order {}; centralizer of K of order {}; its node orbits on the 36 nodes (f64 census) {:?}{}", g1.len(), cz.len(), census, if off > 0 { format!(", {} images off the node set", off) } else { String::new() }));
    for e in g1 {
        log.p(format!("  exact: {}", describe(e)));
    }
    log.p(format!("AS1: order-3 elements (up to sign) of the centralizer of K outside <K>: {}. Staked 0. -> {}", c1.len(), if as1 { "HOLDS" } else { "FAILS" }));
    log.p(format!("AS2 (A2, beat of beats, group of order {}): the same count: {}. Staked 0. -> {}", g2.len(), c2.len(), if as2 { "HOLDS" } else { "FAILS" }));
    let mut a_family = false;
    let mut a_label = false;
    for (c, g) in c1.iter().map(|c| (c, g1)).chain(c2.iter().map(|c| (c, g2))) {
        let fc = f_check(c, g, &ks, 3, f);
        log.p(format!("  candidate {}: F0' {} F4 {} F5 {}", describe(c), fc.f0p, fc.f4, fc.f5));
        if fc.f0p && fc.f4 && fc.f5 {
            a_family = true;
        }
        if !fc.f4 || !fc.f5 {
            a_label = true;
        }
    }
    let a_branch = if a_family {
        "A-FAMILY"
    } else if a_label {
        "A-LABEL"
    } else if as1 && as2 {
        "A-NONE"
    } else {
        "A-NO-ROW"
    };
    log.p(format!("Arm A branch: {} (GA1-GA4, GA-L green per the marker)", a_branch));
    log.p("");

    // ------------------------------------------------------------------ arm C
    log.p("== Arm C, an order-3 lattice element and the diagonal translation");
    let (h_oh, _) = holds_z3z3(&o_h(), 3);
    let (h_dh, _) = holds_z3z3(&d_6h(), 3);
    let cs1_count = (h_oh as usize) + (h_dh as usize);
    let cs1 = cs1_count == 0;
    log.p(format!("CS1: of the two holohedries O_h and D_6h (every lattice point group is a subgroup of one), {} hold Z_3 x Z_3. Staked 0. -> {}", cs1_count, if cs1 { "HOLDS" } else { "FAILS" }));
    let cs2_count = g1.iter().filter(|e| e.perm == ID3 && e.sign == PLUS && e.j == 0 && e.n != N0 && e.n.iter().all(|x| x % 2 == 0)).count();
    let cs2 = cs2_count == 0;
    log.p(format!("CS2: exact translations of the record beat by (2pi/3)n, n != 0: {}. Staked 0. -> {}", cs2_count, if cs2 { "HOLDS" } else { "FAILS" }));
    let gu = ctx.grp(Dy::Beat3k);
    let mut tr: Vec<[i64; 3]> = gu
        .iter()
        .filter(|e| e.perm == ID3 && e.sign == PLUS && e.j == 0 && e.eta == 1 && e.tau == 1 && m_is_scalar(&e.w0).is_some() && e.n.iter().all(|x| x % 2 == 0))
        .map(|e| e.n)
        .collect();
    tr.sort();
    tr.dedup();
    let rho_n = |n: [i64; 3]| [n[2], n[0], n[1]];
    let blind: Vec<[i64; 3]> = tr.iter().cloned().filter(|&n| rho_n(n) == n).collect();
    let ksym_c = ctx.ksym();
    let blind_commute = tr.iter().all(|&n| {
        let te = el(0, ID3, PLUS, n, m_id(f), Gk::One);
        el_eq(&compose(&te, &ksym_c, 3), &compose(&ksym_c, &te, 3)) == (rho_n(n) == n)
    });
    let (mut fixed_n, mut triples_n) = (0usize, 0usize);
    let mut seen: Vec<[i64; 3]> = Vec::new();
    for &n in &tr {
        if seen.contains(&n) {
            continue;
        }
        let a = rho_n(n);
        let b = rho_n(a);
        if a == n {
            fixed_n += 1;
            seen.push(n);
        } else {
            triples_n += 1;
            seen.push(n);
            seen.push(a);
            seen.push(b);
        }
    }
    let fine_nodes = tr.len() * nr.count;
    let cs3 = tr.len() == 27 && fine_nodes == 972 && blind == vec![[0, 0, 0], [2, 2, 2], [4, 4, 4]] && blind_commute && fixed_n == 3 && triples_n == 8;
    log.p(format!(
        "CS3: U(3k) (group of order {}) has {} exact translations by (2pi/3)n and {} x {} = {} fine-zone nodes; colour-blind (commuting with K) translations {:?} (the diagonal Z_3: {}); under colour the translations fall into {} fixed and {} triples. Staked 27, 972, the diagonal Z_3, 3 + 8. -> {}",
        gu.len(), tr.len(), tr.len(), nr.count, fine_nodes, blind, blind_commute, fixed_n, triples_n, if cs3 { "HOLDS" } else { "FAILS" }
    ));
    let c_branch = if !c_gates {
        "NOT READ"
    } else if cs1 && cs2 && cs3 {
        // C-FAMILY needs an object named in an amendment committed before the run; none is named, so it cannot fire.
        "C-TRIVIAL-TASTE"
    } else if cs1 && cs2 {
        "C-COLOUR-ONLY"
    } else {
        "C-NO-ROW"
    };
    log.p(format!("Arm C branch: {} (C-FAMILY cannot fire: no coupling object is named in an amendment)", c_branch));
    log.p("");

    // ------------------------------------------------------------------ arm B
    log.p("== Arm B, the three axis cuts (f64)");
    let mut bv: Vec<[f64; 3]> = vec![[0.0; 3]; 9];
    let mut nb = 0;
    for line in btxt.lines() {
        let w: Vec<&str> = line.split_whitespace().collect();
        if w.len() == 6 && w[0] == "E" {
            let (s, a): (usize, usize) = (w[1].parse().unwrap_or(9), w[2].parse().unwrap_or(9));
            if s < 3 && a < 3 {
                for gi in 0..3 {
                    bv[3 * s + a][gi] = w[3 + gi].parse().unwrap_or(f64::NAN);
                }
                nb += 1;
            }
        }
    }
    // AMBIGUOUS: E_d is read at s = 0, a = d (G = 256); "the grid error" is the largest last-doubling change
    // |E(256) - E(128)| over the nine (s, a).
    let ed = [bv[0][2], bv[1][2], bv[2][2]];
    let grid_err = bv.iter().map(|r| (r[2] - r[1]).abs()).fold(0.0f64, f64::max);
    let mind = [(ed[0] - ed[1]).abs(), (ed[0] - ed[2]).abs(), (ed[1] - ed[2]).abs()].iter().cloned().fold(f64::INFINITY, f64::min);
    let bs1 = nb == 9 && mind > 10.0 * grid_err;
    log.p(format!("BS1: classes d = a - s: E_0 {:.6}, E_1 {:.6}, E_2 {:.6} (G = 256); min |E_d - E_d'| = {:.3e} against 10 x grid error {:.3e}. Staked distinct. -> {}", ed[0], ed[1], ed[2], mind, 10.0 * grid_err, if bs1 { "HOLDS" } else { "FAILS" }));
    for s in 0..3 {
        for a in 0..3 {
            let r = bv[3 * s + a];
            log.p(format!("  E(s={}, a={}) = {:.6} {:.6} {:.6} at G = 64, 128, 256", s, a, r[0], r[1], r[2]));
        }
    }
    let b_branch = if !b_gates {
        "NOT READ"
    } else if bs1 {
        "B-THREE-UNMAPPED"
    } else {
        "B-EQUAL"
    };
    log.p(format!("Arm B branch: {} (none of the values is read as a mass ratio)", b_branch));
    log.p("");
    log.p("== Arm M, the node-level relation: M-OWED (defined in STAKE_PASS3, not run in this campaign; to be staked in its own amendment if arm L fires L-FAMILY)");
    log.p("== Arm E: E-OWED (no walk object carrying an octonion or a sixth bit is staked)");
    log.p("");

    // ------------------------------------------------------------------ overall
    // STAKE_PASS3's table (AMEND1), first that applies: NOT READ (never here: the marker certifies L's and A's gates),
    // F (A-FAMILY or C-FAMILY; C-FAMILY cannot fire), S (L-FAMILY), Q, P, T, U, N.
    let overall = if a_branch == "A-FAMILY" || c_branch == "C-FAMILY" {
        "F, three families, exactly related"
    } else if l_branch == "L-FAMILY" {
        "S, the screw is a family map, its node relation owed (arm M)"
    } else if a_branch == "A-LABEL" {
        "Q, an exact colour-blind threefold that changes charge"
    } else if l_branch == "L-SPATIAL" {
        "P, an exact colour-blind threefold that is spatial"
    } else if c_branch == "C-TRIVIAL-TASTE" {
        "T, 27 identical cosets"
    } else if b_branch == "B-THREE-UNMAPPED" {
        "U, three frame-time readings (not families)"
    } else {
        "N, no candidate gives three"
    };
    let mut beside = Vec::new();
    if c_branch == "NOT READ" {
        beside.push("arm C NOT READ");
    }
    if b_branch == "NOT READ" {
        beside.push("arm B NOT READ");
    }
    log.p(format!("OVERALL OUTCOME: {}{}", overall, if beside.is_empty() { String::new() } else { format!("  [{}]", beside.join("; ")) }));
    log.p(format!("Arms: L {}, A {}, C {}, B {}, M M-OWED, E E-OWED", l_branch, a_branch, c_branch, b_branch));
    std::fs::write(out.join("READ.txt"), &log.buf).expect("cannot write READ.txt");
    0
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut out = PathBuf::from("../conformance/unify/three_families1");
    let mut cmd: Option<String> = None;
    let mut plant: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                i += 1;
                out = PathBuf::from(args.get(i).expect("--out needs a directory"));
            }
            "--plant" => {
                i += 1;
                plant = Some(args.get(i).expect("--plant needs a name").clone());
            }
            s if cmd.is_none() => cmd = Some(s.to_string()),
            s => {
                eprintln!("unknown argument {}", s);
                std::process::exit(2);
            }
        }
        i += 1;
    }
    let code = match cmd.as_deref() {
        Some("gates") => cmd_gates(&out, plant),
        Some("read") => {
            if plant.is_some() {
                eprintln!("--plant belongs to `gates`");
                2
            } else {
                cmd_read(&out)
            }
        }
        _ => {
            eprintln!("usage: three_families1 gates [--plant NAME] [--out DIR] | read [--out DIR]");
            2
        }
    };
    std::process::exit(code);
}

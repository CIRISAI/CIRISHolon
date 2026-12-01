//! GENERATIONS1: the doublers of the three-axis walk, counted, split by symmetry, and asked whether they
//! group in threes. Stakes, the exact group definitions and the paper counts are in
//! `conformance/unify/GENERATIONS1_STAKE.md` (with its dated CORRECTION); results in `GENERATIONS1_RESULTS.md`.
//!
//! The frame step is `U(q) = s - i v.sigma` with, for the order `(a, b, c)` (axis `a` stepped first and last,
//! `b` second and fourth, `c` in the middle), `s = c_a c_b c_c`, `v_a = s_a c_b c_c`, `v_b = s_b c_c`, `v_c = s_c`.
//! Everything here is exact: integers at the zone corners (cos and sin are 0 or +-1), rationals elsewhere
//! (points with rational cos and sin), forward-mode dual numbers for the Jacobian. No floating point, no
//! dependencies.

use crate::charges::{conditions, Field, Switches, STANDARD_MODEL};
use std::ops::{Add, Div, Mul, Neg, Sub};

// ---------------------------------------------------------------------------------------------- numbers

/// A ring element the walk's formulas can be evaluated in.
pub trait Num: Copy + PartialEq + Add<Output = Self> + Sub<Output = Self> + Mul<Output = Self> + Neg<Output = Self> {
    fn int(n: i64) -> Self;
}

impl Num for i64 {
    fn int(n: i64) -> Self {
        n
    }
}

fn gcd(a: i128, b: i128) -> i128 {
    let (mut a, mut b) = (a.abs(), b.abs());
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// An exact rational (i128 numerator and positive denominator, always reduced).
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Rat {
    n: i128,
    d: i128,
}

impl Rat {
    pub fn new(n: i128, d: i128) -> Rat {
        assert!(d != 0, "zero denominator");
        let g = gcd(n, d).max(1);
        let s = if d < 0 { -1 } else { 1 };
        Rat { n: s * n / g, d: s * d / g }
    }
    pub fn is_zero(self) -> bool {
        self.n == 0
    }
    pub fn num(self) -> i128 {
        self.n
    }
    pub fn den(self) -> i128 {
        self.d
    }
}

impl Add for Rat {
    type Output = Rat;
    fn add(self, o: Rat) -> Rat {
        Rat::new(self.n * o.d + o.n * self.d, self.d * o.d)
    }
}
impl Sub for Rat {
    type Output = Rat;
    fn sub(self, o: Rat) -> Rat {
        Rat::new(self.n * o.d - o.n * self.d, self.d * o.d)
    }
}
impl Mul for Rat {
    type Output = Rat;
    fn mul(self, o: Rat) -> Rat {
        Rat::new(self.n * o.n, self.d * o.d)
    }
}
impl Div for Rat {
    type Output = Rat;
    fn div(self, o: Rat) -> Rat {
        Rat::new(self.n * o.d, self.d * o.n)
    }
}
impl Neg for Rat {
    type Output = Rat;
    fn neg(self) -> Rat {
        Rat { n: -self.n, d: self.d }
    }
}
impl Num for Rat {
    fn int(n: i64) -> Self {
        Rat { n: n as i128, d: 1 }
    }
}

/// A value and its three first derivatives (forward-mode), over the integers.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Dual {
    pub v: i64,
    pub d: [i64; 3],
}

impl Add for Dual {
    type Output = Dual;
    fn add(self, o: Dual) -> Dual {
        Dual { v: self.v + o.v, d: [self.d[0] + o.d[0], self.d[1] + o.d[1], self.d[2] + o.d[2]] }
    }
}
impl Sub for Dual {
    type Output = Dual;
    fn sub(self, o: Dual) -> Dual {
        Dual { v: self.v - o.v, d: [self.d[0] - o.d[0], self.d[1] - o.d[1], self.d[2] - o.d[2]] }
    }
}
impl Mul for Dual {
    type Output = Dual;
    fn mul(self, o: Dual) -> Dual {
        let mut d = [0; 3];
        for (i, di) in d.iter_mut().enumerate() {
            *di = self.v * o.d[i] + self.d[i] * o.v;
        }
        Dual { v: self.v * o.v, d }
    }
}
impl Neg for Dual {
    type Output = Dual;
    fn neg(self) -> Dual {
        Dual { v: -self.v, d: [-self.d[0], -self.d[1], -self.d[2]] }
    }
}
impl Num for Dual {
    fn int(n: i64) -> Self {
        Dual { v: n, d: [0; 3] }
    }
}

// ---------------------------------------------------------------------------------------------- the steps

/// A one-frame step of the walk (`U = s - i v.sigma`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Step {
    /// The palindromic split `A B C B A` with axis `order[0]` outermost, `order[1]` next, `order[2]` in the
    /// middle. The walk of the record is `Split([0, 1, 2])`.
    Split([usize; 3]),
    /// The symmetric single-exponent step in Cayley form, `h = (sin q_1, sin q_2, sin q_3)`:
    /// `U = (1 - i h.sigma/2) / (1 + i h.sigma/2)`. The three axes enter on equal footing.
    Cayley,
}

/// The six orders of the split walk.
pub fn all_orders() -> Vec<[usize; 3]> {
    vec![[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
}

/// `(s, v)` of the split step in any ring: `s = c_a c_b c_c`, `v_a = s_a c_b c_c`, `v_b = s_b c_c`, `v_c = s_c`.
pub fn split_sv<T: Num>(order: [usize; 3], c: [T; 3], s: [T; 3]) -> (T, [T; 3]) {
    let [a, b, k] = order;
    let mut v = [T::int(0); 3];
    v[a] = s[a] * c[b] * c[k];
    v[b] = s[b] * c[k];
    v[k] = s[k];
    (c[a] * c[b] * c[k], v)
}

/// `(s, v)` of the Cayley step at rational points.
pub fn cayley_sv(_c: [Rat; 3], s: [Rat; 3]) -> (Rat, [Rat; 3]) {
    let four = Rat::int(4);
    let hh = (s[0] * s[0] + s[1] * s[1] + s[2] * s[2]) / four;
    let den = Rat::int(1) + hh;
    ((Rat::int(1) - hh) / den, [s[0] / den, s[1] / den, s[2] / den])
}

/// `(s, v)` at rational `(cos, sin)` points.
pub fn eval_rat(step: Step, c: [Rat; 3], s: [Rat; 3]) -> (Rat, [Rat; 3]) {
    match step {
        Step::Split(o) => split_sv(o, c, s),
        Step::Cayley => cayley_sv(c, s),
    }
}

/// `(s, v)` with first derivatives, at a zone corner (integer cos, sin = 0). For the Cayley step the scalar
/// part and `v = h` are exact to first order at a corner, which is all the Jacobian needs.
pub fn eval_dual(step: Step, c: [Dual; 3], s: [Dual; 3]) -> (Dual, [Dual; 3]) {
    match step {
        Step::Split(o) => split_sv(o, c, s),
        Step::Cayley => (Dual::int(1), s),
    }
}

// ---------------------------------------------------------------------------------------------- the nodes

/// Number of the corner whose `j`-th momentum is `pi` iff bit `j` is set.
pub fn corner_bits(n: usize) -> [bool; 3] {
    [n & 1 != 0, n & 2 != 0, n & 4 != 0]
}

pub fn corner_index(b: [bool; 3]) -> usize {
    (b[0] as usize) | ((b[1] as usize) << 1) | ((b[2] as usize) << 2)
}

fn det3(m: [[i64; 3]; 3]) -> i64 {
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
}

/// A Weyl node at a zone corner.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Node {
    pub corner: [bool; 3],
    /// The quasi-energy of the node is pi (the scalar part is -1), else 0.
    pub eps_pi: bool,
    /// Chirality: sign of `det( s J )`, `J` the Jacobian of `v` (the handedness of `H = eps + s v.sigma`).
    pub chi: i64,
    /// `J^T J = 1`: speed one cell per frame in every direction.
    pub speed_one: bool,
    /// The raw sign of `det J` (the convention of LOOP.md; agrees with `chi` only where `s = +1`).
    pub raw_det_sign: i64,
}

/// All nodes of the step, by exact arithmetic at the 8 corners (there are no others: a node needs `s^2 = 1`,
/// which for the split walk is `|c_1 c_2 c_3| = 1`, which is every `|c_j| = 1`).
pub fn nodes(step: Step) -> Vec<Node> {
    let mut out = Vec::new();
    for n in 0..8 {
        let b = corner_bits(n);
        let mut c = [Dual::int(1); 3];
        let mut s = [Dual::int(0); 3];
        for j in 0..3 {
            let cj = if b[j] { -1 } else { 1 };
            c[j] = Dual::int(cj);
            let mut d = [0; 3];
            d[j] = cj; // d sin / dq = cos
            s[j] = Dual { v: 0, d };
        }
        let (sc, v) = eval_dual(step, c, s);
        if sc.v * sc.v != 1 || v.iter().any(|x| x.v != 0) {
            continue;
        }
        let j = [v[0].d, v[1].d, v[2].d];
        let det = det3(j);
        if det == 0 {
            continue;
        }
        let mut speed_one = true;
        for a in 0..3 {
            for bb in 0..3 {
                let g: i64 = (0..3).map(|r| j[r][a] * j[r][bb]).sum();
                if g != if a == bb { 1 } else { 0 } {
                    speed_one = false;
                }
            }
        }
        out.push(Node {
            corner: b,
            eps_pi: sc.v == -1,
            chi: sc.v * det.signum(), // sign det(sJ) = s^3 sign det J = s sign det J
            speed_one,
            raw_det_sign: det.signum(),
        });
    }
    out
}

/// Nodes of the naive lattice fermion `h_mu = sin p_mu` in `dim` dimensions: the zeros of `h` are the corners
/// `{0, pi}^dim` (sin vanishes only at multiples of pi); the Jacobian is `diag(cos p_mu)`, nonsingular at all of
/// them. Returns, for each, its bits and the chirality `prod cos p_mu` (the `gamma_5` sign).
pub fn naive_nodes(dim: usize) -> Vec<(Vec<bool>, i64)> {
    (0..1usize << dim)
        .map(|n| {
            let bits: Vec<bool> = (0..dim).map(|j| n >> j & 1 != 0).collect();
            let chi: i64 = bits.iter().map(|&b| if b { -1 } else { 1 }).product();
            (bits, chi)
        })
        .collect()
}

// ---------------------------------------------------------------------------------------------- exact maps

/// A candidate exact symmetry `q -> P q + pi n`, with spin rotation `V` (constant), `eta`, `tau`:
/// `U(P q + pi n) = eta V U(q)^tau V^{-1}`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Elem {
    /// `P` sends axis `j` to `+-` axis `perm[j]`: `q'_j = sign[j] q_{perm[j]} + pi shift[j]`.
    pub perm: [usize; 3],
    pub sign: [i64; 3],
    pub shift: [bool; 3],
    pub eta: i64,
    pub tau: i64,
}

fn perm_parity(p: [usize; 3]) -> i64 {
    let mut inv = 0;
    for i in 0..3 {
        for j in i + 1..3 {
            if p[i] > p[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 {
        1
    } else {
        -1
    }
}

impl Elem {
    pub fn det_p(&self) -> i64 {
        perm_parity(self.perm) * self.sign.iter().product::<i64>()
    }
    /// `tau det P`: the factor by which the element multiplies the chirality of a node (STAKE, CORRECTION).
    pub fn chi_factor(&self) -> i64 {
        self.tau * self.det_p()
    }
    pub fn is_identity_perm(&self) -> bool {
        self.perm == [0, 1, 2]
    }
    /// Where the corner `n` goes.
    pub fn act(&self, n: usize) -> usize {
        let b = corner_bits(n);
        let mut o = [false; 3];
        for j in 0..3 {
            o[j] = b[self.perm[j]] ^ self.shift[j];
        }
        corner_index(o)
    }
    /// `(cos, sin)` of the image point.
    pub fn transform<T: Num>(&self, c: [T; 3], s: [T; 3]) -> ([T; 3], [T; 3]) {
        let mut c2 = c;
        let mut s2 = s;
        for j in 0..3 {
            let eps = if self.shift[j] { -1 } else { 1 };
            c2[j] = T::int(eps) * c[self.perm[j]];
            s2[j] = T::int(eps * self.sign[j]) * s[self.perm[j]];
        }
        (c2, s2)
    }
}

/// All 48 signed permutations as `(perm, sign)`.
pub fn signed_perms() -> Vec<([usize; 3], [i64; 3])> {
    let perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    let mut out = Vec::new();
    for p in perms {
        for m in 0..8 {
            out.push((p, [if m & 1 != 0 { -1 } else { 1 }, if m & 2 != 0 { -1 } else { 1 }, if m & 4 != 0 { -1 } else { 1 }]));
        }
    }
    out
}

type M3 = [[Rat; 3]; 3];

fn det_r(m: &M3) -> Rat {
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
}

fn inv_r(m: &M3) -> Option<M3> {
    let d = det_r(m);
    if d.is_zero() {
        return None;
    }
    let mut a = [[Rat::int(0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let (i1, i2) = ((i + 1) % 3, (i + 2) % 3);
            let (j1, j2) = ((j + 1) % 3, (j + 2) % 3);
            // cofactor of (i, j), transposed into a[j][i]
            a[j][i] = (m[i1][j1] * m[i2][j2] - m[i1][j2] * m[i2][j1]) / d;
        }
    }
    Some(a)
}

fn mul_r(a: &M3, b: &M3) -> M3 {
    let mut o = [[Rat::int(0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            for k in 0..3 {
                o[i][j] = o[i][j] + a[i][k] * b[k][j];
            }
        }
    }
    o
}

fn rat_point(t: Rat) -> (Rat, Rat) {
    // the rational points of the circle: cos = (1 - t^2) / (1 + t^2), sin = 2 t / (1 + t^2)
    let one = Rat::int(1);
    let den = one + t * t;
    ((one - t * t) / den, (Rat::int(2) * t) / den)
}

/// Sample momenta (cos, sin per axis) with rational cos and sin, none at a corner.
fn samples() -> Vec<([Rat; 3], [Rat; 3])> {
    let ts = [
        Rat::new(1, 2),
        Rat::new(1, 3),
        Rat::new(2, 3),
        Rat::new(1, 4),
        Rat::new(3, 4),
        Rat::new(2, 1),
        Rat::new(-1, 2),
        Rat::new(-2, 3),
        Rat::new(3, 1),
        Rat::new(-1, 3),
    ];
    let l = ts.len();
    let mut out = Vec::new();
    for k in 0..40usize {
        let idx = [(k * 3 + 1) % l, (k * 7 + k / 5 + 2) % l, (k * 11 + k / 3 + 5) % l];
        let mut c = [Rat::int(0); 3];
        let mut s = [Rat::int(0); 3];
        for j in 0..3 {
            let (cj, sj) = rat_point(ts[idx[j]]);
            c[j] = cj;
            s[j] = sj;
        }
        out.push((c, s));
    }
    out
}

/// Is the element exact for the step, with its `(eta, tau)`? `U' = eta V U^tau V^{-1}` means, for `U = s - i v.sigma`,
/// `s(q') = eta s(q)` and `v(q') = eta tau R v(q)` for ONE proper rotation `R` (the spin rotation `V`, constant in
/// `q`), for every `q`. Decided on rational sample points: `R` is solved from three independent vectors and then
/// checked orthogonal, of determinant +1, and on all 40 samples, all in exact rational arithmetic.
pub fn is_exact(step: Step, e: &Elem) -> bool {
    let sm = samples();
    let mut src: Vec<[Rat; 3]> = Vec::new();
    let mut dst: Vec<[Rat; 3]> = Vec::new();
    for (c, s) in &sm {
        let (s0, v0) = eval_rat(step, *c, *s);
        let (c2, s2) = e.transform(*c, *s);
        let (s1, v1) = eval_rat(step, c2, s2);
        if s1 != Rat::int(e.eta) * s0 {
            return false;
        }
        src.push(v0);
        let f = Rat::int(e.eta * e.tau);
        dst.push([f * v1[0], f * v1[1], f * v1[2]]);
    }
    // R v_i = dst_i = eta tau v(q'_i): find three independent v_i
    let n = src.len();
    for i in 0..n {
        for j in i + 1..n {
            for k in j + 1..n {
                let m: M3 = [[src[i][0], src[j][0], src[k][0]], [src[i][1], src[j][1], src[k][1]], [src[i][2], src[j][2], src[k][2]]];
                if let Some(mi) = inv_r(&m) {
                    let w: M3 = [[dst[i][0], dst[j][0], dst[k][0]], [dst[i][1], dst[j][1], dst[k][1]], [dst[i][2], dst[j][2], dst[k][2]]];
                                        let r = mul_r(&w, &mi);
                    // orthogonal and proper
                    let mut rt = r;
                    for a in 0..3 {
                        for b in 0..3 {
                            rt[a][b] = r[b][a];
                        }
                    }
                    let p = mul_r(&rt, &r);
                    for a in 0..3 {
                        for b in 0..3 {
                            if p[a][b] != Rat::int(if a == b { 1 } else { 0 }) {
                                return false;
                            }
                        }
                    }
                    if det_r(&r) != Rat::int(1) {
                        return false;
                    }
                    for t in 0..n {
                        for a in 0..3 {
                            let x = r[a][0] * src[t][0] + r[a][1] * src[t][1] + r[a][2] * src[t][2];
                            if x != dst[t][a] {
                                return false;
                            }
                        }
                    }
                    return true;
                }
            }
        }
    }
    false
}

/// Every exact element of the step (48 signed permutations x 8 shifts x eta x tau tested).
pub fn exact_group(step: Step) -> Vec<Elem> {
    let mut out = Vec::new();
    for (perm, sign) in signed_perms() {
        for m in 0..8 {
            let shift = [m & 1 != 0, m & 2 != 0, m & 4 != 0];
            for eta in [1, -1] {
                for tau in [1, -1] {
                    let e = Elem { perm, sign, shift, eta, tau };
                    if is_exact(step, &e) {
                        out.push(e);
                    }
                }
            }
        }
    }
    out
}

/// The subgroups of the stake (with its CORRECTION).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Group {
    /// `n = 0`, `eta = +1`: the symmetries that fix the walk.
    G0,
    /// Every exact element.
    Full,
    /// `tau det P = +1`: nodes of the same chirality.
    Chi,
    /// `tau det P = +1` and `eta = +1`: the same chirality and quasi-energy.
    ChiEps,
}

impl Group {
    pub fn contains(self, e: &Elem) -> bool {
        match self {
            Group::G0 => e.shift == [false; 3] && e.eta == 1,
            Group::Full => true,
            Group::Chi => e.chi_factor() == 1,
            Group::ChiEps => e.chi_factor() == 1 && e.eta == 1,
        }
    }
}

/// Orbits of the corners under the elements of `group`, each orbit sorted, orbits sorted by smallest member.
pub fn orbits(elems: &[Elem], group: Group) -> Vec<Vec<usize>> {
    let mut parent: Vec<usize> = (0..8).collect();
    fn find(p: &mut Vec<usize>, x: usize) -> usize {
        let mut r = x;
        while p[r] != r {
            r = p[r];
        }
        let mut y = x;
        while p[y] != r {
            let nx = p[y];
            p[y] = r;
            y = nx;
        }
        r
    }
    for e in elems.iter().filter(|e| group.contains(e)) {
        for n in 0..8 {
            let (a, b) = (find(&mut parent, n), find(&mut parent, e.act(n)));
            if a != b {
                parent[a.max(b)] = a.min(b);
            }
        }
    }
    let mut sets: Vec<Vec<usize>> = Vec::new();
    let mut roots: Vec<usize> = Vec::new();
    for n in 0..8 {
        let r = find(&mut parent, n);
        match roots.iter().position(|&x| x == r) {
            Some(i) => sets[i].push(n),
            None => {
                roots.push(r);
                sets.push(vec![n]);
            }
        }
    }
    sets
}

/// Sorted orbit sizes.
pub fn orbit_sizes(elems: &[Elem], group: Group) -> Vec<usize> {
    let mut v: Vec<usize> = orbits(elems, group).iter().map(|s| s.len()).collect();
    v.sort();
    v
}

/// True when every element has the identity permutation: the group is then sign flips and shifts only, an
/// elementary abelian 2-group, so every orbit has 1, 2, 4 or 8 members and none has 3.
pub fn is_two_group(elems: &[Elem]) -> bool {
    elems.iter().all(|e| e.is_identity_perm())
}

// ---------------------------------------------------------------------------------------------- other routes

/// Real parameters of a unitary `n x n` mixing matrix after the `2n - 1` rephasings of the quark fields.
pub fn mixing_parameters(n: u64) -> u64 {
    if n == 0 {
        0
    } else {
        // n^2 parameters of U(n), less 2n - 1 phases that rephasing removes: (n - 1)^2
        n * n - (2 * n - 1)
    }
}

/// Rotation angles of the `n x n` mixing matrix: `n (n - 1) / 2` (those of the real orthogonal matrix).
pub fn mixing_angles(n: u64) -> u64 {
    n * n.saturating_sub(1) / 2
}

/// Physical CP phases: parameters less angles, `(n - 1)(n - 2) / 2`.
pub fn mixing_phases(n: u64) -> u64 {
    mixing_parameters(n) - mixing_angles(n)
}

/// The smallest number of generations whose mixing matrix has a CP phase.
pub fn smallest_n_with_cp_phase() -> u64 {
    (1..).find(|&n| mixing_phases(n) >= 1).unwrap()
}

/// `k` copies of the Standard Model generation: do all six conditions of CHARGES1 vanish?
pub fn k_generations_anomaly_free(k: usize) -> bool {
    let mut fields: Vec<Field> = Vec::new();
    for _ in 0..k {
        fields.extend_from_slice(&STANDARD_MODEL);
    }
    conditions(&fields).vanishes(Switches::ALL)
}

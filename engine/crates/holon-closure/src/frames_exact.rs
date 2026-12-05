//! The walk's frame in exact arithmetic (`holon_closure::frames_exact`), and programs over frames.
//!
//! `U(k) = A B C B A` as in [`crate::walk3::frame_matrix`], at the modes `k = 2 pi m / n` of an
//! `n`-grid, with entries in `Z[zeta]` over a power of two, `zeta = exp(i pi / N)`. Every integer
//! operation is checked: an overflow panics with `G3` in the message. Campaign BARRINGTON-1,
//! stake `conformance/omega/BARRINGTON1_STAKE.md`.

fn add(a: i64, b: i64) -> i64 {
    a.checked_add(b).expect("G3: checked add overflowed")
}
fn mul(a: i64, b: i64) -> i64 {
    a.checked_mul(b).expect("G3: checked mul overflowed")
}

/// An element of `Z[zeta]`, `zeta^N = -1`: `sum c[j] zeta^j`.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct Cyc<const N: usize> {
    pub c: [i64; N],
}

impl<const N: usize> Cyc<N> {
    pub const ZERO: Self = Cyc { c: [0; N] };
    /// `zeta^j`, any integer `j`.
    pub fn pow(j: i64) -> Self {
        let m = j.rem_euclid(2 * N as i64) as usize;
        let mut c = [0i64; N];
        if m < N {
            c[m] = 1;
        } else {
            c[m - N] = -1;
        }
        Cyc { c }
    }
    pub fn one() -> Self {
        Self::pow(0)
    }
    pub fn add(&self, o: &Self) -> Self {
        let mut c = [0i64; N];
        for j in 0..N {
            c[j] = add(self.c[j], o.c[j]);
        }
        Cyc { c }
    }
    pub fn sub(&self, o: &Self) -> Self {
        let mut c = [0i64; N];
        for j in 0..N {
            c[j] = add(self.c[j], o.c[j].checked_neg().expect("G3: checked neg overflowed"));
        }
        Cyc { c }
    }
    pub fn mul(&self, o: &Self) -> Self {
        let mut c = [0i64; N];
        for i in 0..N {
            if self.c[i] == 0 {
                continue;
            }
            for j in 0..N {
                if o.c[j] == 0 {
                    continue;
                }
                let p = mul(self.c[i], o.c[j]);
                let k = i + j;
                if k < N {
                    c[k] = add(c[k], p);
                } else {
                    c[k - N] = add(c[k - N], -p);
                }
            }
        }
        Cyc { c }
    }
    /// Complex conjugate: `zeta^j -> zeta^-j`.
    pub fn conj(&self) -> Self {
        let mut c = [0i64; N];
        c[0] = self.c[0];
        for j in 1..N {
            c[N - j] = -self.c[j];
        }
        Cyc { c }
    }
    fn all_even(&self) -> bool {
        self.c.iter().all(|v| v & 1 == 0)
    }
    fn halve(&mut self) {
        for v in self.c.iter_mut() {
            *v /= 2;
        }
    }
    /// The value as `(re, im)`.
    pub fn to_f64(&self) -> (f64, f64) {
        let (mut re, mut im) = (0.0f64, 0.0f64);
        for j in 0..N {
            let t = std::f64::consts::PI * j as f64 / N as f64;
            re += self.c[j] as f64 * t.cos();
            im += self.c[j] as f64 * t.sin();
        }
        (re, im)
    }
}

/// A 2 by 2 matrix over `Z[zeta]`, divided by `2^e`, in lowest terms (so equality is equality).
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct Mx<const N: usize> {
    pub e: u32,
    pub m: [Cyc<N>; 4],
}

impl<const N: usize> Mx<N> {
    pub fn new(e: u32, m: [Cyc<N>; 4]) -> Self {
        let mut r = Mx { e, m };
        r.reduce();
        r
    }
    fn reduce(&mut self) {
        while self.e > 0 && self.m.iter().all(|x| x.all_even()) {
            for x in self.m.iter_mut() {
                x.halve();
            }
            self.e -= 1;
        }
    }
    pub fn id() -> Self {
        Mx { e: 0, m: [Cyc::one(), Cyc::ZERO, Cyc::ZERO, Cyc::one()] }
    }
    pub fn neg_id() -> Self {
        let n = Cyc::<N>::ZERO.sub(&Cyc::one());
        Mx { e: 0, m: [n, Cyc::ZERO, Cyc::ZERO, n] }
    }
    pub fn mul(&self, o: &Self) -> Self {
        let a = &self.m;
        let b = &o.m;
        Mx::new(
            self.e + o.e,
            [
                a[0].mul(&b[0]).add(&a[1].mul(&b[2])),
                a[0].mul(&b[1]).add(&a[1].mul(&b[3])),
                a[2].mul(&b[0]).add(&a[3].mul(&b[2])),
                a[2].mul(&b[1]).add(&a[3].mul(&b[3])),
            ],
        )
    }
    /// Conjugate transpose.
    pub fn dagger(&self) -> Self {
        Mx { e: self.e, m: [self.m[0].conj(), self.m[2].conj(), self.m[1].conj(), self.m[3].conj()] }
    }
    /// G1: `M M^dagger = 1` exactly.
    pub fn is_unitary(&self) -> bool {
        self.mul(&self.dagger()) == Self::id()
    }
    /// Entries as `(re, im)`, row by row.
    pub fn to_f64(&self) -> [(f64, f64); 4] {
        let s = 0.5f64.powi(self.e as i32);
        let mut o = [(0.0, 0.0); 4];
        for (i, x) in self.m.iter().enumerate() {
            let (re, im) = x.to_f64();
            o[i] = (re * s, im * s);
        }
        o
    }
    /// The same matrix in the ring of degree `M`, `M` dividing `N`; `None` if it is not there.
    pub fn narrow<const M: usize>(&self) -> Option<Mx<M>> {
        let s = N / M;
        let mut m = [Cyc::<M>::ZERO; 4];
        for i in 0..4 {
            for j in 0..N {
                if j % s == 0 {
                    m[i].c[j / s] = self.m[i].c[j];
                } else if self.m[i].c[j] != 0 {
                    return None;
                }
            }
        }
        Some(Mx { e: self.e, m })
    }
}

/// The frame `U(k) = A B C B A` at mode `m` of the `n`-grid, `k = 2 pi m / n`. `N` must be a
/// multiple of `n`, and at least 2.
pub fn frame<const N: usize>(n: usize, m: [usize; 3]) -> Mx<N> {
    assert!(N % n == 0 && N >= 2 && N % 2 == 0);
    let s = (N / n) as i64;
    let q = (3 * N / 2) as i64; // zeta^q = -i
    let j1 = m[0] as i64 * s; // k1 / 2 = pi j1 / N
    let j2 = m[1] as i64 * s;
    let j3 = 2 * m[2] as i64 * s; // k3 = pi j3 / N
    let p = Cyc::<N>::pow;
    // A = [[cos, -i sin], [-i sin, cos]], twice it: zeta^j + zeta^-j and zeta^-j - zeta^j.
    let (c1, s1) = (p(j1).add(&p(-j1)), p(-j1).sub(&p(j1)));
    let a = Mx::new(1, [c1, s1, s1, c1]);
    // B = [[cos, -sin], [sin, cos]]; 2 sin = -i (zeta^j - zeta^-j).
    let c2 = p(j2).add(&p(-j2));
    let s2 = p(j2 + q).sub(&p(-j2 + q));
    let b = Mx::new(1, [c2, Cyc::ZERO.sub(&s2), s2, c2]);
    // C = diag(exp(-i k3), exp(i k3)).
    let c = Mx::new(0, [p(-j3), Cyc::ZERO, Cyc::ZERO, p(j3)]);
    a.mul(&b).mul(&c).mul(&b).mul(&a)
}

/// `exp(-i theta s_axis)` with `theta = pi j / N`, `axis` 0, 1 or 2. (`frame` is
/// `turn(0, j1) turn(1, j2) turn(2, j3) turn(1, j2) turn(0, j1)`.) Campaign OFFSET-1.
pub fn turn<const N: usize>(axis: usize, j: i64) -> Mx<N> {
    assert!(N >= 2 && N % 2 == 0);
    let q = (3 * N / 2) as i64; // zeta^q = -i
    let p = Cyc::<N>::pow;
    match axis {
        0 => {
            let (c, s) = (p(j).add(&p(-j)), p(-j).sub(&p(j)));
            Mx::new(1, [c, s, s, c])
        }
        1 => {
            let c = p(j).add(&p(-j));
            let s = p(j + q).sub(&p(-j + q));
            Mx::new(1, [c, Cyc::ZERO.sub(&s), s, c])
        }
        2 => Mx::new(0, [p(-j), Cyc::ZERO, Cyc::ZERO, p(j)]),
        _ => panic!("axis must be 0, 1 or 2"),
    }
}

/// An element of `Z[zeta]` divided by `2^e`, in lowest terms.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct Sc<const N: usize> {
    pub e: u32,
    pub v: Cyc<N>,
}

impl<const N: usize> Sc<N> {
    pub fn new(e: u32, v: Cyc<N>) -> Self {
        let mut r = Sc { e, v };
        while r.e > 0 && r.v.all_even() {
            r.v.halve();
            r.e -= 1;
        }
        r
    }
    pub fn to_f64(&self) -> (f64, f64) {
        let (re, im) = self.v.to_f64();
        let s = 0.5f64.powi(self.e as i32);
        (re * s, im * s)
    }
}

impl<const N: usize> Mx<N> {
    /// Half the trace.
    pub fn half_trace(&self) -> Sc<N> {
        Sc::new(self.e + 1, self.m[0].add(&self.m[3]))
    }
    /// `self^p` by repeated squaring.
    pub fn powu(&self, mut p: u32) -> Self {
        let (mut base, mut acc) = (*self, Mx::id());
        while p > 0 {
            if p & 1 == 1 {
                acc = acc.mul(&base);
            }
            base = base.mul(&base);
            p >>= 1;
        }
        acc
    }
}

/// `2 cos(pi j / N)` and `2 sin(pi j / N)`.
pub fn two_cos<const N: usize>(j: i64) -> Cyc<N> {
    Cyc::pow(j).add(&Cyc::pow(-j))
}
pub fn two_sin<const N: usize>(j: i64) -> Cyc<N> {
    let q = (3 * N / 2) as i64;
    Cyc::pow(j + q).sub(&Cyc::pow(-j + q))
}

/// `a b a^-1 b^-1` for unitary `a`, `b`.
pub fn commutator<const N: usize>(a: &Mx<N>, b: &Mx<N>) -> Mx<N> {
    a.mul(b).mul(&a.dagger()).mul(&b.dagger())
}

/// One instruction of a program: a fixed frame, or one of two picked by an input bit.
/// Frames are indices into the program's table.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Instr {
    Fixed(usize),
    /// `(bit, frame if 1, frame if 0)`.
    Pick(usize, usize, usize),
}

/// The frames a program draws on, as indices into a table: the identity, `a`, `x`, `y`, `c`
/// and the inverse of each.
#[derive(Clone, Copy, Debug)]
pub struct Parts {
    pub id: usize,
    pub a: usize,
    pub ai: usize,
    pub x: usize,
    pub xi: usize,
    pub y: usize,
    pub yi: usize,
    pub c: usize,
    pub ci: usize,
}

impl Parts {
    fn inv(&self, f: usize) -> usize {
        let pairs = [(self.a, self.ai), (self.x, self.xi), (self.y, self.yi), (self.c, self.ci)];
        if f == self.id {
            return f;
        }
        for (u, v) in pairs {
            if f == u {
                return v;
            }
            if f == v {
                return u;
            }
        }
        panic!("frame {f} has no inverse in the table");
    }
    /// The list reversed with every frame inverted.
    pub fn inverse(&self, p: &[Instr]) -> Vec<Instr> {
        p.iter()
            .rev()
            .map(|i| match *i {
                Instr::Fixed(f) => Instr::Fixed(self.inv(f)),
                Instr::Pick(b, f1, f0) => Instr::Pick(b, self.inv(f1), self.inv(f0)),
            })
            .collect()
    }
    /// `c` if bit `i` is 1, the identity if not.
    pub fn leaf(&self, i: usize) -> Vec<Instr> {
        vec![Instr::Pick(i, self.c, self.id)]
    }
    /// `y^-1 P y`, then `(x y^-1) Q (y x^-1)`, then the inverses of those two in the same order.
    pub fn and(&self, p: &[Instr], q: &[Instr]) -> Vec<Instr> {
        use Instr::Fixed as F;
        let mut pa = vec![F(self.yi)];
        pa.extend_from_slice(p);
        pa.push(F(self.y));
        let mut qb = vec![F(self.x), F(self.yi)];
        qb.extend_from_slice(q);
        qb.push(F(self.y));
        qb.push(F(self.xi));
        let (pai, qbi) = (self.inverse(&pa), self.inverse(&qb));
        let mut o = pa;
        o.extend(qb);
        o.extend(pai);
        o.extend(qbi);
        o
    }
    /// `a P c^-1 a^-1`.
    pub fn not(&self, p: &[Instr]) -> Vec<Instr> {
        use Instr::Fixed as F;
        let mut o = vec![F(self.a)];
        o.extend_from_slice(p);
        o.push(F(self.ci));
        o.push(F(self.ai));
        o
    }
    /// The complete binary tree of NAND gates of depth `d` over bits `lo .. lo + 2^d`.
    pub fn nand_tree(&self, d: u32, lo: usize) -> Vec<Instr> {
        if d == 0 {
            return self.leaf(lo);
        }
        let h = 1usize << (d - 1);
        self.not(&self.and(&self.nand_tree(d - 1, lo), &self.nand_tree(d - 1, lo + h)))
    }
}

/// The formula itself: bit `i` of `w` is input `i`.
pub fn nand_tree_value(d: u32, lo: usize, w: u64) -> bool {
    if d == 0 {
        return (w >> lo) & 1 == 1;
    }
    let h = 1usize << (d - 1);
    !(nand_tree_value(d - 1, lo, w) && nand_tree_value(d - 1, lo + h, w))
}

/// The product of the frames picked, in order.
pub fn run<const N: usize>(prog: &[Instr], table: &[Mx<N>], w: u64) -> Mx<N> {
    let mut v = Mx::<N>::id();
    for i in prog {
        let f = match *i {
            Instr::Fixed(f) => f,
            Instr::Pick(b, f1, f0) => {
                if (w >> b) & 1 == 1 {
                    f1
                } else {
                    f0
                }
            }
        };
        v = v.mul(&table[f]);
    }
    v
}

/// SplitMix64.
pub struct SplitMix64(pub u64);
impl SplitMix64 {
    pub fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zeta_has_order_2n_and_conj_inverts() {
        let z = Cyc::<8>::pow(1);
        let mut p = Cyc::<8>::one();
        for _ in 0..16 {
            p = p.mul(&z);
        }
        assert_eq!(p, Cyc::one());
        assert_eq!(z.mul(&z.conj()), Cyc::one());
    }

    #[test]
    fn exact_frame_matches_the_float_frame_off_the_staked_grid() {
        // A 12-grid in the ring of degree 12: not a grid of the stake.
        for m in [[1usize, 5, 7], [11, 2, 3], [0, 0, 5], [6, 6, 6]] {
            let u = frame::<12>(12, m);
            assert!(u.is_unitary());
            let k = [0, 1, 2].map(|i| 2.0 * std::f64::consts::PI * m[i] as f64 / 12.0);
            let f = crate::walk3::frame_matrix(k);
            let g = u.to_f64();
            for r in 0..2 {
                for c in 0..2 {
                    assert!((f[r][c].0 - g[2 * r + c].0).abs() < 1e-12 && (f[r][c].1 - g[2 * r + c].1).abs() < 1e-12);
                }
            }
        }
    }

    #[test]
    fn turns_build_the_frame_and_the_sines_square_with_the_cosines() {
        // A 12-grid in the ring of degree 12: not a grid of any stake.
        for m in [[1i64, 5, 7], [11, 2, 3], [6, 0, 9]] {
            let u = turn::<12>(0, m[0]).mul(&turn(1, m[1])).mul(&turn(2, 2 * m[2])).mul(&turn(1, m[1])).mul(&turn(0, m[0]));
            assert_eq!(u, frame::<12>(12, [m[0] as usize, m[1] as usize, m[2] as usize]));
        }
        for j in 0..24i64 {
            let (c, s) = (two_cos::<12>(j), two_sin::<12>(j));
            let four = Cyc::<12>::one().add(&Cyc::one()).add(&Cyc::one()).add(&Cyc::one());
            assert_eq!(c.mul(&c).add(&s.mul(&s)), four);
            assert_eq!(turn::<12>(2, j).powu(24), Mx::id());
        }
    }

    #[test]
    fn the_count_is_six_times_four_to_the_d_less_five() {
        let p = Parts { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
        for d in 0..=5u32 {
            assert_eq!(p.nand_tree(d, 0).len(), 6 * 4usize.pow(d) - 5);
        }
    }
}

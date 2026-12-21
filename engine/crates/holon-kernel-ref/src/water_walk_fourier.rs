//! Gate G2 of WATER-WALK-1 (`conformance/water_observatory/WATER_WALK1_PREREG.md`): the carrier WW-B derived a
//! second way, from the stake's section 4 alone, by an author who has read neither its section 3 nor the real-space
//! referee (`water_walk.rs`). `std` only. Two products, printed as TSV by `examples/ww_g2.rs`:
//!
//! * [`places_tsv`], the places and their shares, exact. A frame is built from its five hops,
//!   `psi'(x) = P(a, +) psi(x - n e_a) + P(a, -) psi(x + n e_a)` with `P(a, +-) = (1 +- sigma_a)/2`, each later hop
//!   acting on the result of the earlier, on the field that is the two-by-two identity at the origin. Twice a
//!   projector has entries in `Z[i]`, so a field after `h` hops is kept as Gaussian integers over `2^h`, positions in
//!   half-cells. A place's share is `tr(K_p^dagger K_p)/2`. IND is the three frames' shares convolved, COH the fifteen
//!   hops of frames 0, 1, 2 composed before squaring, D3Q19 the control.
//! * [`values_tsv`], the derived values, from each arm's momentum-space map `H(k)`: the linear map taking the
//!   plane-wave amplitudes (`exp(i k.x)`) of the state at a beat's boundary to those at the next, one read and then
//!   one travel. The travel brings `f_c(x - c)` to `x`, so `H(k) = sum_c W_c exp(-i k.c) u(c) g(c)^T`, with `u(c)`
//!   the moments the travel collects and `g(c)` the read's coefficients (`f_c = W_c g(c) . state`). Eigenvalues are
//!   by Householder reduction to Hessenberg form and the shifted complex QR iteration ([`eigenvalues`]); condition
//!   numbers by inverse iteration ([`condition_numbers`]). The walled column is run in real space, in section 4's
//!   arithmetic (binary64, never fused, places summed in the lexicographic order of `(c_x, c_y, c_z)`).
//!
//! **Accuracy.** The map's entries are summed in double-double ([`DD`]), with `exp(-i theta) - 1` taken as
//! `(cos theta - 1) - i sin theta` from series in double-double at `theta = 2 pi m / N`, reduced exactly to within
//! `pi/4` of a quarter turn ([`turn_sin_cosm1`]). The QR runs on `E = H - I`, so a small eigenvalue keeps its relative
//! accuracy, and every sound eigenvalue (and every simple shear eigenvalue) is then polished by Newton's method on
//! `det(E - mu)` in double-double, `mu <- mu + 1/tr((E - mu)^-1)` ([`refine`]), its angle taken by a double-double
//! arctangent ([`atan2_dd`]). The long-wave speeds, their ratio and the law's least-squares fit (normal equations in
//! double-double) so carry about 30 digits before the one rounding to binary64 at print. They need them: the fit's
//! `A` and `B` hang on the ratios' last bits (rounding the exact ratios once to binary64 moves `B` by `7e-9` on IND
//! and `2.4e-8` on COH; speeds from a binary64 QR of `H` move `A` up to `8e-9` and `B` up to `8e-6`).
//!
//! **Readings of section 4 this file takes** (each the plainest it found):
//! 1. The hop: the `P(a, +)` part of the amplitude at `y` arrives at `y + n e_a`, the `P(a, -)` part at `y - n e_a`;
//!    a frame's amplitude at `p` is the sum over its paths of `P5 P4 P3 P2 P1` (hop 1 acting first, on the right).
//! 2. The coherent beat: the fifteen hops in sequence on one field, `K_p = sum K2_(p2) K1_(p1) K0_(p0)` over
//!    `p0 + p1 + p2 = p` (frame 0 acting first); its share `tr(K_p^dagger K_p)/2`. It gives 336 places and
//!    `S = diag(327/256, 67/32, 5/4)`, as section 4 says.
//! 3. Each arm's `S` is its shares' second moment, computed exactly (the read keeps `rho` and `j` only so); the shares
//!    are checked to sum to 1 with no first moment and no off-diagonal second moment. Under `--plant-g2` IND's `S` is
//!    so `2 I`, and CARRY's Gram matrix is built from the planted shares too; the frame-step reading (not an arm) and
//!    COH and D3Q19 are not planted.
//! 4. CARRY is IND's places, shares and `S` with the carry: state `(rho, j, Pi_xx, Pi_xy, Pi_xz, Pi_yy, Pi_yz,
//!    Pi_zz)`, the six pairs `a <= b` in that order, `C = G^+ Pi` over those six (no factor 2 on a pair `a < b`),
//!    `G^+` by Jacobi, `e = 3 sqrt 3 / 8`, and the travel's `Pi = sum_c h(c) f_c(x - c)`. A sector's shear is the
//!    eigenvalue that leaves 1; at `n = 2` it has met the eigenvalue that leaves `e`, and the two are a conjugate
//!    pair of one modulus, so the shear's rate is that modulus's.
//! 5. `exp(-i k.c)`: every printed number is the same under the opposite sign, the spectrum being closed under
//!    conjugation. `lam0`, `lam1` are the sound pair (positive imaginary part first), `lam2`, `lam3` the shears
//!    (`shear_lo`'s first); in a CARRY sector `lam0` is the shear, `lam1` the other (past their meeting, the one of
//!    positive imaginary part first).
//! 6. A pair of eigenvalues degenerate by the arm's symmetry (closer than `1e-9` of the spectrum's scale: IND's
//!    shears at `xyz`, D3Q19's at every direction) gets, as each member's condition number, the norm of the pair's
//!    spectral projector, which is `1/|y^H x|` for a simple eigenvalue and does not depend on the basis chosen in
//!    the pair.
//! 7. The law is `ratio(kappa) = limit + A kappa^4 + B kappa^6`: `law.k64` is that at `2 pi / 64`, `miss96` the ratio
//!    minus it at `L = 96`, `resid_max` the largest `|residual|` of the fit.
//! 8. The walls by images: a source `z < 0` is the site `-1 - z`, a source `z > 63` is `127 - z`, each read with its
//!    `j_z` negated. The column keeps four numbers a site, reads `f_c = W_c (rho + ((c_x j_x/S_xx + c_y j_y/S_yy) +
//!    c_z j_z/S_zz))`, sums places lexicographically and stops when a beat leaves every number equal (`beats` counts
//!    that last beat). No beat does: from about 30,000 beats the last bits of `rho` and `j_z` keep cycling (also with
//!    `j_x`, `j_y` held at zero; rounding leaves them about `1e-14`), so `beats` is `2^20`. The decay is of the beat
//!    with the force in (`decay`, `decay_force`; `decay_noforce` without it), over all four numbers a site, below 1
//!    by more than `1e-9`: that leaves out the three modes at 1, the mass (kept exactly) and the uniform `j_x` and
//!    `j_y`. Its slowest mode is a sound pair of `(rho, j_z)` (the `j_x`, `j_y` shears decay faster).

use std::collections::BTreeMap;
use std::fmt::Write as _;
use std::ops::{Add, Div, Mul, Neg, Sub};

// =====================================================================================================================
// Exact numbers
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

/// An exact rational `num/den`, reduced, `den > 0`. Printed as `num/den`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Ratio {
    /// The numerator.
    pub num: i128,
    /// The denominator, positive.
    pub den: i128,
}

impl Ratio {
    /// Zero.
    pub const ZERO: Ratio = Ratio { num: 0, den: 1 };
    /// One.
    pub const ONE: Ratio = Ratio { num: 1, den: 1 };

    /// `num/den`, reduced.
    pub fn new(num: i128, den: i128) -> Ratio {
        assert!(den != 0, "a zero denominator");
        let g = gcd(num, den).max(1);
        let s = if den < 0 { -1 } else { 1 };
        Ratio { num: s * (num / g), den: s * (den / g) }
    }
    /// The sum.
    pub fn add(self, o: Ratio) -> Ratio {
        let g = gcd(self.den, o.den);
        Ratio::new(self.num * (o.den / g) + o.num * (self.den / g), (self.den / g) * o.den)
    }
    /// The difference.
    pub fn sub(self, o: Ratio) -> Ratio {
        self.add(Ratio { num: -o.num, den: o.den })
    }
    /// The product.
    pub fn mul(self, o: Ratio) -> Ratio {
        let g1 = gcd(self.num, o.den).max(1);
        let g2 = gcd(o.num, self.den).max(1);
        Ratio::new((self.num / g1) * (o.num / g2), (self.den / g2) * (o.den / g1))
    }
    /// The quotient.
    pub fn div(self, o: Ratio) -> Ratio {
        assert!(o.num != 0, "a division by zero");
        self.mul(Ratio::new(o.den, o.num))
    }
    /// The value times an integer.
    pub fn times(self, k: i64) -> Ratio {
        Ratio::new(self.num * k as i128, self.den)
    }
    /// The value in double-double.
    pub fn dd(self) -> DD {
        DD::from_i128(self.num) / DD::from_i128(self.den)
    }
    /// The value in binary64 (rounded once from double-double).
    pub fn f64(self) -> f64 {
        self.dd().hi
    }
}

impl std::fmt::Display for Ratio {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}/{}", self.num, self.den)
    }
}

// =====================================================================================================================
// The places, exact
// =====================================================================================================================

/// A Gaussian integer `re + i im`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Gauss {
    /// The real part.
    pub re: i64,
    /// The imaginary part.
    pub im: i64,
}

impl Gauss {
    const ZERO: Gauss = Gauss { re: 0, im: 0 };
    fn new(re: i64, im: i64) -> Gauss {
        Gauss { re, im }
    }
    fn add(self, o: Gauss) -> Gauss {
        Gauss::new(self.re + o.re, self.im + o.im)
    }
    fn mul(self, o: Gauss) -> Gauss {
        Gauss::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
    fn norm(self) -> i128 {
        (self.re as i128) * (self.re as i128) + (self.im as i128) * (self.im as i128)
    }
}

/// A two-by-two matrix over the Gaussian integers, row by row.
pub type GMat = [[Gauss; 2]; 2];

fn gmat_mul(a: &GMat, b: &GMat) -> GMat {
    let mut c = [[Gauss::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            c[i][j] = a[i][0].mul(b[0][j]).add(a[i][1].mul(b[1][j]));
        }
    }
    c
}

fn gmat_add(a: &GMat, b: &GMat) -> GMat {
    let mut c = *a;
    for i in 0..2 {
        for j in 0..2 {
            c[i][j] = c[i][j].add(b[i][j]);
        }
    }
    c
}

/// An amplitude field: at each place (half-cells), a two-by-two matrix over `Z[i]` scaled by `2^hops`.
pub type Field = BTreeMap<[i32; 3], GMat>;

/// Shares by place, exact.
pub type Shares = BTreeMap<[i32; 3], Ratio>;

/// Twice the spin rule `P(a, s) = (1 + s sigma_a)/2` of axis `a` (0, 1, 2 for `sigma_x`, `sigma_y`, `sigma_z`).
pub fn twice_projector(axis: usize, plus: bool) -> GMat {
    let s = if plus { 1 } else { -1 };
    let g = Gauss::new;
    match axis {
        0 => [[g(1, 0), g(s, 0)], [g(s, 0), g(1, 0)]],
        1 => [[g(1, 0), g(0, -s)], [g(0, s), g(1, 0)]],
        _ if plus => [[g(2, 0), g(0, 0)], [g(0, 0), g(0, 0)]],
        _ => [[g(0, 0), g(0, 0)], [g(0, 0), g(2, 0)]],
    }
}

/// The hop along `axis` by `n` half-cells (`StraightLine.hop`): the `P(a, +)` part of the amplitude at `y` arrives
/// at `y + n e_a`, the `P(a, -)` part at `y - n e_a`. The result is scaled by one more factor 2.
pub fn hop(field: &Field, axis: usize, n: i32) -> Field {
    let up = twice_projector(axis, true);
    let down = twice_projector(axis, false);
    let mut out = Field::new();
    for (x, m) in field {
        let mut xu = *x;
        xu[axis] += n;
        let mut xd = *x;
        xd[axis] -= n;
        let a = gmat_mul(&up, m);
        let e = out.entry(xu).or_insert([[Gauss::ZERO; 2]; 2]);
        *e = gmat_add(e, &a);
        let b = gmat_mul(&down, m);
        let e = out.entry(xd).or_insert([[Gauss::ZERO; 2]; 2]);
        *e = gmat_add(e, &b);
    }
    out.retain(|_, m| m.iter().flatten().any(|z| *z != Gauss::ZERO));
    out
}

/// Frame `r`'s five hops `(axis, half-cells)` in time order: axes `(r, r+1, r+2, r+1, r)` mod 3, sizes
/// `(1, 1, 2, 1, 1)` (`StraightLine.frame`). With `plant_g1` frame 0's middle hop is one half-cell.
pub fn frame_hops(r: usize, plant_g1: bool) -> [(usize, i32); 5] {
    let (a, b, c) = (r % 3, (r + 1) % 3, (r + 2) % 3);
    let mid = if plant_g1 && r == 0 { 1 } else { 2 };
    [(a, 1), (b, 1), (c, mid), (b, 1), (a, 1)]
}

/// The field after `hops`, each acting on the result of the one before, from the identity at the origin.
pub fn walk(hops: &[(usize, i32)]) -> Field {
    let one = Gauss::new(1, 0);
    let mut field = Field::new();
    field.insert([0, 0, 0], [[one, Gauss::ZERO], [Gauss::ZERO, one]]);
    for &(axis, n) in hops {
        field = hop(&field, axis, n);
    }
    field
}

/// The shares `w_p = tr(K_p^dagger K_p)/2` of a field built by `hops` hops (entries scaled by `2^hops`).
pub fn shares_of(field: &Field, hops: u32) -> Shares {
    let den = 2i128 << (2 * hops);
    field
        .iter()
        .filter_map(|(p, m)| {
            let s: i128 = m.iter().flatten().map(|z| z.norm()).sum();
            (s != 0).then(|| (*p, Ratio::new(s, den)))
        })
        .collect()
}

/// Frame `r`'s places (half-cells) and shares.
pub fn frame_shares(r: usize, plant_g1: bool) -> Shares {
    shares_of(&walk(&frame_hops(r, plant_g1)), 5)
}

/// IND: `W_c = sum w(p0) w(p1) w(p2)` over the frames' places with `p0 + p1 + p2 = c` (half-cells).
pub fn ind_shares(frames: &[Shares; 3]) -> Shares {
    let mut out = Shares::new();
    for (p0, w0) in &frames[0] {
        for (p1, w1) in &frames[1] {
            for (p2, w2) in &frames[2] {
                let c = [p0[0] + p1[0] + p2[0], p0[1] + p1[1] + p2[1], p0[2] + p1[2] + p2[2]];
                let e = out.entry(c).or_insert(Ratio::ZERO);
                *e = e.add(w0.mul(*w1).mul(*w2));
            }
        }
    }
    out.retain(|_, w| w.num != 0);
    out
}

/// COH: the coherent beat's places (half-cells) and shares, the fifteen hops of frames 0, 1, 2 on one field.
pub fn coh_shares(plant_g1: bool) -> Shares {
    let hops: Vec<(usize, i32)> = (0..3).flat_map(|r| frame_hops(r, plant_g1)).collect();
    shares_of(&walk(&hops), 15)
}

/// D3Q19, the control (cells): `1/3` at home, `1/18` on the six faces, `1/36` on the twelve edges.
pub fn d3q19_shares() -> Shares {
    let mut out = Shares::new();
    for x in -1..=1 {
        for y in -1..=1 {
            for z in -1..=1 {
                let w = match [x, y, z].iter().filter(|&&v| v != 0).count() {
                    0 => Ratio::new(1, 3),
                    1 => Ratio::new(1, 18),
                    2 => Ratio::new(1, 36),
                    _ => continue,
                };
                out.insert([x, y, z], w);
            }
        }
    }
    out
}

/// The plant of G2: a frame's face share `1/4` (a place off the origin along one axis) becomes `3/16`, its corner
/// shares (off along all three) are raised alike to keep the sum 1, its edge shares are unchanged.
pub fn plant_g2_frame(frame: &Shares) -> Shares {
    let face = Ratio::new(3, 16);
    let mut deficit = Ratio::ZERO;
    let mut corners = 0i64;
    for (p, w) in frame {
        match p.iter().filter(|&&v| v != 0).count() {
            1 => {
                assert_eq!(*w, Ratio::new(1, 4), "a face share that is not 1/4");
                deficit = deficit.add(w.sub(face));
            }
            3 => corners += 1,
            _ => {}
        }
    }
    let raise = deficit.div(Ratio::new(corners as i128, 1));
    frame
        .iter()
        .map(|(p, w)| {
            let share = match p.iter().filter(|&&v| v != 0).count() {
                1 => face,
                3 => w.add(raise),
                _ => *w,
            };
            (*p, share)
        })
        .collect()
}

fn place_rows(out: &mut String, kind: &str, sh: &Shares, halve: bool) {
    for (p, w) in sh {
        let q = if halve { [p[0] / 2, p[1] / 2, p[2] / 2] } else { *p };
        writeln!(out, "{kind}\t{}\t{}\t{}\t{w}", q[0], q[1], q[2]).unwrap();
    }
}

/// The `places` table: `frame r x y z share` (half-cells) for r = 0, 1, 2, then `ind`, `coh` (cells, or half-cells
/// with a row `note half-cell places` when a place is not a whole cell) and `d3q19` (cells), each list in the
/// lexicographic order of `(x, y, z)`, shares exact and reduced.
pub fn places_tsv(plant_g1: bool) -> String {
    let mut out = String::new();
    let frames = [frame_shares(0, plant_g1), frame_shares(1, plant_g1), frame_shares(2, plant_g1)];
    for (r, f) in frames.iter().enumerate() {
        for (p, w) in f {
            writeln!(out, "frame\t{r}\t{}\t{}\t{}\t{w}", p[0], p[1], p[2]).unwrap();
        }
    }
    let ind = ind_shares(&frames);
    let coh = coh_shares(plant_g1);
    let whole = |sh: &Shares| sh.keys().all(|p| p.iter().all(|v| v % 2 == 0));
    let cells = whole(&ind) && whole(&coh);
    if !cells {
        writeln!(out, "note\thalf-cell places").unwrap();
    }
    place_rows(&mut out, "ind", &ind, cells);
    place_rows(&mut out, "coh", &coh, cells);
    place_rows(&mut out, "d3q19", &d3q19_shares(), false);
    out
}

// =====================================================================================================================
// Double-double and complex numbers
// =====================================================================================================================

/// A double-double number `hi + lo`, `|lo| <= ulp(hi)/2`: about 32 significant digits, from error-free
/// transformations (Dekker's split; nothing fused).
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct DD {
    /// The leading part, the binary64 nearest the value.
    pub hi: f64,
    /// The trailing part.
    pub lo: f64,
}

#[inline]
fn two_sum(a: f64, b: f64) -> (f64, f64) {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}

#[inline]
fn fast_two_sum(a: f64, b: f64) -> (f64, f64) {
    let s = a + b;
    (s, b - (s - a))
}

#[inline]
fn split(a: f64) -> (f64, f64) {
    let t = 134_217_729.0 * a;
    let hi = t - (t - a);
    (hi, a - hi)
}

#[inline]
fn two_prod(a: f64, b: f64) -> (f64, f64) {
    let p = a * b;
    let (ah, al) = split(a);
    let (bh, bl) = split(b);
    (p, ((ah * bh - p) + ah * bl + al * bh) + al * bl)
}

impl DD {
    /// Zero.
    pub const ZERO: DD = DD { hi: 0.0, lo: 0.0 };
    /// One.
    pub const ONE: DD = DD { hi: 1.0, lo: 0.0 };
    /// pi in double-double.
    pub const PI: DD = DD { hi: 3.141_592_653_589_793, lo: 1.224_646_799_147_353_2e-16 };

    /// A binary64, exactly.
    pub fn new(x: f64) -> DD {
        DD { hi: x, lo: 0.0 }
    }
    /// An integer (exact below `2^106`).
    pub fn from_i128(n: i128) -> DD {
        let hi = n as f64;
        let lo = (n - hi as i128) as f64;
        let (hi, lo) = fast_two_sum(hi, lo);
        DD { hi, lo }
    }
    /// The product by a binary64.
    pub fn mul_f(self, b: f64) -> DD {
        let (p, e) = two_prod(self.hi, b);
        let (hi, lo) = fast_two_sum(p, e + self.lo * b);
        DD { hi, lo }
    }
    /// The quotient by a binary64.
    pub fn div_f(self, b: f64) -> DD {
        self / DD::new(b)
    }
    /// The square root, by one Newton step from the binary64 root (zero for a value not above zero).
    pub fn sqrt(self) -> DD {
        if self.hi <= 0.0 {
            return DD::ZERO;
        }
        let x = self.hi.sqrt();
        let r = self - DD::new(x) * DD::new(x);
        let (hi, lo) = fast_two_sum(x, r.hi / (2.0 * x));
        DD { hi, lo }
    }
    /// The absolute value.
    pub fn abs(self) -> DD {
        if self.hi < 0.0 {
            -self
        } else {
            self
        }
    }
    /// Whether `self < o`.
    pub fn lt(self, o: DD) -> bool {
        self.hi < o.hi || (self.hi == o.hi && self.lo < o.lo)
    }
}

impl Add for DD {
    type Output = DD;
    fn add(self, o: DD) -> DD {
        let (s, e) = two_sum(self.hi, o.hi);
        let (t, f) = two_sum(self.lo, o.lo);
        let (s, e) = fast_two_sum(s, e + t);
        let (hi, lo) = fast_two_sum(s, e + f);
        DD { hi, lo }
    }
}

impl Neg for DD {
    type Output = DD;
    fn neg(self) -> DD {
        DD { hi: -self.hi, lo: -self.lo }
    }
}

impl Sub for DD {
    type Output = DD;
    fn sub(self, o: DD) -> DD {
        self + (-o)
    }
}

impl Mul for DD {
    type Output = DD;
    fn mul(self, o: DD) -> DD {
        let (p, e) = two_prod(self.hi, o.hi);
        let (hi, lo) = fast_two_sum(p, e + (self.hi * o.lo + self.lo * o.hi));
        DD { hi, lo }
    }
}

impl Div for DD {
    type Output = DD;
    fn div(self, o: DD) -> DD {
        let q1 = self.hi / o.hi;
        let r = self - o.mul_f(q1);
        let q2 = r.hi / o.hi;
        let r = r - o.mul_f(q2);
        let q3 = r.hi / o.hi;
        let (q1, q2) = fast_two_sum(q1, q2);
        DD { hi: q1, lo: q2 } + DD::new(q3)
    }
}

/// A complex binary64.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct C64 {
    /// The real part.
    pub re: f64,
    /// The imaginary part.
    pub im: f64,
}

impl C64 {
    /// Zero.
    pub const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    /// One.
    pub const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    /// `re + i im`.
    pub fn new(re: f64, im: f64) -> C64 {
        C64 { re, im }
    }
    /// The conjugate.
    pub fn conj(self) -> C64 {
        C64::new(self.re, -self.im)
    }
    /// The product by a real.
    pub fn scale(self, s: f64) -> C64 {
        C64::new(self.re * s, self.im * s)
    }
    /// The modulus.
    pub fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
    /// The squared modulus.
    pub fn norm_sqr(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    /// `|re| + |im|`.
    pub fn norm1(self) -> f64 {
        self.re.abs() + self.im.abs()
    }
    /// The principal square root.
    pub fn sqrt(self) -> C64 {
        if self.re == 0.0 && self.im == 0.0 {
            return C64::ZERO;
        }
        let m = self.abs();
        if self.re >= 0.0 {
            let t = ((m + self.re) * 0.5).sqrt();
            C64::new(t, self.im / (2.0 * t))
        } else {
            let t = ((m - self.re) * 0.5).sqrt();
            C64::new(self.im.abs() / (2.0 * t), if self.im >= 0.0 { t } else { -t })
        }
    }
}

impl Add for C64 {
    type Output = C64;
    fn add(self, o: C64) -> C64 {
        C64::new(self.re + o.re, self.im + o.im)
    }
}

impl Sub for C64 {
    type Output = C64;
    fn sub(self, o: C64) -> C64 {
        C64::new(self.re - o.re, self.im - o.im)
    }
}

impl Neg for C64 {
    type Output = C64;
    fn neg(self) -> C64 {
        C64::new(-self.re, -self.im)
    }
}

impl Mul for C64 {
    type Output = C64;
    fn mul(self, o: C64) -> C64 {
        C64::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
}

impl Div for C64 {
    type Output = C64;
    fn div(self, o: C64) -> C64 {
        if o.re.abs() >= o.im.abs() {
            let r = o.im / o.re;
            let d = o.re + o.im * r;
            C64::new((self.re + self.im * r) / d, (self.im - self.re * r) / d)
        } else {
            let r = o.re / o.im;
            let d = o.re * r + o.im;
            C64::new((self.re * r + self.im) / d, (self.im * r - self.re) / d)
        }
    }
}

/// A complex double-double.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct CDD {
    /// The real part.
    pub re: DD,
    /// The imaginary part.
    pub im: DD,
}

impl CDD {
    /// Zero.
    pub const ZERO: CDD = CDD { re: DD::ZERO, im: DD::ZERO };
    /// One.
    pub const ONE: CDD = CDD { re: DD::ONE, im: DD::ZERO };
    /// A complex binary64, exactly.
    pub fn from_c64(z: C64) -> CDD {
        CDD { re: DD::new(z.re), im: DD::new(z.im) }
    }
    /// Rounded to a complex binary64.
    pub fn c64(self) -> C64 {
        C64::new(self.re.hi, self.im.hi)
    }
    /// The squared modulus.
    pub fn norm_sqr(self) -> DD {
        self.re * self.re + self.im * self.im
    }
    /// `|re| + |im|` of the leading parts, for pivoting and tests.
    pub fn norm1(self) -> f64 {
        self.re.hi.abs() + self.im.hi.abs()
    }
    /// The principal square root.
    pub fn sqrt(self) -> CDD {
        if self.re.hi == 0.0 && self.im.hi == 0.0 {
            return CDD::ZERO;
        }
        let m = self.norm_sqr().sqrt();
        let two = DD::new(2.0);
        if self.re.hi >= 0.0 {
            let t = ((m + self.re).div_f(2.0)).sqrt();
            CDD { re: t, im: self.im / (two * t) }
        } else {
            let t = ((m - self.re).div_f(2.0)).sqrt();
            CDD { re: self.im.abs() / (two * t), im: if self.im.hi >= 0.0 { t } else { -t } }
        }
    }
}

impl Add for CDD {
    type Output = CDD;
    fn add(self, o: CDD) -> CDD {
        CDD { re: self.re + o.re, im: self.im + o.im }
    }
}

impl Sub for CDD {
    type Output = CDD;
    fn sub(self, o: CDD) -> CDD {
        CDD { re: self.re - o.re, im: self.im - o.im }
    }
}

impl Neg for CDD {
    type Output = CDD;
    fn neg(self) -> CDD {
        CDD { re: -self.re, im: -self.im }
    }
}

impl Mul for CDD {
    type Output = CDD;
    fn mul(self, o: CDD) -> CDD {
        CDD { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
}

impl Div for CDD {
    type Output = CDD;
    fn div(self, o: CDD) -> CDD {
        let d = o.norm_sqr();
        let n = self * CDD { re: o.re, im: -o.im };
        CDD { re: n.re / d, im: n.im / d }
    }
}

/// `(sin x, cos x - 1)` in double-double, by their series (for `|x| <= 2`).
pub fn sin_cosm1(x: DD) -> (DD, DD) {
    let x2 = x * x;
    let mut term = x;
    let mut s = x;
    let mut k = 1.0f64;
    for _ in 0..60 {
        term = -(term * x2).div_f((k + 1.0) * (k + 2.0));
        s = s + term;
        k += 2.0;
        if term.hi.abs() <= 1e-40 * s.hi.abs() {
            break;
        }
    }
    let mut term = -(x2.mul_f(0.5));
    let mut c = term;
    let mut k = 2.0f64;
    for _ in 0..60 {
        term = -(term * x2).div_f((k + 1.0) * (k + 2.0));
        c = c + term;
        k += 2.0;
        if term.hi.abs() <= 1e-40 * c.hi.abs() {
            break;
        }
    }
    (s, c)
}

/// `(sin, cos - 1)` of the angle `2 pi m / n` in double-double: `m/n` is reduced exactly to the nearest quarter turn
/// `j/4` and a remainder `pi q / (2 n)` within `pi/4`, whose series are summed.
pub fn turn_sin_cosm1(m: i64, n: i64) -> (DD, DD) {
    assert!(n > 0);
    let r = m.rem_euclid(n);
    let j = (4 * r + n / 2).div_euclid(n);
    let q = 4 * r - j * n;
    let x = DD::PI.mul_f(q as f64).div_f(2.0 * n as f64);
    let (s, cm) = sin_cosm1(x);
    match j.rem_euclid(4) {
        0 => (s, cm),
        1 => (cm + DD::ONE, -s - DD::ONE),
        2 => (-s, -cm - DD::new(2.0)),
        _ => (-(cm + DD::ONE), s - DD::ONE),
    }
}

/// `atan2(y, x)` in double-double for `x > 0`, by Newton's method on `x sin t - y cos t` from the binary64 angle.
pub fn atan2_dd(y: DD, x: DD) -> DD {
    let mut t = DD::new(y.hi.atan2(x.hi));
    for _ in 0..3 {
        let (s, cm) = sin_cosm1(t);
        let c = cm + DD::ONE;
        let f = x * s - y * c;
        let fp = x * c + y * s;
        t = t - f / fp;
    }
    t
}

// =====================================================================================================================
// Eigenvalues by QR, condition numbers by inverse iteration
// =====================================================================================================================

/// A square complex matrix, row by row.
pub type CMat = Vec<Vec<C64>>;

fn hessenberg(h: &mut [Vec<C64>]) {
    let n = h.len();
    if n < 3 {
        return;
    }
    for k in 0..n - 2 {
        let alpha = (k + 1..n).map(|i| h[i][k].norm_sqr()).sum::<f64>().sqrt();
        if alpha == 0.0 {
            continue;
        }
        let x0 = h[k + 1][k];
        let phase = if x0.abs() == 0.0 { C64::ONE } else { x0.scale(1.0 / x0.abs()) };
        let mut v = vec![C64::ZERO; n];
        for i in k + 1..n {
            v[i] = h[i][k];
        }
        v[k + 1] = v[k + 1] + phase.scale(alpha);
        let vv: f64 = (k + 1..n).map(|i| v[i].norm_sqr()).sum();
        if vv == 0.0 {
            continue;
        }
        let f = 2.0 / vv;
        for j in k..n {
            let mut s = C64::ZERO;
            for i in k + 1..n {
                s = s + v[i].conj() * h[i][j];
            }
            let s = s.scale(f);
            for i in k + 1..n {
                h[i][j] = h[i][j] - v[i] * s;
            }
        }
        for row in h.iter_mut() {
            let mut s = C64::ZERO;
            for j in k + 1..n {
                s = s + row[j] * v[j];
            }
            let s = s.scale(f);
            for j in k + 1..n {
                row[j] = row[j] - s * v[j].conj();
            }
        }
        for row in h.iter_mut().skip(k + 2) {
            row[k] = C64::ZERO;
        }
    }
}

fn givens(a: C64, b: C64) -> (f64, C64) {
    let na = a.abs();
    let nb = b.abs();
    if nb == 0.0 {
        return (1.0, C64::ZERO);
    }
    if na == 0.0 {
        return (0.0, C64::ONE);
    }
    let rho = na.hypot(nb);
    (na / rho, (a.scale(1.0 / na) * b.conj()).scale(1.0 / rho))
}

fn wilkinson(a: C64, b: C64, c: C64, d: C64) -> C64 {
    let p = (a - d).scale(0.5);
    let bc = b * c;
    let disc = (p * p + bc).sqrt();
    let den = if (p.conj() * disc).re >= 0.0 { p + disc } else { p - disc };
    if den.norm1() == 0.0 {
        d
    } else {
        d - bc / den
    }
}

fn qr_step(h: &mut [Vec<C64>], l: usize, hi: usize, shift: C64) {
    for (i, row) in h.iter_mut().enumerate().take(hi + 1).skip(l) {
        row[i] = row[i] - shift;
    }
    let mut rots = Vec::with_capacity(hi - l);
    for k in l..hi {
        let (c, s) = givens(h[k][k], h[k + 1][k]);
        for j in k..=hi {
            let x = h[k][j];
            let y = h[k + 1][j];
            h[k][j] = x.scale(c) + s * y;
            h[k + 1][j] = y.scale(c) - s.conj() * x;
        }
        rots.push((c, s));
    }
    for (idx, k) in (l..hi).enumerate() {
        let (c, s) = rots[idx];
        for row in h.iter_mut().take((k + 1).min(hi) + 1).skip(l) {
            let x = row[k];
            let y = row[k + 1];
            row[k] = x.scale(c) + y * s.conj();
            row[k + 1] = y.scale(c) - x * s;
        }
    }
    for (i, row) in h.iter_mut().enumerate().take(hi + 1).skip(l) {
        row[i] = row[i] + shift;
    }
}

/// The eigenvalues of a square complex matrix: Householder reduction to upper Hessenberg form, then the complex QR
/// iteration with Wilkinson shifts (an exceptional shift after every ten steps without a deflation), deflating where
/// a subdiagonal entry falls to `eps (|h_(i-1,i-1)| + |h_(i,i)|)`. Degenerate eigenvalues stay together in the
/// triangular form they converge to.
pub fn eigenvalues(a: &[Vec<C64>]) -> Vec<C64> {
    let n = a.len();
    let mut h: CMat = a.to_vec();
    hessenberg(&mut h);
    let anorm = h.iter().flatten().map(|z| z.norm1()).fold(0.0, f64::max);
    let mut eig = vec![C64::ZERO; n];
    if n == 0 {
        return eig;
    }
    let mut hi = n - 1;
    let mut its = 0usize;
    let mut total = 0usize;
    loop {
        if hi == 0 {
            eig[0] = h[0][0];
            break;
        }
        let mut l = hi;
        while l > 0 {
            let mut s = h[l - 1][l - 1].norm1() + h[l][l].norm1();
            if s == 0.0 {
                s = anorm;
            }
            if h[l][l - 1].norm1() <= f64::EPSILON * s {
                h[l][l - 1] = C64::ZERO;
                break;
            }
            l -= 1;
        }
        if l == hi {
            eig[hi] = h[hi][hi];
            hi -= 1;
            its = 0;
            continue;
        }
        its += 1;
        total += 1;
        assert!(total < 100 * n + 100, "the QR iteration did not converge");
        let shift = if its % 10 == 0 {
            let t = h[hi][hi - 1].norm1() + if hi >= 2 { h[hi - 1][hi - 2].norm1() } else { 0.0 };
            h[hi][hi] + C64::new(0.75 * t, 0.0)
        } else {
            wilkinson(h[hi - 1][hi - 1], h[hi - 1][hi], h[hi][hi - 1], h[hi][hi])
        };
        qr_step(&mut h, l, hi, shift);
    }
    eig
}

struct Lu {
    a: CMat,
    piv: Vec<usize>,
}

/// LU factors with partial pivoting; an exactly zero pivot becomes `tiny` (for inverse iteration).
fn lu_factor(mut a: CMat, tiny: f64) -> Lu {
    let n = a.len();
    let mut piv: Vec<usize> = (0..n).collect();
    for k in 0..n {
        let mut p = k;
        let mut best = a[k][k].abs();
        for (i, row) in a.iter().enumerate().skip(k + 1) {
            if row[k].abs() > best {
                best = row[k].abs();
                p = i;
            }
        }
        if p != k {
            a.swap(p, k);
            piv.swap(p, k);
        }
        if a[k][k].abs() == 0.0 {
            a[k][k] = C64::new(tiny, 0.0);
        }
        let pk = a[k][k];
        for i in k + 1..n {
            let f = a[i][k] / pk;
            a[i][k] = f;
            for j in k + 1..n {
                let t = f * a[k][j];
                a[i][j] = a[i][j] - t;
            }
        }
    }
    Lu { a, piv }
}

fn lu_solve(lu: &Lu, b: &[C64]) -> Vec<C64> {
    let n = b.len();
    let mut x: Vec<C64> = lu.piv.iter().map(|&p| b[p]).collect();
    for i in 0..n {
        for j in 0..i {
            x[i] = x[i] - lu.a[i][j] * x[j];
        }
    }
    for i in (0..n).rev() {
        for j in i + 1..n {
            x[i] = x[i] - lu.a[i][j] * x[j];
        }
        x[i] = x[i] / lu.a[i][i];
    }
    x
}

fn vnorm(v: &[C64]) -> f64 {
    let m = v.iter().map(|z| z.norm1()).fold(0.0, f64::max);
    if m == 0.0 {
        return 0.0;
    }
    m * v.iter().map(|z| z.scale(1.0 / m).norm_sqr()).sum::<f64>().sqrt()
}

fn orthonormalize(v: &mut [Vec<C64>]) {
    for _ in 0..2 {
        for i in 0..v.len() {
            for j in 0..i {
                let d = v[j].iter().zip(&v[i]).fold(C64::ZERO, |s, (a, b)| s + a.conj() * *b);
                let vj = v[j].clone();
                for (x, y) in v[i].iter_mut().zip(&vj) {
                    *x = *x - *y * d;
                }
            }
            let nrm = vnorm(&v[i]);
            for z in v[i].iter_mut() {
                *z = z.scale(1.0 / nrm);
            }
        }
    }
}

fn next_unit(seed: &mut u64) -> f64 {
    *seed = seed.wrapping_mul(6_364_136_223_846_793_005).wrapping_add(1_442_695_040_888_963_407);
    ((*seed >> 11) as f64) / ((1u64 << 53) as f64) * 2.0 - 1.0
}

fn inverse_subspace(lu: &Lu, n: usize, m: usize, seed: &mut u64) -> Vec<Vec<C64>> {
    let mut v: Vec<Vec<C64>> =
        (0..m).map(|_| (0..n).map(|_| C64::new(next_unit(seed), next_unit(seed))).collect()).collect();
    orthonormalize(&mut v);
    for _ in 0..5 {
        for col in v.iter_mut() {
            *col = lu_solve(lu, col);
        }
        orthonormalize(&mut v);
    }
    v
}

fn invert_small(m: &[Vec<C64>]) -> CMat {
    let n = m.len();
    let mut a: CMat = m.iter().map(|r| r.clone()).collect();
    let mut inv: CMat = (0..n).map(|i| (0..n).map(|j| if i == j { C64::ONE } else { C64::ZERO }).collect()).collect();
    for k in 0..n {
        let p = (k..n).max_by(|&i, &j| a[i][k].abs().partial_cmp(&a[j][k].abs()).unwrap()).unwrap();
        a.swap(p, k);
        inv.swap(p, k);
        let pk = a[k][k];
        for j in 0..n {
            a[k][j] = a[k][j] / pk;
            inv[k][j] = inv[k][j] / pk;
        }
        for i in 0..n {
            if i != k {
                let f = a[i][k];
                for j in 0..n {
                    a[i][j] = a[i][j] - f * a[k][j];
                    inv[i][j] = inv[i][j] - f * inv[k][j];
                }
            }
        }
    }
    inv
}

fn spectral_norm(g: &[Vec<C64>]) -> f64 {
    match g.len() {
        1 => g[0][0].abs(),
        2 => {
            // The larger eigenvalue of the Hermitian G^H G = [[p, q], [q*, r]], without cancellation.
            let p = g[0][0].norm_sqr() + g[1][0].norm_sqr();
            let r = g[0][1].norm_sqr() + g[1][1].norm_sqr();
            let q = g[0][0].conj() * g[0][1] + g[1][0].conj() * g[1][1];
            (0.5 * (p + r) + (0.5 * (p - r)).hypot(q.abs())).sqrt()
        }
        n => {
            let mut v = vec![C64::ONE; n];
            let mut s = 0.0;
            for _ in 0..500 {
                let w: Vec<C64> = (0..n).map(|i| (0..n).fold(C64::ZERO, |t, j| t + g[i][j] * v[j])).collect();
                let u: Vec<C64> = (0..n).map(|j| (0..n).fold(C64::ZERO, |t, i| t + g[i][j].conj() * w[i])).collect();
                s = vnorm(&u).sqrt();
                let nu = vnorm(&u);
                v = u.iter().map(|z| z.scale(1.0 / nu)).collect();
            }
            s
        }
    }
}

/// The condition number of each eigenvalue, `1/|y^H x|` with unit right and left eigenvectors, by inverse iteration
/// on `A - sigma` and `(A - sigma)^H`, `sigma` a thousandth of `tol` off the eigenvalue (so a degenerate pair's two
/// directions are drawn out alike). Eigenvalues within `tol` of each other form a cluster (degenerate by an arm's
/// symmetry); each member gets the norm of the cluster's spectral projector `X (Y^H X)^-1 Y^H` (orthonormal `X`,
/// `Y`), which is `1/|y^H x|` for a single eigenvalue and does not depend on the basis chosen in a cluster.
pub fn condition_numbers(a: &[Vec<C64>], eig: &[C64], tol: f64) -> Vec<f64> {
    let n = a.len();
    let anorm = a.iter().flatten().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
    let tiny = f64::EPSILON * anorm.max(f64::MIN_POSITIVE);
    let offset = C64::new(1e-3 * tol, 1e-3 * tol).scale(std::f64::consts::FRAC_1_SQRT_2);
    let mut label: Vec<usize> = (0..n).collect();
    for i in 0..n {
        for j in 0..i {
            if (eig[i] - eig[j]).abs() <= tol {
                let (li, lj) = (label[i], label[j]);
                for l in label.iter_mut() {
                    if *l == li {
                        *l = lj;
                    }
                }
            }
        }
    }
    let mut conds = vec![0.0; n];
    let mut done = vec![false; n];
    let mut seed = 0x5eed_0002_u64;
    for i in 0..n {
        if done[i] {
            continue;
        }
        let members: Vec<usize> = (0..n).filter(|&j| label[j] == label[i]).collect();
        let m = members.len();
        let sigma = members.iter().fold(C64::ZERO, |s, &j| s + eig[j]).scale(1.0 / m as f64) + offset;
        let shifted: CMat =
            (0..n).map(|r| (0..n).map(|c| if r == c { a[r][c] - sigma } else { a[r][c] }).collect()).collect();
        let adjoint: CMat = (0..n).map(|r| (0..n).map(|c| shifted[c][r].conj()).collect()).collect();
        let x = inverse_subspace(&lu_factor(shifted, tiny), n, m, &mut seed);
        let y = inverse_subspace(&lu_factor(adjoint, tiny), n, m, &mut seed);
        let yx: CMat = (0..m)
            .map(|r| (0..m).map(|c| (0..n).fold(C64::ZERO, |s, k| s + y[r][k].conj() * x[c][k])).collect())
            .collect();
        let cond = spectral_norm(&invert_small(&yx));
        for &j in &members {
            conds[j] = cond;
            done[j] = true;
        }
    }
    conds
}

/// The trace of `(E - mu)^-1` by Gauss-Jordan elimination in double-double; `None` at an exactly zero pivot.
fn trace_inverse(e: &[Vec<CDD>], mu: CDD) -> Option<CDD> {
    let n = e.len();
    let entry = |r: usize, c: usize| match (c < n, r == c % n) {
        (true, true) => e[r][c] - mu,
        (true, false) => e[r][c],
        (false, true) => CDD::ONE,
        (false, false) => CDD::ZERO,
    };
    let mut a: Vec<Vec<CDD>> = (0..n).map(|r| (0..2 * n).map(|c| entry(r, c)).collect()).collect();
    for k in 0..n {
        let p = (k..n).max_by(|&i, &j| a[i][k].norm1().partial_cmp(&a[j][k].norm1()).unwrap()).unwrap();
        a.swap(p, k);
        if a[k][k].norm1() == 0.0 {
            return None;
        }
        let pk = a[k][k];
        for j in 0..2 * n {
            a[k][j] = a[k][j] / pk;
        }
        for i in 0..n {
            if i != k {
                let f = a[i][k];
                if f.norm1() != 0.0 {
                    for j in 0..2 * n {
                        let t = f * a[k][j];
                        a[i][j] = a[i][j] - t;
                    }
                }
            }
        }
    }
    Some((0..n).fold(CDD::ZERO, |s, i| s + a[i][n + i]))
}

/// An eigenvalue of `E` polished by Newton's method on `det(E - mu)` in double-double,
/// `mu <- mu + 1/tr((E - mu)^-1)`, from the binary64 eigenvalue `mu0`.
pub fn refine(e: &[Vec<CDD>], mu0: C64) -> CDD {
    let mut mu = CDD::from_c64(mu0);
    for _ in 0..4 {
        match trace_inverse(e, mu) {
            Some(t) if t.norm1() > 0.0 => {
                let step = CDD::ONE / t;
                mu = mu + step;
                if step.norm1() <= 1e-34 * mu.norm1() {
                    break;
                }
            }
            _ => break,
        }
    }
    mu
}

fn round_mat(e: &[Vec<CDD>]) -> CMat {
    e.iter().map(|r| r.iter().map(|z| z.c64()).collect()).collect()
}

// =====================================================================================================================
// The arms and their momentum-space maps
// =====================================================================================================================

/// The seven directions `D7`, not normalised, and their names.
pub const D7: [([i32; 3], &str); 7] = [
    ([1, 0, 0], "x"),
    ([0, 1, 0], "y"),
    ([0, 0, 1], "z"),
    ([1, 1, 0], "xy"),
    ([0, 1, 1], "yz"),
    ([1, 0, 1], "xz"),
    ([1, 1, 1], "xyz"),
];

/// An arm: its places in cells (lexicographic), shares in binary64 and double-double, and the diagonal second
/// moments `S` its read divides by.
#[derive(Clone, Debug)]
pub struct Arm {
    /// The places, in cells, in the lexicographic order of `(c_x, c_y, c_z)`.
    pub c: Vec<[i32; 3]>,
    /// The shares in binary64.
    pub w: Vec<f64>,
    /// The shares in double-double.
    pub wdd: Vec<DD>,
    /// `S_xx`, `S_yy`, `S_zz`, exact.
    pub s_exact: [Ratio; 3],
    /// `S_xx`, `S_yy`, `S_zz` in binary64.
    pub s: [f64; 3],
    /// `S_xx`, `S_yy`, `S_zz` in double-double.
    pub sdd: [DD; 3],
}

impl Arm {
    /// An arm from exact shares (in half-cells when `half`, all whole cells), with `S` its second moments. Panics
    /// unless the read keeps `rho` and `j`: shares summing to 1, no first moment, no off-diagonal second moment.
    pub fn from_shares(sh: &Shares, half: bool) -> Arm {
        let mut total = Ratio::ZERO;
        let mut first = [Ratio::ZERO; 3];
        let mut second = [[Ratio::ZERO; 3]; 3];
        let mut c = Vec::new();
        let mut w = Vec::new();
        let mut wdd = Vec::new();
        for (p, share) in sh {
            let q = if half {
                assert!(p.iter().all(|v| v % 2 == 0), "a place that is not a whole cell");
                [p[0] / 2, p[1] / 2, p[2] / 2]
            } else {
                *p
            };
            total = total.add(*share);
            for a in 0..3 {
                first[a] = first[a].add(share.times(q[a] as i64));
                for b in 0..3 {
                    second[a][b] = second[a][b].add(share.times((q[a] * q[b]) as i64));
                }
            }
            c.push(q);
            w.push(share.f64());
            wdd.push(share.dd());
        }
        assert_eq!(total, Ratio::ONE, "shares that do not sum to 1");
        for a in 0..3 {
            assert_eq!(first[a], Ratio::ZERO, "shares with a first moment");
            for b in 0..3 {
                if a != b {
                    assert_eq!(second[a][b], Ratio::ZERO, "shares with an off-diagonal second moment");
                }
            }
        }
        let s_exact = [second[0][0], second[1][1], second[2][2]];
        Arm {
            c,
            w,
            wdd,
            s_exact,
            s: [s_exact[0].f64(), s_exact[1].f64(), s_exact[2].f64()],
            sdd: [s_exact[0].dd(), s_exact[1].dd(), s_exact[2].dd()],
        }
    }
}

/// A wavevector `k = (2 pi m / nn) d`, `d` a direction of integers.
#[derive(Clone, Copy, Debug)]
pub struct Wave {
    /// The direction, not normalised.
    pub d: [i32; 3],
    /// The numerator of the turn `m / nn`.
    pub m: i64,
    /// The denominator of the turn.
    pub nn: i64,
}

impl Wave {
    /// `|k|^2` in double-double.
    pub fn k2(&self) -> DD {
        let t = DD::PI.mul_f(2.0 * self.m as f64).div_f(self.nn as f64);
        let dd = (self.d[0] * self.d[0] + self.d[1] * self.d[1] + self.d[2] * self.d[2]) as f64;
        (t * t).mul_f(dd)
    }
    /// `|k|` in double-double.
    pub fn kabs(&self) -> DD {
        self.k2().sqrt()
    }
    /// `(sin(k.c), cos(k.c) - 1)` at each of `places`.
    fn trig(&self, places: &[[i32; 3]]) -> Vec<(DD, DD)> {
        let mut cache: BTreeMap<i64, (DD, DD)> = BTreeMap::new();
        places
            .iter()
            .map(|c| {
                let t = self.m * (self.d[0] * c[0] + self.d[1] * c[1] + self.d[2] * c[2]) as i64;
                *cache.entry(t).or_insert_with(|| turn_sin_cosm1(t, self.nn))
            })
            .collect()
    }
}

/// `E = H(k) - I` of a four-by-four arm on `(rho, j_x, j_y, j_z)`, entries summed in double-double:
/// `E_ab = sum_c W_c (exp(-i k.c) - 1) v_a(c) v_b(c) / s_b`, `v = (1, c)`, `s = (1, S_xx, S_yy, S_zz)`.
pub fn e_map(arm: &Arm, wave: &Wave) -> Vec<Vec<CDD>> {
    let trig = wave.trig(&arm.c);
    let mut acc = [[CDD::ZERO; 4]; 4];
    for (p, c) in arm.c.iter().enumerate() {
        let (sn, cm) = trig[p];
        let re = arm.wdd[p] * cm;
        let im = -(arm.wdd[p] * sn);
        let v = [1.0, c[0] as f64, c[1] as f64, c[2] as f64];
        for a in 0..4 {
            for b in a..4 {
                let k = v[a] * v[b];
                if k != 0.0 {
                    acc[a][b].re = acc[a][b].re + re.mul_f(k);
                    acc[a][b].im = acc[a][b].im + im.mul_f(k);
                }
            }
        }
    }
    let s = [DD::ONE, arm.sdd[0], arm.sdd[1], arm.sdd[2]];
    (0..4)
        .map(|a| {
            (0..4)
                .map(|b| {
                    let m = if a <= b { acc[a][b] } else { acc[b][a] };
                    CDD { re: m.re / s[b], im: m.im / s[b] }
                })
                .collect()
        })
        .collect()
}

/// `-ln|1 + mu| / |k|^2`, the rate per `|k|^2` of the eigenvalue `lambda = 1 + mu`.
fn rate(mu: CDD, k2: DD) -> f64 {
    let x = mu.re.mul_f(2.0) + mu.norm_sqr();
    -0.5 * x.hi.ln_1p() / k2.hi
}

/// The sound speed `|arg lambda| / |k|` of the eigenvalue `lambda = 1 + mu` (`mu` of positive imaginary part).
fn speed(mu: CDD, kabs: DD) -> DD {
    atan2_dd(mu.im, DD::ONE + mu.re) / kabs
}

/// One arm at one wavevector: the four eigenvalues of `H(k)` (`lam`: the sound pair, positive imaginary part first,
/// then the shears, smaller rate first), the sound speed, the two shear rates per `|k|^2` (smaller first), and the
/// largest per-eigenvalue condition number.
#[derive(Clone, Debug)]
pub struct Spectrum {
    /// The eigenvalues of `H(k)`: the sound pair, then the shears.
    pub lam: [C64; 4],
    /// The sound speed, cells a beat.
    pub sound: f64,
    /// The shear rates per `|k|^2`, smaller first.
    pub shear: [f64; 2],
    /// The largest per-eigenvalue condition number.
    pub cond: f64,
}

/// The spectrum of a four-by-four arm at `wave`: QR on `E = H - I`, the sound pair and every simple shear polished
/// in double-double.
pub fn spectrum(arm: &Arm, wave: &Wave) -> Spectrum {
    let e = e_map(arm, wave);
    let ef = round_mat(&e);
    let eig = eigenvalues(&ef);
    let mut idx = [0usize, 1, 2, 3];
    idx.sort_by(|&i, &j| eig[j].im.abs().partial_cmp(&eig[i].im.abs()).unwrap());
    let (up, down) = if eig[idx[0]].im >= eig[idx[1]].im { (idx[0], idx[1]) } else { (idx[1], idx[0]) };
    let scale = eig.iter().map(|z| z.abs()).fold(0.0, f64::max);
    let tol = 1e-9 * scale;
    let degenerate = (eig[idx[2]] - eig[idx[3]]).abs() <= tol;
    let polish = |i: usize| if degenerate { CDD::from_c64(eig[i]) } else { refine(&e, eig[i]) };
    let (h1, h2) = (polish(idx[2]), polish(idx[3]));
    let k2 = wave.k2();
    let (r1, r2) = (rate(h1, k2), rate(h2, k2));
    let (lo, hi, rlo, rhi) = if r1 <= r2 { (h1, h2, r1, r2) } else { (h2, h1, r2, r1) };
    let mu_up = refine(&e, eig[up]);
    let mu_down = refine(&e, eig[down]);
    let conds = condition_numbers(&ef, &eig, tol);
    let one = |m: CDD| C64::new((DD::ONE + m.re).hi, m.im.hi);
    Spectrum {
        lam: [one(mu_up), one(mu_down), one(lo), one(hi)],
        sound: speed(mu_up, wave.kabs()).hi,
        shear: [rlo, rhi],
        cond: conds.iter().cloned().fold(0.0, f64::max),
    }
}

/// The sound speed at `wave` in double-double (the same path as [`spectrum`]'s).
pub fn sound_speed(arm: &Arm, wave: &Wave) -> DD {
    let e = e_map(arm, wave);
    let eig = eigenvalues(&round_mat(&e));
    let top = eig.iter().cloned().fold(eig[0], |a, b| if b.im > a.im { b } else { a });
    speed(refine(&e, top), wave.kabs())
}

/// The long-wave speeds `c_lw(d) = (4 c(kappa d) - c(2 kappa d))/3` at `kappa = 2 pi / l` over `D7`, and the
/// largest over the smallest.
pub fn long_wave(arm: &Arm, l: i64) -> ([DD; 7], DD) {
    let mut lw = [DD::ZERO; 7];
    for (i, (d, _)) in D7.iter().enumerate() {
        let c1 = sound_speed(arm, &Wave { d: *d, m: 1, nn: l });
        let c2 = sound_speed(arm, &Wave { d: *d, m: 2, nn: l });
        lw[i] = (c1.mul_f(4.0) - c2).div_f(3.0);
    }
    let mut max = lw[0];
    let mut min = lw[0];
    for v in &lw[1..] {
        if max.lt(*v) {
            max = *v;
        }
        if v.lt(min) {
            min = *v;
        }
    }
    (lw, max / min)
}

/// The long-wave law `ratio(kappa) = limit + A kappa^4 + B kappa^6`, fitted by unweighted least squares.
#[derive(Clone, Copy, Debug)]
pub struct Law {
    /// The ratio's limit at `kappa -> 0`.
    pub limit: DD,
    /// `A`.
    pub a: DD,
    /// `B`.
    pub b: DD,
}

fn kappa(l: i64) -> DD {
    DD::PI.mul_f(2.0).div_f(l as f64)
}

impl Law {
    /// The law at `kappa = 2 pi / l`.
    pub fn at(&self, l: i64) -> DD {
        let k2 = kappa(l) * kappa(l);
        let k4 = k2 * k2;
        self.limit + self.a * k4 + self.b * k4 * k2
    }

    /// The fit over `kappa = 2 pi / L`, `L` in `ls`, from the normal equations in double-double in the scaled
    /// variable `t = 192 / L`.
    pub fn fit(ls: &[i64], ratios: &[DD], limit: DD) -> Law {
        let mut s = [DD::ZERO; 3];
        let mut y = [DD::ZERO; 2];
        for (&l, &r) in ls.iter().zip(ratios) {
            let t = DD::new(192.0).div_f(l as f64);
            let t2 = t * t;
            let t4 = t2 * t2;
            let t6 = t4 * t2;
            let d = r - limit;
            s[0] = s[0] + t4 * t4;
            s[1] = s[1] + t4 * t6;
            s[2] = s[2] + t6 * t6;
            y[0] = y[0] + d * t4;
            y[1] = y[1] + d * t6;
        }
        let det = s[0] * s[2] - s[1] * s[1];
        let a = (y[0] * s[2] - y[1] * s[1]) / det;
        let b = (s[0] * y[1] - s[1] * y[0]) / det;
        let k0 = kappa(192);
        let k02 = k0 * k0;
        let k04 = k02 * k02;
        Law { limit, a: a / k04, b: b / (k04 * k02) }
    }
}

// =====================================================================================================================
// CARRY
// =====================================================================================================================

/// The six pairs `a <= b` of `h_ab` and `Pi_neq`, in the order `xx, xy, xz, yy, yz, zz`.
pub const PAIRS: [(usize, usize); 6] = [(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)];

/// `h_ab(c) = c_a c_b - S_ab` over the six pairs.
pub fn hermite2(c: [i32; 3], s: [f64; 3]) -> [f64; 6] {
    let mut h = [0.0; 6];
    for (i, &(a, b)) in PAIRS.iter().enumerate() {
        h[i] = (c[a] * c[b]) as f64 - if a == b { s[a] } else { 0.0 };
    }
    h
}

/// The pseudo-inverse of a symmetric six-by-six matrix by cyclic Jacobi rotations (eigenvalues below `1e-12` of the
/// largest taken as zero).
pub fn pinv_sym(g: &[[f64; 6]; 6]) -> [[f64; 6]; 6] {
    let mut a = *g;
    let mut v = [[0.0; 6]; 6];
    for (i, row) in v.iter_mut().enumerate() {
        row[i] = 1.0;
    }
    for _ in 0..100 {
        let (mut off, mut diag) = (0.0, 0.0);
        for (i, row) in a.iter().enumerate() {
            for (j, x) in row.iter().enumerate() {
                if i == j {
                    diag += x * x;
                } else {
                    off += x * x;
                }
            }
        }
        if off <= 1e-40 * diag {
            break;
        }
        for p in 0..6 {
            for q in p + 1..6 {
                if a[p][q] == 0.0 {
                    continue;
                }
                let theta = (a[q][q] - a[p][p]) / (2.0 * a[p][q]);
                let t = theta.signum() / (theta.abs() + (theta * theta + 1.0).sqrt());
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                for row in a.iter_mut() {
                    let (x, y) = (row[p], row[q]);
                    row[p] = c * x - s * y;
                    row[q] = s * x + c * y;
                }
                for k in 0..6 {
                    let (x, y) = (a[p][k], a[q][k]);
                    a[p][k] = c * x - s * y;
                    a[q][k] = s * x + c * y;
                }
                for row in v.iter_mut() {
                    let (x, y) = (row[p], row[q]);
                    row[p] = c * x - s * y;
                    row[q] = s * x + c * y;
                }
            }
        }
    }
    let lmax = (0..6).map(|i| a[i][i].abs()).fold(0.0, f64::max);
    let mut out = [[0.0; 6]; 6];
    for k in 0..6 {
        if a[k][k].abs() > 1e-12 * lmax {
            for i in 0..6 {
                for j in 0..6 {
                    out[i][j] += v[i][k] * v[j][k] / a[k][k];
                }
            }
        }
    }
    out
}

/// CARRY: IND's places, shares and `S`, the read adding `e W_c sum_ab C_ab h_ab(c)` with `C = G^+ Pi_neq`,
/// `e = 3 sqrt 3 / 8`.
#[derive(Clone, Debug)]
pub struct Carry {
    /// IND's places, shares and `S`.
    pub arm: Arm,
    /// The carry's factor `e`.
    pub e: f64,
    /// `G`, the Gram matrix of the six `h_ab` in the share-weighted inner product.
    pub gram: [[f64; 6]; 6],
    /// `G^+`.
    pub gplus: [[f64; 6]; 6],
}

impl Carry {
    /// CARRY over `arm`: `G` summed in double-double, `G^+` by [`pinv_sym`].
    pub fn new(arm: Arm) -> Carry {
        let mut gdd = [[DD::ZERO; 6]; 6];
        for (p, c) in arm.c.iter().enumerate() {
            let h = hermite2(*c, arm.s);
            for i in 0..6 {
                for j in 0..6 {
                    gdd[i][j] = gdd[i][j] + arm.wdd[p].mul_f(h[i]).mul_f(h[j]);
                }
            }
        }
        let mut gram = [[0.0; 6]; 6];
        for i in 0..6 {
            for j in 0..6 {
                gram[i][j] = gdd[i][j].hi;
            }
        }
        let gplus = pinv_sym(&gram);
        Carry { arm, e: 3.0 * 3f64.sqrt() / 8.0, gram, gplus }
    }

    /// `H(k)` on `(rho, j_x, j_y, j_z, Pi_xx, Pi_xy, Pi_xz, Pi_yy, Pi_yz, Pi_zz)`, entries summed in double-double:
    /// `H_mn = sum_c W_c exp(-i k.c) u_m(c) g_n(c)`, `u = (1, c, h(c))`, `g = (1, c_a / S_aa, e G^+ h(c))`.
    pub fn map(&self, wave: &Wave) -> Vec<Vec<CDD>> {
        let arm = &self.arm;
        let trig = wave.trig(&arm.c);
        let mut acc = vec![vec![CDD::ZERO; 10]; 10];
        for (p, c) in arm.c.iter().enumerate() {
            let (sn, cm) = trig[p];
            let re = arm.wdd[p] * (DD::ONE + cm);
            let im = -(arm.wdd[p] * sn);
            let h = hermite2(*c, arm.s);
            let mut u = [0.0; 10];
            let mut g = [0.0; 10];
            u[0] = 1.0;
            g[0] = 1.0;
            for a in 0..3 {
                u[1 + a] = c[a] as f64;
                g[1 + a] = c[a] as f64 / arm.s[a];
            }
            for i in 0..6 {
                u[4 + i] = h[i];
                g[4 + i] = self.e * (0..6).map(|j| self.gplus[i][j] * h[j]).sum::<f64>();
            }
            for m in 0..10 {
                if u[m] == 0.0 {
                    continue;
                }
                let (rm, im_m) = (re.mul_f(u[m]), im.mul_f(u[m]));
                for n in 0..10 {
                    if g[n] != 0.0 {
                        acc[m][n].re = acc[m][n].re + rm.mul_f(g[n]);
                        acc[m][n].im = acc[m][n].im + im_m.mul_f(g[n]);
                    }
                }
            }
        }
        acc
    }
}

/// A closed two-by-two sector of CARRY's map: its eigenvalues, `lam[0]` the shear (the one tending to 1 as
/// `k -> 0`) and `lam[1]` the other, their largest condition number, and the shear's rate per `|k|^2`.
#[derive(Clone, Debug)]
pub struct Sector {
    /// The eigenvalues, the shear first.
    pub lam: [C64; 2],
    /// The larger of their condition numbers.
    pub cond: f64,
    /// The shear's rate per `|k|^2`.
    pub shear: f64,
    /// Whether the two eigenvalues have met and become a conjugate pair (then of one modulus, so of one rate).
    pub pair: bool,
}

/// The sector `idx = [j, Pi]` of CARRY's map `h`, its eigenvalues `a - p +- sqrt(p^2 + bc)` (`p = (a - d)/2`) in
/// double-double. Until the shear (from 1) meets the carried stress's eigenvalue (from `e`) it is the larger in
/// modulus; past that the two are a conjugate pair of one modulus, listed with the positive imaginary part first.
pub fn carry_sector(h: &[Vec<CDD>], idx: [usize; 2], k2: DD) -> Sector {
    let (a, b, c, d) = (h[idx[0]][idx[0]], h[idx[0]][idx[1]], h[idx[1]][idx[0]], h[idx[1]][idx[1]]);
    let half = CDD { re: DD::new(0.5), im: DD::ZERO };
    let p = (a - d) * half;
    let bc = b * c;
    let disc = (p * p + bc).sqrt();
    let s = (p.re * disc.re + p.im * disc.im).hi;
    let den = if s >= 0.0 { p + disc } else { p - disc };
    let near_a = a + bc / den;
    let near_d = d - bc / den;
    let (ma, md) = (near_a.norm_sqr().hi, near_d.norm_sqr().hi);
    let pair = (ma - md).abs() <= 1e-12 * ma.max(md);
    let (shear, other) = if pair {
        if near_a.im.hi >= near_d.im.hi {
            (near_a, near_d)
        } else {
            (near_d, near_a)
        }
    } else if ma > md {
        (near_a, near_d)
    } else {
        (near_d, near_a)
    };
    let m: CMat = vec![vec![a.c64(), b.c64()], vec![c.c64(), d.c64()]];
    let eig = [shear.c64(), other.c64()];
    let conds = condition_numbers(&m, &eig, 1e-9 * eig[0].abs().max(eig[1].abs()));
    Sector { lam: eig, cond: conds[0].max(conds[1]), shear: rate(shear - CDD::ONE, k2), pair }
}

/// The largest coupling between the sectors `sets` and the rest of the map `h`, both ways.
pub fn leak(h: &[Vec<CDD>], sets: &[[usize; 2]]) -> f64 {
    let n = h.len();
    let mut worst = 0.0f64;
    for set in sets {
        for i in 0..n {
            for j in 0..n {
                if set.contains(&i) != set.contains(&j) && (set.contains(&i) || set.contains(&j)) {
                    worst = worst.max(h[i][j].c64().abs());
                }
            }
        }
    }
    worst
}

// =====================================================================================================================
// The frame-step reading
// =====================================================================================================================

/// One frame's four-by-four map at `k = (q, 0, 0)` given `(sin, cos - 1)` of `q p_x` for `p_x` in -1, 0, 1: the read
/// onto its places, `f_p = w_p (rho + sum_i p_i j_i / M_ii)`, then its travel.
fn frame_map(frame: &Arm, trig: &[(DD, DD); 3]) -> CMat {
    let mut acc = [[CDD::ZERO; 4]; 4];
    for (p, c) in frame.c.iter().enumerate() {
        let (sn, cm) = trig[(c[0] + 1) as usize];
        let re = frame.wdd[p] * (DD::ONE + cm);
        let im = -(frame.wdd[p] * sn);
        let v = [1.0, c[0] as f64, c[1] as f64, c[2] as f64];
        for a in 0..4 {
            for b in 0..4 {
                let k = v[a] * v[b];
                if k != 0.0 {
                    let s = if b == 0 { DD::ONE } else { frame.sdd[b - 1] };
                    acc[a][b].re = acc[a][b].re + re.mul_f(k) / s;
                    acc[a][b].im = acc[a][b].im + im.mul_f(k) / s;
                }
            }
        }
    }
    acc.iter().map(|r| r.iter().map(|z| z.c64()).collect()).collect()
}

fn mat_mul(a: &CMat, b: &CMat) -> CMat {
    let n = a.len();
    (0..n).map(|i| (0..n).map(|j| (0..n).fold(C64::ZERO, |s, k| s + a[i][k] * b[k][j])).collect()).collect()
}

/// The frame-step beat's growth at `k = (q, 0, 0)`: the largest `|lambda|` of `T_2 T_1 T_0`.
pub fn framestep_growth(frames: &[Arm; 3], trig: &[(DD, DD); 3]) -> f64 {
    let t: Vec<CMat> = frames.iter().map(|f| frame_map(f, trig)).collect();
    let p = mat_mul(&t[2], &mat_mul(&t[1], &t[0]));
    eigenvalues(&p).iter().map(|z| z.abs()).fold(0.0, f64::max)
}

fn trig_q(q: f64) -> [(DD, DD); 3] {
    let s = q.sin();
    let h = (0.5 * q).sin();
    let cm = -2.0 * h * h;
    [(DD::new(-s), DD::new(cm)), (DD::ZERO, DD::ZERO), (DD::new(s), DD::new(cm))]
}

/// The largest growth over `k = (q, 0, 0)`, `0 < q <= pi`, and where: a scan of 20,000 steps, then a golden-section
/// search about the best step to `1e-12` in `q`.
pub fn framestep_peak(frames: &[Arm; 3]) -> (f64, f64) {
    let steps = 20_000;
    let pi = std::f64::consts::PI;
    let f = |q: f64| framestep_growth(frames, &trig_q(q));
    let mut best = (0.0, 0usize);
    for i in 1..=steps {
        let g = f(pi * i as f64 / steps as f64);
        if g > best.0 {
            best = (g, i);
        }
    }
    let mut lo = pi * (best.1 - 1) as f64 / steps as f64;
    let mut hi = (pi * (best.1 + 1) as f64 / steps as f64).min(pi);
    let r = (5f64.sqrt() - 1.0) / 2.0;
    let mut x1 = hi - r * (hi - lo);
    let mut x2 = lo + r * (hi - lo);
    let (mut f1, mut f2) = (f(x1), f(x2));
    while hi - lo > 1e-12 {
        if f1 < f2 {
            lo = x1;
            x1 = x2;
            f1 = f2;
            x2 = lo + r * (hi - lo);
            f2 = f(x2);
        } else {
            hi = x2;
            x2 = x1;
            f2 = f1;
            x1 = hi - r * (hi - lo);
            f1 = f(x1);
        }
    }
    let q = 0.5 * (lo + hi);
    (f(q), q)
}

// =====================================================================================================================
// The walled column
// =====================================================================================================================

/// Sites of the column.
pub const NZ: usize = 64;

/// The walled column of item 10: 1 by 1 by 64 sites, an arm's carrier (keep 0), the force `g` after each travel,
/// specular walls at `z = -1/2` and `z = 63.5` by images.
#[derive(Clone, Debug)]
pub struct Column {
    cf: Vec<[f64; 3]>,
    cz: Vec<i32>,
    w: Vec<f64>,
    s: [f64; 3],
    g: f64,
}

impl Column {
    /// The column of `arm`'s carrier with the force `g`.
    pub fn new(arm: &Arm, g: f64) -> Column {
        Column {
            cf: arm.c.iter().map(|c| [c[0] as f64, c[1] as f64, c[2] as f64]).collect(),
            cz: arm.c.iter().map(|c| c[2]).collect(),
            w: arm.w.clone(),
            s: arm.s,
            g,
        }
    }

    /// One beat from `st` (rho, j_x, j_y, j_z at each site) into `out`: the read at every site and at its image
    /// (`j_z` negated), the travel (a source beyond a wall is its mirror site's image), then `j_z <- j_z - rho g`.
    pub fn beat(&self, st: &[[f64; 4]], out: &mut [[f64; 4]], f: &mut [f64], fi: &mut [f64]) {
        let np = self.w.len();
        for s in 0..NZ {
            let [rho, jx, jy, jz] = st[s];
            for p in 0..np {
                let [cx, cy, cz] = self.cf[p];
                let t = cx * jx / self.s[0] + cy * jy / self.s[1];
                f[s * np + p] = self.w[p] * (rho + (t + cz * jz / self.s[2]));
                fi[s * np + p] = self.w[p] * (rho + (t + cz * (-jz) / self.s[2]));
            }
        }
        for (z, o) in out.iter_mut().enumerate().take(NZ) {
            let (mut r, mut x, mut y, mut zz) = (0.0, 0.0, 0.0, 0.0);
            for p in 0..np {
                let src = z as i32 - self.cz[p];
                let v = if src < 0 {
                    fi[(-1 - src) as usize * np + p]
                } else if src >= NZ as i32 {
                    fi[(2 * NZ as i32 - 1 - src) as usize * np + p]
                } else {
                    f[src as usize * np + p]
                };
                r += v;
                x += self.cf[p][0] * v;
                y += self.cf[p][1] * v;
                zz += self.cf[p][2] * v;
            }
            *o = [r, x, y, zz - r * self.g];
        }
    }

    /// From `rho = 1`, `j = 0`, beats until one leaves every number equal, or `2^20`: the beats run and the state.
    pub fn run(&self) -> (u64, Vec<[f64; 4]>) {
        let np = self.w.len();
        let mut st = vec![[1.0, 0.0, 0.0, 0.0]; NZ];
        let mut next = st.clone();
        let mut f = vec![0.0; NZ * np];
        let mut fi = vec![0.0; NZ * np];
        let mut beats = 0u64;
        while beats < 1 << 20 {
            self.beat(&st, &mut next, &mut f, &mut fi);
            beats += 1;
            if next == st {
                break;
            }
            std::mem::swap(&mut st, &mut next);
        }
        (beats, next)
    }

    /// The column's beat as a matrix on the 256 numbers (site-major: rho, j_x, j_y, j_z).
    pub fn matrix(&self) -> CMat {
        let np = self.w.len();
        let n = 4 * NZ;
        let mut f = vec![0.0; NZ * np];
        let mut fi = vec![0.0; NZ * np];
        let mut m = vec![vec![C64::ZERO; n]; n];
        let mut out = vec![[0.0; 4]; NZ];
        for col in 0..n {
            let mut st = vec![[0.0; 4]; NZ];
            st[col / 4][col % 4] = 1.0;
            self.beat(&st, &mut out, &mut f, &mut fi);
            for (row, mrow) in m.iter_mut().enumerate() {
                mrow[col] = C64::new(out[row / 4][row % 4], 0.0);
            }
        }
        m
    }
}

/// The unweighted least-squares slope of `-ln rho(z)` over `z = 8, ..., 55`.
pub fn column_slope(st: &[[f64; 4]]) -> f64 {
    let zs: Vec<usize> = (8..=55).collect();
    let mean = zs.iter().sum::<usize>() as f64 / zs.len() as f64;
    let mut num = DD::ZERO;
    let mut den = DD::ZERO;
    for &z in &zs {
        let dz = z as f64 - mean;
        num = num + DD::new(-st[z][0].ln()).mul_f(dz);
        den = den + DD::new(dz * dz);
    }
    (num / den).hi
}

/// The largest `|lambda|` below 1 (by more than `1e-9`) of a matrix's eigenvalues.
pub fn slowest_decay(m: &[Vec<C64>]) -> f64 {
    eigenvalues(m).iter().map(|z| z.abs()).filter(|&a| a < 1.0 - 1e-9).fold(0.0, f64::max)
}

// =====================================================================================================================
// The values
// =====================================================================================================================

fn put(out: &mut String, name: &str, x: f64) {
    writeln!(out, "{name}\t{x:.16e}").unwrap();
}

/// The `values` table, `name value` a line, every real at 17 significant digits; with `plant_g2` the frames' shares
/// that IND and CARRY are built from are planted ([`plant_g2_frame`]).
pub fn values_tsv(plant_g2: bool) -> String {
    let mut out = String::new();
    let frames = [frame_shares(0, false), frame_shares(1, false), frame_shares(2, false)];
    let frames_ind = if plant_g2 { frames.clone().map(|f| plant_g2_frame(&f)) } else { frames.clone() };
    let ind = Arm::from_shares(&ind_shares(&frames_ind), true);
    let coh = Arm::from_shares(&coh_shares(false), true);
    let d3q19 = Arm::from_shares(&d3q19_shares(), false);
    let arms: [(&str, &Arm); 3] = [("ind", &ind), ("coh", &coh), ("d3q19", &d3q19)];

    // 1. The spectra at the fourteen box wavevectors.
    let mut spectra: BTreeMap<(usize, usize, i64), Spectrum> = BTreeMap::new();
    for (ai, (name, arm)) in arms.iter().enumerate() {
        for (di, (d, dn)) in D7.iter().enumerate() {
            for n in 1..=2i64 {
                let sp = spectrum(arm, &Wave { d: *d, m: n, nn: 64 });
                let key = format!("{name}.{dn}.n{n}");
                put(&mut out, &format!("{key}.shear_lo"), sp.shear[0]);
                put(&mut out, &format!("{key}.shear_hi"), sp.shear[1]);
                put(&mut out, &format!("{key}.sound"), sp.sound);
                for (i, l) in sp.lam.iter().enumerate() {
                    put(&mut out, &format!("{key}.lam{i}.re"), l.re);
                    put(&mut out, &format!("{key}.lam{i}.im"), l.im);
                }
                put(&mut out, &format!("{key}.cond"), sp.cond);
                spectra.insert((ai, di, n), sp);
            }
        }
    }

    // 2. R: the least over the largest of the fourteen shear rates at n = 1.
    for (ai, (name, _)) in arms.iter().enumerate() {
        let rates: Vec<f64> = (0..7).flat_map(|di| spectra[&(ai, di, 1)].shear).collect();
        let lo = rates.iter().cloned().fold(f64::INFINITY, f64::min);
        let hi = rates.iter().cloned().fold(0.0, f64::max);
        put(&mut out, &format!("{name}.R"), lo / hi);
    }

    // 3. V: IND's two shear rates at x, n = 1, averaged.
    let v = 0.5 * (spectra[&(0, 0, 1)].shear[0] + spectra[&(0, 0, 1)].shear[1]);
    put(&mut out, "ind.V", v);

    // 4. CARRY at d = x: the sectors (j_y, Pi_xy) and (j_z, Pi_xz).
    let carry = Carry::new(ind.clone());
    let sets = [[2usize, 5], [3, 6]];
    let mut means = [0.0; 2];
    let mut carry_cond = 0.0f64;
    for n in 1..=2i64 {
        let wave = Wave { d: [1, 0, 0], m: n, nn: 64 };
        let h = carry.map(&wave);
        let k2 = wave.k2();
        let mut sum = 0.0;
        for (set, s) in sets.iter().zip(["y", "z"]) {
            let sec = carry_sector(&h, *set, k2);
            let key = format!("carry.x.n{n}.{s}");
            for (i, l) in sec.lam.iter().enumerate() {
                put(&mut out, &format!("{key}.lam{i}.re"), l.re);
                put(&mut out, &format!("{key}.lam{i}.im"), l.im);
            }
            put(&mut out, &format!("{key}.cond"), sec.cond);
            put(&mut out, &format!("{key}.shear"), sec.shear);
            sum += sec.shear;
            if n == 1 {
                carry_cond = carry_cond.max(sec.cond);
            }
        }
        means[(n - 1) as usize] = 0.5 * sum;
        put(&mut out, &format!("carry.x.n{n}.mean"), means[(n - 1) as usize]);
        put(&mut out, &format!("carry.x.n{n}.leak"), leak(&h, &sets));
    }
    put(&mut out, "carry.C2", means[0] / v);
    put(&mut out, "carry.gap", means[1] / means[0] - 1.0);

    // 5. D: the sound speed at x, n = 1.
    for (ai, (name, _)) in arms.iter().enumerate() {
        put(&mut out, &format!("{name}.D"), spectra[&(ai, 0, 1)].sound);
    }

    // 6 and 7. Long-wave sound and its law, IND and COH.
    for (name, arm) in &arms[..2] {
        for l in [64i64, 128] {
            let (lw, ratio) = long_wave(arm, l);
            for (i, (_, dn)) in D7.iter().enumerate() {
                put(&mut out, &format!("{name}.k{l}.lw.{dn}"), lw[i].hi);
            }
            put(&mut out, &format!("{name}.k{l}.ratio"), ratio.hi);
        }
    }
    for (name, arm) in &arms[..2] {
        let limit = if *name == "ind" {
            DD::ONE
        } else {
            let q: Vec<Ratio> = D7
                .iter()
                .map(|(d, _)| {
                    let num = (0..3).fold(Ratio::ZERO, |s, a| s.add(arm.s_exact[a].times((d[a] * d[a]) as i64)));
                    num.div(Ratio::new((d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) as i128, 1))
                })
                .collect();
            let max = q.iter().cloned().fold(q[0], |a, b| if b.sub(a).num > 0 { b } else { a });
            let min = q.iter().cloned().fold(q[0], |a, b| if b.sub(a).num < 0 { b } else { a });
            max.div(min).dd().sqrt()
        };
        let ls: Vec<i64> = (192..=768).collect();
        let ratios: Vec<DD> = ls.iter().map(|&l| long_wave(arm, l).1).collect();
        let law = Law::fit(&ls, &ratios, limit);
        let resid = ls.iter().zip(&ratios).map(|(&l, &r)| (r - law.at(l)).hi.abs()).fold(0.0, f64::max);
        let miss96 = long_wave(arm, 96).1 - law.at(96);
        put(&mut out, &format!("{name}.law.limit"), limit.hi);
        put(&mut out, &format!("{name}.law.A"), law.a.hi);
        put(&mut out, &format!("{name}.law.B"), law.b.hi);
        put(&mut out, &format!("{name}.law.k64"), law.at(64).hi);
        put(&mut out, &format!("{name}.law.k128"), law.at(128).hi);
        put(&mut out, &format!("{name}.law.miss96"), miss96.hi);
        put(&mut out, &format!("{name}.law.resid_max"), resid);
        let ls5 = [192i64, 256, 384, 512, 768];
        let r5: Vec<DD> = ls5.iter().map(|&l| ratios[(l - 192) as usize]).collect();
        let law5 = Law::fit(&ls5, &r5, limit);
        put(&mut out, &format!("{name}.law5.A"), law5.a.hi);
        put(&mut out, &format!("{name}.law5.B"), law5.b.hi);
        put(&mut out, &format!("{name}.law5.k64"), law5.at(64).hi);
        put(&mut out, &format!("{name}.law5.k128"), law5.at(128).hi);
    }

    // 8. The frame-step reading (its frames are not planted).
    let fs =
        [Arm::from_shares(&frames[0], true), Arm::from_shares(&frames[1], true), Arm::from_shares(&frames[2], true)];
    let t13 = [turn_sin_cosm1(-13, 64), (DD::ZERO, DD::ZERO), turn_sin_cosm1(13, 64)];
    put(&mut out, "framestep.growth", framestep_growth(&fs, &t13));
    let (peak, peak_k) = framestep_peak(&fs);
    put(&mut out, "framestep.peak", peak);
    put(&mut out, "framestep.peak_k", peak_k);

    // 9. The largest condition numbers.
    for (ai, (name, _)) in arms.iter().enumerate() {
        let c = (0..7).flat_map(|di| [1i64, 2].map(|n| spectra[&(ai, di, n)].cond)).fold(0.0, f64::max);
        put(&mut out, &format!("{name}.cond_max"), c);
    }
    put(&mut out, "carry.cond_max", carry_cond);

    // 10. The walled column.
    let g = 1.0 / 8192.0;
    let cols = [("ind", Column::new(&ind, g)), ("coh", Column::new(&coh, g)), ("ind2g", Column::new(&ind, 2.0 * g))];
    let runs: Vec<(u64, Vec<[f64; 4]>)> = std::thread::scope(|sc| {
        let hs: Vec<_> = cols.iter().map(|(_, c)| sc.spawn(move || c.run())).collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for ((name, _), (beats, st)) in cols.iter().zip(&runs) {
        writeln!(out, "column.{name}.beats\t{beats}").unwrap();
        put(&mut out, &format!("column.{name}.slope"), column_slope(st) / g);
    }
    let decay_force = slowest_decay(&cols[0].1.matrix());
    put(&mut out, "column.ind.decay", decay_force);
    put(&mut out, "column.ind.decay_force", decay_force);
    put(&mut out, "column.ind.decay_noforce", slowest_decay(&Column::new(&ind, 0.0).matrix()));
    out
}

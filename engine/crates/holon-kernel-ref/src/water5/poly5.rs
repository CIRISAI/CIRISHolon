//! The contact's function (`engine/kernel/briefs/GROWN.md`, brief 14): all that the field and the walls leave of a
//! pair's exact energy, as one function of a hydrogen's contact with an oxygen, added over the pair's four contacts.
//! This file holds the term, the row that lays it and the calls `y_*` on the Mirror. `fit5y` forms the numbers.
//!
//! A child of `water5`, as the crossing is. [`y_term`], [`y_read`], [`y_contact`] and [`function`] are the kernel's
//! text in Rust, in its order of arithmetic: `src_s5y/9p_poly5.wat` is typed from them, operation for operation. The
//! four contacts and their order are `cross`'s. So are the lines of their vectors, lengths, directions and
//! coordinates, and of a force's way to the five sites. The term therefore reads the frames that `$x_frames` forms.
//!
//! **The function.** A contact has its length `r`, the cosine `c` at its hydrogen, its cosine `p` on the acceptor's
//! bisector and the azimuth `w = 2 u² + p² - 1`, `u` its cosine on the acceptor's normal. With `x = e^(-a r)` and the
//! switch `S` from 6 to 8 bohr, its energy is `S(r)` times the sum of `C x^k w^d p^b c^i` over `k` from 1 to 4 and
//! the 34 monomials with `i + b + 2 d` at most 5.
//!
//! **The 136 numbers.** Number `j` is `34 (k - 1) + m`. Its monomial `m` is `i` past the place this table gives:
//!
//! | `d` | `b` = 0 | 1 | 2 | 3 | 4 | 5 |
//! |---|---|---|---|---|---|---|
//! | 0 | 0 | 6 | 11 | 15 | 18 | 20 |
//! | 1 | 21 | 25 | 28 | 30 | | |
//! | 2 | 31 | 33 | | | | |
//!
//! **`$YTAB5`**, 1,152 bytes, the table the term reads: `n` i32 @0, the pairs of the fit; the rate `a` f64 @8, one
//! over bohr; the numbers from @64, hartree. Every other byte is zero. The numbers stand in two blocks of 34 rows of
//! two f64: powers 1 and 2, then powers 3 and 4. Number `j` is at `64 + 544 ((k - 1) >> 1) + 16 m + 8 ((k - 1) & 1)`.
//!
//! **The order of [`function`].** Two powers run side by side, a block's lane 0 and lane 1, and no lane reads the
//! other before the end. A block runs from its last row to its first, in one pass:
//!
//! 1. Horner in `c` over the numbers of one `(d, b)`, the highest `i` first: `v = (v c) + t`. Its slope runs before
//!    it: `dv = (dv c) + v`. The first step of a slope is a copy, so no product with 0 is formed.
//! 2. Horner in `p` over the rows of one `d`, the highest `b` first: the slope in `p` from the value before it, the
//!    value, the slope in `c`. Their first steps are copies too.
//! 3. Horner in `w` over the three values of `d`, with the slope in `w`.
//! 4. The block's factors: `(x, x x)`, and for block 1 each times `x x`. Block 0's five sums are laid and block 1's
//!    added to them, lane by lane. Then lane 0 and lane 1 are added.
//!
//! **A row of kind 7** is TERM5's row 7, where the crossing's stands under law 2: `p0` the unit of energy (kJ/mol),
//! `p1` one over the unit of length (1/Å), `p2` the rate `a` (one over bohr), `p3` 0.0, `p4` and `p5` the switch's
//! start and the cut (Å). Its `(ta, tb)` is (7, 7) and its flags word is the record's `fseam`.
//!
//! **Record 3** of the bank, at 992, is record 2's 320 bytes with five words of its own: `id` 3; `cols` 157, which is
//! record 2's 253 less the two contacts' 32 and 64; `dt` record 1's; `p` of slots 1 and 2, 0.0. Bit 7 of `cols` is
//! the function here. The bank's `count` is 4 past a fit. `x_fit` sets it to 3, so its own fit takes record 3 out of
//! reach until `y_fit` runs again.
//!
//! **`$YW5`**, 64 bytes, four i32: `refusals` @0, `why` @4, `fitted` @8, and `n` @12, the pairs of the last fit.
//!
//! **`$YMAP5`**, 163,904 bytes. The head is 64: the rows laid `n` i32 @0, `source` i32 @4, the charge `q` f64 @8,
//! zeros. Then stand 1,024 rows of 160 bytes. A row is twenty f64: the sites of molecule `i`, O, H, H, and those of
//! molecule `j`, each x, y, z in bohr; the pair's energy less the two alone, hartree; where it came from, 0 to 5. The
//! rows past `n` are zero at the boot, and the host writes pairs there.
//!
//! **The refusals.** A refused call adds one to `refusals` and leaves its code in `why`. `y_fit` reads its codes in
//! the order 1, 5, 3, 2, 4.
//!
//! | code | call | the case |
//! |---|---|---|
//! | 1 | `y_fit` | a scene is live |
//! | 2 | `y_fit` | the FNV-1a 64 over the head and the `n` rows is not the one named |
//! | 3 | `y_fit` | `n` is under 137 or over 1,024 |
//! | 4 | `y_fit` | a factor has a pivot that is not over 0, or no place of the grid has an error that is a number |
//! | 5 | `y_fit` | `x_fit` has not run, so there are no walls |
//! | 6 | a reading | it is out of its range, or no fit stands |
//! | 7 | `y_law` | a mask for law 3 past eight bits |
//!
//! Law 5's module reads the pairs, their head and the cut in the wide form, and has code 8 (`seat5.rs`, 14).

use super::cross::{cross, floored, Sites, CROSS_ROW, OO_REACH, REC2};
use super::fit5y::{self, Work};
use super::law::{Record, LREC_BYTES};
use super::*;

/// The function's kind (B5) and its row of TERM5.
pub const POLY: i32 = 7;
pub const POLY_ROW: usize = CROSS_ROW;
/// The bit of `y_law`'s mask that leaves the row out.
pub const COL_POLY: i32 = 128;
/// The cut and the switch's band (bohr), choice 4.
pub const CUT: f64 = 8.0;
pub const BAND: f64 = 2.0;
/// The monomials of a power, and the numbers of the four powers.
pub const MONO: usize = 34;
pub const NUMS: usize = 4 * MONO;
/// `$YW5`, `$YTAB5`, `$YCON5`, `$YMAP5` and `$YWORK5` (B2), the module's pages, and the bytes of the middle three.
pub const YW5_BASE: u32 = 0x54A_0000;
pub const YTAB5_BASE: u32 = 0x54A_0100;
pub const YCON5_BASE: u32 = 0x54A_0800;
pub const YMAP5_BASE: u32 = 0x54A_1000;
pub const YWORK5_BASE: u32 = 0x54D_0000;
pub const PAGES: u32 = 1387;
pub const TAB_BYTES: usize = 64 + 8 * NUMS;
pub const CON_BYTES: usize = 1024;
pub const MAP_BYTES: usize = fit5y::HEAD + fit5y::ROWS * fit5y::ROW;
/// Record 3's place in the bank, the bank's bytes with it, and its columns.
pub const REC3: usize = REC2 + LREC_BYTES;
pub const LBANK4_BYTES: usize = REC3 + LREC_BYTES;
pub const COLS3: i32 = 157;

// ------------------------------------------------------------------------------------------- a contact

/// Two powers side by side.
type Two = [f64; 2];

/// What the term and the fit read of a contact: steps 2 and 3 of `cross`'s own.
#[derive(Clone, Copy, Debug)]
pub struct Contact {
    /// The unit vectors: the contact's, the donor's arm from H to its oxygen, the acceptor's bisector, its normal.
    pub u: [f64; 3],
    pub a: [f64; 3],
    pub b: [f64; 3],
    pub n: [f64; 3],
    /// The acceptor's two arms, H - O.
    pub v1: [f64; 3],
    pub v2: [f64; 3],
    /// One over the lengths of the contact, of the donor's arm, of `v1 + v2` and of `v1 x v2`.
    pub ir: f64,
    pub ia: f64,
    pub ib: f64,
    pub im: f64,
    /// The cosine at the hydrogen, the contact along the bisector and along the normal, the azimuth.
    pub cd: f64,
    pub pb: f64,
    pub un: f64,
    pub w: f64,
}

/// The vectors H - O_a of a pair's four contacts and their lengths, of the pass's own differences, `i`'s site less
/// `j`'s, less the shift; z takes none.
pub(super) fn vectors(ri: &Sites, rj: &Sites, sh: [f64; 2]) -> ([[f64; 3]; 4], [f64; 4]) {
    let sh = [sh[0], sh[1], 0.0];
    let mut d = [[0.0f64; 3]; 4];
    for c in 0..3 {
        d[0][c] = (ri[1][c] - rj[0][c]) - sh[c];
        d[1][c] = (ri[2][c] - rj[0][c]) - sh[c];
        d[2][c] = -((ri[0][c] - rj[1][c]) - sh[c]);
        d[3][c] = -((ri[0][c] - rj[2][c]) - sh[c]);
    }
    let mut r = [0.0f64; 4];
    for k in 0..4 {
        r[k] = floored(dot(d[k], d[k]).sqrt());
    }
    (d, r)
}

/// The switch (LAW.md, B6) at `r`, 1.0 to its start `on` and under, and its slope in one over `r`'s unit.
pub(super) fn switch(r: f64, on: f64, cut: f64) -> (f64, f64) {
    if r <= on {
        return (1.0, 0.0);
    }
    let wd = cut - on;
    let x = (r - on) / wd;
    let x2 = x * x;
    let x3 = x2 * x;
    (
        ((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2),
        ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / wd,
    )
}

/// The directions and the coordinates of the contact of the donor's hydrogen `h`, `d` its vector H - O_a and `r` its
/// length. `$x_frame` holds what reads one molecule alone: `a` and `ia`, `b` and `ib`, `n` and `im`, `v1`, `v2`.
pub(super) fn contact(don: &Sites, acc: &Sites, h: usize, d: [f64; 3], r: f64) -> Contact {
    let (mut a, mut v1, mut v2, mut b) = ([0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3]);
    for c in 0..3 {
        a[c] = don[0][c] - don[h][c];
        v1[c] = acc[1][c] - acc[0][c];
        v2[c] = acc[2][c] - acc[0][c];
        b[c] = v1[c] + v2[c];
    }
    let mut n = cross(v1, v2);
    let ir = 1.0 / r;
    let ia = 1.0 / floored(dot(a, a).sqrt());
    let ib = 1.0 / floored(dot(b, b).sqrt());
    let im = 1.0 / floored(dot(n, n).sqrt());
    let mut u = [0.0f64; 3];
    for c in 0..3 {
        u[c] = d[c] * ir;
        a[c] = a[c] * ia;
        b[c] = b[c] * ib;
        n[c] = n[c] * im;
    }
    let mut cd = -dot(a, u);
    if cd < -1.0 {
        cd = -1.0;
    }
    if cd > 1.0 {
        cd = 1.0;
    }
    let pb = dot(u, b);
    let un = dot(u, n);
    let w = (((2.0 * un) * un) + (pb * pb)) - 1.0;
    Contact { u, a, b, n, v1, v2, ir, ia, ib, im, cd, pb, un, w }
}

// ------------------------------------------------------------------------------------------- the term (B4)

/// What the term reads along a pass: the numbers in the table's own order, the row's six words, the exponential.
#[derive(Clone, Debug)]
pub struct Served {
    /// Word `q` of the table from @64 on: number `(block, m, lane)` at `68 block + 2 m + lane`.
    pub t: [f64; NUMS],
    pub p: [f64; 6],
    pub exp: fn(f64) -> f64,
}

impl Served {
    pub fn new(tab: &[u8], p: [f64; 6], exp: fn(f64) -> f64) -> Served {
        Served { t: std::array::from_fn(|q| get_f64(tab, 64 + 8 * q)), p, exp }
    }
}

/// `(a s) + b`, lane by lane.
#[inline(always)]
fn on(a: Two, s: f64, b: Two) -> Two {
    [(a[0] * s) + b[0], (a[1] * s) + b[1]]
}

/// Step 1 of the function: Horner in `c` over the `N + 1` rows of the table from row `at` on, and its slope in `c`.
#[inline(always)]
fn in_c<const N: usize>(t: &[f64; NUMS], at: usize, c: f64) -> (Two, Two) {
    let row = |i: usize| [t[2 * (at + i)], t[(2 * (at + i)) + 1]];
    let mut v = row(N);
    if N == 0 {
        return (v, [0.0; 2]);
    }
    let mut dv = v;
    v = on(v, c, row(N - 1));
    for i in (0..N - 1).rev() {
        dv = on(dv, c, v);
        v = on(v, c, row(i));
    }
    (v, dv)
}

/// Step 2 for a row past the first two: the slope in `p`, the value and the slope in `c`, in this order.
#[inline(always)]
fn in_p((v, dc, dp): (Two, Two, Two), p: f64, (row, slope): (Two, Two)) -> (Two, Two, Two) {
    (on(v, p, row), on(dc, p, slope), on(dp, p, v))
}

/// Step 2 for the first two rows of one `d`, `i` up to 0 and up to 1: the value, its slopes in `c` and in `p`.
#[inline(always)]
fn first_two(top: (Two, Two), p: f64, (row, slope): (Two, Two)) -> (Two, Two, Two) {
    (on(top.0, p, row), slope, top.0)
}

/// `$y_function`: the sum of the 136 terms at `(c, p, w)` and `ex = e^(-a r)`, then the sum with each term times its
/// power `k`, then its slopes in `c`, in `p` and in `w`. The order stands in this file's head.
pub fn function(t: &[f64; NUMS], c: f64, p: f64, w: f64, ex: f64) -> [f64; 5] {
    let x2 = ex * ex;
    let (mut x, mut k) = ([ex, x2], [1.0f64, 2.0]);
    let mut sum = [[0.0f64; 2]; 5];
    for block in 0..2 {
        let at = MONO * block;
        // the rows of d = 2, then 1, then 0, each from its highest b: the value and its slopes in c and in p
        let g2 = first_two(in_c::<0>(t, at + 33, c), p, in_c::<1>(t, at + 31, c));
        let mut g1 = first_two(in_c::<0>(t, at + 30, c), p, in_c::<1>(t, at + 28, c));
        g1 = in_p(g1, p, in_c::<2>(t, at + 25, c));
        g1 = in_p(g1, p, in_c::<3>(t, at + 21, c));
        let mut g0 = first_two(in_c::<0>(t, at + 20, c), p, in_c::<1>(t, at + 18, c));
        g0 = in_p(g0, p, in_c::<2>(t, at + 15, c));
        g0 = in_p(g0, p, in_c::<3>(t, at + 11, c));
        g0 = in_p(g0, p, in_c::<4>(t, at + 6, c));
        g0 = in_p(g0, p, in_c::<5>(t, at, c));
        for l in 0..2 {
            // Horner in w, and its slope
            let last = w * g2.0[l];
            let v1 = g1.0[l] + last;
            let v = g0.0[l] + (w * v1);
            let vc = g0.1[l] + (w * (g1.1[l] + (w * g2.1[l])));
            let vp = g0.2[l] + (w * (g1.2[l] + (w * g2.2[l])));
            let vw = v1 + last;
            // the block's factor, and the five sums
            let q = x[l] * v;
            let part = [q, k[l] * q, x[l] * vc, x[l] * vp, x[l] * vw];
            for s in 0..5 {
                sum[s][l] = if block == 0 { part[s] } else { sum[s][l] + part[s] };
            }
        }
        x = [x[0] * x2, x[1] * x2];
        k = [3.0, 4.0];
    }
    let mut out = [0.0f64; 5];
    for s in 0..5 {
        out[s] = sum[s][0] + sum[s][1];
    }
    out
}

/// `$y_term(ra, rb, shx, shy, out)` (B4): the function between molecules `i` and `j`, `sh` the pass's shift. Returns
/// the pair's energy and the sum of its forces' sizes, and adds the forces into the pair's scratch `fi` and `fj`
/// unless the pair is Out. Two oxygens the cut and [`OO_REACH`] apart hold no contact inside the cut.
pub fn y_term(
    s: &Served,
    ri: &Sites,
    rj: &Sites,
    sh: [f64; 2],
    out: bool,
    fi: &mut Sites,
    fj: &mut Sites,
) -> (f64, f64) {
    let ox = (ri[0][0] - rj[0][0]) - sh[0];
    let oy = (ri[0][1] - rj[0][1]) - sh[1];
    let oz = ri[0][2] - rj[0][2];
    let reach = s.p[5] + OO_REACH;
    if ((ox * ox) + (oy * oy)) + (oz * oz) >= reach * reach {
        return (0.0, 0.0);
    }
    y_read(s, ri, rj, sh, out, fi, fj)
}

/// `$y_read`: the contacts of a pair in reach, each inside the cut, in the order 0 to 3. `y_pair` calls it too, with
/// its own row and no shift. A length that is a NaN is not inside the cut.
pub fn y_read(
    s: &Served,
    ri: &Sites,
    rj: &Sites,
    sh: [f64; 2],
    out: bool,
    fi: &mut Sites,
    fj: &mut Sites,
) -> (f64, f64) {
    let (d, r) = vectors(ri, rj, sh);
    let (mut e, mut size) = (0.0f64, 0.0f64);
    for k in 0..4 {
        if r[k] < s.p[5] {
            let (ek, sk) = if k < 2 {
                y_contact(s, ri, rj, 1 + k, d[k], r[k], out, fi, fj)
            } else {
                y_contact(s, rj, ri, k - 1, d[k], r[k], out, fj, fi)
            };
            e = e + ek;
            size = size + sk;
        }
    }
    (s.p[0] * e, size)
}

/// `$y_contact`: one contact inside the cut. `don` and `acc` are the donor's and the acceptor's sites, `h` the
/// donor's hydrogen, `d` the vector H - O_a and `r` its length. Returns its energy under the switch (hartree) and the
/// sum of its forces' sizes. Its forces, times the unit of energy, go into the donor's scratch `fd` and into the
/// acceptor's `fa` unless the pair is Out.
#[allow(clippy::too_many_arguments)]
fn y_contact(
    s: &Served,
    don: &Sites,
    acc: &Sites,
    h: usize,
    d: [f64; 3],
    r: f64,
    out: bool,
    fd: &mut Sites,
    fa: &mut Sites,
) -> (f64, f64) {
    let [p0, p1, p2, _, p4, p5] = s.p;
    // 1. the switch, its slope in 1/Å
    let (sw, dsw) = switch(r, p4, p5);
    // 2 and 3. the directions and the coordinates
    let Contact { u, a, b, n, v1, v2, ir, ia, ib, im, cd, pb, un, w } = contact(don, acc, h, d, r);
    // 4. the function and its slopes
    let ex = (s.exp)(-(p2 * (r * p1)));
    let [val, slo, gc, gp, gw] = function(&s.t, cd, pb, w, ex);
    // 5. the energy (hartree)
    let e = sw * val;
    if out {
        return (e, 0.0);
    }
    // 6. the force along each coordinate, less the energy's slope on it: on the length the exponentials' slopes and
    // the switch's
    let f = -(p0 * sw);
    let cr = -((((f * p1) * p2) * slo) + ((p0 * dsw) * val));
    let c1 = f * gc;
    let c3 = f * gw;
    // the azimuth is 2 un un + pb pb - 1: its part goes to the two cosines
    let fb = (f * gp) + ((2.0 * pb) * c3);
    let fn_ = (4.0 * un) * c3;
    // 7. the parts, each a force: `cross`'s step 7
    let fbr = fb * ir;
    let fnr = fn_ * ir;
    let along = (cr - (pb * fbr)) - (un * fnr);
    let (ca, co) = (-(c1 * ia), c1 * ir);
    let (cb, cn) = (fb * ib, fn_ * im);
    let (mut fu, mut fo, mut fc, mut kb, mut kn) = ([0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3]);
    for c in 0..3 {
        // on H through the contact's length and direction, and its opposite on O_a
        fu[c] = ((u[c] * along) + (b[c] * fbr)) + (n[c] * fnr);
        // on the donor's oxygen, and on the acceptor's, through the cosine at H
        fo[c] = (u[c] + (a[c] * cd)) * ca;
        fc[c] = (a[c] + (u[c] * cd)) * co;
        // on each hydrogen of the acceptor through its bisector
        kb[c] = (u[c] - (b[c] * pb)) * cb;
        // the normal's, before its two products
        kn[c] = (u[c] - (n[c] * un)) * cn;
    }
    let n1 = cross(v2, kn);
    let n2 = cross(kn, v1);
    // 8. the five sites, in the order H, O_a, O_d and the acceptor's two hydrogens: `cross`'s step 8
    let mut size = [0.0f64; 3];
    for c in 0..3 {
        let f1 = kb[c] + n1[c];
        let f2 = kb[c] + n2[c];
        let fh = fu[c] - (fo[c] + fc[c]);
        let fx = (fc[c] - fu[c]) - (f1 + f2);
        fd[h][c] = fd[h][c] + fh;
        fa[0][c] = fa[0][c] + fx;
        fd[0][c] = fd[0][c] + fo[c];
        fa[1][c] = fa[1][c] + f1;
        fa[2][c] = fa[2][c] + f2;
        size[c] = (((fh.abs() + fx.abs()) + fo[c].abs()) + f1.abs()) + f2.abs();
    }
    (e, (size[0] + size[1]) + size[2])
}

// ------------------------------------------------------------------------------------------- the words (B2)

/// `$YW5`'s words, the table, the constants, the map and the fit's work. No boot and no init clears any of them. All
/// five regions are empty in a module of an earlier tier, which has none of them.
#[derive(Clone, Debug, Default)]
pub struct Poly {
    refusals: i32,
    why: i32,
    fitted: i32,
    n: i32,
    /// `$YTAB5`, `$YCON5` and `$YMAP5`. The gate writes into them.
    pub tab: Vec<u8>,
    pub con: Vec<u8>,
    pub map: Vec<u8>,
    /// `$YWORK5`. Past a fit it holds the fit's scales, its factor and its left-out errors.
    pub work: Work,
}

impl Mirror {
    /// A fresh instance of this tier's module: the crossing's, with the bank's room for record 3 and the map. `map`
    /// is the head and the rows a data segment lays; the rest of the region is zero.
    pub fn new_grown(t: &Table5, l: &law::Table5l, xmap: &[u8], map: &[u8]) -> Mirror {
        assert!(map.len() <= MAP_BYTES, "the map holds {} bytes", map.len());
        let mut m = Mirror::new_cross(t, l, xmap);
        m.laws.bank.resize(LBANK4_BYTES, 0);
        m.poly.tab = vec![0; TAB_BYTES];
        m.poly.con = vec![0; CON_BYTES];
        m.poly.map = map.to_vec();
        m.poly.map.resize(MAP_BYTES, 0);
        m
    }

    // ---------------------------------------------------------- what the parent reads (B5)

    /// The pass's reading of kind 7: row 7 and the table. An earlier tier's module ignores the kind.
    pub(super) fn grown(&self) -> Option<Box<Served>> {
        let r = self.term_row(POLY_ROW);
        let on = r.kind == POLY && !self.poly.tab.is_empty();
        on.then(|| Box::new(Served::new(&self.poly.tab, r.p, self.laws.exp)))
    }

    /// B5: a row of kind 7 fails one of its rules, each written so that a NaN fails it. It stands at row 7 alone and
    /// under law 3 alone; its unit of energy is no larger than a kind-5 row's amplitude; its two rates are over 0;
    /// its switch starts at 0 or over; its cut is over that start and at the COULOMB row's or under.
    pub(super) fn poly_rows_bad(&self) -> bool {
        if self.poly.tab.is_empty() {
            return false;
        }
        let cut = self.row_of(COULOMB_SF).p[1];
        (0..8).map(|i| (i, self.term_row(i))).filter(|(_, r)| r.kind == POLY).any(|(i, r)| {
            let [p0, p1, p2, _, p4, p5] = r.p;
            !(i == POLY_ROW
                && self.l_now() == 3
                && p0.abs() <= law::AMP_MAX
                && p1 > 0.0
                && p2 > 0.0
                && p4 >= 0.0
                && p5 > p4
                && p5 <= cut)
        })
    }

    // ---------------------------------------------------------- the calls (B3, B6)

    /// A refusal: `$YW5`'s count and its code, and -1.
    fn yrefuse(&mut self, code: i32) -> i32 {
        self.poly.refusals += 1;
        self.poly.why = code;
        -1
    }

    /// `y_fit(n, fnv) -> i32` (B3): the 136 numbers from the map's first `n` rows, as the table and as record 3 of
    /// the bank. A refused fit writes nothing but its refusal, and work that no reading reads.
    pub fn y_fit(&mut self, n: i32, fnv: u64) -> i32 {
        if self.n5 != 0 {
            return self.yrefuse(1);
        }
        if self.cross.fitted == 0 {
            return self.yrefuse(5);
        }
        let o = self.poly.work.o;
        if n < fit5y::LEAST as i32 || n > o.rows as i32 {
            return self.yrefuse(3);
        }
        let map = &self.poly.map[..o.form.head + o.form.row * n as usize];
        if fnv_bytes(map) != fnv {
            return self.yrefuse(2);
        }
        let mut walls = [0.0f64; 6];
        for k in 0..6 {
            walls[k] = get_f64(&self.cross.con, 8 * k);
        }
        if !self.poly.work.fit(map, n as usize, &walls) {
            return self.yrefuse(4);
        }
        self.poly.tab = self.poly.work.table(n);
        self.poly.con = self.poly.work.constants();
        self.poly.fitted = 1;
        self.poly.n = n;
        // record 3: record 2's bytes, then its own five words
        let bank = &mut self.laws.bank;
        bank.copy_within(REC2..REC3, REC3);
        put_i32(bank, REC3, 3);
        put_i32(bank, REC3 + 4, COLS3);
        let dt = get_f64(bank, (REC2 - LREC_BYTES) + 48);
        put_f64(bank, REC3 + 48, dt);
        put_f64(bank, REC3 + 224, 0.0);
        put_f64(bank, REC3 + 256, 0.0);
        put_i32(bank, 0, 4);
        // law 5's module keeps the head this fit stands on
        let head = self.joined.head.len();
        self.joined.head.copy_from_slice(&self.poly.map[..head]);
        0
    }

    /// `y_law(k, off, fnv) -> i32` (B6): `x_law` for any `k` but 3. For 3, `l_law(3, off & 127, fnv)`, then the
    /// mask's eight bits and TERM5's row 7. The word that has the crossing read by its shortest contact goes to 0.
    pub fn y_law(&mut self, k: i32, off: i32, fnv: u64) -> i32 {
        if k != 3 {
            return self.x_law(k, off, fnv);
        }
        if off & !255 != 0 {
            return self.yrefuse(7);
        }
        if self.head_is_wide() {
            return self.yrefuse(8);
        }
        if self.l_law(3, off & 127, fnv) != 0 {
            return -1;
        }
        self.laws.off = off;
        self.cross.argmin = 0;
        let at = TERM5_OFF + 64 * POLY_ROW;
        self.const5[at..at + 64].fill(0);
        if off & COL_POLY != 0 {
            return 0;
        }
        let r = Record::read(&self.laws.bank[REC3..]);
        let l = r.unit_l;
        for (o, x) in [(0, POLY), (4, 7), (8, 7), (12, r.fseam)] {
            put_i32(&mut self.const5, at + o, x);
        }
        let rate = get_f64(&self.poly.tab, 8);
        for (i, x) in [r.unit_e, 1.0 / l, rate, 0.0, (CUT - BAND) * l, CUT * l].into_iter().enumerate() {
            put_f64(&mut self.const5, at + 16 + 8 * i, x);
        }
        0
    }

    /// The function's cut (bohr): choice 4's, and in law 5's module the head's the last fit stood on.
    fn poly_cut(&self) -> f64 {
        if self.joined.here() {
            super::seat5::Head::read(&self.joined.head).cut
        } else {
            CUT
        }
    }

    /// A reading's range: `i` under `most` with a fit that stands. Else code 6.
    fn y_in(&mut self, i: i32, most: i32) -> bool {
        let good = self.poly.fitted != 0 && (i as u32) < most as u32;
        if !good {
            self.yrefuse(6);
        }
        good
    }

    /// `y_pair(i) -> f64`: the term's energy of the map's row `i` (hartree), read in bohr with no shift and no force.
    /// Any of the region's rows is read, so the host lays a pair past the fit's and reads it.
    pub fn y_pair(&mut self, i: i32) -> f64 {
        if !self.y_in(i, self.poly.work.o.rows as i32) {
            return 0.0;
        }
        let (ri, rj) = fit5y::sites(&self.poly.work.o.at(&self.poly.map, i as usize));
        let cut = self.poly_cut();
        let p = [1.0, 1.0, get_f64(&self.poly.tab, 8), 0.0, cut - BAND, cut];
        let s = Served::new(&self.poly.tab, p, self.laws.exp);
        let (mut fi, mut fj) = ([[0.0; 3]; 3], [[0.0; 3]; 3]);
        y_read(&s, &ri, &rj, [0.0, 0.0], true, &mut fi, &mut fj).0
    }

    /// `y_doubt(i) -> f64`: `|L⁻¹z|²` of the map's row `i` under the last fit, `z` its scaled monomials times its own
    /// weight. A row whose energy is not known holds 0.0 there, and its weight is 1. Any of the region's rows is
    /// read.
    pub fn y_doubt(&mut self, i: i32) -> f64 {
        if !self.y_in(i, self.poly.work.o.rows as i32) {
            return 0.0;
        }
        let rate = get_f64(&self.poly.tab, 8);
        let row = self.poly.work.o.at(&self.poly.map, i as usize);
        let cut = self.poly_cut();
        self.poly.work.doubt(&row, rate, cut)
    }

    /// `y_left(i) -> f64`: the weighted error (hartree) the last fit makes on its pair `i` left out of it.
    pub fn y_left(&mut self, i: i32) -> f64 {
        if !self.y_in(i, self.poly.n) {
            return 0.0;
        }
        self.poly.work.w[self.poly.work.o.fk + i as usize]
    }

    /// `y_number(j) -> f64`: number `j` of the 136 (hartree), in the order of this file's head.
    pub fn y_number(&mut self, j: i32) -> f64 {
        if !self.y_in(j, NUMS as i32) {
            return 0.0;
        }
        get_f64(&self.poly.tab, number_at(j as usize))
    }

    /// `y_const(k) -> f64`: word `k` of `$YCON5`'s 64.
    pub fn y_const(&mut self, k: i32) -> f64 {
        if !self.y_in(k, 64) {
            return 0.0;
        }
        get_f64(&self.poly.con, 8 * k as usize)
    }

    /// `y_hash() -> i64`: one FNV-1a 64 over `$YTAB5` and record 3.
    pub fn y_hash(&self) -> u64 {
        fnv_bytes(&[&self.poly.tab[..], &self.laws.bank[REC3..LBANK4_BYTES]].concat())
    }
    pub fn y_refusals(&self) -> i32 {
        self.poly.refusals
    }
    pub fn y_why(&self) -> i32 {
        self.poly.why
    }

    /// The fit's ten digests, the words the gate reads at `$YCON5` + 512.
    pub fn y_digests(&self) -> [u64; 10] {
        std::array::from_fn(|s| get_u64(&self.poly.con, 512 + 8 * s))
    }
}

/// The place of number `j` in `$YTAB5`, in bytes.
pub fn number_at(j: usize) -> usize {
    let (k, m) = (j / MONO, j % MONO);
    ((64 + (544 * (k >> 1))) + (16 * m)) + (8 * (k & 1))
}

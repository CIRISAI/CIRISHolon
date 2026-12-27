//! The fits of law 6 (`engine/kernel/briefs/WHOLE.md`, brief 26, B2, B3, B9 and B10): the near third's 245 numbers
//! from the triples, the contacts' function from what the whole law leaves of a pair, record 6, the laying of the
//! law, and the doubt of a walked liquid's energy and push. The referee of the pass is `whole5.rs`.
//!
//! `src_s5u/9f_fit5u.wat` is typed from this file, operation for operation. The pairs' grid is `fit5y.rs`'s own, with
//! another remainder and room for 4,096 pairs. Everything is in bohr and hartree unless a line says other.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential (`atom4::exp_k`). The
//! parentheses of an expression are its order. A sum starts at +0.0 and takes its terms in rising order. No sum is
//! split into lanes: two lanes hold two whole sums. `x + y + z` of a vector is `((x x') + (y y')) + (z z')`.
//!
//! **1. A molecule.** `w = d / ((2 arm) cos)`, `kx = 1 / ((2 arm) sin)`, `kz = 1 / ((2 arm) cos)`, `ka = 1 / arm`.
//! The seat is `seat5::seat`. The axes are `z = kz ((H1 + H2) - (2 O))`, `x = kx (H1 - H2)`, `y = z cross x`, each
//! component `(z_b x_c) - (z_c x_b)`. The charges are `-(2 q)`, `q`, `q` on the seat and the hydrogens.
//!
//! **2. A charge's cloud.** Under `r_s`, `u = r2 i2`, `i1 = 1 / r_s`, `i2 = i1 i1`, `i3 = i2 i1`, `i5 = i3 i2`: `p =
//! i1 (2.1875 - (u (2.1875 - (u (1.3125 - (u 0.3125))))))`, `b1 = i3 (4.375 - (u (5.25 - (u 1.875))))`, `b2 = i5
//! (10.5 - (u 7.5))`. Outside, `g = 1 / r2`, `p = sqrt(g)`, `b1 = g p`, `b2 = (3 b1) g`.
//!
//! **3. The plain field** at the site `s` of a molecule by the other's three charges: `f = f + ((Q_t b1) d)`, `d` the
//! site less the charge's place, `t` rising.
//!
//! **4. What a molecule gathers of one other**, 40 words: the even kind's 16 @0, the across kind's 11 @16, a 0.0, the
//! out kind's 8 @28, the both kind's 4 @36; the contacts' come first in each kind, 13, 8, 6 and 3. [`give`] has a
//! donation, [`stand`] the partner's oxygen, [`tell`] the field.
//!
//! **5. The bending** of two or three molecules in the plain field, two rounds ([`bent`]). `A v` is the sum over the
//! axes of `(alpha (v e)) e`. The third is `((E - E01) - E02) - E12`.
//!
//! **6. A triple's row.** Its line is `((e27 + e29) + e30) + e31` where its flag stands and `(e27 + e30) + e31` where
//! it does not. The remainder is the line less the bending's third. The 245 columns are `fit5z`'s products over the
//! four kinds, the corners (13, 13) of the even kind, (8, 8) of the across kind and (6, 6) of the out kind left out.
//! Three words of 0.0 follow, so that a row is 248 f64. A triple's shell is the count of the edges 2.9, 3.2, 3.6,
//! 4.0, 4.6 and 5.6 Å that its middle side reaches.
//!
//! **7. The near third's fit**, three passes. A shell's weight is first the root of the mean square of its
//! remainders, then of its errors left out in the pass before, all in hartree. A shell without a row has the weight
//! of the shell before it, and one before the first filled shell has that shell's; a weight of 0.0 is 1.0. A row and
//! its remainder are over their shell's weight, then scaled, `s = 1 / sqrt(sum / n)`. The ridges are `1 / t`, `t`
//! from 1e5 down by tens, 4 places, and the diagonal takes `n` times one. An error left out is `e / (1 - h)`, `h =
//! |L^-1 z|^2`. The first least mean square wins the pass. The third pass is the fit.
//!
//! **8. A pair's remainder**: `(((E - U) - G) + (C6' ((v v) v))) - own`. `U` is the charges' as small clouds, `G` the
//! walls, `v = 1 / RR` of the oxygens, `own` the bending of the two and `0.5 f C_ff f` of both. A pair's weight reads
//! its energy as solved, `fit5y::weight`.
//!
//! **9. Numbers of the head.** `alpha = ((ax + ay) + az) / 3`, `mu = (2 q) ((arm cos) - d)`, `C6' = C6 - (((2 alpha)
//! mu) mu)`, `C9 = (0.75 alpha) C6'`.
//!
//! **10. Record 6** is record 5's bytes with `id` 6, `cols` 16,284 (the old charge line, bit 0, is out), `C6'` @288,
//! `r_s` @304 and `b` @312. The bank's count is 7 past it.
//!
//! **11. `$UCON5`**, 12,288 bytes: 128 f64 ([`Formed::u_const`]); 18 digests, i64 @1024; the function's table in
//! `$YTAB5`'s form @2048; zeros. The digests, FNV-1a 64: 0 the remainders and the shells; 1 to 3, at each pass, the
//! scales, the normal matrix's lower half by columns and its right side; 4 the fit's factor; 5 its answer, its errors
//! and those left out; 6 the inverse; 7 zero; 8 to 17 the pairs' ten, as `$YCON5`'s.
//!
//! **12. The doubt.** `P` is the inverse of the last pass's normal matrix with its ridge: column `j` from the two
//! triangles, its rows `j` to 244 laid at both places. [`Formed::u_watch`] has the watched sums, [`Formed::u_doubt`]
//! and [`Formed::u_gain`] what is read of them.

use super::fit5y::{self, coordinates, monomials, weight, Row};
use super::poly5::{number_at, BAND, MONO, NUMS, TAB_BYTES};
use super::seat5::{self, Head};
use super::*;
use crate::atom4::exp_k;

/// The words of the head past law 5's: the small cloud's radius and the far third's damping.
pub const AT_RS: usize = 88;
pub const AT_B: usize = 96;
/// The rooms, the fewest rows, the bytes of a head and of the two maps' rows.
pub const PAIRS: usize = 4096;
pub const TRIPLES: usize = 3072;
pub const LEAST_PAIRS: usize = NUMS + 1;
pub const LEAST: usize = 58;
pub const HEAD: usize = 128;
pub const ROW2: usize = 176;
pub const ROW3: usize = 256;
/// The numbers of the near third, and the f64 of a row and of a square's column.
pub const NEAR: usize = 245;
pub const WIDE: usize = 248;
/// The kinds: their lengths, how many of them are contacts', their places among the 40 words and in `$UTAB5`, and
/// the f64 of a row of `$UTAB5`.
pub const LEN: [usize; 4] = [16, 11, 8, 4];
pub const CON: [usize; 4] = [13, 8, 6, 3];
pub const AT: [usize; 4] = [0, 16, 28, 36];
pub const SQ: [usize; 4] = [0, 256, 388, 452];
pub const PAD: [usize; 4] = [16, 12, 8, 4];
pub const TAB_WORDS: usize = 468;
/// The bytes of `$WU5`, `$UTAB5` and `$UCON5`, and the places in the last of its digests and of the function's table.
pub const WU_BYTES: usize = 1024;
pub const UTAB_BYTES: usize = 4096;
pub const UCON_BYTES: usize = 12_288;
pub const CON_WORDS: usize = 128;
pub const AT_DIG: usize = 1024;
pub const AT_FUN: usize = 2048;
/// The grid of the near third, the shells and their edges (Å).
pub const PASSES: usize = 3;
pub const RIDGES: usize = 4;
pub const SHELLS: usize = 7;
pub const EDGES: [f64; 6] = [2.9, 3.2, 3.6, 4.0, 4.6, 5.6];
/// Record 6, its columns, the bits of `u_law`'s mask.
pub const REC6: usize = seat5::LBANK6_BYTES;
pub const LBANK7_BYTES: usize = REC6 + law::LREC_BYTES;
pub const REC_RS: usize = 304;
pub const REC_B: usize = 312;
pub const COLS6: i32 = (seat5::COLS5 | 4096 | 8192) & !1;
pub const MASK6: i32 = 127 | 128 | 256 | 1024 | 4096 | 8192;
/// The reaches and the last wave that `u_law` lays (bohr, one over bohr).
pub const RC: f64 = 18.0;
pub const R1: f64 = 14.0;
pub const KMAX: f64 = 0.36;
/// The spread of the watch, and MPa in a kJ/mol a cubic angstrom.
pub const SPREAD: f64 = 0.004;
pub const MPA: f64 = 1660.5390671738466;

type V3 = [f64; 3];
/// The words a molecule gathers.
pub type Lot = [f64; 40];

#[inline(always)]
fn dot(a: &V3, b: &V3) -> f64 {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}
#[inline(always)]
fn less(a: &V3, b: &V3) -> V3 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

// ------------------------------------------------------------------------------------------- a molecule and a cloud

/// What the lines read of a head (parts 1, 2 and 9).
#[derive(Clone, Copy, Debug)]
pub struct Lines {
    pub h: Head,
    pub rs: f64,
    pub b: f64,
    pub w: f64,
    kx: f64,
    kz: f64,
    ka: f64,
    i1: f64,
    i2: f64,
    i3: f64,
    i5: f64,
    rs2: f64,
    charge: V3,
    pub bend: f64,
    pub mu: f64,
    pub c6: f64,
    pub c9: f64,
}

impl Lines {
    pub fn read(b: &[u8]) -> Lines {
        Lines::new(Head::read(b), get_f64(b, AT_RS), get_f64(b, AT_B))
    }
    pub fn new(h: Head, rs: f64, b: f64) -> Lines {
        let two = 2.0 * h.arm;
        let i1 = 1.0 / rs;
        let i2 = i1 * i1;
        let i3 = i2 * i1;
        let bend = ((h.alpha[0] + h.alpha[1]) + h.alpha[2]) / 3.0;
        let mu = (2.0 * h.q) * ((h.arm * h.cosine) - h.d);
        let c6 = h.c6 - (((2.0 * bend) * mu) * mu);
        Lines {
            h,
            rs,
            b,
            w: h.weight(),
            kx: 1.0 / (two * h.sine),
            kz: 1.0 / (two * h.cosine),
            ka: 1.0 / h.arm,
            i1,
            i2,
            i3,
            i5: i3 * i2,
            rs2: rs * rs,
            charge: [-(2.0 * h.q), h.q, h.q],
            bend,
            mu,
            c6,
            c9: (0.75 * bend) * c6,
        }
    }
    /// `b1` and `b2` of a charge at the square `r2` of a length.
    fn cloud(&self, r2: f64) -> [f64; 2] {
        if r2 < self.rs2 {
            let u = r2 * self.i2;
            return [self.i3 * (4.375 - (u * (5.25 - (u * 1.875)))), self.i5 * (10.5 - (u * 7.5))];
        }
        let g = 1.0 / r2;
        let b1 = g * g.sqrt();
        [b1, (3.0 * b1) * g]
    }
    /// The potential of a charge.
    fn potential(&self, r2: f64) -> f64 {
        if r2 < self.rs2 {
            let u = r2 * self.i2;
            return self.i1 * (2.1875 - (u * (2.1875 - (u * (1.3125 - (u * 0.3125))))));
        }
        (1.0 / r2).sqrt()
    }
}

/// A molecule: its sites O, H, H, the places of its charges, its axes.
#[derive(Clone, Copy, Debug, Default)]
pub struct Body {
    r: [V3; 3],
    x: [V3; 3],
    e: [V3; 3],
}

pub fn body(l: &Lines, m: &[f64]) -> Body {
    let r: [V3; 3] = std::array::from_fn(|s| std::array::from_fn(|c| m[(3 * s) + c]));
    let s = seat5::seat(&r, l.w);
    let z: V3 = std::array::from_fn(|c| l.kz * ((r[1][c] + r[2][c]) - (2.0 * r[0][c])));
    let x: V3 = std::array::from_fn(|c| l.kx * (r[1][c] - r[2][c]));
    let y = [(z[1] * x[2]) - (z[2] * x[1]), (z[2] * x[0]) - (z[0] * x[2]), (z[0] * x[1]) - (z[1] * x[0])];
    Body { r, x: [s, r[1], r[2]], e: [x, y, z] }
}

/// The plain field of `b`'s charges at `a`'s three places (part 3).
fn plain(l: &Lines, a: &Body, b: &Body) -> [V3; 3] {
    let mut f = [[0.0f64; 3]; 3];
    for s in 0..3 {
        for t in 0..3 {
            let d = less(&a.x[s], &b.x[t]);
            let k = l.charge[t] * l.cloud(dot(&d, &d))[0];
            for c in 0..3 {
                f[s][c] = f[s][c] + (k * d[c]);
            }
        }
    }
    f
}

// ------------------------------------------------------------------------------------------- what a molecule gathers

/// The switch from 1 at `on` to 0 two bohr past it.
fn switch(r: f64, on: f64) -> f64 {
    let mut t = (r - on) * 0.5;
    if t < 0.0 {
        t = 0.0;
    }
    if t > 1.0 {
        t = 1.0;
    }
    let k = t * t;
    1.0 - ((k * t) * ((10.0 - (15.0 * t)) + (6.0 * k)))
}

/// The two hydrogens of `a` at the oxygen of `b`: into `va` the giver's words, into `vb` the taker's (part 4).
fn give(l: &Lines, a: &Body, b: &Body, va: &mut Lot, vb: &mut Lot) {
    let mut sign = 1.0;
    for h in 1..3 {
        let d = less(&a.r[h], &b.r[0]);
        let len = dot(&d, &d).sqrt();
        if len < 8.0 {
            let il = 1.0 / len;
            let u = [d[0] * il, d[1] * il, d[2] * il];
            let s = switch(len, 6.0) * exp_k(-len);
            let arm: V3 = std::array::from_fn(|c| (a.r[h][c] - a.r[0][c]) * l.ka);
            let co = -dot(&u, &arm);
            let (x, y, p) = (dot(&u, &b.e[0]), dot(&u, &b.e[1]), dot(&u, &b.e[2]));
            let e = -dot(&u, &a.e[1]);
            let sc = s * co;
            let sp = s * p;
            let se = s * e;
            va[0] = va[0] + s;
            va[1] = va[1] + sc;
            va[2] = va[2] + sp;
            va[16] = va[16] + (sign * s);
            va[17] = va[17] + (sign * sc);
            va[18] = va[18] + (sign * sp);
            va[29] = va[29] + se;
            va[37] = va[37] + (sign * se);
            let sx = s * x;
            let sy = s * y;
            vb[3] = vb[3] + s;
            vb[4] = vb[4] + sc;
            vb[5] = vb[5] + sp;
            vb[6] = vb[6] + (sp * p);
            vb[7] = vb[7] + (sx * x);
            vb[8] = vb[8] + (sc * p);
            vb[19] = vb[19] + sx;
            vb[20] = vb[20] + (sx * p);
            vb[21] = vb[21] + (sx * co);
            vb[28] = vb[28] + sy;
            vb[30] = vb[30] + (sy * p);
            vb[31] = vb[31] + (sy * co);
            vb[36] = vb[36] + (sx * y);
        }
        sign = -1.0;
    }
}

/// Where the partner's oxygen stands: `u` the unit line to it, `h` and `w` the two weights.
fn stand(a: &Body, u: &V3, h: f64, w: f64, v: &mut Lot) {
    let (x, y, z) = (dot(u, &a.e[0]), dot(u, &a.e[1]), dot(u, &a.e[2]));
    let (wx, wy, wz) = (w * x, w * y, w * z);
    v[9] = h;
    v[10] = wz;
    v[11] = wz * z;
    v[12] = wx * x;
    v[22] = wx;
    v[23] = wx * z;
    v[32] = wy;
    v[33] = wy * z;
    v[38] = wx * y;
}

/// The field at the three places, on the axes.
fn tell(a: &Body, f: &[V3; 3], v: &mut Lot) {
    let e: [V3; 3] = std::array::from_fn(|s| std::array::from_fn(|k| dot(&f[s], &a.e[k])));
    let [o, p, m] = e;
    v[13] = o[2];
    v[14] = (p[2] + m[2]) - (2.0 * o[2]);
    v[15] = p[0] - m[0];
    v[24] = o[0];
    v[25] = (p[0] + m[0]) - (2.0 * o[0]);
    v[26] = p[2] - m[2];
    v[34] = o[1];
    v[35] = (p[1] + m[1]) - (2.0 * o[1]);
    v[39] = p[1] - m[1];
}

/// A pair of molecules: the two lots, the plain field at the two seats, and the seats' line with its `b1`, `b2`.
#[derive(Clone, Copy, Debug)]
pub struct Met {
    pub v: [Lot; 2],
    f: [V3; 2],
    d: V3,
    b: [f64; 2],
}

pub fn met(l: &Lines, a: &Body, b: &Body) -> Met {
    let mut v = [[0.0f64; 40]; 2];
    let [va, vb] = &mut v;
    give(l, a, b, va, vb);
    give(l, b, a, vb, va);
    let d = less(&b.r[0], &a.r[0]);
    let r = dot(&d, &d).sqrt();
    if r < 10.0 {
        let ir = 1.0 / r;
        let u = [d[0] * ir, d[1] * ir, d[2] * ir];
        let sw = switch(r, 8.0);
        let far = r - 5.0;
        let h = sw * exp_k(-(1.4 * far));
        let w = sw * exp_k(-far);
        stand(a, &u, h, w, va);
        stand(b, &[-u[0], -u[1], -u[2]], h, w, vb);
    }
    let (fa, fb) = (plain(l, a, b), plain(l, b, a));
    tell(a, &fa, va);
    tell(b, &fb, vb);
    let d = less(&a.x[0], &b.x[0]);
    let b = l.cloud(dot(&d, &d));
    Met { v, f: [fa[0], fb[0]], d, b }
}

// ------------------------------------------------------------------------------------------- the bending

/// `A v`: how a molecule bends in the field `v`.
fn bend(l: &Lines, m: &Body, v: &V3) -> V3 {
    let mut o = [0.0f64; 3];
    for k in 0..3 {
        let t = l.h.alpha[k] * dot(v, &m.e[k]);
        for c in 0..3 {
            o[c] = o[c] + (t * m.e[k][c]);
        }
    }
    o
}

/// The bending's energy of the molecules that the pairs `on` join, two rounds (part 5).
fn bent(l: &Lines, m: &[Body], p: &[Met], on: &[(usize, usize, usize)]) -> f64 {
    let mut f = [[0.0f64; 3]; 3];
    for &(k, i, j) in on {
        for c in 0..3 {
            f[i][c] = f[i][c] + p[k].f[0][c];
            f[j][c] = f[j][c] + p[k].f[1][c];
        }
    }
    let m0: [V3; 3] = std::array::from_fn(|i| if i < m.len() { bend(l, &m[i], &f[i]) } else { [0.0; 3] });
    let mut now = m0;
    let mut round = [[[0.0f64; 3]; 3]; 2];
    for g in &mut round {
        for &(k, i, j) in on {
            let (d, [b1, b2]) = (&p[k].d, p[k].b);
            let (ei, ej) = (b2 * dot(&now[j], d), b2 * dot(&now[i], d));
            for c in 0..3 {
                g[i][c] = g[i][c] + ((ei * d[c]) - (b1 * now[j][c]));
                g[j][c] = g[j][c] + ((ej * d[c]) - (b1 * now[i][c]));
            }
        }
        for i in 0..m.len() {
            now[i] = bend(l, &m[i], &g[i]);
        }
    }
    let mut e = 0.0f64;
    for i in 0..m.len() {
        e = e + ((dot(&f[i], &m0[i]) + dot(&m0[i], &round[0][i])) + dot(&m0[i], &round[1][i]));
    }
    -(0.5 * e)
}

/// The pairs of three molecules.
pub const JOIN: [(usize, usize, usize); 3] = [(0, 0, 1), (1, 0, 2), (2, 1, 2)];

/// A triple: its three pairs and the bending's third.
pub fn triple(l: &Lines, r: &[f64]) -> ([Met; 3], f64) {
    let m = [body(l, &r[0..9]), body(l, &r[9..18]), body(l, &r[18..27])];
    let p = JOIN.map(|(_, i, j)| met(l, &m[i], &m[j]));
    let e = bent(l, &m, &p, &JOIN);
    let [a, b, c] = [0, 1, 2].map(|k| bent(l, &m, &p, &JOIN[k..=k]));
    (p, ((e - a) - b) - c)
}

/// The two lots of each molecule: the pair and its end.
const LOTS: [[(usize, usize); 2]; 3] = [[(0, 0), (1, 0)], [(0, 1), (2, 0)], [(1, 1), (2, 1)]];

/// The corner of a kind that has no number.
fn corner(q: usize, m: usize, n: usize) -> bool {
    q != 3 && m == CON[q] && n == m
}

/// The 245 columns of a triple, and three words of 0.0 (part 6).
pub fn columns(p: &[Met; 3], v: &mut [f64]) {
    let mut j = 0;
    for q in 0..4 {
        for m in 0..LEN[q] {
            for n in m..LEN[q] {
                if corner(q, m, n) {
                    continue;
                }
                let (a, b) = (AT[q] + m, AT[q] + n);
                let mut t = [0.0f64; 3];
                for k in 0..3 {
                    let [x, y] = LOTS[k].map(|(at, end)| &p[at].v[end]);
                    let first = x[a] * y[b];
                    t[k] = if m == n { first } else { first + (x[b] * y[a]) };
                }
                v[j] = (t[0] + t[1]) + t[2];
                j += 1;
            }
        }
    }
    v[NEAR..WIDE].fill(0.0);
}

/// The shell of a triple's sites; `unit` is Å a bohr.
pub fn shell(r: &[f64], unit: f64) -> usize {
    let side = |i: usize, j: usize| {
        let d: V3 = std::array::from_fn(|c| r[(9 * i) + c] - r[(9 * j) + c]);
        dot(&d, &d)
    };
    let (a, b, c) = (side(0, 1), side(0, 2), side(1, 2));
    let (lo, hi) = if a < b { (a, b) } else { (b, a) };
    let mid = if c < lo { lo } else if c > hi { hi } else { c };
    let mid = mid.sqrt() * unit;
    EDGES.iter().filter(|&&e| mid >= e).count()
}

// ------------------------------------------------------------------------------------------- a pair

/// `0.5 f C_ff f` of one lot, `t` the squares (part 8).
fn own_field(t: &[f64], v: &Lot) -> f64 {
    let mut e = 0.0f64;
    for q in 0..4 {
        for m in CON[q]..LEN[q] {
            let mut x = 0.0f64;
            for n in CON[q]..LEN[q] {
                x = x + (t[(SQ[q] + (PAD[q] * m)) + n] * v[AT[q] + n]);
            }
            e = e + (x * v[AT[q] + m]);
        }
    }
    0.5 * e
}

/// The parts of a pair under law 6 but for its function: the charges, the walls, `C6' ((v v) v)`, its own part.
pub fn parts(l: &Lines, walls: &[f64; 6], t: &[f64], r: &[f64]) -> [f64; 4] {
    let m = [body(l, &r[0..9]), body(l, &r[9..18])];
    let (mut u, mut g) = (0.0f64, 0.0f64);
    for a in 0..3 {
        for b in 0..3 {
            let c = 2 * ((a != 0) as usize + (b != 0) as usize);
            let d = less(&m[0].x[a], &m[1].x[b]);
            u = u + ((l.charge[a] * l.charge[b]) * l.potential(dot(&d, &d)));
            let d = less(&m[0].r[a], &m[1].r[b]);
            g = g + (walls[c] * exp_k(-(walls[c + 1] * dot(&d, &d).sqrt())));
        }
    }
    let d = less(&m[0].r[0], &m[1].r[0]);
    let v = 1.0 / dot(&d, &d);
    let p = [met(l, &m[0], &m[1])];
    let own = (bent(l, &m, &p, &JOIN[0..1]) + own_field(t, &p[0].v[0])) + own_field(t, &p[0].v[1]);
    [u, g, l.c6 * ((v * v) * v), own]
}

// ------------------------------------------------------------------------------------------- the least squares

/// A least square with a ridge, `nums` numbers in rows of `wide`: `fit5y`'s and `fit5z`'s steps.
#[derive(Clone, Debug, Default)]
struct Ridge {
    nums: usize,
    wide: usize,
    z: Vec<f64>,
    y: Vec<f64>,
    s: Vec<f64>,
    nm: Vec<f64>,
    gv: Vec<f64>,
    lf: Vec<f64>,
    x: Vec<f64>,
    ev: Vec<f64>,
    fv: Vec<f64>,
}

impl Ridge {
    fn new(nums: usize, wide: usize, n: usize) -> Ridge {
        let v = |k: usize| vec![0.0f64; k];
        let sq = wide * wide;
        Ridge {
            nums,
            wide,
            z: v(n * wide),
            y: v(n),
            s: v(wide),
            nm: v(sq),
            gv: v(wide),
            lf: v(sq),
            x: v(wide),
            ev: v(n),
            fv: v(n),
        }
    }
    /// `s_j = 1 / sqrt((sum of v v) / n)`, 1.0 where the sum is 0; then `z = v s`, times the row's weight if any.
    fn scales(&mut self, n: usize, weights: Option<&[f64]>) {
        self.s.fill(0.0);
        for i in 0..n {
            for j in 0..self.wide {
                let v = self.z[(self.wide * i) + j];
                self.s[j] = self.s[j] + (v * v);
            }
        }
        for s in &mut self.s {
            *s = if *s == 0.0 { 1.0 } else { 1.0 / (*s / (n as f64)).sqrt() };
        }
        for i in 0..n {
            for j in 0..self.wide {
                let v = &mut self.z[(self.wide * i) + j];
                *v = *v * self.s[j];
                if let Some(w) = weights {
                    *v = *v * w[i];
                }
            }
        }
    }
    fn normal(&mut self, n: usize) {
        let w = self.wide;
        self.nm.fill(0.0);
        self.gv.fill(0.0);
        for i in 0..n {
            let (z, y) = (&self.z[w * i..][..w], self.y[i]);
            for j in 0..self.nums {
                let zj = z[j];
                self.gv[j] = self.gv[j] + (zj * y);
                let col = &mut self.nm[w * j..][..w];
                for k in j..w {
                    col[k] = col[k] + (zj * z[k]);
                }
            }
        }
    }
    fn factor(&mut self, add: f64) -> bool {
        let w = self.wide;
        for j in 0..self.nums {
            let (done, col) = self.lf.split_at_mut(w * j);
            let col = &mut col[..w];
            col[j..].copy_from_slice(&self.nm[(w * j) + j..w * (j + 1)]);
            col[j] = col[j] + add;
            for k in 0..j {
                let before = &done[w * k..][..w];
                let ljk = before[j];
                for i in j..w {
                    col[i] = col[i] - (before[i] * ljk);
                }
            }
            if !(col[j] > 0.0) {
                return false;
            }
            let root = col[j].sqrt();
            col[j] = root;
            for i in j + 1..w {
                col[i] = col[i] / root;
            }
        }
        true
    }
    /// The two triangles on the right side `x` holds.
    fn triangles(&mut self) {
        let w = self.wide;
        for k in 0..self.nums {
            let col = &self.lf[w * k..][..w];
            self.x[k] = self.x[k] / col[k];
            let xk = self.x[k];
            for i in k + 1..self.nums {
                self.x[i] = self.x[i] - (col[i] * xk);
            }
        }
        for i in (0..self.nums).rev() {
            let col = &self.lf[w * i..][..w];
            let mut t = self.x[i];
            for k in i + 1..self.nums {
                t = t - (col[k] * self.x[k]);
            }
            self.x[i] = t / col[i];
        }
    }
    fn solve(&mut self) {
        self.x.copy_from_slice(&self.gv);
        self.triangles();
    }
    /// The errors, and those left out; their mean squares, the second first.
    fn errors(&mut self, n: usize) -> [f64; 2] {
        let w = self.wide;
        let mut u = vec![0.0f64; self.nums];
        for i in 0..n {
            let z = &self.z[w * i..][..self.nums];
            let mut at = 0.0f64;
            for j in 0..self.nums {
                at = at + (z[j] * self.x[j]);
            }
            u.copy_from_slice(z);
            let mut h = 0.0f64;
            for k in 0..self.nums {
                let col = &self.lf[w * k..][..self.nums];
                let t = u[k] / col[k];
                h = h + (t * t);
                for i in k + 1..self.nums {
                    u[i] = u[i] - (col[i] * t);
                }
            }
            let e = at - self.y[i];
            self.ev[i] = e;
            self.fv[i] = e / (1.0 - h);
        }
        [&self.fv, &self.ev].map(|v| v[..n].iter().fold(0.0f64, |s, e| s + (e * e)) / (n as f64))
    }
    /// A square's lower half by columns.
    fn lower(&self, sq: &[f64]) -> Vec<f64> {
        (0..self.nums).flat_map(|j| sq[(self.wide * j) + j..][..self.nums - j].to_vec()).collect()
    }
}

fn digest(runs: &[&[f64]]) -> u64 {
    let b: Vec<u8> = runs.iter().flat_map(|r| r.iter().flat_map(|x| x.to_le_bytes())).collect();
    fnv_bytes(&b)
}

// ------------------------------------------------------------------------------------------- the words

/// `$WU5`, `$UTAB5`, `$UCON5` and what the last fit that stood keeps: the inverse, the scales, the errors left out,
/// the watched sums.
#[derive(Clone, Debug)]
pub struct Formed {
    pub words: Vec<u8>,
    pub tab: Vec<u8>,
    pub con: Vec<u8>,
    n: [usize; 2],
    left: [Vec<f64>; 2],
    /// The inverse, `WIDE` a column, and the scales.
    pub inv: Vec<f64>,
    s: Vec<f64>,
    /// The sums of the slopes and of the push's, and the frames watched.
    pub sum: [Vec<f64>; 2],
    frames: f64,
}

/// What a look at a scene leaves for the watch: what each molecule gathers of all, and for each near pair what the
/// two gather from each other, the field plain.
#[derive(Clone, Debug, Default)]
pub struct Look {
    pub v: Vec<Lot>,
    pub pairs: Vec<[Lot; 2]>,
}

impl Default for Formed {
    fn default() -> Formed {
        Formed {
            words: vec![0; WU_BYTES],
            tab: vec![0; UTAB_BYTES],
            con: vec![0; UCON_BYTES],
            n: [0; 2],
            left: [Vec::new(), Vec::new()],
            inv: vec![0.0; WIDE * WIDE],
            s: vec![0.0; WIDE],
            sum: [vec![0.0; WIDE], vec![0.0; WIDE]],
            frames: 0.0,
        }
    }
}

/// `$UTAB5`'s words.
pub fn squares(tab: &[u8]) -> Vec<f64> {
    (0..TAB_WORDS).map(|k| get_f64(tab, 8 * k)).collect()
}

/// A triple's line: its solve and its words.
fn line3(r: &[u8]) -> f64 {
    let w = |k: usize| get_f64(r, 8 * k);
    let first = if get_i32(r, 228) != 0 { w(27) + w(29) } else { w(27) };
    (first + w(30)) + w(31)
}
fn words(r: &[u8]) -> Vec<f64> {
    r.chunks_exact(8).map(|b| f64::from_le_bytes(b.try_into().unwrap())).collect()
}

/// What the near third's fit leaves: the fit's own regions and its constants.
struct Third {
    r: Ridge,
    con: Vec<u8>,
    left: Vec<f64>,
}

/// The near third's fit (part 7) on the map's first `n` rows, `unit` Å a bohr. None is code 4.
fn thirds(map: &[u8], n: usize, unit: f64) -> Option<Third> {
    let l = Lines::read(map);
    let mut con = vec![0u8; UCON_BYTES];
    let row = |i: usize| &map[HEAD + (ROW3 * i)..][..ROW3];
    let mut r = Ridge::new(NEAR, WIDE, n);
    // the remainders, the shells, and the sizes
    let (mut y, mut at) = (vec![0.0f64; n], vec![0usize; n]);
    let (mut all, mut lefts) = (0.0f64, 0.0f64);
    let mut kept = Vec::new();
    for i in 0..n {
        let c = words(row(i));
        let (p, bent) = triple(&l, &c);
        let e = line3(row(i));
        y[i] = e - bent;
        at[i] = shell(&c, unit);
        all = all + (e * e);
        lefts = lefts + (y[i] * y[i]);
        let mut v = vec![0.0f64; WIDE];
        columns(&p, &mut v);
        kept.push(v);
    }
    let of = n as f64;
    let shells: Vec<f64> = at.iter().map(|&s| s as f64).collect();
    put_u64(&mut con, AT_DIG, digest(&[&y, &shells]));
    let mut many = [0.0f64; SHELLS];
    at.iter().for_each(|&s| many[s] = many[s] + 1.0);
    let sizes = |e: &[f64]| {
        let mut m = [0.0f64; SHELLS];
        for i in 0..n {
            m[at[i]] = m[at[i]] + (e[i] * e[i]);
        }
        let mut last = 0.0f64;
        for s in 0..SHELLS {
            if many[s] != 0.0 {
                last = (m[s] / many[s]).sqrt();
                if last == 0.0 {
                    last = 1.0;
                }
            }
            m[s] = last;
        }
        for s in (0..SHELLS).rev() {
            if m[s] == 0.0 {
                m[s] = last;
            }
            last = m[s];
        }
        m
    };
    let mut weights = sizes(&y);
    let mut best = r.clone();
    let mut left = vec![0.0f64; n];
    let (mut won, mut place) = ([0.0f64; 2], 0);
    let mut ridge = 0.0;
    for pass in 0..PASSES {
        for s in 0..SHELLS {
            put_f64(&mut con, 8 * ((20 + (7 * pass)) + s), weights[s]);
        }
        for i in 0..n {
            let g = weights[at[i]];
            r.y[i] = y[i] / g;
            for j in 0..WIDE {
                r.z[(WIDE * i) + j] = kept[i][j] / g;
            }
        }
        r.scales(n, None);
        r.normal(n);
        put_u64(&mut con, AT_DIG + 8 + (8 * pass), digest(&[&r.s[..NEAR], &r.lower(&r.nm), &r.gv[..NEAR]]));
        let mut least = f64::INFINITY;
        let mut tens = 1.0e5;
        for k in 0..RIDGES {
            let by = 1.0 / tens;
            if !r.factor(by * of) {
                return None;
            }
            r.solve();
            let e = r.errors(n);
            put_f64(&mut con, 8 * ((8 + (RIDGES * pass)) + k), e[0]);
            if e[0] < least {
                (least, won, place, ridge) = (e[0], e, k, by);
                (best.lf, best.x) = (r.lf.clone(), r.x.clone());
                (best.ev, best.fv) = (r.ev.clone(), r.fv.clone());
            }
            tens = tens / 10.0;
        }
        if !(least < f64::INFINITY) {
            return None;
        }
        for i in 0..n {
            left[i] = best.fv[i] * weights[at[i]];
        }
        let next = sizes(&left);
        if pass + 1 < PASSES {
            weights = next;
        } else {
            for s in 0..SHELLS {
                put_f64(&mut con, 8 * (41 + s), next[s]);
            }
        }
    }
    best.s = r.s.clone();
    let head = [of, 0.0, ridge, place as f64, won[0].sqrt(), won[1].sqrt()];
    for (k, x) in head.into_iter().enumerate() {
        put_f64(&mut con, 8 * k, x);
    }
    put_f64(&mut con, 48, f64::from(get_i32(map, 4)));
    put_f64(&mut con, 56, l.h.q);
    for s in 0..SHELLS {
        put_f64(&mut con, 8 * (48 + s), many[s]);
    }
    let [ax, ay, az] = l.h.alpha;
    let end = [(all / of).sqrt(), (lefts / of).sqrt(), l.bend, l.mu, l.c6, l.c9, ax, ay, az];
    for (k, x) in end.into_iter().enumerate() {
        put_f64(&mut con, 8 * (55 + k), x);
    }
    put_u64(&mut con, AT_DIG + 32, digest(&[&best.lower(&best.lf)]));
    put_u64(&mut con, AT_DIG + 40, digest(&[&best.x[..NEAR], &best.ev, &best.fv]));
    Some(Third { r: best, con, left })
}

/// The pairs' fit (part 8) on the map's first `n` rows: `fit5y::Work::fit` with law 6's remainder and room for more.
/// It gives `$YCON5`'s bytes, the table and the errors left out. None is code 4.
fn pairs(map: &[u8], n: usize, walls: &[f64; 6], t: &[f64]) -> Option<(Vec<u8>, Vec<u8>, Vec<f64>)> {
    let l = Lines::read(map);
    let mut con = vec![0u8; 1024];
    let mut r = Ridge::new(NUMS, NUMS, n);
    let (mut yv, mut wt, mut co) = (vec![0.0f64; n], vec![0.0f64; n], vec![0.0f64; 20 * n]);
    let (mut read, mut none) = (0, 0);
    for i in 0..n {
        let w = words(&map[HEAD + (ROW2 * i)..][..ROW2]);
        let e = (w[18] + w[19]) + w[20];
        let [u, g, pull, own] = parts(&l, walls, t, &w);
        yv[i] = (((e - u) - g) + pull) - own;
        wt[i] = weight(e);
        r.y[i] = wt[i] * yv[i];
        let m: Row = std::array::from_fn(|k| w[k]);
        let c = coordinates(&m, l.h.cut);
        let inside = (0..4).filter(|k| c[5 * k] < l.h.cut).count();
        read += inside;
        none += (inside == 0) as usize;
        co[20 * i..][..20].copy_from_slice(&c);
    }
    put_u64(&mut con, 512, digest(&[&yv, &wt, &co]));
    let head = [(0, n as f64), (6, f64::from(get_i32(map, 4))), (7, l.h.q), (50, read as f64), (51, none as f64)];
    for (k, x) in head {
        put_f64(&mut con, 8 * k, x);
    }
    let mut least = f64::INFINITY;
    let mut best = r.clone();
    for i in 0..fit5y::RATES {
        let rate = ((4 + i) as f64) / 10.0;
        for g in 0..n {
            monomials(&co[20 * g..][..20], rate, l.h.cut, &mut r.z[NUMS * g..][..NUMS]);
        }
        r.scales(n, Some(&wt));
        r.normal(n);
        put_u64(&mut con, 520 + (8 * i), digest(&[&r.s, &r.lower(&r.nm), &r.gv]));
        let mut tens = 1.0e10;
        for k in 0..fit5y::RIDGES {
            let ridge = 1.0 / tens;
            if !r.factor(ridge * 136.0) {
                return None;
            }
            r.solve();
            let [left, at] = r.errors(n);
            let place = (fit5y::RIDGES * i) + k;
            put_f64(&mut con, 8 * (8 + place), left);
            if left < least {
                least = left;
                (best.s, best.lf, best.x) = (r.s.clone(), r.lf.clone(), r.x.clone());
                (best.ev, best.fv) = (r.ev.clone(), r.fv.clone());
                for (k, x) in [(1, rate), (2, ridge), (3, left.sqrt()), (4, at.sqrt()), (5, place as f64)] {
                    put_f64(&mut con, 8 * k, x);
                }
            }
            tens = tens / 10.0;
        }
    }
    if !(least < f64::INFINITY) {
        return None;
    }
    put_u64(&mut con, 576, digest(&[&best.lower(&best.lf)]));
    put_u64(&mut con, 584, digest(&[&best.x, &best.ev, &best.fv]));
    let mut tab = vec![0u8; TAB_BYTES];
    put_i32(&mut tab, 0, n as i32);
    let rate = get_f64(&con, 8);
    put_f64(&mut tab, 8, rate);
    for j in 0..NUMS {
        put_f64(&mut tab, number_at(j), best.x[j] * best.s[j]);
    }
    Some((con, tab, best.fv))
}

impl Formed {
    fn refuse(&mut self, code: i32) -> i32 {
        let n = get_i32(&self.words, 0) + 1;
        put_i32(&mut self.words, 0, n);
        put_i32(&mut self.words, 4, code);
        -1
    }
    /// A reading's range, with a fit that stands. Else code 6.
    fn within(&mut self, i: i32, most: usize) -> bool {
        let good = get_i32(&self.words, 8) != 0 && (i as u32) < most as u32;
        if !good {
            self.refuse(6);
        }
        good
    }
    /// Law 6 is laid.
    pub fn stands(&self) -> bool {
        get_i32(&self.words, 12) != 0
    }

    /// `u_fit() -> i32` (B3, B9): both maps formed, record 6 written. A refused fit leaves the last one that stood.
    pub fn u_fit(&mut self, m: &mut Mirror) -> i32 {
        if m.n5 != 0 {
            return self.refuse(1);
        }
        if get_i32(&m.laws.bank, 0) < 6 {
            return self.refuse(5);
        }
        let n = [get_i32(&m.poly.map, 0), get_i32(&m.sum.map, 0)];
        if n[0] > PAIRS as i32 || n[1] > TRIPLES as i32 {
            return self.refuse(11);
        }
        if n[0] < LEAST_PAIRS as i32 || n[1] < LEAST as i32 {
            return self.refuse(3);
        }
        if m.poly.map[8..104] != m.sum.map[8..104] || m.poly.map[8..88] != m.joined.head[8..88] {
            return self.refuse(9);
        }
        let n = n.map(|n| n as usize);
        let unit = get_f64(&m.laws.bank, seat5::REC5 + 40);
        let Some(third) = thirds(&m.sum.map, n[1], unit) else { return self.refuse(4) };
        let Third { r: mut fit, mut con, left } = third;
        // the squares, each number at its two places
        let mut tab = vec![0u8; UTAB_BYTES];
        let mut j = 0;
        for q in 0..4 {
            for a in 0..LEN[q] {
                for b in a..LEN[q] {
                    if !corner(q, a, b) {
                        let x = fit.x[j] * fit.s[j];
                        put_f64(&mut tab, 8 * ((SQ[q] + (PAD[q] * a)) + b), x);
                        put_f64(&mut tab, 8 * ((SQ[q] + (PAD[q] * b)) + a), x);
                        j += 1;
                    }
                }
            }
        }
        let walls: [f64; 6] = std::array::from_fn(|k| get_f64(&m.cross.con, 8 * k));
        let Some((own, fun, out)) = pairs(&m.poly.map, n[0], &walls, &squares(&tab)) else { return self.refuse(4) };
        // the inverse (part 12)
        let mut inv = vec![0.0f64; WIDE * WIDE];
        for j in 0..NEAR {
            fit.x.fill(0.0);
            fit.x[j] = 1.0;
            fit.triangles();
            for i in j..NEAR {
                inv[(WIDE * j) + i] = fit.x[i];
                inv[(WIDE * i) + j] = fit.x[i];
            }
        }
        put_u64(&mut con, AT_DIG + 48, digest(&[&inv]));
        put_f64(&mut con, 8, n[0] as f64);
        con[512..1024].copy_from_slice(&own[..512]);
        con[AT_DIG + 64..AT_DIG + 144].copy_from_slice(&own[512..592]);
        con[AT_FUN..AT_FUN + TAB_BYTES].copy_from_slice(&fun);
        (self.tab, self.con, self.inv, self.s) = (tab, con, inv, fit.s);
        self.n = [n[1], n[0]];
        self.left = [left, out];
        self.sum = [vec![0.0; WIDE], vec![0.0; WIDE]];
        self.frames = 0.0;
        put_i32(&mut self.words, 8, 1);
        put_i32(&mut self.words, 12, 0);
        // record 6 (part 10)
        let b = &mut m.laws.bank;
        b.resize(LBANK7_BYTES, 0);
        b.copy_within(seat5::REC5..REC6, REC6);
        put_i32(b, REC6, 6);
        put_i32(b, REC6 + 4, COLS6);
        put_f64(b, REC6 + seat5::REC_C6, get_f64(&self.con, 8 * 59));
        put_f64(b, REC6 + REC_RS, get_f64(&m.sum.map, AT_RS));
        put_f64(b, REC6 + REC_B, get_f64(&m.sum.map, AT_B));
        put_i32(b, 0, 7);
        0
    }

    /// `u_law(k, off, fnv) -> i32` (B3). For another `k` it is `z_law`, and law 6 stands no more once that is laid.
    pub fn u_law(&mut self, m: &mut Mirror, k: i32, off: i32, fnv: u64) -> i32 {
        if k != 6 {
            let ret = m.z_law(k, off, fnv);
            if ret == 0 {
                put_i32(&mut self.words, 12, 0);
            }
            return ret;
        }
        if off & !MASK6 != 0 {
            return self.refuse(7);
        }
        if m.l_law(6, off & 127, fnv) != 0 {
            return -1;
        }
        m.laws.off = off;
        m.cross.argmin = 0;
        let bytes = m.laws.bank[REC6..LBANK7_BYTES].to_vec();
        let r = law::Record::read(&bytes);
        let (l, cut) = (r.unit_l, get_f64(&bytes, seat5::REC_CUT));
        let at = TERM5_OFF + 64 * poly5::POLY_ROW;
        m.const5[at..at + 64].fill(0);
        if off & poly5::COL_POLY == 0 {
            let rate = get_f64(&self.con, AT_FUN + 8);
            // p3 1.0: the function's numbers are law 6's own
            let p = [r.unit_e, 1.0 / l, rate, 1.0, (cut - BAND) * l, cut * l];
            sum5::put_row(&mut m.const5[at..at + 64], poly5::POLY, r.fseam, p);
        }
        m.sum.row.fill(0);
        m.joined.row.fill(0);
        let c6 = get_f64(&bytes, seat5::REC_C6);
        if off & seat5::COL_PULL == 0 && c6 != 0.0 {
            let ll = l * l;
            let p = [(r.unit_e * c6) * ((ll * ll) * ll), 0.0, 0.0, 0.0, seat5::PULL_ON * l, seat5::PULL_CUT * l];
            sum5::put_row(&mut m.joined.row[..64], seat5::PULL, r.fseam, p);
            m.joined.tab = seat5::table(p);
        }
        put_i32(&mut self.words, 16, off);
        self.law_words(&bytes);
        put_i32(&mut self.words, 12, 1);
        0
    }

    /// `$u_law_words(rec)`: `$WU5` @32 to @152 from record 6 and the fit's constants.
    fn law_words(&mut self, rec: &[u8]) {
        let r = law::Record::read(rec);
        let d = get_f64(rec, seat5::REC_D);
        let c = |k: usize| get_f64(&self.con, 8 * k);
        let bend: V3 = std::array::from_fn(|k| c(61 + k));
        let list = [
            (32, RC),
            (40, R1),
            (48, KMAX),
            (56, get_f64(rec, REC_RS)),
            (64, get_f64(rec, REC_B)),
            (72, c(60)),
            (80, r.q1),
            (88, seat5::weight(d, r.oh, r.cosh)),
            (96, r.oh),
            (104, r.sinh),
            (112, r.cosh),
            (120, bend[0]),
            (128, bend[1]),
            (136, bend[2]),
            (144, r.unit_e),
            (152, 1.0 / r.unit_l),
        ];
        for (o, x) in list {
            put_f64(&mut self.words, o, x);
        }
    }

    // ---------------------------------------------------------- the readings

    pub fn u_refused(&self) -> i32 {
        get_i32(&self.words, 0)
    }
    pub fn u_reason(&self) -> i32 {
        get_i32(&self.words, 4)
    }
    /// Word `k` of the constants, `k` under 128: 0 the triples, 1 the pairs; 2 the ridge of the third pass and 3 its
    /// place; 4 and 5 the roots of its mean squares left out and at the rows, over the weights; 6 and 7 the map's
    /// source and charge; 8 to 19 the mean squares left out, four ridges a pass; 20 to 40 the shells' weights, seven
    /// a pass; 41 to 47 the shells' errors left out past the last; 48 to 54 the rows a shell; 55 and 56 the roots of
    /// the mean squares of the lines and of the remainders; 57 the mean bending; 58 the dipole; 59 `C6'`; 60 `C9`; 61
    /// to 63 how far one water bends along x, y and z; 64 to 127 `$YCON5`'s words of the pairs' fit.
    pub fn u_const(&mut self, k: i32) -> f64 {
        if self.within(k, CON_WORDS) { get_f64(&self.con, 8 * k as usize) } else { 0.0 }
    }
    /// Word `j` of `$UTAB5` (hartree), `j` under 468.
    pub fn u_number(&mut self, j: i32) -> f64 {
        if self.within(j, TAB_WORDS) { get_f64(&self.tab, 8 * j as usize) } else { 0.0 }
    }
    /// One FNV-1a 64 over `$UTAB5`, `$UCON5` and record 6.
    pub fn u_hash(&self, m: &Mirror) -> u64 {
        let mut rec = m.laws.bank.get(REC6..).unwrap_or(&[]).to_vec();
        rec.resize(law::LREC_BYTES, 0);
        fnv_bytes(&[&self.tab[..], &self.con[..], &rec[..]].concat())
    }
    /// The error of row `i` left out of the last fit (hartree): of the triples for `w` 0, of the pairs, times the
    /// pair's weight, for any other.
    pub fn u_left(&mut self, w: i32, i: i32) -> f64 {
        let w = (w != 0) as usize;
        if self.within(i, self.n[w]) { self.left[w][i as usize] } else { 0.0 }
    }
    /// Law 6's own reading of row `i` of the pairs' map (hartree): `(((U + G) - pull) + own) + the function`, the
    /// function the row's 136 sums times their numbers in rising order.
    pub fn u_pair(&mut self, m: &Mirror, i: i32) -> f64 {
        if !self.within(i, PAIRS) {
            return 0.0;
        }
        let l = Lines::read(&m.poly.map);
        let r = words(&m.poly.map[HEAD + (ROW2 * i as usize)..][..ROW2]);
        let walls: [f64; 6] = std::array::from_fn(|k| get_f64(&m.cross.con, 8 * k));
        let [u, g, pull, own] = parts(&l, &walls, &squares(&self.tab), &r);
        let fun = &self.con[AT_FUN..AT_FUN + TAB_BYTES];
        let site: Row = std::array::from_fn(|k| r[k]);
        let mut v = [0.0f64; NUMS];
        monomials(&coordinates(&site, l.h.cut), get_f64(fun, 8), l.h.cut, &mut v);
        let e = (0..NUMS).fold(0.0f64, |e, j| e + (get_f64(fun, number_at(j)) * v[j]));
        (((u + g) - pull) + own) + e
    }
    /// Law 6's own reading of row `i` of the triples' map (hartree): the near third, the columns times their numbers
    /// in rising order, and the bending's third.
    pub fn u_third(&mut self, m: &Mirror, i: i32) -> f64 {
        if !self.within(i, TRIPLES) {
            return 0.0;
        }
        let l = Lines::read(&m.sum.map);
        let (p, bent) = triple(&l, &words(&m.sum.map[HEAD + (ROW3 * i as usize)..][..ROW3]));
        let (t, mut v) = (squares(&self.tab), vec![0.0f64; WIDE]);
        columns(&p, &mut v);
        let (mut j, mut e) = (0, 0.0f64);
        for q in 0..4 {
            for a in 0..LEN[q] {
                for b in a..LEN[q] {
                    if !corner(q, a, b) {
                        e = e + (t[(SQ[q] + (PAD[q] * a)) + b] * v[j]);
                        j += 1;
                    }
                }
            }
        }
        e + bent
    }

    // ---------------------------------------------------------- the doubt (B10)

    /// The slopes of the near third's energy on the 245 numbers: over the molecules `v_a v_b`, and half of it where
    /// `a` is `b`; then less what each of a near pair's two gathers from the other, for a contact's `a` and any `b`.
    pub fn slopes(look: &Look) -> Vec<f64> {
        let mut e = vec![0.0f64; WIDE];
        let mut over = |v: &Lot, own: bool| {
            let mut j = 0;
            for q in 0..4 {
                for a in 0..LEN[q] {
                    for b in a..LEN[q] {
                        if corner(q, a, b) {
                            continue;
                        }
                        let mut t = v[AT[q] + a] * v[AT[q] + b];
                        if a == b {
                            t = 0.5 * t;
                        }
                        if !own {
                            e[j] = e[j] + t;
                        } else if a < CON[q] {
                            e[j] = e[j] - t;
                        }
                        j += 1;
                    }
                }
            }
        };
        look.v.iter().for_each(|v| over(v, false));
        look.pairs.iter().for_each(|p| p.iter().for_each(|v| over(v, true)));
        e
    }

    /// `u_watch() -> i32`: the present scene's slopes and those of its push join the sums. `look` reads the Mirror as
    /// it stands. The spread frames carry each molecule's sites with its centre of mass, `r + (t c)`, and the side,
    /// `side (1 + t)`, for `t` 0.004 and -0.004; the scene is put back.
    pub fn u_watch(&mut self, m: &mut Mirror, mut look: impl FnMut(&mut Mirror) -> Look) -> i32 {
        if !self.stands() || m.n5 == 0 {
            self.refuse(10);
            return 0;
        }
        let n = m.n5;
        let (sites, side) = (m.r5.clone(), m.side5);
        let at = Formed::slopes(&look(m));
        let (mo, mh) = (get_f64(&m.moltype, MT_MASS), get_f64(&m.moltype, MT_MASS + 8));
        let all = mo + (2.0 * mh);
        let mut spread = |t: f64| {
            for i in 0..n {
                let r = &sites[3 * i..][..3];
                let c: V3 = std::array::from_fn(|c| ((mo * r[0][c]) + (mh * (r[1][c] + r[2][c]))) / all);
                for s in 0..3 {
                    for k in 0..3 {
                        m.r5[(3 * i) + s][k] = r[s][k] + (t * c[k]);
                    }
                }
            }
            m.side5 = side * (1.0 + t);
            Formed::slopes(&look(m))
        };
        let (up, down) = (spread(SPREAD), spread(-SPREAD));
        m.r5 = sites;
        m.side5 = side;
        // the slab's volume: its side's square times the thickness of an even slab with the oxygens' spread along z
        let of = n as f64;
        let (mut mean, mut var) = (0.0f64, 0.0f64);
        for i in 0..n {
            mean = mean + m.r5[3 * i][2];
        }
        mean = mean / of;
        for i in 0..n {
            let z = m.r5[3 * i][2] - mean;
            var = var + (z * z);
        }
        let vol = (side * side) * (12.0 * (var / of)).sqrt();
        let unit = get_f64(&self.words, 144);
        let by = (unit * MPA) / ((2.0 * SPREAD) * (3.0 * vol));
        for j in 0..WIDE {
            self.sum[0][j] = self.sum[0][j] + ((at[j] / of) * unit);
            self.sum[1][j] = self.sum[1][j] - ((up[j] - down[j]) * by);
        }
        self.frames = self.frames + 1.0;
        1
    }

    /// `P v`, the columns of `v` rising.
    fn times(&self, v: &[f64]) -> Vec<f64> {
        let mut u = vec![0.0f64; WIDE];
        for j in 0..NEAR {
            for i in 0..WIDE {
                u[i] = u[i] + (self.inv[(WIDE * j) + i] * v[j]);
            }
        }
        u
    }
    /// The watched mean of `p`, scaled: `(s sum) / frames`.
    fn watched(&self, p: usize) -> Vec<f64> {
        (0..WIDE).map(|j| (self.s[j] * self.sum[p][j]) / self.frames).collect()
    }
    fn along(a: &[f64], b: &[f64]) -> f64 {
        (0..NEAR).fold(0.0f64, |s, j| s + (a[j] * b[j]))
    }

    /// `u_doubt(p) -> f64`: the doubt of the watched energy, `p` 0 (kJ/mol a molecule), or push, 1 (MPa): `sqrt(w P
    /// w)`.
    pub fn u_doubt(&mut self, p: i32) -> f64 {
        if !self.within(p, 2) {
            return 0.0;
        }
        if self.frames == 0.0 {
            self.refuse(10);
            return 0.0;
        }
        let w = self.watched(p as usize);
        Formed::along(&w, &self.times(&w)).sqrt()
    }

    /// The scaled row of the triple in row `at` of the map, over its shell's weight; and `P` times it.
    fn asked(&self, m: &Mirror, at: usize) -> (Vec<f64>, Vec<f64>) {
        let l = Lines::read(&m.sum.map);
        let c = words(&m.sum.map[HEAD + (ROW3 * at)..][..ROW3]);
        let mut v = vec![0.0f64; WIDE];
        columns(&triple(&l, &c).0, &mut v);
        let g = get_f64(&self.con, 8 * (34 + shell(&c, get_f64(&m.laws.bank, seat5::REC5 + 40))));
        for j in 0..WIDE {
            v[j] = (v[j] / g) * self.s[j];
        }
        let u = self.times(&v);
        (v, u)
    }

    /// `u_gain(at) -> f64`: what the triple in row `at` of the map takes off `(doubt 0 / 0.2)^2 + (doubt 1 / 10)^2`.
    pub fn u_gain(&mut self, m: &Mirror, at: i32) -> f64 {
        if !self.within(at, TRIPLES) {
            return 0.0;
        }
        if self.frames == 0.0 {
            self.refuse(10);
            return 0.0;
        }
        let (a, u) = self.asked(m, at as usize);
        let (e, p) = (Formed::along(&self.watched(0), &u) / 0.2, Formed::along(&self.watched(1), &u) / 10.0);
        ((e * e) + (p * p)) / (1.0 + Formed::along(&a, &u))
    }

    /// `u_enter(at) -> i32`: that triple joins the fit's rows, its answer not known: `P = P - ((u u) / (1 + a u))`.
    pub fn u_enter(&mut self, m: &Mirror, at: i32) -> i32 {
        if !self.within(at, TRIPLES) {
            return -1;
        }
        let (a, u) = self.asked(m, at as usize);
        let d = 1.0 + Formed::along(&a, &u);
        for j in 0..WIDE {
            for i in 0..WIDE {
                let x = &mut self.inv[(WIDE * j) + i];
                *x = *x - ((u[j] * u[i]) / d);
            }
        }
        0
    }
}

const _: () = assert!(COLS6 == 16_284 && MONO == 34 && REC6 == 1952 && SQ[3] + 16 == TAB_WORDS);

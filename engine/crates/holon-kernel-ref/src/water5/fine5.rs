//! The fine law's pass (`engine/kernel/briefs/FINE.md`, brief 31, B3 to B6 and B8), on the Mirror: law 7. A child of
//! `water5`, as law 6's pass is. `src_s5s/`'s `9i_fine5.wat`, `9k_field5.wat`, `9o_turn5.wat` and `9l_law5.wat` are
//! this file typed by hand, operation for operation. The forming of its numbers is `form5.rs`.
//!
//! Lengths are in bohr, energies in hartree, charges in e. `((a b) + c)` names the order. A sum starts at +0.0 and
//! takes its terms in the order named. Two lanes are one v128 of two f64; "the lanes' sum" is lane 0 plus lane 1.
//! `a.b` is `((ax bx) + (ay by)) + (az bz)`. "Push" is minus the slope of the energy. Between two numbers that are
//! +0.0 or -0.0 no sum here can tell. Every operation is an f64 add, sub, mul, div, sqrt, nearest or a comparison.
//!
//! **1. The numbers** (`$SNUM5`, 25,376 bytes). The head, 128 bytes: i32 @0 the rows formed of, 0 where no numbers
//! stand, i32 @4 their source; f64 `q` @8, the bending along x, y, z @16, the arm @40, its half angle's sine @48 and
//! cosine @56, the seat `d` @64, `C6` @72, the contacts' cut @80, `r_s` @88, `b` @96, `C9` @104. `C` @128 and `D`
//! @11,600, 1,434 words each: four whole squares, 28, 20, 15 and 5 a side, row by row, no pad. The contacts' 204
//! @23,072, power by power; the turnings' 76 @24,704, power by power; the sources' `k1` to `k4` @25,312; the finer
//! pull's `a6`, `a8`, `a10` @25,344. The digest @25,368, FNV-1a 64 of the bytes before it. All in hartree.
//!
//! **2. The 68 columns** of what `i` gathers of `j`, a kind after a kind. `s = sw e^(-(L - 3.6))`, `t = sw e^(-(1.5
//! (L - 3.6)))` of a contact, `c` its cosine at the giver, `p`, `x`, `y` its line on the taker's axes, `e` the line
//! the other way on the giver's y; `D` is hydrogen 1 less hydrogen 2, any other column their sum.
//!
//! A kind, its first place, how many columns, and their order:
//!
//! * even, 0, 28: given `s`, `sc`, `sp`; taken `s`, `sc`, `sp`, `spp`, `sxx`, `scp`; `h`, `wuz`, `wuz uz`, `wux ux`;
//!   given `t`, `tc`, `tp`; taken `t`, `tc`, `tp`; `Ez0`, `Ez1 + Ez2 - 2 Ez0`, `Ex1 - Ex2`; `gzz`, `gxx`; `K1` to
//!   `K4` on z;
//! * across, 28, 20: given `Ds`, `Dsc`, `Dsp`; taken `sx`, `sxp`, `sxc`; `wux`, `wux uz`; given `Dt`, `Dtc`, `Dtp`;
//!   taken `tx`; `Ex0`, `Ex1 + Ex2 - 2 Ex0`, `Ez1 - Ez2`; `gxz`; `K1` to `K4` on x;
//! * out, 48, 15: taken `sy`; given `se`; taken `syp`, `syc`; `wuy`, `wuy uz`; taken `ty`; given `te`; `Ey0`, `Ey1 +
//!   Ey2 - 2 Ey0`; `gyz`; `K1` to `K4` on y;
//! * both, 63, 5: taken `sxy`; given `Dse`; `wux uy`; `Ey1 - Ey2`; `gxy`.
//!
//! The field's columns are the last 9, 8, 7 and 2 of a kind. The nine plain ones are 19, 20, 21, 40, 41, 42, 56, 57
//! and 66.
//!
//! **3. The near third** is the module [`third`], word for word, and each of its functions names its own order.
//!
//! *A partner.* Everything of `j` is turned once into the axes of `i`: `P` the way from oxygen to oxygen, `X`, `Z`,
//! and `Y = Z cross X`. Then `i`'s own sites are constants, and every line on an axis is a component. The separation
//! is `(O_j - O_i) + t` with S5u's shift `t`, and minus that where `j` gathers.
//!
//! *Cuts.* A partner is gathered where `R2 < 196`. It is near where `R2 < 100`: it has the whole 68. A far one has
//! the field's columns alone. A contact under 8 bohr has its oxygens under 10. A charge is under the small cloud
//! where `r2 < rs rs`, asked of near partners alone.
//!
//! *Switches.* From `a`, two bohr wide: `T = min(max((r - a) 0.5, 0), 1)`, `k = T T`, `sw = 1 - ((k T) ((10 - (15 T))
//! + (6 k)))`, `dsw = (-15 k) ((1 - T) (1 - T))`. `a` is 6 for a contact, 8 for the oxygens' line, 12 for the field.
//!
//! *Exponentials.* One a contact: `q = exp(-(0.5 (L - 3.6)))`, `s = sw (q q)`, `t = sw ((q q) q)`. One for the
//! oxygens' line: `q = exp(-(0.2 (R - 5)))`, `ew = ((q q) (q q)) q`, `eh = ew (q q)`, `w = sw ew`, `h = sw eh`. `exp`
//! is S4's (`atom4::exp_k`), in lanes `$u_exp2`.
//!
//! *The loop.* For `i` rising:
//! 1. the near partners rising, by twos, then the far ones rising, by twos. An odd last lane is a partner that adds
//!    0.0: `P = (100, 0, 0)`, unit axes, no charge. A partner's 68 are formed and kept. `F` takes them in two lanes,
//!    a far one's times its switch from 12; `F` is then the lanes' sum;
//! 2. the nine plain places of `F` are laid from the pass's fields at `i`'s three charges, set 0 in lane 0 and set 1
//!    in lane 1, and `y = C F` for both sets at once, `y_a` the sum over rising `b`;
//! 3. set by set, the slope on the nine goes to `P` at the three charges, `-(W K)` onto what the bending left there,
//!    and turns `i`. In a whole set with waves the own clouds' field is in that turning;
//! 4. `g = W0 y0 + W1 y1`, the nine plain places 0.0. By twos again: `tt = (C - D) f`, the own energy `f.tt`, the
//!    covector `g - wn tt`, and its way back: a push on `j`'s oxygen and a turning of `j`, in `i`'s axes. A far
//!    partner has its switch `w` in both: `w (g - (wn w) tt)`, the own energy times `w w`, and the switch's slope
//!    along the line;
//! 5. `Ec = Ec + 0.5 (F.y0 - own)`, own the lanes' sum.
//!
//! At the end a molecule's turning `t` is the slopes `(t cross e) / 2` on its three axes. The pushes stand on the
//! oxygens alone. The energy is set 0's, and 0.0 where `wf` is 0.0.
//!
//! **4. The sets and the looks.** Set 0 is the whole field with weight `wf` where `wf` is not 0.0, else the near one
//! with `wn`; set 1, where `wf` is not 0.0 and `wn` is another number, is the near one with `wn - wf`. The own
//! squares weigh `wn`. `F` differs in nine places between the sets.
//!
//! **5. The pair's function**, in S5j's pass at the place of `$y_term`, so S5o's `W` of the two oxygens weighs its
//! energy and its pushes as it does the walls'. `e = (contacts + (turnings with the finer pull)) + sources`, booked
//! once, and the sizes in the same order. Two waters whose oxygens are the contacts' cut and 1.1 angstrom apart, or
//! more, have none of the three.
//!
//! *Contacts* ([`contacts`]): `$y_read`'s four, with three blocks in place of two: the powers (1, 2), (3, 4), (5, 6)
//! of `x = exp(-(0.6 L))`, the factors `x`, `x x` times `x x` a block more. Block 0's five sums are laid, the others'
//! added. The cut is `L <` the head's, the switch starts 2 bohr before it.
//!
//! *Turnings and the finer pull* ([`Pair::turn`]): `D = (r_j + sh) - r_i` in angstrom, `r = sqrt(D.D)`, `R = r p1`,
//! nothing unless `R < 14`. `X = max(0, (R - 12) / 2)`, `sw = 1 - (((X X) X) (10 + (X (-15 + (6 X)))))`, `H = X (1 -
//! X)`, `dsw = (-30 (H H)) / 2`. `u = D / r`; `a = u.b_i`, `b = -(u.b_j)`, `g = b_i.b_j`, `un = u.n_i`, `um = u.n_j`,
//! `p = un un`, `q = um um`, `b` a water's unit bisector and `n` its unit normal. `x = exp(-(0.6 R))`. Horner in `x`
//! gives each shape's number `T` and its slope sum `S`; the value and the slope are the sums over the nineteen
//! shapes, shape 0 first. The finer pull ([`finer`]) joins them before the switch.
//!
//! *Sources* ([`Pair::sources`]): lane 0 is `j`'s sources at `i`'s three charges, lane 1 `i`'s at `j`'s. `D = ((r_j +
//! sh) - r_i) p1`, nothing unless `D.D < 196`, damped by `1 / (1 + (4 / R)^8)` and switched from 12.
//!
//! **6. The law.** `s_law(k, off, fnv)`: for `k` other than 7 it is `u_law`. For 7, in this order: code 7 where `off`
//! has another bit than S5u's, 16,384 and 32,768; code 1 where a scene is live; code 5 where no numbers stand; code
//! 13 where the digest is not the numbers' or not `fnv`; else what `l_law` refuses. A refusal counts in `$SW5` @0,
//! its code @4. Record 7 of the bank is record 1's bytes with id 7, columns 65,436, `q0 = -(2 q)`, `q1 = q`, the
//! head's arm, sine, cosine, `d`, `C6' = C6 - (((2 al) mu) mu)`, the cut, `r_s` and `b`, 0.0 at @224 and @256; `al =
//! ((x + y) + z) / 3` of the bending, `mu = (2 q) ((arm cos) - d)`. The bank's count is 8 while `l_law` reads it and
//! then what it was. TERM5's row 7 always stands, `[unit_e, 1 / unit_l, 0.6, 1, (cut - 2) unit_l, cut unit_l]`; the
//! far pull's row and the words of `$WU5` are `u_law`'s with the head's `C9`, and the near words 18, 14 and 0.36. Bit
//! 128 lays the 204 and the 76 as 0.0, 16,384 lays `C` for `C - D`, 32,768 the four `k` and the three `a` as 0.0.
//!
//! **7. The pass** (`$u_run`). Law 6's, whose text is `whole5.rs` parts 2 to 11: the sites, the fields and the lists,
//! the charges' waves, the bending with no near third, then part 3 here, then back, the waves' push, the far third
//! with the head's `C9`, and the sites. The lines of S5u's pass stand below as they stand there, for they are its
//! own. `$SW5` keeps the pairs under 14 bohr of the last pass @20, those under 10 @24, and the last whole pass's near
//! third @32, hartree.

use super::cross::floored;
use super::law::{Record, LREC_BYTES};
use super::poly5::{contact, switch as ending, vectors, Contact, Served};
use super::whole5::{self, leaves, turn, Form, Read, Scene};
use super::whole5::{COL_FAR, COL_NEAR, COL_SECOND, COL_WAVES, KMAX, R1, RC, STEPS, WAVES_MAX};
use super::*;
use super::{fit5u, seat5};
use crate::atom4::exp_k;
use std::ops::{Add, Deref, Mul, Neg, Sub};

/// `llaw` of law 7, and its two own bits of the mask.
pub const SEVEN: i32 = 7;
pub const COL_OWN: i32 = 16384;
pub const COL_SOURCES: i32 = 32768;
pub const MASK7: i32 = fit5u::MASK6 | COL_OWN | COL_SOURCES;
pub const COLS7: i32 = fit5u::COLS6 | COL_OWN | COL_SOURCES;
/// Record 7's place in the bank, and the bank's bytes with it.
pub const REC7: usize = fit5u::LBANK7_BYTES;
pub const LBANK8_BYTES: usize = REC7 + LREC_BYTES;
/// The regions and the module's pages.
pub const SNUM5_BASE: u32 = 0xAF6_0000;
pub const SW5_BASE: u32 = 0xAF6_7000;
pub const PAGES: u32 = 5058;
/// The record of numbers (part 1).
pub const SQUARES: usize = 1434;
pub const AT_C: usize = 128;
pub const AT_D: usize = 11_600;
pub const AT_CONTACTS: usize = 23_072;
pub const AT_TURNS: usize = 24_704;
pub const AT_SOURCES: usize = 25_312;
pub const AT_FINER: usize = 25_344;
pub const AT_FNV: usize = 25_368;
pub const RECORD: usize = 25_376;
/// The words of the record that `s_number` reads.
pub const WORDS: i32 = (AT_FNV / 8) as i32;
/// The rate of the contacts' and of the turnings' exponential, one over bohr.
pub const RATE: f64 = 0.6;
const BAND: f64 = 2.0;
/// The reach of the turnings, the sources and the gathering, and its square.
const REACH: f64 = 14.0;
const REACH2: f64 = 196.0;

type P3 = [f64; 3];
type Three = [P3; 3];
type Sites = [P3; 3];

// ------------------------------------------------------------------------------------------- the law laid

/// The pass's words of law 7: S5u's own ([`Form`]), the two squares and the pair's function.
#[derive(Clone, Debug)]
pub struct Law {
    pub form: Form,
    /// `$SQ5`: `C`, and what an own square is taken off by, `C - D`.
    pub c: Vec<f64>,
    pub own: Vec<f64>,
    pub pair: Pair,
}

impl Deref for Law {
    type Target = Form;
    fn deref(&self) -> &Form {
        &self.form
    }
}

/// The pair's function (part 5).
#[derive(Clone, Debug)]
pub struct Pair {
    /// `$STAB5`: three blocks of 34 rows of two powers.
    pub t: Vec<f64>,
    /// The turnings, `turns[power][shape]`.
    pub turns: [[f64; 19]; 4],
    pub finer: [f64; 3],
    /// `100 k1`, `100 k2`, `300 k3`, `300 k4`; the charge and the seat of the head.
    pub k: [f64; 4],
    pub q: f64,
    pub d: f64,
}

impl Pair {
    /// What `s_law` lays of the numbers under the mask `off`.
    pub fn laid(rec: &[u8], off: i32) -> Pair {
        let w = |at: usize, k: usize| get_f64(rec, at + (8 * k));
        let own = |at: usize, k: usize| if off & poly5::COL_POLY == 0 { w(at, k) } else { 0.0 };
        let far = |at: usize, k: usize| if off & COL_SOURCES == 0 { w(at, k) } else { 0.0 };
        Pair {
            // word (block, row, lane) at 68 block + 2 row + lane
            t: (0..204).map(|q| own(AT_CONTACTS, (34 * ((2 * (q / 68)) + (q % 2))) + ((q % 68) / 2))).collect(),
            turns: std::array::from_fn(|k| std::array::from_fn(|i| own(AT_TURNS, (19 * k) + i))),
            finer: std::array::from_fn(|k| far(AT_FINER, k)),
            k: std::array::from_fn(|k| [100.0, 100.0, 300.0, 300.0][k] * far(AT_SOURCES, k)),
            q: w(8, 0),
            d: w(64, 0),
        }
    }
}

// ------------------------------------------------------------------------------------------- the pair (part 5)

/// What `$x_frames` holds of a water: the two arms H - O, the unit bisector and the unit normal, and one over the
/// lengths of the arms' sum and of their product.
#[derive(Clone, Copy, Debug)]
pub struct Frame {
    v: [P3; 2],
    b: P3,
    n: P3,
    ib: f64,
    im: f64,
}

pub fn frame(r: &Sites) -> Frame {
    let v: [P3; 2] = std::array::from_fn(|k| each(|c| r[1 + k][c] - r[0][c]));
    let b = each(|c| v[0][c] + v[1][c]);
    let n = cross(v[0], v[1]);
    let ib = 1.0 / floored(dot(b, b).sqrt());
    let im = 1.0 / floored(dot(n, n).sqrt());
    Frame { v, b: each(|c| b[c] * ib), n: each(|c| n[c] * im), ib, im }
}

impl Frame {
    /// The first half of `$v_give`: what a push `h` on the bisector and a push `k` on the normal are on the two
    /// hydrogens.
    fn arms(&self, h: P3, k: P3) -> [P3; 2] {
        let s = dot(h, self.b);
        let h = each(|c| (h[c] - (self.b[c] * s)) * self.ib);
        let s = dot(k, self.n);
        let k = each(|c| (k[c] - (self.n[c] * s)) * self.im);
        let [v1, v2] = self.v;
        let one = cross(v2, k);
        let two = cross(k, v1);
        [each(|c| h[c] + one[c]), each(|c| h[c] + two[c])]
    }
}

/// `(|x| + |y|) + |z|`.
fn size(a: P3) -> f64 {
    (a[0].abs() + a[1].abs()) + a[2].abs()
}

/// `$y_function` over three blocks: the sum of the 204 terms at `(c, p, w)` and `ex`, then with each term times its
/// power, then its slopes in `c`, in `p` and in `w`. The rows' order is `poly5::function`'s.
pub fn function(t: &[f64], c: f64, p: f64, w: f64, ex: f64) -> [f64; 5] {
    let x2 = ex * ex;
    let (mut x, mut k) = ([ex, x2], [1.0f64, 2.0]);
    let mut sum = [[0.0f64; 2]; 5];
    for block in 0..3 {
        let t = &t[68 * block..][..68];
        let mut part = [[0.0f64; 2]; 5];
        for l in 0..2 {
            // the rows of a w's power, its p's powers from the highest: the value and its slopes in c and in p
            let layer = |first: usize, top: usize| {
                let (mut v, mut dc, mut dp) = (0.0f64, 0.0f64, 0.0f64);
                let mut end = first + ((top + 1) * (top + 2)) / 2;
                for n in 0..=top {
                    // n + 1 rows of the powers of c, from row `end - (n + 1)` on
                    let row = |i: usize| t[(2 * ((end - (n + 1)) + i)) + l];
                    let (mut a, mut da) = (row(n), 0.0);
                    if n > 0 {
                        da = a;
                        a = (a * c) + row(n - 1);
                        for i in (0..n - 1).rev() {
                            da = (da * c) + a;
                            a = (a * c) + row(i);
                        }
                    }
                    if n == 0 {
                        v = a;
                    } else if n == 1 {
                        (v, dc, dp) = ((v * p) + a, da, v);
                    } else {
                        (v, dc, dp) = ((v * p) + a, (dc * p) + da, (dp * p) + v);
                    }
                    end -= n + 1;
                }
                (v, dc, dp)
            };
            let (g2, g1, g0) = (layer(31, 1), layer(21, 3), layer(0, 5));
            let last = w * g2.0;
            let v1 = g1.0 + last;
            let v = g0.0 + (w * v1);
            let vc = g0.1 + (w * (g1.1 + (w * g2.1)));
            let vp = g0.2 + (w * (g1.2 + (w * g2.2)));
            let vw = v1 + last;
            let q = x[l] * v;
            for (s, y) in [q, k[l] * q, x[l] * vc, x[l] * vp, x[l] * vw].into_iter().enumerate() {
                part[s][l] = y;
            }
        }
        for s in 0..5 {
            for l in 0..2 {
                sum[s][l] = if block == 0 { part[s][l] } else { sum[s][l] + part[s][l] };
            }
        }
        x = [x[0] * x2, x[1] * x2];
        k = [k[0] + 2.0, k[1] + 2.0];
    }
    sum.map(|s| s[0] + s[1])
}

/// `$y_read` with law 7's table: the contacts of a pair in reach, each inside the cut, in the order 0 to 3.
fn contacts(t: &[f64], s: &Served, r: [&Sites; 2], sh: [f64; 2], out: bool, f: [&mut Sites; 2]) -> (f64, f64) {
    let (d, l) = vectors(r[0], r[1], sh);
    let [fi, fj] = f;
    let (mut e, mut size) = (0.0f64, 0.0f64);
    for k in 0..4 {
        if l[k] < s.p[5] {
            let (ek, sk) = if k < 2 {
                one(t, s, [r[0], r[1]], 1 + k, d[k], l[k], out, [&mut *fi, &mut *fj])
            } else {
                one(t, s, [r[1], r[0]], k - 1, d[k], l[k], out, [&mut *fj, &mut *fi])
            };
            e = e + ek;
            size = size + sk;
        }
    }
    (s.p[0] * e, size)
}

/// `$y_contact`: `poly5`'s own steps 1 to 8, with [`function`] in the place of its function.
#[allow(clippy::too_many_arguments)]
fn one(t: &[f64], s: &Served, m: [&Sites; 2], h: usize, d: P3, r: f64, out: bool, f: [&mut Sites; 2]) -> (f64, f64) {
    let [p0, p1, p2, _, p4, p5] = s.p;
    let (sw, dsw) = ending(r, p4, p5);
    let Contact { u, a, b, n, v1, v2, ir, ia, ib, im, cd, pb, un, w } = contact(m[0], m[1], h, d, r);
    let [val, slo, gc, gp, gw] = function(t, cd, pb, w, (s.exp)(-(p2 * (r * p1))));
    let e = sw * val;
    if out {
        return (e, 0.0);
    }
    let [fd, fa] = f;
    let f = -(p0 * sw);
    let cr = -((((f * p1) * p2) * slo) + ((p0 * dsw) * val));
    let c1 = f * gc;
    let c3 = f * gw;
    let fb = (f * gp) + ((2.0 * pb) * c3);
    let fn_ = (4.0 * un) * c3;
    let fbr = fb * ir;
    let fnr = fn_ * ir;
    let along = (cr - (pb * fbr)) - (un * fnr);
    let (ca, co) = (-(c1 * ia), c1 * ir);
    let (cb, cn) = (fb * ib, fn_ * im);
    let fu = each(|c| ((u[c] * along) + (b[c] * fbr)) + (n[c] * fnr));
    let fo = each(|c| (u[c] + (a[c] * cd)) * ca);
    let fc = each(|c| (a[c] + (u[c] * cd)) * co);
    let kb = each(|c| (u[c] - (b[c] * pb)) * cb);
    let kn = each(|c| (u[c] - (n[c] * un)) * cn);
    let (n1, n2) = (cross(v2, kn), cross(kn, v1));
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

/// The finer pull at `r` bohr without its switch: its value and its slope. `t = 1`, `sum = 1`; for `m` 1 to 10 `t = t
/// (r im)`, `im` the double nearest `1 / m`, `sum = sum + t`; at `m` 6, 8 and 10 `d = 1 - (ex sum)`, `g = ex t`.
pub fn finer(a: &[f64; 3], r: f64) -> (f64, f64) {
    let ir = 1.0 / r;
    let ex = exp_k(-r);
    let u = 9.0 * ir;
    let u2 = u * u;
    let c6 = (u2 * u2) * u2;
    let c8 = c6 * u2;
    let c = [c6, c8, c8 * u2];
    let (mut t, mut sum) = (1.0f64, 1.0f64);
    let (mut v, mut dv) = ([0.0f64; 3], [0.0f64; 3]);
    for m in 1..11 {
        t = t * (r * (1.0 / (m as f64)));
        sum = sum + t;
        if m > 5 && m % 2 == 0 {
            let k = (m - 6) / 2;
            let d = 1.0 - (ex * sum);
            v[k] = a[k] * (d * c[k]);
            dv[k] = a[k] * (c[k] * ((ex * t) - (((m as f64) * ir) * d)));
        }
    }
    ((v[0] + v[1]) + v[2], (dv[0] + dv[1]) + dv[2])
}

impl Pair {
    /// The pair's function between molecules `i` and `j` (part 5), `sh` the pass's shift: its energy and the sum of
    /// its pushes' sizes. The pushes go into the pair's scratch unless the pair is Out.
    pub fn term(&self, s: &Served, r: [&Sites; 2], sh: [f64; 2], out: bool, f: [&mut Sites; 2]) -> (f64, f64) {
        let o = [(r[0][0][0] - r[1][0][0]) - sh[0], (r[0][0][1] - r[1][0][1]) - sh[1], r[0][0][2] - r[1][0][2]];
        let reach = s.p[5] + cross::OO_REACH;
        if dot(o, o) >= reach * reach {
            return (0.0, 0.0);
        }
        let [fi, fj] = f;
        let q = [frame(r[0]), frame(r[1])];
        let (e0, s0) = contacts(&self.t, s, r, sh, out, [&mut *fi, &mut *fj]);
        let (e1, s1) = self.turn(s, r, &q, sh, out, [&mut *fi, &mut *fj]);
        let (e2, s2) = self.sources(s, r, &q, sh, out, [&mut *fi, &mut *fj]);
        ((e0 + e1) + e2, (s0 + s1) + s2)
    }

    /// `$s_turn`: the turnings and the finer pull.
    fn turn(
        &self,
        s: &Served,
        r: [&Sites; 2],
        q: &[Frame; 2],
        sh: [f64; 2],
        out: bool,
        f: [&mut Sites; 2],
    ) -> (f64, f64) {
        let (p0, p1) = (s.p[0], s.p[1]);
        let d = apart(r, sh);
        let l = dot(d, d).sqrt();
        let long = l * p1;
        if !(long < REACH) {
            return (0.0, 0.0);
        }
        let x = ((long - (REACH - BAND)) / BAND).max(0.0);
        let sw = 1.0 - (((x * x) * x) * (10.0 + (x * (-15.0 + (6.0 * x)))));
        let h = x * (1.0 - x);
        let dsw = (-30.0 * (h * h)) / BAND;
        let ir = 1.0 / l;
        let u = each(|c| d[c] * ir);
        let [qi, qj] = q;
        let (a, b, g) = (dot(u, qi.b), -dot(u, qj.b), dot(qi.b, qj.b));
        let (un, um) = (dot(u, qi.n), dot(u, qj.n));
        let (p, q) = (un * un, um * um);
        let (aa, bb, ab, s2) = (a * a, b * b, a * b, a + b);
        let ex = (s.exp)(-(RATE * long));
        // each shape's number and its slope sum, Horner from power 4 down
        let mut t = [0.0f64; 19];
        let mut z = [0.0f64; 19];
        for i in 0..19 {
            let n = |k: usize| self.turns[k - 1][i];
            let v = n(4);
            let w = v;
            let v = (v * ex) + n(3);
            let w = (w * ex) + v;
            let v = (v * ex) + n(2);
            let w = (w * ex) + v;
            let v = (v * ex) + n(1);
            z[i] = ((w * ex) + v) * ex;
            t[i] = v * ex;
        }
        let shape = [
            1.0,
            s2,
            aa + bb,
            ab,
            g,
            g * g,
            g * s2,
            p + q,
            (p * a) + (q * b),
            (p * b) + (q * a),
            p * q,
            (aa * a) + (bb * b),
            ab * s2,
            g * ab,
            g * (aa + bb),
            (g * g) * s2,
            (aa * aa) + (bb * bb),
            aa * bb,
            g * (p + q),
        ];
        let sum = |t: &[f64; 19]| (1..19).fold(t[0], |v, i| v + (t[i] * shape[i]));
        let (val, slo) = (sum(&t), sum(&z));
        let (more, dmore) = finer(&self.finer, long);
        let val = val + more;
        let e = p0 * (sw * val);
        if out {
            return (e, 0.0);
        }
        let k = (t[1] + (g * t[6])) + ((g * g) * t[15]);
        let h = 2.0 * (t[2] + (g * t[14]));
        let kx = t[3] + (g * t[13]);
        let ky = 2.0 * (ab * t[17]);
        let va = ((k + (a * h)) + (b * (kx + ky)))
            + (((p * t[8]) + (q * t[9]))
                + ((((3.0 * aa) * t[11]) + (((2.0 * ab) + bb) * t[12])) + ((4.0 * (aa * a)) * t[16])));
        let vb = ((k + (b * h)) + (a * (kx + ky)))
            + (((q * t[8]) + (p * t[9]))
                + ((((3.0 * bb) * t[11]) + (((2.0 * ab) + aa) * t[12])) + ((4.0 * (bb * b)) * t[16])));
        let vg = ((t[4] + ((2.0 * g) * t[5])) + (s2 * (t[6] + ((2.0 * g) * t[15]))))
            + (((ab * t[13]) + ((aa + bb) * t[14])) + ((p + q) * t[18]));
        let k = t[7] + (g * t[18]);
        let vp = (k + ((a * t[8]) + (b * t[9]))) + (q * t[10]);
        let vq = (k + ((b * t[8]) + (a * t[9]))) + (p * t[10]);
        let w = -(p0 * sw);
        let fr = -((p0 * p1) * (((dsw * val) - ((sw * RATE) * slo)) + (sw * dmore)));
        let (fa, fb, fg) = (w * va, w * vb, w * vg);
        let fp = (w * vp) * (2.0 * un);
        let fq = (w * vq) * (2.0 * um);
        let al = fr - (ir * (((fa * a) + (fb * b)) + ((fp * un) + (fq * um))));
        let (bi, bj, ni, nj) = (qi.b, qj.b, qi.n, qj.n);
        let on = each(|c| (u[c] * al) + (ir * (((bi[c] * fa) - (bj[c] * fb)) + ((ni[c] * fp) + (nj[c] * fq)))));
        let mut all = size(on);
        let [fi, fj] = f;
        let hi = qi.arms(each(|c| (u[c] * fa) + (bj[c] * fg)), each(|c| u[c] * fp));
        all = all + give(fi, on.map(|x| -x), hi);
        let hj = qj.arms(each(|c| (bi[c] * fg) - (u[c] * fb)), each(|c| u[c] * fq));
        all = all + give(fj, on, hj);
        (e, all)
    }

    /// `$s_sources`: each water's four sources at the other's three charges.
    fn sources(
        &self,
        s: &Served,
        r: [&Sites; 2],
        q: &[Frame; 2],
        sh: [f64; 2],
        out: bool,
        f: [&mut Sites; 2],
    ) -> (f64, f64) {
        let (unit, p1, dl) = (s.p[0], s.p[1], self.d);
        let d = apart(r, sh).map(|x| x * p1);
        let r2 = dot(d, d);
        if !(r2 < REACH2) {
            return (0.0, 0.0);
        }
        let long = r2.sqrt();
        let v = 16.0 / r2;
        let v2 = v * v;
        let v4 = v2 * v2;
        let dm = 1.0 / (1.0 + v4);
        let dd = ((8.0 * v4) / long) * (dm * dm);
        let (sw, dsw) = third::switch(long, REACH - BAND);
        let [k1, k2, k3, k4] = self.k;
        let charge = [-(2.0 * self.q), self.q, self.q];
        // the lanes: 0 j's sources at i's charges, 1 i's at j's
        let mut e = [0.0f64; 2];
        let mut g = [[[0.0f64; 3]; 3]; 2];
        let (mut all, mut zz, mut mm) = ([[0.0f64; 3]; 2], [[0.0f64; 3]; 2], [[0.0f64; 3]; 2]);
        for l in 0..2 {
            let (at, of) = (&q[l], &q[1 - l]);
            let (z, m) = (of.b, of.n);
            let base = each(|c| (if l == 0 { -d[c] } else { d[c] }) - (dl * z[c]));
            let sites = [each(|c| dl * at.b[c]), each(|c| p1 * at.v[0][c]), each(|c| p1 * at.v[1][c])];
            for k in 0..3 {
                let x = each(|c| base[c] + sites[k][c]);
                let (r2, a, c) = (dot(x, x), dot(x, z), dot(x, m));
                let i2 = 1.0 / r2;
                let i1 = i2.sqrt();
                let i5 = (i1 * i2) * i2;
                let i7 = i5 * i2;
                let aa = a * a;
                let w = (r2 - aa) - ((2.0 * c) * c);
                let p = (k1 * ((3.0 * aa) - r2)) + (k2 * w);
                let h = (k3 * ((5.0 * aa) - (3.0 * r2))) + (k4 * w);
                let (u5, u7, ah) = (charge[k] * i5, charge[k] * i7, a * h);
                e[l] = e[l] + ((u5 * p) + (u7 * ah));
                let va = ((u5 * a) * ((6.0 * k1) - (2.0 * k2))) + (u7 * (h + (aa * ((10.0 * k3) - (2.0 * k4)))));
                let vc = (-4.0 * c) * ((u5 * k2) + ((u7 * a) * k4));
                let vr = ((2.0 * ((u5 * (k2 - k1)) + ((u7 * a) * (k4 - (3.0 * k3))))) - (u7 * (5.0 * p)))
                    - (((7.0 * u7) * i2) * ah);
                g[l][k] = each(|b| ((va * z[b]) + (vc * m[b])) + (vr * x[b]));
                zz[l] = each(|b| zz[l][b] + (va * x[b]));
                mm[l] = each(|b| mm[l][b] + (vc * x[b]));
                all[l] = each(|b| all[l][b] + g[l][k][b]);
            }
        }
        let e = e[0] + e[1];
        let own = unit * ((sw * dm) * e);
        if out {
            return (own, 0.0);
        }
        let h = -(unit * (sw * dm));
        let f0 = -((unit * ((dsw * dm) + (sw * dd))) * e);
        let long = (f0 * p1) / long;
        let line = each(|c| long * d[c]);
        let hp = h * p1;
        let [fi, fj] = f;
        let mut size = [0.0f64; 2];
        for (l, to) in [fi, fj].into_iter().enumerate() {
            let m = 1 - l;
            // what this water's charges meet stands in lane l, what its sources meet in the other
            let t0 = |k: usize, c: usize| h * (dl * g[k][0][c]);
            let t1 = |k: usize, c: usize| h * (zz[k][c] - (dl * all[k][c]));
            let arms = q[l].arms(each(|c| t0(l, c) + t1(m, c)), each(|c| h * mm[m][c]));
            let on = each(|c| {
                let x = hp * (g[l][0][c] - all[m][c]);
                if l == 0 {
                    x - line[c]
                } else {
                    x + line[c]
                }
            });
            let on = each(|c| on[c] - (arms[0][c] + arms[1][c]));
            let one = each(|c| arms[0][c] + (hp * g[l][1][c]));
            let two = each(|c| arms[1][c] + (hp * g[l][2][c]));
            for (k, x) in [on, one, two].into_iter().enumerate() {
                gain(&mut to[k], x);
            }
            size[l] = (self::size(on) + self::size(one)) + self::size(two);
        }
        (own, size[0] + size[1])
    }
}

/// `(r_j + sh) - r_i` of the two oxygens; z takes no shift.
fn apart(r: [&Sites; 2], sh: [f64; 2]) -> P3 {
    let [i, j] = r;
    [(j[0][0] + sh[0]) - i[0][0], (j[0][1] + sh[1]) - i[0][1], j[0][2] - i[0][2]]
}

/// The second half of `$v_give`: `o` on a water's oxygen less the two arms' pushes, and those on its hydrogens; the
/// arms' size.
fn give(f: &mut Sites, o: P3, arms: [P3; 2]) -> f64 {
    gain(&mut f[0], each(|c| o[c] - (arms[0][c] + arms[1][c])));
    gain(&mut f[1], arms[0]);
    gain(&mut f[2], arms[1]);
    size(arms[0]) + size(arms[1])
}

// ------------------------------------------------------------------------------------------- two lanes

/// One v128 of two f64.
#[derive(Clone, Copy, Debug, Default)]
struct V(f64, f64);

impl Add for V {
    type Output = V;
    #[inline(always)]
    fn add(self, o: V) -> V {
        V(self.0 + o.0, self.1 + o.1)
    }
}
impl Sub for V {
    type Output = V;
    #[inline(always)]
    fn sub(self, o: V) -> V {
        V(self.0 - o.0, self.1 - o.1)
    }
}
impl Mul for V {
    type Output = V;
    #[inline(always)]
    fn mul(self, o: V) -> V {
        V(self.0 * o.0, self.1 * o.1)
    }
}
impl Neg for V {
    type Output = V;
    #[inline(always)]
    fn neg(self) -> V {
        V(-self.0, -self.1)
    }
}
impl V {
    #[inline(always)]
    fn of(x: f64) -> V {
        V(x, x)
    }
    #[inline(always)]
    fn sum(self) -> f64 {
        self.0 + self.1
    }
}
type V3 = [V; 3];

#[inline(always)]
fn cross(a: P3, b: P3) -> P3 {
    [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
}
#[inline(always)]
fn gain(a: &mut P3, b: P3) {
    for c in 0..3 {
        a[c] = a[c] + b[c];
    }
}
#[inline(always)]
fn lose(a: &mut P3, b: P3) {
    for c in 0..3 {
        a[c] = a[c] - b[c];
    }
}
#[inline(always)]
fn each(f: impl Fn(usize) -> f64) -> P3 {
    [f(0), f(1), f(2)]
}

/// The near third (part 3) in scalars: `9i_fine5.wat`'s order and `9k_field5.wat`'s. A pair `[f64; 2]` is two lanes,
/// and `a + b * c` is `a + (b c)`.
pub mod third {
    use crate::atom4::exp_k;
    pub type V3 = [f64; 3];
    #[inline(always)]
    fn dot3(a: &V3, b: &V3) -> f64 {
        (a[0] * b[0] + a[1] * b[1]) + a[2] * b[2]
    }
    #[inline(always)]
    fn cross3(a: &V3, b: &V3) -> V3 {
        [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    }

    /// The kinds: first place, columns, a row's length in the square, the square's first word.
    pub const KIND: [(usize, usize, usize, usize); 4] =
        [(0, 28, 28, 0), (28, 20, 20, 784), (48, 15, 15, 1184), (63, 5, 5, 1409)];
    /// The field's columns alone: first place, how many.
    pub const FIELD: [(usize, usize); 4] = [(19, 9), (40, 8), (56, 7), (66, 2)];
    const E: usize = 0;
    const A: usize = 28;
    const O: usize = 48;
    const B: usize = 63;

    /// The rigid water: a = arm sn, up = arm cs, sz = (2 w0) up; and the small cloud: i2 = i1 i1, i3 = i2 i1, i5 = i3
    /// i2, c7 = 15 (i5 i2), i1 = 1 / rs, rs2 = rs rs.
    pub struct Rigid {
        pub a: f64,
        pub up: f64,
        pub sz: f64,
        pub sn: f64,
        pub cs: f64,
        pub arm: f64,
        pub q: f64,
        pub rs2: f64,
        pub i2: f64,
        pub i3: f64,
        pub i5: f64,
        pub c7: f64,
    }
    impl Rigid {
        pub fn new(q: f64, w0: f64, arm: f64, sn: f64, cs: f64, rs: f64) -> Rigid {
            let up = arm * cs;
            let i1 = 1.0 / rs;
            let i2 = i1 * i1;
            let i3 = i2 * i1;
            let i5 = i3 * i2;
            Rigid {
                a: arm * sn,
                up,
                sz: (2.0 * w0) * up,
                sn,
                cs,
                arm,
                q,
                rs2: rs * rs,
                i2,
                i3,
                i5,
                c7: 15.0 * (i5 * i2),
            }
        }
    }
    /// A partner in i's axes: src the seat, H1, H2.
    #[derive(Clone, Copy, Default)]
    pub struct Mate {
        pub p: V3,
        pub x: V3,
        pub y: V3,
        pub z: V3,
        pub src: [V3; 3],
        pub m: f64,
    }
    /// d = (O_j - O_i) + t; e_i the axes of i, x_j and z_j two of j's. m is 1.0, or 0.0 for the partner that is none:
    /// p = (100, 0, 0), the axes the unit ones.
    pub fn mate(g: &Rigid, ei: &[V3; 3], d: &V3, xj: &V3, zj: &V3) -> Mate {
        let turn = |v: &V3| [dot3(&ei[0], v), dot3(&ei[1], v), dot3(&ei[2], v)];
        seat(g, turn(d), turn(xj), turn(zj), 1.0)
    }
    pub fn none(g: &Rigid) -> Mate {
        seat(g, [100.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0], 0.0)
    }
    fn seat(g: &Rigid, p: V3, x: V3, z: V3, m: f64) -> Mate {
        let y = cross3(&z, &x);
        let mut src = [[0.0; 3]; 3];
        for k in 0..3 {
            let c = p[k] + g.up * z[k];
            let a = g.a * x[k];
            src[0][k] = p[k] + g.sz * z[k];
            src[1][k] = c + a;
            src[2][k] = c - a;
        }
        Mate { p, x, y, z, src, m }
    }
    /// The switch from `at` over two bohr: (value, slope).
    #[inline(always)]
    pub fn switch(r: f64, at: f64) -> (f64, f64) {
        let t = ((r - at) * 0.5).max(0.0).min(1.0);
        let k = t * t;
        let o = 1.0 - t;
        (1.0 - (k * t) * ((10.0 - 15.0 * t) + 6.0 * k), (-15.0 * k) * (o * o))
    }
    /// A contact: the line, one over its length, minus its line on the giver's arm, s and t and their slopes.
    #[derive(Clone, Copy, Default)]
    pub struct Touch {
        pub u: V3,
        pub il: f64,
        pub c: f64,
        pub p: f64,
        pub s: f64,
        pub t: f64,
        pub ds: f64,
        pub dt: f64,
    }
    #[inline(always)]
    fn touch(e: V3) -> Touch {
        let l = dot3(&e, &e).sqrt();
        let il = 1.0 / l;
        let u = [e[0] * il, e[1] * il, e[2] * il];
        let (w, dw) = switch(l, 6.0);
        let q = exp_k(-0.5 * (l - 3.6));
        let q2 = q * q;
        let q3 = q2 * q;
        Touch { u, il, c: 0.0, p: 0.0, s: w * q2, t: w * q3, ds: (dw - w) * q2, dt: (dw - 1.5 * w) * q3 }
    }
    /// What a near partner leaves for the way back.
    #[derive(Clone, Copy, Default)]
    pub struct Near {
        pub u: V3,
        pub ir: f64,
        pub w: f64,
        pub dw: f64,
        pub dh: f64,
        pub give: [Touch; 2],
        pub take: [Touch; 2],
    }
    /// The contacts' and the oxygens' line's places of f, for a partner under 10 bohr.
    pub fn contacts(g: &Rigid, j: &Mate, f: &mut [f64; 68]) -> Near {
        let r = dot3(&j.p, &j.p).sqrt();
        let ir = 1.0 / r;
        let u = [j.p[0] * ir, j.p[1] * ir, j.p[2] * ir];
        let (sw, ds) = switch(r, 8.0);
        let q = exp_k(-0.2 * (r - 5.0));
        let q2 = q * q;
        let ew = (q2 * q2) * q;
        let eh = ew * q2;
        let w = sw * ew;
        let mut give = [Touch::default(); 2];
        let mut take = give;
        for h in 0..2 {
            let a = if h == 0 { g.a } else { -g.a };
            let sn = if h == 0 { g.sn } else { -g.sn };
            let mut t = touch([a - j.p[0], -j.p[1], g.up - j.p[2]]);
            t.c = -(t.u[0] * sn + t.u[2] * g.cs);
            t.p = dot3(&t.u, &j.z);
            give[h] = t;
            let mut t = touch(j.src[1 + h]);
            t.c = -(g.cs * dot3(&t.u, &j.z) + sn * dot3(&t.u, &j.x));
            t.p = t.u[2];
            take[h] = t;
        }
        let (a, b) = (&give[0], &give[1]);
        let (sc0, sc1, sp0, sp1) = (a.s * a.c, b.s * b.c, a.s * a.p, b.s * b.p);
        let (tc0, tc1, tp0, tp1) = (a.t * a.c, b.t * b.c, a.t * a.p, b.t * b.p);
        let (se0, se1) = (a.s * a.u[1], b.s * b.u[1]);
        f[E] = a.s + b.s;
        f[E + 1] = sc0 + sc1;
        f[E + 2] = sp0 + sp1;
        f[E + 13] = a.t + b.t;
        f[E + 14] = tc0 + tc1;
        f[E + 15] = tp0 + tp1;
        f[A] = a.s - b.s;
        f[A + 1] = sc0 - sc1;
        f[A + 2] = sp0 - sp1;
        f[A + 8] = a.t - b.t;
        f[A + 9] = tc0 - tc1;
        f[A + 10] = tp0 - tp1;
        f[O + 1] = -(se0 + se1);
        f[O + 7] = -(a.t * a.u[1] + b.t * b.u[1]);
        f[B + 1] = se1 - se0;
        let (a, b) = (&take[0], &take[1]);
        let v = |k: &dyn Fn(&Touch) -> f64| k(a) + k(b);
        f[E + 3] = v(&|t| t.s);
        f[E + 4] = v(&|t| t.s * t.c);
        f[E + 5] = v(&|t| t.s * t.p);
        f[E + 6] = v(&|t| (t.s * t.p) * t.p);
        f[E + 7] = v(&|t| (t.s * t.u[0]) * t.u[0]);
        f[E + 8] = v(&|t| (t.s * t.p) * t.c);
        f[E + 16] = v(&|t| t.t);
        f[E + 17] = v(&|t| t.t * t.c);
        f[E + 18] = v(&|t| t.t * t.p);
        f[A + 3] = v(&|t| t.s * t.u[0]);
        f[A + 4] = v(&|t| (t.s * t.u[0]) * t.p);
        f[A + 5] = v(&|t| (t.s * t.u[0]) * t.c);
        f[A + 11] = v(&|t| t.t * t.u[0]);
        f[O] = v(&|t| t.s * t.u[1]);
        f[O + 2] = v(&|t| (t.s * t.u[1]) * t.p);
        f[O + 3] = v(&|t| (t.s * t.u[1]) * t.c);
        f[O + 6] = v(&|t| t.t * t.u[1]);
        f[B] = v(&|t| (t.s * t.u[0]) * t.u[1]);
        let (wx, wy, wz) = (w * u[0], w * u[1], w * u[2]);
        f[E + 9] = sw * eh;
        f[E + 10] = wz;
        f[E + 11] = wz * u[2];
        f[E + 12] = wx * u[0];
        f[A + 6] = wx;
        f[A + 7] = wx * u[2];
        f[O + 4] = wy;
        f[O + 5] = wy * u[2];
        f[B + 2] = wx * u[1];
        Near { u, ir, w, dw: (ds - sw) * ew, dh: (ds - 1.4 * sw) * eh, give, take }
    }
    /// What the field leaves for the way back: q b1, q b2 a site of i (row) and a charge of j, q b3 at the seat; the
    /// four sources' slopes on a = d.Z, b = d.X, c = d.Y and along d, unscaled.
    #[derive(Clone, Copy, Default)]
    pub struct Field {
        pub b1: [[f64; 3]; 3],
        pub b2: [[f64; 3]; 3],
        pub b3: [f64; 3],
        pub d: V3,
        pub i5: f64,
        pub i7: f64,
        pub i9: f64,
        pub i11: f64,
        pub a: f64,
        pub b: f64,
        pub c: f64,
        pub q: f64,
        pub a0: f64,
        pub d0: f64,
        pub b1s: f64,
        pub c1: f64,
        pub d1: f64,
        pub d2: f64,
        pub a3: f64,
        pub b3s: f64,
        pub c3: f64,
        pub d3: f64,
    }
    /// The separations of i's sites from j's charges: x, y, z of site k and charge m.
    #[inline(always)]
    fn gap(g: &Rigid, j: &Mate, k: usize, m: usize) -> V3 {
        let s = &j.src[m];
        [
            match k {
                0 => -s[0],
                1 => g.a - s[0],
                _ => -g.a - s[0],
            },
            -s[1],
            (if k == 0 { g.sz } else { g.up }) - s[2],
        ]
    }
    /// The field's places of f, with no switch: the plain nine, the slopes, the sources. `near` asks for the small
    /// cloud: past 10 bohr no charge is under it.
    pub fn field(g: &Rigid, j: &Mate, near: bool, f: &mut [f64; 68]) -> Field {
        let mut o = Field::default();
        let mut e = [[0.0; 3]; 3];
        let mut s = [0.0; 5];
        let (mut g0, mut h0) = (0.0, 0.0);
        let ch = [(-2.0 * g.q) * j.m, g.q * j.m, g.q * j.m];
        for m in 0..3 {
            for k in 0..3 {
                let d = gap(g, j, k, m);
                let r2 = d[0] * d[0] + (d[1] * d[1] + d[2] * d[2]);
                let gg = 1.0 / r2;
                let h = gg.sqrt();
                let mut b1 = gg * h;
                let mut b2 = (3.0 * b1) * gg;
                let mut b3 = (5.0 * b2) * gg;
                if k == 0 && m == 0 {
                    g0 = gg;
                    h0 = h * j.m;
                }
                if near && r2 < g.rs2 {
                    let u = r2 * g.i2;
                    b1 = g.i3 * (4.375 - u * (5.25 - u * 1.875));
                    b2 = g.i5 * (10.5 - u * 7.5);
                    b3 = g.c7;
                }
                let (q1, q2) = (ch[m] * b1, ch[m] * b2);
                o.b1[k][m] = q1;
                o.b2[k][m] = q2;
                for x in 0..3 {
                    let v = q1 * d[x];
                    e[k][x] = if m == 0 { v } else { e[k][x] + v };
                }
                if k == 0 {
                    o.b3[m] = ch[m] * b3;
                    let (qx, qy, qz) = (q2 * d[0], q2 * d[1], q2 * d[2]);
                    let v = [qz * d[2] - q1, qx * d[0] - q1, qx * d[2], qy * d[2], qx * d[1]];
                    for x in 0..5 {
                        s[x] = if m == 0 { v[x] } else { s[x] + v[x] };
                    }
                }
            }
        }
        f[E + 19] = e[0][2];
        f[E + 20] = (e[1][2] + e[2][2]) - 2.0 * e[0][2];
        f[E + 21] = e[1][0] - e[2][0];
        f[A + 12] = e[0][0];
        f[A + 13] = (e[1][0] + e[2][0]) - 2.0 * e[0][0];
        f[A + 14] = e[1][2] - e[2][2];
        f[O + 8] = e[0][1];
        f[O + 9] = (e[1][1] + e[2][1]) - 2.0 * e[0][1];
        f[B + 3] = e[1][1] - e[2][1];
        f[E + 22] = s[0];
        f[E + 23] = s[1];
        f[A + 15] = s[2];
        f[O + 10] = s[3];
        f[B + 4] = s[4];
        // the four sources at j's seat: 0 (3aa - r2)/r5, 1 (bb - cc)/r5, 2 (5aaa - 3a r2)/r7, 3 a(bb - cc)/r7
        let d = gap(g, j, 0, 0);
        let (a, b, c) = (dot3(&d, &j.z), dot3(&d, &j.x), dot3(&d, &j.y));
        let aa = a * a;
        let q = b * b - c * c;
        let i5 = (g0 * h0) * g0;
        let i7 = i5 * g0;
        let i9 = i7 * g0;
        let i11 = i9 * g0;
        o.d = d;
        o.i5 = i5;
        o.i7 = i7;
        o.i9 = i9;
        o.i11 = i11;
        o.a = a;
        o.b = b;
        o.c = c;
        o.q = q;
        o.a0 = (6.0 * a) * i5;
        o.d0 = 3.0 * i5 - (15.0 * aa) * i7;
        o.b1s = (2.0 * b) * i5;
        o.c1 = (-2.0 * c) * i5;
        o.d1 = (-5.0 * q) * i7;
        o.d2 = (15.0 * a) * i7 - ((35.0 * aa) * a) * i9;
        o.a3 = q * i7;
        o.b3s = ((2.0 * a) * b) * i7;
        o.c3 = ((-2.0 * a) * c) * i7;
        o.d3 = ((-7.0 * a) * q) * i9;
        for x in 0..3 {
            let at = [A + 16, O + 11, E + 24][x];
            let (z, bx, by, dx) = (j.z[x], j.x[x], j.y[x], d[x]);
            f[at] = -100.0 * (o.a0 * z + o.d0 * dx);
            f[at + 1] = -100.0 * ((o.b1s * bx + o.c1 * by) + o.d1 * dx);
            f[at + 2] = -300.0 * (o.d2 * dx - o.d0 * z);
            f[at + 3] = -300.0 * (((o.a3 * z + o.b3s * bx) + o.c3 * by) + o.d3 * dx);
        }
        o
    }
    /// What a partner's push is gathered in: the slope on j's oxygen, and the vectors that turn with Z, X and Y.
    #[derive(Clone, Copy, Default)]
    pub struct Slope {
        pub f: V3,
        pub vz: V3,
        pub vx: V3,
        pub vy: V3,
    }
    /// The way back of the contacts and of the oxygens' line, the coefficients g on the 68 places. Sets the slope.
    pub fn uncontacts(r: &Rigid, j: &Mate, n: &Near, g: &[f64; 68]) -> Slope {
        let mut o = Slope::default();
        let mut d1 = [[0.0; 3]; 2];
        let mut gg = [[0.0; 3]; 2];
        let mut pu = [[0.0; 3]; 2];
        let mut dg = [[0.0; 3]; 2];
        let line = |u: &V3, il: f64, dl: f64, v: &V3| {
            let k = dl - dot3(u, v) * il;
            [k * u[0] + il * v[0], k * u[1] + il * v[1], k * u[2] + il * v[2]]
        };
        for h in 0..2 {
            let t = &n.give[h];
            let sn = if h == 0 { r.sn } else { -r.sn };
            let c = |a: usize, b: usize| if h == 0 { g[a] + g[b] } else { g[a] - g[b] };
            let e = -t.u[1];
            let (a0, a1, a2, a3) = (c(E, A), c(E + 1, A + 1), c(E + 2, A + 2), c(O + 1, B + 1));
            let (b0, b1, b2, b3) = (c(E + 13, A + 8), c(E + 14, A + 9), c(E + 15, A + 10), g[O + 7]);
            let dl = t.ds * (((a0 + a1 * t.c) + a2 * t.p) + a3 * e) + t.dt * (((b0 + b1 * t.c) + b2 * t.p) + b3 * e);
            let gc = t.s * a1 + t.t * b1;
            let gp = t.s * a2 + t.t * b2;
            let ge = t.s * a3 + t.t * b3;
            dg[h] = line(&t.u, t.il, dl, &[gp * j.z[0] - gc * sn, gp * j.z[1] - ge, gp * j.z[2] - gc * r.cs]);
            for x in 0..3 {
                pu[h][x] = gp * t.u[x];
            }
            let t = &n.take[h];
            let (c, p, x, y) = (t.c, t.p, t.u[0], t.u[1]);
            let tc = ((g[E + 4] + g[E + 8] * p) + g[A + 5] * x) + g[O + 3] * y;
            let p6 = g[E + 6] * p;
            let x7 = g[E + 7] * x;
            let tp = ((g[E + 5] + p6) + g[A + 4] * x) + g[O + 2] * y;
            let tx = (g[A + 3] + x7) + g[B] * y;
            let v0 = (((g[E + 3] + c * tc) + p * tp) + x * tx) + g[O] * y;
            let v1 = (((g[E + 16] + g[E + 17] * c) + g[E + 18] * p) + g[A + 11] * x) + g[O + 6] * y;
            let gc = t.s * tc + t.t * g[E + 17];
            let gp = t.s * ((tp + p6) + g[E + 8] * c) + t.t * g[E + 18];
            let gx = t.s * (((tx + x7) + g[A + 4] * p) + g[A + 5] * c) + t.t * g[A + 11];
            let gy = t.s * (((g[O] + g[O + 2] * p) + g[O + 3] * c) + g[B] * x) + t.t * g[O + 6];
            let (cz, cx) = (gc * r.cs, gc * sn);
            let v = [
                gx - (cz * j.z[0] + cx * j.x[0]),
                gy - (cz * j.z[1] + cx * j.x[1]),
                gp - (cz * j.z[2] + cx * j.x[2]),
            ];
            d1[h] = line(&t.u, t.il, t.ds * v0 + t.dt * v1, &v);
            for k in 0..3 {
                gg[h][k] = gc * t.u[k];
            }
        }
        let (x, y, z) = (n.u[0], n.u[1], n.u[2]);
        let z11 = g[E + 11] * z;
        let x12 = g[E + 12] * x;
        let z1 = ((g[E + 10] + z11) + g[A + 7] * x) + g[O + 5] * y;
        let x1 = (g[A + 6] + x12) + g[B + 2] * y;
        let t = (z * z1 + x * x1) + g[O + 4] * y;
        let kv =
            [n.w * ((x1 + x12) + g[A + 7] * z), n.w * ((g[O + 4] + g[O + 5] * z) + g[B + 2] * x), n.w * (z1 + z11)];
        let dl = line(&n.u, n.ir, t * n.dw + g[E + 9] * n.dh, &kv);
        for k in 0..3 {
            let s = d1[0][k] + d1[1][k];
            let d = d1[0][k] - d1[1][k];
            o.f[k] = (dl[k] + s) - (dg[0][k] + dg[1][k]);
            o.vz[k] = (r.up * s - r.cs * (gg[0][k] + gg[1][k])) + (pu[0][k] + pu[1][k]);
            o.vx[k] = r.a * d - r.sn * (gg[0][k] - gg[1][k]);
        }
        o
    }
    /// The way back of the field, onto the slope.
    pub fn unfield(r: &Rigid, j: &Mate, o: &Field, g: &[f64; 68], s: &mut Slope) {
        let tw = |a: usize, b: usize| g[a] - 2.0 * g[b];
        let t = [
            [tw(A + 12, A + 13), tw(O + 8, O + 9), tw(E + 19, E + 20)],
            [g[A + 13] + g[E + 21], g[O + 9] + g[B + 3], g[E + 20] + g[A + 14]],
            [g[A + 13] - g[E + 21], g[O + 9] - g[B + 3], g[E + 20] - g[A + 14]],
        ];
        let (gzz, gxx, gxz, gyz, gxy) = (g[E + 22], g[E + 23], g[A + 15], g[O + 10], g[B + 4]);
        let tr = gzz + gxx;
        let (z2, x2) = (2.0 * gzz, 2.0 * gxx);
        let mut f = [[0.0; 3]; 3];
        for m in 0..3 {
            let d: [V3; 3] = [gap(r, j, 0, m), gap(r, j, 1, m), gap(r, j, 2, m)];
            let mut e = [0.0; 3];
            for k in 0..3 {
                e[k] = o.b2[k][m] * dot3(&t[k], &d[k]);
            }
            let v = &d[0];
            let kv = [
                (x2 * v[0] + gxz * v[2]) + gxy * v[1],
                gyz * v[2] + gxy * v[0],
                (z2 * v[2] + gxz * v[0]) + gyz * v[1],
            ];
            let kk = 0.5 * dot3(v, &kv);
            e[0] = (e[0] + o.b3[m] * kk) - tr * o.b2[0][m];
            for x in 0..3 {
                let along = if x == 1 {
                    ((e[0] + e[1]) + e[2]) * d[0][1]
                } else if x == 2 {
                    e[0] * d[0][2] + (e[1] + e[2]) * d[1][2]
                } else {
                    (e[0] * d[0][0] + e[1] * d[1][0]) + e[2] * d[2][0]
                };
                f[m][x] = (along - ((o.b1[0][m] * t[0][x] + o.b1[1][m] * t[1][x]) + o.b1[2][m] * t[2][x]))
                    - o.b2[0][m] * kv[x];
            }
        }
        let at = [A + 16, O + 11, E + 24];
        let v = |m: usize| [g[at[0] + m], g[at[1] + m], g[at[2] + m]];
        let (g0, g1, g2, g3) = (v(0), v(1), v(2), v(3));
        let d = &o.d;
        let (a, b, c, q, i5, i7, i9) = (o.a, o.b, o.c, o.q, o.i5, o.i7, o.i9);
        let (a0, d0) = (-100.0 * dot3(&g0, &j.z), -100.0 * dot3(&g0, d));
        let (b1, c1, d1) = (-100.0 * dot3(&g1, &j.x), -100.0 * dot3(&g1, &j.y), -100.0 * dot3(&g1, d));
        let (a2, d2) = (-300.0 * dot3(&g2, &j.z), -300.0 * dot3(&g2, d));
        let (a3, b3, c3, d3) =
            (-300.0 * dot3(&g3, &j.z), -300.0 * dot3(&g3, &j.x), -300.0 * dot3(&g3, &j.y), -300.0 * dot3(&g3, d));
        let a7 = (30.0 * a) * i7;
        let a9 = ((105.0 * a) * a) * i9;
        let w7 = 15.0 * i7 - a9;
        let (t5, t7, f9) = (2.0 * i5, 2.0 * i7, (14.0 * i9) * a);
        let bc = b * b3 - c * c3;
        let (s7, ten) = (7.0 * i9, 10.0 * i7);
        let ua = (((6.0 * i5) * a0 - a7 * d0) + (a7 * a2 + w7 * d2)) + (t7 * bc - (s7 * q) * d3);
        let ub = (t5 * b1 - (ten * b) * d1) + (t7 * (b * a3 + a * b3) - (f9 * b) * d3);
        let uc = ((ten * c) * d1 - t5 * c1) + ((f9 * c) * d3 - t7 * (c * a3 + a * c3));
        let w9 = ((315.0 * a) * (a * a)) * o.i11 - (105.0 * a) * i9;
        let ur = (((w7 * a2 - a7 * a0) - w7 * d0) + w9 * d2)
            + ((((35.0 * i9) * q) * d1 - ten * (b * b1 - c * c1))
                + (((((63.0 * o.i11) * a) * q) * d3) - s7 * (q * a3 + (2.0 * a) * bc)));
        for x in 0..3 {
            let (h0, h1, h2, h3) = (-100.0 * g0[x], -100.0 * g1[x], -300.0 * g2[x], -300.0 * g3[x]);
            let sa = (o.a0 * h0 - o.d0 * h2) + o.a3 * h3;
            let sb = o.b1s * h1 + o.b3s * h3;
            let sc = o.c1 * h1 + o.c3 * h3;
            let sd = (o.d0 * h0 + o.d1 * h1) + (o.d2 * h2 + o.d3 * h3);
            f[0][x] -= ((ua * j.z[x] + ub * j.x[x]) + uc * j.y[x]) + (ur * d[x] + sd);
            s.vz[x] = (s.vz[x] + (r.sz * f[0][x] + r.up * (f[1][x] + f[2][x]))) + (ua * d[x] + sa);
            s.vx[x] = (s.vx[x] + r.a * (f[1][x] - f[2][x])) + (ub * d[x] + sb);
            s.vy[x] = uc * d[x] + sc;
            s.f[x] = s.f[x] + ((f[0][x] + f[1][x]) + f[2][x]);
        }
    }

    /// j's turning: the slope on a turn about its oxygen.
    pub fn turning(j: &Mate, s: &Slope) -> V3 {
        let (a, b, c) = (cross3(&j.z, &s.vz), cross3(&j.x, &s.vx), cross3(&j.y, &s.vy));
        [(a[0] + b[0]) + c[0], (a[1] + b[1]) + c[1], (a[2] + b[2]) + c[2]]
    }
    /// y = m v on the 68 places, two vectors a lane, b rising in each sum from 0.0; `from` 0 is every place, 1 the
    /// field's.
    pub fn square(m: &[f64], v: &[[f64; 2]; 68], y: &mut [[f64; 2]; 68], only: bool) {
        for z in 0..4 {
            let (at, n, row, w) = KIND[z];
            let (lo, hi) = if only { (FIELD[z].0 - at, FIELD[z].0 - at + FIELD[z].1) } else { (0, n) };
            for a in lo..hi {
                let mut t = [0.0; 2];
                for b in lo..hi {
                    let c = m[w + b * row + a];
                    t[0] += c * v[at + b][0];
                    t[1] += c * v[at + b][1];
                }
                y[at + a] = t;
            }
        }
    }
    /// The pass's words that the near third reads.
    pub struct Look<'a> {
        pub wn: f64,
        pub wf: f64,
        pub waves: bool,
        pub ox: f64,
        pub oz: f64,
        pub c: &'a [f64],
        pub own: &'a [f64],
    }
    /// The partners of a molecule, those under 10 bohr and then those to 14, each rising: the number and `(O_j - O_i)
    /// + t`.
    pub type Lists = [Vec<(usize, V3)>; 2];
    /// $s_answer. all: the partners; ax: the axes x, y, z; fw, fna: the fields at the three charges. pw, pn: P. atom:
    /// the push on O alone. turn: the slope on the axes. The energy, hartree.
    pub fn answer(
        g: &Rigid,
        k: &Look,
        all: &[Lists],
        ax: &[[V3; 3]],
        [fw, fna]: [&[[V3; 3]]; 2],
        [pw, pn]: [&mut [[V3; 3]]; 2],
        atom: &mut [[V3; 3]],
        turn: &mut [[V3; 3]],
    ) -> f64 {
        let n = ax.len();
        let whole = k.wf != 0.0;
        let twice = whole && k.wn != k.wf;
        let w0 = if whole { k.wf } else { k.wn };
        let w1 = if twice { k.wn - k.wf } else { 0.0 };
        let mut spin = vec![[0.0; 3]; n];
        let mut ec = 0.0;
        for i in 0..n {
            let ei = &ax[i];
            let lists = &all[i];
            let mut acc = [[0.0; 2]; 68];
            let mut kept: Vec<([Mate; 2], [Near; 2], [Field; 2], [[f64; 2]; 68], [[f64; 3]; 2])> = vec![];
            // 1. what i gathers, two partners a time
            for far in 0..2 {
                for two in lists[far].chunks(2) {
                    let mut mm = [none(g); 2];
                    let mut nn = [Near::default(); 2];
                    let mut ff = [Field::default(); 2];
                    let mut p = [[0.0; 2]; 68];
                    let mut ww = [[1.0, 0.0, 0.0]; 2];
                    for l in 0..2 {
                        if l < two.len() {
                            let (j, d) = &two[l];
                            mm[l] = mate(g, ei, d, &ax[*j][0], &ax[*j][2]);
                        }
                        let mut f = [0.0; 68];
                        if far == 0 {
                            nn[l] = contacts(g, &mm[l], &mut f);
                        }
                        ff[l] = field(g, &mm[l], far == 0, &mut f);
                        if far == 1 {
                            let r = dot3(&mm[l].p, &mm[l].p).sqrt();
                            let (w, dw) = switch(r, 12.0);
                            ww[l] = [w, dw, 1.0 / r];
                        }
                        for a in 0..68 {
                            p[a][l] = f[a];
                            acc[a][l] += if far == 0 { f[a] } else { ww[l][0] * f[a] };
                        }
                    }
                    kept.push((mm, nn, ff, p, ww));
                }
            }
            // 2. the sum with the pass's field in the nine places, a set a lane, and its slope
            let mut v = [[0.0; 2]; 68];
            for a in 0..68 {
                let t = acc[a][0] + acc[a][1];
                v[a] = [t, t];
            }
            let mut e = [[[0.0; 3]; 3]; 2];
            for l in 0..2 {
                let f = if l == 0 {
                    if whole {
                        &fw[i]
                    } else {
                        &fna[i]
                    }
                } else {
                    &fna[i]
                };
                for s in 0..3 {
                    if l == 0 || twice {
                        for x in 0..3 {
                            e[l][s][x] = dot3(&ei[x], &f[s]);
                        }
                    }
                }
                let e = &e[l];
                v[E + 19][l] = e[0][2];
                v[E + 20][l] = (e[1][2] + e[2][2]) - 2.0 * e[0][2];
                v[E + 21][l] = e[1][0] - e[2][0];
                v[A + 12][l] = e[0][0];
                v[A + 13][l] = (e[1][0] + e[2][0]) - 2.0 * e[0][0];
                v[A + 14][l] = e[1][2] - e[2][2];
                v[O + 8][l] = e[0][1];
                v[O + 9][l] = (e[1][1] + e[2][1]) - 2.0 * e[0][1];
                v[B + 3][l] = e[1][1] - e[2][1];
            }
            let mut y = [[0.0; 2]; 68];
            square(k.c, &v, &mut y, false);
            let mut es = 0.0;
            for a in 0..68 {
                es += v[a][0] * y[a][0];
            }
            // 3. the slope on the pass's field: P and i's own turning, then the slopes the partners share
            let mut spun = [0.0; 3];
            for l in 0..2 {
                if l == 1 && !twice {
                    continue;
                }
                let w = [w0, w1][l];
                let y = |a: usize| y[a][l];
                let kk = [
                    [y(A + 12) - 2.0 * y(A + 13), y(O + 8) - 2.0 * y(O + 9), y(E + 19) - 2.0 * y(E + 20)],
                    [y(A + 13) + y(E + 21), y(O + 9) + y(B + 3), y(E + 20) + y(A + 14)],
                    [y(A + 13) - y(E + 21), y(O + 9) - y(B + 3), y(E + 20) - y(A + 14)],
                ];
                let to = if l == 0 && whole { &mut pw[i] } else { &mut pn[i] };
                let own = l == 0 && whole && k.waves;
                let (ox, oz) = if own { (k.ox, k.oz) } else { (0.0, 0.0) };
                let mut t = [0.0; 3];
                for s in 0..3 {
                    for x in 0..3 {
                        to[s][x] = to[s][x] - w * ((kk[s][0] * ei[0][x] + kk[s][1] * ei[1][x]) + kk[s][2] * ei[2][x]);
                    }
                    let q = cross3(&kk[s], &[e[l][s][0] + [0.0, ox, -ox][s], e[l][s][1], e[l][s][2] + oz]);
                    for x in 0..3 {
                        t[x] += q[x];
                    }
                }
                for x in 0..3 {
                    spun[x] += w * t[x];
                }
            }
            let mut yw = [0.0; 68];
            for a in 0..68 {
                yw[a] = w0 * y[a][0] + w1 * y[a][1];
            }
            for a in [E + 19, E + 20, E + 21, A + 12, A + 13, A + 14, O + 8, O + 9, B + 3] {
                yw[a] = 0.0;
            }
            // 4. two partners a time: the own square, the coefficients, the way back
            let mut own = [0.0; 2];
            let mut fi = [[0.0; 2]; 3];
            let mut ti = [[0.0; 2]; 3];
            let near = lists[0].len().div_ceil(2);
            for (c, (mm, nn, ff, p, ww)) in kept.iter().enumerate() {
                let far = c >= near;
                let mut t = [[0.0; 2]; 68];
                square(k.own, p, &mut t, far);
                let list = if far { &lists[1][2 * (c - near)..] } else { &lists[0][2 * c..] };
                for l in 0..2 {
                    let j = &mm[l];
                    let mut b = [0.0; 68];
                    let mut s;
                    if !far {
                        for a in 0..68 {
                            own[l] += p[a][l] * t[a][l];
                            b[a] = yw[a] - k.wn * t[a][l];
                        }
                        s = uncontacts(g, j, &nn[l], &b);
                        unfield(g, j, &ff[l], &b, &mut s);
                    } else {
                        let [w, dw, ir] = ww[l];
                        let u = k.wn * w;
                        let (mut me, mut all) = (0.0, 0.0);
                        for z in 0..4 {
                            for a in FIELD[z].0..FIELD[z].0 + FIELD[z].1 {
                                me += p[a][l] * t[a][l];
                                let c = yw[a] - u * t[a][l];
                                all += p[a][l] * c;
                                b[a] = w * c;
                            }
                        }
                        own[l] += (w * w) * me;
                        let q = (dw * all) * ir;
                        s = Slope::default();
                        for x in 0..3 {
                            s.f[x] = q * j.p[x];
                        }
                        unfield(g, j, &ff[l], &b, &mut s);
                    }
                    let r = turning(j, &s);
                    let far_arm = cross3(&j.p, &s.f);
                    for x in 0..3 {
                        fi[x][l] += s.f[x];
                        ti[x][l] += r[x] + far_arm[x];
                    }
                    if l < list.len() {
                        let j = list[l].0;
                        for x in 0..3 {
                            atom[j][0][x] -= (s.f[0] * ei[0][x] + s.f[1] * ei[1][x]) + s.f[2] * ei[2][x];
                            spin[j][x] += (r[0] * ei[0][x] + r[1] * ei[1][x]) + r[2] * ei[2][x];
                        }
                    }
                }
            }
            let f = [fi[0][0] + fi[0][1], fi[1][0] + fi[1][1], fi[2][0] + fi[2][1]];
            let mut t = [0.0; 3];
            for x in 0..3 {
                t[x] = spun[x] - (ti[x][0] + ti[x][1]);
            }
            for x in 0..3 {
                atom[i][0][x] += (f[0] * ei[0][x] + f[1] * ei[1][x]) + f[2] * ei[2][x];
                spin[i][x] += (t[0] * ei[0][x] + t[1] * ei[1][x]) + t[2] * ei[2][x];
            }
            ec += 0.5 * (es - (own[0] + own[1]));
        }
        // 5. a turning t is the slopes (t x e) / 2 on the three axes
        for i in 0..n {
            for e in 0..3 {
                let q = cross3(&spin[i], &ax[i][e]);
                for x in 0..3 {
                    turn[i][e][x] += 0.5 * q[x];
                }
            }
        }
        if whole {
            ec
        } else {
            0.0
        }
    }
}

// ------------------------------------------------------------------------------------------- S5u's pass (part 7)

const TWO_PI: f64 = 6.283185307179586;
const FOUR_PI: f64 = 12.566370614359172;
const CUT2: f64 = 196.0;
const MULT: usize = 31;

/// `whole5`'s cloud, its powers in reach of the lines below.
#[derive(Clone, Copy, Debug)]
struct Cut {
    r2: f64,
    i1: f64,
    i2: f64,
    i3: f64,
    i5: f64,
    i7: f64,
}

impl Cut {
    fn new(r: f64) -> Cut {
        let i1 = 1.0 / r;
        let i2 = i1 * i1;
        let i3 = i2 * i1;
        let i5 = i3 * i2;
        Cut { r2: r * r, i1, i2, i3, i5, i7: i5 * i2 }
    }
    #[inline(always)]
    fn b1(&self, r2: f64) -> f64 {
        let u = r2 * self.i2;
        self.i3 * (4.375 - (u * (5.25 - (u * 1.875))))
    }
    #[inline(always)]
    fn b2(&self, r2: f64) -> f64 {
        self.i5 * (10.5 - ((r2 * self.i2) * 7.5))
    }
    #[inline(always)]
    fn b3(&self) -> f64 {
        15.0 * self.i7
    }
    #[inline(always)]
    fn p(&self, r2: f64) -> f64 {
        let u = r2 * self.i2;
        self.i1 * (2.1875 - (u * (2.1875 - (u * (1.3125 - (u * 0.3125))))))
    }
}

/// A charge as a near water has it: `p`, `b1`, `b2`, `b3`.
#[inline(always)]
fn near(s: &Cut, r2: f64) -> [f64; 4] {
    if r2 < s.r2 {
        return [s.p(r2), s.b1(r2), s.b2(r2), s.b3()];
    }
    let g = 1.0 / r2;
    let h = g.sqrt();
    let b1 = g * h;
    let b2 = (3.0 * b1) * g;
    [h, b1, b2, (5.0 * b2) * g]
}

/// The words of a pass (part 1 and part 2), formed once.
struct Words {
    q: P3,
    l: f64,
    v: f64,
    kx: f64,
    kz: f64,
    whole: bool,
    both: bool,
    /// The two sets' weights.
    w: [f64; 2],
    s: Cut,
    rc: Cut,
    r1: Cut,
    /// A molecule's own clouds: its energy, and its field on the axes.
    own: f64,
    ox: f64,
    oz: f64,
}

/// A seats' pair (part 4): `b` by cloud, the whole's and the near's.
#[derive(Clone, Copy, Debug, Default)]
struct Seats {
    i: usize,
    j: usize,
    d: P3,
    r2: f64,
    b: [P3; 2],
}

#[derive(Clone, Copy, Debug)]
struct Row {
    g: f64,
    kz: f64,
    v: usize,
    a: [[f64; 4]; 3],
}

/// A column of rows.
#[derive(Clone, Copy, Debug)]
struct Column {
    l: usize,
    u: usize,
    turned: bool,
    kx: f64,
    ky: f64,
    from: usize,
    to: usize,
}

/// The waves of a look (part 5).
#[derive(Default)]
struct Waves {
    slots: usize,
    vol: f64,
    high: f64,
    rows: Vec<Row>,
    cols: Vec<Column>,
    count: i32,
    /// `ph[axis][lane pair][multiple]`, a cosine and a sine.
    ph: [Vec<Vec<(V, V)>>; 3],
}

/// What the pass gathers, molecule by molecule.
#[derive(Default)]
struct Work {
    o: Vec<P3>,
    h: Vec<[P3; 2]>,
    x: Vec<Three>,
    e: Vec<Three>,
    fw: Vec<Three>,
    fnear: Vec<Three>,
    list: Vec<Vec<(usize, P3)>>,
    seats: Vec<Seats>,
    close: i32,
    waves: Waves,
    /// The sets' pushes on their fields, the whole's and the near's.
    pw: Vec<Three>,
    pn: Vec<Three>,
    force: Vec<Three>,
    turn: Vec<Three>,
    atom: Vec<Three>,
    /// `m0` and `m1` of the whole's set.
    bent: [Vec<P3>; 2],
}

impl Law {
    /// The pass (part 7), and the pairs under 14 bohr and under 10.
    pub fn run(&self, s: &Scene, wn: f64, wf: f64) -> (Read, [i32; 2]) {
        let mut r = Read { f: vec![[0.0; 3]; 3 * s.n], ..Read::default() };
        if wn == 0.0 && wf == 0.0 {
            return (r, [0; 2]);
        }
        let c = self.words(s.side, wn, wf);
        let mut w = self.sites(s, &c);
        let mut eq = self.fields(&mut w, s, &c);
        if c.whole && s.column && self.off & COL_WAVES == 0 && self.kmax > 0.0 {
            eq = eq + self.waves(&mut w, &c);
        }
        let bent = self.bending(&mut w, &c);
        let (mut near, mut counts) = (0.0, [0; 2]);
        if self.off & COL_NEAR == 0 {
            (near, counts) = self.near_third(&mut w, &c, wn, wf);
        }
        self.back(&mut w, &c);
        self.push(&mut w, &c);
        let far = if c.whole && self.off & COL_FAR == 0 && self.c9 != 0.0 { self.thirds(&mut w, wf) } else { 0.0 };
        r.sizes = self.spread(&w, &c, &mut r.f);
        r.waves = w.waves.count;
        r.seats = w.seats.len() as i32;
        r.close = w.close;
        r.high = w.waves.high;
        r.side = if r.high == 0.0 { 0.0 } else { c.l };
        if c.whole {
            r.e = [near, bent, far, eq];
            r.pot = (((near + bent) + far) + eq) * self.p0;
        }
        (r, counts)
    }

    /// The near third (part 3) on what the pass has laid.
    fn near_third(&self, w: &mut Work, c: &Words, wn: f64, wf: f64) -> (f64, [i32; 2]) {
        let rigid = third::Rigid::new(self.q, self.w0, self.arm, self.sine, self.cosine, self.rs);
        let waves = !w.waves.rows.is_empty();
        let look = third::Look { wn, wf, waves, ox: c.ox, oz: c.oz, c: &self.c, own: &self.own };
        let n = w.o.len();
        let mut lists: Vec<third::Lists> = vec![Default::default(); n];
        let mut counts = [0; 2];
        for i in 0..n {
            for &(j, t) in &w.list[i] {
                let mut d = each(|a| w.o[j][a] - w.o[i][a]);
                gain(&mut d, t);
                let r2 = dot(d, d);
                if r2 < REACH2 {
                    let far = !(r2 < 100.0) as usize;
                    lists[i][far].push((j, d));
                    lists[j][far].push((i, d.map(|x| -x)));
                    counts[0] += 1;
                    counts[1] += 1 - far as i32;
                }
            }
        }
        let e = third::answer(
            &rigid,
            &look,
            &lists,
            &w.e,
            [&w.fw, &w.fnear],
            [&mut w.pw, &mut w.pn],
            &mut w.atom,
            &mut w.turn,
        );
        (e, counts)
    }

    // --------------------------------------------------------------------------------------- the words

    fn words(&self, side: f64, wn: f64, wf: f64) -> Words {
        let q = [-(2.0 * self.q), self.q, self.q];
        let whole = wf != 0.0;
        let both = whole && wn != wf;
        let rc = Cut::new(self.rc);
        let up = self.arm * self.cosine;
        let a = self.arm * self.sine;
        let b = up - ((2.0 * self.w0) * up);
        let sq = (a * a) + (b * b);
        let hh = (2.0 * a) * (2.0 * a);
        let qq = self.q * self.q;
        let own = (((0.5 * ((q[0] * q[0]) + (2.0 * qq))) * rc.p(0.0)) + ((2.0 * (q[0] * self.q)) * rc.p(sq)))
            + (qq * rc.p(hh));
        let c1 = rc.b1(sq);
        Words {
            q,
            l: side * self.p1,
            v: 1.0 - (2.0 * self.w0),
            kx: 1.0 / ((2.0 * self.arm) * self.sine),
            kz: 1.0 / ((2.0 * self.arm) * self.cosine),
            whole,
            both,
            w: [if whole { wf } else { wn }, wn - wf],
            s: Cut::new(self.rs),
            rc,
            r1: Cut::new(self.r1),
            own,
            ox: ((q[0] * c1) * a) + ((self.q * rc.b1(hh)) * (2.0 * a)),
            oz: (q[0] * c1) * b,
        }
    }

    // --------------------------------------------------------------------------------------- part 2

    fn sites(&self, s: &Scene, c: &Words) -> Work {
        let mut w = Work::default();
        for i in 0..s.n {
            let [o, h1, h2] = [0, 1, 2].map(|k| each(|a| s.r5[(3 * i) + k][a] * self.p1));
            let seat = each(|a| ((c.v * o[a]) + (self.w0 * h1[a])) + (self.w0 * h2[a]));
            let x = each(|a| c.kx * (h1[a] - h2[a]));
            let z = each(|a| c.kz * ((h1[a] + h2[a]) - (2.0 * o[a])));
            w.o.push(o);
            w.h.push([h1, h2]);
            w.x.push([seat, h1, h2]);
            w.e.push([x, cross(z, x), z]);
        }
        let clear = || vec![[[0.0f64; 3]; 3]; s.n];
        w.fw = clear();
        w.fnear = clear();
        w.pw = clear();
        w.pn = clear();
        w.force = clear();
        w.turn = clear();
        w.atom = clear();
        w
    }

    // --------------------------------------------------------------------------------------- part 4

    /// The partners' sites of `i` in columns, with an odd count's last at 1e9.
    fn pack(&self, w: &Work, i: usize, q: P3) -> Vec<(P3, f64)> {
        let mut v: Vec<(P3, f64)> = Vec::new();
        for &(j, t) in &w.list[i] {
            for s in 0..3 {
                v.push((each(|a| w.x[j][s][a] + t[a]), q[s]));
            }
        }
        if v.len() % 2 == 1 {
            v.push(([1e9; 3], 0.0));
        }
        v
    }

    fn fields(&self, w: &mut Work, s: &Scene, c: &Words) -> f64 {
        let reach = if c.whole { self.rc } else { self.r1 } + (2.0 * (s.ext * self.p1));
        let end2 = if c.whole { c.rc.r2 } else { c.r1.r2 };
        let near_too = !c.whole || c.both;
        let mut all = 0.0f64;
        for i in 0..s.n {
            let mut row = Vec::new();
            for j in i + 1..s.n {
                let mut d = each(|a| w.o[j][a] - w.o[i][a]);
                let t = [-(c.l * (d[0] / c.l).round_ties_even()), -(c.l * (d[1] / c.l).round_ties_even()), 0.0];
                gain(&mut d, t);
                let r2 = dot(d, d);
                if r2 < reach * reach {
                    row.push((j, t));
                    if r2 < 100.0 {
                        w.close += 1;
                    }
                }
            }
            w.list.push(row);
            let cols = self.pack(w, i, c.q);
            let mut fj = [vec![[0.0f64; 3]; cols.len()], vec![[0.0f64; 3]; cols.len()]];
            for a in 0..3 {
                let x = w.x[i][a];
                let mut acc = [[V::default(); 3]; 2];
                let mut ue = V::default();
                for (k, two) in cols.chunks(2).enumerate() {
                    let mut add = [[[0.0f64; 3]; 2]; 2];
                    let mut eb = [0.0f64; 2];
                    for (m, &(y, q)) in two.iter().enumerate() {
                        let d = sub(x, y);
                        let r2 = dot(d, d);
                        let n = near(&c.s, r2);
                        for (set, cloud, on) in [(0, &c.rc, c.whole), (1, &c.r1, near_too)] {
                            if !on {
                                continue;
                            }
                            let h = if r2 < cloud.r2 { n[1] - cloud.b1(r2) } else { 0.0 };
                            add[set][m] = each(|b| (q * h) * d[b]);
                            let f = &mut fj[set][(2 * k) + m];
                            lose(f, each(|b| (c.q[a] * h) * d[b]));
                        }
                        if c.whole {
                            eb[m] = q * if r2 < c.rc.r2 { n[0] - c.rc.p(r2) } else { 0.0 };
                        }
                    }
                    for set in 0..2 {
                        for b in 0..3 {
                            acc[set][b] = acc[set][b] + V(add[set][0][b], add[set][1][b]);
                        }
                    }
                    ue = ue + V(eb[0], eb[1]);
                }
                gain(&mut w.fw[i][a], acc[0].map(V::sum));
                gain(&mut w.fnear[i][a], acc[1].map(V::sum));
                all = all + (c.q[a] * ue.sum());
            }
            for (k, &(j, _)) in w.list[i].iter().enumerate() {
                for b in 0..3 {
                    gain(&mut w.fw[j][b], fj[0][(3 * k) + b]);
                    gain(&mut w.fnear[j][b], fj[1][(3 * k) + b]);
                }
                // the seats' pair of these two
                let d = sub(w.x[i][0], cols[3 * k].0);
                let r2 = dot(d, d);
                if !(r2 < end2) {
                    continue;
                }
                let n = near(&c.s, r2);
                let less = |cloud: &Cut, on: bool| {
                    if !(on && r2 < cloud.r2) {
                        return [0.0; 3];
                    }
                    [n[1] - cloud.b1(r2), n[2] - cloud.b2(r2), n[3] - cloud.b3()]
                };
                w.seats.push(Seats { i, j, d, r2, b: [less(&c.rc, c.whole), less(&c.r1, near_too)] });
            }
        }
        all
    }

    // --------------------------------------------------------------------------------------- part 5

    fn waves(&self, w: &mut Work, c: &Words) -> f64 {
        let n = w.o.len();
        let (mut lo, mut hi) = (f64::INFINITY, f64::NEG_INFINITY);
        for x in &w.x {
            lo = lo.min(x[0][2]);
            hi = hi.max(x[0][2]);
        }
        let high = c.l * (1.25 + (((4.0 * (hi - lo)) / c.l).ceil() / 4.0));
        let mut v = Waves { slots: n + (n & 1), vol: (c.l * c.l) * high, high, ..Waves::default() };
        let b = [TWO_PI / c.l, TWO_PI / c.l, TWO_PI / high];
        let top = b.map(|b| (self.kmax / b).trunc());
        assert!(top.iter().all(|&m| m <= MULT as f64), "a multiple past {MULT}");
        let top = top.map(|m| m as i32);
        let pairs = (3 * v.slots) / 2;
        // the phases
        for a in 0..3 {
            for p in 0..pairs {
                let (at, i) = (p / (v.slots / 2), 2 * (p % (v.slots / 2)));
                let x = |i: usize| if i < n { w.x[i][at][a] } else { 0.0 };
                let one = |i: usize| turn(b[a] * x(i));
                let (s0, s1) = (one(i), one(i + 1));
                let (c1, s1) = (V(s0.1, s1.1), V(s0.0, s1.0));
                let mut m = vec![(V::of(1.0), V::of(0.0))];
                for _ in 0..top[a] {
                    let (cp, sp) = m[m.len() - 1];
                    m.push(((cp * c1) - (sp * s1), (sp * c1) + (cp * s1)));
                }
                v.ph[a].push(m);
            }
        }
        // the rows
        for l in 0..=top[0] {
            for u in if l == 0 { 0 } else { -top[1] }..=top[1] {
                let line = l == 0 && u == 0;
                let (kx, ky) = ((l as f64) * b[0], (u as f64) * b[1]);
                let from = v.rows.len();
                for m in line as i32..=top[2] {
                    let kz = (m as f64) * b[2];
                    let k2 = ((kx * kx) + (ky * ky)) + (kz * kz);
                    if k2 > self.kmax * self.kmax {
                        break;
                    }
                    let half = line || m == 0;
                    v.count += if half { 1 } else { 2 };
                    assert!(v.count <= WAVES_MAX, "the waves are past {WAVES_MAX}");
                    let g = ((if half { 1.0 } else { 2.0 }) * ((FOUR_PI / v.vol) / k2)) * leaves(k2.sqrt() * self.rc);
                    v.rows.push(Row { g, kz, v: m as usize, a: [[0.0; 4]; 3] });
                }
                let to = v.rows.len();
                v.cols.push(Column { l: l as usize, u: u.unsigned_abs() as usize, turned: u < 0, kx, ky, from, to });
            }
        }
        // the charges' sums, their energy and their field
        let mut e = 0.0f64;
        let mut f = vec![[V::default(); 3]; pairs];
        let half = v.slots / 2;
        let charge = |p: usize| V(c.q[p / half], if (2 * (p % half)) + 1 < n { c.q[p / half] } else { 0.0 });
        for k in 0..v.cols.len() {
            let col = v.cols[k];
            let sums = v.charges(&col, pairs, &charge);
            for (r, a) in v.rows[col.from..col.to].iter_mut().zip(&sums) {
                r.a[0] = *a;
                e = e + (r.g * ((((a[0] * a[0]) + (a[1] * a[1])) + (a[2] * a[2])) + (a[3] * a[3])));
            }
            v.field(&col, &sums, 0..pairs, |p, g| {
                for a in 0..3 {
                    f[p][a] = f[p][a] + g[a];
                }
            });
        }
        let mut mz = V::default();
        for p in 0..pairs {
            let (at, i) = (p / half, 2 * (p % half));
            mz = mz + (charge(p) * V(w.x[i][at][2], if i + 1 < n { w.x[i + 1][at][2] } else { 0.0 }));
        }
        let mz = mz.sum();
        e = e + (((TWO_PI / v.vol) * mz) * mz);
        let even = (FOUR_PI / v.vol) * mz;
        for i in 0..n {
            for s in 0..3 {
                let g = f[((s * v.slots) + i) / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
                let g = [g[0], g[1], g[2] - even];
                let [x, _, z] = w.e[i];
                let own = each(|a| {
                    let h = g[a] - (c.oz * z[a]);
                    match s {
                        0 => h,
                        1 => h - (c.ox * x[a]),
                        _ => h + (c.ox * x[a]),
                    }
                });
                gain(&mut w.fw[i][s], own);
            }
        }
        w.waves = v;
        e - ((n as f64) * c.own)
    }

    /// The waves' field of the dipoles `m` of round `o`, added to `g` (part 6).
    fn dipoles(&self, w: &mut Work, c: &Words, o: usize, m: &[P3], g: &mut [P3]) {
        if w.waves.rows.is_empty() {
            return;
        }
        let (n, half) = (m.len(), w.waves.slots / 2);
        let two = lanes_of(m, half);
        let mut f = vec![[V::default(); 3]; half];
        for k in 0..w.waves.cols.len() {
            let col = w.waves.cols[k];
            let sums = w.waves.of_dipoles(&col, &two);
            for (r, a) in w.waves.rows[col.from..col.to].iter_mut().zip(&sums) {
                r.a[1 + o] = *a;
            }
            w.waves.field(&col, &sums, 0..half, |p, g| {
                for a in 0..3 {
                    f[p][a] = f[p][a] + g[a];
                }
            });
        }
        let even = (FOUR_PI / w.waves.vol) * two.iter().fold(V::default(), |s, m| s + m[2]).sum();
        let own = 4.375 * c.rc.i3;
        for i in 0..n {
            let h = f[i / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
            let h = [h[0], h[1], h[2] - even];
            gain(&mut g[i], each(|a| h[a] + (own * m[i][a])));
        }
    }

    // --------------------------------------------------------------------------------------- part 6

    /// The bending alone, and `P` with no near third in it; the near third's part is laid onto it.
    fn bending(&self, w: &mut Work, c: &Words) -> f64 {
        let n = w.o.len();
        let mut eb = 0.0f64;
        let second = self.off & COL_SECOND == 0;
        for set in 0..=c.both as usize {
            let weight = c.w[set];
            let whole = c.whole && set == 0;
            let f = if whole { w.fw.clone() } else { w.fnear.clone() };
            let cloud = !whole as usize;
            let waved = whole && !w.waves.rows.is_empty();
            // the rounds
            let m0: Vec<P3> = (0..n).map(|i| self.bend(&w.e[i], f[i][0])).collect();
            let mut g0 = tensor(&w.seats, cloud, &m0);
            if whole {
                self.dipoles(w, c, 0, &m0, &mut g0);
            }
            let bent: Vec<P3> = (0..n).map(|i| self.bend(&w.e[i], g0[i])).collect();
            let m1 = if second { bent.clone() } else { vec![[0.0f64; 3]; n] };
            let mut g1 = tensor(&w.seats, cloud, &m1);
            if whole {
                self.dipoles(w, c, 1, &m1, &mut g1);
            }
            let m2 = if second { (0..n).map(|i| self.bend(&w.e[i], g1[i])).collect() } else { bent };
            for i in 0..n {
                let e = w.e[i];
                let f0 = f[i][0];
                if set == 0 {
                    eb = eb - (0.5 * ((dot(f0, m0[i]) + dot(m0[i], g0[i])) + dot(m0[i], g1[i])));
                }
                let h = each(|a| g0[i][a] + g1[i][a]);
                for k in 0..3 {
                    let x = self.al[k] * dot(f0, e[k]);
                    let y = self.al[k] * dot(h, e[k]);
                    let z = if second { self.al[k] * dot(g0[i], e[k]) } else { 0.0 };
                    let g = each(|a| weight * (((x * (f0[a] + h[a])) + (y * f0[a])) + (z * g0[i][a])));
                    lose(&mut w.turn[i][k], g);
                }
                let p = [
                    each(|a| weight * (((m0[i][a] + m1[i][a]) + m2[i][a]) - 0.0)),
                    [-(weight * 0.0); 3],
                    [-(weight * 0.0); 3],
                ];
                if waved {
                    gain(&mut w.turn[i][2], each(|a| c.oz * ((p[0][a] + p[1][a]) + p[2][a])));
                    gain(&mut w.turn[i][0], each(|a| c.ox * (p[1][a] - p[2][a])));
                }
                if whole {
                    w.pw[i] = p;
                } else {
                    w.pn[i] = p;
                }
            }
            // the seats' pushes on each other
            for s in &w.seats {
                let [_, b2, b3] = s.b[cloud];
                if s.b[cloud] == [0.0; 3] {
                    continue;
                }
                let of = |a: P3, b: P3| {
                    let (p, r) = (dot(a, s.d), dot(b, s.d));
                    let t = (b2 * dot(a, b)) - ((b3 * p) * r);
                    each(|c| (b2 * ((r * a[c]) + (p * b[c]))) + (t * s.d[c]))
                };
                let u = |i: usize| each(|a| m0[i][a] + m1[i][a]);
                let a = of(u(s.i), u(s.j));
                let b = of(m1[s.i], m1[s.j]);
                let g = each(|c| weight * (a[c] - b[c]));
                gain(&mut w.force[s.i][0], g);
                lose(&mut w.force[s.j][0], g);
            }
            if whole {
                w.bent = [m0, m1];
            }
        }
        eb
    }

    fn bend(&self, e: &Three, v: P3) -> P3 {
        let a = each(|k| self.al[k] * dot(v, e[k]));
        each(|c| ((a[0] * e[0][c]) + (a[1] * e[1][c])) + (a[2] * e[2][c]))
    }

    // --------------------------------------------------------------------------------------- part 7

    fn back(&self, w: &mut Work, c: &Words) {
        for i in 0..w.o.len() {
            let cols = self.pack(w, i, c.q);
            let mut push = [Vec::new(), Vec::new()];
            for (set, p) in [&w.pw, &w.pn].into_iter().enumerate() {
                push[set] = w.list[i].iter().flat_map(|&(j, _)| p[j]).collect::<Vec<P3>>();
                push[set].resize(cols.len(), [0.0; 3]);
            }
            let mut fj = vec![[0.0f64; 3]; cols.len()];
            for s in 0..3 {
                let x = w.x[i][s];
                let mut acc = [V::default(); 3];
                for k in (0..cols.len()).step_by(2) {
                    let one = |m: usize| {
                        let (y, q) = cols[k + m];
                        let d = sub(x, y);
                        let r2 = dot(d, d);
                        let n = near(&c.s, r2);
                        let of = |cloud: &Cut, mine: P3, theirs: P3| {
                            let v = each(|a| (q * mine[a]) - (c.q[s] * theirs[a]));
                            let on = r2 < cloud.r2;
                            let h1 = if on { n[1] - cloud.b1(r2) } else { 0.0 };
                            let h2 = if on { n[2] - cloud.b2(r2) } else { 0.0 };
                            let e = h2 * dot(v, d);
                            each(|a| (h1 * v[a]) - (e * d[a]))
                        };
                        let far = of(&c.rc, w.pw[i][s], push[0][k + m]);
                        let near = of(&c.r1, w.pn[i][s], push[1][k + m]);
                        match (c.whole, c.both) {
                            (true, true) => each(|a| far[a] + near[a]),
                            (true, false) => far,
                            _ => near,
                        }
                    };
                    let g = [one(0), one(1)];
                    for a in 0..3 {
                        acc[a] = acc[a] + V(g[0][a], g[1][a]);
                    }
                    for m in 0..2 {
                        lose(&mut fj[k + m], g[m]);
                    }
                }
                gain(&mut w.force[i][s], acc.map(V::sum));
            }
            for (k, &(j, _)) in w.list[i].iter().enumerate() {
                for s in 0..3 {
                    gain(&mut w.force[j][s], fj[(3 * k) + s]);
                }
            }
        }
    }

    // --------------------------------------------------------------------------------------- part 8

    fn push(&self, w: &mut Work, c: &Words) {
        if w.waves.rows.is_empty() {
            return;
        }
        let v = &w.waves;
        let (n, half) = (w.o.len(), v.slots / 2);
        let pairs = 3 * half;
        let of = |s: usize| lanes_of(&w.pw.iter().map(|p| p[s]).collect::<Vec<_>>(), half);
        let p = [of(0), of(1), of(2)].concat();
        let charge = |k: usize| V(c.q[k / half], if (2 * (k % half)) + 1 < n { c.q[k / half] } else { 0.0 });
        let m = &w.bent;
        let u = lanes_of(&(0..n).map(|i| each(|a| c.w[0] * (m[0][i][a] + m[1][i][a]))).collect::<Vec<_>>(), half);
        let less = lanes_of(&(0..n).map(|i| each(|a| -(c.w[0] * m[1][i][a]))).collect::<Vec<_>>(), half);
        let mut f = vec![[V::default(); 3]; pairs];
        for col in &v.cols {
            let sums = v.of_dipoles(col, &p);
            v.field(col, &sums, 0..pairs, |k, g| {
                for a in 0..3 {
                    f[k][a] = f[k][a] + (charge(k) * g[a]);
                }
            });
            let rows = &v.rows[col.from..col.to];
            let mut on = |sums: &[[f64; 4]], m: &[V3]| {
                v.on_dipoles(col, sums, m, |k, g| {
                    for a in 0..3 {
                        f[k][a] = f[k][a] + g[a];
                    }
                })
            };
            on(&rows.iter().map(|r| r.a[0]).collect::<Vec<_>>(), &p);
            let both = |r: &Row| -> [f64; 4] { std::array::from_fn(|k| r.a[1][k] + r.a[2][k]) };
            on(&rows.iter().map(both).collect::<Vec<_>>(), &u);
            on(&rows.iter().map(|r| r.a[2]).collect::<Vec<_>>(), &less);
        }
        let pz = p.iter().fold(V::default(), |s, p| s + p[2]).sum();
        let even = (FOUR_PI / v.vol) * pz;
        let slots = v.slots;
        for i in 0..n {
            for s in 0..3 {
                let g = f[((s * slots) + i) / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
                gain(&mut w.force[i][s], [g[0], g[1], g[2] - (even * c.q[s])]);
            }
        }
    }

    // --------------------------------------------------------------------------------------- part 9

    #[inline(always)]
    fn look(&self, r2: f64) -> (f64, f64) {
        if r2 >= CUT2 {
            return (0.0, 0.0);
        }
        let ih = (STEPS as f64) / CUT2;
        let x = r2 * ih;
        let i = x.trunc();
        let t = x - i;
        let ([a, da], [c, dc]) = (self.far[i as usize], self.far[i as usize + 1]);
        let p = ((3.0 * (c - a)) - (2.0 * da)) - dc;
        let w = ((2.0 * (a - c)) + da) + dc;
        let slope = da + (t * ((2.0 * p) + ((3.0 * t) * w)));
        (a + (t * (da + (t * (p + (t * w))))), slope * ih)
    }

    fn thirds(&self, w: &mut Work, wf: f64) -> f64 {
        /// A partner: its place, its line from `i`, the line's square, its look, one over the square.
        #[derive(Clone, Copy)]
        struct Leg {
            j: usize,
            u: P3,
            r2: f64,
            g: f64,
            d: f64,
            ir: f64,
        }
        let none = Leg { j: 0, u: [1e9; 3], r2: 3e18, g: 0.0, d: 0.0, ir: 0.0 };
        let mut all = 0.0f64;
        let mut at = 0;
        for i in 0..w.o.len() {
            let mut legs = Vec::new();
            while at < w.seats.len() && w.seats[at].i == i {
                let s = &w.seats[at];
                at += 1;
                if s.r2 < CUT2 {
                    let (g, d) = self.look(s.r2);
                    legs.push(Leg { j: s.j, u: s.d.map(|x| -x), r2: s.r2, g, d, ir: 1.0 / s.r2 });
                }
            }
            let n = legs.len();
            legs.push(none);
            let mut force = vec![[0.0f64; 3]; n + 1];
            let mut fi = [V::default(); 3];
            let mut ei = V::default();
            for a in 0..n {
                let mut fa = [V::default(); 3];
                for b in (a + 1..n).step_by(2) {
                    let one = |b: usize| {
                        let (p, q) = (&legs[a], &legs[b]);
                        let s = sub(q.u, p.u);
                        let e = dot(s, s);
                        let (gb, db) = self.look(e);
                        let ie = 1.0 / e;
                        let (aa, cc) = (p.r2, q.r2);
                        let (u, v, w) = ((aa + cc) - e, (aa + e) - cc, (e + cc) - aa);
                        let o = (u * v) * w;
                        let k3 = 0.375 * ((p.ir * ie) * q.ir);
                        let t = 1.0 + (k3 * o);
                        let ac = self.c9 * (p.g * q.g);
                        let g = ac * gb;
                        let k = g * k3;
                        let (vw, uw, uv) = (v * w, u * w, u * v);
                        let x = 2.0 * (((((self.c9 * p.d) * q.g) * gb) * t) + (k * (((vw + uw) - uv) - (o * p.ir))));
                        let y = 2.0 * (((ac * db) * t) + (k * (((uw - vw) + uv) - (o * ie))));
                        let z = 2.0 * (((((self.c9 * p.g) * q.d) * gb) * t) + (k * (((vw - uw) + uv) - (o * q.ir))));
                        let on_i = each(|c| (x * p.u[c]) + (z * q.u[c]));
                        let on_a = each(|c| (y * s[c]) - (x * p.u[c]));
                        let on_b = each(|c| (z * q.u[c]) + (y * s[c]));
                        (g * t, on_i, on_a, on_b)
                    };
                    let (l, m) = (one(b), one(b + 1));
                    ei = ei + V(l.0, m.0);
                    for c in 0..3 {
                        fi[c] = fi[c] + V(l.1[c], m.1[c]);
                        fa[c] = fa[c] + V(l.2[c], m.2[c]);
                    }
                    lose(&mut force[b], l.3);
                    lose(&mut force[b + 1], m.3);
                }
                gain(&mut force[a], fa.map(V::sum));
            }
            all = all + ei.sum();
            gain(&mut w.force[i][0], fi.map(|x| wf * x.sum()));
            for (l, f) in legs[..n].iter().zip(&force) {
                gain(&mut w.force[l.j][0], f.map(|x| wf * x));
            }
        }
        all
    }

    // -------------------------------------------------------------------------------------- part 10

    /// The pushes onto the sites, in kJ/mol/Å. Returns their sizes.
    fn spread(&self, w: &Work, c: &Words, out: &mut [P3]) -> f64 {
        let unit = self.p0 * self.p1;
        let mut size = 0.0f64;
        for i in 0..w.o.len() {
            let t: Three = std::array::from_fn(|a| {
                each(|b| {
                    let e = match (c.whole, c.both) {
                        (true, true) => (c.w[0] * w.fw[i][a][b]) + (c.w[1] * w.fnear[i][a][b]),
                        (true, false) => c.w[0] * w.fw[i][a][b],
                        _ => c.w[0] * w.fnear[i][a][b],
                    };
                    w.force[i][a][b] + (c.q[a] * e)
                })
            });
            let ([gx, gy, gz], [x, _, z]) = (w.turn[i], w.e[i]);
            let (a, b) = (cross(gy, z), cross(x, gy));
            let x = each(|k| gx[k] + a[k]);
            let z = each(|k| gz[k] + b[k]);
            let a = &w.atom[i];
            let on = [
                each(|k| (a[0][k] + ((2.0 * c.kz) * z[k])) + (c.v * t[0][k])),
                each(|k| (a[1][k] - ((c.kz * z[k]) + (c.kx * x[k]))) + ((self.w0 * t[0][k]) + t[1][k])),
                each(|k| (a[2][k] - ((c.kz * z[k]) - (c.kx * x[k]))) + ((self.w0 * t[0][k]) + t[2][k])),
            ];
            for (s, f) in on.into_iter().enumerate() {
                let f = f.map(|x| x * unit);
                out[(3 * i) + s] = f;
                size = size + ((f[0].abs() + f[1].abs()) + f[2].abs());
            }
        }
        size
    }
}
/// The seats' slots of a list of molecules' lines, in lanes; what stands past the list is 0.0.
fn lanes_of(m: &[P3], half: usize) -> Vec<V3> {
    let at = |i: usize| if i < m.len() { m[i] } else { [0.0; 3] };
    (0..half).map(|p| std::array::from_fn(|c| V(at(2 * p)[c], at((2 * p) + 1)[c]))).collect()
}

impl Waves {
    /// A column's phase on lane pair `p`: `cc` and `ss`.
    #[inline(always)]
    fn phase(&self, col: &Column, p: usize) -> (V, V) {
        let (cx, sx) = self.ph[0][p][col.l];
        let (cy, sy) = self.ph[1][p][col.u];
        let sy = if col.turned { -sy } else { sy };
        ((cx * cy) - (sx * sy), (sx * cy) + (cx * sy))
    }

    /// The four sums of the charges, a row each.
    fn charges(&self, col: &Column, pairs: usize, q: &impl Fn(usize) -> V) -> Vec<[f64; 4]> {
        let rows = &self.rows[col.from..col.to];
        let mut s = vec![[V::default(); 4]; rows.len()];
        for p in 0..pairs {
            let (cc, ss) = self.phase(col, p);
            let (a, b) = (q(p) * cc, q(p) * ss);
            for (r, s) in rows.iter().zip(&mut s) {
                let (cz, sz) = self.ph[2][p][r.v];
                *s = [s[0] + (a * cz), s[1] + (b * sz), s[2] + (b * cz), s[3] + (a * sz)];
            }
        }
        s.iter().map(|s| s.map(V::sum)).collect()
    }

    /// The four sums of the dipoles `m`, which stand on the first slots.
    fn of_dipoles(&self, col: &Column, m: &[V3]) -> Vec<[f64; 4]> {
        let rows = &self.rows[col.from..col.to];
        let mut s = vec![[V::default(); 8]; rows.len()];
        for (p, m) in m.iter().enumerate() {
            let (cc, ss) = self.phase(col, p);
            let t = (V::of(col.kx) * m[0]) + (V::of(col.ky) * m[1]);
            let (p1, p2, p3, p4) = (t * cc, t * ss, m[2] * cc, m[2] * ss);
            for (r, s) in rows.iter().zip(&mut s) {
                let (cz, sz) = self.ph[2][p][r.v];
                let x = [p2 * cz, p3 * sz, p1 * sz, p4 * cz, p1 * cz, p4 * sz, p2 * sz, p3 * cz];
                for k in 0..8 {
                    s[k] = s[k] + x[k];
                }
            }
        }
        s.iter()
            .zip(rows)
            .map(|(s, r)| {
                let b = s.map(V::sum);
                let z = r.kz;
                [-(b[0] + (z * b[1])), b[2] + (z * b[3]), b[4] - (z * b[5]), (z * b[7]) - b[6]]
            })
            .collect()
    }

    /// The field of four sums at the lane pairs `at`, handed to `take`.
    fn field(&self, col: &Column, sums: &[[f64; 4]], at: std::ops::Range<usize>, mut take: impl FnMut(usize, V3)) {
        let rows = &self.rows[col.from..col.to];
        for p in at {
            let (cc, ss) = self.phase(col, p);
            let mut s = [V::default(); 4];
            for (r, a) in rows.iter().zip(sums) {
                let (cz, sz) = self.ph[2][p][r.v];
                let g = 2.0 * r.g;
                let gz = g * r.kz;
                let v = |x: f64| V::of(x);
                s[0] = s[0] + ((cz * v(g * a[0])) + (sz * v(g * a[3])));
                s[1] = s[1] + ((cz * v(g * a[2])) + (sz * v(g * a[1])));
                s[2] = s[2] + ((sz * v(gz * a[2])) - (cz * v(gz * a[1])));
                s[3] = s[3] + ((sz * v(gz * a[0])) - (cz * v(gz * a[3])));
            }
            let h = (ss * s[0]) - (cc * s[1]);
            take(p, [V::of(col.kx) * h, V::of(col.ky) * h, (ss * s[2]) + (cc * s[3])]);
        }
    }

    /// The push of four sums on the dipoles `m`.
    fn on_dipoles(&self, col: &Column, sums: &[[f64; 4]], m: &[V3], mut take: impl FnMut(usize, V3)) {
        let rows = &self.rows[col.from..col.to];
        for (p, m) in m.iter().enumerate() {
            let (cc, ss) = self.phase(col, p);
            let t = (V::of(col.kx) * m[0]) + (V::of(col.ky) * m[1]);
            let mut s = [V::default(); 6];
            for (r, a) in rows.iter().zip(sums) {
                let (cz, sz) = self.ph[2][p][r.v];
                let g = 2.0 * r.g;
                let gz = g * r.kz;
                let gg = gz * r.kz;
                let v = |x: f64| V::of(x);
                s[0] = s[0] + ((cz * v(g * a[0])) + (sz * v(g * a[3])));
                s[1] = s[1] + ((cz * v(g * a[2])) + (sz * v(g * a[1])));
                s[2] = s[2] + ((sz * v(gz * a[2])) - (cz * v(gz * a[1])));
                s[3] = s[3] + ((sz * v(gz * a[0])) - (cz * v(gz * a[3])));
                s[4] = s[4] + ((cz * v(gg * a[0])) + (sz * v(gg * a[3])));
                s[5] = s[5] + ((cz * v(gg * a[2])) + (sz * v(gg * a[1])));
            }
            let h = (cc * s[0]) + (ss * s[1]);
            let k = (cc * s[2]) - (ss * s[3]);
            let e = (t * h) + (m[2] * k);
            take(p, [V::of(col.kx) * e, V::of(col.ky) * e, (t * k) + (m[2] * ((cc * s[4]) + (ss * s[5])))]);
        }
    }
}

/// `T m` over the seats' pairs of one cloud (part 6).
fn tensor(seats: &[Seats], cloud: usize, m: &[P3]) -> Vec<P3> {
    let mut g = vec![[0.0f64; 3]; m.len()];
    for s in seats {
        let [b1, b2, _] = s.b[cloud];
        if s.b[cloud] == [0.0; 3] {
            continue;
        }
        let (a, b) = (m[s.i], m[s.j]);
        let (e, h) = (b2 * dot(b, s.d), b2 * dot(a, s.d));
        gain(&mut g[s.i], each(|c| (e * s.d[c]) - (b1 * b[c])));
        gain(&mut g[s.j], each(|c| (h * s.d[c]) - (b1 * a[c])));
    }
    g
}

// ------------------------------------------------------------------------------------------- the Mirror

/// Law 7 on the Mirror: its words where it stands, and what the last pass left of `$SW5`.
#[derive(Clone, Debug, Default)]
pub struct Fine {
    pub law: Option<Box<Law>>,
    /// The pairs under 14 bohr and those under 10 of the last pass; the last whole pass's near third, hartree.
    pub counts: [i32; 2],
    pub near: f64,
}

impl Mirror {
    /// The rest of the pass (part 7), after the sheets: its energy and its sizes; the forces onto F5.
    pub(super) fn fine_pass(&mut self, wn: f64, wf: f64) -> (f64, f64) {
        let Some(law) = self.fine.law.as_deref() else { return (0.0, 0.0) };
        if wn == 0.0 && wf == 0.0 {
            return (0.0, 0.0);
        }
        let column = self.scene5 == bench::SCENE_COLUMN;
        let s = Scene { r5: &self.r5, n: self.n5, side: self.side5, ext: self.ext5, column };
        let (mut r, counts) = law.run(&s, wn, wf);
        for (f, g) in self.f5.iter_mut().zip(std::mem::take(&mut r.f)) {
            gain(f, g);
        }
        let (pot, sizes) = (r.pot, r.sizes);
        self.fine.counts = counts;
        if wf == 0.0 {
            (r.e, r.pot) = (self.whole.read.e, self.whole.read.pot);
        } else {
            self.fine.near = r.e[0];
        }
        if r.high == 0.0 {
            (r.high, r.side) = (self.whole.read.high, self.whole.read.side);
        }
        self.whole.read = r;
        (pot, sizes)
    }
}

// ------------------------------------------------------------------------------------------- the module (part 6)

/// This tier's module: S5u's, the record of numbers and the law's words.
#[derive(Clone)]
pub struct Module {
    pub u: whole5::Module,
    /// `$SNUM5` and `$SW5`.
    pub numbers: Vec<u8>,
    pub words: Vec<u8>,
    /// What each of the two light nuclei weighs where record 7 declares it (`briefs/HEAVY.md`, B3): `None` leaves
    /// record 1's hydrogens, and `Some(2.0)` is `src_s5s_heavy/9l_law7.wat`'s deuterium.
    pub light: Option<f64>,
}

/// The digest of a record's numbers.
pub fn digest(rec: &[u8]) -> u64 {
    fnv_bytes(&rec[..AT_FNV])
}
/// `$s_seal()`: the digest written at its place.
pub fn seal(rec: &mut [u8]) {
    let h = digest(rec);
    rec[AT_FNV..RECORD].copy_from_slice(&h.to_le_bytes());
}

impl Module {
    /// A fresh instance: S5u's, with `numbers` in the place of `9n_numbers5.wat`'s data.
    pub fn new(u: whole5::Module, numbers: &[u8]) -> Module {
        let mut numbers = numbers.to_vec();
        numbers.resize(RECORD, 0);
        Module { u, numbers, words: vec![0; 1024], light: None }
    }

    /// Law 7 stands.
    pub fn seven(&self) -> bool {
        self.u.m.l_now() == SEVEN
    }

    fn refuse(&mut self, code: i32) -> i32 {
        let n = get_i32(&self.words, 0) + 1;
        put_i32(&mut self.words, 0, n);
        put_i32(&mut self.words, 4, code);
        -1
    }

    /// A call of an earlier tier's. What the pass leaves in `$WU5` and `$SW5` is laid after it.
    pub fn call<R>(&mut self, go: impl FnOnce(&mut Mirror) -> R) -> R {
        if !self.seven() {
            self.u.m.fine.law = None;
            return self.u.call(go);
        }
        let ret = go(&mut self.u.m);
        let r = &self.u.m.whole.read;
        let b = &mut self.u.f.words;
        for (at, x) in [(20, r.waves), (24, r.seats), (28, r.close)] {
            put_i32(b, at, x);
        }
        let [near, bent, far, charges] = r.e;
        for (k, x) in [near, bent, far, charges, r.high, r.side, r.pot, r.sizes].into_iter().enumerate() {
            put_f64(b, 160 + (8 * k), x);
        }
        let fine = &self.u.m.fine;
        put_i32(&mut self.words, 20, fine.counts[0]);
        put_i32(&mut self.words, 24, fine.counts[1]);
        put_f64(&mut self.words, 32, fine.near);
        ret
    }

    /// `s_law(k, off, fnv) -> i32` (part 6).
    pub fn s_law(&mut self, k: i32, off: i32, fnv: u64) -> i32 {
        if k != SEVEN {
            let ret = self.u.u_law(k, off, fnv);
            if ret == 0 {
                self.u.m.fine.law = None;
            }
            return ret;
        }
        if off & !MASK7 != 0 {
            return self.refuse(7);
        }
        if self.u.m.n5 != 0 {
            return self.refuse(1);
        }
        if get_i32(&self.numbers, 0) == 0 {
            return self.refuse(5);
        }
        let h = digest(&self.numbers);
        if h != fnv || h.to_le_bytes()[..] != self.numbers[AT_FNV..RECORD] {
            return self.refuse(13);
        }
        self.record7();
        let (m, words) = (&mut self.u.m, &mut self.u.f.words);
        let bytes = m.laws.bank[REC7..LBANK8_BYTES].to_vec();
        let count = get_i32(&m.laws.bank, 0);
        put_i32(&mut m.laws.bank, 0, 8);
        let ret = m.l_law(SEVEN, off & 127, fnv_bytes(&bytes));
        put_i32(&mut m.laws.bank, 0, count);
        if ret != 0 {
            return -1;
        }
        m.laws.off = off;
        m.cross.argmin = 0;
        let r = Record::read(&bytes);
        let (l, cut) = (r.unit_l, get_f64(&bytes, seat5::REC_CUT));
        let at = TERM5_OFF + (64 * poly5::POLY_ROW);
        let p = [r.unit_e, 1.0 / l, RATE, 1.0, (cut - BAND) * l, cut * l];
        sum5::put_row(&mut m.const5[at..at + 64], poly5::POLY, r.fseam, p);
        m.sum.row.fill(0);
        m.joined.row.fill(0);
        let c6 = get_f64(&bytes, seat5::REC_C6);
        if off & seat5::COL_PULL == 0 && c6 != 0.0 {
            let ll = l * l;
            let p = [(r.unit_e * c6) * ((ll * ll) * ll), 0.0, 0.0, 0.0, seat5::PULL_ON * l, seat5::PULL_CUT * l];
            sum5::put_row(&mut m.joined.row[..64], seat5::PULL, r.fseam, p);
            m.joined.tab = seat5::table(p);
        }
        let head = |at: usize| get_f64(&self.numbers, at);
        put_i32(words, 12, 1);
        put_i32(words, 16, off);
        let list = [
            (32, RC),
            (40, R1),
            (48, KMAX),
            (56, head(88)),
            (64, head(96)),
            (72, head(104)),
            (80, r.q1),
            (88, seat5::weight(head(64), r.oh, r.cosh)),
            (96, r.oh),
            (104, r.sinh),
            (112, r.cosh),
            (120, head(16)),
            (128, head(24)),
            (136, head(32)),
            (144, r.unit_e),
            (152, 1.0 / r.unit_l),
        ];
        for (o, x) in list {
            put_f64(words, o, x);
        }
        put_i32(&mut self.words, 16, off);
        self.reform();
        0
    }

    /// Record 7 (part 6), from record 1 and the head.
    fn record7(&mut self) {
        let light = self.light;
        let head = |at: usize| get_f64(&self.numbers, at);
        let b = &mut self.u.m.laws.bank;
        b.resize(b.len().max(LBANK8_BYTES), 0);
        b.copy_within(law::LBANK_HEAD + LREC_BYTES..law::LBANK_HEAD + (2 * LREC_BYTES), REC7);
        put_i32(b, REC7, SEVEN);
        put_i32(b, REC7 + 4, COLS7);
        let (q, arm, cosine, d) = (head(8), head(40), head(56), head(64));
        let al = ((head(16) + head(24)) + head(32)) / 3.0;
        let mu = (2.0 * q) * ((arm * cosine) - d);
        let words = [
            (80, -(2.0 * q)),
            (88, q),
            (120, arm),
            (128, head(48)),
            (136, cosine),
            (224, 0.0),
            (256, 0.0),
            (seat5::REC_D, d),
            (seat5::REC_C6, head(72) - (((2.0 * al) * mu) * mu)),
            (seat5::REC_CUT, head(80)),
            (fit5u::REC_RS, head(88)),
            (fit5u::REC_B, head(96)),
        ];
        for (o, x) in words {
            put_f64(b, REC7 + o, x);
        }
        // the heavy fork: sites 1 and 2 name no nucleus, and their declared masses stand
        if let Some(m) = light {
            for site in [1, 2] {
                put_i32(b, REC7 + 8 + (8 * site), 0);
                put_i32(b, REC7 + 12 + (8 * site), 0);
                put_f64(b, REC7 + 96 + (8 * site), m);
            }
        }
    }

    /// The pass's words from `$WU5` and `$SNUM5`: of `s_law`, and where a gate laid a word of `$WU5`.
    pub fn reform(&mut self) {
        if !self.seven() {
            self.u.reform();
            return;
        }
        let words = &self.u.f.words;
        let off = get_i32(words, 16);
        let form = Form::laid(words, &vec![0; 8 * whole5::SQUARES]);
        let read = |at: usize| -> Vec<f64> { (0..SQUARES).map(|k| get_f64(&self.numbers, at + (8 * k))).collect() };
        let (c, d) = (read(AT_C), read(AT_D));
        let own = if off & COL_OWN == 0 { c.iter().zip(&d).map(|(c, d)| c - d).collect() } else { c.clone() };
        let pair = Pair::laid(&self.numbers, off);
        self.u.m.whole.form = Some(Box::new(form.clone()));
        self.u.m.fine.law = Some(Box::new(Law { form, c, own, pair }));
    }

    /// `m_set_frame` and `m_use_alloc` under laws 6 and 7: refused with code 12 of `$WU5`, and nothing else moves.
    pub fn framed(&mut self) -> bool {
        if self.seven() {
            let n = get_i32(&self.u.f.words, 0) + 1;
            put_i32(&mut self.u.f.words, 0, n);
            put_i32(&mut self.u.f.words, 4, 12);
            return true;
        }
        self.u.framed()
    }

    /// `s_number(i) -> f64`: word `i` of the record; 0.0 and code 6 past them.
    pub fn s_number(&mut self, i: i32) -> f64 {
        if !(0..WORDS).contains(&i) {
            self.refuse(6);
            return 0.0;
        }
        get_f64(&self.numbers, 8 * i as usize)
    }
    /// `s_hash() -> i64`: the numbers' digest, formed again.
    pub fn s_hash(&self) -> u64 {
        digest(&self.numbers)
    }
    pub fn s_refused(&self) -> i32 {
        get_i32(&self.words, 0)
    }
    pub fn s_reason(&self) -> i32 {
        get_i32(&self.words, 4)
    }
    /// `s_energy(0) -> f64`: the last whole pass's near third, hartree; 0.0 for another `k`.
    pub fn s_energy(&self, k: i32) -> f64 {
        if k == 0 {
            get_f64(&self.words, 32)
        } else {
            0.0
        }
    }
}

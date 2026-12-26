//! What a third water adds (`engine/kernel/briefs/THIRD.md`, brief 16, B4, B5 and B7): the term, its places in
//! memory, the row that lays it and the calls `z_*` on the Mirror. `fit5z` forms its 57 numbers.
//!
//! A child of `water5`, as the contact's function is. `src_s5z/9s_sum5.wat` is this file typed by hand, operation for
//! operation, and `src_s5j/9s_sum5.wat` is typed from it with the seat of the negative charge (`seat5.rs`, 6). All of
//! it is in bohr and hartree. A [`Two`] is one v128, lane 0 first.
//!
//! **What a molecule gathers.** A pair gives molecule `i` the 18 numbers `φ_ij` and molecule `j` the 18 numbers
//! `φ_ji`, each in the gatherer's own frame. The two stand side by side: lane 0 is `i`'s, lane 1 is `j`'s.
//!
//! | number | what it is |
//! |---|---|
//! | 0, 1, 2 | its hydrogens' contacts with the other's oxygen, given: the sums of `s`, `s c`, `s p` |
//! | 3, 4, 5 | the other's hydrogens' contacts with its oxygen, taken: the same three |
//! | 6 | `e^(-b (R - 5))` of the two oxygens under the switch from 8 to 10; the same in both lanes |
//! | 7 | the field of the other's charges at its oxygen, along its z |
//! | 8, 9, 10 | given: the first arm's `s`, `s c`, `s p` less the second's |
//! | 11 | taken: the sum of `s n_x` |
//! | 12 | the field along its x |
//! | 13, 14 | the sums of `s n_y`, taken and given |
//! | 15 | the field along its y |
//! | 16 | taken: the sum of `(s n_x) n_y` |
//! | 17 | given: the first arm's `s n_y` less the second's |
//!
//! `n` is the unit line of the contact, away from the gatherer's oxygen or hydrogen. Numbers 0 to 7 are even, 8 to 12
//! odd across the arms, 13 to 15 odd out of the plane, 16 and 17 odd in both. The matrix `C` joins no two kinds.
//!
//! **The term.** `E = Σ_i ½ Φ_iᵀ C Φ_i - Σ_pairs ½ (φ_ijᵀ C φ_ij + φ_jiᵀ C φ_ji)`, `Φ_i` the sum of its `φ_ij`.
//!
//! **`$ZW5`**, 64 bytes: `refusals` i32 @0, `why` @4, `fitted` @8, `n` @12, the triples of the last fit; the term's
//! energy in the last pass that had it f64 @16 (kJ/mol); the pairs that pass kept i32 @24, those with a contact @28.
//!
//! **`$ZROW5`**, 64 bytes at `$ZW5` + 64, a row in TERM5's form: `kind` i32 @0, 8 where the term stands; `ta` and
//! `tb` 7; the record's `fseam` @12; `p0` f64 @16 the unit of energy (kJ/mol), `p1` one over the unit of length
//! (1/Å), `p2` the rate `a` and `p3` the rate `b` (one over bohr), `p4` and `p5` the field's switch, its start and
//! its cut (Å).
//!
//! **`$ZTAB5`**, 880 bytes, the table the term reads: `n` i32 @0; f64 the rate `a` @8, `b` @16, the hydrogen's charge
//! `q` @24, `kx` @32, `kz` @40, `ka` @48; the seat's weight @56 (`seat5.rs`, 6), 0.0 in S5z. From @64 the matrix, 102
//! f64, every block full, row after row: 8 by 8, 5 by 5, 3 by 3, 2 by 2. A molecule's lines are `X = kx (H1 - H2)`,
//! `Z = kz ((H1 + H2) - (O + O))`,
//! `Y = Z x X`, and an arm is `ka (H - O)`: with the law's shape each has length 1.
//!
//! **`$ZMOL5`**, 576 bytes a molecule, 72 f64:
//!
//! | word | holds |
//! |---|---|
//! | 0 to 8 | the places of O, H1, H2 (bohr) |
//! | 9 to 17 | `X`, `Y`, `Z` |
//! | 18 to 26 | the slope of the term on the nine places |
//! | 27 to 35 | its slope on `X`, `Y`, `Z` |
//! | 36 to 53 | `Φ` |
//! | 54 to 71 | `C Φ` |
//!
//! **`$ZDIF5`**, 144 bytes a molecule: under a frame, the numbers of its Out pairs less those of its In pairs.
//!
//! **`$ZPAIR5`**, 112 bytes a kept pair ([`Kept`]): `i` i32 @0, `j` @4; the shift's x and y f64 @8 and @16 (bohr);
//! the field's switch @24; its slope over `R` @32; number 6 @40 and its slope over `R` @48; one over the distances of
//! the field's charges, three Two from @56; the pair's near record i32 @104, -1 for a pair without a contact; flags
//! @108, bit 0 where `i` gives a contact, bit 1 where `j` does, bit 2 an In pair, bit 3 an Out pair.
//!
//! **`$ZNEAR5`**, 192 bytes a pair with a contact, 24 f64: the contacts `i` gives from word 0 and those `j` gives
//! from word 12, six Two each, lane 0 the first arm: the unit line `u` from the taker's oxygen to the hydrogen
//! (three), one over its length, `s` and its slope. A donation that no flag names holds nothing. The cosines and the
//! 18 numbers are formed again where they are read: the record is the exponentials' and the roots', and a longer one
//! costs more to carry than its numbers cost to form.
//!
//! **A pair without a contact** has four numbers, 6, 7, 12 and 15, and past 10 bohr its number 6 is 0. Only their
//! weights are read, so a pair of this kind takes nine products of the matrix for 102.
//!
//! **The run.** The pass lists the pairs of three-site molecules with their oxygens inside the cut, in its own order.
//! [`Work::run`] then goes: the molecules' lines; the pairs' numbers and their sums; `C Φ` and the energy; the pairs
//! again, each neighbour's own part off and the slopes; the lines' slopes turned onto the sites. An Out pair joins no
//! sum and takes no force. What the In and the Out pairs change goes to the ledger with the pass's own.
//!
//! **The refusals.** `z_fit` reads its codes in the order 1, 5, 3, 2, 4.
//!
//! | code | call | the case |
//! |---|---|---|
//! | 1 | `z_fit` | a scene is live |
//! | 2 | `z_fit` | the FNV-1a 64 over the head and the `n` rows is not the one named |
//! | 3 | `z_fit` | `n` is under 58 or over 1,024 |
//! | 4 | `z_fit` | a factor has a pivot that is not over 0, or no place of the grid has an error that is a number |
//! | 5 | `z_fit` | `y_fit` has not run, so there is no record 3 |
//! | 6 | a reading | it is out of its range, or no fit stands |
//! | 7 | `z_law` | a mask for law 4 past nine bits |
//! | 8 | `z_lay` | the law's rows or the type's fail a rule |
//!
//! Law 5's module reads the triples' and their rows from the wide head, and has codes 9 and 10 (`seat5.rs`, 14).

use super::fit5z::{self, Work as Fit};
use super::law::{self, Record, DIMER_HALF, DIMER_SIDE, LREC_BYTES};
use super::poly5::{self, BAND, COL_POLY, CUT, LBANK4_BYTES, POLY, POLY_ROW, REC3};
use super::*;
use std::ops::{Add, Div, Mul, Neg, Sub};

/// The term's kind, and the bit of `z_law`'s mask that leaves it out.
pub const SUM: i32 = 8;
pub const COL_SUM: i32 = 256;
/// The scene of three molecules that `z_lay` lays.
pub const SCENE_TRIPLE: i32 = 9;
/// The numbers a molecule gathers; the four kinds, their places, their sizes and their blocks in the matrix.
pub const PHI: usize = 18;
pub const OFF: [usize; 4] = [0, 8, 13, 16];
pub const LEN: [usize; 4] = [8, 5, 3, 2];
pub const AT: [usize; 4] = [0, 64, 89, 98];
pub const MATRIX: usize = 102;
/// The starts of the three switches and their cuts (bohr); each band is 2.
pub const CONTACT_ON: f64 = 6.0;
pub const CONTACT_CUT: f64 = 8.0;
pub const NEAR_ON: f64 = 8.0;
pub const NEAR_CUT: f64 = 10.0;
pub const FIELD_ON: f64 = 12.0;
pub const FIELD_CUT: f64 = 14.0;
/// The rate of number 6 (one over bohr) and the length its exponent starts at (bohr).
pub const RATE_B: f64 = 1.4;
pub const B_FROM: f64 = 5.0;
/// The floor under a length (bohr), the engine's 1e-9.
const LEAST: f64 = 1.0e-9;

/// The tier's regions (B1) and the module's pages.
pub const ZW5_BASE: u32 = 0x56B_0000;
pub const ZROW5_BASE: u32 = 0x56B_0040;
pub const ZTAB5_BASE: u32 = 0x56B_0100;
pub const ZCON5_BASE: u32 = 0x56B_0800;
pub const ZSCR5_BASE: u32 = 0x56B_0C00;
pub const ZMAP5_BASE: u32 = 0x56B_1000;
pub const ZWORK5_BASE: u32 = 0x570_0000;
pub const ZMOL5_BASE: u32 = 0x57B_0000;
pub const ZDIF5_BASE: u32 = 0x588_0000;
pub const ZPAIR5_BASE: u32 = 0x58C_0000;
pub const ZNEAR5_BASE: u32 = 0x5EF_0000;
pub const PAGES: u32 = 1587;
pub const ROW_BYTES: usize = 64;
pub const TAB_BYTES: usize = 64 + 8 * MATRIX;
pub const CON_BYTES: usize = 1024;
pub const MAP_BYTES: usize = fit5z::HEAD + fit5z::ROWS * fit5z::ROW;
/// The most pairs, and pairs with a contact, a pass keeps, 40 and 16 a molecule of the most. Past either it stops at
/// `unreachable`, and the referee panics.
pub const PAIRS_MAX: usize = 40 * 1440;
pub const NEAR_MAX: usize = 16 * 1440;
/// Record 4's place in the bank, the bank's bytes with it, and its columns.
pub const REC4: usize = REC3 + LREC_BYTES;
pub const LBANK5_BYTES: usize = REC4 + LREC_BYTES;
pub const COLS4: i32 = poly5::COLS3 | COL_SUM;

// The words of `$ZMOL5`'s record and of a near record.
pub const MOL: usize = 72;
const X: usize = 9;
const Y: usize = 12;
const Z: usize = 15;
const G: usize = 18;
const T: usize = 27;
const PH: usize = 36;
const CP: usize = 54;
pub const NEAR: usize = 24;
const GIVEN: usize = 12;

// ------------------------------------------------------------------------------------------- two lanes

/// Two f64 side by side, a v128. Every operation is lane by lane.
#[derive(Clone, Copy, Debug, Default)]
pub struct Two(pub f64, pub f64);
impl Add for Two {
    type Output = Two;
    #[inline(always)]
    fn add(self, b: Two) -> Two {
        Two(self.0 + b.0, self.1 + b.1)
    }
}
impl Sub for Two {
    type Output = Two;
    #[inline(always)]
    fn sub(self, b: Two) -> Two {
        Two(self.0 - b.0, self.1 - b.1)
    }
}
impl Mul for Two {
    type Output = Two;
    #[inline(always)]
    fn mul(self, b: Two) -> Two {
        Two(self.0 * b.0, self.1 * b.1)
    }
}
impl Div for Two {
    type Output = Two;
    #[inline(always)]
    fn div(self, b: Two) -> Two {
        Two(self.0 / b.0, self.1 / b.1)
    }
}
impl Neg for Two {
    type Output = Two;
    #[inline(always)]
    fn neg(self) -> Two {
        Two(-self.0, -self.1)
    }
}
impl Two {
    #[inline(always)]
    fn splat(x: f64) -> Two {
        Two(x, x)
    }
    #[inline(always)]
    fn root(self) -> Two {
        Two(self.0.sqrt(), self.1.sqrt())
    }
    #[inline(always)]
    fn size(self) -> Two {
        Two(self.0.abs(), self.1.abs())
    }
    /// The lanes exchanged.
    #[inline(always)]
    fn turned(self) -> Two {
        Two(self.1, self.0)
    }
    /// `(x of lane 0 + x of lane 1, x of lane 0 - x of lane 1)`.
    #[inline(always)]
    fn both(self) -> Two {
        Two(self.0 + self.1, self.0 - self.1)
    }
    /// `f64x2.pmax(lo, self)` and `f64x2.pmin(hi, self)`: a NaN gives the bound.
    #[inline(always)]
    fn over(self, lo: f64) -> Two {
        Two(if lo < self.0 { self.0 } else { lo }, if lo < self.1 { self.1 } else { lo })
    }
    #[inline(always)]
    fn under(self, hi: f64) -> Two {
        Two(if self.0 < hi { self.0 } else { hi }, if self.1 < hi { self.1 } else { hi })
    }
    #[inline(always)]
    fn at(self, lane: usize) -> f64 {
        if lane == 0 {
            self.0
        } else {
            self.1
        }
    }
}

/// `((a0 b0) + (a1 b1)) + (a2 b2)`.
#[inline(always)]
fn dot2(a: &[Two; 3], b: &[Two; 3]) -> Two {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}

/// A switch from `on` to `on + 2` at `r`, and its slope in one over bohr. At its start and under it is 1 and 0; at
/// its cut and past it both are exactly 0.
#[inline(always)]
fn switch2(r: Two, on: Two) -> (Two, Two) {
    let one = Two::splat(1.0);
    let t = ((r - on) * Two::splat(0.5)).over(0.0).under(1.0);
    let u = t * t;
    let w = one - t;
    let s = one - ((u * t) * ((Two::splat(10.0) - (Two::splat(15.0) * t)) + (Two::splat(6.0) * u)));
    (s, (Two::splat(-15.0) * u) * (w * w))
}

// ------------------------------------------------------------------------------------------- the term

/// What the term reads along a run: `$ZTAB5`'s words, the row's six, the exponential.
#[derive(Clone, Debug)]
pub struct Served {
    pub a: f64,
    pub b: f64,
    pub q: f64,
    pub kx: f64,
    pub kz: f64,
    pub ka: f64,
    /// A hydrogen's weight in the seat of the negative charge (`seat5.rs`, 3), 0.0 where the oxygen holds it.
    pub w: f64,
    pub c: [f64; MATRIX],
    pub p: [f64; 6],
    pub exp: fn(f64) -> f64,
}

impl Served {
    pub fn new(tab: &[u8], p: [f64; 6], exp: fn(f64) -> f64) -> Served {
        let w = |k: usize| get_f64(tab, 8 * k);
        let c = std::array::from_fn(|k| get_f64(tab, 64 + (8 * k)));
        Served { a: w(1), b: w(2), q: w(3), kx: w(4), kz: w(5), ka: w(6), w: w(7), c, p, exp }
    }
}

/// A pair the pass keeps, 112 bytes.
#[derive(Clone, Copy, Debug, Default)]
#[repr(C)]
pub struct Kept {
    pub i: i32,
    pub j: i32,
    pub shx: f64,
    pub shy: f64,
    pub s: f64,
    pub ds: f64,
    pub e6: f64,
    pub d6: f64,
    pub ir: [Two; 3],
    pub near: i32,
    pub flags: i32,
}
const GIVES_I: i32 = 1;
const IN: i32 = 4;
const OUT: i32 = 8;

/// The field of a pair, lane 0 of `j`'s charges at `i`'s oxygen and lane 1 of `i`'s at `j`'s: for each charge its
/// line to that oxygen, one over the square of its length, its charge over the cube, and the field's sum.
struct Field {
    d: [[Two; 3]; 3],
    i2: [Two; 3],
    f: [Two; 3],
    e: [Two; 3],
}

/// A molecule's nine places and lines, and its seat (bohr).
pub(super) type Seated<'a> = (&'a [f64], &'a [f64]);

/// The seat of a molecule's record, `S = ((v O) + (w H1)) + (w H2)` (bohr).
#[inline(always)]
pub(super) fn seat_of(t: &Served, m: &[f64]) -> [f64; 3] {
    super::seat5::seat(&[[m[0], m[1], m[2]], [m[3], m[4], m[5]], [m[6], m[7], m[8]]], t.w)
}

/// The line from `j`'s oxygen to `i`'s, less the shift, and its other lane.
#[inline(always)]
fn from_oxygen(mi: &[f64], mj: &[f64], sh: [f64; 2]) -> [Two; 3] {
    [
        (Two(mi[0], mj[0]) - Two(mj[0], mi[0])) - Two(sh[0], -sh[0]),
        (Two(mi[1], mj[1]) - Two(mj[1], mi[1])) - Two(sh[1], -sh[1]),
        Two(mi[2], mj[2]) - Two(mj[2], mi[2]),
    ]
}

/// The line from charge `k` of the other molecule to a molecule's oxygen, both lanes. Charge 0 stands at the seat.
#[inline(always)]
fn from_charge((mi, si): Seated, (mj, sj): Seated, sh: [f64; 2], k: usize) -> [Two; 3] {
    if k == 0 {
        return [
            (Two(mi[0], mj[0]) - Two(sj[0], si[0])) - Two(sh[0], -sh[0]),
            (Two(mi[1], mj[1]) - Two(sj[1], si[1])) - Two(sh[1], -sh[1]),
            Two(mi[2], mj[2]) - Two(sj[2], si[2]),
        ];
    }
    [
        (Two(mi[0], mj[0]) - Two(mj[3 * k], mi[3 * k])) - Two(sh[0], -sh[0]),
        (Two(mi[1], mj[1]) - Two(mj[(3 * k) + 1], mi[(3 * k) + 1])) - Two(sh[1], -sh[1]),
        Two(mi[2], mj[2]) - Two(mj[(3 * k) + 2], mi[(3 * k) + 2]),
    ]
}

/// The roots of a pair, formed once and kept: the two oxygens' distance and one over it, and one over the length of
/// each line of [`from_charge`], a length under 1e-9 read as 1e-9.
#[inline(always)]
fn roots(i: Seated, j: Seated, sh: [f64; 2]) -> (f64, f64, [Two; 3]) {
    let mut ir = [Two::default(); 3];
    for k in 0..3 {
        let d = from_charge(i, j, sh, k);
        ir[k] = Two::splat(1.0) / dot2(&d, &d).root().over(LEAST);
    }
    let d = from_oxygen(i.0, j.0, sh);
    let r = dot2(&d, &d).root().over(LEAST).0;
    (r, 1.0 / r, ir)
}

/// `$z_field(mi, mj, k)`: the field from the lines and the roots kept.
#[inline(always)]
fn field(t: &Served, i: Seated, j: Seated, sh: [f64; 2], ir: &[Two; 3]) -> Field {
    let charge = [-(2.0 * t.q), t.q, t.q];
    let none = Two::default();
    let mut o = Field { d: [[none; 3]; 3], i2: [none; 3], f: [none; 3], e: [none; 3] };
    for k in 0..3 {
        let [x, y, z] = from_charge(i, j, sh, k);
        let i2 = ir[k] * ir[k];
        let f = (Two::splat(charge[k]) * ir[k]) * i2;
        o.d[k] = [x, y, z];
        o.i2[k] = i2;
        o.f[k] = f;
        o.e = if k == 0 {
            [f * x, f * y, f * z]
        } else {
            [o.e[0] + (f * x), o.e[1] + (f * y), o.e[2] + (f * z)]
        };
    }
    o
}

/// Three words of `i`'s record in lane 0 and of `j`'s in lane 1.
#[inline(always)]
fn line2(mi: &[f64], mj: &[f64], at: usize) -> [Two; 3] {
    [Two(mi[at], mj[at]), Two(mi[at + 1], mj[at + 1]), Two(mi[at + 2], mj[at + 2])]
}

/// `$z_given(g, a, shx, shy, n)`: the contacts of `g`'s two hydrogens with `a`'s oxygen, lane 0 the first arm, into
/// the six Two at `n`. `sh` is the shift of `g`'s place less `a`'s. False, and nothing written, where neither is
/// inside the cut. A contact at the cut or past it holds exact zeros in `s` and its slope.
#[inline(always)]
fn given(t: &Served, g: &[f64], a: &[f64], sh: [f64; 2], n: &mut [f64]) -> bool {
    let x = (Two(g[3], g[6]) - Two::splat(a[0])) - Two::splat(sh[0]);
    let y = (Two(g[4], g[7]) - Two::splat(a[1])) - Two::splat(sh[1]);
    let z = Two(g[5], g[8]) - Two::splat(a[2]);
    let r2 = ((x * x) + (y * y)) + (z * z);
    let cut2 = CONTACT_CUT * CONTACT_CUT;
    if !(r2.0 < cut2 || r2.1 < cut2) {
        return false;
    }
    let r = r2.root().over(LEAST);
    let ir = Two::splat(1.0) / r;
    let (sw, dsw) = switch2(r, Two::splat(CONTACT_ON));
    let far = Two::splat(t.a) * r.under(CONTACT_CUT);
    let ex = Two((t.exp)(-far.0), (t.exp)(-far.1));
    let row = [x * ir, y * ir, z * ir, ir, sw * ex, (dsw - (Two::splat(t.a) * sw)) * ex];
    for k in 0..6 {
        n[2 * k] = row[k].0;
        n[(2 * k) + 1] = row[k].1;
    }
    true
}

/// `$z_near(k, mi, mj)`: a pair under 10 bohr: number 6 and its slope over `R` into its record of the pairs, and its
/// contacts into the near record `n`. Returns the two bits of who gives.
#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn near(
    t: &Served,
    mi: &[f64],
    mj: &[f64],
    (r, over): (f64, f64),
    s: Two,
    ds: Two,
    k: &mut Kept,
    n: &mut [f64],
) -> i32 {
    let ex = (t.exp)(-(t.b * (r - B_FROM)));
    k.e6 = s.1 * ex;
    k.d6 = ((ds.1 - (t.b * s.1)) * ex) * over;
    let i = given(t, mi, mj, [k.shx, k.shy], &mut n[0..GIVEN]);
    let j = given(t, mj, mi, [-k.shx, -k.shy], &mut n[GIVEN..NEAR]);
    (i as i32) | ((j as i32) << 1)
}

/// `$z_told`: the cosines of a donation, lane 0 the first arm: `c` at the hydrogen; `p`, `n_x`, `n_y`, the unit line
/// on the taker's Z, X and Y; `n_y` of the giver.
#[inline(always)]
fn told(t: &Served, g: &[f64], a: &[f64], n: &[f64]) -> [Two; 5] {
    let u = [Two(n[0], n[1]), Two(n[2], n[3]), Two(n[4], n[5])];
    let mut arm = [Two::default(); 3];
    for k in 0..3 {
        arm[k] = Two(g[3 + k], g[6 + k]) - Two::splat(g[k]);
    }
    let on = |m: &[f64], w: usize| [Two::splat(m[w]), Two::splat(m[w + 1]), Two::splat(m[w + 2])];
    [
        -(Two::splat(t.ka) * dot2(&u, &arm)),
        dot2(&u, &on(a, Z)),
        dot2(&u, &on(a, X)),
        dot2(&u, &on(a, Y)),
        -dot2(&u, &on(g, Y)),
    ]
}

/// `$z_four`: numbers 6, 7, 12 and 15 of a pair, both lanes, from its field and its record of the pairs.
#[inline(always)]
fn four(mi: &[f64], mj: &[f64], f: &Field, k: &Kept, v: &mut [Two; PHI]) {
    let sw = Two::splat(k.s);
    v[6] = Two::splat(k.e6);
    v[7] = sw * dot2(&f.e, &line2(mi, mj, Z));
    v[12] = sw * dot2(&f.e, &line2(mi, mj, X));
    v[15] = sw * dot2(&f.e, &line2(mi, mj, Y));
}

/// `$z_numbers`: the other fourteen numbers of a pair with a contact, both lanes, from its near record `n`. What one
/// gives in its lane the other takes in the other lane. Returns the donations' cosines.
#[inline(always)]
fn numbers_of(
    t: &Served,
    mi: &[f64],
    mj: &[f64],
    n: &[f64],
    flags: i32,
    v: &mut [Two; PHI],
) -> [[Two; 5]; 2] {
    let none = Two::default();
    let mut cos = [[none; 5]; 2];
    let mut give = [[0.0f64; 11]; 2];
    for w in 0..2 {
        if flags & (GIVES_I << w) == 0 {
            continue;
        }
        let (g, a) = if w == 0 { (mi, mj) } else { (mj, mi) };
        let rec = &n[GIVEN * w..][..GIVEN];
        let [c, p, nx, ny, ey] = told(t, g, a, rec);
        let s = Two(rec[8], rec[9]);
        let sx = s * nx;
        let (b0, b1, b2, b3) = (s.both(), (s * c).both(), (s * p).both(), (s * ey).both());
        let (b4, b5, b6) = (sx.both(), (s * ny).both(), (sx * ny).both());
        give[w] = [b0.0, b1.0, b2.0, b0.1, b1.1, b2.1, b4.0, b5.0, b3.0, b6.0, b3.1];
        cos[w] = [c, p, nx, ny, ey];
    }
    let [i, j] = give;
    v[0] = Two(i[0], j[0]);
    v[1] = Two(i[1], j[1]);
    v[2] = Two(i[2], j[2]);
    v[3] = v[0].turned();
    v[4] = v[1].turned();
    v[5] = v[2].turned();
    v[8] = Two(i[3], j[3]);
    v[9] = Two(i[4], j[4]);
    v[10] = Two(i[5], j[5]);
    v[11] = Two(j[6], i[6]);
    v[13] = Two(j[7], i[7]);
    v[14] = Two(i[8], j[8]);
    v[16] = Two(j[9], i[9]);
    v[17] = Two(i[10], j[10]);
    cos
}

/// `$z_lines(m)`: a molecule's three lines from its nine places.
#[inline(always)]
pub(super) fn lines(t: &Served, m: &mut [f64]) {
    for c in 0..3 {
        m[X + c] = t.kx * (m[3 + c] - m[6 + c]);
        m[Z + c] = t.kz * ((m[3 + c] + m[6 + c]) - (m[c] + m[c]));
    }
    m[Y] = (m[Z + 1] * m[X + 2]) - (m[Z + 2] * m[X + 1]);
    m[Y + 1] = (m[Z + 2] * m[X]) - (m[Z] * m[X + 2]);
    m[Y + 2] = (m[Z] * m[X + 1]) - (m[Z + 1] * m[X]);
}

/// The 18 numbers of a pair, whatever its distance, for the fit: words `2 m + lane` of `out`. `n` is room for a near
/// record.
pub(super) fn numbers(
    t: &Served,
    (mi, si): (&[f64], &[f64; 3]),
    (mj, sj): (&[f64], &[f64; 3]),
    n: &mut [f64],
    out: &mut [f64],
) {
    let mut k = Kept::default();
    let (i, j) = ((mi, &si[..]), (mj, &sj[..]));
    let (r, over, ir) = roots(i, j, [0.0, 0.0]);
    let (s, ds) = switch2(Two::splat(r), Two(FIELD_ON, NEAR_ON));
    k.s = s.0;
    k.ir = ir;
    let mut flags = 0;
    if r < NEAR_CUT {
        flags = near(t, mi, mj, (r, over), s, ds, &mut k, n);
    }
    let f = field(t, i, j, [0.0, 0.0], &ir);
    let mut v = [Two::default(); PHI];
    four(mi, mj, &f, &k, &mut v);
    if flags != 0 {
        numbers_of(t, mi, mj, n, flags, &mut v);
    }
    for m in 0..PHI {
        out[2 * m] = v[m].0;
        out[(2 * m) + 1] = v[m].1;
    }
}

/// `C v`: each kind's rows, the products in rising order, the first one a copy.
#[inline(always)]
fn joined(c: &[f64; MATRIX], v: &[Two; PHI]) -> [Two; PHI] {
    let mut out = [Two::default(); PHI];
    for q in 0..4 {
        for m in 0..LEN[q] {
            let row = AT[q] + (LEN[q] * m);
            let mut t = Two::splat(c[row]) * v[OFF[q]];
            for k in 1..LEN[q] {
                t = t + (Two::splat(c[row + k]) * v[OFF[q] + k]);
            }
            out[OFF[q] + m] = t;
        }
    }
    out
}

/// What a run gives the pass: the term's energy, the sum of its slopes' sizes, and what the In and the Out pairs
/// change of the energy, all in hartree and bohr.
#[derive(Clone, Copy, Debug, Default)]
pub struct Read {
    pub e: f64,
    pub size: f64,
    pub moved: f64,
}

/// `$ZMOL5`, the seats in bohr (`$SEAT5` in law 5's module), `$ZDIF5`, `$ZPAIR5` and `$ZNEAR5`. `pairs` and `near`
/// are as long as the run made them.
#[derive(Clone, Debug, Default)]
pub struct Work {
    pub mol: Vec<f64>,
    pub seat: Vec<f64>,
    pub dif: Vec<f64>,
    pub pairs: Vec<Kept>,
    pub near: Vec<f64>,
}

/// Two molecules' records, `i` under `j`.
#[inline(always)]
fn two_of(mol: &[f64], i: usize, j: usize) -> (&[f64], &[f64]) {
    (&mol[MOL * i..][..MOL], &mol[MOL * j..][..MOL])
}

impl Work {
    /// The pass begins: no pair is kept, and there is room for `n` molecules.
    pub fn open(&mut self, n: usize) {
        self.pairs.clear();
        if self.mol.len() < MOL * n {
            self.mol.resize(MOL * n, 0.0);
            self.seat.resize(3 * n, 0.0);
            self.dif.resize(PHI * n, 0.0);
        }
    }

    /// `$z_keep(i, j, shx, shy, moved)`: the pass keeps a pair. The shift is in bohr; `moved` is 0, 4 for an In pair
    /// or 8 for an Out pair.
    pub fn keep(&mut self, i: usize, j: usize, sh: [f64; 2], moved: i32) {
        assert!(self.pairs.len() < PAIRS_MAX, "the pass keeps more than {PAIRS_MAX} pairs");
        let [shx, shy] = sh;
        self.pairs.push(Kept { i: i as i32, j: j as i32, shx, shy, near: -1, flags: moved, ..Kept::default() });
    }

    /// `$z_run(n)`: the term over `n` molecules whose nine places stand in `$ZMOL5` and the pairs kept. The slopes
    /// stand in words 18 to 26 of each molecule.
    pub fn run(&mut self, t: &Served, n: usize) -> Read {
        // 1. the lines; the slopes, the sums and the differences cleared
        let mut framed = false;
        for k in 0..self.pairs.len() {
            framed = framed | (self.pairs[k].flags & (IN | OUT) != 0);
        }
        for i in 0..n {
            let m = &mut self.mol[MOL * i..][..MOL];
            lines(t, m);
            self.seat[3 * i..][..3].copy_from_slice(&seat_of(t, m));
            m[G..CP].fill(0.0);
        }
        if framed {
            self.dif[..PHI * n].fill(0.0);
        }
        // 2. the pairs' numbers
        self.gather(t, framed);
        // 3. C Φ, and the energy with every own part still in it
        let mut e = 0.0f64;
        let mut moved = 0.0f64;
        for i in 0..n {
            let m = &mut self.mol[MOL * i..][..MOL];
            let mut v = [Two::default(); PHI];
            for k in 0..PHI {
                v[k] = Two::splat(m[PH + k]);
            }
            let y = joined(&t.c, &v);
            for k in 0..PHI {
                m[CP + k] = y[k].0;
                e = e + ((0.5 * m[PH + k]) * y[k].0);
            }
            if framed {
                let d = &self.dif[PHI * i..][..PHI];
                for k in 0..PHI {
                    v[k] = Two::splat(d[k]);
                }
                let y = joined(&t.c, &v);
                for k in 0..PHI {
                    moved = moved - (d[k] * (m[CP + k] + (0.5 * y[k].0)));
                }
            }
        }
        // 4. the pairs again, 5. the lines' slopes on the sites
        let r = self.slopes(t, Read { e, size: 0.0, moved });
        Read { size: r.size + self.turned(t, n), ..r }
    }

    /// Step 2: each kept pair's numbers, added to its two molecules' sums. A pair without a contact has four.
    fn gather(&mut self, t: &Served, framed: bool) {
        let mut nears = 0;
        for at in 0..self.pairs.len() {
            let k = self.pairs[at];
            let (i, j) = (k.i as usize, k.j as usize);
            let (mi, mj) = two_of(&self.mol, i, j);
            let (pi, pj) = ((mi, &self.seat[3 * i..][..3]), (mj, &self.seat[3 * j..][..3]));
            let (r, over, ir) = roots(pi, pj, [k.shx, k.shy]);
            let (s, ds) = switch2(Two::splat(r), Two(FIELD_ON, NEAR_ON));
            let kept = &mut self.pairs[at];
            kept.s = s.0;
            kept.ds = ds.0 * over;
            kept.ir = ir;
            let mut v = [Two::default(); PHI];
            let mut gives = 0;
            if r < NEAR_CUT {
                assert!(nears < NEAR_MAX, "the pass keeps more than {NEAR_MAX} pairs with a contact");
                if self.near.len() < NEAR * (nears + 1) {
                    self.near.resize(NEAR * (nears + 256), 0.0);
                }
                let rec = &mut self.near[NEAR * nears..][..NEAR];
                gives = near(t, mi, mj, (r, over), s, ds, kept, rec);
                if gives != 0 {
                    kept.flags = kept.flags | gives;
                    kept.near = nears as i32;
                    nears += 1;
                    numbers_of(t, mi, mj, rec, gives, &mut v);
                }
            }
            let f = field(t, pi, pj, [k.shx, k.shy], &ir);
            four(mi, mj, &f, kept, &mut v);
            if k.flags & OUT == 0 {
                add_numbers(&mut self.mol[(MOL * i) + PH..], &v, gives != 0, 0);
                add_numbers(&mut self.mol[(MOL * j) + PH..], &v, gives != 0, 1);
            }
            if framed && k.flags & (IN | OUT) != 0 {
                let sign = if k.flags & OUT != 0 { 1.0 } else { -1.0 };
                for m in 0..PHI {
                    self.dif[(PHI * i) + m] = self.dif[(PHI * i) + m] + (sign * v[m].0);
                    self.dif[(PHI * j) + m] = self.dif[(PHI * j) + m] + (sign * v[m].1);
                }
            }
        }
    }

    /// Step 4: from the energy each neighbour's own part, and the slopes of `φ` against `C (Φ - φ)`.
    fn slopes(&mut self, t: &Served, mut r: Read) -> Read {
        let mut size = Two::default();
        for at in 0..self.pairs.len() {
            let k = self.pairs[at];
            let (i, j) = (k.i as usize, k.j as usize);
            let (mi, mj) = two_of(&self.mol, i, j);
            let (pi, pj) = ((mi, &self.seat[3 * i..][..3]), (mj, &self.seat[3 * j..][..3]));
            let f = field(t, pi, pj, [k.shx, k.shy], &k.ir);
            let line = from_oxygen(mi, mj, [k.shx, k.shy]);
            let (lx, ly, lz) = (line2(mi, mj, X), line2(mi, mj, Y), line2(mi, mj, Z));
            let sw = Two::splat(k.s);
            // the own part, and the weights w = C Φ - C φ
            let mut w = [Two::default(); PHI];
            let mut v = [Two::default(); PHI];
            four(mi, mj, &f, &k, &mut v);
            let mut cos = [[Two::default(); 5]; 2];
            let rec: &[f64] = if k.near >= 0 { &self.near[NEAR * k.near as usize..][..NEAR] } else { &[] };
            let own;
            if k.near >= 0 {
                cos = numbers_of(t, mi, mj, rec, k.flags, &mut v);
                let y = joined(&t.c, &v);
                let mut o = v[0] * y[0];
                w[0] = Two(mi[CP], mj[CP]) - y[0];
                for m in 1..PHI {
                    o = o + (v[m] * y[m]);
                    w[m] = Two(mi[CP + m], mj[CP + m]) - y[m];
                }
                own = o;
            } else {
                let c = |k: usize| Two::splat(t.c[k]);
                let y6 = (c(54) * v[6]) + (c(55) * v[7]);
                let y7 = (c(62) * v[6]) + (c(63) * v[7]);
                let yx = c(88) * v[12];
                let yy = c(97) * v[15];
                own = ((v[6] * y6) + (v[7] * y7)) + ((v[12] * yx) + (v[15] * yy));
                w[6] = Two(mi[CP + 6], mj[CP + 6]) - y6;
                w[7] = Two(mi[CP + 7], mj[CP + 7]) - y7;
                w[12] = Two(mi[CP + 12], mj[CP + 12]) - yx;
                w[15] = Two(mi[CP + 15], mj[CP + 15]) - yy;
            }
            let half = 0.5 * (own.0 + own.1);
            if k.flags & OUT != 0 {
                r.moved = r.moved + half;
                continue;
            }
            if k.flags & IN != 0 {
                r.moved = r.moved - half;
            }
            r.e = r.e - half;
            // the field: its weights as a line, g, then each charge
            let mut g = [Two::default(); 3];
            for c in 0..3 {
                g[c] = ((w[12] * lx[c]) + (w[15] * ly[c])) + (w[7] * lz[c]);
            }
            let mut on = [Two::default(); 9];
            let mut centre = [Two::default(); 3];
            for q in 0..3 {
                let d = &f.d[q];
                let gd = Two::splat(3.0) * (dot2(&g, d) * f.i2[q]);
                let sf = sw * f.f[q];
                for c in 0..3 {
                    let a = sf * (g[c] - (gd * d[c]));
                    centre[c] = if q == 0 { a } else { centre[c] + a };
                    on[(3 * q) + c] = -a.turned();
                }
            }
            // charge 0's slope, from the seat to its molecule's sites
            for c in 0..3 {
                let b = on[c];
                on[c] = Two::splat(1.0 - (2.0 * t.w)) * b;
                on[3 + c] = on[3 + c] + (Two::splat(t.w) * b);
                on[6 + c] = on[6 + c] + (Two::splat(t.w) * b);
            }
            // along R: the field's switch, and number 6
            let ge = dot2(&g, &f.e);
            let along = (k.ds * (ge.0 + ge.1)) + (k.d6 * (w[6].0 + w[6].1));
            for c in 0..3 {
                let x = along * line[c].0;
                on[c] = on[c] + (centre[c] + Two(x, -x));
            }
            // on the lines through the field
            let mut tl = [Two::default(); 9];
            for c in 0..3 {
                let e = sw * f.e[c];
                tl[c] = w[12] * e;
                tl[3 + c] = w[15] * e;
                tl[6 + c] = w[7] * e;
            }
            for side in 0..2 {
                if k.flags & (GIVES_I << side) != 0 {
                    let (mg, ma) = if side == 0 { (mi, mj) } else { (mj, mi) };
                    let c = &rec[GIVEN * side..][..GIVEN];
                    contacts(t, side, mg, ma, c, &cos[side], &w, &mut on, &mut tl);
                }
            }
            // onto the two molecules
            for c in 0..9 {
                size = size + on[c].size();
                self.mol[(MOL * i) + G + c] = self.mol[(MOL * i) + G + c] + on[c].0;
                self.mol[(MOL * j) + G + c] = self.mol[(MOL * j) + G + c] + on[c].1;
                self.mol[(MOL * i) + T + c] = self.mol[(MOL * i) + T + c] + tl[c].0;
                self.mol[(MOL * j) + T + c] = self.mol[(MOL * j) + T + c] + tl[c].1;
            }
        }
        r.size = size.0 + size.1;
        r
    }

    /// Step 5: the slope on a molecule's lines turned onto its sites. Returns the sum of the sizes it adds.
    fn turned(&mut self, t: &Served, n: usize) -> f64 {
        let mut size = 0.0f64;
        for i in 0..n {
            let m = &mut self.mol[MOL * i..][..MOL];
            let (x0, x1, x2) = (m[X], m[X + 1], m[X + 2]);
            let (z0, z1, z2) = (m[Z], m[Z + 1], m[Z + 2]);
            let (a, b, c) = (m[T + 3], m[T + 4], m[T + 5]);
            // Y = Z x X: its slope goes to Z as X x TY, and to X as TY x Z
            let dz = [
                t.kz * (m[T + 6] + ((x1 * c) - (x2 * b))),
                t.kz * (m[T + 7] + ((x2 * a) - (x0 * c))),
                t.kz * (m[T + 8] + ((x0 * b) - (x1 * a))),
            ];
            let dx = [
                t.kx * (m[T] + ((b * z2) - (c * z1))),
                t.kx * (m[T + 1] + ((c * z0) - (a * z2))),
                t.kx * (m[T + 2] + ((a * z1) - (b * z0))),
            ];
            for k in 0..3 {
                let (o, h1, h2) = (-(dz[k] + dz[k]), dz[k] + dx[k], dz[k] - dx[k]);
                m[G + k] = m[G + k] + o;
                m[G + 3 + k] = m[G + 3 + k] + h1;
                m[G + 6 + k] = m[G + 6 + k] + h2;
                size = size + ((o.abs() + h1.abs()) + h2.abs());
            }
        }
        size
    }
}

/// `v`'s lane into a molecule's sums, all 18 for a pair with a contact and 6, 7, 12 and 15 for one without.
#[inline(always)]
fn add_numbers(to: &mut [f64], v: &[Two; PHI], close: bool, lane: usize) {
    if close {
        for m in 0..PHI {
            to[m] = to[m] + v[m].at(lane);
        }
    } else {
        to[6] = to[6] + v[6].at(lane);
        to[7] = to[7] + v[7].at(lane);
        to[12] = to[12] + v[12].at(lane);
        to[15] = to[15] + v[15].at(lane);
    }
}

/// `$z_contacts`: the slopes of the two contacts that the molecule in lane `side` gives, onto the pair's nine sites
/// and its lines. `mg` and `ma` are the giver's and the taker's records, `n` the six Two of [`given`], `cos` the five
/// of [`told`].
#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn contacts(
    t: &Served,
    side: usize,
    mg: &[f64],
    ma: &[f64],
    n: &[f64],
    cos: &[Two; 5],
    w: &[Two; PHI],
    on: &mut [Two; 9],
    tl: &mut [Two; 9],
) {
    let at = |k: usize| Two(n[2 * k], n[(2 * k) + 1]);
    let (u, ir, s, ds) = ([at(0), at(1), at(2)], at(3), at(4), at(5));
    let [c, p, nx, ny, ey] = *cos;
    let other = 1 - side;
    // the giver's weights: the sum's, and the difference's with a sign an arm
    let arms = |m: usize, d: usize| {
        let (m, d) = (w[m].at(side), w[d].at(side));
        Two(m + d, m - d)
    };
    let taken = |m: usize| Two::splat(w[m].at(other));
    let w0 = arms(0, 8) + taken(3);
    let wc = arms(1, 9) + taken(4);
    let wp = arms(2, 10) + taken(5);
    let we = arms(14, 17);
    let (vx, vy, vq) = (taken(11), taken(13), taken(16));
    let qx = vx + (vq * ny);
    let k0 = ((w0 + (wc * c)) + (wp * p)) + (((we * ey) + (qx * nx)) + (vy * ny));
    let tx = s * qx;
    let ty = s * (vy + (vq * nx));
    let tz = s * wp;
    let te = -(s * we);
    let tc = -((s * wc) * Two::splat(t.ka));
    // the slope on the unit line, then on the hydrogen's place
    let mut l = [Two::default(); 3];
    for k in 0..3 {
        let arm = Two(mg[3 + k], mg[6 + k]) - Two::splat(mg[k]);
        l[k] = ((tc * arm) + (te * Two::splat(mg[Y + k])))
            + (((tx * Two::splat(ma[X + k])) + (ty * Two::splat(ma[Y + k]))) + (tz * Two::splat(ma[Z + k])));
    }
    let a0 = (ds * k0) - (dot2(&l, &u) * ir);
    for k in 0..3 {
        let v = (a0 * u[k]) + (l[k] * ir);
        let b = tc * u[k];
        let h = v + b;
        let put = |x: &mut Two, lane: usize, d: f64| {
            if lane == 0 {
                x.0 = x.0 + d;
            } else {
                x.1 = x.1 + d;
            }
        };
        put(&mut on[3 + k], side, h.0);
        put(&mut on[6 + k], side, h.1);
        put(&mut on[k], other, -(v.0 + v.1));
        put(&mut on[k], side, -(b.0 + b.1));
        let sum = |x: Two| (x.0 * u[k].0) + (x.1 * u[k].1);
        put(&mut tl[k], other, sum(tx));
        put(&mut tl[3 + k], other, sum(ty));
        put(&mut tl[6 + k], other, sum(tz));
        put(&mut tl[3 + k], side, sum(te));
    }
}

// ------------------------------------------------------------------------------------------- the words

/// The tier's words, its row, its table, the constants, the map and the works. No boot and no init clears any of
/// them. All are empty in a module of an earlier tier.
#[derive(Clone, Debug, Default)]
pub struct Sum {
    refusals: i32,
    why: i32,
    fitted: i32,
    n: i32,
    energy: f64,
    kept: [i32; 2],
    /// `$ZROW5`, `$ZTAB5`, `$ZCON5` and `$ZMAP5`. The gate writes into them.
    pub row: Vec<u8>,
    pub tab: Vec<u8>,
    pub con: Vec<u8>,
    pub map: Vec<u8>,
    /// `$ZWORK5`. Past a fit it holds the fit's scales, its factor and its left-out errors.
    pub fit: Fit,
    /// The run's four regions, written whole before they are read.
    pub work: Work,
}

impl Mirror {
    /// A fresh instance of this tier's module: the grown one's, with the bank's room for record 4 and the map of
    /// triples. `map` is the head and the rows a data segment lays; the rest of the region is zero.
    pub fn new_third(t: &Table5, l: &law::Table5l, xmap: &[u8], ymap: &[u8], map: &[u8]) -> Mirror {
        assert!(map.len() <= MAP_BYTES, "the map holds {} bytes", map.len());
        let mut m = Mirror::new_grown(t, l, xmap, ymap);
        m.laws.bank.resize(LBANK5_BYTES, 0);
        m.sum.row = vec![0; ROW_BYTES];
        m.sum.tab = vec![0; TAB_BYTES];
        m.sum.con = vec![0; CON_BYTES];
        m.sum.map = map.to_vec();
        m.sum.map.resize(MAP_BYTES, 0);
        m
    }

    // ---------------------------------------------------------- what the parent reads (B7)

    /// The row's `kind` and `p0` to `p5`; kind 0 in a module of an earlier tier.
    fn sum_row(&self) -> (i32, [f64; 6]) {
        if self.sum.row.is_empty() {
            return (0, [0.0; 6]);
        }
        (get_i32(&self.sum.row, 0), std::array::from_fn(|k| get_f64(&self.sum.row, 16 + (8 * k))))
    }

    /// The pass's reading of the row and the table.
    pub(super) fn third(&self) -> Option<Box<Served>> {
        let (kind, p) = self.sum_row();
        let of = || Served { w: self.seat_weight(), ..Served::new(&self.sum.tab, p, self.laws.exp) };
        (kind == SUM).then(|| Box::new(of()))
    }

    /// The rows of kinds 7 and 8 fail one of their rules, each written so that a NaN fails it. Kind 8 stands in
    /// `$ZROW5` alone and under law 4 alone: its unit of energy is no larger than a kind-5 row's amplitude, its three
    /// rates are over 0, its switch starts at 0 or over, and its cut is over that start and at the COULOMB row's or
    /// under. Under law 4 kind 7 keeps law 3's own rules (`poly_rows_bad`). Law 5 takes law 4's (`seat5.rs`, 13).
    pub(super) fn sum_rows_bad(&self) -> bool {
        let cut = self.row_of(COULOMB_SF).p[1];
        let four = self.l_now() == 4 || (self.l_now() == 5 && self.joined.here());
        let (kind, [p0, p1, p2, p3, p4, p5]) = self.sum_row();
        let bad = kind == SUM
            && !(four
                && p0.abs() <= law::AMP_MAX
                && p1 > 0.0
                && p2 > 0.0
                && p3 > 0.0
                && p4 >= 0.0
                && p5 > p4
                && p5 <= cut);
        if !four || self.poly.tab.is_empty() {
            return bad || self.poly_rows_bad();
        }
        bad || (0..8).map(|i| (i, self.term_row(i))).filter(|(_, r)| r.kind == POLY).any(|(i, r)| {
            let [p0, p1, p2, _, p4, p5] = r.p;
            !(i == POLY_ROW
                && p0.abs() <= law::AMP_MAX
                && p1 > 0.0
                && p2 > 0.0
                && p4 >= 0.0
                && p5 > p4
                && p5 <= cut)
        })
    }

    /// The pass's part of the term, after its pairs and its walls: the places in bohr, the run, the forces and what
    /// the pass adds, in kJ/mol: the energy, the forces' sizes, the ledger's part.
    pub(super) fn third_run(&mut self, t: &Served, w: &mut Work) -> Read {
        let n = self.n5;
        let [p0, p1, ..] = t.p;
        for i in 0..n {
            for k in 0..3 {
                for c in 0..3 {
                    w.mol[(MOL * i) + (3 * k) + c] = self.r5[(3 * i) + k][c] * p1;
                }
            }
        }
        let r = w.run(t, n);
        let unit = p0 * p1;
        for i in 0..n {
            for k in 0..3 {
                for c in 0..3 {
                    let g = w.mol[(((MOL * i) + G) + (3 * k)) + c];
                    self.f5[(3 * i) + k][c] = self.f5[(3 * i) + k][c] - (g * unit);
                }
            }
        }
        let mut near = 0;
        for k in 0..w.pairs.len() {
            if w.pairs[k].near >= 0 {
                near += 1;
            }
        }
        self.sum.kept = [w.pairs.len() as i32, near];
        self.sum.energy = p0 * r.e;
        Read { e: p0 * r.e, size: unit * r.size, moved: p0 * r.moved }
    }

    // ---------------------------------------------------------- the calls (B6, B7)

    /// A refusal: `$ZW5`'s count and its code, and -1.
    fn zrefuse(&mut self, code: i32) -> i32 {
        self.sum.refusals += 1;
        self.sum.why = code;
        -1
    }

    /// `z_fit(n, fnv) -> i32` (B6): the 57 numbers from the map's first `n` rows, as the table and as record 4 of the
    /// bank. A refused fit writes nothing but its refusal, and work that no reading reads.
    pub fn z_fit(&mut self, n: i32, fnv: u64) -> i32 {
        if self.n5 != 0 {
            return self.zrefuse(1);
        }
        if get_i32(&self.laws.bank, 0) < 4 {
            return self.zrefuse(5);
        }
        if n < fit5z::LEAST as i32 || n > self.sum.fit.o.rows as i32 {
            return self.zrefuse(3);
        }
        let map = &self.sum.map[..self.sum.fit.o.form.head + (fit5z::ROW * n as usize)];
        if fnv_bytes(map) != fnv {
            return self.zrefuse(2);
        }
        if self.heads_differ() {
            return self.zrefuse(9);
        }
        let r = Record::read(&self.laws.bank[REC3..]);
        if !self.sum.fit.fit(map, n as usize, [r.oh, r.sinh, r.cosh], self.laws.exp) {
            return self.zrefuse(4);
        }
        self.sum.tab = self.sum.fit.table(n);
        self.sum.con = self.sum.fit.constants();
        self.sum.fitted = 1;
        self.sum.n = n;
        // record 4: record 3's bytes, then its own two words
        let bank = &mut self.laws.bank;
        bank.copy_within(REC3..REC4, REC4);
        put_i32(bank, REC4, 4);
        put_i32(bank, REC4 + 4, COLS4);
        put_i32(bank, 0, 5);
        self.record5();
        0
    }

    /// `z_law(k, off, fnv) -> i32` (B7): `y_law` for any `k` but 4, and then no row of kind 8. For 4,
    /// `l_law(4, off & 127, fnv)`, the mask's nine bits, TERM5's row 7 as `y_law` lays it, and `$ZROW5`.
    pub fn z_law(&mut self, k: i32, off: i32, fnv: u64) -> i32 {
        if k == 5 && self.joined.here() {
            return if off & !4095 != 0 { self.zrefuse(7) } else { self.law_five(off, fnv) };
        }
        if k != 4 {
            let ret = self.y_law(k, off, fnv);
            if ret == 0 {
                self.sum.row.fill(0);
                self.joined.row.fill(0);
            }
            return ret;
        }
        if off & !511 != 0 {
            return self.zrefuse(7);
        }
        if self.head_is_wide() {
            return self.zrefuse(10);
        }
        if self.l_law(4, off & 127, fnv) != 0 {
            return -1;
        }
        self.laws.off = off;
        self.cross.argmin = 0;
        let r = Record::read(&self.laws.bank[REC4..]);
        let l = r.unit_l;
        let at = TERM5_OFF + 64 * POLY_ROW;
        self.const5[at..at + 64].fill(0);
        if off & COL_POLY == 0 {
            let rate = get_f64(&self.poly.tab, 8);
            let p = [r.unit_e, 1.0 / l, rate, 0.0, (CUT - BAND) * l, CUT * l];
            put_row(&mut self.const5[at..at + 64], POLY, r.fseam, p);
        }
        self.sum.row.fill(0);
        self.joined.row.fill(0);
        if off & COL_SUM == 0 {
            let (a, b) = (get_f64(&self.sum.tab, 8), get_f64(&self.sum.tab, 16));
            put_row(&mut self.sum.row, SUM, r.fseam, [r.unit_e, 1.0 / l, a, b, FIELD_ON * l, FIELD_CUT * l]);
        }
        0
    }

    /// A reading's range: `i` under `most` with a fit that stands. Else code 6.
    fn z_in(&mut self, i: i32, most: i32) -> bool {
        let good = self.sum.fitted != 0 && (i as u32) < most as u32;
        if !good {
            self.zrefuse(6);
        }
        good
    }

    /// `z_triple(i) -> f64`: the term's energy of the map's row `i` (hartree), by the run's own lines on three
    /// molecules and three pairs. Any of the region's rows is read, so the host lays a triple past the fit's.
    pub fn z_triple(&mut self, i: i32) -> f64 {
        if !self.z_in(i, self.sum.fit.o.rows as i32) {
            return 0.0;
        }
        let t = Served::new(&self.sum.tab, [0.0; 6], self.laws.exp);
        let row = self.sum.fit.o.at(&self.sum.map, i as usize).words;
        let w = &mut self.sum.work;
        w.open(3);
        for m in 0..3 {
            for c in 0..9 {
                w.mol[(MOL * m) + c] = row[(9 * m) + c];
            }
        }
        for (i, j) in [(0, 1), (0, 2), (1, 2)] {
            w.keep(i, j, [0.0, 0.0], 0);
        }
        w.run(&t, 3).e
    }

    /// `z_lay(i) -> i32`: the map's row `i` laid in the window under the law that stands, in the manner of `l_dimer`:
    /// a side of 64 Å, three molecules at rest, one pass, the bath at its row's values. It takes the place of a live
    /// scene. Refused with 0 and code 6 or 8.
    pub fn z_lay(&mut self, i: i32) -> i32 {
        if !self.z_in(i, self.sum.fit.o.rows as i32) {
            return 0;
        }
        if self.table_refused() || self.type_refused(0) {
            self.zrefuse(8);
            self.init_refusals5 += 1;
            return 0;
        }
        let row = self.sum.fit.o.at(&self.sum.map, i as usize).words;
        let unit = Record::read(&self.laws.bank[REC3..]).unit_l;
        self.zero_scene_state();
        self.scene5 = SCENE_TRIPLE;
        self.side5 = DIMER_SIDE;
        self.floor5 = -DIMER_HALF;
        self.ceil5 = DIMER_HALF;
        self.n5 = 3;
        self.ext5 = self.ext_of(&[0]);
        for site in 0..9 {
            for c in 0..3 {
                self.r5[site][c] = row[(3 * site) + c] * unit;
            }
        }
        // `l_dimer`'s own last lines
        let r_mol = self.r_mol();
        self.relist(r_mol);
        let _ = self.forces();
        let bath = self.row_of(BATH);
        self.bath_on5 = 1;
        self.bath_t0 = bath.p[0];
        self.bath_tau = bath.p[1];
        self.ekin5 = self.ekin();
        self.kb5 = self.ekin5;
        self.elf5 = self.epot5 + (0.5 * (self.kb5 + self.ekin5));
        self.l0_5 = self.elf5;
        self.p0 = self.momentum();
        for m in 0..3 {
            self.mol[m].cell = -1;
            self.mol[m].grp = -1;
        }
        1
    }

    /// `z_doubt(i) -> f64`: `|L⁻¹z|²` of the map's row `i` under the last fit, `z` its scaled products.
    pub fn z_doubt(&mut self, i: i32) -> f64 {
        if !self.z_in(i, self.sum.fit.o.rows as i32) {
            return 0.0;
        }
        let t = Served::new(&self.sum.tab, [0.0; 6], self.laws.exp);
        let row = self.sum.fit.o.at(&self.sum.map, i as usize).words;
        self.sum.fit.doubt(&row, &t)
    }

    /// `z_left(i) -> f64`: the error (hartree) the last fit makes on its triple `i` left out of it.
    pub fn z_left(&mut self, i: i32) -> f64 {
        if !self.z_in(i, self.sum.n) {
            return 0.0;
        }
        self.sum.fit.w[self.sum.fit.o.fk + i as usize]
    }

    /// `z_number(j) -> f64`: word `j` of the matrix's 102 (hartree), in the order of `$ZTAB5`.
    pub fn z_number(&mut self, j: i32) -> f64 {
        if !self.z_in(j, MATRIX as i32) {
            return 0.0;
        }
        get_f64(&self.sum.tab, 64 + (8 * j as usize))
    }

    /// `z_const(k) -> f64`: word `k` of `$ZCON5`'s 64.
    pub fn z_const(&mut self, k: i32) -> f64 {
        if !self.z_in(k, 64) {
            return 0.0;
        }
        get_f64(&self.sum.con, 8 * k as usize)
    }

    /// `z_hash() -> i64`: one FNV-1a 64 over `$ZTAB5`, record 4 and `$ZROW5`.
    pub fn z_hash(&self) -> u64 {
        fnv_bytes(&[&self.sum.tab[..], &self.laws.bank[REC4..LBANK5_BYTES], &self.sum.row[..]].concat())
    }
    /// `z_energy() -> f64`: the term's energy in the last pass that had it (kJ/mol).
    pub fn z_energy(&self) -> f64 {
        self.sum.energy
    }
    /// `z_kept(k) -> i32`: the pairs that pass kept, and for `k` 1 those with a contact.
    pub fn z_kept(&self, k: i32) -> i32 {
        self.sum.kept[(k != 0) as usize]
    }
    pub fn z_refusals(&self) -> i32 {
        self.sum.refusals
    }
    pub fn z_why(&self) -> i32 {
        self.sum.why
    }

    /// The fit's eight digests, the words the gate reads at `$ZCON5` + 512.
    pub fn z_digests(&self) -> [u64; fit5z::DIGESTS] {
        std::array::from_fn(|s| get_u64(&self.sum.con, 512 + 8 * s))
    }
}

/// A row in TERM5's form on no site pair: its kind, species 7 and 7, its flags word, `p0` to `p5`.
pub(super) fn put_row(b: &mut [u8], kind: i32, flags: i32, p: [f64; 6]) {
    for (o, x) in [(0, kind), (4, 7), (8, 7), (12, flags)] {
        put_i32(b, o, x);
    }
    for (k, x) in p.into_iter().enumerate() {
        put_f64(b, 16 + 8 * k, x);
    }
}

const _: () = assert!(LBANK4_BYTES == REC4);

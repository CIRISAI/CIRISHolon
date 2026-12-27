//! Law 5 (`engine/kernel/briefs/JOINED.md`, brief 18, B2 to B8): the head both maps carry, the negative charge's
//! seat, the field's cloud, the far pull and its sheets, record 5 and the calls `j_*` on the Mirror. A child of
//! `water5`, as the third water's term is. `src_s5j/` is typed from this file, from `water5.rs`'s pass, and from
//! `fit5y.rs`, `poly5.rs`, `fit5z.rs` and `sum5.rs` where they read the head, operation for operation.
//!
//! `((a b) + c)` below names the order. A sum starts at +0.0 and takes its terms in the order named.
//!
//! **The regions**, in pages past S5o's last. `$YMAP5`, `$YWORK5`, `$ZMAP5` and `$ZWORK5` keep their names and move
//! here; no text reads the places they had.
//!
//! | global | base | bytes | holds |
//! |---|---|---|---|
//! | `$JW5` | 0x63D0000 | 64 | the sheet's points of the last pass that had it i32 @0; its energy f64 @8 (kJ/mol) |
//! | `$JHEAD5` | 0x63D0040 | 128 | the head of the pairs' map the last `y_fit` that stood read |
//! | `$JROW5` | 0x63D00C0 | 128 | two rows in TERM5's form: the far pull's, kind 9; the seat's, kind 10 |
//! | `$SEAT5` | 0x63D1000 | 69,120 | 48 a molecule: its seat's x, y, z in Å @0, in bohr @24 |
//! | `$JGRID5` | 0x63E2000 | 32,768 | the oxygens' numbers on the grid, 4,096 f64 |
//! | `$JPHI5` | 0x63EA000 | 32,768 | what the grid holds against each of its points, 4,096 f64 |
//! | `$JTAB5` | 0x63F2000 | 65,536 | a sheet's energy times its area at each step of the grid, 8,192 f64 |
//! | `$YMAP5` | 0x6410000 | 360,576 | the pairs: the head, 2,048 rows of 176 |
//! | `$YWORK5` | 0x6470000 | 3,289,856 | `fit5y.rs`'s work for 2,048 rows |
//! | `$ZMAP5` | 0x67A0000 | 393,344 | the triples: the head, 1,536 rows of 256 |
//! | `$ZWORK5` | 0x6810000 | 902,992 | `fit5z.rs`'s work for 1,536 rows, and the two fits' numbers |
//!
//! Memory is 1,679 pages. The bank grows by record 5, at 1,632, to 1,952 bytes. No boot and no init clears any of
//! these words.
//!
//! **1. The head**, 128 bytes, one form for both maps: `n` i32 @0, `source` i32 @4; f64 the hydrogen's charge `q` @8
//! (e); how far one water bends along its x, y, z @16, @24, @32 (cubic bohr); the arm @40 (bohr); the half angle's
//! sine @48 and cosine @56; the seat `d` @64 (bohr); `C6` @72 (hartree bohr⁶); the cut @80 (bohr); zeros.
//!
//! **2. The rows.** A pair's is 176 bytes, 22 f64: words 0 to 17 the sites, bohr; 18 the pair's energy as solved, 19
//! what the space's limit adds, 20 what the arms answer, hartree; 21 where it came from. Its energy is `(e18 + e19) +
//! e20`. A triple's is 256 bytes: words 0 to 26 the sites, 27 the mean field's third; where it came from, i32 @224;
//! 1 where CCSD solved it, i32 @228; 29 what CCSD adds to the mean field's; 30 the limit's, 31 the arms'. Its first
//! word for the fit is `(e27 + e30) + e31`, its second `e29`.
//!
//! **3. The seat.** `w = d / ((2 arm) cos)`, `v = 1 - (2 w)`, and for each of x, y, z `S = ((v O) + (w H1)) + (w
//! H2)`. A force `F` on `S` goes to the sites as `v F`, `w F`, `w F`, inside the pair that made it, so that the
//! pair's weight and its booking read nine forces a molecule as before.
//!
//! **4. The pairs' fit** (`fit5y.rs`). The remainder's nine site pairs read `S` for site 0 in the field, and the
//! oxygen in the walls: `f = f + ((ca cb) / rs)`, `rs` the seats' length, `g = g + (a exp(-(b r)))`, `r` the sites'.
//! A site pair of two hydrogens has one length. Then `y = ((e - f) - g) + (C6 ((v v) v))`, `v = 1 / RR`, `RR` the
//! square of the oxygens' distance. The function's cut is the head's and its switch starts at the cut less 2. The
//! rest stands.
//!
//! **5. The thirds' fit** (`fit5z.rs`). The three charges' lines of `$z_from` read the other molecule's seat for
//! charge 0, from `$SEAT5` @24, rows 0 to 2. The first fit is S5z's on the first words, over all `n` rows. Then the
//! second, where `m`, the flagged rows, is over 0: `C1_j = XB_j SB_j` is laid; the flagged rows' columns at the
//! winner's rate go into `ZR` one after the other in the map's order and their second words into `YV`; the scales,
//! the normal matrix; for the ridge from 1e-6 up by tens, 5 places, the diagonal takes `m` times the ridge, the
//! factor, the triangles, the errors; the first least mean square left out wins and lays `C2_j = XV_j S_j`. It writes
//! no winner's region and none of `SK`, `LK`, `FK`. Number `j` is `C1_j + C2_j`, and `C1_j` alone where `m` is 0. A
//! pivot not over 0, or no error that is a number, is code 4 in either. `$ZCON5`'s words past the first fit's, all
//! 0.0 where `m` is 0: 38 `m`; 39 the second's ridge; 40 and 41 the roots of its mean squares left out and at the
//! rows; 42 its place; 43 to 47 the mean squares left out; 48 the root of the mean square of the second words. The
//! digest @576 is over `YV`, `m`, and `C2`, 57.
//!
//! **6. The third's term** (`sum5.rs`). `$ZTAB5` holds `w` @56. In a pass the seat is row 10's instead. A molecule's
//! lines come with its seat, `S` in bohr from its nine places. The pair's distance is the oxygens' own line's, `R =
//! max(sqrt(dd), 1e-9)`, and one over it, `1 / R`, stands where one over charge 0's length stood in the two slopes
//! and number 6's. The slope along `R` goes on the oxygens' line. Charge 0's slope `b` on the other's seat goes to
//! that molecule's sites: `v b` on the oxygen before the centre's and `R`'s, and `w b` added to each hydrogen's after
//! its own charge's. With `w` 0.0 every bit of S5z's stands, so one text serves both.
//!
//! **7. The pass.** With no row of kind 10 and no cloud the nine site pairs are S5o's text. The cloud, TERM5 row 0's
//! `p2` = 3.0, takes kind 1's two lines in each text that has them: once a pass `irc = 1 / RC`, `irc2 = 1 / (RC RC)`,
//! `irc3 = irc irc2`; then `inv = 1 / sqrt(r2)`, `u = r2 irc2` and
//!
//! ```text
//! e = qq (inv - (irc (2.1875 - (u (2.1875 - (u (1.3125 - (u 0.3125))))))))
//! k = qq ((inv (inv inv)) - (irc3 (4.375 - (u (5.25 - (u 1.875))))))
//! ```
//!
//! With a row of kind 10 the pass first forms every molecule's seat in Å into `$SEAT5`. In a pair of two molecules
//! of three sites kind 1 then acts in the nine site pairs on the four of two hydrogens alone; kinds 2 and 5 stand.
//! After the nine and before kinds 6 and 7 comes the seats' field ([`seats`]): five site pairs in the order (0, 0),
//! (0, 1), (0, 2), (1, 0), (2, 0), site 0 the seat, `d = (a - b) - shift` on x and y, `d = a - b` on z, each under
//! kind 1's own test and by its own lines, +0.0 past the cut. Its energy `e` and the sizes `((|x| + |y|) + |z|)` of
//! `k d` are summed on their own in that order and added once, `u` and `ep` and `asum`, not for Out the last two. The
//! seats' pushes are `gi = (p00 + p01) + p02` and `gj = (p00 + p10) + p20`, and then
//!
//! ```text
//! fi0 = fi0 + (v gi)      fi1 = (fi1 + p10) + (w gi)      fi2 = (fi2 + p20) + (w gi)
//! fj0 = fj0 - (v gj)      fj1 = (fj1 - p01) - (w gj)      fj2 = (fj2 - p02) - (w gj)
//! ```
//!
//! A seat stands inside its molecule and not on a site: a pair none of whose nine site pairs is in the cut can have a
//! seat's in it.
//!
//! **8. The far pull**, a row of kind 9 on a pair of two molecules of three sites, after kinds 6 and 7 and before the
//! pair's weight, where `RR < p5 p5`, `RR` and `oo` the pair test's own. Once a pass `v1 = 1 / (p4 p4)`, `v0 = 1 /
//! (p5 p5)`, `D = v1 - v0`. `V = 1 / RR`; `S = 0`, `T = 0` where `V >= v1`, else `t = (v1 - V) / D`, `q = t t`, `S =
//! (q t) ((10 - (15 t)) + (6 q))`, `T = ((30 q) ((1 - t) (1 - t))) / D`; then with `c = 1 - S`, `V2 = V V`, `V3 = V2
//! V`
//!
//! ```text
//! e = -(p0 (V3 c))        k = -((2 p0) (V2 (((3 V2) c) + (V3 T))))
//! ```
//!
//! `u` and `ep` take `e`; `k oo` goes on `i`'s oxygen and off `j`'s, its sizes into `asum`.
//!
//! **9. The sheets**, in the scene of `k_column` alone (`scene5` 7) where the row of kind 9 stands, after the walls
//! and before kind 8; left out of a pass whose `wf` is 0. `z` the oxygens'. `s = z 4`, `c = nearest(s)`, `x = s - c`;
//! `lo` and `hi` the least and the largest `c`; `G = (hi - lo) + 3` points, past 4,096 the pass stops. The grid is
//! cleared; molecule by molecule with `g = c - lo` it gains `0.5 ((0.5 - x) (0.5 - x))` at `g`, `0.75 - (x x)` at `g
//! + 1`, `0.5 ((0.5 + x) (0.5 + x))` at `g + 2`. `P_g` is the sum over `h` from 0 to `G - 1` of `n_h J[(4096 + g) -
//! h]`. With `ca = 3.141592653589793 / (side side)`
//!
//! ```text
//! E = ca (the sum over g of n_g P_g)
//! f = -((8 ca) ((((x - 0.5) P_g) + ((-2 x) P_g+1)) + ((x + 0.5) P_g+2)))
//! ```
//!
//! `f` goes on the oxygen's z, times `wf` in a split pass, its size with it into `asum`. `E` goes whole into `ep` and
//! into `$JW5` with `G`. Every molecule's sheet is in the sum, its own too.
//!
//! **10. `$JTAB5`** is laid by `z_law` with the row of kind 9: word `4096 + k` and word `4096 - k` hold `J(k 0.25)`,
//! `k` to 4,095, and word 0 `k` = 4,096. With `P(t) = (v1 A) - (D B)`, `q = t t`, `f = q q`, `A = f ((2.5 - (3 t)) +
//! q)`, `B = (f t) ((2 - (2.5 t)) + ((6 / 7) q))`, `Q = P(1)`, `b = 0.5 (v0 v0)`, `hh = h h`:
//!
//! ```text
//! hh <= p4 p4      J = -((0.5 p0) (b + (D Q)))
//! hh < p5 p5       J = -((0.5 p0) (b + (D (Q - P((v1 - (1 / hh)) / D)))))
//! else             J = -((0.25 p0) ((1 / hh) (1 / hh)))
//! ```
//!
//! **11. Record 5**, written by `z_fit` after record 4: record 4's bytes; `id` 5; `cols` 3,997, record 4's 413 with
//! 512 the seat, 1,024 the far pull, 2,048 the cloud; the head's arm, sine and cosine at `oh`, `sinh`, `cosh`; `q0 =
//! -(2 q)`, `q1 = q`; `d` @280, `C6` @288, the cut @296. The bank's `count` is 6 past it. Every word of the record
//! @280 to @319 is 0.0 in an earlier record.
//!
//! **12. `z_law(5, off, fnv)`** is `l_law(5, off & 127, fnv)`, then `off` whole, TERM5's row 7 and `$ZROW5` as law
//! 4's with the record's cut for 8 bohr, TERM5 row 0's `p2` 3.0 without bit 2,048, and `$JROW5` cleared and laid: the
//! row of kind 9 where `C6` is not 0 and bit 1,024 is off, `p0 = (unit_e C6) ((ll ll) ll)`, `ll = unit_l unit_l`, `p4
//! = 12 unit_l`, `p5 = 14 unit_l`, the rest 0.0; the row of kind 10 where `d` is not 0 and bit 512 is off, `p0 = w`.
//! Both rows' `ta` and `tb` are 7 and their flags the record's `fseam`. `z_law` of any other law clears `$JROW5`.
//!
//! **13. The rules** (`table_refused`), each written so that a NaN fails it. Kind 9 and kind 10 stand under law 5
//! alone. Kind 9: `|p0| <= 1e300`, `p4 > 0`, `p5 > p4`, `p5 <= RC`. Kind 10: `p0 > 0`, `p0 <= 0.5`. TERM5 row 0's
//! `p2` is 0.0, or 3.0 under law 5. Kinds 7 and 8 stand under law 5 by law 4's rules.
//!
//! **14. The codes.** In `$ZW5`: `z_fit` reads 1, 5, 3, 2, 9, 4. 9: the triples' head words @8 to @87 are not those
//! of
//! `$JHEAD5` by bits. 3 is `n` under 58 or over 1,536. 7: a mask past law 4's nine bits or law 5's twelve. 10: law 4
//! is asked for and the last `y_fit`'s head is not record 2's: its arm, sine and cosine by bits, `d` 0, `C6` 0, cut
//! 8. In
//! `$YW5`: 3 is `n` under 137 or over 2,048; 8 is law 3 asked for on such a head. Code 10 and code 8 are read after 7
//! and before the law's own.
//!
//! **15. `j_own()`**, kJ/mol a molecule, the clouds' own energy: 0.0 unless TERM5 row 0's `p2` is 3.0. `g(rr) = irc
//! (2.1875 - (u (2.1875 - (u (1.3125 - (u 0.3125))))))`, `u = rr irc2`; `o` = `$m_OH`; `aa = (o o)`; the hydrogens'
//! square `hh = ((2 o) sinh)²`; `a = o sinh`, `b = (o cosh) - ((w 2) (o cosh))`, the seat's `ss = (a a) + (b b)`, `w`
//! the row's or 0.0. With `q0`, `q1` the species' charges and `g0 = g(0)`: `s = (0.5 (q0 q0)) g0`, `+ (0.5 (q1 q1))
//! g0` twice, `+ (q0 q1) g(ss)` twice, `+ (q1 q1) g(hh)`; the return is `-(p0 s)`.

use super::fit5y;
use super::fit5z;
use super::law::{self, Record, LREC_BYTES};
use super::poly5::{self, COL_POLY, LBANK4_BYTES, POLY, POLY_ROW, REC3};
use super::sum5::{self, put_row, COLS4, COL_SUM, FIELD_CUT, FIELD_ON, LBANK5_BYTES, SUM};
use super::*;

/// The far pull's kind and the seat's, and the cloud's word in TERM5's row 0.
pub const PULL: i32 = 9;
pub const SEAT: i32 = 10;
pub const CLOUD: f64 = 3.0;
/// The bits of `z_law`'s mask under law 5, and record 5's columns.
pub const COL_SEAT: i32 = 512;
pub const COL_PULL: i32 = 1024;
pub const COL_CLOUD: i32 = 2048;
pub const COLS5: i32 = COLS4 | COL_SEAT | COL_PULL | COL_CLOUD;
/// The far pull's switch, its start and its end (bohr).
pub const PULL_ON: f64 = 12.0;
pub const PULL_CUT: f64 = 14.0;
/// The head of both maps, its words' places, and the places of its three words in record 5.
pub const HEAD: usize = 128;
pub const AT_D: usize = 64;
pub const AT_C6: usize = 72;
pub const AT_CUT: usize = 80;
pub const REC_D: usize = 280;
pub const REC_C6: usize = 288;
pub const REC_CUT: usize = 296;
/// Record 5's place in the bank, and the bank's bytes with it.
pub const REC5: usize = LBANK5_BYTES;
pub const LBANK6_BYTES: usize = REC5 + LREC_BYTES;

/// The regions and the module's pages.
pub const JW5_BASE: u32 = 0x63D_0000;
pub const JHEAD5_BASE: u32 = 0x63D_0040;
pub const JROW5_BASE: u32 = 0x63D_00C0;
pub const SEAT5_BASE: u32 = 0x63D_1000;
pub const JGRID5_BASE: u32 = 0x63E_2000;
pub const JPHI5_BASE: u32 = 0x63E_A000;
pub const JTAB5_BASE: u32 = 0x63F_2000;
pub const YMAP5_BASE: u32 = 0x641_0000;
pub const YWORK5_BASE: u32 = 0x647_0000;
pub const ZMAP5_BASE: u32 = 0x67A_0000;
pub const ZWORK5_BASE: u32 = 0x681_0000;
pub const PAGES: u32 = 1679;
pub const ROW_BYTES: usize = 128;

/// The grid: its most points, one over its step (1/Å), and its table's words.
pub const POINTS: usize = 4096;
pub const INV: f64 = 4.0;
pub const TABLE: usize = 2 * POINTS;
const PI: f64 = 3.141592653589793;

// ------------------------------------------------------------------------------------------- the seat

/// What a head gives the fits: the charge, the seat's weight, `C6` and the cut.
#[derive(Clone, Copy, Debug)]
pub struct Head {
    pub q: f64,
    pub alpha: [f64; 3],
    pub arm: f64,
    pub sine: f64,
    pub cosine: f64,
    pub d: f64,
    pub c6: f64,
    pub cut: f64,
}

impl Head {
    pub fn read(b: &[u8]) -> Head {
        let w = |k: usize| get_f64(b, 8 * k);
        let alpha = [w(2), w(3), w(4)];
        Head { q: w(1), alpha, arm: w(5), sine: w(6), cosine: w(7), d: w(8), c6: w(9), cut: w(10) }
    }
    pub fn weight(&self) -> f64 {
        weight(self.d, self.arm, self.cosine)
    }
}

/// The weight of a hydrogen in the seat `d` up the bisector.
pub fn weight(d: f64, arm: f64, cosine: f64) -> f64 {
    d / ((2.0 * arm) * cosine)
}

/// The seat of a molecule of the sites O, H, H.
#[inline(always)]
pub fn seat(m: &[[f64; 3]; 3], w: f64) -> [f64; 3] {
    let v = 1.0 - (2.0 * w);
    std::array::from_fn(|c| ((v * m[0][c]) + (w * m[1][c])) + (w * m[2][c]))
}

// ------------------------------------------------------------------------------------------- the pass

/// Kind 1's lines: the row's cut and its words, and the cloud where it stands.
#[derive(Clone, Copy, Debug)]
pub struct Field {
    rc: f64,
    rc2: f64,
    irc: f64,
    irc2: f64,
    irc3: f64,
    pub cloud: bool,
}

impl Field {
    pub fn new(rc: f64, cloud: bool) -> Field {
        let irc = 1.0 / rc;
        let irc2 = 1.0 / (rc * rc);
        Field { rc, rc2: rc * rc, irc, irc2, irc3: irc * irc2, cloud }
    }
    /// The energy and the force over the length of charges whose product is `qq`, `r2` inside the cut.
    #[inline(always)]
    pub fn at(&self, qq: f64, r2: f64) -> (f64, f64) {
        let inv = 1.0 / r2.sqrt();
        if self.cloud {
            let u = r2 * self.irc2;
            let e = qq * (inv - self.own(u));
            let k = qq * ((inv * (inv * inv)) - (self.irc3 * (4.375 - (u * (5.25 - (u * 1.875))))));
            return (e, k);
        }
        let r = r2 * inv;
        let e = qq * ((inv - (1.0 / self.rc)) + ((r - self.rc) / self.rc2));
        (e, (qq * inv) * ((inv * inv) - (1.0 / self.rc2)))
    }
    /// The cloud's own potential at `u`, the square of a length over the cut's.
    #[inline(always)]
    fn own(&self, u: f64) -> f64 {
        self.irc * (2.1875 - (u * (2.1875 - (u * (1.3125 - (u * 0.3125))))))
    }
}

/// The far pull's row and the pass's three words of it.
#[derive(Clone, Copy, Debug)]
pub struct Pull {
    p0: f64,
    pub cut2: f64,
    v1: f64,
    d: f64,
}

impl Pull {
    pub fn new(p: [f64; 6]) -> Pull {
        let v1 = 1.0 / (p[4] * p[4]);
        let v0 = 1.0 / (p[5] * p[5]);
        Pull { p0: p[0], cut2: p[5] * p[5], v1, d: v1 - v0 }
    }
    /// The energy and the force over the length at the square `rr` of the oxygens' distance, inside the cut.
    #[inline(always)]
    pub fn at(&self, rr: f64) -> (f64, f64) {
        let v = 1.0 / rr;
        let (mut s, mut ds) = (0.0, 0.0);
        if !(v >= self.v1) {
            let t = (self.v1 - v) / self.d;
            let q = t * t;
            s = (q * t) * ((10.0 - (15.0 * t)) + (6.0 * q));
            ds = ((30.0 * q) * ((1.0 - t) * (1.0 - t))) / self.d;
        }
        let c = 1.0 - s;
        let v2 = v * v;
        let v3 = v2 * v;
        (-(self.p0 * (v3 * c)), -((2.0 * self.p0) * (v2 * (((3.0 * v2) * c) + (v3 * ds)))))
    }
}

/// What the pass reads of law 5. An earlier law has no seat, no pull and no cloud.
#[derive(Clone, Copy, Debug)]
pub struct Pass {
    pub field: Field,
    pub w: Option<f64>,
    pub pull: Option<Pull>,
}

type Sites = [[f64; 3]; 3];

/// The seats' field (part 7): five site pairs, their energy, their sizes, and their pushes onto the sites of the pair
/// unless it is Out. `qq` holds the products of the charges, `si` and `sj` the seats.
#[allow(clippy::too_many_arguments)]
pub fn seats(
    f: &Field,
    w: f64,
    qq: &[[f64; 3]; 3],
    (ri, si): (&Sites, &[f64; 3]),
    (rj, sj): (&Sites, &[f64; 3]),
    sh: [f64; 2],
    out: bool,
    fi: &mut Sites,
    fj: &mut Sites,
) -> (f64, f64) {
    let (mut e, mut size) = (0.0f64, 0.0f64);
    let mut p = [[0.0f64; 3]; 5];
    for (n, (a, b)) in [(0, 0), (0, 1), (0, 2), (1, 0), (2, 0)].into_iter().enumerate() {
        let x = if a == 0 { si } else { &ri[a] };
        let y = if b == 0 { sj } else { &rj[b] };
        let d = [(x[0] - y[0]) - sh[0], (x[1] - y[1]) - sh[1], x[2] - y[2]];
        let r2 = ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]);
        if r2 >= f.rc2 {
            continue;
        }
        let (en, k) = f.at(qq[a][b], r2);
        e = e + en;
        p[n] = [k * d[0], k * d[1], k * d[2]];
        size = size + ((p[n][0].abs() + p[n][1].abs()) + p[n][2].abs());
    }
    if out {
        return (e, 0.0);
    }
    let v = 1.0 - (2.0 * w);
    for c in 0..3 {
        let gi = (p[0][c] + p[1][c]) + p[2][c];
        let gj = (p[0][c] + p[3][c]) + p[4][c];
        fi[0][c] = fi[0][c] + (v * gi);
        fi[1][c] = (fi[1][c] + p[3][c]) + (w * gi);
        fi[2][c] = (fi[2][c] + p[4][c]) + (w * gi);
        fj[0][c] = fj[0][c] - (v * gj);
        fj[1][c] = (fj[1][c] - p[1][c]) - (w * gj);
        fj[2][c] = (fj[2][c] - p[2][c]) - (w * gj);
    }
    (e, size)
}

/// `$JTAB5` (part 10): a sheet's energy times its area at each step.
pub fn table(p: [f64; 6]) -> Vec<f64> {
    let (on, cut) = (p[4] * p[4], p[5] * p[5]);
    let (v1, v0) = (1.0 / on, 1.0 / cut);
    let d = v1 - v0;
    let poly = |t: f64| {
        let q = t * t;
        let f = q * q;
        let a = f * ((2.5 - (3.0 * t)) + q);
        let b = (f * t) * ((2.0 - (2.5 * t)) + ((6.0 / 7.0) * q));
        (v1 * a) - (d * b)
    };
    let all = poly(1.0);
    let base = 0.5 * (v0 * v0);
    let sheet = |k: usize| {
        let h = (k as f64) * 0.25;
        let hh = h * h;
        if hh <= on {
            return -((0.5 * p[0]) * (base + (d * all)));
        }
        let v = 1.0 / hh;
        if hh < cut {
            return -((0.5 * p[0]) * (base + (d * (all - poly((v1 - v) / d)))));
        }
        -((0.25 * p[0]) * (v * v))
    };
    (0..TABLE).map(|m| sheet(m.abs_diff(POINTS))).collect()
}

// ------------------------------------------------------------------------------------------- the words

/// `$JW5`, `$JHEAD5`, `$JROW5`, `$JTAB5` and the grid. All are empty in a module of an earlier tier.
#[derive(Clone, Debug, Default)]
pub struct Joined {
    points: i32,
    sheet: f64,
    pub head: Vec<u8>,
    /// The gate writes into it.
    pub row: Vec<u8>,
    pub tab: Vec<f64>,
    grid: Vec<f64>,
    phi: Vec<f64>,
}

impl Joined {
    /// The module is this tier's.
    pub fn here(&self) -> bool {
        !self.row.is_empty()
    }
}

impl Mirror {
    /// A fresh instance of this tier's module: the looks', with the bank's room for record 5 and the maps in the new
    /// head. `ymap` and `map` are the heads and the rows two data segments lay; the rest of each region is zero.
    pub fn new_joined(t: &Table5, l: &law::Table5l, xmap: &[u8], ymap: &[u8], map: &[u8]) -> Mirror {
        let mut m = Mirror::new_third(t, l, xmap, &[], &[]);
        m.laws.bank.resize(LBANK6_BYTES, 0);
        m.poly.work.o = fit5y::JOINED;
        m.sum.fit.o = fit5z::JOINED;
        let (pairs, triples) = (fit5y::JOINED.form, fit5z::JOINED.form);
        for (to, from, o) in [(&mut m.poly.map, ymap, pairs), (&mut m.sum.map, map, triples)] {
            assert!(from.len() <= o.bytes(), "a map holds {} bytes", from.len());
            *to = from.to_vec();
            to.resize(o.bytes(), 0);
        }
        m.joined.head = vec![0; HEAD];
        m.joined.row = vec![0; ROW_BYTES];
        m.joined.tab = vec![0.0; TABLE];
        m.joined.grid = vec![0.0; POINTS];
        m.joined.phi = vec![0.0; POINTS];
        m
    }

    /// `$JROW5`'s two rows: `kind` and `p0` to `p5`; kind 0 in a module of an earlier tier.
    fn joined_row(&self, i: usize) -> (i32, [f64; 6]) {
        if !self.joined.here() {
            return (0, [0.0; 6]);
        }
        let b = &self.joined.row[64 * i..];
        (get_i32(b, 0), std::array::from_fn(|k| get_f64(b, 16 + (8 * k))))
    }

    /// The pass's reading of the two rows and of the cloud's word.
    pub(super) fn joins(&self) -> Pass {
        let coul = self.row_of(COULOMB_SF);
        let cloud = self.joined.here() && coul.p[2] == CLOUD;
        let (nine, ten) = (self.joined_row(0), self.joined_row(1));
        Pass {
            field: Field::new(coul.p[1], cloud),
            w: (ten.0 == SEAT).then_some(ten.1[0]),
            pull: (nine.0 == PULL).then(|| Pull::new(nine.1)),
        }
    }

    /// The seat's weight in a pass, 0.0 without its row.
    pub(super) fn seat_weight(&self) -> f64 {
        let (kind, p) = self.joined_row(1);
        if kind == SEAT {
            p[0]
        } else {
            0.0
        }
    }

    /// Part 13: a row of kind 9 or 10, or the cloud's word, fails one of its rules.
    pub(super) fn joined_rows_bad(&self) -> bool {
        if !self.joined.here() {
            return false;
        }
        let five = self.l_now() == 5;
        let coul = self.row_of(COULOMB_SF).p;
        let cloud = coul[2] == 0.0 || (five && coul[2] == CLOUD);
        let bad = |i: usize| {
            let (kind, [p0, _, _, _, p4, p5]) = self.joined_row(i);
            (kind == PULL && !(five && i == 0 && p0.abs() <= law::AMP_MAX && p4 > 0.0 && p5 > p4 && p5 <= coul[1]))
                || (kind == SEAT && !(five && i == 1 && p0 > 0.0 && p0 <= 0.5))
        };
        !cloud || bad(0) || bad(1)
    }

    /// The head of the last `y_fit` is not record 2's: laws 3 and 4 are not its own.
    pub(super) fn head_is_wide(&self) -> bool {
        if !self.joined.here() {
            return false;
        }
        let h = Head::read(&self.joined.head);
        let r = Record::read(&self.laws.bank[cross::REC2..]);
        let shape = [(h.arm, r.oh), (h.sine, r.sinh), (h.cosine, r.cosh)];
        !(shape.iter().all(|(a, b)| a.to_bits() == b.to_bits()) && h.d == 0.0 && h.c6 == 0.0 && h.cut == poly5::CUT)
    }

    /// The triples' head is not the pairs'.
    pub(super) fn heads_differ(&self) -> bool {
        self.joined.here() && self.sum.map[8..88] != self.joined.head[8..88]
    }

    /// Record 5 (part 11), from record 4 and the triples' head.
    pub(super) fn record5(&mut self) {
        if !self.joined.here() {
            return;
        }
        let h = Head::read(&self.sum.map);
        let b = &mut self.laws.bank;
        b.copy_within(sum5::REC4..REC5, REC5);
        put_i32(b, REC5, 5);
        put_i32(b, REC5 + 4, COLS5);
        for (o, x) in [
            (120, h.arm),
            (128, h.sine),
            (136, h.cosine),
            (80, -(2.0 * h.q)),
            (88, h.q),
            (REC_D, h.d),
            (REC_C6, h.c6),
            (REC_CUT, h.cut),
        ] {
            put_f64(b, REC5 + o, x);
        }
        put_i32(b, 0, 6);
    }

    /// `z_law` for law 5 (part 12), past its mask's own refusal.
    pub(super) fn law_five(&mut self, off: i32, fnv: u64) -> i32 {
        if self.l_law(5, off & 127, fnv) != 0 {
            return -1;
        }
        self.laws.off = off;
        self.cross.argmin = 0;
        let bytes = self.laws.bank[REC5..LBANK6_BYTES].to_vec();
        let r = Record::read(&bytes);
        let (l, cut) = (r.unit_l, get_f64(&bytes, REC_CUT));
        let at = TERM5_OFF + 64 * POLY_ROW;
        self.const5[at..at + 64].fill(0);
        if off & COL_POLY == 0 {
            let rate = get_f64(&self.poly.tab, 8);
            let p = [r.unit_e, 1.0 / l, rate, 0.0, (cut - poly5::BAND) * l, cut * l];
            put_row(&mut self.const5[at..at + 64], POLY, r.fseam, p);
        }
        self.sum.row.fill(0);
        if off & COL_SUM == 0 {
            let (a, b) = (get_f64(&self.sum.tab, 8), get_f64(&self.sum.tab, 16));
            put_row(&mut self.sum.row, SUM, r.fseam, [r.unit_e, 1.0 / l, a, b, FIELD_ON * l, FIELD_CUT * l]);
        }
        if off & COL_CLOUD == 0 {
            put_f64(&mut self.const5, TERM5_OFF + 16 + 16, CLOUD);
        }
        self.joined.row.fill(0);
        let (d, c6) = (get_f64(&bytes, REC_D), get_f64(&bytes, REC_C6));
        if off & COL_PULL == 0 && c6 != 0.0 {
            let ll = l * l;
            let p = [(r.unit_e * c6) * ((ll * ll) * ll), 0.0, 0.0, 0.0, PULL_ON * l, PULL_CUT * l];
            put_row(&mut self.joined.row[..64], PULL, r.fseam, p);
            self.joined.tab = table(p);
        }
        if off & COL_SEAT == 0 && d != 0.0 {
            put_row(&mut self.joined.row[64..], SEAT, r.fseam, [weight(d, r.oh, r.cosh), 0.0, 0.0, 0.0, 0.0, 0.0]);
        }
        0
    }

    /// The sheets (part 9), after the walls: their forces on the oxygens' z times `wf`, their energy and their
    /// forces' sizes.
    pub(super) fn sheets(&mut self, wf: Option<f64>) -> (f64, f64) {
        let n = self.n5;
        let place = |z: f64| {
            let s = z * INV;
            let c = s.round_ties_even();
            (c, s - c)
        };
        let (mut lo, mut hi) = (f64::INFINITY, f64::NEG_INFINITY);
        for i in 0..n {
            let (c, _) = place(self.r5[3 * i][2]);
            lo = if c < lo { c } else { lo };
            hi = if c > hi { c } else { hi };
        }
        let points = (hi - lo) + 3.0;
        assert!(points <= POINTS as f64, "the sheets' grid has {points} points");
        let g = points as usize;
        let j = &mut self.joined;
        j.grid[..g].fill(0.0);
        for i in 0..n {
            let (c, x) = place(self.r5[3 * i][2]);
            let at = (c - lo) as usize;
            j.grid[at] = j.grid[at] + (0.5 * ((0.5 - x) * (0.5 - x)));
            j.grid[at + 1] = j.grid[at + 1] + (0.75 - (x * x));
            j.grid[at + 2] = j.grid[at + 2] + (0.5 * ((0.5 + x) * (0.5 + x)));
        }
        let mut sum = 0.0f64;
        for a in 0..g {
            let mut p = 0.0f64;
            for b in 0..g {
                p = p + (j.grid[b] * j.tab[(POINTS + a) - b]);
            }
            j.phi[a] = p;
            sum = sum + (j.grid[a] * p);
        }
        let ca = PI / (self.side5 * self.side5);
        let mut size = 0.0f64;
        for i in 0..n {
            let (c, x) = place(self.r5[3 * i][2]);
            let at = (c - lo) as usize;
            let s = (((x - 0.5) * j.phi[at]) + ((-2.0 * x) * j.phi[at + 1])) + ((x + 0.5) * j.phi[at + 2]);
            let mut f = -((8.0 * ca) * s);
            if let Some(w) = wf {
                f = f * w;
            }
            self.f5[3 * i][2] = self.f5[3 * i][2] + f;
            size = size + f.abs();
        }
        j.points = g as i32;
        j.sheet = ca * sum;
        (j.sheet, size)
    }

    // ---------------------------------------------------------- the calls

    /// `j_own() -> f64` (part 15): the clouds' own energy, kJ/mol a molecule.
    pub fn j_own(&self) -> f64 {
        let f = self.joins().field;
        if !f.cloud {
            return 0.0;
        }
        let g = |rr: f64| f.own(rr * f.irc2);
        let (o, w) = (self.oh5, self.seat_weight());
        let h = (2.0 * o) * self.sinh();
        let a = o * self.sinh();
        let up = o * self.cosh();
        let b = up - ((w * 2.0) * up);
        let (q0, q1) = (self.charge(0), self.charge(1));
        let at = g((a * a) + (b * b));
        let mut s = (0.5 * (q0 * q0)) * g(0.0);
        s = s + ((0.5 * (q1 * q1)) * g(0.0));
        s = s + ((0.5 * (q1 * q1)) * g(0.0));
        s = s + ((q0 * q1) * at);
        s = s + ((q0 * q1) * at);
        s = s + ((q1 * q1) * g(h * h));
        -(self.row_of(COULOMB_SF).p[0] * s)
    }
    /// `j_sheet() -> f64`: the sheets' energy in the last pass that had them (kJ/mol).
    pub fn j_sheet(&self) -> f64 {
        self.joined.sheet
    }
    /// `j_points() -> i32`: the points of that pass's grid.
    pub fn j_points(&self) -> i32 {
        self.joined.points
    }
    /// `j_hash() -> i64`: one FNV-1a 64 over `$JHEAD5`, record 5 and `$JROW5`.
    pub fn j_hash(&self) -> u64 {
        fnv_bytes(&[&self.joined.head[..], &self.laws.bank[REC5..LBANK6_BYTES], &self.joined.row[..]].concat())
    }
    /// The digest of the thirds' second fit, i64 at `$ZCON5` + 576.
    pub fn j_digest(&self) -> u64 {
        get_u64(&self.sum.con, 576)
    }
}

const _: () = assert!(LBANK4_BYTES == sum5::REC4 && REC3 < REC5 && COLS5 == 3997);

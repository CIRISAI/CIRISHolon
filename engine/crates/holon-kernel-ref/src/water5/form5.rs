//! The forming of law 7 (`engine/kernel/briefs/FINE.md`, brief 31, B7 and B9 to B11): a host hands over solved rows a
//! room at a time, and the near third's 748 numbers, the wider space's shift of them, `C9`, and the pair's 396
//! numbers with `C6` come out. The referee of the pass is `fine5.rs`.
//!
//! `src_s5s/9e_form5.wat` is typed from this file, operation for operation. What S5u's fits read of a row stands in
//! `fit5u.rs` and `fit5y.rs` and is called there: a molecule, the charges, the walls, the plain field, the bending, a
//! contact's four coordinates, a pair's weight. Everything is in bohr and hartree unless a line says other.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential (`atom4::exp_k`). The
//! parentheses of an expression are its order. A sum starts at +0.0 and takes its terms in rising order. **No sum is
//! split into lanes.** Two lanes hold two whole sums, so a text takes the rows and the columns in blocks of any size
//! with the same bits, as long as each entry meets its terms in rising order. `x + y + z` of a vector is `((x x') +
//! (y y')) + (z z')`. The lanes of the text:
//!
//! | step | a sum's terms, in order | two lanes hold |
//! |---|---|---|
//! | the normal sums | the lines of a fold as they come: a row alone one, a twin its mean and then its difference | two columns of a row of the square, tiles of 4 by 4 |
//! | the factor | the columns before the entry's own | two rows of one column, tiles of 4 by 4 |
//! | the answer | the columns before; the rows past, rising | two rows; one lane |
//! | a row left out | the numbers, rising | two ridges |
//! | the shells, the draws | the rows as they come | two ridges |
//!
//! **1. A row of the room**, 256 bytes: the coordinates from word 0, 18 or 27; the line, word 27; the second word,
//! 28; how many such a molecule meets, `c`, 29; the draw, i32 @240, 0 to 31; the flag, i32 @244: its low two bits 0 a
//! row alone, 1 and 2 the two spreads of a twin, next to each other in one room; plus 4 where the second word stands;
//! the logarithm of the two spreads, `ln`, word 31. A row alone or a twin is a unit. The fold of a unit is its place
//! in the stream, from 0, less the tens in it.
//!
//! **2. What `i` gathers of `j`**, 68 places: the even kind's 28 @0, the across kind's 20 @28, the out kind's 15 @48,
//! the both kind's 5 @63 ([`gather`]). From S5u's 40 words `v` come the contacts' at the first size, `v k`, `k =
//! e^3.6`, the oxygens' line and the plain field as they stand. The contacts at the second size are made here: under
//! 8 bohr `t = switch(L, 6) e^(-(1.5 (L - 3.6)))`, `u` the unit line from the taker's oxygen, `c = -(u arm)`;
//! hydrogen 1 first, the given before the taken. Under 14 bohr of the oxygens, with `s2 = switch(R, 12)` and `d` the
//! seat of `i` less a charge of `j`, `p = d e`: `zz = zz + (q ((b2 (pz pz)) - b1))`, `xx` the same, `xz = xz + (q (b2
//! (px pz)))`, `yz`, `xy` the same, each times `s2` at the end. The four sources ([`slopes`]) have `d` from seat to
//! seat, `g2 = 1 / (d d)`, `g1 = sqrt(g2)`, `g5 = (g1 g2) g2`, `g7 = g5 g2`, `a`, `b`, `h` the line on `j`'s `z`,
//! `x`, `y`; a place is `-(s2 ((slope) e))`.
//!
//! **3. A triple's columns**, 748: over the kinds and `m <= n` within one, the seat's corners (19, 12, 8) left out:
//! for each water `x_m y_n`, plus `x_n y_m` where `m` is not `n`, `x` and `y` what it gathers of the other two; the
//! three waters `(t0 + t1) + t2`. The nine plain places have no switch in a row. Its line is word 27 less the
//! bending's third.
//!
//! **4. A pair's columns**, 396, in the record's order: the contacts' 204, `x = e^(-(0.6 L))`, the powers `x`, `x x`,
//! `x (x x)`, `(x x)(x x)`, `(x x)(x (x x))`, `(x (x x))(x (x x))`, each times the contact's switch, then times the
//! 34 shapes of `fit5y::monomials`; the turnings' 76 ([`turnings`]), `x = e^(-(0.6 R))`, its powers one before times
//! `x`, each times `switch(R, 12)`; the sources' four ([`pots`]), whole; the finer pull's three ([`finer`]), times
//! the switch; the pair's own squares, 109, over the field's places (19, 12, 8, 3 on) with the seat's corners left
//! out: `(x_m x_n) + (y_m y_n)`, and half of it where `m` is `n`, `x` and `y` the two waters' and the nine plain ones
//! times `switch(R, 12)`. An own number is an entry of the square `D` of `1/2 f D f`.
//!
//! **5. A pair's line**: `((((E - U) - G) - own) - past)`, and in a pass `+ (C6' v6)`, `v6 = (v v) v`, `v = 1 / RR`
//! of the oxygens. `past` is what the near third leaves two waters past 12 bohr: `0.5 (((F C F) - (f C f)) + the
//! same of the other)`, `F` the field's places with the nine plain ones whole and `f` with them switched, 0.0 under
//! 12. The walls are record 1's.
//!
//! **6. The weights.** A shell's is the root of the mean square of `b d` over its rows, `d` what is left out in the
//! pass before, `b` 1.0 for a triple and `fit5y::weight(E)` for a pair. An empty shell has the one before it, the
//! first ones that of the first filled; a size of 0.0 is 1.0. At pass 1 every shell has one size, the root of the
//! mean square of `b d` over all rows, `d` the lines: from the shells' own lines the first pairs' shell comes to its
//! place in seven passes, and from one size in three. A row's weight is `w = b / shell`; a twin's `w = sqrt(w0 w1)`.
//! A twin enters as `(z0 + z1) wp` and `(z1 - z0) wm`, `wp = 2^(-1/2) w`, `wm = wp sqrt(mu)`. `mu` is 1 at pass 1,
//! then the sum over the shells of the first spread's shell of `A / s^2` over that of `B / s^2`, `A` the sum of `(b0
//! d0 + b1 d1)^2`, `B` that of `(b1 d1 - b0 d0)^2`.
//!
//! **7. The sums** of a fold: the square, the right side, and the scales' `(z w)^2`, a twin's `((z0 + z1) wp)^2` and
//! then `((z1 - z0) wp)^2`. The whole is the folds' sum, rising. `s = 1 / sqrt(sum / n)`, 1.0 where the sum is 0.0.
//!
//! **8. The liquid's rows**, for the pairs. A draw of 20 twins or more has two: its push, `sum (c / ln) (z1 - z0)`,
//! and its energy, `sum (0.5 c) (z0 + z1)`, kept by folds, times `((all / kept) 10) / noise`. The noise is the root
//! of `sum p^2 - (sum p)^2 / m` over the draw's twins, `p` the same words of what is left out.
//!
//! **9. A fit** leaves fold `f` out: the whole less the fold's sums, plus the liquid's rows, then `(N s_j) s_k`, the
//! diagonal plus the ridge times all rows; the factor by columns; the two triangles; `x s`. A ridge that gives a
//! factor in every fold is scored by the mean of `(w d)^2`, and the least, the first of equals, is the pass's.
//!
//! **10. `C6'`**: over the pairs past 17 bohr `-((sum y v6) - (sum_m k_m (sum V_m v6))) / (sum v6 v6)`, `y` the line
//! without the pull, `V_m` the sources' columns, `k` the sources of the pass before, 0.0 at first. Without such a
//! pair it is the head's. `C6 = C6' + (((2 alpha) mu) mu)`. **`C9`** is `(sum F y) / (sum F F)`, `F = ((1 + (3 cos
//! cos cos)) / (r1 r2 r3)^3) f f f` over the seats, `f = 1 - e^(-(b r)) sum_(0..6) (b r)^m / m!`.
//!
//! **11. The record** is the head and the numbers as `$SNUM5` has them, then their digest. What a forming
//! tells is 256 words, 64 a kind ([`Form::s_left`]).
//!
//! **12. The pins' forming** ([`pins`]). Its rows are S5u's two maps, `$YMAP5` (the head, rows of 176 bytes) and
//! `$ZMAP5` (the head, rows of 256), read where a module has them. Row `i` of a stream is row `i` of its map, `g = i
//! / 4` whole, `m = i - 4 g`: the coordinates; the line, a pair's `(@144 + @152) + @160`, a triple's `@216`; the
//! second word, 0.0 for a pair and a triple's `@240`; `c = 1 + (g less the sevens in it)`; the draw, `g` less the
//! fives in it; the flag 1, 2, 0, 0 for `m` 0 to 3, plus 4 for a triple of an even `g`; `ln` 0.03 on a twin and 0.0
//! on a row alone. The head is `$ZMAP5`'s first 128 bytes. The streams are 1,000 triples (kinds 0 and 1), the first
//! 40 of them, each with the line `@240` and the flag 0 (kind 2), and 400 pairs (kind 3), one room each. A step is
//! `[call, arguments, answer]`, an f64 by its bits; `@room` lays `n` rows of a kind's stream, `@head` the head,
//! `@flag` an i32 at a byte of the room.
//!
//! **13. The pulls' kinds** (`PULLS.md`, brief 32), 4 to 22: a pull's targets by its parts, and the own word. Their
//! columns, lines and record are `pull4.rs`'s, their head is that record's, and everything else is shared.

use super::fit5u::{self, Lines, Lot, JOIN};
use super::fit5y::{coordinates, weight, Row};
use super::pull4;
use super::seat5;
use super::*;
use crate::atom4::exp_k;

/// The room: its rows and a row's bytes.
pub const ROOM: usize = 2048;
pub const ROW: usize = 256;
/// The kinds of a stream: the thirds, the wider space's shift, the deep triples, the pairs; and their numbers.
pub const THIRDS: usize = 0;
pub const SHIFT: usize = 1;
pub const DEEP: usize = 2;
pub const PAIRS: usize = 3;
pub const NUMS: [usize; 4] = [748, 748, 0, 396];
/// The ridges of a kind are `1 / t`, `t` from this down by tens; and how many.
pub const FIRST: [f64; 4] = [1.0e7, 1.0e4, 0.0, 1.0e10];
pub const RIDGES: [usize; 4] = [4, 3, 0, 4];
/// The pulls' first kind, the own word's, and how many kinds there are.
pub const PULLS: usize = 4;
pub const OWN: usize = 22;
pub const KINDS: usize = 23;
/// The numbers of a kind.
pub fn nums(kind: usize) -> usize {
    match kind {
        0..PULLS => NUMS[kind],
        OWN => NUMS[THIRDS],
        _ => pull4::WIDTHS[kind - PULLS],
    }
}
/// The first `t` of a kind's ridges, and how many ridges it has.
fn ridges(kind: usize) -> (f64, usize) {
    match kind {
        0..PULLS => (FIRST[kind], RIDGES[kind]),
        4..10 => (1.0e7, 4),
        _ => (1.0e4, 4),
    }
}
pub const FOLDS: usize = 10;
pub const PASSES: usize = 4;
pub const DRAWS: usize = 32;
/// The fewest twins of a draw whose sums over the liquid are held.
pub const TWINS: f64 = 20.0;
/// The shells, and the edges of a pair's (Å), by its oxygens; a triple's are `fit5u::EDGES`, by its middle side.
pub const SHELLS: usize = 12;
pub const EDGE2: [f64; 11] = [2.6, 2.75, 2.9, 3.1, 3.3, 3.7, 4.2, 4.8, 5.6, 6.4, 7.4];
/// Å in a bohr; kJ/mol in a hartree; MPa for a kJ/mol a molecule of a liquid's spread.
pub const UNIT: f64 = 0.529177210903;
pub const KJ: f64 = 2625.499639479163;
pub const PUSH: f64 = 19.6;
/// `C6` is read past this distance (bohr).
pub const FAR: f64 = 17.0;
/// The kinds of a gathered row: their places, lengths, the first place of the field, the seat's corner.
pub const AT: [usize; 4] = [0, 28, 48, 63];
pub const LEN: [usize; 4] = [28, 20, 15, 5];
pub const FIELD: [usize; 4] = [19, 12, 8, 3];
pub const SEAT: [usize; 4] = [19, 12, 8, 99];
/// The nine plain places.
pub const PLAIN: [usize; 9] = [19, 20, 21, 40, 41, 42, 56, 57, 66];
/// The places in the record: the squares, the pair's own, the pair's 287, the digest; and its bytes.
pub const SQ: [usize; 4] = [0, 784, 1184, 1409];
pub const SQUARES: usize = 1434;
pub const AT_C: usize = 128;
pub const AT_D: usize = AT_C + (8 * SQUARES);
pub const AT_P: usize = AT_D + (8 * SQUARES);
pub const AT_FNV: usize = AT_P + (8 * 287);
pub const RECORD: usize = AT_FNV + 8;
/// The words of `s_left` that S5s's kinds have; the pulls' stand past them.
pub const LEFTS: usize = 256;

type V3 = [f64; 3];
/// What a molecule gathers of one other.
pub type Gather = [f64; 68];

#[inline(always)]
pub(super) fn dot(a: &V3, b: &V3) -> f64 {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}
#[inline(always)]
pub(super) fn less(a: &V3, b: &V3) -> V3 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
#[inline(always)]
pub(super) fn times(a: &V3, k: f64) -> V3 {
    [a[0] * k, a[1] * k, a[2] * k]
}

/// The switch from 1 at `on` to 0 two bohr past it, `fit5u`'s.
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

/// The shell of a pair by its oxygens (bohr).
fn shell2(r: f64) -> usize {
    let r = r * UNIT;
    EDGE2.iter().filter(|&&e| r >= e).count()
}

// ------------------------------------------------------------------------------------------- a row

/// A molecule: its sites, the places of its charges, its axes, as `fit5u::body` forms them.
#[derive(Clone, Copy, Debug)]
pub(super) struct Water {
    pub(super) r: [V3; 3],
    x: [V3; 3],
    pub(super) e: [V3; 3],
}

pub(super) fn water(l: &Lines, m: &[f64]) -> Water {
    let two = 2.0 * l.h.arm;
    let (kx, kz) = (1.0 / (two * l.h.sine), 1.0 / (two * l.h.cosine));
    let r: [V3; 3] = std::array::from_fn(|s| std::array::from_fn(|c| m[(3 * s) + c]));
    let z: V3 = std::array::from_fn(|c| kz * ((r[1][c] + r[2][c]) - (2.0 * r[0][c])));
    let x: V3 = std::array::from_fn(|c| kx * (r[1][c] - r[2][c]));
    let y = [(z[1] * x[2]) - (z[2] * x[1]), (z[2] * x[0]) - (z[0] * x[2]), (z[0] * x[1]) - (z[1] * x[0])];
    Water { r, x: [seat5::seat(&r, l.w), r[1], r[2]], e: [x, y, z] }
}

/// `b1` and `b2` of a charge, `fit5u`'s cloud.
fn cloud(l: &Lines, r2: f64) -> [f64; 2] {
    if r2 < l.rs * l.rs {
        let i1 = 1.0 / l.rs;
        let i2 = i1 * i1;
        let i3 = i2 * i1;
        let i5 = i3 * i2;
        let u = r2 * i2;
        return [i3 * (4.375 - (u * (5.25 - (u * 1.875)))), i5 * (10.5 - (u * 7.5))];
    }
    let g = 1.0 / r2;
    let b1 = g * g.sqrt();
    [b1, (3.0 * b1) * g]
}

/// The slopes of the four sources' potentials at `d` past the seat of `j` (part 2).
fn slopes(d: &V3, j: &Water) -> [V3; 4] {
    let r2 = dot(d, d);
    let g2 = 1.0 / r2;
    let g1 = g2.sqrt();
    let g5 = (g1 * g2) * g2;
    let g7 = g5 * g2;
    let (a, b, h) = (dot(d, &j.e[2]), dot(d, &j.e[0]), dot(d, &j.e[1]));
    let aa = a * a;
    let q = (b * b) - (h * h);
    let f0 = (3.0 * aa) - r2;
    let f2 = a * ((5.0 * aa) - (3.0 * r2));
    let k = [
        [100.0 * ((6.0 * a) * g5), 0.0, 0.0, 100.0 * (-(2.0 * g5) - ((5.0 * f0) * g7))],
        [0.0, 100.0 * ((2.0 * b) * g5), 100.0 * (-(2.0 * h) * g5), 100.0 * (-(5.0 * q) * g7)],
        [
            300.0 * (((15.0 * aa) - (3.0 * r2)) * g7),
            0.0,
            0.0,
            300.0 * (-((6.0 * a) * g7) - (((7.0 * f2) * g7) * g2)),
        ],
        [
            300.0 * (q * g7),
            300.0 * (((2.0 * a) * b) * g7),
            300.0 * (-((2.0 * a) * h) * g7),
            300.0 * (-(((7.0 * a) * q) * g7) * g2),
        ],
    ];
    k.map(|[z, x, y, r]| {
        std::array::from_fn(|c| (((z * j.e[2][c]) + (x * j.e[0][c])) + (y * j.e[1][c])) + (r * d[c]))
    })
}

/// The hydrogens of `a` at the oxygen of `b` at the second size: into `va` the given, into `vb` the taken (part 2).
fn second(l: &Lines, a: &Water, b: &Water, va: &mut Gather, vb: &mut Gather) {
    let ka = 1.0 / l.h.arm;
    let mut sign = 1.0;
    for h in 1..3 {
        let d = less(&a.r[h], &b.r[0]);
        let len = dot(&d, &d).sqrt();
        if len < 8.0 {
            let u = times(&d, 1.0 / len);
            let t = switch(len, 6.0) * exp_k(-(1.5 * (len - 3.6)));
            let co = -dot(&u, &times(&less(&a.r[h], &a.r[0]), ka));
            let (x, y, p) = (dot(&u, &b.e[0]), dot(&u, &b.e[1]), dot(&u, &b.e[2]));
            let tc = t * co;
            let tp = t * p;
            va[13] = va[13] + t;
            va[14] = va[14] + tc;
            va[15] = va[15] + tp;
            va[36] = va[36] + (sign * t);
            va[37] = va[37] + (sign * tc);
            va[38] = va[38] + (sign * tp);
            va[55] = va[55] + (t * -dot(&u, &a.e[1]));
            vb[16] = vb[16] + t;
            vb[17] = vb[17] + tc;
            vb[18] = vb[18] + tp;
            vb[39] = vb[39] + (t * x);
            vb[54] = vb[54] + (t * y);
        }
        sign = -1.0;
    }
}

/// S5u's 40 words at their places among the 68: the word, the place, and whether it is a contact's.
const OLD: [(usize, usize, bool); 39] = [
    (0, 0, true),
    (1, 1, true),
    (2, 2, true),
    (3, 3, true),
    (4, 4, true),
    (5, 5, true),
    (6, 6, true),
    (7, 7, true),
    (8, 8, true),
    (9, 9, false),
    (10, 10, false),
    (11, 11, false),
    (12, 12, false),
    (13, 19, false),
    (14, 20, false),
    (15, 21, false),
    (16, 28, true),
    (17, 29, true),
    (18, 30, true),
    (19, 31, true),
    (20, 32, true),
    (21, 33, true),
    (22, 34, false),
    (23, 35, false),
    (24, 40, false),
    (25, 41, false),
    (26, 42, false),
    (28, 48, true),
    (29, 49, true),
    (30, 50, true),
    (31, 51, true),
    (32, 52, false),
    (33, 53, false),
    (34, 56, false),
    (35, 57, false),
    (36, 63, true),
    (37, 64, true),
    (38, 65, false),
    (39, 66, false),
];

/// The field's slopes and the four sources, what `i` gathers of `j`; `s2` the oxygens' switch (part 2).
fn finest(l: &Lines, i: &Water, j: &Water, s2: f64, v: &mut Gather) {
    let charge = [-(2.0 * l.h.q), l.h.q, l.h.q];
    let mut g = [0.0f64; 5];
    for t in 0..3 {
        let d = less(&i.x[0], &j.x[t]);
        let [b1, b2] = cloud(l, dot(&d, &d));
        let q = charge[t];
        let (px, py, pz) = (dot(&d, &i.e[0]), dot(&d, &i.e[1]), dot(&d, &i.e[2]));
        g[0] = g[0] + (q * ((b2 * (pz * pz)) - b1));
        g[1] = g[1] + (q * ((b2 * (px * px)) - b1));
        g[2] = g[2] + (q * (b2 * (px * pz)));
        g[3] = g[3] + (q * (b2 * (py * pz)));
        g[4] = g[4] + (q * (b2 * (px * py)));
    }
    for (k, at) in [22, 23, 43, 58, 67].into_iter().enumerate() {
        v[at] = g[k] * s2;
    }
    let k = slopes(&less(&i.x[0], &j.x[0]), j);
    for m in 0..4 {
        v[24 + m] = -(s2 * dot(&k[m], &i.e[2]));
        v[44 + m] = -(s2 * dot(&k[m], &i.e[0]));
        v[59 + m] = -(s2 * dot(&k[m], &i.e[1]));
    }
}

/// The two gatherings of a pair, `old` S5u's words of it, the plain field whole (part 2); and the oxygens' distance.
pub(super) fn gather(l: &Lines, a: &Water, b: &Water, old: &[Lot; 2]) -> ([Gather; 2], f64) {
    let k = exp_k(3.6);
    let mut v = [[0.0f64; 68]; 2];
    for e in 0..2 {
        for (from, to, contact) in OLD {
            v[e][to] = if contact { old[e][from] * k } else { old[e][from] };
        }
    }
    let [va, vb] = &mut v;
    second(l, a, b, va, vb);
    second(l, b, a, vb, va);
    let d = less(&b.r[0], &a.r[0]);
    let r = dot(&d, &d).sqrt();
    if r < 14.0 {
        let s2 = switch(r, 12.0);
        finest(l, a, b, s2, va);
        finest(l, b, a, s2, vb);
    }
    (v, r)
}

/// The pairs a molecule of a triple stands in, and its end in each.
const LOTS: [[(usize, usize); 2]; 3] = [[(0, 0), (1, 0)], [(0, 1), (2, 0)], [(1, 1), (2, 1)]];

/// A triple's 748 columns (part 3) into `z`; it gives the bending's third.
pub fn triple(l: &Lines, m: &[f64], z: &mut [f64]) -> f64 {
    let (met, bent) = fit5u::triple(l, m);
    let w = [0, 9, 18].map(|k| water(l, &m[k..k + 9]));
    let g = JOIN.map(|(k, i, j)| gather(l, &w[i], &w[j], &met[k].v).0);
    let mut j = 0;
    for q in 0..4 {
        for m in AT[q]..AT[q] + LEN[q] {
            for n in m..AT[q] + LEN[q] {
                if m == n && m == AT[q] + SEAT[q] {
                    continue;
                }
                let t = LOTS.map(|p| {
                    let [x, y] = p.map(|(at, end)| &g[at][end]);
                    let first = x[m] * y[n];
                    if m == n { first } else { first + (x[n] * y[m]) }
                });
                z[j] = (t[0] + t[1]) + t[2];
                j += 1;
            }
        }
    }
    bent
}

/// The nineteen shapes of two waters' turnings, `u` the unit line from the first's oxygen to the second's.
fn turnings(a: &Water, b: &Water, u: &V3) -> [f64; 19] {
    let p = dot(u, &a.e[2]);
    let q = -dot(u, &b.e[2]);
    let g = dot(&a.e[2], &b.e[2]);
    let (n, m) = (dot(u, &a.e[1]), dot(u, &b.e[1]));
    let (n, m) = (n * n, m * m);
    let (pp, qq, pq, s) = (p * p, q * q, p * q, p + q);
    [
        1.0,
        s,
        pp + qq,
        pq,
        g,
        g * g,
        g * s,
        n + m,
        (n * p) + (m * q),
        (n * q) + (m * p),
        n * m,
        (pp * p) + (qq * q),
        pq * s,
        g * pq,
        g * (pp + qq),
        (g * g) * s,
        (pp * pp) + (qq * qq),
        pp * qq,
        g * (n + m),
    ]
}

/// The potentials of the four sources of `j` at the three charges of `i`, added to `v`.
fn pots(l: &Lines, i: &Water, j: &Water, v: &mut [f64; 4]) {
    let charge = [-(2.0 * l.h.q), l.h.q, l.h.q];
    for s in 0..3 {
        let d = less(&i.x[s], &j.x[0]);
        let r2 = dot(&d, &d);
        let g2 = 1.0 / r2;
        let g5 = (g2.sqrt() * g2) * g2;
        let g7 = g5 * g2;
        let (a, b, h) = (dot(&d, &j.e[2]), dot(&d, &j.e[0]), dot(&d, &j.e[1]));
        let aa = a * a;
        let q = (b * b) - (h * h);
        let w = [
            100.0 * (((3.0 * aa) - r2) * g5),
            100.0 * (q * g5),
            300.0 * ((a * ((5.0 * aa) - (3.0 * r2))) * g7),
            300.0 * ((a * q) * g7),
        ];
        for m in 0..4 {
            v[m] = v[m] + (charge[s] * w[m]);
        }
    }
}

/// The finer pull's three columns, whole: `d_n (9 / R)^n` for `n` 6, 8 and 10.
pub(super) fn finer(r: f64) -> [f64; 3] {
    let ex = exp_k(-r);
    let (mut t, mut sum) = (1.0f64, 1.0f64);
    let mut d = [0.0f64; 3];
    for m in 1..11 {
        t = t * (r * (1.0 / (m as f64)));
        sum = sum + t;
        if m >= 6 && m % 2 == 0 {
            d[(m - 6) / 2] = 1.0 - (ex * sum);
        }
    }
    let u = 9.0 / r;
    let u2 = u * u;
    let c6 = (u2 * u2) * u2;
    let c8 = c6 * u2;
    [d[0] * c6, d[1] * c8, d[2] * (c8 * u2)]
}

/// `f C f` over the field's places of a gathering, `c` four squares as the record has them (part 5).
fn along(c: &[f64], f: &Gather) -> f64 {
    let mut e = 0.0f64;
    for q in 0..4 {
        for m in FIELD[q]..LEN[q] {
            let mut x = 0.0f64;
            for n in FIELD[q]..LEN[q] {
                x = x + (c[(SQ[q] + (LEN[q] * m)) + n] * f[AT[q] + n]);
            }
            e = e + (x * f[AT[q] + m]);
        }
    }
    e
}

/// What a pair's row has beside its columns: the parts that come off its line, `v6`, the oxygens' distance.
#[derive(Clone, Copy, Debug)]
pub struct Parts {
    pub charges: f64,
    pub walls: f64,
    pub own: f64,
    pub past: f64,
    pub v6: f64,
    pub r: f64,
}

/// A pair's 396 columns (part 4) into `z`, and its parts (part 5); `c` the near third's squares.
pub fn pair(l: &Lines, walls: &[f64; 6], c: &[f64], m: &[f64], z: &mut [f64]) -> Parts {
    let none = [0.0f64; fit5u::TAB_WORDS];
    let [charges, wall, _, own] = fit5u::parts(l, walls, &none, m);
    let (a, b) = (fit5u::body(l, &m[0..9]), fit5u::body(l, &m[9..18]));
    let met = fit5u::met(l, &a, &b);
    let (a, b) = (water(l, &m[0..9]), water(l, &m[9..18]));
    let (g, r) = gather(l, &a, &b, &met.v);
    // the contacts
    let site: Row = std::array::from_fn(|k| if k < 18 { m[k] } else { 0.0 });
    let co = coordinates(&site, l.h.cut);
    z[..204].fill(0.0);
    for k in 0..4 {
        let w = &co[5 * k..][..5];
        if w[0] < l.h.cut {
            let x = exp_k(-(0.6 * w[0]));
            let x2 = x * x;
            let x3 = x * x2;
            let p = [x, x2, x3, x2 * x2, x2 * x3, x3 * x3].map(|p| w[4] * p);
            let t = shapes(w[1], w[2], w[3]);
            for h in 0..6 {
                for i in 0..34 {
                    z[(34 * h) + i] = z[(34 * h) + i] + (p[h] * t[i]);
                }
            }
        }
    }
    // the turnings and the finer pull
    let sw = switch(r, 12.0);
    let d = less(&b.r[0], &a.r[0]);
    let t = turnings(&a, &b, &times(&d, 1.0 / r));
    let x = exp_k(-(0.6 * r));
    let mut h = sw * x;
    for k in 0..4 {
        for i in 0..19 {
            z[204 + (19 * k) + i] = h * t[i];
        }
        h = h * x;
    }
    // the sources, whole
    let mut v = [0.0f64; 4];
    pots(l, &a, &b, &mut v);
    pots(l, &b, &a, &mut v);
    let y = 4.0 / r;
    let y2 = y * y;
    let y4 = y2 * y2;
    let damp = 1.0 / (1.0 + (y4 * y4));
    for i in 0..4 {
        z[280 + i] = v[i] * damp;
    }
    let f = finer(r);
    for i in 0..3 {
        z[284 + i] = f[i] * sw;
    }
    // the pair's own squares, and what the near third leaves past 12 bohr
    let mut f = g;
    for v in &mut f {
        for at in PLAIN {
            v[at] = v[at] * sw;
        }
    }
    let mut j = 287;
    for q in 0..4 {
        for m in FIELD[q]..LEN[q] {
            for n in m..LEN[q] {
                if m == n && m == SEAT[q] {
                    continue;
                }
                let (m, n) = (AT[q] + m, AT[q] + n);
                let e = (f[0][m] * f[0][n]) + (f[1][m] * f[1][n]);
                z[j] = if m == n { 0.5 * e } else { e };
                j += 1;
            }
        }
    }
    let past = if r > 12.0 {
        0.5 * ((along(c, &g[0]) - along(c, &f[0])) + (along(c, &g[1]) - along(c, &f[1])))
    } else {
        0.0
    };
    let v = 1.0 / dot(&d, &d);
    Parts { charges, walls: wall, own, past, v6: (v * v) * v, r }
}

/// The 34 shapes of a contact, `c^i (p^b w^d)`, `fit5y::monomials`'s order.
fn shapes(c: f64, p: f64, w: f64) -> [f64; 34] {
    let (mut cc, mut pp) = ([1.0f64; 6], [1.0f64; 6]);
    for i in 1..6 {
        cc[i] = cc[i - 1] * c;
        pp[i] = pp[i - 1] * p;
    }
    let ww = [1.0, w, w * w];
    let mut t = [0.0f64; 34];
    let mut m = 0;
    for d in 0..3 {
        for b in 0..(6 - (2 * d)) {
            let q = pp[b] * ww[d];
            for i in 0..((6 - (2 * d)) - b) {
                t[m] = cc[i] * q;
                m += 1;
            }
        }
    }
    t
}

/// The bending and the far third's strength on one triple: `F` of part 10.
fn deep(l: &Lines, m: &[f64], b: f64) -> f64 {
    let s = [0, 9, 18].map(|k| water(l, &m[k..k + 9]).x[0]);
    let d = [less(&s[1], &s[0]), less(&s[2], &s[1]), less(&s[0], &s[2])];
    let r = d.map(|d| dot(&d, &d).sqrt());
    let cos = |i: usize, j: usize| -(dot(&d[i], &d[j]) / (r[i] * r[j]));
    let c = (cos(0, 1) * cos(1, 2)) * cos(2, 0);
    let p = (r[0] * r[1]) * r[2];
    let mut f = (1.0 + (3.0 * c)) / ((p * p) * p);
    for r in r {
        let x = b * r;
        let (mut t, mut sum) = (1.0f64, 1.0f64);
        for m in 1..7 {
            t = t * (x / (m as f64));
            sum = sum + t;
        }
        f = f * (1.0 - (exp_k(-x) * sum));
    }
    f
}

// ------------------------------------------------------------------------------------------- the forming

/// What a reading adds up, a ridge.
#[derive(Clone, Debug)]
struct Seen {
    /// The squares a shell, with their factors and, of the rows whose factor is over a half, without; the twins' sums
    /// and differences by the first spread's shell; the weighed square.
    square: [f64; SHELLS],
    plain: [f64; SHELLS],
    sums: [f64; SHELLS],
    differ: [f64; SHELLS],
    score: f64,
    /// A draw: its twins' energies, their squares, their pushes, their squares.
    draw: [[f64; 4]; DRAWS],
}

const NONE: Seen = Seen {
    square: [0.0; SHELLS],
    plain: [0.0; SHELLS],
    sums: [0.0; SHELLS],
    differ: [0.0; SHELLS],
    score: 0.0,
    draw: [[0.0; 4]; DRAWS],
};

/// The forming's state: the stages of a stream, its sums, and what the last reading left out.
#[derive(Clone, Debug)]
pub struct Form {
    pub room: Vec<u8>,
    /// `$SNUM5`, and the forming's own record.
    pub numbers: Vec<u8>,
    record: Vec<u8>,
    /// `$RNUM4`, and what `r_said` reads.
    pub pulls: Vec<u8>,
    pub(super) said: [f64; 10],
    pub left: Vec<f64>,
    walls: [f64; 6],
    /// The words of `$SW5` the forming has: the refused calls, the last code.
    pub refused: i32,
    pub why: i32,
    /// Which head stands: 0 none, 1 `s_head`'s, 2 `r_head`'s; the kinds formed; the kind, the pass and the stage that
    /// is open: 1 the sums, 2 the reading, 3 the reading of the deep.
    pub(super) head: i32,
    pub(super) done: [bool; KINDS],
    kind: usize,
    pass: usize,
    pub(super) stage: i32,
    /// The rows, units and twins of the sums and of the reading.
    rows: usize,
    units: usize,
    pairs: usize,
    again: [usize; 2],
    shells: [f64; SHELLS],
    halves: [f64; SHELLS],
    weights: [f64; SHELLS],
    lines: [f64; SHELLS],
    mu: f64,
    /// `C6'` and the six sums of part 10.
    c6: f64,
    pull: [f64; 6],
    /// The folds' squares, right sides, scales; the liquid's words, a draw, a fold, push then energy, the right side
    /// last; how many twins a draw and a fold.
    sq: Vec<Vec<f64>>,
    gv: Vec<Vec<f64>>,
    dv: Vec<Vec<f64>>,
    liquid: Vec<f64>,
    many: [[f64; FOLDS]; DRAWS],
    noise: [[f64; 2]; DRAWS],
    met: [f64; DRAWS],
    /// The answers, a ridge and a fold, and which ridges stand.
    x: Vec<Vec<f64>>,
    stands: [bool; 4],
    seen: Vec<Seen>,
    deep: Vec<(Vec<f64>, f64)>,
}

/// A unit of a room: its first row, whether it is a twin, its fold.
type Unit = (usize, bool, usize);

impl Form {
    /// `walls` are record 1's three pairs `a`, `b`, O-O, H-O and H-H.
    pub fn new(walls: [f64; 6]) -> Form {
        Form {
            room: vec![0; ROOM * ROW],
            numbers: vec![0; RECORD],
            record: vec![0; RECORD],
            pulls: vec![0; pull4::RECORD],
            said: [0.0; 10],
            left: vec![0.0; 64 * KINDS],
            walls,
            refused: 0,
            why: 0,
            head: 0,
            done: [false; KINDS],
            kind: 0,
            pass: 0,
            stage: 0,
            rows: 0,
            units: 0,
            pairs: 0,
            again: [0; 2],
            shells: [0.0; SHELLS],
            halves: [0.0; SHELLS],
            weights: [1.0; SHELLS],
            lines: [0.0; SHELLS],
            mu: 1.0,
            c6: 0.0,
            pull: [0.0; 6],
            sq: Vec::new(),
            gv: Vec::new(),
            dv: Vec::new(),
            liquid: Vec::new(),
            many: [[0.0; FOLDS]; DRAWS],
            noise: [[0.0; 2]; DRAWS],
            met: [0.0; DRAWS],
            x: Vec::new(),
            stands: [false; 4],
            seen: vec![NONE; 4],
            deep: Vec::new(),
        }
    }
    pub(super) fn refuse(&mut self, code: i32) -> i32 {
        self.refused += 1;
        self.why = code;
        -1
    }
    pub(super) fn word(&self, i: usize, k: usize) -> f64 {
        get_f64(&self.room, (ROW * i) + (8 * k))
    }
    pub(super) fn site(&self, i: usize) -> Vec<f64> {
        (0..27).map(|k| self.word(i, k)).collect()
    }
    /// The head that the open kind's rows are read by.
    fn lines_of(&self) -> Lines {
        Lines::read(if self.kind < PULLS { &self.record } else { &self.pulls })
    }
    fn flag(&self, i: usize) -> i32 {
        get_i32(&self.room, (ROW * i) + 244)
    }
    fn draw(&self, i: usize) -> usize {
        get_i32(&self.room, (ROW * i) + 240) as usize
    }
    /// Rows `i` and `i + 1` are one draw's two spreads.
    fn two(&self, i: usize) -> bool {
        self.draw(i) < DRAWS && self.draw(i) == self.draw(i + 1) && self.word(i, 31) != 0.0
    }
    fn squares(rec: &[u8], at: usize) -> Vec<f64> {
        (0..SQUARES).map(|k| get_f64(rec, at + (8 * k))).collect()
    }

    /// `s_head() -> i32`: the room's first 128 bytes are the head of a new forming.
    pub fn s_head(&mut self) -> i32 {
        self.record = vec![0; RECORD];
        self.record[..128].copy_from_slice(&self.room[..128]);
        put_i32(&mut self.record, 0, 0);
        self.left[..LEFTS].fill(0.0);
        self.head = 1;
        self.done = [false; KINDS];
        self.stage = 0;
        0
    }

    /// `s_open(kind, pass) -> i32`.
    pub fn s_open(&mut self, kind: i32, pass: i32) -> i32 {
        let kinds = if self.head == 2 { PULLS as i32..KINDS as i32 } else { 0..PULLS as i32 };
        if self.head == 0 || !kinds.contains(&kind) || !(0..PASSES as i32).contains(&pass) {
            return self.refuse(5);
        }
        let (k, p) = (kind as usize, pass as usize);
        if p == 0 && k >= PULLS {
            if self.done[k] {
                return self.refuse(5);
            }
        } else if p == 0 {
            if (k != THIRDS && !self.done[THIRDS]) || self.done[k] || self.done[PAIRS] {
                return self.refuse(5);
            }
        } else {
            if k == DEEP || self.kind != k || self.pass + 1 != p || self.stage != 2 {
                return self.refuse(5);
            }
            if self.again != [self.rows, self.units] {
                return self.refuse(14);
            }
        }
        if p == 0 {
            self.stage = 0;
            self.weights = [1.0; SHELLS];
            self.mu = 1.0;
            self.pull = [0.0; 6];
            self.kind = k;
            self.c6 = self.lines_of().c6;
            self.deep.clear();
        } else {
            let place = self.best();
            if k == PAIRS && p > 1 {
                let Some(x) = self.all(place) else { return self.refuse(4) };
                self.sixth(&x[280..284]);
            }
            self.weigh(place);
            if p == 1 {
                self.lines = self.weights;
                let size = (self.seen[place].score / (self.rows as f64)).sqrt();
                self.weights = [if size == 0.0 { 1.0 } else { size }; SHELLS];
            }
        }
        (self.kind, self.pass) = (k, p);
        (self.rows, self.units, self.pairs) = (0, 0, 0);
        let w = nums(k);
        if p > 0 {
            self.sq = vec![vec![0.0; w * w]; FOLDS];
            self.gv = vec![vec![0.0; w]; FOLDS];
            self.dv = vec![vec![0.0; w]; FOLDS];
            self.liquid = if k == PAIRS { vec![0.0; ((DRAWS * FOLDS) * 2) * (w + 1)] } else { Vec::new() };
        }
        self.many = [[0.0; FOLDS]; DRAWS];
        self.stage = if k == DEEP { 3 } else { 1 };
        0
    }

    /// The units of the room's first `n` rows, from unit `from` of the stream on (part 1). None is code 12.
    fn cut(&self, n: i32, from: usize) -> Option<Vec<Unit>> {
        if n < 0 || n > ROOM as i32 {
            return None;
        }
        let (n, mut i, mut o) = (n as usize, 0, Vec::new());
        let skip = |i: usize| self.kind == SHIFT && self.flag(i) & 4 == 0;
        while i < n {
            let f = self.flag(i);
            if f & !7 != 0 {
                return None;
            }
            match f & 3 {
                0 => {
                    if !skip(i) {
                        o.push((i, false, (from + o.len()) % FOLDS));
                    }
                    i += 1;
                }
                1 if i + 1 < n && self.flag(i + 1) == f + 1 && self.two(i) => {
                    if !skip(i) {
                        o.push((i, true, (from + o.len()) % FOLDS));
                    }
                    i += 2;
                }
                _ => return None,
            }
        }
        Some(o)
    }

    /// A row's columns, its line without the pull, `v6`, the oxygens' distance, its factor and its shell.
    fn line(&self, l: &Lines, c: &[f64], i: usize, z: &mut [f64]) -> (f64, f64, f64, f64, usize) {
        let m = self.site(i);
        if self.kind == PAIRS {
            let e = self.word(i, 27);
            let p = pair(l, &self.walls, c, &m, z);
            let y = (((e - p.charges) - p.walls) - p.own) - p.past;
            return (y, p.v6, p.r, weight(e), shell2(p.r));
        }
        if self.kind >= PULLS && self.kind != OWN {
            let (t, p) = ((self.kind - PULLS) % 6, (self.kind - PULLS) / 6);
            let mut v = pull4::blank();
            let r = pull4::columns(l, &m, &mut v);
            z.copy_from_slice(&v[t / 4][..pull4::WIDE[p][t / 4]]);
            let y = pull4::target(&self.pulls, std::array::from_fn(|k| self.word(i, 18 + k)), t);
            return (y, 0.0, 0.0, 1.0, shell2(r));
        }
        let bent = triple(l, &m, z);
        if self.kind == OWN {
            return (self.word(i, 27), 0.0, 0.0, 1.0, fit5u::shell(&m, UNIT));
        }
        let y = if self.kind == THIRDS { self.word(i, 27) - bent } else { self.word(i, 28) };
        (y, 0.0, 0.0, 1.0, fit5u::shell(&m, UNIT))
    }

    /// `s_sum(n) -> i32`: the room's first `n` rows join the sums.
    pub fn s_sum(&mut self, n: i32) -> i32 {
        if self.stage != 1 && self.stage != 3 {
            return self.refuse(5);
        }
        let Some(units) = self.cut(n, self.units) else { return self.refuse(12) };
        let l = self.lines_of();
        if self.stage == 3 {
            if self.rows != 0 {
                return self.refuse(5);
            }
            self.deep = (0..n as usize).map(|i| (self.site(i), self.word(i, 27))).collect();
            self.rows = n as usize;
            return 0;
        }
        self.units += units.len();
        for u in &units {
            self.rows += 1 + (u.1 as usize);
            self.pairs += u.1 as usize;
        }
        let w = nums(self.kind);
        let c = Self::squares(&self.record, AT_C);
        if self.pass == 0 {
            if self.kind == PAIRS {
                let mut z = vec![0.0; w];
                for &(i, twin, _) in &units {
                    for i in i..=i + (twin as usize) {
                        let (y, v6, r, ..) = self.line(&l, &c, i, &mut z);
                        if r > FAR {
                            self.pull[0] = self.pull[0] + (y * v6);
                            self.pull[1] = self.pull[1] + (v6 * v6);
                            for m in 0..4 {
                                self.pull[2 + m] = self.pull[2 + m] + (z[280 + m] * v6);
                            }
                        }
                    }
                }
            }
            return 0;
        }
        const HALF: f64 = std::f64::consts::FRAC_1_SQRT_2;
        let (mut z0, mut z1) = (vec![0.0; w], vec![0.0; w]);
        let root = self.mu.sqrt();
        // a block of lines a fold, then its sums
        let mut block: Vec<Vec<f64>> = vec![Vec::new(); FOLDS];
        for &(i, twin, f) in &units {
            let (y, v6, _, b, s) = self.line(&l, &c, i, &mut z0);
            let y0 = y + (self.c6 * v6);
            let w0 = b / self.weights[s];
            if !twin {
                for j in 0..w {
                    let v = z0[j] * w0;
                    self.dv[f][j] = self.dv[f][j] + (v * v);
                    block[f].push(v);
                }
                block[f].push(y0 * w0);
                continue;
            }
            let (y, v6, _, b, s) = self.line(&l, &c, i + 1, &mut z1);
            let y1 = y + (self.c6 * v6);
            let wp = HALF * (w0 * (b / self.weights[s])).sqrt();
            let wm = wp * root;
            for j in 0..w {
                let (p, q) = ((z0[j] + z1[j]) * wp, (z1[j] - z0[j]) * wp);
                self.dv[f][j] = (self.dv[f][j] + (p * p)) + (q * q);
                block[f].push(p);
            }
            block[f].push((y0 + y1) * wp);
            (0..w).for_each(|j| block[f].push((z1[j] - z0[j]) * wm));
            block[f].push((y1 - y0) * wm);
            if self.kind == PAIRS {
                let k = self.draw(i);
                let c = self.word(i, 29);
                let (g, h) = (c / self.word(i, 31), 0.5 * c);
                self.many[k][f] = self.many[k][f] + 1.0;
                let at = (((k * FOLDS) + f) * 2) * (w + 1);
                let v = &mut self.liquid[at..][..2 * (w + 1)];
                for j in 0..w {
                    v[j] = v[j] + (g * (z1[j] - z0[j]));
                    v[(w + 1) + j] = v[(w + 1) + j] + (h * (z0[j] + z1[j]));
                }
                v[w] = v[w] + (g * (y1 - y0));
                v[(w + 1) + w] = v[(w + 1) + w] + (h * (y0 + y1));
            }
        }
        for f in 0..FOLDS {
            join(w, &block[f], &mut self.sq[f], &mut self.gv[f]);
        }
        0
    }

    /// The scales of part 7, over all folds.
    fn scales(&self) -> Vec<f64> {
        (0..nums(self.kind))
            .map(|j| {
                let d = self.dv.iter().fold(0.0f64, |d, v| d + v[j]);
                if d == 0.0 { 1.0 } else { 1.0 / (d / (self.rows as f64)).sqrt() }
            })
            .collect()
    }

    /// The square and the right side without fold `f`, or whole for `f` ten, scaled (parts 8 and 9).
    fn without(&self, f: usize, s: &[f64]) -> (Vec<f64>, Vec<f64>) {
        let w = nums(self.kind);
        let whole = |v: &[Vec<f64>]| {
            let mut t = v[0].clone();
            for v in &v[1..] {
                t.iter_mut().zip(v).for_each(|(t, v)| *t = *t + *v);
            }
            t
        };
        let (mut a, mut g) = (whole(&self.sq), whole(&self.gv));
        if f < FOLDS {
            a.iter_mut().zip(&self.sq[f]).for_each(|(a, v)| *a = *a - *v);
            g.iter_mut().zip(&self.gv[f]).for_each(|(a, v)| *a = *a - *v);
        }
        if self.kind == PAIRS {
            let mut block = Vec::new();
            for k in 0..DRAWS {
                let all = self.many[k].iter().fold(0.0f64, |s, m| s + m);
                let kept = if f < FOLDS { all - self.many[k][f] } else { all };
                if !(all >= TWINS) || !(kept > 0.0) {
                    continue;
                }
                for e in 0..2 {
                    if !(self.noise[k][e] > 0.0) {
                        continue;
                    }
                    let by = ((all / kept) * 10.0) / self.noise[k][e];
                    let at = |g: usize| ((((k * FOLDS) + g) * 2) + e) * (w + 1);
                    for j in 0..=w {
                        let t = (0..FOLDS).fold(0.0f64, |t, g| t + self.liquid[at(g) + j]);
                        let t = if f < FOLDS { t - self.liquid[at(f) + j] } else { t };
                        block.push(t * by);
                    }
                }
            }
            join(w, &block, &mut a, &mut g);
        }
        for j in 0..w {
            for k in j..w {
                a[(w * j) + k] = (a[(w * j) + k] * s[j]) * s[k];
            }
            g[j] = g[j] * s[j];
        }
        (a, g)
    }

    fn ridge(&self, r: usize) -> f64 {
        let mut t = ridges(self.kind).0;
        for _ in 0..r {
            t = t / 10.0;
        }
        1.0 / t
    }

    /// `s_close() -> i32`: the sums stand; the fits of the ten folds at every ridge.
    pub fn s_close(&mut self) -> i32 {
        if self.stage != 1 {
            return self.refuse(5);
        }
        if self.units < 2 * FOLDS {
            return self.refuse(3);
        }
        if self.pass == 0 {
            if self.kind == PAIRS {
                self.sixth(&[0.0; 4]);
            }
        } else {
            let s = self.scales();
            self.x = vec![Vec::new(); 4 * FOLDS];
            self.stands = [0, 1, 2, 3].map(|r| r < ridges(self.kind).1);
            for f in 0..FOLDS {
                let (a, g) = self.without(f, &s);
                for r in 0..ridges(self.kind).1 {
                    if self.stands[r] {
                        match solve(nums(self.kind), &a, &g, self.ridge(r) * (self.rows as f64)) {
                            Some(x) => self.x[(r * FOLDS) + f] = x.iter().zip(&s).map(|(x, s)| x * s).collect(),
                            None => self.stands[r] = false,
                        }
                    }
                }
            }
            if self.stands == [false; 4] {
                self.stage = 0;
                return self.refuse(4);
            }
        }
        self.seen = vec![NONE; 4];
        self.again = [0; 2];
        self.shells = [0.0; SHELLS];
        self.met = [0.0; DRAWS];
        self.halves = [0.0; SHELLS];
        self.stage = 2;
        0
    }

    /// `s_read(n) -> i32`: what the fits leave out of the room's first `n` rows.
    pub fn s_read(&mut self, n: i32) -> i32 {
        if self.stage != 2 {
            return self.refuse(5);
        }
        let Some(units) = self.cut(n, self.again[1]) else { return self.refuse(12) };
        self.again[1] += units.len();
        let l = self.lines_of();
        let c = Self::squares(&self.record, AT_C);
        let mut z = vec![0.0; nums(self.kind)];
        for &(i, twin, f) in &units {
            // what is left of the unit's rows at each ridge, their factors, the first one's shell
            let (mut left, mut by, mut first) = ([[0.0f64; 4]; 2], [0.0f64; 2], 0);
            for e in 0..=twin as usize {
                let (y, v6, _, b, s) = self.line(&l, &c, i + e, &mut z);
                let y = y + (self.c6 * v6);
                let w = b / self.weights[s];
                self.again[0] += 1;
                self.shells[s] = self.shells[s] + 1.0;
                if b > 0.5 {
                    self.halves[s] = self.halves[s] + 1.0;
                }
                (by[e], first) = (b, if e == 0 { s } else { first });
                for r in 0..4 {
                    left[e][r] = y;
                    if self.pass > 0 {
                        let x = &self.x[(r * FOLDS) + f];
                        let sum = x.iter().zip(&z).fold(0.0f64, |t, (x, z)| t + (x * z));
                        left[e][r] = if self.stands[r] { y - sum } else { 0.0 };
                    }
                    let (g, h) = (b * left[e][r], w * left[e][r]);
                    let v = &mut self.seen[r];
                    v.square[s] = v.square[s] + (g * g);
                    if b > 0.5 {
                        v.plain[s] = v.plain[s] + (left[e][r] * left[e][r]);
                    }
                    v.score = v.score + (h * h);
                }
            }
            if !twin {
                continue;
            }
            let (c, k) = (self.word(i, 29), self.draw(i));
            let (g, h) = (c / self.word(i, 31), 0.5 * c);
            self.met[k] = self.met[k] + 1.0;
            for r in 0..4 {
                let (d0, d1) = (left[0][r], left[1][r]);
                let (p, q) = ((by[0] * d0) + (by[1] * d1), (by[1] * d1) - (by[0] * d0));
                let v = &mut self.seen[r];
                v.sums[first] = v.sums[first] + (p * p);
                v.differ[first] = v.differ[first] + (q * q);
                let (e, p) = (h * (d0 + d1), g * (d1 - d0));
                let o = &mut v.draw[k];
                *o = [o[0] + e, o[1] + (e * e), o[2] + p, o[3] + (p * p)];
            }
        }
        0
    }

    /// `C6'` with the sources `k` (part 10). Without a pair past 17 bohr it stays.
    fn sixth(&mut self, k: &[f64]) {
        if self.pull[1] != 0.0 {
            let t = (0..4).fold(0.0f64, |t, m| t + (k[m] * self.pull[2 + m]));
            self.c6 = -((self.pull[0] - t) / self.pull[1]);
        }
    }

    /// The ridge of the last pass: the first of the least scores.
    fn best(&self) -> usize {
        let (mut least, mut place) = (f64::INFINITY, 0);
        if self.pass > 0 {
            for r in 0..4 {
                if self.stands[r] && self.seen[r].score < least {
                    (least, place) = (self.seen[r].score, r);
                }
            }
        }
        place
    }

    /// The pass's fit of every row at a ridge, unscaled. None is code 4.
    fn all(&self, place: usize) -> Option<Vec<f64>> {
        let s = self.scales();
        let (a, g) = self.without(FOLDS, &s);
        let x = solve(nums(self.kind), &a, &g, self.ridge(place) * (self.rows as f64))?;
        Some(x.iter().zip(&s).map(|(x, s)| x * s).collect())
    }

    /// The shells' sizes, the ratio and the draws' noise of the last reading at a ridge (parts 6 and 8).
    fn weigh(&mut self, place: usize) {
        let v = self.seen[place].clone();
        let mut last = 0.0f64;
        for s in 0..SHELLS {
            if self.shells[s] != 0.0 {
                last = (v.square[s] / self.shells[s]).sqrt();
                if last == 0.0 {
                    last = 1.0;
                }
            }
            self.weights[s] = last;
        }
        for s in (0..SHELLS).rev() {
            if self.weights[s] == 0.0 {
                self.weights[s] = last;
            }
            last = self.weights[s];
        }
        self.mu = if self.pass == 0 { 1.0 } else { self.ratio(&v) };
        for k in 0..DRAWS {
            let o = v.draw[k];
            self.noise[k] = [noise(o[2], o[3], self.met[k]), noise(o[0], o[1], self.met[k])];
        }
    }

    /// How many times the squares of the twins' differences those of their sums are; 1 without a twin.
    fn ratio(&self, v: &Seen) -> f64 {
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for s in 0..SHELLS {
            let w = self.weights[s] * self.weights[s];
            a = a + (v.sums[s] / w);
            b = b + (v.differ[s] / w);
        }
        if a > 0.0 && b > 0.0 { a / b } else { 1.0 }
    }

    /// `s_form() -> i32`: after the last reading, the numbers of the kind.
    pub fn s_form(&mut self) -> i32 {
        if self.stage != 2 || self.pass + 1 != PASSES {
            return self.refuse(5);
        }
        if self.again != [self.rows, self.units] {
            return self.refuse(14);
        }
        let place = self.best();
        let Some(x) = self.all(place) else { return self.refuse(4) };
        self.say(place);
        if self.kind >= PULLS {
            pull4::lay(&mut self.pulls, self.kind, &x);
            self.done[self.kind] = true;
            self.stage = 0;
            return 0;
        }
        let rec = &mut self.record;
        let square = |rec: &mut Vec<u8>, at: usize, x: &[f64], from: &[usize; 4]| {
            let mut j = 0;
            for q in 0..4 {
                for m in from[q]..LEN[q] {
                    for n in m..LEN[q] {
                        if m == n && m == SEAT[q] {
                            continue;
                        }
                        let a = at + (8 * ((SQ[q] + (LEN[q] * m)) + n));
                        let b = at + (8 * ((SQ[q] + (LEN[q] * n)) + m));
                        let v = get_f64(rec, a) + x[j];
                        put_f64(rec, a, v);
                        put_f64(rec, b, v);
                        j += 1;
                    }
                }
            }
        };
        if self.kind != PAIRS {
            square(rec, AT_C, &x, &[0; 4]);
            if self.kind == THIRDS {
                put_i32(rec, 0, self.rows as i32);
            }
        } else {
            (0..287).for_each(|j| put_f64(rec, AT_P + (8 * j), x[j]));
            square(rec, AT_D, &x[287..], &FIELD);
            let n = get_i32(rec, 0) + self.rows as i32;
            put_i32(rec, 0, n);
            let l = Lines::read(rec);
            put_f64(rec, 72, self.c6 + (((2.0 * l.bend) * l.mu) * l.mu));
            let d = fnv_bytes(&rec[..AT_FNV]);
            put_u64(rec, AT_FNV, d);
            self.numbers = rec.clone();
        }
        self.done[self.kind] = true;
        self.stage = 0;
        0
    }

    /// The words of `s_left` at the end of a kind.
    fn say(&mut self, place: usize) {
        let v = self.seen[place].clone();
        let used = self.mu;
        let mut o = [0.0f64; 64];
        let n = self.rows as f64;
        for s in 0..SHELLS {
            if self.halves[s] != 0.0 {
                o[8 + s] = (v.plain[s] / self.halves[s]).sqrt() * KJ;
            }
            o[20 + s] = self.halves[s];
            o[32 + s] = self.lines[s] * KJ;
        }
        for r in 0..4 {
            o[44 + r] = self.seen[r].score / n;
        }
        // the draws together, each by its own noise
        let mut t = [[0.0f64; 2]; 2];
        for k in 0..DRAWS {
            if self.met[k] >= TWINS {
                let d = v.draw[k];
                for (e, (x, xx)) in [(d[0], d[1]), (d[2], d[3])].into_iter().enumerate() {
                    let s = noise(x, xx, self.met[k]);
                    if s > 0.0 {
                        let w = 1.0 / (s * s);
                        t[e] = [t[e][0] + (x * w), t[e][1] + w];
                    }
                }
            }
        }
        for (e, by) in [KJ, -(PUSH * KJ)].into_iter().enumerate() {
            if t[e][1] > 0.0 {
                o[48 + (2 * e)] = (t[e][0] / t[e][1]) * by;
                o[49 + (2 * e)] = (1.0 / t[e][1].sqrt()) * by.abs();
            }
        }
        let l = self.lines_of();
        if self.kind == PAIRS {
            o[52] = self.c6;
            o[53] = self.c6 + (((2.0 * l.bend) * l.mu) * l.mu);
        }
        self.weigh(place);
        let half = self.halves.iter().fold(0.0f64, |t, h| t + h);
        let head = [n, self.pairs as f64, self.ridge(place), place as f64, used, self.mu, (v.score / n).sqrt(), half];
        o[..8].copy_from_slice(&head);
        self.left[64 * self.kind..][..64].copy_from_slice(&o);
    }

    /// `s_sixth() -> f64`: `C6` of the pass that is open.
    pub fn s_sixth(&mut self) -> f64 {
        if self.head == 0 {
            self.refuse(5);
            return 0.0;
        }
        let l = Lines::read(&self.record);
        let c6 = if self.kind == PAIRS && self.stage != 0 { self.c6 } else { l.c6 };
        c6 + (((2.0 * l.bend) * l.mu) * l.mu)
    }

    /// `s_ninth(b) -> f64`: `C9` by one line through the deep triples' rows, `b` its damping. Both go to the head.
    pub fn s_ninth(&mut self, b: f64) -> f64 {
        if self.stage != 3 || self.rows < 2 {
            self.refuse(5);
            return 0.0;
        }
        let l = Lines::read(&self.record);
        let (mut fy, mut ff) = (0.0f64, 0.0f64);
        for (m, y) in &self.deep {
            let f = deep(&l, m, b);
            fy = fy + (f * y);
            ff = ff + (f * f);
        }
        let c9 = fy / ff;
        let (mut left, mut all) = (0.0f64, 0.0f64);
        for (m, y) in &self.deep {
            let e = y - (c9 * deep(&l, m, b));
            left = left + (e * e);
            all = all + (y * y);
        }
        put_f64(&mut self.record, 96, b);
        put_f64(&mut self.record, 104, c9);
        let n = self.rows as f64;
        let o = [n, c9, ((left / (n - 1.0)) / ff).sqrt(), (left / n).sqrt() * KJ, (all / n).sqrt() * KJ, b];
        self.left[64 * DEEP..][..6].copy_from_slice(&o);
        self.done[DEEP] = true;
        c9
    }

    /// `s_left(i) -> f64`, `i = 64 kind + k`: 0 the rows, 1 the twins, 2 the ridge, 3 its place, 4 `mu` of pass 3, 5
    /// the ratio its own errors read, 6 the root of the mean square of the weighed errors left out, 7 the rows whose
    /// factor is over a half; 8 to 19 the shells' roots left out over those rows (kJ/mol), 20 to 31 those rows a
    /// shell, 32 to 43 the shells' roots of the lines, with their factors; 44 to 47 the mean squares of the ridges;
    /// 48 and 49 what the errors left out hold of a molecule's energy and its doubt (kJ/mol), 50 and 51 of the push
    /// (MPa); 52 and 53 `C6'` and `C6` of the pairs. The kinds are 0 to 22. Of the deep triples: 0 the rows, 1 `C9`,
    /// 2 its doubt, 3 the root left, 4 the root of the lines (kJ/mol), 5 `b`.
    pub fn s_left(&mut self, i: i32) -> f64 {
        if !(0..64 * KINDS as i32).contains(&i) {
            self.refuse(6);
            return 0.0;
        }
        self.left[i as usize]
    }

    /// `s_two(i) -> f64`: law 7's reading of a pair in row `i` of the room, by the numbers of `$SNUM5` (hartree).
    pub fn s_two(&mut self, i: i32) -> f64 {
        if !(0..ROOM as i32).contains(&i) {
            self.refuse(6);
            return 0.0;
        }
        let l = Lines::read(&self.numbers);
        let mut z = vec![0.0; 396];
        let p = pair(&l, &self.walls, &Self::squares(&self.numbers, AT_C), &self.site(i as usize), &mut z);
        let mut e = 0.0f64;
        for j in 0..287 {
            e = e + (get_f64(&self.numbers, AT_P + (8 * j)) * z[j]);
        }
        let mut j = 287;
        for q in 0..4 {
            for m in FIELD[q]..LEN[q] {
                for n in m..LEN[q] {
                    if m != n || m != SEAT[q] {
                        e = e + (get_f64(&self.numbers, AT_D + (8 * ((SQ[q] + (LEN[q] * m)) + n))) * z[j]);
                        j += 1;
                    }
                }
            }
        }
        ((((p.charges + p.walls) - (l.c6 * p.v6)) + p.own) + p.past) + e
    }

    /// `s_three(i) -> f64`: law 7's reading of a triple's third in row `i` of the room, the far third beside it.
    pub fn s_three(&mut self, i: i32) -> f64 {
        if !(0..ROOM as i32).contains(&i) {
            self.refuse(6);
            return 0.0;
        }
        let l = Lines::read(&self.numbers);
        let mut z = vec![0.0; 748];
        let bent = triple(&l, &self.site(i as usize), &mut z);
        let (mut e, mut j) = (0.0f64, 0);
        for q in 0..4 {
            for m in 0..LEN[q] {
                for n in m..LEN[q] {
                    if m != n || m != SEAT[q] {
                        e = e + (get_f64(&self.numbers, AT_C + (8 * ((SQ[q] + (LEN[q] * m)) + n))) * z[j]);
                        j += 1;
                    }
                }
            }
        }
        bent + e
    }
}

/// The rows of the pins' forming (part 12).
pub fn pinned(kind: usize, n: usize, map: &[u8]) -> Vec<u8> {
    let (size, sites) = if kind == PAIRS { (fit5u::ROW2, 18) } else { (fit5u::ROW3, 27) };
    let mut o = vec![0u8; ROW * n];
    for i in 0..n {
        let r = &map[fit5u::HEAD + (size * i)..][..size];
        let w = |k: usize| get_f64(r, 8 * k);
        let (at, g, m) = (ROW * i, i / 4, i % 4);
        (0..sites).for_each(|k| put_f64(&mut o, at + (8 * k), w(k)));
        let line = match kind {
            PAIRS => (w(18) + w(19)) + w(20),
            DEEP => w(30),
            _ => w(27),
        };
        put_f64(&mut o, at + 216, line);
        put_f64(&mut o, at + 224, if kind == PAIRS { 0.0 } else { w(30) });
        put_f64(&mut o, at + 232, (1 + (g % 7)) as f64);
        put_i32(&mut o, at + 240, (g % 5) as i32);
        if kind == DEEP {
            continue;
        }
        put_i32(&mut o, at + 244, [1, 2, 0, 0][m] + if kind != PAIRS && g % 2 == 0 { 4 } else { 0 });
        put_f64(&mut o, at + 248, if m < 2 { 0.03 } else { 0.0 });
    }
    o
}

/// The forming's scripts for `pins5s.json`, a name and its JSON: the refusals, and the forming of part 12. `walls`
/// are record 1's.
pub fn pins(walls: [f64; 6]) -> Vec<(&'static str, String)> {
    let read = |f: &str| {
        let p = format!("{}/../../kernel/src_s5u/{f}", env!("CARGO_MANIFEST_DIR"));
        crate::water5x::parse_map_wat(&std::fs::read_to_string(p).expect("a map of S5u"))
    };
    let (two, three) = (read("9r_map5u.wat"), read("9u_map5u.wat"));
    let bits = |x: f64| format!("\"0x{:016x}\"", x.to_bits());
    let rows = |k: usize| pinned(k, [1000, 1000, 40, 400][k], if k == PAIRS { &two } else { &three });
    let mut f = Form::new(walls);
    // the calls that are refused, with their codes; -1 is their answer, or 0.0
    let mut a: Vec<String> = Vec::new();
    let said = |f: &mut Form, a: &mut Vec<String>, call: &str, x: [i32; 2], n: usize| {
        let r = match call {
            "s_head" => f.s_head(),
            "s_open" => f.s_open(x[0], x[1]),
            "s_sum" => f.s_sum(x[0]),
            "s_close" => f.s_close(),
            "s_read" => f.s_read(x[0]),
            _ => f.s_form(),
        };
        let x: Vec<String> = x[..n].iter().map(|x| x.to_string()).collect();
        a.push(format!("[\"{call}\", [{}], {r}], [\"s_reason\", [], {}]", x.join(", "), f.why));
    };
    let lay = |f: &mut Form, a: &mut Vec<String>, k: usize| {
        let b = rows(k);
        f.room[..b.len()].copy_from_slice(&b);
        a.push(format!("[\"@room\", [{k}, {}], null]", b.len() / ROW));
    };
    let head = |f: &mut Form, a: &mut Vec<String>| {
        f.room[..128].copy_from_slice(&three[..128]);
        a.push("[\"@head\", [], null]".into());
    };
    let flag = |f: &mut Form, a: &mut Vec<String>, at: usize, x: i32| {
        put_i32(&mut f.room, at, x);
        a.push(format!("[\"@flag\", [{at}, {x}], null]"));
    };
    said(&mut f, &mut a, "s_open", [0, 0], 2);
    head(&mut f, &mut a);
    said(&mut f, &mut a, "s_head", [0, 0], 0);
    for (kind, pass) in [(3, 0), (4, 0), (0, 4), (0, 1)] {
        said(&mut f, &mut a, "s_open", [kind, pass], 2);
    }
    said(&mut f, &mut a, "s_sum", [4, 0], 1);
    said(&mut f, &mut a, "s_open", [0, 0], 2);
    said(&mut f, &mut a, "s_sum", [2049, 0], 1);
    lay(&mut f, &mut a, THIRDS);
    // a first spread at a room's end, a flag past the seven, a draw past the last, a second spread alone
    said(&mut f, &mut a, "s_sum", [5, 0], 1);
    for (at, x) in [(ROW + 244, 14), (240, 32), (ROW + 240, 1), (244, 0)] {
        lay(&mut f, &mut a, THIRDS);
        flag(&mut f, &mut a, at, x);
        said(&mut f, &mut a, "s_sum", [8, 0], 1);
    }
    lay(&mut f, &mut a, THIRDS);
    said(&mut f, &mut a, "s_sum", [8, 0], 1);
    said(&mut f, &mut a, "s_read", [8, 0], 1);
    said(&mut f, &mut a, "s_close", [0, 0], 0);
    said(&mut f, &mut a, "s_sum", [40, 0], 1);
    said(&mut f, &mut a, "s_close", [0, 0], 0);
    said(&mut f, &mut a, "s_form", [0, 0], 0);
    said(&mut f, &mut a, "s_read", [8, 0], 1);
    said(&mut f, &mut a, "s_open", [0, 1], 2);
    let refuse = format!("{{\"steps\": [{}], \"refused\": {}}}", a.join(",\n  "), f.refused);
    // the forming
    let mut f = Form::new(walls);
    let mut a: Vec<String> = Vec::new();
    head(&mut f, &mut a);
    said(&mut f, &mut a, "s_head", [0, 0], 0);
    for k in [THIRDS, SHIFT, DEEP, PAIRS] {
        lay(&mut f, &mut a, k);
        let n = [1000, 1000, 40, 400][k];
        for p in 0..if k == DEEP { 1 } else { PASSES as i32 } {
            said(&mut f, &mut a, "s_open", [k as i32, p], 2);
            said(&mut f, &mut a, "s_sum", [n, 0], 1);
            if k == DEEP {
                let x = f.s_ninth(2.8);
                a.push(format!("[\"s_ninth\", [{}], {}]", bits(2.8), bits(x)));
                continue;
            }
            said(&mut f, &mut a, "s_close", [0, 0], 0);
            said(&mut f, &mut a, "s_read", [n, 0], 1);
            let x = f.s_sixth();
            a.push(format!("[\"s_sixth\", [], {}]", bits(x)));
        }
        if k != DEEP {
            said(&mut f, &mut a, "s_form", [0, 0], 0);
        }
    }
    for i in [0, 199, 399] {
        let x = f.s_two(i);
        a.push(format!("[\"s_two\", [{i}], {}]", bits(x)));
    }
    lay(&mut f, &mut a, THIRDS);
    for i in [0, 499, 999] {
        let x = f.s_three(i);
        a.push(format!("[\"s_three\", [{i}], {}]", bits(x)));
    }
    let left: Vec<String> = f.left[..LEFTS].iter().map(|&x| bits(x)).collect();
    let hash = u64::from_le_bytes(f.numbers[AT_FNV..].try_into().expect("eight bytes"));
    let formed = format!(
        "{{\"steps\": [{}],\n \"left\": [{}],\n \"hash\": \"0x{hash:016x}\"}}",
        a.join(",\n  "),
        left.join(", ")
    );
    vec![("refuse", refuse), ("formed", formed)]
}

/// The noise of a draw's sum: the root of `sum x^2 - (sum x)^2 / m`, 0.0 where that is not over 0.0.
fn noise(x: f64, xx: f64, m: f64) -> f64 {
    if !(m > 0.0) {
        return 0.0;
    }
    let v = xx - ((x * x) / m);
    if v > 0.0 { v.sqrt() } else { 0.0 }
}

/// The lines of a block, `w` columns and the right side each, join a square's upper half and a right side.
pub fn join(w: usize, block: &[f64], sq: &mut [f64], gv: &mut [f64]) {
    for j in 0..w {
        let row = &mut sq[(w * j) + j..w * (j + 1)];
        for z in block.chunks_exact(w + 1) {
            let zj = z[j];
            gv[j] = gv[j] + (zj * z[w]);
            for (n, z) in row.iter_mut().zip(&z[j..w]) {
                *n = *n + (zj * z);
            }
        }
    }
}

/// The answer of a scaled square's upper half with a ridge: the factor, row `j` its column `j`, and the two
/// triangles.
pub fn solve(w: usize, a: &[f64], g: &[f64], add: f64) -> Option<Vec<f64>> {
    let mut l = a.to_vec();
    for j in 0..w {
        let (done, row) = l.split_at_mut(w * j);
        let row = &mut row[j..w];
        row[0] = row[0] + add;
        for k in 0..j {
            let before = &done[(w * k) + j..w * (k + 1)];
            let by = before[0];
            for (r, b) in row.iter_mut().zip(before) {
                *r = *r - (by * b);
            }
        }
        if !(row[0] > 0.0) {
            return None;
        }
        let root = row[0].sqrt();
        row[0] = root;
        row[1..].iter_mut().for_each(|r| *r = *r / root);
    }
    let mut x = g.to_vec();
    for k in 0..w {
        let row = &l[w * k..][..w];
        x[k] = x[k] / row[k];
        let by = x[k];
        for i in k + 1..w {
            x[i] = x[i] - (row[i] * by);
        }
    }
    for i in (0..w).rev() {
        let row = &l[w * i..][..w];
        let mut t = x[i];
        for k in i + 1..w {
            t = t - (row[k] * x[k]);
        }
        x[i] = t / row[i];
    }
    Some(x)
}

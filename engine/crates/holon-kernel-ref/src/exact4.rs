//! The referee of the exact solve of a molecule's electrons (`engine/kernel/briefs/EXACT.md`, Brief 11): the lowest
//! state of all the electrons of a few nuclei in STO-3G, over every determinant. The kernel's text is these
//! operations in this order.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt, abs, neg and comparisons, each formula grouped by its
//! parentheses, the exponential by `atom4::exp_k`, nothing fused. A sum along a long vector runs in two lanes: the
//! even places, the odd places, then the two added (`dot`). Such a vector has an even length, and a place past its
//! last number holds 0. A row update `y += c x` goes number by number, so its width in lanes is free. How many rows,
//! pairs of rows or pairs of orbitals a loop takes a turn is speed alone: each number gets the same terms in the same
//! order at any width.
//!
//! **The sizes.** `n` orbitals and `np = n (n + 1) / 2` pairs of them; `st` and `sp` are the two rounded up to even.
//! A pair `i >= j` stands at `i (i + 1) / 2 + j` of a packed triangle. The first spin has `na = (electrons + 1) / 2`
//! electrons and `nas` strings, the second `nb = electrons / 2` and `nbs`; `sta` and `stb` are `nas` and `nbs`
//! rounded up to even. A string is a mask of full orbitals, and strings stand in rising order of their masks.
//!
//! **The stages** as `e_stage` digests them: each an array of little-endian f64, whole, from its first number. A
//! stage that the last solve did not reach has no bytes, so its digest is the FNV's own start, 0xcbf29ce484222325.
//!
//! - **0**, laid by `e_init`, 7,074 numbers. 577 knots of 12: `F_0(T)` to `F_11(T)` at `T = k / 16`. Then ten
//!   elements of 15: the exponents of the first shell and of the second, then the coefficients of 1s, 2s and 2p,
//!   three each, the Gaussian's norm and the shell's scale in them. An element without a second shell has 0 in its
//!   places.
//! - **1**, the pairs of Gaussians. The shells stand in the order of the nuclei, 1s before the sp shell. The pairs of
//!   shells stand in the order of `lay_rows`: those of two sp shells, of one, of none; in each the pair `(i, j <= i)`
//!   by `i`, then `j`; the sp shell is the first of a mixed pair. A pair of shells has a row a pair of Gaussians: 6
//!   where the two are one shell, `(i, j <= i)`, else 9 and an empty tenth with `p = 1` and 0 after it. A row is `p`,
//!   the centre's x, y and z, and the `ne` coefficients in the order of `PAT`, each with `e^(-ab|AB|^2/p)` and
//!   `K2 / p` in it. Two rows stand side by side: number `f` of row `r` is at `(r / 2) (2 (4 + ne)) + 2 f + (r & 1)`
//!   from the pair's first.
//! - **2**, six packed triangles of `sp` over the basis: overlap, kinetic energy, attraction, and the moments of x, y
//!   and z about the origin. In a triangle or a row of `sp` the place past `np` holds 0.
//! - **3**, `np` rows of `sp`: the repulsion `(ij|kl)` over the basis, a row a pair `ij`.
//! - **4**, `n` rows of `st`: an orbital a row, lowest first, over the basis.
//! - **5**, `np + 1` rows of `sp`: the one-electron numbers over the orbitals, then `(pq|rs)`, a row a pair `pq`.
//! - **6**, the matrix of the first spin's electrons alone, `nas` rows of `sta`; the second spin's, `nbs` rows of
//!   `stb`; the diagonal of the whole, `nas` rows of `stb`. The two matrices hold 0 on their own diagonals, which
//!   stand in the third.
//! - **7**, the state, `nas` rows of `stb`.
//! - **8**, the density over the basis, a packed triangle of `sp`: a pair of two functions once, not twice.
//!
//! **The memory** (`src_s4e/00_memory.wat`): the header at 0x7000000, 4,096 bytes; the nuclei at 0x7001000, 512; the
//! table of `98e_table4e.wat` at 0x7001200, 1,088 (`table_wat` lays it out); stage 0 at 0x7001640, 56,592. The rest
//! at the limits, in bytes: stage 1, 20,400, at ten hydrogens; stage 2, 2,688; stage 3, `mean` and `half`, 24,640
//! each; stage 4, 800; stage 5, 25,088; a spin's masks, 1,008, and its moves `to` and `by`, 25,200 each; `side` and
//! `sign`, 25,760 each; `va` and `vb`, 112,896 each; `vt`, 221,760; stage 6, 1,524,096; stage 7 and the other five
//! vectors, 508,032 each; `z`, 564,480 here and 282,240 in the kernel, which takes a pair of orbitals a turn where
//! this takes two, and lays the pairs' integrals with either sign once a solve, 39,608; stage 8, 448.

use crate::atom4::{curve4_bytes, exp_k};
use crate::closed3::Closed3;
use crate::nucleus3::{fnv_bytes, rows as nuclei};
use holon_chem::elements::{by_z, C_1S, C_2P, C_2S};

/// The limits: nuclei, orbitals, strings a spin, determinants.
pub const ATOMS: usize = 10;
pub const ORBITALS: usize = 10;
pub const STRINGS: usize = 252;
pub const DETS: usize = 63_504;
/// The widest basis the integrals are ever formed over, `pair4.rs`'s: its functions, and their pairs rounded up to
/// even.
const WIDE: usize = 14;
const WIDE_PAIRS: usize = 106;
/// The most pairs of functions, moves of a string, and strings a pair of orbitals joins two by two.
const PAIRS: usize = 56;
const MOVES: usize = 25;
const LISTS: usize = 70;
/// No pair of orbitals.
const NONE: usize = usize::MAX;
/// The knots of the Boys table and the numbers of a knot.
const KNOTS: usize = 577;
const KNOT: usize = 12;

/// The sweeps of the mean field.
pub const SWEEPS: usize = 3;
/// The passes a solve takes at the most.
pub const PASSES: i32 = 200;

/// pi, pi/4, 2/pi.
const PI: f64 = f64::from_bits(0x4009_21fb_5444_2d18);
const PI_4: f64 = f64::from_bits(0x3fe9_21fb_5444_2d18);
const TWO_PI: f64 = f64::from_bits(0x3fe4_5f30_6dc9_c883);
/// sqrt(2 pi^(5/2)): a pair of Gaussians carries it over p, so that two pairs give the repulsion's factor.
const K2: f64 = f64::from_bits(0x4017_a8ed_2790_4870);
/// pi^(3/2) and 2 pi over it: what the overlap and the attraction still owe.
const KS: f64 = f64::from_bits(0x3fee_1feb_0eaf_ec2c);
const KV: f64 = f64::from_bits(0x3ff0_fefb_e1c2_b6c9);
/// 1/3, 1/5, 1/6.
const I3: f64 = f64::from_bits(0x3fd5_5555_5555_5555);
const I5: f64 = f64::from_bits(0x3fc9_9999_9999_999a);
const I6: f64 = f64::from_bits(0x3fc5_5555_5555_5555);
/// 1.5 * 2^52: a number under 2^31 added to it stands rounded in the sum's low 32 bits.
const NEAR: f64 = 6755399441055744.0;
/// 2^-60, 2^-44, 2^-128, 2^-72, 2^-30, 2^-28.
const M60: f64 = f64::from_bits(0x3c30_0000_0000_0000);
const M44: f64 = f64::from_bits(0x3d30_0000_0000_0000);
pub(crate) const M128: f64 = f64::from_bits(0x37f0_0000_0000_0000);
const M72: f64 = f64::from_bits(0x3b70_0000_0000_0000);
const M30: f64 = f64::from_bits(0x3e10_0000_0000_0000);
const M28: f64 = f64::from_bits(0x3e30_0000_0000_0000);
/// 0.01, the least the preconditioner divides by; 0.001, the start's pattern; 0.0001, the least square of a distance
/// between two nuclei; 0.00000001, the least pivot of the overlap.
const LEAST: f64 = f64::from_bits(0x3f84_7ae1_47ae_147b);
const PART: f64 = f64::from_bits(0x3f50_624d_d2f1_a9fc);
pub(crate) const CLOSE: f64 = f64::from_bits(0x3f1a_36e2_eb1c_432d);
pub(crate) const PIVOT: f64 = f64::from_bits(0x3e45_798e_e230_8c3a);

// ------------------------------------------------------------------ the fixed tables

/// The 35 Hermite orders `(t, u, v)` up to 4: the place of each in every table and in `R`.
pub const HERMITE: [[u8; 3]; 35] = [
    [0, 0, 0],
    [1, 0, 0], [0, 1, 0], [0, 0, 1],
    [2, 0, 0], [0, 2, 0], [0, 0, 2], [1, 1, 0], [1, 0, 1], [0, 1, 1],
    [3, 0, 0], [0, 3, 0], [0, 0, 3], [2, 1, 0], [2, 0, 1], [1, 2, 0], [0, 2, 1], [1, 0, 2], [0, 1, 2], [1, 1, 1],
    [4, 0, 0], [0, 4, 0], [0, 0, 4], [3, 1, 0], [3, 0, 1], [1, 3, 0], [0, 3, 1], [1, 0, 3], [0, 1, 3], [2, 2, 0], [2, 0, 2], [0, 2, 2],
    [2, 1, 1], [1, 2, 1], [1, 1, 2],
];

/// `ADD[10 a + b]`: the place of the sum of the orders at places `a` and `b`, both under 10.
pub const ADD: [u8; 100] = add_table();

const fn add_table() -> [u8; 100] {
    let mut out = [0u8; 100];
    let mut a = 0;
    while a < 10 {
        let mut b = 0;
        while b < 10 {
            let s = [HERMITE[a][0] + HERMITE[b][0], HERMITE[a][1] + HERMITE[b][1], HERMITE[a][2] + HERMITE[b][2]];
            let mut k = 0;
            while k < 35 {
                if HERMITE[k][0] == s[0] && HERMITE[k][1] == s[1] && HERMITE[k][2] == s[2] {
                    out[(10 * a) + b] = k as u8;
                }
                k += 1;
            }
            b += 1;
        }
        a += 1;
    }
    out
}

/// The sign of a Hermite place on the first pair of a repulsion: -1 at the odd orders.
pub const SIGN: [f64; 10] = [1.0, -1.0, -1.0, -1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0];

/// The four classes of a pair of shells: 0 s with s, 1 sp with s, 2 one sp shell, 3 two sp shells. A row is: the
/// highest Hermite order, the Hermite places up to it, the pairs of functions and where they start in `FUN`, the
/// coefficients and where they start in `PAT`.
pub const CLASS: [[u8; 6]; 4] = [[0, 1, 1, 0, 1, 0], [1, 4, 4, 1, 7, 1], [2, 10, 10, 5, 13, 8], [2, 10, 16, 15, 46, 21]];

/// The pairs of functions of a class, 0 s, 1 x, 2 y, 3 z: the first shell's, the second shell's.
pub const FUN: [[u8; 2]; 31] = [
    [0, 0],
    [0, 0], [1, 0], [2, 0], [3, 0],
    [0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3],
    [0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3], [3, 0], [3, 1], [3, 2], [3, 3],
];

/// The coefficients of a class that are not 0: the pair of functions and the Hermite place.
pub const PAT: [[u8; 2]; 67] = [
    [0, 0],
    [0, 0], [1, 0], [1, 1], [2, 0], [2, 2], [3, 0], [3, 3],
    [0, 0], [1, 1], [2, 0], [2, 4], [3, 2], [4, 7], [5, 0], [5, 5], [6, 3], [7, 8], [8, 9], [9, 0], [9, 6],
    [0, 0], [1, 0], [1, 1], [2, 0], [2, 2], [3, 0], [3, 3],
    [4, 0], [4, 1], [5, 0], [5, 1], [5, 4], [6, 0], [6, 1], [6, 2], [6, 7], [7, 0], [7, 1], [7, 3], [7, 8],
    [8, 0], [8, 2], [9, 0], [9, 2], [9, 1], [9, 7], [10, 0], [10, 2], [10, 5], [11, 0], [11, 2], [11, 3], [11, 9],
    [12, 0], [12, 3], [13, 0], [13, 3], [13, 1], [13, 8], [14, 0], [14, 3], [14, 2], [14, 9], [15, 0], [15, 3], [15, 6],
];

// ------------------------------------------------------------------ two lanes

use lanes::V2;

/// `V2` is two numbers side by side, `f64x2` in the kernel, and each operation is the lanes' own: `at` is
/// `v128.load`, `two` a load of each lane, `both` the splat.
pub(crate) mod lanes {
    use std::ops::{Add, Div, Mul, Neg, Sub};

    mod raw {
        pub type Raw = [f64; 2];
        #[inline(always)]
        pub fn two(a: f64, b: f64) -> Raw {
            [a, b]
        }
        #[inline(always)]
        pub fn both(a: f64) -> Raw {
            [a, a]
        }
        #[inline(always)]
        pub fn lo(a: Raw) -> f64 {
            a[0]
        }
        #[inline(always)]
        pub fn hi(a: Raw) -> f64 {
            a[1]
        }
        #[inline(always)]
        pub fn add(a: Raw, b: Raw) -> Raw {
            [a[0] + b[0], a[1] + b[1]]
        }
        #[inline(always)]
        pub fn sub(a: Raw, b: Raw) -> Raw {
            [a[0] - b[0], a[1] - b[1]]
        }
        #[inline(always)]
        pub fn mul(a: Raw, b: Raw) -> Raw {
            [a[0] * b[0], a[1] * b[1]]
        }
        #[inline(always)]
        pub fn div(a: Raw, b: Raw) -> Raw {
            [a[0] / b[0], a[1] / b[1]]
        }
        #[inline(always)]
        pub fn sqrt(a: Raw) -> Raw {
            [a[0].sqrt(), a[1].sqrt()]
        }
        #[inline(always)]
        pub fn neg(a: Raw) -> Raw {
            [-a[0], -a[1]]
        }
        /// The larger of the two a lane, `b` where they compare equal.
        #[inline(always)]
        pub fn max(a: Raw, b: Raw) -> Raw {
            [if a[0] > b[0] { a[0] } else { b[0] }, if a[1] > b[1] { a[1] } else { b[1] }]
        }
    }

    #[derive(Clone, Copy)]
    pub struct V2(raw::Raw);

    impl V2 {
        #[inline(always)]
        pub fn two(a: f64, b: f64) -> V2 {
            V2(raw::two(a, b))
        }
        #[inline(always)]
        pub fn both(a: f64) -> V2 {
            V2(raw::both(a))
        }
        #[inline(always)]
        pub fn at(m: &[f64], i: usize) -> V2 {
            let m = &m[i..i + 2];
            V2(raw::two(m[0], m[1]))
        }
        #[inline(always)]
        pub fn put(self, m: &mut [f64], i: usize) {
            let m = &mut m[i..i + 2];
            m[0] = raw::lo(self.0);
            m[1] = raw::hi(self.0);
        }
        #[inline(always)]
        pub fn lo(self) -> f64 {
            raw::lo(self.0)
        }
        #[inline(always)]
        pub fn hi(self) -> f64 {
            raw::hi(self.0)
        }
        /// The two lanes added.
        #[inline(always)]
        pub fn sum(self) -> f64 {
            raw::lo(self.0) + raw::hi(self.0)
        }
        #[inline(always)]
        pub fn sqrt(self) -> V2 {
            V2(raw::sqrt(self.0))
        }
        #[inline(always)]
        pub fn max(self, o: V2) -> V2 {
            V2(raw::max(self.0, o.0))
        }
    }
    impl Neg for V2 {
        type Output = V2;
        #[inline(always)]
        fn neg(self) -> V2 {
            V2(raw::neg(self.0))
        }
    }
    impl Add for V2 {
        type Output = V2;
        #[inline(always)]
        fn add(self, o: V2) -> V2 {
            V2(raw::add(self.0, o.0))
        }
    }
    impl Sub for V2 {
        type Output = V2;
        #[inline(always)]
        fn sub(self, o: V2) -> V2 {
            V2(raw::sub(self.0, o.0))
        }
    }
    impl Mul for V2 {
        type Output = V2;
        #[inline(always)]
        fn mul(self, o: V2) -> V2 {
            V2(raw::mul(self.0, o.0))
        }
    }
    impl Div for V2 {
        type Output = V2;
        #[inline(always)]
        fn div(self, o: V2) -> V2 {
            V2(raw::div(self.0, o.0))
        }
    }
}

// ------------------------------------------------------------------ the Boys function and the Hermite integrals

/// `F_0` to `F_m` where both lanes stand under 36: seven terms of Taylor's series from the nearest knot, each order.
#[inline(always)]
fn near(tab: &[f64], m: usize, t: V2, f: &mut [V2; 5]) {
    let u = (t * V2::both(16.0)) + V2::both(NEAR);
    let r0 = KNOT * (u.lo().to_bits() as u32 as usize);
    let r1 = KNOT * (u.hi().to_bits() as u32 as usize);
    let d = ((u - V2::both(NEAR)) * V2::both(0.0625)) - t;
    let d2 = d * V2::both(0.5);
    let d3 = d * V2::both(I3);
    let d4 = d * V2::both(0.25);
    let d5 = d * V2::both(I5);
    let d6 = d * V2::both(I6);
    let (a, b) = (&tab[r0..r0 + KNOT], &tab[r1..r1 + KNOT]);
    let mut c = [V2::both(0.0); KNOT];
    for k in 0..m + 7 {
        c[k] = V2::two(a[k], b[k]);
    }
    for k in 0..=m {
        let mut s = c[k + 5] + (d6 * c[k + 6]);
        s = c[k + 4] + (d5 * s);
        s = c[k + 3] + (d4 * s);
        s = c[k + 2] + (d3 * s);
        s = c[k + 1] + (d2 * s);
        f[k] = c[k] + (d * s);
    }
}

/// `F_0` to `F_4` where both lanes stand at 36 or over.
#[inline(always)]
fn far(t: V2, f: &mut [V2; 5]) {
    let i = V2::both(1.0) / t;
    let h = V2::both(0.5) * i;
    f[0] = (V2::both(PI_4) * i).sqrt();
    f[1] = h * f[0];
    f[2] = (V2::both(3.0) * h) * f[1];
    f[3] = (V2::both(5.0) * h) * f[2];
    f[4] = (V2::both(7.0) * h) * f[3];
}

/// The Boys function at two arguments, each lane by its own branch.
#[inline(always)]
fn boys(tab: &[f64], m: usize, t: V2, f: &mut [V2; 5]) {
    let (a, b) = (t.lo(), t.hi());
    if (a < 36.0) && (b < 36.0) {
        near(tab, m, t, f);
    } else if (a >= 36.0) && (b >= 36.0) {
        far(t, f);
    } else {
        let mut g = [V2::both(0.0); 5];
        near(tab, m, V2::two(if a < 36.0 { a } else { 0.0 }, if b < 36.0 { b } else { 0.0 }), f);
        far(V2::two(if a < 36.0 { 36.0 } else { a }, if b < 36.0 { 36.0 } else { b }), &mut g);
        for k in 0..=m {
            f[k] = V2::two(if a < 36.0 { f[k].lo() } else { g[k].lo() }, if b < 36.0 { f[k].hi() } else { g[k].hi() });
        }
    }
}

/// The Hermite integrals `R` up to order `m` at the exponent `al` and the distance `(x, y, z)`, times `th`.
#[inline(always)]
fn hermite(tab: &[f64], m: usize, al: V2, x: V2, y: V2, z: V2, th: V2, r: &mut [V2; 35]) {
    let (xx, yy, zz) = (x * x, y * y, z * z);
    let mut f = [V2::both(0.0); 5];
    boys(tab, m, al * ((xx + yy) + zz), &mut f);
    r[0] = f[0] * th;
    if m == 0 {
        return;
    }
    let w = al * V2::both(-2.0);
    let s1 = th * w;
    let g1 = f[1] * s1;
    r[1] = x * g1;
    r[2] = y * g1;
    r[3] = z * g1;
    if m == 1 {
        return;
    }
    let s2 = s1 * w;
    let g2 = f[2] * s2;
    let (xy, xz, yz) = (x * y, x * z, y * z);
    r[4] = g1 + (xx * g2);
    r[5] = g1 + (yy * g2);
    r[6] = g1 + (zz * g2);
    r[7] = xy * g2;
    r[8] = xz * g2;
    r[9] = yz * g2;
    if m == 2 {
        return;
    }
    let s3 = s2 * w;
    let g3 = f[3] * s3;
    let three = V2::both(3.0);
    let (ax, ay, az) = (xx * g3, yy * g3, zz * g3);
    let (bx, by, bz) = (g2 + ax, g2 + ay, g2 + az);
    let k2 = three * g2;
    r[10] = x * (k2 + ax);
    r[11] = y * (k2 + ay);
    r[12] = z * (k2 + az);
    r[13] = y * bx;
    r[14] = z * bx;
    r[15] = x * by;
    r[16] = z * by;
    r[17] = x * bz;
    r[18] = y * bz;
    r[19] = xy * (z * g3);
    if m == 3 {
        return;
    }
    let g4 = f[4] * (s3 * w);
    let (cx, cy, cz) = (xx * g4, yy * g4, zz * g4);
    let (ex, ey, ez) = (g3 + cx, g3 + cy, g3 + cz);
    let k3 = three * g3;
    let l3 = k3 + k3;
    let (hx, hy, hz) = (k3 + cx, k3 + cy, k3 + cz);
    r[20] = k2 + (xx * (l3 + cx));
    r[21] = k2 + (yy * (l3 + cy));
    r[22] = k2 + (zz * (l3 + cz));
    r[23] = xy * hx;
    r[24] = xz * hx;
    r[25] = xy * hy;
    r[26] = yz * hy;
    r[27] = xz * hz;
    r[28] = yz * hz;
    r[29] = bx + (yy * ex);
    r[30] = bx + (zz * ex);
    r[31] = by + (zz * ey);
    r[32] = yz * ex;
    r[33] = xz * ey;
    r[34] = xy * ez;
}

// ------------------------------------------------------------------ small matrices and long vectors

/// The place of a pair in a packed lower triangle.
#[inline(always)]
pub(crate) fn tri(i: usize, j: usize) -> usize {
    if i >= j {
        ((i * (i + 1)) / 2) + j
    } else {
        ((j * (j + 1)) / 2) + i
    }
}

/// The sum of the products of two vectors of even length: the even places, the odd places, then the two.
#[inline(always)]
pub(crate) fn dot(a: &[f64], b: &[f64]) -> f64 {
    let n = a.len();
    let b = &b[..n];
    let mut s = V2::both(0.0);
    for i in 0..n / 2 {
        s = s + (V2::at(a, 2 * i) * V2::at(b, 2 * i));
    }
    s.sum()
}

/// `y += c x`.
#[inline(always)]
fn add(y: &mut [f64], c: f64, x: &[f64]) {
    let x = &x[..y.len()];
    let c = V2::both(c);
    for i in 0..y.len() / 2 {
        (V2::at(y, 2 * i) + (c * V2::at(x, 2 * i))).put(y, 2 * i);
    }
}

/// `y += c[k] * (row k of m)` for `k` from 0 to `count - 1`, the rows `st` apart. Four rows a turn, for speed.
#[inline(always)]
fn rows(y: &mut [f64], c: &[f64], m: &[f64], st: usize, count: usize) {
    let w = y.len();
    let mut k = 0;
    while (k + 4) <= count {
        let (c0, c1, c2, c3) = (V2::both(c[k]), V2::both(c[k + 1]), V2::both(c[k + 2]), V2::both(c[k + 3]));
        let r0 = &m[k * st..(k * st) + w];
        let r1 = &m[(k + 1) * st..((k + 1) * st) + w];
        let r2 = &m[(k + 2) * st..((k + 2) * st) + w];
        let r3 = &m[(k + 3) * st..((k + 3) * st) + w];
        for i in 0..w / 2 {
            let i = 2 * i;
            let mut v = V2::at(y, i) + (c0 * V2::at(r0, i));
            v = v + (c1 * V2::at(r1, i));
            v = v + (c2 * V2::at(r2, i));
            v = v + (c3 * V2::at(r3, i));
            v.put(y, i);
        }
        k += 4;
    }
    while k < count {
        add(y, c[k], &m[k * st..(k * st) + w]);
        k += 1;
    }
}

/// Jacobi's rotations of the symmetric `n x n` matrix `a`, the rows of `c` turned with it; both `st` wide. A turn
/// takes every pair of rows once, and the turns end when the squares off the diagonal sum to `least` or less.
pub(crate) fn jacobi(a: &mut [f64], c: &mut [f64], n: usize, st: usize, least: f64) {
    for _ in 0..30 {
        let mut off = 0.0;
        for p in 0..n {
            for q in p + 1..n {
                off = off + (a[(p * st) + q] * a[(p * st) + q]);
            }
        }
        if off <= least {
            return;
        }
        for p in 0..n {
            for q in p + 1..n {
                let b = a[(p * st) + q];
                if b == 0.0 {
                    continue;
                }
                let (app, aqq) = (a[(p * st) + p], a[(q * st) + q]);
                let d = aqq - app;
                let g = b + b;
                let r = ((d * d) + (g * g)).sqrt();
                let t = if d >= 0.0 { g / (d + r) } else { g / (d - r) };
                let co = 1.0 / (1.0 + (t * t)).sqrt();
                let si = t * co;
                for k in 0..st {
                    let (u, v) = (a[(p * st) + k], a[(q * st) + k]);
                    a[(p * st) + k] = (co * u) - (si * v);
                    a[(q * st) + k] = (si * u) + (co * v);
                }
                for k in 0..st {
                    let (u, v) = (c[(p * st) + k], c[(q * st) + k]);
                    c[(p * st) + k] = (co * u) - (si * v);
                    c[(q * st) + k] = (si * u) + (co * v);
                }
                a[(p * st) + p] = app - (t * b);
                a[(q * st) + q] = aqq + (t * b);
                a[(p * st) + q] = 0.0;
                a[(q * st) + p] = 0.0;
                for k in 0..n {
                    if (k != p) && (k != q) {
                        a[(k * st) + p] = a[(p * st) + k];
                        a[(k * st) + q] = a[(q * st) + k];
                    }
                }
            }
        }
    }
}

/// `out = c m c^T` for the packed symmetric `m` and the `n` rows of `c`, `st` wide; the first `upto` numbers of the
/// packed result.
fn turn(src: &[f64], c: &[f64], n: usize, st: usize, out: &mut [f64], upto: usize) {
    let mut m = [0.0f64; WIDE * WIDE];
    let mut t = [0.0f64; WIDE];
    let mut k = 0;
    for i in 0..n {
        for j in 0..=i {
            let v = src[k];
            m[(i * st) + j] = v;
            m[(j * st) + i] = v;
            k += 1;
        }
    }
    let mut k = 0;
    let mut p = 0;
    while k < upto {
        for v in t[..st].iter_mut() {
            *v = 0.0;
        }
        rows(&mut t[..st], &c[p * st..(p * st) + n], &m, st, n);
        for q in 0..=p {
            if k < upto {
                out[k] = dot(&t[..st], &c[q * st..(q + 1) * st]);
                k += 1;
            }
        }
        p += 1;
    }
}

// ------------------------------------------------------------------ the solver

/// The readings.
#[derive(Clone, Debug, Default)]
pub struct Head {
    pub atoms: i32,
    pub electrons: i32,
    pub orbitals: i32,
    pub dets: i32,
    pub steps: i32,
    pub solves: i32,
    pub refusals: i32,
    pub why: i32,
    pub energy: f64,
    pub repulsion: f64,
    pub resid: f64,
    pub dipole: [f64; 3],
    pub trace: f64,
    pub arm: [f64; 2],
    pub slope: [f64; 2],
    pub charge: f64,
}

/// The strings of a spin: their masks in rising order, and for each its moves.
#[derive(Default)]
pub(crate) struct Spin {
    pub(crate) ns: usize,
    ks: usize,
    masks: Vec<u32>,
    /// `ks` a string: the string a move ends at, and its pair of orbitals, `np` more where its sign is -1.
    to: Vec<i32>,
    by: Vec<i32>,
}

/// The six vectors of the iteration and the rows gathered for a pair of orbitals.
#[derive(Default)]
pub(crate) struct Vectors {
    pub(crate) x: Vec<f64>,
    hx: Vec<f64>,
    w: Vec<f64>,
    hw: Vec<f64>,
    p: Vec<f64>,
    hp: Vec<f64>,
    z: Vec<f64>,
}

/// How many nuclei and orbitals the tables of the integrals hold: the brief's by default. `pair4.rs` asks for more,
/// for the integrals over two molecules at once; the tables of the strings keep their length, and so does every
/// operation.
#[derive(Clone, Copy, Debug)]
pub struct Limits {
    pub atoms: usize,
    pub orbitals: usize,
}

impl Default for Limits {
    fn default() -> Self {
        Limits { atoms: ATOMS, orbitals: ORBITALS }
    }
}

pub struct Exact4 {
    pub head: Head,
    limits: Limits,
    /// The sweeps of the mean field: `SWEEPS`, but where `pin4e.rs --cost` measures another count.
    pub sweeps: usize,
    /// The bytes of each stage as the last solve left them.
    len: [usize; 9],
    // the nuclei: charge, and three coordinates each
    pub(crate) zs: Vec<i32>,
    pub(crate) at: Vec<f64>,
    /// Stage 0: the Boys table, then the shells of the ten elements.
    boys: Vec<f64>,
    // the shells: the nucleus, 0 s or 1 sp, the first function
    shells: usize,
    sh_at: Vec<usize>,
    sh_l: Vec<usize>,
    sh_first: Vec<usize>,
    // the pairs of shells: the two, the class, the rows, the numbers a pair of rows takes, where the rows start
    pairs: usize,
    pr: Vec<[usize; 6]>,
    /// 16 a pair of shells: the place of each pair of functions in a packed triangle.
    map: Vec<usize>,
    /// Stage 1.
    rows: Vec<f64>,
    // the sizes: orbitals, rounded up to even, pairs, rounded up to even, electrons of each spin
    pub(crate) n: usize,
    pub(crate) st: usize,
    pub(crate) np: usize,
    pub(crate) sp: usize,
    pub(crate) na: usize,
    pub(crate) nb: usize,
    /// Stages 2 and 3, and the mean field's matrix.
    pub(crate) one: Vec<f64>,
    pub(crate) two: Vec<f64>,
    mean: Vec<f64>,
    /// Stage 4, the half-turned integrals, stage 5.
    pub(crate) orb: Vec<f64>,
    half: Vec<f64>,
    pub(crate) over: Vec<f64>,
    // the strings, and the second spin's by pair of orbitals
    have: [usize; 3],
    pub(crate) a: Spin,
    b: Spin,
    turns: usize,
    pq: [usize; 46],
    nl: usize,
    side: Vec<i32>,
    sign: Vec<f64>,
    // the field of a string's own electrons: first spin by string; second spin by string, then by pair, twice
    va: Vec<f64>,
    vb: Vec<f64>,
    vt: Vec<f64>,
    /// Stage 6: the first spin's matrix, the second spin's, the diagonal.
    own: Vec<f64>,
    pub(crate) v: Vectors,
    /// Stage 8.
    pub(crate) dens: Vec<f64>,
}

impl Default for Exact4 {
    fn default() -> Self {
        Self::new()
    }
}

impl Exact4 {
    pub fn new() -> Exact4 {
        Self::with(Limits::default())
    }

    /// The solver with tables of these lengths.
    pub fn with(limits: Limits) -> Exact4 {
        let o = limits.orbitals;
        // the pairs of functions, and the pairs of shells at the most; rounded up to even
        let np = (o * (o + 1)) / 2;
        let sp = (np + 1) & !1;
        let mut k = Exact4 {
            head: Head::default(),
            limits,
            sweeps: SWEEPS,
            len: [0; 9],
            zs: vec![0; limits.atoms],
            at: vec![0.0; 3 * limits.atoms],
            boys: vec![0.0; (KNOTS * KNOT) + 150],
            shells: 0,
            sh_at: vec![0; o],
            sh_l: vec![0; o],
            sh_first: vec![0; o],
            pairs: 0,
            pr: vec![[0; 6]; np],
            map: vec![0; np * 16],
            // every shell a hydrogen's: 30 numbers a shell with itself, 50 a pair of two
            rows: vec![0.0; (30 * o) + ((25 * o) * (o - 1))],
            n: 0,
            st: 0,
            np: 0,
            sp: 0,
            na: 0,
            nb: 0,
            one: vec![0.0; 6 * sp],
            two: vec![0.0; np * sp],
            mean: vec![0.0; np * sp],
            orb: vec![0.0; o * o],
            half: vec![0.0; np * sp],
            over: vec![0.0; (np + 1) * sp],
            have: [0; 3],
            a: Spin { ns: 0, ks: 0, masks: vec![0; STRINGS], to: vec![0; STRINGS * MOVES], by: vec![0; STRINGS * MOVES] },
            b: Spin { ns: 0, ks: 0, masks: vec![0; STRINGS], to: vec![0; STRINGS * MOVES], by: vec![0; STRINGS * MOVES] },
            turns: 0,
            pq: [0; 46],
            nl: 0,
            side: vec![0; 23 * 4 * LISTS],
            sign: vec![0.0; 23 * 2 * LISTS],
            va: vec![0.0; STRINGS * PAIRS],
            vb: vec![0.0; STRINGS * PAIRS],
            vt: vec![0.0; 2 * 55 * STRINGS],
            own: vec![0.0; 3 * DETS],
            v: Vectors {
                x: vec![0.0; DETS],
                hx: vec![0.0; DETS],
                w: vec![0.0; DETS],
                hw: vec![0.0; DETS],
                p: vec![0.0; DETS],
                hp: vec![0.0; DETS],
                z: vec![0.0; STRINGS * 4 * LISTS],
            },
            dens: vec![0.0; sp],
        };
        k.init();
        k
    }

    /// `e_init`: no nuclei, every reading 0, stage 0 laid.
    pub fn init(&mut self) {
        self.head = Head::default();
        self.len = [0; 9];
        self.zs.fill(0);
        self.at.fill(0.0);
        for k in 0..KNOTS {
            let t = (k as f64) * 0.0625;
            let e = exp_k(-t);
            let t2 = t + t;
            // F_11 by its series, then down
            let mut term = 1.0 / 23.0;
            let mut sum = term;
            let mut d = 25.0;
            while term > (sum * M60) {
                term = term * (t2 / d);
                sum = sum + term;
                d = d + 2.0;
            }
            let o = KNOT * k;
            self.boys[o + 11] = e * sum;
            let mut m = 11;
            while m > 0 {
                self.boys[(o + m) - 1] = ((t2 * self.boys[o + m]) + e) / (((2 * m) - 1) as f64);
                m -= 1;
            }
        }
        // the shells: three exponents of the first, three of the second, then s, s and p coefficients, three each
        for z in 1..=10usize {
            let o = (KNOTS * KNOT) + (15 * (z - 1));
            let s = by_z(z as u32).expect("one of the ten").shells;
            for i in 0..3 {
                self.boys[o + i] = s[0].alpha[i];
                self.boys[(o + 3) + i] = if z > 2 { s[1].alpha[i] } else { 0.0 };
            }
            for kind in 0..3 {
                for i in 0..3 {
                    self.boys[((o + 6) + (3 * kind)) + i] = 0.0;
                }
                if (kind > 0) && (z < 3) {
                    continue;
                }
                let c = if kind == 0 { C_1S } else if kind == 1 { C_2S } else { C_2P };
                let x = if kind == 0 { o } else { o + 3 };
                let mut d = [0.0f64; 3];
                for i in 0..3 {
                    let a = self.boys[x + i];
                    let u = (a * TWO_PI).sqrt();
                    d[i] = c[i] * (u * u.sqrt());
                    if kind == 2 {
                        d[i] = d[i] * (2.0 * a.sqrt());
                    }
                }
                let mut raw = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        let p = self.boys[x + i] + self.boys[x + j];
                        let q = PI / p;
                        let mut s = q * q.sqrt();
                        if kind == 2 {
                            s = s / (p + p);
                        }
                        raw = raw + ((d[i] * d[j]) * s);
                    }
                }
                let k = 1.0 / raw.sqrt();
                for i in 0..3 {
                    self.boys[((o + 6) + (3 * kind)) + i] = d[i] * k;
                }
            }
        }
        self.len[0] = 8 * ((KNOTS * KNOT) + 150);
    }

    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.head.refusals += 1;
        self.head.why = code;
        ret
    }

    /// The charge of a nucleus and its electrons, both from its words; or a refusal's code, negative.
    pub(crate) fn count(z: i32, a: i32) -> (i32, i32) {
        let mut c = Closed3::default();
        if c.nucleus(z, a) == 0 {
            return (-1, 0);
        }
        let charge = c.q6 / 6;
        if (charge < 1) || (charge > 10) {
            return (-2, 0);
        }
        (charge, c.leptons)
    }

    /// `e_atom`.
    pub fn atom(&mut self, z: i32, a: i32, x: f64, y: f64, w: f64) -> i32 {
        let (charge, electrons) = Self::count(z, a);
        if charge < 0 {
            return self.refuse(-charge, -1);
        }
        let m = self.head.atoms as usize;
        if m == self.limits.atoms {
            return self.refuse(3, -1);
        }
        if ((x - x) != 0.0) || ((y - y) != 0.0) || ((w - w) != 0.0) {
            return self.refuse(4, -1);
        }
        for i in 0..m {
            let (dx, dy, dz) = (x - self.at[3 * i], y - self.at[(3 * i) + 1], w - self.at[(3 * i) + 2]);
            if (((dx * dx) + (dy * dy)) + (dz * dz)) < CLOSE {
                return self.refuse(4, -1);
            }
        }
        self.zs[m] = charge;
        self.at[3 * m] = x;
        self.at[(3 * m) + 1] = y;
        self.at[(3 * m) + 2] = w;
        self.head.atoms += 1;
        self.head.electrons += electrons;
        m as i32
    }

    /// The shells and the sizes.
    pub fn lay_shells(&mut self) {
        let mut s = 0;
        let mut n = 0;
        for i in 0..self.head.atoms as usize {
            for l in 0..(if self.zs[i] > 2 { 2 } else { 1 }) {
                if s < self.limits.orbitals {
                    self.sh_at[s] = i;
                    self.sh_l[s] = l;
                    self.sh_first[s] = n;
                }
                s += 1;
                n += 1 + (3 * l);
            }
        }
        self.shells = s;
        self.n = n;
        self.st = (n + 1) & !1;
        self.np = (n * (n + 1)) / 2;
        self.sp = (self.np + 1) & !1;
        self.na = ((self.head.electrons + 1) / 2) as usize;
        self.nb = (self.head.electrons / 2) as usize;
    }

    /// The pairs of shells, those with two sp shells first, then one, then none; stage 1, their rows; and the
    /// overlap, the kinetic energy and the moments of stage 2.
    pub fn lay_rows(&mut self) {
        let sp = self.sp;
        let mut k = 0;
        let mut base = 0;
        let mut l = 3;
        while l > 0 {
            l -= 1;
            for i in 0..self.shells {
                for j in 0..=i {
                    if (self.sh_l[i] + self.sh_l[j]) != l {
                        continue;
                    }
                    let (a, b) = if self.sh_l[i] >= self.sh_l[j] { (i, j) } else { (j, i) };
                    let class = if l < 2 { l } else if a == b { 2 } else { 3 };
                    let nr = if a == b { 6 } else { 9 };
                    let wide = 2 * (4 + (CLASS[class][4] as usize));
                    self.pr[k] = [a, b, class, nr, wide, base];
                    for f in 0..CLASS[class][2] as usize {
                        let [u, v] = FUN[(CLASS[class][3] as usize) + f];
                        self.map[(16 * k) + f] = tri(self.sh_first[a] + (u as usize), self.sh_first[b] + (v as usize));
                    }
                    base += ((nr + 1) / 2) * wide;
                    k += 1;
                }
            }
        }
        self.pairs = k;
        self.len[1] = 8 * base;
        for v in self.one[..6 * sp].iter_mut() {
            *v = 0.0;
        }
        for k in 0..self.pairs {
            self.lay_pair(k);
        }
    }

    /// The rows of one pair of shells. A row is one pair of Gaussians: `p = a + b`, the centre, and the coefficients
    /// of `PAT`, each times `K2 / p`.
    fn lay_pair(&mut self, k: usize) {
        let sp = self.sp;
        let [a, b, class, nr, wide, base] = self.pr[k];
        let same = a == b;
        let (ca, cb) = (self.sh_at[a], self.sh_at[b]);
        let (la, lb) = (self.sh_l[a], self.sh_l[b]);
        let oa = (KNOTS * KNOT) + (15 * ((self.zs[ca] as usize) - 1));
        let ob = (KNOTS * KNOT) + (15 * ((self.zs[cb] as usize) - 1));
        let (ax, ay, az) = (self.at[3 * ca], self.at[(3 * ca) + 1], self.at[(3 * ca) + 2]);
        let (abx, aby, abz) = (ax - self.at[3 * cb], ay - self.at[(3 * cb) + 1], az - self.at[(3 * cb) + 2]);
        let r2 = ((abx * abx) + (aby * aby)) + (abz * abz);
        let ne = CLASS[class][4] as usize;
        let pat = CLASS[class][5] as usize;
        let fun = CLASS[class][3] as usize;
        // 16 a kind: overlap, kinetic energy, the three moments
        let mut sum = [0.0f64; 80];
        let mut e = [0.0f64; 46];
        let mut r = 0;
        for i in 0..3 {
            for j in 0..(if same { i + 1 } else { 3 }) {
                let ea = self.boys[(oa + (3 * la)) + i];
                let eb = self.boys[(ob + (3 * lb)) + j];
                let (sa, sb) = (self.boys[((oa + 6) + (3 * la)) + i], self.boys[((ob + 6) + (3 * lb)) + j]);
                let (qa, qb) = (self.boys[(oa + 12) + i], self.boys[(ob + 12) + j]);
                let p = ea + eb;
                let ip = 1.0 / p;
                let h = 0.5 * ip;
                let u = eb * ip;
                let v = ea * ip;
                let pa = [-(u * abx), -(u * aby), -(u * abz)];
                let pb = [v * abx, v * aby, v * abz];
                let c = [ax + pa[0], ay + pa[1], az + pa[2]];
                let cc = (K2 * ip) * exp_k(-((ea * u) * r2));
                if class == 0 {
                    e[0] = (sa * sb) * cc;
                    if i != j && same {
                        e[0] = e[0] + e[0];
                    }
                } else if class == 1 {
                    let wa = (qa * sb) * cc;
                    let ah = wa * h;
                    e[0] = (sa * sb) * cc;
                    e[1] = wa * pa[0];
                    e[2] = ah;
                    e[3] = wa * pa[1];
                    e[4] = ah;
                    e[5] = wa * pa[2];
                    e[6] = ah;
                } else if class == 2 {
                    let mut ws = (sa * sb) * cc;
                    let mut wa = (qa * sb) * cc;
                    let mut wq = (qa * qb) * cc;
                    if i != j {
                        ws = ws + ws;
                        wa = wa + ((sa * qb) * cc);
                        wq = wq + wq;
                    }
                    let ah = wa * h;
                    let qh = wq * h;
                    let qhh = qh * h;
                    e[0] = ws;
                    e[1] = ah;
                    e[2] = qh;
                    e[3] = qhh;
                    e[4] = ah;
                    e[5] = qhh;
                    e[6] = qh;
                    e[7] = qhh;
                    e[8] = ah;
                    e[9] = qhh;
                    e[10] = qhh;
                    e[11] = qh;
                    e[12] = qhh;
                } else {
                    let ws = (sa * sb) * cc;
                    let wb = (sa * qb) * cc;
                    let wa = (qa * sb) * cc;
                    let wq = (qa * qb) * cc;
                    let qh = wq * h;
                    e[0] = ws;
                    let mut m = 1;
                    for y in 0..3 {
                        e[m] = wb * pb[y];
                        e[m + 1] = wb * h;
                        m += 2;
                    }
                    for x in 0..3 {
                        e[m] = wa * pa[x];
                        e[m + 1] = wa * h;
                        m += 2;
                        for y in 0..3 {
                            if x == y {
                                e[m] = wq * ((pa[x] * pb[x]) + h);
                                e[m + 1] = qh * (pa[x] + pb[x]);
                                e[m + 2] = qh * h;
                                m += 3;
                            } else {
                                e[m] = wq * (pa[x] * pb[y]);
                                e[m + 1] = qh * pb[y];
                                e[m + 2] = qh * pa[x];
                                e[m + 3] = qh * h;
                                m += 4;
                            }
                        }
                    }
                }
                let o = (base + ((r / 2) * wide)) + (r & 1);
                self.rows[o] = p;
                self.rows[o + 2] = c[0];
                self.rows[o + 4] = c[1];
                self.rows[o + 6] = c[2];
                let s0 = KS * ip.sqrt();
                let b2 = eb + eb;
                let bb = b2 * eb;
                let b4 = bb + bb;
                let pp = ((pb[0] * pb[0]) + (pb[1] * pb[1])) + (pb[2] * pb[2]);
                let t0 = (b2 + eb) - (bb * ((3.0 * h) + pp));
                for q in 0..ne {
                    self.rows[(o + 8) + (2 * q)] = e[q];
                    let f = PAT[pat + q][0] as usize;
                    let g = PAT[pat + q][1] as usize;
                    let v = e[q] * s0;
                    if g == 0 {
                        sum[f] = sum[f] + v;
                        sum[16 + f] = sum[16 + f] + (v * (if FUN[fun + f][1] == 0 { t0 } else { t0 + b2 }));
                        sum[32 + f] = sum[32 + f] + (v * c[0]);
                        sum[48 + f] = sum[48 + f] + (v * c[1]);
                        sum[64 + f] = sum[64 + f] + (v * c[2]);
                    } else if g < 4 {
                        sum[16 + f] = sum[16 + f] - (v * (b4 * pb[g - 1]));
                        sum[(16 + (16 * g)) + f] = sum[(16 + (16 * g)) + f] + v;
                    } else if g < 7 {
                        sum[16 + f] = sum[16 + f] - (v * b4);
                    }
                }
                r += 1;
            }
        }
        if nr == 9 {
            // the tenth row stands empty
            let o = (base + (4 * wide)) + 1;
            self.rows[o] = 1.0;
            for q in 1..4 + ne {
                self.rows[o + (2 * q)] = 0.0;
            }
        }
        for f in 0..CLASS[class][2] as usize {
            let m = self.map[(16 * k) + f];
            self.one[m] = sum[f];
            self.one[sp + m] = sum[16 + f];
            self.one[(3 * sp) + m] = sum[32 + f];
            self.one[(4 * sp) + m] = sum[48 + f];
            self.one[(5 * sp) + m] = sum[64 + f];
        }
    }

    /// The attraction to the nuclei, stage 2's third matrix.
    pub fn lay_pull(&mut self) {
        let sp = self.sp;
        let mut r = [V2::both(0.0); 35];
        for k in 0..self.pairs {
            let [_, _, class, nr, wide, base] = self.pr[k];
            let l = CLASS[class][0] as usize;
            let (ne, pat) = (CLASS[class][4] as usize, CLASS[class][5] as usize);
            let mut x = [V2::both(0.0); 16];
            for c in 0..self.head.atoms as usize {
                let th = V2::both(-((self.zs[c] as f64) * KV));
                let (cx, cy, cz) = (V2::both(self.at[3 * c]), V2::both(self.at[(3 * c) + 1]), V2::both(self.at[(3 * c) + 2]));
                for b in 0..(nr + 1) / 2 {
                    let row = &self.rows[base + (b * wide)..base + ((b + 1) * wide)];
                    let dx = V2::at(row, 2) - cx;
                    let dy = V2::at(row, 4) - cy;
                    let dz = V2::at(row, 6) - cz;
                    hermite(&self.boys, l, V2::at(row, 0), dx, dy, dz, th, &mut r);
                    for e in 0..ne {
                        let [f, u] = PAT[pat + e];
                        x[f as usize] = x[f as usize] + (V2::at(row, 8 + (2 * e)) * r[u as usize]);
                    }
                }
            }
            for f in 0..CLASS[class][2] as usize {
                self.one[(2 * sp) + self.map[(16 * k) + f]] = x[f].sum();
            }
        }
        self.len[2] = 8 * (6 * sp);
    }

    /// Stage 3, the repulsion: each pair of pairs of shells once, the first no later than the second.
    pub fn lay_push(&mut self) {
        let sp = self.sp;
        for v in self.two[..self.np * sp].iter_mut() {
            *v = 0.0;
        }
        let mut r = [V2::both(0.0); 35];
        let mut x = [V2::both(0.0); 160];
        let mut xs = [0.0f64; 160];
        let mut acc = [0.0f64; 256];
        for i in 0..self.pairs {
            for j in i..self.pairs {
                self.lay_quartet(i, j, &mut r, &mut x, &mut xs, &mut acc);
            }
        }
        self.len[3] = 8 * (self.np * sp);
    }

    /// One pair of pairs of shells.
    fn lay_quartet(&mut self, i: usize, j: usize, r: &mut [V2; 35], x: &mut [V2; 160], xs: &mut [f64; 160], acc: &mut [f64; 256]) {
        let sp = self.sp;
        let [_, _, ci, nri, widei, basei] = self.pr[i];
        let [_, _, cj, nrj, widej, basej] = self.pr[j];
        let (nfi, nk) = (CLASS[ci][2] as usize, CLASS[cj][2] as usize);
        for v in acc[..nfi * nk].iter_mut() {
            *v = 0.0;
        }
        for a in 0..nri {
            let o = (basei + ((a / 2) * widei)) + (a & 1);
            let bra = &self.rows[o..];
            let ket = &self.rows[basej..basej + (((nrj + 1) / 2) * widej)];
            match (4 * ci) + cj {
                0 => repel::<0, 0>(&self.boys, bra, ket, r, x, xs, acc),
                4 => repel::<1, 0>(&self.boys, bra, ket, r, x, xs, acc),
                5 => repel::<1, 1>(&self.boys, bra, ket, r, x, xs, acc),
                8 => repel::<2, 0>(&self.boys, bra, ket, r, x, xs, acc),
                9 => repel::<2, 1>(&self.boys, bra, ket, r, x, xs, acc),
                10 => repel::<2, 2>(&self.boys, bra, ket, r, x, xs, acc),
                11 => repel::<2, 3>(&self.boys, bra, ket, r, x, xs, acc),
                12 => repel::<3, 0>(&self.boys, bra, ket, r, x, xs, acc),
                13 => repel::<3, 1>(&self.boys, bra, ket, r, x, xs, acc),
                14 => repel::<3, 2>(&self.boys, bra, ket, r, x, xs, acc),
                _ => repel::<3, 3>(&self.boys, bra, ket, r, x, xs, acc),
            }
        }
        for f in 0..nfi {
            for g in 0..(if i == j { f + 1 } else { nk }) {
                let (m1, m2) = (self.map[(16 * i) + f], self.map[(16 * j) + g]);
                let v = acc[(f * nk) + g];
                self.two[(m1 * sp) + m2] = v;
                self.two[(m2 * sp) + m1] = v;
            }
        }
    }

    /// The mean field's matrix over the pairs: the repulsion less half the exchange, twice where the second pair is
    /// of two functions.
    pub fn lay_mean(&mut self) {
        let (n, sp) = (self.n, self.sp);
        let mut a = 0;
        for i in 0..n {
            for j in 0..=i {
                let mut b = 0;
                for k in 0..n {
                    for l in 0..=k {
                        let g1 = self.two[(a * sp) + b];
                        let g2 = self.two[(tri(i, k) * sp) + tri(j, l)];
                        let g3 = self.two[(tri(i, l) * sp) + tri(j, k)];
                        let v = g1 - (0.25 * (g2 + g3));
                        self.mean[(a * sp) + b] = if k == l { v } else { v + v };
                        b += 1;
                    }
                }
                if b < sp {
                    self.mean[(a * sp) + b] = 0.0;
                }
                a += 1;
            }
        }
    }

    /// Stage 4, the orbitals. False where the overlap has a pivot under 1e-8.
    pub fn lay_orbitals(&mut self) -> bool {
        let (n, st, np, sp) = (self.n, self.st, self.np, self.sp);
        let c = &mut self.orb;
        for v in c[..n * st].iter_mut() {
            *v = 0.0;
        }
        // Cholesky's factor l of the overlap, its pivots inverted; the rows of c are the rows of l's inverse
        let mut l = [0.0f64; 100];
        for i in 0..n {
            for j in 0..i {
                let mut s = self.one[tri(i, j)];
                for k in 0..j {
                    s = s - (l[(i * st) + k] * l[(j * st) + k]);
                }
                l[(i * st) + j] = s * l[(j * st) + j];
            }
            let mut d = self.one[tri(i, i)];
            for k in 0..i {
                d = d - (l[(i * st) + k] * l[(i * st) + k]);
            }
            if !(d >= PIVOT) {
                return false;
            }
            let r = 1.0 / d.sqrt();
            l[(i * st) + i] = r;
            c[(i * st) + i] = 1.0;
            for k in 0..i {
                let v = l[(i * st) + k];
                for m in 0..st {
                    c[(i * st) + m] = c[(i * st) + m] - (v * c[(k * st) + m]);
                }
            }
            for m in 0..st {
                c[(i * st) + m] = c[(i * st) + m] * r;
            }
        }
        // the first density: every atom's own electrons on its own functions
        let mut d = [0.0f64; PAIRS];
        for s in 0..self.shells {
            let z = self.zs[self.sh_at[s]];
            let m = self.sh_first[s];
            let e = if self.sh_l[s] == 0 { z } else { z - 2 };
            d[tri(m, m)] = if e > 2 { 2.0 } else { e as f64 };
            if self.sh_l[s] == 1 {
                for k in 1..4 {
                    d[tri(m + k, m + k)] = if e > 2 { ((e - 2) as f64) * I3 } else { 0.0 };
                }
            }
        }
        let mut f = [0.0f64; PAIRS];
        let mut t = [0.0f64; PAIRS];
        let mut a = [0.0f64; 100];
        for sweep in 0..self.sweeps {
            if sweep > 0 {
                // the density of the lowest orbitals: 2 in each to nb, 1 in each from there to na
                let mut b = 0;
                for i in 0..n {
                    for j in 0..=i {
                        let mut s = 0.0;
                        for p in 0..self.na {
                            let v = c[(p * st) + i] * c[(p * st) + j];
                            s = s + (if p < self.nb { v + v } else { v });
                        }
                        d[b] = s;
                        b += 1;
                    }
                }
            }
            for b in 0..np {
                f[b] = (self.one[sp + b] + self.one[(2 * sp) + b]) + dot(&self.mean[b * sp..(b + 1) * sp], &d);
            }
            turn(&f, &c[..n * st], n, st, &mut t, np);
            for i in 0..n {
                for j in 0..=i {
                    a[(i * st) + j] = t[tri(i, j)];
                    a[(j * st) + i] = t[tri(i, j)];
                }
                if n < st {
                    a[(i * st) + n] = 0.0;
                }
            }
            jacobi(&mut a, c, n, st, M44);
            // the lowest first; the rows between move down one place, so that equal ones keep their order
            for i in 0..n {
                let mut best = i;
                for j in i + 1..n {
                    if a[(j * st) + j] < a[(best * st) + best] {
                        best = j;
                    }
                }
                while best > i {
                    let v = a[(best * st) + best];
                    a[(best * st) + best] = a[((best - 1) * st) + (best - 1)];
                    a[((best - 1) * st) + (best - 1)] = v;
                    for m in 0..st {
                        let v = c[(best * st) + m];
                        c[(best * st) + m] = c[((best - 1) * st) + m];
                        c[((best - 1) * st) + m] = v;
                    }
                    best -= 1;
                }
            }
        }
        // each orbital's largest member, the first where two are equal, is positive
        for p in 0..n {
            let mut best = 0;
            for m in 1..n {
                if c[(p * st) + m].abs() > c[(p * st) + best].abs() {
                    best = m;
                }
            }
            if c[(p * st) + best] < 0.0 {
                for m in 0..n {
                    c[(p * st) + m] = -c[(p * st) + m];
                }
            }
        }
        self.len[4] = 8 * (n * st);
        true
    }

    /// Stage 5, the integrals over the orbitals: the one-electron ones, then a row a pair of the repulsion.
    pub fn lay_over(&mut self) {
        let (n, st, np, sp) = (self.n, self.st, self.np, self.sp);
        for v in self.over[..(np + 1) * sp].iter_mut() {
            *v = 0.0;
        }
        let mut h = [0.0f64; WIDE_PAIRS];
        for b in 0..np {
            h[b] = self.one[sp + b] + self.one[(2 * sp) + b];
        }
        turn(&h, &self.orb, n, st, &mut self.over[..sp], np);
        // the first pair, every second pair at once
        let mut t = [0.0f64; WIDE * WIDE_PAIRS];
        for p in 0..n {
            for v in t[..n * sp].iter_mut() {
                *v = 0.0;
            }
            for s in 0..n {
                for l in 0..n {
                    let k = tri(l, s) * sp;
                    add(&mut t[s * sp..(s + 1) * sp], self.orb[(p * st) + l], &self.two[k..k + sp]);
                }
            }
            for q in 0..=p {
                let k = tri(p, q) * sp;
                let y = &mut self.half[k..k + sp];
                for v in y.iter_mut() {
                    *v = 0.0;
                }
                rows(y, &self.orb[q * st..(q * st) + n], &t, sp, n);
            }
        }
        // the second pair, no later than the first
        for a in 0..np {
            turn(&self.half[a * sp..(a + 1) * sp], &self.orb, n, st, &mut self.over[(a + 1) * sp..(a + 2) * sp], a + 1);
            for b in 0..a {
                self.over[((b + 1) * sp) + a] = self.over[((a + 1) * sp) + b];
            }
        }
        self.len[5] = 8 * ((np + 1) * sp);
    }

    /// The strings of `k` electrons in `n` orbitals, and every move of each: the pairs `p > q` in rising order of
    /// which one is full and one empty. A move's sign is -1 where an odd count of electrons stands between the two.
    fn lay_moves(s: &mut Spin, n: usize, k: usize) {
        let np = (n * (n + 1)) / 2;
        let mut place = [0i32; 1024];
        let mut ns = 0;
        for m in 0..(1u32 << n) {
            if (m.count_ones() as usize) == k {
                place[m as usize] = ns as i32;
                s.masks[ns] = m;
                ns += 1;
            }
        }
        s.ns = ns;
        s.ks = k * (n - k);
        let mut e = 0;
        for i in 0..ns {
            let m = s.masks[i];
            for p in 1..n {
                for q in 0..p {
                    if (((m >> p) ^ (m >> q)) & 1) == 1 {
                        let between = (1u32 << p) - (2u32 << q);
                        let odd = ((m & between).count_ones() & 1) as usize;
                        s.to[e] = place[(m ^ ((1u32 << p) | (1u32 << q))) as usize];
                        s.by[e] = (tri(p, q) + (np * odd)) as i32;
                        e += 1;
                    }
                }
            }
        }
    }

    /// The strings of both spins, and for each pair of orbitals the second spin's strings it joins, two by two. They
    /// are a function of three counts, so a solve with the same counts keeps them.
    pub fn lay_strings(&mut self) {
        let (n, np) = (self.n, self.np);
        if self.have == [n, self.na, self.nb] {
            return;
        }
        Self::lay_moves(&mut self.a, n, self.na);
        Self::lay_moves(&mut self.b, n, self.nb);
        self.have = [n, self.na, self.nb];
        self.nl = if n > 1 { (self.b.ns * self.b.ks) / (n * (n - 1)) } else { 0 };
        let mut place = [0usize; PAIRS];
        let mut k = 0;
        for p in 1..n {
            for q in 0..p {
                self.pq[k] = tri(p, q);
                place[tri(p, q)] = k;
                k += 1;
            }
        }
        self.turns = (k + 1) / 2;
        if (k & 1) == 1 {
            self.pq[k] = NONE;
        }
        let mut next = [0usize; 46];
        for i in 0..self.b.ns {
            for e in (i * self.b.ks)..((i + 1) * self.b.ks) {
                let j = self.b.to[e] as usize;
                if j > i {
                    let v = self.b.by[e] as usize;
                    let (pq, s) = if v >= np { (v - np, -1.0) } else { (v, 1.0) };
                    let k = place[pq];
                    let m = ((k / 2) * self.nl) + next[k];
                    self.side[(4 * m) + (k & 1)] = i as i32;
                    self.side[((4 * m) + 2) + (k & 1)] = j as i32;
                    self.sign[(2 * m) + (k & 1)] = s;
                    next[k] += 1;
                }
            }
        }
        if self.pq[(2 * self.turns).max(1) - 1] == NONE {
            // the last turn's second lane has no pair: nothing reads what it holds
            for m in ((self.turns - 1) * self.nl)..(self.turns * self.nl) {
                self.side[(4 * m) + 1] = 0;
                self.side[(4 * m) + 3] = 0;
                self.sign[(2 * m) + 1] = 0.0;
            }
        }
    }

    /// The field of a string's own electrons: `v[string][pq]`, the sum over its orbitals `r` of `(rr|pq)`.
    fn lay_field(v: &mut [f64], s: &Spin, over: &[f64], n: usize, sp: usize) {
        for i in 0..s.ns {
            for b in 0..sp {
                v[(i * sp) + b] = 0.0;
            }
            for r in 0..n {
                if ((s.masks[i] >> r) & 1) == 1 {
                    let g = (tri(r, r) + 1) * sp;
                    for b in 0..sp {
                        v[(i * sp) + b] = v[(i * sp) + b] + over[g + b];
                    }
                }
            }
        }
    }

    /// The matrix of one spin's electrons alone, `sum h' + 1/2 sum sum (pq|rs)` over two moves, with
    /// `h'_pq = h_pq - 1/2 sum_r (pr|rq)`.
    fn lay_own(own: &mut [f64], v: &[f64], s: &Spin, over: &[f64], n: usize, np: usize, sp: usize) {
        let st = (s.ns + 1) & !1;
        let mut h = [0.0f64; PAIRS];
        for p in 0..n {
            for q in 0..=p {
                let mut x = 0.0;
                for r in 0..n {
                    x = x + over[((tri(p, r) + 1) * sp) + tri(r, q)];
                }
                h[tri(p, q)] = over[tri(p, q)] - (0.5 * x);
            }
        }
        for j in 0..s.ns {
            let row = &mut own[j * st..(j + 1) * st];
            for x in row.iter_mut() {
                *x = 0.0;
            }
            for p in 0..n {
                if ((s.masks[j] >> p) & 1) == 1 {
                    let pp = tri(p, p);
                    row[j] = row[j] + (h[pp] + (0.5 * v[(j * sp) + pp]));
                }
            }
            for e in (j * s.ks)..((j + 1) * s.ks) {
                let i = s.to[e] as usize;
                let x = s.by[e] as usize;
                let (rs, s1) = if x >= np { (x - np, -1.0) } else { (x, 1.0) };
                row[i] = row[i] + (s1 * (h[rs] + (0.5 * (v[(j * sp) + rs] + v[(i * sp) + rs]))));
                let half = 0.5 * s1;
                let g = &over[(rs + 1) * sp..(rs + 2) * sp];
                for f in (i * s.ks)..((i + 1) * s.ks) {
                    let k = s.to[f] as usize;
                    let y = s.by[f] as usize;
                    if y >= np {
                        row[k] = row[k] - (half * g[y - np]);
                    } else {
                        row[k] = row[k] + (half * g[y]);
                    }
                }
            }
        }
    }

    /// Stage 6: the first spin's matrix, the second spin's, and the diagonal of the whole; the two matrices then
    /// stand with 0 on their own diagonals.
    pub fn lay_spins(&mut self) {
        let (n, np, sp) = (self.n, self.np, self.sp);
        let (nas, nbs) = (self.a.ns, self.b.ns);
        let (sta, stb) = ((nas + 1) & !1, (nbs + 1) & !1);
        Self::lay_field(&mut self.va, &self.a, &self.over, n, sp);
        if self.na == self.nb {
            for i in 0..nbs * sp {
                self.vb[i] = self.va[i];
            }
        } else {
            Self::lay_field(&mut self.vb, &self.b, &self.over, n, sp);
        }
        let (ha, rest) = self.own.split_at_mut(nas * sta);
        let (hb, rest) = rest.split_at_mut(nbs * stb);
        let diag = &mut rest[..nas * stb];
        Self::lay_own(ha, &self.va, &self.a, &self.over, n, np, sp);
        if self.na == self.nb {
            for i in 0..nbs * stb {
                hb[i] = ha[i];
            }
        } else {
            Self::lay_own(hb, &self.vb, &self.b, &self.over, n, np, sp);
        }
        for b in 0..np {
            self.vt[((b + 1) * stb) - 1] = 0.0;
            self.vt[(((np + b) + 1) * stb) - 1] = 0.0;
            for j in 0..nbs {
                self.vt[(b * stb) + j] = self.vb[(j * sp) + b];
                self.vt[((np + b) * stb) + j] = -self.vb[(j * sp) + b];
            }
        }
        for i in 0..nas {
            let row = &mut diag[i * stb..(i + 1) * stb];
            row[stb - 1] = 0.0;
            for j in 0..nbs {
                row[j] = ha[(i * sta) + i] + hb[(j * stb) + j];
            }
            for p in 0..n {
                if ((self.a.masks[i] >> p) & 1) == 1 {
                    let v = &self.vt[tri(p, p) * stb..(tri(p, p) + 1) * stb];
                    for j in 0..stb {
                        row[j] = row[j] + v[j];
                    }
                }
            }
        }
        for i in 0..nas {
            ha[(i * sta) + i] = 0.0;
        }
        for j in 0..nbs {
            hb[(j * stb) + j] = 0.0;
        }
        self.len[6] = 8 * (((nas * sta) + (nbs * stb)) + (nas * stb));
    }

    /// One pass, `y = H x`: the part of each spin alone, then the two spins against each other.
    fn pass(&self, x: &[f64], y: &mut [f64], z: &mut [f64]) {
        self.pass_own(x, y);
        self.pass_both(x, y, z);
    }

    /// `y = D x + x Hb + Ha x + V x`, a row of `y` at a time: the diagonal; the second spin's matrix, every column of
    /// `x`'s row in turn; the first spin's matrix, every row of `x` in turn; and for each move of the first spin's
    /// string the row it ends at, times the field of the second spin's own electrons on the move's pair.
    fn pass_own(&self, x: &[f64], y: &mut [f64]) {
        let (nas, nbs, ks) = (self.a.ns, self.b.ns, self.a.ks);
        let (sta, st) = ((nas + 1) & !1, (nbs + 1) & !1);
        let ha = &self.own[..nas * sta];
        let hb = &self.own[nas * sta..(nas * sta) + (nbs * st)];
        let diag = &self.own[(nas * sta) + (nbs * st)..((nas * sta) + (nbs * st)) + (nas * st)];
        let x = &x[..nas * st];
        let y = &mut y[..nas * st];
        for r in 0..nas {
            let yr = &mut y[r * st..(r + 1) * st];
            let xr = &x[r * st..(r + 1) * st];
            let dr = &diag[r * st..(r + 1) * st];
            for i in 0..st {
                yr[i] = dr[i] * xr[i];
            }
            rows(yr, xr, hb, st, nbs);
            rows(yr, &ha[r * sta..(r + 1) * sta], x, st, nas);
            let mut e = r * ks;
            while (e + 2) <= ((r + 1) * ks) {
                let (k0, v0) = (st * (self.a.to[e] as usize), st * (self.a.by[e] as usize));
                let (k1, v1) = (st * (self.a.to[e + 1] as usize), st * (self.a.by[e + 1] as usize));
                let (x0, v0) = (&x[k0..k0 + st], &self.vt[v0..v0 + st]);
                let (x1, v1) = (&x[k1..k1 + st], &self.vt[v1..v1 + st]);
                for i in 0..st {
                    yr[i] = (yr[i] + (v0[i] * x0[i])) + (v1[i] * x1[i]);
                }
                e += 2;
            }
            while e < ((r + 1) * ks) {
                let (k0, v0) = (st * (self.a.to[e] as usize), st * (self.a.by[e] as usize));
                let (x0, v0) = (&x[k0..k0 + st], &self.vt[v0..v0 + st]);
                for i in 0..st {
                    yr[i] = yr[i] + (v0[i] * x0[i]);
                }
                e += 1;
            }
        }
    }

    /// The moves of the second spin, two pairs `pq` of orbitals a turn, one a lane. Gather: for every row of `x` and
    /// every two strings `i < j` the pair joins, `z = sign x[i]` and `sign x[j]`. For every row the sum of the pair's
    /// field by the first spin's own electrons times the row, and of `(pq|rs)` times the row each move `rs` of the
    /// first spin ends at. Scatter: `y[j]` gets what `x[i]` gave and `y[i]` what `x[j]` gave.
    fn pass_both(&self, x: &[f64], y: &mut [f64], z: &mut [f64]) {
        let (np, sp) = (self.np, self.sp);
        let (nas, nbs, ks) = (self.a.ns, self.b.ns, self.a.ks);
        let st = (nbs + 1) & !1;
        let x = &x[..nas * st];
        let y = &mut y[..nas * st];
        let nl = self.nl;
        let wz = 4 * nl;
        let mut g = [0.0f64; 4 * PAIRS];
        let mut t = [0.0f64; 4 * LISTS];
        for u in 0..self.turns {
            let pa = self.pq[2 * u];
            let two = self.pq[(2 * u) + 1] != NONE;
            let pb = if two { self.pq[(2 * u) + 1] } else { pa };
            for b in 0..np {
                let v = V2::two(self.over[((pa + 1) * sp) + b], self.over[((pb + 1) * sp) + b]);
                v.put(&mut g, 2 * b);
                (-v).put(&mut g, 2 * (np + b));
            }
            let side = &self.side[(4 * u) * nl..(4 * (u + 1)) * nl];
            let sign = &self.sign[(2 * u) * nl..(2 * (u + 1)) * nl];
            for r in 0..nas {
                let xr = &x[r * st..(r + 1) * st];
                let zr = &mut z[r * wz..(r + 1) * wz];
                for m in 0..nl {
                    let s = V2::at(sign, 2 * m);
                    let k = &side[4 * m..(4 * m) + 4];
                    (s * V2::two(xr[k[0] as usize], xr[k[1] as usize])).put(zr, 4 * m);
                    (s * V2::two(xr[k[2] as usize], xr[k[3] as usize])).put(zr, (4 * m) + 2);
                }
            }
            for r in 0..nas {
                let c0 = V2::two(self.va[(r * sp) + pa], self.va[(r * sp) + pb]);
                let to = &self.a.to[r * ks..(r + 1) * ks];
                let by = &self.a.by[r * ks..(r + 1) * ks];
                let mut m = 0;
                while (m + 5) <= nl {
                    moves::<10>(c0, &g, to, by, z, wz, r, 4 * m, &mut t);
                    m += 5;
                }
                while m < nl {
                    moves::<2>(c0, &g, to, by, z, wz, r, 4 * m, &mut t);
                    m += 1;
                }
                let yr = &mut y[r * st..(r + 1) * st];
                for l in 0..(if two { 2 } else { 1 }) {
                    for m in 0..nl {
                        let (i, j) = (side[(4 * m) + l] as usize, side[((4 * m) + 2) + l] as usize);
                        yr[j] = yr[j] + t[(4 * m) + l];
                        yr[i] = yr[i] + t[((4 * m) + 2) + l];
                    }
                }
            }
        }
    }

    /// Stage 7, the lowest state. The count of passes, or 0 where 200 do not bring the residual under the stop,
    /// 2^-36; the energy without the nuclei's repulsion; the residual.
    pub fn lay_state(&mut self) -> (i32, f64, f64) {
        let mut v = std::mem::take(&mut self.v);
        let out = self.iterate(&mut v);
        self.v = v;
        out
    }

    /// `x` is the state, `p` the last step, at right angles to it and of length 1, `w` the next direction, and `hx`,
    /// `hp`, `hw` what `H` makes of them. A step:
    ///
    /// - the residual `r = Hx - e x`, and `w = u (r - eps x) - beta p` with `u = 1 / max(D - e, 0.01)`; `eps` sets
    ///   `w` at right angles to `x`, `beta` to `p`;
    /// - one pass, on `w`, and `k = 1 / |w|`;
    /// - the 3 x 3 matrix of `H - e` over `x`, `k w` and `p`. What couples `x` to the other two is `k w r` and `p r`:
    ///   taken as `x Hw` and `x Hp` they carry `e` times what the right angles miss, and the iteration stands still;
    /// - `y`, its lowest state: the next `x` is `y0 x + y1 k w + y2 p`, and the next `p` the unit vector of the same
    ///   three at right angles to it; `hx` and `hp` go the same way, so no pass is spent on them; `e = x Hx / x x`.
    ///
    /// Under the stop `x` is brought to length 1, `p` to 0, and a fresh pass gives the `e` and the residual that are
    /// read. Where that residual is over the stop the steps go on from there.
    fn iterate(&mut self, v: &mut Vectors) -> (i32, f64, f64) {
        let (nas, nbs) = (self.a.ns, self.b.ns);
        let (sta, st) = ((nas + 1) & !1, (nbs + 1) & !1);
        let nd = nas * st;
        let at = (nas * sta) + (nbs * st);
        let diag: &[f64] = &self.own[at..at + nd];
        // the start: the engine's fixed pattern, and 1 more at the first lowest diagonal
        let mut low = 0;
        let mut seed = 0x9e37_79b9_7f4a_7c15u64;
        for i in 0..nas {
            v.x[((i + 1) * st) - 1] = 0.0;
            for j in 0..nbs {
                if diag[(i * st) + j] < diag[low] {
                    low = (i * st) + j;
                }
                seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                v.x[(i * st) + j] = PART * ((((seed >> 33) as f64) * M30) - 1.0);
            }
        }
        v.x[low] = v.x[low] + 1.0;
        let mut passes = 0;
        let mut fresh = true;
        let (mut e, mut a22) = (0.0, 0.0);
        loop {
            if fresh {
                let k = 1.0 / dot(&v.x[..nd], &v.x[..nd]).sqrt();
                for i in 0..nd {
                    v.x[i] = v.x[i] * k;
                    v.p[i] = 0.0;
                    v.hp[i] = 0.0;
                }
                self.pass(&v.x, &mut v.hx, &mut v.z);
                passes += 1;
                e = dot(&v.x[..nd], &v.hx[..nd]);
                a22 = 0.0;
            }
            let s = residual(e, diag, &v.x[..nd], &v.hx[..nd], &v.p[..nd], &mut v.w[..nd]);
            if s[0] < M72 {
                if fresh {
                    self.len[7] = 8 * nd;
                    return (passes, e, s[0].sqrt());
                }
                fresh = true;
                continue;
            }
            if passes >= PASSES {
                return (0, e, s[0].sqrt());
            }
            let eps = s[1] / s[2];
            let a02 = s[5];
            let t = direction(e, eps, s[3] - (eps * s[4]), &v.x[..nd], &v.hx[..nd], &v.p[..nd], &mut v.w[..nd]);
            let k = 1.0 / t[0].sqrt();
            let a01 = k * t[1];
            self.pass(&v.w, &mut v.hw, &mut v.z);
            passes += 1;
            fresh = false;
            let t = couplings(&v.w[..nd], &v.p[..nd], &v.hw[..nd]);
            // the three by three matrix of H - e
            let a11 = ((k * k) * t[0]) - e;
            let a12 = k * t[1];
            let mut a = [0.0, a01, a02, 0.0, a01, a11, a12, 0.0, a02, a12, a22 - e, 0.0];
            let mut c = [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0];
            jacobi(&mut a, &mut c, 3, 4, M128);
            let mut i = 0;
            if a[5] < a[0] {
                i = 1;
            }
            if a[10] < a[5 * i] {
                i = 2;
            }
            let (y0, y1, y2) = (c[4 * i], c[(4 * i) + 1], c[(4 * i) + 2]);
            let s = ((y1 * y1) + (y2 * y2)).sqrt();
            let q = y0 / s;
            let y1 = y1 * k;
            let y = [y0, y1, y2, q * y1, q * y2, s];
            let (x, w, p) = (&mut v.x[..nd], &v.w[..nd], &mut v.p[..nd]);
            let u = update(y, x, w, p, &mut v.hx[..nd], &v.hw[..nd], &mut v.hp[..nd]);
            e = u[0] / u[1];
            a22 = u[2];
        }
    }

    /// Stage 8, the density over the basis; the dipole, the trace, the nuclei's repulsion.
    pub fn lay_density(&mut self) {
        let (n, st, np, sp) = (self.n, self.st, self.np, self.sp);
        let (nas, nbs, ks) = (self.a.ns, self.b.ns, self.a.ks);
        let stb = (nbs + 1) & !1;
        let x = &self.v.x;
        let mut g = [0.0f64; PAIRS];
        let mut own2 = [0.0f64; STRINGS];
        for i in 0..nas {
            let xi = &x[i * stb..(i + 1) * stb];
            // the first spin
            let own = dot(xi, xi);
            for p in 0..n {
                if ((self.a.masks[i] >> p) & 1) == 1 {
                    g[tri(p, p)] = g[tri(p, p)] + own;
                }
            }
            for e in (i * ks)..((i + 1) * ks) {
                let k = self.a.to[e] as usize;
                if k > i {
                    let v = dot(xi, &x[k * stb..(k + 1) * stb]);
                    let q = self.a.by[e] as usize;
                    if q >= np {
                        g[q - np] = g[q - np] - v;
                    } else {
                        g[q] = g[q] + v;
                    }
                }
            }
            // the second
            for j in 0..stb {
                own2[j] = own2[j] + (xi[j] * xi[j]);
            }
            for u in 0..self.turns {
                let mut s = V2::both(0.0);
                for m in (u * self.nl)..((u + 1) * self.nl) {
                    let k = &self.side[4 * m..(4 * m) + 4];
                    let v = V2::two(xi[k[0] as usize], xi[k[1] as usize]) * V2::two(xi[k[2] as usize], xi[k[3] as usize]);
                    s = s + (V2::at(&self.sign, 2 * m) * v);
                }
                g[self.pq[2 * u]] = g[self.pq[2 * u]] + s.lo();
                if self.pq[(2 * u) + 1] != NONE {
                    g[self.pq[(2 * u) + 1]] = g[self.pq[(2 * u) + 1]] + s.hi();
                }
            }
        }
        for j in 0..nbs {
            for p in 0..n {
                if ((self.b.masks[j] >> p) & 1) == 1 {
                    g[tri(p, p)] = g[tri(p, p)] + own2[j];
                }
            }
        }
        let mut c = [0.0f64; 100];
        for p in 0..n {
            for m in 0..n {
                c[(m * st) + p] = self.orb[(p * st) + m];
            }
        }
        self.dens[sp - 1] = 0.0;
        turn(&g, &c, n, st, &mut self.dens, np);
        self.len[8] = 8 * sp;
        let mut tr = 0.0;
        let mut mu = [0.0f64; 3];
        let mut b = 0;
        for i in 0..n {
            for j in 0..=i {
                let d = if i == j { self.dens[b] } else { self.dens[b] + self.dens[b] };
                tr = tr + (d * self.one[b]);
                for k in 0..3 {
                    mu[k] = mu[k] - (d * self.one[((3 + k) * sp) + b]);
                }
                b += 1;
            }
        }
        let mut rep = 0.0;
        for i in 0..self.head.atoms as usize {
            for k in 0..3 {
                mu[k] = mu[k] + ((self.zs[i] as f64) * self.at[(3 * i) + k]);
            }
            for j in 0..i {
                let dx = self.at[3 * i] - self.at[3 * j];
                let dy = self.at[(3 * i) + 1] - self.at[(3 * j) + 1];
                let dz = self.at[(3 * i) + 2] - self.at[(3 * j) + 2];
                rep = rep + (((self.zs[i] * self.zs[j]) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
            }
        }
        self.head.trace = tr;
        self.head.dipole = mu;
        self.head.repulsion = rep;
    }

    /// `e_solve`. The readings are written once the state stands, so a refused solve moves none.
    pub fn solve(&mut self) -> i32 {
        if self.head.electrons == 0 {
            return self.refuse(5, 0);
        }
        self.lay_shells();
        if self.n > self.limits.orbitals {
            return self.refuse(6, 0);
        }
        for k in 1..9 {
            self.len[k] = 0;
        }
        self.lay_rows();
        self.lay_pull();
        self.lay_push();
        self.lay_mean();
        if !self.lay_orbitals() {
            return self.refuse(7, 0);
        }
        self.lay_over();
        self.lay_strings();
        self.lay_spins();
        let (passes, e, resid) = self.lay_state();
        if passes == 0 {
            return self.refuse(8, 0);
        }
        self.lay_density();
        self.head.energy = e + self.head.repulsion;
        self.head.resid = resid;
        self.head.steps = passes;
        self.head.orbitals = self.n as i32;
        self.head.dets = (self.a.ns * self.b.ns) as i32;
        self.head.solves += 1;
        1
    }

    /// `e_bent`: Newton's steps on the energy over `(x, z)`, the arms at `(x, 0, z)` and `(-x, 0, z)` from the first
    /// nucleus. Once the words of both and the two numbers stand, the three nuclei take the place of those before
    /// them. A solve that is refused inside is counted there, once, and its code stands.
    pub fn bent(&mut self, za: i32, aa: i32, zb: i32, ab: i32, x0: f64, z0: f64) -> i32 {
        let (ca, ea) = Self::count(za, aa);
        if ca < 0 {
            return self.refuse(-ca, 0);
        }
        let (cb, eb) = Self::count(zb, ab);
        if cb < 0 {
            return self.refuse(-cb, 0);
        }
        let (mut x, mut z) = (x0, z0);
        if ((x - x) != 0.0) || ((z - z) != 0.0) || (((x * x) + (z * z)) < CLOSE) || ((4.0 * (x * x)) < CLOSE) {
            return self.refuse(4, 0);
        }
        self.zs[0] = ca;
        self.zs[1] = cb;
        self.zs[2] = cb;
        self.at[0] = 0.0;
        self.at[1] = 0.0;
        self.at[2] = 0.0;
        self.at[4] = 0.0;
        self.at[7] = 0.0;
        self.head.atoms = 3;
        self.head.electrons = (ea + eb) + eb;
        let h = 0.00390625;
        const DX: [f64; 11] = [1.0, -1.0, 2.0, -2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, -1.0];
        const DZ: [f64; 11] = [0.0, 0.0, 0.0, 0.0, 1.0, -1.0, 2.0, -2.0, 0.0, 1.0, -1.0];
        let mut settled = false;
        let mut step = 0;
        let (mut gx, mut gz) = (0.0, 0.0);
        while !settled {
            if step == 12 {
                return self.refuse(9, 0);
            }
            let mut e = [0.0f64; 11];
            for k in 0..11 {
                if self.stand(x + (h * DX[k]), z + (h * DZ[k])) == 0 {
                    return 0;
                }
                e[k] = self.head.energy;
            }
            gx = ((8.0 * (e[0] - e[1])) - (e[2] - e[3])) / (12.0 * h);
            gz = ((8.0 * (e[4] - e[5])) - (e[6] - e[7])) / (12.0 * h);
            let hh = h * h;
            let fxx = (((16.0 * (e[0] + e[1])) - (e[2] + e[3])) - (30.0 * e[8])) / (12.0 * hh);
            let fzz = (((16.0 * (e[4] + e[5])) - (e[6] + e[7])) - (30.0 * e[8])) / (12.0 * hh);
            let fxz = ((((e[9] + e[10]) - (e[0] + e[1])) - (e[4] + e[5])) + (2.0 * e[8])) / (2.0 * hh);
            let det = (fxx * fzz) - (fxz * fxz);
            if !(fxx > 0.0) || !(det > 0.0) {
                return self.refuse(9, 0);
            }
            let dx = ((fxz * gz) - (fzz * gx)) / det;
            let dz = ((fxz * gx) - (fxx * gz)) / det;
            x = x + dx;
            z = z + dz;
            settled = (dx.abs() < M28) && (dz.abs() < M28);
            step += 1;
        }
        if self.stand(x, z) == 0 {
            return 0;
        }
        self.head.arm = [x, z];
        self.head.slope = [gx, gz];
        self.head.charge = self.head.dipole[2] / (z + z);
        1
    }

    /// A solve with the two arms at `(x, 0, z)` and `(-x, 0, z)`.
    fn stand(&mut self, x: f64, z: f64) -> i32 {
        self.at[3] = x;
        self.at[5] = z;
        self.at[6] = -x;
        self.at[8] = z;
        self.solve()
    }

    /// The numbers of stage `k`, none where the last solve did not reach it.
    pub fn numbers(&self, k: usize) -> &[f64] {
        let a: &[f64] = match k {
            0 => &self.boys,
            1 => &self.rows,
            2 => &self.one,
            3 => &self.two,
            4 => &self.orb,
            5 => &self.over,
            6 => &self.own,
            7 => &self.v.x,
            _ => &self.dens,
        };
        &a[..self.len[k] / 8]
    }

    /// `e_stage`: the FNV-1a 64 of a stage's bytes.
    pub fn stage(&self, k: usize) -> u64 {
        let mut b = Vec::with_capacity(self.len[k]);
        for v in self.numbers(k) {
            b.extend_from_slice(&v.to_le_bytes());
        }
        fnv_bytes(&b)
    }
}

/// One row of a pair of shells of class `CI` against every row of one of class `CJ`.
#[inline(never)]
fn repel<const CI: usize, const CJ: usize>(
    tab: &[f64],
    bra: &[f64],
    ket: &[f64],
    r: &mut [V2; 35],
    x: &mut [V2; 160],
    xs: &mut [f64; 160],
    acc: &mut [f64; 256],
) {
    let m = (CLASS[CI][0] + CLASS[CJ][0]) as usize;
    let nt = CLASS[CI][1] as usize;
    let (nei, pati) = (CLASS[CI][4] as usize, CLASS[CI][5] as usize);
    let (nk, nej, patj) = (CLASS[CJ][2] as usize, CLASS[CJ][4] as usize, CLASS[CJ][5] as usize);
    let p = V2::both(bra[0]);
    let (px, py, pz) = (V2::both(bra[2]), V2::both(bra[4]), V2::both(bra[6]));
    for k in 0..nt * nk {
        x[k] = V2::both(0.0);
    }
    for row in ket.chunks_exact(2 * (4 + nej)) {
        let q = V2::at(row, 0);
        let s = V2::both(1.0) / (p + q);
        let al = (p * q) * s;
        let dx = V2::at(row, 2) - px;
        let dy = V2::at(row, 4) - py;
        let dz = V2::at(row, 6) - pz;
        hermite(tab, m, al, dx, dy, dz, s.sqrt(), r);
        for e in 0..nej {
            let [g, u] = PAT[patj + e];
            let c = V2::at(row, 8 + (2 * e));
            for t in 0..nt {
                let k = (t * nk) + (g as usize);
                x[k] = x[k] + (c * r[ADD[(10 * (u as usize)) + t] as usize]);
            }
        }
    }
    for k in 0..nt * nk {
        xs[k] = x[k].sum();
    }
    for e in 0..nei {
        let [f, u] = PAT[pati + e];
        let c = SIGN[u as usize] * bra[8 + (2 * e)];
        for g in 0..nk {
            let k = ((f as usize) * nk) + g;
            acc[k] = acc[k] + (c * xs[((u as usize) * nk) + g]);
        }
    }
}

/// `W` pairs of columns of one row of the pass's last part, from column `m`: `c0` times the row itself, then `g[by]`
/// times the row each move ends at, in the order of the moves. The kernel holds ten sums in locals.
#[inline(always)]
fn moves<const W: usize>(
    c0: V2,
    g: &[f64; 4 * PAIRS],
    to: &[i32],
    by: &[i32],
    z: &[f64],
    wz: usize,
    r: usize,
    m: usize,
    t: &mut [f64; 4 * LISTS],
) {
    let by = &by[..to.len()];
    let mut a = [V2::both(0.0); W];
    let o = (r * wz) + m;
    let zr = &z[o..o + (2 * W)];
    for k in 0..W {
        a[k] = c0 * V2::at(zr, 2 * k);
    }
    for e in 0..to.len() {
        let c = V2::at(g, 2 * (by[e] as usize));
        let o = ((to[e] as usize) * wz) + m;
        let zr = &z[o..o + (2 * W)];
        for k in 0..W {
            a[k] = a[k] + (c * V2::at(zr, 2 * k));
        }
    }
    let t = &mut t[m..m + (2 * W)];
    for k in 0..W {
        a[k].put(t, 2 * k);
    }
}

/// The residual `r = Hx - e x` and the preconditioner `u = 1 / max(D - e, 0.01)`, which goes to `w`. Six sums:
/// `r r`, `x u r`, `x u x`, `p u r`, `p u x`, `p r`.
#[inline(never)]
pub(crate) fn residual(e: f64, d: &[f64], x: &[f64], hx: &[f64], p: &[f64], w: &mut [f64]) -> [f64; 6] {
    let n = x.len();
    let (d, hx, p, w) = (&d[..n], &hx[..n], &p[..n], &mut w[..n]);
    let e = V2::both(e);
    let (one, least) = (V2::both(1.0), V2::both(LEAST));
    let o = V2::both(0.0);
    let (mut s0, mut s1, mut s2, mut s3, mut s4, mut s5) = (o, o, o, o, o, o);
    for i in 0..n / 2 {
        let i = 2 * i;
        let (xi, pi) = (V2::at(x, i), V2::at(p, i));
        let r = V2::at(hx, i) - (e * xi);
        let u = one / (V2::at(d, i) - e).max(least);
        let ur = u * r;
        let ux = u * xi;
        s0 = s0 + (r * r);
        s1 = s1 + (xi * ur);
        s2 = s2 + (xi * ux);
        s3 = s3 + (pi * ur);
        s4 = s4 + (pi * ux);
        s5 = s5 + (pi * r);
        u.put(w, i);
    }
    [s0.sum(), s1.sum(), s2.sum(), s3.sum(), s4.sum(), s5.sum()]
}

/// The next direction, `w = u (r - eps x) - beta p`, at right angles to `x` and to `p`; `w w` and `r w`.
#[inline(never)]
pub(crate) fn direction(e: f64, eps: f64, beta: f64, x: &[f64], hx: &[f64], p: &[f64], w: &mut [f64]) -> [f64; 2] {
    let n = x.len();
    let (hx, p, w) = (&hx[..n], &p[..n], &mut w[..n]);
    let (e, eps, beta) = (V2::both(e), V2::both(eps), V2::both(beta));
    let (mut s0, mut s1) = (V2::both(0.0), V2::both(0.0));
    for i in 0..n / 2 {
        let i = 2 * i;
        let xi = V2::at(x, i);
        let r = V2::at(hx, i) - (e * xi);
        let v = (V2::at(w, i) * (r - (eps * xi))) - (beta * V2::at(p, i));
        s0 = s0 + (v * v);
        s1 = s1 + (v * r);
        v.put(w, i);
    }
    [s0.sum(), s1.sum()]
}

/// `w Hw` and `p Hw`.
#[inline(never)]
pub(crate) fn couplings(w: &[f64], p: &[f64], hw: &[f64]) -> [f64; 2] {
    let n = w.len();
    let (p, hw) = (&p[..n], &hw[..n]);
    let (mut s0, mut s1) = (V2::both(0.0), V2::both(0.0));
    for i in 0..n / 2 {
        let h = V2::at(hw, 2 * i);
        s0 = s0 + (V2::at(w, 2 * i) * h);
        s1 = s1 + (V2::at(p, 2 * i) * h);
    }
    [s0.sum(), s1.sum()]
}

/// The step: `x <- y0 x + y1 w + y2 p`, `p <- z1 w + z2 p - s x`, and the same for `Hx` and `Hp`. Then `x Hx`, `x x`
/// and `p Hp` of the new ones.
#[inline(never)]
pub(crate) fn update(c: [f64; 6], x: &mut [f64], w: &[f64], p: &mut [f64], hx: &mut [f64], hw: &[f64], hp: &mut [f64]) -> [f64; 3] {
    let n = x.len();
    let (w, p, hx, hw, hp) = (&w[..n], &mut p[..n], &mut hx[..n], &hw[..n], &mut hp[..n]);
    let (y0, y1, y2) = (V2::both(c[0]), V2::both(c[1]), V2::both(c[2]));
    let (z1, z2, s) = (V2::both(c[3]), V2::both(c[4]), V2::both(c[5]));
    let (mut s0, mut s1, mut s2) = (V2::both(0.0), V2::both(0.0), V2::both(0.0));
    for i in 0..n / 2 {
        let i = 2 * i;
        let (xi, wi, pi) = (V2::at(x, i), V2::at(w, i), V2::at(p, i));
        let a = ((y0 * xi) + (y1 * wi)) + (y2 * pi);
        let b = ((z1 * wi) + (z2 * pi)) - (s * xi);
        let (xi, wi, pi) = (V2::at(hx, i), V2::at(hw, i), V2::at(hp, i));
        let ha = ((y0 * xi) + (y1 * wi)) + (y2 * pi);
        let hb = ((z1 * wi) + (z2 * pi)) - (s * xi);
        s0 = s0 + (a * ha);
        s1 = s1 + (a * a);
        s2 = s2 + (b * hb);
        a.put(x, i);
        b.put(p, i);
        ha.put(hx, i);
        hb.put(hp, i);
    }
    [s0.sum(), s1.sum(), s2.sum()]
}

// ------------------------------------------------------------------ the scripts and what `pin4e.rs` writes

/// Water at the engine's pin: its arms end at `(PIN_X, 0, PIN_Z)` and `(-PIN_X, 0, PIN_Z)`, as `water_centers` of
/// `holon-chem/src/embed.rs` gives them at `WATER_PIN_R_BOHR` and `WATER_PIN_THETA_RAD` of
/// `holon-render/src/field.rs`.
pub const PIN_X: f64 = f64::from_bits(0x3ff7_3f2f_a2c5_bdc2);
pub const PIN_Z: f64 = f64::from_bits(0x3ff4_a79f_cd36_b3e2);

/// One call of a script.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Init,
    Atom(i32, i32, [f64; 3]),
    Solve,
    Bent([i32; 4], [f64; 2]),
}

/// A nucleus of a script: its charge, its count, where it stands.
pub type At = (i32, i32, [f64; 3]);

/// Knot `k` of S4's slot 1, the engine's H2 curve: the length in bohr, and the energy in hartree over two hydrogen
/// atoms' in the same basis.
pub fn knot(k: usize) -> (f64, f64) {
    let b = &curve4_bytes()[0x2000..];
    let f = |o: usize| f64::from_le_bytes(b[o..o + 8].try_into().expect("8 bytes"));
    (f(128 + (8 * k)), f(2176 + (8 * k)))
}
pub const CURVE_KNOTS: usize = 192;

/// The water of the script `turned` after its turn: about z by the angle of cosine 0.6 and sine 0.8, then about x by
/// the angle of cosine 0.8 and sine 0.6.
pub fn turned(c: [f64; 3]) -> [f64; 3] {
    let (u, v) = ((0.6 * c[0]) - (0.8 * c[1]), (0.8 * c[0]) + (0.6 * c[1]));
    [u, (0.8 * v) - (0.6 * c[2]), (0.6 * v) + (0.8 * c[2])]
}

/// The molecules of the scripts, by script and name.
pub fn molecules() -> Vec<(&'static str, Vec<(String, Vec<At>)>)> {
    let o = [0.0; 3];
    let h = |x: f64, y: f64, z: f64| (1, 1, [x, y, z]);
    let named = |v: Vec<(&str, Vec<At>)>| v.into_iter().map(|(n, m)| (n.to_string(), m)).collect::<Vec<_>>();
    let atoms = nuclei().iter().map(|r| (format!("Z={}", r.z), vec![(r.z, r.a, o)])).collect();
    let mut pairs: Vec<(String, Vec<At>)> = (0..CURVE_KNOTS).map(|k| (format!("H2 {k}"), vec![(1, 1, o), h(0.0, 0.0, knot(k).0)])).collect();
    pairs.extend(named(vec![
        ("LiH", vec![(3, 7, o), h(0.0, 0.0, 3.0)]),
        ("HF", vec![(9, 19, o), h(0.0, 0.0, 1.75)]),
        ("N2", vec![(7, 14, o), (7, 14, [0.0, 0.0, 2.0625])]),
        ("C2", vec![(6, 12, o), (6, 12, [0.0, 0.0, 2.375])]),
    ]));
    let water = [(8, 16, o), h(PIN_X, 0.0, PIN_Z), h(-PIN_X, 0.0, PIN_Z)];
    let c = 1.1875;
    let many = named(vec![
        ("BeH2", vec![(4, 9, o), h(0.0, 0.0, 2.5), h(0.0, 0.0, -2.5)]),
        ("CH2", vec![(6, 12, o), h(1.5, 0.0, 1.25), h(-1.5, 0.0, 1.25)]),
        ("NH2", vec![(7, 14, o), h(1.5, 0.0, 1.25), h(-1.5, 0.0, 1.25)]),
        ("NH3", vec![(7, 14, o), h(1.75, 0.0, 0.75), h(-0.875, 1.5, 0.75), h(-0.875, -1.5, 0.75)]),
        ("CH4", vec![(6, 12, o), h(c, c, c), h(c, -c, -c), h(-c, c, -c), h(-c, -c, c)]),
        ("H2O", water.to_vec()),
    ]);
    let moved = water.map(|(z, a, r)| (z, a, [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0]));
    let round = named(vec![
        ("H2O", water.to_vec()),
        ("H2O moved", moved.to_vec()),
        ("H2O turned", water.map(|(z, a, r)| (z, a, turned(r))).to_vec()),
        ("H2O exchanged", vec![water[0], water[2], water[1]]),
    ]);
    vec![("atoms", atoms), ("pairs", pairs), ("many", many), ("turned", round)]
}

/// The six scripts of the brief's B10.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let mut out: Vec<(&'static str, Vec<Call>)> = Vec::new();
    let atom = |(z, a, r): At| Call::Atom(z, a, r);
    for (name, list) in molecules() {
        let mut calls = Vec::new();
        for (_, m) in list {
            calls.push(Call::Init);
            calls.extend(m.into_iter().map(atom));
            calls.push(Call::Solve);
        }
        out.push((name, calls));
    }
    let bent = [([8, 16, 1, 1], [1.5, 1.0]), ([8, 16, 1, 1], [1.4, 1.3]), ([7, 14, 1, 1], [1.5, 1.0])];
    out.push(("bent", bent.iter().flat_map(|&(z, x)| [Call::Init, Call::Bent(z, x)]).collect()));
    let h = |x: f64, y: f64, z: f64| Call::Atom(1, 1, [x, y, z]);
    let mut refuse = vec![
        // no electron, 5; then hydrogen's pair stands, and what is refused after it moves no reading
        Call::Init, Call::Solve, h(0.0, 0.0, 0.0), h(0.0, 0.0, 1.5), Call::Solve,
        // more charge than nucleons, 1; no row in the table, 2; a place that is no number, an endless one, and one
        // 1/128 of a bohr from a nucleus, 4
        Call::Atom(2, 1, [0.0, 0.0, 4.0]), Call::Atom(0, 1, [0.0, 0.0, 4.0]), Call::Atom(11, 23, [0.0, 0.0, 4.0]),
        h(f64::NAN, 0.0, 4.0), h(0.0, f64::INFINITY, 4.0), h(0.0, 0.0, 1.5078125),
        // twelve orbitals, 6
        Call::Atom(8, 16, [0.0, 0.0, 4.0]), Call::Atom(8, 16, [0.0, 0.0, 7.0]), Call::Solve,
        // the shape: 1, 2, 4 before anything is set; then 4 where the arms meet, 6, 8 and 9
        Call::Bent([2, 1, 1, 1], [1.5, 1.0]), Call::Bent([8, 16, 0, 1], [1.5, 1.0]), Call::Bent([8, 16, 1, 1], [f64::NAN, 1.0]),
        Call::Bent([8, 16, 1, 1], [0.0, 1.5]), Call::Bent([8, 16, 8, 16], [1.5, 1.0]), Call::Bent([8, 16, 1, 1], [4.0, 4.0]),
        Call::Bent([8, 16, 1, 1], [1.0, 1.0]),
        // four hydrogens in 3/64 of a bohr, 7; oxygen with two hydrogens 4 bohr off, 8
        Call::Init, h(0.0, 0.0, 0.0), h(0.0, 0.0, 0.015625), h(0.0, 0.0, 0.03125), h(0.0, 0.0, 0.046875), Call::Solve,
        Call::Init, Call::Atom(8, 16, [0.0; 3]), h(4.0, 0.0, 0.0), h(0.0, 4.0, 0.0), Call::Solve,
        // ten hydrogens are the limits, an eleventh is refused, 3, and the ten are solved
        Call::Init,
    ];
    refuse.extend((0..11).map(|i| h(0.0, 0.0, 1.5 * (i as f64))));
    refuse.push(Call::Solve);
    out.push(("refuse", refuse));
    out
}

/// Run one call; `e_init` returns nothing, and its record says 0.
pub fn run(k: &mut Exact4, c: Call) -> i32 {
    match c {
        Call::Init => {
            k.init();
            0
        }
        Call::Atom(z, a, r) => k.atom(z, a, r[0], r[1], r[2]),
        Call::Solve => k.solve(),
        Call::Bent(n, x) => k.bent(n[0], n[1], n[2], n[3], x[0], x[1]),
    }
}

pub(crate) fn bits(v: f64) -> String {
    format!("\"0x{:016x}\"", v.to_bits())
}

/// The record after a call that returned `ret`; `examples/pin4e.rs` names its fields.
pub fn record(k: &Exact4, ret: i32) -> String {
    let h = &k.head;
    let whole = [ret, h.atoms, h.electrons, h.orbitals, h.dets, h.steps, h.solves, h.refusals, h.why];
    let read = [
        h.energy, h.repulsion, h.resid, h.dipole[0], h.dipole[1], h.dipole[2], h.trace, h.arm[0], h.arm[1], h.slope[0], h.slope[1], h.charge,
    ];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend(read.iter().map(|&v| bits(v)));
    out.extend((0..9).map(|i| format!("\"0x{:016x}\"", k.stage(i))));
    format!("[{}]", out.join(","))
}

/// A call as `pins4e.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    match c {
        Call::Init => "[\"e_init\"]".to_string(),
        Call::Atom(z, a, r) => format!("[\"e_atom\",{z},{a},{},{},{}]", bits(r[0]), bits(r[1]), bits(r[2])),
        Call::Solve => "[\"e_solve\"]".to_string(),
        Call::Bent(n, x) => format!("[\"e_bent\",{},{},{},{},{},{}]", n[0], n[1], n[2], n[3], bits(x[0]), bits(x[1])),
    }
}

/// `engine/kernel/pins4e.json`.
pub fn pins_json() -> String {
    let all = scripts();
    let mut out = String::from("{\n");
    for (name, calls) in &all {
        let mut k = Exact4::new();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let ret = run(&mut k, c);
                record(&k, ret)
            })
            .collect();
        out.push_str(&format!("\"{}\":[\n{}\n],\n", name, recs.join(",\n")));
    }
    out.push_str("\"calls\":{\n");
    let lists: Vec<String> = all
        .iter()
        .map(|(name, calls)| format!("\"{}\":[\n{}\n]", name, calls.iter().map(|&c| call_json(c)).collect::<Vec<_>>().join(",\n")))
        .collect();
    out.push_str(&lists.join(",\n"));
    out.push_str("\n}\n}\n");
    out
}

/// Where the table stands in the kernel's memory.
pub const TABLE_AT: usize = 0x700_1200;

/// The table's bytes. At +0 ten elements of six f64, the exponents of the first shell and of the second, 0 where
/// there is none; at +480 nine f64, the contraction numbers of 1s, 2s and 2p; at +552 `SIGN`, ten f64; at +640
/// `CLASS`, four rows of eight bytes, the last two 0; at +672 `FUN`, 31 rows of two bytes; at +736 `PAT`, 67 rows of
/// two bytes; at +872 `ADD`, 100 bytes; at +976 `HERMITE`, 35 rows of three bytes. What is between is 0; 1,088 bytes
/// in all.
pub fn table_bytes() -> Vec<u8> {
    let mut b = vec![0u8; 1088];
    let mut put = |o: usize, v: f64| b[o..o + 8].copy_from_slice(&v.to_le_bytes());
    for z in 1..=10usize {
        let s = by_z(z as u32).expect("one of the ten").shells;
        for i in 0..3 {
            put((48 * (z - 1)) + (8 * i), s[0].alpha[i]);
            if z > 2 {
                put(((48 * (z - 1)) + 24) + (8 * i), s[1].alpha[i]);
            }
        }
    }
    for i in 0..3 {
        put(480 + (8 * i), C_1S[i]);
        put(504 + (8 * i), C_2S[i]);
        put(528 + (8 * i), C_2P[i]);
    }
    for i in 0..10 {
        put(552 + (8 * i), SIGN[i]);
    }
    for i in 0..4 {
        b[640 + (8 * i)..646 + (8 * i)].copy_from_slice(&CLASS[i]);
    }
    for i in 0..31 {
        b[672 + (2 * i)..674 + (2 * i)].copy_from_slice(&FUN[i]);
    }
    for i in 0..67 {
        b[736 + (2 * i)..738 + (2 * i)].copy_from_slice(&PAT[i]);
    }
    b[872..972].copy_from_slice(&ADD);
    for i in 0..35 {
        b[976 + (3 * i)..979 + (3 * i)].copy_from_slice(&HERMITE[i]);
    }
    b
}

/// `engine/kernel/src_s4e/98e_table4e.wat`.
pub fn table_wat() -> String {
    let mut out = String::from(
        ";; generated by holon-kernel-ref examples/pin4e.rs: the exponents of ten elements and the nine contraction numbers of \
         holon_chem::elements, and the index tables of exact4.rs (SIGN, CLASS, FUN, PAT, ADD, HERMITE)\n",
    );
    out.push_str(&format!("(data (i32.const 0x{TABLE_AT:X}) \""));
    for v in table_bytes() {
        out.push_str(&format!("\\{v:02x}"));
    }
    out.push_str("\")\n");
    out
}

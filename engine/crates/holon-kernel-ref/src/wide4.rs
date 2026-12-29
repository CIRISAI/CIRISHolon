//! The first half of the referee of water in a wider space (`engine/kernel/briefs/WIDE.md`, Brief 17, B1 to B5 and
//! B8): the declared spaces, the integrals, the mean field, the turn to the seam, the calls. The second half is
//! `amps4.rs`. The kernel's text, `src_s4b/97b_wide4.wat`, is these operations in this order.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt, neg, abs and comparisons, each formula grouped by its
//! parentheses, nothing fused; exponentials by `atom4::exp_k`. `V2` is a vector of two lanes: `two` lays them, `both`
//! lays one number in both, `at` and `put` read and write two neighbours, `sum` is the first lane plus the second.
//! Three rules fix every long sum.
//!
//! - `dot` runs in two lanes from +0: the even places, the odd places, then the two added. Its arrays are padded with
//!   0 to an even length.
//! - `product` is `a^T b` in tiles of 4 by 4. A number is one sum from +0 over the summed letter in rising order.
//! - A sum over rows adds a row's own part one by one, number by number of the result.
//!
//! **The letters and the sizes.** `n` functions; `st` is `n` rounded up to even and `n4` to a multiple of four. A
//! padded triangle holds a pair `i >= j` at `row(i) + j`, every row rounded up to even, `w = row(n)` in all. `nf`
//! orbitals are frozen, `o` filled, `v` empty, `m = o + v`; `np = m (m + 1) / 2` and `sp` is `np` rounded up to even.
//! By panels, a matrix stands in blocks of four columns, `n4` rows each, four numbers a row: `panel(r, c, n4)`.
//!
//! **The functions**, in this order: the sides that a solve takes, a side's nuclei as they came, a nucleus's shells
//! as `SPACES` has them, a shell's functions along the radius, its components as `POWER` has them.
//!
//! **The regions**, each a run of f64 from its first number, in the order of `Wide4`. After a name stand its length
//! in numbers, then its bytes for a pair of waters, `n = 82`, and at the limits, `n = 123`, `m = 120`.
//!
//! - `boys`, `KNOTS KNOT + 80`: 92,920.
//! - `rows`, at the most `ROOM`: 320,240; 960,000. Three waters on one spot have 707,376.
//! - `one`, `9 w`: 247,968; 553,536. `core`, `fock` and `dp`, `w` each: 27,552; 61,504. `ring`, `8 w`: 220,416;
//!   492,032. `kin`, `w` a side.
//! - `two`, `w w`: 94,889,088; 472,842,752.
//! - `orb` and `a`, `n st` each: 53,792; 122,016. `eps`, `st`.
//! - `g`, `np sp`: 83,980,800; 421,660,800.
//! - `low`, `d`, `cross`, `pc`, `ph` and `pq`, `n4 n4` each: 56,448; 123,008. `pm` and `miss`, `8 n4 n4` each:
//!   451,584; 984,064.
//! - Whole numbers: `sh`, `3 SHELLS`; `bl`, `3 BLOCKS`; `pr`, `2 BLOCKS`; `map`, `50 BLOCKS`.
//! - `meet` holds 165, 875 and 625 vectors, `lay_pair` 360, 180, 200 and 875 numbers.
//!
//! All of it is 182 MB for a pair and 900 MB at the limits, under the 956 MB from 0x7000000 to 0x40000000.
//!
//! **The stages**, as `b_stage` digests them, each an array of little-endian f64 from its first number. A stage that
//! the last solve did not reach has no bytes, so its digest is the FNV's own start, 0xcbf29ce484222325. `init` takes
//! every stage but 0 away, and a solve that is refused leaves those it reached.
//!
//! - **0**, `boys`: `F_0` to `F_14` a knot, 769 knots 1/16 apart; then each shell's exponents and coefficients, the
//!   four elements of `SPACES` one after another, a coefficient with its Gaussian's norm and its function's scale.
//! - **1**, `rows`: the blocks one after another. A block is two pairs of shells of one kind, one a lane; its row is
//!   `p`, the centre's x, y, z and the kind's coefficients, each number a vector of the two lanes.
//! - **2**, `one`: nine padded triangles: the overlap, the kinetic energy, the attraction, x, y, z, xx, yy, zz. The
//!   field is in none of them.
//! - **3**, `two`: `w` rows of `w`, `(ij|kl)` at row `(ij)`, place `(kl)`, 0 at a padding place. The turn writes over
//!   it, so it stands only after a solve of reach 0.
//! - **4**, `orb`: `n` rows of `st`, an orbital a row, the lowest level first, 0 at a padding place.
//! - **5**, `two` after the turn's first half: at row `(ij)` the `np` pairs of orbitals `(pq)`, then 0. Reach 1 on.
//! - **6**, `eps`: the `m` levels that are not frozen.
//! - **7**, `g`, the seam: `np` rows of `sp`. Reach 1 on.
//! - **8** to **11**: the second half's 0 to 3.
//!
//! **The integrals.** Two shells and a pair of their Gaussians, `a` and `b`, give a Gaussian of `p = a + b` at `P`
//! times `e^(-(ab/p) R^2)`; the pair is left out where the exponent is past 48. Along an axis the product of two
//! powers is a sum of Hermite Gaussians, `E` by `lay_axis`; a pair of functions is a sum of products of three of
//! them, `FACTOR` by `FACTOR`, and `Tables::at` names those that are not always 0. The attraction and the repulsion
//! are these coefficients on the Hermite integrals `R` of `hermite`, `R(0, 0, 0)` being `F_0`. With `K2 / p` in each
//! pair the repulsion of two of them is `R` times `sqrt(1 / (p + q))` at the exponent `p q / (p + q)`.
//!
//! **The limits** are a field of `Wide4`: `S4B` where none is named, and `S4C` for S4w's second module
//! (`kernel/briefs/DEEP.md`, Brief 28), whose text is `src_s4c/`. The sizes above are S4b's.
//!
//! **The codes.** 1 and 2 the words, 3 the side, 4 the place, 5 no electron, 7 a pivot of the overlap under 1e-8, 9
//! no shape in 12 steps, 11 past a limit or an odd electron, 12 a mean field and 13 amplitudes not settled in 100
//! steps.
//!
//! **Nitrogen.** `S4K` is tier S4a's second module (`kernel/briefs/NITROGEN.md`, Brief 44), `src_s4k/`: S4b's limits
//! and nitrogen's shells after the last of the older ones. Where a tier's limits hold none the charge 7 is refused.

use crate::amps4::{amps, Work};
use crate::atom4::exp_k;
use crate::closed3::Closed3;
use crate::exact4::lanes::V2;
use crate::exact4::{CLOSE, PIVOT};

/// The limits: sides, nuclei of a side, nuclei; then S4b's: functions, filled orbitals, empty ones, the two together.
pub const SIDES: usize = 3;
pub const SIDE: usize = 10;
pub const NUCLEI: usize = 30;
pub const FUNCTIONS: usize = 123;
pub const FILLED: usize = 15;
pub const EMPTY: usize = 108;
pub const ACTIVE: usize = 120;
/// The most shells, for a hydrogen has five shells of nine functions, and 123 functions hold 13; and the most blocks
/// of two of their 2,485 pairs, for a kind can leave one alone.
pub const SHELLS: usize = 70;
pub const BLOCKS: usize = 1248;
/// The most numbers of stage 1: five oxygens of aug-cc-pVDZ on one spot would have 117,842.
pub const ROOM: usize = 120_000;
/// The limits of a tier's solves, each as the constants above name it.
#[derive(Clone, Copy, Debug)]
pub struct Limits {
    pub functions: usize,
    pub filled: usize,
    pub empty: usize,
    pub active: usize,
    pub shells: usize,
    pub blocks: usize,
    pub room: usize,
    /// Nitrogen's shells by `b_basis`, none where the tier refuses the charge 7.
    pub nitrogen: &'static [&'static [Shell]],
}
pub const S4B: Limits = Limits {
    functions: FUNCTIONS,
    filled: FILLED,
    empty: EMPTY,
    active: ACTIVE,
    shells: SHELLS,
    blocks: BLOCKS,
    room: ROOM,
    nitrogen: &[],
};
/// S4w's second module: one water's electrons in the functions of three leave 118 empty and one frozen.
pub const S4C: Limits = Limits { empty: 118, active: 122, ..S4B };
/// Tier S4a's second module (`kernel/briefs/NITROGEN.md`, Brief 44), whose text is `src_s4k/`: S4b's, with nitrogen.
pub const S4K: Limits = Limits { nitrogen: NITROGEN.split_at(2).0, ..S4B };
/// The steps a mean field takes at the most, and the steps it combines.
pub const STEPS: i32 = 100;
pub const RING: usize = 8;

/// The knots of the Boys table, the numbers of a knot, the end of the table; past the same number a pair of
/// Gaussians is left out, for `e^-48` is 1.4e-21.
pub const KNOTS: usize = 769;
pub const KNOT: usize = 15;
const END: f64 = 48.0;
/// No function, no pair of shells.
pub const NONE: usize = usize::MAX;

/// pi, pi/4, 2/pi.
const PI: f64 = f64::from_bits(0x4009_21fb_5444_2d18);
const PI_4: f64 = f64::from_bits(0x3fe9_21fb_5444_2d18);
const TWO_PI: f64 = f64::from_bits(0x3fe4_5f30_6dc9_c883);
/// sqrt(2 pi^(5/2)): a pair of Gaussians carries it over p, so that two pairs give the repulsion's factor.
const K2: f64 = f64::from_bits(0x4017_a8ed_2790_4870);
/// pi^(3/2) and 2 pi over it: what the overlap and the attraction still owe.
const KS: f64 = f64::from_bits(0x3fee_1feb_0eaf_ec2c);
const KV: f64 = f64::from_bits(0x3ff0_fefb_e1c2_b6c9);
/// 1/3, 1/5, 1/6, 4/3.
const I3: f64 = f64::from_bits(0x3fd5_5555_5555_5555);
const I5: f64 = f64::from_bits(0x3fc9_9999_9999_999a);
const I6: f64 = f64::from_bits(0x3fc5_5555_5555_5555);
const F43: f64 = f64::from_bits(0x3ff5_5555_5555_5555);
/// 1/(2 sqrt 3) and 1/sqrt 3: what a d shell's functions along z^2 hold of the squares.
const D1: f64 = f64::from_bits(0x3fd2_79a7_4590_331c);
const D2: f64 = f64::from_bits(0x3fe2_79a7_4590_331c);
/// 1.5 * 2^52: a number under 2^31 added to it stands rounded in the sum's low 32 bits.
const NEAR: f64 = 6755399441055744.0;
/// 2^-60, 2^-80, 2^-44, 2^-20.
const M60: f64 = f64::from_bits(0x3c30_0000_0000_0000);
const M80: f64 = f64::from_bits(0x3af0_0000_0000_0000);
const M44: f64 = f64::from_bits(0x3d30_0000_0000_0000);
const M20: f64 = f64::from_bits(0x3eb0_0000_0000_0000);

// ------------------------------------------------------------------ the declared spaces

/// A shell of a declared space: 0 s, 1 p, 2 d; its functions along the radius; its Gaussians; its numbers, the
/// exponents, then one function's coefficients after another's, as published; the electrons that each function takes
/// at a molecule's start.
pub type Shell = (usize, usize, usize, &'static [f64], [f64; 2]);

/// The shells of the two spaces, STO-3G and aug-cc-pVDZ, first hydrogen's and then oxygen's.
///
/// STO-3G is S4e's: W. J. Hehre, R. F. Stewart, J. A. Pople, J. Chem. Phys. 51, 2657 (1969). aug-cc-pVDZ is T. H.
/// Dunning, J. Chem. Phys. 90, 1007 (1989), its diffuse functions R. A. Kendall, T. H. Dunning, R. J. Harrison, J.
/// Chem. Phys. 96, 6796 (1992): 3s2p for hydrogen and 4s3p2d for oxygen, the numbers as published. The published
/// contractions end with the exponent that also stands alone; that last member is left out here, and the functions
/// span the same space.
pub const SPACES: [[&[Shell]; 2]; 2] = [
    [
        &[(0, 1, 3, &[3.42525091, 0.62391373, 0.16885540, 0.15432897, 0.53532814, 0.44463454], [1.0, 0.0])],
        &[
            (0, 1, 3, &[130.70932140, 23.80886605, 6.44360831, 0.15432897, 0.53532814, 0.44463454], [2.0, 0.0]),
            (0, 1, 3, &[5.03315132, 1.16959612, 0.38038896, -0.09996723, 0.39951283, 0.70011547], [2.0, 0.0]),
            (1, 1, 3, &[5.03315132, 1.16959612, 0.38038896, 0.15591627, 0.60768372, 0.39195739], [F43, 0.0]),
        ],
    ],
    [
        &[
            (0, 1, 3, &[13.01, 1.962, 0.4446, 0.019685, 0.137977, 0.478148], [1.0, 0.0]),
            (0, 1, 1, &[0.122, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.02974, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.727, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.141, 1.0], [0.0, 0.0]),
        ],
        &[
            (
                0,
                2,
                8,
                &[
                    11720.0, 1759.0, 400.8, 113.7, 37.03, 13.27, 5.025, 1.013, // the exponents
                    0.00071, 0.00547, 0.027837, 0.1048, 0.283062, 0.448719, 0.270952, 0.015458, // 1s
                    -0.00016, -0.001263, -0.006267, -0.025716, -0.070924, -0.165411, -0.116955, 0.557368, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[0.3023, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.07896, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[17.7, 3.854, 1.046, 0.043018, 0.228913, 0.508728], [F43, 0.0]),
            (1, 1, 1, &[0.2753, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.06856, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[1.185, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.332, 1.0], [0.0, 0.0]),
        ],
    ],
];

/// Nitrogen's shells in STO-3G, aug-cc-pVDZ, aug-cc-pVTZ and aug-cc-pVQZ, as `SPACES` has oxygen's: the published
/// numbers to every printed digit, in the general contraction, without the members that also stand alone. They are
/// the basis_set_exchange package's, 0.12, and oxygen's read the same way are `SPACES`' own. The start gives the 1s
/// and the 2s two electrons and each 2p function one. S4k reads the first two and S4a all four.
pub const NITROGEN: [&[Shell]; 4] = [
    &[
        (0, 1, 3, &[99.10616896, 18.05231239, 4.885660238, 0.1543289673, 0.5353281423, 0.4446345422], [2.0, 0.0]),
        (0, 1, 3, &[3.780455879, 0.8784966449, 0.2857143744, -0.09996722919, 0.3995128261, 0.7001154689], [2.0, 0.0]),
        (1, 1, 3, &[3.780455879, 0.8784966449, 0.2857143744, 0.155916275, 0.6076837186, 0.3919573931], [1.0, 0.0]),
    ],
    &[
        (
            0,
            2,
            8,
            &[
                9046.0, 1357.0, 309.3, 87.73, 28.56, 10.21, 3.838, 0.7466, // the exponents
                0.0007, 0.005389, 0.027406, 0.103207, 0.278723, 0.44854, 0.278238, 0.01544, // 1s
                -0.000153, -0.001208, -0.005992, -0.024544, -0.067459, -0.158078, -0.121831, 0.549003, // 2s
            ],
            [2.0, 2.0],
        ),
        (0, 1, 1, &[0.2248, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.06124, 1.0], [0.0, 0.0]),
        (1, 1, 3, &[13.55, 2.917, 0.7973, 0.039919, 0.217169, 0.510319], [1.0, 0.0]),
        (1, 1, 1, &[0.2185, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.05611, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.817, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.23, 1.0], [0.0, 0.0]),
    ],
    &[
        (
            0,
            2,
            8,
            &[
                11420.0, 1712.0, 389.3, 110.0, 35.57, 12.54, 4.644, 0.5118, // the exponents
                0.000523, 0.004045, 0.020775, 0.080727, 0.233074, 0.433501, 0.347472, -0.008508, // 1s
                -0.000115, -0.000895, -0.004624, -0.018528, -0.057339, -0.132076, -0.17251, 0.599944, // 2s
            ],
            [2.0, 2.0],
        ),
        (0, 1, 1, &[1.293, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.1787, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.0576, 1.0], [0.0, 0.0]),
        (1, 1, 3, &[26.63, 5.948, 1.742, 0.01467, 0.091764, 0.298683], [1.0, 0.0]),
        (1, 1, 1, &[0.555, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.1725, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.0491, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[1.654, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.469, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.151, 1.0], [0.0, 0.0]),
        (3, 1, 1, &[1.093, 1.0], [0.0, 0.0]),
        (3, 1, 1, &[0.364, 1.0], [0.0, 0.0]),
    ],
    &[
        (
            0,
            2,
            9,
            &[
                45840.0, 6868.0, 1563.0, 442.4, 144.3, 52.18, 20.34, 8.381, 3.529, // the exponents
                0.000092, 0.000717, 0.003749, 0.015532, 0.053146, 0.146787, 0.304663, 0.397684, 0.217641, // 1s
                -0.00002, -0.000159, -0.000824, -0.003478, -0.011966, -0.035388, -0.080077, -0.146722, -0.11636, // 2s
            ],
            [2.0, 2.0],
        ),
        (0, 1, 1, &[1.054, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.4118, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.1552, 1.0], [0.0, 0.0]),
        (0, 1, 1, &[0.05464, 1.0], [0.0, 0.0]),
        (1, 1, 3, &[49.33, 11.37, 3.435, 0.005533, 0.037962, 0.149028], [1.0, 0.0]),
        (1, 1, 1, &[1.182, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.4173, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.1428, 1.0], [0.0, 0.0]),
        (1, 1, 1, &[0.04402, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[2.837, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.968, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.335, 1.0], [0.0, 0.0]),
        (2, 1, 1, &[0.111, 1.0], [0.0, 0.0]),
        (3, 1, 1, &[2.027, 1.0], [0.0, 0.0]),
        (3, 1, 1, &[0.685, 1.0], [0.0, 0.0]),
        (3, 1, 1, &[0.245, 1.0], [0.0, 0.0]),
        (4, 1, 1, &[1.427, 1.0], [0.0, 0.0]),
        (4, 1, 1, &[0.559, 1.0], [0.0, 0.0]),
    ],
];

// ------------------------------------------------------------------ the fixed tables

/// The Hermite places up to order 0 to 8: `(L + 1)(L + 2)(L + 3) / 6`.
pub const PLACES: [usize; 9] = [1, 4, 10, 20, 35, 56, 84, 120, 165];

/// The nine components of an s, a p and a d shell: s; x, y, z; z^2, xz, yz, x^2 - y^2, xy. A component is up to three
/// terms, a power of x, of y and of z and a factor. Where a shell's components start, and how many it has.
pub const TERMS: [usize; 9] = [1, 1, 1, 1, 3, 1, 1, 2, 1];
pub const POWER: [[usize; 9]; 9] = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 2, 0, 0, 0, 2],
    [1, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 2, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0, 0, 0, 0],
];
pub const FACTOR: [[f64; 3]; 9] = [
    [1.0, 0.0, 0.0],
    [1.0, 0.0, 0.0],
    [1.0, 0.0, 0.0],
    [1.0, 0.0, 0.0],
    [-D1, -D1, D2],
    [1.0, 0.0, 0.0],
    [1.0, 0.0, 0.0],
    [0.5, -0.5, 0.0],
    [1.0, 0.0, 0.0],
];
pub const FROM: [usize; 3] = [0, 1, 4];
pub const MANY: [usize; 3] = [1, 3, 5];

/// The ten kinds of a pair of shells, in the order in which the pairs stand: the first shell's order and the
/// second's, then the functions along the radius of each.
pub const KINDS: [[usize; 4]; 10] = [
    [2, 2, 1, 1],
    [2, 1, 1, 1],
    [2, 0, 1, 2],
    [2, 0, 1, 1],
    [1, 1, 1, 1],
    [1, 0, 1, 2],
    [1, 0, 1, 1],
    [0, 0, 2, 2],
    [0, 0, 2, 1],
    [0, 0, 1, 1],
];

/// What the index tables hold, laid out as `98b_table4b.wat` has them.
pub struct Tables {
    /// The powers `(t, u, v)` of the 165 Hermite places: the lower order first, in it the higher `t`, then `u`.
    pub herm: [[u8; 3]; 165],
    /// `add[35 u + t]`: the place of the sum of the powers at places `u` and `t`, both under 35.
    pub add: [u8; 1225],
    /// A place's step: the place one lower along an axis, the place two lower, the axis, and the factor of the
    /// second. The axis is the first along which the power is 1, else the first along which it is not 0. Where the
    /// power is 1 the second place and the factor are 0.
    pub rec: [[u8; 4]; 165],
    /// A kind's sizes: its order, its Hermite places, its functions, its coefficients, where its lists start in
    /// `count` and in `at`.
    pub kind: [[usize; 6]; 10],
    /// A function of a kind after another: how many coefficients it has. Then the Hermite place of each.
    pub count: Vec<u8>,
    pub at: Vec<u8>,
}

/// The place of the powers `(t, u, v)`.
fn hermite_place(t: usize, u: usize, v: usize) -> usize {
    let n = (t + u) + v;
    let w = u + v;
    ((((n * (n + 1)) * (n + 2)) / 6) + ((w * (w + 1)) / 2)) + v
}

pub fn tables() -> Tables {
    let mut t = Tables {
        herm: [[0; 3]; 165],
        add: [0; 1225],
        rec: [[0; 4]; 165],
        kind: [[0; 6]; 10],
        count: vec![],
        at: vec![],
    };
    for n in 0..9usize {
        for w in 0..=n {
            for v in 0..=w {
                t.herm[hermite_place(n - w, w - v, v)] = [(n - w) as u8, (w - v) as u8, v as u8];
            }
        }
    }
    for u in 0..35 {
        for k in 0..35 {
            let (a, b) = (t.herm[u], t.herm[k]);
            t.add[(35 * u) + k] =
                hermite_place((a[0] + b[0]) as usize, (a[1] + b[1]) as usize, (a[2] + b[2]) as usize) as u8;
        }
    }
    for k in 1..165 {
        let h = t.herm[k];
        let mut d = 0;
        while (d < 3) && (h[d] != 1) {
            d += 1;
        }
        if d == 3 {
            d = 0;
            while h[d] == 0 {
                d += 1;
            }
        }
        let mut p = [h[0] as usize, h[1] as usize, h[2] as usize];
        p[d] -= 1;
        t.rec[k][0] = hermite_place(p[0], p[1], p[2]) as u8;
        t.rec[k][2] = d as u8;
        if p[d] > 0 {
            t.rec[k][3] = p[d] as u8;
            p[d] -= 1;
            t.rec[k][1] = hermite_place(p[0], p[1], p[2]) as u8;
        }
    }
    for k in 0..10 {
        let [la, lb, ca, cb] = KINDS[k];
        let l = la + lb;
        let (first, start) = (t.count.len(), t.at.len());
        for _ in 0..ca * cb {
            for ma in FROM[la]..FROM[la] + MANY[la] {
                for mb in FROM[lb]..FROM[lb] + MANY[lb] {
                    let mut n = 0;
                    for u in 0..PLACES[l] {
                        // a coefficient that some term of the two components reaches along every axis
                        let mut hit = false;
                        for ta in 0..TERMS[ma] {
                            for tb in 0..TERMS[mb] {
                                let mut all = true;
                                for d in 0..3 {
                                    if (t.herm[u][d] as usize) > (POWER[ma][(3 * ta) + d] + POWER[mb][(3 * tb) + d]) {
                                        all = false;
                                    }
                                }
                                hit = hit || all;
                            }
                        }
                        if hit {
                            t.at.push(u as u8);
                            n += 1;
                        }
                    }
                    t.count.push(n);
                }
            }
        }
        t.kind[k] = [l, PLACES[l], t.count.len() - first, t.at.len() - start, first, start];
    }
    t
}

// ------------------------------------------------------------------ small matrices and long vectors

/// Where row `i` of a padded triangle starts: the rows before it, each rounded up to even. A pair `i >= j` stands at
/// `row(i) + j`, and the place after `(i, i)` holds 0 where `i` is even.
#[inline(always)]
pub fn row(i: usize) -> usize {
    2 * (((i + 1) / 2) * ((i / 2) + 1))
}

/// The place of a pair in a padded triangle.
#[inline(always)]
pub fn place(i: usize, j: usize) -> usize {
    if i >= j {
        row(i) + j
    } else {
        row(j) + i
    }
}

/// The place of a number in a matrix by panels: four columns stand side by side, a row after a row, and a panel has
/// `n4` rows, a multiple of four.
#[inline(always)]
pub fn panel(r: usize, c: usize, n4: usize) -> usize {
    (((c & !3) * n4) + (4 * r)) + (c & 3)
}

/// The sum of the products of two vectors of even length: the even places, the odd places, then the two.
#[inline(always)]
fn dot(a: &[f64], b: &[f64]) -> f64 {
    let n = a.len();
    let b = &b[..n];
    let mut s = V2::both(0.0);
    for i in 0..n / 2 {
        s = s + (V2::at(a, 2 * i) * V2::at(b, 2 * i));
    }
    s.sum()
}

/// `out = a^T b`, all three by panels: number `(r, c)` is the sum over `e` from 0 to `inner - 1` of `a(e, r) b(e,
/// c)`, one term after another from 0. The panels of `a` have `na` rows and those of `b` have `nb`; `out` has `rows`
/// rows, rounded up to a multiple of four, and `cols` columns. Where `lower` holds, only the tiles on and under the
/// diagonal are formed. Every long product of this file goes through here.
#[inline(never)]
pub fn product(
    a: &[f64],
    na: usize,
    b: &[f64],
    nb: usize,
    inner: usize,
    rows: usize,
    cols: usize,
    lower: bool,
    out: &mut [f64],
) {
    let no = (rows + 3) & !3;
    let mut c = 0;
    while c < cols {
        let right = &b[c * nb..(c * nb) + (4 * inner)];
        let mut r = if lower { c } else { 0 };
        while r < rows {
            let left = &a[r * na..(r * na) + (4 * inner)];
            let o = (c * no) + (4 * r);
            tile(left, right, &mut out[o..o + 16]);
            r += 4;
        }
        c += 4;
    }
}

/// Four rows by four columns of a product: eight sums of two lanes, held over all of `e`.
#[inline(always)]
fn tile(a: &[f64], b: &[f64], out: &mut [f64]) {
    let mut s = [V2::both(0.0); 8];
    let b = &b[..a.len()];
    for (a, b) in a.chunks_exact(4).zip(b.chunks_exact(4)) {
        let (b0, b1) = (V2::two(b[0], b[1]), V2::two(b[2], b[3]));
        let a0 = V2::both(a[0]);
        s[0] = s[0] + (a0 * b0);
        s[1] = s[1] + (a0 * b1);
        let a1 = V2::both(a[1]);
        s[2] = s[2] + (a1 * b0);
        s[3] = s[3] + (a1 * b1);
        let a2 = V2::both(a[2]);
        s[4] = s[4] + (a2 * b0);
        s[5] = s[5] + (a2 * b1);
        let a3 = V2::both(a[3]);
        s[6] = s[6] + (a3 * b0);
        s[7] = s[7] + (a3 * b1);
    }
    for k in 0..8 {
        s[k].put(out, 2 * k);
    }
}

/// The half over the diagonal of a square of `n` rows of `st` takes the half under it, in blocks of 32.
#[inline(never)]
fn mirror(t: &mut [f64], n: usize, st: usize) {
    let mut i0 = 0;
    while i0 < n {
        let mut j0 = 0;
        while j0 <= i0 {
            for i in i0..(i0 + 32).min(n) {
                for j in j0..(j0 + 32).min(i) {
                    t[(j * st) + i] = t[(i * st) + j];
                }
            }
            j0 += 32;
        }
        i0 += 32;
    }
}

/// Jacobi's rotations of the symmetric `n x n` matrix `a`, the rows of `c` turned with it; both `st` wide. A turn
/// takes every pair of rows once, and the turns end when the squares off the diagonal sum to `least` or less.
/// `exact4.rs`'s, line for line.
#[inline(never)]
fn jacobi(a: &mut [f64], c: &mut [f64], n: usize, st: usize, least: f64) {
    crate::exact4::jacobi(a, c, n, st, least)
}

// ------------------------------------------------------------------ the Boys function and the Hermite integrals

/// `F_0` to `F_m` where both lanes stand under 48: seven terms of Taylor's series from the nearest knot, each order.
#[inline(always)]
fn near(tab: &[f64], m: usize, t: V2, f: &mut [V2; 9]) {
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

/// `F_0` to `F_m` where both lanes stand at 48 or over: `F_(k+1) = (2 k + 1) F_k / (2 T)`.
#[inline(always)]
fn far(m: usize, t: V2, f: &mut [V2; 9]) {
    let i = V2::both(1.0) / t;
    let h = V2::both(0.5) * i;
    f[0] = (V2::both(PI_4) * i).sqrt();
    for k in 0..m {
        f[k + 1] = (V2::both(((2 * k) + 1) as f64) * h) * f[k];
    }
}

/// The Boys function at two arguments, each lane by its own branch.
#[inline(always)]
fn boys(tab: &[f64], m: usize, t: V2, f: &mut [V2; 9]) {
    let (a, b) = (t.lo(), t.hi());
    if (a < END) && (b < END) {
        near(tab, m, t, f);
    } else if (a >= END) && (b >= END) {
        far(m, t, f);
    } else {
        let mut g = [V2::both(0.0); 9];
        near(tab, m, V2::two(if a < END { a } else { 0.0 }, if b < END { b } else { 0.0 }), f);
        far(m, V2::two(if a < END { END } else { a }, if b < END { END } else { b }), &mut g);
        for k in 0..=m {
            f[k] = V2::two(if a < END { f[k].lo() } else { g[k].lo() }, if b < END { f[k].hi() } else { g[k].hi() });
        }
    }
}

/// The Hermite integrals `R` up to order `m` at the exponent `al` and the distance `d`, times `th`. `R` with `k` more
/// powers of `-2 al` in it stands in `r` after the turn `k`, up to order `m - k`. A turn goes from the last place to
/// the first, so what it reads is the turn before's.
#[inline(always)]
fn hermite(tab: &[f64], rec: &[[u8; 4]; 165], m: usize, al: V2, d: &[V2; 3], th: V2, r: &mut [V2; 165]) {
    let mut f = [V2::both(0.0); 9];
    boys(tab, m, al * (((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])), &mut f);
    let w = al * V2::both(-2.0);
    let mut s = th;
    f[0] = f[0] * s;
    for k in 1..=m {
        s = s * w;
        f[k] = f[k] * s;
    }
    r[0] = f[m];
    let mut k = m;
    while k > 0 {
        k -= 1;
        let mut i = PLACES[m - k] - 1;
        while i > 0 {
            let [a, b, x, c] = rec[i];
            let v = d[(x & 3) as usize] * r[a as usize];
            r[i] = if c == 0 { v } else { v + (V2::both(c as f64) * r[b as usize]) };
            i -= 1;
        }
        r[0] = f[k];
    }
}

// ------------------------------------------------------------------ the solver

/// The readings. `level[j]` is solve `j` of the last call by the mean field, second order, CCSD and CCSD(T), 0 past
/// its reach.
#[derive(Clone, Copy, Debug, Default)]
pub struct Head {
    pub atoms: i32,
    pub electrons: i32,
    pub functions: i32,
    pub solves: i32,
    pub refusals: i32,
    pub why: i32,
    /// The last solve's steps of the mean field and cycles of the amplitudes, then the last call's.
    pub steps: [i32; 2],
    pub sums: [i32; 2],
    pub level: [[f64; 4]; 7],
    pub energy: [f64; 7],
    pub third: f64,
    pub repulsion: f64,
    pub resid: f64,
    pub dipole: [f64; 3],
    pub trace: f64,
    pub arm: [f64; 2],
    pub slope: [f64; 2],
    pub charge: f64,
    pub response: [f64; 7],
    pub alpha: [f64; 3],
}

/// What one solve leaves beside its energies.
#[derive(Clone, Copy, Debug, Default)]
struct Left {
    level: [f64; 4],
    functions: i32,
    steps: [i32; 2],
    repulsion: f64,
    resid: f64,
    dipole: [f64; 3],
    trace: f64,
}

pub struct Wide4 {
    pub head: Head,
    /// `b_basis`, `b_reach`, `b_field`: the space, how far a solve goes, the field `F` and its slopes `G`.
    pub basis: usize,
    pub reach: u32,
    pub field: [f64; 6],
    /// The index tables, `98b_table4b.wat`.
    pub tab: Tables,
    /// Stage 0: the Boys table, then the numbers of the two spaces, each coefficient with its Gaussian's norm and its
    /// function's scale in it. The shells of a space's element: the first and how many; a shell's order, functions
    /// along the radius, Gaussians, first number, and the electrons its functions take at the start.
    pub boys: Vec<f64>,
    of: [[[usize; 2]; 3]; 2],
    kept: Vec<[usize; 4]>,
    given: Vec<[f64; 2]>,
    /// The nuclei by side: charge, and three coordinates each.
    count: [usize; SIDES],
    charge: [[i32; SIDE]; SIDES],
    at: [[f64; 3 * SIDE]; SIDES],
    // the solve in hand: its nuclei, each with the charge its functions belong to and the charge it has, and its
    // place
    nuclei: usize,
    zf: [i32; NUCLEI],
    zs: [i32; NUCLEI],
    r: [f64; 3 * NUCLEI],
    // its shells: the nucleus, the shell of the space, the first function
    shells: usize,
    sh: Vec<[usize; 3]>,
    // the sizes: functions; rounded up to even; to a multiple of four; a padded triangle; the frozen, the filled and
    // the empty orbitals; the pairs of the last two, rounded up to even
    pub n: usize,
    st: usize,
    n4: usize,
    pub w: usize,
    pub nf: usize,
    pub o: usize,
    pub v: usize,
    pub sp: usize,
    // the blocks of two pairs of shells: the kind, the rows, the first number; the two pairs; their functions' places
    blocks: usize,
    bl: Vec<[usize; 3]>,
    pr: Vec<[usize; 2]>,
    map: Vec<usize>,
    /// Stages 1 to 7.
    pub rows: Vec<f64>,
    pub one: Vec<f64>,
    pub two: Vec<f64>,
    pub orb: Vec<f64>,
    pub eps: Vec<f64>,
    pub g: Vec<f64>,
    len: [usize; 8],
    amped: bool,
    pub work: Work,
    /// What bounds a solve.
    pub limits: Limits,
    // the mean field: Cholesky's factor by panels, the one-electron numbers, the density, square and as a triangle
    // with a pair of two functions twice, the repulsion's two parts, the matrix, the rings of matrices and residuals
    low: Vec<f64>,
    core: Vec<f64>,
    d: Vec<f64>,
    dp: Vec<f64>,
    cross: Vec<f64>,
    pub fock: Vec<f64>,
    ring: Vec<f64>,
    miss: Vec<f64>,
    // scratch by panels, square, and the matrix that turns to its diagonal
    pc: Vec<f64>,
    pm: Vec<f64>,
    ph: Vec<f64>,
    pq: Vec<f64>,
    a: Vec<f64>,
    /// Each side's functions, and its density alone as a triangle.
    alone: [usize; SIDES],
    kin: [Vec<f64>; SIDES],
    /// Seconds of the integrals, the mean field, the turn and the second half, for the measurements.
    pub time: [f64; 4],
}

impl Default for Wide4 {
    fn default() -> Self {
        Self::new()
    }
}

/// The place of a nucleus's charge among the elements: hydrogen, oxygen, nitrogen.
pub fn element(z: i32) -> usize {
    match z {
        7 => 2,
        1 => 0,
        _ => 1,
    }
}

/// `v` holds `n` zeros.
fn clear(v: &mut Vec<f64>, n: usize) {
    v.clear();
    v.resize(n, 0.0);
}

impl Wide4 {
    pub fn new() -> Wide4 {
        Wide4::within(S4B)
    }

    /// A tier with other limits.
    pub fn within(limits: Limits) -> Wide4 {
        let mut k = Wide4 {
            head: Head::default(),
            basis: 1,
            reach: 3,
            field: [0.0; 6],
            tab: tables(),
            boys: vec![],
            of: [[[0; 2]; 3]; 2],
            kept: vec![],
            given: vec![],
            count: [0; SIDES],
            charge: [[0; SIDE]; SIDES],
            at: [[0.0; 3 * SIDE]; SIDES],
            nuclei: 0,
            zf: [0; NUCLEI],
            zs: [0; NUCLEI],
            r: [0.0; 3 * NUCLEI],
            shells: 0,
            sh: vec![[0; 3]; limits.shells],
            n: 0,
            st: 0,
            n4: 0,
            w: 0,
            nf: 0,
            o: 0,
            v: 0,
            sp: 0,
            blocks: 0,
            bl: vec![[0; 3]; limits.blocks],
            pr: vec![[NONE; 2]; limits.blocks],
            map: vec![NONE; 50 * limits.blocks],
            rows: vec![],
            one: vec![],
            two: vec![],
            orb: vec![],
            eps: vec![],
            g: vec![],
            len: [0; 8],
            amped: false,
            work: Work::within([limits.filled, limits.empty]),
            limits,
            low: vec![],
            core: vec![],
            d: vec![],
            dp: vec![],
            cross: vec![],
            fock: vec![],
            ring: vec![],
            miss: vec![],
            pc: vec![],
            pm: vec![],
            ph: vec![],
            pq: vec![],
            a: vec![],
            alone: [0; SIDES],
            kin: [vec![], vec![], vec![]],
            time: [0.0; 4],
        };
        k.init();
        k
    }

    /// `e_init`, `p_init`, `t_init`: no nuclei, no field, every reading 0, stage 0 laid. The space and the reach
    /// stand.
    pub fn init(&mut self) {
        self.head = Head::default();
        self.field = [0.0; 6];
        self.count = [0; SIDES];
        self.len = [0; 8];
        self.amped = false;
        self.lay_boys();
        self.lay_spaces();
        self.len[0] = self.boys.len();
    }

    /// `b_basis`: 0 is STO-3G, any other number aug-cc-pVDZ; then `init`.
    pub fn space(&mut self, k: i32) {
        self.basis = if k == 0 { 0 } else { 1 };
        self.init();
    }

    /// `b_reach`: 0 the mean field alone, 1 second order, 2 CCSD, 3 CCSD(T); under 0 it is 0, past 3 it is 3.
    pub fn far(&mut self, k: i32) {
        self.reach = k.clamp(0, 3) as u32;
    }

    /// The Boys table: `F_14` by its series, then down.
    fn lay_boys(&mut self) {
        clear(&mut self.boys, KNOTS * KNOT);
        for k in 0..KNOTS {
            let t = (k as f64) * 0.0625;
            let e = exp_k(-t);
            let t2 = t + t;
            let mut term = 1.0 / 29.0;
            let mut sum = term;
            let mut d = 31.0;
            while term > (sum * M60) {
                term = term * (t2 / d);
                sum = sum + term;
                d = d + 2.0;
            }
            let o = KNOT * k;
            self.boys[o + 14] = e * sum;
            let mut m = 14;
            while m > 0 {
                self.boys[(o + m) - 1] = ((t2 * self.boys[o + m]) + e) / (((2 * m) - 1) as f64);
                m -= 1;
            }
        }
    }

    /// The two spaces after the Boys table: a shell's exponents, then its coefficients. A coefficient takes its
    /// Gaussian's norm, `(2a/pi)^(3/4)` times `(4a)^(l/2)`, and then its function's scale to unit overlap with
    /// itself.
    fn lay_spaces(&mut self) {
        self.kept.clear();
        self.given.clear();
        for s in 0..2 {
            for z in 0..2 {
                self.of[s][z] = [self.kept.len(), SPACES[s][z].len()];
                for shell in SPACES[s][z] {
                    self.lay_shell(shell);
                }
            }
        }
        for (s, shells) in self.limits.nitrogen.iter().enumerate() {
            self.of[s][2] = [self.kept.len(), shells.len()];
            for shell in *shells {
                self.lay_shell(shell);
            }
        }
    }

    /// One shell after the last: its row, the start's electrons, its numbers.
    fn lay_shell(&mut self, &(l, nc, np, x, given): &Shell) {
        let o = self.boys.len();
        self.kept.push([l, nc, np, o]);
        self.given.push(given);
        for i in 0..np {
            self.boys.push(x[i]);
        }
        for k in 0..nc {
            let c = o + (np * (k + 1));
            for i in 0..np {
                let a = x[i];
                let u = (a * TWO_PI).sqrt();
                let mut d = x[(np * (k + 1)) + i] * (u * u.sqrt());
                if l == 1 {
                    d = d * (2.0 * a.sqrt());
                } else if l == 2 {
                    d = d * (4.0 * a);
                }
                self.boys.push(d);
            }
            let mut raw = 0.0;
            for i in 0..np {
                for j in 0..np {
                    let p = x[i] + x[j];
                    let q = PI / p;
                    let mut s = q * q.sqrt();
                    for _ in 0..l {
                        s = s / (p + p);
                    }
                    raw = raw + ((self.boys[c + i] * self.boys[c + j]) * s);
                }
            }
            let k = 1.0 / raw.sqrt();
            for i in 0..np {
                self.boys[c + i] = self.boys[c + i] * k;
            }
        }
    }

    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.head.refusals += 1;
        self.head.why = code;
        ret
    }

    /// The charge of a nucleus from its words, or a refusal's code, negative: 1 where they do not close to it, 2
    /// where it is neither hydrogen nor oxygen, nor nitrogen where the limits have its shells. The nucleus's
    /// electrons are as many.
    fn words(&self, z: i32, a: i32) -> i32 {
        let mut c = Closed3::default();
        if c.nucleus(z, a) == 0 {
            return -1;
        }
        let charge = c.q6 / 6;
        if (charge != 1) && (charge != 8) && ((charge != 7) || self.limits.nitrogen.is_empty()) {
            return -2;
        }
        charge
    }

    /// `e_atom` on side 0, `p_atom` on sides 0 and 1, `t_atom` on 0 to 2: `sides` is how many the call knows. The
    /// index of the nucleus on its side, or -1.
    pub fn atom(&mut self, sides: i32, side: i32, z: i32, a: i32, x: f64, y: f64, w: f64) -> i32 {
        let charge = self.words(z, a);
        if charge < 0 {
            return self.refuse(-charge, -1);
        }
        if (side < 0) || (side >= sides) || (self.count[side as usize] == SIDE) {
            return self.refuse(3, -1);
        }
        if ((x - x) != 0.0) || ((y - y) != 0.0) || ((w - w) != 0.0) {
            return self.refuse(4, -1);
        }
        for s in 0..SIDES {
            for i in 0..self.count[s] {
                let (dx, dy, dz) = (x - self.at[s][3 * i], y - self.at[s][(3 * i) + 1], w - self.at[s][(3 * i) + 2]);
                if (((dx * dx) + (dy * dy)) + (dz * dz)) < CLOSE {
                    return self.refuse(4, -1);
                }
            }
        }
        let s = side as usize;
        let m = self.count[s];
        self.charge[s][m] = charge;
        self.at[s][3 * m] = x;
        self.at[s][(3 * m) + 1] = y;
        self.at[s][(3 * m) + 2] = w;
        self.count[s] += 1;
        self.head.atoms += 1;
        self.head.electrons += charge;
        m as i32
    }

    // ---------------------------------------------------------------- the shells and the pairs of Gaussians

    /// The nuclei, the shells and the sizes of a solve: the sides of `with` give functions, those of `on` their
    /// charge and their electrons. A refusal's code, 5 with no electron and 11 past a limit or with an odd electron,
    /// or 0.
    fn lay_shells(&mut self, with: usize, on: usize) -> i32 {
        let (mut m, mut s, mut n, mut e, mut heavy) = (0, 0, 0, 0, 0);
        for side in 0..SIDES {
            if ((with >> side) & 1) == 0 {
                continue;
            }
            let before = n;
            for i in 0..self.count[side] {
                let z = self.charge[side][i];
                let has = ((on >> side) & 1) == 1;
                self.zf[m] = z;
                self.zs[m] = if has { z } else { 0 };
                for k in 0..3 {
                    self.r[(3 * m) + k] = self.at[side][(3 * i) + k];
                }
                if has {
                    e += z as usize;
                    if z > 1 {
                        heavy += 1;
                    }
                }
                let [first, many] = self.of[self.basis][element(z)];
                for k in first..first + many {
                    if s < self.limits.shells {
                        self.sh[s] = [m, k, n];
                    }
                    s += 1;
                    n += self.kept[k][1] * MANY[self.kept[k][0]];
                }
                m += 1;
            }
            self.alone[side] = n - before;
        }
        if e == 0 {
            return 5;
        }
        self.nuclei = m;
        self.shells = s;
        self.n = n;
        self.st = (n + 1) & !1;
        self.n4 = (n + 3) & !3;
        self.w = row(n);
        self.nf = if self.basis == 1 { heavy } else { 0 };
        let full = (e / 2) - self.nf.min(e / 2);
        let most = &self.limits;
        if ((e & 1) == 1)
            || (s > most.shells)
            || (n > most.functions)
            || (full > most.filled)
            || (n > ((full + most.empty) + self.nf))
            || (n > (most.active + self.nf))
        {
            return 11;
        }
        self.o = full;
        self.v = (n - self.nf) - full;
        let m = self.o + self.v;
        self.sp = (((m * (m + 1)) / 2) + 1) & !1;
        0
    }

    /// The kind of a pair of shells, and the two as they stand in it: the higher order first, then the one of more
    /// functions along the radius, then `i`.
    fn kind(&self, i: usize, j: usize) -> (usize, usize, usize) {
        let ([li, ci, _, _], [lj, cj, _, _]) = (self.kept[self.sh[i][1]], self.kept[self.sh[j][1]]);
        let over = (lj > li) || ((lj == li) && (cj > ci));
        let want = if over { [lj, li, cj, ci] } else { [li, lj, ci, cj] };
        let mut k = 0;
        while KINDS[k] != want {
            k += 1;
        }
        if over {
            (k, j, i)
        } else {
            (k, i, j)
        }
    }

    /// The square of the distance between the nuclei of two shells.
    fn apart(&self, a: usize, b: usize) -> f64 {
        let (ca, cb) = (self.sh[a][0], self.sh[b][0]);
        let dx = self.r[3 * ca] - self.r[3 * cb];
        let dy = self.r[(3 * ca) + 1] - self.r[(3 * cb) + 1];
        let dz = self.r[(3 * ca) + 2] - self.r[(3 * cb) + 2];
        ((dx * dx) + (dy * dy)) + (dz * dz)
    }

    /// How many pairs of Gaussians of two shells stand under the end; of one shell with itself, `(i, j <= i)`.
    fn near_pairs(&self, a: usize, b: usize) -> usize {
        let ([_, _, na, xa], [_, _, nb, xb]) = (self.kept[self.sh[a][1]], self.kept[self.sh[b][1]]);
        let r2 = self.apart(a, b);
        let mut k = 0;
        for i in 0..na {
            for j in 0..(if a == b { i + 1 } else { nb }) {
                let (ea, eb) = (self.boys[xa + i], self.boys[xb + j]);
                if ((ea * (eb * (1.0 / (ea + eb)))) * r2) <= END {
                    k += 1;
                }
            }
        }
        k
    }

    /// The blocks: the pairs of shells by kind, in a kind by falling count of rows, then as `(i, j <= i)` run; two
    /// neighbours of a kind are a block, and the last of an odd kind stands alone in one. Then stage 1 and the
    /// overlap, the kinetic energy and the six moments of stage 2.
    fn lay_rows(&mut self) {
        // a key a pair, 65 a kind: how many pairs have it, then where each goes
        let mut many = [0usize; 650];
        for i in 0..self.shells {
            for j in 0..=i {
                let (kind, a, b) = self.kind(i, j);
                many[((65 * kind) + 64) - self.near_pairs(a, b)] += 1;
            }
        }
        let mut next = 0;
        for k in 0..650 {
            if (k % 65) == 0 {
                next = (next + 1) & !1;
            }
            let c = many[k];
            many[k] = next;
            next += c;
        }
        self.blocks = (next + 1) / 2;
        for b in 0..self.blocks {
            self.pr[b] = [NONE, NONE];
        }
        for i in 0..self.shells {
            for j in 0..=i {
                let (kind, a, b) = self.kind(i, j);
                let nr = self.near_pairs(a, b);
                let key = ((65 * kind) + 64) - nr;
                let p = many[key];
                many[key] += 1;
                self.pr[p / 2][p & 1] = (self.limits.shells * a) + b;
                if (p & 1) == 0 {
                    self.bl[p / 2] = [kind, nr, 0];
                }
            }
        }
        let mut base = 0;
        for b in 0..self.blocks {
            self.bl[b][2] = base;
            base += self.bl[b][1] * (2 * (4 + self.tab.kind[self.bl[b][0]][3]));
        }
        clear(&mut self.rows, base);
        clear(&mut self.one, 9 * self.w);
        for b in 0..self.blocks {
            for lane in 0..2 {
                self.lay_pair(b, lane);
            }
        }
        self.len[1] = base;
    }

    /// One lane of a block: a pair of shells' rows, a pair of Gaussians each. A row is `p = a + b`, the centre and
    /// the coefficients, each times `K2 / p` and `e^(-ab|AB|^2/p)`; past the pair's last row `p` is 1 and the rest 0.
    fn lay_pair(&mut self, block: usize, lane: usize) {
        let [kind, nr, base] = self.bl[block];
        let [_, _, nfun, ne, gc, ga] = self.tab.kind[kind];
        let wide = 2 * (4 + ne);
        if self.pr[block][lane] == NONE {
            for f in 0..nfun {
                self.map[((50 * block) + (2 * f)) + lane] = NONE;
            }
            for r in 0..nr {
                self.rows[(base + (r * wide)) + lane] = 1.0;
            }
            return;
        }
        let (a, b) = (self.pr[block][lane] / self.limits.shells, self.pr[block][lane] % self.limits.shells);
        let ([ca, ka, fa], [cb, kb, fb]) = (self.sh[a], self.sh[b]);
        let ([la, nca, na, xa], [lb, ncb, nb, xb]) = (self.kept[ka], self.kept[kb]);
        let (wa, wb) = (MANY[la], MANY[lb]);
        for f in 0..nfun {
            // a function: its two shells' functions along the radius, then their components
            let (q, c) = (f / (wa * wb), f % (wa * wb));
            let (i, j) = ((fa + ((q / ncb) * wa)) + (c / wb), (fb + ((q % ncb) * wb)) + (c % wb));
            self.map[((50 * block) + (2 * f)) + lane] = place(i, j);
        }
        let (ra, rb) = (
            [self.r[3 * ca], self.r[(3 * ca) + 1], self.r[(3 * ca) + 2]],
            [self.r[3 * cb], self.r[(3 * cb) + 1], self.r[(3 * cb) + 2]],
        );
        let ab = [ra[0] - rb[0], ra[1] - rb[1], ra[2] - rb[2]];
        let r2 = self.apart(a, b);
        // e[120 d + 40 i + 8 j + t]: the Hermite numbers of x^i on the first and x^j on the second along the axis d
        let mut e = [0.0f64; 360];
        // 45 a kind, 15 an axis, 5 i + j: the overlap, the kinetic energy, the first moment, the second
        let mut u = [0.0f64; 180];
        // 25 a kind: the overlap, the kinetic energy, the six moments
        let mut sum = [0.0f64; 200];
        let mut geo = [0.0f64; 875];
        let mut r = 0;
        for i in 0..na {
            for j in 0..(if a == b { i + 1 } else { nb }) {
                let (ea, eb) = (self.boys[xa + i], self.boys[xb + j]);
                let p = ea + eb;
                let ip = 1.0 / p;
                let t = (ea * (eb * ip)) * r2;
                if !(t <= END) {
                    continue;
                }
                let h = 0.5 * ip;
                let cc = (K2 * ip) * exp_k(-t);
                let o = (base + (r * wide)) + lane;
                self.rows[o] = p;
                for d in 0..3 {
                    let pa = -((eb * ip) * ab[d]);
                    let pb = (ea * ip) * ab[d];
                    let c = ra[d] + pa;
                    self.rows[(o + 2) + (2 * d)] = c;
                    self.lay_axis(&mut e, &mut u, d, la, lb, pa, pb, c, eb, h);
                }
                // the coefficients of the shells' components, without their factors along the radius
                let s0 = KS * ip.sqrt();
                let mut n0 = 0;
                let mut f0 = 0;
                for ma in FROM[la]..FROM[la] + wa {
                    for mb in FROM[lb]..FROM[lb] + wb {
                        let mut s = [0.0f64; 8];
                        for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                            geo[k] = 0.0;
                        }
                        for ta in 0..TERMS[ma] {
                            for tb in 0..TERMS[mb] {
                                let c = FACTOR[ma][ta] * FACTOR[mb][tb];
                                let x = (5 * POWER[ma][3 * ta]) + POWER[mb][3 * tb];
                                let y = (5 * POWER[ma][(3 * ta) + 1]) + POWER[mb][(3 * tb) + 1];
                                let z = (5 * POWER[ma][(3 * ta) + 2]) + POWER[mb][(3 * tb) + 2];
                                for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                                    let q = self.tab.herm[self.tab.at[ga + k] as usize];
                                    let ex = e[(8 * x) + (q[0] as usize)];
                                    let ey = e[(120 + (8 * y)) + (q[1] as usize)];
                                    let ez = e[(240 + (8 * z)) + (q[2] as usize)];
                                    geo[k] = geo[k] + (c * ((ex * ey) * ez));
                                }
                                let (sx, sy, sz) = (u[x], u[15 + y], u[30 + z]);
                                let (yz, xz, xy) = (sy * sz, sx * sz, sx * sy);
                                s[0] = s[0] + (c * (sx * yz));
                                s[1] = s[1] + (c * (((u[45 + x] * yz) + (u[60 + y] * xz)) + (u[75 + z] * xy)));
                                s[2] = s[2] + (c * (u[90 + x] * yz));
                                s[3] = s[3] + (c * (u[105 + y] * xz));
                                s[4] = s[4] + (c * (u[120 + z] * xy));
                                s[5] = s[5] + (c * (u[135 + x] * yz));
                                s[6] = s[6] + (c * (u[150 + y] * xz));
                                s[7] = s[7] + (c * (u[165 + z] * xy));
                            }
                        }
                        // the factors along the radius; two Gaussians of one shell stand for both of their orders
                        for qa in 0..nca {
                            for qb in 0..ncb {
                                let mut c =
                                    self.boys[(xa + (na * (qa + 1))) + i] * self.boys[(xb + (nb * (qb + 1))) + j];
                                if (a == b) && (i != j) {
                                    c = c
                                        + (self.boys[(xa + (na * (qa + 1))) + j]
                                            * self.boys[(xb + (nb * (qb + 1))) + i]);
                                }
                                let c = c * cc;
                                let q = (qa * ncb) + qb;
                                let m = q * (ne / (nca * ncb));
                                for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                                    self.rows[(o + 8) + (2 * (m + k))] = c * geo[k];
                                }
                                let f = (q * (wa * wb)) + f0;
                                let c = c * s0;
                                for k in 0..8 {
                                    sum[(25 * k) + f] = sum[(25 * k) + f] + (c * s[k]);
                                }
                            }
                        }
                        n0 += self.tab.count[gc + f0] as usize;
                        f0 += 1;
                    }
                }
                r += 1;
            }
        }
        while r < nr {
            self.rows[(base + (r * wide)) + lane] = 1.0;
            r += 1;
        }
        for f in 0..nfun {
            let m = self.map[((50 * block) + (2 * f)) + lane];
            for k in 0..8 {
                // the third matrix is the attraction's
                let o = if k < 2 { k } else { k + 1 };
                self.one[(o * self.w) + m] = sum[(25 * k) + f];
            }
        }
    }

    /// One axis of a pair of Gaussians: `e` by the two steps `E(i + 1, j; t) = h E(t - 1) + pa E(t) + (t + 1) E(t +
    /// 1)` and the same in `j` with `pb`, to `la` and `lb + 2`; then the overlap, the kinetic energy and the two
    /// moments.
    #[allow(clippy::too_many_arguments)]
    fn lay_axis(
        &self,
        e: &mut [f64; 360],
        u: &mut [f64; 180],
        d: usize,
        la: usize,
        lb: usize,
        pa: f64,
        pb: f64,
        c: f64,
        eb: f64,
        h: f64,
    ) {
        let o = 120 * d;
        e[o] = 1.0;
        for i in 0..=la {
            for j in 0..=lb + 2 {
                if (i + j) == 0 {
                    continue;
                }
                let (from, s) = if j == 0 { (o + (40 * (i - 1)), pa) } else { ((o + (40 * i)) + (8 * (j - 1)), pb) };
                let to = (o + (40 * i)) + (8 * j);
                e[to] = (s * e[from]) + e[from + 1];
                for t in 1..=i + j {
                    e[to + t] =
                        ((h * e[(from + t) - 1]) + (s * e[from + t])) + (((t + 1) as f64) * e[(from + t) + 1]);
                }
            }
        }
        for i in 0..=la {
            for j in 0..=lb {
                let k = (o + (40 * i)) + (8 * j);
                let q = ((15 * d) + (5 * i)) + j;
                let b2 = eb + eb;
                let mut t = ((b2 * (((2 * j) + 1) as f64)) * 0.5) * e[k];
                t = t - (((b2 * b2) * 0.5) * e[k + 16]);
                if j > 1 {
                    t = t - e[k - 16];
                }
                u[q] = e[k];
                u[45 + q] = t;
                u[90 + q] = e[k + 1] + (c * e[k]);
                u[135 + q] = (2.0 * e[k + 2]) + (((2.0 * c) * e[k + 1]) + (((c * c) + h) * e[k]));
            }
        }
    }

    // ---------------------------------------------------------------- the integrals

    /// The attraction to the nuclei that have their charge, stage 2's third matrix; and the one-electron numbers with
    /// the field in them, an electron's charge -1: `T + V + F r + (G / 2) r^2`.
    fn lay_pull(&mut self) {
        let mut r = [V2::both(0.0); 165];
        for b in 0..self.blocks {
            let [kind, nr, base] = self.bl[b];
            let [l, _, nfun, ne, gc, ga] = self.tab.kind[kind];
            let wide = 2 * (4 + ne);
            let mut x = [V2::both(0.0); 25];
            for c in 0..self.nuclei {
                if self.zs[c] == 0 {
                    continue;
                }
                let th = V2::both(-((self.zs[c] as f64) * KV));
                let at = [V2::both(self.r[3 * c]), V2::both(self.r[(3 * c) + 1]), V2::both(self.r[(3 * c) + 2])];
                for q in 0..nr {
                    let row = &self.rows[base + (q * wide)..base + ((q + 1) * wide)];
                    let d = [V2::at(row, 2) - at[0], V2::at(row, 4) - at[1], V2::at(row, 6) - at[2]];
                    hermite(&self.boys, &self.tab.rec, l, V2::at(row, 0), &d, th, &mut r);
                    let mut k = 0;
                    for f in 0..nfun {
                        for _ in 0..self.tab.count[gc + f] {
                            x[f] = x[f] + (V2::at(row, 8 + (2 * k)) * r[self.tab.at[ga + k] as usize]);
                            k += 1;
                        }
                    }
                }
            }
            for f in 0..nfun {
                for lane in 0..2 {
                    let m = self.map[((50 * b) + (2 * f)) + lane];
                    if m != NONE {
                        self.one[(2 * self.w) + m] = if lane == 0 { x[f].lo() } else { x[f].hi() };
                    }
                }
            }
        }
        self.len[2] = 9 * self.w;
        clear(&mut self.core, self.w);
        for m in 0..self.w {
            let one = |k: usize| self.one[(k * self.w) + m];
            let mut s = one(1) + one(2);
            for k in 0..3 {
                s = s + (self.field[k] * one(3 + k));
            }
            for k in 0..3 {
                s = s + ((0.5 * self.field[3 + k]) * one(6 + k));
            }
            self.core[m] = s;
        }
    }

    /// Stage 3, the repulsion: `w` rows of `w`, both padded triangles of pairs of functions. Each pair of shells
    /// against its own block and every later one, a number to its place under the diagonal, the last one written the
    /// one that stands; then the half over the diagonal.
    fn lay_push(&mut self) {
        let w = self.w;
        clear(&mut self.two, w * w);
        let mut acc = [V2::both(0.0); 625];
        for bi in 0..self.blocks {
            let nfi = self.tab.kind[self.bl[bi][0]][2];
            for lane in 0..2 {
                if self.pr[bi][lane] == NONE {
                    continue;
                }
                for bj in bi..self.blocks {
                    let nfj = self.tab.kind[self.bl[bj][0]][2];
                    self.meet(bi, lane, bj, &mut acc);
                    for f in 0..nfi {
                        let m1 = self.map[((50 * bi) + (2 * f)) + lane];
                        for g in 0..nfj {
                            let v = acc[(f * nfj) + g];
                            let m2 = self.map[(50 * bj) + (2 * g)];
                            self.two[if m1 > m2 { (m1 * w) + m2 } else { (m2 * w) + m1 }] = v.lo();
                            let m2 = self.map[((50 * bj) + (2 * g)) + 1];
                            if m2 != NONE {
                                self.two[if m1 > m2 { (m1 * w) + m2 } else { (m2 * w) + m1 }] = v.hi();
                            }
                        }
                    }
                }
            }
        }
        mirror(&mut self.two, w, w);
    }

    /// One pair of shells, a lane of the block `bi`, against the two of the block `bj`, one a lane. For each row of
    /// the first: the sum over the second's rows of `R` by the second's coefficients, by the first's Hermite places
    /// and the second's functions; then that by the first's coefficients, the odd orders with their sign turned.
    #[inline(never)]
    fn meet(&self, bi: usize, lane: usize, bj: usize, acc: &mut [V2; 625]) {
        let ([ki, nri, basei], [kj, nrj, basej]) = (self.bl[bi], self.bl[bj]);
        let ([li, nt, nfi, nei, gci, gai], [lj, _, nfj, nej, gcj, gaj]) = (self.tab.kind[ki], self.tab.kind[kj]);
        let (widei, widej) = (2 * (4 + nei), 2 * (4 + nej));
        let m = li + lj;
        for v in acc[..nfi * nfj].iter_mut() {
            *v = V2::both(0.0);
        }
        let (counti, countj) = (&self.tab.count[gci..gci + nfi], &self.tab.count[gcj..gcj + nfj]);
        let (ati, atj) = (&self.tab.at[gai..gai + nei], &self.tab.at[gaj..gaj + nej]);
        let mut r = [V2::both(0.0); 165];
        let mut x = [V2::both(0.0); 875];
        for a in 0..nri {
            let bra = &self.rows[(basei + (a * widei)) + lane..];
            let p = V2::both(bra[0]);
            let at = [V2::both(bra[2]), V2::both(bra[4]), V2::both(bra[6])];
            for v in x[..nt * nfj].iter_mut() {
                *v = V2::both(0.0);
            }
            for row in self.rows[basej..basej + (nrj * widej)].chunks_exact(widej) {
                let q = V2::at(row, 0);
                let s = V2::both(1.0) / (p + q);
                let d = [V2::at(row, 2) - at[0], V2::at(row, 4) - at[1], V2::at(row, 6) - at[2]];
                hermite(&self.boys, &self.tab.rec, m, (p * q) * s, &d, s.sqrt(), &mut r);
                for t in 0..nt {
                    let mut k = 0;
                    for g in 0..nfj {
                        let mut v = x[(t * nfj) + g];
                        for _ in 0..countj[g] {
                            v = v
                                + (V2::at(row, 8 + (2 * k)) * r[self.tab.add[(35 * (atj[k] as usize)) + t] as usize]);
                            k += 1;
                        }
                        x[(t * nfj) + g] = v;
                    }
                }
            }
            let mut k = 0;
            for f in 0..nfi {
                for _ in 0..counti[f] {
                    let t = ati[k] as usize;
                    // the places of order 1 and of order 3
                    let odd = ((t > 0) && (t < 4)) || ((t > 9) && (t < 20));
                    let c = bra[8 + (2 * k)];
                    let c = V2::both(if odd { -c } else { c });
                    for g in 0..nfj {
                        acc[(f * nfj) + g] = acc[(f * nfj) + g] + (c * x[(t * nfj) + g]);
                    }
                    k += 1;
                }
            }
        }
    }

    // ---------------------------------------------------------------- the mean field

    /// Cholesky's factor of the overlap, by panels, and the rows of its inverse, the first orthonormal set. False
    /// where a pivot stands under 1e-8.
    fn lay_factor(&mut self) -> bool {
        let (n, st, n4) = (self.n, self.st, self.n4);
        clear(&mut self.low, n4 * n4);
        clear(&mut self.orb, n * st);
        // the factor by rows, in the region that the levels take after it
        clear(&mut self.a, n * st);
        for i in 0..n {
            for j in 0..i {
                let mut s = self.one[place(i, j)];
                for k in 0..j {
                    s = s - (self.a[(i * st) + k] * self.a[(j * st) + k]);
                }
                self.a[(i * st) + j] = s / self.a[(j * st) + j];
            }
            let mut d = self.one[place(i, i)];
            for k in 0..i {
                d = d - (self.a[(i * st) + k] * self.a[(i * st) + k]);
            }
            if !(d >= PIVOT) {
                return false;
            }
            let r = d.sqrt();
            self.a[(i * st) + i] = r;
            self.orb[(i * st) + i] = 1.0;
            for k in 0..i {
                let v = self.a[(i * st) + k];
                for m in 0..=k {
                    self.orb[(i * st) + m] = self.orb[(i * st) + m] - (v * self.orb[(k * st) + m]);
                }
            }
            for m in 0..=i {
                self.orb[(i * st) + m] = self.orb[(i * st) + m] / r;
            }
            for k in 0..=i {
                self.low[panel(i, k, n4)] = self.a[(i * st) + k];
            }
        }
        true
    }

    /// The density of the filled orbitals and the frozen, twice each: `d` square, `dp` a triangle that holds a pair
    /// of two functions twice.
    fn lay_density(&mut self) {
        let (n, st) = (self.n, self.st);
        for i in 0..n {
            for j in 0..=i {
                let mut s = 0.0;
                for p in 0..self.nf + self.o {
                    s = s + (self.orb[(p * st) + i] * self.orb[(p * st) + j]);
                }
                self.put_density(i, j, s + s);
            }
        }
    }

    fn put_density(&mut self, i: usize, j: usize, s: f64) {
        self.d[(i * self.st) + j] = s;
        self.d[(j * self.st) + i] = s;
        self.dp[row(i) + j] = if i == j { s } else { s + s };
    }

    /// The first density. One side alone: each function takes what the space gives it. Sides together: each side's
    /// own density beside the others'. A side without its electrons takes none.
    fn lay_start(&mut self, with: usize, on: usize) {
        let together = (with & (with - 1)) != 0;
        self.d.iter_mut().for_each(|v| *v = 0.0);
        self.dp.iter_mut().for_each(|v| *v = 0.0);
        if !together {
            for s in 0..self.shells {
                let [_, k, first] = self.sh[s];
                let [l, nc, _, _] = self.kept[k];
                for f in 0..nc * MANY[l] {
                    self.put_density(first + f, first + f, self.given[k][f / MANY[l]]);
                }
            }
            return;
        }
        let mut o = 0;
        for side in 0..SIDES {
            if ((with >> side) & 1) == 0 {
                continue;
            }
            if ((on >> side) & 1) == 1 {
                for i in 0..self.alone[side] {
                    for j in 0..=i {
                        self.put_density(o + i, o + j, self.kin[side][row(i) + j]);
                    }
                }
            }
            o += self.alone[side];
        }
    }

    /// The mean field's matrix, a triangle: the one-electron numbers, the repulsion by the density, less half the
    /// exchange. A row `(ij|kl)` gives its own number of the first, and to rows `i` and `j` of the second.
    #[inline(never)]
    fn lay_fock(&mut self) {
        let (n, st, w) = (self.n, self.st, self.w);
        self.cross.iter_mut().for_each(|v| *v = 0.0);
        for i in 0..n {
            for j in 0..=i {
                let r = row(i) + j;
                let line = &self.two[r * w..(r + 1) * w];
                self.fock[r] = self.core[r] + dot(line, &self.dp);
                if j < i {
                    let (above, here) = self.cross.split_at_mut(i * st);
                    exchange(
                        line,
                        n,
                        &self.d[j * st..(j + 1) * st],
                        &self.d[i * st..(i + 1) * st],
                        &mut here[..st],
                        &mut above[j * st..(j + 1) * st],
                    );
                } else {
                    let mut none = [0.0f64; 124];
                    let zero = [0.0f64; 124];
                    exchange(
                        line,
                        n,
                        &self.d[i * st..(i + 1) * st],
                        &zero[..st],
                        &mut self.cross[i * st..(i + 1) * st],
                        &mut none[..st],
                    );
                }
            }
        }
        for i in 0..n {
            for j in 0..=i {
                let r = row(i) + j;
                self.fock[r] = self.fock[r] - (0.5 * self.cross[(i * st) + j]);
            }
        }
    }

    /// `out = C f C^T` by panels, the first `m` rows and columns whole: `f` a triangle over the functions, `C` the
    /// orbitals from the first.
    fn lay_turned(&mut self, f: usize) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        for i in 0..n {
            for j in 0..=i {
                let v = if f == NONE { self.fock[row(i) + j] } else { self.ring[(f * self.w) + (row(i) + j)] };
                self.pm[panel(i, j, n4)] = v;
                self.pm[panel(j, i, n4)] = v;
            }
            for p in 0..n {
                self.pc[panel(i, p, n4)] = self.orb[(p * st) + i];
            }
        }
        product(&self.pm, n4, &self.pc, n4, n, n, n, false, &mut self.ph);
        product(&self.ph, n4, &self.pc, n4, n, n, n, false, &mut self.pq);
    }

    /// The matrix over the orbitals turned to its diagonal, the orbitals with it; then the lowest first. `eps` holds
    /// the levels.
    fn lay_levels(&mut self) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        self.a.iter_mut().for_each(|v| *v = 0.0);
        for i in 0..n {
            for j in 0..=i {
                let v = self.pq[panel(i, j, n4)];
                self.a[(i * st) + j] = v;
                self.a[(j * st) + i] = v;
            }
        }
        jacobi(&mut self.a, &mut self.orb, n, st, M80);
        for i in 0..n {
            self.eps[i] = self.a[(i * st) + i];
        }
        // the lowest first; the rows between move down one place, so that equal ones keep their order
        for i in 0..n {
            let mut best = i;
            for j in i + 1..n {
                if self.eps[j] < self.eps[best] {
                    best = j;
                }
            }
            while best > i {
                self.eps.swap(best, best - 1);
                for m in 0..st {
                    self.orb.swap((best * st) + m, ((best - 1) * st) + m);
                }
                best -= 1;
            }
        }
    }

    /// The mean field: stages 4 and 6 and the energy without the nuclei. The residual of a step is the block of its
    /// matrix between the filled orbitals and the empty, turned to the first orthonormal set, and the next matrix is
    /// the sum of the last eight whose residuals sum to the shortest. A refusal's code, 7 or 12, or 0.
    fn lay_mean(&mut self, with: usize, on: usize, left: &mut Left) -> i32 {
        let (n, st, n4, w) = (self.n, self.st, self.n4, self.w);
        if !self.lay_factor() {
            return 7;
        }
        let full = self.nf + self.o;
        clear(&mut self.d, n4 * n4);
        clear(&mut self.dp, w);
        clear(&mut self.cross, n4 * n4);
        clear(&mut self.fock, w);
        clear(&mut self.ring, RING * w);
        clear(&mut self.miss, RING * (n4 * n4));
        clear(&mut self.pc, n4 * n4);
        clear(&mut self.pm, n4 * n4);
        clear(&mut self.ph, n4 * n4);
        clear(&mut self.pq, n4 * n4);
        clear(&mut self.a, n * st);
        clear(&mut self.eps, st);
        let mut gram = [0.0f64; RING * RING];
        self.lay_start(with, on);
        let mut held = 0;
        for step in 1..=STEPS {
            self.lay_fock();
            if step > 1 {
                self.lay_turned(NONE);
                let mut s = 0.0;
                for i in 0..full {
                    for a in full..n {
                        let v = self.pq[panel(a, i, n4)];
                        s = s + (v * v);
                    }
                }
                if s < M60 {
                    left.steps[0] = step;
                    left.resid = s.sqrt();
                    self.lay_end(left);
                    return 0;
                }
                let at = ((step as usize) - 2) % RING;
                self.lay_miss(at);
                self.ring[at * w..(at + 1) * w].copy_from_slice(&self.fock);
                held = (held + 1).min(RING);
                for k in 0..held {
                    let (x, y) = (at * (n4 * n4), k * (n4 * n4));
                    let s = dot(&self.miss[x..x + (n4 * n4)], &self.miss[y..y + (n4 * n4)]);
                    gram[(RING * at) + k] = s;
                    gram[(RING * k) + at] = s;
                }
                let c = mix(&gram, at, held);
                for m in 0..w {
                    let mut s = c[0] * self.ring[(at * w) + m];
                    for k in 1..held {
                        s = s + (c[k] * self.ring[(((at + RING) - k) % RING * w) + m]);
                    }
                    self.fock[m] = s;
                }
            }
            self.lay_turned(NONE);
            self.lay_levels();
            self.lay_density();
        }
        12
    }

    /// A step's residual, `U_f^T M U_e`: `M` the matrix between the filled and the empty, `U` the orbitals over the
    /// first orthonormal set, which is `C L`.
    fn lay_miss(&mut self, at: usize) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        let full = self.nf + self.o;
        // the block, a column a filled orbital, the filled rows 0
        for i in 0..full {
            for a in 0..n {
                self.pm[panel(a, i, n4)] = if a < full { 0.0 } else { self.pq[panel(a, i, n4)] };
            }
        }
        for i in 0..n {
            for p in 0..n {
                self.pc[panel(i, p, n4)] = self.orb[(p * st) + i];
            }
        }
        product(&self.pc, n4, &self.low, n4, n, n, n, false, &mut self.pq);
        product(&self.pm, n4, &self.pq, n4, n, full, n, false, &mut self.ph);
        let o = at * (n4 * n4);
        product(&self.pq, n4, &self.ph, (full + 3) & !3, full, n, n, false, &mut self.miss[o..o + (n4 * n4)]);
    }

    /// The settled mean field: its energy, its density's readings, its orbitals on the last matrix, their signs.
    fn lay_end(&mut self, left: &mut Left) {
        let (n, st, w) = (self.n, self.st, self.w);
        let mut e = 0.0;
        for m in 0..w {
            e = e + (self.dp[m] * (self.core[m] + self.fock[m]));
        }
        left.level[0] = 0.5 * e;
        left.trace = dot(&self.dp, &self.one[..w]);
        for k in 0..3 {
            left.dipole[k] = -dot(&self.dp, &self.one[(3 + k) * w..(4 + k) * w]);
        }
        self.lay_levels();
        // each orbital's largest member, the first where two are equal, is positive
        for p in 0..n {
            let mut best = 0;
            for m in 1..n {
                if self.orb[(p * st) + m].abs() > self.orb[(p * st) + best].abs() {
                    best = m;
                }
            }
            if self.orb[(p * st) + best] < 0.0 {
                for m in 0..n {
                    self.orb[(p * st) + m] = -self.orb[(p * st) + m];
                }
            }
        }
        self.len[4] = n * st;
        // the levels that are not frozen
        for m in self.nf..n {
            self.eps[m - self.nf] = self.eps[m];
        }
        self.len[6] = self.o + self.v;
    }

    // ---------------------------------------------------------------- the turn to the orbitals

    /// Stages 5 and 7. First each row of stage 3, a pair of functions, turns its second pair to the orbitals that are
    /// not frozen, in place; stage 5 is what stands then. Then each pair of orbitals `r >= s` turns the column it has
    /// there, up to the orbital `r`; eight columns are gathered at once. The other half is this one's mirror.
    fn lay_turn(&mut self) {
        let (n, st, n4, w, sp) = (self.n, self.st, self.n4, self.w, self.sp);
        let m = self.o + self.v;
        let np = (m * (m + 1)) / 2;
        clear(&mut self.pc, n4 * n4);
        for i in 0..n {
            for p in 0..m {
                self.pc[panel(i, p, n4)] = self.orb[((self.nf + p) * st) + i];
            }
        }
        let size = n4 * n4;
        clear(&mut self.pm, 8 * size);
        for i in 0..n {
            for j in 0..=i {
                let o = (row(i) + j) * w;
                let line = &mut self.two[o..o + w];
                spread(line, n, n4, &mut self.pm);
                product(&self.pm, n4, &self.pc, n4, n, n, m, false, &mut self.ph);
                product(&self.ph, n4, &self.pc, n4, n, m, m, true, &mut self.pq);
                gather(&self.pq, m, line);
                for v in line[np..].iter_mut() {
                    *v = 0.0;
                }
            }
        }
        self.len[5] = w * w;
        clear(&mut self.g, np * sp);
        let mut first = 0;
        // the orbitals of the pair in hand
        let (mut r, mut s) = (0, 0);
        while first < np {
            let many = (np - first).min(8);
            for i in 0..n {
                for j in 0..=i {
                    let o = ((row(i) + j) * w) + first;
                    let (x, y) = (panel(i, j, n4), panel(j, i, n4));
                    for k in 0..many {
                        let v = self.two[o + k];
                        self.pm[(k * size) + x] = v;
                        self.pm[(k * size) + y] = v;
                    }
                }
            }
            for k in 0..many {
                product(&self.pm[k * size..(k + 1) * size], n4, &self.pc, n4, n, n, r + 1, false, &mut self.ph);
                product(&self.ph, n4, &self.pc, n4, n, r + 1, r + 1, true, &mut self.pq);
                gather(&self.pq, r + 1, &mut self.g[(first + k) * sp..(first + k + 1) * sp]);
                s += 1;
                if s > r {
                    r += 1;
                    s = 0;
                }
            }
            first += many;
        }
        mirror(&mut self.g, np, sp);
        self.len[7] = np * sp;
    }

    // ---------------------------------------------------------------- one solve

    /// One solve: the sides of `with` give their functions, those of `on` their electrons and their charge. What it
    /// leaves goes to `left`. A refusal's code, or 0.
    fn whole(&mut self, with: usize, on: usize, reach: u32, left: &mut Left) -> i32 {
        *left = Left::default();
        for k in 1..8 {
            self.len[k] = 0;
        }
        self.amped = false;
        let code = self.lay_shells(with, on);
        if code != 0 {
            return code;
        }
        let start = clock();
        self.lay_rows();
        self.lay_pull();
        self.lay_push();
        self.time[0] += clock() - start;
        let start = clock();
        let code = self.lay_mean(with, on, left);
        self.time[1] += clock() - start;
        if code != 0 {
            return code;
        }
        // the nuclei against each other and in the field
        let mut rep = 0.0;
        for i in 0..self.nuclei {
            let z = self.zs[i] as f64;
            for j in 0..i {
                let dx = self.r[3 * i] - self.r[3 * j];
                let dy = self.r[(3 * i) + 1] - self.r[(3 * j) + 1];
                let dz = self.r[(3 * i) + 2] - self.r[(3 * j) + 2];
                rep = rep + (((self.zs[i] * self.zs[j]) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
            }
            for k in 0..3 {
                let x = self.r[(3 * i) + k];
                rep = rep - (z * ((self.field[k] * x) + ((0.5 * self.field[3 + k]) * (x * x))));
                left.dipole[k] = left.dipole[k] + (z * x);
            }
        }
        left.functions = self.n as i32;
        left.repulsion = rep;
        left.level[0] = left.level[0] + rep;
        if reach == 0 {
            self.len[3] = self.w * self.w;
            return 0;
        }
        let start = clock();
        self.lay_turn();
        self.time[2] += clock() - start;
        let start = clock();
        let alone = (with & (with - 1)) == 0;
        let got = amps(self.o, self.v, &self.eps[..self.o + self.v], &self.g, reach, alone, &mut self.work);
        self.time[3] += clock() - start;
        self.amped = true;
        left.steps[1] = got.cycles;
        if got.code != 0 {
            return got.code;
        }
        left.level[1] = left.level[0] + got.e2;
        if reach > 1 {
            left.level[2] = left.level[0] + got.ecc;
        }
        if reach > 2 {
            left.level[3] = left.level[2] + got.et;
        }
        0
    }

    /// What a solve left becomes the readings.
    fn read(&mut self, left: &Left) {
        let h = &mut self.head;
        h.functions = left.functions;
        h.steps = left.steps;
        h.repulsion = left.repulsion;
        h.resid = left.resid;
        h.dipole = left.dipole;
        h.trace = left.trace;
    }

    /// The solves of a call, one after another, each its sides with functions and with electrons. A set of sides that
    /// hold nuclei and were solved before, or none, takes that solve's numbers. A refused call writes no reading.
    fn solves(&mut self, list: &[[usize; 2]], reach: u32) -> i32 {
        let mut level = [[0.0f64; 4]; 7];
        let mut energy = [0.0f64; 7];
        let mut sums = [0i32; 2];
        let mut left = Left::default();
        let mut here = 0;
        for s in 0..SIDES {
            if self.count[s] > 0 {
                here = here | (1 << s);
            }
        }
        // every solve's sizes stand before the first one runs
        for &[with, on] in list {
            if (with & here) != 0 {
                let code = self.lay_shells(with & here, on & here);
                if code != 0 {
                    return self.refuse(code, 0);
                }
            }
        }
        for (j, &[with, on]) in list.iter().enumerate() {
            if (with & here) == 0 {
                continue;
            }
            let mut same = NONE;
            for (k, &[a, b]) in list[..j].iter().enumerate() {
                if ((a & here) == (with & here)) && ((b & here) == (on & here)) {
                    same = k;
                }
            }
            if same != NONE {
                level[j] = level[same];
                energy[j] = energy[same];
                continue;
            }
            let code = self.whole(with & here, on & here, reach, &mut left);
            if code != 0 {
                return self.refuse(code, 0);
            }
            level[j] = left.level;
            energy[j] = left.level[reach as usize];
            sums[0] += left.steps[0];
            sums[1] += left.steps[1];
            self.head.solves += 1;
            for s in 0..SIDES {
                if (with & here) == (1 << s) {
                    self.kin[s].clear();
                    for m in 0..self.w {
                        self.kin[s].push(self.dp[m]);
                    }
                    for i in 0..self.n {
                        for j in 0..i {
                            self.kin[s][row(i) + j] = 0.5 * self.dp[row(i) + j];
                        }
                    }
                }
            }
        }
        self.read(&left);
        self.head.level = level;
        self.head.energy = energy;
        self.head.sums = sums;
        1
    }

    // ---------------------------------------------------------------- the calls

    /// The shells and the rows of every nucleus that stands, and no solve: 0, or the code of a refusal. For a test.
    pub fn lay_numbers(&mut self) -> i32 {
        let here = (0..SIDES).filter(|&s| self.count[s] > 0).map(|s| 1 << s).sum();
        let code = self.lay_shells(here, here);
        if code == 0 {
            self.lay_rows();
        }
        code
    }

    /// `b_field`: every charge `q` at `r` takes the energy `-q (F r) - (q / 2) sum of G_k r_k^2`, until the next
    /// `init`.
    pub fn lay_field(&mut self, field: [f64; 6]) {
        self.field = field;
    }

    /// `e_solve`: the nuclei of side 0.
    pub fn solve_one(&mut self) -> i32 {
        if self.count[0] == 0 {
            return self.refuse(5, 0);
        }
        self.solves(&[[1, 1]], self.reach)
    }

    /// `p_solve`: each side alone and the two together; from depth 4 on, each side's electrons in the functions of
    /// both.
    pub fn solve_pair(&mut self, depth: i32) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        const ALL: [[usize; 2]; 5] = [[1, 1], [2, 2], [3, 3], [3, 1], [3, 2]];
        self.solves(&ALL[..if depth > 3 { 5 } else { 3 }], self.reach)
    }

    /// `t_solve`: the sides alone, two by two and all together, no further than CCSD.
    pub fn solve_three(&mut self) -> i32 {
        if self.head.electrons == 0 {
            return self.refuse(5, 0);
        }
        let ret = self.solves(&[[1, 1], [2, 2], [4, 4], [3, 3], [5, 5], [6, 6], [7, 7]], self.reach.min(2));
        if ret == 1 {
            let e = self.head.energy;
            self.head.third = (((((e[6] - e[3]) - e[4]) - e[5]) + e[0]) + e[1]) + e[2];
        }
        ret
    }

    /// `w_solve`, S4w's: the three sides alone by the mean field, for the starts; then alone, two by two and all
    /// together, each in the functions of the three, to `reach`. The export takes the reach that stands.
    pub fn deep_third(&mut self, reach: u32) -> i32 {
        if self.head.electrons == 0 {
            return self.refuse(5, 0);
        }
        if self.solves(&[[1, 1], [2, 2], [4, 4]], 0) == 0 {
            return 0;
        }
        let ret = self.solves(&[[7, 1], [7, 2], [7, 4], [7, 3], [7, 5], [7, 6], [7, 7]], reach);
        if ret == 1 {
            let e = self.head.energy;
            self.head.third = (((((e[6] - e[3]) - e[4]) - e[5]) + e[0]) + e[1]) + e[2];
        }
        ret
    }

    /// `t_bend`: side 0 in fields of `2^-7` along each axis and against it, then at rest, no further than CCSD.
    pub fn bend(&mut self) -> i32 {
        if self.count[0] == 0 {
            return self.refuse(5, 0);
        }
        let h = 0.0078125;
        let mut e = [0.0f64; 6];
        let mut sums = [0i32; 2];
        for k in 0..7 {
            self.field = [0.0; 6];
            if k < 6 {
                self.field[k / 2] = if (k & 1) == 0 { h } else { -h };
            }
            if self.solves(&[[1, 1]], self.reach.min(2)) == 0 {
                self.field = [0.0; 6];
                return 0;
            }
            sums[0] += self.head.sums[0];
            sums[1] += self.head.sums[1];
            if k < 6 {
                e[k] = self.head.energy[0];
            }
        }
        self.head.sums = sums;
        for k in 0..3 {
            self.head.alpha[k] = -(((e[2 * k] + e[(2 * k) + 1]) - (2.0 * self.head.energy[0])) * 16384.0);
        }
        1
    }

    /// `e_bent`: S4e's steps to the shape of least energy, to a step under `2^-20`; then the molecule there in ten
    /// fields, `2^-8` along x and along y, along z and against it, and each `G` both ways; then at rest. Side 0 holds
    /// its three nuclei from there on and the other sides none.
    pub fn bent(&mut self, za: i32, aa: i32, zb: i32, ab: i32, x0: f64, z0: f64) -> i32 {
        let ca = self.words(za, aa);
        if ca < 0 {
            return self.refuse(-ca, 0);
        }
        let cb = self.words(zb, ab);
        if cb < 0 {
            return self.refuse(-cb, 0);
        }
        let (mut x, mut z) = (x0, z0);
        if ((x - x) != 0.0) || ((z - z) != 0.0) || (((x * x) + (z * z)) < CLOSE) || ((4.0 * (x * x)) < CLOSE) {
            return self.refuse(4, 0);
        }
        self.count = [3, 0, 0];
        self.charge[0][0] = ca;
        self.charge[0][1] = cb;
        self.charge[0][2] = cb;
        self.at[0] = [0.0; 3 * SIDE];
        self.head.atoms = 3;
        self.head.electrons = (ca + cb) + cb;
        self.field = [0.0; 6];
        let mut sums = [0i32; 2];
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
                if self.stand(x + (h * DX[k]), z + (h * DZ[k]), &mut sums) == 0 {
                    return 0;
                }
                e[k] = self.head.energy[0];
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
            settled = (dx.abs() < M20) && (dz.abs() < M20);
            step += 1;
        }
        // the axis of each field and its sign: x, y, z twice, then the three slopes twice each
        const AXIS: [usize; 10] = [0, 1, 2, 2, 3, 3, 4, 4, 5, 5];
        let mut e = [0.0f64; 10];
        for k in 0..10 {
            self.field = [0.0; 6];
            self.field[AXIS[k]] = if (k > 1) && ((k & 1) == 1) { -h } else { h };
            let ret = self.stand(x, z, &mut sums);
            self.field = [0.0; 6];
            if ret == 0 {
                return 0;
            }
            e[k] = self.head.energy[0];
        }
        if self.stand(x, z, &mut sums) == 0 {
            return 0;
        }
        let (e0, h2) = (self.head.energy[0], h + h);
        let head = &mut self.head;
        head.sums = sums;
        head.arm = [x, z];
        head.slope = [gx, gz];
        // the dipole along z; the bending along x, y and z; the second moments of the charge along x, y and z
        head.response[0] = (e[3] - e[2]) / h2;
        head.response[1] = ((e0 - e[0]) * 2.0) / (h * h);
        head.response[2] = ((e0 - e[1]) * 2.0) / (h * h);
        head.response[3] = ((e0 + e0) - (e[2] + e[3])) / (h * h);
        head.response[4] = (e[5] - e[4]) / h;
        head.response[5] = (e[7] - e[6]) / h;
        head.response[6] = (e[9] - e[8]) / h;
        head.charge = head.response[0] / (z + z);
        1
    }

    /// A solve with the two arms at `(x, 0, z)` and `(-x, 0, z)`.
    fn stand(&mut self, x: f64, z: f64, sums: &mut [i32; 2]) -> i32 {
        self.at[0][3] = x;
        self.at[0][5] = z;
        self.at[0][6] = -x;
        self.at[0][8] = z;
        let ret = self.solve_one();
        sums[0] += self.head.sums[0];
        sums[1] += self.head.sums[1];
        ret
    }

    /// The numbers of stage `k`, 0 to 7; none where the last solve did not reach it.
    pub fn numbers(&self, k: usize) -> &[f64] {
        let a: &[f64] = match k {
            0 => &self.boys,
            1 => &self.rows,
            2 => &self.one,
            3 => &self.two,
            4 => &self.orb,
            5 => &self.two,
            6 => &self.eps,
            _ => &self.g,
        };
        &a[..self.len[k]]
    }

    /// `b_stage`: the FNV-1a 64 of a stage's bytes, 0 to 7 this half's, 8 to 11 the second half's 0 to 3.
    pub fn stage(&self, k: usize) -> u64 {
        if k > 7 {
            return if self.amped { self.work.stage(k - 8) } else { 0xcbf2_9ce4_8422_2325 };
        }
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        for v in self.numbers(k) {
            for b in v.to_le_bytes() {
                h = (h ^ (b as u64)).wrapping_mul(0x100_0000_01b3);
            }
        }
        h
    }
}

/// The seconds that this thread has had of a processor.
pub fn clock() -> f64 {
    let text = std::fs::read_to_string("/proc/thread-self/schedstat").unwrap_or_default();
    1e-9 * text.split(' ').next().and_then(|v| v.parse::<f64>().ok()).unwrap_or(0.0)
}

/// A row of pairs of functions laid as a square by panels.
#[inline(never)]
fn spread(line: &[f64], n: usize, n4: usize, m: &mut [f64]) {
    for i in 0..n {
        let o = row(i);
        for j in 0..=i {
            let v = line[o + j];
            m[panel(i, j, n4)] = v;
            m[panel(j, i, n4)] = v;
        }
    }
}

/// The half under the diagonal of a square of `m` by panels, laid as pairs of orbitals.
#[inline(never)]
fn gather(q: &[f64], m: usize, line: &mut [f64]) {
    let m4 = (m + 3) & !3;
    let mut k = 0;
    for p in 0..m {
        for r in 0..=p {
            line[k] = q[panel(p, r, m4)];
            k += 1;
        }
    }
}

/// A row of the repulsion, a symmetric matrix by its padded triangle, times two vectors at once: `y1 += M x1` and
/// `y2 += M x2`. A row `k` of the triangle gives number `k` its sum up to `k`, in two lanes and less the number at
/// `(k, k)`, and gives every number up to `k` its own times `x[k]`.
#[inline(never)]
fn exchange(line: &[f64], n: usize, x1: &[f64], x2: &[f64], y1: &mut [f64], y2: &mut [f64]) {
    for k in 0..n {
        let len = (k + 2) & !1;
        let m = &line[row(k)..row(k) + len];
        let (a1, a2) = (&x1[..len], &x2[..len]);
        let (b1, b2) = (&mut y1[..len], &mut y2[..len]);
        let (c1, c2) = (V2::both(a1[k]), V2::both(a2[k]));
        let (mut s1, mut s2) = (V2::both(0.0), V2::both(0.0));
        for i in 0..len / 2 {
            let i = 2 * i;
            let v = V2::at(m, i);
            s1 = s1 + (v * V2::at(a1, i));
            s2 = s2 + (v * V2::at(a2, i));
            (V2::at(b1, i) + (v * c1)).put(b1, i);
            (V2::at(b2, i) + (v * c2)).put(b2, i);
        }
        b1[k] = b1[k] + (s1.sum() - (m[k] * a1[k]));
        b2[k] = b2[k] + (s2.sum() - (m[k] * a2[k]));
    }
}

/// The weights of the held steps, the newest first: those that make the sum of their residuals shortest, adding to 1.
/// The residuals' products are scaled to 1 on the diagonal and factored from the newest on, and a step whose pivot
/// stands under `2^-44` ends the list: it and the older ones weigh 0.
fn mix(gram: &[f64; RING * RING], at: usize, held: usize) -> [f64; RING] {
    let mut l = [0.0f64; RING * RING];
    let mut d = [0.0f64; RING];
    let mut y = [0.0f64; RING];
    let mut c = [0.0f64; RING];
    let mut many = 0;
    while many < held {
        let i = many;
        let p = ((at + RING) - i) % RING;
        d[i] = 1.0 / gram[(RING * p) + p].sqrt();
        for j in 0..i {
            let q = ((at + RING) - j) % RING;
            let mut s = (gram[(RING * p) + q] * d[i]) * d[j];
            for k in 0..j {
                s = s - (l[(RING * i) + k] * l[(RING * j) + k]);
            }
            l[(RING * i) + j] = s / l[(RING * j) + j];
        }
        let mut s = 1.0;
        for k in 0..i {
            s = s - (l[(RING * i) + k] * l[(RING * i) + k]);
        }
        if !(s >= M44) {
            break;
        }
        l[(RING * i) + i] = s.sqrt();
        // forward: l y = d
        let mut s = d[i];
        for k in 0..i {
            s = s - (l[(RING * i) + k] * y[k]);
        }
        y[i] = s / l[(RING * i) + i];
        many += 1;
    }
    if many == 0 {
        c[0] = 1.0;
        return c;
    }
    let mut sum = 0.0;
    let mut i = many;
    while i > 0 {
        i -= 1;
        let mut s = y[i];
        for k in i + 1..many {
            s = s - (l[(RING * k) + i] * c[k]);
        }
        c[i] = s / l[(RING * i) + i];
    }
    for i in 0..many {
        c[i] = c[i] * d[i];
        sum = sum + c[i];
    }
    for i in 0..many {
        c[i] = c[i] / sum;
    }
    c
}

// ------------------------------------------------------------------ the scripts and what `pin4b.rs` writes

/// One call of a script: a tier's letter with its `init`, a nucleus with its side, a solve with its depth.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Basis(i32),
    Reach(i32),
    Field([f64; 6]),
    Init(char),
    Atom(char, At),
    Solve(char, i32),
    Deep,
    Bend,
    Bent([i32; 4], [f64; 2]),
}

/// A nucleus of a script: its side, its charge, its count, where it stands.
pub type At = (i32, i32, i32, [f64; 3]);

/// Water at S4e's pin on a side, its oxygen at `o`, its plane that of x and z.
pub fn water(side: i32, o: [f64; 3]) -> Vec<At> {
    let (x, z) = (crate::exact4::PIN_X, crate::exact4::PIN_Z);
    vec![(side, 8, 16, o), (side, 1, 1, [o[0] + x, o[1], o[2] + z]), (side, 1, 1, [o[0] - x, o[1], o[2] + z])]
}

/// Hydrogen's pair, 1.4 bohr long along z from `o`.
pub fn hydrogen(side: i32, o: [f64; 3]) -> Vec<At> {
    vec![(side, 1, 1, o), (side, 1, 1, [o[0], o[1], o[2] + 1.4])]
}

/// The hydrogen bond `linear_R2.9` of `pair4.rs`.
pub fn bond() -> Vec<At> {
    let all = crate::pair4::pairs();
    all.iter().find(|s| s.0 == "waters").expect("a script").1[0].1.clone()
}

/// Three waters in a ring, their oxygens 5.5 bohr apart: each turned from the one before by a third of a turn about
/// z, one arm of each along the ring.
pub fn ring() -> Vec<At> {
    // the cosine and the sine of a third of a turn, and the ring's radius
    let (c, s) = (-0.5, f64::from_bits(0x3feb_b67a_e858_4caa));
    let mut at = [[3.175, 0.0, 0.0], [2.2, 1.68, 0.0], [4.2, 0.4, 1.6]];
    let mut out = Vec::new();
    for side in 0..3 {
        for (i, r) in at.iter_mut().enumerate() {
            out.push((side, if i == 0 { 8 } else { 1 }, if i == 0 { 16 } else { 1 }, *r));
            *r = [(c * r[0]) - (s * r[1]), (s * r[0]) + (c * r[1]), r[2]];
        }
    }
    out
}

/// Three of hydrogen's pairs, each 1.4 bohr long, a side each. No plane holds two of them.
pub fn three_pairs() -> Vec<At> {
    vec![
        (0, 1, 1, [0.0, 0.0, 0.0]),
        (0, 1, 1, [0.6, 0.4, 1.2]),
        (1, 1, 1, [4.0, 0.3, 0.7]),
        (1, 1, 1, [4.4, 1.5, 1.3]),
        (2, 1, 1, [0.5, 4.5, -0.7]),
        (2, 1, 1, [-0.7, 4.9, -0.1]),
    ]
}

/// A molecule or more on their sides, from a tier's `init` to its solve.
fn lay(calls: &mut Vec<Call>, tier: char, list: &[At], depth: i32) {
    calls.push(Call::Init(tier));
    for &n in list {
        calls.push(Call::Atom(tier, n));
    }
    calls.push(Call::Solve(tier, depth));
}

/// The scripts of the brief's B8.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let o = [0.0; 3];
    let near = |tier: char, m: Vec<At>| -> Vec<Call> { m.into_iter().map(|n| Atom(tier, n)).collect() };
    let mut with = water(0, o);
    with.extend(hydrogen(1, [0.0, 0.0, -5.9]));
    let mut out = Vec::new();
    // one molecule, at every reach; then in a field
    for (name, basis) in [("small", 0), ("wide", 1)] {
        let mut c = vec![Basis(basis)];
        for m in [hydrogen(0, o), water(0, o)] {
            c.push(Reach(0));
            lay(&mut c, 'e', &m, 0);
            c.extend([Reach(1), Solve('e', 0), Reach(2), Solve('e', 0), Reach(3), Solve('e', 0)]);
        }
        c.extend([Field([0.01, -0.02, 0.03, 0.004, -0.005, 0.006]), Solve('e', 0)]);
        lay(&mut c, 'p', &with, 4);
        out.push((name, c));
    }
    let mut c = vec![Basis(0)];
    lay(&mut c, 'p', &bond(), 4);
    c.push(Basis(1));
    lay(&mut c, 'p', &bond(), 3);
    out.push(("bond", c));
    // water with hydrogen's pair as it is, its sides exchanged, moved, turned
    let mut c = vec![Basis(0)];
    for k in 0..4 {
        let m: Vec<At> = with
            .iter()
            .map(|&(s, z, a, r)| match k {
                1 => (1 - s, z, a, r),
                2 => (s, z, a, [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0]),
                3 => (s, z, a, crate::exact4::turned(r)),
                _ => (s, z, a, r),
            })
            .collect();
        lay(&mut c, 'p', &m, 4);
    }
    out.push(("turned", c));
    let three = |d: f64| -> Vec<At> {
        let mut m = hydrogen(0, o);
        m.extend(hydrogen(1, [d, 0.0, 0.7]));
        m.extend(hydrogen(2, [0.0, d + 0.5, -0.7]));
        m
    };
    let mut c = vec![Basis(0)];
    lay(&mut c, 't', &three(4.0), 0);
    lay(&mut c, 't', &ring(), 0);
    c.extend([Init('t')]);
    c.extend(near('t', water(0, o)));
    c.extend([Bend, Basis(1)]);
    lay(&mut c, 't', &three(4.0), 0);
    out.push(("three", c));
    for (name, basis) in [("bent", 0), ("shape", 1)] {
        let from = |x: [f64; 2]| [Init('e'), Bent([8, 16, 1, 1], x)];
        let mut c = vec![Basis(basis)];
        c.extend(from([1.5, 1.0]));
        c.extend(from([1.4, 1.3]));
        out.push((name, c));
    }
    let h = |s: i32, x: f64, y: f64, w: f64| Atom('p', (s, 1, 1, [x, y, w]));
    let at = |s: i32, z: i32, a: i32, w: f64| Atom('p', (s, z, a, [0.0, 0.0, w]));
    let mut c = vec![
        // no electron, 5; none on the second side, 5; then two of hydrogen's pairs stand, and what is refused after
        // them moves no reading
        Basis(0),
        Solve('e', 0),
        Solve('p', 3),
        Solve('t', 0),
        Bend,
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Solve('p', 3),
        h(1, 3.0, 0.0, 0.0),
        h(1, 3.0, 0.0, 1.4),
        Reach(-1),
        Solve('p', 0),
        Reach(9),
        Solve('p', 9),
        Solve('t', 0),
        // words, 1; no row in the spaces, 2; no such side, 3; a place that is no number, an endless
        // one, one 1/128 of a bohr from a nucleus of its own side and one as near to another's, 4
        at(0, 2, 1, 4.0),
        at(0, 0, 1, 4.0),
        at(1, 9, 19, 4.0),
        h(2, 0.0, 0.0, 4.0),
        h(-1, 0.0, 0.0, 4.0),
        Atom('t', (3, 1, 1, [0.0, 0.0, 4.0])),
        h(0, f64::NAN, 0.0, 4.0),
        h(1, 0.0, f64::INFINITY, 4.0),
        h(0, 0.0078125, 0.0, 0.0),
        h(0, 3.0078125, 0.0, 0.0),
        // a third hydrogen leaves an odd electron, 11
        h(0, 0.0, 3.0, 0.0),
        Solve('p', 3),
        Solve('e', 0),
        // the shape: 1, 2, 4 before anything is set; then 4 where the arms meet, 11 with an odd electron, and 9
        Bent([2, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 0, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [f64::NAN, 1.0]),
        Bent([8, 16, 1, 1], [0.0, 1.5]),
        Bent([1, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [0.5, 0.5]),
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        Init('p'),
        h(0, 0.0078125, 0.0, 0.0),
        h(0, -0.0078125, 0.0, 0.0),
        h(1, 0.0, 0.0078125, 0.0),
        h(1, 0.0, -0.0078125, 0.0),
        Solve('p', 3),
        // a field without an end leaves no mean field, 12, and `init` takes it away
        Init('e'),
        at(0, 1, 1, 0.0),
        at(0, 1, 1, 1.4),
        Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]),
        Solve('e', 0),
        Init('e'),
        at(0, 1, 1, 0.0),
        at(0, 1, 1, 1.4),
        Solve('e', 0),
        // ten oxygens fill a side, an eleventh is refused, 3, and they are past the filled, 11
        Init('p'),
    ];
    c.extend((0..11).map(|i| at(0, 8, 16, 3.0 * (i as f64))));
    c.push(Solve('e', 0));
    // two oxygens on each side are 138 functions, 11
    c.push(Basis(1));
    c.extend(
        (0..3).flat_map(|s| (0..2).map(move |i| Atom('t', (s, 8, 16, [6.0 * (s as f64), 0.0, 3.0 * (i as f64)])))),
    );
    c.push(Solve('t', 0));
    out.push(("refuse", c));
    out
}

/// The scripts of `kernel/briefs/DEEP.md`, B3, on S4w's second module.
pub fn scripts_w() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let near = |m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom('t', n)).collect() };
    let mut out = Vec::new();
    // three of hydrogen's pairs in aug-cc-pVDZ and three waters in STO-3G, at every reach past the mean field
    for (name, basis, m) in [("three", 1, three_pairs()), ("ring", 0, ring())] {
        let mut c = vec![Basis(basis)];
        c.extend(near(&m));
        c.extend([Reach(1), Deep, Reach(2), Deep, Reach(3), Deep]);
        out.push((name, c));
    }
    // no nucleus, 5; two sides, whose third has no electron, 5; a lone hydrogen on it, 11; a field without an end, 12
    let m = three_pairs();
    let mut c = vec![Basis(0), Deep];
    c.extend(near(&m[..4]));
    c.push(Deep);
    c.extend(near(&m[4..5]));
    c.push(Deep);
    c.extend(near(&m[5..]));
    c.extend([Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]), Deep]);
    // two pairs across each other in 1/64 of a bohr, 7
    c.push(Init('t'));
    let r = [[0.0078125, 0.0], [-0.0078125, 0.0], [0.0, 0.0078125], [0.0, -0.0078125]];
    c.extend((0..4).map(|i| Atom('t', ((i / 2) as i32, 1, 1, [r[i][0], r[i][1], 0.0]))));
    c.extend(near(&hydrogen(2, [6.0, 0.0, 0.0])));
    c.push(Deep);
    out.push(("refuse", c));
    out
}

/// A lone N2 along z, 2.0851240 bohr long: the mean length of its lowest vibration (`NITROGEN.md`, choice 4).
pub fn lone_n2() -> Vec<At> {
    vec![(0, 7, 14, [0.0, 0.0, -1.0425620]), (0, 7, 14, [0.0, 0.0, 1.0425620])]
}

/// Place 302 of `water_runs/air/pairs_N2_N2.json`: two N2, their middles 3.643 angstrom apart.
pub fn two_n2() -> Vec<At> {
    vec![
        (0, 7, 14, [-0.4556888, -0.8732238, 0.3417066]),
        (0, 7, 14, [0.4556888, 0.8732238, -0.3417066]),
        (1, 7, 14, [0.7452835, -0.7288924, 6.8690841]),
        (1, 7, 14, [-0.7452835, 0.7288924, 6.8976403]),
    ]
}

/// A hydrogen, a nitrogen and an oxygen, out of line: the three elements in one solve, 16 electrons.
pub fn mixed() -> Vec<At> {
    vec![(0, 1, 1, [1.7, 0.9, -0.4]), (0, 7, 14, [0.1, -0.2, 0.3]), (0, 8, 16, [-1.1, 0.8, 1.9])]
}

/// The scripts of `NITROGEN.md`'s B3 on S4k's limits. The last is place 302 whole.
pub fn scripts_k() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let mut out = Vec::new();
    for (name, m) in [("lone", lone_n2()), ("mixed", mixed())] {
        let mut c = Vec::new();
        for basis in 0..2 {
            c.push(Basis(basis));
            lay(&mut c, 'e', &m, 0);
        }
        out.push((name, c));
    }
    // two N2 in STO-3G, both ways, as they are and with the sides exchanged
    let mut c = vec![Basis(0)];
    lay(&mut c, 'p', &two_n2(), 4);
    let turned: Vec<At> = two_n2().iter().map(|&(s, z, a, r)| (1 - s, z, a, r)).collect();
    lay(&mut c, 'p', &turned, 4);
    out.push(("pair", c));
    // 6 and 9 have no row, 2; a lone nitrogen is an odd electron, 11; three N2 in STO-3G have 21 filled, 11
    let n = |s: i32, z: i32, a: i32, w: f64| Atom('t', (s, z, a, [0.0, 0.0, w]));
    let mut c = vec![Basis(1), n(0, 6, 12, 0.0), n(0, 9, 19, 0.0), n(0, 7, 0, 0.0), n(0, 7, 6, 0.0)];
    c.extend([n(0, 7, 513, 0.0), n(3, 7, 14, 0.0), n(0, 7, 14, 0.0), Solve('e', 0), Basis(0)]);
    c.extend((0..6).map(|i| n(i / 2, 7, 14, (6.0 * f64::from(i / 2)) + (2.1 * f64::from(i % 2)))));
    c.push(Solve('t', 0));
    out.push(("refuse", c));
    let mut c = vec![Basis(1), Reach(3)];
    c.extend(two_n2().iter().map(|&n| Atom('p', n)));
    c.push(Solve('p', 4));
    out.push(("place", c));
    out
}

/// Run one call; one that returns nothing has 0 in its record.
pub fn run(k: &mut Wide4, c: Call) -> i32 {
    match c {
        Call::Basis(b) => {
            k.space(b);
            0
        }
        Call::Reach(r) => {
            k.far(r);
            0
        }
        Call::Field(f) => {
            k.lay_field(f);
            0
        }
        Call::Init(_) => {
            k.init();
            0
        }
        Call::Atom('e', (_, z, a, r)) => k.atom(1, 0, z, a, r[0], r[1], r[2]),
        Call::Atom(t, (s, z, a, r)) => k.atom(if t == 'p' { 2 } else { 3 }, s, z, a, r[0], r[1], r[2]),
        Call::Solve('e', _) => k.solve_one(),
        Call::Solve('p', depth) => k.solve_pair(depth),
        Call::Solve(..) => k.solve_three(),
        Call::Deep => k.deep_third(k.reach),
        Call::Bend => k.bend(),
        Call::Bent(n, x) => k.bent(n[0], n[1], n[2], n[3], x[0], x[1]),
    }
}

fn hex(v: f64) -> String {
    format!("\"0x{:016x}\"", v.to_bits())
}

/// The record after a call that returned `ret`; `examples/pin4b.rs` names its fields.
pub fn record(k: &Wide4, ret: i32) -> String {
    let h = &k.head;
    let whole = [
        ret,
        h.atoms,
        h.electrons,
        h.functions,
        h.solves,
        h.refusals,
        h.why,
        h.steps[0],
        h.steps[1],
        h.sums[0] + h.sums[1],
    ];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend(h.level.iter().flatten().map(|&v| hex(v)));
    out.extend(h.energy.iter().map(|&v| hex(v)));
    out.extend([h.third, h.repulsion, h.resid, h.dipole[0], h.dipole[1], h.dipole[2], h.trace].map(hex));
    out.extend([h.arm[0], h.arm[1], h.slope[0], h.slope[1], h.charge].map(hex));
    out.extend(h.response.map(hex));
    out.extend(h.alpha.map(hex));
    out.extend((0..12).map(|i| format!("\"0x{:016x}\"", k.stage(i))));
    format!("[{}]", out.join(","))
}

/// A call as `pins4b.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    let three = |r: [f64; 3]| r.map(hex).join(",");
    match c {
        Call::Basis(b) => format!("[\"b_basis\",{b}]"),
        Call::Reach(r) => format!("[\"b_reach\",{r}]"),
        Call::Field(f) => format!("[\"b_field\",{}]", f.map(hex).join(",")),
        Call::Init(t) => format!("[\"{t}_init\"]"),
        Call::Atom('e', (_, z, a, r)) => format!("[\"e_atom\",{z},{a},{}]", three(r)),
        Call::Atom(t, (s, z, a, r)) => format!("[\"{t}_atom\",{s},{z},{a},{}]", three(r)),
        Call::Solve('p', depth) => format!("[\"p_solve\",{depth}]"),
        Call::Solve(t, _) => format!("[\"{t}_solve\"]"),
        Call::Deep => "[\"w_solve\"]".to_string(),
        Call::Bend => "[\"t_bend\"]".to_string(),
        Call::Bent(n, x) => format!("[\"e_bent\",{},{},{},{},{},{}]", n[0], n[1], n[2], n[3], hex(x[0]), hex(x[1])),
    }
}

/// A script's records, one after every call.
pub fn records(calls: &[Call]) -> String {
    records_in(S4B, calls)
}

/// The same within other limits.
pub fn records_in(limits: Limits, calls: &[Call]) -> String {
    let mut k = Wide4::within(limits);
    let list: Vec<String> = calls
        .iter()
        .map(|&c| {
            let ret = run(&mut k, c);
            record(&k, ret)
        })
        .collect();
    list.join(",\n")
}

/// `engine/kernel/pins4b.json` from the records of every script.
pub fn pins_json(records: &[String]) -> String {
    pins_of(&scripts(), records)
}

/// The object of some scripts and their records: a script's name with its records, then `"calls"`.
pub fn pins_of(all: &[(&'static str, Vec<Call>)], records: &[String]) -> String {
    let mut out = String::from("{\n");
    for ((name, _), r) in all.iter().zip(records) {
        out.push_str(&format!("\"{name}\":[\n{r}\n],\n"));
    }
    out.push_str("\"calls\":{\n");
    let lists: Vec<String> = all
        .iter()
        .map(|(name, calls)| {
            format!("\"{}\":[\n{}\n]", name, calls.iter().map(|&c| call_json(c)).collect::<Vec<_>>().join(",\n"))
        })
        .collect();
    out.push_str(&lists.join(",\n"));
    out.push_str("\n}\n}\n");
    out
}

/// Where the table stands in the kernel's memory, and what stands where in it, bytes from its start: the declared
/// numbers, f64, a shell's exponents and then its coefficients, 80 of them; the electrons a shell's functions take at
/// the start, two f64 a shell, 17 shells; `FACTOR`, 27 f64; the shells, four i32 each: the order, the functions along
/// the radius, the Gaussians, the first of its numbers; the shells of a space's element, two i32 each, the first and
/// how many, STO-3G's hydrogen and oxygen and then the other's; `Tables::kind`, six i32 a kind; then bytes: `KINDS`,
/// `TERMS`, `POWER`, `Tables::herm`, `rec`, `add`, `count` and `at`.
pub const TABLE_AT: usize = 0x700_2000;
pub const PARTS: [(&str, usize); 14] = [
    ("the declared numbers", 0),
    ("the start's electrons", 0x2C0),
    ("FACTOR", 0x400),
    ("the shells", 0x4E0),
    ("the elements' shells", 0x600),
    ("kind", 0x640),
    ("KINDS", 0x740),
    ("TERMS", 0x770),
    ("POWER", 0x780),
    ("herm", 0x800),
    ("rec", 0xA00),
    ("add", 0xD00),
    ("count", 0x1200),
    ("at", 0x1300),
];

/// S4k's, `98b_table4k.wat`: S4b's index tables where S4b has them, and behind them the four parts that grow with
/// nitrogen: 140 declared numbers, 28 shells, three elements a space. S4b's own places of the four hold 0.
pub const PARTS_K: [(&str, usize); 14] = {
    let mut p = PARTS;
    p[0].1 = 0x1590;
    p[1].1 = 0x19F0;
    p[3].1 = 0x1BB0;
    p[4].1 = 0x1D70;
    p
};

/// The table's bytes; what is between the parts is 0.
pub fn table_bytes() -> Vec<u8> {
    bytes_of(&S4B, &PARTS)
}

/// The bytes of a tier's table. Nitrogen's shells come after the last of the older ones.
pub fn bytes_of(limits: &Limits, places: &[(&str, usize); 14]) -> Vec<u8> {
    let t = tables();
    let nitrogen = limits.nitrogen;
    let end = if nitrogen.is_empty() { places[13].1 + t.at.len() } else { places[4].1 + 48 };
    let mut b = vec![0u8; end];
    let mut put = |o: usize, v: &[u8]| b[o..o + v.len()].copy_from_slice(v);
    let (mut number, mut shell) = (0usize, 0usize);
    // a space's elements stand side by side, three where the limits have nitrogen
    let wide = if nitrogen.is_empty() { 2 } else { 3 };
    let older = (0..4).map(|e| ((wide * (e / 2)) + (e % 2), SPACES[e / 2][e % 2]));
    for (element, shells) in older.chain(nitrogen.iter().enumerate().map(|(s, &l)| ((wide * s) + 2, l))) {
        for (k, v) in [shell, shells.len()].iter().enumerate() {
            put((places[4].1 + (8 * element)) + (4 * k), &(*v as u32).to_le_bytes());
        }
        for &(l, nc, np, x, given) in shells {
            for (k, v) in [l, nc, np, number].iter().enumerate() {
                put((places[3].1 + (16 * shell)) + (4 * k), &(*v as u32).to_le_bytes());
            }
            for k in 0..2 {
                put((places[1].1 + (16 * shell)) + (8 * k), &given[k].to_le_bytes());
            }
            for v in x {
                put((places[0].1) + (8 * number), &v.to_le_bytes());
                number += 1;
            }
            shell += 1;
        }
    }
    for c in 0..9 {
        for k in 0..3 {
            put((places[2].1 + (24 * c)) + (8 * k), &FACTOR[c][k].to_le_bytes());
        }
        put(places[7].1 + c, &[TERMS[c] as u8]);
        for k in 0..9 {
            put((places[8].1 + (9 * c)) + k, &[POWER[c][k] as u8]);
        }
    }
    for k in 0..10 {
        for i in 0..6 {
            put((places[5].1 + (24 * k)) + (4 * i), &(t.kind[k][i] as u32).to_le_bytes());
        }
        for i in 0..4 {
            put((places[6].1 + (4 * k)) + i, &[KINDS[k][i] as u8]);
        }
    }
    for k in 0..165 {
        put(places[9].1 + (3 * k), &t.herm[k]);
        put(places[10].1 + (4 * k), &t.rec[k]);
    }
    put(places[11].1, &t.add);
    put(places[12].1, &t.count);
    put(places[13].1, &t.at);
    b
}

/// `engine/kernel/src_s4b/98b_table4b.wat`.
pub fn table_wat() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4b.rs: STO-3G and aug-cc-pVDZ for hydrogen and oxygen as \
         published, and the \
         index tables of wide4.rs, laid out as its TABLE_AT says\n",
        &table_bytes(),
    )
}

/// `engine/kernel/src_s4k/98b_table4k.wat`.
pub fn table_wat_k() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4a.rs: STO-3G and aug-cc-pVDZ for hydrogen, oxygen and \
         nitrogen as published, and the index tables of wide4.rs, laid out as its PARTS_K says\n",
        &bytes_of(&S4K, &PARTS_K),
    )
}

fn wat_of(head: &str, bytes: &[u8]) -> String {
    let mut out = String::from(head);
    out.push_str(&format!("(data (i32.const 0x{TABLE_AT:X}) \""));
    for v in bytes {
        out.push_str(&format!("\\{v:02x}"));
    }
    out.push_str("\")\n");
    out
}

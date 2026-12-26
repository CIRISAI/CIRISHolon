//! The fit of the molecule's law (`engine/kernel/briefs/CROSSING.md`, brief 13, B2 and B3): from the map's bytes to
//! the table of the crossing, the constants of the law and record 2 of the law's bank.
//!
//! The map holds 65 pairs of waters, one of them held out, and 48 readings of the exclusion step. Five steps run in
//! order: the walls, the crossing's exponent, its table, the contacts, the blend's rate. `src_s5x/9w_fit5.wat` is
//! this file typed by hand, operation for operation.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential (`atom4::exp_k`). The
//! parentheses of an expression are its order. A sum starts at 0.0 and takes its terms in ascending order.
//! `Work::dot` and `Work::along` sum in two lanes: the even places, the odd places, then the odd sum added to the
//! even one. No other sum takes lanes. A loop that stores place by place takes two lanes in the kernel with the same
//! bits.
//!
//! **The signs.** The crossing and the contacts lower a pair's energy. Their readings are held with the sign turned,
//! so every amplitude, every sum and every site's depth is a positive number.
//!
//! **The map**, `$XMAP5`, 18,144 bytes: `pairs` i32 @0 = 65, `fitted` i32 @4 = 64, `walls` i32 @8 = 48, `source` i32
//! @12, the charge `q` f64 @16, zeros to @64. Then 113 rows of 160 bytes: the 64 fitted pairs, the pair held out (row
//! 64), the 48 readings (rows 65 to 112). A row is twenty f64: the donor's O, H, H and the acceptor's, each x, y, z
//! in bohr, then two numbers in hartree. For a pair they are `E - E_A - E_B` and `E - E_no`. For a reading they are
//! `E_HL - E_A - E_B - E_es` and 0.0. The fit reads `q` and the rows. Its counts are constants of the text.
//!
//! **What it writes.** The five steps write `$XWORK5` alone. When all five stand, 3,072 bytes are copied to
//! `$XTAB5`, 1,024 to `$XCON5` and record 2 is written. A refused fit leaves those three as they were. The one
//! refusal of this file is code 3: a system without a pivot, an axis of the box without a width, a walk of more than
//! 128 separations, or no pair that sets the blend's rate.
//!
//! `$XTAB5`: `n` i32 @0, `c0` f64 @8, `beta` @16, the box `lo` 4 f64 @32 and `rng` 4 f64 @64, the tail's constant @96
//! and its four slopes @104, then five columns of 64 f64: the sites' four scaled coordinates @512, @1024, @1536 and
//! @2048, the weights @2560, zeros past `n`. Every other byte is zero.
//!
//! `$XCON5`: 48 f64, word `k` at `8 k`, then the five digests, i64 @512 to @544. Every other byte is zero.
//!
//! | k | word |
//! |---|---|
//! | 0 to 5 | the walls: `a_oo`, `b_oo`, `a_oh`, `b_oh`, `a_hh`, `b_hh` (hartree and one over bohr) |
//! | 6, 7, 8 | the least distance O-O, H-O and H-H over the 48 readings (bohr) |
//! | 9 | the walls' weighted square |
//! | 10, 11, 12 | `c0` (one over bohr), its amplitude (hartree), its weighted square |
//! | 13, 14 | the number of sites, the largest spread of a site (hartree) |
//! | 15 to 18 | the contacts: `p_oh`, `c_oh`, `p_hh`, `c_hh` (hartree and one over bohr) |
//! | 19 | the contacts' weighted square |
//! | 20, 21 | the caps of `p_oh` and of `p_hh` at those rates (hartree) |
//! | 22, 23 | the table's deepest energy at the H-O walk's first separation and at 0.5 bohr, under 0 (hartree) |
//! | 24 to 27 | `beta` (one over bohr), the pair that sets it, its `f`, its `r2 - r1` (bohr) |
//! | 28, 29 | the map's `source` and its `q` (e) |
//! | 30 to 47 | 0.0 |
//!
//! Record 2 is record 1's 320 bytes with `id` 2, `cols` 253 and thirteen words of its own: the step `dt`, a quarter
//! of record 1's (choice 7), `q0 = -(2 q)` and `q1 = q` of the map, `a` and `b` of the three slots, `p` and `c` of
//! slots 1 and 2. On the engine's map the two charges are record 1's by bits.
//!
//! **The work area**, `$XWORK5`, 589,824 bytes, in bytes from its base. All of it is zero when a fit starts: the
//! kernel clears it. A digest covers no byte of a region its table leaves out, so those are the kernel's to lay
//! another way: `NIL` to `SX`, `R2`, `SUM` to `SOL`, `CK`.
//!
//! | at | name | f64 | holds |
//! |---|---|---|---|
//! | 0x00000 | `NIL` | 64 | zeros, for all of a fit |
//! | 0x00200 | `ROW` | 64 | a row times its weights |
//! | 0x00400 | `BR` | 64 | a site's square of the first scaled difference, at the reading's separation |
//! | 0x00600 | `BC` | 64 | the same with the second one's square added |
//! | 0x00800 | `BP` | 64 | the same with the third one's square added |
//! | 0x00A00 | `VN` | 16 | 0 to 8 a line's first readings, 12 the weights' sizes summed, 13 to 15 the best place |
//! | 0x00A80 | `FAR` | 16 | the nine distances to the acceptor 40 bohr on |
//! | 0x01100 | `CH` | 64 | one rate's H-O sums at the 64 pairs |
//! | 0x01300 | `YV` | 48 | the readings |
//! | 0x01480 | `WY` | 48 | their weights |
//! | 0x01600 | `DW` | 432 | their distances, nine a reading |
//! | 0x02380 | `SX` | 10,224 | the walls' sums, `48 (71 c + i) + g`: class, rate, reading |
//! | 0x16300 | `D` | 213 | the normal matrix's diagonal, `71 c + i` |
//! | 0x169A8 | `V` | 213 | its right side, `71 c + i` |
//! | 0x17050 | `X` | 15,123 | its three blocks (O-O, H-O), (O-O, H-H), (H-O, H-H), `5041 b + 71 i + j` |
//! | 0x348E8 | `Q1` | 5,041 | the least weighted square over the H-H rates, `71 i + j` |
//! | 0x3E680 | `R2` | 15,123 | the weighted squares of two classes alone, laid as `X` |
//! | 0x5BF40 | `WP` | 64 | the pairs' weights |
//! | 0x5C140 | `DE` | 64 | their energies |
//! | 0x5C340 | `NX` | 64 | their crossings, the sign turned |
//! | 0x5C540 | `DP` | 576 | their distances, nine a pair |
//! | 0x5D740 | `YC` | 1,024 | their contacts' coordinates, `16 g + 4 k + j` |
//! | 0x5F740 | `Q2` | 176 | the weighted square at each rate of the exponent |
//! | 0x5FCC0 | `Y4` | 256 | the shortest contact's coordinates, `4 g + j` |
//! | 0x604C0 | `SI` | 64 | the site of each pair |
//! | 0x606C0 | `VAL` | 64 | the depth of each site: the mean of its pairs' `NX` |
//! | 0x608C0 | `SUM`, `CNT`, `TOP`, `LOW`, `RS` | 5 x 64 | a site's sum, count, greatest, least and separation |
//! | 0x612C0 | `M` | 4,830 | the table's system, 69 rows of 70, the right side after the unknowns |
//! | 0x6A9C0 | `SOL` | 72 | its solution |
//! | 0x6AC00 | `TAB` | 384 | `$XTAB5`'s bytes |
//! | 0x6B800 | `CON` | 128 | `$XCON5`'s bytes |
//! | 0x6BC00 | `T` | 64 | what the field, the walls and the table leave of a pair, the sign turned |
//! | 0x6BE00 | `RH`, `UH` | 2 x 128 | the H-O walk's separations and its potential |
//! | 0x6C600 | `RK`, `UK` | 2 x 128 | the H-H walk's |
//! | 0x6CE00 | `MH`, `VH`, `PH` | 3 x 176 | H-O by its rate: the diagonal, the right side, the cap |
//! | 0x6DE80 | `MK`, `VK`, `PK` | 3 x 176 | H-H's |
//! | 0x6EF00 | `Q4` | 176 | the least weighted square over the H-H rates, by the H-O rate |
//! | 0x6F480 | `CK` | 11,264 | the H-H sums, `64 j + g`: rate, pair |
//! | 0x85480 | `BG` | 64 | the rate each pair asks of the blend, 0.0 where it asks none |
//!
//! The regions end at 0x85680. No region holds 0x00B00 to 0x01100.
//!
//! **The five digests.** Digest `s` is taken at the end of step `s`. It is one FNV-1a 64 over a run of the work area
//! and then over the step's own words of `CON`, each double's low byte first.
//!
//! | s | the run: from, f64 | the regions in it | then `CON`'s words |
//! |---|---|---|---|
//! | 1 | `D`, 20,590 | `D`, `V`, `X`, `Q1` | 0 to 9 |
//! | 2 | `WP`, 1,968 | `WP`, `DE`, `NX`, `DP`, `YC`, `Q2` | 10 to 12 |
//! | 3 | `Y4`, 384, then `TAB`, 384 | `Y4`, `SI`, `VAL`, then the table's 3,072 bytes with `beta` 0.0 | 13, 14 |
//! | 4 | `T`, 1,808 | `T`, `RH`, `UH`, `RK`, `UK`, `MH`, `VH`, `PH`, `MK`, `VK`, `PK`, `Q4` | 15 to 23 |
//! | 5 | `BG`, 64 | `BG` | 24 to 27 |

use crate::atom4::exp_k;
use crate::nucleus3::fnv_bytes;

// ------------------------------------------------------------------------------------------- the sizes (B1, B2)

/// The bytes of the map, of `$XTAB5`, of `$XCON5`, of a record of the bank and of `$XWORK5`.
pub const MAP_BYTES: usize = 18_144;
pub const TAB_BYTES: usize = 3_072;
pub const CON_BYTES: usize = 1_024;
pub const REC_BYTES: usize = 320;
pub const WORK_BYTES: usize = 589_824;

/// The fitted pairs, the exclusion's readings, a wall's rates and the rates of the crossing and of the contacts.
const NP: usize = 64;
const NR: usize = 48;
const NB: usize = 71;
const NC: usize = 176;
/// The rows of the map before the exclusion's.
const PAIRS: usize = 65;

/// The least size of a pair's energy in its weight (hartree).
const LEAST: f64 = 5e-3;
/// What a walk rises by and is still admitted: kT at 293 K (hartree).
const KT: f64 = 9.278758e-4;
/// The acceptor's shift along x in the field's far copy (bohr).
const AWAY: f64 = 40.0;
/// The walk's step and its end (bohr).
const STEP: f64 = 0.05;
const END: f64 = 0.5;
/// The most places a walk holds.
const WALK: usize = 128;
/// ln 2, 0x1.62e42fefa39efp-1.
const LN2: f64 = std::f64::consts::LN_2;

/// The nine distances of a pair: the first one of each class and their number, O-O, H-O, H-H.
const FIRST: [usize; 3] = [0, 1, 5];
const COUNT: [usize; 3] = [1, 4, 4];

// The regions of the work area, in f64 from its base. The check of `examples/map5x.rs` reads some of them.
pub const NIL: usize = 0x00000 / 8;
pub const ROW: usize = 0x00200 / 8;
pub const BR: usize = 0x00400 / 8;
pub const BC: usize = 0x00600 / 8;
pub const BP: usize = 0x00800 / 8;
pub const VN: usize = 0x00A00 / 8;
pub const FAR: usize = 0x00A80 / 8;
pub const CH: usize = 0x01100 / 8;
pub const YV: usize = 0x01300 / 8;
pub const WY: usize = 0x01480 / 8;
pub const DW: usize = 0x01600 / 8;
pub const SX: usize = 0x02380 / 8;
pub const D: usize = 0x16300 / 8;
pub const V: usize = 0x169A8 / 8;
pub const X: usize = 0x17050 / 8;
pub const Q1: usize = 0x348E8 / 8;
pub const R2: usize = 0x3E680 / 8;
pub const WP: usize = 0x5BF40 / 8;
pub const DE: usize = 0x5C140 / 8;
pub const NX: usize = 0x5C340 / 8;
pub const DP: usize = 0x5C540 / 8;
pub const YC: usize = 0x5D740 / 8;
pub const Q2: usize = 0x5F740 / 8;
pub const Y4: usize = 0x5FCC0 / 8;
pub const SI: usize = 0x604C0 / 8;
pub const VAL: usize = 0x606C0 / 8;
pub const SUM: usize = 0x608C0 / 8;
pub const CNT: usize = 0x60AC0 / 8;
pub const TOP: usize = 0x60CC0 / 8;
pub const LOW: usize = 0x60EC0 / 8;
pub const RS: usize = 0x610C0 / 8;
pub const M: usize = 0x612C0 / 8;
pub const SOL: usize = 0x6A9C0 / 8;
pub const TAB: usize = 0x6AC00 / 8;
pub const CON: usize = 0x6B800 / 8;
pub const T: usize = 0x6BC00 / 8;
pub const RH: usize = 0x6BE00 / 8;
pub const UH: usize = 0x6C200 / 8;
pub const RK: usize = 0x6C600 / 8;
pub const UK: usize = 0x6CA00 / 8;
pub const MH: usize = 0x6CE00 / 8;
pub const VH: usize = 0x6D380 / 8;
pub const PH: usize = 0x6D900 / 8;
pub const MK: usize = 0x6DE80 / 8;
pub const VK: usize = 0x6E400 / 8;
pub const PK: usize = 0x6E980 / 8;
pub const Q4: usize = 0x6EF00 / 8;
pub const CK: usize = 0x6F480 / 8;
pub const BG: usize = 0x85480 / 8;

// `VN`'s last four words: the sum of the weights' sizes, then the cosine, p and q of a scan's best place.
const SIZES: usize = VN + 12;
const AT: usize = VN + 13;

// `$XTAB5`'s words from `TAB`: the box, the tail, the sites' four columns (64 apart) and the weights.
const LO: usize = TAB + 4;
const RNG: usize = TAB + 8;
const TAIL: usize = TAB + 12;
const SITE: usize = TAB + 64;
const WT: usize = TAB + 320;

// ------------------------------------------------------------------------------------------- the fit

/// What a fit gives: the bytes of `$XTAB5` and of `$XCON5`, record 2 and the five digests (`$XCON5` holds them too).
#[derive(Clone, Debug)]
pub struct Fit {
    pub tab: Vec<u8>,
    pub con: Vec<u8>,
    pub rec: Vec<u8>,
    pub digests: [u64; 5],
}

/// `x_fit` past its first two refusals: the five steps on the map's bytes, then the table, the constants and record
/// 2, formed on record 1's bytes. `None` is code 3.
pub fn fit(map: &[u8], record1: &[u8]) -> Option<Fit> {
    let mut f = Work::new(map);
    if f.walls() && f.exponent() && f.table() && f.contacts() && f.rate() {
        Some(f.done(record1))
    } else {
        None
    }
}

/// The map and the work area as flat arrays of f64. A step returns false for code 3.
#[derive(Clone, Debug)]
pub struct Work {
    /// The map: row `r` starts at word `8 + 20 r`, site `s` of it `3 s` on, its two readings at 18 and 19.
    pub m: Vec<f64>,
    /// The work area.
    pub w: Vec<f64>,
    /// What a line's bound keeps for the rounding: 1e-9. At infinity [`Work::scan`] reads every place. The kernel
    /// holds the number alone; `examples/map5x.rs` reads both and the digests are one.
    pub margin: f64,
}

impl Work {
    pub fn new(map: &[u8]) -> Work {
        assert_eq!(map.len(), MAP_BYTES);
        let mut m = vec![0.0; MAP_BYTES / 8];
        for k in 0..m.len() {
            m[k] = f64::from_le_bytes(map[8 * k..8 * k + 8].try_into().unwrap());
        }
        Work { m, w: vec![0.0; WORK_BYTES / 8], margin: 1e-9 }
    }

    // --------------------------------------------------------------------------------- the shared lines

    /// `Σ a b` over `n` places of the work area, `n` even, in two lanes.
    fn dot(&self, a: usize, b: usize, n: usize) -> f64 {
        let (a, b) = (&self.w[a..a + n], &self.w[b..b + n]);
        let (mut s0, mut s1) = (0.0, 0.0);
        let mut g = 0;
        while g < n {
            s0 = s0 + (a[g] * b[g]);
            s1 = s1 + (a[g + 1] * b[g + 1]);
            g += 2;
        }
        s0 + s1
    }

    /// `to = a b` place by place over `n` places.
    fn times(&mut self, a: usize, b: usize, to: usize, n: usize) {
        for g in 0..n {
            self.w[to + g] = self.w[a + g] * self.w[b + g];
        }
    }

    /// `Σ e^(-c d)` over the `n` distances `d` from `at` on.
    fn decay(&self, at: usize, n: usize, c: f64) -> f64 {
        let mut s = 0.0;
        for k in 0..n {
            s = s + exp_k(-(c * self.w[at + k]));
        }
        s
    }

    /// The distance from the donor's site `a` to the acceptor's site `b` in row `r`, the acceptor `by` on along x.
    fn dist(&self, r: usize, a: usize, b: usize, by: f64) -> f64 {
        let p = (8 + (20 * r)) + (3 * a);
        let q = (17 + (20 * r)) + (3 * b);
        let dx = self.m[p] - (self.m[q] + by);
        let dy = self.m[p + 1] - self.m[q + 1];
        let dz = self.m[p + 2] - self.m[q + 2];
        (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt()
    }

    /// The nine distances of row `r`, to `at`: O-O, the donor's two H to the acceptor's O, the donor's O to the
    /// acceptor's two H, the four H-H.
    fn nine(&mut self, r: usize, by: f64, at: usize) {
        self.w[at] = self.dist(r, 0, 0, by);
        self.w[at + 1] = self.dist(r, 1, 0, by);
        self.w[at + 2] = self.dist(r, 2, 0, by);
        self.w[at + 3] = self.dist(r, 0, 1, by);
        self.w[at + 4] = self.dist(r, 0, 2, by);
        self.w[at + 5] = self.dist(r, 1, 1, by);
        self.w[at + 6] = self.dist(r, 1, 2, by);
        self.w[at + 7] = self.dist(r, 2, 1, by);
        self.w[at + 8] = self.dist(r, 2, 2, by);
    }

    /// Digest `s`, counted from 0: the runs `(from, f64)` of the work area in order. It lands in `CON`.
    fn digest(&mut self, s: usize, runs: &[(usize, usize)]) {
        let mut b = Vec::new();
        for &(from, n) in runs {
            for g in 0..n {
                b.extend_from_slice(&self.w[from + g].to_le_bytes());
            }
        }
        self.w[CON + 64 + s] = f64::from_bits(fnv_bytes(&b));
    }

    // --------------------------------------------------------------------------------- 1, the walls

    /// Three amplitudes and three rates on the 48 readings, by the least weighted square over 71 rates a class. No
    /// amplitude is under 0: the most negative is dropped and the rest solved again. The first triple wins a tie.
    pub fn walls(&mut self) -> bool {
        for g in 0..NR {
            self.nine(PAIRS + g, 0.0, DW + (9 * g));
            let y = self.m[(8 + (20 * (PAIRS + g))) + 18];
            self.w[YV + g] = y;
            self.w[WY + g] = 1.0 / (y * y);
        }
        // the least distance of each class
        for c in 0..3 {
            let mut least = f64::INFINITY;
            for g in 0..NR {
                for k in FIRST[c]..(FIRST[c] + COUNT[c]) {
                    let d = self.w[(DW + (9 * g)) + k];
                    if d < least {
                        least = d;
                    }
                }
            }
            self.w[(CON + 6) + c] = least;
        }
        // the sums, then the normal matrix's diagonal, its right side and its three blocks
        for c in 0..3 {
            for i in 0..NB {
                let b = ((10 + i) as f64) * 0.05;
                for g in 0..NR {
                    let s = self.decay((DW + (9 * g)) + FIRST[c], COUNT[c], b);
                    self.w[(SX + (NR * ((NB * c) + i))) + g] = s;
                }
            }
        }
        for c in 0..3 {
            for i in 0..NB {
                let a = SX + (NR * ((NB * c) + i));
                self.times(WY, a, ROW, NR);
                self.w[(D + (NB * c)) + i] = self.dot(ROW, a, NR);
                self.w[(V + (NB * c)) + i] = self.dot(ROW, YV, NR);
                // block 0 is (0, 1), block 1 is (0, 2), block 2 is (1, 2)
                for p in (c + 1)..3 {
                    let block = X + ((NB * NB) * ((c + p) - 1));
                    for j in 0..NB {
                        self.w[(block + (NB * i)) + j] = self.dot(ROW, SX + (NR * ((NB * p) + j)), NR);
                    }
                }
            }
        }
        self.times(WY, YV, ROW, NR);
        let syy = self.dot(ROW, YV, NR);
        // the least square of two classes alone, block by block
        for block in 0..3 {
            for i in 0..NB {
                for j in 0..NB {
                    self.w[((R2 + ((NB * NB) * block)) + (NB * i)) + j] = self.two(block, i, j, syy).0;
                }
            }
        }
        // the 357,911 triples: rows 0 and 1 of the elimination are formed outside the loop over k
        let w = &mut self.w;
        let mut best = f64::INFINITY;
        let (mut bi, mut bj, mut bk) = (0, 0, 0);
        let (mut a0, mut a1, mut a2) = (0.0, 0.0, 0.0);
        for i in 0..NB {
            let v0 = w[V + i];
            let u0 = 1.0 / w[D + i];
            let y0 = v0 * u0;
            let r0 = syy - (v0 * y0);
            for j in 0..NB {
                let x01 = w[(X + (NB * i)) + j];
                let l1 = x01 * u0;
                let d1 = w[(D + NB) + j] - (l1 * x01);
                let z1 = w[(V + NB) + j] - (l1 * v0);
                let u1 = 1.0 / d1;
                let y1 = z1 * u1;
                let r1 = r0 - (z1 * y1);
                let mut least = f64::INFINITY;
                if d1 > 0.0 {
                    for k in 0..NB {
                        let x02 = w[((X + (NB * NB)) + (NB * i)) + k];
                        let x12 = w[((X + (2 * (NB * NB))) + (NB * j)) + k];
                        let l2 = x02 * u0;
                        let e = x12 - (l1 * x02);
                        let m2 = e * u1;
                        let d2 = (w[(D + (2 * NB)) + k] - (l2 * x02)) - (m2 * e);
                        let z2 = (w[(V + (2 * NB)) + k] - (l2 * v0)) - (m2 * z1);
                        // a triple without a pivot is passed over
                        if d2 > 0.0 {
                            let p2 = z2 / d2;
                            let p1 = y1 - (m2 * p2);
                            let p0 = (y0 - (l1 * p1)) - (l2 * p2);
                            let q = if p0 >= 0.0 && p1 >= 0.0 && p2 >= 0.0 {
                                r1 - (z2 * p2)
                            } else if p0 <= p1 && p0 <= p2 {
                                w[((R2 + (2 * (NB * NB))) + (NB * j)) + k]
                            } else if p1 <= p2 {
                                w[((R2 + (NB * NB)) + (NB * i)) + k]
                            } else {
                                w[(R2 + (NB * i)) + j]
                            };
                            if q < least {
                                least = q;
                            }
                            if q < best {
                                best = q;
                                (bi, bj, bk) = (i, j, k);
                                (a0, a1, a2) = (p0, p1, p2);
                            }
                        }
                    }
                }
                w[(Q1 + (NB * i)) + j] = least;
            }
        }
        if !(best < f64::INFINITY) {
            return false;
        }
        // where the winner has an amplitude under 0, the two classes left have theirs from their own system
        if !(a0 >= 0.0 && a1 >= 0.0 && a2 >= 0.0) {
            if a0 <= a1 && a0 <= a2 {
                let (_, p, q) = self.two(2, bj, bk, syy);
                (a0, a1, a2) = (0.0, p, q);
            } else if a1 <= a2 {
                let (_, p, q) = self.two(1, bi, bk, syy);
                (a0, a1, a2) = (p, 0.0, q);
            } else {
                let (_, p, q) = self.two(0, bi, bj, syy);
                (a0, a1, a2) = (p, q, 0.0);
            }
        }
        self.w[CON] = a0;
        self.w[CON + 1] = ((10 + bi) as f64) * 0.05;
        self.w[CON + 2] = a1;
        self.w[CON + 3] = ((10 + bj) as f64) * 0.05;
        self.w[CON + 4] = a2;
        self.w[CON + 5] = ((10 + bk) as f64) * 0.05;
        self.w[CON + 9] = best;
        self.digest(0, &[(D, 20_590), (CON, 10)]);
        true
    }

    /// Two classes alone, those of `block` at rates `i` and `j`: the least square and the two amplitudes, none under
    /// 0. The square is infinite where there is no pivot.
    fn two(&self, block: usize, i: usize, j: usize, syy: f64) -> (f64, f64, f64) {
        // block 0 holds classes 0 and 1, block 1 classes 0 and 2, block 2 classes 1 and 2
        let p = if block == 2 { 1 } else { 0 };
        let q = if block == 0 { 1 } else { 2 };
        let d0 = self.w[(D + (NB * p)) + i];
        let v0 = self.w[(V + (NB * p)) + i];
        let d1 = self.w[(D + (NB * q)) + j];
        let v1 = self.w[(V + (NB * q)) + j];
        let x = self.w[((X + ((NB * NB) * block)) + (NB * i)) + j];
        let u0 = 1.0 / d0;
        let y0 = v0 * u0;
        let l = x * u0;
        let e = d1 - (l * x);
        let z = v1 - (l * v0);
        if !(e > 0.0) {
            return (f64::INFINITY, 0.0, 0.0);
        }
        let p1 = z / e;
        let p0 = y0 - (l * p1);
        if p0 >= 0.0 && p1 >= 0.0 {
            return ((syy - (v0 * y0)) - (z * p1), p0, p1);
        }
        // the more negative one is dropped, the first on a tie, and the other stands alone, at 0 or over
        if p0 <= p1 {
            let a = v1 / d1;
            if a >= 0.0 {
                (syy - (v1 * a), 0.0, a)
            } else {
                (syy, 0.0, 0.0)
            }
        } else if y0 >= 0.0 {
            (syy - (v0 * y0), y0, 0.0)
        } else {
            (syy, 0.0, 0.0)
        }
    }

    // --------------------------------------------------------------------------------- 2, the crossing's exponent

    /// One amplitude on `Σ e^(-c r) ((1 - cos θ) / 2)` over a pair's four contacts, at 176 rates: the rate with the
    /// least weighted square is `c0`, the first on a tie.
    pub fn exponent(&mut self) -> bool {
        for g in 0..NP {
            self.nine(g, 0.0, DP + (9 * g));
            let row = 8 + (20 * g);
            let de = self.m[row + 18];
            let mut size = de.abs();
            if size < LEAST {
                size = LEAST;
            }
            self.w[WP + g] = 1.0 / (size * size);
            self.w[DE + g] = de;
            self.w[NX + g] = -self.m[row + 19];
            for k in 0..4 {
                self.contact(g, k, (YC + (16 * g)) + (4 * k));
            }
        }
        let mut best = f64::INFINITY;
        for i in 0..NC {
            let c = ((25 + i) as f64) * 0.02;
            for g in 0..NP {
                let y = YC + (16 * g);
                let mut s = 0.0;
                for k in 0..4 {
                    let turn = (1.0 - self.w[(y + (4 * k)) + 1]) * 0.5;
                    s = s + (exp_k(-(c * self.w[y + (4 * k)])) * turn);
                }
                self.w[CH + g] = s;
            }
            self.times(WP, CH, ROW, NP);
            let mut p = self.dot(ROW, NX, NP) / self.dot(ROW, CH, NP);
            if !(p > 0.0) {
                p = 0.0;
            }
            for g in 0..NP {
                self.w[CH + g] = self.w[NX + g] - (p * self.w[CH + g]);
            }
            self.times(WP, CH, ROW, NP);
            let q = self.dot(ROW, CH, NP);
            self.w[Q2 + i] = q;
            if q < best {
                best = q;
                self.w[CON + 10] = c;
                self.w[CON + 11] = p;
                self.w[CON + 12] = q;
            }
        }
        self.digest(1, &[(WP, 1_968), (CON + 10, 3)]);
        best < f64::INFINITY
    }

    /// The four coordinates of contact `k` of row `r` (B4), to `at`: the distance H to the acceptor's O (bohr), the
    /// cosine at the hydrogen, the contact's direction `u` along the acceptor's bisector, `2 (u·n)² + (u·b)² - 1`.
    /// Contacts 0 and 1 are the donor's hydrogens, 2 and 3 the acceptor's: there the two waters change their parts.
    pub fn contact(&mut self, r: usize, k: usize, at: usize) {
        let row = 8 + (20 * r);
        // the first words of the hydrogen, of the oxygen it points at and of its own oxygen
        let (h, o, e) = if k < 2 { (row + (3 * (1 + k)), row + 9, row) } else { (row + (3 * (2 + k)), row, row + 9) };
        let d = self.less(h, o);
        let len = long(d);
        let id = 1.0 / len;
        let u = [d[0] * id, d[1] * id, d[2] * id];
        let a = self.less(e, h);
        let b = self.less(o, h);
        let mut cd = dot3(a, b) / (long(a) * long(b));
        if cd < -1.0 {
            cd = -1.0;
        }
        if cd > 1.0 {
            cd = 1.0;
        }
        // the acceptor's bisector and its normal
        let v = self.less(o + 3, o);
        let z = self.less(o + 6, o);
        let s = [v[0] + z[0], v[1] + z[1], v[2] + z[2]];
        let is = 1.0 / long(s);
        let n =
            [(v[1] * z[2]) - (v[2] * z[1]), (v[2] * z[0]) - (v[0] * z[2]), (v[0] * z[1]) - (v[1] * z[0])];
        let jn = 1.0 / long(n);
        let p = dot3(u, [s[0] * is, s[1] * is, s[2] * is]);
        let un = dot3(u, [n[0] * jn, n[1] * jn, n[2] * jn]);
        self.w[at] = len;
        self.w[at + 1] = cd;
        self.w[at + 2] = p;
        self.w[at + 3] = (((2.0 * un) * un) + (p * p)) - 1.0;
    }

    /// The three coordinates at word `a` of the map less those at word `b`.
    fn less(&self, a: usize, b: usize) -> [f64; 3] {
        [self.m[a] - self.m[b], self.m[a + 1] - self.m[b + 1], self.m[a + 2] - self.m[b + 2]]
    }

    // --------------------------------------------------------------------------------- 3, the table

    /// The spline through the shortest contacts: the box, the sites, the weights and the tail.
    pub fn table(&mut self) -> bool {
        // each pair's shortest contact, the first on a tie
        for g in 0..NP {
            let y = YC + (16 * g);
            let mut k = 0;
            for i in 1..4 {
                if self.w[y + (4 * i)] < self.w[y + (4 * k)] {
                    k = i;
                }
            }
            for j in 0..4 {
                self.w[(Y4 + (4 * g)) + j] = self.w[(y + (4 * k)) + j];
            }
        }
        for j in 0..4 {
            let mut lo = self.w[Y4 + j];
            let mut hi = lo;
            for g in 1..NP {
                let y = self.w[(Y4 + (4 * g)) + j];
                if y < lo {
                    lo = y;
                }
                if y > hi {
                    hi = y;
                }
            }
            self.w[LO + j] = lo;
            self.w[RNG + j] = hi - lo;
            if !(hi > lo) {
                return false;
            }
        }
        // the sites: a pair nearer than 1e-9 to an earlier site joins the first such
        let mut n = 0;
        for g in 0..NP {
            let y = Y4 + (4 * g);
            let (s0, s1) = (self.scaled(0, self.w[y]), self.scaled(1, self.w[y + 1]));
            let (s2, s3) = (self.scaled(2, self.w[y + 2]), self.scaled(3, self.w[y + 3]));
            let mut t = 0;
            while t < n {
                let d0 = s0 - self.w[SITE + t];
                let d1 = s1 - self.w[(SITE + 64) + t];
                let d2 = s2 - self.w[(SITE + 128) + t];
                let d3 = s3 - self.w[(SITE + 192) + t];
                if ((((d0 * d0) + (d1 * d1)) + (d2 * d2)) + (d3 * d3)).sqrt() < 1e-9 {
                    break;
                }
                t += 1;
            }
            let v = self.w[NX + g];
            if t == n {
                n += 1;
                self.w[SITE + t] = s0;
                self.w[(SITE + 64) + t] = s1;
                self.w[(SITE + 128) + t] = s2;
                self.w[(SITE + 192) + t] = s3;
                self.w[RS + t] = self.w[y];
                self.w[TOP + t] = v;
                self.w[LOW + t] = v;
            }
            self.w[SUM + t] = self.w[SUM + t] + v;
            self.w[CNT + t] = self.w[CNT + t] + 1.0;
            if v > self.w[TOP + t] {
                self.w[TOP + t] = v;
            }
            if v < self.w[LOW + t] {
                self.w[LOW + t] = v;
            }
            self.w[SI + g] = t as f64;
        }
        let mut spread = 0.0;
        for t in 0..n {
            self.w[VAL + t] = self.w[SUM + t] / self.w[CNT + t];
            let s = self.w[TOP + t] - self.w[LOW + t];
            if s > spread {
                spread = s;
            }
        }
        // the system: a row a site, then the tail's five. Row r is at 70 r, its right side after the unknowns
        let c0 = self.w[CON + 10];
        let size = n + 5;
        for i in 0..n {
            let row = M + (70 * i);
            self.lay(NIL, BR, 0, self.w[SITE + i]);
            self.lay(BR, BC, 1, self.w[(SITE + 64) + i]);
            self.lay(BC, BP, 2, self.w[(SITE + 128) + i]);
            for t in 0..n {
                let d = self.w[(SITE + 192) + i] - self.w[(SITE + 192) + t];
                let q = self.w[BP + t] + (d * d);
                self.w[row + t] = q * q.sqrt();
            }
            self.w[row + n] = 1.0;
            for j in 0..4 {
                self.w[((row + n) + 1) + j] = self.w[(SITE + (64 * j)) + i];
            }
            self.w[row + size] = self.w[VAL + i] * exp_k(c0 * self.w[RS + i]);
        }
        for t in 0..n {
            self.w[(M + (70 * n)) + t] = 1.0;
            for j in 0..4 {
                self.w[(M + (70 * ((n + 1) + j))) + t] = self.w[(SITE + (64 * j)) + t];
            }
        }
        if !self.solve(size) {
            return false;
        }
        for t in 0..n {
            self.w[WT + t] = self.w[SOL + t];
        }
        for j in 0..5 {
            self.w[TAIL + j] = self.w[(SOL + n) + j];
        }
        // `n` is an i32 in the word's low half
        self.w[TAB] = f64::from_bits(n as u64);
        self.w[TAB + 1] = c0;
        self.w[CON + 13] = n as f64;
        self.w[CON + 14] = spread;
        self.digest(2, &[(Y4, 384), (TAB, 384), (CON + 13, 2)]);
        true
    }

    /// Coordinate `j` in the box.
    fn scaled(&self, j: usize, y: f64) -> f64 {
        (y - self.w[LO + j]) / self.w[RNG + j]
    }

    /// `to = from + (s - site)²` on axis `j`, over 64 places.
    fn lay(&mut self, from: usize, to: usize, j: usize, s: f64) {
        for t in 0..64 {
            let d = s - self.w[(SITE + (64 * j)) + t];
            self.w[to + t] = self.w[from + t] + (d * d);
        }
    }

    /// The system of `size` at `M`, by elimination with the largest pivot of each column, the first on a tie. The
    /// unknowns land in `SOL`. False without a pivot.
    fn solve(&mut self, size: usize) -> bool {
        let w = &mut self.w;
        for c in 0..size {
            let mut p = c;
            for r in (c + 1)..size {
                if w[(M + (70 * r)) + c].abs() > w[(M + (70 * p)) + c].abs() {
                    p = r;
                }
            }
            if !(w[(M + (70 * p)) + c].abs() > 0.0) {
                return false;
            }
            if p != c {
                for j in c..(size + 1) {
                    let x = w[(M + (70 * c)) + j];
                    w[(M + (70 * c)) + j] = w[(M + (70 * p)) + j];
                    w[(M + (70 * p)) + j] = x;
                }
            }
            for r in (c + 1)..size {
                let f = w[(M + (70 * r)) + c] / w[(M + (70 * c)) + c];
                for j in (c + 1)..(size + 1) {
                    w[(M + (70 * r)) + j] = w[(M + (70 * r)) + j] - (f * w[(M + (70 * c)) + j]);
                }
            }
        }
        for i in (0..size).rev() {
            let mut s = w[(M + (70 * i)) + size];
            for j in (i + 1)..size {
                s = s - (w[(M + (70 * i)) + j] * w[SOL + j]);
            }
            w[SOL + i] = s / w[(M + (70 * i)) + i];
        }
        true
    }

    // --------------------------------------------------------------------------------- 4, the contacts

    /// Two amplitudes and two rates, H-O and H-H, on what the field, the walls and the table leave, under the caps of
    /// the two walks. The least weighted square over 176 rates a class wins, the first on a tie.
    pub fn contacts(&mut self) -> bool {
        let q = self.m[2];
        let qo = -(2.0 * q);
        let c0 = self.w[CON + 10];
        for g in 0..NP {
            self.nine(g, AWAY, FAR);
            let mut field = 0.0;
            let mut wall = 0.0;
            for c in 0..3 {
                let qq = if c == 0 { qo * qo } else if c == 1 { qo * q } else { q * q };
                for k in FIRST[c]..(FIRST[c] + COUNT[c]) {
                    let d = self.w[(DP + (9 * g)) + k];
                    field = field + (qq * ((1.0 / d) - (1.0 / self.w[FAR + k])));
                    wall = wall + (self.w[CON + (2 * c)] * exp_k(-(self.w[(CON + (2 * c)) + 1] * d)));
                }
            }
            let y = Y4 + (4 * g);
            let (y0, y1, y2, y3) = (self.w[y], self.w[y + 1], self.w[y + 2], self.w[y + 3]);
            let head = self.lay_r(y0);
            let hc = self.lay_c(head, y1);
            let hp = self.lay_p(hc, y2);
            let deep = self.along(hp, y3) * exp_k(-(c0 * y0));
            self.w[T + g] = -(((self.w[DE + g] - field) - wall) + deep);
        }
        // the two walks, from a class's least distance down to 0.5 bohr, and the potential along each
        let nh = self.walk(RH, self.w[CON + 7]);
        let nk = self.walk(RK, self.w[CON + 8]);
        if nh == 0 || nk == 0 {
            return false;
        }
        let mut sizes = 0.0;
        for t in 0..64 {
            sizes = sizes + self.w[WT + t].abs();
        }
        self.w[SIZES] = sizes;
        for i in 0..nh {
            let r = self.w[RH + i];
            let deep = self.deepest(r);
            let wall = self.w[CON + 2] * exp_k(-(self.w[CON + 3] * r));
            self.w[UH + i] = (wall - deep) - (((2.0 * q) * q) / r);
            if i == 0 {
                self.w[CON + 22] = -deep;
            }
            self.w[CON + 23] = -deep;
        }
        for i in 0..nk {
            let r = self.w[RK + i];
            self.w[UK + i] = (self.w[CON + 4] * exp_k(-(self.w[CON + 5] * r))) + ((q * q) / r);
        }
        // each class at each rate: its cap, its diagonal and its right side
        for j in 0..NC {
            let c = ((25 + j) as f64) * 0.02;
            self.w[PH + j] = self.cap(RH, UH, nh, c);
            self.w[PK + j] = self.cap(RK, UK, nk, c);
            for g in 0..NP {
                self.w[(CK + (64 * j)) + g] = self.decay((DP + (9 * g)) + 5, 4, c);
            }
            self.times(WP, CK + (64 * j), ROW, NP);
            self.w[MK + j] = self.dot(ROW, CK + (64 * j), NP);
            self.w[VK + j] = self.dot(ROW, T, NP);
        }
        self.times(WP, T, ROW, NP);
        let syy = self.dot(ROW, T, NP);
        let mut best = f64::INFINITY;
        for i in 0..NC {
            let c = ((25 + i) as f64) * 0.02;
            for g in 0..NP {
                self.w[CH + g] = self.decay((DP + (9 * g)) + 1, 4, c);
            }
            self.times(WP, CH, ROW, NP);
            self.w[MH + i] = self.dot(ROW, CH, NP);
            self.w[VH + i] = self.dot(ROW, T, NP);
            let mut least = f64::INFINITY;
            for j in 0..NC {
                let cross = self.dot(ROW, CK + (64 * j), NP);
                let (s, x, z) = self.boxed(i, j, cross, syy);
                if s < least {
                    least = s;
                }
                if s < best {
                    best = s;
                    self.w[CON + 15] = x;
                    self.w[CON + 16] = c;
                    self.w[CON + 17] = z;
                    self.w[CON + 18] = ((25 + j) as f64) * 0.02;
                    self.w[CON + 19] = s;
                    self.w[CON + 20] = self.w[PH + i];
                    self.w[CON + 21] = self.w[PK + j];
                }
            }
            self.w[Q4 + i] = least;
        }
        self.digest(3, &[(T, 1_808), (CON + 15, 9)]);
        best < f64::INFINITY
    }

    /// The least of the square over the box `0 <= x <= cap of H-O`, `0 <= z <= cap of H-H`, at rates `i` and `j`: the
    /// square and its two amplitudes. The least of the whole plane where the box holds it, else the best of the box's
    /// four edges, the first on a tie.
    fn boxed(&self, i: usize, j: usize, cross: f64, syy: f64) -> (f64, f64, f64) {
        let (mh, vh, ch) = (self.w[MH + i], self.w[VH + i], self.w[PH + i]);
        let (mk, vk, ck) = (self.w[MK + j], self.w[VK + j], self.w[PK + j]);
        let det = (mh * mk) - (cross * cross);
        let x = ((vh * mk) - (vk * cross)) / det;
        let z = ((vk * mh) - (vh * cross)) / det;
        if det > 0.0 && x >= 0.0 && x <= ch && z >= 0.0 && z <= ck {
            return (square(syy, mh, mk, cross, vh, vk, x, z), x, z);
        }
        let mut best = (f64::INFINITY, 0.0, 0.0);
        for e in 0..4 {
            let (x, z) = if e < 2 {
                let x = if e == 0 { 0.0 } else { ch };
                (x, held((vk - (cross * x)) / mk, ck))
            } else {
                let z = if e == 2 { 0.0 } else { ck };
                (held((vh - (cross * z)) / mh, ch), z)
            };
            let s = square(syy, mh, mk, cross, vh, vk, x, z);
            if s < best.0 {
                best = (s, x, z);
            }
        }
        best
    }

    /// The separations from `r0` down to 0.5 bohr by 0.05, to `at`. Returns their number, 0 for more than 128.
    fn walk(&mut self, at: usize, r0: f64) -> usize {
        let mut r = r0;
        let mut n = 1;
        self.w[at] = r;
        while r != END {
            if n == WALK {
                return 0;
            }
            r = r - STEP;
            if r < END {
                r = END;
            }
            self.w[at + n] = r;
            n += 1;
        }
        n
    }

    /// The amplitude the walk admits at rate `c`: the least of `((u(r) - u(r0)) + kT) / (e^(-c r) - e^(-c r0))` over
    /// its separations past the first, and of `u / e^(-c r)` at the last; 0.0 where that is under 0.
    fn cap(&self, rr: usize, u: usize, n: usize, c: f64) -> f64 {
        let e0 = exp_k(-(c * self.w[rr]));
        let mut e = e0;
        let mut least = f64::INFINITY;
        for i in 1..n {
            e = exp_k(-(c * self.w[rr + i]));
            let a = ((self.w[u + i] - self.w[u]) + KT) / (e - e0);
            if a < least {
                least = a;
            }
        }
        let a = self.w[(u + n) - 1] / e;
        if a < least {
            least = a;
        }
        if least < 0.0 {
            least = 0.0;
        }
        least
    }

    // --------------------------------------------------------------------------------- the spline along its axes

    /// Lays `BR` for the separation `r`. Returns the tail's part so far.
    pub fn lay_r(&mut self, r: f64) -> f64 {
        let s = self.scaled(0, r);
        self.lay(NIL, BR, 0, s);
        self.w[TAIL] + (self.w[TAIL + 1] * s)
    }

    /// Lays `BC` for the cosine `c`.
    pub fn lay_c(&mut self, head: f64, c: f64) -> f64 {
        let s = self.scaled(1, c);
        self.lay(BR, BC, 1, s);
        head + (self.w[TAIL + 2] * s)
    }

    /// Lays `BP` for the third coordinate `p`.
    pub fn lay_p(&mut self, head: f64, p: f64) -> f64 {
        let s = self.scaled(2, p);
        self.lay(BC, BP, 2, s);
        head + (self.w[TAIL + 3] * s)
    }

    /// The spline at the fourth coordinate `q`: `Σ w (d² √d²)` over the sites in two lanes, then the tail. With an
    /// odd number of sites the last odd place is past them: its weight is 0.0.
    pub fn along(&self, head: f64, q: f64) -> f64 {
        let s = self.scaled(3, q);
        let n = self.w[TAB].to_bits() as usize;
        let (b, x, wt) = (&self.w[BP..BP + 64], &self.w[SITE + 192..SITE + 256], &self.w[WT..WT + 64]);
        let (mut s0, mut s1) = (0.0, 0.0);
        let mut t = 0;
        while t < n {
            let d0 = s - x[t];
            let d1 = s - x[t + 1];
            let q0 = b[t] + (d0 * d0);
            let q1 = b[t + 1] + (d1 * d1);
            s0 = s0 + (wt[t] * (q0 * q0.sqrt()));
            s1 = s1 + (wt[t + 1] * (q1 * q1.sqrt()));
            t += 2;
        }
        (s0 + s1) + (head + (self.w[TAIL + 4] * s))
    }

    /// The table's deepest reading at the separation `r`, the sign turned (hartree). It is the largest spline over 41
    /// places an axis, then over 41 an axis inside one step of that best place. The exponential is taken once.
    fn deepest(&mut self, r: f64) -> f64 {
        let head = self.lay_r(r);
        let first = self.scan(head, [-1.0, 1.0], [-1.0, 1.0], [0.0, 1.0], 5, f64::NEG_INFINITY);
        let (c, p, q) = (self.w[AT], self.w[AT + 1], self.w[AT + 2]);
        // the third axis is (u·n)² as a part of what p leaves for it, `room`
        let pp = p * p;
        let mut room = 1.0 - pp;
        if room < 1e-12 {
            room = 1e-12;
        }
        let s = held(((q - pp) + 1.0) / (2.0 * room), 1.0);
        let a = [over(c - 0.05, -1.0), under(c + 0.05, 1.0)];
        let b = [over(p - 0.05, -1.0), under(p + 0.05, 1.0)];
        let d = [over(s - 0.025, 0.0), under(s + 0.025, 1.0)];
        // the finer grid holds the first one's best place, so it starts from that reading
        let best = self.scan(head, a, b, d, 20, first - 1e-9);
        best * exp_k(-(self.w[CON + 10] * r))
    }

    /// The largest of `best` and of the spline over 41 places an axis: the cosine in `a`, `p` in `b`, the part `s` in
    /// `d`. The place of a new best lands in `AT`.
    ///
    /// Not every place is read. Along a line of the third axis the spline's third derivative is `6 Σ |w|` at the
    /// most, for that of `(k + t²)^(3/2)` is 6 at the most. So a parabola through three places `h` apart is off by
    /// `0.385 Σ|w| h³` at the most. It rises over the largest of the three by an eighth of its bend at the most.
    /// Every `step`-th place of a line is read first. The places between three of those are read where this bound is
    /// at the best so far or over it. A place left out is under the best, so the answer is the whole grid's. On the
    /// engine's map a fit reads 1,156,404 of the 6,478,574 places.
    fn scan(&mut self, head: f64, a: [f64; 2], b: [f64; 2], d: [f64; 2], step: usize, best: f64) -> f64 {
        let mut best = best;
        let part = d[1] - d[0];
        for i in 0..41 {
            let c = a[0] + (((a[1] - a[0]) * (i as f64)) / 40.0);
            let hc = self.lay_c(head, c);
            for j in 0..41 {
                let p = b[0] + (((b[1] - b[0]) * (j as f64)) / 40.0);
                let hp = self.lay_p(hc, p);
                let pp = p * p;
                let mut room = 1.0 - pp;
                if room < 0.0 {
                    room = 0.0;
                }
                let mut v = 0;
                while (v * step) <= 40 {
                    let q = azimuth(d[0], part, v * step, room, pp);
                    let s = self.along(hp, q);
                    self.w[VN + v] = s;
                    if s > best {
                        best = s;
                        self.w[AT] = c;
                        self.w[AT + 1] = p;
                        self.w[AT + 2] = q;
                    }
                    v += 1;
                }
                let h = ((2.0 * (room * part)) * ((step as f64) / 40.0)) / self.w[RNG + 3];
                let slack = ((0.4 * self.w[SIZES]) * ((h * h) * h)) + self.margin;
                let mut v = 0;
                while ((v + 2) * step) <= 40 {
                    let (s0, s1, s2) = (self.w[VN + v], self.w[(VN + v) + 1], self.w[(VN + v) + 2]);
                    let mut top = over(over(s0, s1), s2);
                    let bend = (s1 - s0) + (s1 - s2);
                    if bend > 0.0 {
                        top = top + (bend * 0.125);
                    }
                    if (top + slack) >= best {
                        for k in ((v * step) + 1)..((v + 2) * step) {
                            if k != ((v + 1) * step) {
                                let q = azimuth(d[0], part, k, room, pp);
                                let s = self.along(hp, q);
                                if s > best {
                                    best = s;
                                    self.w[AT] = c;
                                    self.w[AT + 1] = p;
                                    self.w[AT + 2] = q;
                                }
                            }
                        }
                    }
                    v += 2;
                }
            }
        }
        best
    }

    // --------------------------------------------------------------------------------- 5, the blend's rate

    /// The rate at which a pair's second contact weighs `f`, the table's largest spread over the depth of the pair's
    /// site: the largest `ln(1/f - 1) / (r2 - r1)` over the pairs with `f` under 0.5 and `r2 - r1` over 1e-10 bohr.
    pub fn rate(&mut self) -> bool {
        let spread = self.w[CON + 14];
        let mut beta = 0.0;
        for g in 0..NP {
            let y = YC + (16 * g);
            let (mut r1, mut r2) = (f64::INFINITY, f64::INFINITY);
            for k in 0..4 {
                let r = self.w[y + (4 * k)];
                if r < r1 {
                    r2 = r1;
                    r1 = r;
                } else if r < r2 {
                    r2 = r;
                }
            }
            let apart = r2 - r1;
            let f = spread / self.w[VAL + (self.w[SI + g] as usize)].abs();
            if apart > 1e-10 && f > 0.0 && f < 0.5 {
                let b = ln_k((1.0 / f) - 1.0) / apart;
                self.w[BG + g] = b;
                if b > beta {
                    beta = b;
                    self.w[CON + 24] = b;
                    self.w[CON + 25] = g as f64;
                    self.w[CON + 26] = f;
                    self.w[CON + 27] = apart;
                }
            }
        }
        self.w[TAB + 2] = beta;
        self.digest(4, &[(BG, 64), (CON + 24, 4)]);
        beta > 0.0
    }

    // --------------------------------------------------------------------------------- what it writes

    /// `$XTAB5`, `$XCON5` and record 2, from a work area whose five steps stand and from record 1.
    pub fn done(&mut self, record1: &[u8]) -> Fit {
        assert_eq!(record1.len(), REC_BYTES);
        self.w[CON + 28] = f64::from((self.m[1].to_bits() >> 32) as i32);
        self.w[CON + 29] = self.m[2];
        let mut rec = record1.to_vec();
        rec[0..4].copy_from_slice(&2i32.to_le_bytes());
        rec[4..8].copy_from_slice(&253i32.to_le_bytes());
        let dt = f64::from_le_bytes(record1[48..56].try_into().unwrap());
        put(&mut rec, 48, dt * 0.25);
        put(&mut rec, 80, -(2.0 * self.m[2]));
        put(&mut rec, 88, self.m[2]);
        for s in 0..3 {
            put(&mut rec, 176 + (32 * s), self.w[CON + (2 * s)]);
            put(&mut rec, 184 + (32 * s), self.w[(CON + (2 * s)) + 1]);
        }
        for s in 1..3 {
            put(&mut rec, 192 + (32 * s), self.w[(CON + 13) + (2 * s)]);
            put(&mut rec, 200 + (32 * s), self.w[(CON + 14) + (2 * s)]);
        }
        let mut digests = [0; 5];
        for s in 0..5 {
            digests[s] = self.w[(CON + 64) + s].to_bits();
        }
        Fit { tab: self.bytes(TAB, TAB_BYTES), con: self.bytes(CON, CON_BYTES), rec, digests }
    }

    /// `len` bytes of the work area from word `at` on.
    pub fn bytes(&self, at: usize, len: usize) -> Vec<u8> {
        let mut b = vec![0; len];
        for k in 0..(len / 8) {
            put(&mut b, 8 * k, self.w[at + k]);
        }
        b
    }
}

// ------------------------------------------------------------------------------------------- numbers

fn put(b: &mut [u8], at: usize, x: f64) {
    b[at..at + 8].copy_from_slice(&x.to_le_bytes());
}

fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}

/// The length of a vector, 1e-9 at the least.
fn long(a: [f64; 3]) -> f64 {
    over(dot3(a, a).sqrt(), 1e-9)
}

/// The larger of two numbers.
fn over(x: f64, y: f64) -> f64 {
    if x < y {
        y
    } else {
        x
    }
}

/// The smaller of two numbers.
fn under(x: f64, y: f64) -> f64 {
    if x > y {
        y
    } else {
        x
    }
}

/// `x` held to 0.0 and `most`.
fn held(x: f64, most: f64) -> f64 {
    under(over(x, 0.0), most)
}

/// The weighted square at the amplitudes `x` and `z`.
#[allow(clippy::too_many_arguments)]
fn square(syy: f64, mh: f64, mk: f64, cross: f64, vh: f64, vk: f64, x: f64, z: f64) -> f64 {
    (((syy - (2.0 * ((x * vh) + (z * vk)))) + ((mh * x) * x)) + (((2.0 * cross) * x) * z)) + ((mk * z) * z)
}

/// The fourth coordinate at place `k` of a line: `2 s room + p² - 1`, `s` being `from + (part k) / 40` held to 0 and
/// 1.
fn azimuth(from: f64, part: f64, k: usize, room: f64, pp: f64) -> f64 {
    let s = held(from + ((part * (k as f64)) / 40.0), 1.0);
    (((2.0 * s) * room) + pp) - 1.0
}

/// The natural logarithm of a normal number over 0: from the power of two below it, four steps of
/// `y + 2 ((x - e^y) / (x + e^y))`, each of which takes an error to a twelfth of its cube.
pub fn ln_k(x: f64) -> f64 {
    let mut y = (((x.to_bits() >> 52) as i64 - 1023) as f64) * LN2;
    for _ in 0..4 {
        let e = exp_k(y);
        y = y + (2.0 * ((x - e) / (x + e)));
    }
    y
}

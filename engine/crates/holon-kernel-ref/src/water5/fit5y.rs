//! The fit of the contact's function (`engine/kernel/briefs/GROWN.md`, brief 14, B3): from the map's first `n` rows
//! to 136 numbers, by a ridge least square. The rate `a` and the ridge are the ones whose errors on the pairs left
//! out are least. `poly5.rs` has the function, the order of its numbers, the map and the table.
//!
//! `src_s5y/9q_fit5y.wat` is this file typed by hand, operation for operation.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential (`atom4::exp_k`). The
//! parentheses of an expression are its order. A sum starts at +0.0 and takes its terms in rising order. **No sum is
//! split into lanes.** Two lanes hold two whole sums, so a text takes one, two or more of them at a time with the
//! same bits. It also takes several terms of a sum in one pass, as long as each entry meets them in rising order.
//!
//! | step | a sum's terms, in order | two lanes hold |
//! |---|---|---|
//! | the remainder | the nine site pairs, `a` 0 to 2, within it `b` 0 to 2 | nothing: one lane |
//! | a row | the contacts 0 to 3 | two monomials |
//! | the scales, `N` and `G` | the pairs 0 to `n - 1` | two rows of a column of `N`, or two scales |
//! | the factor | the columns 0 to `j - 1` before the entry's own | two rows of one column |
//! | the forward triangle | the columns before the row's own | two rows, or two pairs |
//! | the back triangle | the rows past the row's own, rising | nothing: one lane |
//! | the errors | the columns 0 to 135; the mean square, the pairs | two pairs |
//!
//! **A row's monomials.** `C0 = 1`, `Ci = C(i-1) c`; `P0 = 1`, `Pb = P(b-1) p`; `W0 = 1`, `W1 = w`, `W2 = w w`; then
//! `T = Ci (Pb Wd)`. The powers are `x`, `x x`, `x (x x)`, `(x x) (x x)`, each times the switch, `Hk = S Xk`, and a
//! contact adds `Hk T` to number `34 (k - 1) + m`.
//!
//! **The grid.** Place `6 i + l`: the rate `(4 + i) / 10` for `i` 0 to 6, and within it the ridge `1 / t`, `t` from
//! 1e10 down by tens for `l` 0 to 5. The diagonal takes `136` times the ridge. The first least place wins.
//!
//! **What it writes.** [`Work::fit`] writes `$YWORK5` alone. When a place has won, the kernel copies `$YTAB5` and
//! `$YCON5` and forms record 3 (`Mirror::y_fit`). A refused fit leaves the last fit's scales, factor and errors as
//! they were, so every reading stands.
//!
//! **`$YCON5`**, 1,024 bytes: 64 f64, word `k` at `8 k`, then ten digests, i64 @512 to @584. Every other byte is
//! zero.
//!
//! | k | word |
//! |---|---|
//! | 0 | `n`, the pairs |
//! | 1, 2 | the winner's rate (one over bohr) and its ridge |
//! | 3 | the root of its mean square error on the pairs left out, each times its weight (hartree) |
//! | 4 | the root of its mean square error on the pairs of the fit, the same way |
//! | 5 | its place in the grid |
//! | 6, 7 | the map's `source` and its `q` (e) |
//! | 8 to 49 | the mean square on the pairs left out at each place of the grid (hartree squared) |
//! | 50, 51 | the contacts read, the pairs without one |
//! | 52 to 63 | 0.0 |
//!
//! **The work area**, `$YWORK5`, 243,296 f64, in f64 from its base. Each region is written before it is read.
//!
//! | at | name | f64 | holds |
//! |---|---|---|---|
//! | 0 | `YV` | 1,024 | the remainders `y` |
//! | 1,024 | `WT` | 1,024 | the weights `w` |
//! | 2,048 | `WY` | 1,024 | `w y` |
//! | 3,072 | `CO` | 20,480 | the contacts, 20 a pair: `r`, `c`, `p`, `w`, the switch of each of the four |
//! | 23,552 | `Z` | 139,264 | the rows, 136 a pair: the monomials' sums `v`, then in place `z = (v s) w` |
//! | 162,816 | `S` | 136 | the scales |
//! | 162,952 | `NM` | 18,496 | the normal matrix's lower half by columns: row `i` of column `j` at `136 j + i` |
//! | 181,448 | `GV` | 136 | its right side |
//! | 181,584 | `LF` | 18,496 | the factor's lower half, laid as `NM` |
//! | 200,080 | `X` | 136 | the answer |
//! | 200,216 | `EV` | 1,024 | the errors at the pairs |
//! | 201,240 | `FV` | 1,024 | the errors on the pairs left out |
//! | 202,264 | `SB` | 136 | the winner's `S` |
//! | 202,400 | `LB` | 18,496 | its `LF` |
//! | 220,896 | `XB` | 136 | its `X` |
//! | 221,032 | `EB` | 1,024 | its `EV` |
//! | 222,056 | `FB` | 1,024 | its `FV` |
//! | 223,080 | `SK` | 136 | the last fit that stood: its `SB` |
//! | 223,216 | `LK` | 18,496 | its `LB` |
//! | 241,712 | `FK` | 1,024 | its `FB` |
//! | 242,736 | `VS` | 136 | `y_doubt`'s row |
//! | 242,872 | `KC` | 24 | that row's contacts, 20 words |
//! | 242,896 | `PR` | 272 | the two rows that go down the factor, side by side |
//! | 243,168 | `CN` | 128 | `$YCON5`'s bytes |
//!
//! The upper halves of `NM`, `LF`, `LB` and `LK` hold no number of the fit. No digest covers them.
//!
//! **The ten digests**, each one FNV-1a 64 over its runs in order, each double's low byte first. "By columns" is the
//! run from row `j` to row 135 of column `j`, for `j` 0 to 135.
//!
//! | s | the runs |
//! |---|---|
//! | 0 | `YV` and `WT`, `n` each; `CO`, `20 n` |
//! | 1 to 7 | at rate `s - 1`: `S`; `NM` by columns; `GV` |
//! | 8 | `LB` by columns |
//! | 9 | `XB`; `EB` and `FB`, `n` each |

use super::cross::Sites;
use super::poly5::{contact, number_at, switch, vectors, BAND, CON_BYTES, CUT, MONO, NUMS, TAB_BYTES};
use crate::atom4::exp_k;
use crate::nucleus3::fnv_bytes;

/// The bytes of the map's head and of a row of it, and the rows the region holds.
pub const HEAD: usize = 64;
pub const ROW: usize = 160;
pub const ROWS: usize = 1024;
/// The fewest pairs a fit takes, one more than its numbers.
pub const LEAST: usize = NUMS + 1;
/// The grid.
pub const RATES: usize = 7;
pub const RIDGES: usize = 6;
/// kT at 293 K (hartree), CROSSING.md's.
pub const KT: f64 = 9.278758e-4;

// The regions of the work area, in f64 from its base.
pub const YV: usize = 0;
pub const WT: usize = 1_024;
pub const WY: usize = 2_048;
pub const CO: usize = 3_072;
pub const Z: usize = 23_552;
pub const S: usize = 162_816;
pub const NM: usize = 162_952;
pub const GV: usize = 181_448;
pub const LF: usize = 181_584;
pub const X: usize = 200_080;
pub const EV: usize = 200_216;
pub const FV: usize = 201_240;
pub const SB: usize = 202_264;
pub const LB: usize = 202_400;
pub const XB: usize = 220_896;
pub const EB: usize = 221_032;
pub const FB: usize = 222_056;
pub const SK: usize = 223_080;
pub const LK: usize = 223_216;
pub const FK: usize = 241_712;
pub const VS: usize = 242_736;
pub const KC: usize = 242_872;
pub const PR: usize = 242_896;
pub const CN: usize = 243_168;
pub const WORDS: usize = 243_296;
/// A square of the fit, in f64.
const SQUARE: usize = NUMS * NUMS;

// ------------------------------------------------------------------------------------------- a row of the map

/// A row of the map: eighteen coordinates (bohr), the pair's energy (hartree), where the pair came from.
pub type Row = [f64; 20];

/// Row `i` of the map's bytes.
pub fn row(map: &[u8], i: usize) -> Row {
    let at = HEAD + (ROW * i);
    std::array::from_fn(|k| f64::from_le_bytes(map[at + 8 * k..][..8].try_into().unwrap()))
}

/// The sites of a row's two molecules.
pub fn sites(m: &Row) -> (Sites, Sites) {
    let site = |s: usize| [m[3 * s], m[(3 * s) + 1], m[(3 * s) + 2]];
    ([site(0), site(1), site(2)], [site(3), site(4), site(5)])
}

/// Step 1: what the field and the walls leave of a row's energy. The field is the bare one, `q` the hydrogen's
/// charge. `walls` holds `a` and `b` of O-O, of H-O and of H-H.
pub fn remainder(m: &Row, q: f64, walls: &[f64; 6]) -> f64 {
    let charge = [-(2.0 * q), q, q];
    let (mut f, mut g) = (0.0f64, 0.0f64);
    for a in 0..3 {
        for b in 0..3 {
            let dx = m[3 * a] - m[9 + (3 * b)];
            let dy = m[(3 * a) + 1] - m[(9 + (3 * b)) + 1];
            let dz = m[(3 * a) + 2] - m[(9 + (3 * b)) + 2];
            let r = (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt();
            let c = 2 * ((a != 0) as usize + (b != 0) as usize);
            f = f + ((charge[a] * charge[b]) / r);
            g = g + (walls[c] * exp_k(-(walls[c + 1] * r)));
        }
    }
    (m[18] - f) - g
}

/// Step 1: a pair's weight, `1 / (1 + max(0, E) / (4 kT))`.
pub fn weight(e: f64) -> f64 {
    let up = if e > 0.0 { e } else { 0.0 };
    1.0 / (1.0 + (up / (4.0 * KT)))
}

/// Step 2: a row's four contacts, five words each: `r`, and for one inside the cut its three other coordinates and
/// its switch. The words of one that is not inside it are 0.0 past its `r`.
pub fn coordinates(m: &Row) -> [f64; 20] {
    let (ri, rj) = sites(m);
    let (d, r) = vectors(&ri, &rj, [0.0, 0.0]);
    let mut out = [0.0f64; 20];
    for k in 0..4 {
        out[5 * k] = r[k];
        if r[k] < CUT {
            let c = if k < 2 { contact(&ri, &rj, 1 + k, d[k], r[k]) } else { contact(&rj, &ri, k - 1, d[k], r[k]) };
            out[(5 * k) + 1] = c.cd;
            out[(5 * k) + 2] = c.pb;
            out[(5 * k) + 3] = c.w;
            out[(5 * k) + 4] = switch(r[k], CUT - BAND, CUT).0;
        }
    }
    out
}

/// Step 2: the 136 sums of a pair over its contacts inside the cut, at a rate, into `v`.
pub fn monomials(co: &[f64], rate: f64, v: &mut [f64]) {
    let v = &mut v[..NUMS];
    v.fill(0.0);
    for k in 0..4 {
        let r = co[5 * k];
        if r < CUT {
            let (c, p, w, sw) = (co[(5 * k) + 1], co[(5 * k) + 2], co[(5 * k) + 3], co[(5 * k) + 4]);
            let x = exp_k(-(rate * r));
            // the powers of c, of p, of w and of x, and the switch with the last
            let (mut cc, mut pp) = ([1.0f64; 6], [1.0f64; 6]);
            for i in 1..6 {
                cc[i] = cc[i - 1] * c;
                pp[i] = pp[i - 1] * p;
            }
            let ww = [1.0, w, w * w];
            let x2 = x * x;
            let h = [sw * x, sw * x2, sw * (x * x2), sw * (x2 * x2)];
            // the 34 monomials, then their four rows
            let mut t = [0.0f64; MONO];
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
            for g in 0..4 {
                for m in 0..MONO {
                    v[(MONO * g) + m] = v[(MONO * g) + m] + (h[g] * t[m]);
                }
            }
        }
    }
}

// ------------------------------------------------------------------------------------------- the fit

/// `$YWORK5` as one flat array; empty before the first fit.
#[derive(Clone, Debug, Default)]
pub struct Work {
    pub w: Vec<f64>,
}

impl Work {
    /// `y_fit` past its refusals 1, 5, 3 and 2: the whole of B3 on the map's first `n` rows. False is code 4, and
    /// then `SK`, `LK` and `FK` hold what they held.
    pub fn fit(&mut self, map: &[u8], n: usize, walls: &[f64; 6]) -> bool {
        self.w.resize(WORDS, 0.0);
        self.w[CN..CN + 128].fill(0.0);
        self.pairs(map, n, walls);
        let mut best = f64::INFINITY;
        for i in 0..RATES {
            let rate = ((4 + i) as f64) / 10.0;
            for g in 0..n {
                let (low, z) = self.w.split_at_mut(Z);
                monomials(&low[CO + (20 * g)..][..20], rate, &mut z[NUMS * g..][..NUMS]);
            }
            self.scales(n);
            self.normal(n);
            self.digest(1 + i, &[(S, NUMS)], Some(NM), &[(GV, NUMS)]);
            let mut tens = 1.0e10;
            for l in 0..RIDGES {
                let ridge = 1.0 / tens;
                if !self.factor(ridge * 136.0) {
                    return false;
                }
                self.solve();
                let [left, at] = self.errors(n);
                self.w[CN + 8 + ((RIDGES * i) + l)] = left;
                if left < best {
                    best = left;
                    self.winner(n);
                    self.w[CN + 1] = rate;
                    self.w[CN + 2] = ridge;
                    self.w[CN + 3] = left.sqrt();
                    self.w[CN + 4] = at.sqrt();
                    self.w[CN + 5] = ((RIDGES * i) + l) as f64;
                }
                tens = tens / 10.0;
            }
        }
        if !(best < f64::INFINITY) {
            return false;
        }
        self.digest(8, &[], Some(LB), &[]);
        self.digest(9, &[(XB, NUMS), (EB, n), (FB, n)], None, &[]);
        // the last fit that stood is this one
        self.w.copy_within(SB..SB + NUMS, SK);
        self.w.copy_within(LB..LB + SQUARE, LK);
        self.w.copy_within(FB..FB + n, FK);
        true
    }

    /// Step 1 and the first half of step 2: `YV`, `WT`, `WY`, `CO`, and the words of `CN` the map gives.
    fn pairs(&mut self, map: &[u8], n: usize, walls: &[f64; 6]) {
        let q = f64::from_le_bytes(map[8..16].try_into().unwrap());
        let (mut read, mut none) = (0, 0);
        for g in 0..n {
            let m = row(map, g);
            let (y, w) = (remainder(&m, q, walls), weight(m[18]));
            self.w[YV + g] = y;
            self.w[WT + g] = w;
            self.w[WY + g] = w * y;
            let co = coordinates(&m);
            let mut inside = 0;
            for k in 0..4 {
                if co[5 * k] < CUT {
                    inside += 1;
                }
            }
            read += inside;
            if inside == 0 {
                none += 1;
            }
            self.w[CO + (20 * g)..][..20].copy_from_slice(&co);
        }
        self.w[CN] = n as f64;
        self.w[CN + 6] = f64::from(i32::from_le_bytes(map[4..8].try_into().unwrap()));
        self.w[CN + 7] = q;
        self.w[CN + 50] = f64::from(read);
        self.w[CN + 51] = f64::from(none);
        self.digest(0, &[(YV, n), (WT, n), (CO, 20 * n)], None, &[]);
    }

    /// Step 3: `s_j = 1 / sqrt((sum over i of v_ij v_ij) / n)`, 1.0 where the sum is 0; then `z = (v s) w` in place.
    fn scales(&mut self, n: usize) {
        let (low, high) = self.w.split_at_mut(Z);
        let (z, high) = high.split_at_mut(S - Z);
        let s = &mut high[..NUMS];
        s.fill(0.0);
        for i in 0..n {
            let v = &z[NUMS * i..][..NUMS];
            for j in 0..NUMS {
                s[j] = s[j] + (v[j] * v[j]);
            }
        }
        for j in 0..NUMS {
            s[j] = if s[j] == 0.0 { 1.0 } else { 1.0 / (s[j] / (n as f64)).sqrt() };
        }
        for i in 0..n {
            let (v, w) = (&mut z[NUMS * i..][..NUMS], low[WT + i]);
            for j in 0..NUMS {
                v[j] = (v[j] * s[j]) * w;
            }
        }
    }

    /// Step 4: the lower half of `ZᵀZ` and `Zᵀ(w y)`, pair by pair.
    fn normal(&mut self, n: usize) {
        let (low, high) = self.w.split_at_mut(NM);
        let (nm, high) = high.split_at_mut(SQUARE);
        let gv = &mut high[..NUMS];
        nm.fill(0.0);
        gv.fill(0.0);
        for i in 0..n {
            let (z, wy) = (&low[Z + (NUMS * i)..][..NUMS], low[WY + i]);
            for j in 0..NUMS {
                let zj = z[j];
                gv[j] = gv[j] + (zj * wy);
                let col = &mut nm[NUMS * j..][..NUMS];
                for k in j..NUMS {
                    col[k] = col[k] + (zj * z[k]);
                }
            }
        }
    }

    /// Step 5: Cholesky's factor of the normal matrix with `add` on its diagonal, column by column. False where a
    /// pivot is not over 0, and a NaN is not.
    fn factor(&mut self, add: f64) -> bool {
        let (low, high) = self.w.split_at_mut(LF);
        let (nm, lf) = (&low[NM..][..SQUARE], &mut high[..SQUARE]);
        for j in 0..NUMS {
            let (done, col) = lf.split_at_mut(NUMS * j);
            let col = &mut col[..NUMS];
            for i in j..NUMS {
                col[i] = nm[(NUMS * j) + i];
            }
            col[j] = col[j] + add;
            for k in 0..j {
                let before = &done[NUMS * k..][..NUMS];
                let ljk = before[j];
                for i in j..NUMS {
                    col[i] = col[i] - (before[i] * ljk);
                }
            }
            if !(col[j] > 0.0) {
                return false;
            }
            let root = col[j].sqrt();
            col[j] = root;
            for i in j + 1..NUMS {
                col[i] = col[i] / root;
            }
        }
        true
    }

    /// Step 5: the two triangles, the forward one column by column, the back one row by row.
    fn solve(&mut self) {
        let (low, high) = self.w.split_at_mut(X);
        let (gv, lf, x) = (&low[GV..][..NUMS], &low[LF..][..SQUARE], &mut high[..NUMS]);
        x.copy_from_slice(gv);
        for k in 0..NUMS {
            let col = &lf[NUMS * k..][..NUMS];
            x[k] = x[k] / col[k];
            let xk = x[k];
            for i in k + 1..NUMS {
                x[i] = x[i] - (col[i] * xk);
            }
        }
        for i in (0..NUMS).rev() {
            let col = &lf[NUMS * i..][..NUMS];
            let mut t = x[i];
            for k in i + 1..NUMS {
                t = t - (col[k] * x[k]);
            }
            x[i] = t / col[i];
        }
    }

    /// Step 6: each pair's error, and its error left out of the fit, two pairs at a time. Returns the mean square of
    /// the second and of the first, each summed in the map's order.
    fn errors(&mut self, n: usize) -> [f64; 2] {
        let (low, high) = self.w.split_at_mut(EV);
        let (ev, high) = high.split_at_mut(ROWS);
        let (fv, high) = high.split_at_mut(ROWS);
        let u = &mut high[PR - (FV + ROWS)..][..2 * NUMS];
        let (x, lf) = (&low[X..][..NUMS], &low[LF..][..SQUARE]);
        let mut i = 0;
        while i < n {
            // past an odd n the last pair stands in both lanes
            let pair = [i, if i + 1 < n { i + 1 } else { i }];
            let (z0, z1) = (&low[Z + (NUMS * pair[0])..][..NUMS], &low[Z + (NUMS * pair[1])..][..NUMS]);
            let mut at = [0.0f64; 2];
            for j in 0..NUMS {
                u[2 * j] = z0[j];
                u[(2 * j) + 1] = z1[j];
                at[0] = at[0] + (z0[j] * x[j]);
                at[1] = at[1] + (z1[j] * x[j]);
            }
            let h = down(lf, u);
            for l in 0..2 {
                let e = at[l] - low[WY + pair[l]];
                ev[pair[l]] = e;
                fv[pair[l]] = e / (1.0 - h[l]);
            }
            i += 2;
        }
        let (mut left, mut at) = (0.0f64, 0.0f64);
        for i in 0..n {
            left = left + (fv[i] * fv[i]);
            at = at + (ev[i] * ev[i]);
        }
        [left / (n as f64), at / (n as f64)]
    }

    /// The place's scales, factor, answer and errors, kept as the winner's.
    fn winner(&mut self, n: usize) {
        self.w.copy_within(S..S + NUMS, SB);
        self.w.copy_within(LF..LF + SQUARE, LB);
        self.w.copy_within(X..X + NUMS, XB);
        self.w.copy_within(EV..EV + n, EB);
        self.w.copy_within(FV..FV + n, FB);
    }

    /// Digest `s`: the runs `(from, f64)` before, the lower half of a square by columns, the runs after. It lands in
    /// `CN`.
    fn digest(&mut self, s: usize, before: &[(usize, usize)], square: Option<usize>, after: &[(usize, usize)]) {
        let mut b = Vec::new();
        let mut lay = |from: usize, n: usize| {
            for g in from..from + n {
                b.extend_from_slice(&self.w[g].to_le_bytes());
            }
        };
        before.iter().for_each(|&(from, n)| lay(from, n));
        if let Some(from) = square {
            (0..NUMS).for_each(|j| lay((from + (NUMS * j)) + j, NUMS - j));
        }
        after.iter().for_each(|&(from, n)| lay(from, n));
        self.w[CN + 64 + s] = f64::from_bits(fnv_bytes(&b));
    }

    /// `|L⁻¹z|²` of a row of the map under the last fit that stood, `rate` its rate. It is the number the errors take
    /// for a pair of the fit.
    pub fn doubt(&mut self, m: &Row, rate: f64) -> f64 {
        let co = coordinates(m);
        self.w[KC..KC + 20].copy_from_slice(&co);
        let (low, high) = self.w.split_at_mut(VS);
        let v = &mut high[..NUMS];
        monomials(&co, rate, v);
        let w = weight(m[18]);
        let (s, lk) = (&low[SK..][..NUMS], &low[LK..][..SQUARE]);
        // the row stands in both lanes
        let mut u = [0.0f64; 2 * NUMS];
        for j in 0..NUMS {
            let z = (v[j] * s[j]) * w;
            u[2 * j] = z;
            u[(2 * j) + 1] = z;
        }
        down(lk, &mut u)[0]
    }

    /// `$YTAB5`'s bytes from the winner: `n`, the rate, and number `j` = `X_j S_j`.
    pub fn table(&self, n: i32) -> Vec<u8> {
        let mut b = vec![0u8; TAB_BYTES];
        b[0..4].copy_from_slice(&n.to_le_bytes());
        b[8..16].copy_from_slice(&self.w[CN + 1].to_le_bytes());
        for j in 0..NUMS {
            let c = self.w[XB + j] * self.w[SB + j];
            b[number_at(j)..][..8].copy_from_slice(&c.to_le_bytes());
        }
        b
    }

    /// `$YCON5`'s bytes.
    pub fn constants(&self) -> Vec<u8> {
        let mut b = vec![0u8; CON_BYTES];
        for k in 0..CON_BYTES / 8 {
            b[8 * k..][..8].copy_from_slice(&self.w[CN + k].to_le_bytes());
        }
        b
    }
}

/// Two rows `u`, side by side, taken down the factor `lf` in place, column by column, and the sum of the squares of
/// each: `u_k = u_k / L_kk`, then `u_i = u_i - (L_ik u_k)` for the rows past `k`; the squares from `k` = 0 up.
fn down(lf: &[f64], u: &mut [f64]) -> [f64; 2] {
    let u = &mut u[..2 * NUMS];
    let mut h = [0.0f64; 2];
    for k in 0..NUMS {
        let col = &lf[NUMS * k..][..NUMS];
        let t = [u[2 * k] / col[k], u[(2 * k) + 1] / col[k]];
        u[2 * k] = t[0];
        u[(2 * k) + 1] = t[1];
        h[0] = h[0] + (t[0] * t[0]);
        h[1] = h[1] + (t[1] * t[1]);
        for i in k + 1..NUMS {
            u[2 * i] = u[2 * i] - (col[i] * t[0]);
            u[(2 * i) + 1] = u[(2 * i) + 1] - (col[i] * t[1]);
        }
    }
    h
}

//! The fit of what a third water adds (`engine/kernel/briefs/THIRD.md`, brief 16, B6): from the map's first `n`
//! triples to 57 numbers, by a ridge least square. The rate `a` and the ridge are the ones whose errors on the
//! triples left out are least. `sum5.rs` has the term and its table, and its own lines form the 18 numbers read here.
//!
//! `src_s5z/9t_fit5z.wat` is this file typed by hand, operation for operation. The factor, the two triangles, the
//! errors and `down` are `fit5y`'s text over 57 numbers for 136. `src_s5j/9t_fit5z.wat` is typed from it with the
//! wide head ([`JOINED`]): the head of 128 bytes, 1,536 rows, the shape and the seat from the head, and the second
//! fit
//! (`seat5.rs`, 1 to 5). The table below names the regions for S5z's 1,024 rows; [`Form::new`] has the places for any
//! number of them.
//!
//! **`$ZMAP5`**, 262,208 bytes. The head is 64: the rows laid `n` i32 @0, `source` i32 @4, 0 for the mean field's
//! thirds and 1 for the kernel's; f64 the hydrogen's charge `q` @8 (e), and how far one water bends along its x, y
//! and z @16, @24 and @32 (cubic bohr); zeros. Then stand 1,024 rows of 256 bytes. A row is 32 f64: the sites of
//! three molecules, O, H, H each, x, y, z in bohr, words 0 to 26; the third, hartree, 27; where it came from, 28;
//! zeros.
//!
//! **A row of the fit.** Three pairs, (0, 1), (0, 2) and (1, 2), give each molecule `k` two lots of 18 numbers, `a`
//! from the lower of the other two and `b` from the higher. Number `(m, n)` of the matrix has the column `(t0 + t1) +
//! t2`, `tk = (a_m b_n) + (a_n b_m)`, and `tk = a_m b_m` where `m = n`. The columns stand kind by kind, `m` rising
//! and within it `n` from `m` up: 35 of the even kind, 14, 5 and 3. The corners (7, 7), (12, 12) and (15, 15) are the
//! bending's and have no column.
//!
//! **The remainder.** `y = third + ((t0 + t1) + t2)`, `tk = ((αx (a12 b12)) + (αy (a15 b15))) + (αz (a7 b7))`.
//!
//! **The grid.** Place `5 i + l`: the rate `(7 + 2 i) / 10` for `i` 0 to 4, and within it the ridge `1 / t`, `t` from
//! 1e6 down by tens for `l` 0 to 4. The diagonal takes `n` times the ridge. The first least place wins.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential. A sum starts at +0.0 and
//! takes its terms in rising order. No sum is split into lanes: two lanes hold two whole sums. A row and a column are
//! 58 f64 long, so that two lanes reach their end; the last word of a row is 0.0, and the last of a square's column
//! is no number of the fit.
//!
//! **`$ZCON5`**, 1,024 bytes: 64 f64, word `k` at `8 k`, then eight digests, i64 @512 to @568. Every other byte is
//! zero.
//!
//! | k | word |
//! |---|---|
//! | 0 | `n`, the triples |
//! | 1, 2 | the winner's rate (one over bohr) and its ridge |
//! | 3 | the root of its mean square error on the triples left out (hartree) |
//! | 4 | the root of its mean square error on the triples of the fit |
//! | 5 | its place in the grid |
//! | 6, 7 | the map's `source` and its `q` |
//! | 8 to 32 | the mean square on the triples left out at each place of the grid (hartree squared) |
//! | 33 to 35 | how far one water bends along x, y and z |
//! | 36, 37 | the roots of the mean squares of the thirds and of the remainders (hartree) |
//! | 38 to 63 | 0.0 |
//!
//! **The work area**, `$ZWORK5`, 79,990 f64, in f64 from its base. Each region is written before it is read.
//!
//! | at | name | f64 | holds |
//! |---|---|---|---|
//! | 0 | `YV` | 1,024 | the remainders `y` |
//! | 1,024 | `ZR` | 59,392 | the rows, 58 a triple: the columns `v`, then in place `z = v s` |
//! | 60,416 | `S` | 58 | the scales |
//! | 60,474 | `NM` | 3,364 | the normal matrix's lower half by columns: row `i` of column `j` at `58 j + i` |
//! | 63,838 | `GV` | 58 | its right side |
//! | 63,896 | `LF` | 3,364 | the factor's lower half, laid as `NM` |
//! | 67,260 | `XV` | 58 | the answer |
//! | 67,318 | `EV` | 1,024 | the errors at the triples |
//! | 68,342 | `FV` | 1,024 | the errors on the triples left out |
//! | 69,366 | `SB` | 58 | the winner's `S` |
//! | 69,424 | `LB` | 3,364 | its `LF` |
//! | 72,788 | `XB` | 58 | its `XV` |
//! | 72,846 | `EB` | 1,024 | its `EV` |
//! | 73,870 | `FB` | 1,024 | its `FV` |
//! | 74,894 | `SK` | 58 | the last fit that stood: its `SB` |
//! | 74,952 | `LK` | 3,364 | its `LB` |
//! | 78,316 | `FK` | 1,024 | its `FB` |
//! | 79,340 | `VS` | 58 | `z_doubt`'s row |
//! | 79,398 | `PR` | 116 | the two rows that go down the factor, side by side |
//! | 79,514 | `ML` | 216 | the records of three molecules, `$ZMOL5`'s words |
//! | 79,730 | `PP` | 108 | the 18 numbers of the three pairs, 36 a pair: word `2 m + lane` |
//! | 79,838 | `NN` | 24 | a near record |
//! | 79,862 | `CN` | 128 | `$ZCON5`'s bytes |
//!
//! **The eight digests**, each one FNV-1a 64 over its runs in order, each double's low byte first. "By columns" is
//! the run from row `j` to row 56 of column `j`, for `j` 0 to 56.
//!
//! | s | the runs |
//! |---|---|
//! | 0 | `YV`, `n` |
//! | 1 to 5 | at rate `s - 1`: `S`, 57; `NM` by columns; `GV`, 57 |
//! | 6 | `LB` by columns |
//! | 7 | `XB`, 57; `EB` and `FB`, `n` each |

use super::fit5y;
use super::seat5::Head;
use super::sum5::{lines, numbers, seat_of, Served, AT, CON_BYTES, LEN, MATRIX, MOL, OFF, PHI, RATE_B, TAB_BYTES};
use crate::nucleus3::fnv_bytes;

/// The bytes of the map's head and of a row of it, the rows the region holds, and the words of a row.
pub const HEAD: usize = 64;
pub const ROW: usize = 256;
pub const ROWS: usize = 1024;
pub const WORDS_ROW: usize = ROW / 8;
/// The numbers the fit forms, the f64 of a row or of a column, and the fewest triples a fit takes.
pub const NUMS: usize = 57;
pub const WIDE: usize = 58;
pub const LEAST: usize = NUMS + 1;
/// The grid and the digests.
pub const RATES: usize = 5;
pub const RIDGES: usize = 5;
pub const DIGESTS: usize = 8;

/// The regions of the work area, in f64 from its base, for a map's form.
#[derive(Clone, Copy, Debug)]
pub struct Form {
    pub form: fit5y::Layout,
    pub rows: usize,
    pub yv: usize,
    pub zr: usize,
    pub s: usize,
    pub nm: usize,
    pub gv: usize,
    pub lf: usize,
    pub xv: usize,
    pub ev: usize,
    pub fv: usize,
    pub sb: usize,
    pub lb: usize,
    pub xb: usize,
    pub eb: usize,
    pub fb: usize,
    pub sk: usize,
    pub lk: usize,
    pub fk: usize,
    pub vs: usize,
    pub pr: usize,
    pub ml: usize,
    pub pp: usize,
    pub nn: usize,
    pub cn: usize,
    pub c1: usize,
    pub c2: usize,
    pub words: usize,
}

impl Form {
    pub const fn new(form: fit5y::Layout) -> Form {
        let rows = form.rows;
        let (yv, zr, s) = (0, rows, 59 * rows);
        let nm = s + WIDE;
        let gv = nm + SQUARE;
        let lf = gv + WIDE;
        let xv = lf + SQUARE;
        let ev = xv + WIDE;
        let fv = ev + rows;
        let sb = fv + rows;
        let lb = sb + WIDE;
        let xb = lb + SQUARE;
        let eb = xb + WIDE;
        let fb = eb + rows;
        let sk = fb + rows;
        let lk = sk + WIDE;
        let fk = lk + SQUARE;
        let vs = fk + rows;
        let pr = vs + WIDE;
        let ml = pr + (2 * WIDE);
        let pp = ml + (3 * MOL);
        let nn = pp + (6 * PHI);
        let cn = nn + 24;
        let c1 = cn + 128;
        let c2 = c1 + WIDE;
        let words = if form.joined { c2 + WIDE } else { c1 };
        Form {
            form, rows, yv, zr, s, nm, gv, lf, xv, ev, fv, sb, lb, xb, eb, fb, sk, lk, fk, vs, pr, ml, pp, nn, cn, c1, c2,
            words,
        }
    }
    /// Row `i` of the map's bytes. In the wide head's rows word 27 is the first word of the fit, and the flag and the
    /// second word stand beside it (`seat5.rs`, 2).
    pub fn at(&self, map: &[u8], i: usize) -> Third {
        let at = self.form.head + (ROW * i);
        let w = |k: usize| f64::from_le_bytes(map[at + 8 * k..][..8].try_into().unwrap());
        let mut words: Row = std::array::from_fn(w);
        if !self.form.joined {
            return Third { words, flag: false, second: 0.0 };
        }
        words[27] = (w(27) + w(30)) + w(31);
        let flag = i32::from_le_bytes(map[at + 228..][..4].try_into().unwrap()) != 0;
        Third { words, flag, second: w(29) }
    }
    /// What the fit reads of the head. S5z's gives the charge and the bending; `shape` is then record 3's.
    fn charges(&self, map: &[u8], [arm, sine, cosine]: [f64; 3]) -> Head {
        if self.form.joined {
            return Head::read(map);
        }
        let w = |k: usize| f64::from_le_bytes(map[8 * k..][..8].try_into().unwrap());
        Head { q: w(1), alpha: [w(2), w(3), w(4)], arm, sine, cosine, d: 0.0, c6: 0.0, cut: 0.0 }
    }
}

/// A row as the fits read it: its words, whether CCSD solved it, and what CCSD adds.
#[derive(Clone, Copy, Debug)]
pub struct Third {
    pub words: Row,
    pub flag: bool,
    pub second: f64,
}

/// S5z's map and its work, and those of the wide head (`seat5.rs`).
pub const NARROW: Form = Form::new(fit5y::Layout { head: HEAD, row: ROW, rows: ROWS, joined: false });
pub const JOINED: Form = Form::new(fit5y::Layout { head: 128, row: ROW, rows: 1536, joined: true });
pub const CN: usize = NARROW.cn;
/// A square of the fit, in f64.
const SQUARE: usize = WIDE * WIDE;

// ------------------------------------------------------------------------------------------- a row of the map

/// A row of the map.
pub type Row = [f64; WORDS_ROW];

/// Row `i` of the map's bytes.
pub fn row(map: &[u8], i: usize) -> Row {
    NARROW.at(map, i).words
}

/// The six lots of 18 numbers of a triple, into `pp`: the pairs (0, 1), (0, 2) and (1, 2), 36 words each. `ml` takes
/// the three molecules' records, `nn` a near record.
fn gathered(t: &Served, r: &Row, ml: &mut [f64], pp: &mut [f64], nn: &mut [f64]) {
    for m in 0..3 {
        for c in 0..9 {
            ml[(MOL * m) + c] = r[(9 * m) + c];
        }
        lines(t, &mut ml[MOL * m..][..MOL]);
    }
    let s = [0, 1, 2].map(|m| seat_of(t, &ml[MOL * m..][..MOL]));
    numbers(t, (&ml[0..MOL], &s[0]), (&ml[MOL..2 * MOL], &s[1]), nn, &mut pp[0..36]);
    numbers(t, (&ml[0..MOL], &s[0]), (&ml[2 * MOL..3 * MOL], &s[2]), nn, &mut pp[36..72]);
    numbers(t, (&ml[MOL..2 * MOL], &s[1]), (&ml[2 * MOL..3 * MOL], &s[2]), nn, &mut pp[72..108]);
}

/// Where the two lots of molecule `k` stand in `pp`: molecule 0's are lane 0 of pairs 0 and 1, molecule 1's lane 1 of
/// pair 0 and lane 0 of pair 2, molecule 2's lane 1 of pairs 1 and 2.
const LOTS: [[usize; 2]; 3] = [[0, 36], [1, 72], [37, 73]];

/// The 57 columns of a triple from its six lots, and 0.0 in the last word.
fn columns(pp: &[f64], v: &mut [f64]) {
    let mut j = 0;
    for q in 0..4 {
        for m in OFF[q]..OFF[q] + LEN[q] {
            for n in m..OFF[q] + LEN[q] {
                if q != 3 && m == OFF[q] + LEN[q] - 1 {
                    continue;
                }
                let mut t = [0.0f64; 3];
                for k in 0..3 {
                    let [a, b] = LOTS[k];
                    let first = pp[a + (2 * m)] * pp[b + (2 * n)];
                    t[k] = if n == m { first } else { first + (pp[a + (2 * n)] * pp[b + (2 * m)]) };
                }
                v[j] = (t[0] + t[1]) + t[2];
                j += 1;
            }
        }
    }
    v[NUMS] = 0.0;
}

/// What the bending leaves of a third.
fn remainder(third: f64, pp: &[f64], alpha: &[f64; 3]) -> f64 {
    let mut t = [0.0f64; 3];
    for k in 0..3 {
        let [a, b] = LOTS[k];
        t[k] = ((alpha[0] * (pp[a + 24] * pp[b + 24])) + (alpha[1] * (pp[a + 30] * pp[b + 30])))
            + (alpha[2] * (pp[a + 14] * pp[b + 14]));
    }
    third + ((t[0] + t[1]) + t[2])
}

// ------------------------------------------------------------------------------------------- the fit

/// `$ZWORK5` as one flat array; empty before the first fit.
#[derive(Clone, Debug)]
pub struct Work {
    pub w: Vec<f64>,
    /// The map's form and the regions' places.
    pub o: Form,
    /// The table's words 1 to 7 as the last call laid them: the rate, `b`, `q`, `kx`, `kz`, `ka`, the seat's weight.
    head: [f64; 7],
    /// The last call had flagged rows, so a number is the sum of two.
    two: bool,
}

impl Default for Work {
    fn default() -> Work {
        Work { w: Vec::new(), o: NARROW, head: [0.0; 7], two: false }
    }
}

impl Work {
    /// `z_fit` past its refusals 1, 5, 3 and 2: the whole of B6 on the map's first `n` rows. `shape` is the law's own
    /// reach of a hydrogen (bohr) and the sine and the cosine of its half angle. False is code 4, and then `SK`, `LK`
    /// and `FK` hold what they held.
    pub fn fit(&mut self, map: &[u8], n: usize, shape: [f64; 3], exp: fn(f64) -> f64) -> bool {
        let o = self.o;
        self.w.resize(o.words, 0.0);
        self.w[o.cn..o.cn + 128].fill(0.0);
        let h = o.charges(map, shape);
        let (q, alpha, w) = (h.q, h.alpha, h.weight());
        let (arm, sine, cosine) = (h.arm, h.sine, h.cosine);
        let two = 2.0 * arm;
        let (kx, kz, ka) = (1.0 / (two * sine), 1.0 / (two * cosine), 1.0 / arm);
        let mut t = Served { a: 0.0, b: RATE_B, q, kx, kz, ka, w, c: [0.0; MATRIX], p: [0.0; 6], exp };
        self.w[o.cn] = n as f64;
        self.w[o.cn + 6] = f64::from(i32::from_le_bytes(map[4..8].try_into().unwrap()));
        self.w[o.cn + 7] = q;
        for c in 0..3 {
            self.w[o.cn + 33 + c] = alpha[c];
        }
        let mut best = f64::INFINITY;
        let mut won = 0.0;
        for i in 0..RATES {
            t.a = ((7 + (2 * i)) as f64) / 10.0;
            self.triples(map, n, &t, &alpha, i == 0);
            self.scales(n);
            self.normal(n);
            self.digest(1 + i, &[(o.s, NUMS)], Some(o.nm), &[(o.gv, NUMS)]);
            let mut tens = 1.0e6;
            for l in 0..RIDGES {
                let ridge = 1.0 / tens;
                if !self.factor(ridge * (n as f64)) {
                    return false;
                }
                self.solve();
                let [left, at] = self.errors(n);
                self.w[o.cn + 8 + ((RIDGES * i) + l)] = left;
                if left < best {
                    best = left;
                    won = t.a;
                    self.winner(n);
                    self.w[o.cn + 1] = t.a;
                    self.w[o.cn + 2] = ridge;
                    self.w[o.cn + 3] = left.sqrt();
                    self.w[o.cn + 4] = at.sqrt();
                    self.w[o.cn + 5] = ((RIDGES * i) + l) as f64;
                }
                tens = tens / 10.0;
            }
        }
        if !(best < f64::INFINITY) {
            return false;
        }
        self.digest(6, &[], Some(o.lb), &[]);
        self.digest(7, &[(o.xb, NUMS), (o.eb, n), (o.fb, n)], None, &[]);
        self.two = false;
        if o.form.joined {
            t.a = won;
            if !self.second(map, n, &t) {
                return false;
            }
        }
        // the last fit that stood is this one
        self.w.copy_within(o.sb..o.sb + WIDE, o.sk);
        self.w.copy_within(o.lb..o.lb + SQUARE, o.lk);
        self.w.copy_within(o.fb..o.fb + n, o.fk);
        self.head = [won, t.b, q, kx, kz, ka, w];
        true
    }

    /// The second fit (`seat5.rs`, 5): the flagged rows' second words at the first fit's rate, no bending taken off.
    /// It writes no region a reading of the first fit reads. False is code 4.
    fn second(&mut self, map: &[u8], n: usize, t: &Served) -> bool {
        let o = self.o;
        for j in 0..NUMS {
            self.w[o.c1 + j] = self.w[o.xb + j] * self.w[o.sb + j];
        }
        let (mut m, mut sum) = (0, 0.0f64);
        for g in 0..n {
            let r = o.at(map, g);
            if !r.flag {
                continue;
            }
            let (low, high) = self.w.split_at_mut(o.ml);
            let (ml, high) = high.split_at_mut(o.pp - o.ml);
            let (pp, nn) = high.split_at_mut(o.nn - o.pp);
            gathered(t, &r.words, ml, pp, nn);
            columns(pp, &mut low[o.zr + (WIDE * m)..][..WIDE]);
            low[o.yv + m] = r.second;
            sum = sum + (r.second * r.second);
            m += 1;
        }
        if m == 0 {
            return true;
        }
        self.two = true;
        self.scales(m);
        self.normal(m);
        let (mut best, mut tens) = (f64::INFINITY, 1.0e6);
        for l in 0..RIDGES {
            let ridge = 1.0 / tens;
            if !self.factor(ridge * (m as f64)) {
                return false;
            }
            self.solve();
            let [left, at] = self.errors(m);
            self.w[o.cn + 43 + l] = left;
            if left < best {
                best = left;
                for j in 0..NUMS {
                    self.w[o.c2 + j] = self.w[o.xv + j] * self.w[o.s + j];
                }
                self.w[o.cn + 39] = ridge;
                self.w[o.cn + 40] = left.sqrt();
                self.w[o.cn + 41] = at.sqrt();
                self.w[o.cn + 42] = l as f64;
            }
            tens = tens / 10.0;
        }
        self.w[o.cn + 38] = m as f64;
        self.w[o.cn + 48] = (sum / (m as f64)).sqrt();
        self.digest(8, &[(o.yv, m), (o.c2, NUMS)], None, &[]);
        best < f64::INFINITY
    }

    /// The rows at a rate, and with the first of them the remainders, whose three numbers read no rate.
    fn triples(&mut self, map: &[u8], n: usize, t: &Served, alpha: &[f64; 3], first: bool) {
        let o = self.o;
        let (mut thirds, mut lefts) = (0.0f64, 0.0f64);
        for g in 0..n {
            let r = o.at(map, g).words;
            let (low, high) = self.w.split_at_mut(o.ml);
            let (ml, high) = high.split_at_mut(o.pp - o.ml);
            let (pp, nn) = high.split_at_mut(o.nn - o.pp);
            gathered(t, &r, ml, pp, nn);
            columns(pp, &mut low[o.zr + (WIDE * g)..][..WIDE]);
            if first {
                let y = remainder(r[27], pp, alpha);
                low[o.yv + g] = y;
                thirds = thirds + (r[27] * r[27]);
                lefts = lefts + (y * y);
            }
        }
        if first {
            self.w[o.cn + 36] = (thirds / (n as f64)).sqrt();
            self.w[o.cn + 37] = (lefts / (n as f64)).sqrt();
            self.digest(0, &[(o.yv, n)], None, &[]);
        }
    }

    /// `s_j = 1 / sqrt((sum over the triples of v_j v_j) / n)`, 1.0 where the sum is 0; then `z = v s` in place.
    fn scales(&mut self, n: usize) {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.s);
        let (z, s) = (&mut low[o.zr..], &mut high[..WIDE]);
        s.fill(0.0);
        for i in 0..n {
            let v = &z[WIDE * i..][..WIDE];
            for j in 0..WIDE {
                s[j] = s[j] + (v[j] * v[j]);
            }
        }
        for j in 0..WIDE {
            s[j] = if s[j] == 0.0 { 1.0 } else { 1.0 / (s[j] / (n as f64)).sqrt() };
        }
        for i in 0..n {
            let v = &mut z[WIDE * i..][..WIDE];
            for j in 0..WIDE {
                v[j] = v[j] * s[j];
            }
        }
    }

    /// The lower half of `ZᵀZ` and `Zᵀy`, triple by triple.
    fn normal(&mut self, n: usize) {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.nm);
        let (nm, high) = high.split_at_mut(SQUARE);
        let gv = &mut high[..WIDE];
        nm.fill(0.0);
        gv.fill(0.0);
        for i in 0..n {
            let (z, y) = (&low[o.zr + (WIDE * i)..][..WIDE], low[o.yv + i]);
            for j in 0..NUMS {
                let zj = z[j];
                gv[j] = gv[j] + (zj * y);
                let col = &mut nm[WIDE * j..][..WIDE];
                for k in j..WIDE {
                    col[k] = col[k] + (zj * z[k]);
                }
            }
        }
    }

    /// Cholesky's factor of the normal matrix with `add` on its diagonal, column by column. False where a pivot is
    /// not over 0, and a NaN is not.
    fn factor(&mut self, add: f64) -> bool {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.lf);
        let (nm, lf) = (&low[o.nm..][..SQUARE], &mut high[..SQUARE]);
        for j in 0..NUMS {
            let (done, col) = lf.split_at_mut(WIDE * j);
            let col = &mut col[..WIDE];
            for i in j..WIDE {
                col[i] = nm[(WIDE * j) + i];
            }
            col[j] = col[j] + add;
            for k in 0..j {
                let before = &done[WIDE * k..][..WIDE];
                let ljk = before[j];
                for i in j..WIDE {
                    col[i] = col[i] - (before[i] * ljk);
                }
            }
            if !(col[j] > 0.0) {
                return false;
            }
            let root = col[j].sqrt();
            col[j] = root;
            for i in j + 1..WIDE {
                col[i] = col[i] / root;
            }
        }
        true
    }

    /// The two triangles, the forward one column by column, the back one row by row.
    fn solve(&mut self) {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.xv);
        let (gv, lf, x) = (&low[o.gv..][..NUMS], &low[o.lf..][..SQUARE], &mut high[..NUMS]);
        x.copy_from_slice(gv);
        for k in 0..NUMS {
            let col = &lf[WIDE * k..][..NUMS];
            x[k] = x[k] / col[k];
            let xk = x[k];
            for i in k + 1..NUMS {
                x[i] = x[i] - (col[i] * xk);
            }
        }
        for i in (0..NUMS).rev() {
            let col = &lf[WIDE * i..][..NUMS];
            let mut t = x[i];
            for k in i + 1..NUMS {
                t = t - (col[k] * x[k]);
            }
            x[i] = t / col[i];
        }
    }

    /// Each triple's error, and its error left out of the fit, two triples at a time. Returns the mean square of the
    /// second and of the first, each summed in the map's order.
    fn errors(&mut self, n: usize) -> [f64; 2] {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.ev);
        let (ev, high) = high.split_at_mut(o.rows);
        let (fv, high) = high.split_at_mut(o.rows);
        let u = &mut high[o.pr - (o.fv + o.rows)..][..2 * WIDE];
        let (x, lf) = (&low[o.xv..][..NUMS], &low[o.lf..][..SQUARE]);
        let mut i = 0;
        while i < n {
            // past an odd n the last triple stands in both lanes
            let two = [i, if i + 1 < n { i + 1 } else { i }];
            let (z0, z1) = (&low[o.zr + (WIDE * two[0])..][..NUMS], &low[o.zr + (WIDE * two[1])..][..NUMS]);
            let mut at = [0.0f64; 2];
            for j in 0..NUMS {
                u[2 * j] = z0[j];
                u[(2 * j) + 1] = z1[j];
                at[0] = at[0] + (z0[j] * x[j]);
                at[1] = at[1] + (z1[j] * x[j]);
            }
            let h = down(lf, u);
            for l in 0..2 {
                let e = at[l] - low[o.yv + two[l]];
                ev[two[l]] = e;
                fv[two[l]] = e / (1.0 - h[l]);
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
        let o = self.o;
        self.w.copy_within(o.s..o.s + WIDE, o.sb);
        self.w.copy_within(o.lf..o.lf + SQUARE, o.lb);
        self.w.copy_within(o.xv..o.xv + WIDE, o.xb);
        self.w.copy_within(o.ev..o.ev + n, o.eb);
        self.w.copy_within(o.fv..o.fv + n, o.fb);
    }

    /// Digest `s`: the runs `(from, f64)` before, the lower half of a square by columns, the runs after. It lands in
    /// `CN`.
    fn digest(&mut self, s: usize, before: &[(usize, usize)], square: Option<usize>, after: &[(usize, usize)]) {
        let o = self.o;
        let mut b = Vec::new();
        let mut lay = |from: usize, n: usize| {
            for g in from..from + n {
                b.extend_from_slice(&self.w[g].to_le_bytes());
            }
        };
        before.iter().for_each(|&(from, n)| lay(from, n));
        if let Some(from) = square {
            (0..NUMS).for_each(|j| lay((from + (WIDE * j)) + j, NUMS - j));
        }
        after.iter().for_each(|&(from, n)| lay(from, n));
        self.w[o.cn + 64 + s] = f64::from_bits(fnv_bytes(&b));
    }

    /// `|L⁻¹z|²` of a row of the map under the last fit that stood, `t` its table. It is the number the errors take
    /// for a triple of the fit.
    pub fn doubt(&mut self, r: &Row, t: &Served) -> f64 {
        let o = self.o;
        let (low, high) = self.w.split_at_mut(o.ml);
        let (ml, high) = high.split_at_mut(o.pp - o.ml);
        let (pp, nn) = high.split_at_mut(o.nn - o.pp);
        gathered(t, r, ml, pp, nn);
        let (low, high) = low.split_at_mut(o.vs);
        let v = &mut high[..WIDE];
        columns(pp, v);
        let (s, lk) = (&low[o.sk..][..NUMS], &low[o.lk..][..SQUARE]);
        // the row stands in both lanes
        let mut u = [0.0f64; 2 * WIDE];
        for j in 0..NUMS {
            let z = v[j] * s[j];
            u[2 * j] = z;
            u[(2 * j) + 1] = z;
        }
        down(lk, &mut u)[0]
    }

    /// `$ZTAB5`'s bytes from the winner: `n`, the six words, and the matrix. Number `j` = `X_j S_j` stands at its two
    /// places, and each corner holds the bending with its sign turned.
    pub fn table(&self, n: i32) -> Vec<u8> {
        let o = self.o;
        let mut c = [0.0f64; MATRIX];
        let mut j = 0;
        for q in 0..4 {
            for m in 0..LEN[q] {
                for k in m..LEN[q] {
                    let x = if q != 3 && m == LEN[q] - 1 {
                        -self.w[o.cn + 33 + [2, 0, 1][q]]
                    } else {
                        j += 1;
                        if self.two {
                            self.w[o.c1 + j - 1] + self.w[o.c2 + j - 1]
                        } else {
                            self.w[o.xb + j - 1] * self.w[o.sb + j - 1]
                        }
                    };
                    c[AT[q] + ((LEN[q] * m) + k)] = x;
                    c[AT[q] + ((LEN[q] * k) + m)] = x;
                }
            }
        }
        let mut b = vec![0u8; TAB_BYTES];
        b[0..4].copy_from_slice(&n.to_le_bytes());
        for k in 0..7 {
            b[8 + (8 * k)..][..8].copy_from_slice(&self.head[k].to_le_bytes());
        }
        for k in 0..MATRIX {
            b[64 + (8 * k)..][..8].copy_from_slice(&c[k].to_le_bytes());
        }
        b
    }

    /// `$ZCON5`'s bytes.
    pub fn constants(&self) -> Vec<u8> {
        let o = self.o;
        let mut b = vec![0u8; CON_BYTES];
        for k in 0..CON_BYTES / 8 {
            b[8 * k..][..8].copy_from_slice(&self.w[o.cn + k].to_le_bytes());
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
        let col = &lf[WIDE * k..][..NUMS];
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

const _: () = assert!(PHI == 18 && NARROW.words == 79_990 && JOINED.words == 112_874);

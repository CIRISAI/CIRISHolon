//! The second half of the referee of water in a wider space (`engine/kernel/briefs/WIDE.md`, Brief 17, B6 and B7):
//! second order, the amplitudes of coupled cluster with singles and doubles, and the triples, from the seam of B5.
//! The kernel's text, `src_s4b/97c_amps4.wat`, is these operations in this order.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt, neg and comparisons, each formula grouped by its parentheses,
//! nothing fused. Two rules fix every long sum.
//!
//! - `dot` runs in two lanes: the even places, the odd places, then the two added. Both lanes start at +0. An odd
//!   length leaves its last number to the even lane, so no array here has padding.
//! - `prod` adds `s A B` to `C`. A number of `C` takes one partial sum a stretch of `RUN` = 128 terms of the summed
//!   letter, in rising order: a partial sum starts at +0 and takes its terms one by one, and it is then added to the
//!   number. `s` is multiplied into `A` first. The blocks of 4 by 4, `ROWS`, `COLS` and the order in which the blocks
//!   run are speed alone, and no bit hangs on them.
//!
//! **The letters and the sizes.** `i j k l` are filled orbitals, `o` of them; `a b c d` are empty, `v` of them;
//! `p q` are any of the `m = o + v`, filled first. `ov = o v`, `oo = o o`, `vv = v v`. A pair `i >= j` stands at
//! `i (i + 1) / 2 + j`: `nij = o (o + 1) / 2` of them, `nv = v (v + 1) / 2` of the empty, `np = m (m + 1) / 2` of
//! all.
//! A pair `i > j` stands at `i (i - 1) / 2 + j`, `nk = o (o - 1) / 2` of them. A size with a 4 after it is rounded up
//! to a multiple of 4. `[ia]` is `i v + a` and `[ki]` is `k o + i`. An array `[ia][jb]` has `ov` rows of `ov`.
//!
//! **The seam.** `eps` is `m` levels. `g` is `np` rows of `np` rounded up to even, `(pq|rs)` at row `(pq)`, place
//! `(rs)`, both halves filled with the same bits.
//!
//! **The regions**, each a run of f64 from its first number, in the order of `Work`. After a name stand its length in
//! numbers, then its bytes for three waters, `o = 12`, `v = 108`, and at the limits, `o = 15`, `v = 108`.
//!
//! - Twelve squares `[ia][..]` of `ov ov`: 13,436,928 each, 20,995,200 each.
//!   - `k1`: `(ia|jb)` at `[ia][jb]`. `kx`: `(ib|ja)` at `[ia][jb]`. `kl`: `2(ia|jb) - (ib|ja)` at `[ia][jb]`.
//!   - `km`: `(ki|ac)` at `[ia][kc]`.
//!   - `t`: `t_ij^ab` at `[ia][jb]`. `tx`: `t_ij^ba` at `[ia][jb]`. `u`: `2t_ij^ab - t_ij^ba` at `[ia][jb]`.
//!   - `xr`: B6's `X` at `[ia][kc]`. `yr`: half of B6's `Y` at `[ia][kc]`, then step 7's `Z` at `[ia][jb]`.
//!   - `s`: step 7's part of `S` at `[ia][jb]`.
//!   - `ar`: the left side of a ring at `[ia][ld]`, then `t_kl^ab + t_k^a t_l^b` at `[kl][ab]`.
//!   - `e`: `t_i^d (ad|kc)` at `[kc][ia]`.
//! - `kn`, `oo ov`: `(ki|lc)` at `[ki][lc]`. 1,492,992; 2,916,000.
//! - `ko`, `oo oo`: `(ki|lj)` at `[ki][lj]`. 165,888; 405,000.
//! - `x`, `nx = ov + nij vv`: the amplitudes, `t_i^a` at `[ia]`, then `t_ij^ab`, a row `ab` a pair `i >= j`.
//!   7,288,704; 11,210,400.
//! - `mix`, the longer of `16 nx` and `o m vv4 + oo v4 m`: eight results of `nx`, then their eight steps; under the
//!   triples `fx`, then `tp`. 149,299,200; 196,071,840. At reach 2 it is `16 nx`: 116,619,264; 179,366,400.
//! - `hk`, `oo ov`, at `[k][i][j][b]`: `(ki|jb)` with `i` and `j` turned by the singles, and the ladder's rows with
//!   one place filled. 1,492,992; 2,916,000.
//! - `w4`, `nij oo`, at `[ij][kl]`, `i >= j`: the bracket of `t_kl^ab` in B6. 89,856; 216,000.
//! - `side`, `m4 vv`: `(kd|ac)` of one `k`, a row of `nv` a `d`; in the ladder `(pc|qd)` of one `p`, at
//!   `[q/4][c][d][q & 3]`. 11,197,440; 11,570,688.
//! - `plus`, `nij4 nv`, and `minus`, `nk4 nv`: the ladder's right sides, at `[ij/4][cd][ij & 3]`. 3,767,040 and
//!   3,201,984; 5,650,560 and 5,085,504.
//! - `vp` and `vm`, `4 nv` each: four rows of its left sides, at `[cd][q & 3]`. 188,352 each.
//! - `tmp`, the longest of `o nv`, `oo ov` and `oo oo`: small products. 1,492,992; 2,916,000.
//! - `pack.a`, `ROWS RUN`, and `pack.b`, `COLS RUN`: the packed sides of `prod`. 262,144 and 524,288.
//! - `wp`, `wo`, `wq`, `v vv` each: the cubes of a set of the triples. 10,077,696 each.
//! - `sets`, `o (o - 1) (o - 2) / 6 + o (o - 1)`: the energy of each set. 2,816; 5,320.
//! - The small arrays, `2 ov + 2 oo + 4 vv + 64` in all: 396,800; 403,280.
//!
//! All of it is 372,528,064 bytes for three waters, 522,705,216 at the limits and 78,528,640 for a pair. No step
//! reads a number that this solve has not written, but for places past the end of a last four, whose sums nothing
//! keeps.
//!
//! **The stages**, as `b_stage` digests them, each an array of little-endian f64, whole, from its first number. A
//! stage the last solve did not reach has no bytes, so its digest is the FNV's own start, 0xcbf29ce484222325.
//!
//! - **0**, the integrals the cycles read: `k1`, `kx`, `kl`, `km`, `kn`, `ko`, one after another.
//! - **1**, the amplitudes `x` as the solve ends: second order's at reach 1, coupled cluster's from reach 2 on.
//! - **2**, the last cycle's rings: `xr`, `yr`, `s`, one after another. Reach 2 on.
//! - **3**, the energy of each set of the triples, `sets`, in the order the sets run. Reach 3.
//!
//! **A cycle** reads `x` and leaves `R'` over the filled levels less the empty in a slot of `mix`, `R'` being B6's
//! `R` without the levels' own terms. Those are the amplitude times the empty less the filled, so the quotient is the
//! next amplitude itself, and less `x` it is B6's step. The steps, with every tilde written out:
//!
//! 1. `t`, `tx`, `u` from `x`.
//! 2. The field of the singles, `J_pq = t_k^c [2(pq|kc) - (pc|kq)]`: `jov`, `joo`, `jvv`, `jai`.
//! 3. The integrals over three empty orbitals, one `k` at a time, read from `g` and not kept: they go to `X`, `jvv`,
//!    `e`, and `u_ki^cd (ad|kc)` of the singles.
//! 4. `K_ac = J_ac - u_kl^ad (ld|kc)`, `P_bc = K_bc - t_k^b J_kc`, `Q_kj = J_kj + t_j^c J_kc + u_lj^cd (kd|lc)`.
//! 5. The singles: `J_ai + t_i^c K_ac - t_k^a Q_ki + u_ik^ac J_kc + u_ki^cd (ad|kc) - u_kl^ac (ki|lc)`.
//! 6. `X` and half of `Y`. The products of two singles stand in the left side of each ring,
//!    `t_li^ad / 2 + t_i^d t_l^a` and `u_il^ad / 4 - t_l^a t_i^d / 2`, so each is one product.
//! 7. `s = (Y / 2) u`, `Z[ia][jb] = X_iakc t_kj^bc`, then `P`, `Q` and the singles times `hk` into `s`. A term of `S`
//!    stands in `s` or in its transpose, whichever is a plain product: the doubles take both.
//! 8. The ladder, and with it the singles that touch three empty orbitals. Over every pair `p >= q` of all orbitals,
//!    `(pc|qd) (t_ij^cd + t_i^c t_j^d)` for `i >= j` is `V+ B+ + V- B-`, and for `(j, i)` it is `V+ B+ - V- B-`, with
//!    `V+- = (pc|qd) +- (pd|qc)` and `B+- = (t_ij^cd +- t_ij^dc) / 2` over `c >= d`, `B+` halved again at `c = d`.
//!    The rows with both empty go to the doubles, with one filled to `hk`, with both filled to `w4`.
//! 9. The doubles, every part added.
//!
//! **The mixing.** A cycle's result and its step take slot `cycle mod 8`. The step's length is the root of its `dot`
//! with itself, a pair `i > j` once. Under the stop the result is the answer. Else the next `x` is the sum of the
//! slots' results by the weights that make the same sum of their steps shortest, the weights adding to 1: the matrix
//! of the steps' products, scaled to 1 on its diagonal, is eliminated on the newest slot first, then on the largest
//! diagonal left, the first of equals, until none is over `2^-40`. A slot that is not reached has the weight 0.
//!
//! **The triples.** For three orbitals `x y z` with their empty letters, `w = (a x|b d) t_zy^cd - (c z|y l) t_xl^ab`
//! is one product, `v` by `m` by `vv`: `fx` holds `(a x|b d)` and after it `t_xl^ab`, `[ab/4][d, l][4]`; `tp` holds
//! `t_zy^cd` and after it `-(c z|y l)`, `[zy][c/4][d, l][4]`. Either side serves as the left one, so of the three
//! cyclic orders of a set two add to one cube in place and the third is laid over it by one turn of its axes. The
//! other three orders make a second cube; where two of the three orbitals are one, the first cube is the second.
//! Over a set's orders B7's sum is, for `a >= b >= c` with `e` the three cyclic orders of `(a, b, c)` and `f` the
//! others, `3 sum W V + W_e (V_e - 2 V_f) + W_f (V_f - 2 V_e)`, a letter with a foot the sum over its three.

use crate::nucleus3::fnv_bytes;

/// The terms of a partial sum; the rows and the columns `prod` packs at once.
pub const RUN: usize = 128;
pub const ROWS: usize = 256;
pub const COLS: usize = 512;
/// The amplitudes mixed at the most, and the cycles a solve takes at the most.
pub const SLOTS: usize = 8;
pub const CYCLES: i32 = 100;
/// The limits of B1, S4b's. `Work` holds them, and another tier's in their place.
pub const FILLED: usize = 15;
pub const EMPTY: usize = 108;
/// The codes: past a limit, not settled.
pub const PAST: i32 = 11;
pub const LOOSE: i32 = 13;
/// 2^-24 and 2^-34, the stops; 2^-40, the least diagonal of the mixing.
const M24: f64 = f64::from_bits(0x3e70_0000_0000_0000);
const M34: f64 = f64::from_bits(0x3dd0_0000_0000_0000);
const M40: f64 = f64::from_bits(0x3d70_0000_0000_0000);

/// What the second half answers: the three energies in hartree, the cycles, the code. `ecc` is CCSD's whole
/// correlation, `et` what the triples add to it. The code is 0 where the solve stands.
#[derive(Clone, Copy, Debug, Default)]
pub struct Amps {
    pub e2: f64,
    pub ecc: f64,
    pub et: f64,
    pub cycles: i32,
    pub code: i32,
}

/// The regions of the head's table, and the seconds the referee spends: the gathering and second order, the ladders,
/// the rest of the cycles, the triples. The seconds are the referee's alone.
#[derive(Default)]
pub struct Work {
    pub k1: Vec<f64>,
    pub kx: Vec<f64>,
    pub kl: Vec<f64>,
    pub km: Vec<f64>,
    pub kn: Vec<f64>,
    pub ko: Vec<f64>,
    pub x: Vec<f64>,
    pub mix: Vec<f64>,
    pub t: Vec<f64>,
    pub tx: Vec<f64>,
    pub u: Vec<f64>,
    pub xr: Vec<f64>,
    pub yr: Vec<f64>,
    pub s: Vec<f64>,
    pub ar: Vec<f64>,
    pub e: Vec<f64>,
    pub hk: Vec<f64>,
    pub w4: Vec<f64>,
    pub side: Vec<f64>,
    pub plus: Vec<f64>,
    pub minus: Vec<f64>,
    pub vp: Vec<f64>,
    pub vm: Vec<f64>,
    pub tmp: Vec<f64>,
    pub pack: Pack,
    pub wp: Vec<f64>,
    pub wo: Vec<f64>,
    pub wq: Vec<f64>,
    pub sets: Vec<f64>,
    /// The small arrays: `jov` `[kc]`, `joo` `[ki]`, `jvv` `[a][c]`, `kv` and `pv` `[b][c]`, `qo` `[k][j]`, `ra`
    /// the singles at `[a][i]`, `sq` one square of `v` by `v`.
    pub jov: Vec<f64>,
    pub joo: Vec<f64>,
    pub jvv: Vec<f64>,
    pub kv: Vec<f64>,
    pub pv: Vec<f64>,
    pub qo: Vec<f64>,
    pub ra: Vec<f64>,
    pub sq: Vec<f64>,
    /// The products of the slots' steps, `[8][8]`.
    pub gram: Vec<f64>,
    reach: u32,
    /// The most filled and the most empty orbitals.
    limits: Limits,
    pub spent: [f64; 4],
}

/// The most filled orbitals and the most empty ones, S4b's where none is named.
#[derive(Clone, Copy)]
struct Limits([usize; 2]);

impl Default for Limits {
    fn default() -> Self {
        Limits([FILLED, EMPTY])
    }
}

/// The packed sides of `prod`.
#[derive(Default)]
pub struct Pack {
    pub a: Vec<f64>,
    pub b: Vec<f64>,
}

fn four(n: usize) -> usize {
    (n + 3) & !3
}

/// The place of the pair of `p` and `q` in a triangle.
#[inline(always)]
fn tri(p: usize, q: usize) -> usize {
    if p >= q {
        ((p * (p + 1)) / 2) + q
    } else {
        ((q * (q + 1)) / 2) + p
    }
}

/// `n` numbers of `v`, all 0.
fn lay(v: &mut Vec<f64>, n: usize) {
    v.clear();
    v.resize(n, 0.0);
}

impl Work {
    pub fn new() -> Work {
        Work::default()
    }

    /// A tier with other limits: the most filled orbitals, the most empty ones.
    pub fn within(limits: [usize; 2]) -> Work {
        Work { limits: Limits(limits), ..Work::default() }
    }

    /// The regions for `o` filled and `v` empty orbitals, all 0, those of a reach that asks for them.
    fn size(&mut self, o: usize, v: usize, reach: u32) {
        let (m, ov, oo, vv) = (o + v, o * v, o * o, v * v);
        let (nij, nk, nv) = ((o * (o + 1)) / 2, (o * (o - 1)) / 2, (v * (v + 1)) / 2);
        let nx = ov + (nij * vv);
        for a in [&mut self.k1, &mut self.kx, &mut self.kl, &mut self.km] {
            lay(a, ov * ov);
        }
        lay(&mut self.kn, oo * ov);
        lay(&mut self.ko, oo * oo);
        lay(&mut self.x, nx);
        lay(&mut self.sets, 0);
        self.reach = reach;
        self.spent = [0.0; 4];
        lay(&mut self.gram, SLOTS * SLOTS);
        if reach < 2 {
            return;
        }
        let two = (2 * SLOTS) * nx;
        let three = if reach < 3 { 0 } else { ((o * m) * four(vv)) + ((oo * four(v)) * m) };
        lay(&mut self.mix, if two > three { two } else { three });
        for a in [&mut self.t, &mut self.tx, &mut self.u, &mut self.xr] {
            lay(a, ov * ov);
        }
        for a in [&mut self.yr, &mut self.s, &mut self.ar, &mut self.e] {
            lay(a, ov * ov);
        }
        lay(&mut self.hk, oo * ov);
        lay(&mut self.w4, nij * oo);
        lay(&mut self.side, four(m) * vv);
        lay(&mut self.plus, four(nij) * nv);
        lay(&mut self.minus, four(nk) * nv);
        lay(&mut self.vp, 4 * nv);
        lay(&mut self.vm, 4 * nv);
        let long = if (o * nv) > (oo * ov) { o * nv } else { oo * ov };
        lay(&mut self.tmp, if long > (oo * oo) { long } else { oo * oo });
        lay(&mut self.pack.a, ROWS * RUN);
        lay(&mut self.pack.b, COLS * RUN);
        lay(&mut self.jov, ov);
        lay(&mut self.joo, oo);
        lay(&mut self.jvv, vv);
        lay(&mut self.kv, vv);
        lay(&mut self.pv, vv);
        lay(&mut self.qo, oo);
        lay(&mut self.ra, ov);
        lay(&mut self.sq, vv);
        if reach > 2 {
            lay(&mut self.wp, v * vv);
            lay(&mut self.wo, v * vv);
            lay(&mut self.wq, v * vv);
        }
    }

    /// The FNV-1a 64 of a stage's bytes.
    pub fn stage(&self, k: usize) -> u64 {
        let none: &[f64] = &[];
        let of: [&[f64]; 6] = match k {
            0 => [&self.k1, &self.kx, &self.kl, &self.km, &self.kn, &self.ko],
            1 => [&self.x, none, none, none, none, none],
            2 if self.reach > 1 => [&self.xr, &self.yr, &self.s, none, none, none],
            3 if self.reach > 2 => [&self.sets, none, none, none, none, none],
            _ => [none; 6],
        };
        let mut b = Vec::new();
        for a in of {
            for v in a {
                b.extend_from_slice(&v.to_le_bytes());
            }
        }
        fnv_bytes(&b)
    }
}

// ------------------------------------------------------------------ the two long sums

/// The product of two vectors of `n`, in two lanes: the even places, the odd places, the two added.
#[inline(always)]
fn dot(a: &[f64], b: &[f64], n: usize) -> f64 {
    let (a, b) = (&a[..n], &b[..n]);
    let (mut lo, mut hi) = (0.0f64, 0.0f64);
    let mut k = 0;
    while (k + 2) <= n {
        lo = lo + (a[k] * b[k]);
        hi = hi + (a[k + 1] * b[k + 1]);
        k += 2;
    }
    if k < n {
        lo = lo + (a[k] * b[k]);
    }
    lo + hi
}

/// `y += c x`, number by number.
#[inline(always)]
fn add(y: &mut [f64], c: f64, x: &[f64], n: usize) {
    let (y, x) = (&mut y[..n], &x[..n]);
    for k in 0..n {
        y[k] = y[k] + (c * x[k]);
    }
}

/// Four rows by four columns over `k <= RUN` terms: `a` and `b` hold four numbers a term, those of the rows and of
/// the columns. The sixteen partial sums are added to the four rows of `c`, `cr` apart, from `c0`.
#[inline(always)]
fn block(a: &[f64], b: &[f64], k: usize, c: &mut [f64], c0: usize, cr: usize) {
    let (a, b) = (&a[..4 * k], &b[..4 * k]);
    let mut r0 = [0.0f64; 4];
    let mut r1 = [0.0f64; 4];
    let mut r2 = [0.0f64; 4];
    let mut r3 = [0.0f64; 4];
    let mut e = 0;
    while e < (4 * k) {
        let (p, q) = (&a[e..e + 4], &b[e..e + 4]);
        for l in 0..4 {
            r0[l] = r0[l] + (p[0] * q[l]);
        }
        for l in 0..4 {
            r1[l] = r1[l] + (p[1] * q[l]);
        }
        for l in 0..4 {
            r2[l] = r2[l] + (p[2] * q[l]);
        }
        for l in 0..4 {
            r3[l] = r3[l] + (p[3] * q[l]);
        }
        e += 4;
    }
    let c = &mut c[c0..(c0 + (3 * cr)) + 4];
    for l in 0..4 {
        c[l] = c[l] + r0[l];
        c[cr + l] = c[cr + l] + r1[l];
        c[(2 * cr) + l] = c[(2 * cr) + l] + r2[l];
        c[(3 * cr) + l] = c[(3 * cr) + l] + r3[l];
    }
}

/// `block` where the place holds `rows` by `cols` of the four by four: the sixteen go to a square of 0 first, and the
/// place takes its own.
#[inline(never)]
fn edge(a: &[f64], b: &[f64], k: usize, c: &mut [f64], c0: usize, cr: usize, rows: usize, cols: usize) {
    let mut t = [0.0f64; 16];
    block(a, b, k, &mut t, 0, 4);
    for r in 0..rows {
        for l in 0..cols {
            c[(c0 + (r * cr)) + l] = c[(c0 + (r * cr)) + l] + t[(4 * r) + l];
        }
    }
}

/// `C += A B` from packed sides over `k <= RUN` terms: `na` rows in fours, `4 k` numbers a four, and `nb` columns the
/// same. The longer side runs outside.
#[inline(never)]
fn blocks(
    a: &[f64],
    a0: usize,
    na: usize,
    b: &[f64],
    b0: usize,
    nb: usize,
    k: usize,
    c: &mut [f64],
    c0: usize,
    cr: usize,
) {
    if na > nb {
        let mut i = 0;
        while i < na {
            let mut j = 0;
            while j < nb {
                one(a, a0, na, i, b, b0, nb, j, k, c, c0, cr);
                j += 4;
            }
            i += 4;
        }
    } else {
        let mut j = 0;
        while j < nb {
            let mut i = 0;
            while i < na {
                one(a, a0, na, i, b, b0, nb, j, k, c, c0, cr);
                i += 4;
            }
            j += 4;
        }
    }
}

/// The four rows from `i` by the four columns from `j` of `blocks`.
#[inline(always)]
fn one(
    a: &[f64],
    a0: usize,
    na: usize,
    i: usize,
    b: &[f64],
    b0: usize,
    nb: usize,
    j: usize,
    k: usize,
    c: &mut [f64],
    c0: usize,
    cr: usize,
) {
    let (pa, pb) = (&a[a0 + (i * k)..], &b[b0 + (j * k)..]);
    let at = (c0 + (i * cr)) + j;
    let (rows, cols) = (na - i, nb - j);
    if (rows >= 4) && (cols >= 4) {
        block(pa, pb, k, c, at, cr);
    } else {
        edge(pa, pb, k, c, at, cr, if rows < 4 { rows } else { 4 }, if cols < 4 { cols } else { 4 });
    }
}

/// A side of a product where it stands: its first number, the step from a row (or a column) of `C` to the next, the
/// step from a term of the summed letter to the next.
#[derive(Clone, Copy)]
pub(crate) struct At<'a> {
    of: &'a [f64],
    from: usize,
    line: usize,
    term: usize,
}

pub(crate) fn at(of: &[f64], from: usize, line: usize, term: usize) -> At<'_> {
    At { of, from, line, term }
}

/// `C += s A B`: `na` rows, `nb` columns, `n` terms. The rows of `C` stand `cr` apart from `c0`, and a row's numbers
/// side by side. Terms go by `RUN`, columns by `COLS`, rows by `ROWS`, each packed in fours with 0 past the end.
#[inline(never)]
pub(crate) fn prod(
    s: f64,
    a: At,
    b: At,
    na: usize,
    nb: usize,
    n: usize,
    c: &mut [f64],
    c0: usize,
    cr: usize,
    pack: &mut Pack,
) {
    let mut e0 = 0;
    while e0 < n {
        let k = if (n - e0) < RUN { n - e0 } else { RUN };
        let mut j0 = 0;
        while j0 < nb {
            let cols = if (nb - j0) < COLS { nb - j0 } else { COLS };
            fours(1.0, b, j0, cols, e0, k, &mut pack.b);
            let mut i0 = 0;
            while i0 < na {
                let rows = if (na - i0) < ROWS { na - i0 } else { ROWS };
                fours(s, a, i0, rows, e0, k, &mut pack.a);
                blocks(&pack.a, 0, rows, &pack.b, 0, cols, k, c, (c0 + (i0 * cr)) + j0, cr);
                i0 += ROWS;
            }
            j0 += COLS;
        }
        e0 += RUN;
    }
}

/// Lines `l0` to `l0 + lines` of a side over the terms `e0` to `e0 + k`, times `s`, in fours: `[line/4][term][4]`.
#[inline(always)]
fn fours(s: f64, a: At, l0: usize, lines: usize, e0: usize, k: usize, out: &mut [f64]) {
    let mut l = 0;
    while l < lines {
        let out = &mut out[l * k..(l + 4) * k];
        let from = (a.from + ((l0 + l) * a.line)) + (e0 * a.term);
        if (lines - l) >= 4 {
            for e in 0..k {
                let r = from + (e * a.term);
                out[4 * e] = s * a.of[r];
                out[(4 * e) + 1] = s * a.of[r + a.line];
                out[(4 * e) + 2] = s * a.of[r + (2 * a.line)];
                out[(4 * e) + 3] = s * a.of[r + (3 * a.line)];
            }
        } else {
            for e in 0..k {
                for r in 0..4 {
                    let y = if (l + r) < lines { s * a.of[(from + (r * a.line)) + (e * a.term)] } else { 0.0 };
                    out[(4 * e) + r] = y;
                }
            }
        }
        l += 4;
    }
}

/// The processor's seconds of this thread, for `Work::spent`; no result hangs on them.
fn spent() -> f64 {
    let s = std::fs::read_to_string("/proc/thread-self/schedstat").unwrap_or_default();
    s.split(' ').next().and_then(|x| x.parse::<f64>().ok()).unwrap_or(0.0) * 1e-9
}

// ------------------------------------------------------------------ the seam

/// The second half, from the seam of B5. `reach` is 1 second order, 2 CCSD, 3 CCSD(T); `tight` is the lone
/// molecule's stop. Past a limit the regions stay as they are.
pub fn amps(o: usize, v: usize, eps: &[f64], g: &[f64], reach: u32, tight: bool, w: &mut Work) -> Amps {
    let mut r = Amps::default();
    let Limits([filled, empty]) = w.limits;
    if (o > filled) || (v > empty) {
        r.code = PAST;
        return r;
    }
    if (o == 0) || (v == 0) {
        *w = Work::within([filled, empty]);
        return r;
    }
    w.size(o, v, reach);
    let clock = spent();
    gather(o, v, g, w);
    r.e2 = second(o, v, eps, w);
    w.spent[0] = spent() - clock;
    if reach < 2 {
        return r;
    }
    let nx = w.x.len();
    let stop = if tight { M34 } else { M24 };
    let mut settled = false;
    while !settled {
        if r.cycles == CYCLES {
            r.code = LOOSE;
            return r;
        }
        let slot = (r.cycles as usize) % SLOTS;
        cycle(o, v, eps, g, slot, w);
        r.cycles += 1;
        let have = if (r.cycles as usize) < SLOTS { r.cycles as usize } else { SLOTS };
        let far = step(nx, slot, have, w);
        if far < stop {
            for k in 0..nx {
                w.x[k] = w.mix[(slot * nx) + k];
            }
            settled = true;
        } else {
            mingle(nx, slot, have, w);
        }
    }
    r.ecc = energy(o, v, w);
    if reach > 2 {
        let clock = spent();
        r.et = triples(o, v, eps, g, w);
        w.spent[3] = spent() - clock;
    }
    r
}

/// Stage 0: the integrals with two, three and four filled orbitals, from the square.
fn gather(o: usize, v: usize, g: &[f64], w: &mut Work) {
    let (m, ov) = (o + v, o * v);
    let sp = (((m * (m + 1)) / 2) + 1) & !1;
    for i in 0..o {
        for a in 0..v {
            let ia = (i * v) + a;
            let row = &g[tri(o + a, i) * sp..];
            for j in 0..o {
                for b in 0..v {
                    w.k1[((ia * ov) + (j * v)) + b] = row[tri(o + b, j)];
                }
            }
            for k in 0..o {
                let row = &g[tri(k, i) * sp..];
                for c in 0..v {
                    w.km[((ia * ov) + (k * v)) + c] = row[tri(o + a, o + c)];
                }
            }
        }
    }
    for i in 0..o {
        for a in 0..v {
            let ia = (i * v) + a;
            for j in 0..o {
                for b in 0..v {
                    let k = ((ia * ov) + (j * v)) + b;
                    w.kx[k] = w.k1[((((i * v) + b) * ov) + (j * v)) + a];
                    w.kl[k] = (2.0 * w.k1[k]) - w.kx[k];
                }
            }
        }
    }
    for k in 0..o {
        for i in 0..o {
            let row = &g[tri(k, i) * sp..];
            let ki = (k * o) + i;
            for l in 0..o {
                for c in 0..v {
                    w.kn[((ki * ov) + (l * v)) + c] = row[tri(o + c, l)];
                }
                for j in 0..o {
                    w.ko[(((ki * o) + l) * o) + j] = row[tri(l, j)];
                }
            }
        }
    }
}

/// Second order's doubles into `x`, no singles, and its energy.
fn second(o: usize, v: usize, eps: &[f64], w: &mut Work) -> f64 {
    let (ov, vv) = (o * v, v * v);
    for i in 0..o {
        for j in 0..=i {
            let ij = ov + (tri(i, j) * vv);
            for a in 0..v {
                for b in 0..v {
                    let d = (eps[i] + eps[j]) - (eps[o + a] + eps[o + b]);
                    w.x[(ij + (a * v)) + b] = w.k1[((((i * v) + a) * ov) + (j * v)) + b] / d;
                }
            }
        }
    }
    energy(o, v, w)
}

/// The correlation energy of `x`: a sum a pair `i >= j` and a row `a`, twice where `i > j`, added in that order.
fn energy(o: usize, v: usize, w: &Work) -> f64 {
    let (ov, vv) = (o * v, v * v);
    let mut e = 0.0;
    for i in 0..o {
        for j in 0..=i {
            let ij = ov + (tri(i, j) * vv);
            let mut p = 0.0;
            for a in 0..v {
                let ia = (i * v) + a;
                let l = &w.kl[(ia * ov) + (j * v)..];
                p = p + (dot(&w.x[ij + (a * v)..], l, v) + (w.x[ia] * dot(&w.x[j * v..], l, v)));
            }
            e = e + (if i > j { p + p } else { p });
        }
    }
    e
}

// ------------------------------------------------------------------ the mixing

/// The step of a slot, its products with every step kept, and its length.
fn step(nx: usize, slot: usize, have: usize, w: &mut Work) -> f64 {
    let (new, old) = w.mix.split_at_mut(SLOTS * nx);
    for k in 0..nx {
        old[(slot * nx) + k] = new[(slot * nx) + k] - w.x[k];
    }
    for r in 0..have {
        let p = dot(&old[slot * nx..], &old[r * nx..], nx);
        w.gram[(slot * SLOTS) + r] = p;
        w.gram[(r * SLOTS) + slot] = p;
    }
    w.gram[(slot * SLOTS) + slot].sqrt()
}

/// The next `x`: the slots' results by the weights that make their steps' sum shortest. The slot just written is the
/// first pivot and the largest diagonal left is the next. Steps along one line then leave the newest result alone,
/// which is the plain step.
fn mingle(nx: usize, slot: usize, have: usize, w: &mut Work) {
    const N: usize = SLOTS + 1;
    let mut a = [0.0f64; SLOTS * N];
    let mut scale = [0.0f64; SLOTS];
    let mut used = [false; SLOTS];
    for k in 0..have {
        scale[k] = 1.0 / w.gram[(k * SLOTS) + k].sqrt();
    }
    for r in 0..have {
        for c in 0..have {
            a[(r * N) + c] = (w.gram[(r * SLOTS) + c] * scale[r]) * scale[c];
        }
        a[(r * N) + SLOTS] = scale[r];
    }
    for turn in 0..have {
        let (mut k, mut most) = (if turn == 0 { slot } else { SLOTS }, M40);
        for r in 0..have {
            if (turn > 0) && !used[r] && (a[(r * N) + r] > most) {
                most = a[(r * N) + r];
                k = r;
            }
        }
        if k == SLOTS {
            break;
        }
        used[k] = true;
        for r in 0..have {
            if r != k {
                let f = a[(r * N) + k] / a[(k * N) + k];
                for c in 0..N {
                    a[(r * N) + c] = a[(r * N) + c] - (f * a[(k * N) + c]);
                }
            }
        }
    }
    let mut c = [0.0f64; SLOTS];
    let mut sum = 0.0;
    for k in 0..have {
        if used[k] {
            c[k] = (a[(k * N) + SLOTS] / a[(k * N) + k]) * scale[k];
        }
        sum = sum + c[k];
    }
    for k in 0..nx {
        w.x[k] = 0.0;
    }
    for k in 0..have {
        add(&mut w.x, c[k] / sum, &w.mix[k * nx..], nx);
    }
}

// ------------------------------------------------------------------ a cycle

/// One cycle: from `x` to the slot's next amplitudes, by the nine steps of the head.
fn cycle(o: usize, v: usize, eps: &[f64], g: &[f64], slot: usize, w: &mut Work) {
    let clock = spent();
    let (ov, oo, vv) = (o * v, o * o, v * v);
    let nv = (v * (v + 1)) / 2;
    let nij = (o * (o + 1)) / 2;
    let nx = ov + (nij * vv);
    let sp = ((((o + v) * ((o + v) + 1)) / 2) + 1) & !1;
    let Work {
        k1, kx, kl, km, kn, ko, x, mix, t, tx, u, xr, yr, s, ar, e, hk, w4, side, tmp, pack, jov, joo, jvv, kv, pv,
        qo, ra, sq, ..
    } = w;
    let t1 = &x[..ov];

    // 1. the doubles as squares
    for i in 0..o {
        for j in 0..=i {
            let ij = ov + (tri(i, j) * vv);
            for a in 0..v {
                for b in 0..v {
                    let y = x[(ij + (a * v)) + b];
                    t[((((i * v) + a) * ov) + (j * v)) + b] = y;
                    if i > j {
                        t[((((j * v) + b) * ov) + (i * v)) + a] = y;
                    }
                }
            }
        }
    }
    for i in 0..o {
        for a in 0..v {
            let ia = ((i * v) + a) * ov;
            for j in 0..o {
                for b in 0..v {
                    let k = (ia + (j * v)) + b;
                    tx[k] = t[((((i * v) + b) * ov) + (j * v)) + a];
                    u[k] = (2.0 * t[k]) - tx[k];
                }
            }
        }
    }

    // 2. the field of the singles; the singles' first terms, J_ai + u_ik^ac J_kc
    for kc in 0..ov {
        jov[kc] = dot(&kl[kc * ov..], t1, ov);
    }
    for k in 0..o {
        for i in 0..o {
            let mut p = 0.0;
            for l in 0..o {
                p = p + dot(&kn[((((l * o) + i) * ov) + (k * v))..], &t1[l * v..], v);
            }
            joo[(k * o) + i] = (2.0 * dot(&kn[((k * o) + i) * ov..], t1, ov)) - p;
        }
    }
    for i in 0..o {
        for a in 0..v {
            let ia = (i * v) + a;
            let j = (2.0 * dot(&k1[ia * ov..], t1, ov)) - dot(&km[ia * ov..], t1, ov);
            ra[(a * o) + i] = j + dot(&u[ia * ov..], jov, ov);
        }
    }

    // 3. three empty orbitals, one k at a time: side[d][ac] = (kd|ac), a >= c
    for n in 0..nv {
        sq[n] = 0.0;
    }
    for k in 0..o {
        for d in 0..v {
            let row = &g[tri(o + d, k) * sp..];
            let mut n = d * nv;
            for a in 0..v {
                let from = tri(o + a, o);
                for c in 0..=a {
                    side[n + c] = row[from + c];
                }
                n += a + 1;
            }
            add(sq, 2.0 * t1[(k * v) + d], &side[d * nv..], nv);
        }
        // X takes (ki|ac) + t_i^d (kd|ac)
        for n in 0..o * nv {
            tmp[n] = 0.0;
        }
        prod(1.0, at(t1, 0, v, 1), at(side, 0, 1, nv), o, nv, v, tmp, 0, nv, pack);
        for i in 0..o {
            for a in 0..v {
                let r = (((i * v) + a) * ov) + (k * v);
                for c in 0..v {
                    xr[r + c] = km[r + c] + tmp[(i * nv) + tri(a, c)];
                }
            }
        }
        // e[kc][ia] = t_i^d (ad|kc), and the singles' u_ki^cd (ad|kc)
        for c in 0..v {
            let kc = (k * v) + c;
            let from = c * nv;
            for a in 0..v {
                for d in 0..=a {
                    let y = side[(from + tri(a, 0)) + d];
                    kv[(a * v) + d] = y;
                    kv[(d * v) + a] = y;
                }
            }
            for n in 0..ov {
                tmp[n] = 0.0;
            }
            prod(1.0, at(t1, 0, v, 1), at(kv, 0, v, 1), o, v, v, tmp, 0, v, pack);
            for ia in 0..ov {
                e[(kc * ov) + ia] = tmp[ia];
            }
            prod(1.0, at(kv, 0, v, 1), at(u, kc * ov, v, 1), v, o, v, ra, 0, o, pack);
        }
    }
    for a in 0..v {
        for c in 0..v {
            let mut p = 0.0;
            for k in 0..o {
                p = p + e[((((k * v) + c) * ov) + (k * v)) + a];
            }
            jvv[(a * v) + c] = sq[tri(a, c)] - p;
        }
    }

    // 4. K_ac, P_bc, Q_kj
    for n in 0..vv {
        kv[n] = jvv[n];
    }
    for k in 0..o {
        prod(-1.0, at(u, (k * v) * ov, ov, 1), at(k1, (k * v) * ov, ov, 1), v, v, ov, kv, 0, v, pack);
    }
    for n in 0..vv {
        pv[n] = kv[n];
    }
    prod(-1.0, at(t1, 0, 1, v), at(jov, 0, 1, v), v, v, o, pv, 0, v, pack);
    for n in 0..oo {
        qo[n] = joo[n];
    }
    prod(1.0, at(jov, 0, v, 1), at(t1, 0, v, 1), o, o, v, qo, 0, o, pack);
    prod(1.0, at(k1, 0, v * ov, 1), at(u, 0, v * ov, 1), o, o, v * ov, qo, 0, o, pack);

    // 5. the singles
    prod(1.0, at(kv, 0, v, 1), at(t1, 0, v, 1), v, o, v, ra, 0, o, pack);
    prod(-1.0, at(t1, 0, 1, v), at(qo, 0, 1, o), v, o, o, ra, 0, o, pack);
    for k in 0..o {
        prod(-1.0, at(u, (k * v) * ov, ov, 1), at(kn, (k * o) * ov, ov, 1), v, o, ov, ra, 0, o, pack);
    }

    // 6. X less t_l^a (ki|lc); half of Y = (ai|kc)~ - (ki|ac)~ / 2, each without its products of two singles
    for i in 0..o {
        for k in 0..o {
            // sq[a][c] = t_l^a (ki|lc)
            for n in 0..vv {
                sq[n] = 0.0;
            }
            prod(1.0, at(t1, 0, 1, v), at(kn, ((k * o) + i) * ov, 1, v), v, v, o, sq, 0, v, pack);
            for a in 0..v {
                let r = (((i * v) + a) * ov) + (k * v);
                for c in 0..v {
                    xr[r + c] = xr[r + c] - sq[(a * v) + c];
                }
            }
        }
        for a in 0..v {
            let ia = (i * v) + a;
            for kc in 0..ov {
                let n = (ia * ov) + kc;
                yr[n] = (k1[n] + e[(kc * ov) + ia]) - (0.5 * xr[n]);
            }
        }
        // less t_l^a (li|kc)
        prod(-1.0, at(t1, 0, 1, v), at(kn, i * ov, 1, o * ov), v, ov, o, yr, (i * v) * ov, ov, pack);
    }
    for i in 0..o {
        for a in 0..v {
            for l in 0..o {
                let r = (((i * v) + a) * ov) + (l * v);
                let p = t1[(l * v) + a];
                for d in 0..v {
                    ar[r + d] = (0.5 * tx[r + d]) + (t1[(i * v) + d] * p);
                }
            }
        }
    }
    prod(-1.0, at(ar, 0, ov, 1), at(kx, 0, 1, ov), ov, ov, ov, xr, 0, ov, pack);
    for i in 0..o {
        for a in 0..v {
            for l in 0..o {
                let r = (((i * v) + a) * ov) + (l * v);
                let p = t1[(l * v) + a];
                for d in 0..v {
                    ar[r + d] = (0.25 * u[r + d]) - (0.5 * (t1[(i * v) + d] * p));
                }
            }
        }
    }
    prod(1.0, at(ar, 0, ov, 1), at(kl, 0, 1, ov), ov, ov, ov, yr, 0, ov, pack);

    // 7. s = (Y / 2) u, then Z = X t in Y's place, then P and Q
    for n in 0..ov * ov {
        s[n] = 0.0;
    }
    prod(1.0, at(yr, 0, ov, 1), at(u, 0, 1, ov), ov, ov, ov, s, 0, ov, pack);
    for n in 0..ov * ov {
        yr[n] = 0.0;
    }
    prod(1.0, at(xr, 0, ov, 1), at(tx, 0, 1, ov), ov, ov, ov, yr, 0, ov, pack);
    prod(1.0, at(t, 0, v, 1), at(pv, 0, v, 1), ov * o, v, v, s, 0, v, pack);
    prod(-1.0, at(qo, 0, 1, o), at(t, 0, 1, v * ov), o, v * ov, o, s, 0, v * ov, pack);

    // the starts of hk[k][i][j][b] = (ki|jb) + t_i^c (kc|jb) + t_j^d (ki|bd)
    for n in 0..oo * ov {
        hk[n] = kn[n];
        tmp[n] = 0.0;
    }
    for k in 0..o {
        prod(1.0, at(t1, 0, v, 1), at(k1, (k * v) * ov, 1, ov), o, ov, v, hk, (k * o) * ov, ov, pack);
    }
    prod(1.0, at(km, 0, v, 1), at(t1, 0, v, 1), ov * o, o, v, tmp, 0, o, pack);
    for i in 0..o {
        for b in 0..v {
            for k in 0..o {
                for j in 0..o {
                    let to = (((((k * o) + i) * o) + j) * v) + b;
                    let of = (((((i * v) + b) * o) + k) * o) + j;
                    hk[to] = hk[to] + tmp[of];
                }
            }
        }
    }
    // and of w4[ij][kl] = (ki|lj) + t_j^d (ki|ld) + t_i^c (lj|kc)
    for n in 0..oo * oo {
        tmp[n] = 0.0;
    }
    prod(1.0, at(kn, 0, v, 1), at(t1, 0, v, 1), oo * o, o, v, tmp, 0, o, pack);
    for i in 0..o {
        for j in 0..=i {
            for k in 0..o {
                for l in 0..o {
                    let (ki, lj) = ((k * o) + i, (l * o) + j);
                    let y = tmp[(ki * oo) + lj] + tmp[(lj * oo) + ki];
                    w4[((tri(i, j) * oo) + (k * o)) + l] = ko[(ki * oo) + lj] + y;
                }
            }
        }
    }
    // and of the doubles, (ai|bj) + t_i^c (ac|bj) + t_j^d (ai|bd)
    for i in 0..o {
        for j in 0..=i {
            let ij = ((slot * nx) + ov) + (tri(i, j) * vv);
            for a in 0..v {
                for b in 0..v {
                    let (ia, jb) = ((i * v) + a, (j * v) + b);
                    mix[(ij + (a * v)) + b] = k1[(ia * ov) + jb] + (e[(jb * ov) + ia] + e[(ia * ov) + jb]);
                }
            }
        }
    }
    w.spent[2] += spent() - clock;

    // 8. the ladder
    let clock = spent();
    ladder(o, v, g, slot, w);
    w.spent[1] += spent() - clock;

    // 9. the doubles
    let clock = spent();
    let Work { x, mix, yr, s, ar, hk, w4, ra, pack, .. } = w;
    let t1 = &x[..ov];
    for i in 0..o {
        prod(-1.0, at(t1, 0, 1, v), at(hk, i * ov, 1, o * ov), v, ov, o, s, (i * v) * ov, ov, pack);
    }
    for k in 0..o {
        for l in 0..o {
            let (kl, tr) = (((k * o) + l) * vv, ov + (tri(k, l) * vv));
            for a in 0..v {
                for b in 0..v {
                    let y = if k >= l { x[(tr + (a * v)) + b] } else { x[(tr + (b * v)) + a] };
                    ar[(kl + (a * v)) + b] = y + (t1[(k * v) + a] * t1[(l * v) + b]);
                }
            }
        }
    }
    let new = slot * nx;
    prod(1.0, at(w4, 0, oo, 1), at(ar, 0, 1, vv), nij, vv, oo, mix, new + ov, vv, pack);
    for i in 0..o {
        for j in 0..=i {
            let ij = (new + ov) + (tri(i, j) * vv);
            for a in 0..v {
                for b in 0..v {
                    let (ia, jb, ja, ib) = ((i * v) + a, (j * v) + b, (j * v) + a, (i * v) + b);
                    let y = s[(ia * ov) + jb] + s[(jb * ov) + ia];
                    let z = 0.5 * (yr[(ia * ov) + jb] + yr[(jb * ov) + ia]);
                    let z = z + (yr[(ja * ov) + ib] + yr[(ib * ov) + ja]);
                    let d = (eps[i] + eps[j]) - (eps[o + a] + eps[o + b]);
                    let n = (ij + (a * v)) + b;
                    mix[n] = (mix[n] + (y - z)) / d;
                }
            }
        }
    }
    for i in 0..o {
        for a in 0..v {
            mix[(new + (i * v)) + a] = ra[(a * o) + i] / (eps[i] - eps[o + a]);
        }
    }
    w.spent[2] += spent() - clock;
}

/// Step 8: `(pc|qd) (t_ij^cd + t_i^c t_j^d)` for every `p >= q` and `i >= j`, four `q` at a time, into the slot's
/// doubles, `hk` and `w4`.
fn ladder(o: usize, v: usize, g: &[f64], slot: usize, w: &mut Work) {
    let (m, ov, oo, vv) = (o + v, o * v, o * o, v * v);
    let nv = (v * (v + 1)) / 2;
    let (nij, nk) = ((o * (o + 1)) / 2, (o * (o - 1)) / 2);
    let new = (slot * (ov + (nij * vv))) + ov;
    let sp = (((m * (m + 1)) / 2) + 1) & !1;
    let Work { x, mix, hk, w4, side, plus, minus, vp, vm, .. } = w;

    // the right sides
    for i in 0..o {
        for j in 0..=i {
            let ij = tri(i, j);
            let t = &x[ov + (ij * vv)..];
            let up = ((ij / 4) * (4 * nv)) + (ij & 3);
            let (dn, n) = if i > j {
                let k = ((i * (i - 1)) / 2) + j;
                (((k / 4) * (4 * nv)) + (k & 3), true)
            } else {
                (0, false)
            };
            let mut cd = 0;
            for c in 0..v {
                for d in 0..=c {
                    let p = t[(c * v) + d] + (x[(i * v) + c] * x[(j * v) + d]);
                    let q = t[(d * v) + c] + (x[(i * v) + d] * x[(j * v) + c]);
                    let half = if c == d { 0.25 } else { 0.5 };
                    plus[up + (4 * cd)] = half * (p + q);
                    if n {
                        minus[dn + (4 * cd)] = 0.5 * (p - q);
                    }
                    cd += 1;
                }
            }
        }
    }

    let (mut hp, mut hm) = ([0.0f64; 480], [0.0f64; 480]);
    let (n4, k4) = (four(nij), four(nk));
    for p in 0..m {
        // side[q/4][c][d][q & 3] = (pc|qd) for q <= p
        for c in 0..v {
            let row = &g[tri(p, o + c) * sp..][..sp];
            for d in 0..v {
                let (cd, dd) = (4 * ((c * v) + d), o + d);
                let from = tri(dd, 0);
                let last = if p < dd { p } else { dd };
                let mut q = 0;
                while (q + 3) <= last {
                    let to = (q * vv) + cd;
                    for r in 0..4 {
                        side[to + r] = row[(from + q) + r];
                    }
                    q += 4;
                }
                while q <= last {
                    side[(((q / 4) * (4 * vv)) + cd) + (q & 3)] = row[from + q];
                    q += 1;
                }
                while q <= p {
                    side[(((q / 4) * (4 * vv)) + cd) + (q & 3)] = row[tri(q, dd)];
                    q += 1;
                }
            }
        }
        for qb in 0..=(p / 4) {
            // the left sides, four rows
            let part = &side[qb * (4 * vv)..(qb + 1) * (4 * vv)];
            let mut cd = 0;
            for c in 0..v {
                for d in 0..=c {
                    let (y, z) = (&part[4 * ((c * v) + d)..][..4], &part[4 * ((d * v) + c)..][..4]);
                    let (up, dn) = (&mut vp[cd..cd + 4], &mut vm[cd..cd + 4]);
                    for r in 0..4 {
                        up[r] = y[r] + z[r];
                        dn[r] = y[r] - z[r];
                    }
                    cd += 4;
                }
            }
            for n in 0..4 * n4 {
                hp[n] = 0.0;
            }
            for n in 0..4 * k4 {
                hm[n] = 0.0;
            }
            let mut e = 0;
            while e < nv {
                let k = if (nv - e) < RUN { nv - e } else { RUN };
                let mut j = 0;
                while j < n4 {
                    block(&vp[4 * e..], &plus[(j * nv) + (4 * e)..], k, &mut hp, j, n4);
                    j += 4;
                }
                j = 0;
                while j < k4 {
                    block(&vm[4 * e..], &minus[(j * nv) + (4 * e)..], k, &mut hm, j, k4);
                    j += 4;
                }
                e += RUN;
            }
            for r in 0..4 {
                let q = (4 * qb) + r;
                if q > p {
                    break;
                }
                for i in 0..o {
                    for j in 0..=i {
                        let ij = tri(i, j);
                        let y = hp[(r * n4) + ij];
                        let z = if i > j { hm[((r * k4) + ((i * (i - 1)) / 2)) + j] } else { 0.0 };
                        let (f, b) = (y + z, y - z);
                        if q >= o {
                            let (a, c) = (p - o, q - o);
                            let k = new + (ij * vv);
                            mix[(k + (a * v)) + c] = mix[(k + (a * v)) + c] + f;
                            if a != c {
                                mix[(k + (c * v)) + a] = mix[(k + (c * v)) + a] + b;
                            }
                        } else if p >= o {
                            let k = ((((((q * o) + j) * o) + i) * v) + p) - o;
                            hk[k] = hk[k] + f;
                            if i > j {
                                let k = ((((((q * o) + i) * o) + j) * v) + p) - o;
                                hk[k] = hk[k] + b;
                            }
                        } else {
                            let k = ij * oo;
                            w4[(k + (p * o)) + q] = w4[(k + (p * o)) + q] + f;
                            if p != q {
                                w4[(k + (q * o)) + p] = w4[(k + (q * o)) + p] + b;
                            }
                        }
                    }
                }
            }
        }
    }
}

// ------------------------------------------------------------------ the triples

/// The triples' energy from `x`. The sets of three different orbitals run first, `i > j > k`, `i` outermost; then
/// those with two alike, `(i, j, j)`, `i` outermost, `j` over the others.
pub fn triples(o: usize, v: usize, eps: &[f64], g: &[f64], w: &mut Work) -> f64 {
    let (m, ov, vv) = (o + v, o * v, v * v);
    let sp = (((m * (m + 1)) / 2) + 1) & !1;
    let (v4, vv4) = (four(v), four(vv));
    let (fx, tp) = w.mix.split_at_mut((o * m) * vv4);
    for n in 0..fx.len() {
        fx[n] = 0.0;
    }
    for n in 0..tp.len() {
        tp[n] = 0.0;
    }
    let t2 = &w.x[ov..];
    // fx: [x][ab/4][d, then l][ab & 3] = (ax|bd), then t_xl^ab
    for x in 0..o {
        for a in 0..v {
            let row = &g[tri(o + a, x) * sp..];
            for b in 0..v {
                let ab = (a * v) + b;
                let to = (((x * vv4) + (ab & !3)) * m) + (ab & 3);
                for d in 0..v {
                    fx[to + (4 * d)] = row[tri(o + b, o + d)];
                }
                for l in 0..o {
                    let y = if x >= l { t2[(tri(x, l) * vv) + ab] } else { t2[((tri(x, l) * vv) + (b * v)) + a] };
                    fx[to + (4 * (v + l))] = y;
                }
            }
        }
    }
    // tp: [z][y][c/4][d, then l][c & 3] = t_zy^cd, then -(cz|yl)
    for z in 0..o {
        for y in 0..o {
            for c in 0..v {
                let to = (((((z * o) + y) * v4) + (c & !3)) * m) + (c & 3);
                for d in 0..v {
                    let k = tri(z, y) * vv;
                    tp[to + (4 * d)] = if z >= y { t2[(k + (c * v)) + d] } else { t2[(k + (d * v)) + c] };
                }
                for l in 0..o {
                    tp[to + (4 * (v + l))] = -w.kn[((((y * o) + l) * ov) + (z * v)) + c];
                }
            }
        }
    }
    let (fx, tp) = (&*fx, &*tp);
    let mut sum = 0.0;
    w.sets.clear();
    for i in 0..o {
        for j in 0..i {
            for k in 0..j {
                cube(o, v, fx, tp, i, j, k, &mut w.wp, &mut w.wq);
                cube(o, v, fx, tp, i, k, j, &mut w.wo, &mut w.wq);
                let e = 2.0 * set(o, v, eps, &w.k1, &w.x, i, j, k, &w.wp, &w.wo);
                w.sets.push(e);
                sum = sum + e;
            }
        }
    }
    for i in 0..o {
        for j in 0..o {
            if i != j {
                cube(o, v, fx, tp, i, j, j, &mut w.wp, &mut w.wq);
                let e = set(o, v, eps, &w.k1, &w.x, i, j, j, &w.wp, &w.wp);
                w.sets.push(e);
                sum = sum + e;
            }
        }
    }
    sum
}

/// The three cyclic orders of `(x, y, z)` with their letters `(a, b, c)`, at `out[a][b][c]`. `turn` is scratch.
fn cube(o: usize, v: usize, fx: &[f64], tp: &[f64], x: usize, y: usize, z: usize, out: &mut [f64], turn: &mut [f64]) {
    let (m, vv) = (o + v, v * v);
    let (fs, ts) = (m * four(vv), m * four(v));
    for n in 0..v * vv {
        out[n] = 0.0;
        turn[n] = 0.0;
    }
    // (x, y, z): rows ab, columns c. (y, z, x): rows a, columns bc. (z, x, y): rows b, columns ca.
    blocks(fx, x * fs, vv, tp, ((z * o) + y) * ts, v, m, out, 0, v);
    blocks(tp, ((x * o) + z) * ts, v, fx, y * fs, vv, m, out, 0, vv);
    blocks(tp, ((y * o) + x) * ts, v, fx, z * fs, vv, m, turn, 0, vv);
    for b in 0..v {
        let mut a = 0;
        while a < v {
            let n = if (v - a) < 4 { v - a } else { 4 };
            for c in 0..v {
                for r in 0..n {
                    let to = ((((a + r) * v) + b) * v) + c;
                    let of = ((((b * v) + c) * v) + a) + r;
                    out[to] = out[to] + turn[of];
                }
            }
            a += 4;
        }
    }
}

/// What `apart` reads: `(ia|jb)`, the singles of the three orbitals, the places of `(ai|bj)`, `(ai|ck)`, `(bj|ck)`.
struct Near<'a> {
    k1: &'a [f64],
    ti: &'a [f64],
    tj: &'a [f64],
    tk: &'a [f64],
    ij: usize,
    ik: usize,
    jk: usize,
    ov: usize,
}

/// `V` less `W` with `a b c` at the places of `i j k`: `t_i^a (bj|ck) + t_j^b (ai|ck) + t_k^c (ai|bj)`.
#[inline(always)]
fn apart(n: &Near, a: usize, b: usize, c: usize) -> f64 {
    let y = n.ti[a] * n.k1[(n.jk + (b * n.ov)) + c];
    let z = n.tj[b] * n.k1[(n.ik + (a * n.ov)) + c];
    (y + z) + (n.tk[c] * n.k1[(n.ij + (a * n.ov)) + b])
}

/// One set's sum: `p[a][b][c]` and `q[a][c][b]` add to `W_ijk^abc`.
fn set(
    o: usize,
    v: usize,
    eps: &[f64],
    k1: &[f64],
    x: &[f64],
    i: usize,
    j: usize,
    k: usize,
    p: &[f64],
    q: &[f64],
) -> f64 {
    let ov = o * v;
    let vv = v * v;
    let (p, q) = (&p[..v * vv], &q[..v * vv]);
    let (ti, tj, tk) = (&x[i * v..][..v], &x[j * v..][..v], &x[k * v..][..v]);
    // the places of (ai|bj), (ai|ck), (bj|ck): a row a first letter
    let (ij, ik, jk) = ((i * v) * ov + (j * v), (i * v) * ov + (k * v), (j * v) * ov + (k * v));
    let three = (eps[i] + eps[j]) + eps[k];
    let near = Near { k1, ti, tj, tk, ij, ik, jk, ov };
    let mut sum = 0.0;
    for a in 0..v {
        for b in 0..=a {
            for c in 0..=b {
                if a == c {
                    continue;
                }
                let (abc, bca, cab) = ((((a * v) + b) * v) + c, (((b * v) + c) * v) + a, (((c * v) + a) * v) + b);
                let (acb, bac, cba) = ((((a * v) + c) * v) + b, (((b * v) + a) * v) + c, (((c * v) + b) * v) + a);
                let w0 = p[abc] + q[acb];
                let w1 = p[bca] + q[bac];
                let w2 = p[cab] + q[cba];
                let w3 = p[acb] + q[abc];
                let w4 = p[bac] + q[bca];
                let w5 = p[cba] + q[cab];
                let v0 = w0 + apart(&near, a, b, c);
                let v1 = w1 + apart(&near, b, c, a);
                let v2 = w2 + apart(&near, c, a, b);
                let v3 = w3 + apart(&near, a, c, b);
                let v4 = w4 + apart(&near, b, a, c);
                let v5 = w5 + apart(&near, c, b, a);
                let (we, wf) = ((w0 + w1) + w2, (w3 + w4) + w5);
                let (ve, vf) = ((v0 + v1) + v2, (v3 + v4) + v5);
                let all = (((w0 * v0) + (w1 * v1)) + (w2 * v2)) + (((w3 * v3) + (w4 * v4)) + (w5 * v5));
                let y = (3.0 * all) + ((we * (ve - (2.0 * vf))) + (wf * (vf - (2.0 * ve))));
                let d = three - ((eps[o + a] + eps[o + b]) + eps[o + c]);
                let y = y / d;
                sum = sum + (if (a == b) || (b == c) { 0.5 * y } else { y });
            }
        }
    }
    sum
}

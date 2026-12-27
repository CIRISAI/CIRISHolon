//! What pulls an arm (`engine/kernel/briefs/PULLS.md`, brief 32, B2 to B8 and B10): what a neighbour does to a
//! water's two arms and its angle, as a function of the two places, and what the water answers. The forming is
//! `form5.rs`'s, by its kinds 4 to 22.
//!
//! `src_s4r/9r_pulls4.wat` is typed from this file, operation for operation. Everything is in bohr and hartree unless
//! a line says other.
//!
//! **The arithmetic** is `form5.rs`'s: f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential. The
//! parentheses of an expression are its order. A sum starts at +0.0 and takes its terms in rising order. **No sum is
//! split into lanes.** Two lanes hold two whole sums: two targets of one parity in part 5, two columns in the
//! forming.
//!
//! **1. The pull's columns** of water `i` and its neighbour `j` ([`columns`]), `v` the 68 words that `i` gathers of
//! `j` (`form5.rs` part 2), the nine plain ones whole: even `v[0..28]`, across `v[28..48]`, out `v[48..63]`, both
//! `v[63..68]`. The second size of contact is even 13 to 18, across 8 to 11, out 6 and 7; the sources are even 24 to
//! 27, across 16 to 19, out 11 to 14; a place is counted within its kind. A product of the one with the other, either
//! way round, has no column. The columns stand in this order:
//!
//! | even, 734 | how many | | odd, 617 | how many |
//! |---|---|---|---|---|
//! | the 28 even | 28 | | the 20 across | 20 |
//! | even `a` times even `b`, `a` rising, `b` from `a` on | 382 | | even `a` times across `b`, `a` rising, then `b` | 520 |
//! | across times across, the same | 194 | | out `a` times both `b`, the same | 75 |
//! | out times out, the same | 112 | | `-((f uz) ux)`, `-(f ux)` | 2 |
//! | both times both, the same | 15 | | | |
//! | `-f`, `-((f uz) uz)`, `-((f ux) ux)` | 3 | | | |
//!
//! `d = r_j - r_i` of the oxygens, `R = sqrt(d d)`, `u = d (1 / R)`, `uz = u e_z`, `ux = u e_x`, `e` the axes of `i`;
//! `f` is the first of `form5::finer(R)`, `(1 - e^(-R) sum_(0..6) R^m / m!) (9 / R)^6`. Part 1's columns are the
//! first 731 and 615 of these, and part 2's the first 28 and 20.
//!
//! **2. The targets** ([`target`]). `e_0` to `e_5` are the pair's energies with arm 1 at `-h` and `+h`, arm 2, the
//! angle, less at rest, less the lone water's same. For coordinate `k`: `g_k = (e_(2k+1) - e_(2k)) / (2 h_k)`, `c_k =
//! (e_(2k+1) + e_(2k)) / (h_k h_k)`. Target 0 is `(g0 + g1) 0.5`, 1 `g2`, 2 `(c0 + c1) 0.5`, 3 `c2`, on the even
//! columns; 4 is `(g0 - g1) 0.5`, 5 `(c0 - c1) 0.5`, on the odd ones.
//!
//! **3. A row of the room** is `form5.rs`'s, 256 bytes. A pull's: the 18 coordinates, the answering water first; the
//! six `e`, words 18 to 23. The own word's: the 27 coordinates; the word, word 27.
//!
//! **4. The forming** is `form5.rs`'s. Kind `4 + 6 p + t` is part `p`, target `t`; kind 22 is the own word on the 748
//! columns of a triple. A row's factor `b` is 1.0. A pull's shells are the pairs' eleven edges by the oxygens, the
//! own word's are the triples'. The ridges are `1 / t`, `t` from 1e7 down by tens for part 0 and from 1e4 for the
//! others, four each. These kinds stand on the head of the pulls' own record, which `r_head` lays; none waits for
//! another.
//!
//! **5. The pulls said** ([`Pulls::said`]). The three parts' numbers are joined once: `b_t[j] = (p0[j] + p1[j]) +
//! p2[j]` where all three have column `j`, `p0[j] + p1[j]` where two have it, `p0[j]` alone past them. `y_t = sum_j
//! b_t[j] z[j]`, `z` the columns of the target's parity. Then `g = [y0 + y4, y0 - y4, y1]`, `c = [y2 + y5, y2 - y5,
//! y3]`.
//!
//! **6. The answer** ([`Pulls::answer`]), `A(g, c)`. The matrix `H` has ten rows; for `n <= m`, laid both ways: from
//! `L_m` on the diagonal and 0.0 off it, for `k` 0 to 2 `+ (((g_k + (c_k del_k)) X_k[m][n]) + ((0.5 c_k)
//! XX_k[m][n]))`. Its lowest level, `u = (1, 0, ..., 0)` at first and `left = 64`:
//!
//! ```text
//! turn:  w_m = sum_n H[m][n] u_n;  rho = sum_m u_m w_m;  t_m = w_m - (rho u_m);  rr = sum_m t_m t_m
//!        if rr <= 2^-66: low = rho, done
//!        r = sqrt(rr)
//! again: left = left - 1; if left == 0: none, code 3, and the answer is 0.0
//!        A = H, then A[m][m] = H[m][m] - (rho - r)
//!        for j 0 to 9: if !(A[j][j] > 0): r = r + r, go to again
//!                      q_j = 1 / A[j][j]
//!                      for i j+1 to 9: f = A[j][i] q_j; for k i to 9: A[i][k] = A[i][k] - (f A[j][k])
//!        y = u; for j 0 to 9: y_j = y_j q_j; for i j+1 to 9: y_i = y_i - (A[j][i] y_j)
//!        for i 9 down to 0: x_i = y_i - (q_i s), s = sum_(k > i) A[i][k] x_k
//!        nn = sum_m x_m x_m;  b = 1 / sqrt(nn);  u_m = x_m b;  go to turn
//! ```
//!
//! The shift stands under the lowest level wherever the ten pivots are over 0. `K` from +0.0, for `k` 0 to 2 `+ ((g_k
//! del_k) + ((0.5 c_k) (del_k del_k)))`. `A = (low - L_0) + K`. The mean places are `m_k = del_k + sum_m (u_m (sum_n
//! X_k[m][n] u_n))`.
//!
//! **7. The held water** ([`Pulls::held`]) of `(e, a-, a+, t-, t+)`: arm 1 and arm 2 have the arm's two and the angle
//! its own, less `e`, and `g`, `c` of part 2; from `e`, for `k` 0 to 2 `+ ((g (X_k[0][0] + del_k)) + ((0.5 c)
//! ((XX_k[0][0] + ((2 X_k[0][0]) del_k)) + (del_k del_k))))`.
//!
//! **8. The words** ([`Pulls::r_words`]), hartree, into word 28 of each row. A row whose words 18 to 26 are all 0.0
//! is a pair.
//! - A pair: 0.0 where word 27 is `>= 30 / KJ`. Else, `R` of the oxygens under 14: `A(water 0) + A(water 1)`, each by
//!   its own pull. Else `(U + B) - (U' + B')`, `U` the charges and `B` the bending of `fit5u::parts` with the held
//!   water's charge and bendings in the record's head, and `U'`, `B'` with the rigid water's.
//! - A triple: from +0.0, for water `w` 0 to 2 with its others `a < b`: `+ ((A(g_a + g_b, c_a + c_b) - A(g_a, c_a)) -
//!   A(g_b, c_b))`; then `+ own`, `own = sum_j x_j z_j` over the 748.
//!
//! **9. The own words.** `r_own(n)`: the room's first `n` rows are two a triple: the first has the 27 coordinates,
//! the second in words 0 to 17 the third's gain `t` at the eighteen moves, water by water in part 2's order. With
//! `g`, `c` of the forms as in part 8 and `g'`, `c'` part 2's of `t`: from +0.0, for `w` 0 to 2 `+ (A((g_a + g_b) +
//! g', (c_a + c_b) + c') - A(g_a + g_b, c_a + c_b))`. It goes to word 27 of the first row, without `s`. `r_moved(n)`:
//! word 27, `T-`, and word 28, `T+`, give `((k s) (T+ - T-)) 0.5` into word 27.
//!
//! **10. The two numbers.** `r_share(which, n)`: a row has the coordinates of a triple, `x` in word 27 and `y` in
//! word 28; `which` 0 forms `k` (`x` the half difference of the two solves, `y` the whole own word), 1 forms `s` (`x`
//! second order's half difference, `y` CCSD(T)'s). A shell's size is the root of the mean of `y y` over its rows, 1.0
//! where it is 0.0; `w = 1 / size`; the number is `(sum ((w w) x) y) / (sum ((w w) x) x)`. It goes to the record.
//!
//! **11. The record** `$RNUM4`, in f64 ([`HEAD`] and the constants after it), little ends first:
//!
//! | word | holds |
//! |---|---|
//! | 0 to 15 | the head that the 68 words are gathered by, S5s's 128 bytes; of word 0 the low i32 has a bit a kind that is formed, bit 4 to bit 22 |
//! | 16 to 25 | `L`, the lone water's ten levels |
//! | 26, 27 | `h` of an arm and of the angle |
//! | 28 to 30 | `del`, the rest's move: arm 1, arm 2, the angle |
//! | 31, 32 | `k`, `s` |
//! | 33; 34 to 36 | the held water's charge; its bendings along `x`, `y`, `z` |
//! | 37; 38 to 40 | the rigid water's |
//! | 41 to 47 | 0.0 |
//! | 48 to 347 | `X_0`, `X_1`, `X_2`, ten rows of ten each |
//! | 348 to 647 | `XX_0`, `XX_1`, `XX_2` |
//! | 648 to 9,123 | the numbers of the kinds 4 to 21, kind after kind: 734, 734, 734, 734, 617, 617; 731 four times, 615 twice; 28 four times, 20 twice |
//! | 9,124 to 9,871 | the own form's 748 |
//! | 9,872 | the FNV-1a 64 of the bytes before it |
//!
//! `r_head()` takes words 0 to 647 from the room, clears word 0's low i32 and the forms, and seals. `s_form` of a
//! kind from 4 on lays its numbers, sets its bit and seals; `r_share` seals too.
//!
//! **12. The refusals** add one to the forming's own count, leave their code for `s_reason` and give -1, or 0.0 for
//! an f64, with nothing written. They stand in this order: 12 rows past the room's, an odd count for `r_own`, or 6 a
//! place past a list; 5 a head or a form that does not stand; 13 a record that is not its digest's. `r_words` needs
//! the kinds 4 to 21, and 22 where a row is a triple; `r_own` and `r_pull` 4 to 21; `r_third` 22; `r_answer`,
//! `r_held`, `r_share` and `r_moved` a head, `L_0` not 0.0. `r_words` and `r_own` read the digest. `r_share` without
//! a square to divide by is 12. An answer without a lowest level is 0.0 and code 3, and the call goes on.
//!
//! **13. The readings.** `r_pull(i, w, j)` is the answer of water `w` of row `i` to its first neighbour alone (`j`
//! 0), its second alone (1) or both (2). `r_said(k)`, of the last `r_pull` or `r_answer`: 0 to 2 `g`, 3 to 5 `c`, 6
//! to 8 the mean places, 9 the answer. `r_third(i)` is `own` of part 8. `r_number(i)` is word `i` of the record.

use super::fit5u::{self, Lines};
use super::form5::{self, dot, gather, less, times, Form, AT, KJ, LEN, OWN, PULLS, ROOM, ROW, UNIT};
use super::*;

/// The columns of an even and of an odd target, a part.
pub const WIDE: [[usize; 2]; 3] = [[734, 617], [731, 615], [28, 20]];
/// The numbers of the kinds 4 to 21.
pub const WIDTHS: [usize; 18] =
    [734, 734, 734, 734, 617, 617, 731, 731, 731, 731, 615, 615, 28, 28, 28, 28, 20, 20];
/// The record's places, in f64.
pub const LEVELS: usize = 16;
pub const STEP: usize = 26;
pub const DEL: usize = 28;
pub const SHARE: usize = 31;
pub const HELD: usize = 33;
pub const RIGID: usize = 37;
pub const XK: usize = 48;
/// What `r_head` takes, the numbers of kind 4, the digest; and the record's bytes.
pub const HEAD: usize = 648;
pub const AT_FNV: usize = 9_872;
pub const RECORD: usize = 8 * (AT_FNV + 1);
/// The states of the lone water, and where their level's turns end.
pub const TEN: usize = 10;
pub const TURNS: usize = 64;
pub const END: f64 = 1.0 / ((1u128 << 66) as f64);
/// A pair whose energy is this or over has no word (hartree).
pub const HIGH: f64 = 30.0 / KJ;

/// The places of a kind that hold the second size of contact, and those that hold the sources.
const SECOND: [std::ops::Range<usize>; 4] = [13..19, 8..12, 6..8, 0..0];
const SOURCE: [std::ops::Range<usize>; 4] = [24..28, 16..20, 11..15, 0..0];

/// Where a kind's numbers begin in the record.
pub fn at(kind: usize) -> usize {
    HEAD + WIDTHS[..kind.min(OWN) - PULLS].iter().sum::<usize>()
}

/// Room for the even and the odd columns.
pub fn blank() -> [Vec<f64>; 2] {
    WIDE[0].map(|n| vec![0.0; n])
}

/// The columns of part 1 of what a water gathers, `v`, with the far pull of `u`, its axes' line, at `r`.
fn spread(v: &form5::Gather, uz: f64, ux: f64, r: f64, z: &mut [Vec<f64>; 2]) {
    let no = |p: usize, a: usize, q: usize, b: usize| {
        (SECOND[p].contains(&a) && SOURCE[q].contains(&b)) || (SOURCE[p].contains(&a) && SECOND[q].contains(&b))
    };
    let (mut e, mut o) = (LEN[0], LEN[1]);
    z[0][..LEN[0]].copy_from_slice(&v[..LEN[0]]);
    z[1][..LEN[1]].copy_from_slice(&v[AT[1]..AT[1] + LEN[1]]);
    for q in 0..4 {
        for a in 0..LEN[q] {
            for b in a..LEN[q] {
                if !no(q, a, q, b) {
                    z[0][e] = v[AT[q] + a] * v[AT[q] + b];
                    e += 1;
                }
            }
        }
    }
    for (p, q) in [(0, 1), (2, 3)] {
        for a in 0..LEN[p] {
            for b in 0..LEN[q] {
                if !no(p, a, q, b) {
                    z[1][o] = v[AT[p] + a] * v[AT[q] + b];
                    o += 1;
                }
            }
        }
    }
    let f = form5::finer(r)[0];
    z[0][e..].copy_from_slice(&[-f, -((f * uz) * uz), -((f * ux) * ux)]);
    z[1][o..].copy_from_slice(&[-((f * uz) * ux), -(f * ux)]);
}

/// The columns of the first water of a pair's 18 coordinates, into `z`; it gives the oxygens' distance.
pub fn columns(l: &Lines, m: &[f64], z: &mut [Vec<f64>; 2]) -> f64 {
    let (a, b) = (fit5u::body(l, &m[0..9]), fit5u::body(l, &m[9..18]));
    let met = fit5u::met(l, &a, &b);
    let (a, b) = (form5::water(l, &m[0..9]), form5::water(l, &m[9..18]));
    let (g, r) = gather(l, &a, &b, &met.v);
    let u = times(&less(&b.r[0], &a.r[0]), 1.0 / r);
    spread(&g[0], dot(&u, &a.e[2]), dot(&u, &a.e[0]), r, z);
    r
}

fn word(rec: &[u8], k: usize) -> f64 {
    get_f64(rec, 8 * k)
}

/// The slope and the curve of two moves `h` apart (part 2).
fn slope(minus: f64, plus: f64, h: f64) -> (f64, f64) {
    ((plus - minus) / (2.0 * h), (plus + minus) / (h * h))
}

/// The three slopes and the three curves of six energies.
pub fn pulled(rec: &[u8], e: [f64; 6]) -> Pull {
    let h = [word(rec, STEP), word(rec, STEP), word(rec, STEP + 1)];
    let v: [(f64, f64); 3] = std::array::from_fn(|k| slope(e[2 * k], e[(2 * k) + 1], h[k]));
    Pull { g: v.map(|v| v.0), c: v.map(|v| v.1) }
}

/// Target `t` of six energies (part 2).
pub fn target(rec: &[u8], e: [f64; 6], t: usize) -> f64 {
    let Pull { g, c } = pulled(rec, e);
    match t {
        0 => (g[0] + g[1]) * 0.5,
        1 => g[2],
        2 => (c[0] + c[1]) * 0.5,
        3 => c[2],
        4 => (g[0] - g[1]) * 0.5,
        _ => (c[0] - c[1]) * 0.5,
    }
}

fn seal(rec: &mut [u8]) {
    let d = fnv_bytes(&rec[..8 * AT_FNV]);
    put_u64(rec, 8 * AT_FNV, d);
}

/// A formed kind goes to the record (part 11).
pub fn lay(rec: &mut [u8], kind: usize, x: &[f64]) {
    for (j, x) in x.iter().enumerate() {
        put_f64(rec, 8 * (at(kind) + j), *x);
    }
    let bits = get_i32(rec, 0) | (1 << kind);
    put_i32(rec, 0, bits);
    seal(rec);
}

/// What pulls a water: three slopes and three curves.
#[derive(Clone, Copy, Debug, Default)]
pub struct Pull {
    pub g: [f64; 3],
    pub c: [f64; 3],
}

/// Two pulls together.
fn both(a: &Pull, b: &Pull) -> Pull {
    Pull { g: std::array::from_fn(|k| a.g[k] + b.g[k]), c: std::array::from_fn(|k| a.c[k] + b.c[k]) }
}

/// The record, read: the head's lines, the held and the rigid water's, the states, the joined numbers.
pub struct Pulls {
    pub lines: Lines,
    far: [Lines; 2],
    pub levels: [f64; TEN],
    pub del: [f64; 3],
    pub steps: [f64; 2],
    /// `X_0` to `X_2`, `XX_0` to `XX_2`.
    x: Vec<f64>,
    joined: [Vec<f64>; 6],
    own: Vec<f64>,
}

/// The bits of the kinds that a call needs.
const FORMS: i32 = 0x3F_FFF0;

impl Pulls {
    pub fn read(rec: &[u8]) -> Pulls {
        let lines = Lines::read(rec);
        let of = |k: usize| {
            let mut h = lines.h;
            h.q = word(rec, k);
            h.alpha = [1, 2, 3].map(|c| word(rec, k + c));
            Lines::new(h, lines.rs, lines.b)
        };
        let joined = std::array::from_fn(|t| {
            let number = |p: usize, j: usize| word(rec, at((PULLS + (6 * p)) + t) + j);
            let wide = |p: usize| WIDE[p][t / 4];
            (0..wide(0))
                .map(|j| {
                    let mut b = number(0, j);
                    for p in 1..3 {
                        if j < wide(p) {
                            b = b + number(p, j);
                        }
                    }
                    b
                })
                .collect()
        });
        Pulls {
            lines,
            far: [of(HELD), of(RIGID)],
            levels: std::array::from_fn(|k| word(rec, LEVELS + k)),
            del: std::array::from_fn(|k| word(rec, DEL + k)),
            steps: [word(rec, STEP), word(rec, STEP + 1)],
            x: (0..600).map(|k| word(rec, XK + k)).collect(),
            joined,
            own: (0..748).map(|k| word(rec, at(OWN) + k)).collect(),
        }
    }

    /// The pull that the forms say of columns (part 5).
    pub fn said(&self, z: &[Vec<f64>; 2]) -> Pull {
        let y: [f64; 6] = std::array::from_fn(|t| {
            self.joined[t].iter().zip(&z[t / 4]).fold(0.0f64, |s, (b, z)| s + (b * z))
        });
        Pull { g: [y[0] + y[4], y[0] - y[4], y[1]], c: [y[2] + y[5], y[2] - y[5], y[3]] }
    }

    /// The matrix of a pull (part 6).
    pub fn matrix(&self, p: &Pull) -> [[f64; TEN]; TEN] {
        let mut a = [[0.0f64; TEN]; TEN];
        for m in 0..TEN {
            for n in 0..=m {
                let mut v = if m == n { self.levels[m] } else { 0.0 };
                for k in 0..3 {
                    let i = (TEN * m) + n;
                    let g = p.g[k] + (p.c[k] * self.del[k]);
                    v = v + ((g * self.x[(100 * k) + i]) + ((0.5 * p.c[k]) * self.x[(100 * (3 + k)) + i]));
                }
                a[m][n] = v;
                a[n][m] = v;
            }
        }
        a
    }

    /// `A(g, c)` and the mean places (part 6). None is code 3.
    pub fn answer(&self, p: &Pull) -> Option<(f64, [f64; 3])> {
        let (low, u) = lowest(&self.matrix(p))?;
        let mut k0 = 0.0f64;
        for k in 0..3 {
            k0 = k0 + ((p.g[k] * self.del[k]) + ((0.5 * p.c[k]) * (self.del[k] * self.del[k])));
        }
        let mean = std::array::from_fn(|k| {
            let mut s = 0.0f64;
            for m in 0..TEN {
                let t = (0..TEN).fold(0.0f64, |t, n| t + (self.x[((100 * k) + (TEN * m)) + n] * u[n]));
                s = s + (u[m] * t);
            }
            self.del[k] + s
        });
        Some(((low - self.levels[0]) + k0, mean))
    }

    /// The mean of a quantity over the lone water about its moved rest (part 7).
    pub fn held(&self, v: [f64; 5]) -> f64 {
        let mut s = v[0];
        for k in 0..3 {
            let i = k / 2;
            let (g, c) = slope(v[1 + (2 * i)] - v[0], v[2 + (2 * i)] - v[0], self.steps[i]);
            let (x, xx, d) = (self.x[100 * k], self.x[100 * (3 + k)], self.del[k]);
            s = s + ((g * (x + d)) + ((0.5 * c) * ((xx + ((2.0 * x) * d)) + (d * d))));
        }
        s
    }

    /// What water `w` gathers of its others, in rising order, in a pair (`many` 2) or a triple: their pulls.
    pub fn around(&self, m: &[f64], many: usize) -> Vec<Vec<Pull>> {
        (0..many)
            .map(|w| {
                (0..many)
                    .filter(|&o| o != w)
                    .map(|o| {
                        let mut z = blank();
                        columns(&self.lines, &two(m, w, o), &mut z);
                        self.said(&z)
                    })
                    .collect()
            })
            .collect()
    }

    /// The own form's word of a triple (part 8).
    pub fn own(&self, m: &[f64]) -> f64 {
        let mut z = vec![0.0; 748];
        form5::triple(&self.lines, m, &mut z);
        self.own.iter().zip(&z).fold(0.0f64, |s, (x, z)| s + (x * z))
    }

    /// A pair's word past 14 bohr: the charges and the bending of the held water less the rigid one's.
    pub fn past(&self, m: &[f64]) -> f64 {
        let [held, rigid] = [0, 1].map(|k| {
            let [u, _, _, b] = fit5u::parts(&self.far[k], &[0.0; 6], &[0.0; fit5u::TAB_WORDS], m);
            u + b
        });
        held - rigid
    }
}

/// The coordinates of water `w` and then of water `o`.
fn two(m: &[f64], w: usize, o: usize) -> [f64; 18] {
    std::array::from_fn(|k| if k < 9 { m[(9 * w) + k] } else { m[((9 * o) + k) - 9] })
}

/// The lowest level of a matrix and its state (part 6).
pub fn lowest(h: &[[f64; TEN]; TEN]) -> Option<(f64, [f64; TEN])> {
    let mut u = [0.0f64; TEN];
    u[0] = 1.0;
    let mut left = TURNS;
    loop {
        let w: [f64; TEN] = std::array::from_fn(|m| (0..TEN).fold(0.0, |s, n| s + (h[m][n] * u[n])));
        let rho = (0..TEN).fold(0.0f64, |s, m| s + (u[m] * w[m]));
        let rr = (0..TEN).fold(0.0f64, |s, m| {
            let t = w[m] - (rho * u[m]);
            s + (t * t)
        });
        if rr <= END {
            return Some((rho, u));
        }
        let mut r = rr.sqrt();
        let (a, q) = 'again: loop {
            left -= 1;
            if left == 0 {
                return None;
            }
            let (mut a, mut q) = (*h, [0.0f64; TEN]);
            (0..TEN).for_each(|m| a[m][m] = h[m][m] - (rho - r));
            for j in 0..TEN {
                if !(a[j][j] > 0.0) {
                    r = r + r;
                    continue 'again;
                }
                q[j] = 1.0 / a[j][j];
                for i in j + 1..TEN {
                    let f = a[j][i] * q[j];
                    for k in i..TEN {
                        a[i][k] = a[i][k] - (f * a[j][k]);
                    }
                }
            }
            break (a, q);
        };
        let mut y = u;
        for j in 0..TEN {
            y[j] = y[j] * q[j];
            for i in j + 1..TEN {
                y[i] = y[i] - (a[j][i] * y[j]);
            }
        }
        for i in (0..TEN).rev() {
            let s = (i + 1..TEN).fold(0.0f64, |s, k| s + (a[i][k] * y[k]));
            y[i] = y[i] - (q[i] * s);
        }
        let nn = y.iter().fold(0.0f64, |s, x| s + (x * x));
        let b = 1.0 / nn.sqrt();
        u = y.map(|x| x * b);
    }
}

// ------------------------------------------------------------------------------------------- the calls

impl Form {
    fn no(&mut self, code: i32) -> f64 {
        self.refuse(code);
        0.0
    }
    fn stands(&self, bits: i32) -> bool {
        get_i32(&self.pulls, 0) & bits == bits
    }
    fn headless(&self) -> bool {
        word(&self.pulls, LEVELS) == 0.0
    }
    fn many(&self, i: usize) -> usize {
        if (18..27).all(|k| self.word(i, k) == 0.0) { 2 } else { 3 }
    }
    /// An answer as the calls read it: 0.0 where no level is found.
    fn told(&mut self, w: &Pulls, p: &Pull) -> f64 {
        let (a, m) = match w.answer(p) {
            Some(v) => v,
            None => (self.no(3), [0.0; 3]),
        };
        self.said = [p.g[0], p.g[1], p.g[2], p.c[0], p.c[1], p.c[2], m[0], m[1], m[2], a];
        a
    }
    fn write(&mut self, i: usize, k: usize, x: f64) {
        put_f64(&mut self.room, (ROW * i) + (8 * k), x);
    }

    /// `r_head() -> i32`: the room's first 648 words are the head of a new forming of the pulls.
    pub fn r_head(&mut self) -> i32 {
        self.pulls = vec![0; RECORD];
        self.pulls[..8 * HEAD].copy_from_slice(&self.room[..8 * HEAD]);
        put_i32(&mut self.pulls, 0, 0);
        seal(&mut self.pulls);
        self.left[64 * PULLS..].fill(0.0);
        self.done = [false; form5::KINDS];
        self.head = 2;
        self.stage = 0;
        0
    }

    /// `r_answer(g0, g1, g2, c0, c1, c2) -> f64` (part 6).
    pub fn r_answer(&mut self, v: [f64; 6]) -> f64 {
        if self.headless() {
            return self.no(5);
        }
        let w = Pulls::read(&self.pulls);
        self.told(&w, &Pull { g: [v[0], v[1], v[2]], c: [v[3], v[4], v[5]] })
    }

    /// `r_held(e, a-, a+, t-, t+) -> f64` (part 7).
    pub fn r_held(&mut self, v: [f64; 5]) -> f64 {
        if self.headless() {
            return self.no(5);
        }
        Pulls::read(&self.pulls).held(v)
    }

    /// `r_words(n) -> i32` (part 8).
    pub fn r_words(&mut self, n: i32) -> i32 {
        if !(0..=ROOM as i32).contains(&n) {
            return self.refuse(12);
        }
        let n = n as usize;
        let third = (0..n).any(|i| self.many(i) == 3);
        if !self.stands(if third { FORMS | (1 << OWN) } else { FORMS }) {
            return self.refuse(5);
        }
        if self.r_hash() != get_u64(&self.pulls, 8 * AT_FNV) {
            return self.refuse(13);
        }
        let w = Pulls::read(&self.pulls);
        for i in 0..n {
            let m = self.site(i);
            let x = if self.many(i) == 2 { self.pair_word(&w, i, &m) } else { self.triple_word(&w, &m) };
            self.write(i, 28, x);
        }
        0
    }
    fn pair_word(&mut self, w: &Pulls, i: usize, m: &[f64]) -> f64 {
        if self.word(i, 27) >= HIGH {
            return 0.0;
        }
        let d: [f64; 3] = std::array::from_fn(|c| m[9 + c] - m[c]);
        if dot(&d, &d).sqrt() < 14.0 {
            let p = w.around(m, 2);
            let a = self.told(w, &p[0][0]);
            return a + self.told(w, &p[1][0]);
        }
        w.past(m)
    }
    fn triple_word(&mut self, w: &Pulls, m: &[f64]) -> f64 {
        let mut s = 0.0f64;
        for p in w.around(m, 3) {
            let a = self.told(w, &both(&p[0], &p[1]));
            let one = a - self.told(w, &p[0]);
            s = s + (one - self.told(w, &p[1]));
        }
        s + w.own(m)
    }

    /// `r_own(n) -> i32` (part 9).
    pub fn r_own(&mut self, n: i32) -> i32 {
        if !(0..=ROOM as i32).contains(&n) || n % 2 != 0 {
            return self.refuse(12);
        }
        if !self.stands(FORMS) {
            return self.refuse(5);
        }
        if self.r_hash() != get_u64(&self.pulls, 8 * AT_FNV) {
            return self.refuse(13);
        }
        let w = Pulls::read(&self.pulls);
        for i in (0..n as usize).step_by(2) {
            let m = self.site(i);
            let mut s = 0.0f64;
            for (k, p) in w.around(&m, 3).iter().enumerate() {
                let t = std::array::from_fn(|j| self.word(i + 1, (6 * k) + j));
                let pair = both(&p[0], &p[1]);
                let a = self.told(&w, &both(&pair, &pulled(&self.pulls, t)));
                s = s + (a - self.told(&w, &pair));
            }
            self.write(i, 27, s);
        }
        0
    }

    /// `r_moved(n) -> i32` (part 9).
    pub fn r_moved(&mut self, n: i32) -> i32 {
        if !(0..=ROOM as i32).contains(&n) {
            return self.refuse(12);
        }
        if self.headless() {
            return self.refuse(5);
        }
        let by = word(&self.pulls, SHARE) * word(&self.pulls, SHARE + 1);
        for i in 0..n as usize {
            let x = (by * (self.word(i, 28) - self.word(i, 27))) * 0.5;
            self.write(i, 27, x);
        }
        0
    }

    /// `r_share(which, n) -> f64` (part 10).
    pub fn r_share(&mut self, which: i32, n: i32) -> f64 {
        if !(0..=ROOM as i32).contains(&n) {
            return self.no(12);
        }
        if !(0..2).contains(&which) {
            return self.no(6);
        }
        if self.headless() {
            return self.no(5);
        }
        let n = n as usize;
        let shells: Vec<usize> = (0..n).map(|i| fit5u::shell(&self.site(i), UNIT)).collect();
        let (mut many, mut size) = ([0.0f64; form5::SHELLS], [0.0f64; form5::SHELLS]);
        for (i, &s) in shells.iter().enumerate() {
            let y = self.word(i, 28);
            many[s] = many[s] + 1.0;
            size[s] = size[s] + (y * y);
        }
        for s in 0..form5::SHELLS {
            let r = if many[s] > 0.0 { (size[s] / many[s]).sqrt() } else { 0.0 };
            size[s] = if r == 0.0 { 1.0 } else { r };
        }
        let (mut xy, mut xx) = (0.0f64, 0.0f64);
        for (i, &s) in shells.iter().enumerate() {
            let (x, y, w) = (self.word(i, 27), self.word(i, 28), 1.0 / size[s]);
            let v = (w * w) * x;
            xy = xy + (v * y);
            xx = xx + (v * x);
        }
        if !(xx > 0.0) {
            return self.no(12);
        }
        let k = xy / xx;
        put_f64(&mut self.pulls, 8 * (SHARE + which as usize), k);
        seal(&mut self.pulls);
        k
    }

    /// `r_pull(i, w, j) -> f64` (part 13).
    pub fn r_pull(&mut self, i: i32, w: i32, j: i32) -> f64 {
        let Some((i, many)) = self.named(i, w, j) else { return self.no(6) };
        if !self.stands(FORMS) {
            return self.no(5);
        }
        let r = Pulls::read(&self.pulls);
        let p = &r.around(&self.site(i), many)[w as usize];
        self.told(&r, &if j == 2 { both(&p[0], &p[1]) } else { p[j as usize] })
    }
    /// A row and how many waters it has, where the row, the water and the neighbour stand in their lists.
    fn named(&self, i: i32, w: i32, j: i32) -> Option<(usize, usize)> {
        if !(0..ROOM as i32).contains(&i) {
            return None;
        }
        let many = self.many(i as usize);
        let ways = if many == 2 { 1 } else { 3 };
        ((0..many as i32).contains(&w) && (0..ways).contains(&j)).then_some((i as usize, many))
    }

    /// `r_columns(i, w, j) -> i32`: the columns themselves in the stead of their address, none where it is refused.
    pub fn r_columns(&mut self, i: i32, w: i32, j: i32) -> Option<[Vec<f64>; 2]> {
        let Some((i, _)) = self.named(i, w, j).filter(|_| j < 2) else {
            self.refuse(6);
            return None;
        };
        if self.headless() {
            self.refuse(5);
            return None;
        }
        let o = (0..3).filter(|&o| o != w).nth(j as usize).expect("a neighbour") as usize;
        let mut z = blank();
        columns(&Lines::read(&self.pulls), &two(&self.site(i), w as usize, o), &mut z);
        Some(z)
    }

    /// `r_said(k) -> f64`, `r_third(i) -> f64`, `r_number(i) -> f64`, `r_hash() -> i64` (part 13).
    pub fn r_said(&mut self, k: i32) -> f64 {
        if !(0..10).contains(&k) {
            return self.no(6);
        }
        self.said[k as usize]
    }
    pub fn r_third(&mut self, i: i32) -> f64 {
        if !(0..ROOM as i32).contains(&i) {
            return self.no(6);
        }
        if !self.stands(1 << OWN) {
            return self.no(5);
        }
        Pulls::read(&self.pulls).own(&self.site(i as usize))
    }
    pub fn r_number(&mut self, i: i32) -> f64 {
        if !(0..AT_FNV as i32).contains(&i) {
            return self.no(6);
        }
        word(&self.pulls, i as usize)
    }
    pub fn r_hash(&self) -> u64 {
        fnv_bytes(&self.pulls[..8 * AT_FNV])
    }
}

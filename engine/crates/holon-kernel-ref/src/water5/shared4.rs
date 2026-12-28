//! The arms' shared answer (`engine/kernel/briefs/SHARED.md`, brief 41, B3 to B8): what a molecule's neighbours add
//! to the pull on its arms when their own arms stand longer, answered once, and a line that lays the answer on the
//! words of pairs and triples. The states and the sums of a molecule are `sum4.rs`'s; the pulls of a neighbour and
//! the answer on ten states are `pull4.rs`'s.
//!
//! `src_s4s/9t_shared4.wat` is typed from this file, operation for operation. Everything is in bohr and hartree.
//!
//! **The arithmetic** is `sum4.rs`'s: f64 add, sub, mul, div, sqrt and comparisons. The parentheses of an
//! expression are its order. A sum starts at +0.0 and takes its terms in rising order. No sum is split into lanes.
//!
//! **1. The record**, [`RECORD`] bytes, in words of eight: the i32 of what stands @0, 1 where the line stands; the
//! line's four numbers, words 1 to 4: the constant, hartree, and the numbers of the pairs' words, of the triples'
//! words of two pulls and of the triples' own words; the four of the level's line, 5 to 8, of the shared answer's, 9
//! to 12, and of the turning's, 13 to 16, and of the spread's, 17 to 20; the turning's slope, word 21; the spread's
//! `r2`, `r3` and `v`, 22 to 24; the FNV-1a 64 of the bytes before it, word 25.
//!
//! **2. The said words**, [`SAID`] of them, which `t_said` reads:
//!
//! | word | holds |
//! |---|---|
//! | 0; 1 to 3; 4 to 6 | the last state's `A20`; its mean growths past the rigid water; the means of their squares |
//! | 7, 8 | `A20(S + B)`, `A20((S + B) + g D)` |
//! | 9 | what `g D` gives at the second of the two |
//! | 10, 11, 12 | `G1`, `e`, `G` |
//! | 13, 14, 15 | `A20(U + T)`, `A20(T)`, the turning's |
//! | 16 to 21; 22 to 27 | the sum `S`; the added pull `D`: three slopes and three curves each |
//! | 28 to 31; 32 to 35 | the added pull by pairs; by triples: two slopes and two curves each |
//! | 36, 37, 38; 39 | the pairs' words, the triples' words of two pulls, their own words; how many rows |
//! | 40, 41; 42 to 47 | the shares `s2` and `s3`; the spread's pull `B`: three slopes and three curves |
//! | 48, 49 | what `B` adds; the ratio `g` |
//!
//! **3. The state** ([`Shared::state`]) of a pull `v`: `sum4.rs` part 4's matrix and its ten sweeps, with a second
//! matrix `V`, 1.0 on its diagonal at first, that takes each turn: for `r` 0 to 19, `u = V[r][p]`, `w = V[r][q]`,
//! `V[r][p] = (c u) - (s w)`, `V[r][q] = (s u) + (c w)`. With `m` the first of the least `H[m][m]`, `u_n = V[n][m]`
//! and `<X_k> = sum_i (u_i (sum_j X_k[i][j] u_j))`, for `k` 0 to 2:
//! `d_k = del_k + <X_k>`, `q_k = (<XX_k> + ((2.0 del_k) <X_k>)) + (del_k del_k)`. `A20` is `sum4.rs`'s by bits.
//!
//! **4. The added pull.** The room of ten energies has the neighbours at rest, words 0 to 4, and longer, 5 to 9, each
//! at the molecule's five shapes: at rest, arm 1 at `-h` and `+h`, arm 2 at `-h` and `+h`; `h` is word 26 of S4r's
//! record. An energy is what the set holds past its parts. `t_unit(kind)`, 0 a pair and 1 a triple: for arm `a`,
//! `slope(e) = (e+ - e-) / (2.0 h)`, `curve(e) = ((e+ + e-) - (2.0 e0)) / (h h)`; the kind's slope `a` takes `+
//! (slope(longer) - slope(rest))` and its curve `+ (curve(longer) - curve(rest))`. Then `D_g[a] = pairs + triples`
//! and `D_c[a]` the same, and the angle's two stay 0.0.
//!
//! **The spread's pull.** An arm quivers about its mean with the mean square `v`, and what a neighbour adds answers
//! to that too. `t_spread(r2, r3, v, d)`, `d` the mean growth of the neighbours' arms in the place's solves: `s2 =
//! (r2 v) / d`, `s3 = (r3 v) / d`; where not `d > 0.0`, code 6. `B_g[a] = (s2 pairs) + (s3 triples)` of the parts'
//! slopes, `B_c[a] = s3 triples` of their curves, and the angle's two are 0.0. It does not grow with the neighbours'
//! mean answer.
//!
//! **5. The shared answer** ([`Shared::t_gain`]). `x` of a state is `d_0 + d_1`. The states in `S`, in `(S + B) +
//! (0.0 D)` and in `(S + B) + (g D)`, `g = x(S + B) / x(S)`: `D` stands on the arms that `S` holds, and they stand
//! in `S + B`. `give(P, g) = sum_k (((g P_g[k]) d_k) + ((0.5 (g P_c[k])) q_k))` at the last state, `k` 0 to 2.
//! Word 48 is `(A20(S + B) - A20(S)) - (0.5 give(B, 1.0))`: one water's quiver on the other's mean stands in both
//! waters' levels, in one as `B` and in the other in the curve of `D`. `give` is `give(D, g)` at the third state.
//! [`Shared::t_once`] of `a = A20(S + B)`, `b` the third's, `give`, `x = x(S + B)` and `y` the third's: `e = (y / x)
//! - 1.0`; where not `e <= 0.5`, code 14; `G1 = (b - a) - (0.5 give)`; `G = G1 /
//! (1.0 - e)`.
//!
//! **6. The turning's pull** ([`Shared::t_turn`]). `T` is `-F` on the two arms' slopes and 0.0 elsewhere. With `U =
//! (S + B) + (1.0 D)`, `(A20(U + T) - A20(U)) - A20(T)`, the answers formed in the order `U`, `U + T`, `T`.
//!
//! **7. A molecule's words.** `t_pair(i)` is `a_pair(i)`, and what it gives joins the pairs' words. `t_triple(i,
//! far)` is `a_triple(i, far)` with its word in two parts, `p1`, `p2`, `o` and `q` as `sum4.rs` part 5 has them: `two
//! = (A(p1 + p2) - A(p1)) - A(p2)`, `own = A(q) - A(p1 + p2)`; with `far`, `two = 0.0`, `own = A(q) - A(p1)`.
//!
//! **8. The line** ([`Shared::t_line`]). Four lists of rows, the level's 0, the shared answer's 1, the turning's 2,
//! the spread's 3.
//! A row is a number `y` on `x = (1.0, pairs, two, own)`: `N[i][j] + (x_i x_j)`, `R[i] + (x_i y)`. Each is taken to
//! its four numbers by elimination: for `j` 0 to 3, `i` from `j + 1`: `f = N[i][j] / N[j][j]`,
//! `N[i][k] - (f N[j][k])`
//! for `k` from `j`, `R[i] - (f R[j])`; then for `i` 3 down to 0
//! `b_i = (R[i] - sum_(k > i) (N[i][k] b_k)) / N[i][i]`.
//! A list of under four rows, or a pivot that is not over 0.0, is code 5. The line is `((level + shared) + turning) +
//! spread`.
//!
//! **9. The words of rows** ([`Shared::t_words`]). With `c1`, `c2`, `c3` the line's numbers past its constant: a
//! pair's word is `c1 (A(water 0) + A(water 1))` where `pull4.rs` part 8 lets both waters answer, and that part's own
//! word where it does not, at 30 kJ/mol and over and from 14 bohr on. A triple's is `(c2 two) + (c3 own)`. With
//! `form` 1 `two` is part 8's sum over the waters and `own` S4r's own form:
//! the numbers 0, 1, 1, 1 give S4r's words by
//! bits. With `form` 0 both are part 7's, summed over the three waters, so that the words of a frame's rows are its
//! molecules' words: for water `w` 0 to 2 with its others `a < b`, both under 14 bohr of it, the row `(w, a, b)`; one
//! of them under it, `n`, and the other, `m`, under 14 bohr of `n`, the row `(w, n, m)` with `far`; else nothing. The
//! room's row takes the word @224, a pair's `A(water 0) + A(water 1)` or word, or a triple's `two`, @232 and `own`
//! @240, 0.0 for a pair.
//!
//! **10. The calls.** `t_open() -> i32` (the sums, `S`, `D` and its parts at 0), `t_pair(i) -> f64`, `t_triple(i,
//! far) -> f64`, `t_take() -> i32` (`S` is the molecule's sum), `t_lay(k, x) -> i32` (`k` 0 to 5 `S`, 6 to 11 `D`),
//! `t_state(g0, g1, g2, c0, c1, c2) -> f64`, `t_energies()` (the ten energies' place), `t_unit(kind) -> i32`,
//! `t_spread(r2, r3, v, d) -> i32`,
//! `t_once(a, b, give, x, y) -> f64`, `t_gain() -> f64`, `t_turn(f) -> f64`, `t_said(k) -> f64`, `t_begin() -> i32`
//! (the lists of rows are empty), `t_row(which, y, pairs, two, own) -> i32`, `t_line(f, r2, r3, v) -> i32` (the
//! record, with `f` as the turning's slope and the spread's three), `t_by(pairs, two, own) -> f64` (the line on a
//! molecule's words), `t_words(n, form) -> i32`, `t_number(i) -> f64`, `t_hash() -> i64`. Code 6 is a place past its
//! list or a row of the other kind, 5 a call whose numbers do not stand, 12 rows past the room's, 14 an `e` past a
//! half. A refused call writes nothing else.

use super::form5::{dot, Form, ROOM, ROW};
use super::pull4::{self, Pull, Pulls};
use super::sum4::{self, Sum, DEL, LEVELS, STATES, SWEEPS, XK};
use super::*;

pub const RECORD: usize = 208;
pub const AT_FNV: usize = 25;
pub const SAID: usize = 50;
pub const NEAR: f64 = 14.0;
const FORMS: i32 = 0x3F_FFF0;
const S: usize = 16;
const D: usize = 22;
const PARTS: usize = 28;
const WORDS: usize = 36;
const SHARES: usize = 40;
const B: usize = 42;
const FIXED: usize = 48;

fn word(rec: &[u8], k: usize) -> f64 {
    get_f64(rec, 8 * k)
}
fn pull(v: &[f64; 6]) -> Pull {
    Pull { g: [v[0], v[1], v[2]], c: [v[3], v[4], v[5]] }
}
fn six(p: &Pull) -> [f64; 6] {
    [p.g[0], p.g[1], p.g[2], p.c[0], p.c[1], p.c[2]]
}

/// The lowest level of a matrix of twenty rows and its vector (part 3).
pub fn lowest(h: &mut [[f64; STATES]; STATES]) -> (f64, [f64; STATES]) {
    let mut v = [[0.0f64; STATES]; STATES];
    (0..STATES).for_each(|k| v[k][k] = 1.0);
    for _ in 0..SWEEPS {
        for p in 0..STATES - 1 {
            for q in p + 1..STATES {
                let x = h[p][q];
                if x == 0.0 {
                    continue;
                }
                let th = (h[q][q] - h[p][p]) / (2.0 * x);
                let w = ((th * th) + 1.0).sqrt();
                let t = if th >= 0.0 { 1.0 / (th + w) } else { -1.0 / (w - th) };
                let c = 1.0 / ((t * t) + 1.0).sqrt();
                let s = t * c;
                for r in 0..STATES {
                    let (u, w) = (v[r][p], v[r][q]);
                    v[r][p] = (c * u) - (s * w);
                    v[r][q] = (s * u) + (c * w);
                    if r == p || r == q {
                        continue;
                    }
                    let (u, w) = (h[r][p], h[r][q]);
                    let (y, z) = ((c * u) - (s * w), (s * u) + (c * w));
                    h[r][p] = y;
                    h[p][r] = y;
                    h[r][q] = z;
                    h[q][r] = z;
                }
                h[p][p] = h[p][p] - (t * x);
                h[q][q] = h[q][q] + (t * x);
                h[p][q] = 0.0;
                h[q][p] = 0.0;
            }
        }
    }
    let mut at = 0;
    for m in 1..STATES {
        if h[m][m] < h[at][at] {
            at = m;
        }
    }
    (h[at][at], std::array::from_fn(|n| v[n][at]))
}

/// The record, the said words, the ten energies and the four lists of rows.
pub struct Shared {
    pub rec: Vec<u8>,
    pub said: [f64; SAID],
    pub energies: [f64; 10],
    lists: [[f64; 21]; 4],
}

impl Shared {
    pub fn new(rec: &[u8]) -> Shared {
        assert_eq!(rec.len(), RECORD, "a record of the shared answer");
        Shared { rec: rec.to_vec(), said: [0.0; SAID], energies: [0.0; 10], lists: [[0.0; 21]; 4] }
    }
    fn six_at(&self, from: usize) -> [f64; 6] {
        std::array::from_fn(|k| self.said[from + k])
    }
    /// S4m's head stands.
    fn head(s: &Sum) -> bool {
        get_i32(&s.rec, 0) & 1 == 1
    }

    /// The state in a pull (part 3): words 0 to 6 of the said ones, and `A20`.
    fn state(&mut self, s: &Sum, v: &[f64; 6]) -> f64 {
        let (low, u) = lowest(&mut s.matrix(v));
        let mut k0 = 0.0f64;
        for k in 0..3 {
            let d = word(&s.rec, DEL + k);
            k0 = k0 + ((v[k] * d) + ((0.5 * v[3 + k]) * (d * d)));
        }
        let mean = |from: usize| {
            (0..STATES).fold(0.0f64, |a, i| {
                let t = (0..STATES).fold(0.0f64, |t, j| t + (word(&s.rec, (from + (STATES * i)) + j) * u[j]));
                a + (u[i] * t)
            })
        };
        for k in 0..3 {
            let d = word(&s.rec, DEL + k);
            let (x, xx) = (mean(XK + (400 * k)), mean(XK + (400 * (3 + k))));
            self.said[1 + k] = d + x;
            self.said[4 + k] = (xx + ((2.0 * d) * x)) + (d * d);
        }
        self.said[0] = (low - word(&s.rec, LEVELS)) + k0;
        self.said[0]
    }

    pub fn t_open(&mut self, s: &mut Sum) -> i32 {
        s.a_open();
        self.said[S..].fill(0.0);
        0
    }

    pub fn t_pair(&mut self, f: &mut Form, s: &mut Sum, i: i32) -> f64 {
        let was = s.a_said(f, 8);
        let a = s.a_pair(f, i);
        if s.a_said(f, 8) != was {
            self.said[WORDS] = self.said[WORDS] + a;
            self.said[WORDS + 3] = self.said[WORDS + 3] + 1.0;
        }
        a
    }

    /// `A` on ten states; where no level is found it is 0.0 with code 3.
    fn ten(f: &mut Form, r: &Pulls, p: &[f64; 6]) -> f64 {
        match r.answer(&pull(p)) {
            Some((a, _)) => a,
            None => {
                f.refuse(3);
                0.0
            }
        }
    }
    /// The two parts of the word of water 0 of a triple (part 7).
    fn three(f: &mut Form, s: &Sum, r: &Pulls, m: &[f64], far: bool) -> (f64, f64) {
        let p = r.around(m, 3)[0].clone();
        let (p1, p2) = (six(&p[0]), six(&p[1]));
        let o = s.own(&sum4::columns(&sum4::gathered(&r.lines, m)));
        let q: [f64; 6] = std::array::from_fn(|k| if far { p1[k] + o[k] } else { (p1[k] + p2[k]) + o[k] });
        let aq = Shared::ten(f, r, &q);
        let a1 = Shared::ten(f, r, &p1);
        if far {
            return (0.0, aq - a1);
        }
        let a2 = Shared::ten(f, r, &p2);
        let a = Shared::ten(f, r, &std::array::from_fn(|k| p1[k] + p2[k]));
        ((a - a1) - a2, aq - a)
    }

    pub fn t_triple(&mut self, f: &mut Form, s: &mut Sum, i: i32, far: i32) -> f64 {
        let was = s.a_said(f, 8);
        let t = s.a_triple(f, i, far);
        if s.a_said(f, 8) != was {
            // the answers that a_triple reads have told their own refusals
            let (n, why) = (f.refused, f.why);
            let r = Pulls::read(&f.pulls);
            let m = f.site(i as usize);
            let (two, own) = Shared::three(f, s, &r, &m, far != 0);
            (f.refused, f.why) = (n, why);
            self.said[WORDS + 1] = self.said[WORDS + 1] + two;
            self.said[WORDS + 2] = self.said[WORDS + 2] + own;
            self.said[WORDS + 3] = self.said[WORDS + 3] + 1.0;
        }
        t
    }

    pub fn t_take(&mut self, f: &mut Form, s: &mut Sum) -> i32 {
        (0..6).for_each(|k| self.said[S + k] = s.a_said(f, k as i32));
        0
    }
    pub fn t_lay(&mut self, f: &mut Form, k: i32, x: f64) -> i32 {
        if !(0..12).contains(&k) {
            return f.refuse(6);
        }
        self.said[S + k as usize] = x;
        0
    }

    pub fn t_state(&mut self, f: &mut Form, s: &Sum, v: [f64; 6]) -> f64 {
        if !Shared::head(s) {
            f.refuse(5);
            return 0.0;
        }
        self.state(s, &v)
    }

    pub fn t_unit(&mut self, f: &mut Form, kind: i32) -> i32 {
        if !(0..2).contains(&kind) {
            return f.refuse(6);
        }
        if word(&f.pulls, pull4::LEVELS) == 0.0 {
            return f.refuse(5);
        }
        let h = word(&f.pulls, pull4::STEP);
        let e = self.energies;
        let slope = |o: usize, a: usize| (e[(o + 2) + (2 * a)] - e[(o + 1) + (2 * a)]) / (2.0 * h);
        let curve = |o: usize, a: usize| ((e[(o + 2) + (2 * a)] + e[(o + 1) + (2 * a)]) - (2.0 * e[o])) / (h * h);
        for a in 0..2 {
            let at = (PARTS + (4 * kind as usize)) + a;
            self.said[at] = self.said[at] + (slope(5, a) - slope(0, a));
            self.said[at + 2] = self.said[at + 2] + (curve(5, a) - curve(0, a));
            self.said[D + a] = self.said[PARTS + a] + self.said[(PARTS + 4) + a];
            self.said[(D + 3) + a] = self.said[(PARTS + 2) + a] + self.said[(PARTS + 6) + a];
        }
        0
    }

    pub fn t_once(&mut self, f: &mut Form, a: f64, b: f64, give: f64, x: f64, y: f64) -> f64 {
        let e = (y / x) - 1.0;
        if !(e <= 0.5) {
            f.refuse(14);
            return 0.0;
        }
        let one = (b - a) - (0.5 * give);
        let all = one / (1.0 - e);
        self.said[7..13].copy_from_slice(&[a, b, give, one, e, all]);
        all
    }

    pub fn t_spread(&mut self, f: &mut Form, r2: f64, r3: f64, v: f64, d: f64) -> i32 {
        if !(d > 0.0) {
            return f.refuse(6);
        }
        self.said[SHARES] = (r2 * v) / d;
        self.said[SHARES + 1] = (r3 * v) / d;
        0
    }
    /// The spread's pull (part 4), and `(S + B) + (g D)`.
    fn both(&mut self, g: f64) -> [f64; 6] {
        let (s2, s3) = (self.said[SHARES], self.said[SHARES + 1]);
        for a in 0..2 {
            self.said[B + a] = (s2 * self.said[PARTS + a]) + (s3 * self.said[(PARTS + 4) + a]);
            self.said[(B + 3) + a] = s3 * self.said[(PARTS + 6) + a];
        }
        std::array::from_fn(|k| (self.said[S + k] + self.said[B + k]) + (g * self.said[D + k]))
    }

    /// What `g` times a pull gives at the last state (part 5).
    fn give(&self, p: &[f64; 6], g: f64) -> f64 {
        (0..3).fold(0.0f64, |s, k| {
            s + (((g * p[k]) * self.said[1 + k]) + ((0.5 * (g * p[3 + k])) * self.said[4 + k]))
        })
    }

    pub fn t_gain(&mut self, f: &mut Form, s: &Sum) -> f64 {
        if !Shared::head(s) {
            f.refuse(5);
            return 0.0;
        }
        let (sum, d) = (self.six_at(S), self.six_at(D));
        let first = self.state(s, &sum);
        let still = self.said[1] + self.said[2];
        let v = self.both(0.0);
        let a = self.state(s, &v);
        let x = self.said[1] + self.said[2];
        let g = x / still;
        self.said[FIXED] = (a - first) - (0.5 * self.give(&self.six_at(B), 1.0));
        self.said[FIXED + 1] = g;
        let v = self.both(g);
        let b = self.state(s, &v);
        let give = self.give(&d, g);
        let y = self.said[1] + self.said[2];
        self.t_once(f, a, b, give, x, y)
    }

    pub fn t_turn(&mut self, f: &mut Form, s: &Sum, by: f64) -> f64 {
        if !Shared::head(s) {
            f.refuse(5);
            return 0.0;
        }
        let t = [-by, -by, 0.0, 0.0, 0.0, 0.0];
        let both = self.both(1.0);
        let b = self.state(s, &both);
        let c = self.state(s, &std::array::from_fn(|k| both[k] + t[k]));
        let free = self.state(s, &t);
        let x = (c - b) - free;
        self.said[13..16].copy_from_slice(&[c, free, x]);
        x
    }

    pub fn t_said(&self, f: &mut Form, k: i32) -> f64 {
        if !(0..SAID as i32).contains(&k) {
            f.refuse(6);
            return 0.0;
        }
        self.said[k as usize]
    }

    pub fn t_begin(&mut self) -> i32 {
        self.lists = [[0.0; 21]; 4];
        0
    }
    pub fn t_row(&mut self, f: &mut Form, which: i32, y: f64, words: [f64; 3]) -> i32 {
        if !(0..4).contains(&which) {
            return f.refuse(6);
        }
        let l = &mut self.lists[which as usize];
        let x = [1.0, words[0], words[1], words[2]];
        for i in 0..4 {
            for j in 0..4 {
                l[(5 * i) + j] = l[(5 * i) + j] + (x[i] * x[j]);
            }
            l[(5 * i) + 4] = l[(5 * i) + 4] + (x[i] * y);
        }
        l[20] = l[20] + 1.0;
        0
    }
    /// The four numbers of a list (part 8).
    fn least(l: &[f64; 21]) -> Option<[f64; 4]> {
        if !(l[20] >= 4.0) {
            return None;
        }
        let mut n = *l;
        for j in 0..4 {
            if !(n[6 * j] > 0.0) {
                return None;
            }
            for i in j + 1..4 {
                let f = n[(5 * i) + j] / n[6 * j];
                for k in j..5 {
                    n[(5 * i) + k] = n[(5 * i) + k] - (f * n[(5 * j) + k]);
                }
            }
        }
        let mut b = [0.0f64; 4];
        for i in (0..4).rev() {
            let s = (i + 1..4).fold(0.0f64, |s, k| s + (n[(5 * i) + k] * b[k]));
            b[i] = (n[(5 * i) + 4] - s) / n[6 * i];
        }
        Some(b)
    }
    pub fn t_line(&mut self, f: &mut Form, by: f64, r: [f64; 3]) -> i32 {
        let mut b = [[0.0f64; 4]; 4];
        for (w, l) in self.lists.iter().enumerate() {
            match Shared::least(l) {
                Some(x) => b[w] = x,
                None => return f.refuse(5),
            }
        }
        for k in 0..4 {
            put_f64(&mut self.rec, 8 * (1 + k), ((b[0][k] + b[1][k]) + b[2][k]) + b[3][k]);
            for w in 0..4 {
                put_f64(&mut self.rec, 8 * ((5 + (4 * w)) + k), b[w][k]);
            }
        }
        put_f64(&mut self.rec, 8 * 21, by);
        (0..3).for_each(|k| put_f64(&mut self.rec, 8 * (22 + k), r[k]));
        put_i32(&mut self.rec, 0, 1);
        put_i32(&mut self.rec, 4, 0);
        let d = self.t_hash();
        put_u64(&mut self.rec, 8 * AT_FNV, d);
        0
    }
    fn stands(&self) -> bool {
        get_i32(&self.rec, 0) & 1 == 1
    }
    pub fn t_by(&self, f: &mut Form, v: [f64; 3]) -> f64 {
        if !self.stands() {
            f.refuse(5);
            return 0.0;
        }
        let c = |k: usize| word(&self.rec, 1 + k);
        ((c(0) + (c(1) * v[0])) + (c(2) * v[1])) + (c(3) * v[2])
    }

    pub fn t_words(&mut self, f: &mut Form, s: &Sum, n: i32, form: i32) -> i32 {
        if !(0..=ROOM as i32).contains(&n) {
            return f.refuse(12);
        }
        if !(0..2).contains(&form) {
            return f.refuse(6);
        }
        let bits = if form == 1 { 0x7F_FFF0 } else { FORMS };
        if !(self.stands()
            && get_i32(&s.rec, 0) & 3 == 3
            && get_i32(&f.pulls, 0) & bits == bits
            && word(&f.pulls, pull4::LEVELS) != 0.0)
        {
            return f.refuse(5);
        }
        let r = Pulls::read(&f.pulls);
        let c: [f64; 3] = std::array::from_fn(|k| word(&self.rec, 2 + k));
        for i in 0..n as usize {
            let m = f.site(i);
            let v = if m[18..27].iter().all(|&x| x == 0.0) {
                let (a, far) = self.two(f, &r, i, &m);
                [if far { a } else { c[0] * a }, a, 0.0]
            } else {
                let (two, own) = if form == 1 { Shared::formed(f, &r, &m) } else { Shared::pulled(f, s, &r, &m) };
                [(c[1] * two) + (c[2] * own), two, own]
            };
            for (k, x) in v.iter().enumerate() {
                put_f64(&mut f.room, (ROW * i) + (8 * (28 + k)), *x);
            }
        }
        0
    }
    fn apart(m: &[f64], a: usize, b: usize) -> f64 {
        let d: [f64; 3] = std::array::from_fn(|c| m[(9 * b) + c] - m[(9 * a) + c]);
        dot(&d, &d).sqrt()
    }
    /// A pair's word of S4r's, and whether its waters do not answer it.
    fn two(&self, f: &mut Form, r: &Pulls, i: usize, m: &[f64]) -> (f64, bool) {
        if get_f64(&f.room, (ROW * i) + (8 * 27)) >= pull4::HIGH {
            return (0.0, true);
        }
        if Shared::apart(m, 0, 1) < NEAR {
            let p = r.around(m, 2);
            let a = Shared::ten(f, r, &six(&p[0][0]));
            return (a + Shared::ten(f, r, &six(&p[1][0])), false);
        }
        (r.past(m), true)
    }
    /// A triple's two parts by S4r's word.
    fn formed(f: &mut Form, r: &Pulls, m: &[f64]) -> (f64, f64) {
        let mut s = 0.0f64;
        for p in r.around(m, 3) {
            let (p, q) = (six(&p[0]), six(&p[1]));
            let a = Shared::ten(f, r, &std::array::from_fn(|k| p[k] + q[k]));
            let one = a - Shared::ten(f, r, &p);
            s = s + (one - Shared::ten(f, r, &q));
        }
        (s, r.own(m))
    }
    /// A triple's two parts by its waters' own pulls.
    fn pulled(f: &mut Form, s: &Sum, r: &Pulls, m: &[f64]) -> (f64, f64) {
        let (mut two, mut own) = (0.0f64, 0.0f64);
        for (w, a, b) in [(0, 1, 2), (1, 0, 2), (2, 0, 1)] {
            let (to_a, to_b) = (Shared::apart(m, w, a) < NEAR, Shared::apart(m, w, b) < NEAR);
            let far = !(to_a && to_b);
            if far && !((to_a || to_b) && Shared::apart(m, a, b) < NEAR) {
                continue;
            }
            let (n, o) = if to_a { (a, b) } else { (b, a) };
            let x: Vec<f64> = [w, n, o].iter().flat_map(|&q| m[9 * q..][..9].to_vec()).collect();
            let (t, y) = Shared::three(f, s, r, &x, far);
            two = two + t;
            own = own + y;
        }
        (two, own)
    }

    pub fn t_number(&self, f: &mut Form, i: i32) -> f64 {
        if !(0..AT_FNV as i32).contains(&i) {
            f.refuse(6);
            return 0.0;
        }
        word(&self.rec, i as usize)
    }
    pub fn t_hash(&self) -> u64 {
        fnv_bytes(&self.rec[..8 * AT_FNV])
    }
}


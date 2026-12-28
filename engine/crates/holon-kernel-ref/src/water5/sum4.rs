//! The level in the summed pull (`engine/kernel/briefs/SUMMED.md`, brief 33, B2 to B6): what a water answers to all
//! of its neighbours at once, on twenty of the lone water's states, less what S4r's words hold of it. The pulls of a
//! neighbour and the answer on ten states are `pull4.rs`'s; the gatherings are `form5.rs`'s.
//!
//! `src_s4m/9s_summed4.wat` is typed from this file, operation for operation. Everything is in bohr and hartree.
//!
//! **The arithmetic** is `pull4.rs`'s: f64 add, sub, mul, div, sqrt and comparisons. The parentheses of an
//! expression are its order. A sum starts at +0.0 and takes its terms in rising order. No sum is split into lanes.
//!
//! **1. The record**, [`RECORD`] bytes, in words of eight: the i32 of what stands @0, bit 0 the head and bit 1 the
//! own pull's numbers; the rest's move, arm 1, arm 2, the angle, words 1 to 3; the twenty levels, 4 to 23; `X_0` to
//! `X_2`, twenty rows of twenty each, from 24; `XX_0` to `XX_2` from 1,224; the own pull's numbers from 2,424, the
//! four even targets of 2,969 each and then the two odd ones of 1,195; the FNV-1a 64 of the bytes before it, word
//! 16,690.
//!
//! **2. The own pull's columns** of water 0 of a triple ([`columns`]). `a` is what 0 gathers of 1, `b` what 0 gathers
//! of 2, `c` what 1 gathers of 0, `d` what 2 gathers of 0, `e` what 1 gathers of 2, `f` what 2 gathers of 1, each 68
//! words in four kinds: even 0 to 27, across 28 to 47, out 48 to 62, both 63 to 67. The columns stand in this order:
//!
//! | even, 2,969 | how many | | odd, 1,195 | how many |
//! |---|---|---|---|---|
//! | kind by kind, `p` rising: `a_p b_p`, then for `q` past `p`, `(a_p b_q) + (a_q b_p)` | 751 | | even `p` with across `q`, then out with both: `(a_p b_q) + (b_p a_q)` | 635 |
//! | even `p`, even `q`: `(a_p e_q) + (b_p f_q)` | 784 | | across `p`, even `q`: `(a_p e_q) + (b_p f_q)` | 560 |
//! | kind by kind, `p`, `q`: `(c_p e_q) + (d_p f_q)` | 1,434 | | | |
//!
//! **3. The own pull** ([`Sum::own`]): `y_t = sum_j n_t[j] z[j]`, `z` the columns of the target's parity; `g = [y0 +
//! y4, y0 - y4, y1]`, `c = [y2 + y5, y2 - y5, y3]`, as `pull4.rs` part 5.
//!
//! **4. The answer on twenty states** ([`Sum::answer`]), `A20(g, c)`. `H` has twenty rows; for `n <= m`, laid both
//! ways: from `L_m` on the diagonal and 0.0 off it, for `k` 0 to 2 `+ (((g_k + (c_k del_k)) X_k[m][n]) + ((0.5 c_k)
//! XX_k[m][n]))`. Then ten sweeps; a sweep takes `p` 0 to 18 and `q` from `p + 1` to 19:
//!
//! ```text
//! x = H[p][q]; where x == 0.0 the pair is passed
//! th = (H[q][q] - H[p][p]) / (2.0 x);  w = sqrt((th th) + 1.0)
//! t = 1.0 / (th + w) where th >= 0.0, and -1.0 / (w - th) under it
//! c = 1.0 / sqrt((t t) + 1.0);  s = t c
//! for r 0 to 19 but p and q: u = H[r][p], v = H[r][q];
//!     H[r][p] = H[p][r] = (c u) - (s v);  H[r][q] = H[q][r] = (s u) + (c v)
//! H[p][p] = H[p][p] - (t x);  H[q][q] = H[q][q] + (t x);  H[p][q] = H[q][p] = 0.0
//! ```
//!
//! `low` is the first of the least `H[m][m]`. `A20 = (low - L_0) + k0`, `k0 = sum_k ((g_k del_k) + ((0.5 c_k) (del_k
//! del_k)))`.
//!
//! **5. A molecule among its neighbours.** `a_open` lays the sum `S` of six, the count and `acc` at 0. `a_pair(i)`:
//! row `i` of the room is a pair; `p` is the pull of its water 0 by its water 1 and `a = A(p)`, `pull4.rs`'s on ten
//! states; `S_k = S_k + p_k`, `acc = acc + a`. `a_triple(i, far)`: row `i` is a triple; `p1` and `p2` are the pulls of
//! its water 0 by 1 and by 2, `o` the own pull, `q_k = (p1_k + p2_k) + o_k`, `t = (A(q) - A(p1)) - A(p2)`; `S_k =
//! S_k + o_k`, `acc = acc + t`. With `far` other than 0 water 2 is no neighbour of water 0, past 14 bohr, and its
//! pull is left out: `q_k = p1_k + o_k`, `t = A(q) - A(p1)`. `a_level` is `A20(S) - acc`: what the water gives back to all at once past what its pairs'
//! and its triples' words hold. An `A` with no lowest level is 0.0 and counts with code 3.
//!
//! **6. The calls.** `a_open() -> i32`, `a_pair(i) -> f64`, `a_triple(i, far) -> f64`, `a_level() -> f64`, `a_answer(g0,
//! g1, g2, c0, c1, c2) -> f64` (`A20`), `a_said(k) -> f64` (0 to 5 `S`, 6 the last `A20`, 7 `acc`, 8 the count, 9 to
//! 14 the last own pull), `a_columns(i)` (the columns of row `i`), `a_number(i) -> f64`, `a_hash() -> i64`. Code 6
//! is an index past its list or a row of the other kind, 5 a call whose numbers do not stand.

use super::fit5u::{self, Lines};
use super::form5::{self, gather, Form, Gather, AT, LEN, ROOM};
use super::own4::Field;
use super::pull4::{Pull, Pulls};
use super::*;

pub const STATES: usize = 20;
pub const SWEEPS: usize = 10;
pub const EVEN: usize = 2_969;
pub const ODD: usize = 1_195;
pub const DEL: usize = 1;
pub const LEVELS: usize = 4;
pub const XK: usize = 24;
pub const OWN: usize = 2_424;
pub const AT_FNV: usize = OWN + (4 * EVEN) + (2 * ODD);
pub const RECORD: usize = 8 * (AT_FNV + 1);
/// The bits of S4r's kinds that a pull needs.
pub(super) const FORMS: i32 = 0x3F_FFF0;

fn word(rec: &[u8], k: usize) -> f64 {
    get_f64(rec, 8 * k)
}

/// The columns of the own pull (part 2), from the six gatherings `a` to `f`.
pub fn columns(g: &[Gather; 6]) -> [Vec<f64>; 2] {
    let [a, b, c, d, e, f] = g;
    let mut z = [Vec::with_capacity(EVEN), Vec::with_capacity(ODD)];
    for k in 0..4 {
        for p in 0..LEN[k] {
            z[0].push(a[AT[k] + p] * b[AT[k] + p]);
            for q in p + 1..LEN[k] {
                z[0].push((a[AT[k] + p] * b[AT[k] + q]) + (a[AT[k] + q] * b[AT[k] + p]));
            }
        }
    }
    for p in 0..LEN[0] {
        for q in 0..LEN[0] {
            z[0].push((a[p] * e[q]) + (b[p] * f[q]));
        }
    }
    for k in 0..4 {
        for p in 0..LEN[k] {
            for q in 0..LEN[k] {
                z[0].push((c[AT[k] + p] * e[AT[k] + q]) + (d[AT[k] + p] * f[AT[k] + q]));
            }
        }
    }
    for (k, l) in [(0, 1), (2, 3)] {
        for p in 0..LEN[k] {
            for q in 0..LEN[l] {
                z[1].push((a[AT[k] + p] * b[AT[l] + q]) + (b[AT[k] + p] * a[AT[l] + q]));
            }
        }
    }
    for p in 0..LEN[1] {
        for q in 0..LEN[0] {
            z[1].push((a[AT[1] + p] * e[q]) + (b[AT[1] + p] * f[q]));
        }
    }
    z
}

/// The six gatherings of a triple's 27 coordinates, in part 2's order.
pub fn gathered(l: &Lines, m: &[f64]) -> [Gather; 6] {
    let pair = |i: usize, j: usize| {
        let (a, b) = (fit5u::body(l, &m[9 * i..][..9]), fit5u::body(l, &m[9 * j..][..9]));
        let met = fit5u::met(l, &a, &b);
        let (a, b) = (form5::water(l, &m[9 * i..][..9]), form5::water(l, &m[9 * j..][..9]));
        gather(l, &a, &b, &met.v).0
    };
    let ([a, c], [b, d], [e, f]) = (pair(0, 1), pair(0, 2), pair(1, 2));
    [a, b, c, d, e, f]
}

/// The lowest level of a matrix of twenty rows (part 4).
pub fn lowest(h: &mut [[f64; STATES]; STATES]) -> f64 {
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
                    if r == p || r == q {
                        continue;
                    }
                    let (u, v) = (h[r][p], h[r][q]);
                    let (y, z) = ((c * u) - (s * v), (s * u) + (c * v));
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
    let mut low = h[0][0];
    for m in 1..STATES {
        if h[m][m] < low {
            low = h[m][m];
        }
    }
    low
}

/// A record and a molecule's sums.
pub struct Sum {
    pub rec: Vec<u8>,
    /// S4f's field (`own4.rs`), which joins the own pull; none on S4m's module and S4s's.
    pub field: Option<Field>,
    s: [f64; 6],
    acc: f64,
    count: i32,
    last: f64,
    said: [f64; 6],
}

fn six(p: &Pull) -> [f64; 6] {
    [p.g[0], p.g[1], p.g[2], p.c[0], p.c[1], p.c[2]]
}
fn pull(v: &[f64; 6]) -> Pull {
    Pull { g: [v[0], v[1], v[2]], c: [v[3], v[4], v[5]] }
}

impl Sum {
    pub fn new(rec: &[u8]) -> Sum {
        assert_eq!(rec.len(), RECORD, "a record of the summed pull");
        Sum { rec: rec.to_vec(), field: None, s: [0.0; 6], acc: 0.0, count: 0, last: 0.0, said: [0.0; 6] }
    }
    pub(super) fn stands(&self, bits: i32) -> bool {
        get_i32(&self.rec, 0) & bits == bits
    }

    /// The matrix of a pull on twenty states (part 4).
    pub fn matrix(&self, v: &[f64; 6]) -> [[f64; STATES]; STATES] {
        let mut a = [[0.0f64; STATES]; STATES];
        for m in 0..STATES {
            for n in 0..=m {
                let mut x = if m == n { word(&self.rec, LEVELS + m) } else { 0.0 };
                for k in 0..3 {
                    let i = (STATES * m) + n;
                    let g = v[k] + (v[3 + k] * word(&self.rec, DEL + k));
                    x = x
                        + ((g * word(&self.rec, (XK + (400 * k)) + i))
                            + ((0.5 * v[3 + k]) * word(&self.rec, (XK + (400 * (3 + k))) + i)));
                }
                a[m][n] = x;
                a[n][m] = x;
            }
        }
        a
    }

    /// `A20(g, c)` (part 4).
    pub fn answer(&self, v: &[f64; 6]) -> f64 {
        let low = lowest(&mut self.matrix(v));
        let mut k0 = 0.0f64;
        for k in 0..3 {
            let d = word(&self.rec, DEL + k);
            k0 = k0 + ((v[k] * d) + ((0.5 * v[3 + k]) * (d * d)));
        }
        (low - word(&self.rec, LEVELS)) + k0
    }

    /// The own pull that the numbers say of columns (part 3).
    pub fn own(&self, z: &[Vec<f64>; 2]) -> [f64; 6] {
        let y: [f64; 6] = std::array::from_fn(|t| {
            let from = if t < 4 { OWN + (EVEN * t) } else { (OWN + (4 * EVEN)) + (ODD * (t - 4)) };
            z[t / 4].iter().enumerate().fold(0.0f64, |s, (j, z)| s + (word(&self.rec, from + j) * z))
        });
        [y[0] + y[4], y[0] - y[4], y[1], y[2] + y[5], y[2] - y[5], y[3]]
    }

    /// The own pull of a triple: the columns' of its gatherings, and the field's where it stands.
    pub fn own_of(&self, g: &[Gather; 6], m: &[f64]) -> [f64; 6] {
        let o = self.own(&columns(g));
        match &self.field {
            Some(f) => f.joins(o, m),
            None => o,
        }
    }

    /// A row of the room that has `many` waters, or none.
    pub(super) fn row(f: &Form, i: i32, many: usize) -> Option<Vec<f64>> {
        if !(0..ROOM as i32).contains(&i) {
            return None;
        }
        let m = f.site(i as usize);
        let two = m[18..27].iter().all(|&x| x == 0.0);
        (two == (many == 2)).then_some(m)
    }
    /// `A` on ten states; where no level is found it is 0.0 with code 3.
    fn ten(f: &mut Form, r: &Pulls, p: &Pull) -> f64 {
        match r.answer(p) {
            Some((a, _)) => a,
            None => {
                f.refuse(3);
                0.0
            }
        }
    }

    pub fn a_open(&mut self) -> i32 {
        self.s = [0.0; 6];
        self.acc = 0.0;
        self.count = 0;
        0
    }

    pub fn a_pair(&mut self, f: &mut Form, i: i32) -> f64 {
        let Some(m) = Sum::row(f, i, 2) else {
            f.refuse(6);
            return 0.0;
        };
        if !(self.stands(1) && get_i32(&f.pulls, 0) & FORMS == FORMS && word(&f.pulls, pull4::LEVELS) != 0.0) {
            f.refuse(5);
            return 0.0;
        }
        let r = Pulls::read(&f.pulls);
        let p = r.around(&m, 2)[0][0];
        let a = Sum::ten(f, &r, &p);
        let v = six(&p);
        for k in 0..6 {
            self.s[k] = self.s[k] + v[k];
        }
        self.acc = self.acc + a;
        self.count += 1;
        a
    }

    pub fn a_triple(&mut self, f: &mut Form, i: i32, far: i32) -> f64 {
        let Some(m) = Sum::row(f, i, 3) else {
            f.refuse(6);
            return 0.0;
        };
        if !(self.stands(3) && get_i32(&f.pulls, 0) & FORMS == FORMS && word(&f.pulls, pull4::LEVELS) != 0.0) {
            f.refuse(5);
            return 0.0;
        }
        let r = Pulls::read(&f.pulls);
        let p = r.around(&m, 3)[0].clone();
        let (p1, p2) = (six(&p[0]), six(&p[1]));
        let o = self.own_of(&gathered(&r.lines, &m), &m);
        let q: [f64; 6] = std::array::from_fn(|k| if far != 0 { p1[k] + o[k] } else { (p1[k] + p2[k]) + o[k] });
        let aq = Sum::ten(f, &r, &pull(&q));
        let a1 = Sum::ten(f, &r, &p[0]);
        let mut t = aq - a1;
        if far == 0 {
            t = t - Sum::ten(f, &r, &p[1]);
        }
        for k in 0..6 {
            self.s[k] = self.s[k] + o[k];
        }
        self.acc = self.acc + t;
        self.count += 1;
        self.said = o;
        t
    }

    pub fn a_level(&mut self, f: &mut Form) -> f64 {
        if !self.stands(1) {
            f.refuse(5);
            return 0.0;
        }
        self.last = self.answer(&self.s);
        self.last - self.acc
    }

    pub fn a_answer(&mut self, f: &mut Form, v: [f64; 6]) -> f64 {
        if !self.stands(1) {
            f.refuse(5);
            return 0.0;
        }
        self.last = self.answer(&v);
        self.last
    }

    pub fn a_said(&mut self, f: &mut Form, k: i32) -> f64 {
        match k {
            0..=5 => self.s[k as usize],
            6 => self.last,
            7 => self.acc,
            8 => self.count as f64,
            9..=14 => self.said[(k - 9) as usize],
            _ => {
                f.refuse(6);
                0.0
            }
        }
    }

    /// `a_columns(i)`: the columns themselves in the stead of their address, none where it is refused.
    pub fn a_columns(&mut self, f: &mut Form, i: i32) -> Option<[Vec<f64>; 2]> {
        let Some(m) = Sum::row(f, i, 3) else {
            f.refuse(6);
            return None;
        };
        if word(&f.pulls, pull4::LEVELS) == 0.0 {
            f.refuse(5);
            return None;
        }
        Some(columns(&gathered(&Lines::read(&f.pulls), &m)))
    }

    pub fn a_number(&mut self, f: &mut Form, i: i32) -> f64 {
        if !(0..AT_FNV as i32).contains(&i) {
            f.refuse(6);
            return 0.0;
        }
        word(&self.rec, i as usize)
    }
    pub fn a_hash(&self) -> u64 {
        fnv_bytes(&self.rec[..8 * AT_FNV])
    }
}

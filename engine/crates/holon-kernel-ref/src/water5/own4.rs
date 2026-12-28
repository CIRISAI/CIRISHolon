//! The triples' own pull on the field's own answer (`engine/kernel/briefs/OWN.md`, brief 42, B2 to B6): what the
//! field of three waters pulls on the arms and the angle of the first, in four parts, beside `sum4.rs`'s columns.
//!
//! `src_s4f/9z_own4.wat` is typed from this file, operation for operation. Everything is in bohr and hartree.
//!
//! **The arithmetic** is `sum4.rs`'s: f64 add, sub, mul, div, sqrt and comparisons, and S4's exponential (`exp_k`).
//! The parentheses of an expression are its order. A sum starts at +0.0 and takes its terms in rising order.
//!
//! **1. The record**, [`RECORD`] bytes, in words of eight: the i32 of what stands @0, bit 0 the constants and bit 1
//! the numbers; `q0` 1, `d` 2, `AL` 3 to 5, `RS` 6, the arm 7, `s` 8, `c` 9, `h` 10, `ht` 11, 5.3 12; from `13 + 21
//! n` the shape `n`: its charges on the seat, H1 and H2, their three places and its bending's three rows, in the
//! water's own axes; from 160 the numbers, target by target: for `t` 0 to 3 a number for each part and even target,
//! the parts first, and for `t` 4 and 5 one for each part and odd target; the FNV-1a 64 of the bytes before it, word
//! 240.
//!
//! **2. A water** `q` of a triple. `w[a] = x[9 q + 3 a + k] - x[k]`: every place from the first oxygen. Its axes:
//! `X = (w1 - w2) / ((2.0 arm) s)`, `Z = ((w1 + w2) - (2.0 w0)) / ((2.0 arm) c)`, `Y = Z x X`. Its seat is `w0 + (d
//! Z)`. Its three sites are the seat, H1 and H2, the charges `-2.0 q0`, `q0`, `q0`. A bending `B` in its axes is in
//! the room `M[i][j] = sum_a sum_b ((A[a][i] B[a][b]) A[b][j])`. `al1`, `al2` are those of waters 1 and 2, `B` with
//! `AL` on its diagonal.
//!
//! **3. The fields.** `r2 = v.v`, `r = sqrt(r2)`. Under `RS`, `u = r2 / (RS RS)`: `b1 = (4.375 - (u (5.25 - (1.875
//! u)))) / ((RS RS) RS)`, `b2 = (10.5 - (7.5 u)) / (((RS RS) (RS RS)) RS)`; else `b1 = 1.0 / (r2 r)`, `b2 = 3.0 /
//! ((r2 r2) r)`. The field of three sites at a place sums `(q b1) v`, `v` from the site to the place. The joint of
//! two seats is `T[i][j] = ((b2 v_i) v_j) - b1`, the last on the diagonal alone.
//!
//! **4. The energies** of the shape `n`. `e1`, `e2`: the fields of waters 1 and 2 at seat 0; `f1` that of 2 at seat
//! 1, `f2` that of 1 at seat 2; `m1 = al1 f1`, `m2 = al2 f2`. The shape's sites stand at `(A[0] p0 + A[1] p1) + A[2]
//! p2`, `a0` is its bending in the room, `g1`, `g2` its fields at the seats 1 and 2.
//! `own = -(e1 . (a0 e2))`, `one = -(g1 . m1)`, `two = -(g2 . m2)`,
//! `all = (bent(0, 1, 2) - bent(0, 1)) - bent(0, 2)`, the fields `e1 + e2`, `g1 + f1`, `g2 + f2` for the three and
//! `e1, g1` and `e2, g2` for the pairs.
//!
//! **5. Bent seats** ([`bent`]). `mu_i - sum_j a_i T_ij mu_j = a_i F_i`, `3 n` rows, the right side in the column `3
//! n`. For `c` rising and each row `r` past it `f = M[r][c] / M[c][c]`, `M[r][k] = M[r][k] - (f M[c][k])` for `k` past
//! `c`. Then `mu_r` from the last row up, and `-(0.5 sum F mu)`. No row is exchanged: the joints of seats that a
//! molecule's width parts are under the third of a row's own 1.
//!
//! **6. The parts** ([`Field::parts`]). The seven energies `E` of each of the four are turned to six pulls: `(E2 - E1) /
//! (2.0 h)`, `(E4 - E3) / (2.0 h)`, `(E6 - E5) / (2.0 ht)`, `((E2 + E1) - (2.0 E0)) / (h h)`, and the same of the
//! others. Then `own`; `first = one + two`; `rest = ((all - own) - one) - two`; `near = (one n1) + (two n2)`, `n_q =
//! exp(5.3 - sqrt(w0 . w0))` of the water `q`.
//!
//! **7. What the field adds** ([`Field::adds`]). A part's six targets are `(p0 + p1) 0.5, p2, (p3 + p4) 0.5, p5, (p0 -
//! p1) 0.5, (p3 - p4) 0.5`. `y_t` sums the numbers of `t` times the parts' targets of its parity, in the record's
//! order, and the six words are `y0 + y4, y0 - y4, y1, y2 + y5, y2 - y5, y3`. They join `Sum::own`'s, word by word.
//! Where the record's bit 1 does not stand nothing is added.
//!
//! **8. The calls.** `n_parts(i)`: the 24 numbers of the triple in row `i`; `n_pull(i)`: its whole own pull; both
//! refuse with 6 a row past the room or a pair's, and with 5 a record that does not stand. `n_number(i)`; `n_hash()`.

use super::form5::Form;
use super::sum4::{self, Sum};
use super::*;
use crate::atom4::exp_k;

pub const SHAPES: usize = 13;
pub const NUMBERS: usize = 160;
pub const AT_FNV: usize = 240;
pub const RECORD: usize = 8 * (AT_FNV + 1);

type V3 = [f64; 3];
type M3 = [[f64; 3]; 3];

fn dot(a: &V3, b: &V3) -> f64 {
    (0..3).fold(0.0f64, |s, k| s + (a[k] * b[k]))
}
fn by(m: &M3, v: &V3) -> V3 {
    std::array::from_fn(|i| dot(&m[i], v))
}
fn sub(a: &V3, b: &V3) -> V3 {
    std::array::from_fn(|k| a[k] - b[k])
}
fn add(a: &V3, b: &V3) -> V3 {
    std::array::from_fn(|k| a[k] + b[k])
}
/// A bending of a water's own axes in the room's (part 2).
fn turned(a: &M3, b: &M3) -> M3 {
    std::array::from_fn(|i| {
        std::array::from_fn(|j| {
            let mut t = 0.0f64;
            for p in 0..3 {
                for q in 0..3 {
                    t = t + ((a[p][i] * b[p][q]) * a[q][j]);
                }
            }
            t
        })
    })
}
/// The energy of bent seats (part 5). `t` holds the joints of 0 and 1, 0 and 2, 1 and 2, and `who` the seats.
pub fn bent(who: &[usize], a: &[&M3; 3], t: &[M3; 3], f: &[V3]) -> f64 {
    let n = 3 * who.len();
    let mut m = [[0.0f64; 10]; 9];
    for (i, &wi) in who.iter().enumerate() {
        for p in 0..3 {
            let row = &mut m[(3 * i) + p];
            for (j, &wj) in who.iter().enumerate() {
                for q in 0..3 {
                    row[(3 * j) + q] = if i == j {
                        if p == q {
                            1.0
                        } else {
                            0.0
                        }
                    } else {
                        let joint = &t[(wi + wj) - 1];
                        0.0 - (0..3).fold(0.0f64, |s, k| s + (a[wi][p][k] * joint[k][q]))
                    };
                }
            }
            row[n] = dot(&a[wi][p], &f[i]);
        }
    }
    for c in 0..n {
        for r in c + 1..n {
            let x = m[r][c] / m[c][c];
            for k in c + 1..=n {
                m[r][k] = m[r][k] - (x * m[c][k]);
            }
        }
    }
    let mut mu = [0.0f64; 9];
    for r in (0..n).rev() {
        let mut x = m[r][n];
        for k in r + 1..n {
            x = x - (m[r][k] * mu[k]);
        }
        mu[r] = x / m[r][r];
    }
    let e = (0..n).fold(0.0f64, |s, r| s + (f[r / 3][r % 3] * mu[r]));
    -(0.5 * e)
}

/// The record of the field and its numbers.
pub struct Field {
    pub rec: Vec<u8>,
}

impl Field {
    pub fn new(rec: &[u8]) -> Field {
        assert_eq!(rec.len(), RECORD, "a record of the field");
        Field { rec: rec.to_vec() }
    }
    fn word(&self, k: usize) -> f64 {
        get_f64(&self.rec, 8 * k)
    }
    fn stands(&self, bits: i32) -> bool {
        get_i32(&self.rec, 0) & bits == bits
    }
    fn b1(&self, r2: f64) -> f64 {
        let (r, rs) = (r2.sqrt(), self.word(6));
        if r < rs {
            let u = r2 / (rs * rs);
            return (4.375 - (u * (5.25 - (1.875 * u)))) / ((rs * rs) * rs);
        }
        1.0 / (r2 * r)
    }
    fn b2(&self, r2: f64) -> f64 {
        let (r, rs) = (r2.sqrt(), self.word(6));
        if r < rs {
            let u = r2 / (rs * rs);
            return (10.5 - (7.5 * u)) / (((rs * rs) * (rs * rs)) * rs);
        }
        3.0 / ((r2 * r2) * r)
    }
    fn field(&self, at: &V3, sites: &M3, q: &V3) -> V3 {
        let mut e = [0.0f64; 3];
        for i in 0..3 {
            let v = sub(at, &sites[i]);
            let b = q[i] * self.b1(dot(&v, &v));
            for k in 0..3 {
                e[k] = e[k] + (b * v[k]);
            }
        }
        e
    }
    fn joint(&self, a: &V3, b: &V3) -> M3 {
        let v = sub(a, b);
        let r2 = dot(&v, &v);
        let (x, y) = (self.b1(r2), self.b2(r2));
        std::array::from_fn(|i| {
            std::array::from_fn(|j| {
                let t = (y * v[i]) * v[j];
                if i == j {
                    t - x
                } else {
                    t
                }
            })
        })
    }
    fn pulls(&self, e: &[f64; 7]) -> [f64; 6] {
        let (h, ht) = (self.word(10), self.word(11));
        let slope = |a: usize, h: f64| (e[(2 * a) + 2] - e[(2 * a) + 1]) / (2.0 * h);
        let curve = |a: usize, h: f64| ((e[(2 * a) + 2] + e[(2 * a) + 1]) - (2.0 * e[0])) / (h * h);
        [slope(0, h), slope(1, h), slope(2, ht), curve(0, h), curve(1, h), curve(2, ht)]
    }

    /// The four parts of the field's pull of a triple's 27 coordinates (parts 2 to 6).
    pub fn parts(&self, x: &[f64]) -> [[f64; 6]; 4] {
        let w: [M3; 3] =
            std::array::from_fn(|q| std::array::from_fn(|a| std::array::from_fn(|k| x[((9 * q) + (3 * a)) + k] - x[k])));
        let (sx, sz) = ((2.0 * self.word(7)) * self.word(8), (2.0 * self.word(7)) * self.word(9));
        let axes: [M3; 3] = std::array::from_fn(|q| {
            let w = &w[q];
            let ex: V3 = std::array::from_fn(|k| (w[1][k] - w[2][k]) / sx);
            let ez: V3 = std::array::from_fn(|k| ((w[1][k] + w[2][k]) - (2.0 * w[0][k])) / sz);
            let ey = std::array::from_fn(|k| {
                let (i, j) = ((k + 1) % 3, (k + 2) % 3);
                (ez[i] * ex[j]) - (ez[j] * ex[i])
            });
            [ex, ey, ez]
        });
        let seat: [V3; 3] = std::array::from_fn(|q| std::array::from_fn(|k| w[q][0][k] + (self.word(2) * axes[q][2][k])));
        let charge = [-2.0 * self.word(1), self.word(1), self.word(1)];
        let sites: [M3; 3] = std::array::from_fn(|q| [seat[q], w[q][1], w[q][2]]);
        let rest: M3 = std::array::from_fn(|a| std::array::from_fn(|b| if a == b { self.word(3 + a) } else { 0.0 }));
        let (al1, al2) = (turned(&axes[1], &rest), turned(&axes[2], &rest));
        let (e1, e2) = (self.field(&seat[0], &sites[1], &charge), self.field(&seat[0], &sites[2], &charge));
        let (f1, f2) = (self.field(&seat[1], &sites[2], &charge), self.field(&seat[2], &sites[1], &charge));
        let (m1, m2) = (by(&al1, &f1), by(&al2, &f2));
        let t = [self.joint(&seat[0], &seat[1]), self.joint(&seat[0], &seat[2]), self.joint(&seat[1], &seat[2])];
        let mut e = [[0.0f64; 7]; 4];
        for n in 0..7 {
            let at = SHAPES + (21 * n);
            let q: V3 = std::array::from_fn(|i| self.word(at + i));
            let places: M3 = std::array::from_fn(|i| {
                std::array::from_fn(|k| {
                    (0..3).fold(0.0f64, |s, a| s + (axes[0][a][k] * self.word(((at + 3) + (3 * i)) + a)))
                })
            });
            let own: M3 = std::array::from_fn(|a| std::array::from_fn(|b| self.word(((at + 12) + (3 * a)) + b)));
            let a0 = turned(&axes[0], &own);
            let (g1, g2) = (self.field(&seat[1], &places, &q), self.field(&seat[2], &places, &q));
            e[0][n] = -dot(&e1, &by(&a0, &e2));
            e[1][n] = -dot(&g1, &m1);
            e[2][n] = -dot(&g2, &m2);
            let a = [&a0, &al1, &al2];
            let three = bent(&[0, 1, 2], &a, &t, &[add(&e1, &e2), add(&g1, &f1), add(&g2, &f2)]);
            e[3][n] = (three - bent(&[0, 1], &a, &t, &[e1, g1])) - bent(&[0, 2], &a, &t, &[e2, g2]);
        }
        let [o, a, b, f]: [[f64; 6]; 4] = std::array::from_fn(|i| self.pulls(&e[i]));
        let n: [f64; 2] = std::array::from_fn(|q| exp_k(self.word(12) - dot(&w[q + 1][0], &w[q + 1][0]).sqrt()));
        [
            o,
            std::array::from_fn(|k| a[k] + b[k]),
            std::array::from_fn(|k| ((f[k] - o[k]) - a[k]) - b[k]),
            std::array::from_fn(|k| (a[k] * n[0]) + (b[k] * n[1])),
        ]
    }

    /// What the numbers make of the parts (part 7).
    pub fn adds(&self, p: &[[f64; 6]; 4]) -> [f64; 6] {
        let to: [[f64; 6]; 4] = std::array::from_fn(|i| {
            let p = &p[i];
            [(p[0] + p[1]) * 0.5, p[2], (p[3] + p[4]) * 0.5, p[5], (p[0] - p[1]) * 0.5, (p[3] - p[4]) * 0.5]
        });
        let mut at = NUMBERS;
        let y: [f64; 6] = std::array::from_fn(|t| {
            let (from, many) = if t < 4 { (0, 4) } else { (4, 2) };
            let mut s = 0.0f64;
            for part in &to {
                for u in 0..many {
                    s = s + (self.word(at) * part[from + u]);
                    at += 1;
                }
            }
            s
        });
        [y[0] + y[4], y[0] - y[4], y[1], y[2] + y[5], y[2] - y[5], y[3]]
    }
    /// An own pull with the field's joined to it, or as it stands where the numbers do not.
    pub fn joins(&self, o: [f64; 6], x: &[f64]) -> [f64; 6] {
        if !self.stands(3) {
            return o;
        }
        let v = self.adds(&self.parts(x));
        std::array::from_fn(|k| o[k] + v[k])
    }

    fn row(f: &mut Form, i: i32) -> Option<Vec<f64>> {
        let m = Sum::row(f, i, 3);
        if m.is_none() {
            f.refuse(6);
        }
        m
    }
    pub fn n_parts(&self, f: &mut Form, i: i32) -> Option<[[f64; 6]; 4]> {
        let m = Field::row(f, i)?;
        if !self.stands(1) {
            f.refuse(5);
            return None;
        }
        Some(self.parts(&m))
    }
    pub fn n_pull(&self, f: &mut Form, s: &Sum, i: i32) -> Option<[f64; 6]> {
        let m = Field::row(f, i)?;
        if !(s.stands(3) && get_i32(&f.pulls, 0) & sum4::FORMS == sum4::FORMS) {
            f.refuse(5);
            return None;
        }
        let r = pull4::Pulls::read(&f.pulls);
        Some(s.own_of(&sum4::gathered(&r.lines, &m), &m))
    }
    pub fn n_number(&self, f: &mut Form, i: i32) -> f64 {
        if !(0..AT_FNV as i32).contains(&i) {
            f.refuse(6);
            return 0.0;
        }
        self.word(i as usize)
    }
    pub fn n_hash(&self) -> u64 {
        fnv_bytes(&self.rec[..8 * AT_FNV])
    }
}

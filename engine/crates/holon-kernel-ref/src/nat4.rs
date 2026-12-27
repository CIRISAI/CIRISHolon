//! The referee of the empty orbitals that second order fills (`engine/kernel/briefs/NATURAL.md`, Brief 29, B3 to B5):
//! from second order's numbers of `lim4.rs` to the square of the turned integrals that `amps4.rs` reads. The kernel's
//! text, `src_s4n/97n_natural4.wat`, is these operations in this order.
//!
//! **The arithmetic.** f64 add, sub, mul, div and comparisons, each formula grouped by its parentheses, nothing
//! fused. Two long sums of the older halves serve and no other: `product(a, na, b, nb, inner, rows, cols, lower)`,
//! `wide4.rs`'s, `$b_product` in the text, one sum from +0 a number, its terms in rising order; and `prod`,
//! `amps4.rs`'s, `$a4_prod`, a partial sum from +0 a stretch of 128 terms, each then added to its number. The turn to
//! a diagonal is `jacobi`, `$b_jacobi`, to the least number `2^-80`.
//!
//! **The letters.** From `lim4.rs`: `n` functions, `st` rounded up to even, `n4` to a multiple of four; `nf` frozen
//! orbitals, `o` filled, `v` empty; `nk` columns, `nk4`; `L_k` the column `k`; `orb`, a row of `st` an orbital;
//! `eps`, the `o` levels of the filled and then the `v` of the empty, `e_i` and `e_a`; `b(i; k, a)`, for each `i`
//! `nk4` rows by `v4` columns by panels. `v'` is the kept orbitals. `v4` and `k4` are `v` and `v'` rounded up to a
//! multiple of four, `sv` and `sk` to even. `m = o + v'`, `np = m (m + 1) / 2`, `sp` is `np` rounded up to even. "By
//! panels, R rows" is `panel(r, c, R)`: four columns side by side, `R` rows a panel. Every padding place holds 0.
//!
//! **B3a, the density of the empty orbitals**, `lay_filled`. `D(a, b)` starts at 0 for each `a >= b`. For `i` rising
//! and in it `j` from 0 to `i`:
//!
//! 1. `P = product(b_i, nk4, b_j, nk4, nk, v, v, false)`: `P(a, c) = (ia|jc)`, by panels, `v4` rows.
//! 2. `t(a, c) = P(a, c) / (((e_i + e_j) - e_a) - e_c)` for every `a` and `c`. `t(c, a)` is the number at the place
//!    `(c, a)`, with its own quotient.
//! 3. `u(a, c) = (2 t(a, c)) - t(c, a)`.
//! 4. `S(a, b)`, the sum over `c` of `t(a, c) u(b, c)`, is `product(T', v4, U', v4, v, v, v, true)`, `T'` and `U'`
//!    the two turned: `T'(c, a) = t(a, c)`, `U'(c, b) = u(b, c)`. Then `D(a, b) = D(a, b) + S(a, b)`.
//! 5. Where `i > j`: `S(a, b)`, the sum over `c` of `t(c, a) u(c, b)`, is `product(T, v4, U, v4, v, v, v, true)`, and
//!    `D(a, b) = D(a, b) + S(a, b)` again, a step of its own.
//!
//! After the last pair `D(a, b)` becomes `2 D(a, b)` for each `a >= b`, and `D(b, a)` takes its bits. Nothing reads
//! what a product with `lower` leaves over the diagonal. `D` stands by panels, `v4` rows and `v4` columns.
//!
//! **B3b, the kept orbitals**, `lay_kept`.
//!
//! 1. `A` is `D` as `v` rows of `sv`, `U` starts as the unit matrix, `v` rows of `sv`. `jacobi(A, U, v, sv, 2^-80)`.
//!    The row `p` of `U` is an orbital over the empty ones. `f_p = A(p, p)` are its electrons.
//! 2. The fullest first: for `p` rising the largest `f` from `p` on, the first where two are equal, goes to `p`, and
//!    the rows between move down one place, `U`'s with `f`'s, as `lay_levels` sorts levels.
//! 3. `v'` is `v` where the bar is 0, and else the length of the front whose `f_p > bar`. Electrons left out: `f_p`
//!    for `p` from `v'` to `v - 1`, rising, one after another from 0. Past the limits' empty orbitals, 180, the code
//!    is 11. Where `v'` is 0 the work ends: no amplitudes run, and `e2`, `ecc` and `et` are 0.
//! 4. `W(a, p) = U`'s row `p` at `a`, by panels, `v4` rows, `v'` columns. `E(a, p) = W(a, p) e_a`. `F(p, q)` for `p
//!    >= q`, the sum over `a` of `E(a, p) W(a, q)`, is `product(E, v4, W, v4, v, v', v', true)`; `F(q, p)` takes its
//!    bits.
//! 5. `A` is `F` as `v'` rows of `sk`, `V` the unit matrix, `v'` rows of `sk`. `jacobi(A, V, v', sk, 2^-80)`. The
//!    levels are `A(q, q)`, sorted the lowest first, the first where two are equal, `V`'s rows with them, by the same
//!    stable exchange.
//! 6. `X(p, i) = product(W, v4, C, v4, v, v', n, false)` with `C(a, i)` the empty orbital `a` at the function `i`,
//!    `orb`'s row `nf + o + a`, by panels, `v4` rows. `Y(q, i) = product(V', k4, X, k4, v', v', n, false)` with
//!    `V'(p, q)` the row `q` of `V` at `p`, by panels, `k4` rows. `keep`, `v'` rows of `st`, is `Y` a row an orbital.
//! 7. `levels` is the `o` levels of the filled, `eps`'s own, and then the `v'` sorted ones.
//!
//! **B4, the turned columns**, `lay_columns`. `C2(i, p)` by panels, `n4` rows, is the filled orbital `nf + p` for `p
//! < o` and `keep`'s row `p - o` past them, `m` columns. For each column `k`, rising, with `M` its square by panels
//! as `spread` lays it: `H = product(M, n4, C2, n4, n, n, m, false)`, then `Q = product(H, n4, C2, n4, n, m, m,
//! true)`. `turned` has a row a pair `p >= q`, `np` rows of `nk4`: the number at `(p (p + 1) / 2 + q) nk4 + k` is
//! `Q(p, q)`.
//!
//! **B5, the turned integrals**, `lay_square`. `G` is `np` rows of `sp`, 0 at the start. For blocks of `LINES` rows,
//! 256, from the row `r` to the row `e` before which the block ends: `prod(1, turned from r, turned from 0, e - r
//! rows, e columns, nk terms)` is added to `G` from `(r, 0)`. A partial sum has 128 columns `k`. Then the half over
//! the diagonal takes the half under it. The length of a block moves no bit.
//!
//! **The amplitudes** are `amps(o, v', levels, G, reach, alone)`, `amps4.rs` unchanged, `alone` 1 where the functions
//! are one side's.
//!
//! **What a solve past reach 1 leaves**: `level 2 = level 1 + (ecc - e2)`, `level 3 = level 2 + et`, `e2` second
//! order in the kept orbitals.
//!
//! **The codes** past those of `lim4.rs`. 11 where the reach is past 1 and a solve has over 8 filled orbitals that
//! are not frozen; it stands with the sizes, right after `lay_shells` of each solve of the call, before the first one
//! runs. 11 past 180 kept orbitals. 13 where the amplitudes do not settle in 100 cycles.
//!
//! **The stages**, each whole from its first number, padding with it; one that the last solve did not reach has no
//! bytes. 8 to 11 are `amps4.rs`'s 0 to 3, as S4b has them.
//!
//! - **12**, `D` after its mirror: `v4 v4`. **13**, the electrons `f`, all `v` of them, the fullest first.
//! - **14**, `keep`: `v' st`. **15**, `levels`: `m`. **16**, `turned`: `np nk4`. **17**, `G`: `np sp`.

use crate::amps4::{amps, at, prod, Amps, Pack, Work, COLS, ROWS, RUN};
use crate::exact4::jacobi;
use crate::lim4::spread;
use crate::wide4::{panel, product};

/// The rows of `G` that one product forms.
pub const LINES: usize = 256;
/// The code past a limit.
const PAST: i32 = 11;
/// 2^-80, the least number of a turn.
const M80: f64 = f64::from_bits(0x3af0_0000_0000_0000);

/// What `lim4.rs` hands over after second order.
pub struct Seam<'a> {
    pub n: usize,
    pub nf: usize,
    pub o: usize,
    pub v: usize,
    /// The columns, `nk` rows of `w`; the orbitals; the levels that are not frozen; second order's numbers.
    pub nk: usize,
    pub w: usize,
    pub vec: &'a [f64],
    pub orb: &'a [f64],
    pub eps: &'a [f64],
    pub b: &'a [f64],
}

/// The regions of the head, the kept orbitals, the electrons left out.
#[derive(Default)]
pub struct Nat {
    pub dn: Vec<f64>,
    pub full: Vec<f64>,
    pub keep: Vec<f64>,
    pub levels: Vec<f64>,
    pub turned: Vec<f64>,
    pub g: Vec<f64>,
    pub kept: usize,
    pub lost: f64,
    /// The amplitudes, and whether the last solve ran them.
    pub work: Work,
    pub amped: bool,
    /// `U`, `v` rows of `sv`, the fullest first.
    u: Vec<f64>,
    pack: Pack,
}

fn four(n: usize) -> usize {
    (n + 3) & !3
}

fn even(n: usize) -> usize {
    (n + 1) & !1
}

/// `n` zeros.
fn zeros(n: usize) -> Vec<f64> {
    vec![0.0; n]
}

/// The unit matrix, `n` rows of `st`.
fn unit(n: usize, st: usize) -> Vec<f64> {
    let mut u = zeros(n * st);
    for p in 0..n {
        u[(p * st) + p] = 1.0;
    }
    u
}

/// The diagonal numbers `d` with the rows of `c`, `st` wide, those in front that `first` puts before others. The rows
/// between move down one place, so that equal ones keep their order.
fn sort(d: &mut [f64], c: &mut [f64], st: usize, first: impl Fn(f64, f64) -> bool) {
    let n = d.len();
    for i in 0..n {
        let mut best = i;
        for j in i + 1..n {
            if first(d[j], d[best]) {
                best = j;
            }
        }
        while best > i {
            d.swap(best, best - 1);
            for m in 0..st {
                c.swap((best * st) + m, ((best - 1) * st) + m);
            }
            best -= 1;
        }
    }
}

impl Nat {
    /// A tier's amplitudes: the most filled orbitals, the most empty ones.
    pub fn within(limits: [usize; 2]) -> Nat {
        Nat { work: Work::within(limits), ..Nat::default() }
    }

    /// No stage stands.
    pub fn clear(&mut self) {
        for a in [&mut self.dn, &mut self.full, &mut self.keep, &mut self.levels, &mut self.turned, &mut self.g] {
            a.clear();
        }
        self.kept = 0;
        self.lost = 0.0;
        self.amped = false;
    }

    /// B3 to B5 and the amplitudes. Every empty orbital is kept where `bar` is 0; `most` is the most of them. The code
    /// is `amps`' own, or 11.
    pub fn solve(&mut self, s: &Seam, bar: f64, most: usize, reach: u32, alone: bool) -> Amps {
        self.lay_filled(s);
        if !self.lay_kept(s, bar, most) {
            return Amps { code: PAST, ..Amps::default() };
        }
        if self.kept == 0 {
            return Amps::default();
        }
        self.lay_columns(s);
        self.lay_square(s);
        let r = amps(s.o, self.kept, &self.levels, &self.g, reach, alone, &mut self.work);
        self.amped = true;
        r
    }

    /// Stage 12.
    fn lay_filled(&mut self, s: &Seam) {
        let (o, v, v4, nk4) = (s.o, s.v, four(s.v), four(s.nk));
        let size = nk4 * v4;
        let mut d = zeros(v4 * v4);
        let mut p = zeros(v4 * v4);
        let mut sum = zeros(v4 * v4);
        // t and u, and the two turned
        let [mut t, mut u, mut tt, mut ut] = [(); 4].map(|_| zeros(v4 * v4));
        for i in 0..o {
            for j in 0..=i {
                let (x, y) = (&s.b[i * size..(i + 1) * size], &s.b[j * size..(j + 1) * size]);
                product(x, nk4, y, nk4, s.nk, v, v, false, &mut p);
                let e = s.eps[i] + s.eps[j];
                for a in 0..v {
                    for c in 0..v {
                        let x = p[panel(a, c, v4)] / ((e - s.eps[o + a]) - s.eps[o + c]);
                        t[panel(a, c, v4)] = x;
                        tt[panel(c, a, v4)] = x;
                    }
                }
                for a in 0..v {
                    for c in 0..v {
                        let x = (2.0 * t[panel(a, c, v4)]) - t[panel(c, a, v4)];
                        u[panel(a, c, v4)] = x;
                        ut[panel(c, a, v4)] = x;
                    }
                }
                let turns = if i > j { 2 } else { 1 };
                for (x, y) in [(&tt, &ut), (&t, &u)].into_iter().take(turns) {
                    product(x, v4, y, v4, v, v, v, true, &mut sum);
                    for b in 0..v {
                        for a in b..v {
                            d[panel(a, b, v4)] = d[panel(a, b, v4)] + sum[panel(a, b, v4)];
                        }
                    }
                }
            }
        }
        for b in 0..v {
            for a in b..v {
                let x = 2.0 * d[panel(a, b, v4)];
                d[panel(a, b, v4)] = x;
                d[panel(b, a, v4)] = x;
            }
        }
        self.dn = d;
    }

    /// Stages 13 to 15, the kept orbitals and the electrons left out; false past the limit.
    fn lay_kept(&mut self, s: &Seam, bar: f64, most: usize) -> bool {
        let (n, o, v, v4, st, sv) = (s.n, s.o, s.v, four(s.v), even(s.n), even(s.v));
        let mut a = zeros(v * sv);
        for p in 0..v {
            for q in 0..v {
                a[(p * sv) + q] = self.dn[panel(p, q, v4)];
            }
        }
        self.u = unit(v, sv);
        jacobi(&mut a, &mut self.u, v, sv, M80);
        self.full = (0..v).map(|p| a[(p * sv) + p]).collect();
        sort(&mut self.full, &mut self.u, sv, |x, y| x > y);
        let mut k = 0;
        while (k < v) && ((bar == 0.0) || (self.full[k] > bar)) {
            k += 1;
        }
        self.kept = k;
        self.lost = 0.0;
        for p in k..v {
            self.lost = self.lost + self.full[p];
        }
        if k > most {
            return false;
        }
        if k == 0 {
            return true;
        }
        let (k4, sk) = (four(k), even(k));
        let mut w = zeros(v4 * k4);
        let mut e = zeros(v4 * k4);
        for p in 0..k {
            for a in 0..v {
                let x = self.u[(p * sv) + a];
                w[panel(a, p, v4)] = x;
                e[panel(a, p, v4)] = x * s.eps[o + a];
            }
        }
        let mut f = zeros(k4 * k4);
        product(&e, v4, &w, v4, v, k, k, true, &mut f);
        let mut a = zeros(k * sk);
        for p in 0..k {
            for q in 0..=p {
                let x = f[panel(p, q, k4)];
                a[(p * sk) + q] = x;
                a[(q * sk) + p] = x;
            }
        }
        let mut turn = unit(k, sk);
        jacobi(&mut a, &mut turn, k, sk, M80);
        let mut level: Vec<f64> = (0..k).map(|q| a[(q * sk) + q]).collect();
        sort(&mut level, &mut turn, sk, |x, y| x < y);
        self.levels = [&s.eps[..o], &level[..]].concat();
        // the kept orbitals over the functions
        let mut c = zeros(v4 * four(n));
        for a in 0..v {
            for i in 0..n {
                c[panel(a, i, v4)] = s.orb[(((s.nf + o) + a) * st) + i];
            }
        }
        let mut z = zeros(k4 * k4);
        for q in 0..k {
            for p in 0..k {
                z[panel(p, q, k4)] = turn[(q * sk) + p];
            }
        }
        let mut x = zeros(k4 * four(n));
        product(&w, v4, &c, v4, v, k, n, false, &mut x);
        let mut y = zeros(k4 * four(n));
        product(&z, k4, &x, k4, k, k, n, false, &mut y);
        self.keep = zeros(k * st);
        for q in 0..k {
            for i in 0..n {
                self.keep[(q * st) + i] = y[panel(q, i, k4)];
            }
        }
        true
    }

    /// Stage 16.
    fn lay_columns(&mut self, s: &Seam) {
        let (n, o, st, n4, nk4) = (s.n, s.o, even(s.n), four(s.n), four(s.nk));
        let m = o + self.kept;
        let m4 = four(m);
        let mut c = zeros(n4 * m4);
        for i in 0..n {
            for p in 0..m {
                c[panel(i, p, n4)] =
                    if p < o { s.orb[((s.nf + p) * st) + i] } else { self.keep[((p - o) * st) + i] };
            }
        }
        let mut x = zeros(n4 * n4);
        let mut h = zeros(n4 * m4);
        let mut q = zeros(m4 * m4);
        self.turned = zeros(((m * (m + 1)) / 2) * nk4);
        for k in 0..s.nk {
            spread(&s.vec[k * s.w..(k + 1) * s.w], n, n4, &mut x);
            product(&x, n4, &c, n4, n, n, m, false, &mut h);
            product(&h, n4, &c, n4, n, m, m, true, &mut q);
            let mut to = k;
            for p in 0..m {
                for r in 0..=p {
                    self.turned[to] = q[panel(p, r, m4)];
                    to += nk4;
                }
            }
        }
    }

    /// Stage 17.
    fn lay_square(&mut self, s: &Seam) {
        let (m, nk4) = (s.o + self.kept, four(s.nk));
        let np = (m * (m + 1)) / 2;
        let sp = even(np);
        self.g = zeros(np * sp);
        self.pack = Pack { a: zeros(ROWS * RUN), b: zeros(COLS * RUN) };
        for r in (0..np).step_by(LINES) {
            let e = (r + LINES).min(np);
            let (x, y) = (at(&self.turned, r * nk4, nk4, 1), at(&self.turned, 0, nk4, 1));
            prod(1.0, x, y, e - r, e, s.nk, &mut self.g, r * sp, sp, &mut self.pack);
        }
        // in blocks of 32, for speed alone
        for i0 in (0..np).step_by(32) {
            for j0 in (0..=i0).step_by(32) {
                for i in i0..(i0 + 32).min(np) {
                    for j in j0..(j0 + 32).min(i) {
                        self.g[(j * sp) + i] = self.g[(i * sp) + j];
                    }
                }
            }
        }
    }

    /// The numbers of stage 12 to 17.
    pub fn numbers(&self, k: usize) -> &[f64] {
        match k {
            12 => &self.dn,
            13 => &self.full,
            14 => &self.keep,
            15 => &self.levels,
            16 => &self.turned,
            _ => &self.g,
        }
    }
}

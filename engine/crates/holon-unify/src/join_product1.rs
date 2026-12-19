//! JOIN-PRODUCT-1 (`conformance/unify/JOIN_PRODUCT1_STAKE.md`, frozen at `fd1ac524`/`fef8e96c`): the reader's product
//! `F_y F_susy F_U` at the join. Eq. (97) of Garbrecht, Glowna and Schwaller (arXiv:1303.5498) split into its channel
//! classes (`fe`, `V`, the S term, the collinear term), each carried to the join's content by the stake's rulings.
//! Zero dependencies; `join_rate1` supplies Eq. (97) itself and the paper's running for the gates.
use std::f64::consts::PI;

/// Fit (60): one t-channel fermion exchange at asymptotic-mass parameter `g` (units of `T^2 / 16`).
pub fn fe(g: f64) -> f64 {
    3.72e-3 * g + 8.31e-4 * g * (1.0 / g).ln()
}
/// Eq. (58)'s form of the same exchange, for the band's `d58`.
pub fn fe58(g: f64) -> f64 {
    4.40e-3 * g - 9.33e-4 * g * g.ln()
}
/// The rest of Eq. (97)'s `g1^2` terms after the R exchange: the vertex term (Eq. 80).
pub fn v_term(g1sq: f64) -> f64 {
    4.74e-3 * g1sq + 1.67e-3 * g1sq * (1.0 / g1sq).ln() - fe(2.0 * g1sq)
}
pub fn g_l(g1sq: f64, g2sq: f64) -> f64 {
    0.5 * (3.0 * g2sq + g1sq)
}
/// The decomposed Eq. (97): `1.32e-3 S + fe(G_l) + fe(G_R) + V + 1.7e-3 G_l`, `S = h_t^2`.
pub fn gamma0(g1sq: f64, g2sq: f64, htsq: f64) -> f64 {
    let gl = g_l(g1sq, g2sq);
    1.32e-3 * htsq + fe(gl) + fe(2.0 * g1sq) + v_term(g1sq) + 1.7e-3 * gl
}
/// The unified couplings held flat at `1/alpha_U = inv`: `(g1sq` in the Standard Model's normalisation, `g2sq)`.
pub fn unified(inv: f64) -> (f64, f64) {
    let gu2 = 4.0 * PI / inv;
    (0.6 * gu2, gu2)
}

/// The stake's rulings and the eight alternatives of line B.
#[derive(Clone, Copy, Debug)]
pub struct Rules {
    /// (a) the draft's mirror: `2 Gamma(G_l, G_R)` with no mass doubling, the heavy term undoubled
    pub draft_mirror: bool,
    /// (b) R-MSSM-G off: no doubling of the asymptotic masses (nor of the heavy multiplet's term)
    pub no_mssm_g: bool,
    /// (c) R-CHI's alternative: the supermultiplet's rate over 3
    pub chi3: bool,
    /// (d) SU(5)'s 12 vectors in place of SO(10)'s 33
    pub su5: bool,
    /// (e) the number-density weight `w_n` for the heavy vectors in place of `w_m`
    pub wn_heavy: bool,
    /// (f) R-HC off
    pub hc_off: bool,
    /// the triplets' mass in GeV (R-HC's `8.13e15`; (g) `6.33e15`, (h) `1.61e16`)
    pub m_hc: f64,
}
impl Rules {
    pub fn frozen() -> Rules {
        Rules { draft_mirror: false, no_mssm_g: false, chi3: false, su5: false, wn_heavy: false, hc_off: false, m_hc: 8.13e15 }
    }
}

/// `C2 = T(r) dim(G) / dim(r)` as a reduced rational `(num, den)`.
pub fn casimir(t_num: i64, t_den: i64, dim_g: i64, dim_r: i64) -> (i64, i64) {
    reduce(t_num * dim_g, t_den * dim_r)
}
pub fn reduce(n: i64, d: i64) -> (i64, i64) {
    let mut a = n.abs();
    let mut b = d.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    (n / a, d / a)
}
pub fn rsub(a: (i64, i64), b: (i64, i64)) -> (i64, i64) {
    reduce(a.0 * b.1 - b.0 * a.1, a.1 * b.1)
}
/// `dG = 2 (C2(rep) - C2_SM)` for `L` and `E`: SO(10) `(189/20, 201/20)`, SU(5) `(3, 6)`; `t16` is `T(16)` (2; plant P-CAS 1).
pub fn dg(su5: bool, t16: i64) -> ((i64, i64), (i64, i64)) {
    let sm_l = reduce(3 * 25 + 3 * 5, 100); // 3/4 + (3/5)(1/4) = 75/100 + 15/100 = 9/10
    let sm_e = (3, 5);
    let (cl, ce) = if su5 { (casimir(1, 2, 24, 5), casimir(3, 2, 24, 10)) } else { (casimir(t16, 1, 45, 16), casimir(t16, 1, 45, 16)) };
    let l = rsub(cl, sm_l);
    let e = rsub(ce, sm_e);
    (reduce(2 * l.0, l.1), reduce(2 * e.0, e.1))
}
fn rf(r: (i64, i64)) -> f64 {
    r.0 as f64 / r.1 as f64
}

fn n_b(e: f64) -> f64 {
    1.0 / (e.exp() - 1.0)
}
fn n_f(e: f64) -> f64 {
    1.0 / (e.exp() + 1.0)
}
/// Simpson's rule on `[0, 60]` with `n` intervals (even).
fn simpson(f: impl Fn(f64) -> f64, n: usize) -> f64 {
    let h = 60.0 / n as f64;
    let mut s = f(0.0) + f(60.0);
    for i in 1..n {
        s += if i % 2 == 1 { 4.0 } else { 2.0 } * f(i as f64 * h);
    }
    s * h / 3.0
}
/// The asymptotic-mass moment `int p^2 (n_B(E) + n_F(E)) / E dp`, `x = M / T`; at `p = 0` the integrand is `0` for `x > 0`
/// and its limit `p (n_B + n_F) -> 1` for `x = 0`.
pub fn mom_m(x: f64, n: usize) -> f64 {
    simpson(
        |p| {
            if p == 0.0 {
                if x > 0.0 {
                    0.0
                } else {
                    1.0
                }
            } else {
                let e = (p * p + x * x).sqrt();
                p * p * (n_b(e) + n_f(e)) / e
            }
        },
        n,
    )
}
/// The number density `int p^2 n(E) dp`, Bose (`fermi` false) or the plant's `+ 1` (`fermi` true).
pub fn mom_n(x: f64, n: usize, fermi: bool) -> f64 {
    simpson(
        |p| {
            let e = (p * p + x * x).sqrt();
            if p == 0.0 {
                if x > 0.0 {
                    0.0
                } else if fermi {
                    0.0
                } else {
                    0.0
                }
            } else if fermi {
                p * p * n_f(e)
            } else {
                p * p * n_b(e)
            }
        },
        n,
    )
}
pub const ZETA3: f64 = 1.2020569031595942;
pub fn w_m(x: f64, n: usize) -> f64 {
    mom_m(x, n) / (PI * PI / 4.0)
}
pub fn w_n(x: f64, n: usize) -> f64 {
    mom_n(x, n, false) / (2.0 * ZETA3)
}

/// The rates at the unified couplings `(g1sq, g2sq)` and the third family unified at `y`.
pub struct Rates {
    pub g0: f64,
    pub gy: f64,
    pub g2: f64,
    pub g3: f64,
    /// `Gamma_3`'s `G_l'`, `G_R'` and its collinear total, for the band
    pub gl3: f64,
    pub gr3: f64,
    pub coll3: f64,
    pub d58: f64,
}
/// `w_heavy` is `w_m` or `w_n` at `M_U / T*` as the rules choose; `w_hc` is `w_n` at `M_HC / T*`; `w_scale` multiplies
/// `w_heavy` (1; plant P-W1 reads G-REDUCE with the weight forced).
pub fn rates(g1sq: f64, g2sq: f64, y: f64, r: &Rules, w_heavy: f64, w_hc: f64) -> Rates {
    let y2 = y * y;
    let gu2 = g2sq;
    let gl = g_l(g1sq, g2sq);
    let gr = 2.0 * g1sq;
    let v = v_term(g1sq);
    let g0 = 1.32e-3 * y2 + fe(gl) + fe(gr) + v + 1.7e-3 * gl;
    let gy = 1.32e-3 * y2 + fe(gl + y2) + fe(gr + 2.0 * y2) + v + 1.7e-3 * gl;
    let sd = y2 + y2 / 3.0;
    let (dgl, dgr) = dg(r.su5, 2);
    let (dgl, dgr) = (rf(dgl), rf(dgr));
    let hc = if r.hc_off { 0.0 } else { 3.0 * 1.32e-3 * w_hc * (3.0 * y2) };
    let (g2r, g3r, gl3, gr3, coll3, d58);
    if r.draft_mirror {
        let (a, b) = (gl + y2, gr + 2.0 * y2);
        g2r = 2.0 * (1.32e-3 * sd + fe(a) + fe(b) + v + 1.7e-3 * gl);
        let (a3, b3) = (a + w_heavy * dgl * gu2, b + w_heavy * dgr * gu2);
        g3r = 2.0 * (1.32e-3 * sd + fe(a3) + fe(b3) + v + 1.7e-3 * gl) + 2.0 * hc / 3.0;
        gl3 = a3;
        gr3 = b3;
        coll3 = 2.0 * 1.7e-3 * gl;
        d58 = 2.0 * ((fe58(a3) - fe(a3)) + (fe58(b3) - fe(b3)));
    } else {
        let k = if r.no_mssm_g { 1.0 } else { 2.0 };
        let (a, b) = (k * (gl + y2), k * (gr + 2.0 * y2));
        g2r = 3.0 * 1.32e-3 * sd + 3.0 * fe(a) + fe(b) + 2.0 * v + 2.0 * 1.7e-3 * gl;
        let (a3, b3) = (a + k * w_heavy * dgl * gu2, b + k * w_heavy * dgr * gu2);
        g3r = 3.0 * 1.32e-3 * sd + hc + 3.0 * fe(a3) + fe(b3) + 2.0 * v + 2.0 * 1.7e-3 * gl;
        gl3 = a3;
        gr3 = b3;
        coll3 = 2.0 * 1.7e-3 * gl;
        d58 = 3.0 * (fe58(a3) - fe(a3)) + (fe58(b3) - fe(b3));
    }
    let c = if r.chi3 { 1.0 / 3.0 } else { 1.0 };
    Rates { g0, gy, g2: c * g2r, g3: c * g3r, gl3, gr3, coll3: c * coll3, d58: (c * d58).abs() / (c * g3r) }
}

/// `T* = M_Pl / sqrt(1.66 sqrt(g*) n')`.
pub fn t_star(n: f64) -> f64 {
    1.220890e19 / (1.66 * 228.75f64.sqrt() * n).sqrt()
}

/// Bisection of `f(y) = m(y) y^2 - m_c y_H^2` on `[lo, hi]` to `tol`; `Err(-1)` if the root lies below, `Err(1)` above.
/// `pow` is the closure's power of `y` (2; plant P-CLOSE 1).
pub fn closure(m: impl Fn(f64) -> f64, m_c: f64, y_h: f64, lo: f64, hi: f64, tol: f64, pow: i32) -> Result<f64, i32> {
    let f = |y: f64| m(y) * y.powi(pow) - m_c * y_h * y_h;
    let (mut a, mut b) = (lo, hi);
    let (fa, fb) = (f(a), f(b));
    if fa > 0.0 {
        return Err(-1);
    }
    if fb < 0.0 {
        return Err(1);
    }
    while b - a > tol {
        let c = 0.5 * (a + b);
        if c == a || c == b {
            break;
        }
        if f(c) < 0.0 {
            a = c
        } else {
            b = c
        }
    }
    Ok(0.5 * (a + b))
}

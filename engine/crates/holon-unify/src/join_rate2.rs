//! JOIN-RATE-2 (`conformance/unify/JOIN_RATE2_STAKE.md`, frozen `e6d41eee`): the reader's rate at the join by the
//! integrals of Garbrecht, Glowna and Schwaller (GGS, arXiv:1303.5498) evaluated at the join's coupling with no fit:
//! Eq. (44) with the resummed spectral function (Eqs. 30, 32, 33, 53), Eq. (40) without (41) (Eq. 34), the vertex Eq. (80),
//! and GGS's Eq. (94) estimate of the collinear rate from the LPM equation of Anisimov, Besak and Bödeker
//! (arXiv:1012.3784, Eqs. 35, 39, A.4 to A.15). `T = 1`. Zero dependencies.
use crate::join_product1::{self, Rules};
use crate::join_rate2_store::keep;
use std::f64::consts::PI;

// ------------------------------------------------------------------ special functions
const EULER: f64 = 0.5772156649015329;
const ZETA2: f64 = PI * PI / 6.0;

/// `Li2(x)` for `x <= 1`, and its real part for `x > 1`.
pub fn li2(x: f64) -> f64 {
    if x == 1.0 {
        return ZETA2;
    }
    if x > 1.0 {
        let l = x.ln();
        return 2.0 * ZETA2 - 0.5 * l * l - li2(1.0 / x);
    }
    if x < -1.0 {
        let l = (-x).ln();
        return -ZETA2 - 0.5 * l * l - li2(1.0 / x);
    }
    if x > 0.5 {
        return ZETA2 - x.ln() * (1.0 - x).ln() - li2(1.0 - x);
    }
    // Bernoulli series in u = -ln(1 - x), |u| <= ln 2
    let u = -(-x).ln_1p();
    // B_n / (n + 1)! for n = 0..: 1, -1/4 (n=1), then even n
    const C: [f64; 11] = [
        1.0 / 36.0,                  // B2/3!
        -1.0 / 3600.0,               // B4/5!
        1.0 / 211680.0,              // B6/7!
        -1.0 / 10886400.0,           // B8/9!
        1.0 / 526901760.0,           // B10/11!
        -4.064761645144226e-11,      // B12/13!
        8.921691020456453e-13,       // B14/15!
        -1.9939295860721074e-14,     // B16/17!
        4.5189800296199183e-16,      // B18/19!
        -1.0356517612181247e-17,     // B20/21!
        2.3952186210261867e-19,      // B22/23!
    ];
    let u2 = u * u;
    let mut s = u - 0.25 * u2;
    let mut p = u * u2;
    for c in C.iter() {
        s += c * p;
        p *= u2;
    }
    s
}
/// `ln(1 + e^a)`.
pub fn lpe(a: f64) -> f64 {
    if a > 0.0 {
        a + (-a).exp().ln_1p()
    } else {
        a.exp().ln_1p()
    }
}
/// `ln|1 - e^a|` (`-inf` at `a = 0`).
pub fn lme(a: f64) -> f64 {
    if a < 0.0 {
        (-(a.exp())).ln_1p()
    } else if a > 0.0 {
        a + (-(-a).exp()).ln_1p()
    } else {
        f64::NEG_INFINITY
    }
}
/// GGS Eq. (33a).
pub fn i0(y0: f64, y: f64) -> f64 {
    let th = if y * y > y0 * y0 { 1.0 } else { 0.0 };
    let (ap, am) = (0.5 * (y0 + y), 0.5 * (y0 - y));
    -th * y0 - y + (lpe(ap) - lpe(am)) + (lme(ap) - lme(am))
}
fn f33(x: f64, y0: f64) -> f64 {
    x * (lpe(x) - lme(x - y0)) + li2(-x.exp()) - li2((x - y0).exp())
}
/// GGS Eq. (33b).
pub fn i1(y0: f64, y: f64) -> f64 {
    let th = if y * y > y0 * y0 { 1.0 } else { 0.0 };
    -th * (y0 * y0 - PI * PI) / 2.0 + f33(0.5 * (y0 + y), y0) - f33(0.5 * (y0 - y), y0)
}

/// Faults the plants put in the fermion-exchange integral.
#[derive(Clone, Copy, Debug, Default)]
pub struct FeFault {
    /// P-FE2: `2 N.p / D` in place of `4 N.p / D`
    pub half: bool,
    /// P-I0: `I0 := 0`
    pub no_i0: bool,
    /// P-SH: `Sigma^H := 0`
    pub no_sh: bool,
    /// diagnosis: `Sigma^A` in its HTL form only (`I1 -> (pi^2/2) theta(K^2 - k0^2)`, `I0 -> 0`), fully resummed
    pub htl_only: bool,
    /// diagnosis: GGS's `C-bar`, Eq. (48): `4 [2 (k.p)(Sigma-bar.k) - (Sigma-bar.p) k^2] / k^4` with `I1 - I1~` and `I0`
    pub bar: bool,
}

/// `4 N.p / D` at `(k0, K)`, the exchanged fermion's coupling `g`, `p0 = s p`, `c` the angle (GGS Eqs. 30, 32, 53).
fn fe_kernel(g: f64, k0: f64, kk: f64, s: f64, p: f64, flt: &FeFault) -> f64 {
    let c = (2.0 * k0 * s * p - (k0 * k0 - kk * kk)) / (2.0 * kk * p);
    let i1t = if kk * kk > k0 * k0 { PI * PI / 2.0 } else { 0.0 };
    if flt.bar {
        let a1 = i1(k0, kk) - i1t;
        let a0 = i0(k0, kk);
        let pre = g / (16.0 * PI * kk);
        let sb0 = pre * a1;
        let sbs = pre * (k0 / kk * a1 - (k0 * k0 - kk * kk) / (2.0 * kk) * a0);
        let k2 = k0 * k0 - kk * kk;
        let kp = k0 * s * p - kk * p * c;
        let sbk = sb0 * k0 - sbs * kk;
        let sbp = sb0 * s * p - sbs * p * c;
        return 4.0 * (2.0 * kp * sbk - sbp * k2) / (k2 * k2);
    }
    let a1 = if flt.htl_only { i1t } else { i1(k0, kk) };
    let a0 = if flt.no_i0 || flt.htl_only { 0.0 } else { i0(k0, kk) };
    let pre = g / (16.0 * PI * kk);
    let sa0 = pre * a1;
    let sas = pre * (k0 / kk * a1 - (k0 * k0 - kk * kk) / (2.0 * kk) * a0);
    let (h0, hs) = if flt.no_sh {
        (0.0, 0.0)
    } else {
        let l = ((k0 + kk) / (k0 - kk)).abs().ln();
        (g / (32.0 * kk) * l, g / (32.0 * kk) * (k0 / kk * l - 2.0))
    };
    let (x0, xs) = (k0 - h0, kk - hs);
    let ax = sa0 * x0 - sas * xs;
    let x2 = x0 * x0 - xs * xs;
    let a2 = sa0 * sa0 - sas * sas;
    let n0 = 2.0 * x0 * ax - sa0 * (x2 - a2);
    let ns = 2.0 * xs * ax - sas * (x2 - a2);
    let d = (x2 - a2) * (x2 - a2) + 4.0 * ax * ax;
    let np = n0 * s * p - ns * p * c;
    (if flt.half { 2.0 } else { 4.0 }) * np / d
}

pub fn n_f(x: f64) -> f64 {
    if x > 0.0 {
        let e = (-x).exp();
        e / (1.0 + e)
    } else {
        1.0 / (1.0 + x.exp())
    }
}
pub fn n_b(x: f64) -> f64 {
    1.0 / x.exp_m1()
}
pub fn w6(x: f64) -> f64 {
    let e = (-x.abs()).exp();
    6.0 * e / ((1.0 + e) * (1.0 + e))
}

// ------------------------------------------------------------------ adaptive Gauss-Kronrod (7, 15)
const XGK: [f64; 8] = [
    0.991455371120812639206854697526329,
    0.949107912342758524526189684047851,
    0.864864423359769072789712788640926,
    0.741531185599394439863864773280788,
    0.586087235467691130294144845693013,
    0.405845151377397166906606412076961,
    0.207784955007898467600689403773245,
    0.000000000000000000000000000000000,
];
const WGK: [f64; 8] = [
    0.022935322010529224963732008058970,
    0.063092092629978553290700663189204,
    0.104790010322250183839876322541518,
    0.140653259715525918745189590510238,
    0.169004726639267902826583426598550,
    0.190350578064785409913256402421014,
    0.204432940075298892414161999234649,
    0.209482141084727828012999174891714,
];
const WG: [f64; 4] = [
    0.129484966168869693270611432679082,
    0.279705391489276667901467771423780,
    0.381830050505118944950369775488975,
    0.417959183673469387755102040816327,
];
pub(crate) fn gk15(f: &mut dyn FnMut(f64) -> f64, a: f64, b: f64) -> (f64, f64) {
    let c = 0.5 * (a + b);
    let h = 0.5 * (b - a);
    let fc = f(c);
    let mut rk = fc * WGK[7];
    let mut rg = fc * WG[3];
    for j in 0..7 {
        let x = h * XGK[j];
        let (f1, f2) = (f(c - x), f(c + x));
        rk += WGK[j] * (f1 + f2);
        if j % 2 == 1 {
            rg += WG[j / 2] * (f1 + f2);
        }
    }
    (rk * h, ((rk - rg) * h).abs())
}
/// The depth cap used by `adapt_split` (40 as frozen; the `probe` host lowers it to time the integrals).
pub static DEPTH: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(40);
/// Count of GK15 panels evaluated, for the `probe` host.
pub static PANELS: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
/// Adaptive intervals whose panel budget ran out (amendment 1's self-report).
pub static BUDGET_HITS: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
/// Integrand values set to 0 because they were not finite (amendment 1's self-report).
pub static ZEROED: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
/// LPM starts at the ceiling b = 300 with b |sqrt Q| < 10 (amendment 1's self-report).
pub static CEILING: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
/// The panel budget per adaptive interval and the inner k0 tolerance (4000 and 1e-7 as amendment 1 rules; the probe
/// host's check raises them).
pub static BUDGET: std::sync::atomic::AtomicI64 = std::sync::atomic::AtomicI64::new(4000);
pub static INNER_EREL: std::sync::Mutex<f64> = std::sync::Mutex::new(1e-7);
/// The LPM start's bound on b |sqrt Q| (20 as amendment 1 rules; 40 for the printed self-check).
pub static START_BOUND: std::sync::Mutex<f64> = std::sync::Mutex::new(20.0);
/// Every counter read and reset: `(panels, budget hits, zeroed, ceiling starts)`.
pub fn counters_take() -> (u64, u64, u64, u64) {
    use std::sync::atomic::Ordering::Relaxed;
    (PANELS.swap(0, Relaxed), BUDGET_HITS.swap(0, Relaxed), ZEROED.swap(0, Relaxed), CEILING.swap(0, Relaxed))
}
/// Adaptive GK15 on `[a, b]` to absolute `eabs` or relative `erel`, at most `depth` levels.
pub fn adapt(f: &mut dyn FnMut(f64) -> f64, a: f64, b: f64, eabs: f64, erel: f64, depth: u32) -> f64 {
    let mut budget: i64 = BUDGET.load(std::sync::atomic::Ordering::Relaxed);
    adapt_b(f, a, b, eabs, erel, depth, &mut budget)
}
/// `adapt` with a panel budget shared by the recursion (4000 panels per interval): a subinterval left when the budget is
/// spent keeps its GK15 value.
fn adapt_b(f: &mut dyn FnMut(f64) -> f64, a: f64, b: f64, eabs: f64, erel: f64, depth: u32, budget: &mut i64) -> f64 {
    PANELS.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    *budget -= 1;
    let (r, e) = gk15(f, a, b);
    let done = e <= eabs.max(erel * r.abs());
    if !done && *budget <= 0 {
        BUDGET_HITS.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    }
    if depth == 0 || *budget <= 0 || done || (b - a).abs() < 1e-13 {
        return r;
    }
    let m = 0.5 * (a + b);
    adapt_b(f, a, m, 0.5 * eabs, erel, depth - 1, budget) + adapt_b(f, m, b, 0.5 * eabs, erel, depth - 1, budget)
}
/// `adapt` over `[a, b]` split at the given interior points.
fn adapt_split(f: &mut dyn FnMut(f64) -> f64, a: f64, b: f64, cuts: &[f64], eabs: f64, erel: f64) -> f64 {
    let mut pts = vec![a];
    for &c in cuts {
        if c > a && c < b {
            pts.push(c);
        }
    }
    pts.push(b);
    pts.sort_by(|x, y| x.partial_cmp(y).unwrap());
    let mut s = 0.0;
    for w in pts.windows(2) {
        s += adapt(f, w[0], w[1], eabs / (pts.len() as f64), erel, DEPTH.load(std::sync::atomic::Ordering::Relaxed));
    }
    s
}

/// Tanh-sinh (double-exponential) nodes and weights on `[a, b]` at step `2^-level`, nodes `|t| <= 3.2`. Endpoint
/// singularities of the integrable kinds met here (logarithms at the light cone, `K = p`) are resolved without
/// subdivision.
pub fn tanh_sinh(a: f64, b: f64, level: u32) -> Vec<(f64, f64)> {
    let h = (0.5f64).powi(level as i32);
    let n = (3.2 / h).ceil() as i64;
    let (c, r) = (0.5 * (a + b), 0.5 * (b - a));
    let mut v = Vec::with_capacity((2 * n + 1) as usize);
    for k in -n..=n {
        let t = k as f64 * h;
        let u = 0.5 * PI * t.sinh();
        let x = u.tanh();
        let w = h * 0.5 * PI * t.cosh() / (u.cosh() * u.cosh());
        // distance from the nearer end, kept exact for the endpoint behaviour
        let dx = 1.0 / (u.abs().exp() * u.abs().cosh()); // 1 - |x|
        let xx = if x >= 0.0 { b - r * dx } else { a + r * dx };
        // nodes within 1e-12 of an end are dropped: the integrands' end behaviour is integrable and those nodes carry
        // weights below 1e-11 of the interval, while the kernel's cancellations there leave no finite-precision value
        if xx > a && xx < b && dx >= 1e-12 {
            v.push((xx, r * w));
        }
    }
    let _ = c;
    v
}
/// The order of the outer two integrals (tanh-sinh level) and the threads used: `(level, threads)`.
pub static OUTER: std::sync::Mutex<(u32, usize)> = std::sync::Mutex::new((4, 8));

/// `int_0^30 dp w(p) int_0^40 K dK inner(p, K)`: `p` cut at `0.5, 2, 6`, `K` at `p, 2p, 1, 4`, both by tanh-sinh at `OUTER`'s level. The
/// outer `p` nodes are shared over threads and summed in their own order.
fn outer(inner: &(dyn Fn(f64, f64) -> f64 + Sync)) -> f64 {
    let (level, threads) = *OUTER.lock().unwrap();
    let mut pn: Vec<(f64, f64)> = vec![];
    for w in [0.0, 0.5, 2.0, 6.0, 30.0].windows(2) {
        pn.extend(tanh_sinh(w[0], w[1], level));
    }
    let per = |p: f64| -> f64 {
        let mut cuts = vec![0.0, 40.0, 1.0, 4.0];
        for c in [p, 2.0 * p] {
            if c > 0.0 && c < 40.0 {
                cuts.push(c);
            }
        }
        cuts.sort_by(|x, y| x.partial_cmp(y).unwrap());
        cuts.dedup_by(|x, y| (*x - *y).abs() < 1e-12);
        let mut sum = 0.0;
        for w in cuts.windows(2) {
            for (kk, wk) in tanh_sinh(w[0], w[1], level) {
                sum += wk * kk * inner(p, kk);
            }
        }
        w6(p) * sum
    };
    let chunk = (pn.len() + threads - 1) / threads.max(1);
    let parts: Vec<f64> = std::thread::scope(|sc| {
        let hs: Vec<_> = pn.chunks(chunk.max(1)).map(|ch| sc.spawn(move || ch.iter().map(|&(p, wp)| wp * per(p)).collect::<Vec<f64>>())).collect();
        hs.into_iter().flat_map(|h| h.join().unwrap()).collect()
    });
    parts.iter().sum()
}
/// An integrand's value, `0` (and counted) where it is not finite.
fn finite(v: f64) -> f64 {
    if v.is_finite() {
        v
    } else {
        ZEROED.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        0.0
    }
}
/// `sum_s s / (32 pi^4) int dp w(s p) int K dK int dk0 F(s, p, K, k0)` over the two `k0` intervals with centres
/// `kc(s, p) = s p` (fermion exchange) or `-s p` (Higgs exchange), cuts at `k0 = +-K`; the `k0` integral by adaptive Gauss-Kronrod (relative
/// `1e-7`), the outer two by `outer`.
pub fn nested(centre_sign: f64, f: &(dyn Fn(f64, f64, f64, f64) -> f64 + Sync)) -> f64 {
    let mut tot = 0.0;
    for &s in &[1.0f64, -1.0] {
        let v = outer(&|p, kk| {
            let (lo, kc) = ((kk - p).abs(), centre_sign * s * p);
            let mut inner = |k0: f64| finite(f(s, p, kk, k0));
            let (cs, er) = ([kk, -kk], *INNER_EREL.lock().unwrap());
            adapt_split(&mut inner, kc - kk - p, kc - lo, &cs, 1e-14, er) + adapt_split(&mut inner, kc + lo, kc + kk + p, &cs, 1e-14, er)
        });
        tot += s * v / (32.0 * PI.powi(4));
    }
    tot
}

/// `fe_full(G)`: GGS Eq. (44), the `delta l` part, as the stake's section 1.1 writes it; `timelike` keeps `|k0| > K` only
/// (the part printed beside).
pub fn fe_full(g: f64, flt: &FeFault, timelike: bool) -> f64 {
    let t = [flt.half, flt.no_i0, flt.no_sh, flt.htl_only, flt.bar, timelike].map(|b| b as u8);
    keep(&format!("fe {:016x} {t:?}", g.to_bits()), || [fe_full_now(g, flt, timelike), 0.0])[0]
}
fn fe_full_now(g: f64, flt: &FeFault, timelike: bool) -> f64 {
    let flt = *flt;
    if flt.bar {
        // the diagnosis's linearised form has no spike: amendment 2's rule
        return nested(1.0, &move |s, p, kk, k0| if timelike && k0.abs() <= kk { 0.0 } else { fe_point_flt(g, s, p, kk, k0, &flt) });
    }
    // amendment 4: `k0` in `(-K, p - |K - p|)` below the light cone by the rule above, and the part above the cone by `join_rate2_cone`; the
    // two signs of `s` are one number. The HTL self-energy has no width above the cone, and nothing stands there
    let v = outer(&|p, kk| {
        let below = if timelike { 0.0 } else { adapt_split(&mut |k0| finite(fe_point_flt(g, 1.0, p, kk, k0, &flt)), -kk, p - (kk - p).abs(), &[], 1e-14, *INNER_EREL.lock().unwrap()) };
        below + if flt.htl_only { 0.0 } else { crate::join_rate2_cone::above(g, p, kk, &flt) }
    });
    2.0 * v / (32.0 * PI.powi(4))
}
/// Fit (60) and the semi-analytic (58).
pub fn fe60(g: f64) -> f64 {
    join_product1::fe(g)
}

// ------------------------------------------------------------------ the Higgs exchange (Eqs. 34, 40, 43)
/// Eq. (34)'s two shapes at `(k0, K)`: `(Pi_B, Pi_F)`, each per unit coefficient, `Pi_F` with its minus sign.
pub fn pi_shapes(k0: f64, kk: f64) -> (f64, f64) {
    let k2 = k0 * k0 - kk * kk;
    let pre = k2 / (16.0 * PI * kk);
    if k2 >= 0.0 {
        let (ap, am) = ((k0 + kk) / 2.0, (k0 - kk) / 2.0);
        (pre * (kk - 2.0 * (lme(ap) - lme(am))), -pre * (kk - 2.0 * (lpe(ap) - lpe(am))))
    } else {
        let (ap, am) = ((kk + k0) / 2.0, (kk - k0) / 2.0);
        (pre * (2.0 * k0 - 2.0 * (lme(ap) - lme(am))), -pre * (2.0 * k0 - 2.0 * (lpe(ap) - lpe(am))))
    }
}
/// Eq. (40)/(43): the Higgs-exchange rate for `Pi^A = a_b Pi_B + a_f Pi_F`, with (41) (`full` false) or the full
/// `2 Pi k^2 / (k^4 + Pi^2)` (`full` true).
pub fn gamma_phi(a_b: f64, a_f: f64, full: bool) -> f64 {
    keep(&format!("phi {:016x} {:016x} {}", a_b.to_bits(), a_f.to_bits(), full as u8), || [gamma_phi_now(a_b, a_f, full), 0.0])[0]
}
fn gamma_phi_now(a_b: f64, a_f: f64, full: bool) -> f64 {
    -nested(-1.0, &move |s, p, kk, k0| {
        let q0 = k0 + s * p;
        let sg = if q0 > 0.0 { 1.0 } else { -1.0 };
        let k2 = k0 * k0 - kk * kk;
        let (pb, pf) = pi_shapes(k0, kk);
        let pi = a_b * pb + a_f * pf;
        let x = if full { 2.0 * pi * k2 / (k2 * k2 + pi * pi) } else { 2.0 * pi / k2 };
        // (e^k0 + e^q0) / ((e^k0 - 1)(e^q0 + 1)) = (1 + n_B(k0)) n_F(q0) + n_B(k0) (1 - n_F(q0))
        let st = (1.0 + n_b(k0)) * n_f(q0) + n_b(k0) * (1.0 - n_f(q0));
        sg * x * st
    })
}

// ------------------------------------------------------------------ the collinear rate (ABB)
/// `K0(x) + ln(x/2) + gamma_E`, the bracket of `D(x)`.
pub fn dbracket(x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    if x <= 2.0 {
        let q = x * x / 4.0;
        let l = (x / 2.0).ln() + EULER;
        let (mut term, mut i0m1, mut hs, mut sum) = (1.0, 0.0, 0.0, 0.0);
        for k in 1..60 {
            term *= q / ((k * k) as f64);
            hs += 1.0 / k as f64;
            i0m1 += term;
            sum += term * hs;
            if term < 1e-18 {
                break;
            }
        }
        -l * i0m1 + sum
    } else {
        // K0 by its integral, e^{-x cosh t}, Simpson to t where x (cosh t - 1) > 60
        let tmax = (1.0 + 60.0 / x).acosh();
        let n = 2000;
        let h = tmax / n as f64;
        let mut s = (-x).exp() + (-x * tmax.cosh()).exp();
        for i in 1..n {
            let t = i as f64 * h;
            s += if i % 2 == 1 { 4.0 } else { 2.0 } * (-x * t.cosh()).exp();
        }
        s * h / 3.0 + (x / 2.0).ln() + EULER
    }
}

/// The collinear inputs: asymptotic masses squared, Debye masses squared, the kernel's couplings.
#[derive(Clone, Copy, Debug)]
pub struct Coll {
    pub ml2: f64,
    pub mphi2: f64,
    pub md2: f64,
    pub mdy2: f64,
    pub c2g2: f64,
    pub yg2: f64,
    pub dr: f64,
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}
impl C64 {
    fn add(self, o: C64) -> C64 {
        C64 { re: self.re + o.re, im: self.im + o.im }
    }
    fn sub(self, o: C64) -> C64 {
        C64 { re: self.re - o.re, im: self.im - o.im }
    }
    fn mul(self, o: C64) -> C64 {
        C64 { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
    fn scale(self, a: f64) -> C64 {
        C64 { re: self.re * a, im: self.im * a }
    }
    fn sqrt(self) -> C64 {
        let r = (self.re * self.re + self.im * self.im).sqrt();
        let re = ((r + self.re) / 2.0).max(0.0).sqrt();
        let im = ((r - self.re) / 2.0).max(0.0).sqrt() * if self.im < 0.0 { -1.0 } else { 1.0 };
        C64 { re, im }
    }
    fn abs(self) -> f64 {
        (self.re * self.re + self.im * self.im).sqrt()
    }
}

const T_MIN: f64 = -11.512925464970229; // ln 1e-5
const H_T: f64 = 1e-3;

/// The kernel `K(b)` on the RK4 grid of half steps from `ln 1e-5` to `ln 300`.
pub struct KTable {
    pub vals: Vec<f64>,
}
impl KTable {
    pub fn new(c: &Coll) -> KTable {
        let n = (((300.0f64).ln() - T_MIN) / (0.5 * H_T)).ceil() as usize + 2;
        let mut vals = Vec::with_capacity(n);
        for i in 0..n {
            let b = (T_MIN + 0.5 * H_T * i as f64).exp();
            let k = c.c2g2 * dbracket(c.md2.sqrt() * b) / (2.0 * PI) + c.yg2 * dbracket(c.mdy2.sqrt() * b) / (2.0 * PI);
            vals.push(k);
        }
        KTable { vals }
    }
}

/// `int d^2p/(2 pi)^2 Re p.f` for `(k, p)`: `Im z(1e-5) / (pi beta)`.
pub fn lpm_pf(c: &Coll, kt: &KTable, k: f64, p: f64) -> f64 {
    let beta = k / (2.0 * p * (p - k));
    let m2 = ((k - p) * c.ml2 + p * c.mphi2) / k;
    let q_at = |i2: usize| -> C64 { C64 { re: m2, im: kt.vals[i2] / beta } };
    // start (amendment 1): scanning inward from b = 300, the first grid point where b |sqrt Q| <= 20, so the RK4 step
    // h 2 b |sqrt Q| <= 0.04 stays inside its stability region; at 300 itself if b |sqrt Q| <= 20 there
    let n_steps_max = (((300.0f64).ln() - T_MIN) / H_T).floor() as usize;
    let bound = *START_BOUND.lock().unwrap();
    let mut n0 = n_steps_max;
    if 300.0 * q_at(2 * n0).sqrt().abs() < 10.0 {
        CEILING.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    }
    while n0 > 0 {
        let b = (T_MIN + H_T * n0 as f64).exp();
        if b * q_at(2 * n0).sqrt().abs() <= bound {
            break;
        }
        n0 -= 1;
    }
    let b0 = (T_MIN + H_T * n0 as f64).exp();
    let mut sq = q_at(2 * n0).sqrt();
    if sq.re < 0.0 {
        sq = sq.scale(-1.0);
    }
    let mut z = sq.scale(-1.0 / b0);
    // RK4 inward: dz/dt = Q(b) - b^2 z^2
    let rhs = |i2: usize, z: C64| -> C64 {
        let b = (T_MIN + 0.5 * H_T * i2 as f64).exp();
        q_at(i2).sub(z.mul(z).scale(b * b))
    };
    let mut i = n0;
    while i > 0 {
        let h = -H_T;
        let k1 = rhs(2 * i, z);
        let k2 = rhs(2 * i - 1, z.add(k1.scale(0.5 * h)));
        let k3 = rhs(2 * i - 1, z.add(k2.scale(0.5 * h)));
        let k4 = rhs(2 * i - 2, z.add(k3.scale(h)));
        z = z.add(k1.add(k2.scale(2.0)).add(k3.scale(2.0)).add(k4).scale(h / 6.0));
        i -= 1;
    }
    z.im / (PI * beta)
}

/// Gauss-Legendre nodes and weights on `[-1, 1]`.
pub fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    for i in 0..n {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0, z);
            for j in 2..=n {
                let p2 = ((2 * j - 1) as f64 * z * p1 - (j - 1) as f64 * p0) / j as f64;
                p0 = p1;
                p1 = p2;
            }
            // p1 = P_n, p0 = P_{n-1}
            let dp = n as f64 * (z * p1 - p0) / (z * z - 1.0);
            let dz = p1 / dp;
            z -= dz;
            if dz.abs() < 1e-15 {
                let (mut q0, mut q1) = (1.0, z);
                for j in 2..=n {
                    let q2 = ((2 * j - 1) as f64 * z * q1 - (j - 1) as f64 * q0) / j as f64;
                    q0 = q1;
                    q1 = q2;
                }
                let dq = n as f64 * (z * q1 - q0) / (z * z - 1.0);
                x[i] = z;
                w[i] = 2.0 / ((1.0 - z * z) * dq * dq);
                break;
            }
        }
    }
    if n == 1 {
        x[0] = 0.0;
        w[0] = 2.0;
    }
    (x, w)
}

/// `dGamma_N / d^3k` at `k` (ABB Eq. 39, massless singlet, `h = 1`).
pub fn dgamma_n(c: &Coll, kt: &KTable, k: f64, gl: &(Vec<f64>, Vec<f64>)) -> f64 {
    let seg = |a: f64, b: f64| -> f64 {
        let (h, m) = (0.5 * (b - a), 0.5 * (a + b));
        let mut s = 0.0;
        for (xi, wi) in gl.0.iter().zip(gl.1.iter()) {
            let p = m + h * xi;
            let st = n_f(p) * n_b(k - p) / (k - p);
            s += wi * st * (k / (2.0 * p * p)) * lpm_pf(c, kt, k, p);
        }
        s * h
    };
    let i = seg(-30.0, 0.0) + seg(0.0, k) + seg(k, k + 30.0);
    -(c.dr / ((2.0 * PI).powi(3) * 2.0 * k)) * i / (2.0 * PI)
}
/// `(Gamma_N, Phi)`: the total `int d^3k dGamma/d^3k` and `Phi = int dk k^2 (dGamma/d^3k) w(k) / n_F(k)`, `k` in
/// `[0.02, 25]` by Gauss-Legendre in `ln k`.
pub fn gamma_n_phi(c: &Coll) -> (f64, f64) {
    let Coll { ml2, mphi2, md2, mdy2, c2g2, yg2, dr } = *c;
    let t: Vec<String> = [ml2, mphi2, md2, mdy2, c2g2, yg2, dr].iter().map(|x| format!("{:016x}", x.to_bits())).collect();
    let v = keep(&format!("lpm {}", t.join(" ")), || gamma_n_phi_now(c).into());
    (v[0], v[1])
}
fn gamma_n_phi_now(c: &Coll) -> (f64, f64) {
    let kt = KTable::new(c);
    let glp = gauss_legendre(48);
    let glk = gauss_legendre(48);
    let (la, lb) = ((0.02f64).ln(), (25.0f64).ln());
    let (h, m) = (0.5 * (lb - la), 0.5 * (la + lb));
    let (mut g, mut phi) = (0.0, 0.0);
    for (xi, wi) in glk.0.iter().zip(glk.1.iter()) {
        let k = (m + h * xi).exp();
        let d = dgamma_n(c, &kt, k, &glp);
        let jac = wi * h * k; // dk = k du
        g += jac * 4.0 * PI * k * k * d;
        phi += jac * k * k * d * w6(k) / n_f(k);
    }
    (g, phi)
}

// ------------------------------------------------------------------ assembly (stake section 1)
pub const C_B41: f64 = 7.71e-4;
pub const C_S: f64 = 1.32e-3;
pub const C_VERT: f64 = 7.72e-4;
pub const GAMMA_12_SM: f64 = 9.9e-4;

/// GGS Table 1 at `1e9` GeV: `g1, g2, h_t, lambda`.
pub const TABLE1: (f64, f64, f64, f64) = (0.394, 0.577, 0.600, -0.049);
pub fn coll_sm_table1(dr: f64) -> Coll {
    let (g1, g2, ht, la) = TABLE1;
    let (g1s, g2s) = (g1 * g1, g2 * g2);
    Coll {
        ml2: (3.0 * g2s + g1s) / 16.0,
        mphi2: (3.0 * g2s + g1s + 4.0 * ht * ht + 8.0 * la) / 16.0,
        md2: 11.0 / 6.0 * g2s,
        mdy2: 11.0 / 6.0 * g1s,
        c2g2: 0.75 * g2s,
        yg2: 0.25 * g1s,
        dr,
    }
}

/// The weights and the heavy content at the join, computed once.
pub struct Join {
    pub g1s: f64,
    pub g2s: f64,
    pub gl: f64,
    pub gr: f64,
    pub w_m: f64,
    pub w_n: f64,
    pub w_hc: f64,
    pub phi_sm: f64,
}

pub struct Pieces {
    pub fe_l: f64,
    pub fe_r: f64,
    pub kappa: f64,
    pub coll: f64,
    pub total: f64,
    pub gl_eff: f64,
    pub gr_eff: f64,
}

/// One rate of the stake at `y`: `which` 0 = `Gamma_0`, 1 = `Gamma_y`, 2 = `Gamma_2`, 3 = `Gamma_3`, under `r`
/// (JOIN-PRODUCT-1's rulings and alternatives).
pub fn rate(j: &Join, y: f64, which: u8, r: &Rules) -> Pieces {
    let flt = FeFault::default();
    let y2 = y * y;
    let (g1s, g2s, gl, gr) = (j.g1s, j.g2s, j.gl, j.gr);
    let gu2 = g2s;
    let vert = -C_VERT * gl - 2.0 * C_VERT * g1s;
    if which <= 1 {
        let (ge_l, ge_r) = if which == 0 { (gl, gr) } else { (gl + y2, gr + 2.0 * y2) };
        let fl = fe_full(ge_l, &flt, false);
        let fr = fe_full(ge_r, &flt, false);
        let kappa = gamma_phi(gl, 3.0 * y2, true) / gamma_phi(gl, 3.0 * y2, false);
        let c = Coll { ml2: gl / 8.0, mphi2: (3.0 * g2s + g1s + 4.0 * y2) / 16.0, md2: 11.0 / 6.0 * g2s, mdy2: 11.0 / 6.0 * g1s, c2g2: 0.75 * g2s, yg2: 0.25 * g1s, dr: 2.0 };
        let coll = GAMMA_12_SM * gamma_n_phi(&c).1 / j.phi_sm;
        let total = kappa * C_S * y2 + kappa * C_B41 * gl + fl + fr + vert + coll;
        return Pieces { fe_l: fl, fe_r: fr, kappa, coll, total, gl_eff: ge_l, gr_eff: ge_r };
    }
    let sd = y2 + y2 / 3.0;
    let (dgl, dgr) = if r.su5 { (3.0, 6.0) } else { (189.0 / 20.0, 201.0 / 20.0) };
    let wh = if r.wn_heavy { j.w_n } else { j.w_m };
    let heavy = which == 3;
    let draft = r.draft_mirror;
    let kd = if draft || r.no_mssm_g { 1.0 } else { 2.0 };
    let (mut gle, mut gre) = (kd * (gl + y2), kd * (gr + 2.0 * y2));
    if heavy {
        gle += kd * wh * dgl * gu2;
        gre += kd * wh * dgr * gu2;
    }
    let fl = fe_full(gle, &flt, false);
    let fr = fe_full(gre, &flt, false);
    let kappa = gamma_phi(gl, 4.0 * y2 + gl, true) / gamma_phi(gl, 4.0 * y2 + gl, false);
    let w_hd = if heavy { j.w_m * (36.0 / 5.0) * gu2 / 4.0 } else { 0.0 };
    let (dd, ddy) = if heavy { (4.0 * j.w_m, 80.0 / 9.0 * j.w_m) } else { (0.0, 0.0) };
    let c = Coll {
        ml2: gle / 8.0,
        mphi2: (3.0 * g2s + g1s) / 8.0 + 4.0 * y2 / 6.0 + w_hd,
        md2: (4.5 + dd) * g2s,
        mdy2: (5.5 + ddy) * g1s,
        c2g2: 0.75 * g2s,
        yg2: 0.25 * g1s,
        dr: 2.0,
    };
    let coll = GAMMA_12_SM * gamma_n_phi(&c).1 / j.phi_sm;
    let hc = if heavy && !r.hc_off { 3.0 * C_S * j.w_hc * 3.0 * y2 } else { 0.0 };
    let chan_hd = kappa * C_S * sd + kappa * C_B41 * gl + fl + fr + vert + coll;
    let mut total = if draft {
        // the draft's mirror: twice the H_d channel at undoubled masses; triplets at multiplicity 2
        2.0 * chan_hd + 2.0 * hc / 3.0
    } else {
        let mirror = 2.0 * C_S * sd + C_B41 * gl + 2.0 * fl + vert + coll;
        chan_hd + mirror + hc
    };
    if r.chi3 {
        total /= 3.0;
    }
    Pieces { fe_l: fl, fe_r: fr, kappa, coll, total, gl_eff: gle, gr_eff: gre }
}

/// Brent's method on `f` over `[a, b]` with `f(a) < 0 < f(b)`, to `tol` in `x`.
pub fn brent(f: &mut dyn FnMut(f64) -> f64, mut a: f64, mut b: f64, tol: f64) -> f64 {
    let (mut fa, mut fb) = (f(a), f(b));
    let (mut c, mut fc) = (a, fa);
    let mut d = b - a;
    let mut e = d;
    for _ in 0..200 {
        if fb * fc > 0.0 {
            c = a;
            fc = fa;
            d = b - a;
            e = d;
        }
        if fc.abs() < fb.abs() {
            a = b;
            b = c;
            c = a;
            fa = fb;
            fb = fc;
            fc = fa;
        }
        let tol1 = 2.0 * f64::EPSILON * b.abs() + 0.5 * tol;
        let xm = 0.5 * (c - b);
        if xm.abs() <= tol1 || fb == 0.0 {
            return b;
        }
        if e.abs() >= tol1 && fa.abs() > fb.abs() {
            let s = fb / fa;
            let (mut p, mut q);
            if a == c {
                p = 2.0 * xm * s;
                q = 1.0 - s;
            } else {
                let qq = fa / fc;
                let rr = fb / fc;
                p = s * (2.0 * xm * qq * (qq - rr) - (b - a) * (rr - 1.0));
                q = (qq - 1.0) * (rr - 1.0) * (s - 1.0);
            }
            if p > 0.0 {
                q = -q;
            }
            p = p.abs();
            if 2.0 * p < (3.0 * xm * q - (tol1 * q).abs()).min((e * q).abs()) {
                e = d;
                d = p / q;
            } else {
                d = xm;
                e = d;
            }
        } else {
            d = xm;
            e = d;
        }
        a = b;
        fa = fb;
        b += if d.abs() > tol1 { d } else { tol1 * xm.signum() };
        fb = f(b);
    }
    b
}

/// The integrand of `fe_full` at one point (for the `probe` host's scan).
pub fn fe_point(g: f64, s: f64, p: f64, kk: f64, k0: f64) -> f64 {
    let q0 = k0 - s * p;
    let sg = if q0 > 0.0 { 1.0 } else { -1.0 };
    sg * fe_kernel(g, k0, kk, s, p, &FeFault::default()) * (n_f(k0) + n_b(q0))
}

/// The `k0` integral of `fe_full` at one `(s, p, K)` (for the `probe` host's cost read).
pub fn fe_inner(g: f64, s: f64, p: f64, kk: f64, erel: f64) -> f64 {
    let lo = (kk - p).abs();
    let kc = s * p;
    let mut inner = |k0: f64| -> f64 {
        let v = fe_point(g, s, p, kk, k0);
        if v.is_finite() { v } else { 0.0 }
    };
    let cs = [kk, -kk];
    adapt_split(&mut inner, kc - kk - p, kc - lo, &cs, 1e-14, erel) + adapt_split(&mut inner, kc + lo, kc + kk + p, &cs, 1e-14, erel)
}


/// GGS's semi-analytic `C~` at `p0 = p` (Eqs. 50 and 54), per unit `q`, with `F~(k0, q0) = -w(p) [n_F(k0) + n_B(q0)]`:
/// `(X_>(k*), X_<(k*))`, each the coefficient of `2 pi delta(p^2)`. `X_>` is Eq. (50) by Gauss-Legendre in `cos` and in
/// `ln K` on `[k*, 60]`; `X_<` is Eq. (54) at `G' = G`, `k0 = K cos`, the HTL `Sigma^A` and `Sigma^H` fully resummed.
pub fn semi_ctilde(g: f64, p: f64, kstar: f64) -> (f64, f64) {
    semi_ctilde_n(g, p, kstar, 64)
}
/// `semi_ctilde` with `n` Gauss-Legendre nodes per panel (amendment 2's convergence print: 64 and 128).
pub fn semi_ctilde_n(g: f64, p: f64, kstar: f64, n: usize) -> (f64, f64) {
    let gl = gauss_legendre(n);
    let wp = w6(p);
    let ft = |k0: f64, q0: f64| -> f64 { -wp * (n_f(k0) + n_b(q0)) };
    // X_> : (G / (2^7 pi)) int dc int_{k*} dK / K (k0 - 2p) / (p - k0) F~(k0, k0 - p)
    let (la, lb) = (kstar.ln(), (60.0f64).ln());
    let mut xg = 0.0;
    for (ci, cw) in gl.0.iter().zip(gl.1.iter()) {
        let c = *ci;
        let mut inner = 0.0;
        // two panels in ln K, split at ln p
        let cuts = [la, p.ln().clamp(la, lb), lb];
        for w in cuts.windows(2) {
            if w[1] <= w[0] {
                continue;
            }
            let (h, m) = (0.5 * (w[1] - w[0]), 0.5 * (w[0] + w[1]));
            for (ui, uw) in gl.0.iter().zip(gl.1.iter()) {
                let kk = (m + h * ui).exp();
                let k0 = p - (p * p + kk * kk - 2.0 * p * kk * c).max(0.0).sqrt();
                let v = (k0 - 2.0 * p) / (p - k0) * ft(k0, k0 - p);
                if v.is_finite() {
                    inner += uw * h * v; // dK / K = d ln K
                }
            }
        }
        xg += cw * inner;
    }
    let x_gt = g / (128.0 * PI) * xg;
    // X_< : -F~(0, -p) / ((2 pi)^2 p) int dc int_0^{k*} K^2 dK 2 N.p / D, k0 = K c
    let f0 = ft(0.0, -p);
    let mut xs = 0.0;
    for (ci, cw) in gl.0.iter().zip(gl.1.iter()) {
        let c = *ci;
        let (h, m) = (0.5 * kstar, 0.5 * kstar);
        for (ui, uw) in gl.0.iter().zip(gl.1.iter()) {
            let kk = m + h * ui;
            let k0 = kk * c;
            let flt = FeFault { htl_only: true, ..FeFault::default() };
            // fe_kernel returns 4 N.p / D with the angle from its own kinematics; here the angle is c and p0 = p:
            let v = htl_trace(g, k0, kk, p, c, &flt);
            if v.is_finite() {
                xs += cw * uw * h * kk * kk * v;
            }
        }
    }
    let x_lt = -f0 / ((2.0 * PI).powi(2) * p) * xs;
    (x_gt, x_lt)
}
/// `tr[p-slash S~^A(k)] = 2 N.p / D` with the HTL self-energies, `p0 = p`, angle `c` between `k` and `p`.
fn htl_trace(g: f64, k0: f64, kk: f64, p: f64, c: f64, _f: &FeFault) -> f64 {
    let i1t = if kk * kk > k0 * k0 { PI * PI / 2.0 } else { 0.0 };
    let pre = g / (16.0 * PI * kk);
    let sa0 = pre * i1t;
    let sas = pre * (k0 / kk * i1t);
    let l = ((k0 + kk) / (k0 - kk)).abs().ln();
    let (h0, hs) = (g / (32.0 * kk) * l, g / (32.0 * kk) * (k0 / kk * l - 2.0));
    let (x0, xs) = (k0 - h0, kk - hs);
    let ax = sa0 * x0 - sas * xs;
    let x2 = x0 * x0 - xs * xs;
    let a2 = sa0 * sa0 - sas * sas;
    let n0 = 2.0 * x0 * ax - sa0 * (x2 - a2);
    let ns = 2.0 * xs * ax - sas * (x2 - a2);
    let d = (x2 - a2) * (x2 - a2) + 4.0 * ax * ax;
    2.0 * (n0 * p - ns * p * c) / d
}
/// GGS's semi-analytic `C~` as a rate: `-(1 / (2 pi^2)) int p dp (X_> + X_<)`, `p` on `[pmin, 30]` by Gauss-Legendre in
/// `ln p`; returns `(gamma_>, gamma_<)`.
pub fn semi_gamma(g: f64, kstar: f64, pmin: f64) -> (f64, f64) {
    semi_gamma_n(g, kstar, pmin, 64)
}
pub fn semi_gamma_n(g: f64, kstar: f64, pmin: f64, n: usize) -> (f64, f64) {
    let gl = gauss_legendre(n);
    let (la, lb) = (pmin.ln(), (30.0f64).ln());
    let (h, m) = (0.5 * (lb - la), 0.5 * (la + lb));
    let (mut a, mut b) = (0.0, 0.0);
    for (ui, uw) in gl.0.iter().zip(gl.1.iter()) {
        let p = (m + h * ui).exp();
        let (xg, xl) = semi_ctilde_n(g, p, kstar, n);
        a += uw * h * p * p * xg; // p dp = p^2 d ln p
        b += uw * h * p * p * xl;
    }
    (-a / (2.0 * PI * PI), -b / (2.0 * PI * PI))
}


/// The integrand of `fe_full` under a mode or plant (for the referee's independent quadrature).
pub fn fe_point_flt(g: f64, s: f64, p: f64, kk: f64, k0: f64, flt: &FeFault) -> f64 {
    let q0 = k0 - s * p;
    let sg = if q0 > 0.0 { 1.0 } else { -1.0 };
    sg * fe_kernel(g, k0, kk, s, p, flt) * (n_f(k0) + n_b(q0))
}
/// The integrand of the Higgs exchange, GGS Eq. (43) with (41) (`full` false) or without (for the referee).
pub fn phi_point(a_b: f64, a_f: f64, full: bool, s: f64, p: f64, kk: f64, k0: f64) -> f64 {
    let q0 = k0 + s * p;
    let sg = if q0 > 0.0 { 1.0 } else { -1.0 };
    let k2 = k0 * k0 - kk * kk;
    let (pb, pf) = pi_shapes(k0, kk);
    let pi = a_b * pb + a_f * pf;
    let x = if full { 2.0 * pi * k2 / (k2 * k2 + pi * pi) } else { 2.0 * pi / k2 };
    let st = (1.0 + n_b(k0)) * n_f(q0) + n_b(k0) * (1.0 - n_f(q0));
    sg * x * st
}
/// The HTL quasiparticle energies of the exchanged fermion at `K` (GGS Eq. 53): `(omega_+, omega_-)` with
/// `k0 - Sigma^H0 = +-(K - Sigma^Hs)`, both above `K`; `None` where no root lies in `(K, K + 20)`.
pub fn htl_poles(g: f64, kk: f64) -> (Option<f64>, Option<f64>) {
    let h = |k0: f64| -> (f64, f64) {
        let l = ((k0 + kk) / (k0 - kk)).abs().ln();
        (g / (32.0 * kk) * l, g / (32.0 * kk) * (k0 / kk * l - 2.0))
    };
    let root = |sg: f64| -> Option<f64> {
        let f = |k0: f64| {
            let (h0, hs) = h(k0);
            (k0 - h0) - sg * (kk - hs)
        };
        let (mut a, mut b) = (kk * (1.0 + 1e-14) + 1e-300, kk + 20.0);
        let (fa, fb) = (f(a), f(b));
        if !(fa < 0.0 && fb > 0.0) {
            return None;
        }
        for _ in 0..200 {
            let m = 0.5 * (a + b);
            if f(m) < 0.0 { a = m } else { b = m }
            if b - a < 1e-15 * b {
                break;
            }
        }
        Some(0.5 * (a + b))
    };
    (root(1.0), root(-1.0))
}

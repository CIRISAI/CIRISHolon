//! COSMO-POINT-1 (`conformance/unify/COSMO_POINT1_STAKE.md`, amendment 1): the referee. The frame's background as one point against the
//! survey's 13 distance ratios. Gates and plants first; the read is printed only if every gate is green and every plant is caught.
//! Usage: cosmo_point1 <mean file> <cov file> <host values file>
use holon_unify::lorentz::gauss_legendre;
use std::f64::consts::PI;

const MPL: f64 = 1.220890e28;
const RHOC: f64 = 1.05371e-5 * 1e9 * (1.973269804e-5 * 1.973269804e-5 * 1.973269804e-5);
const T0: f64 = 2.7255 * 8.617333262e-5;
const NH: f64 = 1.026028e61;
const C100: f64 = 2997.92458;
const ZETA3: f64 = 1.2020569031595942;

fn tnu() -> f64 {
    (4.0f64 / 11.0).cbrt() * T0 * (3.044f64 / 3.0).powf(0.25)
}

struct Quad {
    n: (Vec<f64>, Vec<f64>),
}

/// One neutrino species at temperature `t`: `T^4 / pi^2 int_0^60 x^2 sqrt(x^2 + (m/T)^2) / (e^x + 1) dx`; with `rest` the momentum is dropped.
fn rho_nu(q: &Quad, m: f64, t: f64, rest: bool) -> f64 {
    let r = m / t;
    let mut s = 0.0;
    for i in 0..q.n.0.len() {
        let x = 30.0 * (q.n.0[i] + 1.0);
        let e = if rest { r } else { (x * x + r * r).sqrt() };
        s += q.n.1[i] * 30.0 * x * x * e / (x.exp() + 1.0);
    }
    t.powi(4) * s / (PI * PI)
}

#[derive(Clone)]
struct Model {
    ol: f64,
    ocb: f64,
    og: f64,
    masses: Vec<f64>,
    h2: f64,
    w: f64,
    rest0: bool,
    rd: f64,
}

impl Model {
    fn onu(&self, q: &Quad, z: f64) -> f64 {
        self.masses.iter().enumerate().map(|(i, &m)| rho_nu(q, m, tnu() * (1.0 + z), self.rest0 && i == 0)).sum::<f64>() / RHOC
    }
    fn e(&self, q: &Quad, z: f64) -> f64 {
        let a = 1.0 + z;
        ((self.ol * a.powf(3.0 * (1.0 + self.w)) + self.ocb * a.powi(3) + self.og * a.powi(4) + self.onu(q, z)) / self.h2).sqrt()
    }
    /// `int_0^z dz' / E(z')` by Gauss-Legendre of the given order.
    fn chi(&self, q: &Quad, z: f64, order: usize) -> f64 {
        let (x, w) = gauss_legendre(order);
        (0..order).map(|i| w[i] * 0.5 * z / self.e(q, 0.5 * z * (x[i] + 1.0))).sum()
    }
    /// The 13 model values `D / r_d`, with `scale = c / (H0 r_d)`.
    fn values(&self, q: &Quad, bins: &[(f64, u8)], order: usize, scale: f64) -> Vec<f64> {
        bins.iter()
            .map(|&(z, kind)| {
                let (dm, dh) = (self.chi(q, z, order), 1.0 / self.e(q, z));
                scale * match kind {
                    0 => (z * dm * dm * dh).cbrt(),
                    1 => dm,
                    _ => dh,
                }
            })
            .collect()
    }
    fn scale(&self) -> f64 {
        C100 / self.h2.sqrt() / self.rd
    }
}

fn rd_formula(ob: f64, obc: f64, neff: f64, flip: bool) -> f64 {
    147.05 * (ob / 0.02236).powf(-0.13) * (obc / 0.1432).powf(if flip { 0.23 } else { -0.23 }) * (neff / 3.04).powf(-0.1)
}

/// Point F at `omega_b` and a shift of `ln rho_Lambda`; `ratio` is dark to baryon; `massless` gives point Z; `rest0` is plant P-C8.
fn point_f(q: &Quad, ob: f64, dln: f64, ratio: f64, massless: bool, rest0: bool) -> (Model, f64) {
    let m1 = MPL * (3.0 / (8.0 * PI)).powf(0.25) / NH.sqrt() * (dln / 4.0).exp();
    let masses = if massless { vec![0.0; 3] } else { vec![m1, 4.0 * m1, (12.0 + 6.0 * 3f64.sqrt()) * m1] };
    let (oc, og, ol) = (ratio * ob, (PI * PI / 15.0) * T0.powi(4) / RHOC, m1.powi(4) / RHOC);
    let mut m = Model { ol, ocb: ob + oc, og, masses, h2: 1.0, w: -1.0, rest0, rd: rd_formula(ob, ob + oc, 3.044, false) };
    m.h2 = ol + ob + oc + m.onu(q, 0.0) + og;
    (m, m1)
}

/// A flat fixed-dark-energy model at given `omega_b + omega_c`, `h` and one massive neutrino (points P and family G).
fn lcdm(q: &Quad, ocb: f64, h: f64, mnu: f64, w: f64) -> Model {
    let og = (PI * PI / 15.0) * T0.powi(4) / RHOC;
    let mut m = Model { ol: 0.0, ocb, og, masses: vec![mnu, 0.0, 0.0], h2: h * h, w, rest0: false, rd: 1.0 };
    m.ol = h * h - ocb - og - m.onu(q, 0.0);
    m
}

fn invert(a: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut m: Vec<Vec<f64>> = a.iter().enumerate().map(|(i, r)| { let mut v = r.clone(); v.extend((0..n).map(|j| if i == j { 1.0 } else { 0.0 })); v }).collect();
    for c in 0..n {
        let p = (c..n).max_by(|&i, &j| m[i][c].abs().partial_cmp(&m[j][c].abs()).unwrap()).unwrap();
        m.swap(c, p);
        let d = m[c][c];
        for v in m[c].iter_mut() { *v /= d; }
        for r in 0..n {
            if r != c {
                let f = m[r][c];
                if f != 0.0 { for k in 0..2 * n { let t = m[c][k]; m[r][k] -= f * t; } }
            }
        }
    }
    m.into_iter().map(|r| r[n..].to_vec()).collect()
}

fn quad_form(a: &[f64], ci: &[Vec<f64>], b: &[f64]) -> f64 {
    (0..a.len()).map(|i| a[i] * (0..b.len()).map(|j| ci[i][j] * b[j]).sum::<f64>()).sum()
}

/// Family G fitted to `d` with inverse covariance `ci`: returns (chi2 at the minimum, Omega_m, h r_d). `w` is plant P-C2's.
fn fit_g(q: &Quad, bins: &[(f64, u8)], d: &[f64], ci: &[Vec<f64>], w: f64) -> (f64, f64, f64) {
    let h = 0.68;
    let onu_m = rho_nu(q, 0.06, tnu(), false) / RHOC;
    let eval = |om: f64| {
        let f = lcdm(q, om * h * h - onu_m, h, 0.06, w).values(q, bins, 64, C100);
        let (fd, ff) = (quad_form(&f, ci, d), quad_form(&f, ci, &f));
        (quad_form(d, ci, d) - fd * fd / ff, ff / fd)
    };
    let g = (5f64.sqrt() - 1.0) / 2.0;
    let (mut a, mut b) = (0.2, 0.45);
    let (mut x1, mut x2) = (b - g * (b - a), a + g * (b - a));
    let (mut f1, mut f2) = (eval(x1).0, eval(x2).0);
    while b - a > 1e-10 {
        if f1 < f2 { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = eval(x1).0; } else { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = eval(x2).0; }
    }
    let om = 0.5 * (a + b);
    let (c, hrd) = eval(om);
    (c, om, hrd)
}

/// Upper tail of chi-square with `k` degrees of freedom: the regularised incomplete gamma `Q(k/2, x/2)`.
fn chi2_tail(k: f64, x: f64) -> f64 {
    let (a, x) = (k / 2.0, x / 2.0);
    let lg = { // ln Gamma(a), Lanczos
        let c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
        let (mut y, t) = (a, a + 5.5);
        let mut s = 1.000000000190015;
        for cj in c { y += 1.0; s += cj / y; }
        -(t - (a + 0.5) * t.ln()) + (2.5066282746310005 * s / a).ln()
    };
    if x < a + 1.0 {
        let (mut s, mut t, mut n) = (1.0 / a, 1.0 / a, a);
        for _ in 0..500 { n += 1.0; t *= x / n; s += t; if t.abs() < s.abs() * 1e-16 { break; } }
        1.0 - s * (-x + a * x.ln() - lg).exp()
    } else {
        let (mut b, mut c, mut d) = (x + 1.0 - a, 1e300, 0.0);
        d = 1.0 / if b == 0.0 { 1e-300 } else { b }; let _ = d;
        let mut d = 1.0 / b;
        let mut hh = d;
        for i in 1..500 {
            let an = -(i as f64) * (i as f64 - a);
            b += 2.0;
            d = an * d + b; if d.abs() < 1e-300 { d = 1e-300; }
            c = b + an / c; if c.abs() < 1e-300 { c = 1e-300; }
            d = 1.0 / d;
            let del = d * c;
            hh *= del;
            if (del - 1.0).abs() < 1e-16 { break; }
        }
        (-x + a * x.ln() - lg).exp() * hh
    }
}

fn round_sig(x: f64, fig: i32) -> f64 {
    let e = x.abs().log10().floor() as i32;
    let s = 10f64.powi(fig - 1 - e);
    (x * s).round() / s
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let q = Quad { n: gauss_legendre(200) };
    let mut bins = Vec::new();
    let mut d = Vec::new();
    for l in std::fs::read_to_string(&args[1]).unwrap().lines().filter(|l| !l.starts_with('#') && !l.trim().is_empty()) {
        let t: Vec<&str> = l.split_whitespace().collect();
        bins.push((t[0].parse::<f64>().unwrap(), if t[2].starts_with("DV") { 0u8 } else if t[2].starts_with("DM") { 1 } else { 2 }));
        d.push(t[1].parse::<f64>().unwrap());
    }
    let cd: Vec<Vec<f64>> = std::fs::read_to_string(&args[2]).unwrap().lines().filter(|l| !l.trim().is_empty()).map(|l| l.split_whitespace().map(|x| x.parse().unwrap()).collect()).collect();
    let n = d.len();
    assert!(n == 13 && cd.len() == 13 && cd.iter().all(|r| r.len() == 13));
    let cdi = invert(&cd);
    let host: Vec<f64> = std::fs::read_to_string(&args[3]).unwrap().lines().filter(|l| !l.trim().is_empty()).map(|l| l.split_whitespace().nth(2).unwrap().parse().unwrap()).collect();
    let mut red = 0;
    let mut say = |name: &str, text: String, ok: bool| {
        println!("{name}  {text}  {}", if ok { "ok" } else { "RED" });
        if !ok { red += 1; }
    };
    let mut caught = |name: &str, text: String, fails: bool| {
        println!("{name}  {text}  {}", if fails { "caught" } else { "NOT CAUGHT" });
        fails
    };
    let mut plants_ok = true;

    // G-C1 and plants P-C1, P-C2
    let g1 = |dd: &[f64], w: f64| { let (_, om, hrd) = fit_g(&q, &bins, dd, &cdi, w); (om, hrd, (om - 0.2975).abs() <= 0.1 * 0.0086 && (hrd - 101.54).abs() <= 0.1 * 0.73) };
    let (om, hrd, ok) = g1(&d, -1.0);
    say("G-C1 ", format!("family G on D: Omega_m = {:.5}, h r_d = {:.3} Mpc (published 0.2975, 101.54)", om, hrd), ok);
    let mut dsw = d.clone();
    dsw.swap(1, 2);
    let (om, hrd, ok) = g1(&dsw, -1.0);
    plants_ok &= caught("P-C1 ", format!("ratios at z = 0.51 exchanged: Omega_m = {:.5}, h r_d = {:.3}", om, hrd), !ok);
    let (om, hrd, ok) = g1(&d, -0.9);
    plants_ok &= caught("P-C2 ", format!("w = -0.9: Omega_m = {:.5}, h r_d = {:.3}", om, hrd), !ok);

    // point F and its gates
    let (f, m1) = point_f(&q, 0.02232, 0.0, 16.0 / 3.0, false, false);
    let onu0 = f.onu(&q, 0.0);
    let hand = |m: &Model, m1: f64| {
        let o = m.onu(&q, 0.0);
        [(m.h2.sqrt(), 0.673208, 6), (m.ol / m.h2, 0.686579, 6), ((m.ocb + o) / m.h2, 0.313367, 6), (m1 * 1e3, 2.240357, 7), (o, 0.0006607, 4)]
    };
    let hv = hand(&f, m1);
    say("G-C6 ", format!("point F: h = {:.6}, share = {:.6}, Omega_m = {:.6}, m1 = {:.6} meV, omega_nu = {:.7}", hv[0].0, hv[1].0, hv[2].0, hv[3].0, hv[4].0), hv.iter().all(|&(v, r, fig)| round_sig(v, fig) == r));
    let (f7, m17) = point_f(&q, 0.02232, 0.0, 5.364, false, false);
    let hv7 = hand(&f7, m17);
    plants_ok &= caught("P-C7 ", format!("omega_c = 5.364 omega_b: h = {:.6}", hv7[0].0), !hv7.iter().all(|&(v, r, fig)| round_sig(v, fig) == r));

    let mf = f.values(&q, &bins, 128, f.scale());
    let rel = |a: &[f64], b: &[f64]| a.iter().zip(b).map(|(x, y)| ((x - y) / y).abs()).fold(0.0, f64::max);
    let r64 = rel(&f.values(&q, &bins, 64, f.scale()), &mf);
    say("G-C2 ", format!("orders 64 and 128: largest relative difference {:.2e}", r64), r64 <= 1e-8);
    let r4 = rel(&f.values(&q, &bins, 4, f.scale()), &mf);
    plants_ok &= caught("P-C3 ", format!("order 4 against 128: {:.2e}", r4), r4 > 1e-8);
    let rh = rel(&host, &mf);
    say("G-C3 ", format!("host and referee: largest relative difference {:.2e}", rh), rh <= 1e-10);
    let (z0, _) = point_f(&q, 0.02232, 0.0, 16.0 / 3.0, true, false);
    let mz = z0.values(&q, &bins, 128, z0.scale());
    plants_ok &= caught("P-C4 ", format!("referee's neutrinos massless against the host: {:.2e}", rel(&host, &mz)), rel(&host, &mz) > 1e-10);

    let t = tnu();
    let ga = (rho_nu(&q, 1.0, t, false) / (3.0 * ZETA3 * t.powi(3) / (2.0 * PI * PI)) - 1.0).abs();
    let gb = (f.masses.iter().map(|&m| rho_nu(&q, m, t * 1.0001e4, false)).sum::<f64>() / (3.0 * rho_nu(&q, 0.0, t * 1.0001e4, false)) - 1.0).abs();
    let sum: f64 = f.masses.iter().sum();
    let gc = onu0 / (sum / 93.14);
    say("G-C4 ", format!("(a) {:.2e}  (b) {:.2e}  (c) omega_nu over sum / 93.14 eV = {:.5}", ga, gb, gc), ga <= 1e-5 && gb <= 1e-4 && (gc - 1.00269).abs() <= 1e-4);
    let (f8, _) = point_f(&q, 0.02232, 0.0, 16.0 / 3.0, false, true);
    let gc8 = f8.onu(&q, 0.0) / (sum / 93.14);
    plants_ok &= caught("P-C8 ", format!("lightest neutrino's momentum dropped: (c) = {:.5}", gc8), (gc8 - 1.00269).abs() > 1e-4);

    let c5 = |flip: bool| (rd_formula(0.02236, 0.1432, 3.04, flip) - 147.05).abs() <= 1e-10 && (rd_formula(0.02236, 0.13, 3.04, flip) - 147.05 * (0.13f64 / 0.1432).powf(-0.23)).abs() <= 1e-10;
    say("G-C5a", format!("the formula at its reference: {:.10}", rd_formula(0.02236, 0.1432, 3.04, false)), c5(false));
    plants_ok &= caught("P-C5 ", format!("exponent of omega_bc with the opposite sign: {:.4} at omega_bc = 0.13", rd_formula(0.02236, 0.13, 3.04, true)), !c5(true));
    let rdp = rd_formula(0.02237, 0.02237 + 0.1200, 3.044, false);
    say("G-C5b", format!("the formula at point P: {:.3} Mpc against 147.09", rdp), (rdp / 147.09 - 1.0).abs() <= 1e-3);

    let (_, omg, hrdg) = fit_g(&q, &bins, &mf, &cdi, -1.0);
    let gfit = lcdm(&q, omg * 0.68 * 0.68 - rho_nu(&q, 0.06, t, false) / RHOC, 0.68, 0.06, -1.0).values(&q, &bins, 64, C100 / hrdg);
    let r7 = rel(&gfit, &mf);
    say("G-C7 ", format!("point F on family G's surface (Omega_m = {:.5}, h r_d = {:.3}): largest relative difference {:.2e}", omg, hrdg, r7), r7 <= 1e-4);

    // plant P-C6 on C_D
    let diff = |a: &[f64], b: &[f64]| -> Vec<f64> { a.iter().zip(b).map(|(x, y)| x - y).collect() };
    let c0 = { let r = diff(&mf, &mf); quad_form(&r, &cdi, &r) };
    let mut m6 = mf.clone();
    m6[11] += cd[11][11].sqrt();
    let r6 = diff(&m6, &mf);
    let (c6, want) = (quad_form(&r6, &cdi, &r6), 1.0 / (1.0 - cd[11][12] * cd[11][12] / (cd[11][11] * cd[12][12])));
    plants_ok &= caught("P-C6 ", format!("data equal to the model: chi2 = {:.1e}; one error on the Lyman-alpha bin's first entry: {:.8} against {:.8}", c0, c6, want), c0 == 0.0 && (c6 - want).abs() <= 1e-8);

    if red > 0 || !plants_ok {
        println!("OUTCOME 1: NOT READ");
        std::process::exit(1);
    }
    println!("ALL GATES GREEN, ALL PLANTS CAUGHT");

    // the graded covariance
    let der = |ob_step: f64, dln: f64| {
        let (a, _) = point_f(&q, 0.02232 + ob_step, dln, 16.0 / 3.0, false, false);
        let (b, _) = point_f(&q, 0.02232 - ob_step, -dln, 16.0 / 3.0, false, false);
        let (va, vb) = (a.values(&q, &bins, 128, a.scale()), b.values(&q, &bins, 128, b.scale()));
        let stp = 2.0 * if ob_step != 0.0 { ob_step } else { dln };
        va.iter().zip(&vb).map(|(x, y)| (x - y) / stp).collect::<Vec<f64>>()
    };
    let (j1, j2) = (der(1e-5, 0.0), der(0.0, 1e-3));
    let (s1, s2, srd) = (0.00015f64.powi(2), 0.0267f64.powi(2), 1e-3f64.powi(2));
    let c: Vec<Vec<f64>> = (0..n).map(|i| (0..n).map(|k| cd[i][k] + s1 * j1[i] * j1[k] + s2 * j2[i] * j2[k] + srd * mf[i] * mf[k]).collect()).collect();
    let ci = invert(&c);
    let res = diff(&d, &mf);
    let (chi_f, chi_f_d) = (quad_form(&res, &ci, &res), quad_form(&res, &cdi, &res));
    let (chi_g, omc, hrdc) = fit_g(&q, &bins, &d, &ci, -1.0);
    let (chi_g_d, _, _) = fit_g(&q, &bins, &d, &cdi, -1.0);
    let (dchi, dchi_d) = (chi_f - chi_g, chi_f_d - chi_g_d);
    let p = (-dchi / 2.0).exp();
    println!("READ   point F on the graded covariance: chi2_F = {:.3}; family G's minimum {:.3} (Omega_m = {:.4}, h r_d = {:.2})", chi_f, chi_g, omc, hrdc);
    println!("READ   Dchi2_F = {:.3} on 2 degrees of freedom, p_F = {:.6}", dchi, p);
    println!("       not graded: chi2_F on 13 degrees of freedom, p = {:.5}; with the survey's covariance alone chi2_F = {:.3}, Dchi2 = {:.3}, p = {:.3e}", chi2_tail(13.0, chi_f), chi_f_d, dchi_d, (-dchi_d / 2.0).exp());
    let rz = diff(&d, &mz);
    let pm = lcdm(&q, 0.02237 + 0.1200, 0.6736, 0.06, -1.0);
    let rp = diff(&d, &pm.values(&q, &bins, 128, C100 / 0.6736 / rd_formula(0.02237, 0.14237, 3.044, false)));
    println!("       not graded: chi2_Z = {:.3} (massless neutrinos), chi2_P = {:.3} (the CMB's 2018 point), on the graded covariance; with the survey's alone {:.3} and {:.3}",
        quad_form(&rz, &ci, &rz), quad_form(&rp, &ci, &rp), quad_form(&rz, &cdi, &rz), quad_form(&rp, &cdi, &rp));
    println!("       the 13 pulls at point F, (data - model) / the survey's error:");
    for i in 0..n {
        println!("         z = {:.3}  {}  data {:.4}  model {:.4}  pull {:+.2}", bins[i].0, ["D_V/r_d", "D_M/r_d", "D_H/r_d"][bins[i].1 as usize], d[i], mf[i], res[i] / cd[i][i].sqrt());
    }
    let outcome = if p >= 0.0455003 { "2: FITS" } else if p >= 0.0026998 { "3: TENSION" } else if p >= 5.733e-7 { "4: AGAINST" } else { "5: EXCLUDED" };
    println!("OUTCOME {outcome}");
}

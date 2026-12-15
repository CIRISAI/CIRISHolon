//! PARTNER-SPEED-1 line E, the gates on the referee `holon_kernel_ref::ps` (stake b7dc0d4c): G-T2, G-S2, G-LOCAL, G-IR,
//! each with its plant(s). F3 carrier, `lambda = 1`.
//! usage: cargo run --release -p holon-kernel-ref --example ps_gates
use holon_kernel_ref::ps::*;
use holon_unify::lorentz::{gauss_legendre, C};

fn draw(seed: &mut u64) -> f64 { *seed ^= *seed << 13; *seed ^= *seed >> 7; *seed ^= *seed << 17; (*seed >> 11) as f64 / 9007199254740992.0 }
fn dirn(seed: &mut u64) -> [f64; 3] {
    loop { let v = [2.0 * draw(seed) - 1.0, 2.0 * draw(seed) - 1.0, 2.0 * draw(seed) - 1.0]; let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt(); if n > 0.1 && n < 1.0 { return [v[0] / n, v[1] / n, v[2] / n]; } }
}

fn g_t2(plants: u32) -> f64 {
    let ps = Ps::new(1.0, 3, plants);
    let mut seed = 0x7A2_2026u64;
    let mut worst = 0.0f64;
    for _ in 0..1000 {
        let n = dirn(&mut seed);
        let r = 0.05 + 1.0 * draw(&mut seed);
        let l = [r * n[0], r * n[1], r * n[2]];
        let s = ps.sigma(1.0, [0.0; 3], l);
        let tr = (s.m[0][0] + s.m[1][1] + s.m[2][2] + s.m[3][3]) * C::new(0.25, 0.0);
        let om = ps.phase([-l[0], -l[1], -l[2]]) / 3.0;
        let bar = 1e-13 * f64::max(1.0, 1.0 / om.sin());
        worst = worst.max(((tr.re * tr.re + tr.im * tr.im).sqrt()) / bar);
    }
    worst
}

fn g_s2(z1: bool) -> f64 {
    let ps = Ps::new(1.0, 3, if z1 { P_Z1 } else { 0 });
    let mut seed = 0x52_2026u64;
    let mut worst = 0.0f64;
    for _ in 0..1000 {
        let n = dirn(&mut seed);
        let r = 0.05 + 1.0 * draw(&mut seed);
        let wf = ps.photon([r * n[0], r * n[1], r * n[2]]);
        let z = if z1 { 1.0 } else { (0.5 * wf).cos() };
        let lhs = z / (2.0 * wf.sin());
        let rhs = 1.0 / (4.0 * (0.5 * wf).sin());
        worst = worst.max((lhs - rhs).abs() / rhs.abs());
    }
    worst
}

/// G-LOCAL and G-IR at the origin: A r^3 against -1/4, v_j r^3 against -(1/4)(1 - 3 n_j^2), the angular mean of v_j r^3.
fn origin(plants: u32, r: f64) -> (f64, f64, f64) {
    let ps = Ps::new(1.0, 3, plants);
    let mut seed = 0x0_2026u64;
    let (mut wa, mut wv) = (0.0f64, 0.0f64);
    let mut mean = [0.0f64; 3];
    let nd = 200;
    for _ in 0..nd {
        let n = dirn(&mut seed);
        let l = [r * n[0], r * n[1], r * n[2]];
        let pt = ps.point(l);
        let r3 = r * r * r;
        wa = wa.max((pt.v[7] * r3 + 0.25).abs() / 0.25);
        for j in 0..3 {
            let want = -0.25 * (1.0 - 3.0 * n[j] * n[j]);
            wv = wv.max((pt.v[j] * r3 - want).abs() / 0.25);
            mean[j] += pt.v[j] * r3 / nd as f64;
        }
    }
    (wa, wv, mean.iter().fold(0.0f64, |a, &x| a.max(x.abs())) / 0.25)
}

/// G-IR (ii) by an exact spherical rule (amendment 2): Gauss-Legendre in cos(theta) with `n` nodes, the trapezoid in phi
/// with `2n` points; the largest |mean of v_j r^3| over j, in units of 1/4.
fn exact_mean(plants: u32, r: f64, n: usize) -> f64 {
    let ps = Ps::new(1.0, 3, plants);
    let (x, w) = gauss_legendre(n);
    let m = 2 * n;
    let mut mean = [0.0f64; 3];
    for i in 0..n {
        let ct = x[i];
        let st = (1.0 - ct * ct).sqrt();
        for k in 0..m {
            let ph = 2.0 * std::f64::consts::PI * (k as f64 + 0.5) / m as f64;
            let l = [r * st * ph.cos(), r * st * ph.sin(), r * ct];
            let pt = ps.point(l);
            for j in 0..3 { mean[j] += w[i] * (1.0 / m as f64) * 0.5 * pt.v[j] * r * r * r; }
        }
    }
    mean.iter().fold(0.0f64, |a, &v| a.max(v.abs())) / 0.25
}

fn main() {
    println!("PARTNER-SPEED-1 line E gates on the referee (F3, lambda = 1)");
    let t = g_t2(0);
    let tp = g_t2(P_CONTACT);
    println!("G-T2: worst |tr Sigma|/4 at (1, 0) in units of its bar {t:.3e}: {}; P-CONTACT {tp:.3e}: convicts {}", if t <= 1.0 { "GREEN" } else { "RED" }, tp > 1.0);
    let s = g_s2(false);
    let sp = g_s2(true);
    println!("G-S2: worst relative {s:.3e}: {}; P-S2 (Z = 1) {sp:.3e}: convicts {}", if s <= 1e-13 { "GREEN" } else { "RED" }, sp > 1e-13);
    for &r in &[1e-2, 3e-3, 1e-3] {
        let (wa, wv, mn) = origin(0, r);
        println!("origin r = {r:e}: A r^3 against -1/4 worst {wa:.3e}; v_j r^3 against the turned quadrupole worst {wv:.3e}; angular mean of v_j r^3 {mn:.3e} (units of 1/4)");
    }
    let (wa, wv, mn) = origin(0, 1e-3);
    println!("G-LOCAL (r = 1e-3): A {wa:.3e}, v {wv:.3e} against 3e-4: {}", if wa <= 3e-4 && wv <= 3e-4 { "GREEN" } else { "RED" });
    let _ = mn;
    let e8 = exact_mean(0, 1e-3, 8);
    let e12 = exact_mean(0, 1e-3, 12);
    println!("G-IR (r = 1e-3): (i) A {wa:.3e} against 1e-3: {}; (ii) exact mean (degree 15) {e8:.3e}, degree 23 {e12:.3e}, rule error {:.3e} against 1e-4: {}; against the bar 1e-3: {}",
        if wa <= 1e-3 { "GREEN" } else { "RED" }, (e8 - e12).abs(), if (e8 - e12).abs() <= 1e-4 { "ok" } else { "NOT RESOLVED" }, if e8 <= 1e-3 && (e8 - e12).abs() <= 1e-4 { "GREEN" } else { "RED" });
    for (name, pl) in [("P-LOCAL (gauge routing)", P_LOCAL), ("P-LOCAL9 (selectron in beats)", P_LOCAL9), ("P-IR(i) (selectron sign)", P_SEL), ("P-IR(ii) (eps dropped)", P_EPS)] {
        let (wa, wv, _) = origin(pl, 1e-3);
        let em = exact_mean(pl, 1e-3, 8);
        println!("  {name}: A {wa:.3e}, v {wv:.3e}, exact mean {em:.3e}");
    }
    // G-SPLIT (amendment 3): the split arm against lorentz2::sigma_y pointwise
    let split = |c2: f64| -> f64 {
        use holon_unify::lorentz::Closing;
        use holon_unify::lorentz2::{sigma_y, YOpts};
        let mut seed = 0x5917_2026u64;
        let mut worst = 0.0f64;
        for _ in 0..1000 {
            let z = 0.9 + 0.2 * draw(&mut seed);
            let p = [0.4 * draw(&mut seed) - 0.2, 0.4 * draw(&mut seed) - 0.2, 0.4 * draw(&mut seed) - 0.2];
            let l = [6.0 * draw(&mut seed) - 3.0, 6.0 * draw(&mut seed) - 3.0, 6.0 * draw(&mut seed) - 3.0];
            let a = split_sigma(z, p, l, c2);
            let b = sigma_y(z, p, l, Closing::Inside, &YOpts::default());
            let mut sc = 0.0f64;
            let mut d = 0.0f64;
            for i in 0..2 { for j in 0..2 {
                sc = sc.max((b.m[i][j].re * b.m[i][j].re + b.m[i][j].im * b.m[i][j].im).sqrt());
                let (dr, di) = (a.m[i][j].re - b.m[i][j].re, a.m[i][j].im - b.m[i][j].im);
                d = d.max((dr * dr + di * di).sqrt());
            } }
            if sc > 0.0 { worst = worst.max(d / sc); }
        }
        worst
    };
    let sp = split(2.0);
    let spp = split(1.0);
    println!("G-SPLIT (pointwise, 1000 points): worst relative {sp:.3e} against 1e-12: {}; P-SPLIT (coupling without sqrt 2) {spp:.3e}: convicts {}", if sp <= 1e-12 { "GREEN" } else { "RED" }, spp > 1e-12);
    // the kernel's cube root against the library's on z in [0.9, 1.1]
    let mut cw = 0.0f64;
    for i in 0..=10000 { let z = 0.9 + 0.2 * (i as f64) / 10000.0; let r = holon_kernel_ref::ps::cbrt_k(z); cw = cw.max(((r - z.cbrt()) / z.cbrt()).abs()); }
    println!("cbrt_k against f64::cbrt on [0.9, 1.1]: worst relative {cw:.3e}");
    println!("DONE");
}

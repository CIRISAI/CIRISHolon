//! JOIN-UNCERT-1: J1's ratio `r = N_pred / N_meas` with the recorded input uncertainty drawn.
//! Stake `conformance/omega/JOIN_UNCERT1_STAKE.md`. `cargo run --release -p holon-closure --example join_uncert1`.
//! Std only. SplitMix64 seed 2026120201, Box-Muller, 100000 draws.

use holon_closure::frame::{joining_constant, Universe};

/// `HUBBLE_COEFF` of `engine/crates/holon-closure/src/frame.rs` (private there).
const HUBBLE_COEFF: f64 = 1.66;
const G_STAR: f64 = 228.75;
const V_GEV: f64 = 174.0;
/// The primary row's frame count per Hubble time (`conformance/omega/FRAME_JOIN1_RUN.txt`, root 0, tan beta 50).
const N0: f64 = 1.68561e4;
const Y0: f64 = 0.535;
const D0: f64 = 8.92e-3;
const ETA0: f64 = 6.1e-10;
const C0: f64 = 4.83e-3;
const P: f64 = 0.85;
/// PLACEHOLDER sigma_y = sigma_d = 15 % (a bracket from FRAME_JOIN1_STAKE.md, not a measurement).
const SIG_Y: f64 = 0.15;
const SIG_D: f64 = 0.15;
/// conformance/sources/SOURCES1.md, Planck 2018: H0 = 67.36 +- 0.54, Omega_Lambda = 0.6847 +- 0.0073 (relative). r goes as H0 Omega_Lambda^(1/2)
/// because N_meas = c / (H0 l_P sqrt(Omega_Lambda)) in frame.rs `horizon_cells` and `final_horizon_cells`.
const SIG_H0: f64 = 0.54 / 67.36;
const SIG_OL: f64 = 0.0073 / 0.6847;
/// The nonlinear paper fraction (third-order cumulants of ln(1 + 0.15 z)); 0.524 is the linear normal figure, printed and not staked.
const FRAC_NONLINEAR: f64 = 0.505;
/// Planck 6.12+-0.04 (`conformance/baryo/t5/RESULTS.md`), as a fraction.
const SIG_ETA: f64 = 0.04 / 6.12;
const SEED: u64 = 2026120201;
const DRAWS: usize = 100_000;

struct Rng {
    s: u64,
    spare: Option<f64>,
}
impl Rng {
    fn next_u64(&mut self) -> u64 {
        self.s = self.s.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.s;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    /// Box-Muller: the cosine value is returned first and the sine value is kept as the spare, carried across draws.
    /// A uniform in (0, 1].
    fn uniform(&mut self) -> f64 {
        (((self.next_u64() >> 11) + 1) as f64) / 9007199254740992.0
    }
    fn normal(&mut self) -> f64 {
        if let Some(z) = self.spare.take() {
            return z;
        }
        let u1 = self.uniform();
        let u2 = self.uniform();
        let rad = (-2.0 * u1.ln()).sqrt();
        let ang = 2.0 * std::f64::consts::PI * u2;
        self.spare = Some(rad * ang.sin());
        rad * ang.cos()
    }
}

fn verdict(ok: bool) -> &'static str {
    if ok {
        "holds"
    } else {
        "FAILS"
    }
}

/// Exponents of the feedback with the self-consistency sign `s` in `1 - s p/2` (the staked model has `s = +1`; the plant has `s = -1`).
fn exps(s: f64) -> (f64, f64) {
    let b = 1.0 / (1.0 - s * P / 2.0);
    (P * b, b)
}

/// The linear width of `ln r` from the exponents `(a, b)`.
fn linear_width(a: f64, b: f64, sy: f64, sd: f64) -> f64 {
    ((2.0 * a * sy).powi(2) + (b * sd).powi(2) + (b * SIG_ETA).powi(2) + SIG_H0.powi(2) + (0.5 * SIG_OL).powi(2)).sqrt()
}

/// The sorted sample of `r` for placeholder widths `sy`, `sd` (same seed every call); the second value is the discard count.
fn sample(r0: f64, a: f64, b: f64, sy: f64, sd: f64) -> (Vec<f64>, usize) {
    let mut rng = Rng { s: SEED, spare: None };
    let mut rs: Vec<f64> = Vec::with_capacity(DRAWS);
    let mut discarded = 0usize;
    for _ in 0..DRAWS {
        let zy = rng.normal();
        let zd = rng.normal();
        let ze = rng.normal();
        let zh = rng.normal();
        let zo = rng.normal();
        let y = 1.0 + sy * zy;
        let d = 1.0 + sd * zd;
        let eta = 1.0 + SIG_ETA * ze;
        let h = 1.0 + SIG_H0 * zh;
        let o = 1.0 + SIG_OL * zo;
        if !(y > 0.0 && d > 0.0 && eta > 0.0 && h > 0.0 && o > 0.0) {
            discarded += 1;
            continue;
        }
        rs.push(r0 * y.powf(-2.0 * a) * d.powf(-b) * eta.powf(b) * h * o.sqrt());
    }
    rs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    (rs, discarded)
}

fn phi(x: f64) -> f64 {
    // Normal CDF by the Abramowitz-Stegun 7.1.26 erf approximation (error below 1.5e-7).
    let t = x / std::f64::consts::SQRT_2;
    let sign = if t < 0.0 { -1.0 } else { 1.0 };
    let t = t.abs();
    let k = 1.0 / (1.0 + 0.3275911 * t);
    let poly = ((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592;
    let erf = 1.0 - poly * k * (-t * t).exp();
    0.5 * (1.0 + sign * erf)
}

/// The fraction in `[1/2, 2]` that a normal in `ln r` with median `r0` and width `sigma` gives.
fn normal_fraction(r0: f64, sigma: f64) -> f64 {
    let up = (2.0f64.ln() - r0.ln()) / sigma;
    let lo = (r0.ln() - 0.5f64.ln()) / sigma;
    phi(up) - phi(-lo)
}

/// `ln r` from the numerical fixed point `n = (d/eta) a0 (c y^2 sqrt(n/h))^p`, by bisection in `ln n`.
fn ln_r_numeric(kj: f64, n_meas: f64, h: f64, a0: f64, y: f64, d: f64, eta: f64, c: f64) -> f64 {
    let g = |x: f64| {
        let kappa = c * y * y * ((x - h.ln()) * 0.5).exp();
        x - ((d / eta).ln() + a0.ln() + P * kappa.ln())
    };
    let (mut lo, mut hi) = (0.0f64, 30.0f64);
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if g(mid) < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let n = (0.5 * (lo + hi)).exp();
    (kj / (n * n_meas)).ln()
}

fn main() {
    let kj = joining_constant(G_STAR, V_GEV).expect("joining constant");
    let uni = Universe::new(67.4, 0.685).expect("universe");
    let n_meas = uni.n_final();
    let r0 = kj / (N0 * n_meas);
    let h = HUBBLE_COEFF * G_STAR.sqrt();
    println!("K_join = {:.6e}, N_meas = {:.6e}, r0 = {:.5}", kj, n_meas, r0);

    let mut ok_all = true;

    // U0
    let u0 = (r0 - 1.9286).abs() <= 1.0e-4 && (n_meas - 1.026028e61).abs() / 1.026028e61 < 5.0e-7;
    println!("U0 (instrument check): r0 = {:.5} (staked 1.9286 +- 0.0001), N_meas = {:.6e} (staked 1.026028e61): {}", r0, n_meas, verdict(u0));
    ok_all &= u0;

    // U1: numerical exponents.
    let kappa0 = C0 * Y0 * Y0 * (N0 / h).sqrt();
    let a0 = N0 * ETA0 / D0 / kappa0.powf(P);
    let lr = |y: f64, d: f64, eta: f64, c: f64| ln_r_numeric(kj, n_meas, h, a0, y, d, eta, c);
    let centre = lr(Y0, D0, ETA0, C0);
    println!("numeric ln r at the centre = {:.6} (ln r0 = {:.6})", centre, r0.ln());
    let span = 1.01f64.ln() - 0.99f64.ln();
    let ey = (lr(Y0 * 1.01, D0, ETA0, C0) - lr(Y0 * 0.99, D0, ETA0, C0)) / span;
    let ed = (lr(Y0, D0 * 1.01, ETA0, C0) - lr(Y0, D0 * 0.99, ETA0, C0)) / span;
    let ee = (lr(Y0, D0, ETA0 * 1.01, C0) - lr(Y0, D0, ETA0 * 0.99, C0)) / span;
    let ec = (lr(Y0, D0, ETA0, C0 * 1.01) - lr(Y0, D0, ETA0, C0 * 0.99)) / span;
    let (a, b) = exps(1.0);
    let paper = [-2.0 * a, -b, b, -a];
    let num = [ey, ed, ee, ec];
    let names = ["y", "d", "eta", "c"];
    let mut u1 = true;
    for i in 0..4 {
        let ok = (num[i] - paper[i]).abs() < 1.0e-3;
        println!("  d ln r / d ln {:<3}: numeric {:+.6}, paper {:+.6}: {}", names[i], num[i], paper[i], verdict(ok));
        u1 &= ok;
    }
    println!("U1 (instrument check): {}", verdict(u1));
    ok_all &= u1;
    // Plant P1: the sign of y's power reversed.
    let p1_caught = !((ey - (-paper[0])).abs() < 1.0e-3);
    println!("P1 (instrument check; y's power reversed in sign): U1 test on y {} (must FAIL, so the plant is {})", verdict(!p1_caught), if p1_caught { "caught" } else { "NOT caught" });
    ok_all &= p1_caught;

    println!("CONDITIONAL on placeholder sigma_y = sigma_d = 15 % (a bracket from FRAME_JOIN1_STAKE.md, not a measurement); c, the exponent, K, v held fixed, so the spread is a lower bound (with c at 15 % the linear width would be 0.56); v = 174 is rounded: 246.2197/sqrt 2 = 174.10 shifts r by -0.23 %");
    let (rs, discarded) = sample(r0, a, b, SIG_Y, SIG_D);
    let n = rs.len();
    let pct = |p: f64| rs[((p * (n as f64 - 1.0)) + 0.5).floor() as usize];
    let (p16, p50, p84) = (pct(0.16), pct(0.50), pct(0.84));
    let in_band = rs.iter().filter(|&&r| r >= 0.5 && r <= 2.0).count();
    let below = rs.iter().filter(|&&r| r < 0.5).count();
    let above = rs.iter().filter(|&&r| r > 2.0).count();
    let frac = in_band as f64 / n as f64;
    let se = (frac * (1.0 - frac) / n as f64).sqrt();
    let mean_ln = rs.iter().map(|r| r.ln()).sum::<f64>() / n as f64;
    let half = 0.5 * (p84.ln() - p16.ln());
    println!("sample: {} draws kept, {} discarded", n, discarded);
    println!("r: p16 = {:.4}, median = {:.4}, p84 = {:.4}; mean ln r = {:+.5} (ln r0 = {:+.5})", p16, p50, p84, mean_ln, r0.ln());
    println!("fraction in [1/2, 2] = {:.5} +- {:.5} (standard error); below 1/2 = {:.5}; above 2 = {:.5}", frac, se, below as f64 / n as f64, above as f64 / n as f64);
    let reading = if frac >= 0.51 {
        "R1: the band holds in more than half of the draws"
    } else if frac >= 0.49 {
        "R-half: the band holds in about half of the draws"
    } else if frac >= 0.25 {
        "R2: the band holds in a minority of the draws"
    } else {
        "R3: the band holds in few draws"
    };
    println!("reading: {} (fraction {:.4} +- {:.4}), conditional on the placeholder widths", reading, frac, se);
    println!("=== sweep of the placeholder width (not staked; same seed)");
    for s in [0.10, 0.15, 0.20] {
        let (rr, _) = sample(r0, a, b, s, s);
        let m = rr.len();
        let q = |p: f64| rr[((p * (m as f64 - 1.0)) + 0.5).floor() as usize];
        let f = rr.iter().filter(|&&r| r >= 0.5 && r <= 2.0).count() as f64 / m as f64;
        println!("  sigma_y = sigma_d = {:.2}: half-width of ln r {:.4}, median {:.4}, fraction in band {:.4}", s, 0.5 * (q(0.84).ln() - q(0.16).ln()), q(0.5), f);
    }

    // U2
    let sl = linear_width(a, b, SIG_Y, SIG_D);
    let u2 = (half - sl).abs() <= 0.10 * sl;
    println!("U2: sampled half-width of ln r {:.4}, linear {:.4}, ratio {:.4}: {}", half, sl, half / sl, verdict(u2));
    // U3
    let pf = normal_fraction(r0, sl);
    println!("linear normal fraction from the width (printed, not staked): {:.4}", pf);
    let u3 = (frac - FRAC_NONLINEAR).abs() <= 0.02;
    println!("U3: sampled fraction {:.4}, nonlinear paper figure {:.3}, difference {:.4} (bar 0.02): {}", frac, FRAC_NONLINEAR, (frac - FRAC_NONLINEAR).abs(), verdict(u3));
    // U4
    let u4 = p50 / r0 >= 0.95 && p50 / r0 <= 1.10;
    println!("U4: median / r0 = {:.4}: {}", p50 / r0, verdict(u4));

    // Plant P2: the feedback sign wrong.
    let (ap, bp) = exps(-1.0);
    let slp = linear_width(ap, bp, SIG_Y, SIG_D);
    let pfp = normal_fraction(r0, slp);
    let p2_u2_fails = (half - slp).abs() > 0.10 * slp;
    let p2_u3_fails = (frac - pfp).abs() > 0.02;
    println!("P2 (feedback sign wrong): exponents a = {:.6}, b = {:.6}; linear width {:.4}; fraction from it {:.4}", ap, bp, slp, pfp);
    println!("   U2 against it {} (must FAIL), U3 against it {} (must FAIL): plant {}", verdict(!p2_u2_fails), verdict(!p2_u3_fails), if p2_u2_fails && p2_u3_fails { "caught" } else { "NOT caught" });
    let p2 = p2_u2_fails && p2_u3_fails;

    println!("=== branches (the reading above, {} at {:.4} +- {:.4}, is printed in every branch)", reading, frac, se);
    if !(u0 && u1 && p1_caught && p2) {
        println!("B1: instrument fault (U0, U1 or a plant failed)");
    } else if !u2 {
        println!("B2: sampled and propagated widths disagree");
    } else if !(u3 && u4) {
        println!("B3: the paper fraction does not describe the sample; the sampled fraction {:.4} is the number", frac);
    } else {
        println!("B4: all hold. {} (fraction {:.4})", reading, frac);
    }
    let _ = ok_all;
}

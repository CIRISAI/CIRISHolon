//! HIGGS-2 (`conformance/unify/HIGGS2_STAKE.md`, frozen `b0793e72`, amendments 1 and 2): the light Higgs by the
//! effective-theory procedure of SusyHD (arXiv:1504.05200, "S2") on the matching of Bagnaschi, Giudice, Slavich and
//! Strumia (arXiv:1407.4081, "S1") and the Standard Model of Buttazzo et al. (arXiv:1307.3536, "S3"), and the
//! `B_s -> mu mu` ratio of Isidori and Paradisi (hep-ph/0605012, "S5"). Every formula is transcribed in
//! `conformance/unify/higgs2_sources/SOURCES.txt`; the equation numbers below are the sources'.
//!
//! Normalisations: `Sm::lam` is S3's `lambda` (`V = -m^2|H|^2/2 + lambda |H|^4`); the matching returns S1's
//! (`= 2 lambda_S3`). `g1` is in SU(5) normalisation.

use std::f64::consts::PI;

pub const K16: f64 = 1.0 / (16.0 * PI * PI);
/// S2 Eq. (17), printed value.
pub const K_S2: f64 = -0.1953256;
/// S3 Table 2.
pub const V_S3: f64 = 246.21971;
pub const MZ_S3: f64 = 91.1876;
/// S2 page 9: `v = 246.22` in `v^2 / m_i^2`.
pub const V_S2: f64 = 246.22;
/// The numerical rules' displacement.
pub const H_REG: f64 = 1e-3;

// =============================== Standard Model couplings and their running (S3) ===============================

/// MS-bar SM couplings (not squared). `lam` is S3's.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sm { pub g1: f64, pub g2: f64, pub g3: f64, pub yt: f64, pub yb: f64, pub ytau: f64, pub lam: f64 }

/// Faults planted in the running, and the content switches of the gates.
#[derive(Clone, Copy, Debug, Default)]
pub struct Rge {
    /// P-RGE-G: the two-loop `-26 g3^2` of (98) read `-2.6 g3^2`.
    pub plant_g: bool,
    /// P-RGE-L: the two-loop `yt^4 (15 yt^2 ...)` of (99) read `1.5 yt^2`.
    pub plant_l: bool,
    /// Drop (98)'s four-loop `g3^10` term (G-BENCH's unstated content).
    pub no_four_loop: bool,
    /// Step in `ln mu^2` (0.01 by the stake; G-RK halves it); `Some(n)` forces `n` steps (P-RK).
    pub step: f64,
    pub force_n: Option<usize>,
}

impl Rge { pub fn standard() -> Rge { Rge { step: 0.01, ..Default::default() } } }

/// `d/d ln mu^2` of `[g1^2, g2^2, g3^2, yt^2, yb^2, ytau^2, lambda]`, S3 Eqs. (96) to (103).
fn beta(x: &[f64; 7], o: &Rge) -> [f64; 7] {
    let (g1, g2, g3, yt, yb, yta, l) = (x[0], x[1], x[2], x[3], x[4], x[5], x[6]); // squares, and lambda
    let k1 = K16;
    let k2 = k1 * k1;
    let k3 = k2 * k1;
    let k4 = k2 * k2;
    // (96)
    let dg1 = g1 * g1 * (k1 * (41.0 / 10.0)
        + k2 * (44.0 * g3 / 5.0 + 27.0 * g2 / 10.0 + 199.0 * g1 / 50.0 - 17.0 * yt / 10.0 - yb / 2.0 - 3.0 * yta / 2.0)
        + k3 * (yt * (189.0 * yt / 16.0 - 29.0 * g3 / 5.0 - 471.0 * g2 / 32.0 - 2827.0 * g1 / 800.0)
            + l * (-9.0 * l / 5.0 + 9.0 * g2 / 10.0 + 27.0 * g1 / 50.0)
            + 297.0 * g3 * g3 / 5.0 + 789.0 * g2 * g2 / 64.0 - 388613.0 * g1 * g1 / 24000.0 - 3.0 * g3 * g2 / 5.0
            - 137.0 * g3 * g1 / 75.0 + 123.0 * g2 * g1 / 160.0));
    // (97)
    let dg2 = g2 * g2 * (k1 * (-19.0 / 6.0)
        + k2 * (12.0 * g3 + 35.0 * g2 / 6.0 + 9.0 * g1 / 10.0 - 3.0 * yt / 2.0 - 3.0 * yb / 2.0 - yta / 2.0)
        + k3 * (yt * (147.0 * yt / 16.0 - 7.0 * g3 - 729.0 * g2 / 32.0 - 593.0 * g1 / 160.0)
            + l * (-3.0 * l + 3.0 * g2 / 2.0 + 3.0 * g1 / 10.0)
            + 81.0 * g3 * g3 + 324953.0 * g2 * g2 / 1728.0 - 5597.0 * g1 * g1 / 1600.0 + 39.0 * g3 * g2
            - g3 * g1 / 5.0 + 873.0 * g2 * g1 / 160.0));
    // (98)
    let c26 = if o.plant_g { 2.6 } else { 26.0 };
    let four = if o.no_four_loop { 0.0 } else { k4 * g3.powi(3) * (-2472.28) };
    let dg3 = g3 * g3 * (k1 * (-7.0)
        + k2 * (-c26 * g3 + 9.0 * g2 / 2.0 + 11.0 * g1 / 10.0 - 2.0 * yt - 2.0 * yb)
        + k3 * (yt * (15.0 * yt - 40.0 * g3 - 93.0 * g2 / 8.0 - 101.0 * g1 / 40.0)
            + 65.0 * g3 * g3 / 2.0 + 109.0 * g2 * g2 / 8.0 - 523.0 * g1 * g1 / 120.0 + 21.0 * g3 * g2
            + 77.0 * g3 * g1 / 15.0 - 3.0 * g2 * g1 / 40.0)
        + four);
    // (99)
    let c15 = if o.plant_l { 1.5 } else { 15.0 };
    let dl = k1 * (l * (12.0 * l + 6.0 * yt + 6.0 * yb + 2.0 * yta - 9.0 * g2 / 2.0 - 9.0 * g1 / 10.0) - 3.0 * yt * yt
            - 3.0 * yb * yb - yta * yta + 9.0 * g2 * g2 / 16.0 + 27.0 * g1 * g1 / 400.0 + 9.0 * g2 * g1 / 40.0)
        + k2 * (l * l * (-156.0 * l - 72.0 * yt - 72.0 * yb - 24.0 * yta + 54.0 * g2 + 54.0 * g1 / 5.0)
            + l * yt * (-3.0 * yt / 2.0 - 21.0 * yb + 40.0 * g3 + 45.0 * g2 / 4.0 + 17.0 * g1 / 4.0)
            + l * yb * (-3.0 * yb / 2.0 + 40.0 * g3 + 45.0 * g2 / 4.0 + 5.0 * g1 / 4.0)
            + l * yta * (-yta / 2.0 + 15.0 * g2 / 4.0 + 15.0 * g1 / 4.0)
            + l * (-73.0 * g2 * g2 / 16.0 + 1887.0 * g1 * g1 / 400.0 + 117.0 * g2 * g1 / 40.0)
            + yt * yt * (c15 * yt - 3.0 * yb - 16.0 * g3 - 4.0 * g1 / 5.0)
            + yt * (-9.0 * g2 * g2 / 8.0 - 171.0 * g1 * g1 / 200.0 + 63.0 * g2 * g1 / 20.0)
            + yb * yb * (-3.0 * yt + 15.0 * yb - 16.0 * g3 + 2.0 * g1 / 5.0)
            + yb * (-9.0 * g2 * g2 / 8.0 + 9.0 * g1 * g1 / 40.0 + 27.0 * g2 * g1 / 20.0)
            + yta * yta * (5.0 * yta - 6.0 * g1 / 5.0)
            + yta * (-3.0 * g2 * g2 / 8.0 - 9.0 * g1 * g1 / 8.0 + 33.0 * g2 * g1 / 20.0)
            + 305.0 * g2.powi(3) / 32.0 - 3411.0 * g1.powi(3) / 4000.0 - 289.0 * g2 * g2 * g1 / 160.0
            - 1677.0 * g2 * g1 * g1 / 800.0)
        + k3 * (l.powi(3) * (6011.35 * l + 873.0 * yt - 387.452 * g2 - 77.490 * g1)
            + l * l * yt * (1768.26 * yt + 160.77 * g3 - 359.539 * g2 - 63.869 * g1)
            + l * l * (-790.28 * g2 * g2 - 185.532 * g1 * g1 - 316.64 * g2 * g1)
            + l * yt * yt * (-223.382 * yt - 662.866 * g3 - 5.470 * g2 - 21.015 * g1)
            + l * yt * (356.968 * g3 * g3 - 319.664 * g2 * g2 - 74.8599 * g1 * g1 + 15.1443 * g3 * g2 + 17.454 * g3 * g1
                + 5.615 * g2 * g1)
            + l * g2 * g2 * (-57.144 * g3 + 865.483 * g2 + 79.638 * g1)
            + l * g1 * g1 * (-8.381 * g3 + 61.753 * g2 + 28.168 * g1)
            + yt.powi(3) * (-243.149 * yt + 250.494 * g3 + 74.138 * g2 + 33.930 * g1)
            + yt * yt * (-50.201 * g3 * g3 + 15.884 * g2 * g2 + 15.948 * g1 * g1 + 13.349 * g3 * g2 + 17.570 * g3 * g1
                - 70.356 * g2 * g1)
            + yt * g3 * (16.464 * g2 * g2 + 1.016 * g1 * g1 + 11.386 * g2 * g1)
            + yt * g2 * g2 * (62.500 * g2 + 13.041 * g1)
            + yt * g1 * g1 * (10.627 * g2 + 11.117 * g1)
            + g3 * (7.536 * g2.powi(3) + 0.663 * g1.powi(3) + 1.507 * g2 * g2 * g1 + 1.105 * g2 * g1 * g1)
            - 114.091 * g2.powi(4) - 1.508 * g1.powi(4) - 37.889 * g2.powi(3) * g1 + 6.500 * g2 * g2 * g1 * g1
            - 1.543 * g2 * g1.powi(3));
    // (101)
    let dyt = yt * (k1 * (9.0 * yt / 2.0 + 3.0 * yb / 2.0 + yta - 8.0 * g3 - 9.0 * g2 / 4.0 - 17.0 * g1 / 20.0)
        + k2 * (yt * (-12.0 * yt - 11.0 * yb / 4.0 - 9.0 * yta / 4.0 - 12.0 * l + 36.0 * g3 + 225.0 * g2 / 16.0
                + 393.0 * g1 / 80.0)
            + yb * (-yb / 4.0 + 5.0 * yta / 4.0 + 4.0 * g3 + 99.0 * g2 / 16.0 + 7.0 * g1 / 80.0)
            + yta * (-9.0 * yta / 4.0 + 15.0 * g2 / 8.0 + 15.0 * g1 / 8.0)
            + 6.0 * l * l - 108.0 * g3 * g3 - 23.0 * g2 * g2 / 4.0 + 1187.0 * g1 * g1 / 600.0 + 9.0 * g3 * g2
            + 19.0 * g3 * g1 / 15.0 - 9.0 * g2 * g1 / 20.0)
        + k3 * (yt * yt * (58.6028 * yt + 198.0 * l - 157.0 * g3 - 1593.0 * g2 / 16.0 - 2437.0 * g1 / 80.0)
            + l * yt * (15.0 * l / 4.0 + 16.0 * g3 - 135.0 * g2 / 2.0 - 127.0 * g1 / 10.0)
            + yt * (363.764 * g3 * g3 + 16.990 * g2 * g2 - 24.422 * g1 * g1 + 48.370 * g3 * g2 + 18.074 * g3 * g1
                + 34.829 * g2 * g1)
            + l * l * (-36.0 * l + 45.0 * g2 + 9.0 * g1)
            + l * (-171.0 * g2 * g2 / 16.0 - 1089.0 * g1 * g1 / 400.0 + 117.0 * g2 * g1 / 40.0)
            - 619.35 * g3.powi(3) + 169.829 * g2.powi(3) + 16.099 * g1.powi(3) + 73.654 * g3 * g3 * g2
            - 15.096 * g3 * g3 * g1 - 21.072 * g3 * g2 * g2 - 22.319 * g3 * g1 * g1 - 321.0 * g3 * g2 * g1 / 20.0
            - 4.743 * g2 * g2 * g1 - 4.442 * g2 * g1 * g1));
    // (102)
    let dyb = yb * (k1 * (3.0 * yt / 2.0 + 9.0 * yb / 2.0 + yta - 8.0 * g3 - 9.0 * g2 / 4.0 - g1 / 4.0)
        + k2 * (yt * (-yt / 4.0 - 11.0 * yb / 4.0 + 5.0 * yta / 4.0 + 4.0 * g3 + 99.0 * g2 / 16.0 + 91.0 * g1 / 80.0)
            + yb * (-12.0 * yb - 9.0 * yta / 4.0 - 12.0 * l + 36.0 * g3 + 225.0 * g2 / 16.0 + 237.0 * g1 / 80.0)
            + yta * (-9.0 * yta / 4.0 + 15.0 * g2 / 8.0 + 15.0 * g1 / 8.0)
            + 6.0 * l * l - 108.0 * g3 * g3 - 23.0 * g2 * g2 / 4.0 - 127.0 * g1 * g1 / 600.0 + 9.0 * g3 * g2
            + 31.0 * g3 * g1 / 15.0 - 27.0 * g2 * g1 / 20.0));
    // (103)
    let dyta = yta * (k1 * (3.0 * yt + 3.0 * yb + 5.0 * yta / 2.0 - 9.0 * g2 / 4.0 - 9.0 * g1 / 4.0)
        + k2 * (6.0 * l * l - 23.0 * g2 * g2 / 4.0 + 1371.0 * g1 * g1 / 200.0 + 27.0 * g2 * g1 / 20.0
            + yt * (-27.0 * yt / 4.0 + 3.0 * yb / 2.0 - 27.0 * yta / 4.0 + 20.0 * g3 + 45.0 * g2 / 8.0 + 17.0 * g1 / 8.0)
            + yb * (-27.0 * yb / 4.0 - 27.0 * yta / 4.0 + 20.0 * g3 + 45.0 * g2 / 8.0 + 5.0 * g1 / 8.0)
            + yta * (-3.0 * yta - 12.0 * l + 165.0 * g2 / 16.0 + 537.0 * g1 / 80.0)));
    [dg1, dg2, dg3, dyt, dyb, dyta, dl]
}

/// Run `s` from `mu0` to `mu1` (GeV): classical RK4 in `t = ln mu^2`, `N = ceil(|Delta t| / step)` equal steps.
pub fn run(s: &Sm, mu0: f64, mu1: f64, o: &Rge) -> Sm {
    let t0 = (mu0 * mu0).ln();
    let t1 = (mu1 * mu1).ln();
    let mut x = [s.g1 * s.g1, s.g2 * s.g2, s.g3 * s.g3, s.yt * s.yt, s.yb * s.yb, s.ytau * s.ytau, s.lam];
    if t0 != t1 {
        let n = o.force_n.unwrap_or_else(|| (((t1 - t0).abs() / o.step).ceil() as usize).max(1));
        let h = (t1 - t0) / n as f64;
        let add = |a: &[f64; 7], k: &[f64; 7], f: f64| { let mut r = *a; for i in 0..7 { r[i] += f * k[i]; } r };
        for _ in 0..n {
            let k1 = beta(&x, o);
            let k2 = beta(&add(&x, &k1, h / 2.0), o);
            let k3 = beta(&add(&x, &k2, h / 2.0), o);
            let k4 = beta(&add(&x, &k3, h), o);
            for i in 0..7 { x[i] += h / 6.0 * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]); }
        }
    }
    Sm { g1: x[0].sqrt(), g2: x[1].sqrt(), g3: x[2].sqrt(), yt: x[3].sqrt(), yb: x[4].max(0.0).sqrt(), ytau: x[5].max(0.0).sqrt(), lam: x[6] }
}

/// S3 Eq. (55) with the tree curvature (stake section 2, step 5): `lambda_S3(M_t)` from `M_h`.
pub fn lam_of_mh(mh: f64, mt: f64) -> f64 {
    let u = mh - 125.15;
    0.12604 + 0.00206 * u + u * u / (2.0 * V_S3 * V_S3) - 0.00004 * (mt - 173.34)
}

/// The inverse: the root of the quadratic nearer `u = 0`; `None` with no real root.
pub fn mh_of_lam(lam: f64, mt: f64) -> Option<f64> {
    let a = 1.0 / (2.0 * V_S3 * V_S3);
    let b = 0.00206;
    let c = 0.12604 - 0.00004 * (mt - 173.34) - lam;
    let disc = b * b - 4.0 * a * c;
    if !(disc >= 0.0) { return None; }
    Some(125.15 - 2.0 * c / (b + disc.sqrt()))
}

/// The top Yukawa's NNLO constant (S3 Table 3), for G-BENCH, and Eq. (57)'s, for the reads.
pub const YT0_EQ57: f64 = 0.93690;
pub const YT0_NNLO: f64 = 0.94018;

/// SM couplings at `mu = M_t` from S3 Eqs. (55), (57) to (60); `y_b`, `y_tau` of S2 appendix A.
pub fn sm_at_mt(mt: f64, as_mz: f64, mh: f64, mw: f64, yt0: f64) -> Sm {
    let da = (as_mz - 0.1184) / 0.0007;
    let dm = mt - 173.34;
    let dw = (mw - 80.384) / 0.014;
    let gy = 0.35830 + 0.00011 * dm - 0.00020 * dw;
    Sm {
        g1: (5.0f64 / 3.0).sqrt() * gy,
        g2: 0.64779 + 0.00004 * dm + 0.00011 * dw,
        g3: 1.1666 + 0.00314 * da - 0.00046 * dm,
        yt: yt0 + 0.00556 * dm - 0.00042 * da,
        yb: 0.0156,
        ytau: 0.0100,
        lam: lam_of_mh(mh, mt),
    }
}

/// `alpha_s` at `mu` from `alpha_s(M_Z)`, five flavours, the engine's three-loop QCD beta (`masses.rs` `qcd_beta(5)`),
/// RK4 in `ln mu^2` (sigma_SM's third term).
pub fn alpha_s_up(as_mz: f64, mu: f64) -> f64 {
    let nf = 5.0;
    let b = [(11.0 - 2.0 * nf / 3.0) / 4.0, (102.0 - 38.0 * nf / 3.0) / 16.0,
             (2857.0 / 2.0 - 5033.0 * nf / 18.0 + 325.0 * nf * nf / 54.0) / 64.0];
    let f = |a: f64| -(b[0] * a * a + b[1] * a * a * a + b[2] * a * a * a * a);
    let mut a = as_mz / PI;
    let (t0, t1) = ((MZ_S3 * MZ_S3).ln(), (mu * mu).ln());
    let n = (((t1 - t0).abs() / 0.01).ceil() as usize).max(1);
    let h = (t1 - t0) / n as f64;
    for _ in 0..n {
        let k1 = f(a);
        let k2 = f(a + 0.5 * h * k1);
        let k3 = f(a + 0.5 * h * k2);
        let k4 = f(a + h * k3);
        a += h / 6.0 * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
    }
    a * PI
}

/// sigma_SM's `r_3`: Eq. (60)'s departure from the running, its reference offset removed.
pub fn r3(as_mz: f64, mt: f64) -> f64 {
    let qcd = |a: f64, m: f64| (4.0 * PI * alpha_s_up(a, m)).sqrt();
    let fit = |a: f64, m: f64| 1.1666 + 0.00314 * (a - 0.1184) / 0.0007 - 0.00046 * (m - 173.34);
    (qcd(as_mz, mt) - fit(as_mz, mt)) - (qcd(0.1184, 173.34) - fit(0.1184, 173.34))
}

// =============================== loop functions (S1 appendix A, S2 Eqs. 14 to 16) ===============================

#[derive(Clone, Copy, Debug, Default)]
pub struct FnPlant { pub f2_five: bool, pub f2s_direct: bool }

pub fn ft1(x: f64) -> f64 { let x2 = x * x; x * x2.ln() / (x2 - 1.0) }
pub fn ft2_p(x: f64, p: &FnPlant) -> f64 {
    let x2 = x * x;
    let c = if p.f2_five { 5.0 } else { 6.0 };
    c * x2 * (2.0 - 2.0 * x2 + (1.0 + x2) * x2.ln()) / (x2 - 1.0).powi(3)
}
pub fn ft3(x: f64) -> f64 { let x2 = x * x; 2.0 * x * (5.0 * (1.0 - x2) + (1.0 + 4.0 * x2) * x2.ln()) / (3.0 * (x2 - 1.0).powi(2)) }
pub fn ft4(x: f64) -> f64 { let x2 = x * x; 2.0 * x * (x2 - 1.0 - x2.ln()) / (x2 - 1.0).powi(2) }
pub fn ft5(x: f64) -> f64 { let x2 = x * x; 3.0 * x * (1.0 - x2 * x2 + 2.0 * x2 * x2.ln()) / (1.0 - x2).powi(3) }
pub fn ft7(x: f64) -> f64 {
    let x2 = x * x;
    -3.0 * (x2 * x2 - 6.0 * x2 + 1.0) / (2.0 * (x2 - 1.0).powi(2)) + 3.0 * x2 * x2 * (x2 - 3.0) * x2.ln() / (x2 - 1.0).powi(3)
}
pub fn f1r(r: f64) -> f64 { let r2 = r * r; 6.0 * (r2 + 3.0) * r2 / (7.0 * (r2 - 1.0).powi(2)) + 6.0 * (r2 - 5.0) * r2 * r2 * r2.ln() / (7.0 * (r2 - 1.0).powi(3)) }
pub fn f2r(r: f64) -> f64 { let r2 = r * r; 2.0 * (r2 + 11.0) * r2 / (9.0 * (r2 - 1.0).powi(2)) + 2.0 * (5.0 * r2 - 17.0) * r2 * r2 * r2.ln() / (9.0 * (r2 - 1.0).powi(3)) }
pub fn f3r(r: f64) -> f64 { let r2 = r * r; 2.0 * (r2 * r2 + 9.0 * r2 + 2.0) / (3.0 * (r2 - 1.0).powi(2)) + 2.0 * (r2 * r2 - 7.0 * r2 - 6.0) * r2 * r2.ln() / (3.0 * (r2 - 1.0).powi(3)) }
pub fn f4r(r: f64) -> f64 { let r2 = r * r; 2.0 * (5.0 * r2 * r2 + 25.0 * r2 + 6.0) / (7.0 * (r2 - 1.0).powi(2)) + 2.0 * (r2 * r2 - 19.0 * r2 - 18.0) * r2 * r2.ln() / (7.0 * (r2 - 1.0).powi(3)) }
/// The common tail of (71f) to (71i): `p r1^n ln r1^2 / ((r1^2-1)^2 (r1-r2)) - p r2^n ln r2^2 / ((r1-r2)(r2^2-1)^2)`.
fn tail(r1: f64, r2: f64, t1: f64, t2: f64) -> f64 {
    let (a, b) = (r1 * r1, r2 * r2);
    t1 * a.ln() / ((a - 1.0).powi(2) * (r1 - r2)) - t2 * b.ln() / ((r1 - r2) * (b - 1.0).powi(2))
}
pub fn f5r(r1: f64, r2: f64) -> f64 {
    let (a, b) = (r1 * r1, r2 * r2);
    0.75 * ((1.0 + (r1 + r2).powi(2) - a * b) / ((a - 1.0) * (b - 1.0)) + tail(r1, r2, r1.powi(3) * (a + 1.0), r2.powi(3) * (b + 1.0)))
}
pub fn f6r(r1: f64, r2: f64) -> f64 {
    let (a, b) = (r1 * r1, r2 * r2);
    6.0 / 7.0 * ((a + b + r1 * r2 - a * b) / ((a - 1.0) * (b - 1.0)) + tail(r1, r2, r1.powi(5), r2.powi(5)))
}
pub fn f7r(r1: f64, r2: f64) -> f64 {
    let (a, b) = (r1 * r1, r2 * r2);
    6.0 * ((1.0 + r1 * r2) / ((a - 1.0) * (b - 1.0)) + tail(r1, r2, r1.powi(3), r2.powi(3)))
}
pub fn f8r(r1: f64, r2: f64) -> f64 {
    let (a, b) = (r1 * r1, r2 * r2);
    1.5 * ((r1 + r2) / ((a - 1.0) * (b - 1.0)) + tail(r1, r2, r1.powi(4), r2.powi(4)))
}

/// The numerical rule for one ratio: within `h` of the singular `|x| = 1`, the mean at `x - h` and `x + h`.
pub fn reg1(f: &dyn Fn(f64) -> f64, x: f64) -> f64 {
    if (x.abs() - 1.0).abs() < H_REG { 0.5 * (f(x - H_REG) + f(x + H_REG)) } else { f(x) }
}
/// The numerical rule for two ratios (stake section 2).
pub fn reg2(f: &dyn Fn(f64, f64) -> f64, r1: f64, r2: f64) -> f64 {
    let h = H_REG;
    let near1 = |r: f64| (r.abs() - 1.0).abs() < h;
    if (r1 - r2).abs() < h {
        0.5 * (f(r1 + h, r2 - h) + f(r1 - h, r2 + h))
    } else if near1(r1) || near1(r2) {
        let d1 = if near1(r1) { h } else { 0.0 };
        let d2 = if near1(r2) { h } else { 0.0 };
        0.5 * (f(r1 + d1, r2 + d2) + f(r1 - d1, r2 - d2))
    } else {
        f(r1, r2)
    }
}

/// `Li2(w)` for real `w <= 1` (stake section 2's identities).
pub fn li2(w: f64) -> f64 {
    fn series(z: f64) -> f64 {
        let mut s = 0.0;
        let mut p = z;
        for k in 1..400 { let t = p / (k * k) as f64; s += t; if t.abs() < 1e-18 * s.abs().max(1e-300) { break; } p *= z; }
        s
    }
    if w > 1.0 { return f64::NAN; }
    if w.abs() <= 0.5 { series(w) }
    else if w > 0.5 { PI * PI / 6.0 - w.ln() * (1.0 - w).ln() - li2(1.0 - w) }
    else if w >= -1.0 { -li2(w / (w - 1.0)) - 0.5 * (1.0 - w).ln().powi(2) }
    else { -PI * PI / 6.0 - 0.5 * (-w).ln().powi(2) - li2(1.0 / w) }
}

/// S2 Eqs. (14) to (16) as functions of `mu^` (the bracket of (16) by Euler's reflection).
pub fn s2f1(m: f64) -> f64 { let z = m * m; z / (1.0 - z) * z.ln() }
pub fn s2f2_p(m: f64, _p: &FnPlant) -> f64 { let z = m * m; (1.0 + z / (1.0 - z) * z.ln()) / (1.0 - z) }
pub fn s2_bracket(m: f64) -> f64 { let z = m * m; -li2(1.0 - z) - z * z.ln() }
pub fn s2f3(m: f64) -> f64 { let z = m * m; (-1.0 + 2.0 * z + 2.0 * z * z) / (1.0 - z).powi(2) * s2_bracket(m) }

// =============================== the point and the matching (S1, S2) ===============================

/// One spectrum at its matching scale `q`: masses (not squared) of the soft parameters.
#[derive(Clone, Copy, Debug)]
pub struct Point {
    pub q: f64, pub tb: f64, pub mu: f64, pub m1: f64, pub m2: f64, pub m3: f64,
    pub at: f64, pub ab: f64, pub atau: f64,
    pub mq3: f64, pub mu3: f64, pub md3: f64, pub ml3: f64, pub me3: f64,
    pub mq1: f64, pub mu1: f64, pub md1: f64, pub ml1: f64, pub me1: f64,
    pub ma: f64, pub yt_hat: f64, pub yb_hat: f64, pub ytau_hat: f64,
    pub stop1: f64,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum TwoLoop { Eq36, Eq35 }

/// The content of the matching.
#[derive(Clone, Copy, Debug)]
pub struct Content {
    pub bottom_tau: bool,
    pub at2: bool,
    pub two_loop: TwoLoop,
    /// P-BENCH: `Dl_reg` dropped.
    pub drop_reg: bool,
    /// P-SBOT: `N_c = 1` for the sbottom.
    pub sbot_nc1: bool,
    pub fns: FnPlant,
}
impl Content {
    pub fn full() -> Content { Content { bottom_tau: true, at2: true, two_loop: TwoLoop::Eq36, drop_reg: false, sbot_nc1: false, fns: FnPlant::default() } }
    pub fn s1() -> Content { Content { bottom_tau: false, at2: false, ..Content::full() } }
}

/// One sfermion family's `Dl_phi` part, split as G-SBOT reads it.
#[derive(Clone, Copy, Debug, Default)]
pub struct PhiPart { pub linear: f64, pub quartic: f64, pub dterm: f64 }
impl PhiPart { pub fn total(&self) -> f64 { self.linear + self.quartic + self.dterm } }

/// The matching's pieces, each in S1's `lambda`, and the weights `v^2 / m^2` sigma_EFT multiplies them by.
#[derive(Clone, Debug, Default)]
pub struct Matching {
    pub tree: f64,
    pub reg: f64,
    pub top_logs: [f64; 2],
    pub dterm_logs: Vec<(f64, f64)>, // (term, m^2)
    pub heavy: f64,
    pub phi: [PhiPart; 3],
    pub chi1: f64,
    pub chi2: [f64; 2],
    pub l2: f64,
    pub at2: f64,
    pub eq7: f64,
}

impl Matching {
    pub fn lam_s1(&self) -> f64 {
        self.tree + self.reg + self.top_logs[0] + self.top_logs[1] + self.dterm_logs.iter().map(|t| t.0).sum::<f64>()
            + self.heavy + self.phi.iter().map(|p| p.total()).sum::<f64>() + self.chi1 + self.chi2[0] + self.chi2[1]
            + self.l2 + self.at2
    }
    /// sigma_EFT's `d` in S3's `lambda` (stake section 3).
    pub fn eft_shift(&self, p: &Point) -> f64 {
        let v2 = V_S2 * V_S2;
        let mut s = self.top_logs[0].abs() * v2 / (p.mq3 * p.mq3) + self.top_logs[1].abs() * v2 / (p.mu3 * p.mu3);
        for (t, m2) in &self.dterm_logs { s += t.abs() * v2 / m2; }
        s += self.heavy.abs() * v2 / (p.ma * p.ma);
        s += self.phi[0].total().abs() * v2 / (p.mq3 * p.mu3);
        s += self.phi[1].total().abs() * v2 / (p.mq3 * p.md3);
        s += self.phi[2].total().abs() * v2 / (p.ml3 * p.me3);
        s += self.chi1.abs() * v2 / (p.mu * p.mu);
        s += self.chi2[0].abs() * v2 / (p.m2 * p.m2) + self.chi2[1].abs() * v2 / (p.mu * p.mu);
        s += (self.l2.abs() + self.at2.abs()) * v2 / (p.mq3 * p.mu3);
        s += self.eq7.abs();
        0.5 * s
    }
    /// The one-loop bottom and tau thresholds (range condition iii).
    pub fn b_tau(&self) -> f64 { self.phi[1].total() + self.phi[2].total() }
}

/// The matching at scale `qm` with the SM couplings `c` there (S1 Eqs. 3, 9, 11 to 13, 35, 36; S2 Eqs. 7, 11, 21).
pub fn matching(p: &Point, c: &Sm, qm: f64, k: &Content) -> Matching {
    let tb = p.tb;
    let beta = tb.atan();
    let (sb, cb) = (beta.sin(), beta.cos());
    let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
    let s2b = 2.0 * tb / (1.0 + tb * tb);
    let c4b = 2.0 * c2b * c2b - 1.0;
    let c8b = 2.0 * c4b * c4b - 1.0;
    let s4b = 2.0 * s2b * c2b;
    let (g1, g2, g3, yt) = (c.g1, c.g2, c.g3, c.yt);
    let (g1s, g2s) = (g1 * g1, g2 * g2);
    let ll = |m: f64| (m * m / (qm * qm)).ln();
    let mut out = Matching::default();
    out.tree = 0.25 * (g2s + 0.6 * g1s) * c2b * c2b;
    // S1 Eq. (9)
    out.reg = if k.drop_reg { 0.0 } else { K16 * (-9.0 / 100.0 * g1s * g1s - 0.3 * g1s * g2s - (0.75 - c2b * c2b / 6.0) * g2s * g2s) };
    // S2 Eq. (11), first line
    out.top_logs = [
        K16 * 3.0 * yt * yt * (yt * yt + 0.5 * (g2s - g1s / 5.0) * c2b) * ll(p.mq3),
        K16 * 3.0 * yt * yt * (yt * yt + 0.4 * g1s * c2b) * ll(p.mu3),
    ];
    // second and third lines, families 1, 2 (equal) and 3
    let fam = |q: f64, u: f64, d: f64, l: f64, e: f64| -> Vec<(f64, f64)> {
        let f = K16 * c2b * c2b / 300.0;
        vec![
            (f * 3.0 * (g1s * g1s + 25.0 * g2s * g2s) * ll(q), q * q),
            (f * 24.0 * g1s * g1s * ll(u), u * u),
            (f * 6.0 * g1s * g1s * ll(d), d * d),
            (f * (9.0 * g1s * g1s + 25.0 * g2s * g2s) * ll(l), l * l),
            (f * 18.0 * g1s * g1s * ll(e), e * e),
        ]
    };
    for _ in 0..2 { out.dterm_logs.extend(fam(p.mq1, p.mu1, p.md1, p.ml1, p.me1)); }
    out.dterm_logs.extend(fam(p.mq3, p.mu3, p.md3, p.ml3, p.me3));
    // fourth and fifth lines: the heavy doublet
    out.heavy = K16 * ((261.0 * g1s * g1s + 630.0 * g1s * g2s + 1325.0 * g2s * g2s
        - 4.0 * c4b * (9.0 * g1s * g1s + 90.0 * g1s * g2s + 175.0 * g2s * g2s)
        - 9.0 * c8b * (3.0 * g1s + 5.0 * g2s).powi(2)) / 4800.0 * ll(p.ma)
        - 3.0 / 16.0 * (0.6 * g1s + g2s).powi(2) * s4b * s4b);
    // the sum over phi = t, b, tau
    let fns = k.fns;
    let f2p = move |x: f64| ft2_p(x, &fns);
    let part = |y: f64, xx: f64, ml: f64, mr: f64, nc: f64, t3: f64, qe: f64| -> PhiPart {
        let xt = xx * xx / (ml * mr);
        let x = ml / mr;
        let (y2, y4) = (y * y, y * y * y * y);
        PhiPart {
            linear: K16 * 2.0 * nc * y4 * xt * reg1(&ft1, x),
            quartic: K16 * 2.0 * nc * y4 * xt * (-xt / 12.0 * reg1(&f2p, x)),
            dterm: K16 * (nc / 4.0 * y2 * xt * c2b * (0.9 * g1s * qe * reg1(&ft3, x)
                    + (2.0 * g2s * t3 + 0.6 * g1s * (2.0 * t3 - 1.5 * qe)) * reg1(&ft4, x))
                - nc / 12.0 * y2 * xt * (0.6 * g1s + g2s) * c2b * c2b * reg1(&ft5, x)),
        }
    };
    let xt_ = p.at - p.mu / tb;
    let xb_ = p.ab - p.mu * tb;
    let xta_ = p.atau - p.mu * tb;
    out.phi[0] = part(yt, xt_, p.mq3, p.mu3, 3.0, 0.5, 2.0 / 3.0);
    if k.bottom_tau {
        out.phi[1] = part(p.yb_hat * cb, xb_, p.mq3, p.md3, if k.sbot_nc1 { 1.0 } else { 3.0 }, -0.5, -1.0 / 3.0);
        out.phi[2] = part(p.ytau_hat * cb, xta_, p.ml3, p.me3, 1.0, -0.5, -1.0);
    }
    // S1 Eqs. (11), (12) with (3), (5): High-Scale SUSY
    let lam = out.tree;
    let (g1d, g1u) = ((0.6f64).sqrt() * g1 * cb, (0.6f64).sqrt() * g1 * sb);
    let (g2d, g2u) = (g2 * cb, g2 * sb);
    let bt = 2.0 * lam * (g1d * g1d + g1u * g1u + 3.0 * g2d * g2d + 3.0 * g2u * g2u) - g1d.powi(4) - g1u.powi(4)
        - 5.0 * g2d.powi(4) - 5.0 * g2u.powi(4) - 4.0 * g1d * g1u * g2d * g2u
        - 2.0 * (g1d * g1d + g2u * g2u) * (g1u * g1u + g2d * g2d);
    let (r1, r2) = (p.m1 / p.mu, p.m2 / p.mu);
    let fr = |r: f64| reg1(&ft5, r);
    let gr = |r: f64| reg1(&ft7, r);
    out.chi1 = K16 * (0.5 * bt * ll(p.mu)
        - 7.0 / 12.0 * reg1(&f1r, r1) * (g1d.powi(4) + g1u.powi(4))
        - 9.0 / 4.0 * reg1(&f2r, r2) * (g2d.powi(4) + g2u.powi(4))
        - 1.5 * reg1(&f3r, r1) * g1d * g1d * g1u * g1u
        - 3.5 * reg1(&f4r, r2) * g2d * g2d * g2u * g2u
        - 8.0 / 3.0 * reg2(&f5r, r1, r2) * g1d * g1u * g2d * g2u
        - 7.0 / 6.0 * reg2(&f6r, r1, r2) * (g1d * g1d * g2d * g2d + g1u * g1u * g2u * g2u)
        - 1.0 / 6.0 * reg2(&f7r, r1, r2) * (g1d * g1d * g2u * g2u + g1u * g1u * g2d * g2d)
        - 4.0 / 3.0 * reg2(&f8r, r1, r2) * (g1d * g2u + g1u * g2d) * (g1d * g2d + g1u * g2u)
        + 2.0 / 3.0 * fr(r1) * g1d * g1u * (lam - 2.0 * (g1d * g1d + g1u * g1u))
        + 2.0 * fr(r2) * g2d * g2u * (lam - 2.0 * (g2d * g2d + g2u * g2u))
        + 1.0 / 3.0 * gr(r1) * lam * (g1d * g1d + g1u * g1u)
        + gr(r2) * lam * (g2d * g2d + g2u * g2u));
    // S1 Eq. (13)
    out.chi2 = [K16 * (-1.0 / 6.0) * c2b * c2b * 2.0 * g2s * g2s * ll(p.m2),
                K16 * (-1.0 / 6.0) * c2b * c2b * (9.0 / 25.0 * g1s * g1s + g2s * g2s) * ll(p.mu)];
    // S1 Eq. (36) or (35), m~ = sqrt(m_Q3 m_U3)
    let mt_ = (p.mq3 * p.mu3).sqrt();
    let x = xt_ / mt_;
    out.l2 = match k.two_loop {
        TwoLoop::Eq36 => g3 * g3 * yt.powi(4) / (96.0 * PI.powi(4)) * (-12.0 * x - 6.0 * x * x + 14.0 * x.powi(3) + 0.5 * x.powi(4) - x.powi(5)),
        TwoLoop::Eq35 => { let xt = xt_ * xt_ / (p.mq3 * p.mu3); -g3 * g3 * yt.powi(4) / (32.0 * PI.powi(4)) * (3.0 - 2.0 * xt + xt * xt / 6.0) }
    };
    // S2 Eq. (21)
    if k.at2 {
        let l = (mt_ * mt_ / (qm * qm)).ln();
        let m = p.mu / mt_;
        let m2 = m * m;
        let fns2 = k.fns;
        let f1 = reg1(&s2f1, m);
        let f2 = if fns2.f2s_direct { s2f2_p(m, &fns2) } else { reg1(&|z| s2f2_p(z, &fns2), m) };
        let f3 = reg1(&s2f3, m);
        let xh = x;
        let yh = (p.at + p.mu / tb) / mt_;
        let kk = K_S2;
        let body = (-4.0 * l + 3.0 * l * l) * sb * sb - 6.0 * m2 * l + 0.5 + 6.0 * m2 - (8.0 + 2.0 * m2) * f1 + 3.0 * m2 * f2 + 4.0 * f3
            + xh.powi(6) * sb * sb * (-0.5 + 0.5 * l)
            + xh * xh * (-7.0 - 6.0 * m2 + 4.0 * f1 - 6.0 * m2 * f1 - 4.0 * f2 - 6.0 * m2 * f2 + 27.0 * l + 6.0 * m2 * l)
            + xh.powi(4) / 2.0 * (11.0 + 2.0 * m2 - f1 + 2.0 * m2 * f1 + f2 + m2 * f2 - 13.0 * l - 2.0 * m2 * l)
            + cb * cb * (-13.0 / 2.0 + 60.0 * kk + PI * PI + 9.0 * l + xh * xh * (15.0 - 24.0 * kk - 24.0 * l)
                - xh.powi(4) * (25.0 / 4.0 - 6.0 * l) - xh * yh * (12.0 + 64.0 * kk - 12.0 * l)
                + xh.powi(3) * yh * (4.0 + 16.0 * kk - 2.0 * l) - yh * yh * (3.0 + 16.0 * kk - 3.0 * l)
                + xh * xh * yh * yh * (14.0 / 3.0 + 24.0 * kk - 3.0 * l) + xh.powi(4) * yh * yh * (-19.0 / 12.0 - 8.0 * kk + 0.5 * l));
        out.at2 = 3.0 * yt.powi(6) / ((4.0 * PI).powi(4) * sb * sb) * body;
    }
    // S2 Eq. (7), for sigma_EFT only
    out.eq7 = lam * (MZ_S3 * MZ_S3 / (p.ma * p.ma)) * s2b * s2b;
    out
}

// =============================== the procedure (stake section 2, steps 1 to 5) ===============================

/// Shifts the error runs apply.
#[derive(Clone, Copy, Debug, Default)]
pub struct Shift { pub dyt: f64, pub dg3: f64, pub dlam3_q: f64, /// G-BENCH: `y_b = y_tau = 0` at `M_t`.
    pub no_btau: bool }

#[derive(Clone, Debug)]
pub struct Solve {
    pub mh: f64,
    pub tach: bool,
    pub closed: bool,
    pub passes: usize,
    pub lam3_q: f64,
    pub lam3_mt: f64,
    pub m: Matching,
    pub at_q: Sm,
}

/// Steps 1 to 5 at the point's own scale `p.q`.
pub fn solve(p: &Point, mt: f64, as_mz: f64, yt0: f64, k: &Content, o: &Rge, sh: &Shift, cap: usize) -> Solve {
    let mut mh = 125.15;
    let mut last: Option<Solve> = None;
    for pass in 1..=cap {
        let mut s0 = sm_at_mt(mt, as_mz, mh, 80.384, yt0);
        s0.yt += sh.dyt;
        s0.g3 += sh.dg3;
        if sh.no_btau { s0.yb = 0.0; s0.ytau = 0.0; }
        let up = run(&s0, mt, p.q, o);
        let m = matching(p, &up, p.q, k);
        let lam3_q = 0.5 * m.lam_s1() + sh.dlam3_q;
        let mut q = up;
        q.lam = lam3_q;
        let dn = run(&q, p.q, mt, o);
        let new = mh_of_lam(dn.lam, mt);
        let tach_now = lam3_q <= 0.0 || dn.lam <= 0.0 || new.is_none();
        let nm = new.unwrap_or(f64::NAN);
        let closed = !tach_now && (nm - mh).abs() < 1e-9;
        let s = Solve { mh: nm, tach: tach_now, closed, passes: pass, lam3_q, lam3_mt: dn.lam, m, at_q: up };
        if tach_now || closed { return s; }
        mh = nm;
        last = Some(s);
    }
    last.expect("cap >= 1")
}

// =============================== the limits (S5 to S9) ===============================

/// S5 Eq. (10), and its conditioning `k` (the sum of the terms' absolute values over the result's).
pub fn h2(x: f64, y: f64) -> (f64, f64) {
    let a = x * x.ln() / ((1.0 - x) * (x - y));
    let b = y * y.ln() / ((1.0 - y) * (y - x));
    (a + b, (a.abs() + b.abs()) / (a + b).abs())
}
/// The planted `H2` of P-EPS (the first term's sign flipped).
pub fn h2_planted(x: f64, y: f64) -> f64 {
    -(x * x.ln() / ((1.0 - x) * (x - y))) + y * y.ln() / ((1.0 - y) * (y - x))
}

#[derive(Clone, Copy, Debug)]
pub struct Bs { pub eps0: f64, pub eps_y: f64, pub ds: f64, pub r: f64, pub b: f64, pub z_cms: f64, pub z_lhcb: f64, pub pass: bool, pub r_taunu: f64 }

pub const BS_SM: f64 = 3.660e-9;
pub const BS_SM_ERR: f64 = 0.137e-9;
pub const SW2: f64 = 0.23122;
pub const M_BS: f64 = 5.36689;
pub const M_MU: f64 = 0.105658;
pub const ALPHA_EM: f64 = 1.0 / 127.955;
pub const M_BD: f64 = 5.27963;

fn z_of(b: f64, err: f64, m: f64, up: f64, dn: f64) -> f64 {
    let s = if b > m { up } else { dn };
    (b - m) / (s * s + err * err).sqrt()
}

/// The B line at a point: S5 Eqs. (9) to (12), S6's SM rate, the stake's two-sided test against S7 and S8.
pub fn bs(p: &Point, alpha_s_q: f64, m_hpm: f64, sm_rate: f64) -> Bs {
    let tb = p.tb;
    let eps0 = -(2.0 * alpha_s_q * p.mu / (3.0 * PI * p.m3)) * h2(p.mq3 * p.mq3 / (p.m3 * p.m3), p.md3 * p.md3 / (p.m3 * p.m3)).0;
    let eps_y = -(p.at / (16.0 * PI * PI * p.mu)) * h2(p.mq3 * p.mq3 / (p.mu * p.mu), p.mu3 * p.mu3 / (p.mu * p.mu)).0;
    let lt2 = p.yt_hat * p.yt_hat;
    let pre = PI * SW2 * M_BS * M_BS / (ALPHA_EM * p.ma * p.ma * 1.0);
    let ds = pre * eps_y * lt2 * tb.powi(3) / ((1.0 + (eps0 + eps_y * lt2) * tb) * (1.0 + eps0 * tb));
    let r = (1.0 + ds).powi(2) + (1.0 - 4.0 * M_MU * M_MU / (M_BS * M_BS)) * ds * ds;
    let b = sm_rate * r;
    let err = BS_SM_ERR * (sm_rate / BS_SM) * r;
    let z_cms = z_of(b, err, 3.83e-9, 0.447e-9, 0.415e-9);
    let z_lhcb = z_of(b, err, 3.09e-9, 0.484e-9, 0.444e-9);
    let r_taunu = (1.0 - (M_BD * M_BD / (m_hpm * m_hpm)) * tb * tb / (1.0 + eps0 * tb)).powi(2);
    Bs { eps0, eps_y, ds, r, b, z_cms, z_lhcb, pass: z_cms.abs() <= 2.0 && z_lhcb.abs() <= 2.0, r_taunu }
}

/// SOURCES.txt S9: ATLAS's observed `M_h^125` edge, `m_A` (GeV) at tan beta `40 ..= 59`.
pub const ATLAS_EDGE: [f64; 20] = [1826.4, 1839.2, 1850.5, 1864.3, 1875.7, 1886.1, 1895.4, 1906.4, 1915.6, 1926.7,
    1937.7, 1947.1, 1956.6, 1967.1, 1976.0, 1986.1, 1994.7, 2006.0, 2012.3, 2020.0];

/// The edge at `tb`, linear between the read rows; `None` outside `[40, 59]`.
pub fn atlas_edge(tb: f64) -> Option<f64> {
    if !(40.0..=59.0).contains(&tb) { return None; }
    let i = ((tb - 40.0).floor() as usize).min(18);
    let f = tb - 40.0 - i as f64;
    Some(ATLAS_EDGE[i] + f * (ATLAS_EDGE[i + 1] - ATLAS_EDGE[i]))
}

/// The A line: `m_A` above the edge passes; `reversed` is P-CUT.
pub fn a_pass(ma: f64, tb: f64, reversed: bool) -> Option<bool> {
    atlas_edge(tb).map(|e| if reversed { ma <= e } else { ma > e })
}

/// S4 Eq. (9) as HIGGS-1 implements it; `planted` writes `1/6` for `1/12`. Returns `(m_h^2, m_t(Eq. 8))`.
pub fn eq9(ms: f64, tb: f64, mt_pole: f64, a3mz: f64, x: f64, planted: bool) -> (f64, f64) {
    let b3 = 11.0 - 2.0 * 5.0 / 3.0;
    let a3 = a3mz / (1.0 + b3 / (4.0 * PI) * a3mz * (mt_pole * mt_pole / (MZ_S3 * MZ_S3)).ln());
    let mt = mt_pole / (1.0 + 4.0 / (3.0 * PI) * a3);
    let v = 174.1;
    let t = ((ms * ms + mt * mt) / (mt_pole * mt_pole)).ln();
    let x2 = x * x;
    let xx = 2.0 * x2 * (1.0 - x2 / if planted { 6.0 } else { 12.0 });
    let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
    let r = mt * mt / (v * v);
    let k2 = 1.5 * r - 32.0 * PI * a3;
    (MZ_S3 * MZ_S3 * c2b * c2b * (1.0 - 3.0 / (8.0 * PI * PI) * r * t)
        + 3.0 / (4.0 * PI * PI) * mt.powi(4) / (v * v) * (xx / 2.0 + t + k2 / (16.0 * PI * PI) * (xx * t + t * t)), mt)
}

/// `K` by Simpson's rule on `[0, upper]` with `n` intervals (G-K).
pub fn k_simpson(upper: f64, n: usize) -> f64 {
    let f = |x: f64| (2.0 * x.cos()).ln();
    let h = upper / n as f64;
    let mut s = f(0.0) + f(upper);
    for i in 1..n { s += if i % 2 == 1 { 4.0 } else { 2.0 } * f(i as f64 * h); }
    -(s * h / 3.0) / 3f64.sqrt()
}

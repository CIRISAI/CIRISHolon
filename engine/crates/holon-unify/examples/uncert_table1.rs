//! UNCERT-TABLE-1: one table of propagated uncertainty, one row per numerical prediction of `PREDICTIONS.md`.
//! Stake `conformance/UNCERT_TABLE1_STAKE.md`. `cargo run --release -p holon-unify --example uncert_table1`. Std only.
//! What is staked is internal consistency: each recomputed central value reproduces the published figure to its printed digits.
//! Measurement uncertainty is propagated linearly (central differences, independent inputs) from uncertainties a record states;
//! model uncertainty is the spread a record already gives. An input with no uncertainty in any record prints "to be opened".

use holon_unify::cell::{cell_length, species_total};
use holon_unify::order_limit::c_max;
use holon_unify::proton::lifetime_years;
use holon_unify::running::{unification_scale, Config, Inputs, Unification};
use holon_unify::units::{
    ALPHA_EM_INV_MZ, ALPHA_S_MZ, M_PLANCK_GEV, PDG24_ALPHA_EM_INV_MZ, PDG24_ALPHA_S_MZ, PDG24_SIN2_THETA_W_MZ, SIN2_THETA_W_MZ,
};
use holon_unify::links::nonrelativistic_meson;

// Constants of `engine/crates/holon-closure/src/frame.rs` (lines 40 to 57), the module behind `conformance/omega/FRAME_SUMMARY.txt`.
const PLANCK_LENGTH_M: f64 = 1.616255e-35;
const PLANCK_TIME_S: f64 = 5.391247e-44;
const C_M_S: f64 = 2.99792458e8;
const MEGAPARSEC_M: f64 = 3.0857e22;
const JULIAN_YEAR_S: f64 = 3.15576e7;
const HUBBLE_COEFF: f64 = 1.66;
// FRAME_SUMMARY.txt line 1: H0 = 67.4 km/s/Mpc, Omega_Lambda = 0.685 (no uncertainty in any record: to be opened).
const H0: f64 = 67.4;
const OMEGA_L: f64 = 0.685;
// FRAME_JOIN1_STAKE.md R2: NuFIT 6.0 normal ordering dm21 = 7.49e-5, dm31 = 2.513e-3 eV^2; inverted |dm32| = 2.484e-3 (no uncertainty in the record: to be opened).
const DM21_EV2: f64 = 7.49e-5;
const DM31_EV2: f64 = 2.513e-3;
const DM32_IO_EV2: f64 = 2.484e-3;
// units.rs (PDG 2024, "Grand Unified Theories" Eqs. 93.4, 93.5; QCD review): the three inputs' uncertainties.
const SIG_INV_EM: f64 = 0.009;
const SIG_SIN2: f64 = 0.00004;
const SIG_ALPHA_S: f64 = 0.0009;
// conformance/sources/SOURCES1.md, Planck 2018 (arXiv:1807.06209 Table 2): H0 = 67.36 +- 0.54, Omega_Lambda = 0.6847 +- 0.0073; the record centres 67.4 and 0.685 are kept.
const SIG_H0_REL: f64 = 0.54 / 67.36;
const SIG_OL_REL: f64 = 0.0073 / 0.6847;
// SOURCES1.md, PDG 2026: sin^2 theta_W = 0.23122 +- 0.00006 (PDG 2024 above: +-0.00004), alpha_s = 0.1180 +- 0.0009 (PDG 2024 centre 0.1179).
const SIG_SIN2_2026: f64 = 0.00006;
// conformance/baryo/t5/RESULTS.md: Planck eta_B = 6.12 +- 0.04 (x 1e-10).
const SIG_ETA_REL: f64 = 0.04 / 6.12;
// PLACEHOLDER (a bracket, not a measurement): FRAME_JOIN1_STAKE.md the band paragraph: y_tau +-15 %, d +-15 %; local scaling |A| ~ kappa^0.85.
const SIG_Y_REL: f64 = 0.15;
const SIG_D_REL: f64 = 0.15;
const P_LOCAL: f64 = 0.85;
// FRAME_JOIN1_RUN.txt primary row.
const N_STAR: f64 = 1.68561e4;

fn round_sig(x: f64, sig: i32) -> f64 {
    if x == 0.0 {
        return 0.0;
    }
    let e = x.abs().log10().floor() as i32;
    let scale = 10f64.powi(sig - 1 - e);
    let y = (x.abs() * scale + 0.5).floor() / scale;
    if x < 0.0 {
        -y
    } else {
        y
    }
}

fn verdict(ok: bool) -> &'static str {
    if ok {
        "holds"
    } else {
        "FAILS"
    }
}

/// The computed value rounded half away from zero to `sig` digits equals the quoted `expected`.
fn digits(label: &str, value: f64, expected: f64, sig: i32) -> bool {
    let r = round_sig(value, sig);
    let ok = (r - expected).abs() <= 1e-9 * expected.abs();
    println!("    check {:<40} {:.8e} -> {:.8e} (published {:.8e}, {} digits): {}", label, value, r, expected, sig, verdict(ok));
    ok
}

fn within(label: &str, value: f64, expected: f64, tol: f64) -> bool {
    let rel = (value - expected).abs() / expected.abs();
    let ok = rel <= tol;
    println!("    check {:<40} {:.8e} against {:.8e}, relative {:.2e} (bar {:.0e}): {}", label, value, expected, rel, tol, verdict(ok));
    ok
}

fn kj(g_star: f64, v: f64) -> f64 {
    (3.0 / (8.0 * std::f64::consts::PI)).sqrt() * (M_PLANCK_GEV / v).powi(4) / (HUBBLE_COEFF * g_star.sqrt())
}

fn n_now() -> f64 {
    C_M_S / (H0 * 1.0e3 / MEGAPARSEC_M * PLANCK_LENGTH_M)
}

fn n_final() -> f64 {
    n_now() / OMEGA_L.sqrt()
}

fn m_light_mev(n_f: f64) -> f64 {
    M_PLANCK_GEV * (3.0 / (8.0 * std::f64::consts::PI)).powf(0.25) / n_f.sqrt() * 1.0e12
}

/// `[m1, m2, m3]` in meV, normal ordering; `m3 = m_light` for inverted (PDG convention `m2^2 = m3^2 + |dm32|`, `m1^2 = m2^2 - dm21`).
fn masses_mev(l: f64, inverted: bool) -> [f64; 3] {
    masses_with(l, DM21_EV2, if inverted { DM32_IO_EV2 } else { DM31_EV2 }, inverted)
}

/// The same with the splittings (eV^2) given.
fn masses_with(l: f64, dm21: f64, dm3: f64, inverted: bool) -> [f64; 3] {
    let (d21, d3) = (dm21 * 1.0e6, dm3 * 1.0e6);
    if inverted {
        let m2 = (l * l + d3).sqrt();
        [(m2 * m2 - d21).sqrt(), m2, l]
    } else {
        [l, (l * l + d21).sqrt(), (l * l + d3).sqrt()]
    }
}

fn epoch_t_gev(n: f64, g_star: f64) -> f64 {
    M_PLANCK_GEV / (HUBBLE_COEFF * g_star.sqrt() * n).sqrt()
}

fn unif(inputs: Inputs, m_s: f64, tan_beta: f64) -> Unification {
    let mut cfg = Config::stake(m_s);
    cfg.inputs = inputs;
    cfg.tan_beta = tan_beta;
    unification_scale(&cfg).expect("unification scale")
}

fn pdg24() -> Inputs {
    Inputs { inv_alpha_em: PDG24_ALPHA_EM_INV_MZ, sin2_theta_w: PDG24_SIN2_THETA_W_MZ, alpha_s: PDG24_ALPHA_S_MZ }
}

fn shifted(i: usize, sign: f64) -> Inputs {
    let mut x = pdg24();
    match i {
        0 => x.inv_alpha_em += sign * SIG_INV_EM,
        1 => x.sin2_theta_w += sign * SIG_SIN2,
        _ => x.alpha_s += sign * SIG_ALPHA_S,
    }
    x
}

/// The superpartner scale at which `M_U = target` (GeV), tan beta fixed; `M_U` falls as `m_S` rises.
fn m_s_at(target: f64, inputs: Inputs, tan_beta: f64) -> f64 {
    let (mut lo, mut hi) = (200.0f64.ln(), 20000.0f64.ln());
    for _ in 0..30 {
        let mid = 0.5 * (lo + hi);
        if unif(inputs, mid.exp(), tan_beta).m_u > target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (0.5 * (lo + hi)).exp()
}

/// Linear propagation of the three PDG inputs through `f` (central differences at one sigma, independent inputs).
/// Returns the three contributions, their quadrature sum, and whether the up and down responses agree within `10 %` of their sum.
fn propagate(f: &dyn Fn(Inputs) -> f64) -> ([f64; 3], f64, bool) {
    let f0 = f(pdg24());
    let mut c = [0.0f64; 3];
    let mut linear = true;
    for i in 0..3 {
        let up = f(shifted(i, 1.0)) - f0;
        let dn = f(shifted(i, -1.0)) - f0;
        c[i] = 0.5 * (up - dn).abs();
        let tiny = up.abs().max(dn.abs()) < 1.0e-6 * f0.abs();
        if !tiny && (up + dn).abs() > 0.10 * (up.abs() + dn.abs()) {
            linear = false;
        }
    }
    let total = (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]).sqrt();
    (c, total, linear)
}

fn gyr(frames: f64) -> f64 {
    frames * PLANCK_TIME_S / JULIAN_YEAR_S / 1.0e9
}

fn row(n: u32, name: &str, value: &str, inputs: &str, meas: &str, model: &str, measured: &str) {
    println!("row {:>2}: {}", n, name);
    println!("    value: {}", value);
    println!("    inputs: {}", inputs);
    println!("    measurement uncertainty (propagated, linear): {}", meas);
    println!("    model uncertainty: {}", model);
    println!("    measured: {}", measured);
}

fn main() {
    let mut ok = true;
    let mut plants = true;
    let n_f = n_final();
    let nn = n_now();

    println!("=== the table (one common parameter set: H0 = {}, Omega_Lambda = {}, PDG 2024 inputs at M_Z, tan beta 50, DR-bar, two loops)", H0, OMEGA_L);

    // ---- 1 ----
    println!("--- row 1");
    let lam = 3.0 / (n_f * n_f);
    let t1 = digits("1 3 / N^2, cell^-2", lam, 2.849723e-122, 7);
    ok &= t1;
    let lam_rel1 = ((2.0 * SIG_H0_REL).powi(2) + SIG_OL_REL.powi(2)).sqrt();
    row(1, "Dark energy never changes: w = -1, Lambda = 3 / N^2", &format!("w = -1 (by construction); Lambda = {:.6e} per cell squared; N = {:.6e}", lam, n_f), "H0 = 67.4, Omega_Lambda = 0.685 (conformance/omega/FRAME_SUMMARY.txt)", &format!("Planck 2018 (SOURCES1.md) H0 +-0.80 %, Omega_Lambda +-1.07 %, independent: Lambda goes as H0^2 Omega_Lambda, {:.2} %; Planck's two are positively correlated (about 0.9), not applied", 100.0 * lam_rel1), "none: w = -1 is the frame's statement, not a fitted value", "DESI DR3 and Euclid w: to be opened");

    // ---- 2 ----
    println!("--- row 2");
    let two_n_3 = 2.0 * n_f / 3.0;
    let age = two_n_3 * (nn / n_f).atanh();
    let to81 = gyr(two_n_3 * 0.9f64.atanh() - age);
    let to98 = gyr(two_n_3 * 0.99f64.atanh() - age);
    let h_final = H0 * OMEGA_L.sqrt();
    let t2 = digits("2 final Hubble rate H0 sqrt(Omega_L)", h_final, 55.78, 4) & digits("2 time to 0.81, Gyr", to81, 3.41, 3) & digits("2 time to 0.98, Gyr", to98, 17.13, 4) & digits("2 share today (instrument check, an identity)", OMEGA_L, 0.685, 3);
    ok &= t2;
    let h_rel2 = (SIG_H0_REL.powi(2) + (0.5 * SIG_OL_REL).powi(2)).sqrt();
    row(2, "Dark energy's share follows one curve", &format!("share today {}; 0.81 in {:.3} Gyr; 0.98 in {:.3} Gyr; final H = {:.4} km/s/Mpc", OMEGA_L, to81, to98, h_final), "H0 = 67.4, Omega_Lambda = 0.685 (FRAME_SUMMARY.txt); n/N = tanh(3t/2N)", &format!("final H = H0 sqrt(Omega_Lambda): {:.2} % (Planck 2018, SOURCES1.md; H0 0.80 %, Omega_Lambda 1.07 % through the square root, independent; correlation not applied); the times to 0.81 and 0.98 follow N: to be opened", 100.0 * h_rel2), "none stated in a record (the curve is the flat matter-plus-constant expansion); to be opened", "supersample and galaxy-survey H0 and Omega_Lambda: to be opened");

    // ---- 3 ----
    println!("--- row 3");
    let ml = m_light_mev(n_f);
    let no = masses_mev(ml, false);
    let io = masses_mev(ml, true);
    let s_no: f64 = no.iter().sum();
    let s_io: f64 = io.iter().sum();
    let t3 = digits("3 lightest mass, meV", ml, 2.24, 3) & digits("3 m2, meV", no[1], 8.94, 3) & digits("3 m3, meV", no[2], 50.18, 4) & digits("3 sum NO, meV", s_no, 61.36, 4) & digits("3 sum IO, meV", s_io, 101.26, 5);
    ok &= t3;
    let pml = masses_mev(20.0, false).iter().sum::<f64>();
    let p_ml = round_sig(pml, 4) != 61.36;
    println!("    plant P-ml: lightest mass 20 meV gives a normal-ordering sum {:.3} meV against 61.36: {}", pml, if p_ml { "caught" } else { "NOT caught" });
    plants &= p_ml;
    let ml_rel = ((0.5 * SIG_H0_REL).powi(2) + (0.25 * SIG_OL_REL).powi(2)).sqrt();
    let sw = |l: f64, d21: f64, d3: f64, inv: bool| masses_with(l, d21, d3, inv).iter().sum::<f64>();
    let dl_no = sw(ml * (1.0 + ml_rel), DM21_EV2, DM31_EV2, false) - s_no;
    let d21_no = sw(ml, DM21_EV2 + 0.19e-5, DM31_EV2, false) - s_no;
    let d31_no = 0.5 * (sw(ml, DM21_EV2, DM31_EV2 + 0.021e-3, false) - sw(ml, DM21_EV2, DM31_EV2 - 0.019e-3, false)).abs();
    let tot_no = (dl_no * dl_no + d21_no * d21_no + d31_no * d31_no).sqrt();
    let dl_io = sw(ml * (1.0 + ml_rel), DM21_EV2, DM32_IO_EV2, true) - s_io;
    let d3_io = sw(ml, DM21_EV2, DM32_IO_EV2 + 0.020e-3, true) - s_io;
    let d21_io = sw(ml, DM21_EV2 + 0.19e-5, DM32_IO_EV2, true) - s_io;
    let tot_io = (dl_io * dl_io + d3_io * d3_io + d21_io * d21_io).sqrt();
    let nf61_no = sw(ml, 7.537e-5, 2.511e-3, false);
    let nf61_io = sw(ml, 7.537e-5, 2.483e-3, true);
    row(3, "Neutrinos in the normal order, and light", &format!("masses {:.2}, {:.2}, {:.2} meV; sum {:.2} meV; inverted-order sum {:.2} meV", no[0], no[1], no[2], s_no, s_io), "N_meas (FRAME_SUMMARY.txt) through m = M_Pl (3/8pi)^(1/4)/sqrt(N); NuFIT 6.0 dm21 = 7.49e-5, dm31 = 2.513e-3, |dm32| = 2.484e-3 eV^2 (FRAME_JOIN1_STAKE.md R2)", &format!("N_meas through H0 and Omega_Lambda (Planck 2018, independent): m_light {:.2} %; NuFIT 6.0 (SOURCES1.md: dm21 +-0.19e-5, dm31 +0.021/-0.019e-3, inverted |dm32| +-0.020e-3): normal sum +-{:.3} meV (N_meas {:.3}, dm21 {:.3}, dm31 {:.3}), inverted sum +-{:.3} meV; NuFIT 6.1 centres (7.537e-5, 2.511e-3, 2.483e-3) shift the sums to {:.2} and {:.2} meV", 100.0 * ml_rel, tot_no, dl_no.abs(), d21_no.abs(), d31_no, tot_io, nf61_no, nf61_io), &format!("the ordering: {:.2} meV (normal) against {:.2} meV (inverted)", s_no, s_io), "sum < 64.2 meV (95 %, LambdaCDM, DESI DR2 BAO + CMB, arXiv:2503.14738; FRAME_JOIN1_STAKE.md J2); 163 meV in w0waCDM");

    // ---- 4, 5, 7: the running ----
    println!("--- rows 4, 5, 7 (RUNNING1: PDG24 inputs, +- the stated uncertainties)");
    let (m_hi, m_lo) = (1.85e16, 1.25e16);
    let e_lo = m_s_at(m_hi, pdg24(), 50.0); // M_U at the epoch's upper edge: the lower partner mass
    let e_hi = m_s_at(m_lo, pdg24(), 50.0);
    let t4 = digits("4 partner scale at M_U = 1.85e16", e_lo, 522.0, 3) & digits("4 partner scale at M_U = 1.25e16", e_hi, 1724.0, 4);
    ok &= t4;
    let (c_lo, tot_lo, lin_lo) = propagate(&|x| m_s_at(m_hi, x, 50.0).ln());
    let (c_hi, tot_hi, lin_hi) = propagate(&|x| m_s_at(m_lo, x, 50.0).ln());
    let tb_lo: Vec<f64> = [45.0, 55.0].iter().map(|&tb| m_s_at(m_hi, pdg24(), tb)).collect();
    let tb_hi: Vec<f64> = [45.0, 55.0].iter().map(|&tb| m_s_at(m_lo, pdg24(), tb)).collect();
    row(4, "Partner particles between 0.5 and 1.7 TeV", &format!("{:.1} to {:.1} GeV", e_lo, e_hi), "alpha_em^-1 = 127.951, sin^2 theta_W = 0.23122, alpha_s = 0.1179 (units.rs, PDG 2024); tan beta 50; epoch 1.25e16 to 1.85e16 GeV (units.rs EPOCH_GEV)",
        &format!("lower edge a factor {:.5} (ln-width parts alpha_em {:.2e}, sin^2 {:.2e}, alpha_s {:.2e}); upper edge a factor {:.5} (alpha_em {:.2e}, sin^2 {:.2e}, alpha_s {:.2e}); inputs independent, PDG correlations to be opened; up/down symmetric in ln: {} {}", tot_lo.exp(), c_lo[0], c_lo[1], c_lo[2], tot_hi.exp(), c_hi[0], c_hi[1], c_hi[2], verdict(lin_lo), verdict(lin_hi)),
        &format!("tan beta 45 to 55 moves the lower edge {:.1} to {:.1} GeV and the upper edge {:.1} to {:.1} GeV; the epoch's own range is the row", tb_lo[0], tb_lo[1], tb_hi[0], tb_hi[1]), "no measurement: the LHC searches this range");

    let u3 = unif(pdg24(), 3000.0, 50.0);
    let u1 = unif(pdg24(), 1000.0, 50.0);
    let t5 = digits("5 1/alpha_U at 3 TeV", u3.inv_u, 26.025, 5) & digits("5 1/alpha_U at 1 TeV", u1.inv_u, 25.18, 4) & digits("5 mismatch |D|/(1/alpha_U) at 3 TeV, percent", 100.0 * u3.d.abs() / u3.inv_u, 0.49, 2);
    ok &= t5;
    let (c5, tot5, lin5) = propagate(&|x| unif(x, 3000.0, 50.0).inv_u);
    let (_c5m, tot5m, lin5m) = propagate(&|x| unif(x, 3000.0, 50.0).m_u);
    let tb5: Vec<f64> = [45.0, 55.0].iter().map(|&tb| unif(pdg24(), 3000.0, tb).inv_u).collect();
    row(5, "One coupling for three forces: 1/26", &format!("1/alpha_U = {:.3} at 3 TeV, {:.3} at 1 TeV; mismatch {:.2} % at 3 TeV", u3.inv_u, u1.inv_u, 100.0 * u3.d.abs() / u3.inv_u), "the three inputs of rows 4 (units.rs)",
        &format!("1/alpha_U at 3 TeV +-{:.4} (alpha_em {:.4}, sin^2 {:.4}, alpha_s {:.4}); M_U at 3 TeV +-{:.3e} GeV; up/down linear: {} {}", tot5, c5[0], c5[1], c5[2], tot5m, verdict(lin5), verdict(lin5m)),
        &format!("tan beta 45 to 55 at 3 TeV: 1/alpha_U {:.3} to {:.3}; partner scale 1 TeV to 3 TeV: {:.3} to {:.3}; threshold, two-loop and high-scale threshold choices: to be opened", tb5[0], tb5[1], u1.inv_u, u3.inv_u), "alpha_s(M_Z) = 0.1179 +- 0.0009 (PDG 2024) is an input; the unified coupling has no direct measurement");

    println!("    PDG 2026 column (SOURCES1.md): sin^2 theta_W +-0.00006 (PDG 2024 +-0.00004), alpha_s 0.1180 +- 0.0009 (PDG 2024 0.1179 +- 0.0009); 1/alpha_U at 3 TeV: sin^2 part {:.4e} (PDG 2024 {:.4e}), alpha_s part {:.4e} unchanged", c5[1] * SIG_SIN2_2026 / SIG_SIN2, c5[1], c5[2]);
    let life = |u: &Unification| lifetime_years(u.m_u, u.inv_u, 1.0).expect("lifetime");
    let (tau3, tau1) = (life(&u3), life(&u1));
    let t7 = digits("7 proton lifetime at 3 TeV, yr", tau3, 2.31e35, 3) & digits("7 proton lifetime at 1 TeV, yr", tau1, 9.05e35, 3);
    ok &= t7;
    let (c7, tot7, lin7) = propagate(&|x| life(&unif(x, 3000.0, 50.0)).ln());
    let tb7: Vec<f64> = [45.0, 55.0].iter().map(|&tb| life(&unif(pdg24(), 3000.0, tb))).collect();
    row(7, "The proton decays", &format!("{:.3e} yr at 3 TeV, {:.3e} yr at 1 TeV (bare formula k = 1)", tau3, tau1), "M_U and 1/alpha_U of rows 4 and 5; m_p = 0.93827 GeV (units.rs); hbar, year (units.rs)",
        &format!("at 3 TeV a factor {:.5} (ln-width parts alpha_em {:.2e}, sin^2 {:.2e}, alpha_s {:.2e}); up/down symmetric in ln: {}", tot7.exp(), c7[0], c7[1], c7[2], verdict(lin7)),
        &format!("tan beta 45 to 55 at 3 TeV: {:.3e} to {:.3e} yr; 1 TeV to 3 TeV: {:.3e} to {:.3e} yr; the prefactor k (order one) and the hadronic matrix element: to be opened", tb7[0], tb7[1], tau1, tau3), "Super-Kamiokande e+ pi0 limit 2.4e34 yr (proton.rs)");
    ok &= lin_lo & lin_hi & lin5 & lin5m & lin7;

    // ---- 6 ----
    println!("--- row 6");
    row(6, "A large ratio of the two Higgs fields", "tan beta 45 to 55 (y_tau 0.4 to 0.7 at 1e16 GeV)", "y_tau at 1e16 GeV by one-loop running from M_Z (FRAME_JOIN1_STAKE.md R3)", "y_tau running 10 to 20 % (FRAME_JOIN1_STAKE.md R3) is model uncertainty; the measured inputs are the tau mass 0.005 % (1776.93 +- 0.09 MeV), the top 0.16 % (172.60 +- 0.27 GeV) and m_b 0.14 % (4.186 +- 0.006 GeV) (SOURCES1.md), so the 15 % on y_tau is entirely model uncertainty; the map to tan beta is carried, not recomputed here", "to be opened (the read that makes the matter excess is the tau coupling; the range is the row)", "heavy Higgs to tau pairs, B_s to two muons: to be opened");

    // ---- 8 ----
    println!("--- row 8");
    let t_first_lo = epoch_t_gev(5.56e4, 106.75);
    let t_first_hi = epoch_t_gev(2.55e4, 106.75);
    let t_susy = epoch_t_gev(N_STAR, 228.75);
    let t8 = digits("8 T at n = 5.56e4, g* = 106.75", t_first_lo, 1.25e16, 3) & digits("8 T at n = 2.55e4, g* = 106.75", t_first_hi, 1.85e16, 3) & digits("11 T* at n = 1.68561e4, g* = 228.75", t_susy, 1.88e16, 3);
    ok &= t8;
    let dt = |t: f64, n: f64, g: f64| 0.5 * (epoch_t_gev(n / (1.0 + SIG_ETA_REL), g) - epoch_t_gev(n / (1.0 - SIG_ETA_REL), g)).abs() / t;
    row(8, "A right-handed neutrino exists; mass at the epoch of matter", &format!("{:.3e} to {:.3e} GeV (first run); {:.3e} GeV (staked run)", t_first_lo, t_first_hi, t_susy), "frames per Hubble time n at the observed excess (CONST_TAU_WALK.md; FRAME_JOIN1_RUN.txt); g* = 106.75 and 228.75; T = M_Pl / sqrt(1.66 sqrt(g*) n)",
        &format!("eta_B 6.12 +- 0.04 (t5/RESULTS.md) gives a relative {:.2} % on T at each end (n proportional to 1/eta); the walk's own numerical precision: to be opened", 100.0 * dt(t_first_lo, 5.56e4, 106.75)), "between the first run (Standard Model g*, 1.25e16 to 1.85e16) and the staked run (supersymmetric g*, 1.88e16); the range is the row", "the matter excess itself, eta_B = 6.12 +- 0.04 e-10");
    let b8 = 1.0 / (1.0 - P_LOCAL / 2.0);
    println!("    T* in the staked run: n* goes as eta^(-{:.3}), so T* goes as eta^({:.3}): {:.2} % from eta_B", b8, 0.5 * b8, 100.0 * 0.5 * b8 * SIG_ETA_REL);

    // ---- 9, 10 ----
    println!("--- rows 9 and 10");
    row(9, "The law of step order", "difference exactly 0 at constant read (an identity of the two-sector model)", "none", "none: an exact identity, not a fitted value", "scope: the model only (campaign 67)", "quantum processors: to be opened");
    row(10, "Matter and antimatter differ by step order, no new phase", "mixing phase needed: none; both sectors read alike give exactly 0 (FRAME_CHECKS1_RESULTS.md)", "none", "none: exact", "none", "DUNE and Hyper-Kamiokande measure the phase: to be opened");

    // ---- 11 ----
    println!("--- row 11");
    let k_susy = kj(228.75, 174.0);
    let n_pred = k_susy / N_STAR;
    let r = n_pred / n_f;
    let t11 = digits("11 N_pred, cells", n_pred, 1.979e61, 4) & digits("11 r = N_pred / N_meas", r, 1.929, 4) & digits("11 margin to the edge (2 - r)/2", (2.0 - r) / 2.0, 0.036, 2);
    ok &= t11;
    let b = 1.0 / (1.0 - P_LOCAL / 2.0);
    let a = P_LOCAL * b;
    let s_meas = b * SIG_ETA_REL;
    let s_model = ((2.0 * a * SIG_Y_REL).powi(2) + (b * SIG_D_REL).powi(2)).sqrt();
    let s_tot = (s_meas * s_meas + s_model * s_model).sqrt();
    let t11b = digits("11 model width of ln r", s_model, 0.5145, 4) & digits("11 measurement width of ln r", s_meas, 0.01137, 4);
    ok &= t11b;
    let nm_rel = (SIG_H0_REL.powi(2) + (0.5 * SIG_OL_REL).powi(2)).sqrt();
    let nm_rel_c = (SIG_H0_REL.powi(2) + (0.5 * SIG_OL_REL).powi(2) + 2.0 * 0.9 * SIG_H0_REL * 0.5 * SIG_OL_REL).sqrt();
    let r_v = r / (246.0f64 / 174.0).powi(4);
    let p_v = !(0.5..=2.0).contains(&r_v);
    println!("    plant P-v: v = 246 GeV gives r = {:.4}: outside [1/2, 2]: {}", r_v, if p_v { "caught" } else { "NOT caught" });
    plants &= p_v;
    row(11, "The origin of matter at the unification scale; the final horizon from the left-over matter", &format!("N_pred = {:.3e} cells, r = {:.4} of N_meas = {:.6e}; margin {:.1} % to the edge 2; T* = {:.3e} GeV", n_pred, r, n_f, 100.0 * (2.0 - r) / 2.0, t_susy), "n* = 1.68561e4 (FRAME_JOIN1_RUN.txt, carried: the walk is not rerun here); K_join = 3.336e65 (g* = 228.75, v = 174); N_meas (FRAME_SUMMARY.txt)",
        &format!("eta_B (0.65 %): width of ln r {:.4}, a factor {:.3}; N_meas (Planck 2018, SOURCES1.md; r goes as H0 Omega_Lambda^(1/2)) {:.2} % independent, {:.2} % with Planck's correlation of about 0.9 (printed, not applied); c, the exponent, K: to be opened; v = 174 is rounded, 246.2197/sqrt 2 = {:.2} GeV shifts r by {:.2} %", s_meas, s_meas.exp(), 100.0 * nm_rel, 100.0 * nm_rel_c, 246.2197 / 2.0f64.sqrt(), 100.0 * ((174.0 / (246.2197 / 2.0f64.sqrt())).powi(4) - 1.0)), &format!("PLACEHOLDER (bracket, not a measurement) y_tau 15 % and d 15 %, through |A| ~ kappa^0.85: width of ln r {:.4}, a factor {:.3} at one sigma (total {:.4}); sampled in JOIN_UNCERT1", s_model, s_model.exp(), s_tot), "N_meas = 1.026028e61 (cosmology, no walk input; Planck 2018 uncertainties above)");

    // ---- 12 ----
    println!("--- row 12");
    let (c50, c55, c60) = (c_max(50.0, 0.5), c_max(55.0, 0.5), c_max(60.0, 0.5));
    let t12 = digits("12 c_max(50)", c50, 0.3508, 4) & digits("12 c_max(55)", c55, 0.3523, 4) & digits("12 c_max(60)", c60, 0.3537, 4);
    ok &= t12;
    let meas12 = [0.35040, 0.35195, 0.35335];
    let within_04 = (round_sig(c50, 4) - meas12[0]).abs() <= 5.0e-4 + 1e-9 && (round_sig(c55, 4) - meas12[1]).abs() <= 5.0e-4 + 1e-9 && (round_sig(c60, 4) - meas12[2]).abs() <= 5.0e-4 + 1e-9;
    println!("    check 12 formula within 0.0005 of the measured 0.35040, 0.35195, 0.35335: {}", verdict(within_04));
    ok &= within_04;
    row(12, "The order coefficient at stronger washout", &format!("{:.4}, {:.4}, {:.4} at washout 50, 55, 60", c50, c55, c60), "closed form (order_limit.rs `c_max`), p = 0.5", "none: no measured input enters the closed form", "formula error about 0.0005 at washout 46; p = 0.3 gives about 0.001 lower (ORDER_LIMIT1_RESULTS.md)", "engine measured 0.35040, 0.35195, 0.35335 (TWO_SECTOR_WALK.md)");

    // ---- 13 ----
    println!("--- row 13");
    let m3 = nonrelativistic_meson(4.0 / 3.0, 1.6);
    let centre = m3 * (3.5196 / nonrelativistic_meson(3.0 / 4.0, 1.6));
    let t13 = within("13 SU(3) meson centre", centre, 3.7238, 5.0e-4);
    ok &= t13;
    row(13, "The strong force on the chain", &format!("{:.4} in units of the coupling (the last digit is read in ARITH1)", centre), "m/g = 1.6, C_F = 4/3 and 3/4, 1.0188, the SU(2) paper value 3.5196 (LINKS1_STAKE.md S5)", "none: no measured input with an uncertainty enters", "the stake's bar is 7 % about the centre, 3.462 to 3.982 (LINKS1_STAKE.md S5); the relativistic correction is the SU(2) ratio", "lattice SU(3) meson 3.782 on the coarsest lattice (LINKS1_RESULTS.md); string pulls 0.749997 (SU(2)), 1.333328 (SU(3))");

    // ---- 14 ----
    println!("--- row 14");
    let k1 = 0.434303;
    let (klo, kmid, khi) = species_total(k1);
    let (llo, lmid, lhi) = (cell_length(klo), cell_length(kmid), cell_length(khi));
    let t14 = digits("14 l low", llo, 3.25, 3) & digits("14 l central", lmid, 3.53, 3) & digits("14 l high", lhi, 3.71, 3);
    ok &= t14;
    let p_k = round_sig(2.0 * klo, 3) != 3.25;
    println!("    plant P-k: l = 2 k gives {:.3} against 3.25: {}", 2.0 * klo, if p_k { "caught" } else { "NOT caught" });
    plants &= p_k;
    row(14, "The size of a cell", &format!("{:.2} to {:.2} Planck lengths, central {:.2}", llo, lhi, lmid), "k1 = 0.434303 nat per boundary cell (CELL1_RESULTS.md convergence table, G = 256); the species rule (cell.rs)", &format!("k1 precision 4e-5 relative (CELL1_RESULTS.md): {:.1e} relative on l", 2.0e-5), &format!("the species rule's low and high counts: half-range {:.3} Planck lengths", 0.5 * (lhi - llo)), "no measurement");

    // ---- 15 ----
    println!("--- row 15");
    row(15, "Four qubits", "stabilizer fidelity at least 0.23636", "conformance/rank/STABFID6B_PREREG.md (carried; not recomputed here)", "none: a bound of the search, not a fitted value", "none", "the search for a state below 0.25 decides multiplicativity");

    // ---- plant: the wrong parameter set ----
    println!("=== plants");
    let wrong = Inputs { inv_alpha_em: ALPHA_EM_INV_MZ, sin2_theta_w: SIN2_THETA_W_MZ, alpha_s: ALPHA_S_MZ };
    let uw = unif(wrong, 3000.0, 50.0);
    let p_set = round_sig(uw.inv_u, 5) != 26.025;
    println!("P-set: the 2018 inputs (units.rs ALPHA_EM_INV_MZ 127.930, ALPHA_S_MZ 0.1180) give 1/alpha_U = {:.4} against 26.025: {}", uw.inv_u, if p_set { "caught" } else { "NOT caught" });
    println!("      (this alpha_s, 0.1180 +- 0.0009, is also the PDG 2026 value; the plant differs from the staked set only by its 1/alpha_em 127.930)");
    plants &= p_set;

    println!("=== branches");
    if !plants {
        println!("B1: a plant was not caught: instrument fault; the table is not read");
    } else if ok {
        println!("B2: every recomputed central value reproduces its published figure to its printed digits; every up/down response is linear");
    } else {
        println!("B3: a recomputed figure does not reproduce its published digits, or a response is not linear; see the lines marked FAILS");
    }
}

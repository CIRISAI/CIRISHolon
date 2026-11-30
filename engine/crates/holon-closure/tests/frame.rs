//! The frame arithmetic, tested. Every number `OBJECT.md` "The frame" and the registry state
//! about the universe as a grid of frames is computed by `holon_closure::frame` and pinned
//! here with its expected value.
//!
//! Expected values were worked out by hand from the stated inputs (H0 = 67.4 km/s/Mpc,
//! Omega_Lambda = 0.685) BEFORE the module was written; the constants behind them were typed
//! from memory of the CODATA 2018 tables and are checked only by the internal consistency
//! tests below (the referee, the identities, the cross-agreement of cell and frame with c).
//!
//! The OUTSIDE REFEREE is the standard flat matter-plus-constant Friedmann age
//! `t0 = integral_0^1 da / (a H(a))`, `H(a) = H0 sqrt(Om / a^3 + OL)`, by Simpson's rule at
//! 1e5 steps. It shares no code with the closed form `(2N/3) atanh(n/N)`.

use holon_closure::frame::*;

const H0: f64 = 67.4;
const OL: f64 = 0.685;

fn close(got: f64, want: f64, tol: f64, what: &str) {
    let rel = ((got - want) / want).abs();
    assert!(rel <= tol, "{what}: got {got:e}, want {want:e}, relative error {rel:e} > {tol:e}");
}

fn uni() -> Universe {
    Universe::new(H0, OL).expect("the registry's inputs are in domain")
}

#[test]
fn the_registry_numbers_at_h0_67_4_and_ol_0_685() {
    let s = uni().summary();
    close(s.n, 8.492e60, 1e-3, "n");
    close(s.n_final, 1.026e61, 1e-3, "N");
    close(s.n_over_n_final, 0.8276, 1e-3, "n/N");
    close(s.lambda_cell_units, 2.850e-122, 1e-3, "Lambda in cell units");
    close(s.lambda_per_m2, 1.091e-52, 1e-3, "Lambda per m^2");
    close(s.age_frames, 8.076e60, 1e-3, "age in frames");
    close(s.age_gyr, 13.80, 5e-3, "age in Gyr");
    close(s.to_090_frames, 1.995e60, 1e-3, "frames to 0.90 N");
    close(s.to_099_frames, 1.003e61, 1e-3, "frames to 0.99 N");
    close(s.to_0999_frames, 1.792e61, 1e-3, "frames to 0.999 N");
    close(s.to_090_gyr, 3.4, 5e-3, "Gyr to 0.90 N");
    close(s.to_099_gyr, 17.1, 5e-3, "Gyr to 0.99 N");
    close(s.to_0999_gyr, 30.6, 5e-3, "Gyr to 0.999 N");
    close(s.n_frames_gyr, 17.53, 5e-3, "N frames in Gyr");
    close(s.capacity_nats, 3.307e122, 1e-3, "record capacity");
    close(s.written_fraction, 0.685, 1e-3, "record written fraction");
    close(s.cell_m, 1.616255e-35, 1e-12, "cell");
    close(s.frame_s, 5.391247e-44, 1e-12, "frame");
}

#[test]
fn the_reversal_periods() {
    close(reversal_period_frames(PROTON_GEV).unwrap(), 1.30e19, 1e-2, "proton");
    close(reversal_period_frames(ELECTRON_GEV).unwrap(), 2.39e22, 1e-2, "electron");
}

#[test]
fn cells_and_frames_are_lengths_and_times_in_units() {
    close(cells(PLANCK_LENGTH_M * 7.0).unwrap(), 7.0, 1e-12, "seven cells");
    close(frames(PLANCK_TIME_S * 9.0).unwrap(), 9.0, 1e-12, "nine frames");
    // light is one cell per frame, to the precision of the typed constants
    close(PLANCK_LENGTH_M / PLANCK_TIME_S, C_M_S, 1e-5, "cell / frame = c");
}

#[test]
fn identity_dark_energy_fraction_is_tanh_squared() {
    let n_final = uni().n_final();
    for &t in &[0.0, 1e58, 3e59, 8.076e60, 2e61, 1e62] {
        let n = horizon_fraction_at(t, n_final).unwrap() * n_final;
        let lhs = dark_energy_fraction(n, n_final).unwrap();
        let rhs = (3.0 * t / (2.0 * n_final)).tanh().powi(2);
        assert!((lhs - rhs).abs() <= 1e-12 * rhs.max(1e-300) + 1e-300, "t = {t:e}: {lhs:e} vs {rhs:e}");
    }
}

#[test]
fn identity_age_inverts_the_horizon_fraction() {
    let u = uni();
    for &t in &[1e58, 3e59, 8.076e60, 2e61] {
        let n = horizon_fraction_at(t, u.n_final()).unwrap() * u.n_final();
        close(age_frames(n, u.n_final()).unwrap(), t, 1e-12, "age of the horizon at t");
    }
}

#[test]
fn identity_lambda_times_n_squared_is_three() {
    let nf = uni().n_final();
    close(lambda_cell_units(nf).unwrap() * nf * nf, 3.0, 1e-12, "Lambda N^2");
}

#[test]
fn identity_dark_energy_density_in_planck_units() {
    let u = uni();
    let d = dark_energy_density_planck(u.n(), OL).unwrap();
    close(d, (3.0 / (8.0 * std::f64::consts::PI)) * OL / (u.n() * u.n()), 1e-12, "formula");
    close(d, 1.134e-123, 1e-3, "value");
}

/// The standard flat matter-plus-constant age in units of 1/H0, by Simpson's rule.
/// `1 / (a E(a))` with `E = sqrt(Om/a^3 + OL)` is `sqrt(a) / sqrt(Om + OL a^3)`.
fn simpson_age_in_hubble_times(ol: f64, steps: usize) -> f64 {
    let om = 1.0 - ol;
    let f = |a: f64| if a == 0.0 { 0.0 } else { a.sqrt() / (om + ol * a * a * a).sqrt() };
    let h = 1.0 / steps as f64;
    let mut s = f(0.0) + f(1.0);
    for i in 1..steps {
        s += f(i as f64 * h) * if i % 2 == 1 { 4.0 } else { 2.0 };
    }
    s * h / 3.0
}

#[test]
fn referee_the_age_against_simpson_on_the_friedmann_integral() {
    let u = uni();
    let simpson = simpson_age_in_hubble_times(OL, 100_000);
    // age in frames / frames per Hubble time = age in Hubble times; n IS 1/H0 in frames
    // to the precision of the typed constants (cell / c vs the frame).
    let closed = u.age_frames() / u.n();
    close(closed, simpson, 1e-6, "closed form vs Simpson");
}

#[test]
fn referee_the_age_against_the_measured_13_8_billion_years() {
    // 13.8 Gyr is from memory of the published age; stated here as such.
    close(uni().summary().age_gyr, 13.8, 5e-3, "age vs 13.8 Gyr");
}

#[test]
fn plant_a_wrong_closed_form_fails_the_simpson_referee() {
    // The wrong form tanh(t / N) in place of tanh(3t / 2N): its inverse is N atanh(n / N)
    // where the right one is (2N/3) atanh(n / N). It must miss Simpson by more than 1 %.
    let u = uni();
    let wrong = u.n_final() * (u.n() / u.n_final()).atanh();
    let simpson = simpson_age_in_hubble_times(OL, 100_000) * u.n();
    let miss = ((wrong - simpson) / simpson).abs();
    assert!(miss > 0.01, "the planted form should be caught, miss = {miss:e}");
    // and the right one is not
    let right = u.age_frames();
    assert!(((right - simpson) / simpson).abs() < 1e-5);
}

#[test]
fn the_epoch_from_the_matter_excess() {
    for &(c, eff, n, t) in &[
        (0.30, 0.03, 7.08e4, 1.11e16),
        (0.35, 0.1, 2.75e5, 5.62e15),
        (0.30, 0.003, 7.08e3, 3.50e16),
    ] {
        let e = epoch_from_excess(6.1e-10, c, eff, 106.75).unwrap();
        close(e.n_frames_per_hubble_time, n, 1e-2, "epoch n");
        close(e.temperature_gev, t, 1e-2, "epoch T");
        close(e.hubble_rate_gev, PLANCK_MASS_GEV / e.n_frames_per_hubble_time, 1e-12, "H = M_Pl / n");
        close(e.bias, c / (2.0 * e.n_frames_per_hubble_time), 1e-12, "bias c / 2n");
    }
}

#[test]
fn the_temperature_and_the_frame_count_are_inverses() {
    let n = frames_per_hubble_time_at(1.0e16, 106.75).unwrap();
    close(epoch_temperature_gev(n, 106.75).unwrap(), 1.0e16, 1e-12, "T round trip");
}

#[test]
fn the_order_bias_is_c_over_two_n() {
    close(order_bias(0.3, 1.0e4).unwrap(), 1.5e-5, 1e-12, "bias");
}

#[test]
fn horizon_fraction_goes_to_one_and_frames_until_agree_with_age() {
    let u = uni();
    // frames until the horizon reaches the fraction it has now is zero
    let now = u.n() / u.n_final();
    assert!(frames_until_fraction(u.n(), u.n_final(), now).unwrap().abs() < 1e-6 * u.n());
    // age(0.9 N) - age(now) is the same number
    let a = age_frames(0.9 * u.n_final(), u.n_final()).unwrap() - u.age_frames();
    close(frames_until_fraction(u.n(), u.n_final(), 0.9).unwrap(), a, 1e-9, "until 0.9");
}

#[test]
fn refusals() {
    use FrameRefusal::*;
    assert!(matches!(cells(f64::NAN), Err(NotFinite(_))));
    assert!(matches!(cells(f64::INFINITY), Err(NotFinite(_))));
    assert!(matches!(cells(-1.0), Err(Negative(_))));
    assert!(matches!(frames(-1.0), Err(Negative(_))));
    assert!(matches!(reversal_period_frames(0.0), Err(NotPositive(_))));
    assert!(matches!(reversal_period_frames(-0.9), Err(NotPositive(_))));
    assert!(matches!(horizon_cells(0.0), Err(NotPositive(_))));
    assert!(matches!(horizon_cells(f64::NAN), Err(NotFinite(_))));
    for ol in [0.0, 1.0, -0.2, 1.5, f64::NAN] {
        assert!(final_horizon_cells(8.0e60, ol).is_err(), "omega_lambda {ol}");
        assert!(Universe::new(67.4, ol).is_err());
    }
    assert!(Universe::new(-67.4, 0.685).is_err());
    assert!(lambda_cell_units(0.0).is_err());
    assert!(dark_energy_fraction(2.0, 1.0).is_err(), "n > N");
    assert!(horizon_fraction_at(-1.0, 1.0e61).is_err());
    assert!(age_frames(1.0e61, 1.0e61).is_err(), "n = N is never reached");
    assert!(age_frames(2.0e61, 1.0e61).is_err());
    let u = uni();
    assert!(matches!(frames_until_fraction(u.n(), u.n_final(), 1.0), Err(OutOfRange(_))));
    assert!(matches!(frames_until_fraction(u.n(), u.n_final(), 1.5), Err(OutOfRange(_))));
    assert!(matches!(frames_until_fraction(u.n(), u.n_final(), 0.5), Err(OutOfRange(_))), "below the present fraction");
    assert!(epoch_from_excess(0.0, 0.3, 0.03, 106.75).is_err());
    assert!(epoch_from_excess(6.1e-10, 0.3, -0.03, 106.75).is_err());
    assert!(epoch_from_excess(6.1e-10, 0.3, 0.03, f64::NAN).is_err());
    assert!(frames_per_hubble_time_at(0.0, 106.75).is_err());
    assert!(order_bias(0.3, 0.0).is_err());
}

// ---- the two ends joined (OBJECT.md "The frame", DERIVE_N_NOTE.md "The seesaw chain") ----
//
// Expected values are the documents' own figures, worked there by hand: `N x n* = 4.883e65`,
// `n* = 4.76e4` at `N = 1.026e61`, the epoch temperature `1.35e16` GeV, and the seesaw mass
// `2.24` meV. The electroweak scale is `v = 174` GeV and `g* = 106.75`, as the existing epoch
// tests use.

#[test]
fn the_joining_product_is_fixed_by_the_electroweak_scale() {
    let p = joining_product(ELECTROWEAK_V_GEV, G_STAR_SM).unwrap();
    close(p, 4.883e65, 1e-3, "N x n*");
    // it goes as v to the minus four: doubling v divides it by sixteen
    let p2 = joining_product(2.0 * ELECTROWEAK_V_GEV, G_STAR_SM).unwrap();
    close(p / p2, 16.0, 1e-12, "v^-4");
}

#[test]
fn the_origin_count_follows_from_the_end_count() {
    let n_star = n_star_for(uni().n_final(), ELECTROWEAK_V_GEV, G_STAR_SM).unwrap();
    close(n_star, 4.76e4, 2e-3, "n*");
    // and the epoch it names is the document's: 1.35e16 GeV
    close(epoch_temperature_gev(n_star, G_STAR_SM).unwrap(), 1.35e16, 2e-3, "T*");
    // the product of the two ends is the joining product, to the last digit
    close(n_star * uni().n_final(), joining_product(ELECTROWEAK_V_GEV, G_STAR_SM).unwrap(), 1e-12, "n* N");
}

#[test]
fn the_seesaw_mass_at_the_epoch_is_dark_energys_scale() {
    let n_star = n_star_for(uni().n_final(), ELECTROWEAK_V_GEV, G_STAR_SM).unwrap();
    let m_ev = seesaw_mass_ev(n_star, ELECTROWEAK_V_GEV, G_STAR_SM).unwrap();
    close(m_ev, 2.24e-3, 3e-3, "seesaw mass in eV (2.24 meV)");
    // rho_Lambda^(1/4) from the engine's own density, in eV: the same number, within the
    // document's rounding. Planck mass in eV times (density in Planck units)^(1/4).
    let rho = dark_energy_density_planck(uni().n(), OL).unwrap();
    close(rho.powf(0.25) * PLANCK_MASS_GEV * 1.0e9, 2.2404e-3, 2e-3, "rho_Lambda^(1/4)");
}

#[test]
fn the_joining_functions_refuse_what_is_out_of_domain() {
    assert!(joining_product(0.0, G_STAR_SM).is_err());
    assert!(joining_product(-174.0, G_STAR_SM).is_err());
    assert!(joining_product(174.0, 0.0).is_err());
    assert!(joining_product(f64::NAN, G_STAR_SM).is_err());
    assert!(n_star_for(0.0, 174.0, 106.75).is_err());
    assert!(n_star_for(-1.0, 174.0, 106.75).is_err());
    assert!(seesaw_mass_ev(0.0, 174.0, 106.75).is_err());
    assert!(seesaw_mass_ev(4.76e4, 0.0, 106.75).is_err());
    assert!(seesaw_mass_ev(f64::INFINITY, 174.0, 106.75).is_err());
}

#[test]
fn the_summary_rows_are_the_registrys_twenty_one_in_order() {
    let rows = uni().summary().rows();
    let names: Vec<&str> = rows.iter().map(|r| r.0).collect();
    assert_eq!(names.len(), 21);
    assert_eq!(&names[..4], ["h0", "omega_lambda", "cell", "frame"]);
    assert_eq!(names[20], "dark_energy_density_planck");
    let get = |n: &str| rows.iter().find(|r| r.0 == n).unwrap().1;
    close(get("n_final"), 1.026028e61, 1e-6, "n_final row");
    close(get("record_written_fraction"), 0.685, 1e-3, "written fraction row");
    close(get("age_gyr"), 13.796, 1e-3, "age row");
}

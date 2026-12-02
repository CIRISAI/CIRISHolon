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

// ---- the scale factor and the growth of structure, for the ladder's cosmic web ----

#[test]
fn the_scale_factor_is_one_today_and_the_inverse_returns() {
    let u = uni();
    close(u.scale_factor_at(u.age_frames()), 1.0, 1e-12, "a at today's age");
    for a in [0.1, 0.3, 0.5, 1.0, 1.6] {
        close(u.scale_factor_at(u.age_at_scale_factor(a)), a, 1e-12, "a round trip");
    }
    // redshift 1 (a = 0.5) was 5.9 billion years after the start
    close(Universe::frames_to_gyr(u.age_at_scale_factor(0.5)), 5.9, 2e-2, "age at z = 1");
    // matter era: a grows as t^(2/3)
    let t = Universe::gyr_to_frames(0.2);
    close(u.scale_factor_at(2.0 * t) / u.scale_factor_at(t), 2f64.powf(2.0 / 3.0), 1e-3, "a ~ t^(2/3)");
    // and it obeys the Friedmann equation: (da/dt / a)^2 = H0^2 (Om / a^3 + OL), H0 = 1 / n frames
    let t0 = u.age_frames();
    let h = 1.0e-4 * t0;
    let a = u.scale_factor_at(t0);
    let dadt = (u.scale_factor_at(t0 + h) - u.scale_factor_at(t0 - h)) / (2.0 * h);
    let hubble = dadt / a * u.n();
    close(hubble, 1.0, 1e-6, "H / H0 today");
}

/// The referee for the growth factor shares no code with it: the growth equation
/// `D'' + (3/a + E'/E) D' = 3 Om D / (2 a^5 E^2)` (primes in `a`), integrated by RK4 from the
/// matter era.
#[test]
fn referee_the_growth_factor_against_the_growth_equation() {
    let u = uni();
    let (ol, om) = (OL, 1.0 - OL);
    let e = |a: f64| (om / (a * a * a) + ol).sqrt();
    let de = |a: f64| (e(a * 1.000001) - e(a * 0.999999)) / (a * 2e-6);
    let acc = |a: f64, d: f64, dd: f64| 1.5 * om * d / (a.powi(5) * e(a) * e(a)) - (3.0 / a + de(a) / e(a)) * dd;
    let (mut a, mut d, mut dd) = (1e-3, 1e-3, 1.0);
    let mut at_half = 0.0;
    let h = 2e-5_f64;
    while a < 1.0 - 1e-12 {
        let step = h.min(1.0 - a);
        let (k1d, k1v) = (dd, acc(a, d, dd));
        let (k2d, k2v) = (dd + 0.5 * step * k1v, acc(a + 0.5 * step, d + 0.5 * step * k1d, dd + 0.5 * step * k1v));
        let (k3d, k3v) = (dd + 0.5 * step * k2v, acc(a + 0.5 * step, d + 0.5 * step * k2d, dd + 0.5 * step * k2v));
        let (k4d, k4v) = (dd + step * k3v, acc(a + step, d + step * k3d, dd + step * k3v));
        d += step / 6.0 * (k1d + 2.0 * k2d + 2.0 * k3d + k4d);
        dd += step / 6.0 * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
        a += step;
        if at_half == 0.0 && a >= 0.5 {
            at_half = d;
        }
    }
    close(u.growth_factor(0.5), at_half / d, 2e-3, "D(0.5) / D(1)");
    close(u.growth_factor(1.0), 1.0, 1e-12, "D(1)");
    // the known value for these densities: structure had grown to 0.61 of today's by redshift 1
    close(u.growth_factor(0.5), 0.61, 3e-2, "D(0.5) against the published ~0.61");
    // early on, D is proportional to a
    close(u.growth_factor(0.01) / u.growth_factor(0.02), 0.5, 3e-3, "D ~ a in the matter era");
}

#[test]
fn the_horizon_step_reproduces_the_closed_form() {
    let nf = 1.026e61;
    let (mut f, mut t) = (0.0, 0.0);
    let h = nf / 100.0;
    for _ in 0..400 {
        f = horizon_fraction_step(f, h, nf).unwrap();
        t += h;
    }
    assert!((f - horizon_fraction_at(t, nf).unwrap()).abs() < 1e-9);
    assert!(horizon_fraction_step(1.0, 1.0, nf).is_err());
    assert!(horizon_fraction_step(0.5, -1.0, nf).is_err());
    assert!(horizon_fraction_step(0.5, 1.0, 0.0).is_err());
}

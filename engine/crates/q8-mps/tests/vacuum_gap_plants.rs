//! VACUUM-GAP-1: the plants' verdicts and the staked-run whitelist, as functions of numbers.
//! Written BEFORE the code (`q8_mps::campaign` does not exist when this file is first committed).
//!
//! The fire rules are the ones typed in `conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md`
//! and the draft's section 5; the synthetic gaps below are built from the box law with the continuum
//! formula's masses, so a plant must fire on the right data and stay silent on each wrong one.
use q8_mps::campaign::{formula_mass, plants_p12, plant_p3, staked_run_allowed, Run};
use q8_mps::schwinger::free_gap_exact;

const SIZES: [usize; 3] = [98, 120, 140];

fn box_gaps(x: f64, m: f64, scale: f64) -> Vec<f64> {
    // M(N) = m + c/N^2 with c = scale * pi^2 x / (2 m)
    let c = scale * std::f64::consts::PI.powi(2) * x / (2.0 * m);
    SIZES.iter().map(|&n| m + c / (n as f64 * n as f64)).collect()
}

#[test]
fn the_formula_gives_the_papers_values_at_x_49() {
    let m0 = 1.0 / std::f64::consts::PI.sqrt();
    assert!((formula_mass(49.0, -0.25) - m0).abs() < 1e-12, "mu = -1/4 is the massless chain");
    assert!((formula_mass(49.0, 0.0) - 0.596055).abs() < 2e-6);
    assert!((formula_mass(49.0, 0.25) - 0.628043).abs() < 2e-6);
}

#[test]
fn p1_and_p2_fire_on_data_that_follows_the_formula() {
    let g = |mu| box_gaps(49.0, formula_mass(49.0, mu), 0.9);
    let r = plants_p12(49.0, &SIZES, &g(-0.25), &g(0.0), &g(0.25));
    assert!(r.p1_fires && r.p2_fires, "{r:?}");
    assert!((r.d_zero_minus_massless - 0.031865).abs() < 2e-4);
    assert!((r.d_plus_minus_massless - 0.063853).abs() < 4e-4);
}

#[test]
fn p1_is_silent_when_the_wrong_sign_is_swapped_in_and_p2_when_there_is_no_shift() {
    let g = |mu| box_gaps(49.0, formula_mass(49.0, mu), 0.9);
    // the +1/4 and -1/4 chains exchanged: the ordering fails and the sign of the difference is reversed
    let swapped = plants_p12(49.0, &SIZES, &g(0.25), &g(0.0), &g(-0.25));
    assert!(!swapped.p1_fires && !swapped.p2_fires, "{swapped:?}");
    // all three chains equal (no hidden mass): the differences are 0, outside both windows
    let flat = plants_p12(49.0, &SIZES, &g(0.0), &g(0.0), &g(0.0));
    assert!(!flat.p1_fires && !flat.p2_fires, "{flat:?}");
    // a shift twice as large as the formula's (a normalisation error): P1 and P2 both fail
    let twice = |mu: f64| box_gaps(49.0, formula_mass(49.0, 0.0) + 2.0 * (formula_mass(49.0, mu) - formula_mass(49.0, 0.0)), 0.9);
    let t = plants_p12(49.0, &SIZES, &twice(-0.25), &twice(0.0), &twice(0.25));
    assert!(!t.p1_fires && !t.p2_fires, "{t:?}");
}

#[test]
fn p3_fires_on_the_closed_form_and_is_silent_on_a_one_percent_offset() {
    let sizes = [56usize, 72, 90];
    let ex: Vec<f64> = sizes.iter().map(|&n| free_gap_exact(n, 49.0, 4.0) / (2.0 * 7.0)).collect();
    let ok = plant_p3(49.0, 4.0, &sizes, &ex);
    assert!(ok.fires, "{ok:?}");
    let off: Vec<f64> = ex.iter().map(|v| v * 1.01).collect();
    assert!(!plant_p3(49.0, 4.0, &sizes, &off).fires);
    // 0.2 % off at one size only: inside the 0.3 % per-size bar, still fires
    let mut one = ex.clone();
    one[1] *= 1.002;
    assert!(plant_p3(49.0, 4.0, &sizes, &one).fires);
    // 0.5 % off at one size only: outside the per-size bar
    let mut bad = ex.clone();
    bad[1] *= 1.005;
    assert!(!plant_p3(49.0, 4.0, &sizes, &bad).fires);
}

fn run(mode: &'static str, n: usize, x: f64, mu: f64, alpha: f64, chi: usize, coulomb: f64, sweeps: usize) -> Run<'static> {
    Run { mode, n, x, mu, alpha, chi, coulomb, sweeps }
}

#[test]
fn only_the_listed_staked_runs_are_allowed() {
    assert!(staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.0, 32, 1.0, 14)));
    assert!(staked_run_allowed(&run("gap", 96, 7.0, -0.25, 0.0, 48, 1.0, 14)));
    assert!(staked_run_allowed(&run("gap", 126, 12.25, -0.25, 0.0, 32, 1.0, 14)));
    // everything else inside the reserve is refused: other N, chi, alpha, mu, x, mode, coulomb, SWEEPS
    assert!(!staked_run_allowed(&run("gap", 60, 7.0, 0.0, 0.0, 32, 1.0, 14)));
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.0, 64, 1.0, 14)));
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.01, 32, 1.0, 14)));
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.1, 0.0, 32, 1.0, 14)));
    assert!(!staked_run_allowed(&run("gap", 70, 12.25, 0.0, 0.0, 32, 1.0, 14)), "mu = 0 at 12.25 is not staked");
    assert!(!staked_run_allowed(&run("gap", 54, 7.5, 0.0, 0.0, 32, 1.0, 14)));
    assert!(!staked_run_allowed(&run("response", 54, 7.0, 0.0, 0.0, 32, 1.0, 14)), "S3 is deferred");
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.0, 32, 0.0, 14)));
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.0, 32, 1.0, 3)), "sweeps are pinned to 14");
    assert!(!staked_run_allowed(&run("gap", 54, 7.0, 0.0, 0.0, 32, 1.0, 30)));
}

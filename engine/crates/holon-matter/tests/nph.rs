//! STAKES for the `Ensemble::Nph` addition to the core (constant enthalpy: the barostat of
//! `Npt` without the thermostat). Written BEFORE the variant exists; the file does not
//! compile until it does. The addition must not change `Npt` or `Nve` (the existing suite in
//! `src/md.rs` is the witness).
//!
//! Why it exists: direct melting coexistence (a crystal half and a liquid half in one box)
//! finds the melting temperature as the temperature the box relaxes to at constant enthalpy
//! and pressure; with a thermostat the answer would be the thermostat's.

use holon_matter::md::{Ensemble, Potential, SpeciesSim};

const AG: f64 = 107.8682;

fn silver(seed: u64) -> SpeciesSim {
    let mut s = SpeciesSim::fcc(Potential::sc_silver(), AG, 4, 4.09, 300.0, seed).unwrap();
    s.step(5.0, 600, Ensemble::Npt { target_k: 300.0, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 }).unwrap();
    s
}

/// With a barostat time constant of 1e12 fs the box cannot move, so `Nph` is `Nve`: the
/// energies after 200 steps agree to 1e-8 relative.
#[test]
fn nph_with_an_enormous_barostat_time_is_nve() {
    let (mut a, mut b) = (silver(5), silver(5));
    a.step(5.0, 200, Ensemble::Nve).unwrap();
    b.step(5.0, 200, Ensemble::Nph { target_atm: 1.0, tau_p_fs: 1e12, beta_per_gpa: 0.01 }).unwrap();
    let (ea, eb) = (a.total_energy_ev(), b.total_energy_ev());
    assert!(((ea - eb) / ea).abs() < 1e-8, "{ea} vs {eb}");
    assert!((a.box_ang - b.box_ang).abs() < 1e-6 * a.box_ang);
}

/// A real barostat holds the mean pressure at its target and the enthalpy E + P0 V of the
/// system constant to well under kT per atom (the barostat does work (P - P0) dV, second
/// order). Stakes fixed before the first run: |mean P - 1 atm| < 2000 atm over 2000 steps of
/// a 256-atom crystal, and max |H - H0| / N < 1e-3 eV (kT at 300 K is 0.026 eV).
#[test]
fn nph_holds_the_pressure_and_the_enthalpy() {
    let mut s = silver(6);
    // start 3 percent off target in volume so the barostat has work to do
    let p0 = 1.0;
    let h = |s: &SpeciesSim| s.total_energy_ev() + p0 * s.volume_a3() / (1.602_176_634e11 / 101_325.0);
    s.try_compute_forces().unwrap();
    let h0 = h(&s);
    let (mut psum, mut cnt, mut dmax) = (0.0, 0, 0.0f64);
    for _ in 0..40 {
        s.step(5.0, 50, Ensemble::Nph { target_atm: p0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 }).unwrap();
        psum += s.pressure_atm();
        cnt += 1;
        dmax = dmax.max((h(&s) - h0).abs() / s.n as f64);
    }
    let pm = psum / cnt as f64;
    eprintln!("mean P {pm:.0} atm, max |dH|/N {dmax:.2e} eV");
    assert!((pm - p0).abs() < 2000.0, "mean pressure {pm}");
    assert!(dmax < 1e-3, "enthalpy drift {dmax} eV/atom");
}

//! Per-substance molecular dynamics: real many-body potentials, one per substance.
//!
//! WHY THIS FILE EXISTS. `mw_water::MwSim` is a correct, refereed simulation of the mW water
//! model, but its other "substances" (Si, Ar, CO2, Fe, Au) only rescale the box and relabel
//! the energy; the force and integration code reads water's constants. And a pair potential
//! cannot represent a metal (no single well depth gives both the melting point and the
//! cohesive energy), which is why metals use many-body, embedded-atom-type potentials.
//! This module simulates each substance with ITS OWN potential:
//!
//! * Stillinger-Weber (two-body plus three-body angular): mW water, silicon.
//! * Sutton-Chen (embedded-atom form): silver, gold, copper.
//!
//! Units throughout the struct: Angstrom, femtosecond, amu, eV. Constructors convert.
//! No temperature clamp anywhere. std only, f64, no threads, no clock, no files.
//!
//! The tests were written BEFORE the code (git history shows the order). Each prints its
//! measured number next to the reference.

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mw_water::MwSim;

    // ---------------------------------------------------------------- Group 1

    #[test]
    fn unit_constants() {
        // Derived from SI (CODATA 2018) independently of the named constants.
        let ev_j = 1.602_176_634e-19_f64;
        let na = 6.022_140_76e23_f64;
        let kcal_per_ev = ev_j * na / 4184.0;
        let kb = 1.380_649e-23 / ev_j;
        let amu_kg = 1.660_539_066_60e-27_f64;
        let amu_a2_fs2_ev = amu_kg * 1e-20 / 1e-30 / ev_j;
        eprintln!("KCAL_PER_EV {} vs {}", KCAL_PER_EV, kcal_per_ev);
        eprintln!("KB_EV       {} vs {}", KB_EV, kb);
        eprintln!("AMU_A2_FS2_EV {} vs {}", AMU_A2_FS2_EV, amu_a2_fs2_ev);
        for (a, b) in [(KCAL_PER_EV, kcal_per_ev), (KB_EV, kb), (AMU_A2_FS2_EV, amu_a2_fs2_ev)] {
            assert!(((a - b) / b).abs() < 1e-5, "{} vs {}", a, b);
        }
        assert!(((KCAL_PER_EV - 23.0605) / 23.0605).abs() < 1e-5);
        assert!(((KB_EV - 8.617_333e-5) / 8.617_333e-5).abs() < 1e-5);
        assert!(((AMU_A2_FS2_EV - 103.6427) / 103.6427).abs() < 1e-5);
    }

    fn all_potentials() -> Vec<(&'static str, Potential, f64)> {
        vec![
            ("mW water", Potential::mw_water(), 18.01528),
            ("SW silicon", Potential::sw_silicon(), 28.0855),
            ("SC silver", Potential::sc_silver(), 107.8682),
            ("SC gold", Potential::sc_gold(), 196.966_57),
            ("SC copper", Potential::sc_copper(), 63.546),
        ]
    }

    /// A jittered test configuration for `pot`. The SW sets use a 2x2x2-cell diamond
    /// (64 atoms). The Sutton-Chen sets need box >= 2 r_cut: with the production cutoff of
    /// 2a that is 256 atoms, so the gradient/Newton tests use a 1.5a cutoff and 3x3x3 fcc cells
    /// (108 atoms), the smallest box the minimum-image rule allows. The derivative checks are
    /// cutoff-independent.
    fn test_config(name: &str, pot: Potential, mass: f64) -> SpeciesSim {
        let mut s = match pot {
            Potential::StillingerWeber { .. } => {
                let a = if name.contains("water") { 6.35 } else { 5.431 };
                SpeciesSim::diamond(pot, mass, 2, a, 0.0, 1)
            }
            Potential::SuttonChen { a_ang, .. } => {
                let p = pot.with_r_cut_ang(1.5 * a_ang);
                SpeciesSim::fcc(p, mass, 3, a_ang, 0.0, 1)
            }
        };
        s.displace_random(0.12, 7);
        s
    }

    #[test]
    fn forces_are_minus_gradient() {
        let h = 1e-5;
        for (name, pot, mass) in all_potentials() {
            let mut s = test_config(name, pot, mass);
            s.compute_forces();
            let f0: Vec<[f64; 3]> = (0..s.n).map(|i| [s.fx[i], s.fy[i], s.fz[i]]).collect();
            let mut worst_rel = 0.0f64;
            let mut worst_abs = 0.0f64;
            let mut count = 0;
            for i in 0..s.n {
                for c in 0..3 {
                    let get = |s: &mut SpeciesSim| -> *mut f64 {
                        match c {
                            0 => &mut s.x[i],
                            1 => &mut s.y[i],
                            _ => &mut s.z[i],
                        }
                    };
                    let p = get(&mut s);
                    let orig = unsafe { *p };
                    unsafe { *p = orig + h };
                    s.compute_forces();
                    let ep = s.pot_energy;
                    let p = get(&mut s);
                    unsafe { *p = orig - h };
                    s.compute_forces();
                    let em = s.pot_energy;
                    let p = get(&mut s);
                    unsafe { *p = orig };
                    let fd = -(ep - em) / (2.0 * h);
                    let an = f0[i][c];
                    let err = (fd - an).abs();
                    worst_abs = worst_abs.max(err);
                    if an.abs() > 1e-3 {
                        worst_rel = worst_rel.max(err / an.abs());
                    }
                    assert!(
                        err <= 1e-7 + 1e-5 * an.abs(),
                        "{name}: atom {i} comp {c}: analytic {an} finite-difference {fd}"
                    );
                    count += 1;
                }
            }
            eprintln!(
                "{name}: {} atoms, {count} components, worst |dF| {:.2e} eV/A, worst rel (|F|>1e-3) {:.2e}  (stake 1e-7 abs + 1e-5 rel)",
                s.n, worst_abs, worst_rel
            );
        }
    }

    #[test]
    fn newton_third_law() {
        for (name, pot, mass) in all_potentials() {
            let mut s = test_config(name, pot, mass);
            s.compute_forces();
            let (sx, sy, sz) = (
                s.fx.iter().sum::<f64>(),
                s.fy.iter().sum::<f64>(),
                s.fz.iter().sum::<f64>(),
            );
            let fmax = s.fx.iter().map(|v| v.abs()).fold(0.0, f64::max);
            eprintln!("{name}: sum F = ({sx:.2e}, {sy:.2e}, {sz:.2e}) eV/A, max |F| {fmax:.3} (stake 1e-9)");
            assert!(sx.abs() < 1e-9 && sy.abs() < 1e-9 && sz.abs() < 1e-9, "{name}");
        }
    }

    /// Time steps per species (fs), chosen by this test: the largest of 1, 2, 5 fs that
    /// meets the stake for every species, tried in that order of increasing size; the
    /// chosen values are in the table below and the test prints the drift at both the chosen
    /// step and at twice it, so the stake is seen not to be vacuous.
    fn chosen_dt(name: &str) -> f64 {
        match name {
            "SW silicon" => 1.0,
            "mW water" => 5.0,
            _ => 5.0,
        }
    }

    fn nve_drift(name: &str, pot: Potential, mass: f64, dt: f64, steps: usize) -> (f64, f64) {
        let (mut s, t0) = match pot {
            Potential::StillingerWeber { .. } => {
                let a = if name.contains("water") { 6.35 } else { 5.431 };
                (SpeciesSim::diamond(pot, mass, 2, a, 300.0, 11), 300.0)
            }
            Potential::SuttonChen { a_ang, .. } => {
                (SpeciesSim::fcc(pot, mass, 4, a_ang, 300.0, 11), 300.0)
            }
        };
        s.compute_forces();
        let e0 = s.total_energy_ev();
        let mut worst = 0.0f64;
        for _ in 0..(steps / 100) {
            s.step_nve(dt, 100);
            worst = worst.max((s.total_energy_ev() - e0).abs());
        }
        let _ = t0;
        (worst / e0.abs(), s.kinetic_temp_k())
    }

    #[test]
    fn nve_conserves_energy() {
        for (name, pot, mass) in all_potentials() {
            let dt = chosen_dt(name);
            let (d, tend) = nve_drift(name, pot, mass, dt, 2000);
            let (d2, _) = nve_drift(name, pot, mass, 2.0 * dt, 2000);
            eprintln!(
                "{name}: dt {dt} fs: max |E-E0|/|E| over 2000 steps {d:.2e} (stake 1e-4), end T {tend:.1} K; at dt {} fs: {d2:.2e}",
                2.0 * dt
            );
            assert!(d < 1e-4, "{name}: drift {d}");
        }
    }

    // ---------------------------------------------------------------- Group 2

    #[test]
    fn mw_energy_matches_mwsim() {
        // `MwSim::step_npt` (what `probe_step` calls) rescales the box and every position
        // AFTER its last force evaluation, so `pot_kcal` after `probe_step` belongs to the
        // pre-rescale positions and is stale. `MwSim::step` (public) ends with a force
        // evaluation at the final positions (the thermostat only scales velocities), so
        // after `step` the pair (x, pot_kcal) is current. We use that for the stake, and
        // print the stale `probe_step` difference as information.
        let mut m = MwSim::new(128, 300.0);
        for _ in 0..3 {
            m.probe_step(300.0, 1.0, 3);
        }
        m.step(3);
        let mut s = SpeciesSim::from_positions(
            Potential::mw_water(),
            18.01528,
            m.box_ang,
            m.x.clone(),
            m.y.clone(),
            m.z.clone(),
        );
        s.compute_forces();
        let e_kcal = s.pot_energy * KCAL_PER_EV;
        let rel = ((e_kcal - m.pot_kcal) / m.pot_kcal).abs();
        eprintln!(
            "n {} box {:.4} A: SpeciesSim {:.6} kcal/mol, MwSim.pot_kcal {:.6}, rel diff {:.2e} (stake 1e-6)",
            s.n, m.box_ang, e_kcal, m.pot_kcal, rel
        );
        assert!(rel < 1e-6);
        // Information: the stale reading right after probe_step.
        m.probe_step(300.0, 1.0, 3);
        let mut s2 = SpeciesSim::from_positions(
            Potential::mw_water(),
            18.01528,
            m.box_ang,
            m.x.clone(),
            m.y.clone(),
            m.z.clone(),
        );
        s2.compute_forces();
        let e2 = s2.pot_energy * KCAL_PER_EV;
        eprintln!(
            "after probe_step (stale by the box rescale): SpeciesSim {:.6} vs pot_kcal {:.6}, rel {:.2e}",
            e2,
            m.pot_kcal,
            ((e2 - m.pot_kcal) / m.pot_kcal).abs()
        );
    }
}

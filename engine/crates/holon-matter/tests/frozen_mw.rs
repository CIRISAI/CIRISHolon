//! The two comparisons with the old probe `mw_water::MwSim`, frozen as literals.
//!
//! `holon-matter` must not depend on `holon-render`, so the tests `mw_energy_matches_mwsim`
//! and `mw_observables_match_mwsim` (which used to call `MwSim` live) cannot live here. The
//! numbers `MwSim` produced were recorded ONCE by `holon-render/examples/mwsim_freeze.rs`
//! together with the two 128-molecule configurations they were computed on
//! (`tests/data/mw128_a.cfg`, `mw128_b.cfg`: line 1 the box in Angstrom, then one line per
//! molecule `x y z vx vy vz`, written with `{:?}` so they round-trip exactly).
//!
//! PROVENANCE OF THE LITERALS. `MwSim` is `holon-render/src/mw_water.rs` as of commit
//! 666be32 ("water-cube: a calm 300 K world no longer freezes; probes equilibrated and
//! refereed against published mW water (#51)"), the last commit that touched it; the freeze ran
//! on the tree at dd96958. `MwSim` had ALREADY been refereed against the published mW values
//! by `mw_water::referee_tests::probe_128_is_an_equilibrated_mw_liquid_at_300k`: liquid
//! density 0.997 g/cm3 at 298 K, melting point of ice 274.6 K, enthalpy of vaporisation
//! 10.65 kcal/mol (Molinero and Moore, J. Phys. Chem. B 113, 4008 (2009), Table 1, read from
//! arXiv 0809.2811 on 2026-11-29 by the author of that test; NOT re-read here).
//! The stake is the original one: relative agreement within 1e-6.
//!
//! WRITTEN BEFORE the crate exists, as the first commit of stage 1a; it will not build until
//! the crate does.

use holon_matter::md::{Potential, SpeciesSim, KCAL_PER_EV};

const MW_MASS: f64 = 18.01528;

/// Box (Angstrom) and positions and velocities of a fixture.
fn load(text: &str) -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, [Vec<f64>; 3]) {
    let mut lines = text.lines();
    let l: f64 = lines.next().unwrap().trim().parse().unwrap();
    let (mut x, mut y, mut z) = (vec![], vec![], vec![]);
    let mut v = [vec![], vec![], vec![]];
    for line in lines {
        let f: Vec<f64> = line.split_whitespace().map(|t| t.parse().unwrap()).collect();
        assert_eq!(f.len(), 6, "fixture line");
        x.push(f[0]);
        y.push(f[1]);
        z.push(f[2]);
        v[0].push(f[3]);
        v[1].push(f[4]);
        v[2].push(f[5]);
    }
    (l, x, y, z, v)
}

/// `MwSim::new(128, 300.0)`, then three `probe_step(300.0, 1.0, 3)`, then `step(3)`;
/// `MwSim.pot_kcal` after that, which is current for the stored positions.
const CFG_A_BOX_ANG: f64 = 16.59903879855598;
const CFG_A_POT_KCAL: f64 = -1001.6642424950843;

/// `MwSim::new(128, 300.0)`, then `step(6)`. Everything `MwSim` reports that the world uses:
const CFG_B_BOX_ANG: f64 = 15.659470564675454;
const CFG_B_DENSITY_G_CM3: f64 = 0.9971692078579217;
/// `pot_kcal / n`, kcal/mol per molecule.
const CFG_B_POT_PER_MOLECULE_KCAL: f64 = -4.6487053147416795;
const CFG_B_VIRIAL_KCAL: f64 = 15772.961073901784;

#[test]
fn mw_energy_matches_frozen_mwsim() {
    let (l, x, y, z, _) = load(include_str!("data/mw128_a.cfg"));
    assert_eq!(l, CFG_A_BOX_ANG, "the fixture is the configuration the literal was taken on");
    let mut s = SpeciesSim::from_positions(Potential::mw_water(), MW_MASS, l, x, y, z).unwrap();
    s.compute_forces();
    let e_kcal = s.ledger.potential_ev * KCAL_PER_EV;
    let rel = ((e_kcal - CFG_A_POT_KCAL) / CFG_A_POT_KCAL).abs();
    eprintln!("n {} box {l:.4} A: core {e_kcal:.6} kcal/mol, frozen MwSim {CFG_A_POT_KCAL:.6}, rel {rel:.2e}", s.n);
    assert!(rel < 1e-6);
}

#[test]
fn mw_observables_match_frozen_mwsim() {
    let (l, x, y, z, v) = load(include_str!("data/mw128_b.cfg"));
    assert_eq!(l, CFG_B_BOX_ANG);
    let mut s = SpeciesSim::from_positions(Potential::mw_water(), MW_MASS, l, x, y, z).unwrap();
    s.compute_forces();
    let d = ((s.density_g_cm3() - CFG_B_DENSITY_G_CM3) / CFG_B_DENSITY_G_CM3).abs();
    let coh = s.pot_per_atom_kcal();
    let w = s.ledger.virial_ev * KCAL_PER_EV;
    eprintln!("density {:.6} vs {CFG_B_DENSITY_G_CM3:.6} (rel {d:.1e}); per molecule {coh:.6} vs {CFG_B_POT_PER_MOLECULE_KCAL:.6}; virial {w:.4} vs {CFG_B_VIRIAL_KCAL:.4}", s.density_g_cm3());
    assert!(d < 1e-6);
    assert!(((coh - CFG_B_POT_PER_MOLECULE_KCAL) / CFG_B_POT_PER_MOLECULE_KCAL).abs() < 1e-6);
    assert!(((w - CFG_B_VIRIAL_KCAL) / CFG_B_VIRIAL_KCAL).abs() < 1e-6);
    // pressure and kinetic temperature come out finite for a liquid start
    let [vx, vy, vz] = v;
    s.vx = vx;
    s.vy = vy;
    s.vz = vz;
    assert!(s.kinetic_temp_k().is_finite() && s.pressure_atm().is_finite());
}

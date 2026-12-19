//! The one live cross-check between the old probe and the new core, kept here because this is
//! the only crate that can see both. `holon-matter/tests/frozen_mw.rs` holds the same
//! comparison as frozen literals; this test is deleted with `mw_water` in a later stage.

use holon_matter::md::{Potential, SpeciesSim, KCAL_PER_EV};
use holon_render::mw_water::MwSim;

#[test]
fn core_and_mwsim_agree_on_one_liquid_configuration() {
    let mut m = MwSim::new(128, 300.0);
    m.step(6);
    let mut s = SpeciesSim::from_positions(Potential::mw_water(), 18.01528, m.box_ang, m.x.clone(), m.y.clone(), m.z.clone()).unwrap();
    s.compute_forces();
    let rel = |a: f64, b: f64| ((a - b) / b).abs();
    assert!(rel(s.density_g_cm3(), m.density_g_cm3()) < 1e-6);
    assert!(rel(s.ledger.potential_ev * KCAL_PER_EV, m.pot_kcal) < 1e-6);
    assert!(rel(s.ledger.virial_ev * KCAL_PER_EV, m.virial_kcal) < 1e-6);
}

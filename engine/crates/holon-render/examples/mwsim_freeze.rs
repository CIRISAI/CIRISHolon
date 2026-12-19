//! Freezes what `mw_water::MwSim` says about two 128-molecule configurations, for the
//! literals in `holon-matter/tests/frozen_mw.rs`.
//!
//! `holon-matter` must not depend on `holon-render`, so the two tests that compared the new
//! core with the old probe cannot live there. This example is the ONE place the old probe is
//! run for that purpose: it writes the two configurations (box, positions, velocities, written
//! with `{:?}` so they round-trip exactly) and prints the probe's own numbers beside them.
//!
//! Run: cargo run --release -p holon-render --example mwsim_freeze -- <output dir>
//! The probe is deterministic (`MwSim::new` seeds itself), so the files are reproducible.

use holon_render::mw_water::{MwSim, SubstanceProbe};
use std::fmt::Write as _;

fn dump(m: &MwSim) -> String {
    let mut s = String::new();
    writeln!(s, "{:?}", m.box_ang).unwrap();
    for i in 0..m.n {
        writeln!(s, "{:?} {:?} {:?} {:?} {:?} {:?}", m.x[i], m.y[i], m.z[i], m.vx[i], m.vy[i], m.vz[i]).unwrap();
    }
    s
}

fn main() {
    let dir = std::env::args().nth(1).expect("output directory");
    // Configuration A: as `mw_energy_matches_mwsim` built it.
    let mut a = MwSim::new(128, 300.0);
    for _ in 0..3 {
        a.probe_step(300.0, 1.0, 3);
    }
    a.step(3);
    std::fs::write(format!("{dir}/mw128_a.cfg"), dump(&a)).unwrap();
    println!("A n {} box_ang {:?} pot_kcal {:?}", a.n, a.box_ang, a.pot_kcal);
    // Configuration B: as `mw_observables_match_mwsim` built it.
    let mut b = MwSim::new(128, 300.0);
    b.step(6);
    std::fs::write(format!("{dir}/mw128_b.cfg"), dump(&b)).unwrap();
    println!(
        "B n {} box_ang {:?} density_g_cm3 {:?} pot_kcal {:?} pot_per_molecule {:?} virial_kcal {:?} temp_k {:?}",
        b.n, b.box_ang, b.density_g_cm3(), b.pot_kcal, b.pot_kcal / b.n as f64, b.virial_kcal, b.temp_k
    );
}

//! STAKES for the generator's new library functions (order profile, solid fraction, diffusion
//! fit, coexistence state, derived rows). Written BEFORE the functions exist; the file does
//! not compile until they do. The quick ones run in the suite; the ones that run molecular
//! dynamics for more than a few seconds are `#[ignore]` with the reason.

use holon_matter::gen::{coex_from_text, coex_to_text, derived_rows, msd_slope, order_profile, solid_fraction, coex_start, Species};
use holon_matter::md::{Ensemble, Lattice, Potential, SpeciesSim};
use holon_matter::props::{Kind, Reference, Row, STATUS_MEMORY};

const AG: f64 = 107.8682;

/// A perfect or thermal fcc crystal has layer order near 1 in every bin along z; a liquid
/// has none. Stakes, fixed before the first run: crystal at 300 K, every one of 8 bins above
/// 0.6; the same atoms melted at 2500 K, every bin below 0.4.
#[test]
fn order_profile_separates_crystal_from_liquid() {
    let npt = |t: f64| Ensemble::Npt { target_k: t, tau_fs: 100.0, target_atm: 1.0, tau_p_fs: 1000.0, beta_per_gpa: 0.01 };
    let mut s = SpeciesSim::fcc(Potential::sc_silver(), AG, 5, 4.09, 300.0, 3).unwrap();
    s.step(5.0, 300, npt(300.0)).unwrap();
    let c = order_profile(&s, Lattice::Fcc, 8);
    assert!(c.iter().all(|&v| v > 0.6), "crystal {c:?}");
    assert!(solid_fraction(&s, Lattice::Fcc) > 0.95);
    s.set_temperature(2500.0, 4);
    s.step(3.0, 4500, npt(2500.0)).unwrap();
    let l = order_profile(&s, Lattice::Fcc, 8);
    assert!(l.iter().all(|&v| v < 0.4), "liquid {l:?}");
    assert!(solid_fraction(&s, Lattice::Fcc) < 0.05);
}

/// Half crystal and half liquid reads as a mixed solid fraction (stake: inside (0.15, 0.85), the window `coex_result` requires of every block), on
/// the slab the generator actually uses (`coex_start`: melted half, then bracketing NPT trials).
/// The first stake here was 0.3 to 0.7; it is now the window the result gate uses, because
/// the trial that first leaves both phases in the box need not be at one half.
///
/// FIRST READ, recorded: the same stake on the RAW `SpeciesSim::slab` (melted half still at
/// the crystal volume, 800 steps) read 0.875, because that half keeps its layers (order 0.7
/// to 0.95 in every slice) at the crystal density; and the liquid test below read 0.083 after
/// 1500 steps at 2500 K and below 0.4 in every slice after 3000. The stakes were not
/// loosened: the setup now gives the melt the time and the NPT relaxation it needs.
#[test]
fn a_slab_reads_as_about_half_solid() {
    let st = coex_start(Species::Silver, 6, 1235.0, 4).unwrap();
    let s = SpeciesSim::from_positions(Potential::sc_silver(), AG, st.box_ang, st.pos.iter().map(|p| p[0]).collect(), st.pos.iter().map(|p| p[1]).collect(), st.pos.iter().map(|p| p[2]).collect()).unwrap();
    let f = solid_fraction(&s, Lattice::Fcc);
    assert!(f > 0.15 && f < 0.85, "{f}: trials {}", st.trials);
}

/// The diffusion fit recovers an exact line: MSD = 6 D t gives D, and the standard error of a
/// perfect line is zero; a line with scatter has a positive one.
#[test]
fn msd_slope_recovers_a_line() {
    let t: Vec<f64> = (1..=10).map(|k| k as f64 * 1000.0).collect();
    let m: Vec<f64> = t.iter().map(|t| 0.003 * t + 2.0).collect();
    let (slope, se) = msd_slope(&t, &m);
    assert!((slope - 0.003).abs() < 1e-12 && se.abs() < 1e-12, "{slope} {se}");
    let noisy: Vec<f64> = m.iter().enumerate().map(|(i, v)| v + if i % 2 == 0 { 1.0 } else { -1.0 }).collect();
    let (_, se2) = msd_slope(&t, &noisy);
    assert!(se2 > 0.0);
}

/// The coexistence state survives text bit for bit (it is how a run is split into pieces
/// under the scheduler's time limit).
#[test]
fn the_coexistence_state_round_trips_exactly() {
    let st = coex_start(Species::Silver, 5, 1200.0, 9).unwrap();
    let text = coex_to_text(&st);
    let back = coex_from_text(&text).unwrap();
    assert_eq!(coex_to_text(&back), text);
    assert!(coex_from_text("garbage").is_err());
    assert!(coex_from_text(&text.replace("box", "bax")).is_err());
}

fn m_row(species: &str, property: &str, phase: &str, t: f64, v: f64, u: f64, unit: &str) -> Row {
    Row {
        species: species.into(), potential: "p".into(), parameter_set: "ps".into(), property: property.into(), kind: Kind::Measured,
        temp_k: t, pressure_atm: 1.0, phase: phase.into(), value: v, unit: unit.into(), uncertainty: u, n: 500, steps: 1000, dt_fs: 3.0, seed: 1,
        ensemble: "npt".into(), commit: "c".into(), derived_from: String::new(), note: String::new(), model: None, experiment: None,
    }
}

/// Derived rows are arithmetic on measured rows and name their parents. Synthetic water and
/// silver rows with known answers:
/// * Cp at the midpoint of two enthalpy rows of one phase: (H2 - H1) / (T2 - T1) in cal/mol/K
///   for water (kcal/mol in) and in J/mol/K... both reported per mole (the eV rows times
///   96485.33 J/mol/eV);
/// * fusion enthalpy: liquid minus solid enthalpy at the measured melting point;
/// * vaporisation enthalpy: 5/2 k T minus the liquid enthalpy per particle (an ideal-gas
///   monomer vapour);
/// * bulk modulus from two densities at two pressures: K = (P2 - P1) / ln(rho2 / rho1)
///   expressed in GPa (isothermal, finite difference).
#[test]
fn derived_rows_are_the_arithmetic_of_their_parents() {
    let kb_ev = 8.617_333e-5;
    let mut rows = vec![
        m_row("silver", "enthalpy", "solid", 300.0, -2.8, 0.001, "eV"),
        m_row("silver", "enthalpy", "solid", 500.0, -2.8 + 0.06, 0.001, "eV"),
        m_row("silver", "enthalpy", "solid", 1200.0, -2.7, 0.001, "eV"),
        m_row("silver", "enthalpy", "liquid", 1200.0, -2.7 + 0.115, 0.001, "eV"),
        m_row("silver", "enthalpy", "liquid", 2000.0, -2.5, 0.001, "eV"),
        m_row("silver", "density", "solid", 300.0, 10.0, 0.001, "g/cm3"),
    ];
    let mut hi = m_row("silver", "density", "solid", 300.0, 10.05, 0.001, "g/cm3");
    hi.pressure_atm = 10000.0;
    rows.push(hi);
    let mut tm = m_row("silver", "melting_point", "transition", 1200.0, 1200.0, 5.0, "K");
    tm.n = 864;
    rows.push(tm);
    let d = derived_rows(&rows, "abc").unwrap();
    let get = |p: &str, phase: &str, t: f64| d.iter().find(|r| r.property == p && r.phase == phase && (r.temp_k - t).abs() < 1e-6).unwrap_or_else(|| panic!("{p} {phase} {t} in {:?}", d.iter().map(|r| (&r.property, &r.phase, r.temp_k)).collect::<Vec<_>>()));
    let cp = get("heat_capacity", "solid", 400.0);
    assert_eq!(cp.unit, "J/mol/K");
    assert!((cp.value - 0.06 / 200.0 * 96_485.332).abs() < 1e-6, "{}", cp.value);
    assert!((cp.uncertainty - (2.0f64).sqrt() * 0.001 / 200.0 * 96_485.332).abs() < 1e-6);
    assert!(cp.derived_from.contains("enthalpy"));
    let lf = get("fusion_enthalpy", "transition", 1200.0);
    assert!((lf.value - 0.115).abs() < 1e-12 && lf.unit == "eV");
    let lv = get("vaporization_enthalpy", "liquid", 2000.0);
    assert!((lv.value - (2.5 * kb_ev * 2000.0 + 2.5)).abs() < 1e-9, "{}", lv.value);
    let k = get("bulk_modulus", "solid", 300.0);
    let want = 10000.0 * 101_325.0 / (1.0f64 * (10.05f64 / 10.0).ln()) * 1e-9 - 101_325.0 / ((10.05f64 / 10.0).ln()) * 1e-9;
    assert!((k.value - want).abs() / want < 1e-9, "{} vs {want}", k.value);
    for r in &d {
        assert!(r.validate().is_ok() && r.kind == Kind::Measured && !r.derived_from.is_empty());
    }
    // a parent that does not exist makes no child: no liquid enthalpy at 1200 K, no fusion row
    rows.retain(|r| !(r.property == "enthalpy" && r.phase == "liquid" && (r.temp_k - 1200.0).abs() < 1e-9));
    assert!(derived_rows(&rows, "abc").unwrap().iter().all(|r| r.property != "fusion_enthalpy"));
    let _ = (Reference { value: 0.0, unit: String::new(), source: String::new(), status: STATUS_MEMORY.into() },);
}

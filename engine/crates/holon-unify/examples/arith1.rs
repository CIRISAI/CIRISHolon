//! ARITH-1: the critics' arithmetic recomputed from stated inputs. Stake `conformance/ARITH1_STAKE.md`.
//! `cargo run --release -p holon-unify --example arith1`. Std only.
//! Rounding rule: half away from zero at the last printed digit (`round_sig`).

use holon_unify::cell::{cell_length, species_total};
use holon_unify::group::{groups, Algebra};
use holon_unify::links::nonrelativistic_meson;
use holon_unify::units::M_PLANCK_GEV;

// Constants of `engine/crates/holon-closure/src/frame.rs` (lines 40 to 57), the module that printed `conformance/omega/FRAME_SUMMARY.txt`.
const PLANCK_LENGTH_M: f64 = 1.616255e-35;
const PLANCK_TIME_S: f64 = 5.391247e-44;
const C_M_S: f64 = 2.99792458e8;
const MEGAPARSEC_M: f64 = 3.0857e22;
const JULIAN_YEAR_S: f64 = 3.15576e7;
const HUBBLE_COEFF: f64 = 1.66;

/// Round to `sig` significant digits, half away from zero.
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

/// `value` rounded to `sig` digits equals `expected` (quoted to those digits).
fn digits(label: &str, value: f64, expected: f64, sig: i32) -> bool {
    let r = round_sig(value, sig);
    let ok = (r - expected).abs() <= 1e-9 * expected.abs();
    println!("{:<44} value {:.10e} -> {:.10e} (staked {:.10e}, {} digits): {}", label, value, r, expected, sig, verdict(ok));
    ok
}

/// `value` within a relative `tol` of `expected`.
fn within(label: &str, value: f64, expected: f64, tol: f64) -> bool {
    let rel = (value - expected).abs() / expected.abs();
    let ok = rel <= tol;
    println!("{:<44} value {:.8e}, quoted {:.8e}, relative difference {:.2e} (bar {:.0e}): {}", label, value, expected, rel, tol, verdict(ok));
    ok
}

fn dim_of(a: &Algebra, hw: &Vec<i64>) -> i64 {
    a.weyl_dim_f64(hw).round() as i64
}

fn main() {
    let mut all = true;

    println!("=== M: the lightest meson on the chain (links.rs `nonrelativistic_meson`, m/g = 1.6, 1.0188 the first zero of Ai')");
    let m_over_g = 1.6;
    let m3 = nonrelativistic_meson(4.0 / 3.0, m_over_g);
    let m2 = nonrelativistic_meson(3.0 / 4.0, m_over_g);
    let paper = 3.5196; // Banuls et al., as typed in LINKS1_STAKE.md S5
    let ratio = paper / m2;
    let centre = m3 * ratio;
    let rec = [3.8648, 3.6529, 0.96351, 3.7238];
    let diff_rec = |v: f64, r: f64| {
        let d = round_sig(v, 5) != r;
        println!("      differs from the record's {:.5e} at the last digit: {}", r, d);
        d
    };
    let m1 = digits("M1 SU(3), C_F = 4/3", m3, 3.8647, 5) & diff_rec(m3, rec[0]);
    let m2ok = digits("M2 SU(2), C_F = 3/4", m2, 3.6530, 5) & diff_rec(m2, rec[1]);
    let m3ok = digits("M3 ratio 3.5196 / SU(2)", ratio, 0.96349, 5) & diff_rec(ratio, rec[2]);
    let m4 = digits("M4 centre = SU(3) x ratio", centre, 3.7236, 5) & diff_rec(centre, rec[3]);
    // M5 (instrument check): the record's chain with its own printed intermediates.
    let c3 = 3.2 + 1.0188 * 0.6525;
    let r_rounded = paper / 3.6529;
    let c_rounded = round_sig(c3, 5) * round_sig(r_rounded, 5);
    let m5 = digits("M5a (instrument check) 2m + 1.0188 x 0.6525", c3, 3.8648, 5)
        & digits("M5b 3.5196 / 3.6529", r_rounded, 0.96351, 5)
        & digits("M5c 3.8648 x 0.96351", c_rounded, 3.7238, 5);
    // M6: substance.
    let m6 = within("M6 SU(3)", m3, 3.8648, 5e-4) & within("M6 SU(2)", m2, 3.6529, 5e-4) & within("M6 ratio", ratio, 0.96351, 5e-4) & within("M6 centre", centre, 3.7238, 5e-4);
    // Plant PM: sigma = C_F instead of C_F / 2.
    let plant_m = nonrelativistic_meson(2.0 * 4.0 / 3.0, m_over_g);
    let pm_caught = round_sig(plant_m, 5) != 3.8648;
    println!("PM sigma = C_F (not C_F/2): SU(3) {:.5} against 3.8648: {} (plant {})", plant_m, if pm_caught { "differs" } else { "equal" }, if pm_caught { "caught" } else { "NOT caught" });
    all &= m1 & m2ok & m3ok & m4 & m5 & m6 & pm_caught;
    println!("M summary: digits M1 {} M2 {} M3 {} M4 {}; record chain M5 {}; substance M6 {}", verdict(m1), verdict(m2ok), verdict(m3ok), verdict(m4), verdict(m5), verdict(m6));

    println!("=== G: GROUP-1's count (group.rs `groups()`, `Algebra::irreps_up_to`)");
    let gs = groups();
    let g1 = gs.len() == 30;
    println!("G1 groups() has {} listed algebras (A1-A8, B2-B8, C3-C8, D4-D8, E6, E7, F4, G2; staked 30); E8, also of rank 8, is the thirty-first and is not in groups(): {}", gs.len(), verdict(g1));
    let mut with_rep = 0usize;
    let mut total_irreps = 0usize;
    let mut without: Vec<String> = Vec::new();
    for a in gs.iter() {
        let n = a.irreps_up_to(32.0).iter().filter(|hw| (2..=32).contains(&dim_of(a, hw))).count();
        total_irreps += n;
        if n > 0 {
            with_rep += 1;
        } else {
            without.push(a.name.clone());
        }
    }
    let g2 = with_rep == 29 && without == vec!["E7".to_string()];
    println!("G2 algebras with an irreducible representation of dimension 2 to 32: {} (staked 29); without: {:?} (staked [\"E7\"]): {}", with_rep, without, verdict(g2));
    let g3 = total_irreps == 132;
    println!("G3 irreducible representations of dimension 2 to 32 over the 30: {} (staked 132): {}", total_irreps, verdict(g3));
    let e7 = Algebra::simple('E', 7).unwrap();
    let e7_below = e7.irreps_up_to(55.0).iter().filter(|hw| dim_of(&e7, hw) >= 2).count();
    let e7_min = e7.irreps_up_to(56.0).iter().map(|hw| dim_of(&e7, hw)).filter(|d| *d >= 2).min();
    let g4 = e7_below == 0 && e7_min == Some(56);
    println!("G4 E7: nontrivial irreps of dimension at most 55: {} (staked 0); smallest nontrivial: {:?} (staked Some(56)): {}", e7_below, e7_min, verdict(g4));
    let e8 = Algebra::simple('E', 8).unwrap();
    let e8_below = e8.irreps_up_to(247.0).iter().filter(|hw| dim_of(&e8, hw) >= 2).count();
    let e8_min = e8.irreps_up_to(248.0).iter().map(|hw| dim_of(&e8, hw)).filter(|d| *d >= 2).min();
    let g5 = e8_below == 0 && e8_min == Some(248);
    println!("G5 E8 (the thirty-first, not in groups()): nontrivial irreps of dimension at most 247: {} (staked 0); smallest: {:?} (staked Some(248)): {}", e8_below, e8_min, verdict(g5));
    // Plant PG: E7 searched to 56 must show a representation, so G4's `none below 56` would fail if the bound were moved to 56.
    let pg_caught = e7.irreps_up_to(56.0).iter().filter(|hw| dim_of(&e7, hw) >= 2).count() > 0;
    println!("PG E7 searched to dimension 56 finds a nontrivial irrep: {} (plant {})", pg_caught, if pg_caught { "caught" } else { "NOT caught" });
    println!("G6 52 complex, 50 real, 30 pseudoreal, 4 anomaly-free hits: from the record (conformance/unify/GROUP1_RESULTS.md), not recomputed here");
    all &= g1 & g2 & g3 & g4 & g5 & pg_caught;

    println!("=== C: the cell length (cell.rs `species_total`, `cell_length`)");
    let axes = [0.19387, 0.38874, 0.72030];
    let k1_mean = (axes[0] + axes[1] + axes[2]) / 3.0;
    let c1 = digits("C1 mean of the three axis cuts", k1_mean, 0.4343, 4);
    let k1 = 0.434303; // CELL1_RESULTS.md convergence table, walk mean at G = 256
    let (klo, kmid, khi) = species_total(k1);
    let c2 = digits("C2 k_total low", klo, 2.63, 3) & digits("C2 k_total central", kmid, 3.11, 3) & digits("C2 k_total high", khi, 3.45, 3);
    let (llo, lmid, lhi) = (cell_length(klo), cell_length(kmid), cell_length(khi));
    let c3 = digits("C3 l low = 2 sqrt(k)", llo, 3.25, 3) & digits("C3 l central", lmid, 3.53, 3) & digits("C3 l high", lhi, 3.71, 3);
    let wf = k1 / 8.0;
    let c4 = digits("C4 w_F = k1 / 8", wf, 0.05429, 4) & digits("C4 one Weyl cone, 2 sqrt(w_F)", 2.0 * wf.sqrt(), 0.466, 3);
    let (l_plant_lo, l_plant_hi) = (2.0 * klo, 2.0 * khi);
    let pc_caught = round_sig(l_plant_lo, 3) != 3.25 && round_sig(l_plant_hi, 3) != 3.71;
    println!("PC l = 2 k: {:.3} to {:.3} against 3.25 to 3.71: {}", l_plant_lo, l_plant_hi, if pc_caught { "caught" } else { "NOT caught" });
    println!("C5 the printed k = 2.63 and 3.45 would give l = {:.3} and {:.3}: the unrounded k carries the staked l", cell_length(2.63), cell_length(3.45));
    all &= c1 & c2 & c3 & c4 & pc_caught;

    println!("=== K: kappa alpha / pi at alpha = 1/105 (kappa from LORENTZ1_RESULTS.md and LORENTZ2_RESULTS.md)");
    let alpha = 1.0 / 105.0;
    let f = |kappa: f64| kappa * alpha / std::f64::consts::PI;
    let k1_ok = digits("K1 kappa = -6.5584 (with partners)", f(-6.5584), -1.99e-2, 3);
    let k2_ok = digits("K2 kappa = -3.063 (split walk)", f(-3.063), -9.3e-3, 2);
    let k3_ok = digits("K3 kappa = -4.690 (Cayley walk)", f(-4.690), -1.4e-2, 2);
    let k4_lo = digits("K4 band 0.11 x alpha/pi", 0.11 * alpha / std::f64::consts::PI, 3.3e-4, 2);
    println!("    reported: the record's lower figure 3.5e-4 differs from {:.4e}; it is what alpha = 1/100 gives ({:.4e})", 0.11 * alpha / std::f64::consts::PI, 0.11 * 0.01 / std::f64::consts::PI);
    let k4_hi = digits("K4 band 0.30 x alpha/pi", 0.30 * alpha / std::f64::consts::PI, 9e-4, 1);
    let alpha_plant = 1.0 / 137.036;
    let pk_caught = round_sig(-6.5584 * alpha_plant / std::f64::consts::PI, 3) != -1.99e-2;
    println!("PK alpha = 1/137.036: {:.4e} against -1.99e-2: {}", -6.5584 * alpha_plant / std::f64::consts::PI, if pk_caught { "caught" } else { "NOT caught" });
    all &= k1_ok & k2_ok & k3_ok & k4_lo & k4_hi & pk_caught;

    println!("=== J: the joining constant over n*");
    let kj = |g: f64, v: f64| (3.0 / (8.0 * std::f64::consts::PI)).sqrt() * (M_PLANCK_GEV / v).powi(4) / (HUBBLE_COEFF * g.sqrt());
    let n_star = 1.68561e4; // FRAME_JOIN1_RUN.txt, primary row
    let h0 = 67.4;
    let ol: f64 = 0.685;
    let n_now = C_M_S / (h0 * 1.0e3 / MEGAPARSEC_M * PLANCK_LENGTH_M);
    let n_meas = n_now / ol.sqrt();
    let kj_sm = kj(106.75, 174.0);
    let kj_susy = kj(228.75, 174.0);
    let j1 = digits("J1 joining constant, g* = 106.75", kj_sm, 4.883e65, 4);
    let j2 = digits("J2 coefficient 0.3455 / h, g* = 106.75", (3.0 / (8.0 * std::f64::consts::PI)).sqrt() / (HUBBLE_COEFF * 106.75f64.sqrt()), 0.0201, 3);
        let j3 = digits("J3 joining constant, g* = 228.75", kj_susy, 3.336e65, 4);
    let n_pred = kj_susy / n_star;
    let j4 = digits("J4 N_pred = K_join / n*", n_pred, 1.979e61, 4);
    let j5 = digits("J5 r = N_pred / N_meas", n_pred / n_meas, 1.929, 4);
    let j6 = digits("J6 r with the printed 4.883e65", kj_sm / (n_star * n_meas), 2.823, 4);
    let j7 = digits("J7 margin to the upper edge (2 - r) / 2", (2.0 - n_pred / n_meas) / 2.0, 0.036, 2);
    all &= j1 & j2 & j3 & j4 & j5 & j6 & j7;

    println!("=== H: the horizon, the Hubble radius and 3 / N^2 (H0 = 67.4, Omega_Lambda = 0.685)");
    let ly_m = C_M_S * JULIAN_YEAR_S;
    let h1 = digits("H1 n = c / (H0 cell), cells", n_now, 8.491895e60, 7);
    let h2 = digits("H2 N = n / sqrt(Omega_Lambda), cells", n_meas, 1.026028e61, 7);
    let lam_cells = 3.0 / (n_meas * n_meas);
    let h3 = digits("H3 3 / N^2, cell^-2", lam_cells, 2.849723e-122, 7);
    let h4 = digits("H4 3 / N^2, m^-2", lam_cells / (PLANCK_LENGTH_M * PLANCK_LENGTH_M), 1.090895e-52, 7);
    let horizon_m = n_meas * PLANCK_LENGTH_M;
    let h5 = digits("H5 horizon radius N l_P, m", horizon_m, 1.658e26, 4);
    let horizon_gly = horizon_m / ly_m / 1.0e9;
    let h6 = digits("H6 horizon, billion light-years (instrument check, same quantity as H7)", horizon_gly, 17.5, 3);
    let horizon_gyr_frames = n_meas * PLANCK_TIME_S / JULIAN_YEAR_S / 1.0e9;
    let h7 = digits("H7 N frames in Gyr (FRAME_SUMMARY n_frames_gyr; instrument check, same quantity as H6)", horizon_gyr_frames, 1.752849e1, 7);
    let hubble_ratio = n_now / n_meas;
    let h8 = digits("H8 n / N (instrument check)", hubble_ratio, 0.8276473, 7);
    let hubble_gly = n_now * PLANCK_LENGTH_M / ly_m / 1.0e9;
    let h9 = digits("H9 Hubble radius c / H0, billion light-years", hubble_gly, 14.5, 3);
    // Plant PH: Omega_Lambda left out of N.
    let plant_gly = n_now * PLANCK_LENGTH_M / ly_m / 1.0e9;
    let ph_caught = round_sig(plant_gly, 3) != 17.5;
    println!("PH (instrument check) N = n (no 1/sqrt(Omega_Lambda)): {:.3} billion light-years against 17.5: {}", plant_gly, if ph_caught { "caught" } else { "NOT caught" });
    println!("H10 the observable universe's radius, about 46 billion light-years: from the record, a standard figure not opened, not recomputed here");
    all &= h1 & h2 & h3 & h4 & h5 & h6 & h7 & h8 & h9 & ph_caught;

    println!("=== branches");
    if !(pm_caught && pg_caught && pc_caught && pk_caught && ph_caught) {
        println!("B1: a plant was not caught: instrument fault; nothing is read");
    } else if all {
        println!("B2: every staked figure holds to its quoted digits");
    } else if !(m1 & m2ok & m3ok & m4 & k4_lo & k4_hi) {
        println!("B3: a corrected figure fails (M1 to M4 or K4); the values are on the lines above: SU(3) {:.5}, SU(2) {:.5}, ratio {:.5}, centre {:.5}, K4 lower {:.4e}", m3, m2, ratio, centre, 0.11 * alpha / std::f64::consts::PI);
    } else {
        println!("B4: another staked figure fails; see the lines marked FAILS");
    }
}

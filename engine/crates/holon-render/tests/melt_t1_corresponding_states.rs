//! MELT-T1 (2026-11-29): theory "the melting formula uses the wrong variable".
//!
//! Corresponding states: for a fixed functional form, reduced properties depend only on
//! lambda, so T_melt = eps * t_star(lambda) / k_B, not K * (measured E_coh at the probe's T).
//!
//! STAKES, committed before the first run (never edited after a result):
//!
//! A. Plant: does the code obey corresponding states? Among lambda = 0 species run at the
//!    SAME reduced temperature t* = k_B T / eps, the window-mean reduced cohesive energy
//!    (-E_pot/N)/eps_species and the reduced number density N sigma^3 / V agree within 5 %.
//!    Reduced temperatures: no t* puts all four lambda = 0 species inside the constructor clamp
//!    50..1000 K (Ar/CO2 need t* >= 0.42, Fe/Au need t* <= 0.038). So two pairs are run:
//!    {Ar, CO2} at t* = 0.7 and 1.5; {Fe, Au} at t* = 0.01 and 0.03. The stake is judged per pair
//!    and per t* (all four cells must agree to within 5 % on both quantities).
//!    Equilibration: block means of -E_pot/N over 60 calls differing < 0.5 %, min 3 blocks,
//!    cap 900 calls; then a 120-call window mean. N = 128, probe_step(T, 1 atm, 3).
//! B. (i) water and Si reproduce their anchors (arithmetic). (ii) calibrate t_star(0) on Ar at
//!    83.8 K; STAKE (expected to fail): predicted CO2, Fe, Au melting points all within 25 % of
//!    real (216.6, 1811, 1337 K). (iii) STAKE (expected to fail): the cohesive energy implied
//!    by the eps that gives the real melting point is within 25 % of the real cohesion for both
//!    Fe (99 kcal/mol) and Au (88 kcal/mol).
//! C. Old input depends on probe temperature: for Ar at 50, 300, 1000 K the old input
//!    (-E_pot/N * eps_ratio, kcal/mol) has max/min > 1.10 across the three temperatures, while
//!    eps (a parameter) is identical. The old formula's T_melt is printed at each.

use holon_render::mw_water::{MwSim, SubstanceProbe, SUBSTANCES};

const KB: f64 = 0.001_987_204_259;
const EPS_WATER: f64 = 6.189;
const K_OLD: f64 = 274.6 / 10.05;
const N: usize = 128;
const BLOCK: u32 = 60;
const CAP: u32 = 900;
const WINDOW: u32 = 120;

struct Meas {
    t_real: f64,
    coh_raw: f64,  // -pot_kcal / N, as stored (kcal/mol, see READ)
    rho_n_sig3: f64, // N sigma^3 / V with the species sigma
    t_kin: f64,
    calls: u32,
}

fn measure(id: u32, t_real: f64) -> Meas {
    let mut sim = MwSim::new(N, t_real);
    sim.set_species(id);
    let mut sum = 0.0;
    let mut prev: Option<f64> = None;
    let mut blocks = 0u32;
    let mut calls = 0u32;
    while calls < CAP {
        sim.probe_step(t_real, 1.0, 3);
        calls += 1;
        sum += -sim.pot_kcal / N as f64;
        if calls % BLOCK == 0 {
            let m = sum / BLOCK as f64;
            sum = 0.0;
            blocks += 1;
            let settled = prev.map_or(false, |q| (m - q).abs() <= 0.005 * q.abs().max(1e-9));
            if blocks >= 3 && settled {
                break;
            }
            prev = Some(m);
        }
    }
    let (mut c, mut r, mut t) = (0.0, 0.0, 0.0);
    for _ in 0..WINDOW {
        sim.probe_step(t_real, 1.0, 3);
        c += -sim.pot_kcal / N as f64;
        let v = sim.box_ang.powi(3);
        r += N as f64 * sim.species.sigma.powi(3) / v;
        t += sim.temp_k;
    }
    let w = WINDOW as f64;
    Meas { t_real, coh_raw: c / w, rho_n_sig3: r / w, t_kin: t / w, calls: calls + WINDOW }
}

#[test]
#[ignore = "MELT-T1 stake A: read FAILED on 2026-11-29 (the READ at the end of this file: set_species does not reach the forces); the stake stands as written; run it by name with --ignored"]
fn a_corresponding_states_plant() {
    let pairs: [(&str, [u32; 2], [f64; 2]); 2] =
        [("Ar/CO2", [2, 3], [0.7, 1.5]), ("Fe/Au", [4, 5], [0.01, 0.03])];
    let mut fails: Vec<String> = Vec::new();
    for (name, ids, tstars) in pairs {
        for ts in tstars {
            let mut red_e = Vec::new();
            let mut red_r = Vec::new();
            for id in ids {
                let sp = SUBSTANCES[id as usize];
                let t = ts * sp.eps / KB;
                let m = measure(id, t);
                let e_red = m.coh_raw / sp.eps;
                let e_red_water = m.coh_raw / EPS_WATER;
                eprintln!(
                    "A {name} id{id} t*={ts:.3} T={:.1}K  Tkin={:.1}  (Tkin k/eps_sp={:.4}, k/eps_water={:.4})  \
                     coh_raw={:.4} kcal/mol  coh/eps_sp={:.4}  coh/eps_water={:.4}  N s^3/V={:.4}  calls={}",
                    m.t_real, m.t_kin, KB * m.t_kin / sp.eps, KB * m.t_kin / EPS_WATER,
                    m.coh_raw, e_red, e_red_water, m.rho_n_sig3, m.calls
                );
                red_e.push(e_red);
                red_r.push(m.rho_n_sig3);
            }
            let spread = |v: &[f64]| (v[0] - v[1]).abs() / (0.5 * (v[0] + v[1]));
            let (se, sr) = (spread(&red_e), spread(&red_r));
            eprintln!("A {name} t*={ts}: spread reduced-Ecoh {:.1} %, reduced-density {:.1} %", 100.0 * se, 100.0 * sr);
            if se > 0.05 || sr > 0.05 {
                fails.push(format!("{name} t*={ts}: Ecoh {:.1} %, rho {:.1} %", 100.0 * se, 100.0 * sr));
            }
        }
    }
    assert!(fails.is_empty(), "stake A failed: {fails:?}");
}

#[test]
#[ignore = "MELT-T1 stake B(ii): read FAILED on 2026-11-29, as its own text expected (the READ at the end of this file); the stake stands as written; run it by name with --ignored"]
fn b_corrected_formula_predictions() {
    let sp = |i: usize| SUBSTANCES[i];
    // (i) anchors
    let ts_w = 274.6 * KB / sp(0).eps;
    let ts_si = 1685.0 * KB / sp(1).eps;
    eprintln!("B(i) t_star(23.15)={ts_w:.4} -> water {:.1} K ; t_star(21.0)={ts_si:.4} -> Si {:.1} K (anchor 1685 K)",
        sp(0).eps * ts_w / KB, sp(1).eps * ts_si / KB);
    // (ii) lambda = 0
    let ts0 = 83.8 * KB / sp(2).eps;
    eprintln!("B(ii) t_star(0) from Ar = {ts0:.4}");
    let real = [(3usize, "CO2", 216.6), (4, "Fe", 1811.0), (5, "Au", 1337.0)];
    let mut worst: f64 = 0.0;
    for (i, name, tm) in real {
        let pred = sp(i).eps * ts0 / KB;
        let err = (pred - tm) / tm;
        worst = worst.max(err.abs());
        eprintln!("B(ii) {name}: eps={} predicted {:.1} K real {tm} K error {:+.1} %", sp(i).eps, pred, 100.0 * err);
    }
    // (iii) eps for the real melting point, and the cohesion it implies. Reduced cohesion is the
    // measured -E_pot/N / EPS_WATER of the probe running at the real-melting-point-eps's
    // reduced temperature t* = 0.01 (Fe, Au at the t* of part A; the code's dynamics, see READ).
    let mut coh_err_worst: f64 = 0.0;
    for (i, name, tm, e_real) in [(4usize, "Fe", 1811.0, 99.0), (5, "Au", 1337.0, 88.0)] {
        let eps_need = tm * KB / ts0;
        let m = measure(i as u32, 0.01 * sp(i).eps / KB);
        let e_red_water = m.coh_raw / EPS_WATER;
        let coh_implied = e_red_water * eps_need;
        // textbook bound for a 12-6 LJ fcc crystal at T=0 (8.61 eps; external, unverified here)
        let coh_lj = 8.61 * eps_need;
        let err = (coh_implied - e_real) / e_real;
        coh_err_worst = coh_err_worst.max(err.abs());
        eprintln!(
            "B(iii) {name}: eps for real Tm = {eps_need:.3} kcal/mol (table has {}); measured reduced coh = {e_red_water:.3} eps; \
             implied cohesion {coh_implied:.2} (measured) / {coh_lj:.2} (LJ-fcc 8.61 eps) kcal/mol vs real {e_real}; err {:+.1} %",
            sp(i).eps, 100.0 * err
        );
        eprintln!("B(iii) {name}: with the table eps {} the cohesion {:.1} kcal/mol would be right but Tm = {:.0} K",
            sp(i).eps, 8.61 * sp(i).eps, sp(i).eps * ts0 / KB);
    }
    assert!(worst < 0.25, "stake B(ii): worst melting error {:.1} %", 100.0 * worst);
    assert!(coh_err_worst < 0.25, "stake B(iii): worst implied-cohesion error {:.1} %", 100.0 * coh_err_worst);
}

#[test]
fn c_old_input_depends_on_probe_temperature() {
    let id = 2u32;
    let eps = SUBSTANCES[id as usize].eps;
    let mut v = Vec::new();
    for t in [50.0, 300.0, 1000.0] {
        let m = measure(id, t);
        let e_coh = m.coh_raw * (eps / EPS_WATER);
        let tm_old = (e_coh.clamp(0.15, 160.0) * K_OLD).clamp(40.0, 2600.0);
        eprintln!("C Ar T={t}: Tkin={:.1}  old E_coh={e_coh:.4} kcal/mol  old T_melt={tm_old:.1} K  eps={eps} (unchanged)", m.t_kin);
        v.push(e_coh);
    }
    let (mx, mn) = (v.iter().cloned().fold(f64::MIN, f64::max), v.iter().cloned().fold(f64::MAX, f64::min));
    eprintln!("C max/min of old input = {:.3}", mx / mn);
    assert!(mx / mn > 1.10, "stake C: old input varied only {:.3}x", mx / mn);
}

// READ 2026-11-29: stake A FAILED, stake B(ii) FAILED, stake B(iii) not reached (the test panicked at
// B(ii) after printing, so its assert never ran; its printed errors are -91 % Fe and -93 % Au, so it
// would have failed too), stake C held (old input varies 1.97x across Ar at 50, 300, 1000 K).
// Cause of A, read from mw_water.rs: `compute_forces` and `step` use only the water constants
// EPS (6.189), SIGMA (2.3925), SW_LAMBDA (23.15), MASS_H2O and KE_TO_KCAL; `set_species` writes
// `self.species` and rescales the box (and `reading()` uses eps_ratio, density uses mass_amu) but
// no force, mass, or lambda term reads the species. So every "species" is the mW water dynamics
// in a rescaled box, three-body term included even for lambda = 0. `pot_kcal` is therefore in
// kcal/mol of the WATER potential (eps 6.189) for every species, about 10 kcal/mol per particle
// (Ar 10.4, CO2 9.7, Fe 10.3, Au 10.4 at t* 0.7, 0.7, 0.01, 0.01). `consensus_eps_coh`'s eps_ratio
// then multiplies that water-unit number by eps_species/6.189; it is not a double count of a
// species-scaled pot (pot is not species-scaled) but it is a relabelling, which is the only
// place species eps enters. Reduced cohesion (-E/N)/eps_species spreads 68 % and 70 % (Ar vs CO2),
// 30 % and 47 % (Fe vs Au); reduced density spreads 1.2 %, 29 %, 34 %, 76 %. Normalised by the
// water eps instead, coh/eps_water is 1.49 to 1.68 across all four species at the lower t*s.
// No reduced temperature fits all four species in the 50..1000 K clamp (Ar/CO2 need t* >= 0.42,
// Fe/Au t* <= 0.038), so two pairs were run. Kinetic temperatures tracked the targets within
// 2 to 3 %. Reduced pressure was not controlled (1 atm for all); the Ar/CO2 density agreement at
// t* 0.7 (1.2 %) against 29 % at t* 1.5 does not show pressure mattering, the box clamp and
// thermal expansion of the water-dynamics fluid do. B: Ar-calibrated t_star(0) = 0.6997; CO2
// 158.4 K (-26.8 %), Fe 18485 K (+921 %), Au 13732 K (+927 %). eps needed for the real Tm: Fe 5.14,
// Au 3.80 kcal/mol (table 52.5, 39.0); implied cohesion with 8.61 eps (LJ fcc, external) is 44 and
// 33 kcal/mol against 99 and 88, so no single eps gives both for this pair-potential form.
// C: old E_coh 0.398, 0.361, 0.202 kcal/mol at 50, 300, 1000 K (old T_melt hit the 40 K clamp each
// time); eps is a constant 0.238. Run time 3.7 s. Real melting/cohesion values are from the task text.

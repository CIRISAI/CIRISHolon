//! MELT-T3 2026-11-29: direct coexistence on the mW probe.
//!
//! Theory T3: melting is the temperature at which crystal and liquid have equal free energy,
//! so no function of the liquid's cohesive energy alone gives it (the `T_melt = K * E_coh`
//! formula is the wrong KIND of thing). The replacement is a measurement: put crystal and
//! liquid in contact and find the temperature at which the crystal neither grows nor shrinks.
//! Published mW melting point of ice (Molinero & Moore 2009): 274.6 K.
//!
//! COMMITTED BEFORE ANY RUN (this file is committed unrun; stakes and rule below are fixed).
//!
//! Setup: n_request = 1728 (6 x 6 x 6 diamond-cubic cells of 8 molecules; the constructor
//! rounds to whole cells), `new_with_ice(1728, T, 0.5)`, advanced with `probe_step(T, 1.0, 3)`
//! (Berendsen thermostat + isotropic Berendsen barostat at 1 atm), CALLS = 4000 calls per
//! temperature, each from a fresh slab, sampled every 100 calls. No early stopping.
//!
//! OBSERVABLES (chosen before the coexistence runs; Part 1 only calibrates them):
//!   W1 = -E_pot/N in kcal/mol (ice is lower in E_pot, so higher in W1).
//!   W2 = fraction of ALL molecules that have exactly four neighbours within 3.5 Angstrom
//!        (minimum image, computed here from `x`,`y`,`z`,`box_ang`) AND whose tetrahedral
//!        order q_i = 1 - 3/8 * sum_{a<b} (cos t_ab + 1/3)^2 over those four exceeds 0.9.
//!   Each is mapped to an ice-fraction-like phi = (W - W_liq) / (W_ice - W_liq) with W_ice from
//!   the Part 1 full lattice at 200 K and W_liq from the Part 1 liquid at 300 K (means over the
//!   last 100 calls, sampled every 10). The map ignores the temperature dependence of the
//!   endpoints; it is only used to put a threshold on a CHANGE within one run.
//!
//! RULE (fixed): phi_ref = mean of phi at calls 200 and 300 (after the disordered half has
//! relaxed); phi_end = mean of phi at the last five samples (calls 3600..4000). d = phi_end -
//! phi_ref for each witness. GROW if both d1 > +0.05 and d2 > +0.05; SHRINK if both d1 < -0.05
//! and d2 < -0.05; otherwise UNDECIDED (including when the two witnesses disagree).
//!
//! STAKES (fixed): (a) T = 230 K classifies GROW and T = 320 K classifies SHRINK;
//! (b) monotone: no SHRINK at a temperature below a GROW; (c) the bracket
//! [highest GROW T, lowest SHRINK T] contains 274.6 K or lies within 15 K of it (distance zero
//! if inside, else the gap from 274.6 to the nearer end). A failed stake stays failed.
//!
//! Part 3 (cost) is read from the wall time printed here. Part 4 (extension to the other five
//! substances) is a reading of `mw_water.rs`, recorded in the READ paragraphs, not tested.

use holon_render::mw_water::{MwSim, SubstanceProbe};
use std::time::Instant;

const N_REQ: usize = 1728;
const CALLS: u32 = 4000;
const SAMPLE_EVERY: u32 = 100;
const TEMPS: [f64; 6] = [230.0, 250.0, 265.0, 280.0, 295.0, 320.0];
const T_MELT_PUB: f64 = 274.6;
const THRESH: f64 = 0.05;

fn coh(sim: &MwSim) -> f64 {
    -sim.pot_kcal / sim.n as f64
}

/// W2: fraction of all molecules with exactly four neighbours within 3.5 A and q_i > 0.9.
fn strict_order(sim: &MwSim) -> f64 {
    let n = sim.n;
    let l = sim.box_ang;
    let r2max = 3.5f64 * 3.5;
    let mut count = 0usize;
    for i in 0..n {
        let mut nb: Vec<[f64; 3]> = Vec::with_capacity(6);
        for j in 0..n {
            if i == j {
                continue;
            }
            let mut d = [sim.x[j] - sim.x[i], sim.y[j] - sim.y[i], sim.z[j] - sim.z[i]];
            for c in d.iter_mut() {
                *c -= l * (*c / l).round();
            }
            let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
            if r2 < r2max {
                nb.push(d);
                if nb.len() > 4 {
                    break;
                }
            }
        }
        if nb.len() != 4 {
            continue;
        }
        let mut s = 0.0;
        for a in 0..3 {
            let ra = (nb[a][0].powi(2) + nb[a][1].powi(2) + nb[a][2].powi(2)).sqrt();
            for b in (a + 1)..4 {
                let rb = (nb[b][0].powi(2) + nb[b][1].powi(2) + nb[b][2].powi(2)).sqrt();
                let c = (nb[a][0] * nb[b][0] + nb[a][1] * nb[b][1] + nb[a][2] * nb[b][2]) / (ra * rb);
                s += (c + 1.0 / 3.0).powi(2);
            }
        }
        if 1.0 - 0.375 * s > 0.9 {
            count += 1;
        }
    }
    count as f64 / n as f64
}

#[derive(Clone, Copy, PartialEq, Debug)]
enum Class {
    Grow,
    Shrink,
    Undecided,
}

/// Part 1 reading of one state: (coh, q_tet, f_ice, W2), means over the last 100 calls, every 10.
fn calibrate(mut sim: MwSim, t: f64, label: &str) -> (f64, f64, f64, f64) {
    let t0 = Instant::now();
    let mut acc = (0.0, 0.0, 0.0, 0.0);
    let mut k = 0.0;
    for call in 1..=300u32 {
        sim.probe_step(t, 1.0, 3);
        if call > 200 && call % 10 == 0 {
            acc.0 += coh(&sim);
            acc.1 += sim.q_tet;
            acc.2 += sim.f_ice;
            acc.3 += strict_order(&sim);
            k += 1.0;
        }
    }
    let dt = t0.elapsed().as_secs_f64();
    let r = (acc.0 / k, acc.1 / k, acc.2 / k, acc.3 / k);
    eprintln!(
        "PART1 {label}: n {} box {:.3} A  T_inst {:.1}  coh {:.4}  q_tet {:.4}  f_ice {:.4}  W2 {:.4}  ({:.2} s for 300 calls = {:.2} ms/call incl. W2 samples)",
        sim.n, sim.box_ang, sim.temp_k, r.0, r.1, r.2, r.3, dt, dt / 300.0 * 1e3
    );
    r
}

#[test]
fn melt_t3_direct_coexistence_bracket() {
    let t_all = Instant::now();

    // ---- Part 1: what the observables read in pure ice and pure liquid ----
    let ice = calibrate(MwSim::new_with_ice(N_REQ, 200.0, 1.0), 200.0, "full ice lattice 200 K");
    let liq = calibrate(MwSim::new(N_REQ, 300.0), 300.0, "liquid 300 K");
    let (w1_ice, w1_liq, w2_ice, w2_liq) = (ice.0, liq.0, ice.3, liq.3);
    eprintln!("PART1 span: W1 ice-liq {:.4} kcal/mol, W2 ice-liq {:.4}", w1_ice - w1_liq, w2_ice - w2_liq);
    let phi1 = |w: f64| (w - w1_liq) / (w1_ice - w1_liq);
    let phi2 = |w: f64| (w - w2_liq) / (w2_ice - w2_liq);

    // ---- Part 2: the bracket ----
    let mut classes: Vec<(f64, Class)> = Vec::new();
    let mut per_call_ms = Vec::new();
    for &t in TEMPS.iter() {
        let mut sim = MwSim::new_with_ice(N_REQ, t, 0.5);
        eprintln!("RUN T={t} K: n {} box {:.3} A", sim.n, sim.box_ang);
        let mut p1: Vec<f64> = Vec::new();
        let mut p2: Vec<f64> = Vec::new();
        let t0 = Instant::now();
        let s0 = (coh(&sim), strict_order(&sim));
        eprintln!("  call    0  W1 {:.4} W2 {:.4}  phi1 {:+.3} phi2 {:+.3}", s0.0, s0.1, phi1(s0.0), phi2(s0.1));
        p1.push(phi1(s0.0));
        p2.push(phi2(s0.1));
        let mut w_first = s0;
        let mut w_last = s0;
        for call in 1..=CALLS {
            sim.probe_step(t, 1.0, 3);
            if call % SAMPLE_EVERY == 0 {
                let w = (coh(&sim), strict_order(&sim));
                eprintln!(
                    "  call {call:4}  W1 {:.4} W2 {:.4}  phi1 {:+.3} phi2 {:+.3}  box {:.3}  T_inst {:.1}  f_ice {:.3}",
                    w.0, w.1, phi1(w.0), phi2(w.1), sim.box_ang, sim.temp_k, sim.f_ice
                );
                p1.push(phi1(w.0));
                p2.push(phi2(w.1));
                if call == 200 {
                    w_first = w;
                }
                w_last = w;
            }
        }
        let _ = (w_first, w_last);
        per_call_ms.push(t0.elapsed().as_secs_f64() / CALLS as f64 * 1e3);
        // indices: sample k is at call 100*k; ref = calls 200,300 -> idx 2,3; end = last five
        let m = |v: &[f64], a: usize, b: usize| v[a..b].iter().sum::<f64>() / (b - a) as f64;
        let len = p1.len();
        let d1 = m(&p1, len - 5, len) - m(&p1, 2, 4);
        let d2 = m(&p2, len - 5, len) - m(&p2, 2, 4);
        let class = if d1 > THRESH && d2 > THRESH {
            Class::Grow
        } else if d1 < -THRESH && d2 < -THRESH {
            Class::Shrink
        } else {
            Class::Undecided
        };
        eprintln!(
            "RESULT T={t} K: phi1 ref {:+.3} end {:+.3} d1 {:+.3} | phi2 ref {:+.3} end {:+.3} d2 {:+.3} -> {:?}",
            m(&p1, 2, 4), m(&p1, len - 5, len), d1, m(&p2, 2, 4), m(&p2, len - 5, len), d2, class
        );
        classes.push((t, class));
    }

    // ---- Part 3: cost ----
    let mean_ms = per_call_ms.iter().sum::<f64>() / per_call_ms.len() as f64;
    eprintln!(
        "PART3: mean {:.3} ms per call at n {} (includes W2 sampling every {SAMPLE_EVERY} calls); one run of {CALLS} calls = {:.1} s; the six-temperature bracket = {:.1} s; whole test {:.1} s",
        mean_ms, N_REQ, mean_ms * CALLS as f64 * 1e-3, mean_ms * CALLS as f64 * 6e-3, t_all.elapsed().as_secs_f64()
    );

    // ---- Stakes ----
    let class_at = |t: f64| classes.iter().find(|c| c.0 == t).unwrap().1;
    let mut fails: Vec<String> = Vec::new();
    let a = class_at(230.0) == Class::Grow && class_at(320.0) == Class::Shrink;
    eprintln!("STAKE (a) 230 GROW and 320 SHRINK: {}", if a { "HELD" } else { "FAILED" });
    if !a {
        fails.push("(a)".into());
    }
    let mut monotone = true;
    for (i, ci) in classes.iter().enumerate() {
        for cj in classes.iter().skip(i + 1) {
            if ci.1 == Class::Shrink && cj.1 == Class::Grow {
                monotone = false;
            }
        }
    }
    eprintln!("STAKE (b) monotone: {}", if monotone { "HELD" } else { "FAILED" });
    if !monotone {
        fails.push("(b)".into());
    }
    let hi_grow = classes.iter().filter(|c| c.1 == Class::Grow).map(|c| c.0).fold(f64::NAN, f64::max);
    let lo_shrink = classes.iter().filter(|c| c.1 == Class::Shrink).map(|c| c.0).fold(f64::NAN, f64::min);
    let undecided = classes.iter().filter(|c| c.1 == Class::Undecided).count();
    if hi_grow.is_nan() || lo_shrink.is_nan() {
        eprintln!("STAKE (c) FAILED: no bracket (highest GROW {hi_grow}, lowest SHRINK {lo_shrink})");
        fails.push("(c)".into());
    } else {
        let dist = if hi_grow <= T_MELT_PUB && T_MELT_PUB <= lo_shrink {
            0.0
        } else {
            (hi_grow - T_MELT_PUB).abs().min((lo_shrink - T_MELT_PUB).abs())
        };
        let ok = dist <= 15.0;
        eprintln!(
            "STAKE (c) bracket [{hi_grow}, {lo_shrink}] width {} K, distance from {T_MELT_PUB} K = {dist:.1} K, UNDECIDED runs {undecided}: {}",
            lo_shrink - hi_grow, if ok { "HELD" } else { "FAILED" }
        );
        if !ok {
            fails.push("(c)".into());
        }
    }
    assert!(fails.is_empty(), "failed stakes: {fails:?}");
}

// READ 2026-11-29: all three stakes held on the first run; no stake or rule was changed after it.
// Part 1 (n 1728, means over calls 210..300, every 10): full ice lattice 200 K, box 37.44 A: -E/N
// 11.739 kcal/mol, q_tet 0.973, f_ice 1.000, W2 0.996. Liquid 300 K, box 37.26 A: -E/N 10.063,
// q_tet 0.701, f_ice 0.432, W2 0.051. So f_ice does separate the two here (1.00 vs 0.43), but a
// liquid at 0.43 is the reason it is a poor ice COUNT; W2 separates them by 0.946 and W1 by 1.675.
//
// Part 2 (phi1 | phi2: reference at calls 200-300, end = last five samples; class):
//   230 K  +0.534 -> +0.909 | +0.506 -> +0.958   GROW   (d1 +0.375, d2 +0.452)
//   250 K  +0.491 -> +0.869 | +0.491 -> +0.953   GROW   (+0.378, +0.461)
//   265 K  +0.428 -> +0.604 | +0.456 -> +0.630   GROW   (+0.177, +0.174; still rising at call 4000)
//   280 K  +0.371 -> +0.311 | +0.420 -> +0.312   SHRINK (-0.059, -0.108)
//   295 K  +0.332 -> +0.015 | +0.394 -> +0.008   SHRINK (-0.316, -0.386)
//   320 K  +0.218 -> -0.054 | +0.326 -> -0.004   SHRINK (-0.272, -0.330)
// Bracket [265, 280] K, width 15 K, contains 274.6 K. Stake (a) held, (b) held, (c) held with the
// published value inside the bracket (distance 0). UNDECIDED runs: 0 of 6. Actual n 1728, box 38.100 A
// at start (6 x 6.35 A; the barostat then settles it near 37.4 A).
// Limits, stated plainly: the 280 K SHRINK is marginal on witness 1 (d1 -0.059 against the -0.05
// threshold; it would be UNDECIDED at a threshold of 0.06, and the series falls steadily, phi1 0.374 at
// call 200 to 0.307 at call 4000). The bracket is only as narrow as the temperature grid (15 K); the
// 265 K run is growing slowly and not converged, so the crossing could lie anywhere in 265-280 K and
// the run says nothing finer. The slab is isotropic-barostatted, 19 A per phase, two interfaces, one
// seed (the constructor's seed depends only on n), and runs are 4000 calls = 60 ps; none of these was
// varied, so finite-size and run-length bias are NOT measured here, only possible. phi is normalised
// with 200 K ice and 300 K liquid endpoints, so absolute phi at other T is off (phi < 0 at 320 K
// is that); only changes within a run were thresholded. Call-0 values (W1 8.2) are the unrelaxed
// disordered half and are excluded by the reference window.
// Part 3 cost: 10.2 ms per call at n 1728 (including the O(N^2) W2 sample every 100 calls), so one
// 4000-call run is 41 s; the six-temperature bracket 245 s, whole test 251 s, on a loaded shared machine.
// One substance at world start-up would need at least a two-temperature bisection of several runs, so tens
// of seconds to minutes per substance: too slow for start-up; a cached table (or n 512 and fewer
// calls, which this test did not try) would be needed.
//
// Part 4, a reading of src/mw_water.rs (not tested here):
// - new_with_ice is water-only: a_cell = 6.35 A is a literal, the basis is diamond cubic, and it never
//   reads `species`. More basically, compute_forces and step ignore `self.species` completely: they use
//   the file constants EPS, SIGMA, SW_A, SW_B, SW_LAMBDA, A_CUT, SW_GAMMA and MASS_H2O. set_species only
//   rescales the box and the coordinates by sigma ratio and swaps parameters used by `reading()` (eps_ratio
//   on the printed cohesive ratio and pressure, mass for density). So today every "species" is mW water
//   dynamics in a rescaled box; a coexistence run on Si, Ar, CO2, Fe or Au would measure mW's melting.
// - Diamond cubic is right for Si (SW Si is the original SW model; but its parameters must be Si's:
//   eps 50 kcal/mol, sigma 2.0951, lambda 21, same A, B, gamma, a = 5.431 A) and for water (ice Ic); it is wrong for
//   Ar, CO2 (lambda 0: fcc), Fe (bcc below 1185 K, fcc 1185-1667 K, bcc again to the melt) and Au (fcc).
//   With lambda = 0 the 3-body term vanishes and the SW 2-body term is not Lennard-Jones, so Ar/CO2/Fe/Au
//   would need either a real LJ (or EAM for the metals) pair routine, an fcc/bcc lattice builder, and an
//   order measure that is not tetrahedral q_i (e.g. Steinhardt q6 or a common-neighbour count).
//   Fe and Au as LJ with eps 52.5 and 39 kcal/mol are not credible metals anyway.
// - Temperature: new_with_ice clamps the INITIAL target to 50..1000 K, which only sets the starting
//   velocity scale; probe_step overwrites target_temp_k with a 20..3500 clamp, so 1337, 1685 and 1811 K
//   are reachable by the clamp. They are not meaningful, because the thermostat T is in physical kelvin
//   against the water energy scale; the species' own melting point appears only after the energy scale
//   is the species' eps (dimensionless T* = kT/eps would carry over).
// - What would have to be added to src/, per substance (none added): (1) a species-aware force routine
//   (eps, sigma, lambda, A, B, gamma, r_cut from SubstanceParams or a new table; mass in KE and FORCE_TO_ACC);
//   (2) a lattice builder per crystal: diamond for H2O (a 6.35, current) and Si (5.431 A, sigma-scaled),
//   fcc for Ar (5.26 A), CO2 (Pa-3 in reality; a united-atom fcc is an approximation), Au (4.078 A), bcc or
//   fcc for Fe, with the box length from cells x a and a constructor n that is not tied to 8 sites per
//   cell; (3) a crystal-order observable per lattice (q_i for diamond, q6/CNA for fcc/bcc); (4) a
//   barostat/density start for each species liquid; (5) for Fe and Au a pair model with a defined melting
//   point (EAM or similar) before any measured Tm can be compared with 1811 K and 1337 K; (6) a per-substance
//   cache keyed by model parameters, since a run is tens of seconds even for water.
// Not verified: all of Part 4 is read from the code, none run; the per-substance lattice constants quoted
// above are textbook values from memory, not checked against a source in this session.

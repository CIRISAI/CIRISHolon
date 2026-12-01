//! The reviewer's three added plants (2026-11-29), BARYO-REPRO-0 §"Plants".
//!
//! P-E01 (the off-diagonal CP entry set to zero), P-COARSE (a grid of 100 steps, which must
//! come out VOID and not as a pass) and P-WUP (the washout multiplied by 1 + 1e-5, a plant
//! near the comparison's tolerance). Each has a quick test at a point that is not T5's, with a
//! bar stated here before the run, and a staked test against T5's numbers at a T5 point
//! (#[ignore]d with the staked group).

#[path = "data/t5_record.rs"]
mod t5;

use holon_baryo::*;

const TOL_TRACE_REL: f64 = 1e-8;
const TOL_OURS_REL: f64 = 1e-9;
const TOL_F_ABS: f64 = 1e-7;

fn rel(a: f64, b: f64) -> f64 {
    ((a - b) / b).abs()
}

fn off_record(k: f64, kappa: f64) -> Model {
    let mut m: Model = density(k, 0.4, kappa);
    m.deps = 0.1;
    m
}

/// P-E01, carrier K = 20, p = 0.4, kappa = 0.7, phantom 0.1 (not T5's); sector: the coherence
/// `s`, whose source E01 = C S eps1 + phantom (C^2 - S^2) is nonzero for 0 < p < 1. On paper
/// the trace at kappa = 0 moves, since the unflavoured closure rests on `s` being sourced
/// consistently with `E`, and the trace at kappa = 0.7 moves. Bars: the plant's trace differs
/// from the model's by more than 1e-2 relative at kappa = 0 and at kappa = 0.7. (CORRECTION,
/// first run: this file first also claimed that the plant's trace at kappa = 0.7 equals the
/// fully flavoured equation's, on the argument that with E01 = 0 the coherence is never
/// written. That was wrong: the washout term `(W/2){P, N}` writes `s` from `a + b` whatever E01
/// is, so `s` is not zero; the plant read 0.1387 at kappa = 0.7 against the flavoured equation's
/// 0.02995. The claim is withdrawn and not replaced by a different tight one.)
#[test]
fn p_e01_moves_the_trace_at_both_readings() {
    let grids: Grids = make_grids_gauss(1000);
    let m0: Model = off_record(20.0, 0.0);
    let mut p0: Model = m0;
    p0.plant = Plant::E01Zero;
    let a: f64 = trace_final(&m0, &grids).value;
    let b: f64 = trace_final(&p0, &grids).value;
    let mut mk: Model = off_record(20.0, 0.7);
    mk.plant = Plant::E01Zero;
    let c: f64 = trace_final(&mk, &grids).value;
    let mut fl: Model = off_record(20.0, 0.0);
    fl.system = System::Flavoured;
    let d: f64 = trace_final(&fl, &grids).value;
    let model07: f64 = trace_final(&off_record(20.0, 0.7), &grids).value;
    println!("P-E01: model Tr(0) {:e}, plant Tr(0) {:e} (relative shift {:e}); model Tr(0.7) {:e}, plant Tr(0.7) {:e} (relative shift {:e}); flavoured equation {:e}", a, b, rel(b, a), model07, c, rel(c, model07), d);
    assert!(rel(b, a) > 1e-2);
    assert!(rel(c, model07) > 1e-2);
}

/// P-WUP, carrier K = 20 and K = 100 at p = 0.4, kappa = 0; sector: the washout of the
/// projected population, nonzero wherever W > 0. On paper the efficiency falls as
/// `kappa_f ~ 1/(K z_B)`, so `d ln Tr / d ln W` is between -0.8 and -1.3 over K = 20 to 100
/// (BDP Eq. 63: -0.9 at K = 10, -1.1 at K = 100), and the relative shift of the trace is
/// between -1.3e-5 and -0.8e-5. Bar: the shift is negative and lies in [-2e-5, -3e-6]; that is
/// 300 times T-TRACE (1e-8) and so the comparison to T5 must see it.
#[test]
fn p_wup_lands_a_few_parts_in_a_hundred_thousand_below() {
    let grids: Grids = make_grids_gauss(1000);
    for k in [20.0f64, 100.0].iter() {
        let m0: Model = off_record(*k, 0.0);
        let mut p0: Model = m0;
        p0.plant = Plant::WashoutUp;
        let a: f64 = trace_final(&m0, &grids).value;
        let b: f64 = trace_final(&p0, &grids).value;
        let shift: f64 = (b - a) / a;
        println!("P-WUP K = {}: relative shift of the trace {:e}", k, shift);
        assert!(shift < -3e-6 && shift > -2e-5, "{:e}", shift);
    }
}

/// P-COARSE, carrier K = 1000, p = 0.4, kappa = 0.7: grids of 25, 50 and 100 steps, so that the
/// FINEST is 100 (the draft's are 1,000, 2,000, 4,000). On paper the three-stage rule's error
/// scales as `n^-6` and the ladder (examples/ladder.rs) shows 1.8e-8 between 125 and 250
/// steps at this K, so between 50 and 100 the estimate is about 1e-5, four decades above
/// T-OURS (1e-9). Bar: the estimate exceeds T-OURS, i.e. the reading is VOID, and a reading
/// that is VOID is not a pass. (First run, with grids of 100, 200, 400 and so an estimate taken
/// between 200 and 400: 1.09e-9, VOID by 9 percent only. That reading of "100 steps" was a
/// slip of mine and is replaced by the finest-grid reading, which is not marginal.)
#[test]
fn p_coarse_comes_out_void() {
    let m: Model = off_record(1000.0, 0.7);
    let c: Converged = trace_final(&m, &make_grids_gauss(25));
    let r: f64 = c.estimate / c.value.abs();
    println!("P-COARSE: estimate {:e} relative, against T-OURS {:e}", r, TOL_OURS_REL);
    assert!(r > TOL_OURS_REL);
}

fn t5_curve(p: f64, k: f64) -> &'static t5::CurveRow {
    t5::CURVES.iter().find(|c| c.p == p && c.k == k).expect("a T5 curve")
}

/// The three plants against T5's numbers at its curve p = 0.3, K = 30 (carrier; sectors as
/// above). Each must make the comparison FAIL (P-E01, P-WUP) or come out VOID (P-COARSE), and
/// the comparison is the one the staked group makes: Tr(0), Tr(1e7) to T-TRACE and 61 values
/// of f to T-F. Counts printed. Staked before the run; read at run 2: REPRODUCED.
#[test]
#[ignore = "staked reproduction: read at BARYO-REPRO-0 run 2, REPRODUCED (conformance/baryo/BARYO_REPRO0_RESULTS.md); run by name with --ignored in a release build"]
fn staked_comparison_plants_are_seen() {
    let c: &t5::CurveRow = t5_curve(0.3, 30.0);
    let mut base: Model = density(c.k, c.p, 0.0);
    base.deps = c.deps;
    let grids: Grids = make_grids_gauss(1000);
    let compare = |m: &Model, g: &Grids| -> (usize, usize, f64) {
        let cur: Curve = fcurve(m, g);
        let mut mism: usize = 0;
        let mut total: usize = 2;
        if rel(cur.tr0.value, c.tr0) > TOL_TRACE_REL {
            mism += 1;
        }
        if rel(cur.tr_inf.value, c.tr_inf) > TOL_TRACE_REL {
            mism += 1;
        }
        for i in 0..KAPPA_POINTS {
            total += 1;
            if (cur.f[i] - c.f[i]).abs() > TOL_F_ABS {
                mism += 1;
            }
        }
        (mism, total, cur.worst_relative_estimate)
    };
    // The unplanted model passes, on this grid (a plant means nothing against a failing baseline).
    let (m0, t0, w0) = compare(&base, &grids);
    println!("baseline p=0.3 K=30: {} mismatches of {} compared; worst estimate {:e}", m0, t0, w0);
    assert_eq!(m0, 0);
    assert!(w0 <= TOL_OURS_REL);
    assert_eq!(t0, 63);
    let mut e01: Model = base;
    e01.plant = Plant::E01Zero;
    let (me, te, _) = compare(&e01, &grids);
    println!("P-E01: {} mismatches of {}", me, te);
    assert!(me >= 1);
    let mut wup: Model = base;
    wup.plant = Plant::WashoutUp;
    let (mw, tw, _) = compare(&wup, &grids);
    println!("P-WUP: {} mismatches of {}", mw, tw);
    assert!(mw >= 1);
    let (mc, tc, wc) = compare(&base, &make_grids_gauss(25));
    println!("P-COARSE: {} mismatches of {}; worst estimate {:e} against {:e}", mc, tc, wc, TOL_OURS_REL);
    assert!(wc > TOL_OURS_REL, "the coarse grid must be VOID");
}

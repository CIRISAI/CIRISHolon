//! VACUUM-GAP-1: the verdict (S1, S2a, S2b, SD each VOID / MET / BETWEEN, the re-run it demands, the branch id) as a function of
//! the arms' readings, tested against every cell of the draft's section 6 table, the validity rules of section 3, each branch, and
//! the plants' own readings. Written BEFORE the code (`q8_mps::campaign::{Arm, Point, verdict}` do not exist when this file is
//! first committed). All numbers are synthetic or the x = 49 plants'; nothing here is a reading at a staked point.
use q8_mps::campaign::{verdict, Arm, Outcome, Outcome::*, Point};

const SIZES7: [usize; 3] = [54, 76, 96];
const SIZES12: [usize; 3] = [70, 98, 126];

/// An exact box-law arm: gap(N) = m + c/N^2 with c = 0.9 c_box, all points converged and valid.
fn arm(x: f64, sizes: [usize; 3], m: f64) -> Arm {
    let c = 0.9 * std::f64::consts::PI.powi(2) * x / (2.0 * m);
    Arm {
        x,
        points: sizes.iter().map(|&n| Point { n, m: m + c / (n as f64 * n as f64), conv: true, overlap: 1e-7, disc1: 1e-8, last_de1: 1e-12 }).collect(),
        chi_diff: 1e-6,
    }
}
fn s1(m: f64) -> Arm { arm(7.0, SIZES7, m) }
fn s2a(m: f64) -> Arm { arm(7.0, SIZES7, m) }
fn s2b(m: f64) -> Arm { arm(12.25, SIZES12, m) }
fn v(a: &Arm, b: &Arm, c: &Arm, rerun_done: bool) -> q8_mps::campaign::Verdict { verdict(true, true, true, a, b, c, rerun_done) }

#[test]
fn every_cell_of_the_stake_tables() {
    // S1: MET cells and the retired-value BETWEEN cell
    for m in [0.6455, 0.6488, 0.6465, 0.6480] { assert_eq!(v(&s1(m), &s2a(0.5642), &s2b(0.5642), false).s1, Met, "S1 {m}"); }
    for m in [0.634, 0.640] { assert_eq!(v(&s1(m), &s2a(0.5642), &s2b(0.5642), false).s1, Between, "S1 {m}"); }
    // S2a, S2b
    for m in [0.5600, 0.5680] {
        assert_eq!(v(&s1(0.6470), &s2a(m), &s2b(m), false).s2a, Met);
        assert_eq!(v(&s1(0.6470), &s2a(m), &s2b(m), false).s2b, Met);
    }
    for m in [0.640, 0.652] { assert_eq!(v(&s1(0.6470), &s2a(m), &s2b(0.5642), true).s2a, Between, "S2a {m}"); }
    for m in [0.620, 0.634] { assert_eq!(v(&s1(0.6470), &s2a(0.5642), &s2b(m), true).s2b, Between, "S2b {m}"); }
    // SD = M(S1) - M(S2a): MET cell, and the rivals' cells
    for (a, b, want) in [(0.6478, 0.5642, Met), (0.6500, 0.5650, Met), (0.6470, 0.5640, Met),   // D about 0.0836 to 0.0858
                         (0.6100, 0.5642, Between),   // 0.0458: half shift
                         (0.7300, 0.5642, Between),   // 0.166: double
                         (0.5700, 0.5642, Between)] { // 0.006: no shift
        assert_eq!(v(&s1(a), &s2a(b), &s2b(0.5642), true).sd, want, "SD {a} - {b}");
    }
    // the bar's own edges: D = 0.082073 and 0.087073
    let base = 0.5642;
    assert_eq!(v(&s1(base + 0.0822), &s2a(base), &s2b(base), true).sd, Met);
    assert_eq!(v(&s1(base + 0.0819), &s2a(base), &s2b(base), true).sd, Between);
    assert_eq!(v(&s1(base + 0.0870), &s2a(base), &s2b(base), true).sd, Met);
    assert_eq!(v(&s1(base + 0.0873), &s2a(base), &s2b(base), true).sd, Between);
}

#[test]
fn validity_rules_make_a_reading_void_and_demand_a_rerun_of_both_arms_of_sd() {
    let (ok1, ok2, ok3) = (s1(0.6470), s2a(0.5642), s2b(0.5642));
    // loo above 4e-4: perturb one point of S1 by 2e-3
    let mut bad = ok1.clone();
    bad.points[1].m += 2e-3;
    let r = v(&bad, &ok2, &ok3, false);
    assert_eq!(r.s1, Void);
    assert_eq!(r.sd, Void, "SD is read from S1 and S2a: void when either is");
    assert_eq!(r.branch, "rerun");
    assert!(r.rerun.iter().any(|t| t.contains("S1") && t.contains("S2a") && t.contains("chi = 48")), "both arms re-run at one chi: {:?}", r.rerun);
    // after the re-run is done and still void: branch v1, others reported as read
    let r = v(&bad, &ok2, &ok3, true);
    assert_eq!((r.s1, r.s2a, r.s2b, r.sd, r.branch), (Void, Met, Met, Void, "v1"));
    // chi check failure
    let mut bad = ok2.clone();
    bad.chi_diff = 2e-4;
    assert_eq!(v(&ok1, &bad, &ok3, true).s2a, Void);
    assert_eq!(v(&ok1, &bad, &ok3, true).branch, "v2");
    // a point that did not converge / overlap / discarded weight / last energy change
    for f in 0..4 {
        let mut bad = ok3.clone();
        match f { 0 => bad.points[0].conv = false, 1 => bad.points[0].overlap = 2e-5, 2 => bad.points[0].disc1 = 2e-6, _ => bad.points[0].last_de1 = 2e-9 }
        let r = v(&ok1, &ok2, &bad, true);
        assert_eq!((r.s2b, r.branch), (Void, "v3"), "invalid point kind {f}");
    }
    // c / c_box outside [0.6, 1.2]: a boundary-like state with c ~ 0
    let mut flat = ok3.clone();
    for p in flat.points.iter_mut() { p.m = 0.5642; }
    assert_eq!(v(&ok1, &ok2, &flat, true).s2b, Void);
    // S2b void does not hide S2a BETWEEN's report, and an S2a BETWEEN with S2b void reports both as read
    let r = v(&ok1, &s2a(0.645), &flat, true);
    assert_eq!((r.s2a, r.s2b), (Between, Void));
}

#[test]
fn a_between_that_contradicts_a_met_demands_the_chi48_rerun_of_that_stake_only() {
    let r = v(&s1(0.6470), &s2a(0.5642), &s2b(0.628), false);
    assert_eq!((r.s2a, r.s2b), (Met, Between));
    assert_eq!(r.branch, "rerun");
    assert_eq!(r.rerun.len(), 1);
    assert!(r.rerun[0].contains("S2b"));
    // after the re-run the reading stands: branch r12
    assert_eq!(v(&s1(0.6470), &s2a(0.5642), &s2b(0.628), true).branch, "r12");
}

#[test]
fn each_branch_is_reached_by_its_own_outcome_and_the_first_match_order_holds() {
    let (a, b, c) = (s1(0.6470), s2a(0.5642), s2b(0.5642));
    assert_eq!(verdict(false, true, true, &a, &b, &c, true).branch, "e1");
    assert_eq!(verdict(true, false, true, &a, &b, &c, true).branch, "e2");
    assert_eq!(verdict(true, true, false, &a, &b, &c, true).branch, "e3");
    assert_eq!(verdict(false, false, false, &a, &b, &c, true).branch, "e1", "first match");
    assert!(verdict(false, true, true, &a, &b, &c, false).rerun.is_empty(), "nothing is read behind e1 to e3");
    assert_eq!(v(&s1(0.6470), &s2a(0.645), &c, true).branch, "r7");
    assert_eq!(v(&s1(0.6470), &b, &s2b(0.628), true).branch, "r12");
    assert_eq!(v(&s1(0.6100), &b, &c, true).s1, Between);
    assert_eq!(v(&s1(0.6100), &b, &c, true).branch, "d", "SD BETWEEN is listed before S1 BETWEEN");
    // S1 BETWEEN with SD MET: S1 = 0.6572 is outside 1 % band? 0.64876*1.01 = 0.65525 -> 0.6560 is BETWEEN and D = 0.0918 is BETWEEN too;
    // use S2a slightly high so SD is MET while S1 is BETWEEN: S1 0.6560, S2a 0.5700 (MET), D = 0.0860.
    let r = v(&s1(0.6560), &s2a(0.5700), &c, true);
    assert_eq!((r.s1, r.s2a, r.sd, r.branch), (Between, Met, Met, "s"));
    assert_eq!(v(&s1(0.6480), &b, &c, true).branch, "a");
}

#[test]
fn the_plants_own_readings_pass_the_validity_rules_and_the_rules_see_the_boxes() {
    // the x = 49 chains at chi = 32 (N = 98, 120, 140), as arms: valid points, c/c_box about 0.9, loo about 2e-4 (< 4e-4)
    let pts = |ms: [f64; 3]| -> Vec<Point> {
        [98usize, 120, 140].iter().zip(ms).map(|(&n, m)| Point { n, m, conv: true, overlap: 1e-6, disc1: 6e-7, last_de1: 1e-10 }).collect()
    };
    let m0 = Arm { x: 49.0, points: pts([0.63583277, 0.62319803, 0.61640067]), chi_diff: 3.3e-4 };
    let mm = Arm { x: 49.0, points: pts([0.60633495, 0.59294917, 0.58574632]), chi_diff: 3.3e-4 };
    let (c0, cm) = (q8_mps::campaign::arm_check(&m0), q8_mps::campaign::arm_check(&mm));
    assert!(c0.points_valid && cm.points_valid);
    assert!((0.85..0.95).contains(&c0.c_over_cbox), "{}", c0.c_over_cbox);
    assert!(c0.fit.loo < 4e-4 && cm.fit.loo < 4e-4);
    // the plants' chi difference at N = 98 (3.3e-4) is above the stakes' 1e-4 bar: the x = 49 plants would be void as STAKES, which is
    // why they are plants with their own windows, and the rule is not loosened to fit them
    assert!(!c0.void_reason.is_empty());
    let _ = Outcome::Met;
}

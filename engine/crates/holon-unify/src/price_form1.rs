//! PRICE-FORM-1, the main test (`conformance/unify/PRICE_FORM1_STAKE.md` with `PRICE_FORM1_AMEND1.md`): the branch code.
//!
//! Route R's band integral on the frame's own cut P at levels 3, 4 (banked), 5 and 6 (the runs) gives `I3 .. I6` (axis means of the PV
//! integral). Aitken's rule on (3, 4, 5) extrapolates; the error `E` adds Aitken's own correction `|d45| q/(1-q)` (the frozen term;
//! amendment 2 withdrew amendment 1's 2(a)), `|D_FP|`, `|D_dir|`, level 5's axis spread `s5` and its dropped-core estimate `|c5|`.
//! G-MODE (amendment 2): Aitken on (4, 5, 6) agrees with Aitken on (3, 4, 5) within `E`, and `q' = d56/d45` lies in `(0, 1)`.
//! Exactly one branch fires, in the stake's order: NOT READ, NOT-PINNED, CONVERGES-TO-32/9, CONVERGES-ELSEWHERE. G-CAL's
//! test-function sequence is read by the same rule (`gcal`). Pure functions, no integrals; the integrals are in `examples/lorentz3c_formula.rs` (mode `price`).

use std::f64::consts::PI;

/// Banked PV integrals of route R on P, per axis (`lorentz3c_runs/route_r/routeR_L3.txt`, `routeR_L4.txt`).
pub const PV_L3: [f64; 3] = [-6.1355135115, -6.1355123082, -6.1355120920];
pub const PV_L4: [f64; 3] = [-6.1356494973, -6.1356482939, -6.1356480778];
/// The second instrument's integrals, quoted in `LORENTZ3C_ROUTE_R.md`; run record not on main. Printed beside, never used.
pub const SECOND_INSTRUMENT_QUOTED: [f64; 3] = [-6.14191, -6.13887, -6.13734];
pub const SECOND_INSTRUMENT_LABEL: &str = "quoted in the record, run record not on main";

pub fn mean3(v: [f64; 3]) -> f64 {
    (v[0] + v[1] + v[2]) / 3.0
}
pub fn spread3(v: [f64; 3]) -> f64 {
    v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min)
}
/// `I* = -(16/9) pi ln 3`, the reading (`A* = 32/9`).
pub fn i_star() -> f64 {
    -(16.0 / 9.0) * PI * 3.0f64.ln()
}
/// `A = -2 I / (pi ln 3)`.
pub fn a_of_i(i: f64) -> f64 {
    -2.0 * i / (PI * 3.0f64.ln())
}
pub fn i3_banked() -> f64 {
    mean3(PV_L3)
}
pub fn i4_banked() -> f64 {
    mean3(PV_L4)
}

/// Aitken's rule on three levels: `(d_ab, d_bc, q, I_inf)`; `I_inf` is NaN unless `0 < q < 1`.
pub fn aitken(a: f64, b: f64, c: f64) -> (f64, f64, f64, f64) {
    let d1 = b - a;
    let d2 = c - b;
    let q = d2 / d1;
    let inf = if q > 0.0 && q < 1.0 { c + d2 * q / (1.0 - q) } else { f64::NAN };
    (d1, d2, q, inf)
}
/// The extrapolation term of `E`: Aitken's own correction `|d45| q/(1-q)` (the frozen stake's; amendment 2). NaN outside `0 < q < 1`.
pub fn extrap_term(d45: f64, q: f64) -> f64 {
    if q > 0.0 && q < 1.0 { (d45 * q / (1.0 - q)).abs() } else { f64::NAN }
}
/// G-MODE (amendment 2): `(q', Aitken (4, 5, 6), |Aitken(4,5,6) - Aitken(3,4,5)|, pass)`; pass is `0 < q' < 1` and the two limits within `e`.
pub fn gmode(i3: f64, i4: f64, i5: f64, i6: f64, e: f64) -> (f64, f64, f64, bool) {
    let (_, _, _, inf345) = aitken(i3, i4, i5);
    let (_, _, q2, inf456) = aitken(i4, i5, i6);
    let diff = (inf456 - inf345).abs();
    (q2, inf456, diff, q2 > 0.0 && q2 < 1.0 && diff <= e)
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Branch {
    NotRead,
    NotPinned,
    ConvergesTo329,
    ConvergesElsewhere,
}
impl Branch {
    pub fn name(&self) -> &'static str {
        match self {
            Branch::NotRead => "NOT READ",
            Branch::NotPinned => "NOT-PINNED",
            Branch::ConvergesTo329 => "CONVERGES-TO-32/9",
            Branch::ConvergesElsewhere => "CONVERGES-ELSEWHERE",
        }
    }
}

/// Inputs of the main test's read.
#[derive(Clone, Copy, Debug)]
pub struct MainIn {
    pub i3: f64,
    pub i4: f64,
    pub i5: f64,
    pub i6: f64,
    pub d_fp: f64,
    pub d_dir: f64,
    /// level 5's axis spread of `I` (max minus min)
    pub s5: f64,
    /// level 5's dropped-core estimate (axis mean)
    pub c5: f64,
    /// every gate green (G-OLD, G-COUNT5, G-SUB, G-F5, G-AX5, G-FP) and G-CAL ran
    pub gates_green: bool,
    /// G-CAL's test function is geometric in `m` and its Aitken landing holds
    pub gcal_geometric: bool,
}

#[derive(Clone, Copy, Debug)]
pub struct MainOut {
    pub d34: f64,
    pub d45: f64,
    pub q: f64,
    pub i_inf: f64,
    pub a_inf: f64,
    /// `E` and its five terms: extrapolation, `|D_FP|`, `|D_dir|`, `s5`, `|c5|`
    pub e: f64,
    pub terms: [f64; 5],
    pub delta: f64,
    pub delta4: f64,
    /// G-MODE: `q' = d56/d45`, Aitken on (4, 5, 6), its distance from Aitken on (3, 4, 5), pass
    pub q6: f64,
    pub i_inf456: f64,
    pub mode_diff: f64,
    pub gmode_ok: bool,
    pub branch: Branch,
    /// which NOT-PINNED clause fired (0 none, 1 q outside (0,1), 2 both within E, 3 G-CAL not geometric, 4 G-MODE failed)
    pub why: u8,
}

/// The stake's (ii) and (iii) with amendment 2 (G-MODE before any branch). Exactly one branch; the order is the stake's.
pub fn read_main(m: &MainIn) -> MainOut {
    let (d34, d45, q, i_inf) = aitken(m.i3, m.i4, m.i5);
    let terms = [extrap_term(d45, q), m.d_fp.abs(), m.d_dir.abs(), m.s5.abs(), m.c5.abs()];
    let e: f64 = terms.iter().sum();
    let delta = (i_inf - i_star()).abs();
    let delta4 = (i_inf - m.i4).abs();
    let geometric = q > 0.0 && q < 1.0;
    let (q6, i_inf456, mode_diff, gmode_ok) = gmode(m.i3, m.i4, m.i5, m.i6, e);
    let (branch, why) = if !m.gates_green {
        (Branch::NotRead, 0)
    } else if !geometric {
        (Branch::NotPinned, 1)
    } else if !gmode_ok {
        (Branch::NotPinned, 4)
    } else if delta <= e && delta4 <= e {
        (Branch::NotPinned, 2)
    } else if !m.gcal_geometric {
        (Branch::NotPinned, 3)
    } else if delta <= e && delta4 > e {
        (Branch::ConvergesTo329, 0)
    } else {
        (Branch::ConvergesElsewhere, 0)
    };
    MainOut { d34, d45, q, i_inf, a_inf: a_of_i(i_inf), e, terms, delta, delta4, q6, i_inf456, mode_diff, gmode_ok, branch, why }
}

/// G-CAL: Aitken on the test function at `m = 9, 12, 15` lands within its own correction of the `m = 18` value.
/// Returns `(q, landing, correction, geometric)`; geometric is `0 < q < 1` and `|landing - v18| <= |correction|`.
pub fn gcal(v9: f64, v12: f64, v15: f64, v18: f64) -> (f64, f64, f64, bool) {
    let (_, d2, q, inf) = aitken(v9, v12, v15);
    let corr = d2 * q / (1.0 - q);
    let ok = q > 0.0 && q < 1.0 && (inf - v18).abs() <= corr.abs();
    (q, inf, corr, ok)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn green(i3: f64, i4: f64, i5: f64, d_fp: f64) -> MainIn {
        // level 6 continues the sequence's own ratio (a one-mode sequence, so G-MODE holds)
        let i6 = i5 + (i5 - i4) * (i5 - i4) / (i4 - i3);
        MainIn { i3, i4, i5, i6, d_fp, d_dir: 0.0, s5: 0.0, c5: 0.0, gates_green: true, gcal_geometric: true }
    }
    /// a geometric triple with ratio `q` whose limit is `lim`, its level 4 on the banked `I4`
    fn geo(q: f64, lim: f64) -> (f64, f64, f64) {
        let c = (lim - i4_banked()) / q;
        (lim - c, lim - c * q, lim - c * q * q)
    }
    /// The review's two-mode sequence (`aitken2.py`): `I_n = I_inf + a q1^(n-4) + b q2^(n-4)`, `d34` the observed one, `I4` banked.
    fn two_mode(q1: f64, q2: f64, b: f64) -> [f64; 4] {
        let (i4, d34) = (i4_banked(), i4_banked() - i3_banked());
        let a = (d34 - b * (1.0 - 1.0 / q2)) / (1.0 - 1.0 / q1);
        let lim = i4 - a - b;
        [3i32, 4, 5, 6].map(|n| lim + a * q1.powi(n - 4) + b * q2.powi(n - 4))
    }

    #[test]
    fn banked_means_and_reading() {
        assert!((i3_banked() - (-6.13551264)).abs() < 5e-9);
        assert!((i4_banked() - (-6.13564862)).abs() < 5e-9);
        assert!((i_star() - (-6.13580852)).abs() < 5e-9);
        assert!((a_of_i(i_star()) - 32.0 / 9.0).abs() < 1e-14);
        assert!((i4_banked() - i3_banked() - (-1.35986e-4)).abs() < 1e-9);
    }
    #[test]
    fn stake_numbers_for_q_one_eighth() {
        // the stake (i): q = 1/8 gives I5 = -6.1356656 and I_inf = -6.1356680
        let (i3, i4) = (i3_banked(), i4_banked());
        let i5 = i4 + (i4 - i3) / 8.0;
        assert!((i5 - (-6.1356656)).abs() < 1e-7);
        let (_, _, q, inf) = aitken(i3, i4, i5);
        assert!((q - 0.125).abs() < 1e-9 && (inf - (-6.1356680)).abs() < 1e-7);
    }
    /// M7: an exact geometric triple, q = 0.54, D_FP = 0, must read CONVERGES-TO-32/9 with I_inf = I* to 1e-12.
    #[test]
    fn m7_geometric_to_32_9() {
        let (a, b, c) = geo(0.54, i_star());
        let o = read_main(&green(a, b, c, 0.0));
        assert!((o.i_inf - i_star()).abs() < 1e-12, "I_inf {}", o.i_inf);
        assert_eq!(o.branch, Branch::ConvergesTo329, "M7 read {} (delta {:.3e}, delta4 {:.3e}, E {:.3e})", o.branch.name(), o.delta, o.delta4, o.e);
    }
    /// M8: q = 1/8, |D_FP| = 1.45e-4, must read NOT-PINNED.
    #[test]
    fn m8_slow_fp_not_pinned() {
        let (i3, i4) = (i3_banked(), i4_banked());
        let o = read_main(&green(i3, i4, i4 + (i4 - i3) / 8.0, 1.45e-4));
        assert_eq!(o.branch, Branch::NotPinned);
    }
    /// M9: q = 1.1, must read NOT-PINNED.
    #[test]
    fn m9_q_above_one_not_pinned() {
        let (i3, i4) = (i3_banked(), i4_banked());
        let mut m = green(i3, i4, i4 + 1.1 * (i4 - i3), 0.0);
        m.i6 = m.i5 + 1.1 * (m.i5 - m.i4);
        let o = read_main(&m);
        assert_eq!(o.branch, Branch::NotPinned);
        assert_eq!(o.why, 1);
    }
    /// M10: q = 1/8, D_FP = 0, must read CONVERGES-ELSEWHERE.
    #[test]
    fn m10_fast_elsewhere() {
        let (i3, i4) = (i3_banked(), i4_banked());
        let o = read_main(&green(i3, i4, i4 + (i4 - i3) / 8.0, 0.0));
        assert_eq!(o.branch, Branch::ConvergesElsewhere);
    }
    /// The order of the branches: a red gate is NOT READ whatever the numbers; G-CAL not geometric is NOT-PINNED.
    #[test]
    fn order_of_branches() {
        let (i3, i4) = (i3_banked(), i4_banked());
        let mut m = green(i3, i4, i4 + (i4 - i3) / 8.0, 0.0);
        m.gates_green = false;
        assert_eq!(read_main(&m).branch, Branch::NotRead);
        m.gates_green = true;
        m.gcal_geometric = false;
        assert_eq!(read_main(&m).branch, Branch::NotPinned);
    }
    /// M11 (amendment 2): the two-mode sequence, fast q1 = 1/8 plus slow q2 = 0.8, slow tail 4e-5 at level 4, must fail G-MODE and read NOT-PINNED.
    #[test]
    fn m11_two_mode_fails_gmode() {
        let s = two_mode(0.125, 0.8, 4e-5);
        assert!((s[1] - i4_banked()).abs() < 1e-15 && ((s[1] - s[0]) - (i4_banked() - i3_banked())).abs() < 1e-15);
        let m = MainIn { i3: s[0], i4: s[1], i5: s[2], i6: s[3], d_fp: 0.0, d_dir: 0.0, s5: 0.0, c5: 0.0, gates_green: true, gcal_geometric: true };
        let o = read_main(&m);
        assert!(!o.gmode_ok, "G-MODE passed: q' {:.4}, |diff| {:.3e}, E {:.3e}", o.q6, o.mode_diff, o.e);
        assert_eq!(o.branch, Branch::NotPinned);
        assert_eq!(o.why, 4);
    }
    /// The extrapolation term is Aitken's own correction (amendment 2); E is the sum of its five terms.
    #[test]
    fn error_terms() {
        assert!((extrap_term(-1e-5, 0.25) - 1e-5 / 3.0).abs() < 1e-18);
        assert!((extrap_term(-1e-5, 0.75) - 3e-5).abs() < 1e-17);
        let (i3, i4) = (i3_banked(), i4_banked());
        let i5 = i4 + (i4 - i3) / 4.0;
        let m = MainIn { i3, i4, i5, i6: i5 + (i5 - i4) / 4.0, d_fp: -1e-6, d_dir: 2e-6, s5: 3e-6, c5: -4e-6, gates_green: true, gcal_geometric: true };
        let o = read_main(&m);
        assert!((o.e - o.terms.iter().sum::<f64>()).abs() < 1e-18);
        assert!((o.terms[1] - 1e-6).abs() < 1e-18 && (o.terms[4] - 4e-6).abs() < 1e-18);
    }
    #[test]
    fn gcal_on_route_rs_test_values() {
        // a geometric sequence lands; a non-monotone one does not
        let (_, _, _, ok) = gcal(1.0, 1.5, 1.75, 1.875);
        assert!(ok);
        let (_, _, _, ok) = gcal(1.0, 1.5, 1.4, 1.45);
        assert!(!ok);
    }
}

//! VACUUM-GAP-1 campaign rules as functions of numbers: the continuum formula, the verdicts of the
//! x = 49 plants (P1 wrong sign, P2 the cancelling mass, P3 the free chain's closed form), and the
//! whitelist of staked runs. The rules are those typed BEFORE the runs in
//! `conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md` and the draft's section 5 and 7.

use crate::extrapolate::{box_fit, BoxFit};
use crate::schwinger::free_gap_exact;

/// The continuum massive-Schwinger vector mass in units of `g` (theory, not a lattice reading):
/// `1/sqrt(pi) + e^gamma m + 0.1907 m^2`, `m = 1/(8 sqrt x) + mu/(2 sqrt x)` (Dempsey et al. 2206.05308 eq. 6 at theta = 0).
pub fn formula_mass(x: f64, mu: f64) -> f64 {
    let m = 1.0 / (8.0 * x.sqrt()) + mu / (2.0 * x.sqrt());
    1.0 / std::f64::consts::PI.sqrt() + 0.577_215_664_901_532_9_f64.exp() * m + 0.1907 * m * m
}

/// P2's window on `M(0) - M(-1/4)` and P1's on `M(+1/4) - M(-1/4)` (see PLANTS_SPEC.md for the derivations).
pub const P2_TOL: f64 = 0.0020;
pub const P1_TOL: f64 = 0.0040;
/// P2's second leg: `M_inf(-1/4)` within this fraction of `1/sqrt(pi)`.
pub const P2_MASSLESS_BAR: f64 = 0.015;
/// P3's bars (the gate's): each size, and the fit against the fit of the closed form.
pub const P3_BAR: f64 = 0.003;

#[derive(Debug, Clone, Copy)]
pub struct PlantsP12 {
    pub fit_massless: BoxFit,
    pub fit_zero: BoxFit,
    pub fit_plus: BoxFit,
    pub d_zero_minus_massless: f64,
    pub d_plus_minus_massless: f64,
    pub paper_zero_minus_massless: f64,
    pub paper_plus_minus_massless: f64,
    pub massless_over_inv_sqrt_pi: f64,
    pub ordering_holds: bool,
    pub p1_fires: bool,
    pub p2_fires: bool,
}

/// `gm`, `g0`, `gp`: the lattice `M/g` at `mu = -1/4, 0, +1/4`, one per size.
pub fn plants_p12(x: f64, sizes: &[usize], gm: &[f64], g0: &[f64], gp: &[f64]) -> PlantsP12 {
    let (fm, f0, fp) = (box_fit(sizes, gm), box_fit(sizes, g0), box_fit(sizes, gp));
    let (d02, dp2) = (f0.m_inf - fm.m_inf, fp.m_inf - fm.m_inf);
    let (p02, pp2) = (formula_mass(x, 0.0) - formula_mass(x, -0.25), formula_mass(x, 0.25) - formula_mass(x, -0.25));
    let ratio = fm.m_inf * std::f64::consts::PI.sqrt();
    let ordering = fp.m_inf > f0.m_inf && f0.m_inf > fm.m_inf;
    PlantsP12 {
        fit_massless: fm,
        fit_zero: f0,
        fit_plus: fp,
        d_zero_minus_massless: d02,
        d_plus_minus_massless: dp2,
        paper_zero_minus_massless: p02,
        paper_plus_minus_massless: pp2,
        massless_over_inv_sqrt_pi: ratio,
        ordering_holds: ordering,
        p1_fires: (dp2 - pp2).abs() <= P1_TOL && ordering,
        p2_fires: (d02 - p02).abs() <= P2_TOL && (ratio - 1.0).abs() <= P2_MASSLESS_BAR,
    }
}

#[derive(Debug, Clone)]
pub struct PlantP3 {
    pub exact: Vec<f64>,
    pub worst_size_deviation: f64,
    pub fit_lattice: f64,
    pub fit_exact: f64,
    pub fit_deviation: f64,
    pub fires: bool,
}

/// The Coulomb-off chain at staggered mass `mu`: lattice `M/g` per size against the closed form
/// `free_gap_exact(N, x, mu) / (2 sqrt x)`, and the box-law fit of each.
pub fn plant_p3(x: f64, mu: f64, sizes: &[usize], lattice: &[f64]) -> PlantP3 {
    let exact: Vec<f64> = sizes.iter().map(|&n| free_gap_exact(n, x, mu) / (2.0 * x.sqrt())).collect();
    let worst = lattice.iter().zip(&exact).map(|(l, e)| (l / e - 1.0).abs()).fold(0.0, f64::max);
    let (fl, fe) = (box_fit(sizes, lattice).m_inf, box_fit(sizes, &exact).m_inf);
    let fd = (fl / fe - 1.0).abs();
    PlantP3 { exact, worst_size_deviation: worst, fit_lattice: fl, fit_exact: fe, fit_deviation: fd, fires: worst <= P3_BAR && fd <= P3_BAR }
}

/// One run's arguments, as the example reads them.
#[derive(Debug, Clone, Copy)]
pub struct Run<'a> {
    pub mode: &'a str,
    pub n: usize,
    pub x: f64,
    pub mu: f64,
    pub alpha: f64,
    pub chi: usize,
    pub coulomb: f64,
    pub sweeps: usize,
}

/// The runs the staked stakes may make inside the reserved region (`1.5 <= x <= 25`): the `gap` mode at
/// `alpha = 0`, Coulomb on, 14 sweeps, `chi` 32 (or 48 for the check and re-run), at exactly these points. Anything else is refused.
pub fn staked_run_allowed(r: &Run) -> bool {
    if r.mode != "gap" || r.alpha != 0.0 || r.coulomb != 1.0 || !(r.chi == 32 || r.chi == 48) || r.sweeps != 14 {
        return false;
    }
    let list: [(f64, f64, [usize; 3]); 3] = [(7.0, 0.0, [54, 76, 96]), (7.0, -0.25, [54, 76, 96]), (12.25, -0.25, [70, 98, 126])];
    list.iter().any(|&(lx, lmu, ns)| r.x == lx && r.mu == lmu && ns.contains(&r.n))
}

/// The banked gate points (`x = 4, 9, 16` at `mu = 0`, `alpha = 0`, Coulomb on, `gap` mode), for any N, chi, sweeps: the
/// calibration allowance, spent in the gate.
pub fn is_banked_gate_point(r: &Run) -> bool {
    [4.0, 9.0, 16.0].contains(&r.x) && r.mu == 0.0 && r.alpha == 0.0 && r.coulomb == 1.0 && r.mode == "gap"
}

/// The reserve guard as a pure function. `env_flag` is `VG1_STAKED_RUN`; `verdict_text` the contents of the file named by
/// `VG1_PLANTS_VERDICT` (empty if absent). Honour-based: the file is text and anyone can write the two lines.
pub fn guard_admits(env_flag: Option<&str>, verdict_text: &str, r: &Run) -> bool {
    if !(1.5..=25.0).contains(&r.x) || is_banked_gate_point(r) {
        return true;
    }
    let fired = verdict_text.lines().any(|l| l.trim() == "P12 FIRE") && verdict_text.lines().any(|l| l.trim() == "P3 FIRE");
    env_flag == Some("1") && fired && staked_run_allowed(r)
}

// ------------------------------------------------------------------ the verdict

/// One converged point as the `gap` line prints it.
#[derive(Debug, Clone, Copy)]
pub struct Point {
    pub n: usize,
    pub m: f64,
    /// `conv0 && conv1`
    pub conv: bool,
    pub overlap: f64,
    pub disc1: f64,
    pub last_de1: f64,
}

/// One arm of a stake: three points at one chi, the chi = 32 vs 48 difference of `M/g` at the largest size, and its coupling.
#[derive(Debug, Clone)]
pub struct Arm {
    pub x: f64,
    pub points: Vec<Point>,
    pub chi_diff: f64,
}

/// Validity bars of the draft's section 3 (with the sources given there); `LOO_BAR` is twice the budget term of SD.
pub const LOO_BAR: f64 = 4e-4;
pub const CHI_BAR: f64 = 1e-4;
pub const CBOX_RANGE: (f64, f64) = (0.6, 1.2);

#[derive(Debug, Clone)]
pub struct ArmCheck {
    pub fit: BoxFit,
    pub c_over_cbox: f64,
    pub points_valid: bool,
    /// empty when the arm is valid, else why it is VOID
    pub void_reason: String,
}

pub fn arm_check(a: &Arm) -> ArmCheck {
    let sizes: Vec<usize> = a.points.iter().map(|p| p.n).collect();
    let gaps: Vec<f64> = a.points.iter().map(|p| p.m).collect();
    let fit = box_fit(&sizes, &gaps);
    let c_box = std::f64::consts::PI.powi(2) * a.x / (2.0 * fit.m_inf);
    let ratio = fit.c / c_box;
    let points_valid = a.points.iter().all(|p| p.conv && p.overlap.abs() < 1e-5 && p.disc1 < 1e-6 && p.last_de1.abs() < 1e-9);
    let mut why = Vec::new();
    if !points_valid {
        why.push("a point is invalid (conv, overlap, disc1 or last_dE1)");
    }
    if fit.loo > LOO_BAR {
        why.push("leave-one-out above 4e-4");
    }
    if a.chi_diff > CHI_BAR {
        why.push("chi check above 1e-4");
    }
    if !(CBOX_RANGE.0..=CBOX_RANGE.1).contains(&ratio) {
        why.push("c/c_box outside [0.6, 1.2]");
    }
    ArmCheck { fit, c_over_cbox: ratio, points_valid, void_reason: why.join("; ") }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Outcome {
    Met,
    Between,
    Void,
}

#[derive(Debug, Clone)]
pub struct Verdict {
    pub s1: Outcome,
    pub s2a: Outcome,
    pub s2b: Outcome,
    pub sd: Outcome,
    /// `D = M_inf(S1) - M_inf(S2a)`
    pub d: f64,
    /// the re-runs the rules demand before a reading stands (empty when none)
    pub rerun: Vec<String>,
    /// the branch of the draft's section 8, or "rerun" while a demanded re-run is outstanding
    pub branch: &'static str,
}

fn band(v: f64, lo: f64, hi: f64) -> Outcome {
    if v >= lo && v <= hi { Outcome::Met } else { Outcome::Between }
}

/// The draft's stakes and branches. `rerun_done`: the chi = 48 re-run the rules demand has been made and its arms are the ones passed in.
pub fn verdict(g0_pass: bool, p12_fire: bool, p3_fire: bool, s1: &Arm, s2a: &Arm, s2b: &Arm, rerun_done: bool) -> Verdict {
    let (c1, c2a, c2b) = (arm_check(s1), arm_check(s2a), arm_check(s2b));
    let d = c1.fit.m_inf - c2a.fit.m_inf;
    let o1 = if c1.void_reason.is_empty() { band(c1.fit.m_inf, 0.64227, 0.65525) } else { Outcome::Void };
    let o2a = if c2a.void_reason.is_empty() { band(c2a.fit.m_inf, 0.55573, 0.57265) } else { Outcome::Void };
    let o2b = if c2b.void_reason.is_empty() { band(c2b.fit.m_inf, 0.55573, 0.57265) } else { Outcome::Void };
    let osd = if o1 == Outcome::Void || o2a == Outcome::Void { Outcome::Void } else { band(d, 0.082073, 0.087073) };
    let mut v = Verdict { s1: o1, s2a: o2a, s2b: o2b, sd: osd, d, rerun: vec![], branch: "" };
    if !g0_pass {
        v.branch = "e1";
        return v;
    }
    if !p12_fire {
        v.branch = "e2";
        return v;
    }
    if !p3_fire {
        v.branch = "e3";
        return v;
    }
    if !rerun_done {
        if o1 == Outcome::Void || o2a == Outcome::Void {
            v.rerun.push("S1 and S2a at chi = 48, all three sizes each (both arms of SD at one chi)".to_string());
        }
        if o2b == Outcome::Void || (o2a == Outcome::Met && o2b == Outcome::Between) {
            v.rerun.push("S2b at chi = 48, all three sizes".to_string());
        }
        if !v.rerun.is_empty() {
            v.branch = "rerun";
            return v;
        }
    }
    v.branch = if o1 == Outcome::Void {
        "v1"
    } else if o2a == Outcome::Void {
        "v2"
    } else if o2b == Outcome::Void {
        "v3"
    } else if o2a == Outcome::Between {
        "r7"
    } else if o2b == Outcome::Between {
        "r12"
    } else if osd == Outcome::Between {
        "d"
    } else if o1 == Outcome::Between {
        "s"
    } else {
        "a"
    };
    v
}

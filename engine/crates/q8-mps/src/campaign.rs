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

/// The runs the staked stakes may make inside the reserved region (`1.5 <= x <= 25`): the `gap` mode at
/// `alpha = 0`, Coulomb on, `chi` 32 (or 48 for the check and re-run), at exactly these points. Anything else is refused.
pub fn staked_run_allowed(mode: &str, n: usize, x: f64, mu: f64, alpha: f64, chi: usize, coulomb: f64) -> bool {
    if mode != "gap" || alpha != 0.0 || coulomb != 1.0 || !(chi == 32 || chi == 48) {
        return false;
    }
    let list: [(f64, f64, [usize; 3]); 3] = [(7.0, 0.0, [54, 76, 96]), (7.0, -0.25, [54, 76, 96]), (12.25, -0.25, [70, 98, 126])];
    list.iter().any(|&(lx, lmu, ns)| x == lx && mu == lmu && ns.contains(&n))
}

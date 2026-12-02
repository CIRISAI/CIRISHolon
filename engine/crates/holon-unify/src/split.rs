//! SPLIT1 (`conformance/unify/SPLIT1_STAKE.md`): the Higgsino mass `mu` is an input and the Higgs soft-mass
//! ratio `rho^2` is solved so that the self-consistent spectrum returns it; two arms of survival conditions;
//! the verdict functions for H1 to H5.
//!
//! Cost: the 81-sample curve `mu(rho^2)` does not depend on the `mu` target, so it is evaluated once per
//! `(M_1/2, m_0, a, Delta)` ([`Curve`]) and shared by the six `mu` values of the grid.

use crate::spectrum::*;

/// One grid point: the soft inputs and the chosen Higgsino mass (GeV).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Point {
    pub m_half: f64,
    pub m0: f64,
    pub mu: f64,
    pub a: f64,
    pub delta: f64,
}

/// A solved point (the root with the smallest `|rho^2 - 1|`).
#[derive(Debug, Clone, Copy)]
pub struct Solved {
    pub point: Point,
    pub rho2: f64,
    /// Number of brackets (roots) found on the 81-value solve.
    pub roots: usize,
    /// The chosen root came from a bracket at the edge of electroweak symmetry breaking (amendment 2').
    pub edge: bool,
    pub spectrum: Spectrum,
    /// The self-consistent unification scale `M_U` (GeV) the lifetime uses as `M_HC`.
    pub m_u: f64,
    /// `tau(p -> K+ nu-bar)`, years, `W = 0.049` GeV^2 (the record's value); `NaN` if the formula refused.
    pub tau_years: f64,
    pub delta_b: f64,
    pub t_susy: f64,
    /// Geometric mean of the soft right-handed stop and stau masses at `Q` (GeV).
    pub scalar_scale: f64,
}
impl Solved {
    pub fn tuning(&self) -> f64 { (self.point.m0 / self.point.mu).powi(2) }
}

/// How a bracket becomes a root. `FirstBracketMidpoint` is the planted wrong solver of P-solver.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Method {
    Bisect,
    FirstBracketMidpoint,
}

pub const RHO2_LO: f64 = -4.0;
pub const RHO2_HI: f64 = 16.0;
pub const N_RHO2: usize = 81;
pub const W_STAKE: f64 = 0.049;
pub const LIMIT_YEARS: f64 = 5.9e33;
pub const TAN_BETA: f64 = 48.9;

type Eval = (Spectrum, f64, Boundary);

fn soft(m_half: f64, m0: f64, a: f64, delta: f64, rho2: f64) -> Soft {
    let m0sq = m0 * m0;
    Soft { m_half, m0, a0: a * m0, mhu2: (rho2 - 0.5 * delta) * m0sq, mhd2: (rho2 + 0.5 * delta) * m0sq }
}

/// The 81 samples of `mu(rho^2)` for one `(M_1/2, m_0, a, Delta)`; `None` where the spectrum is an error.
#[derive(Debug, Clone)]
pub struct Curve {
    pub m_half: f64,
    pub m0: f64,
    pub a: f64,
    pub delta: f64,
    pub mu: Vec<Option<f64>>,
}

impl Curve {
    pub fn rho2_at(k: usize) -> f64 { RHO2_LO + (RHO2_HI - RHO2_LO) * k as f64 / (N_RHO2 - 1) as f64 }

    pub fn new(tab: &UnifTable, m_half: f64, m0: f64, a: f64, delta: f64, o: &Opts) -> Curve {
        let mu = (0..N_RHO2)
            .map(|k| {
                spectrum_self_consistent(tab, &soft(m_half, m0, a, delta, Self::rho2_at(k)), o, 1.0).ok().map(|(sp, _, _)| sp.mu.abs())
            })
            .collect();
        Curve { m_half, m0, a, delta, mu }
    }

    /// Some `rho^2` on the grid gives electroweak symmetry breaking.
    pub fn any_defined(&self) -> bool { self.mu.iter().any(|x| x.is_some()) }

    fn eval(&self, tab: &UnifTable, rho2: f64, o: &Opts) -> Option<Eval> {
        spectrum_self_consistent(tab, &soft(self.m_half, self.m0, self.a, self.delta, rho2), o, 1.0).ok()
    }

    /// Bisect one bracket `[lo, hi]` (`lo_neg`: `mu` is below the target at `lo`; an undefined value counts as below,
    /// amendment 2'). Stops when a defined midpoint has `|mu - target| <= 1e-9 target` or after 200 halvings. Returns the
    /// best defined midpoint iff it is within `1e-6` relative of the target (amendment 2'').
    fn bisect(&self, tab: &UnifTable, mut lo: f64, mut hi: f64, lo_neg: bool, target: f64, o: &Opts) -> Option<(f64, Eval)> {
        let mut best: Option<(f64, f64, Eval)> = None;
        for _ in 0..200 {
            let mid = 0.5 * (lo + hi);
            if mid <= lo || mid >= hi { break; }
            let ev = self.eval(tab, mid, o);
            let neg = match &ev { None => true, Some(e) => e.0.mu.abs() - target < 0.0 };
            if neg == lo_neg { lo = mid; } else { hi = mid; }
            if let Some(e) = ev {
                let err = (e.0.mu.abs() - target).abs();
                if best.as_ref().map_or(true, |b| err < b.0) { best = Some((err, mid, e)); }
                if err <= 1e-9 * target { break; }
            }
        }
        match best { Some((err, mid, e)) if err <= 1e-6 * target => Some((mid, e)), _ => None }
    }

    /// The stake's three steps for one `mu` target. A bracket whose bisection meets an error is dropped
    /// (it is still counted in `roots`).
    pub fn solve(&self, tab: &UnifTable, p: &Point, o: &Opts, method: Method) -> Option<Solved> {
        let mut brackets: Vec<(f64, f64, bool, bool)> = vec![];
        for k in 0..N_RHO2 - 1 {
            // undefined counts as below the target; a bracket needs at least one defined end above it (amendment 2')
            let below = |m: Option<f64>| m.map_or(true, |m| m - p.mu < 0.0);
            if self.mu[k].is_none() && self.mu[k + 1].is_none() { continue; }
            let (n0, n1) = (below(self.mu[k]), below(self.mu[k + 1]));
            if n0 != n1 { brackets.push((Self::rho2_at(k), Self::rho2_at(k + 1), n0, self.mu[k].is_none() || self.mu[k + 1].is_none())); }
        }
        if brackets.is_empty() { return None; }
        let mut roots = 0usize;
        let mut edge = false;
        let mut best: Option<(f64, Eval)> = None;
        let mut take = |c: Option<(f64, Eval)>, e: bool| {
            if let Some(c) = c {
                roots += 1;
                if best.as_ref().map_or(true, |b| (c.0 - 1.0).abs() < (b.0 - 1.0).abs()) { best = Some(c); edge = e; }
            }
        };
        match method {
            Method::Bisect => for &(lo, hi, n, e) in &brackets { take(self.bisect(tab, lo, hi, n, p.mu, o), e); },
            Method::FirstBracketMidpoint => {
                let mid = 0.5 * (brackets[0].0 + brackets[0].1);
                take(self.eval(tab, mid, o).map(|e| (mid, e)), brackets[0].3);
            }
        }
        let (rho2, (sp, t, bnd)) = best?;
        let tau = proton_k_nu_years(&proton_input(&sp, bnd.m_u, W_STAKE)).unwrap_or(f64::NAN);
        Some(Solved {
            point: *p, rho2, roots, edge, m_u: bnd.m_u, tau_years: tau, delta_b: delta_b(&sp), t_susy: t,
            scalar_scale: (sp.state.mu3 * sp.state.me3).powf(0.25), spectrum: sp,
        })
    }
}

/// Solve one point (builds its own curve; use [`Curve`] to share it across `mu`).
pub fn solve(tab: &UnifTable, p: &Point, o: &Opts) -> Option<Solved> { solve_with(tab, p, o, Method::Bisect) }

pub fn solve_with(tab: &UnifTable, p: &Point, o: &Opts, method: Method) -> Option<Solved> {
    Curve::new(tab, p.m_half, p.m0, p.a, p.delta, o).solve(tab, p, o, method)
}

fn logspace(lo: f64, hi: f64, n: usize) -> Vec<f64> {
    (0..n).map(|k| (lo.ln() + (hi.ln() - lo.ln()) * k as f64 / (n - 1) as f64).exp()).collect()
}

pub const MU_AXIS: [f64; 6] = [1000.0, 2000.0, 4000.0, 8000.0, 16000.0, 32000.0];

/// The `(M_1/2, m_0, a, Delta)` bases, 480 of them.
pub fn bases() -> Vec<[f64; 4]> {
    let mut v = vec![];
    for &mh in &logspace(250.0, 250_000.0, 10) {
        for &m0 in &logspace(1000.0, 2_000_000.0, 12) {
            for &a in &[-2.0, 0.0] {
                for &d in &[0.0, 1.0] { v.push([mh, m0, a, d]); }
            }
        }
    }
    v
}

/// The 2 880 points, `mu` varying fastest.
pub fn grid() -> Vec<Point> {
    bases().iter().flat_map(|b| MU_AXIS.iter().map(move |&mu| Point { m_half: b[0], m0: b[1], mu, a: b[2], delta: b[3] })).collect()
}

/// Arm 1: electroweak symmetry breaking (a solved point), `Delta_b` in band, `T_SUSY` in window.
pub fn survives_arm1(s: &Solved) -> bool {
    s.delta_b >= DELTA_B_BAND.0 && s.delta_b <= DELTA_B_BAND.1 && s.t_susy >= T_WINDOW.0 && s.t_susy <= T_WINDOW.1
}
/// Arm 2: drops the `Delta_b` condition.
pub fn survives_arm2(s: &Solved) -> bool { s.t_susy >= T_WINDOW.0 && s.t_susy <= T_WINDOW.1 }

fn clears(s: &Solved) -> bool { s.tau_years >= LIMIT_YEARS }

#[derive(Debug, Clone, PartialEq)]
pub enum Verdict {
    Hit,
    Miss(String),
    NoVerdict(String),
}
impl Verdict {
    pub fn line(&self, name: &str) -> String {
        match self {
            Verdict::Hit => format!("{name}: HIT"),
            Verdict::Miss(s) => format!("{name}: MISS ({s})"),
            Verdict::NoVerdict(s) => format!("{name}: no verdict ({s})"),
        }
    }
}

pub fn describe(s: &Solved) -> String {
    let p = &s.point;
    format!(
        "M1/2 {:.0} m0 {:.0} mu {:.0} a {} Delta {} rho2 {:.4} scale {:.0} gluino {:.0} lightest {:.0} ({:?}) m_h {:.1} Db {:.4} T {:.0} tau {:.3e}",
        p.m_half, p.m0, p.mu, p.a, p.delta, s.rho2, s.scalar_scale, s.spectrum.gluino, s.spectrum.lsp_mass, s.spectrum.lsp, s.spectrum.m_h,
        s.delta_b, s.t_susy, s.tau_years
    )
}

fn longest<'a>(v: &[&'a Solved]) -> Option<&'a Solved> {
    v.iter().copied().filter(|s| !s.tau_years.is_nan()).max_by(|a, b| a.tau_years.partial_cmp(&b.tau_years).unwrap())
}

/// H1: HIT iff arm 1 has survivors and none clears `5.9e33` yr. MISS: any survivor clears. No verdict: arm 1 empty.
pub fn h1(all: &[Solved]) -> Verdict {
    let a1: Vec<&Solved> = all.iter().filter(|s| survives_arm1(s)).collect();
    if a1.is_empty() { return Verdict::NoVerdict("arm 1 has no survivor".into()); }
    let c: Vec<String> = a1.iter().filter(|s| clears(s)).map(|s| describe(s)).collect();
    if c.is_empty() { Verdict::Hit } else { Verdict::Miss(format!("{} arm-1 survivors clear: {}", c.len(), c.join("; "))) }
}

/// H2: longest arm-1 lifetime in `[1e29, 5.9e33)`. MISS below `1e29`. At or above the limit is H1's MISS: no verdict.
pub fn h2(all: &[Solved]) -> Verdict {
    let a1: Vec<&Solved> = all.iter().filter(|s| survives_arm1(s)).collect();
    let Some(l) = longest(&a1) else { return Verdict::NoVerdict("arm 1 has no survivor".into()) };
    if l.tau_years >= LIMIT_YEARS { Verdict::NoVerdict("an arm-1 survivor clears: H1's MISS".into()) }
    else if l.tau_years >= 1e29 { Verdict::Hit }
    else { Verdict::Miss(format!("longest arm-1 lifetime {:.3e} yr: {}", l.tau_years, describe(l))) }
}

/// H3: HIT iff arm 2 has a survivor with `tau >= 5.9e33` yr. MISS: none; the longest and its point.
pub fn h3(all: &[Solved]) -> Verdict {
    let a2: Vec<&Solved> = all.iter().filter(|s| survives_arm2(s)).collect();
    if a2.iter().any(|s| clears(s)) { return Verdict::Hit; }
    match longest(&a2) {
        Some(l) => Verdict::Miss(format!("longest arm-2 lifetime {:.3e} yr: {}", l.tau_years, describe(l))),
        None => Verdict::Miss("arm 2 has no survivor".into()),
    }
}

fn clearing2(all: &[Solved]) -> Vec<&Solved> { all.iter().filter(|s| survives_arm2(s) && clears(s)).collect() }

/// H4: over arm-2 clearing points the smallest scalar scale lies in `[60, 600]` TeV. No verdict if H3 is MISS.
pub fn h4(all: &[Solved]) -> Verdict {
    let c = clearing2(all);
    if c.is_empty() { return Verdict::NoVerdict("H3 is MISS".into()); }
    let m = c.iter().map(|s| s.scalar_scale).fold(f64::INFINITY, f64::min);
    if (60_000.0..=600_000.0).contains(&m) { Verdict::Hit } else { Verdict::Miss(format!("smallest scalar scale {:.1} TeV", m / 1000.0)) }
}

/// H5: over arm-2 clearing points the largest `Delta_b` is below `0.10`. No verdict if H3 is MISS.
pub fn h5(all: &[Solved]) -> Verdict {
    let c = clearing2(all);
    if c.is_empty() { return Verdict::NoVerdict("H3 is MISS".into()); }
    let m = c.iter().map(|s| s.delta_b).fold(f64::NEG_INFINITY, f64::max);
    if m < 0.10 { Verdict::Hit } else { Verdict::Miss(format!("largest Delta_b {m:.4}")) }
}

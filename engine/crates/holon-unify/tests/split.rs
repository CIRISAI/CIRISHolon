//! SPLIT1 (`conformance/unify/SPLIT1_STAKE.md`): the six plants. The verdicts H1 to H5 are data printed by
//! the example `split1`, not assertions. Written before `src/split.rs`.

use holon_unify::spectrum::{loop_f, proton_k_nu_years, Opts, ProtonInput, UnifTable};
use holon_unify::split::*;
use holon_unify::triplet;
use std::sync::OnceLock;

fn rel(a: f64, b: f64) -> f64 { (a - b).abs() / b.abs().max(1e-300) }

fn tab() -> &'static UnifTable {
    static T: OnceLock<UnifTable> = OnceLock::new();
    T.get_or_init(|| UnifTable::build(TAN_BETA).expect("unification table"))
}

const ROOT_POINTS: [(f64, f64); 3] = [(4000.0, 2000.0), (8000.0, 4000.0), (16000.0, 8000.0)];

fn pt(m0: f64, mu: f64) -> Point { Point { m_half: 1000.0, m0, mu, a: 0.0, delta: 1.0 } }

/// The nearest grid point (in `ln` distance of `M_1/2`, `m_0`, `mu`; `a = 0`, `Delta = 1`) that has a root.
fn nearest_with_root(p: &Point, o: &Opts) -> String {
    let d = |q: &Point| ((q.m_half / p.m_half).ln().powi(2) + (q.m0 / p.m0).ln().powi(2) + (q.mu / p.mu).ln().powi(2)).sqrt();
    let mut g: Vec<Point> = grid().into_iter().filter(|q| q.a == 0.0 && q.delta == 1.0).collect();
    g.sort_by(|a, b| d(a).partial_cmp(&d(b)).unwrap());
    for q in g.iter().take(60) {
        if solve(tab(), q, o).is_some() { return format!("{q:?}"); }
    }
    "none among the 60 nearest".into()
}

/// P-root's check at one point: the solved `rho^2` returns the chosen `mu` to `1e-6` relative.
fn root_ok(p: &Point, m: Method) -> Result<(), String> {
    let o = Opts::standard();
    match solve_with(tab(), p, &o, m) {
        None => Err(format!("no root at {p:?}; nearest grid point with a root: {}", nearest_with_root(p, &o))),
        Some(s) => {
            let r = rel(s.spectrum.mu.abs(), p.mu);
            if r < 1e-6 { Ok(()) } else { Err(format!("{p:?}: solved rho2 {} returns mu {} (rel err {r:.2e})", s.rho2, s.spectrum.mu)) }
        }
    }
}

/// P-root. "At three points with a root and `m_0^2/mu^2 < 1e4` (`M_1/2 = 1 000`, `a = 0`, `Delta = 1`, and
/// `(m_0, mu)` = `(4 000, 2 000)`, `(8 000, 4 000)`, `(16 000, 8 000)`; if one has no root the test names the
/// nearest grid point that has), the solved `rho^2` returns the chosen `mu` to `1e-6` relative."
#[test]
fn p_root_solved_rho2_returns_mu() {
    for (m0, mu) in ROOT_POINTS {
        let p = pt(m0, mu);
        assert!(p.m0 * p.m0 / (p.mu * p.mu) < 1e4);
        if let Err(e) = root_ok(&p, Method::Bisect) { panic!("P-root: {e}"); }
    }
}

/// P-old. "At one SPECTRUM1 survivor (the median-lifetime one of `triplet::survivors()`), taking `mu` from its
/// record and solving returns a root within `1e-3` of its own `rho^2`, and at that root the lifetime agrees with
/// its record to `1e-2` relative."
#[test]
fn p_old_spectrum1_survivor() {
    let mut v: Vec<_> = triplet::survivors().iter().collect();
    v.sort_by(|a, b| a.tau_k_nu.partial_cmp(&b.tau_k_nu).unwrap());
    let r = v[v.len() / 2];
    let m0sq = r.soft.m0 * r.soft.m0;
    let rho2 = (r.soft.mhu2 + r.soft.mhd2) / (2.0 * m0sq);
    let p = Point { m_half: r.soft.m_half, m0: r.soft.m0, mu: r.sp.mu.abs(), a: r.soft.a0 / r.soft.m0, delta: (r.soft.mhd2 - r.soft.mhu2) / m0sq };
    let s = solve(tab(), &p, &Opts::standard()).unwrap_or_else(|| panic!("P-old: no root at the median survivor {p:?}"));
    assert!(rel(s.rho2, rho2) < 1e-3, "P-old: solved rho2 {} vs the record's {rho2} ({} roots)", s.rho2, s.roots);
    assert!(rel(s.tau_years, r.tau_k_nu) < 1e-2, "P-old: lifetime {:.4e} vs record {:.4e}", s.tau_years, r.tau_k_nu);
}

/// P-loop. "`loop_f(mu, m^2, m^2 (1 + 1e-6))` times `m^2/mu` is within `1e-3` of 1 for `mu = 3 000`,
/// `m = 300 000`; and `loop_f(6 000, 5 900^2, 1 900^2)` is `0.14e-3` per GeV to 10 %."
#[test]
fn p_loop_both_regimes() {
    let (mu, m) = (3000.0f64, 300_000.0f64);
    let x = loop_f(mu, m * m, m * m * (1.0 + 1e-6)) * m * m / mu;
    assert!((x - 1.0).abs() < 1e-3, "degenerate heavy limit: f m^2/mu = {x}");
    let f = loop_f(6000.0, 5900.0 * 5900.0, 1900.0 * 1900.0);
    assert!(rel(f, 0.14e-3) < 0.10, "loop_f(6000, 5900^2, 1900^2) = {f:.4e} per GeV");
}

/// P-decouple. "Between the two solved points `(M_1/2, mu, a, Delta) = (1 000, 4 000, 0, 1)` at `m_0 = 32 000`
/// and at `m_0 = 320 000` (not grid values; solved the same way), the lifetime ratio lies in `[1e3, 1e5]` and
/// `Delta_b` falls by a ratio above 20. If either point has no root the test fails and names it."
#[test]
fn p_decouple_lifetime_and_delta_b() {
    let o = Opts::standard();
    let (a, b) = (pt(32_000.0, 4000.0), pt(320_000.0, 4000.0));
    let sa = solve(tab(), &a, &o).unwrap_or_else(|| panic!("P-decouple: no root at {a:?}"));
    let sb = solve(tab(), &b, &o).unwrap_or_else(|| panic!("P-decouple: no root at {b:?}"));
    let ratio = sb.tau_years / sa.tau_years;
    assert!((1e3..=1e5).contains(&ratio), "lifetime ratio {ratio:.3e} ({:.3e} -> {:.3e})", sa.tau_years, sb.tau_years);
    let fall = sa.delta_b.abs() / sb.delta_b.abs();
    assert!(fall > 20.0, "Delta_b {:.4} -> {:.4}, ratio {fall:.2}", sa.delta_b, sb.delta_b);
}

/// P-solver. "A solver planted to return the first bracket's midpoint without bisecting fails P-root."
#[test]
fn p_solver_midpoint_fails_p_root() {
    // the correct solver passes the same check (so the failure below is the planted solver's)
    for (m0, mu) in ROOT_POINTS {
        if let Err(e) = root_ok(&pt(m0, mu), Method::Bisect) { panic!("P-solver: the real solver fails P-root: {e}"); }
    }
    let failed = ROOT_POINTS.iter().filter(|&&(m0, mu)| root_ok(&pt(m0, mu), Method::FirstBracketMidpoint).is_err()).count();
    assert!(failed > 0, "the planted first-bracket-midpoint solver passed P-root at every point");
}

/// P-triplet. "Doubling `M_HC` multiplies the lifetime by 4 to `1e-9` relative."
#[test]
fn p_triplet_lifetime_scales_as_mhc_squared() {
    let base = ProtonInput {
        m_hc: 1.5e16, y_t: 0.55, y_tau: 0.45, y_s: 0.009, mu: 6000.0, m_stop_r2: 5900.0 * 5900.0, m_stau_r2: 1900.0 * 1900.0, w: 0.049, a_s: 1.25,
    };
    let t1 = proton_k_nu_years(&base).unwrap();
    let t2 = proton_k_nu_years(&ProtonInput { m_hc: 2.0 * base.m_hc, ..base }).unwrap();
    assert!(rel(t2 / t1, 4.0) < 1e-9, "tau(2 M_HC)/tau(M_HC) = {}", t2 / t1);
}

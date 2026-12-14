use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::*;

const ETA_OBS: f64 = 6.1e-10;
const V: f64 = 174.0;
const SIN2B: f64 = 0.9996;
const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const BAND: (f64, f64) = (0.5, 2.0);

struct Row {
    label: &'static str,
    k: f64,
    y: f64,
    c: f64,
    g: f64,
    d: f64,
    /// the joining constant's `g*` (the stake's primary: the same as `g`)
    g_join: f64,
    v: f64,
    plant_double: bool,
}

fn hh(g: f64) -> f64 {
    1.66 * g.sqrt()
}

struct Solved {
    n: f64,
    kappa: f64,
    a_direct: f64,
    n_direct: f64,
}

fn solve(row: &Row, p: f64, grid_lnk: &[f64], grid_a: &[f64], l: &TauLadder) -> Vec<Solved> {
    let h = hh(row.g);
    let scale = if row.plant_double { 2.0 } else { 1.0 };
    let n_of_a = |a: f64| scale * row.d / ETA_OBS * a.abs();
    let a_at = |kap: f64| -> f64 {
        let t = kap.ln();
        let (lo, hi) = (grid_lnk[0], grid_lnk[grid_lnk.len() - 1]);
        if t < lo {
            grid_a[0] * kap / grid_lnk[0].exp()
        } else if t > hi {
            grid_a[grid_a.len() - 1] * grid_lnk[grid_lnk.len() - 1].exp() / kap
        } else {
            interp_cubic(grid_lnk, grid_a, t)
        }
    };
    let rhs = |n: f64| n_of_a(a_at(kappa_of_n(row.c, row.y, h, n)));
    fixed_points(&rhs, 1.0, 1.0e9, 1200)
        .into_iter()
        .map(|n| {
            let kappa = kappa_of_n(row.c, row.y, h, n);
            let a_direct = l.a_phys(p, kappa, Order::ER, Order::RE);
            Solved { n, kappa, a_direct, n_direct: n_of_a(a_direct) }
        })
        .collect()
}

// ---- not part of the span: line 90 verbatim as the body of `upper` ----
/// `frame_join.rs` line 90 (the walk's upper bound over the grid), verbatim; returns `(imax, amax)`.
pub fn upper(a: &[f64]) -> (usize, f64) {
        let (imax, amax) = a.iter().enumerate().fold((0, 0.0f64), |b, (i, &v)| if v.abs() > b.1 { (i, v.abs()) } else { b });
    (imax, amax)
}

// ---- not part of the span: solve_with and rhs_with, lines 37 to 61 and 38 to 52 with only the tokens `1.0, 1.0e9, 1200`,
// `ETA_OBS` and `hh(row.g)` made arguments (the token diff is in DIGESTS) ----
fn solve_with(row: &Row, p: f64, grid_lnk: &[f64], grid_a: &[f64], l: &TauLadder, nlo: f64, nhi: f64, npts: usize, eta: f64, h_arg: f64) -> Vec<Solved> {
    let h = h_arg;
    let scale = if row.plant_double { 2.0 } else { 1.0 };
    let n_of_a = |a: f64| scale * row.d / eta * a.abs();
    let a_at = |kap: f64| -> f64 {
        let t = kap.ln();
        let (lo, hi) = (grid_lnk[0], grid_lnk[grid_lnk.len() - 1]);
        if t < lo {
            grid_a[0] * kap / grid_lnk[0].exp()
        } else if t > hi {
            grid_a[grid_a.len() - 1] * grid_lnk[grid_lnk.len() - 1].exp() / kap
        } else {
            interp_cubic(grid_lnk, grid_a, t)
        }
    };
    let rhs = |n: f64| n_of_a(a_at(kappa_of_n(row.c, row.y, h, n)));
    fixed_points(&rhs, nlo, nhi, npts)
        .into_iter()
        .map(|n| {
            let kappa = kappa_of_n(row.c, row.y, h, n);
            let a_direct = l.a_phys(p, kappa, Order::ER, Order::RE);
            Solved { n, kappa, a_direct, n_direct: n_of_a(a_direct) }
        })
        .collect()
}

fn rhs_with(row: &Row, grid_lnk: &[f64], grid_a: &[f64], eta: f64, h_arg: f64, n: f64) -> f64 {
    let h = h_arg;
    let scale = if row.plant_double { 2.0 } else { 1.0 };
    let n_of_a = |a: f64| scale * row.d / eta * a.abs();
    let a_at = |kap: f64| -> f64 {
        let t = kap.ln();
        let (lo, hi) = (grid_lnk[0], grid_lnk[grid_lnk.len() - 1]);
        if t < lo {
            grid_a[0] * kap / grid_lnk[0].exp()
        } else if t > hi {
            grid_a[grid_a.len() - 1] * grid_lnk[grid_lnk.len() - 1].exp() / kap
        } else {
            interp_cubic(grid_lnk, grid_a, t)
        }
    };
    let rhs = |n: f64| n_of_a(a_at(kappa_of_n(row.c, row.y, h, n)));
    rhs(n)
}

// ---- not part of the span: the wrappers ----
/// One root as `solve` returns it: `(n, kappa, a_direct, n_direct)`.
pub type Root = (f64, f64, f64, f64);
fn row_of(c: f64, y: f64, g: f64, d: f64, scale2: bool) -> Row {
    Row { label: "lane W", k: 0.0, y, c, g, d, g_join: g, v: V, plant_double: scale2 }
}
fn roots_of(v: Vec<Solved>) -> Vec<Root> {
    v.into_iter().map(|s| (s.n, s.kappa, s.a_direct, s.n_direct)).collect()
}
/// The verbatim `solve` (the scan `(1, 1e9, 1200)`, `ETA_OBS`, `h = hh(g)`).
pub fn solve_pub(c: f64, y: f64, g: f64, d: f64, scale2: bool, p: f64, lnk: &[f64], a: &[f64], l: &TauLadder) -> Vec<Root> {
    roots_of(solve(&row_of(c, y, g, d, scale2), p, lnk, a, l))
}
/// `solve_with`: the scan, `eta` and `h` as arguments.
pub fn solve_with_pub(c: f64, y: f64, h: f64, d: f64, eta: f64, scale2: bool, p: f64, lnk: &[f64], a: &[f64], l: &TauLadder, nlo: f64, nhi: f64, npts: usize) -> Vec<Root> {
    roots_of(solve_with(&row_of(c, y, 0.0, d, scale2), p, lnk, a, l, nlo, nhi, npts, eta, h))
}
/// `rhs_with` at `n`.
pub fn rhs_with_pub(c: f64, y: f64, h: f64, d: f64, eta: f64, scale2: bool, lnk: &[f64], a: &[f64], n: f64) -> f64 {
    rhs_with(&row_of(c, y, 0.0, d, scale2), lnk, a, eta, h, n)
}
/// `hh(g)` of the span.
pub fn hh_pub(g: f64) -> f64 {
    hh(g)
}
/// The span's `ETA_OBS`.
pub const ETA_OBS_PUB: f64 = ETA_OBS;

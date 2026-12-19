//! SPEC_S1X amendment 8, amendment 2: the bound spans of first_heat2_a2.rs at d61f627e (DIGESTS), then the wrappers.
use holon_baryo::n_eq;
use holon_baryo::two_sector::{edges_tau, two_sector_ticks, Ticks, SOURCE_SHARE};
use holon_baryo::walk::{geomspace, source, tick_data, Order, Source, NZ, Z0, Z1};
use holon_baryo::bessel_k_scaled;
use holon_closure::frame::frames_per_hubble_time_at;
const G_STAR: f64 = 228.75;
/// The record's heavy state at each width (CELL_WIDTH1_RESULTS.md, tan beta 50): `(a, M in GeV, kappa, A_th printed (4 figures),
/// z_s as the stake prints it)`. RULING2-3: A2's cell is the record's (K = 2.864, the width's kappa), at the record's rungs.
const A2_CELLS: [(f64, f64, f64, f64, f64); 2] = [(1.0, 1.8767e16, 0.03582, 1.153e-3, 0.0109), (3.53, 6.4268e15, 0.10460, 2.784e-3, 0.0070)];
/// The record's log step, `(ln Z1 - ln Z0)/(NZ - 1)`.
fn record_step() -> f64 {
    (Z1.ln() - Z0.ln()) / ((NZ - 1) as f64)
}

/// RULING2-1: the record's grid `geomspace(Z0, Z1, NZ)` unchanged, with points `Z0 exp(-j step)` prepended for `j = J..1`, `J` the
/// least integer with `Z0 exp(-J step) <= z_min` (none when `z_min >= Z0`). `step_mult` is 1 clean, 2 under G-A2x's plant.
/// Returns the grid and the number of prepended points.
fn ext_grid(z_min: f64, step_mult: f64) -> (Vec<f64>, usize) {
    let base = geomspace(Z0, Z1, NZ);
    if z_min >= Z0 {
        return (base, 0);
    }
    let st = record_step() * step_mult;
    let j = ((Z0 / z_min).ln() / st).ceil() as usize;
    let mut g: Vec<f64> = (1..=j).rev().map(|i| (Z0.ln() - (i as f64) * st).exp()).collect();
    g.extend_from_slice(&base);
    (g, j)
}

struct Late {
    s: Source,
    i_s: usize,
    z_s: f64,
}

fn start_index(z: &[f64], z0: f64) -> usize {
    z.partition_point(|&v| v < z0)
}

/// `first_heat2.rs`'s `late_source` on a given grid: below `i_s`, `g = w = wc = 0`; at `i_s`, `x = N_i - N_eq(z_s)`; from `i_s`, the
/// record's exponential integrator line for line (`walk::source`), `wc` the trapezoid from `wc[i_s] = 0`. `n_i = None` is the
/// injected-at-equilibrium start `N_i = N_eq(z_s)` (`x0 = 0` exactly).
fn late_on(z: Vec<f64>, k: f64, z0: f64, n_i: Option<f64>) -> Late {
    let n = z.len();
    let i_s = start_index(&z, z0);
    assert!(i_s < n - 1, "start z0 = {} lies beyond the grid", z0);
    let z_s = z[i_s];
    let k1: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut w = vec![0.0; n];
    for i in i_s..n {
        w[i] = 0.25 * k * z[i].powi(3) * k1[i] * (-z[i]).exp();
    }
    let x0 = match n_i {
        None => 0.0,
        Some(v) => v - n_eq(z_s),
    };
    let mut x = vec![0.0; n];
    x[i_s] = x0;
    for i in i_s..n - 1 {
        let zm = (z[i + 1] * z[i]).sqrt();
        let h = z[i + 1] - z[i];
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let dm = k * zm * k1m / k2m;
        let fm = 0.5 * zm * zm * k1m * (-zm).exp();
        let e = (-dm * h).exp();
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    }
    let mut g = vec![0.0; n];
    for i in i_s..n {
        g[i] = k * z[i] * k1[i] / k2[i] * x[i];
    }
    let mut wc = vec![0.0; n];
    for i in i_s + 1..n {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Late { s: Source { z, g, w, wc }, i_s, z_s }
}
/// A1's identity `z_first = sqrt(2a/n')`, `n'` at `T = M` (FRAME-JOIN-1's `frames_per_hubble_time_at`).
fn z_first(a: f64, m: f64) -> (f64, f64) {
    let np = frames_per_hubble_time_at(m, G_STAR).unwrap();
    ((2.0 * a / np).sqrt(), np)
}

// ---- not part of the spans: the wrappers ----
/// `ext_grid(z_min, step_mult)`.
pub fn ext_grid_pub(z_min: f64, step_mult: f64) -> (Vec<f64>, usize) {
    ext_grid(z_min, step_mult)
}
/// `late_on(z, k, z0, n_i)`: `(source, i_s, z_s)`.
pub fn late_on_pub(z: Vec<f64>, k: f64, z0: f64, n_i: Option<f64>) -> (Source, usize, f64) {
    let l = late_on(z, k, z0, n_i);
    (l.s, l.i_s, l.z_s)
}
/// `z_first(a, m)`: `(z_first, n')`.
pub fn z_first_pub(a: f64, m: f64) -> (f64, f64) {
    z_first(a, m)
}
/// `record_step()`.
pub fn record_step_pub() -> f64 {
    record_step()
}
/// `A2_CELLS`.
pub fn a2_cells() -> [(f64, f64, f64, f64, f64); 2] {
    A2_CELLS
}

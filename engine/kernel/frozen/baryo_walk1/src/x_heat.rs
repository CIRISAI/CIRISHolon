use holon_baryo::two_sector::{edges_lin, edges_tau, kappa_of_n, two_sector_ticks, Ticks, SOURCE_SHARE};
use holon_baryo::walk::{geomspace, source, tick_data, walk, wtotal, Order, Source, NZ, Z0, Z1};
use holon_baryo::{bessel_k_scaled, n_eq};
use holon_closure::frame::{frames_per_hubble_time_at, washout_k, PLANCK_MASS_GEV};

fn grid() -> Vec<f64> {
    geomspace(Z0, Z1, NZ)
}


// ---- The late-start builder (copied from first_heat.rs) ----
#[derive(Clone, Copy, Debug)]
enum Start {
    /// `x0 = 0.0` literally: heavy states at equilibrium at `z_s` (the record's start when `z_s = Z0`).
    Thermal,
    /// `N_i` present when the bath appears: `x0 = N_i - N_eq(z_s)`. `Abundance(0.0)` is the empty start.
    Abundance(f64),
}
fn start_name(s: Start) -> String {
    match s {
        Start::Thermal => "thermal (x0 = 0, equilibrium at z_s)".to_string(),
        Start::Abundance(v) if v == 0.0 => "empty (N_i = 0)".to_string(),
        Start::Abundance(v) => format!("injected (N_i = {:.6})", v),
    }
}

struct Late {
    s: Source,
    i_s: usize,
    z_s: f64,
}

/// The first grid point with `z >= z0`.
fn start_index(z: &[f64], z0: f64) -> usize {
    z.partition_point(|&v| v < z0)
}

/// The record's grid; below `i_s`: `g = w = wc = 0`; at `i_s`: `x = x0`; from `i_s`: the record's exponential integrator line for line
/// (`walk::source`), `wc` the trapezoid from `wc[i_s] = 0`. With `i_s = 0` and `Start::Thermal` it is `walk::source(K)` bit for bit.
fn late_source(k: f64, z0: f64, start: Start) -> Late {
    let z = grid();
    let i_s = start_index(&z, z0);
    assert!(i_s < NZ - 1, "start z0 = {} lies beyond the grid", z0);
    let z_s = z[i_s];
    let k1: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut w = vec![0.0; NZ];
    for i in i_s..NZ {
        w[i] = 0.25 * k * z[i].powi(3) * k1[i] * (-z[i]).exp();
    }
    let x0 = match start {
        Start::Thermal => 0.0,
        Start::Abundance(n_i) => n_i - n_eq(z_s),
    };
    let mut x = vec![0.0; NZ];
    x[i_s] = x0;
    for i in i_s..NZ - 1 {
        let zm = (z[i + 1] * z[i]).sqrt();
        let h = z[i + 1] - z[i];
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let dm = k * zm * k1m / k2m;
        let fm = 0.5 * zm * zm * k1m * (-zm).exp();
        let e = (-dm * h).exp();
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    }
    let mut g = vec![0.0; NZ];
    for i in i_s..NZ {
        g[i] = k * z[i] * k1[i] / k2[i] * x[i];
    }
    let mut wc = vec![0.0; NZ];
    for i in i_s + 1..NZ {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Late { s: Source { z, g, w, wc }, i_s, z_s }
}

/// `(i_s, z_s)` for a start `z0` on the record's grid.
fn z_s_of(z0: f64) -> (usize, f64) {
    let z = grid();
    let i = start_index(&z, z0);
    (i, z[i])
}

// ---- Frames, the absolute net, Richardson (copied from first_heat.rs, the rung labels made an argument) ----
/// `Ticks { om, sv, h, decays: 1.0 }` from `tick_data`: `net_per_decay` is then the absolute net, in units of `N_eq(0)`.
fn ticks_abs(s: &Source, edges: &[f64]) -> Ticks {
    let (om, sv, h) = tick_data(s, edges);
    Ticks { om, sv, h, decays: 1.0 }
}

/// The absolute Richardson value and its measured quality.
#[derive(Clone, Copy, Debug)]
struct Rich {
    /// `A = SOURCE_SHARE x (2 f(n3) - f(n2))`, `f = n x net`, `n` the labels.
    a: f64,
    /// `SOURCE_SHARE |R(n3) - R(n2)|`.
    abs_err: f64,
    // AMBIGUOUS (inherited from first_heat.rs, kept so G-E2 is G6's rule as FIRST-HEAT-1 applied it): `e = |R(top) - R(mid)|/|A|`
    // leaves open whether `R` carries SOURCE_SHARE as `A` does; both are taken in the same normalisation, `e = |R(top) - R(mid)|/|R(top)|`
    // (a factor 2 smaller than mixing them).
    /// `|R(n3) - R(n2)|/|R(n3)|`.
    err: f64,
    /// Positive exponent `q` in `|net| ~ n^-q`, least squares over the three rungs.
    order: f64,
    nets: [f64; 3],
}

fn rich_on(labels: &[f64; 3], nets: [f64; 3]) -> Rich {
    let f = |i: usize| labels[i] * nets[i];
    let r_mid = 2.0 * f(1) - f(0);
    let r_top = 2.0 * f(2) - f(1);
    let a = SOURCE_SHARE * r_top;
    let x: Vec<f64> = labels.iter().map(|n| n.ln()).collect();
    let y: Vec<f64> = nets.iter().map(|v| v.abs().ln()).collect();
    let mx = x.iter().sum::<f64>() / 3.0;
    let my = y.iter().sum::<f64>() / 3.0;
    let sl = (0..3).map(|j| (x[j] - mx) * (y[j] - my)).sum::<f64>() / (0..3).map(|j| (x[j] - mx) * (x[j] - mx)).sum::<f64>();
    Rich { a, abs_err: SOURCE_SHARE * (r_top - r_mid).abs(), err: (r_top - r_mid).abs() / r_top.abs(), order: -sl, nets }
}

// ---- not part of the spans: the wrappers ----
/// The record's start: `Thermal` (`x0 = 0`, equilibrium at `z_s`) when `n_i` is `None`, else `Abundance(n_i)`.
fn start_of(n_i: Option<f64>) -> Start {
    match n_i {
        None => Start::Thermal,
        Some(v) => Start::Abundance(v),
    }
}
/// `late_source(k, z0, start)`: the source and its start `(source, i_s, z_s)`.
pub fn late_source_pub(k: f64, z0: f64, n_i: Option<f64>) -> (Source, usize, f64) {
    let l = late_source(k, z0, start_of(n_i));
    (l.s, l.i_s, l.z_s)
}
/// `ticks_abs(s, edges)`.
pub fn ticks_abs_pub(s: &Source, edges: &[f64]) -> Ticks {
    ticks_abs(s, edges)
}
/// `rich_on(labels, nets)`: `(a, abs_err, err, order)`.
pub fn rich_on_pub(labels: &[f64; 3], nets: [f64; 3]) -> (f64, f64, f64, f64) {
    let r = rich_on(labels, nets);
    (r.a, r.abs_err, r.err, r.order)
}
/// `z_s_of(z0)`.
pub fn z_s_of_pub(z0: f64) -> (usize, f64) {
    z_s_of(z0)
}

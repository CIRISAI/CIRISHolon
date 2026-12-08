//! FIRST-HEAT-2 (campaign 117): what the excess runs from. Stake `conformance/omega/FIRST_HEAT2_STAKE.md`, frozen and committed
//! alone before this file was written; D0 ruled D-TAU in `conformance/omega/FIRST_HEAT2_D0_RULING.md`, committed alone. Arithmetic on
//! the two-flavour toy's walk and on textbook cosmology: `walk.rs` and `two_sector.rs` are called through their public functions and
//! the public fields of `Source` and `Ticks`, never edited.
//!
//! Arms implemented (the ones that run on the walk now, and C, which is arithmetic only):
//!   D1  the zero-start control on `edges_lin`, with gates G-D1 and G-D2 and their plants;
//!   E1  the lightest and middle heavy states, direct cells at n_M = 64, 128, 256, with gates G-E1 to G-E4 and their plants;
//!   C   the source arithmetic against FH4's read requirements, a printed table with its inputs, with G-C1 and its plant.
//! Not here: A (A1, A2, A3), B, F0 and E2's overlap (the stake's `first_heat2_cosmo.rs`, or owed); `read` names them and computes none.
//!
//! Subcommands:
//!   `gates`               every gate clean, then every plant in turn (each must turn its gate red); writes `gates_green.txt` with
//!                         this binary's fingerprint only when every clean gate is green and every plant convicts; exits 1 otherwise.
//!   `gates --plant NAME`  one gate with its plant on; exits 1 when the gate is red (what the plant must do).
//!   `read`                refuses (exit 3) unless the gates marker carries this binary's fingerprint; prints every staked statement of
//!                         D0, D1, C and E1 with exactly one branch each, in the stake's words.
//!   `--out DIR`           output directory, default `../conformance/omega/first_heat2/` (relative to `engine/`).
//! Single-threaded, std only, deterministic.
//!
//! Copied from `examples/first_heat.rs` (the example files cannot import each other): `hh`, `d_band`, `grid`, `start_index`,
//! `Start` (variants `Thermal`, `Abundance`; the G4 plant variant dropped), `Late` (field `x` dropped), `late_source` (plant parameter
//! and its two plant branches dropped; the integrator line for line), `ticks_abs`, `NetT`, `net_at`, `nets_at` (generalised to a
//! rung slice), `Rich`, `rich` (as `rich_on`, with the rung labels as an argument in place of `LADDER`), `g6_ok`, `g6_str`,
//! `corners` and `readings` (the `t_start` and `s` fields dropped), `fingerprint`, `marker_path`, `check_marker`, `branch_line`,
//! and the argument loop of `main`. From `examples/const_tau.rs`: `cells` (as `s2_cells`); from `tests/const_tau.rs`: `dsym`.
use std::fs;
use std::path::{Path, PathBuf};
use std::process::exit;

use holon_baryo::two_sector::{edges_lin, edges_tau, kappa_of_n, two_sector_ticks, Ticks, SOURCE_SHARE};
use holon_baryo::walk::{geomspace, source, tick_data, walk, wtotal, Order, Source, NZ, Z0, Z1};
use holon_baryo::{bessel_k_scaled, n_eq};
use holon_closure::frame::{frames_per_hubble_time_at, washout_k, PLANCK_MASS_GEV};

// ---- Inputs, each with its source (stake, "Inputs, each with its source"; the rest as in FIRST_HEAT1_STAKE.md) ----
const P: f64 = 0.5;
const G_STAR: f64 = 228.75;
const V_GEV: f64 = 174.0;
const SIN2B: f64 = 0.9996;
const ETA_OBS: f64 = 6.1e-10;
const D_CONV: f64 = 8.92e-3;
const C_READ: f64 = 4.83e-3;
const Y_TAU: f64 = 0.535;
/// The record's band in `y_tau` (+-15 %); `c` fixed.
const Y_BAND: [f64; 3] = [0.465, 0.535, 0.615];
/// tan beta 45 and 55: labelled readings outside the band.
const Y_LABELLED: [f64; 2] = [0.421, 0.732];
/// FH1's edge, the bar of E1: `Q_E >= 0.9977`.
const REACH: f64 = 0.9977;
/// `r < 0.036` at 95 % (BICEP/Keck, arXiv:2110.00483); labelled `r < 0.032` (arXiv:2112.07961 Eq. 7).
const R_BOUND: f64 = 0.036;
const R_BOUND_LABELLED: f64 = 0.032;
/// `ln(1e10 A_s) = 3.044 +- 0.014` (Planck 2018 VI, arXiv:1807.06209, Tables 1 and 2).
const LN_1E10_AS: f64 = 3.044;
const LN_1E10_AS_ERR: f64 = 0.014;
/// The stake's printed `T_max` and the record's rounding of it (FIRST-HEAT-1's `z0 = 3.910`, `1.339` use the latter).
const T_MAX_PRINTED: f64 = 4.78e15;
const T_MAX_RECORD: f64 = 4.8e15;
const ZETA3: f64 = 1.202_056_903_159_594_2;
/// The record's heavy state (FRAME-JOIN-1 R2): `K = 2.864`.
const K_REC: f64 = 2.864;
/// The record's rungs (FIRST-HEAT-1, G-D2, G-E1, D1).
const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
/// E's rungs (G-E2) and its plant's built rungs.
const E_RUNGS: [f64; 3] = [64.0, 128.0, 256.0];
const E_PLANT_BUILT: [f64; 3] = [64.0, 128.0, 512.0];
/// S2's rungs (`CONST_TAU_WALK.md`, S2: "at every rung n_L = 16..256").
const S2_RUNGS: [f64; 5] = [16.0, 32.0, 64.0, 128.0, 256.0];
/// G6's rule (FIRST_HEAT1_STAKE.md), which G-E2 takes over: order in [0.98, 1.05], Richardson error <= 0.01.
const G6_ORDER: (f64, f64) = (0.98, 1.05);
const G6_RICH: f64 = 0.01;
/// G5's unit roundoff.
const U_ROUND: f64 = 1.1e-16;
/// FH4's energy-fraction coefficient at the record's equal-number convention, and at boson number for the sneutrino (G-C1's plant).
const F_COEF: f64 = 4.855e-3;
const F_COEF_BOSON: f64 = 5.664e-3;

/// FH2's cells at `K = 2.864`: `(a, kappa, z0, A_late, A_th)` with `A_late`, `A_th` as FIRST_HEAT1_RESULTS.md prints them (4 figures).
const FH2_CELLS: [(f64, f64, f64, f64, f64); 2] = [(1.0, 0.03582, 3.910, -1.899e-5, 1.153e-3), (3.53, 0.10460, 1.339, -1.445e-3, 2.784e-3)];
/// The same cells as the run record prints them (`first_heat1/RUN_tables_2_and_read.txt`, 7 figures): reported beside G-D2, not gated.
const FH2_RUN_RECORD: [(f64, f64); 2] = [(-1.898810e-5, 1.152661e-3), (-1.445031e-3, 2.784484e-3)];

// ---- E's spectrum (stake, Candidate E, "The spectrum") ----
/// `m1 = 2.2404` meV (NU_GAPS1_STAKE.md R1) in GeV.
const M1_LIGHT_GEV: f64 = 2.2404e-12;
/// `M1` at one Planck length per cell and at the measured width (CELL_WIDTH1_RESULTS.md, as the stake prints them).
const M_HEAVY_A1: f64 = 1.8767e16;
const M_HEAVY_A353: f64 = 6.4268e15;
const A_MEASURED: f64 = 3.53;
/// JOIN-INPUTS-1's `m_D` band, GeV.
const M_D_BAND: (f64, f64) = (172.4, 243.8);
/// `(state, light partner, m_i/m1 by NU-GAPS-1's rule, K as the record's column)`.
// AMBIGUOUS: K is the stake's "record column" (2.864, 11.43, 64.2), as FIRST-HEAT-1 used it; under the one-Dirac-mass seesaw
// `K` scales with `m_i` and would be 11.456 and 64.13. The record column is used; `washout_k` at m1, 4 m1, 22.3923 m1 is printed beside.
const E_SPECTRUM: [(&str, &str, f64, f64); 3] = [("heaviest (the record's)", "m1", 1.0, 2.864), ("middle", "m2", 4.0, 11.43), ("lightest", "m3", 22.3923, 64.2)];
/// G-E3: the stake's table as printed, `(value, significant figures printed)`; columns M, M/T_max, n', kappa, A the fixed point needs.
const E_TABLE_M_D: (f64, i32) = (205.1, 4);
const E_TABLE_COLS: [&str; 5] = ["M (GeV)", "M/T_max", "n' at T = M", "kappa", "A = n' eta/(a d)"];
const E_TABLE: [[(f64, i32); 5]; 3] = [
    [(1.877e16, 4), (3.925, 4), (1.686e4, 4), (0.0358, 3), (1.153e-3, 4)],
    [(4.692e15, 4), (0.981, 3), (2.697e5, 4), (0.143, 3), (1.844e-2, 4)],
    [(8.381e14, 4), (0.175, 3), (8.452e6, 4), (0.802, 3), (0.578, 3)],
];

// ---- C's rows (stake, Candidate C, "The requirements C grades against"; FIRST_HEAT1_AMEND1_RESULTS.md) ----
/// `(K, a, FH4 branch, N_req, f_peak, M at the row's FH4 thermal root in GeV)`.
// AMBIGUOUS: the stake prices C1 and C2 at the two K = 2.864 masses (1.8767e16, 6.4268e15). Each row here uses its own FH4 cell's
// thermal-root mass as `first_heat1/RUN_amend1.txt` prints it (K = 2.864: 1.8767e16, 6.4270e15; K = 11.43: 2.2931e16, 7.8968e15).
// The stake's own numbers at its two masses are reproduced by G-C1. No row's branch depends on which mass is used (the inflaton
// is CLOSED at every one: 2M/H_inf >= 273).
const C_ROWS: [(f64, f64, &str, f64, f64, f64); 8] = [
    (2.864, 1.0, "N2", 4.46, 0.085, 1.8767e16),
    (2.864, 3.53, "N1", 1.17, 0.0076, 6.4270e15),
    (11.43, 1.0, "N2", 5.02, 0.117, 2.2931e16),
    (11.43, 3.53, "N1", 1.77, 0.014, 7.8968e15),
    (55.24, 1.0, "NOT READ", f64::NAN, f64::NAN, f64::NAN),
    (55.24, 3.53, "NOT READ", f64::NAN, f64::NAN, f64::NAN),
    (64.2, 1.0, "NOT READ", f64::NAN, f64::NAN, f64::NAN),
    (64.2, 3.53, "NOT READ", f64::NAN, f64::NAN, f64::NAN),
];

fn hh() -> f64 {
    1.66 * G_STAR.sqrt()
}
fn d_band() -> [f64; 3] {
    [D_CONV / 1.15, D_CONV, D_CONV * 1.15]
}
fn grid() -> Vec<f64> {
    geomspace(Z0, Z1, NZ)
}

// ---- Plants (stake: one per gate) ----
#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant {
    None,
    D1Widen,
    D2Geo,
    E1K64,
    E2Ladder,
    E3Direct,
    E4NeqZ0,
    C1Boson,
}
const GATE_PLANTS: [Plant; 7] = [Plant::D1Widen, Plant::D2Geo, Plant::E1K64, Plant::E2Ladder, Plant::E3Direct, Plant::E4NeqZ0, Plant::C1Boson];
impl Plant {
    fn parse(s: &str) -> Option<Plant> {
        Some(match s {
            "d1-widen" => Plant::D1Widen,
            "d2-geo" => Plant::D2Geo,
            "e1-k64" => Plant::E1K64,
            "e2-ladder512" => Plant::E2Ladder,
            "e3-direct" => Plant::E3Direct,
            "e4-neq-z0" => Plant::E4NeqZ0,
            "c1-boson" => Plant::C1Boson,
            _ => return None,
        })
    }
    fn name(self) -> &'static str {
        match self {
            Plant::None => "none",
            Plant::D1Widen => "d1-widen",
            Plant::D2Geo => "d2-geo",
            Plant::E1K64 => "e1-k64",
            Plant::E2Ladder => "e2-ladder512",
            Plant::E3Direct => "e3-direct",
            Plant::E4NeqZ0 => "e4-neq-z0",
            Plant::C1Boson => "c1-boson",
        }
    }
    fn gate(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::D1Widen => "G-D1",
            Plant::D2Geo => "G-D2",
            Plant::E1K64 => "G-E1",
            Plant::E2Ladder => "G-E2",
            Plant::E3Direct => "G-E3",
            Plant::E4NeqZ0 => "G-E4",
            Plant::C1Boson => "G-C1",
        }
    }
    fn what(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::D1Widen => "one interior edges_lin frame (the one holding z = 1) widened by 1/n_L; must give D != 0 at every S2 cell",
            Plant::D2Geo => "edges_geo in place of edges_tau; must miss",
            Plant::E1K64 => "K = 64.2 passed where 2.864 is asked; must miss",
            Plant::E2Ladder => "a ladder labelled 64, 128, 256 but built at 64, 128, 512; must fail G-E2",
            Plant::E3Direct => "the heavy states paired directly (M_i proportional to m_i, so M3 = 22.39 M1); must fail",
            Plant::E4NeqZ0 => "N_eq taken at Z0 = 0.01 in place of z_s; must miss",
            Plant::C1Boson => "the sneutrino counted at boson number (5.664e-3, +17 %) in place of the equal-number convention; must move the yield by that factor",
        }
    }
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

// ---- Ladders (stake, Candidate D's table) ----
#[derive(Clone, Copy, PartialEq, Debug)]
enum Ladder {
    /// `edges_tau`: fixed in proper time, the frame's own ladder (D0: D-TAU).
    Tau,
    /// `edges_lin`: fixed in z, a comoving cell.
    Lin,
    /// Fixed per e-fold of z, from `z_min`: G-D2's plant.
    Geo,
}
fn ladder_name(l: Ladder) -> &'static str {
    match l {
        Ladder::Tau => "edges_tau",
        Ladder::Lin => "edges_lin",
        Ladder::Geo => "edges_geo",
    }
}
/// `edges_geo(n, 0.0)`'s rule (edges at `ln z = k/n`) started at `z_min` in place of `Z0`; with `z_min = Z0`, `z_max = Z1` the same edges.
fn edges_geo_from(n: f64, z_min: f64, z_max: f64) -> Vec<f64> {
    let k0 = (n * z_min.ln()).ceil() as i64;
    let k1 = (n * z_max.ln()).floor() as i64;
    let mut e = vec![z_min];
    for k in k0..=k1 {
        let v = ((k as f64) / n).exp();
        if v > z_min * (1.0 + 1e-12) && v < z_max * (1.0 - 1e-12) {
            e.push(v);
        }
    }
    e.push(z_max);
    e
}
fn edges_on(l: Ladder, n: f64, z_min: f64, z_max: f64) -> Vec<f64> {
    match l {
        Ladder::Tau => edges_tau(n, z_min, z_max),
        Ladder::Lin => edges_lin(n, z_min, z_max),
        Ladder::Geo => edges_geo_from(n, z_min, z_max),
    }
}

// ---- Frames, the absolute net, Richardson (copied from first_heat.rs, the rung labels made an argument) ----
/// `Ticks { om, sv, h, decays: 1.0 }` from `tick_data`: `net_per_decay` is then the absolute net, in units of `N_eq(0)`.
fn ticks_abs(s: &Source, edges: &[f64]) -> Ticks {
    let (om, sv, h) = tick_data(s, edges);
    Ticks { om, sv, h, decays: 1.0 }
}

/// Three rungs: `labels[i]` is the `n` the Richardson step and the order use; `built[i]` the `n` the edges are built at.
fn rungs_on(s: &Source, z_min: f64, lad: Ladder, labels: &[f64; 3], built: &[f64; 3]) -> Vec<(f64, Ticks)> {
    (0..3).map(|i| (labels[i], ticks_abs(s, &edges_on(lad, built[i], z_min, Z1)))).collect()
}

#[derive(Clone, Copy, Debug)]
struct NetT {
    net: f64,
    tr_l: f64,
    tr_a: f64,
}

/// Lepton ER, antilepton RE, washout and read on: the absolute net and the two traces.
fn net_at(t: &Ticks, kappa: f64) -> NetT {
    let r = two_sector_ticks(t, P, kappa, Order::ER, Order::RE, true, true);
    NetT { net: r.net_per_decay, tr_l: r.lepton.excess_trace, tr_a: r.antilepton.excess_trace }
}

fn nets_at(r: &[(f64, Ticks)], kappa: f64) -> ([f64; 3], NetT) {
    let mut nets = [0.0f64; 3];
    let mut top = NetT { net: 0.0, tr_l: 0.0, tr_a: 0.0 };
    for i in 0..3 {
        let v = net_at(&r[i].1, kappa);
        nets[i] = v.net;
        if i == 2 {
            top = v;
        }
    }
    (nets, top)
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

/// G6's rule (and G-E2's): order in `[0.98, 1.05]` and Richardson error `<= 0.01` (NaN fails).
fn g6_ok(r: &Rich) -> bool {
    r.order >= G6_ORDER.0 && r.order <= G6_ORDER.1 && r.err <= G6_RICH
}
fn g6_str(r: &Rich) -> String {
    format!("order {:.4}, e {:.3e}: {}", r.order, r.err, if g6_ok(r) { "ok" } else { "FAIL" })
}

/// One direct cell per `kappa`: `(Rich, top-rung NetT, frames at the top rung)` on `edges_tau` from `z_s`.
struct DirectCell {
    late: Late,
    out: Vec<(Rich, NetT, usize)>,
}
fn direct_cell(k: f64, z0: f64, start: Start, labels: &[f64; 3], built: &[f64; 3], kappas: &[f64]) -> DirectCell {
    let late = late_source(k, z0, start);
    let r = rungs_on(&late.s, late.z_s, Ladder::Tau, labels, built);
    let m = r[2].1.h.len();
    let out = kappas
        .iter()
        .map(|&q| {
            let (nets, top) = nets_at(&r, q);
            (rich_on(labels, nets), top, m)
        })
        .collect();
    DirectCell { late, out }
}

/// `true` when `x`, rounded to the `sig` significant figures `printed` carries, is `printed` (half a unit in the last printed place).
fn matches_printed(x: f64, printed: f64, sig: i32) -> bool {
    let e = printed.abs().log10().floor() as i32;
    let half = 0.5 * 10f64.powi(e - sig + 1);
    x.is_finite() && (x - printed).abs() <= half * (1.0 + 1e-9)
}
fn fmt_sig(x: f64, sig: i32) -> String {
    format!("{:.*e}", (sig - 1).max(0) as usize, x)
}

// ---- Textbook arithmetic (stake, "The ceiling"; C; E's spectrum): recomputed here before any read ----
/// `(T_max, V, H_inf)` for a bound `r` and `ln(1e10 A_s)`, instant reheating at `g*`: `V = (3 pi^2/2) A_s r M_red^4`,
/// `(pi^2/30) g* T^4 = V`, `H_inf = sqrt(V/3)/M_red`.
fn t_max_of(r: f64, ln_as: f64) -> (f64, f64, f64) {
    let pi = std::f64::consts::PI;
    let a_s = ln_as.exp() * 1e-10;
    let m_red = PLANCK_MASS_GEV / (8.0 * pi).sqrt();
    let v = 1.5 * pi * pi * a_s * r * m_red.powi(4);
    let t = (30.0 * v / (pi * pi * G_STAR)).powf(0.25);
    (t, v, (v / 3.0).sqrt() / m_red)
}
/// Equilibrium number density over `T^3` of the heavy neutrino plus its partner at `z -> 0`: the record's equal-number convention
/// counts the sneutrino as the fermion (`2 x (3/4) x 2 zeta3/pi^2`); G-C1's plant counts it at boson number (`(3/2 + 2) zeta3/pi^2`).
fn n_eq0_over_t3(boson: bool) -> f64 {
    let pi = std::f64::consts::PI;
    let fermion = 0.75 * 2.0;
    let partner = if boson { 2.0 } else { 0.75 * 2.0 };
    (fermion + partner) * ZETA3 / (pi * pi)
}
/// `Y_eq(0) = n_eq(0)/s`, `s = (2 pi^2/45) g*s T^3`, with `g*s = g*`.
fn y_eq0(boson: bool) -> f64 {
    let pi = std::f64::consts::PI;
    n_eq0_over_t3(boson) / (2.0 * pi * pi / 45.0 * G_STAR)
}
/// FH4's `f = F z N`: `F = n_eq(0)/T^3 / ((pi^2/30) g*)`.
fn f_coef(boson: bool) -> f64 {
    let pi = std::f64::consts::PI;
    n_eq0_over_t3(boson) / (pi * pi / 30.0 * G_STAR)
}
/// C1's perturbative yield in units of `N_eq(0)` (Asaka et al., hep-ph/9906366, Eq. 9: `n_N/s = (3/2) B_r T_RH/m_phi`) at
/// `m_phi = 2M`, `B_r = 1`.
fn c1_yield(t_rh: f64, m: f64, boson: bool) -> f64 {
    1.5 * 1.0 * t_rh / (2.0 * m) / y_eq0(boson)
}

#[derive(Clone, Debug)]
struct EState {
    name: &'static str,
    partner: &'static str,
    ratio: f64,
    k: f64,
    m: f64,
    z0: f64,
    np: f64,
    kappa: f64,
    a_need: f64,
}

/// The seesaw spectrum from `m1`, the rule `1 : 4 : 22.3923` and `M1` (the heaviest): `m_D = sqrt(m1 M1)`, `M_i = m_D^2/m_i`
/// (`direct`: G-E3's plant, `M_i = M1 m_i/m1`), `n' = M_Pl^2/(h M^2)`, `kappa = c y^2 sqrt(n'/h)`, `A = n' eta/(a d)`, `z0 = M/T_max`.
fn seesaw(m_heavy: f64, a: f64, t_max: f64, direct: bool) -> (f64, Vec<EState>) {
    let m_d = (M1_LIGHT_GEV * m_heavy).sqrt();
    let st = E_SPECTRUM
        .iter()
        .map(|&(name, partner, ratio, k)| {
            let m_light = M1_LIGHT_GEV * ratio;
            let m = if direct { m_heavy * ratio } else { m_d * m_d / m_light };
            let np = frames_per_hubble_time_at(m, G_STAR).unwrap();
            let kappa = kappa_of_n(C_READ, Y_TAU, hh(), np);
            EState { name, partner, ratio, k, m, z0: m / t_max, np, kappa, a_need: np * ETA_OBS / (a * D_CONV) }
        })
        .collect();
    (m_d, st)
}

struct Arith {
    t_max: f64,
    v: f64,
    h_inf: f64,
    t_max_lo: f64,
    t_max_hi: f64,
    t_max_r032: f64,
    m_d1: f64,
    st1: Vec<EState>,
    m_d3: f64,
    st3: Vec<EState>,
}
// AMBIGUOUS: E's `z0 = M/T_max` takes `T_max` as recomputed here (4.7818e15 GeV, which rounds to the stake's printed 4.78e15 and is
// what reproduces the E table's `3.925` and `0.981`); the literal printed 4.78e15 gives 3.926 and 0.982. The z_s grid point of the
// lightest state is printed with both so any difference is visible. FIRST-HEAT-1's cells keep the record's `z0 = 3.910`, `1.339` (4.8e15).
fn arith() -> Arith {
    let (t_max, v, h_inf) = t_max_of(R_BOUND, LN_1E10_AS);
    let (t_max_lo, _, _) = t_max_of(R_BOUND, LN_1E10_AS - LN_1E10_AS_ERR);
    let (t_max_hi, _, _) = t_max_of(R_BOUND, LN_1E10_AS + LN_1E10_AS_ERR);
    let (t_max_r032, _, _) = t_max_of(R_BOUND_LABELLED, LN_1E10_AS);
    let (m_d1, st1) = seesaw(M_HEAVY_A1, 1.0, t_max, false);
    let (m_d3, st3) = seesaw(M_HEAVY_A353, A_MEASURED, t_max, false);
    Arith { t_max, v, h_inf, t_max_lo, t_max_hi, t_max_r032, m_d1, st1, m_d3, st3 }
}

fn print_header(fp: &str) {
    println!("FIRST-HEAT-2 instrument (examples/first_heat2.rs); stake conformance/omega/FIRST_HEAT2_STAKE.md; D0 ruling FIRST_HEAT2_D0_RULING.md (D-TAU)");
    println!("binary fingerprint (FNV-1a 64 of the executable): {}", fp);
    println!(
        "inputs: p = {}, g* = {}, h = {:.4}, c = {:e}, y_tau = {}, d = {:e}, eta_obs = {:e}, record ladder {:?}, E ladder {:?}, grid geomspace({}, {}, {})",
        P, G_STAR, hh(), C_READ, Y_TAU, D_CONV, ETA_OBS, LADDER, E_RUNGS, Z0, Z1, NZ
    );
    println!(
        "K as the record's column: m1 {}, m2 {}, m3 {}; washout_k at m1, 4 m1, 22.3923 m1 (m1 = 2.2404 meV) for comparison: {:.5}, {:.5}, {:.5}",
        E_SPECTRUM[0].3,
        E_SPECTRUM[1].3,
        E_SPECTRUM[2].3,
        washout_k(2.2404, G_STAR, SIN2B, 2.0, V_GEV).unwrap(),
        washout_k(2.2404 * 4.0, G_STAR, SIN2B, 2.0, V_GEV).unwrap(),
        washout_k(2.2404 * 22.3923, G_STAR, SIN2B, 2.0, V_GEV).unwrap()
    );
}

// ---- Gates ----
/// S2's 12 cells (`examples/const_tau.rs`, `cells`): K in {10, 46}, p = 0.5, kappa in grid values of geomspace(0.05, 50, 13) and 1.
fn s2_cells() -> Vec<(f64, f64, f64)> {
    let g = geomspace(0.05, 50.0, 13);
    let ks = [g[1], g[2], g[3], g[4], 1.0, g[8]];
    let mut v = Vec::new();
    for &k in [10.0, 46.0].iter() {
        for &kap in ks.iter() {
            v.push((k, 0.5, kap));
        }
    }
    v
}

/// G-D1's plant: the interior frame `[e_k, e_{k+1})` holding `z = 1` widened by `1/n_L`. On a uniform ladder, widening it and shifting every
/// later edge by `1/n_L` (dropping what passes `Z1 (1 - 1e-12)`) gives exactly the edge set with `e_{k+1}` removed; that is what is built.
fn widen_at_one(e: &mut Vec<f64>) {
    let k = e.partition_point(|&v| v <= 1.0) - 1;
    assert!(k + 2 < e.len(), "no interior frame at z = 1");
    e.remove(k + 1);
}

/// G-D1: `edges_lin` with the thermal start reproduces S2's `D = 0.0` exactly at the 12 recorded cells, at every rung n_L = 16..256.
/// `D = (Tr_RE - Tr_ER)/Tr_sym` of the walk (S2's definition, `tests/const_tau.rs`, `dsym`).
// AMBIGUOUS: the stake says "at the 12 recorded cells" and S2 recorded D = 0.0 "at every rung n_L = 16..256"; all five rungs are
// gated, and the plant convicts only if D != 0 at every cell AND every rung.
fn gate_d1(plant: Plant) -> bool {
    let cells = s2_cells();
    let (mut all_zero, mut all_nonzero) = (true, true);
    for &k in [10.0, 46.0].iter() {
        let s = source(k);
        let kaps: Vec<f64> = cells.iter().filter(|c| c.0 == k).map(|c| c.2).collect();
        for &n in S2_RUNGS.iter() {
            let mut e = edges_lin(n, Z0, Z1);
            if plant == Plant::D1Widen {
                widen_at_one(&mut e);
            }
            let re = walk(&s, P, &kaps, &e, Order::RE, true, true);
            let er = walk(&s, P, &kaps, &e, Order::ER, true, true);
            let sy = walk(&s, P, &kaps, &e, Order::Sym, true, true);
            let ds: Vec<f64> = (0..kaps.len()).map(|i| (re[i] - er[i]) / sy[i]).collect();
            for &d in ds.iter() {
                all_zero &= d == 0.0;
                all_nonzero &= d != 0.0 && d.is_finite();
            }
            println!(
                "G-D1 K = {}, n_L = {}{} ({} frames): D at kappa {}: {}",
                k,
                n,
                if plant == Plant::D1Widen { " [plant: frame at z = 1 widened]" } else { "" },
                e.len() - 1,
                kaps.iter().map(|q| format!("{:.4}", q)).collect::<Vec<_>>().join(", "),
                ds.iter().map(|d| format!("{:+.3e}", d)).collect::<Vec<_>>().join(", ")
            );
        }
    }
    if plant == Plant::D1Widen {
        println!("G-D1 [plant]: D != 0 at every cell and rung: {}", all_nonzero);
        !all_nonzero
    } else {
        println!("G-D1: D = 0.0 exactly at all 12 cells, all five rungs: {}", all_zero);
        all_zero
    }
}

/// G-D2: `edges_tau` at FH2's cells reproduces FIRST-HEAT-1's `A_late` and `A_th` to the digits printed, at rungs 32, 64, 128.
// AMBIGUOUS: "to the digits printed": FIRST_HEAT1_RESULTS.md (and this stake, under G-E1) print 4 figures; the run record prints 7.
// The gate is the 4 printed in FIRST_HEAT1_RESULTS.md; the 7-figure run record is compared and printed beside, not gated.
fn gate_d2(plant: Plant) -> bool {
    let lad = if plant == Plant::D2Geo { Ladder::Geo } else { Ladder::Tau };
    let mut green = true;
    let th = late_source(K_REC, Z0, Start::Thermal);
    let rec = source(K_REC);
    let bit = (0..NZ).all(|i| th.s.g[i].to_bits() == rec.g[i].to_bits() && th.s.w[i].to_bits() == rec.w[i].to_bits() && th.s.wc[i].to_bits() == rec.wc[i].to_bits());
    println!("G-D2 the thermal start at Z0 (late_source, i_s = {}) equals walk::source(K = {}) bit for bit: {}", th.i_s, K_REC, bit);
    green &= bit;
    let th_r = rungs_on(&th.s, th.z_s, lad, &LADDER, &LADDER);
    for (ix, &(a, kappa, z0, p_late, p_th)) in FH2_CELLS.iter().enumerate() {
        let late = late_source(K_REC, z0, Start::Abundance(0.0));
        let rl = rich_on(&LADDER, nets_at(&rungs_on(&late.s, late.z_s, lad, &LADDER, &LADDER), kappa).0);
        let rt = rich_on(&LADDER, nets_at(&th_r, kappa).0);
        let (ok_l, ok_t) = (matches_printed(rl.a, p_late, 4), matches_printed(rt.a, p_th, 4));
        let (r_l, r_t) = FH2_RUN_RECORD[ix];
        println!(
            "G-D2 a = {}, kappa = {}, z0 = {} (z_s {:.6}) on {}: A_late {:+.7e} -> {} (printed {:+.3e}: {}); A_th {:+.7e} -> {} (printed {:+.3e}: {}); run record {:+.6e} / {:+.6e}, 7-figure match {} / {}",
            a,
            kappa,
            z0,
            late.z_s,
            ladder_name(lad),
            rl.a,
            fmt_sig(rl.a, 4),
            p_late,
            if ok_l { "ok" } else { "MISS" },
            rt.a,
            fmt_sig(rt.a, 4),
            p_th,
            if ok_t { "ok" } else { "MISS" },
            r_l,
            r_t,
            matches_printed(rl.a, r_l, 7),
            matches_printed(rt.a, r_t, 7)
        );
        green &= ok_l && ok_t;
    }
    println!("G-D2: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-E1: E's direct-cell builder at the record's rungs 32, 64, 128 reproduces FH2's `A_late = -1.899e-5` (K = 2.864, kappa = 0.03582,
/// z0 = 3.910, empty start) and the thermal start at Z0 gives `A_th = +1.153e-3`, to the digits printed.
fn gate_e1(plant: Plant) -> bool {
    let k = if plant == Plant::E1K64 { 64.2 } else { K_REC };
    let (_, kappa, z0, p_late, p_th) = FH2_CELLS[0];
    let late = direct_cell(k, z0, Start::Abundance(0.0), &LADDER, &LADDER, &[kappa]);
    let th = direct_cell(k, Z0, Start::Thermal, &LADDER, &LADDER, &[kappa]);
    let (al, at) = (late.out[0].0.a, th.out[0].0.a);
    let (ok_l, ok_t) = (matches_printed(al, p_late, 4), matches_printed(at, p_th, 4));
    println!(
        "G-E1 K = {}{}, kappa = {}, z0 = {} (z_s {:.6}): A_late {} (printed {:+.3e}: {}); thermal at Z0 A_th {} (printed {:+.3e}: {})",
        k,
        if plant == Plant::E1K64 { " [plant: K = 64.2 where 2.864 is asked]" } else { "" },
        kappa,
        z0,
        late.late.z_s,
        fmt_sig(al, 4),
        p_late,
        if ok_l { "ok" } else { "MISS" },
        fmt_sig(at, 4),
        p_th,
        if ok_t { "ok" } else { "MISS" }
    );
    let green = ok_l && ok_t;
    println!("G-E1: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-E2: G6's rule at n_M = 64, 128, 256 is a per-cell rule (a failing cell is NOT READ or excluded, named, in `read`). As a gate: at the
/// primary injected cell of the lightest and the middle state, the plant ladder (labelled 64, 128, 256, built at 64, 128, 512) must fail.
// AMBIGUOUS: the stake names no cell for G-E2's plant; it is run at both staked primary cells and convicts only if it fails at both.
// Clean, the gate stays green and prints each primary cell's order and error (no A value is printed in `gates`); a clean failure is
// printed, and there the plant's conviction is vacuous.
fn gate_e2(ar: &Arith, plant: Plant) -> bool {
    let built = if plant == Plant::E2Ladder { E_PLANT_BUILT } else { E_RUNGS };
    let mut plant_fails_all = true;
    for si in [2usize, 1] {
        let st = &ar.st1[si];
        let (_, z_s) = z_s_of(st.z0);
        let c = direct_cell(st.k, st.z0, Start::Abundance(n_eq(z_s)), &E_RUNGS, &built, &[st.kappa]);
        let r = c.out[0].0;
        println!(
            "G-E2 {} state (K = {}, z0 = {:.4}, z_s = {:.6}, kappa = {:.5e}), injected start, labelled {:?} built {:?}: {}",
            st.name, st.k, st.z0, c.late.z_s, st.kappa, E_RUNGS, built, g6_str(&r)
        );
        if plant == Plant::E2Ladder {
            plant_fails_all &= !g6_ok(&r);
        } else if !g6_ok(&r) {
            println!("G-E2 note: this primary cell fails G-E2 clean; its state is NOT READ in `read`, and the plant's conviction here is vacuous");
        }
    }
    if plant == Plant::E2Ladder {
        !plant_fails_all
    } else {
        true
    }
}

/// G-E3: the instrument recomputes `m_D`, the three masses, `z0`, `n'` and `kappa` (and `A`) from `m1`, the rule and `M1`, and reproduces
/// the stake's table; `T_max` must round to the stake's 4.78e15.
// AMBIGUOUS: "to four figures": entries the stake prints with 3 figures (M/T_max 0.981 and 0.175; kappa 0.0358, 0.143, 0.802; A 0.578)
// are compared at the 3 printed. Each entry is read as "the recomputed value rounded to the printed figures equals the printed value".
// Under that reading the middle state's `A` (recomputed 1.8444e-2; the stake's own bar 1.840e-2 = 0.9977 x 1.8444e-2) does NOT round
// to the printed entry; FIRST_HEAT2_AMEND1.md corrected the entry to 1.844e-2 before any build.
fn gate_e3(ar: &Arith, plant: Plant) -> bool {
    let direct = plant == Plant::E3Direct;
    let (m_d, st) = seesaw(M_HEAVY_A1, 1.0, ar.t_max, direct);
    let mut green = true;
    let ok_t = matches_printed(ar.t_max, T_MAX_PRINTED, 3);
    println!("G-E3 T_max recomputed = {:.6e} GeV (printed {:e}: {}); with the printed 4.78e15 the M/T_max column would read {}", ar.t_max, T_MAX_PRINTED, if ok_t { "ok" } else { "MISS" }, st.iter().map(|s| format!("{:.4}", s.m / T_MAX_PRINTED)).collect::<Vec<_>>().join(", "));
    green &= ok_t;
    let ok_md = matches_printed(m_d, E_TABLE_M_D.0, E_TABLE_M_D.1);
    println!(
        "G-E3{} m_D = sqrt(m1 M1) = {:.6} GeV (printed {}: {}); inside JOIN-INPUTS-1's band [{}, {}]: {}",
        if direct { " [plant: direct pairing]" } else { "" },
        m_d,
        E_TABLE_M_D.0,
        if ok_md { "ok" } else { "MISS" },
        M_D_BAND.0,
        M_D_BAND.1,
        m_d >= M_D_BAND.0 && m_d <= M_D_BAND.1
    );
    green &= ok_md;
    for (i, s) in st.iter().enumerate() {
        let vals = [s.m, s.z0, s.np, s.kappa, s.a_need];
        let mut parts = Vec::new();
        for j in 0..5 {
            let (pv, sig) = E_TABLE[i][j];
            let ok = matches_printed(vals[j], pv, sig);
            green &= ok;
            parts.push(format!("{} {:.6e} -> {} (printed {}: {})", E_TABLE_COLS[j], vals[j], fmt_sig(vals[j], sig), pv, if ok { "ok" } else { "MISS" }));
        }
        println!("G-E3 {} ({}, m_i/m1 = {}): {}", s.name, s.partner, s.ratio, parts.join("; "));
    }
    println!("G-E3: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-E4: at each E cell (the primary kappa of the lightest and the middle state), the direct injected-start cell equals
/// `A_0 + N_eq(z_s) A_1` from two direct runs (N_i = 0 and N_i = 1) at the same rungs, within `b`, G5's per-cell rounding bound
/// `b = m u (|Tr_ER| + |Tr_RE|)/|net|` at the top rung of the injected cell.
// AMBIGUOUS: "within b" is read as `|A_inj - (A_0 + N_eq(z_s) A_1)| / |A_inj| <= b`, `b` from the injected cell's own top rung (G5
// divided its second difference by |A(1)|, its middle run). No A value is printed in `gates`.
fn gate_e4(ar: &Arith, plant: Plant) -> bool {
    let mut green = true;
    for si in [2usize, 1] {
        let st = &ar.st1[si];
        let (_, z_s) = z_s_of(st.z0);
        let n_inj = n_eq(z_s);
        let q = [st.kappa];
        let ci = direct_cell(st.k, st.z0, Start::Abundance(n_inj), &E_RUNGS, &E_RUNGS, &q);
        let c0 = direct_cell(st.k, st.z0, Start::Abundance(0.0), &E_RUNGS, &E_RUNGS, &q);
        let c1 = direct_cell(st.k, st.z0, Start::Abundance(1.0), &E_RUNGS, &E_RUNGS, &q);
        let (ai, top, m) = ci.out[0];
        let a0 = c0.out[0].0.a;
        let a1 = c1.out[0].0.a - a0;
        let n_used = if plant == Plant::E4NeqZ0 { n_eq(Z0) } else { n_inj };
        let pred = a0 + n_used * a1;
        let rel = (ai.a - pred).abs() / ai.a.abs();
        let b = m as f64 * U_ROUND * (top.tr_l.abs() + top.tr_a.abs()) / top.net.abs();
        let ok = rel <= b;
        println!(
            "G-E4 {} state (K = {}, z_s = {:.6}, kappa = {:.5e}){}: N_eq(z_s) = {:.8}, N used = {:.8}; |A_inj - (A_0 + N A_1)|/|A_inj| = {:.3e}; b = {:.3e} (m = {}): {}",
            st.name,
            st.k,
            z_s,
            st.kappa,
            if plant == Plant::E4NeqZ0 { " [plant: N_eq at Z0]" } else { "" },
            n_inj,
            n_used,
            rel,
            b,
            m,
            if ok { "pass" } else { "FAIL" }
        );
        green &= ok;
    }
    green
}

/// G-C1: each source yield, in `N_eq(0)` units, reproduces a cited number; the plant (sneutrino at boson number) must move it by
/// `F_COEF/F_COEF_BOSON`.
// AMBIGUOUS: the stake asks for "its cited paper's number at one published point" but quotes no published point from hep-ph/9906366
// (C1) and gives C2 and C3 no computed yield (UNPRICED). What is gated here is the stake's own [arithmetic] at its two masses
// (yield 52 and 153, H_inf 4.70e13, 2M/H_inf 798 and 273, M/H_inf 399 and 137, V^(1/4) 1.41e16) and the record's F_COEF 4.855e-3 from
// the same counting; the published-point check is OWED and printed as such. The plant turns this gate red because the yields and
// F no longer round to the printed values; that it moves them by exactly F_COEF/F_COEF_BOSON is printed beside.
fn gate_c1(ar: &Arith, plant: Plant) -> bool {
    let boson = plant == Plant::C1Boson;
    let mut green = true;
    let mut chk = |label: &str, x: f64, printed: f64, sig: i32| {
        let ok = matches_printed(x, printed, sig);
        println!("G-C1{} {} = {:.6e} -> {} (printed {}: {})", if boson { " [plant: boson number]" } else { "" }, label, x, fmt_sig(x, sig), printed, if ok { "ok" } else { "MISS" });
        green &= ok;
    };
    chk("T_max (GeV)", ar.t_max, 4.78e15, 3);
    chk("H_inf = sqrt(V/3)/M_red (GeV)", ar.h_inf, 4.70e13, 3);
    chk("V^(1/4) (GeV)", ar.v.powf(0.25), 1.41e16, 3);
    chk("2M/H_inf at a = 1", 2.0 * M_HEAVY_A1 / ar.h_inf, 798.0, 3);
    chk("2M/H_inf at a = 3.53", 2.0 * M_HEAVY_A353 / ar.h_inf, 273.0, 3);
    chk("M/H_inf at a = 1", M_HEAVY_A1 / ar.h_inf, 399.0, 3);
    chk("M/H_inf at a = 3.53", M_HEAVY_A353 / ar.h_inf, 137.0, 3);
    chk("F (f = F z N)", f_coef(boson), F_COEF, 4);
    let y1 = c1_yield(ar.t_max, M_HEAVY_A1, boson);
    let y3 = c1_yield(ar.t_max, M_HEAVY_A353, boson);
    chk("C1 yield at m_phi = 2M, B_r = 1, a = 1 (units of N_eq(0))", y1, 52.0, 2);
    chk("C1 yield at m_phi = 2M, B_r = 1, a = 3.53 (units of N_eq(0))", y3, 153.0, 3);
    let moved = c1_yield(ar.t_max, M_HEAVY_A1, true) / c1_yield(ar.t_max, M_HEAVY_A1, false);
    println!(
        "G-C1 the boson count moves the yield by {:.6} (F_COEF/F_COEF_BOSON = {:.6}, rel. diff {:.2e}); Y_eq(0) = {:.6e} (equal number), {:.6e} (boson)",
        moved,
        F_COEF / F_COEF_BOSON,
        (moved / (F_COEF / F_COEF_BOSON) - 1.0).abs(),
        y_eq0(false),
        y_eq0(true)
    );
    println!("G-C1 OWED: the yield at one published point of hep-ph/9906366 (the stake quotes none); C2 and C3 have no yield (UNPRICED)");
    println!("G-C1: {}", if green { "pass" } else { "FAIL" });
    green
}

fn run_gate(ar: &Arith, plant: Plant, which: Plant) -> bool {
    // `which` names the gate by its plant; `plant` is on or Plant::None.
    match which {
        Plant::D1Widen => gate_d1(plant),
        Plant::D2Geo => gate_d2(plant),
        Plant::E1K64 => gate_e1(plant),
        Plant::E2Ladder => gate_e2(ar, plant),
        Plant::E3Direct => gate_e3(ar, plant),
        Plant::E4NeqZ0 => gate_e4(ar, plant),
        Plant::C1Boson => gate_c1(ar, plant),
        Plant::None => true,
    }
}

// ---- Output, fingerprint, marker (copied from first_heat.rs) ----
fn fingerprint() -> String {
    let path = std::env::current_exe().expect("current_exe");
    let bytes = fs::read(&path).expect("read own binary");
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes.iter() {
        h ^= b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{:016x}", h)
}
fn marker_path(out: &Path) -> PathBuf {
    out.join("gates_green.txt")
}
fn check_marker(out: &Path, fp: &str) -> Result<(), String> {
    let t = fs::read_to_string(marker_path(out)).map_err(|_| format!("no gates marker at {}", marker_path(out).display()))?;
    if t.lines().any(|l| l == format!("binary {}", fp)) {
        Ok(())
    } else {
        Err("the gates marker was written by a different binary".to_string())
    }
}

fn cmd_gates(out: &Path, plant: Plant, fp: &str) -> i32 {
    print_header(fp);
    let ar = arith();
    if plant != Plant::None {
        println!("\n=== PLANT {} ON ({}): {}", plant.name(), plant.gate(), plant.what());
        let green = run_gate(&ar, plant, plant);
        println!("PLANT {}: {} is {}", plant.name(), plant.gate(), if green { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        return if green { 0 } else { 1 };
    }
    let _ = fs::remove_file(marker_path(out));
    let mut all = true;
    for &which in GATE_PLANTS.iter() {
        println!("\n=== {} (clean)", which.gate());
        let g = run_gate(&ar, Plant::None, which);
        println!("{} clean: {}", which.gate(), if g { "GREEN" } else { "RED" });
        all &= g;
    }
    let mut convicted = true;
    for &pl in GATE_PLANTS.iter() {
        println!("\n=== PLANT {} ON ({}): {}", pl.name(), pl.gate(), pl.what());
        let g = run_gate(&ar, pl, pl);
        println!("PLANT {}: {} is {}", pl.name(), pl.gate(), if g { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        convicted &= !g;
    }
    println!("\n=== GATES: clean gates {}; plants {}", if all { "all GREEN" } else { "RED" }, if convicted { "all convict" } else { "NOT ALL CONVICT" });
    if all && convicted {
        fs::write(marker_path(out), format!("FIRST-HEAT-2 gates green (G-D1, G-D2, G-E1 to G-E4, G-C1 clean; every plant convicts)\nbinary {}\n", fp)).expect("write marker");
        println!("marker written: gates_green.txt");
        0
    } else {
        println!("no marker written: nothing is read");
        1
    }
}

fn branch_line(name: &str) {
    println!("    BRANCH: {}", name);
}

// ---- read ----
fn cmd_read(out: &Path, fp: &str) -> i32 {
    print_header(fp);
    if let Err(e) = check_marker(out, fp) {
        println!("REFUSED: {}; no staked read is printed", e);
        return 3;
    }
    let ar = arith();
    print_arith(&ar);
    read_d0();
    read_d1();
    read_c(&ar);
    read_e1(&ar);
    read_outside();
    0
}

fn print_arith(ar: &Arith) {
    println!("\n=== Arithmetic recomputed before any read");
    println!(
        "T_max = {:.5e} GeV at r < {}, ln(1e10 A_s) = {}, g* = {} (A_s +-1 sigma: {:.4e} to {:.4e}, {:+.2} % / {:+.2} %); labelled r < {}: {:.4e}; the record's rounding {:e}",
        ar.t_max,
        R_BOUND,
        LN_1E10_AS,
        G_STAR,
        ar.t_max_lo,
        ar.t_max_hi,
        100.0 * (ar.t_max_lo / ar.t_max - 1.0),
        100.0 * (ar.t_max_hi / ar.t_max - 1.0),
        R_BOUND_LABELLED,
        ar.t_max_r032,
        T_MAX_RECORD
    );
    println!("V^(1/4) = {:.4e} GeV, H_inf = {:.4e} GeV, M_red = {:.6e} GeV", ar.v.powf(0.25), ar.h_inf, PLANCK_MASS_GEV / (8.0 * std::f64::consts::PI).sqrt());
    for (label, m_d, st, a) in [("a = 1 (staked)", ar.m_d1, &ar.st1, 1.0), ("a = 3.53 (labelled reading)", ar.m_d3, &ar.st3, A_MEASURED)] {
        println!(
            "E spectrum, {}: M1 = {:e} GeV, m_D = {:.4} GeV ({} JOIN-INPUTS-1's band [{}, {}])",
            label,
            st[0].m,
            m_d,
            if m_d >= M_D_BAND.0 && m_d <= M_D_BAND.1 { "inside" } else { "OUTSIDE" },
            M_D_BAND.0,
            M_D_BAND.1
        );
        for s in st.iter() {
            println!(
                "  {} ({}): K = {}, M = {:.4e} GeV, M/T_max = {:.4}, n' = {:.4e}, kappa = {:.4e}, A the fixed point needs = n' eta/(a d) = {:.4e} (a = {})",
                s.name, s.partner, s.k, s.m, s.z0, s.np, s.kappa, s.a_need, a
            );
        }
    }
}

fn read_d0() {
    println!("\n=== D0, the ruling on the frame spacing (committed alone, FIRST_HEAT2_D0_RULING.md; not computed here)");
    branch_line("D-TAU (the record's definitions are consistent with fixed proper duration and with no other spacing)");
}

/// D1: at FH2's two cells and at z0 = 0.01, thermal and empty starts, the net on `edges_lin(n_L)`, n_L = 32, 64, 128; FLAT if
/// `|coef_lin| <= e(A_tau) |A_tau|` at the same cell and start, else NOT FLAT with its number.
// AMBIGUOUS: "at FH2's two cells ... and at z0 = 0.01" is read as: each FH2 kappa at its own z0 (3.910, 1.339), and both FH2 kappas at
// z0 = 0.01 (the cell's kappa kept, the start moved): four (kappa, z0) cells x two starts = eight branches. "Thermal" at a late z0 is
// FIRST-HEAT-1's `Start::Thermal` (equilibrium at z_s); at z0 = 0.01 it is the record's start, `walk::source(K)` bit for bit.
// AMBIGUOUS: `coef_lin` is taken in A's normalisation (`SOURCE_SHARE x (2 f(128) - f(64))`, `f = n_L x net`), so that
// `e(A_tau) |A_tau| = SOURCE_SHARE |R(128) - R(64)|` on `edges_tau`; without SOURCE_SHARE on `coef_lin` the comparison moves by 2.
// AMBIGUOUS: if the `edges_tau` cell fails G6, its measured `e` is still used (the stake gives no exclusion for D1); the G6 status is printed.
fn read_d1() {
    println!("\n=== D1, the zero-start control on edges_lin (K = {}; reported: under D-TAU it does not change the ruling)", K_REC);
    let cases: [(f64, &[f64]); 3] = [(FH2_CELLS[0].2, &[FH2_CELLS[0].1]), (FH2_CELLS[1].2, &[FH2_CELLS[1].1]), (Z0, &[FH2_CELLS[0].1, FH2_CELLS[1].1])];
    for &(z0, kaps) in cases.iter() {
        for start in [Start::Thermal, Start::Abundance(0.0)] {
            let late = late_source(K_REC, z0, start);
            let rt = rungs_on(&late.s, late.z_s, Ladder::Tau, &LADDER, &LADDER);
            let rl = rungs_on(&late.s, late.z_s, Ladder::Lin, &LADDER, &LADDER);
            for &kappa in kaps.iter() {
                let at = rich_on(&LADDER, nets_at(&rt, kappa).0);
                let al = rich_on(&LADDER, nets_at(&rl, kappa).0);
                let bar = at.err * at.a.abs();
                println!(
                    "\n--- D1 cell kappa = {}, z0 = {} (z_s {:.6}), {} start",
                    kappa,
                    z0,
                    late.z_s,
                    start_name(start)
                );
                println!(
                    "    edges_lin nets (n_L = 32, 64, 128): {:+.6e}, {:+.6e}, {:+.6e}; coef_lin = {:+.6e}",
                    al.nets[0], al.nets[1], al.nets[2], al.a
                );
                println!("    edges_tau: A_tau = {:+.6e}, {}; e(A_tau) |A_tau| = {:.4e}", at.a, g6_str(&at), bar);
                if al.a.abs() <= bar {
                    branch_line("FLAT");
                } else {
                    branch_line(&format!("NOT FLAT, coef_lin = {:+.6e} (|coef_lin| / (e |A_tau|) = {:.4e})", al.a, al.a.abs() / bar));
                }
            }
        }
    }
}

/// C: per FH4 row, the first branch that applies; each source with its status.
fn read_c(ar: &Arith) {
    println!("\n=== C, a non-thermal source of heavy states (arithmetic only; T_RH = T_max = {:.4e} GeV; every \"runs\" in the decays-and-inverse-decays model)", ar.t_max);
    println!("inputs: H_inf = {:.4e} GeV; Y_eq(0) = {:.6e} (heavy neutrino plus partner, equal number); C1 yield n_N/s = (3/2) B_r T_RH/m_phi at m_phi = 2M, B_r = 1", ar.h_inf, y_eq0(false));
    println!("row | K | a | FH4 | N_req | f_peak | M (GeV, the row's FH4 root) | 2M/H_inf | C1 yield (N_eq(0)) | M/H_inf (C2)");
    for &(k, a, fh4, n_req, f_peak, m) in C_ROWS.iter() {
        println!("\n--- C row K = {}, a = {}", k, a);
        if fh4 == "NOT READ" {
            println!("    FH4: NOT READ (G6)");
            branch_line("C-NOT-READ");
            continue;
        }
        let y = c1_yield(ar.t_max, m, false);
        println!(
            "    | {} | {} | {} | {} | {} | {:.4e} | {:.1} | {:.2} | {:.1}",
            k,
            a,
            fh4,
            n_req,
            f_peak,
            m,
            2.0 * m / ar.h_inf,
            y,
            m / ar.h_inf
        );
        match fh4 {
            "N3" => branch_line("C-NONE"),
            "N2" => branch_line("C-OUT (a source outside the walk's radiation-era regime; the walk would have to be rerun with the source's H(z))"),
            _ => {
                // N1: each source with its bar.
                let mut open: Vec<String> = Vec::new();
                let mut unpriced: Vec<String> = Vec::new();
                let mut closed: Vec<String> = Vec::new();
                // C1, the inflaton: slow roll needs it light against H_inf; m_phi > 2M.
                let infl = if 2.0 * m > ar.h_inf {
                    closed.push("C1 inflaton".into());
                    format!("CLOSED (2M = {:.1} H_inf: slow roll needs the inflaton light against H_inf)", 2.0 * m / ar.h_inf)
                } else if y >= n_req {
                    open.push(format!("C1 inflaton, m_phi = 2M = {:.4e} GeV", 2.0 * m));
                    format!("OPEN (yield {:.2} >= N_req {})", y, n_req)
                } else {
                    closed.push("C1 inflaton".into());
                    format!("CLOSED (yield {:.2} < N_req {})", y, n_req)
                };
                println!("    C1 inflaton: {}; its yield at m_phi = 2M would be {:.2} (>= N_req {}: {})", infl, y, n_req, y >= n_req);
                unpriced.push("C1 modulus (no field named on the record)".into());
                println!("    C1 a field other than the inflaton (a modulus): UNPRICED, the record names none");
                unpriced.push("C2 gravitational production (the suppression law of hep-ph/9802238 not read)".into());
                println!("    C2 gravitational production: M/H_inf = {:.1} (bar: production at M/H_inf >= 137 reaching N_req, law from the body of hep-ph/9802238): UNPRICED", m / ar.h_inf);
                unpriced.push("C3 preheating (sign and spectrum not computed)".into());
                println!("    C3 preheating: bar a coupling g <= 1 giving f_peak and N_req with the sign FH4 requires; sign and spectrum not computed: UNPRICED");
                if !open.is_empty() {
                    branch_line(&format!("C-OPEN({})", open.join("; ")));
                } else if unpriced.is_empty() {
                    branch_line(&format!("C-CLOSED ({})", closed.join(", ")));
                } else {
                    branch_line(&format!("C-UNPRICED: {}", unpriced.join("; ")));
                }
            }
        }
    }
}

#[derive(Clone, Debug)]
struct Inp {
    label: String,
    y: f64,
    c: f64,
    d: f64,
}
/// The nine record-band corners: y in {0.465, 0.535, 0.615} x d in {d/1.15, d, 1.15 d}, c fixed. Index 4 is the primary.
fn corners() -> Vec<Inp> {
    let mut v = Vec::new();
    for &y in Y_BAND.iter() {
        for &d in d_band().iter() {
            v.push(Inp { label: format!("corner y={} c=1c d={:.4e}", y, d), y, c: C_READ, d });
        }
    }
    v
}
// AMBIGUOUS (inherited from first_heat.rs; the stake says "as in FIRST_HEAT1_STAKE.md"): tan beta 45/55 and c in {2c, 3c} are combined,
// every y in {0.421, 0.465, 0.535, 0.615, 0.732} x c in {1c, 2c, 3c} x the three d, outside the nine band corners: 36 readings.
fn readings() -> Vec<Inp> {
    let mut v = Vec::new();
    let ys = [Y_LABELLED[0], Y_BAND[0], Y_BAND[1], Y_BAND[2], Y_LABELLED[1]];
    for &cm in [1.0f64, 2.0, 3.0].iter() {
        for &y in ys.iter() {
            if cm == 1.0 && Y_BAND.contains(&y) {
                continue;
            }
            for &d in d_band().iter() {
                v.push(Inp { label: format!("reading y={} c={}c d={:.4e}", y, cm, d), y, c: cm * C_READ, d });
            }
        }
    }
    v
}

/// One input set at one state: `Q_E = a (d/eta) s A / n'` (s = +1) from the direct cell at the set's kappa.
struct QE {
    label: String,
    kappa: f64,
    a_cell: f64,
    q: f64,
    g6: bool,
    g6s: String,
}

fn q_sets(sets: &[Inp], st: &EState, a: f64, kaps: &[f64], cell: &DirectCell) -> Vec<QE> {
    sets.iter()
        .map(|inp| {
            let kappa = kappa_of_n(inp.c, inp.y, hh(), st.np);
            let ix = kaps.iter().position(|v| v.to_bits() == kappa.to_bits()).expect("kappa cell");
            let r = cell.out[ix].0;
            QE { label: inp.label.clone(), kappa, a_cell: r.a, q: a * inp.d / ETA_OBS * 1.0 * r.a / st.np, g6: g6_ok(&r), g6s: g6_str(&r) }
        })
        .collect()
}

fn distinct_kappas(sets: &[Inp], np: f64) -> Vec<f64> {
    let mut v: Vec<f64> = Vec::new();
    for inp in sets.iter() {
        let q = kappa_of_n(inp.c, inp.y, hh(), np);
        if !v.iter().any(|x| x.to_bits() == q.to_bits()) {
            v.push(q);
        }
    }
    v
}

fn qe_line(e: &QE) -> String {
    format!("{} | kappa {:.5e} | A {:+.6e} | Q_E {:+.5} | {}", e.label, e.kappa, e.a_cell, e.q, e.g6s)
}

/// E1: per state (lightest, middle), on the injected start, exactly one branch, the first that applies.
fn read_e1(ar: &Arith) {
    println!("\n=== E1, the lightest and middle states of the one-Dirac-mass spectrum (a = 1, staked on the injected start; decays and inverse decays only, Delta L = 2 omitted, E2 not applied)");
    let cs = corners();
    let rs = readings();
    let mut all: Vec<Inp> = cs.clone();
    all.extend(rs.iter().cloned());
    for si in [2usize, 1] {
        let st = &ar.st1[si];
        let (_, z_s) = z_s_of(st.z0);
        let n_inj = n_eq(z_s);
        let kaps = distinct_kappas(&all, st.np);
        println!(
            "\n######## E1 {} state ({}): K = {}, M = {:.4e} GeV, z0 = M/T_max = {:.5} (z_s {:.6}; with the printed 4.78e15, z_s {:.6}), n' = {:.5e}, {} distinct kappa cells",
            st.name,
            st.partner,
            st.k,
            st.m,
            st.z0,
            z_s,
            z_s_of(st.m / T_MAX_PRINTED).1,
            st.np,
            kaps.len()
        );
        println!("bar: Q_E >= {} at the primary inputs, i.e. s A >= {:.4e} (A the fixed point needs {:.4e})", REACH, REACH * st.a_need, st.a_need);
        let inj = direct_cell(st.k, st.z0, Start::Abundance(n_inj), &E_RUNGS, &E_RUNGS, &kaps);
        let qc = q_sets(&cs, st, 1.0, &kaps, &inj);
        let qr = q_sets(&rs, st, 1.0, &kaps, &inj);
        println!("injected at equilibrium, N_i = N_eq(z_s) = {:.8}, n_M = 64, 128, 256; the nine band corners (index 4 is the primary):", n_inj);
        for e in qc.iter() {
            println!("    {}", qe_line(e));
        }
        println!("  labelled readings:");
        for e in qr.iter() {
            println!("    {}", qe_line(e));
        }
        let p = &qc[4];
        let excluded: Vec<&QE> = qc.iter().chain(qr.iter()).filter(|e| !e.g6).collect();
        if !excluded.is_empty() {
            println!("  cells failing G-E2 (excluded from E-BAND, E-LABELLED, E-SHORT):");
            for e in excluded.iter() {
                println!("      {}", qe_line(e));
            }
        }
        let ok_c: Vec<&QE> = qc.iter().filter(|e| e.g6).collect();
        let ok_r: Vec<&QE> = qr.iter().filter(|e| e.g6).collect();
        println!("  Q_E at the primary inputs = {:+.5} (>= {}: {})", p.q, REACH, p.q >= REACH);
        if !p.g6 {
            branch_line(&format!("NOT READ (the primary cell fails G-E2: {})", p.g6s));
        } else if p.q >= REACH {
            branch_line("E-RUNS (decays and inverse decays only; Delta L = 2 omitted; E2 not applied)");
        } else if ok_c.iter().any(|e| e.q >= REACH) {
            let v: Vec<String> = ok_c.iter().filter(|e| e.q >= REACH).map(|e| format!("[{}] {:+.5}", e.label, e.q)).collect();
            branch_line(&format!("E-BAND: {}", v.join("; ")));
        } else if ok_r.iter().any(|e| e.q >= REACH) {
            let v: Vec<String> = ok_r.iter().filter(|e| e.q >= REACH).map(|e| format!("[{}] {:+.5}", e.label, e.q)).collect();
            branch_line(&format!("E-LABELLED: {}", v.join("; ")));
        } else {
            let pool: Vec<&&QE> = ok_c.iter().chain(ok_r.iter()).collect();
            let mut best: Option<&QE> = None;
            for e in pool.iter() {
                if best.map_or(true, |b| e.q > b.q) {
                    best = Some(**e);
                }
            }
            match best {
                Some(b) if b.q > 0.0 => branch_line(&format!("E-SHORT; most favourable [{}] Q_E {:+.5}, 1/Q_E = {:.4}", b.label, b.q, 1.0 / b.q)),
                Some(_) => branch_line("E-SHORT; the state leaves no matter-sign excess at its own mass (Q_E <= 0 at every read corner and reading)"),
                None => branch_line("E-SHORT; no corner or reading passes G-E2 (all excluded, named above)"),
            }
        }

        // Reported beside, not staked.
        println!("  reported, not staked:");
        let emp = direct_cell(st.k, st.z0, Start::Abundance(0.0), &E_RUNGS, &E_RUNGS, &kaps);
        let ec = q_sets(&cs, st, 1.0, &kaps, &emp);
        let er = q_sets(&rs, st, 1.0, &kaps, &emp);
        println!("    the empty start (N_i = 0; FH1 row K = {}, a = 1 reads B3, FIRST_HEAT1_AMEND1_RESULTS.md): primary {}", st.k, qe_line(&ec[4]));
        let mut emax: Option<&QE> = None;
        for e in ec.iter().chain(er.iter()) {
            if emax.map_or(true, |b| e.q > b.q) {
                emax = Some(e);
            }
        }
        if let Some(e) = emax {
            println!("    the empty start, largest Q_E over corners and readings: {}", qe_line(e));
        }
        let s3 = &ar.st3[si];
        if s3.z0 < Z1 {
            let (_, z3) = z_s_of(s3.z0);
            let c3 = direct_cell(s3.k, s3.z0, Start::Abundance(n_eq(z3)), &E_RUNGS, &E_RUNGS, &[s3.kappa]);
            let r = c3.out[0].0;
            println!(
                "    a = 3.53 (labelled; m_D = {:.4} GeV): M = {:.4e} GeV, z0 = {:.5} (z_s {:.6}), kappa = {:.5e}, injected start: A {:+.6e}, Q_E {:+.5} (needs A = {:.4e}); {}",
                ar.m_d3,
                s3.m,
                s3.z0,
                c3.late.z_s,
                s3.kappa,
                r.a,
                A_MEASURED * D_CONV / ETA_OBS * r.a / s3.np,
                s3.a_need,
                g6_str(&r)
            );
        }
    }
    println!("\n  E-a (the fixed point moved onto the lightest state): FIRST-HEAT-1's thermal roots at K = 64.2 are cited from first_heat1/RUN_tables_2_and_read.txt, not recomputed here");
    println!("  E2 (named; set by the overlap |<l_heavy|l_light>|^2, which the record does not fix): both limits, closed form from the record's W");
    for &k in [64.2f64, 11.43].iter() {
        let x = 3.0 * std::f64::consts::PI * k / 8.0;
        println!(
            "    K = {}: aligned limit exp(-3 pi K/8) = exp(-{:.3}) = {:.4e} (the record's Int_0.01^60 W dz = {:.4}); orthogonal limit about 1",
            k,
            x,
            (-x).exp(),
            wtotal(&source(k))
        );
    }
}

fn read_outside() {
    println!("\n=== Staked statements this instrument does not compute (named so none is read silently)");
    println!("  B, per width: the stake records B-BLOCKED at freeze at both widths (no expansion history before the radiation era, no tensor sector on the walk); not computed here");
    println!("  A, per width: takes B's branch; item 2 (A2, the walk from the first frame, z_s = 0.0109 and 0.0070) is not in this instrument (z_s = 0.0070 lies below the record's grid start Z0 = 0.01); at most A-BLOCKED today");
    println!("  A1, A3, B's arithmetic, F0: the stake's first_heat2_cosmo.rs");
    println!("  E2's number: owed a stated Dirac flavour structure");
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut out = PathBuf::from("../conformance/omega/first_heat2/");
    let mut plant = Plant::None;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                i += 1;
                match args.get(i) {
                    Some(d) => out = PathBuf::from(d),
                    None => {
                        eprintln!("--out needs a directory");
                        exit(2);
                    }
                }
            }
            "--plant" => {
                i += 1;
                match args.get(i).and_then(|s| Plant::parse(s)) {
                    Some(p) => plant = p,
                    None => {
                        eprintln!("--plant needs one of: {}", GATE_PLANTS.iter().map(|p| p.name()).collect::<Vec<_>>().join(" "));
                        exit(2);
                    }
                }
            }
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    fs::create_dir_all(&out).expect("create the output directory");
    let fp = fingerprint();
    let code = match pos.first().map(|s| s.as_str()) {
        Some("gates") => cmd_gates(&out, plant, &fp),
        Some("read") if plant == Plant::None => cmd_read(&out, &fp),
        Some("read") => {
            eprintln!("read takes no plant; plants run under `gates --plant NAME`");
            2
        }
        _ => {
            eprintln!("usage: first_heat2 (gates [--plant NAME] | read) [--out DIR]");
            2
        }
    };
    exit(code);
}

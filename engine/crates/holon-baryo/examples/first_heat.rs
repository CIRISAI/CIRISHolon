//! FIRST-HEAT-1 (campaigns 74 and 80): the heavy states from a late start. Stake `conformance/omega/FIRST_HEAT1_STAKE.md`,
//! frozen and committed alone before this file was written. Arithmetic on the two-flavour toy's walk: `walk.rs` and
//! `two_sector.rs` are called through their public functions and the public fields of `Source` and `Ticks`, never edited.
//!
//! Subcommands (stake, "Instrument"):
//!   `gates`                 every gate G1 to G6 clean, then every gate plant G1 to G6 in turn (each must turn its gate red);
//!                           writes `gates_green.txt` (with this binary's fingerprint) only when all are as required; exits 1 otherwise.
//!   `gates --plant NAME`    one gate, with its plant on; exits 1 when the gate is red (what the plant must do).
//!   `plants`                every gate plant G1 to G6 in turn (and G7's when the four tables exist); exits 0 only if each convicts.
//!   `tables K`              the `A_0` and `A_1` tables (43 `z0` columns x 61 `kappa`) and the thermal `A_th` row for one `K`
//!                           (`2.864`, `11.43`, `55.2422`, `64.2`, or the labels `m1`, `m2`, `x55`, `m3`); needs the gates marker.
//!   `read`                  G7 and its plant, then FH1 to FH4; refuses unless the gates marker and all four tables carry this binary's fingerprint.
//!   `read --plant g7-shift` G7 only, with its plant on; exits 1 when G7 is red.
//!   `--out DIR`             output directory, default `../conformance/omega/first_heat1/` (relative to `engine/`).
//! Single-threaded, std only, deterministic.
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::exit;

use holon_baryo::two_sector::{decays_with, edges_tau, fixed_points, interp_cubic, kappa_of_n, sector_walk, two_sector_ticks, TauLadder, Ticks, SOURCE_SHARE};
use holon_baryo::walk::{geomspace, limits, source, tick_data, walk, Order, Source, NZ, Z0, Z1};
use holon_baryo::{bessel_k_scaled, n_eq};
use holon_closure::frame::{epoch_temperature_gev, final_horizon_from_epoch, frames_per_hubble_time_at, joining_constant, washout_k, Universe};

// ---- Inputs, each with its source (stake, "Inputs, each with its source") ----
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
const T_MAX: f64 = 4.8e15;
/// Verdict widths, then reported widths.
const A_VERDICT: [f64; 2] = [1.0, 3.53];
const A_REPORTED: [f64; 2] = [3.25, 3.71];
const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
// AMBIGUOUS: the stake's input table gives `K` as `2.864`, `11.43`, `64.2` (sourced "FRAME-JOIN-1 R2", where the engine's
// `washout_k` gives 2.8642, 11.4312, 64.163) and `55.2422`. The most literal reading, the stake's printed numbers, is used;
// the `washout_k` values are printed beside them in the header.
const KS: [(&str, f64); 4] = [("m1", 2.864), ("m2", 11.43), ("x55", 55.2422), ("m3", 64.2)];
/// FH1's edge: `Q_max x 6.1e-10 >= 6.086e-10`.
const REACH: f64 = 0.9977;
/// The central measured value, `6.127e-10 / 6.1e-10`.
const CENTRAL: f64 = 1.0044;
const H0: f64 = 67.4;
const OMEGA_L: f64 = 0.685;
/// The joining constant at the Standard Model `g*`: G1(c)'s plant.
const J_SM_PLANT: f64 = 4.883e65;

// ---- Bars (stake, "Gates" and "Staked statements") ----
const G1B_RATIO_BAR: f64 = 1e-12;
const G1C_TOL_A1: f64 = 1e-3;
const G1C_TOL_A2: f64 = 2e-3;
const G3_BAR: f64 = 1e-12;
const G4_BAR: f64 = 3e-3;
const RK_STEPS: usize = 100_000;
const U_ROUND: f64 = 1.1e-16;
const G6_ORDER: (f64, f64) = (0.98, 1.05);
const G6_RICH: f64 = 0.01;
const G7_BAR: f64 = 0.01;
const EDGE_FRAC: f64 = 0.10;
const TOL_CAP: f64 = 0.023;
const F_COEF: f64 = 4.855e-3;
const F_COEF_BOSON: f64 = 5.664e-3;
const F_CAP: f64 = 0.030;
const NP_LO: f64 = 1.0;
const NP_HI: f64 = 1.0e9;
const NP_SCAN: usize = 3000;
const FH3_Z0_MAX: f64 = 5.5;
const Z90: f64 = 0.9;

/// FH2's cells, as the stake writes them: `(a, n', kappa, z0)` at `K = 2.864`.
// AMBIGUOUS: FH2's "Where" quotes the record's roots (n', kappa, z0); FH3 and FH4 say "solved in the same run". FH2 uses the
// stake's printed kappa and z0 literally; the root this run solves is printed beside them.
const FH2_CELLS: [(f64, f64, f64, f64); 2] = [(1.0, 1.68561e4, 0.03582, 3.910), (3.53, 1.43741e5, 0.10460, 1.339)];
/// G4's check points: `(index into KS, z0)`.
const G4_POINTS: [(usize, f64); 3] = [(0, 1.339), (0, 3.910), (2, 5.94)];
/// G1(b)'s cell.
const G1B_KAPPA: f64 = 0.03582;

fn hh() -> f64 {
    1.66 * G_STAR.sqrt()
}
fn d_band() -> [f64; 3] {
    [D_CONV / 1.15, D_CONV, D_CONV * 1.15]
}
fn mass_gev(np: f64) -> f64 {
    epoch_temperature_gev(np, G_STAR).unwrap()
}
fn grid() -> Vec<f64> {
    geomspace(Z0, Z1, NZ)
}
/// The 43 `z0` columns: 0.01, 0.05, 0.1, then 0.25 to 10 in steps of 0.25 (stake, "Tables and interpolation").
fn z0_cols() -> Vec<f64> {
    let mut v = vec![0.01, 0.05, 0.1];
    for j in 1..=40 {
        v.push(0.25 * j as f64);
    }
    v
}
/// 61 log-spaced `kappa` from 1e-3 to 10.
fn kappa_grid() -> Vec<f64> {
    geomspace(1e-3, 10.0, 61)
}

// ---- Plants (stake, "Gates": one per gate) ----
#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant {
    None,
    G1aMidpoint,
    G1bDecays,
    G1cJoin,
    G2Prebath,
    G3LastSv,
    G4Twice,
    G4Limits,
    G5Sv,
    G6Ladder,
    G7Shift,
}
const GATE_PLANTS: [Plant; 9] = [
    Plant::G1aMidpoint,
    Plant::G1bDecays,
    Plant::G1cJoin,
    Plant::G2Prebath,
    Plant::G3LastSv,
    Plant::G4Twice,
    Plant::G4Limits,
    Plant::G5Sv,
    Plant::G6Ladder,
];
impl Plant {
    fn parse(s: &str) -> Option<Plant> {
        Some(match s {
            "g1a-midpoint" => Plant::G1aMidpoint,
            "g1b-decays" => Plant::G1bDecays,
            "g1c-join" => Plant::G1cJoin,
            "g2-prebath" => Plant::G2Prebath,
            "g3-last-sv" => Plant::G3LastSv,
            "g4-twice" => Plant::G4Twice,
            "g4-limits" => Plant::G4Limits,
            "g5-sv" => Plant::G5Sv,
            "g6-ladder" => Plant::G6Ladder,
            "g7-shift" => Plant::G7Shift,
            _ => return None,
        })
    }
    fn name(self) -> &'static str {
        match self {
            Plant::None => "none",
            Plant::G1aMidpoint => "g1a-midpoint",
            Plant::G1bDecays => "g1b-decays",
            Plant::G1cJoin => "g1c-join",
            Plant::G2Prebath => "g2-prebath",
            Plant::G3LastSv => "g3-last-sv",
            Plant::G4Twice => "g4-twice",
            Plant::G4Limits => "g4-limits",
            Plant::G5Sv => "g5-sv",
            Plant::G6Ladder => "g6-ladder",
            Plant::G7Shift => "g7-shift",
        }
    }
    fn what(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::G1aMidpoint => "the builder with the midpoint (z_i + z_{i+1})/2 in place of sqrt(z_i z_{i+1})",
            Plant::G1bDecays => "decays taken from the washout-on sv sum",
            Plant::G1cJoin => "the joining constant at the Standard Model g* (4.883e65)",
            Plant::G2Prebath => "g below i_s filled from walk::source(K)",
            Plant::G3LastSv => "the LAST frame's sv raised by 1e-9 in one sector (the lepton sector) only",
            Plant::G4Twice => "x0 = +N_eq(z_s) (twice the equilibrium in place of none)",
            Plant::G4Limits => "Tr0 taken from the full-grid walk::limits() on the late source",
            Plant::G5Sv => "sv scaled by (1 + 1e-3 N_i)",
            Plant::G6Ladder => "a ladder labelled 32, 64, 128 but built at 32, 64, 256",
            Plant::G7Shift => "the z0 axis shifted by one column",
        }
    }
}

// ---- The late-start builder (stake, "The late start") ----
#[derive(Clone, Copy, Debug)]
enum Start {
    /// `x0 = 0.0` literally: heavy states at equilibrium at `z_s` (the record's start when `z_s = Z0`).
    Thermal,
    /// `N_i` present when the bath appears: `x0 = N_i - N_eq(z_s)`. `Abundance(0.0)` is the bath-only start.
    Abundance(f64),
    /// G4's plant: `x0 = +N_eq(z_s)`.
    PlantTwiceEq,
}

struct Late {
    s: Source,
    /// `x = N_N - N_eq` on the grid (zero below `i_s`).
    x: Vec<f64>,
    i_s: usize,
    z_s: f64,
}

/// The first grid point with `z >= z0`.
fn start_index(z: &[f64], z0: f64) -> usize {
    z.partition_point(|&v| v < z0)
}

/// The record's grid; below `i_s`: `g = w = wc = 0`; at `i_s`: `x = x0`; from `i_s`: the record's exponential integrator line for line
/// (`walk::source`), `wc` the trapezoid from `wc[i_s] = 0`. With `i_s = 0` and `Start::Thermal` it is `walk::source(K)` bit for bit (G1a).
fn late_source(k: f64, z0: f64, start: Start, plant: Plant) -> Late {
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
        Start::PlantTwiceEq => n_eq(z_s),
    };
    let mut x = vec![0.0; NZ];
    x[i_s] = x0;
    for i in i_s..NZ - 1 {
        let zm = if plant == Plant::G1aMidpoint { 0.5 * (z[i] + z[i + 1]) } else { (z[i + 1] * z[i]).sqrt() };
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
    if plant == Plant::G2Prebath {
        let full = source(k);
        for i in 0..i_s {
            g[i] = full.g[i];
        }
    }
    let mut wc = vec![0.0; NZ];
    for i in i_s + 1..NZ {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Late { s: Source { z, g, w, wc }, x, i_s, z_s }
}

/// `Tr0(late)`: the example's own trapezoid of `g exp(-(wc_end - wc))` over grid points `i >= i_s` only (stake, "The unread yield").
fn trap_from(s: &Source, i_s: usize) -> f64 {
    let tot = s.wc[NZ - 1];
    let f = |i: usize| s.g[i] * (-(tot - s.wc[i])).exp();
    let mut acc = 0.0;
    for i in i_s..NZ - 1 {
        acc += 0.5 * (f(i) + f(i + 1)) * (s.z[i + 1] - s.z[i]);
    }
    acc
}

// ---- Frames: ladders, the absolute net, Richardson (stake, "The absolute net", G6) ----
/// The phase-shifted aligned ladder of G2(b): `z_s`, then `sqrt(z_s^2 + (2k+1)/n_M)`, then `Z1` (stop rule as `edges_tau`).
fn edges_shifted(n_m: f64, z_min: f64, z_max: f64) -> Vec<f64> {
    let mut e = vec![z_min];
    let mut k = 0.0f64;
    loop {
        let v = (z_min * z_min + (2.0 * k + 1.0) / n_m).sqrt();
        if v >= z_max * (1.0 - 1e-12) {
            break;
        }
        e.push(v);
        k += 1.0;
    }
    e.push(z_max);
    e
}

/// `Ticks { om, sv, h, decays: 1.0 }` from `tick_data`: `net_per_decay` is then the absolute net, in units of `N_eq(0)`.
fn ticks_abs(s: &Source, edges: &[f64]) -> Ticks {
    let (om, sv, h) = tick_data(s, edges);
    Ticks { om, sv, h, decays: 1.0 }
}

fn copy_ticks(t: &Ticks) -> Ticks {
    Ticks { om: t.om.clone(), sv: t.sv.clone(), h: t.h.clone(), decays: t.decays }
}

/// The three rungs, labelled 32, 64, 128, on `edges_tau(n_M, z_min, Z1)` (or the shifted ladder). G6's plant builds the top rung at 256.
fn rungs_for(s: &Source, z_min: f64, shifted: bool, plant: Plant) -> Vec<(f64, Ticks)> {
    LADDER
        .iter()
        .enumerate()
        .map(|(i, &n)| {
            let built = if plant == Plant::G6Ladder && i == 2 { 256.0 } else { n };
            let e = if shifted { edges_shifted(built, z_min, Z1) } else { edges_tau(built, z_min, Z1) };
            (n, ticks_abs(s, &e))
        })
        .collect()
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

/// The two sectors on possibly different frame tables (G3's plant raises one sector's last `sv`).
fn net_pair(tl: &Ticks, ta: &Ticks, kappa: f64, lep: Order, anti: Order) -> NetT {
    let l = sector_walk(tl, P, kappa, lep, true, true);
    let a = sector_walk(ta, P, kappa, anti, true, true);
    NetT { net: l.excess_trace - a.excess_trace, tr_l: l.excess_trace, tr_a: a.excess_trace }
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
    /// `A = SOURCE_SHARE x (2 f(128) - f(64))`, `f = n_M x net`.
    a: f64,
    /// `SOURCE_SHARE |R(128) - R(64)|`.
    abs_err: f64,
    // AMBIGUOUS: the stake's `e = |R(128) - R(64)|/|A|` leaves open whether `R` carries SOURCE_SHARE as `A` does; both are taken in
    // the same normalisation, `e = |R(128) - R(64)|/|R(128)|` (a factor 2 smaller than mixing them).
    /// `|R(128) - R(64)|/|R(128)|`.
    err: f64,
    /// Positive exponent `q` in `|net| ~ n_M^-q`, least squares over the three rungs (as `bias_scan`).
    order: f64,
    nets: [f64; 3],
}

fn rich(nets: [f64; 3]) -> Rich {
    let f = |i: usize| LADDER[i] * nets[i];
    let r64 = 2.0 * f(1) - f(0);
    let r128 = 2.0 * f(2) - f(1);
    let a = SOURCE_SHARE * r128;
    let x: Vec<f64> = LADDER.iter().map(|n| n.ln()).collect();
    let y: Vec<f64> = nets.iter().map(|v| v.abs().ln()).collect();
    let mx = x.iter().sum::<f64>() / 3.0;
    let my = y.iter().sum::<f64>() / 3.0;
    let sl = (0..3).map(|j| (x[j] - mx) * (y[j] - my)).sum::<f64>() / (0..3).map(|j| (x[j] - mx) * (x[j] - mx)).sum::<f64>();
    Rich { a, abs_err: SOURCE_SHARE * (r128 - r64).abs(), err: (r128 - r64).abs() / r128.abs(), order: -sl, nets }
}

/// G6 at one cell: order in `[0.98, 1.05]` and `|R(128) - R(64)|/|A| <= 0.01` (NaN fails).
fn g6_ok(r: &Rich) -> bool {
    r.order >= G6_ORDER.0 && r.order <= G6_ORDER.1 && r.err <= G6_RICH
}
fn g6_str(r: &Rich) -> String {
    format!("order {:.4}, e {:.3e}: {}", r.order, r.err, if g6_ok(r) { "G6 ok" } else { "G6 FAIL" })
}

// ---- The independent quadrature of G4: RK4 on N_N and the asymmetry from z_s ----
/// `(D, N_eq, W)` at `z`: `D = K z K1/K2`, `N_eq = z^2 K2/2`, `W = (K/4) z^3 K1`.
fn coef(k: f64, z: f64) -> (f64, f64, f64) {
    let (k1, k2) = (bessel_k_scaled(1, z), bessel_k_scaled(2, z));
    let e = (-z).exp();
    (k * z * k1 / k2, 0.5 * z * z * k2 * e, 0.25 * k * z.powi(3) * k1 * e)
}

// AMBIGUOUS: the stake fixes "1e5 steps, halved once" but not their spacing; steps are uniform in z (a uniform step in ln z is
// unstable for RK4 at z near 60 where D ~ K z). The halved run (2e5 steps) is the reference; the two runs' difference is printed.
/// `dN_N/dz = -D (N_N - N_eq)`, `dL/dz = D (N_N - N_eq) - W L`, `N_N(z_s) = N_i`, `L(z_s) = 0`; returns `L(Z1)`, the unread yield.
fn rk4_tr0(k: f64, z_s: f64, n_i: f64, steps: usize) -> f64 {
    let h = (Z1 - z_s) / steps as f64;
    let (mut nn, mut l) = (n_i, 0.0f64);
    let mut c0 = coef(k, z_s);
    let rhs = |c: (f64, f64, f64), nn: f64, l: f64| -> (f64, f64) {
        let src = c.0 * (nn - c.1);
        (-src, src - c.2 * l)
    };
    for i in 0..steps {
        let zm = z_s + (i as f64 + 0.5) * h;
        let z1 = if i + 1 == steps { Z1 } else { z_s + (i + 1) as f64 * h };
        let cm = coef(k, zm);
        let c1 = coef(k, z1);
        let (a1, b1) = rhs(c0, nn, l);
        let (a2, b2) = rhs(cm, nn + 0.5 * h * a1, l + 0.5 * h * b1);
        let (a3, b3) = rhs(cm, nn + 0.5 * h * a2, l + 0.5 * h * b2);
        let (a4, b4) = rhs(c1, nn + h * a3, l + h * b3);
        nn += h / 6.0 * (a1 + 2.0 * a2 + 2.0 * a3 + a4);
        l += h / 6.0 * (b1 + 2.0 * b2 + 2.0 * b3 + b4);
        c0 = c1;
    }
    l
}

/// `(e(R_0), rk4 self-difference, Tr0 by RK4 at 2e5 steps)`: G4's measured disagreement of the trapezoid with the quadrature.
fn tr0_disagreement(k: f64, z_s: f64, tr_trap: f64) -> (f64, f64, f64) {
    let r1 = rk4_tr0(k, z_s, 0.0, RK_STEPS);
    let r2 = rk4_tr0(k, z_s, 0.0, 2 * RK_STEPS);
    ((tr_trap / r2 - 1.0).abs(), (r1 / r2 - 1.0).abs(), r2)
}

// ---- The thermal reference (the record's start at Z0) and its fixed point ----
struct Thermal {
    label: &'static str,
    k: f64,
    src: Source,
    rungs: Vec<(f64, Ticks)>,
    lnk: Vec<f64>,
    a: Vec<f64>,
}

fn build_thermal(label: &'static str, k: f64) -> Thermal {
    let src = source(k);
    let rungs = rungs_for(&src, Z0, false, Plant::None);
    let kap = kappa_grid();
    let lnk: Vec<f64> = kap.iter().map(|v| v.ln()).collect();
    let a: Vec<f64> = kap.iter().map(|&q| rich(nets_at(&rungs, q).0).a).collect();
    Thermal { label, k, src, rungs, lnk, a }
}

// AMBIGUOUS: the stake does not say how `A` is read outside `kappa` in [1e-3, 10]. The record's own rule (`frame_join.rs`,
// `cell_width.rs`) is used: `A ~ kappa` below the grid and `A ~ 1/kappa` above it. Every Q_max and root reports whether its kappa is outside.
fn a_kappa(lnk: &[f64], col: &[f64], kap: f64) -> f64 {
    let t = kap.ln();
    let (lo, hi) = (lnk[0], lnk[lnk.len() - 1]);
    if t < lo {
        col[0] * kap / lo.exp()
    } else if t > hi {
        col[col.len() - 1] * hi.exp() / kap
    } else {
        interp_cubic(lnk, col, t)
    }
}

struct Consts {
    j: f64,
    n_meas: f64,
}
fn consts() -> Consts {
    Consts { j: joining_constant(G_STAR, V_GEV).unwrap(), n_meas: Universe::new(H0, OMEGA_L).unwrap().n_final() }
}
fn horizon_ratio(c: &Consts, np: f64) -> f64 {
    final_horizon_from_epoch(np, G_STAR, V_GEV).unwrap() / c.n_meas
}

#[derive(Clone, Copy, Debug)]
struct Root {
    np: f64,
    kappa: f64,
    m: f64,
    z0: f64,
    r: f64,
    a_interp: f64,
    a_direct: Rich,
}

/// The record's thermal fixed point on this ladder, matter sign: largest `n'` with `n' = a (d/eta) A_th(kappa(n'))`, primary inputs.
fn thermal_root(th: &Thermal, a: f64, c: &Consts) -> Option<Root> {
    let rhs = |np: f64| -> f64 { a * D_CONV / ETA_OBS * a_kappa(&th.lnk, &th.a, kappa_of_n(C_READ, Y_TAU, hh(), np)) };
    let np = *fixed_points(&rhs, NP_LO, NP_HI, NP_SCAN).last()?;
    let kappa = kappa_of_n(C_READ, Y_TAU, hh(), np);
    let m = mass_gev(np);
    let a_direct = rich(nets_at(&th.rungs, kappa).0);
    Some(Root { np, kappa, m, z0: m / T_MAX, r: horizon_ratio(c, np), a_interp: a_kappa(&th.lnk, &th.a, kappa), a_direct })
}

fn root_str(r: &Root) -> String {
    format!(
        "n' = {:.5e}, kappa = {:.5e}, M = {:.4e} GeV, z0 = M/T_max = {:.4}, r = {:.5}, A_th interp {:+.5e}, direct {:+.5e} (dev {:.2e}; {})",
        r.np, r.kappa, r.m, r.z0, r.r, r.a_interp, r.a_direct.a, (r.a_direct.a / r.a_interp - 1.0).abs(), g6_str(&r.a_direct)
    )
}

struct Ctx {
    c: Consts,
    th: Vec<Thermal>,
    /// `(index into KS, a, root)` for every K and both verdict widths: the FH4 points.
    roots: Vec<(usize, f64, Option<Root>)>,
}

fn build_ctx() -> Ctx {
    let c = consts();
    let th: Vec<Thermal> = KS.iter().map(|&(l, k)| build_thermal(l, k)).collect();
    let mut roots = Vec::new();
    for (i, t) in th.iter().enumerate() {
        for &a in A_VERDICT.iter() {
            roots.push((i, a, thermal_root(t, a, &c)));
        }
    }
    Ctx { c, th, roots }
}

fn print_header(fp: &str) {
    let c = consts();
    println!("FIRST-HEAT-1 instrument (examples/first_heat.rs); stake conformance/omega/FIRST_HEAT1_STAKE.md");
    println!("binary fingerprint (FNV-1a 64 of the executable): {}", fp);
    println!(
        "inputs: p = {}, g* = {}, h = {:.4}, T_max = {:e} GeV, c = {:e}, y_tau = {}, d = {:e}, eta_obs = {:e}, ladder n_M = {:?}, grid geomspace({}, {}, {})",
        P, G_STAR, hh(), T_MAX, C_READ, Y_TAU, D_CONV, ETA_OBS, LADDER, Z0, Z1, NZ
    );
    println!("joining constant J = {:.4e}, N_meas = {:.6e}", c.j, c.n_meas);
    println!(
        "K as staked: {}; washout_k for comparison (m~ = 2.24, 8.94, 50.18 meV): {:.5}, {:.5}, {:.5}",
        KS.iter().map(|(l, k)| format!("{} = {}", l, k)).collect::<Vec<_>>().join(", "),
        washout_k(2.24, G_STAR, SIN2B, 2.0, V_GEV).unwrap(),
        washout_k(8.94, G_STAR, SIN2B, 2.0, V_GEV).unwrap(),
        washout_k(50.18, G_STAR, SIN2B, 2.0, V_GEV).unwrap()
    );
}

// ---- Gates (stake, "Gates"): each returns green ----
/// G1(a): the builder with `i_s = 0` and `x0 = 0.0` literally returns `walk::source(K)`'s `g`, `w`, `wc` bit for bit, at all four K.
fn gate_g1a(plant: Plant) -> bool {
    let mut green = true;
    for &(l, k) in KS.iter() {
        let full = source(k);
        let late = late_source(k, Z0, Start::Thermal, plant);
        let mut bad = 0usize;
        for i in 0..NZ {
            if late.s.g[i].to_bits() != full.g[i].to_bits() || late.s.w[i].to_bits() != full.w[i].to_bits() || late.s.wc[i].to_bits() != full.wc[i].to_bits() {
                bad += 1;
            }
        }
        let ok = late.i_s == 0 && bad == 0;
        println!("G1(a) K = {} ({}): i_s = {}, elements differing in g, w or wc: {} of {}: {}", k, l, late.i_s, bad, NZ, if ok { "pass" } else { "FAIL" });
        green &= ok;
    }
    green
}

/// G1(b): the example's `Ticks` from `tick_data` equal `Ticks::new`'s `om`, `sv`, `h` bit for bit; its per-decay Richardson value equals
/// `TauLadder::a_phys` bit for bit at K = 2.864, kappa = 0.03582; absolute over per-decay equals `decays` to 1e-12.
fn gate_g1b(plant: Plant) -> bool {
    let k = KS[0].1;
    let s = source(k);
    let lad = TauLadder::new(&s, &LADDER);
    let rec = lad.a_phys(P, G1B_KAPPA, Order::ER, Order::RE);
    let mut tables_equal = true;
    let mut f_pd = [0.0f64; 3];
    let mut f_abs = [0.0f64; 3];
    let mut dec = [0.0f64; 3];
    for i in 0..3 {
        let n = LADDER[i];
        let e = edges_tau(n, Z0, Z1);
        let (om, sv, h) = tick_data(&s, &e);
        let rt = &lad.rungs[i].1;
        let same = |a: &[f64], b: &[f64]| a.len() == b.len() && a.iter().zip(b.iter()).all(|(x, y)| x.to_bits() == y.to_bits());
        let eq = same(&om[..], &rt.om[..]) && same(&sv[..], &rt.sv[..]) && same(&h[..], &rt.h[..]);
        tables_equal &= eq;
        let decays = if plant == Plant::G1bDecays { sv.iter().sum::<f64>() } else { decays_with(&s, &e) };
        dec[i] = decays;
        let t_pd = Ticks { om: om.clone(), sv: sv.clone(), h: h.clone(), decays };
        let t_abs = Ticks { om, sv, h, decays: 1.0 };
        f_pd[i] = n * two_sector_ticks(&t_pd, P, G1B_KAPPA, Order::ER, Order::RE, true, true).net_per_decay;
        f_abs[i] = n * two_sector_ticks(&t_abs, P, G1B_KAPPA, Order::ER, Order::RE, true, true).net_per_decay;
        println!("G1(b) n_M = {}: frames {}, om/sv/h bit-equal to Ticks::new: {}; decays = {:.15e}", n, rt.h.len(), eq, decays);
    }
    let a_pd = SOURCE_SHARE * (2.0 * f_pd[2] - f_pd[1]);
    let a_abs = SOURCE_SHARE * (2.0 * f_abs[2] - f_abs[1]);
    let bit = a_pd.to_bits() == rec.to_bits();
    let ratio = a_abs / a_pd;
    let rdev = (ratio / dec[2] - 1.0).abs();
    println!(
        "G1(b) K = {}, kappa = {}: per-decay A = {:+.17e}, TauLadder::a_phys = {:+.17e}, bit-equal: {}; absolute A = {:+.17e}; absolute/per-decay = {:.15e}, decays = {:.15e} (N_eq(0.01) = {:.15e}), rel. diff {:.2e} (bar {:e})",
        k, G1B_KAPPA, a_pd, rec, bit, a_abs, ratio, dec[2], n_eq(Z0), rdev, G1B_RATIO_BAR
    );
    let green = tables_equal && bit && rdev <= G1B_RATIO_BAR;
    println!("G1(b): {}", if green { "pass" } else { "FAIL" });
    green
}

/// G1(c): the fixed point at a = 1 and a = 2 returns CELL-WIDTH-1's plants (1e-3 and 2e-3 relative).
fn gate_g1c(ctx: &Ctx, plant: Plant) -> bool {
    let th = &ctx.th[0];
    let mut green = true;
    for &(a, n_rec, r_rec, tol) in [(1.0, 1.68561e4, 1.9286, G1C_TOL_A1), (2.0, 5.69518e4, 0.5708, G1C_TOL_A2)].iter() {
        let Some(root) = thermal_root(th, a, &ctx.c) else {
            println!("G1(c) a = {}: NO ROOT: FAIL", a);
            green = false;
            continue;
        };
        let r = if plant == Plant::G1cJoin { J_SM_PLANT / root.np / ctx.c.n_meas } else { root.r };
        let (dn, dr) = ((root.np / n_rec - 1.0).abs(), (r / r_rec - 1.0).abs());
        let ok = dn <= tol && dr <= tol;
        println!("G1(c) a = {}: n' = {:.6e} (record {:e}, rel {:.2e}), r = {:.5} (record {}, rel {:.2e}), tolerance {:e}: {}", a, root.np, n_rec, dn, r, r_rec, dr, tol, if ok { "pass" } else { "FAIL" });
        green &= ok;
    }
    green
}

/// G2: (a) on `edges_tau(n_M, Z0, Z1)` every frame ending at or before `z[i_s-1]` leaves both sectors at (1/2, 1/2, 0) bit for bit;
/// (b) the phase-shifted aligned ladder agrees with the aligned one within their Richardson errors summed.
fn gate_g2(plant: Plant) -> bool {
    let z = grid();
    let kap = kappa_grid();
    let mut green = true;
    // AMBIGUOUS: the stake names no cells for G2. (a) is run at all four K, at G4's start points z0 = 1.339, 3.910, 5.94, on all three
    // rungs, at all 61 kappa; (b) at FH2's two cells and at K = 55.2422, z0 = 5.94, kappa = 0.1.
    for &(l, k) in KS.iter() {
        for &z0 in [1.339, 3.910, 5.94].iter() {
            let late = late_source(k, z0, Start::Abundance(0.0), plant);
            let last = z[late.i_s - 1];
            for &n in LADDER.iter() {
                let e = edges_tau(n, Z0, Z1);
                let pre: Vec<f64> = e.iter().cloned().take_while(|&v| v <= last).collect();
                if pre.len() < 2 {
                    continue;
                }
                let t = ticks_abs(&late.s, &pre);
                let idle = t.om.iter().all(|&v| v == 0.0) && t.sv.iter().all(|&v| v == 0.0);
                let mut at_eq = true;
                for &q in kap.iter() {
                    let r = two_sector_ticks(&t, P, q, Order::ER, Order::RE, true, true);
                    for st in [r.lepton.state, r.antilepton.state] {
                        at_eq &= st[0].to_bits() == 0.5f64.to_bits() && st[1].to_bits() == 0.5f64.to_bits() && st[2].to_bits() == 0.0f64.to_bits();
                    }
                }
                let ok = idle && at_eq;
                if !ok || n == LADDER[2] {
                    println!("G2(a) K = {} ({}), z0 = {}, n_M = {}: {} frames end at or before z[i_s-1] = {:.6}; om = sv = 0 on all: {}; both sectors at (1/2, 1/2, 0) bit for bit: {}: {}", k, l, z0, n, t.h.len(), last, idle, at_eq, if ok { "pass" } else { "FAIL" });
                }
                green &= ok;
            }
        }
    }
    for &(ki, z0, kappa) in [(0usize, 3.910, 0.03582), (0usize, 1.339, 0.10460), (2usize, 5.94, 0.1)].iter() {
        let k = KS[ki].1;
        let late = late_source(k, z0, Start::Abundance(0.0), plant);
        let ra = rich(nets_at(&rungs_for(&late.s, late.z_s, false, Plant::None), kappa).0);
        let rs = rich(nets_at(&rungs_for(&late.s, late.z_s, true, Plant::None), kappa).0);
        let ok = (ra.a - rs.a).abs() <= ra.abs_err + rs.abs_err;
        println!("G2(b) K = {}, z0 = {} (z_s = {:.6}), kappa = {}: A_0 aligned {:+.6e} (+-{:.2e}), shifted {:+.6e} (+-{:.2e}), |diff| {:.2e}: {}", k, z0, late.z_s, kappa, ra.a, ra.abs_err, rs.a, rs.abs_err, (ra.a - rs.a).abs(), if ok { "pass" } else { "FAIL" });
        green &= ok;
    }
    println!("G2: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G3: g = 0 gives A = 0 exactly; one order in both sectors gives |net| <= 1e-12 |total|; A(ER,RE) + A(RE,ER) = 0 exactly.
fn gate_g3(plant: Plant) -> bool {
    let kap = kappa_grid();
    let mut green = true;
    // AMBIGUOUS: the stake names no cells for G3. The g = 0 check is on the thermal ladder edges_tau(n_M, Z0, Z1), the late-start checks
    // at the bath-only start z0 = 3.910; all four K, all three rungs, all 61 kappa.
    let lep_ticks = |t: &Ticks| -> Ticks {
        let mut c = copy_ticks(t);
        if plant == Plant::G3LastSv {
            let m = c.sv.len();
            c.sv[m - 1] += 1e-9;
        }
        c
    };
    for &(l, k) in KS.iter() {
        let s = source(k);
        let zero = Source { z: s.z.clone(), g: vec![0.0; NZ], w: s.w.clone(), wc: s.wc.clone() };
        let r0 = rungs_for(&zero, Z0, false, Plant::None);
        let r0l: Vec<Ticks> = r0.iter().map(|(_, t)| lep_ticks(t)).collect();
        let mut zero_ok = true;
        for &q in kap.iter() {
            let mut nets = [0.0f64; 3];
            for i in 0..3 {
                nets[i] = net_pair(&r0l[i], &r0[i].1, q, Order::ER, Order::RE).net;
            }
            zero_ok &= rich(nets).a == 0.0;
        }
        let late = late_source(k, 3.910, Start::Abundance(0.0), Plant::None);
        let rl = rungs_for(&late.s, late.z_s, false, Plant::None);
        let rll: Vec<Ticks> = rl.iter().map(|(_, t)| lep_ticks(t)).collect();
        let mut worst = 0.0f64;
        let mut swap_ok = true;
        for &q in kap.iter() {
            for o in [Order::ER, Order::RE, Order::Sym] {
                for i in 0..3 {
                    let v = net_pair(&rll[i], &rl[i].1, q, o, o);
                    let tot = (v.tr_l + v.tr_a).abs();
                    let ratio = if v.net == 0.0 { 0.0 } else { v.net.abs() / tot };
                    worst = worst.max(ratio);
                }
            }
            let mut n1 = [0.0f64; 3];
            let mut n2 = [0.0f64; 3];
            for i in 0..3 {
                n1[i] = net_pair(&rll[i], &rl[i].1, q, Order::ER, Order::RE).net;
                n2[i] = net_pair(&rll[i], &rl[i].1, q, Order::RE, Order::ER).net;
            }
            swap_ok &= rich(n1).a + rich(n2).a == 0.0;
        }
        let same_ok = worst <= G3_BAR;
        let ok = zero_ok && same_ok && swap_ok;
        println!("G3 K = {} ({}): g = 0 gives A = 0 exactly: {}; same order worst |net|/|total| = {:.3e} (bar {:e}); A(ER,RE) + A(RE,ER) = 0 exactly: {}: {}", k, l, zero_ok, worst, G3_BAR, swap_ok, if ok { "pass" } else { "FAIL" });
        green &= ok;
    }
    green
}

/// G4: the example's Tr0 (trapezoid from i_s) for the bath-only start against the RK4 quadrature within 3e-3; at K = 55.2422 the zero
/// start at Z0 gives the thermal Tr0 within 3e-3.
fn gate_g4(plant: Plant) -> bool {
    let mut green = true;
    let start = if plant == Plant::G4Twice { Start::PlantTwiceEq } else { Start::Abundance(0.0) };
    for &(ki, z0) in G4_POINTS.iter() {
        let k = KS[ki].1;
        let late = late_source(k, z0, start, Plant::None);
        let trap = trap_from(&late.s, late.i_s);
        let full = limits(&late.s, P).0;
        let used = if plant == Plant::G4Limits { full } else { trap };
        let (e, self_err, rk) = tr0_disagreement(k, late.z_s, used);
        let ok = e <= G4_BAR;
        println!(
            "G4 K = {}, z0 = {} (z_s = {:.6}, i_s = {}): Tr0 trapezoid from i_s = {:.8e}; full-grid limits() = {:.8e} ({:+.3e}); used {:.8e}; RK4 (2e5 steps) {:.8e}, RK4 1e5 vs 2e5 {:.2e}; disagreement {:.3e} (bar {:e}): {}",
            k, z0, late.z_s, late.i_s, trap, full, full / trap - 1.0, used, rk, self_err, e, G4_BAR, if ok { "pass" } else { "FAIL" }
        );
        green &= ok;
    }
    let k = KS[2].1;
    let late = late_source(k, Z0, start, Plant::None);
    let used = if plant == Plant::G4Limits { limits(&late.s, P).0 } else { trap_from(&late.s, late.i_s) };
    let th = limits(&source(k), P).0;
    let ok = (used / th - 1.0).abs() <= G4_BAR;
    println!("G4 K = {}: zero start at Z0, Tr0 = {:.8e}; thermal Tr0 (limits(source(K))) = {:.8e}; ratio {:.6}: {}", k, used, th, used / th, if ok { "pass" } else { "FAIL" });
    green &= ok;
    green
}

/// G5: `|A(2) - 2 A(1) + A(0)|/|A(1)| <= b` at the FH4 points, `b = m u (|Tr_ER| + |Tr_RE|)/|net|` of `A(1)` at the top rung.
fn gate_g5(ctx: &Ctx, plant: Plant) -> bool {
    let mut green = true;
    // AMBIGUOUS: FH4's rows are known only after FH1 is read; G5 runs before any read, so it is run at the thermal root of every
    // K at both verdict widths (all eight possible FH4 points).
    for &(ki, a, ref root) in ctx.roots.iter() {
        let k = KS[ki].1;
        let Some(root) = root else {
            println!("G5 K = {}, a = {}: no thermal root, no FH4 point", k, a);
            continue;
        };
        if root.z0 >= Z1 {
            println!("G5 K = {}, a = {}: z0 = {:.3} beyond the grid, no FH4 point", k, a, root.z0);
            continue;
        }
        let mut av = [0.0f64; 3];
        let mut top1 = NetT { net: 0.0, tr_l: 0.0, tr_a: 0.0 };
        let mut m = 0usize;
        for (j, &n_i) in [0.0f64, 1.0, 2.0].iter().enumerate() {
            let late = late_source(k, root.z0, Start::Abundance(n_i), Plant::None);
            let mut r = rungs_for(&late.s, late.z_s, false, Plant::None);
            if plant == Plant::G5Sv {
                for (_, t) in r.iter_mut() {
                    for v in t.sv.iter_mut() {
                        *v *= 1.0 + 1e-3 * n_i;
                    }
                }
            }
            let (nets, top) = nets_at(&r, root.kappa);
            av[j] = rich(nets).a;
            if j == 1 {
                top1 = top;
                m = r[2].1.h.len();
            }
        }
        let second = (av[2] - 2.0 * av[1] + av[0]).abs() / av[1].abs();
        let b = m as f64 * U_ROUND * (top1.tr_l.abs() + top1.tr_a.abs()) / top1.net.abs();
        let ok = second <= b;
        println!(
            "G5 K = {}, a = {}: z0 = {:.4}, kappa = {:.5e}: A(0) {:+.6e}, A(1) {:+.6e}, A(2) {:+.6e}; second difference / |A(1)| = {:.3e}; bound b = {:.3e} (m = {}): {}",
            k, a, root.z0, root.kappa, av[0], av[1], av[2], second, b, m, if ok { "pass" } else { "FAIL" }
        );
        green &= ok;
    }
    green
}

/// G6 as a gate: at FH2's a = 1 cell the plant must fail the bound. Clean, G6 is a per-cell rule (a failing cell is NOT READ, named).
// AMBIGUOUS: the stake makes a G6 failure a NOT READ of the cell, not a red gate. Clean, this function reports FH2's two cells and stays
// green; with the plant it is red exactly when the plant cell fails G6. If the clean cell itself fails, the conviction is vacuous: printed.
fn gate_g6(plant: Plant) -> bool {
    let k = KS[0].1;
    let mut plant_red = false;
    for (idx, &(_, _, kappa, z0)) in FH2_CELLS.iter().enumerate() {
        if plant == Plant::G6Ladder && idx > 0 {
            continue;
        }
        let late = late_source(k, z0, Start::Abundance(0.0), Plant::None);
        let r = rich(nets_at(&rungs_for(&late.s, late.z_s, false, plant), kappa).0);
        println!("G6 K = {}, z0 = {}, kappa = {}{}: A_0 = {:+.6e}, nets {:?}; {}", k, z0, kappa, if plant == Plant::G6Ladder { " [plant ladder]" } else { "" }, r.a, r.nets, g6_str(&r));
        if plant == Plant::G6Ladder {
            plant_red = !g6_ok(&r);
        } else if !g6_ok(&r) {
            println!("G6 note: this cell fails G6 clean; it is NOT READ, and the plant's conviction here is vacuous");
        }
    }
    if plant == Plant::G6Ladder {
        !plant_red
    } else {
        true
    }
}

fn run_gate(ctx: &Ctx, plant: Plant, which: Plant) -> bool {
    // `which` names the gate by its plant; `plant` is on or Plant::None.
    match which {
        Plant::G1aMidpoint => gate_g1a(plant),
        Plant::G1bDecays => gate_g1b(plant),
        Plant::G1cJoin => gate_g1c(ctx, plant),
        Plant::G2Prebath => gate_g2(plant),
        Plant::G3LastSv => gate_g3(plant),
        Plant::G4Twice | Plant::G4Limits => gate_g4(plant),
        Plant::G5Sv => gate_g5(ctx, plant),
        Plant::G6Ladder => gate_g6(plant),
        Plant::G7Shift | Plant::None => true,
    }
}

// ---- Output, fingerprint, marker ----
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
    if plant == Plant::G7Shift {
        println!("g7-shift runs inside `read` (G7 needs the tables): use `read --plant g7-shift`");
        return 2;
    }
    let ctx = build_ctx();
    for &(ki, a, ref r) in ctx.roots.iter() {
        match r {
            Some(r) => println!("thermal root K = {} ({}), a = {}: {}", KS[ki].1, KS[ki].0, a, root_str(r)),
            None => println!("thermal root K = {} ({}), a = {}: NO ROOT in [1, 1e9]", KS[ki].1, KS[ki].0, a),
        }
    }
    if plant != Plant::None {
        println!("\n=== PLANT {} ON: {}", plant.name(), plant.what());
        let green = run_gate(&ctx, plant, plant);
        println!("PLANT {}: its gate is {}", plant.name(), if green { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        return if green { 0 } else { 1 };
    }
    let _ = fs::remove_file(marker_path(out));
    let mut all = true;
    for (name, which) in [
        ("G1(a)", Plant::G1aMidpoint),
        ("G1(b)", Plant::G1bDecays),
        ("G1(c)", Plant::G1cJoin),
        ("G2", Plant::G2Prebath),
        ("G3", Plant::G3LastSv),
        ("G4", Plant::G4Twice),
        ("G5", Plant::G5Sv),
        ("G6", Plant::G6Ladder),
    ] {
        println!("\n=== {} (clean)", name);
        let g = run_gate(&ctx, Plant::None, which);
        println!("{} clean: {}", name, if g { "GREEN" } else { "RED" });
        all &= g;
    }
    let mut convicted = true;
    for &pl in GATE_PLANTS.iter() {
        println!("\n=== PLANT {} ON: {}", pl.name(), pl.what());
        let g = run_gate(&ctx, pl, pl);
        println!("PLANT {}: its gate is {}", pl.name(), if g { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        convicted &= !g;
    }
    println!("\n=== GATES: clean gates {}; plants G1 to G6 {}", if all { "all GREEN" } else { "RED" }, if convicted { "all convict" } else { "NOT ALL CONVICT" });
    if all && convicted {
        fs::write(marker_path(out), format!("FIRST-HEAT-1 gates green (G1 to G6 clean, G1 to G6 plants convict; G7 runs in read)\nbinary {}\n", fp)).expect("write marker");
        println!("marker written: gates_green.txt");
        0
    } else {
        println!("no marker written: nothing below is read");
        1
    }
}

fn cmd_plants(out: &Path, fp: &str) -> i32 {
    print_header(fp);
    let ctx = build_ctx();
    let mut convicted = true;
    for &pl in GATE_PLANTS.iter() {
        println!("\n=== PLANT {} ON: {}", pl.name(), pl.what());
        let g = run_gate(&ctx, pl, pl);
        println!("PLANT {}: its gate is {}", pl.name(), if g { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        convicted &= !g;
    }
    match load_tables(out, fp) {
        Ok(tabs) => {
            println!("\n=== PLANT g7-shift ON: {}", Plant::G7Shift.what());
            let red = g7(&tabs[0], 1);
            convicted &= red;
        }
        Err(e) => println!("\nG7's plant not run here ({}): it runs inside `read`", e),
    }
    println!("\nplants: {}", if convicted { "every plant convicts" } else { "NOT EVERY PLANT CONVICTS" });
    if convicted {
        0
    } else {
        1
    }
}

// ---- The two tables (stake, "Tables and interpolation"; `tables K`) ----
struct Table {
    label: String,
    k: f64,
    cols: Vec<f64>,
    zs: Vec<f64>,
    kap: Vec<f64>,
    lnk: Vec<f64>,
    th: Vec<[f64; 3]>,
    n0: Vec<Vec<[f64; 3]>>,
    n1: Vec<Vec<[f64; 3]>>,
    a0: Vec<Vec<f64>>,
    a1: Vec<Vec<f64>>,
    ath: Vec<f64>,
}

fn table_path(out: &Path, label: &str) -> PathBuf {
    out.join(format!("table_{}.txt", label))
}

fn k_by_arg(s: &str) -> Option<usize> {
    if let Some(i) = KS.iter().position(|(l, _)| *l == s) {
        return Some(i);
    }
    let v: f64 = s.parse().ok()?;
    KS.iter().position(|(_, k)| (v / k - 1.0).abs() < 1e-9)
}

fn cmd_tables(out: &Path, arg: Option<&String>, fp: &str) -> i32 {
    print_header(fp);
    let Some(ki) = arg.and_then(|s| k_by_arg(s)) else {
        println!("tables: give K as one of 2.864, 11.43, 55.2422, 64.2 (or m1, m2, x55, m3)");
        return 2;
    };
    if let Err(e) = check_marker(out, fp) {
        println!("REFUSED: {} (run `gates` first with this binary)", e);
        return 3;
    }
    let (label, k) = KS[ki];
    let cols = z0_cols();
    let kap = kappa_grid();
    let mut txt = String::new();
    txt.push_str("# FIRST-HEAT-1 table: absolute net per rung (n_M = 32, 64, 128), lepton ER, antilepton RE, p = 0.5\n");
    txt.push_str(&format!("binary {}\nK {:e}\nlabel {}\n", fp, k, label));
    txt.push_str(&format!("kappas {}\n", kap.iter().map(|v| format!("{:e}", v)).collect::<Vec<_>>().join(" ")));
    println!("\n=== TABLES K = {} ({}): A_0 (N_i = 0) and A_1 = A(1) - A(0), 43 z0 columns x 61 kappa; thermal A_th at Z0", k, label);
    let th = build_thermal(label, k);
    for (ik, &q) in kap.iter().enumerate() {
        let nets = nets_at(&th.rungs, q).0;
        txt.push_str(&format!("thermal {} {:e} {:e} {:e}\n", ik, nets[0], nets[1], nets[2]));
    }
    let bad_th = kap.iter().filter(|&&q| !g6_ok(&rich(nets_at(&th.rungs, q).0))).count();
    println!("thermal: frames per rung {:?}; cells failing G6: {} of 61", th.rungs.iter().map(|(_, t)| t.h.len()).collect::<Vec<_>>(), bad_th);
    println!("col | z0 | i_s | z_s | frames (top rung) | A_0 at kappa 0.0358, 0.1046, 0.555 | A_1 at the same | G6 fails A(0) / A(1) of 61");
    for (j, &z0) in cols.iter().enumerate() {
        let l0 = late_source(k, z0, Start::Abundance(0.0), Plant::None);
        let l1 = late_source(k, z0, Start::Abundance(1.0), Plant::None);
        let r0 = rungs_for(&l0.s, l0.z_s, false, Plant::None);
        let r1 = rungs_for(&l1.s, l1.z_s, false, Plant::None);
        txt.push_str(&format!("col {} {:e} {} {:e}\n", j, z0, l0.i_s, l0.z_s));
        let (mut f0, mut f1) = (0usize, 0usize);
        let mut a0v = Vec::new();
        let mut a1v = Vec::new();
        for (ik, &q) in kap.iter().enumerate() {
            let n0 = nets_at(&r0, q).0;
            let n1 = nets_at(&r1, q).0;
            txt.push_str(&format!("cell {} {} {:e} {:e} {:e} {:e} {:e} {:e}\n", j, ik, n0[0], n0[1], n0[2], n1[0], n1[1], n1[2]));
            let (x0, x1) = (rich(n0), rich(n1));
            f0 += !g6_ok(&x0) as usize;
            f1 += !g6_ok(&x1) as usize;
            a0v.push(x0.a);
            a1v.push(x1.a - x0.a);
        }
        let lnk: Vec<f64> = kap.iter().map(|v| v.ln()).collect();
        let at = |v: &Vec<f64>, q: f64| a_kappa(&lnk, v, q);
        println!(
            "{} | {} | {} | {:.6} | {} | {:+.4e} {:+.4e} {:+.4e} | {:+.4e} {:+.4e} {:+.4e} | {} / {}",
            j, z0, l0.i_s, l0.z_s, r0[2].1.h.len(), at(&a0v, 0.0358), at(&a0v, 0.1046), at(&a0v, 0.555), at(&a1v, 0.0358), at(&a1v, 0.1046), at(&a1v, 0.555), f0, f1
        );
    }
    let path = table_path(out, label);
    let tmp = out.join(format!("table_{}.txt.partial", label));
    fs::write(&tmp, txt).expect("write table");
    fs::rename(&tmp, &path).expect("rename table");
    println!("written: table_{}.txt", label);
    0
}

fn load_table(out: &Path, label: &str, fp: &str) -> Result<Table, String> {
    let path = table_path(out, label);
    let t = fs::read_to_string(&path).map_err(|_| format!("no table {}", path.display()))?;
    let num = |s: &str| -> Result<f64, String> { s.parse::<f64>().map_err(|_| format!("bad number {} in {}", s, path.display())) };
    let mut k = f64::NAN;
    let mut binary_ok = false;
    let mut kap: Vec<f64> = Vec::new();
    let cols = z0_cols();
    let mut zs = vec![f64::NAN; cols.len()];
    let mut th = vec![[f64::NAN; 3]; 61];
    let mut n0 = vec![vec![[f64::NAN; 3]; 61]; cols.len()];
    let mut n1 = vec![vec![[f64::NAN; 3]; 61]; cols.len()];
    for line in t.lines() {
        let w: Vec<&str> = line.split_whitespace().collect();
        if w.is_empty() || w[0].starts_with('#') {
            continue;
        }
        match w[0] {
            "binary" => binary_ok = w.get(1) == Some(&fp),
            "K" => k = num(w[1])?,
            "kappas" => kap = w[1..].iter().map(|s| num(*s)).collect::<Result<Vec<f64>, String>>()?,
            "thermal" => {
                let i: usize = w[1].parse().map_err(|_| "bad index".to_string())?;
                th[i] = [num(w[2])?, num(w[3])?, num(w[4])?];
            }
            "col" => {
                let j: usize = w[1].parse().map_err(|_| "bad index".to_string())?;
                zs[j] = num(w[4])?;
            }
            "cell" => {
                let j: usize = w[1].parse().map_err(|_| "bad index".to_string())?;
                let i: usize = w[2].parse().map_err(|_| "bad index".to_string())?;
                n0[j][i] = [num(w[3])?, num(w[4])?, num(w[5])?];
                n1[j][i] = [num(w[6])?, num(w[7])?, num(w[8])?];
            }
            _ => {}
        }
    }
    if !binary_ok {
        return Err(format!("table {} was written by a different binary", path.display()));
    }
    let want = kappa_grid();
    if kap.len() != want.len() || kap.iter().zip(want.iter()).any(|(a, b)| a.to_bits() != b.to_bits()) {
        return Err(format!("table {} has another kappa grid", path.display()));
    }
    let complete = zs.iter().all(|v| v.is_finite()) && th.iter().all(|c| c.iter().all(|v| v.is_finite())) && n0.iter().chain(n1.iter()).all(|r| r.iter().all(|c| c.iter().all(|v| v.is_finite())));
    if !complete {
        return Err(format!("table {} is incomplete", path.display()));
    }
    let lnk: Vec<f64> = kap.iter().map(|v| v.ln()).collect();
    let a0: Vec<Vec<f64>> = n0.iter().map(|r| r.iter().map(|&c| rich(c).a).collect()).collect();
    let a1: Vec<Vec<f64>> = n0.iter().zip(n1.iter()).map(|(r0, r1)| r0.iter().zip(r1.iter()).map(|(&c0, &c1)| rich(c1).a - rich(c0).a).collect()).collect();
    let ath: Vec<f64> = th.iter().map(|&c| rich(c).a).collect();
    Ok(Table { label: label.to_string(), k, cols, zs, kap, lnk, th, n0, n1, a0, a1, ath })
}

fn load_tables(out: &Path, fp: &str) -> Result<Vec<Table>, String> {
    KS.iter().map(|(l, _)| load_table(out, l, fp)).collect()
}

/// `A(kappa, z0)`: `interp_cubic` in ln kappa within a column, linear in z0 between columns; below 0.01 the 0.01 column, above 10 the
/// 10 column. `which` 0 is A_0, 1 is A_1. G7's plant (`shift = 1`): column j carries the data of column j - 1.
fn a_interp(tab: &Table, which: usize, kap: f64, z0: f64, shift: usize) -> f64 {
    let n = tab.cols.len();
    let col = |j: usize| -> f64 {
        let d = j.saturating_sub(shift);
        let data = if which == 0 { &tab.a0[d] } else { &tab.a1[d] };
        a_kappa(&tab.lnk, data, kap)
    };
    if z0 <= tab.cols[0] {
        return col(0);
    }
    if z0 >= tab.cols[n - 1] {
        return col(n - 1);
    }
    let j = tab.cols.partition_point(|&v| v <= z0) - 1;
    let t = (z0 - tab.cols[j]) / (tab.cols[j + 1] - tab.cols[j]);
    let (v0, v1) = (col(j), col(j + 1));
    v0 + t * (v1 - v0)
}

// ---- The fixed point with the start tied to the mass (stake, "The fixed point") ----
#[derive(Clone, Debug)]
struct Inp {
    label: String,
    a: f64,
    y: f64,
    c: f64,
    d: f64,
    s: f64,
    t_start: f64,
}
impl Inp {
    fn kappa(&self, np: f64) -> f64 {
        kappa_of_n(self.c, self.y, hh(), np)
    }
    fn z0(&self, np: f64) -> f64 {
        mass_gev(np) / self.t_start
    }
}

/// `Q(n') = a (d/eta) s A_0(kappa(n'), z0(n')) / n'`.
fn q_at(tab: &Table, inp: &Inp, np: f64, shift: usize) -> f64 {
    inp.a * inp.d / ETA_OBS * inp.s * a_interp(tab, 0, inp.kappa(np), inp.z0(np), shift) / np
}

fn golden_max(f: &dyn Fn(f64) -> f64, lo: f64, hi: f64) -> (f64, f64) {
    let r = (5.0f64.sqrt() - 1.0) / 2.0;
    let (mut a, mut b) = (lo, hi);
    let mut c = b - r * (b - a);
    let mut d = a + r * (b - a);
    let (mut fc, mut fd) = (f(c), f(d));
    for _ in 0..200 {
        if fc > fd {
            b = d;
            d = c;
            fd = fc;
            c = b - r * (b - a);
            fc = f(c);
        } else {
            a = c;
            c = d;
            fc = fd;
            d = a + r * (b - a);
            fd = f(d);
        }
    }
    let t = 0.5 * (a + b);
    (t, f(t))
}

#[derive(Clone, Debug)]
struct QMax {
    np: f64,
    q: f64,
    kappa: f64,
    z0: f64,
    a_interp: f64,
    /// `|Q|` at the 0.01 column's own `n'` and over every scanned `n'` whose `z0` is below 0.01; likewise at and above 10.
    e_lo: f64,
    e_hi: f64,
    kappa_out: bool,
}

/// `Q_max = max over n' of Q(n')`: a 3000-point log scan of n' in [1, 1e9], refined by golden section in ln n'.
fn q_max(tab: &Table, inp: &Inp, shift: usize) -> QMax {
    let g = geomspace(NP_LO, NP_HI, NP_SCAN);
    let qs: Vec<f64> = g.iter().map(|&n| q_at(tab, inp, n, shift)).collect();
    let mut ib = 0usize;
    for j in 1..qs.len() {
        if qs[j] > qs[ib] {
            ib = j;
        }
    }
    let lo = g[ib.saturating_sub(1)].ln();
    let hi = g[(ib + 1).min(g.len() - 1)].ln();
    let f = |t: f64| q_at(tab, inp, t.exp(), shift);
    let (t, qg) = golden_max(&f, lo, hi);
    let (np, q) = if qg >= qs[ib] { (t.exp(), qg) } else { (g[ib], qs[ib]) };
    // AMBIGUOUS: "Q at the two edge columns" is taken as the larger of |Q| at the n' whose z0 is the edge column's own z0 (0.01 lies
    // outside the n' scan, at n' ~ 2.6e9 for T_max) and |Q| over every scanned n' whose z0 lies beyond that edge (where the edge column is used).
    let (zlo, zhi) = (tab.cols[0], tab.cols[tab.cols.len() - 1]);
    let n_lo = frames_per_hubble_time_at(zlo * inp.t_start, G_STAR).unwrap();
    let n_hi = frames_per_hubble_time_at(zhi * inp.t_start, G_STAR).unwrap();
    let mut e_lo = q_at(tab, inp, n_lo, shift).abs();
    let mut e_hi = q_at(tab, inp, n_hi, shift).abs();
    for (j, &n) in g.iter().enumerate() {
        let z0 = inp.z0(n);
        if z0 < zlo {
            e_lo = e_lo.max(qs[j].abs());
        }
        if z0 > zhi {
            e_hi = e_hi.max(qs[j].abs());
        }
    }
    let kappa = inp.kappa(np);
    let z0 = inp.z0(np);
    QMax { np, q, kappa, z0, a_interp: a_interp(tab, 0, kappa, z0, shift), e_lo, e_hi, kappa_out: kappa < tab.kap[0] || kappa > tab.kap[tab.kap.len() - 1] }
}

/// The largest root of `Q(n') = 1`, i.e. `n' = a (d/eta) s A_0(kappa(n'), z0(n'))`.
fn largest_root(tab: &Table, inp: &Inp) -> Option<f64> {
    let rhs = |np: f64| -> f64 { inp.a * inp.d / ETA_OBS * inp.s * a_interp(tab, 0, inp.kappa(np), inp.z0(np), 0) };
    fixed_points(&rhs, NP_LO, NP_HI, NP_SCAN).last().copied()
}

/// Direct bath-only `A_0` at its own `z_s` and `kappa`, cached; `None` when the start lies beyond the grid.
struct DirectCache {
    k: f64,
    z: Vec<f64>,
    last: Option<(usize, Vec<(f64, Ticks)>)>,
    memo: HashMap<(usize, u64), Rich>,
}
impl DirectCache {
    fn new(k: f64) -> DirectCache {
        DirectCache { k, z: grid(), last: None, memo: HashMap::new() }
    }
    fn bath(&mut self, z0: f64, kappa: f64) -> Option<(usize, f64, Rich)> {
        let i_s = start_index(&self.z, z0);
        if i_s >= NZ - 1 {
            return None;
        }
        let z_s = self.z[i_s];
        if let Some(r) = self.memo.get(&(i_s, kappa.to_bits())) {
            return Some((i_s, z_s, *r));
        }
        let rebuild = match &self.last {
            Some((j, _)) => *j != i_s,
            None => true,
        };
        if rebuild {
            self.last = None;
            let late = late_source(self.k, z0, Start::Abundance(0.0), Plant::None);
            let r = rungs_for(&late.s, late.z_s, false, Plant::None);
            self.last = Some((i_s, r));
        }
        let rr = match &self.last {
            Some((_, r)) => rich(nets_at(r, kappa).0),
            None => unreachable!(),
        };
        self.memo.insert((i_s, kappa.to_bits()), rr);
        Some((i_s, z_s, rr))
    }
}

struct SetEval {
    inp: Inp,
    qm: QMax,
    direct: Option<(usize, f64, Rich)>,
    dev: f64,
    fails: Vec<String>,
}

/// One input set's Q_max, its direct re-run (G7's 1 % rule), G6 on that cell, and the edge-column rule.
/// Amendment 1 (`FIRST_HEAT1_AMEND1.md`): set by `read --amend1`.
static AMEND1: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Amendment 1's bound for one cell: the largest matter-sign value it could reach with every
/// failed guard's measured error applied against it.
fn amend1_cell(e: &SetEval) -> f64 {
    let (dev, err) = match &e.direct {
        Some((_, _, r)) => (if e.dev.is_finite() { e.dev.min(1.0) } else { 1.0 }, if r.err.is_finite() { r.err.min(1.0) } else { 1.0 }),
        None => (1.0, 1.0),
    };
    e.qm.q.max(e.qm.e_lo).max(e.qm.e_hi).max(0.0) * (1.0 + dev + err)
}

fn eval_set(tab: &Table, inp: &Inp, cache: &mut DirectCache) -> SetEval {
    let qm = q_max(tab, inp, 0);
    let direct = cache.bath(qm.z0, qm.kappa);
    let mut fails = Vec::new();
    let mut dev = f64::INFINITY;
    match &direct {
        None => fails.push(format!("[{}] Q_max at z0 = {:.4} lies beyond the grid: no direct re-run", inp.label, qm.z0)),
        Some((_, z_s, r)) => {
            dev = (r.a / qm.a_interp - 1.0).abs();
            if !(dev <= G7_BAR) {
                fails.push(format!("[{}] G7: Q_max cell (z_s = {:.5}, kappa = {:.5e}) direct {:+.5e} vs interpolated {:+.5e}, {:.3e} > 1 %", inp.label, z_s, qm.kappa, r.a, qm.a_interp, dev));
            }
            if !g6_ok(r) {
                fails.push(format!("[{}] G6: Q_max cell (z_s = {:.5}, kappa = {:.5e}) {}", inp.label, z_s, qm.kappa, g6_str(r)));
            }
        }
    }
    let lim = EDGE_FRAC * qm.q.abs();
    if !(qm.e_lo <= lim && qm.e_hi <= lim) {
        fails.push(format!("[{}] edge columns: |Q| at 0.01 side {:.3e}, at 10 side {:.3e}, above 10 % of |Q_max| = {:.3e}", inp.label, qm.e_lo, qm.e_hi, qm.q.abs()));
    }
    SetEval { inp: inp.clone(), qm, direct, dev, fails }
}

fn set_line(e: &SetEval, c: &Consts) -> String {
    let (zs, ad, g6) = match &e.direct {
        Some((_, z_s, r)) => (format!("{:.5}", z_s), format!("{:+.5e}", r.a), g6_str(r)),
        None => ("-".into(), "-".into(), "no direct cell".into()),
    };
    format!(
        "{} | Q_max {:+.5} | n' {:.5e} | M {:.4e} GeV | z0 {:.4} (z_s {}) | kappa {:.5e}{} | r {:.4} | A_0 interp {:+.5e}, direct {} (dev {:.2e}) | {} | edge |Q| {:.2e} / {:.2e}",
        e.inp.label,
        e.qm.q,
        e.qm.np,
        mass_gev(e.qm.np),
        e.qm.z0,
        zs,
        e.qm.kappa,
        if e.qm.kappa_out { " (outside the kappa table)" } else { "" },
        horizon_ratio(c, e.qm.np),
        e.qm.a_interp,
        ad,
        e.dev,
        g6,
        e.qm.e_lo,
        e.qm.e_hi
    )
}

fn primary(a: f64, s: f64, t_start: f64) -> Inp {
    Inp { label: format!("primary y={} c=1c d={:.4e} s={:+}", Y_TAU, D_CONV, s), a, y: Y_TAU, c: C_READ, d: D_CONV, s, t_start }
}
/// The nine record-band corners: y in {0.465, 0.535, 0.615} x d in {d/1.15, d, 1.15 d}, c fixed. Index 4 is the primary.
fn corners(a: f64) -> Vec<Inp> {
    let mut v = Vec::new();
    for &y in Y_BAND.iter() {
        for &d in d_band().iter() {
            v.push(Inp { label: format!("corner y={} c=1c d={:.4e}", y, d), a, y, c: C_READ, d, s: 1.0, t_start: T_MAX });
        }
    }
    v
}
// AMBIGUOUS: the labelled readings are "tan beta 45 or 55" and "c in {2c, 3c}, each read at the nine (y, d) corners"; the d at which
// tan beta 45/55 is read, and whether they combine with 2c/3c, is not fixed. The proxy table combines them ("3c, tan beta 55, d x 1.15"),
// so every combination y in {0.421, 0.465, 0.535, 0.615, 0.732} x c in {1c, 2c, 3c} x d in the three d values outside the nine band
// corners is read: 36 readings.
fn readings(a: f64) -> Vec<Inp> {
    let mut v = Vec::new();
    let ys = [Y_LABELLED[0], Y_BAND[0], Y_BAND[1], Y_BAND[2], Y_LABELLED[1]];
    for &cm in [1.0f64, 2.0, 3.0].iter() {
        for &y in ys.iter() {
            if cm == 1.0 && Y_BAND.contains(&y) {
                continue;
            }
            for &d in d_band().iter() {
                v.push(Inp { label: format!("reading y={} c={}c d={:.4e}", y, cm, d), a, y, c: cm * C_READ, d, s: 1.0, t_start: T_MAX });
            }
        }
    }
    v
}

/// G7 at the K = 2.864, a = 1 maximum: direct re-run against the interpolated value. With `shift = 1` (the plant) it must exceed 1 %.
/// Returns `true` when the 1 % rule fails (red under the plant).
fn g7(tab_m1: &Table, shift: usize) -> bool {
    let inp = primary(1.0, 1.0, T_MAX);
    let qm = q_max(tab_m1, &inp, shift);
    let mut cache = DirectCache::new(tab_m1.k);
    let (dev, line) = match cache.bath(qm.z0, qm.kappa) {
        Some((_, z_s, r)) => {
            let d = (r.a / qm.a_interp - 1.0).abs();
            (d, format!("z_s = {:.5}, kappa = {:.5e}: interpolated {:+.6e}, direct {:+.6e}, dev {:.3e}", z_s, qm.kappa, qm.a_interp, r.a, d))
        }
        None => (f64::INFINITY, format!("z0 = {:.4} beyond the grid", qm.z0)),
    };
    let fails = !(dev <= G7_BAR);
    println!("G7 K = {}, a = 1, primary maximum{}: Q_max {:+.5} at n' {:.5e}, z0 {:.4}; {}; 1 % rule: {}", tab_m1.k, if shift > 0 { " [plant: z0 axis shifted by one column]" } else { "" }, qm.q, qm.np, qm.z0, line, if fails { "FAILS" } else { "holds" });
    fails
}

// ---- read: FH1 to FH4 (stake, "Staked statements") ----
fn cmd_read(out: &Path, plant: Plant, fp: &str) -> i32 {
    print_header(fp);
    if plant != Plant::None && plant != Plant::G7Shift {
        println!("read takes only --plant g7-shift; the other plants run under `gates --plant NAME`");
        return 2;
    }
    if let Err(e) = check_marker(out, fp) {
        println!("REFUSED: {}; no staked read is printed", e);
        return 3;
    }
    let tabs = match load_tables(out, fp) {
        Ok(t) => t,
        Err(e) => {
            println!("REFUSED: {}; no staked read is printed", e);
            return 3;
        }
    };
    // G7 and its plant (stake, G7): before any read.
    println!("\n=== G7 (interpolation)");
    let clean_fails = g7(&tabs[0], 0);
    if clean_fails {
        println!("G7 note: the clean maximum fails the 1 % rule; that row is NOT READ (below), and the plant's conviction is vacuous");
    }
    let plant_red = g7(&tabs[0], 1);
    println!("PLANT g7-shift: G7 is {}", if plant_red { "RED (the plant convicts)" } else { "GREEN: THE PLANT FAILED TO CONVICT" });
    if plant == Plant::G7Shift {
        return if plant_red { 1 } else { 0 };
    }
    if !plant_red {
        println!("G7 RED (its plant does not convict): nothing below is read");
        return 1;
    }
    let c = consts();
    for tab in tabs.iter() {
        let ki = KS.iter().position(|(l, _)| *l == tab.label).unwrap();
        let th = build_thermal(KS[ki].0, KS[ki].1);
        let same_th = (0..61).all(|i| {
            let n = nets_at(&th.rungs, tab.kap[i]).0;
            (0..3).all(|r| tab.th[i][r].to_bits() == n[r].to_bits())
        });
        println!("\n\n######## K = {} ({}) ########", tab.k, tab.label);
        println!("table columns' z_s: {}", tab.zs.iter().map(|v| format!("{:.5}", v)).collect::<Vec<_>>().join(" "));
        println!("thermal row recomputed in this run equals the table's bit for bit: {}", same_th);
        let _ = (&tab.n0, &tab.n1);
        read_k(tab, &th, &c);
    }
    0
}

fn branch_line(name: &str) {
    println!("    BRANCH: {}", name);
}

fn read_k(tab: &Table, th: &Thermal, c: &Consts) {
    let k = tab.k;
    let mut cache = DirectCache::new(k);
    // The record's thermal roots on this ladder (FH2, FH3, FH4 "solved in the same run").
    let mut roots: Vec<(f64, Option<Root>)> = Vec::new();
    for &a in A_VERDICT.iter().chain(A_REPORTED.iter()) {
        let r = thermal_root(th, a, c);
        match &r {
            Some(r) => println!("thermal root a = {}: {}", a, root_str(r)),
            None => println!("thermal root a = {}: NO ROOT in [1, 1e9]", a),
        }
        roots.push((a, r));
    }

    // ---- FH1, the bath alone (arm B) ----
    println!("\n=== FH1 K = {}: the bath alone at T_start = T_max = {:e} GeV, N_i = 0", k, T_MAX);
    let mut fh4_rows: Vec<(f64, bool)> = Vec::new();
    for &a in A_VERDICT.iter() {
        println!("\n--- FH1 row K = {}, a = {}", k, a);
        let cs = corners(a);
        let rs = readings(a);
        let ce: Vec<SetEval> = cs.iter().map(|i| eval_set(tab, i, &mut cache)).collect();
        let re: Vec<SetEval> = rs.iter().map(|i| eval_set(tab, i, &mut cache)).collect();
        let anti = eval_set(tab, &primary(a, -1.0, T_MAX), &mut cache);
        println!("  the nine record-band corners (index 4 is the primary):");
        for e in ce.iter() {
            println!("    {}", set_line(e, c));
        }
        println!("  labelled readings outside the band:");
        for e in re.iter() {
            println!("    {}", set_line(e, c));
        }
        println!("  Q_anti (s = -1, primary inputs): {}", set_line(&anti, c));
        let p = &ce[4];
        println!("  Q_max at the primary inputs = {:+.5}; >= 0.9977 (within 1 sigma): {}; >= 1.0044 (the central value): {}", p.qm.q, p.qm.q >= REACH, p.qm.q >= CENTRAL);
        println!("  Q at the edge columns (primary): 0.01 side {:.4e}, 10 side {:.4e} (10 % of |Q_max| = {:.4e})", p.qm.e_lo, p.qm.e_hi, EDGE_FRAC * p.qm.q.abs());
        // Provisional branch (the NOT READ test needs the reported root's re-run).
        let reach_c: Vec<usize> = (0..9).filter(|&i| ce[i].qm.q >= REACH).collect();
        let reach_r: Vec<usize> = (0..re.len()).filter(|&i| re[i].qm.q >= REACH).collect();
        let best = |v: &[&SetEval]| -> usize {
            let mut b = 0;
            for i in 1..v.len() {
                if v[i].qm.q > v[b].qm.q {
                    b = i;
                }
            }
            b
        };
        let (prov, rep): (&str, &SetEval) = if p.qm.q >= REACH {
            ("B1", p)
        } else if !reach_c.is_empty() {
            let v: Vec<&SetEval> = reach_c.iter().map(|&i| &ce[i]).collect();
            ("B2", v[best(v.as_slice())])
        } else if !reach_r.is_empty() {
            let v: Vec<&SetEval> = reach_r.iter().map(|&i| &re[i]).collect();
            ("B2c", v[best(v.as_slice())])
        } else {
            let v: Vec<&SetEval> = ce.iter().collect();
            ("B3", v[best(v.as_slice())])
        };
        // AMBIGUOUS: the stake reports n', M, z0, kappa, r "at the largest matter-sign root (B1, B2, B2c) or at the maximum (B3)" without
        // naming the input set for B2/B2c; it is taken at the most favourable reaching set (largest Q_max), and at the primary for B1.
        // A set with Q_max in [0.9977, 1) has no root of Q = 1; there the maximum is reported and said so.
        let mut fails: Vec<String> = Vec::new();
        for e in ce.iter().chain(re.iter()).chain(std::iter::once(&anti)) {
            fails.extend(e.fails.iter().cloned());
        }
        let mut report = format!("at the maximum of [{}]: n' {:.5e}, M {:.4e} GeV, z0 {:.4}, kappa {:.5e}, r {:.5}", rep.inp.label, rep.qm.np, mass_gev(rep.qm.np), rep.qm.z0, rep.qm.kappa, horizon_ratio(c, rep.qm.np));
        if prov != "B3" {
            match largest_root(tab, &rep.inp) {
                Some(np) => {
                    let kap = rep.inp.kappa(np);
                    let z0 = rep.inp.z0(np);
                    let ai = a_interp(tab, 0, kap, z0, 0);
                    let line = match cache.bath(z0, kap) {
                        Some((_, z_s, r)) => {
                            let dev = (r.a / ai - 1.0).abs();
                            if !(dev <= G7_BAR) {
                                fails.push(format!("[{}] G7: root cell (z_s = {:.5}, kappa = {:.5e}) direct {:+.5e} vs interpolated {:+.5e}, {:.3e} > 1 %", rep.inp.label, z_s, kap, r.a, ai, dev));
                            }
                            if !g6_ok(&r) {
                                fails.push(format!("[{}] G6: root cell (z_s = {:.5}, kappa = {:.5e}) {}", rep.inp.label, z_s, kap, g6_str(&r)));
                            }
                            format!("direct {:+.5e} vs interpolated {:+.5e} (dev {:.2e}; {})", r.a, ai, dev, g6_str(&r))
                        }
                        None => {
                            fails.push(format!("[{}] root at z0 = {:.4} beyond the grid", rep.inp.label, z0));
                            "no direct cell".to_string()
                        }
                    };
                    report = format!("at the largest matter-sign root of [{}]: n' {:.5e}, M {:.4e} GeV, z0 {:.4}, kappa {:.5e}{}, r {:.5}; {}", rep.inp.label, np, mass_gev(np), z0, kap, if kap < tab.kap[0] || kap > tab.kap[60] { " (outside the kappa table)" } else { "" }, horizon_ratio(c, np), line);
                }
                None => report = format!("[{}] reaches 0.9977 but Q_max {:+.5} < 1: no root of Q = 1; {}", rep.inp.label, rep.qm.q, report),
            }
        }
        let mut not_read = !fails.is_empty();
        if not_read && prov == "B3" && AMEND1.load(std::sync::atomic::Ordering::Relaxed) {
            let u = ce.iter().chain(re.iter()).map(amend1_cell).fold(0.0f64, f64::max);
            println!("  AMENDMENT 1: U = {:.4e} over {} cells (bar 0.9977): {}", u, ce.len() + re.len(), if u < REACH { "the row is read as B3; its failing cells are listed below" } else { "U reaches the bar; the row stays NOT READ" });
            if u < REACH {
                for f in fails.iter() { println!("      (guard that failed, bounded by U) {}", f); }
                not_read = false;
            }
        }
        // AMBIGUOUS: "a gate cell under the row" is read literally as any cell computed for the row (every corner, every labelled
        // reading, Q_anti and the reported root); each failing cell is named.
        if not_read {
            branch_line("NOT READ (FH4 is not read on this row); failing cells:");
            for f in fails.iter() {
                println!("      {}", f);
            }
            println!("    (the branch the numbers would give: {}; {})", prov, report);
        } else {
            match prov {
                "B1" => {
                    branch_line("B1, runs (decays and inverse decays only; Delta L = 2 washout omitted)");
                    println!("    Q_max = {:+.5} >= 0.9977: the matter excess is reached within 1 sigma of the measured value; the central value 1.0044: {}", p.qm.q, if p.qm.q >= CENTRAL { "reached" } else { "NOT reached" });
                }
                "B2" => {
                    branch_line("B2, runs only inside the band");
                    println!("    corners that reach 0.9977: {}", reach_c.iter().map(|&i| format!("[{}] {:+.5}", ce[i].inp.label, ce[i].qm.q)).collect::<Vec<_>>().join("; "));
                }
                "B2c" => {
                    branch_line("B2c, runs only with an input outside the record's band (the supersymmetric c is unretrieved)");
                    println!("    readings that reach 0.9977: {}", reach_r.iter().map(|&i| format!("[{}] {:+.5}", re[i].inp.label, re[i].qm.q)).collect::<Vec<_>>().join("; "));
                }
                _ => {
                    branch_line("B3, does not run from a bath alone");
                    let fav = rep;
                    if ce.iter().all(|e| e.qm.q <= 0.0) {
                        println!("    Q_max <= 0 at every corner: the late start leaves no matter-sign excess at any mass");
                    } else if fav.qm.q > 0.0 {
                        println!("    most favourable corner [{}]: Q_max {:+.5}, shortfall 1/Q_max = {:.4}", fav.inp.label, fav.qm.q, 1.0 / fav.qm.q);
                    }
                }
            }
            println!("    reported point: {}", report);
        }
        if anti.qm.q >= REACH {
            let m = match largest_root(tab, &anti.inp) {
                Some(np) => format!("largest antimatter root n' {:.5e}, M {:.4e} GeV, z0 {:.4}", np, mass_gev(np), anti.inp.z0(np)),
                None => format!("no root of Q = 1 (Q_anti < 1); at the maximum M {:.4e} GeV", mass_gev(anti.qm.np)),
            };
            println!("  Q_anti = {:+.5} >= 0.9977: the late start leaves the measured excess as ANTIMATTER; {}", anti.qm.q, m);
        } else {
            println!("  Q_anti = {:+.5} < 0.9977", anti.qm.q);
        }
        let fh4 = !not_read && prov != "B1";
        fh4_rows.push((a, fh4));
    }
    // Reported, not staked: the other widths and a cooler start.
    println!("\n--- reported, not staked (K = {})", k);
    for &a in A_REPORTED.iter() {
        let e = eval_set(tab, &primary(a, 1.0, T_MAX), &mut cache);
        println!("  a = {}: {}", a, set_line(&e, c));
    }
    for &a in A_VERDICT.iter() {
        let e = eval_set(tab, &primary(a, 1.0, 0.5 * T_MAX), &mut cache);
        println!("  a = {}, T_start = T_max/2: {}", a, set_line(&e, c));
    }

    // ---- FH2 (K = 2.864 only) ----
    if tab.label == KS[0].0 {
        println!("\n=== FH2 K = {}: does the frame's net follow the efficiency under a late start?", k);
        for &(a, np_rec, kappa, z0) in FH2_CELLS.iter() {
            if let Some((_, Some(r))) = roots.iter().find(|(aa, _)| *aa == a) {
                println!("  record cell a = {}: n' = {:e}, kappa = {}, z0 = {}; this run's thermal root: n' = {:.5e}, kappa = {:.5e}, z0 = {:.4}", a, np_rec, kappa, z0, r.np, r.kappa, r.z0);
            }
            fh2_cell(k, th, a, kappa, z0);
        }
    }

    // ---- FH3 (K = 55.2422 and 64.2) ----
    if tab.label == KS[2].0 || tab.label == KS[3].0 {
        println!("\n=== FH3 K = {}: the strong washout forgets its start", k);
        fh3(tab, th, &roots);
    }

    // ---- z90 at every K ----
    println!("\n=== z90 K = {}: the largest z0 column with R_A = A_0/A_th >= 0.9 (from the tables)", k);
    // AMBIGUOUS: z90's kappa is not named; it is read at each verdict row's thermal-root kappa, from the tables (the column value at
    // kappa, over A_th at kappa), with the linear crossing to the next column printed beside it.
    for &(a, ref r) in roots.iter().filter(|(a, _)| A_VERDICT.contains(a)) {
        let Some(r) = r else { continue };
        let ra: Vec<f64> = (0..tab.cols.len()).map(|j| a_kappa(&tab.lnk, &tab.a0[j], r.kappa) / a_kappa(&tab.lnk, &tab.ath, r.kappa)).collect();
        let last = (0..ra.len()).rev().find(|&j| ra[j] >= Z90);
        let line = match last {
            None => "none (R_A < 0.9 in every column)".to_string(),
            Some(j) if j + 1 == ra.len() => format!(">= {} (the table's last column)", tab.cols[j]),
            Some(j) => {
                let t = (ra[j] - Z90) / (ra[j] - ra[j + 1]);
                format!("column {} (R_A {:.4}); linear crossing at z0 = {:.4}", tab.cols[j], ra[j], tab.cols[j] + t * (tab.cols[j + 1] - tab.cols[j]))
            }
        };
        println!("  a = {} (kappa {:.5e}): z90 = {}", a, r.kappa, line);
        println!("    R_A by column: {}", (0..ra.len()).map(|j| format!("{}:{:.4}", tab.cols[j], ra[j])).collect::<Vec<_>>().join(" "));
    }

    // ---- FH4 (arm N) ----
    println!("\n=== FH4 K = {}: what a non-thermal source must supply (read only where FH1 is B2, B2c or B3, never on NOT READ)", k);
    for &(a, read) in fh4_rows.iter() {
        if !read {
            println!("  a = {}: not read (FH1 is B1 or NOT READ)", a);
            continue;
        }
        match roots.iter().find(|(aa, _)| *aa == a) {
            Some((_, Some(r))) => fh4_row(tab, th, r, a, c),
            _ => println!("  a = {}: no thermal root on this ladder: FH4 has no point", a),
        }
    }
}

/// FH2 at one cell: `R_A = A_0(late)/A_th`, `R_0` by the trapezoid from i_s (and the Sym walk at kappa = 0 as a cross-check), `tol`.
fn fh2_cell(k: f64, th: &Thermal, a: f64, kappa: f64, z0: f64) {
    let late = late_source(k, z0, Start::Abundance(0.0), Plant::None);
    let rl = rich(nets_at(&rungs_for(&late.s, late.z_s, false, Plant::None), kappa).0);
    let rt = rich(nets_at(&th.rungs, kappa).0);
    let tr_th = limits(&th.src, P).0;
    let tr_late = trap_from(&late.s, late.i_s);
    let r0 = tr_late / tr_th;
    let r0x = walk(&late.s, P, &[0.0], &edges_tau(128.0, late.z_s, Z1), Order::Sym, true, true)[0] / tr_th;
    let (e_r0, self_err, _) = tr0_disagreement(k, late.z_s, tr_late);
    let ra = rl.a / rt.a;
    let tol = rl.err + rt.err + e_r0;
    println!(
        "  a = {}: z_s = {:.6}, kappa = {}: A_late = {:+.6e} (e {:.3e}; {}), A_th = {:+.6e} (e {:.3e}; {}); R_A = {:+.6}; R_0 = {:.6} (Sym walk at kappa 0: {:.6}); e(R_0) = {:.3e} (RK4 1e5 vs 2e5 {:.1e}); tol = {:.4e}; R_A/R_0 - 1 = {:+.4e}",
        a, late.z_s, kappa, rl.a, rl.err, g6_str(&rl), rt.a, rt.err, g6_str(&rt), ra, r0, r0x, e_r0, self_err, tol, ra / r0 - 1.0
    );
    if !g6_ok(&rl) || !g6_ok(&rt) || !(tol <= TOL_CAP) {
        branch_line(&format!("NOT READ (G6 at A_late: {}, at A_th: {}; tol {:.3e} vs cap 2.3 %)", g6_ok(&rl), g6_ok(&rt), tol));
    } else if (ra / r0 - 1.0).abs() <= tol {
        branch_line("HOLDS");
    } else {
        let flip = ra * r0 < 0.0;
        branch_line(&format!("DEPARTS, {} (R_A/R_0 - 1 = {:+.4e}){}", if ra / r0 > 1.0 { "above" } else { "below" }, ra / r0 - 1.0, if flip { "; a SIGN FLIP: R_A has the opposite sign to R_0" } else { "" }));
    }
}

/// FH3 at K = 55.2422 / 64.2, at each verdict row's thermal-root kappa, every column with z0 <= 5.5.
fn fh3(tab: &Table, th: &Thermal, roots: &[(f64, Option<Root>)]) {
    let k = tab.k;
    let kaps: Vec<(f64, f64)> = roots.iter().filter(|(a, _)| A_VERDICT.contains(a)).filter_map(|(a, r)| r.as_ref().map(|r| (*a, r.kappa))).collect();
    if kaps.is_empty() {
        println!("  no thermal root on this ladder: FH3 has no kappa");
        return;
    }
    let tr_th = limits(&th.src, P).0;
    let rts: Vec<Rich> = kaps.iter().map(|&(_, q)| rich(nets_at(&th.rungs, q).0)).collect();
    // per kappa: first failing column, NOT READ columns
    let mut first_fail: Vec<Option<f64>> = vec![None; kaps.len()];
    let mut nr: Vec<Vec<f64>> = vec![Vec::new(); kaps.len()];
    for &z0 in tab.cols.iter().filter(|&&z| z <= FH3_Z0_MAX) {
        let late = late_source(k, z0, Start::Abundance(0.0), Plant::None);
        let rungs = rungs_for(&late.s, late.z_s, false, Plant::None);
        let tr_late = trap_from(&late.s, late.i_s);
        let r0 = tr_late / tr_th;
        let (e_r0, self_err, _) = tr0_disagreement(k, late.z_s, tr_late);
        for (ix, &(a, q)) in kaps.iter().enumerate() {
            let rl = rich(nets_at(&rungs, q).0);
            let rt = &rts[ix];
            let ra = rl.a / rt.a;
            let tol = rl.err + rt.err + e_r0;
            // AMBIGUOUS: FH3 takes "tol as in FH2", whose cap marks a cell NOT READ; such a column is named and skipped, and FH3 at
            // that kappa is FAILS at its first failing read column, else NOT READ if any column is NOT READ, else HOLDS.
            let state = if !g6_ok(&rl) || !g6_ok(rt) || !(tol <= TOL_CAP) {
                nr[ix].push(z0);
                "NOT READ"
            } else if (ra / r0 - 1.0).abs() <= tol {
                "holds"
            } else {
                if first_fail[ix].is_none() {
                    first_fail[ix] = Some(z0);
                }
                "FAILS"
            };
            println!(
                "  a = {} (kappa {:.5e}), z0 = {} (z_s {:.5}): R_A = {:+.6}, R_0 = {:.6}, R_A/R_0 - 1 = {:+.3e}; tol = {:.3e} (e(A_late) {:.2e}, e(A_th) {:.2e}, e(R_0) {:.2e}, RK4 self {:.1e}); {}; {}",
                a, q, z0, late.z_s, ra, r0, ra / r0 - 1.0, tol, rl.err, rt.err, e_r0, self_err, g6_str(&rl), state
            );
        }
    }
    for (ix, &(a, q)) in kaps.iter().enumerate() {
        let v = match (first_fail[ix], nr[ix].is_empty()) {
            (Some(z), _) => format!("FAILS, first failing column z0 = {}", z),
            (None, false) => format!("NOT READ: columns {:?}", nr[ix]),
            (None, true) => "HOLDS".to_string(),
        };
        println!("  FH3 K = {}, a = {} (kappa {:.5e}): {}", k, a, q, v);
    }
}

/// FH4 at the record's thermal root of one row (heavy mass held, z0 = M/T_max).
fn fh4_row(tab: &Table, th: &Thermal, root: &Root, a: f64, c: &Consts) {
    let k = tab.k;
    let s = 1.0f64;
    if root.z0 >= Z1 {
        println!("  a = {}: z0 = {:.3} beyond the grid: FH4 has no point", a, root.z0);
        return;
    }
    let l0 = late_source(k, root.z0, Start::Abundance(0.0), Plant::None);
    let l1 = late_source(k, root.z0, Start::Abundance(1.0), Plant::None);
    let r0 = rich(nets_at(&rungs_for(&l0.s, l0.z_s, false, Plant::None), root.kappa).0);
    let r1 = rich(nets_at(&rungs_for(&l1.s, l1.z_s, false, Plant::None), root.kappa).0);
    let rt = rich(nets_at(&th.rungs, root.kappa).0);
    let a0 = r0.a;
    let a1 = r1.a - r0.a;
    println!(
        "  a = {}: thermal root n' {:.5e}, M {:.4e} GeV, z0 {:.4} (z_s {:.5}), kappa {:.5e}: A_th {:+.6e} ({}), A_0 {:+.6e} ({}), A(1) {:+.6e} ({}), A_1 = A(1) - A(0) = {:+.6e}",
        a, root.np, root.m, root.z0, l0.z_s, root.kappa, rt.a, g6_str(&rt), a0, g6_str(&r0), r1.a, g6_str(&r1), a1
    );
    if !g6_ok(&rt) || !g6_ok(&r0) || !g6_ok(&r1) {
        branch_line("NOT READ (G6 fails at an FH4 cell, named above)");
        return;
    }
    if s * a1 <= 0.0 {
        branch_line("N3, cannot be rescued by injected heavy states (s A_1 <= 0)");
    } else {
        let n_req = (REACH * s * rt.a - s * a0) / (s * a1);
        let lr = late_source(k, root.z0, Start::Abundance(n_req), Plant::None);
        let mut f_peak = f64::MIN;
        let mut z_peak = f64::NAN;
        for i in lr.i_s..NZ {
            let zz = lr.s.z[i];
            let f = F_COEF * zz * (lr.x[i] + n_eq(zz));
            if f > f_peak {
                f_peak = f;
                z_peak = zz;
            }
        }
        let f_inj = F_COEF * lr.z_s * n_req;
        println!(
            "    N_req = {:.5} (units of N_eq(0), heavy neutrino plus sneutrino); f_peak = {:.4e} at z = {:.3}; f at injection = {:.4e}; (at boson number for the sneutrino: f_peak x {:.4} = {:.4e}); cap 0.030",
            n_req, f_peak, z_peak, f_inj, F_COEF_BOSON / F_COEF, f_peak * F_COEF_BOSON / F_COEF
        );
        if f_peak <= F_CAP {
            branch_line("N1, runs with a stated source (decays and inverse decays only; Delta L = 2 washout omitted)");
        } else {
            branch_line("N2, needs a source outside the model's regime (f_peak > 0.030)");
        }
    }
    // N_min along the fixed-point curve: N(n') = (0.9977 n'/(a d/eta) - s A_0)/(s A_1), where s A_1 > 0 (tables).
    let inp = primary(a, s, T_MAX);
    let nfun = |np: f64| -> f64 {
        let (kap, z0) = (inp.kappa(np), inp.z0(np));
        let a1v = a_interp(tab, 1, kap, z0, 0);
        if s * a1v <= 0.0 {
            return f64::INFINITY;
        }
        (REACH * np / (a * D_CONV / ETA_OBS) - s * a_interp(tab, 0, kap, z0, 0)) / (s * a1v)
    };
    let g = geomspace(NP_LO, NP_HI, NP_SCAN);
    let ns: Vec<f64> = g.iter().map(|&n| nfun(n)).collect();
    let mut ib = 0usize;
    for j in 1..ns.len() {
        if ns[j] < ns[ib] {
            ib = j;
        }
    }
    if !ns[ib].is_finite() {
        println!("    N_min: s A_1 <= 0 along the whole curve");
        return;
    }
    let neg = |t: f64| -> f64 { -nfun(t.exp()) };
    let (t, v) = golden_max(&neg, g[ib.saturating_sub(1)].ln(), g[(ib + 1).min(g.len() - 1)].ln());
    let (np, nmin) = if -v <= ns[ib] { (t.exp(), -v) } else { (g[ib], ns[ib]) };
    let (kap, z0) = (inp.kappa(np), inp.z0(np));
    let at_edge = z0 <= tab.cols[0] || z0 >= tab.cols[tab.cols.len() - 1] || kap < tab.kap[0] || kap > tab.kap[tab.kap.len() - 1];
    let direct = if z0 < Z1 {
        let d0 = late_source(k, z0, Start::Abundance(0.0), Plant::None);
        let d1 = late_source(k, z0, Start::Abundance(1.0), Plant::None);
        let x0 = rich(nets_at(&rungs_for(&d0.s, d0.z_s, false, Plant::None), kap).0);
        let x1 = rich(nets_at(&rungs_for(&d1.s, d1.z_s, false, Plant::None), kap).0);
        let nd = (REACH * np / (a * D_CONV / ETA_OBS) - s * x0.a) / (s * (x1.a - x0.a));
        format!("direct re-run N = {:.5} (dev {:.2e}; A(0) {}; A(1) {})", nd, (nd / nmin - 1.0).abs(), g6_str(&x0), g6_str(&x1))
    } else {
        "no direct cell (z0 beyond the grid)".to_string()
    };
    println!(
        "    N_min = {:.5} at n' {:.5e}, M {:.4e} GeV, z0 {:.4}, kappa {:.5e}, r {:.5}{}; {}",
        nmin, np, mass_gev(np), z0, kap, horizon_ratio(c, np), if at_edge { " (AT A TABLE EDGE)" } else { "" }, direct
    );
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut out = PathBuf::from("../conformance/omega/first_heat1/");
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
            "--amend1" => {
                AMEND1.store(true, std::sync::atomic::Ordering::Relaxed);
            }
            "--plant" => {
                i += 1;
                match args.get(i).and_then(|s| Plant::parse(s)) {
                    Some(p) => plant = p,
                    None => {
                        eprintln!("--plant needs one of: g1a-midpoint g1b-decays g1c-join g2-prebath g3-last-sv g4-twice g4-limits g5-sv g6-ladder g7-shift");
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
        Some("plants") => cmd_plants(&out, &fp),
        Some("tables") => cmd_tables(&out, pos.get(1), &fp),
        Some("read") => cmd_read(&out, plant, &fp),
        _ => {
            eprintln!("usage: first_heat (gates [--plant NAME] | plants | tables K | read [--plant g7-shift] [--amend1]) [--out DIR]");
            2
        }
    };
    exit(code);
}

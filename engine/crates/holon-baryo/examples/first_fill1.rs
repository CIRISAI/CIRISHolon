//! FIRST-FILL-1 (campaign 119): the heaviest state filled from empty by the walk's Yukawa rate, in a bath held thermal from the
//! first frame. Stake `conformance/omega/FIRST_FILL1_STAKE.md` (frozen at `be5e791f`); builder bound into frozen crate 4 by
//! `engine/kernel/SPEC_S1X_AMEND8_A3.md`. The items between the two span markers are copied verbatim into crate 4's `x_fill1.rs`.
//!
//! `fill_on` is `first_heat2_a2.rs`'s `late_on` line for line, with the added rate `dx` (the stake's `D_X`) put into the
//! integrator's `dm` where `zm <= z_y`, row 12's rate in place of the record's `D` there, row S's source, the forcing switch for
//! G-INT and the plant P-INT-EULER. With `Rate::record()` it is `late_on` in every bit. The closed forms are the stake's section 2.
//!
//! As a program: `first_fill1 <K> <M> <a> <z_first>` prints the closed forms, one `name value` line each (the live crate's copy;
//! the gates read crate 4's through `wframes ffarith`). std only, single-threaded, deterministic.
use holon_baryo::bessel_k_scaled;
use holon_baryo::n_eq;
use holon_baryo::walk::Source;
use std::f64::consts::PI;
// ---- span 1 begins ----
/// The heavy state's start at `z_s`: filled (`x0 = 0`), an abundance `N_i` (`x0 = N_i - N_eq(z_s)`; `N_i = 0` is empty), a given
/// `x0` (G-INT), or twice equilibrium (`x0 = +N_eq(z_s)`, plant P-A2-FILL).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum FStart {
    Filled,
    Abundance(f64),
    X0(f64),
    TwiceEq,
}

/// The rate table's added terms: `dx` the added rate `D_X` per unit `z`, acting where `zm <= z_y`; `d12` row 12's rate in place
/// of the record's `D` there; `src` row S (the added rate also in each sector's source); `force` the forcing `(1/2) z^2 K1`;
/// `euler` plant P-INT-EULER.
#[derive(Clone, Copy, Debug)]
pub struct Rate {
    pub dx: f64,
    pub z_y: f64,
    pub d12: Option<f64>,
    pub src: bool,
    pub force: bool,
    pub euler: bool,
}

impl Rate {
    /// The record's equation: no added rate.
    pub fn record() -> Rate {
        Rate { dx: 0.0, z_y: 1.0, d12: None, src: false, force: true, euler: false }
    }
}

/// The builder's output: the source, the heavy state's `x = N_N - N_eq` on the grid (zero below `i_s`), the start.
pub struct Fill {
    pub s: Source,
    pub x: Vec<f64>,
    pub i_s: usize,
    pub z_s: f64,
}

/// The first grid point with `z >= z0`.
fn start_index_f(z: &[f64], z0: f64) -> usize {
    z.partition_point(|&v| v < z0)
}

/// `late_on` with the added rate (stake section 2).
pub fn fill_on(z: Vec<f64>, k: f64, z0: f64, start: FStart, r: Rate) -> Fill {
    let n = z.len();
    let i_s = start_index_f(&z, z0);
    assert!(i_s < n - 1, "start z0 = {} lies beyond the grid", z0);
    let z_s = z[i_s];
    let k1: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut w = vec![0.0; n];
    for i in i_s..n {
        w[i] = 0.25 * k * z[i].powi(3) * k1[i] * (-z[i]).exp();
    }
    let x0 = match start {
        FStart::Filled => 0.0,
        FStart::Abundance(v) => v - n_eq(z_s),
        FStart::X0(v) => v,
        FStart::TwiceEq => n_eq(z_s),
    };
    let mut x = vec![0.0; n];
    x[i_s] = x0;
    for i in i_s..n - 1 {
        let zm = (z[i + 1] * z[i]).sqrt();
        let h = z[i + 1] - z[i];
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let mut dm = match r.d12 {
            Some(v) if zm <= r.z_y => v,
            _ => k * zm * k1m / k2m,
        };
        if r.dx != 0.0 && zm <= r.z_y {
            dm = dm + r.dx;
        }
        let fm = if r.force { 0.5 * zm * zm * k1m * (-zm).exp() } else { 0.0 };
        if r.euler {
            x[i + 1] = x[i] * (1.0 - dm * h) + fm * h;
        } else {
            let e = (-dm * h).exp();
            x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
        }
    }
    let mut g = vec![0.0; n];
    for i in i_s..n {
        let d = k * z[i] * k1[i] / k2[i];
        g[i] = if r.src && r.dx != 0.0 && z[i] <= r.z_y { (d + r.dx) * x[i] } else { d * x[i] };
    }
    let mut wc = vec![0.0; n];
    for i in i_s + 1..n {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Fill { s: Source { z, g, w, wc }, x, i_s, z_s }
}

/// `g*` above the partners and the record's `h = 1.66 sqrt(g*)` (FRAME-JOIN-1 R1; `frame.rs` `HUBBLE_COEFF`).
const G_STAR_F: f64 = 228.75;
/// `M_Pl` in GeV (FRAME-JOIN-1).
const M_PL_F: f64 = 1.220890e19;
/// `zeta(3)`.
const ZETA3_F: f64 = 1.2020569031595942;
/// The unified coupling held flat (`RUNNING1_RESULTS.md` line 17) and `h_t^2 = y_H^2 = 1/3` (`THIRD_JOIN1_STAKE.md` line 58).
const ALPHA_U_INV_F: f64 = 25.179;
/// Besak and Bödeker, arXiv:1202.1288v2, Eqs. (30), (31), and Table 2's last entry (`m_H = 125` GeV, `T = 6.71e9` GeV).
const C_Q_F: f64 = 2.52;
const C_V_F: f64 = 3.17;
const GAMMA_12_TABLE_F: f64 = 5.0e-4;

fn hh_f() -> f64 {
    1.66 * G_STAR_F.sqrt()
}

/// The heavy state's Yukawa squared from the record's `K` at the width's `M`: `y^2 = 4 pi h K M / M_Pl`.
pub fn y2_of(k: f64, m: f64) -> f64 {
    4.0 * PI * hh_f() * k * m / M_PL_F
}

/// Eq. (29) over `h^2 T^4` at the unified coupling held flat: `g^2 = 4 pi / 25.179`, `g'^2 = (3/5) g^2`, `h_t^2 = 1/3`.
pub fn eq29() -> f64 {
    let g2 = 4.0 * PI / ALPHA_U_INV_F;
    let gp2 = 0.6 * g2;
    let s = 3.0 * g2 + gp2;
    ((1.0 / 3.0) * C_Q_F + s * ((1.0 / s).ln() + C_V_F)) / (1536.0 * PI)
}

/// The heavy state's equilibrium number density over `T^3`, two helicities, Fermi-Dirac: `3 zeta(3) / (2 pi^2)`.
pub fn n_eq_fd() -> f64 {
    3.0 * ZETA3_F / (2.0 * PI * PI)
}

/// `gamma_Y`, the rate per heavy state over `T`.
pub fn gamma_y(y2: f64) -> f64 {
    eq29() * y2 / n_eq_fd()
}

/// Row 12's rate per heavy state over `T`: Table 2's `5.0e-4` in place of the record's `D`.
pub fn gamma_12(y2: f64) -> f64 {
    GAMMA_12_TABLE_F * y2 / n_eq_fd()
}

/// `G = gamma sqrt(2a/h)`, the rate against the expansion at the first frame.
pub fn g_of(gamma: f64, a: f64) -> f64 {
    gamma * (2.0 * a / hh_f()).sqrt()
}

/// The record's decay rate `D(z) = K z K1/K2`.
pub fn d_rec(k: f64, z: f64) -> f64 {
    k * z * bessel_k_scaled(1, z) / bessel_k_scaled(2, z)
}

/// The gauge class's `G` at the unified coupling, `alpha_U^2 sqrt(2a/h)` (stake section 8, printed).
pub fn g_gauge(a: f64) -> f64 {
    (1.0 / ALPHA_U_INV_F) * (1.0 / ALPHA_U_INV_F) * (2.0 * a / hh_f()).sqrt()
}

/// `g_U = sqrt(4 pi / 25.179)`, the beside row's `z_Y`.
pub fn g_u() -> f64 {
    (4.0 * PI / ALPHA_U_INV_F).sqrt()
}
// ---- span 1 ends ----

fn main() {
    let a: Vec<f64> = std::env::args().skip(1).map(|x| x.parse().unwrap()).collect();
    if a.len() != 4 {
        eprintln!("usage: first_fill1 <K> <M> <a> <z_first>");
        std::process::exit(2);
    }
    let (k, m, aw, zf) = (a[0], a[1], a[2], a[3]);
    let y2 = y2_of(k, m);
    let gy = g_of(gamma_y(y2), aw);
    let g12 = g_of(gamma_12(y2), aw);
    for (n, v) in [("y2", y2), ("eq29", eq29()), ("n_eq_fd", n_eq_fd()), ("gamma_y", gamma_y(y2)), ("G_Y", gy), ("D_Y", gy / zf), ("gamma_12", gamma_12(y2)), ("G_12", g12), ("G_gauge", g_gauge(aw)), ("g_U", g_u())] {
        println!("{} {:.16e}", n, v);
    }
    let _ = fill_on(vec![0.01, 0.02, 0.03], k, 0.01, FStart::Filled, Rate::record());
}

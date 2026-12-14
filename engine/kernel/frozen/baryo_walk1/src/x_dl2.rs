//! SPEC_S1X amendment 8, amendment 4: the bound spans of dl2_wash1.rs (DIGESTS); every item is pub, so no wrappers are needed.
use holon_baryo::bessel_k_scaled;
use holon_baryo::walk::{geomspace, source, tick_data, Source, NZ, Z0, Z1};
use std::f64::consts::PI;
/// The record's light masses (eV, `FRAME_JOIN1_STAKE.md` R2), `m-bar^2` (`NOTES.md` line 134), the record's `g*`.
pub const M1_D: f64 = 2.24e-3;
pub const M2_D: f64 = 8.94e-3;
pub const M3_D: f64 = 50.18e-3;
pub const MBAR2_D: f64 = 2.603e-3;
pub const G_STAR_D: f64 = 228.75;
/// The tail's end, `Z_T = 60 x 2^15`.
pub const Z_T_D: f64 = 1966080.0;

/// A width: `(a, K, M, kappa)` (the stake's table of cells).
#[derive(Clone, Copy, Debug)]
pub struct Width {
    pub a: f64,
    pub k: f64,
    pub m: f64,
    pub kappa: f64,
}

/// The rows: the two primary rows (`perp` along `l2`, along `l3`), BCST's case-(a) limit, the single-flavour form, and every term off.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Row {
    O2,
    O3,
    R1,
    F1,
    Off,
}

/// The lines: the three switch-ons on `perp`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Line {
    LzB,
    L1,
    L3,
}

/// The variants: the primary (`F_susy = 2`, `sqrt(106.75 / g*)`, `z_on,1 = z_B`), and those printed beside.
#[derive(Clone, Copy, Debug)]
pub struct Var {
    pub f_susy: f64,
    pub g_ref: f64,
    pub zon1_is_one: bool,
    /// G-PATH (a): no term on `p`.
    pub p_off: bool,
    /// G-PATH (b): the light mass squared on `p` in place of `m1^2`.
    pub pm2: Option<f64>,
}

impl Var {
    pub fn primary() -> Var {
        Var { f_susy: 2.0, g_ref: 106.75, zon1_is_one: false, p_off: false, pm2: None }
    }
    /// A variant by name: `P` (primary), `F3`, `F1`, `G108` (`108.75`), `Z1` (`z_on,1 = 1`), `PA` (G-PATH a), `PB` (G-PATH b), `TINY` (P-OFF-ON: the terms at `2^-30`).
    pub fn named(s: &str) -> Var {
        let mut v = Var::primary();
        match s {
            "P" => {}
            "F3" => v.f_susy = 3.0,
            "F1" => v.f_susy = 1.0,
            "G108" => v.g_ref = 108.75,
            "Z1" => v.zon1_is_one = true,
            "PA" => v.p_off = true,
            "PB" => v.pm2 = Some(M3_D * M3_D),
            "TINY" => v.f_susy = 2.0 * (1.0 / 1073741824.0),
            x => panic!("unknown variant {}", x),
        }
        v
    }
}

/// A width by name: the cell's own length (its row's bits from `cell_row.json`), the same at `K = 2.864` (amendment 1), `a = 1`,
/// `a = 3.53`.
pub fn width_named(name: &str) -> Width {
    match name {
        "cell" => Width { a: 1.1100728148769303, k: 2.8641865924810377, m: f64::from_bits(0x434e5615859f54cc), kappa: f64::from_bits(0x3fa427a78328cf98) },
        "cell2864" => Width { a: 1.1100728148769303, k: 2.864, m: f64::from_bits(0x434e5615859f54cc), kappa: f64::from_bits(0x3fa427a78328cf98) },
        "a1" => Width { a: 1.0, k: 2.864, m: 1.8767e16, kappa: 0.03582 },
        "a353" => Width { a: 3.53, k: 2.864, m: 6.4268e15, kappa: 0.1046 },
        w => panic!("unknown width {}", w),
    }
}

/// A row by name.
pub fn row_named(s: &str) -> Row {
    match s {
        "O2" => Row::O2,
        "O3" => Row::O3,
        "R1" => Row::R1,
        "F1" => Row::F1,
        "Off" => Row::Off,
        x => panic!("unknown row {}", x),
    }
}

/// A line by name.
pub fn line_named(s: &str) -> Line {
    match s {
        "LzB" => Line::LzB,
        "L1" => Line::L1,
        "L3" => Line::L3,
        x => panic!("unknown line {}", x),
    }
}

/// The record's washout form `W(z; K) = (K/4) z^3 K1(z)`, in `walk.rs`'s operation order.
pub fn w_rec(k: f64, z: f64) -> f64 {
    0.25 * k * z.powi(3) * bessel_k_scaled(1, z) * (-z).exp()
}

/// BDP Eq. (59)'s root by bisection on `(1, 60)`: `(K/4) z^3 exp(-z) (1 + sqrt(pi z / 2)) = z - 1`.
pub fn z_b(k: f64) -> f64 {
    let f = |z: f64| 0.25 * k * z * z * z * (-z).exp() * (1.0 + (PI * z / 2.0).sqrt()) - (z - 1.0);
    let (mut lo, mut hi) = (1.0 + 1e-9, 60.0);
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if f(mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// `omega_f = 0.186 sqrt(g_ref / g*) (v / v_u)^4 F_susy`, tan beta `50`.
pub fn omega_f(v: Var) -> f64 {
    0.186 * (v.g_ref / G_STAR_D).sqrt() * ((2501.0 / 2500.0) * (2501.0 / 2500.0)) * v.f_susy
}

/// `c = omega_f (M / 1e10 GeV) (m / eV)^2`.
pub fn c_of(v: Var, m_heavy: f64, m2: f64) -> f64 {
    omega_f(v) * (m_heavy / 1e10) * m2
}

/// The mass of `perp`'s light state and its `m_j / m1` for a row (zero for rows without one).
pub fn perp_mass(row: Row) -> (f64, f64) {
    match row {
        Row::O2 => (M2_D, M2_D / M1_D),
        Row::O3 => (M3_D, M3_D / M1_D),
        _ => (0.0, 0.0),
    }
}

/// The switch-ons `(z_on,1, z_on,j)` of a row on a line at a width.
pub fn switch_ons(w: Width, row: Row, line: Line, v: Var) -> (f64, f64) {
    let zb = z_b(w.k);
    let zon1 = if v.zon1_is_one { 1.0 } else { zb };
    let (_, r) = perp_mass(row);
    let zonj = match line {
        Line::LzB => zb,
        Line::L1 => r,
        Line::L3 => 3.0 * r,
    };
    (zon1, if row == Row::F1 { zb } else { zonj })
}

/// The two washout rates `(r_p, r_perp)` at `z`, the added terms times `s` (`s = 1`, or `2^k` for G-ODE); `rec` keeps the record's
/// `W` on `p` (the window), which the tail drops.
pub fn rates(w: Width, row: Row, line: Line, v: Var, z: f64, s: f64, rec: bool) -> (f64, f64) {
    let (zon1, zonj) = switch_ons(w, row, line, v);
    rates_on(w, row, v, z, s, rec, zon1, zonj)
}

/// `rates` with the switch-ons given (the tail computes them once).
pub fn rates_on(w: Width, row: Row, v: Var, z: f64, s: f64, rec: bool, zon1: f64, zonj: f64) -> (f64, f64) {
    let wp = if rec { w_rec(w.k, z) } else { 0.0 };
    if row == Row::Off {
        return (wp, 0.0);
    }
    if row == Row::F1 {
        let d = if z >= zon1 { s * (c_of(v, w.m, MBAR2_D) / (z * z)) } else { 0.0 };
        return (wp + d, d);
    }
    let d1 = if z >= zon1 && !v.p_off { s * (c_of(v, w.m, v.pm2.unwrap_or(M1_D * M1_D)) / (z * z)) } else { 0.0 };
    if row == Row::R1 {
        return (wp + d1, 0.0);
    }
    let (mj, r) = perp_mass(row);
    let kj = w.k * r;
    let zj = z / r;
    let on = if zj > 745.5 { 0.0 } else { (1.0 / r) * w_rec(kj, zj) };
    let dj = if z >= zonj { c_of(v, w.m, mj * mj) / (z * z) } else { 0.0 };
    (wp + d1, s * (on + dj))
}

/// The record's trapezoid, `walk.rs`'s `cumtrapz` verbatim.
pub fn cumtrapz_d(f: &[f64], x: &[f64]) -> Vec<f64> {
    let mut c = vec![0.0; x.len()];
    for i in 1..x.len() {
        c[i] = c[i - 1] + 0.5 * (f[i] + f[i - 1]) * (x[i] - x[i - 1]);
    }
    c
}

/// The record's thermal source at `Z0` (`walk::source(K)`), with `w_p` and `w_perp` on the record's grid: `(p's source, perp's)`.
/// With `Row::Off`, `p`'s source is `source(K)` itself.
pub fn dl_source(w: Width, row: Row, line: Line, v: Var) -> (Source, Source) {
    let s = source(w.k);
    let n = s.z.len();
    let mut wp = s.w.clone();
    let mut wq = vec![0.0; n];
    if row != Row::Off {
        let (zon1, zonj) = switch_ons(w, row, line, v);
        for i in 0..n {
            let (rp, rq) = rates_on(w, row, v, s.z[i], 1.0, false, zon1, zonj);
            if rp != 0.0 {
                wp[i] = wp[i] + rp;
            }
            wq[i] = rq;
        }
    }
    let wcp = if row == Row::Off { s.wc.clone() } else { cumtrapz_d(&wp, &s.z) };
    let wcq = cumtrapz_d(&wq, &s.z);
    let zeros = vec![0.0; n];
    (Source { z: s.z.clone(), g: s.g.clone(), w: wp, wc: wcp }, Source { z: s.z, g: zeros, w: wq, wc: wcq })
}

/// G-ODE's continuation on `[60, 120]`: no source, the tail's rates times `s`.
pub fn dl_ode_source(w: Width, row: Row, line: Line, v: Var, s: f64) -> (Source, Source) {
    let z = geomspace(60.0, 120.0, 2000);
    let n = z.len();
    let mut wp = vec![0.0; n];
    let mut wq = vec![0.0; n];
    let (zon1, zonj) = switch_ons(w, row, line, v);
    for i in 0..n {
        let (rp, rq) = rates_on(w, row, v, z[i], s, false, zon1, zonj);
        wp[i] = rp;
        wq[i] = rq;
    }
    let wcp = cumtrapz_d(&wp, &z);
    let wcq = cumtrapz_d(&wq, &z);
    let zeros = vec![0.0; n];
    (Source { z: z.clone(), g: zeros.clone(), w: wp, wc: wcp }, Source { z, g: zeros, w: wq, wc: wcq })
}

/// The frame tables `(om_p, sv, h, om_perp)` on `edges`.
pub fn dl_ticks(sp: &Source, sq: &Source, edges: &[f64]) -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
    let (om, sv, h) = tick_data(sp, edges);
    let (oq, _, _) = tick_data(sq, edges);
    (om, sv, h, oq)
}

/// The general path: one sector on the tables, the stake's EVOLVE and the record's read (kind 0), platform `exp`; `order` 2 is ER
/// (the lepton), 1 is RE (the antilepton); `perp` false is plant XD-P3. Returns the end state.
pub fn gen_sector(t: &(Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>), p: f64, kappa: f64, order: i32, read: bool, start: [f64; 3], perp: bool) -> [f64; 3] {
    let eq = 0.5;
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let vec3 = [s2, -s2, c2];
    let mut y = start;
    let m = t.2.len();
    for k in 0..m {
        let (om, sv, omq) = (t.0[k], t.1[k], t.3[k]);
        let travel = |y: &mut [f64; 3]| {
            y[0] = eq + (y[0] - eq) * (-om).exp() + sv;
            if perp {
                y[1] = y[1] + (y[1] - eq) * ((-omq).exp() - 1.0);
            }
            y[2] *= (-0.5 * om).exp();
            if perp {
                y[2] *= (-0.5 * omq).exp();
            }
        };
        if order != 1 {
            travel(&mut y);
        }
        if read {
            let e = (-kappa * t.2[k]).exp();
            let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
            let f = (e - 1.0) * c;
            for j in 0..3 {
                y[j] += f * vec3[j];
            }
        }
        if order == 1 {
            travel(&mut y);
        }
    }
    y
}

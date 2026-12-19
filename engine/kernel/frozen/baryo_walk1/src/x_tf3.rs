//! SPEC_S1X amendment 8, amendment 5: TF3-WALK-1's builder (`conformance/omega/TF3_WALK1_STAKE.md`). The three heavy states' sources,
//! their inverse decays, the full `Delta L = 2` rate with BDP's RIS subtraction and the running width, the frame tables of the pair
//! walk on `edges_tau`, the tail's tables, and the general path (platform `exp`).
use crate::x_dl2;
use holon_baryo::bessel_k_scaled;
use holon_baryo::two_sector::edges_tau;
use holon_baryo::walk::{geomspace, source, tick_data, Source, NZ, Z0, Z1};
use std::f64::consts::PI;
use std::cell::Cell;

thread_local! {
    /// The count of the thermal integral's nodes since the last reset (G-THERM's rounding floor).
    pub static NODES: Cell<usize> = Cell::new(0);
}

/// The light masses (eV), as DL2-WASH-1's.
pub const MJ: [f64; 3] = [x_dl2::M1_D, x_dl2::M2_D, x_dl2::M3_D];
/// `v_u^2 = 174^2 sin^2 beta`, tan beta 50 (`sin^2 beta = 2500 / 2501`, DL2-WASH-1's `(v / v_u)^4 = (2501/2500)^2`).
pub const VU2: f64 = 174.0 * 174.0 * (2500.0 / 2501.0);
/// The tail's end and the tables' end.
pub const Z_T3: f64 = 1966080.0;
pub const Z_C: f64 = 1440.0;
/// The thermal integral's upper end in `psi`.
pub const PSI_MAX: f64 = 70.0;

/// `r_j = m_j / m1`, in DL2-WASH-1's operation (`M2_D / M1_D`).
pub fn r_of(j: usize) -> f64 {
    if j == 0 {
        1.0
    } else {
        MJ[j] / x_dl2::M1_D
    }
}

/// The modes of the pair's tables.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Mode3 {
    /// the physical densities: `W = w + q_t`, `Q = q_s`, `g/2` a sector (the read)
    Phys,
    /// the two-copy travel: `W = w + q_s + q_t`, `Q = 0`, physical normalisation
    TwoCopy,
    /// every term off but `w_1`: the record's cell (`A_off`)
    Off,
}

/// A cell's specification.
#[derive(Clone, Copy, Debug)]
pub struct Cfg {
    pub mode: Mode3,
    pub k: f64,
    pub m: f64,
    pub f_susy: f64,
    pub const_width: bool,
    pub lighter: bool,
    pub q_on: bool,
    /// plant P-SRC: `1/r_j` dropped from `w_j`
    pub p_src: bool,
}

impl Cfg {
    pub fn primary(k: f64, m: f64) -> Cfg {
        Cfg { mode: Mode3::Phys, k, m, f_susy: 2.0, const_width: false, lighter: true, q_on: true, p_src: false }
    }
    /// By name: `P`, `F3`, `F1`, `CW` (constant width), `TC` (two-copy), `NL` (lighter sources off), `NQ` (q off), `OFF`, `PH0`
    /// (G-PHYS: the pair with `Q = 0`, lighter off), `PSRC`.
    pub fn named(s: &str, k: f64, m: f64) -> Cfg {
        let mut c = Cfg::primary(k, m);
        match s {
            "P" => {}
            "F3" => c.f_susy = 3.0,
            "F1" => c.f_susy = 1.0,
            "CW" => c.const_width = true,
            "TC" => c.mode = Mode3::TwoCopy,
            "NL" => c.lighter = false,
            "NQ" => c.q_on = false,
            "OFF" => c.mode = Mode3::Off,
            "PH0" => {
                c.mode = Mode3::TwoCopy;
                c.lighter = false;
            }
            "PSRC" => c.p_src = true,
            x => panic!("unknown variant {}", x),
        }
        c
    }
    /// `omega_f` at this cell's `F_susy` (DL2-WASH-1's `omega_f` with `g_ref = 106.75`).
    pub fn omega_f(&self) -> f64 {
        x_dl2::omega_f(x_dl2::Var { f_susy: self.f_susy, g_ref: 106.75, zon1_is_one: false, p_off: false, pm2: None })
    }
    /// `c_j`: `Delta W_j = c_j / z^2`.
    pub fn c_j(&self, j: usize) -> f64 {
        self.omega_f() * (self.m / 1e10) * (MJ[j] * MJ[j])
    }
    /// The width over the mass, `c_N = y^2 / (4 pi)`, `y^2 = m1 M / v_u^2` (GeV).
    pub fn c_n(&self) -> f64 {
        (x_dl2::M1_D * 1e-9) * self.m / VU2 / (4.0 * PI)
    }
}

// ---- the Bessel function K1 (and K0) in double precision: Temme's series below 2, Steed's continued fraction above (NR bessik, nu = 1) ----
/// `(K0(x), K1(x))` for `x > 0`.
pub fn k01(x: f64) -> (f64, f64) {
    const EPS: f64 = 1e-17;
    const EULER: f64 = 0.577_215_664_901_532_9;
    if x < 2.0 {
        let x2 = 0.5 * x;
        let d = -(x2.ln());
        let mut ff = -EULER + d;
        let mut sum = ff;
        let mut p = 0.5;
        let mut q = 0.5;
        let mut c = 1.0;
        let dd = x2 * x2;
        let mut sum1 = p;
        let mut i = 1.0f64;
        loop {
            ff = (i * ff + p + q) / (i * i);
            c *= dd / i;
            p /= i;
            q /= i;
            let del = c * ff;
            sum += del;
            let del1 = c * (p - i * ff);
            sum1 += del1;
            if del.abs() < sum.abs() * EPS || i > 500.0 {
                break;
            }
            i += 1.0;
        }
        (sum, sum1 * (2.0 / x))
    } else {
        let mut b = 2.0 * (1.0 + x);
        let mut d = 1.0 / b;
        let mut delh = d;
        let mut h = d;
        let mut q1 = 0.0;
        let mut q2 = 1.0;
        let a1 = 0.25;
        let mut q = a1;
        let mut c = a1;
        let mut a = -a1;
        let mut s = 1.0 + q * delh;
        let mut i = 2.0f64;
        loop {
            a -= 2.0 * (i - 1.0);
            c = -a * c / i;
            let qnew = (q1 - b * q2) / a;
            q1 = q2;
            q2 = qnew;
            q += c * qnew;
            b += 2.0;
            d = 1.0 / (b + a * d);
            delh = (b * d - 1.0) * delh;
            h += delh;
            let dels = q * delh;
            s += dels;
            if (dels / s).abs() < EPS || i > 5000.0 {
                break;
            }
            i += 1.0;
        }
        h *= a1;
        let k0 = (PI / (2.0 * x)).sqrt() * (-x).exp() / s;
        let k1 = k0 * (x + 0.5 - h) / x;
        (k0, k1)
    }
}

/// Gauss-Legendre nodes and weights on `[-1, 1]`, `n` points (Newton on `P_n`).
pub fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut pp;
        loop {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 0..n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2.0 * j as f64 + 1.0) * z * p2 - j as f64 * p3) / (j as f64 + 1.0);
            }
            pp = n as f64 * (z * p1 - p2) / (z * z - 1.0);
            let z1 = z;
            z = z1 - p1 / pp;
            if (z - z1).abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        w[i] = 2.0 / ((1.0 - z * z) * pp * pp);
        w[n - 1 - i] = w[i];
    }
    (x, w)
}

/// `P = x - (1 + x) ln(1 + x)`, `Q = x - ln(1 + x)`, by series below `0.05`.
pub fn pq(x: f64) -> (f64, f64) {
    if x < 0.05 {
        let mut p = 0.0;
        let mut q = 0.0;
        let mut xn = x * x;
        for n in 2..=16 {
            let sg = if n % 2 == 0 { 1.0 } else { -1.0 };
            let nf = n as f64;
            p -= sg * xn / (nf * (nf - 1.0));
            q += sg * xn / nf;
            xn *= x;
        }
        (p, q)
    } else {
        let l = x.ln_1p();
        (x - (1.0 + x) * l, x - l)
    }
}

/// The Breit-Wigner factor `B(x)`: running width `1/((x - 1)^2 + c^2 x^2)`, constant width `1/((x - 1)^2 + c^2)`.
pub fn bw(x: f64, c: f64, cw: bool) -> f64 {
    if cw {
        1.0 / ((x - 1.0) * (x - 1.0) + c * c)
    } else {
        1.0 / ((x - 1.0) * (x - 1.0) + c * c * x * x)
    }
}

/// `(G_s, G_t)` without the delta term: `S / (3 x^2)`, `T / (3 x^2)`; `t_half` false is plant P-AMP (`T` without its `1/2`).
pub fn g_st(x: f64, c: f64, cw: bool, t_half: bool) -> (f64, f64) {
    let b = bw(x, c, cw);
    let (p, q) = pq(x);
    let s = (x * x / 2.0) * b + (x - 1.0) * b * p + q;
    let t = if x < 0.05 {
        // x^2/(1+x) + x ln(1+x)/(x+2), no cancellation; the closed form is used everywhere
        x * x / (1.0 + x) + x * x.ln_1p() / (x + 2.0)
    } else {
        x * x / (1.0 + x) + x * x.ln_1p() / (x + 2.0)
    };
    let t = if t_half { t } else { 2.0 * t };
    (s / (3.0 * x * x), t / (3.0 * x * x))
}

/// The thermal factors `(F_s, F_t)` at `z_j`: `(1/16) Int psi^4 K1(psi) G(psi^2 / z_j^2) dpsi`, with BDP's subtraction `-(pi / c)
/// delta(x - 1)` on `S`; `ris` false is plant P-RIS; `fine` doubles every panel count (the halving check).
pub fn therm(zj: f64, c: f64, cw: bool, ris: bool, fine: bool, t_half: bool) -> (f64, f64) {
    let (gx, gw) = gauss_legendre(16);
    let wpan = if fine { 0.5 } else { 1.0 };
    let nth = if fine { 80 } else { 40 };
    // integrand in psi: (1/16) psi^4 K1(psi) G
    let f_psi = |psi: f64| -> (f64, f64) {
        NODES.with(|c| c.set(c.get() + 1));
        let (_, k1) = k01(psi);
        let x = (psi / zj) * (psi / zj);
        let (gs, gt) = g_st(x, c, cw, t_half);
        let wgt = psi * psi * psi * psi * k1 / 16.0;
        (wgt * gs, wgt * gt)
    };
    let mut fs = 0.0;
    let mut ft = 0.0;
    let panel = |a: f64, b: f64, fs: &mut f64, ft: &mut f64| {
        let (hm, hp) = (0.5 * (b - a), 0.5 * (b + a));
        for i in 0..16 {
            let (s, t) = f_psi(hp + hm * gx[i]);
            *fs += gw[i] * hm * s;
            *ft += gw[i] * hm * t;
        }
    };
    // smooth panels on [a, b]: geometric from a (> 0) until the width reaches wpan, then uniform
    let smooth = |a: f64, b: f64, fs: &mut f64, ft: &mut f64| {
        if b <= a {
            return;
        }
        let mut x0 = a;
        if a > 0.0 {
            while x0 < b && x0 < wpan {
                let x1 = (2.0 * x0).min(b).min(x0 + wpan);
                panel(x0, x1, fs, ft);
                x0 = x1;
            }
        }
        while x0 < b {
            let x1 = (x0 + wpan).min(b);
            panel(x0, x1, fs, ft);
            x0 = x1;
        }
    };
    let (plo, phi) = (0.7 * zj, 1.3 * zj);
    if plo >= PSI_MAX {
        smooth(0.0, PSI_MAX, &mut fs, &mut ft);
        return (fs, ft);
    }
    // below the window: geometric panels from the window down are not needed; uniform from 0
    smooth(0.0, plo, &mut fs, &mut ft);
    let top = phi.min(PSI_MAX);
    // the window in theta: x = x0 + (c / kn) tan(theta), B dx = dtheta / c
    let (x0, kn) = if cw { (1.0, 1.0) } else { (1.0 / (1.0 + c * c), 1.0 + c * c) };
    let xl = (plo / zj) * (plo / zj);
    let xh = (top / zj) * (top / zj);
    let tl = ((xl - x0) * kn / c).atan();
    let th = ((xh - x0) * kn / c).atan();
    let dth = (th - tl) / nth as f64;
    for p in 0..nth {
        let a = tl + p as f64 * dth;
        let (hm, hp) = (0.5 * dth, a + 0.5 * dth);
        for i in 0..16 {
            NODES.with(|c| c.set(c.get() + 1));
            let th_ = hp + hm * gx[i];
            let tn = th_.tan();
            let x = x0 + (c / kn) * tn;
            let dxdth = (c / kn) * (1.0 + tn * tn);
            let psi = zj * x.sqrt();
            let (_, k1) = k01(psi);
            let (gs, gt) = g_st(x, c, cw, t_half);
            // dpsi = zj / (2 sqrt x) dx
            let wgt = psi * psi * psi * psi * k1 / 16.0 * (zj / (2.0 * x.sqrt())) * dxdth;
            fs += gw[i] * hm * wgt * gs;
            ft += gw[i] * hm * wgt * gt;
        }
    }
    smooth(top, PSI_MAX, &mut fs, &mut ft);
    if ris && zj <= PSI_MAX {
        let (_, k1z) = k01(zj);
        fs -= PI * zj * zj * zj * zj * zj * k1z / (192.0 * c);
    }
    (fs, ft)
}

/// The series of `G_s`, `G_t` in `x` to order `n`: `(gs[k], gt[k])`, `G = Sum g_k x^k`.
pub fn series(c: f64, cw: bool, n: usize) -> (Vec<f64>, Vec<f64>) {
    let len = n + 3;
    let kn = 1.0 + c * c;
    // B = 1/(1 - 2x + kn x^2) (running) or 1/(kn - 2x + x^2) (constant)
    let mut b = vec![0.0; len];
    if cw {
        // B = (1/kn) / (1 - (2/kn) x + (1/kn) x^2)
        let (a1, a2) = (2.0 / kn, 1.0 / kn);
        b[0] = 1.0 / kn;
        if len > 1 {
            b[1] = a1 * b[0];
        }
        for i in 2..len {
            b[i] = a1 * b[i - 1] - a2 * b[i - 2];
        }
    } else {
        b[0] = 1.0;
        if len > 1 {
            b[1] = 2.0;
        }
        for i in 2..len {
            b[i] = 2.0 * b[i - 1] - kn * b[i - 2];
        }
    }
    let mut id = vec![0.0; len]; // 1/D = (x - 1) B
    for i in 0..len {
        id[i] = -b[i] + if i > 0 { b[i - 1] } else { 0.0 };
    }
    let mut p = vec![0.0; len];
    let mut q = vec![0.0; len];
    let mut l = vec![0.0; len]; // ln(1+x)
    for i in 1..len {
        let sg = if i % 2 == 1 { 1.0 } else { -1.0 };
        l[i] = sg / i as f64;
    }
    for i in 2..len {
        let sg = if i % 2 == 0 { 1.0 } else { -1.0 };
        p[i] = -sg / (i as f64 * (i as f64 - 1.0));
        q[i] = sg / i as f64;
    }
    let mut s = vec![0.0; len];
    for i in 2..len {
        s[i] += 0.5 * b[i - 2];
    }
    for i in 0..len {
        for j in 0..=i {
            s[i] += id[j] * p[i - j];
        }
        s[i] += q[i];
    }
    // T = x^2/(1+x) + x ln(1+x) / (2 + x); 1/(2+x) = (1/2) Sum (-x/2)^m
    let mut inv2 = vec![0.0; len];
    for i in 0..len {
        inv2[i] = 0.5 * (-0.5f64).powi(i as i32);
    }
    let mut t = vec![0.0; len];
    for i in 2..len {
        t[i] += if i % 2 == 0 { 1.0 } else { -1.0 };
    }
    for i in 1..len {
        // x * (l * inv2)[i - 1]
        let mut acc = 0.0;
        for j in 0..i {
            acc += l[j] * inv2[i - 1 - j];
        }
        t[i] += acc;
    }
    let gs = (0..=n).map(|k| s[k + 2] / 3.0).collect();
    let gt = (0..=n).map(|k| t[k + 2] / 3.0).collect();
    (gs, gt)
}

/// The moments `m_k = 2^(2k - 1) Gamma(3 + k) Gamma(2 + k)`.
pub fn moment(k: usize) -> f64 {
    let mut g3 = 1.0; // Gamma(3 + k) = (k + 2)!
    for i in 2..=(k + 2) {
        g3 *= i as f64;
    }
    let mut g2 = 1.0; // Gamma(2 + k) = (k + 1)!
    for i in 2..=(k + 1) {
        g2 *= i as f64;
    }
    2.0f64.powi(2 * k as i32 - 1) * g3 * g2
}

/// `(F_s, F_t)` by the series to order `kmax` at `z_j`.
pub fn f_series(gs: &[f64], gt: &[f64], zj: f64, kmax: usize) -> (f64, f64) {
    let u = 1.0 / (zj * zj);
    let mut fs = 0.0;
    let mut ft = 0.0;
    let mut un = 1.0;
    for k in 0..=kmax {
        let mk = moment(k);
        fs += gs[k] * mk * un;
        ft += gt[k] * mk * un;
        un *= u;
    }
    (fs, ft)
}

/// The source of state `j` on the record's grid in `z`: the record's integrator in `z_j = z / r_j`; `(g, w, x)` with `w` the inverse
/// decays `(1/r_j) W(z_j; K_j)`. At `j = 0` (`r = 1`) these are `walk::source(K)`'s `g` and `w` in every bit.
pub fn source_j(k: f64, j: usize, p_src: bool) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    let r = r_of(j);
    let kj = k * r;
    let z = geomspace(Z0, Z1, NZ);
    let zj: Vec<f64> = z.iter().map(|&v| v / r).collect();
    let k1: Vec<f64> = zj.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = zj.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut x = vec![0.0; NZ];
    for i in 0..NZ - 1 {
        let zm = (zj[i + 1] * zj[i]).sqrt();
        let h = zj[i + 1] - zj[i];
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let dm = kj * zm * k1m / k2m;
        let fm = 0.5 * zm * zm * k1m * (-zm).exp();
        let e = (-dm * h).exp();
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    }
    let inv = if p_src { 1.0 } else { 1.0 / r };
    let g: Vec<f64> = (0..NZ).map(|i| (1.0 / r) * (kj * zj[i] * k1[i] / k2[i] * x[i])).collect();
    let w: Vec<f64> = (0..NZ).map(|i| inv * x_dl2::w_rec(kj, zj[i])).collect();
    (g, w, x)
}

/// The record's integrator continued in `z` on the points `zz` (ascending, `zz[0]` the start) from `x0` at `zz[0]`, state `j`.
pub fn x_continue(k: f64, j: usize, zz: &[f64], x0: f64) -> Vec<f64> {
    let r = r_of(j);
    let kj = k * r;
    let mut x = vec![0.0; zz.len()];
    x[0] = x0;
    for i in 0..zz.len() - 1 {
        let (a, b) = (zz[i] / r, zz[i + 1] / r);
        let zm = (a * b).sqrt();
        let h = b - a;
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let dm = kj * zm * k1m / k2m;
        let fm = 0.5 * zm * zm * k1m * (-zm).exp();
        let e = (-dm * h).exp();
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    }
    x
}

/// `g_j(z)` from `x_j(z)`.
pub fn g_of(k: f64, j: usize, z: f64, x: f64) -> f64 {
    let r = r_of(j);
    let kj = k * r;
    let zj = z / r;
    (1.0 / r) * (kj * zj * bessel_k_scaled(1, zj) / bessel_k_scaled(2, zj) * x)
}

/// The cell's rates on the points `z`: per state `(w_j, q_s,j, q_t,j)`.
pub struct Rates {
    pub w: [Vec<f64>; 3],
    pub qs: [Vec<f64>; 3],
    pub qt: [Vec<f64>; 3],
}

/// The `Delta L = 2` rates at the points `z` (quadrature everywhere).
pub fn dl2_rates(c: &Cfg, z: &[f64], j: usize) -> (Vec<f64>, Vec<f64>) {
    let n = z.len();
    let (mut qs, mut qt) = (vec![0.0; n], vec![0.0; n]);
    if !c.q_on || c.mode == Mode3::Off {
        return (qs, qt);
    }
    let r = r_of(j);
    let cj = c.c_j(j);
    let cn = c.c_n();
    for i in 0..n {
        let (fs, ft) = therm(z[i] / r, cn, c.const_width, true, false, true);
        let dw = cj / (z[i] * z[i]);
        qs[i] = dw * fs;
        qt[i] = dw * ft;
    }
    (qs, qt)
}

/// The pair's ten columns `(H, W1..3, Q1..3, SV1..3)` on `edges` from the rates and sources on the grid `z`.
pub fn columns(c: &Cfg, z: &[f64], g: &[Vec<f64>; 3], w: &[Vec<f64>; 3], qs: &[Vec<f64>; 3], qt: &[Vec<f64>; 3], edges: &[f64], sv_scale: f64) -> Vec<Vec<f64>> {
    let n = z.len();
    let mut cols: Vec<Vec<f64>> = vec![vec![]; 10];
    let mut hh = vec![];
    for j in 0..3 {
        let mut wt = vec![0.0; n];
        let mut qq = vec![0.0; n];
        for i in 0..n {
            let (a, b) = match c.mode {
                Mode3::Phys => (w[j][i] + qt[j][i], qs[j][i]),
                Mode3::TwoCopy => (w[j][i] + qs[j][i] + qt[j][i], 0.0),
                Mode3::Off => (if j == 0 { w[0][i] } else { 0.0 }, 0.0),
            };
            wt[i] = a;
            qq[i] = b;
        }
        let gj = if j == 0 || (c.lighter && c.mode != Mode3::Off) { g[j].clone() } else { vec![0.0; n] };
        let wcp = x_dl2::cumtrapz_d(&wt, z);
        let wcq = x_dl2::cumtrapz_d(&qq, z);
        let (om, sv, h) = tick_data(&Source { z: z.to_vec(), g: gj, w: wt, wc: wcp }, edges);
        let (oq, _, _) = tick_data(&Source { z: z.to_vec(), g: vec![0.0; n], w: qq, wc: wcq }, edges);
        cols[1 + j] = om;
        cols[4 + j] = oq;
        cols[7 + j] = sv.iter().map(|&v| v * sv_scale).collect();
        hh = h;
    }
    cols[0] = hh;
    cols
}

/// The cell's window tables on the record's grid for the rungs, with the source of state 1 the record's own (`j = 0` is
/// `walk::source(K)`'s `g`, `w`). Returns the columns per rung and `x_j(60)`.
pub fn window(c: &Cfg, rungs: &[f64], sv_scale: f64) -> (Vec<Vec<Vec<f64>>>, [f64; 3]) {
    let z = geomspace(Z0, Z1, NZ);
    let mut g: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut w: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut qs: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut qt: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut xe = [0.0; 3];
    for j in 0..3 {
        let (gj, wj, xj) = source_j(c.k, j, c.p_src && j > 0);
        g[j] = gj;
        w[j] = wj;
        xe[j] = xj[NZ - 1];
        let (a, b) = dl2_rates(c, &z, j);
        qs[j] = a;
        qt[j] = b;
    }
    let out = rungs.iter().map(|&n| columns(c, &z, &g, &w, &qs, &qt, &edges_tau(n, Z0, Z1), sv_scale)).collect();
    (out, xe)
}

/// The heaviest state's decays on each rung's frames: its source summed with the washout off (`two_sector::decays_with`, the record's
/// `TauLadder` normalisation of `A_phys`; TF3-WALK-1 amendment 2).
pub fn decays_1(k: f64, rungs: &[f64]) -> Vec<f64> {
    let s = source(k);
    rungs.iter().map(|&n| holon_baryo::two_sector::decays_with(&s, &edges_tau(n, Z0, Z1))).collect()
}

/// G-DL2's tables: DL2-WASH-1's own (`x_dl2::dl_source`, `dl_ticks`) mapped to the pair, `perp` on `l2` (`O2`) or `l3` (`O3`), the
/// record's normalisation (`SV` doubled, so a sector takes the whole `sv`).
pub fn dl2_columns(w: x_dl2::Width, row: x_dl2::Row, line: x_dl2::Line, n: f64) -> Vec<Vec<f64>> {
    let v = x_dl2::Var::primary();
    let (sp, sq) = x_dl2::dl_source(w, row, line, v);
    let (om, sv, h, oq) = x_dl2::dl_ticks(&sp, &sq, &edges_tau(n, Z0, Z1));
    let m = h.len();
    let z0 = vec![0.0; m];
    let (w2, w3) = match row {
        x_dl2::Row::O3 => (z0.clone(), oq),
        x_dl2::Row::Off => (z0.clone(), z0.clone()),
        _ => (oq, z0.clone()),
    };
    vec![h, om, w2, w3, z0.clone(), z0.clone(), z0.clone(), sv.iter().map(|&x| 2.0 * x).collect(), z0.clone(), z0]
}

/// G-ODE's continuation on `[60, 120]`: the rates times `s`, the sources continued from `x_j(60)`.
pub fn ode_columns(c: &Cfg, xe: [f64; 3], n: f64, s: f64, sv_scale: f64) -> Vec<Vec<f64>> {
    ode_columns_n(c, xe, n, s, sv_scale, 2000)
}

/// `ode_columns` on a grid of `npts` points.
pub fn ode_columns_n(c: &Cfg, xe: [f64; 3], n: f64, s: f64, sv_scale: f64, npts: usize) -> Vec<Vec<f64>> {
    let z = geomspace(60.0, 120.0, npts);
    let mut g: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut w: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut qs: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    let mut qt: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    for j in 0..3 {
        let x = x_continue(c.k, j, &z, xe[j]);
        g[j] = (0..z.len()).map(|i| g_of(c.k, j, z[i], x[i])).collect();
        let r = r_of(j);
        let inv = if c.p_src && j > 0 { 1.0 } else { 1.0 / r };
        w[j] = z.iter().map(|&v| s * (inv * x_dl2::w_rec(c.k * r, v / r))).collect();
        let (a, b) = dl2_rates(c, &z, j);
        qs[j] = a.iter().map(|&v| s * v).collect();
        qt[j] = b.iter().map(|&v| s * v).collect();
    }
    columns(c, &z, &g, &w, &qs, &qt, &edges_tau(n, 60.0, 120.0), sv_scale)
}

/// The tail's tables on `[60, Z_C]` at spacing `dz`: per point `W_j`, `Q_j` (rates) and `g_j` (the source into the sum).
pub fn tail_table(c: &Cfg, xe: [f64; 3], dz: f64, s: f64) -> (Vec<f64>, Vec<[f64; 9]>) {
    let n = ((Z_C - 60.0) / dz).round() as usize + 1;
    let z: Vec<f64> = (0..n).map(|i| 60.0 + i as f64 * dz).collect();
    let mut out = vec![[0.0; 9]; n];
    for j in 0..3 {
        let x = x_continue(c.k, j, &z, xe[j]);
        let r = r_of(j);
        let inv = if c.p_src && j > 0 { 1.0 } else { 1.0 / r };
        let (qs, qt) = dl2_rates(c, &z, j);
        for i in 0..n {
            let wj = inv * x_dl2::w_rec(c.k * r, z[i] / r);
            let gj = if j == 0 || (c.lighter && c.mode != Mode3::Off) { g_of(c.k, j, z[i], x[i]) } else { 0.0 };
            let (a, b) = match c.mode {
                Mode3::Phys => (wj + qt[i], qs[i]),
                Mode3::TwoCopy => (wj + qs[i] + qt[i], 0.0),
                Mode3::Off => (if j == 0 { wj } else { 0.0 }, 0.0),
            };
            out[i][j] = s * a;
            out[i][3 + j] = s * b;
            out[i][6 + j] = if c.mode == Mode3::Off && j > 0 { 0.0 } else { gj };
        }
    }
    (z, out)
}

/// The general path: the pair on the ten columns with platform `exp`, written as matrices (`n[a][b]`), the same operations in the same
/// order as the unit. Returns `(net, lepton six, antilepton six)`.
pub fn gen_pair(cols: &[Vec<f64>], decays: f64, p: f64, pc: f64, ps: f64, kappa: f64, read: bool, start: [[f64; 6]; 2]) -> (f64, [f64; 6], [f64; 6]) {
    let t = [p.sqrt(), (1.0 - p).sqrt() * pc, (1.0 - p).sqrt() * ps];
    let idx = [(0usize, 0usize), (1, 1), (2, 2), (0, 1), (0, 2), (1, 2)];
    let mut nl = [[0.0f64; 3]; 3];
    let mut nb = [[0.0f64; 3]; 3];
    for (q, &(a, b)) in idx.iter().enumerate() {
        nl[a][b] = start[0][q];
        nl[b][a] = start[0][q];
        nb[a][b] = start[1][q];
        nb[b][a] = start[1][q];
    }
    let rd = |n: &mut [[f64; 3]; 3], f: f64| {
        let mut u = [0.0; 3];
        for a in 0..3 {
            u[a] = (n[a][0] * t[0] + n[a][1] * t[1]) + n[a][2] * t[2];
        }
        let al = 2.0 * ((t[0] * u[0] + t[1] * u[1]) + t[2] * u[2]);
        let mut o = *n;
        for &(a, b) in idx.iter() {
            let v = n[a][b] + f * ((t[a] * u[b] + u[a] * t[b]) - al * (t[a] * t[b]));
            o[a][b] = v;
            o[b][a] = v;
        }
        *n = o;
    };
    let m = cols[0].len();
    for k in 0..m {
        let f = (-(kappa * cols[0][k])).exp() - 1.0;
        let e: Vec<f64> = (0..3).map(|j| (-0.5 * cols[1 + j][k]).exp()).collect();
        let g: Vec<f64> = (0..3).map(|j| (-0.5 * cols[4 + j][k]).exp()).collect();
        if read {
            rd(&mut nb, f);
        }
        for &(a, b) in idx.iter() {
            let ee = e[a] * e[b];
            let gg = g[a] * g[b];
            let d = ((nl[a][b] - nb[a][b]) * 0.5) * (ee * (1.0 - gg));
            let (l2, b2) = if a == b {
                let s = cols[7 + a][k] * 0.5;
                (((nl[a][b] * ee) + s) - d, ((nb[a][b] * ee) + s) + d)
            } else {
                ((nl[a][b] * ee) - d, (nb[a][b] * ee) + d)
            };
            nl[a][b] = l2;
            nl[b][a] = l2;
            nb[a][b] = b2;
            nb[b][a] = b2;
        }
        if read {
            rd(&mut nl, f);
        }
    }
    let six = |n: &[[f64; 3]; 3]| [n[0][0], n[1][1], n[2][2], n[0][1], n[0][2], n[1][2]];
    let trl = (nl[0][0] + nl[1][1]) + nl[2][2];
    let trb = (nb[0][0] + nb[1][1]) + nb[2][2];
    ((trl - trb) / decays, six(&nl), six(&nb))
}

/// `N_eq(z) = (z^2 / 2) K2(z)` in the record's normalisation.
pub fn n_eq(z: f64) -> f64 {
    0.5 * z * z * bessel_k_scaled(2, z) * (-z).exp()
}

/// The record's source `walk::source(K)`: `(g, w)` (G-SRC's reference).
pub fn record_source(k: f64) -> (Vec<f64>, Vec<f64>) {
    let s = source(k);
    (s.g, s.w)
}
/// The record's grid.
pub fn record_grid() -> Vec<f64> {
    geomspace(Z0, Z1, NZ)
}

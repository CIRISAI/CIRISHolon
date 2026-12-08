//! Do the superpartners cancel the electron's one-loop slowing on the walk? Campaign LORENTZ2; stake `conformance/unify/LORENTZ2_STAKE.md`.
//!
//! Extends [`crate::lorentz`] (LORENTZ1): the electron's frame `U(p)`, its quasi-energy `omega`, the photon dispersion `photon_omega`, the
//! cubature with balls around the singular points and the fit are reused through its public items. This module adds the chiral multiplet's
//! scalar (the selectron, a leapfrog with the walk's own `cos omega`), the vector multiplet's fermion (the photino, the frame
//! `W(l) = U(l/2)^2` with the weight `Z = cos(omega_g/2)`), the Yukawa vertex in both placements, the contact term of `exp(-i H_Y)`, and
//! the integrals `A_Y`, `B_Y,j` and `Sigma_Y(1, 0)`. Everything is per `e^2` (times `YOpts::e^2`). Zero dependencies.
//!
//! The electron's frame and quasi-energy follow the calling thread's walk (`lorentz::set_walk`); the photino is always the split walk's
//! `U(l/2)^2` (the stake: the Cayley arm carries the same vector multiplet), computed here without the thread's walk.

use crate::lorentz::{frame, integrate_with_balls, omega, Closing, SigmaVal, C, M2};
use std::f64::consts::PI;

const NORM: f64 = 1.0 / (8.0 * PI * PI * PI);

// ---------------------------------------------------------------------------------------------------------------------
// 2x2 helpers
// ---------------------------------------------------------------------------------------------------------------------

/// `(1/2) tr M`.
pub fn half_tr(m: M2) -> C {
    m.tr() * C::new(0.5, 0.0)
}

/// `(1/2) tr(M)`, `(1/2) tr(s1 M)`, `(1/2) tr(s2 M)`, `(1/2) tr(s3 M)`.
pub fn comps4(m: M2) -> [C; 4] {
    [half_tr(m), half_tr(M2::sigma(0).mul(m)), half_tr(M2::sigma(1).mul(m)), half_tr(M2::sigma(2).mul(m))]
}

/// Inverse of a 2x2 matrix.
pub fn inv2(m: M2) -> M2 {
    let d = (m.m[0][0] * m.m[1][1] - m.m[0][1] * m.m[1][0]).inv();
    M2 { m: [[m.m[1][1] * d, (-m.m[0][1]) * d], [(-m.m[1][0]) * d, m.m[0][0] * d]] }
}

// ---------------------------------------------------------------------------------------------------------------------
// The split walk, independent of the thread's walk; the photino
// ---------------------------------------------------------------------------------------------------------------------

/// `(v, s)` of the split frame `U(k) = s - i v.sigma`, `v = (sin k1 cos k2 cos k3, sin k2 cos k3, sin k3)`, `s = cos k1 cos k2 cos k3`.
pub fn split_vs(k: [f64; 3]) -> ([f64; 3], f64) {
    let (c, s) = ([k[0].cos(), k[1].cos(), k[2].cos()], [k[0].sin(), k[1].sin(), k[2].sin()]);
    ([s[0] * c[1] * c[2], s[1] * c[2], s[2]], c[0] * c[1] * c[2])
}

/// The SU(2) matrix `s - i v.sigma`.
pub fn su2(v: [f64; 3], s: f64) -> M2 {
    let mut m = M2::id().sc(C::new(s, 0.0));
    for a in 0..3 {
        m = m.sub(M2::sigma(a).sc(C::new(0.0, v[a])));
    }
    m
}

/// The split frame `U(k)` whatever walk the thread has selected.
pub fn split_frame(k: [f64; 3]) -> M2 {
    let (v, s) = split_vs(k);
    su2(v, s)
}

/// `(v, s)` of the photino frame `W(l) = U(l/2)^2` (`s_W = s^2 - |v|^2`, `v_W = 2 s v`); with `electron_dispersion` the plant P1,
/// `W(l) = U(l)`.
pub fn photino_vs(l: [f64; 3], electron_dispersion: bool) -> ([f64; 3], f64) {
    if electron_dispersion {
        return split_vs(l);
    }
    let (v, s) = split_vs([l[0] / 2.0, l[1] / 2.0, l[2] / 2.0]);
    ([2.0 * s * v[0], 2.0 * s * v[1], 2.0 * s * v[2]], s * s - (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]))
}

/// The photino frame `W(l) = U(l/2)^2`.
pub fn photino_w(l: [f64; 3]) -> M2 {
    let (v, s) = photino_vs(l, false);
    su2(v, s)
}

/// Eigenphase `atan2(|v|, s)` of `m = s - i v.sigma` in `[0, pi]`.
pub fn su2_angle(m: M2) -> f64 {
    let s = half_tr(m).re;
    let mut v2 = 0.0;
    for a in 0..3 {
        let va = half_tr(M2::sigma(a).mul(m)).im;
        v2 += va * va;
    }
    v2.sqrt().atan2(s)
}

/// The photino's wave-function factor `Z(l) = cos(omega_g(l)/2) = prod_j cos(l_j/2)` on the zone (zero on its faces).
pub fn photon_z(l: [f64; 3]) -> f64 {
    ((l[0] / 2.0).cos() * (l[1] / 2.0).cos() * (l[2] / 2.0).cos()).max(0.0)
}

/// Band decomposition of `s - i v.sigma`: projectors on the eigenvalues `e^{-iw}` (`pu`) and `e^{+iw}` (`pl`).
#[derive(Clone, Copy, Debug)]
pub struct Bd {
    pub pu: M2,
    pub pl: M2,
    pub lu: C,
    pub ll: C,
    pub w: f64,
}

pub fn band_vs(v: [f64; 3], s: f64) -> Bd {
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let w = vn.atan2(s);
    Bd { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-w), ll: C::exp_i(w), w }
}

// ---------------------------------------------------------------------------------------------------------------------
// The Yukawa loop and its contact
// ---------------------------------------------------------------------------------------------------------------------

/// Options of the Yukawa self-energy. `Default` is the stake's primary arm (after the frame, `Z = cos(omega_g/2)`, the `eps` contraction,
/// the contact, the selectron's sign `+`, the coupling `sqrt 2 e`, the correct contour); each other value is a plant or the K2b arm.
#[derive(Clone, Copy, Debug)]
pub struct YOpts {
    /// the charge (every output carries `e^2`)
    pub e: f64,
    /// vertex after the frame (`-i sqrt 2 e U(p)` in, `-i sqrt 2 e Wt(l)` out); `false` is K2b, the vertex before the frame
    pub after: bool,
    /// plant P7: `Z = 1`
    pub z_one: bool,
    /// `false` is plant P5: the photino projectors `P[W(l)]` in place of `P[W(-l)]`
    pub eps: bool,
    /// the contact's weight (`0` is plant P6)
    pub contact: f64,
    /// plant P1: the photino has the electron's dispersion, `W(l) = U(l)`
    pub photino_electron: bool,
    /// plant P4: the selectron's hole pole is taken with the photino's particle pole
    pub swap_pole: bool,
    /// plant P3: `-1` flips the selectron propagator (loop and contact)
    pub sel_sign: f64,
    /// the square of the vertex strength over `e`: `2` is `(sqrt 2)^2`; `1` is plant P2
    pub coupling2: f64,
}

impl Default for YOpts {
    fn default() -> YOpts {
        YOpts { e: 1.0, after: true, z_one: false, eps: true, contact: 1.0, photino_electron: false, swap_pole: false, sel_sign: 1.0, coupling2: 2.0 }
    }
}

/// The pole coefficients of the frame-frequency integral, `zn` the overall weight (`Z` times the selectron's sign), `om` the selectron's
/// quasi-energy, `lu = e^{-iw}`, `ll = e^{+iw}` the photino's eigenvalues:
/// `c_u = zn/(2 sin om (z e^{+i om} - lu))`; inside `c_l = zn/(2 sin om (z e^{-i om} - ll))`; outside
/// `c_l = zn [1/(2 sin om (a - ll)) + i z/((ll - a)(ll - b))]`, `a = z e^{i om}`, `b = z e^{-i om}`. With `swap` the selectron's two
/// poles exchange roles in the inside closing (plant P4).
pub fn pole_coeffs(z: f64, om: f64, lu: C, ll: C, zn: f64, closing: Closing, swap: bool) -> (C, C) {
    let n = 1.0 / (2.0 * om.sin());
    let zc = C::new(z, 0.0);
    let a = zc * C::exp_i(om);
    let b = zc * C::exp_i(-om);
    let (pu_pole, pl_pole) = if swap { (b, a) } else { (a, b) };
    let cu = (pu_pole - lu).inv().scale(zn * n);
    let cl = match closing {
        Closing::Inside => (pl_pole - ll).inv().scale(zn * n),
        Closing::Outside => {
            let t = (a - ll).inv().scale(n) + (C::I * zc) * ((ll - a) * (ll - b)).inv();
            t.scale(zn)
        }
    };
    (cu, cl)
}

/// The loop part of `Sigma_Y(z, p)` at photino momentum `l` (selectron momentum `k = p - l`):
/// `-2 Wt(l) [Pt_u c_u + Pt_l c_l] U(p)` after the frame, `-2 [Pt_u c_u + Pt_l c_l]` before it; `Wt(l) = W(-l)`.
pub fn sigma_y_loop(z: f64, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts) -> M2 {
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let om = omega(k);
    let zl = if o.z_one { 1.0 } else { photon_z(l) };
    let (mut v, s) = photino_vs(l, o.photino_electron);
    if o.eps {
        v = [-v[0], -v[1], -v[2]]; // W(-l) = W(l)^{-1}
    }
    let bd = band_vs(v, s);
    let (cu, cl) = pole_coeffs(z, om, bd.lu, bd.ll, o.sel_sign * zl, closing, o.swap_pole);
    let tm = bd.pu.sc(cu).add(bd.pl.sc(cl));
    let m = if o.after { su2(v, s).mul(tm).mul(frame(p)) } else { tm };
    m.sc(C::new(-o.coupling2, 0.0))
}

/// The contact of `-(1/2) H_Y^2`: `-Z(l)/(2 sin omega(p - l)) U(p)` (times `coupling2/2`, the selectron's sign and `o.contact`).
pub fn sigma_y_contact(p: [f64; 3], l: [f64; 3], o: &YOpts) -> M2 {
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let zl = if o.z_one { 1.0 } else { photon_z(l) };
    let c = -0.5 * o.coupling2 * o.sel_sign * zl / (2.0 * omega(k).sin()) * o.contact;
    frame(p).sc(C::new(c, 0.0))
}

/// Loop plus contact at photino momentum `l`.
pub fn sigma_y(z: f64, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts) -> M2 {
    sigma_y_loop(z, p, l, closing, o).add(sigma_y_contact(p, l, o))
}

// ---------------------------------------------------------------------------------------------------------------------
// Integrals
// ---------------------------------------------------------------------------------------------------------------------

fn sing_centers(p: [f64; 3]) -> Vec<[f64; 3]> {
    if p == [0.0; 3] { vec![[0.0; 3]] } else { vec![[0.0; 3], p] }
}

fn ball_radius(p: [f64; 3], z: f64) -> f64 {
    let pn = (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt();
    0.45 * if pn > 0.0 { pn } else { -z.ln() }
}

/// `Sigma_Y(z, p)` (loop plus contact, `z` real, `p` from the node), per `e^2` times `o.e^2`; balls at `l = 0` and `l = p`.
pub fn sigma_y_int(z: f64, p: [f64; 3], closing: Closing, o: &YOpts, tol: f64) -> SigmaVal {
    if o.e == 0.0 {
        return SigmaVal { comps: [C::ZERO; 4], boxes: 0, capped: 0 };
    }
    let f = |l: [f64; 3]| {
        let c = comps4(sigma_y(z, p, l, closing, o));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls(&f, &sing_centers(p), ball_radius(p, z), tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `Sigma_Y(z, p)` as (total, loop alone, contact alone), each as `(1/2) tr(s_a Sigma)` components, with the balls of radius `rs`
/// (for the node `z = 1`, `p = 0`, where `0.45 (-ln z)` would be zero).
pub fn sigma_y_parts(z: f64, p: [f64; 3], rs: f64, closing: Closing, o: &YOpts, tol: f64) -> ([C; 4], [C; 4], [C; 4]) {
    if o.e == 0.0 {
        return ([C::ZERO; 4], [C::ZERO; 4], [C::ZERO; 4]);
    }
    let f = |l: [f64; 3]| {
        let lp = comps4(sigma_y_loop(z, p, l, closing, o));
        let ct = comps4(sigma_y_contact(p, l, o));
        let mut r = [0.0; 24];
        for a in 0..4 {
            r[2 * a] = lp[a].re + ct[a].re;
            r[2 * a + 1] = lp[a].im + ct[a].im;
            r[8 + 2 * a] = lp[a].re;
            r[8 + 2 * a + 1] = lp[a].im;
            r[16 + 2 * a] = ct[a].re;
            r[16 + 2 * a + 1] = ct[a].im;
        }
        r
    };
    let c = integrate_with_balls(&f, &sing_centers(p), rs, tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    let pick = |off: usize| {
        let mut r = [C::ZERO; 4];
        for a in 0..4 {
            r[a] = C::new(c.value[off + 2 * a] * s, c.value[off + 2 * a + 1] * s);
        }
        r
    };
    (pick(0), pick(8), pick(16))
}

/// `A_Y(mu) = -[(1/2) tr Sigma_Y(e^{-mu}, 0) - (1/2) tr Sigma_Y(1, 0)]/(e^{-mu} - 1)`: (real part, imaginary part). The contact does not
/// depend on `z` and drops out of the difference. Ball of radius `0.45 mu` at `l = 0`.
pub fn big_a_y(mu: f64, closing: Closing, o: &YOpts, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    let z = (-mu).exp();
    let f = |l: [f64; 3]| {
        let d = sigma_y_loop(z, [0.0; 3], l, closing, o).sub(sigma_y_loop(1.0, [0.0; 3], l, closing, o));
        let c = half_tr(d);
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    (-c.value[0] * s / (z - 1.0), -c.value[1] * s / (z - 1.0))
}

/// `B_Y,j(mu) = i (1/2) tr(s_j Sigma_Y(e^{-0.6 mu}, 0.8 mu e_j))/v_j(0.8 mu e_j)` (LORENTZ1 amendment 4: the same Euclidean invariant as `A`):
/// (real part, imaginary part). Balls at `l = 0` (photino soft) and `l = p` (selectron soft), radius `0.45 |p|`.
pub fn big_b_y(j: usize, mu: f64, closing: Closing, o: &YOpts, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let z = (-0.6 * mu).exp();
    let f = |l: [f64; 3]| {
        let c = half_tr(M2::sigma(j).mul(sigma_y(z, p, l, closing, o)));
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &sing_centers(p), ball_radius(p, z), tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    let sj = C::new(c.value[0] * s, c.value[1] * s);
    // U(p) = s - i v.sigma, so (1/2) tr(s_j U) = -i v_j
    let vj = -half_tr(M2::sigma(j).mul(frame(p))).im;
    let b = C::I * sj * C::new(1.0 / vj, 0.0);
    (b.re, b.im)
}

// ---------------------------------------------------------------------------------------------------------------------
// LORENTZ-3D addition (LORENTZ3D_STAKE.md section 7): the same loop at a COMPLEX fugacity, for GY-R2
// ---------------------------------------------------------------------------------------------------------------------

/// [`pole_coeffs`] at a complex fugacity `z` (the arithmetic is the same; `zn` stays real).
pub fn pole_coeffs_c(z: C, om: f64, lu: C, ll: C, zn: f64, closing: Closing, swap: bool) -> (C, C) {
    let n = 1.0 / (2.0 * om.sin());
    let a = z * C::exp_i(om);
    let b = z * C::exp_i(-om);
    let (pu_pole, pl_pole) = if swap { (b, a) } else { (a, b) };
    let cu = (pu_pole - lu).inv().scale(zn * n);
    let cl = match closing {
        Closing::Inside => (pl_pole - ll).inv().scale(zn * n),
        Closing::Outside => {
            let t = (a - ll).inv().scale(n) + (C::I * z) * ((ll - a) * (ll - b)).inv();
            t.scale(zn)
        }
    };
    (cu, cl)
}

/// [`sigma_y`] (loop plus contact) at the complex fugacity `z` (frame fugacity of the single frame): `sigma_y_c(z, ..)` with `z` real
/// equals `sigma_y(z, ..)`. Used by LORENTZ-3D's GY-R2, `G1_b(Z) = (1/3) z^-2 sum_{r^3 = 1} r G1_f(z r)`.
pub fn sigma_y_c(z: C, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts) -> M2 {
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let om = omega(k);
    let zl = if o.z_one { 1.0 } else { photon_z(l) };
    let (mut v, s) = photino_vs(l, o.photino_electron);
    if o.eps {
        v = [-v[0], -v[1], -v[2]];
    }
    let bd = band_vs(v, s);
    let (cu, cl) = pole_coeffs_c(z, om, bd.lu, bd.ll, o.sel_sign * zl, closing, o.swap_pole);
    let tm = bd.pu.sc(cu).add(bd.pl.sc(cl));
    let m = if o.after { su2(v, s).mul(tm).mul(frame(p)) } else { tm };
    m.sc(C::new(-o.coupling2, 0.0)).add(sigma_y_contact(p, l, o))
}

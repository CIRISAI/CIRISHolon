//! LORENTZ-3D: the partners (selectron, photino, Yukawa vertex and contact) on the beat of three frames, with light on the beat's first band.
//! Stake `conformance/unify/LORENTZ3D_STAKE.md` (frozen); pointwise derivations `lorentz3d_prefreeze/REPORT.md` and `REPORT_CY.md`;
//! code notes `conformance/unify/LORENTZ3D_CODE_NOTES.md` (every gate, stake and plant with its function, and every reading taken).
//!
//! WRITTEN WITHOUT BEING BUILT OR RUN (the stake is blind). Everything is per `e^2` (times `YOpts3::e^2` in the integral pieces).
//!
//! Layout. A list is a MATRIX product of blocks `B_0 .. B_{nb-1}` (`lorentz3::frame_blocks`, `walk_matrix` on each block's entries); block `b`
//! sits at time position `t(b) = nb - 1 - b`. The electron is the list's own walk. The vector multiplet is on the frame clock:
//!  * selectron: `Omega~(k) = Omega_P(k)/nb`, `D_sel(tau, k) = e^{-i Omega~ |tau|}/(2 sin Omega~)`, `tau` in frames;
//!  * photino: the pair steps `Phi_t` of section 1.3 (arm P), their origin average (arm A), and the plants; the kernel
//!    `K(tau) = Z_ph T(tau) [P_u theta(tau >= 1) - P_l theta(tau <= 0)]`, `Z_ph = cos(w_B/(2 nb))`, `w_B = 2 Omega_P(l/2)`;
//!  * one Yukawa vertex after every frame; the loop is `-coupling2 * sum_{bo,bi} A_out(bo) N_{t(bi)}(delta) C_in(bi)`, the contact
//!    `-(coupling2/2) nb Z_ph/(2 sin Omega~) U_P(p)`.
//! With `nb = 1` every function reduces to `lorentz2` (`sigma_y_loop`, `sigma_y_contact`).
//!
//! The fugacity. The pointwise functions named `*_c` and `sigma_y_ref` take the FRAME fugacity `z` as a complex number (beat fugacity
//! `Z = z^nb`); the functions named `*_l` take the real BEAT fugacity `z_beat` and set `z = z_beat^(1/nb)`.
//! Zero dependencies.

use crate::lorentz::{gauss_legendre, integrate_with_balls, Closing, C, M2};
use crate::lorentz2::{band_vs, half_tr, su2, su2_angle, Bd};
use crate::lorentz3::{frame_blocks, omega_of, vs_of, walk_matrix, PieceVal, Sub};
use std::f64::consts::PI;

const NORM: f64 = 1.0 / (8.0 * PI * PI * PI);

// ---------------------------------------------------------------------------------------------------------------------
// Options: the decisions of section 1.8 and the plants of section 3
// ---------------------------------------------------------------------------------------------------------------------

/// The selectron's clock (D1): `Frame` (ruled, `Omega_P/nb`), `Beat` (plant PP9, `Omega_P` per frame, amplitude `1/(2 sin Omega_P)`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum SelClock {
    Frame,
    Beat,
}

/// The photino's clock: `Frame` (ruled, `Z_ph = cos(w_B/(2 nb))`, band phase `w_B/nb`), `Beat` (plant PP8, `w_B` per frame).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum PhClock {
    Frame,
    Beat,
}

/// The photino's construction: `Pairs` arm P (the half-momentum frame factors, inverted, paired in time order, with offset `o`),
/// `OriginAvg` arm A (the uniform principal root of `M_c`, averaged over the `nb` origins), `UniformRoot` plant PP0 (arm A's `c = 0` alone),
/// `Squares` plant PP0c (`Phi_t = f_t^-2`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum PhDef {
    Pairs { offset: usize },
    OriginAvg,
    UniformRoot,
    Squares,
}

/// The photino's label: `Inverse` (ruled, `W_P(l)^-1`), `Reflected` (plant PP0b, built on `W_P(-l)`: the factors at `-l/2`, not inverted, in the electron's order).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Label {
    Inverse,
    Reflected,
}

/// The vertex sites (D4): `AllFrames` (ruled, one after each frame), `BeatOnly` (plant PP10: one site per beat after block `block`, in the list and in the shifted list).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Sites {
    AllFrames,
    BeatOnly { block: usize },
}

/// The electron's weight: `ZJ` (ruled, `Z^-J`, equivalently `z^delta z^-tau`), `ZTau` (plant PP0d, `z^-tau`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Weight {
    ZJ,
    ZTau,
}

/// The origin constant `C_Y` (section 1.5) and its plants: `Derived` (`-1/(24 pi^2)` at the readout), `GaugeSign` (PP13), `Zero` (PP13b), `Doubled`, `Halved` (PP13c).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum CyPlant {
    Derived,
    GaugeSign,
    Zero,
    Doubled,
    Halved,
}

/// LORENTZ2's `YOpts` plus the decisions and plants of the beat (stake section 7; `c_y` is added here, the stake's struct has no field for PP13).
#[derive(Clone, Copy, Debug)]
pub struct YOpts3 {
    pub e: f64,
    /// vertex after the frame; `false` (the before-frame placement) is NOT RUN (stake 1.8 D4): every function that sees it hits `todo!`
    pub after: bool,
    /// plant PP7: `Z_ph = 1`
    pub z_one: bool,
    /// `false` is plant PP5: `P_u` and `P_l` swapped in the kernel, `T` kept
    pub eps: bool,
    /// the contact's weight (`0` is plant PP6)
    pub contact: f64,
    /// plant PP3: `-1` flips the selectron propagator (loop and contact)
    pub sel_sign: f64,
    /// `(vertex strength / e)^2`: `2` ruled, `1` is plant PP2
    pub coupling2: f64,
    /// plant PP4: `a` and `b` exchanged in the inside closing only
    pub swap_pole: bool,
    /// plant PP1: the photino's beat step is `U_P(l)` (single factors at `l`, inverted) in place of `U_P(l/2)^2`
    pub photino_electron: bool,
    pub sel_clock: SelClock,
    pub photino_clock: PhClock,
    pub photino_def: PhDef,
    pub photino_sign: Label,
    pub sites: Sites,
    pub weight: Weight,
    pub c_y: CyPlant,
}

impl Default for YOpts3 {
    fn default() -> YOpts3 {
        YOpts3 {
            e: 1.0,
            after: true,
            z_one: false,
            eps: true,
            contact: 1.0,
            sel_sign: 1.0,
            coupling2: 2.0,
            swap_pole: false,
            photino_electron: false,
            sel_clock: SelClock::Frame,
            photino_clock: PhClock::Frame,
            photino_def: PhDef::Pairs { offset: 0 },
            photino_sign: Label::Inverse,
            sites: Sites::AllFrames,
            weight: Weight::ZJ,
            c_y: CyPlant::Derived,
        }
    }
}

impl YOpts3 {
    /// Arm A (second arm, run and reported beside P).
    pub fn arm_a() -> YOpts3 {
        YOpts3 { photino_def: PhDef::OriginAvg, ..YOpts3::default() }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------------------------------------------------

fn nblocks(list: &[Sub]) -> usize {
    frame_blocks(list).len()
}

fn half3(l: [f64; 3]) -> [f64; 3] {
    [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]
}

fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn max_abs(m: M2) -> f64 {
    let mut r = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            r = r.max(m.m[i][j].norm2().sqrt());
        }
    }
    r
}

/// Integer power of a complex number (negative powers by the inverse).
fn cpow_i(z: C, n: i64) -> C {
    let base = if n >= 0 { z } else { z.inv() };
    let mut r = C::ONE;
    for _ in 0..n.abs() {
        r = r * base;
    }
    r
}

/// The matrices of the blocks `B_0 .. B_{nb-1}` at momentum `k`, in matrix order.
fn block_mats(list: &[Sub], k: [f64; 3]) -> Vec<M2> {
    frame_blocks(list).iter().map(|&(s, e)| walk_matrix(&list[s..e], k)).collect()
}

/// Principal `n`-th root of an SU(2) matrix: angle `theta/n`, the axis kept, `theta` in `[0, pi]`.
fn root_su2(m: M2, n: usize) -> M2 {
    let (v, s) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let th = vn.atan2(s);
    let nh = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let a = th / n as f64;
    su2([nh[0] * a.sin(), nh[1] * a.sin(), nh[2] * a.sin()], a.cos())
}

/// Fourth-order central difference `(-f(2h) + 8 f(h) - 8 f(-h) + f(-2h))/(12 h)` (the evaluator's `st5`).
fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}

fn site_on(o: &YOpts3, bo: usize, bi: usize) -> bool {
    match o.sites {
        Sites::AllFrames => true,
        Sites::BeatOnly { block } => bo == block && bi == block,
    }
}

fn site_count(list: &[Sub], o: &YOpts3) -> f64 {
    match o.sites {
        Sites::AllFrames => nblocks(list) as f64,
        Sites::BeatOnly { .. } => 1.0,
    }
}

fn require_after(o: &YOpts3) {
    if !o.after {
        todo!("LORENTZ3D_STAKE 1.8 D4: the before-frame placement of the vertices is not run");
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// The selectron (section 1.2)
// ---------------------------------------------------------------------------------------------------------------------

/// `Omega_P(k)/nb`, the selectron's quasi-energy per frame (D1a, the frame clock).
pub fn selectron_phase(list: &[Sub], k: [f64; 3]) -> f64 {
    omega_of(walk_matrix(list, k)) / nblocks(list) as f64
}

/// The phase the loop uses: the frame clock, or (plant PP9) the beat clock `Omega_P(k)`.
fn sel_phase_o(list: &[Sub], k: [f64; 3], o: &YOpts3) -> f64 {
    let om = omega_of(walk_matrix(list, k));
    match o.sel_clock {
        SelClock::Frame => om / nblocks(list) as f64,
        SelClock::Beat => om,
    }
}

/// `1/(2 sin Omega~)`.
pub fn selectron_amp(list: &[Sub], k: [f64; 3], o: &YOpts3) -> f64 {
    1.0 / (2.0 * sel_phase_o(list, k, o).sin())
}

/// GY-S1: `(max |prod_r (z w^r + 1/(z w^r) - 2 cos Omega~) - (Z + 1/Z - 2 cos Omega_P)|, |det(Z - U_P(k)) - Z (Z + 1/Z - 2 cos Omega_P)|)`,
/// `z = Z^(1/nb)`, `w = e^{2 pi i/nb}`, both as absolute differences.
pub fn selectron_s1_residual(list: &[Sub], k: [f64; 3], z_beat: f64) -> (f64, f64) {
    let nb = nblocks(list);
    let u = walk_matrix(list, k);
    let om_p = omega_of(u);
    let om = om_p / nb as f64;
    let z = C::new(z_beat.powf(1.0 / nb as f64), 0.0);
    let mut prod = C::ONE;
    for r in 0..nb {
        let zr = z * C::exp_i(2.0 * PI * r as f64 / nb as f64);
        prod = prod * (zr + zr.inv() - C::new(2.0 * om.cos(), 0.0));
    }
    let rhs = z_beat + 1.0 / z_beat - 2.0 * om_p.cos();
    let m = M2::id().sc(C::new(z_beat, 0.0)).sub(u);
    let det = m.m[0][0] * m.m[1][1] - m.m[0][1] * m.m[1][0];
    ((prod - C::new(rhs, 0.0)).norm2().sqrt(), (det - C::new(z_beat * rhs, 0.0)).norm2().sqrt())
}

// ---------------------------------------------------------------------------------------------------------------------
// The photino (section 1.3)
// ---------------------------------------------------------------------------------------------------------------------

/// `(W_P(l), w_B)`: the beat step `W_P(l) = U_P(l/2)^2` and the band phase `w_B = 2 Omega_P(l/2)` (`omega_of`, never `asin`).
pub fn photino_beat(list: &[Sub], l: [f64; 3]) -> (M2, f64) {
    let u = walk_matrix(list, half3(l));
    (u.mul(u), 2.0 * omega_of(u))
}

/// `s(l) = (1/2) Re tr U_P(l/2)`; `F = {s > 0}` (component of 0).
pub fn s_band(list: &[Sub], l: [f64; 3]) -> f64 {
    vs_of(walk_matrix(list, half3(l))).1
}

/// The photino's wave-function factor `Z_ph = cos(w/2)`, `w = w_B/nb` (frame clock; `w_B` for the plant PP8); `1` for the plant PP7.
pub fn photino_zph(list: &[Sub], l: [f64; 3], o: &YOpts3) -> f64 {
    if o.z_one {
        return 1.0;
    }
    let wb = 2.0 * omega_of(walk_matrix(list, half3(l)));
    let w = match o.photino_clock {
        PhClock::Frame => wb / nblocks(list) as f64,
        PhClock::Beat => wb,
    };
    (0.5 * w).cos()
}

/// The photino's step per slot, one vector `Phi_0 .. Phi_{nb-1}` per arm (arm P, Squares, UniformRoot: one arm; OriginAvg: `nb` arms).
/// Doubled sequence (section 1.3): `a_i = B_{i mod nb}(l/2)^-1` (`= f_{(nb-1-i) mod nb}^-1`), `Phi_t = a_{2t+o+1} a_{2t+o}`.
/// Arm A: `M_c = a_{2c+2nb-1} ... a_{2c}`, `Phi_t = W_c = M_c^{1/nb}` for every `t`. Plant PP1 uses single factors at `l`:
/// `Phi_t = a_{t+o}(l)`, `M_c = a_{c+nb-1}(l) ... a_c(l)`. Plant PP0b (label `Reflected`): the factors at `-x`, not inverted, `e_i = B_{nb-1-(i mod nb)}`.
pub fn photino_steps(list: &[Sub], l: [f64; 3], o: &YOpts3) -> Vec<Vec<M2>> {
    let nb = nblocks(list);
    let nbi = nb as i64;
    let x = if o.photino_electron { l } else { half3(l) };
    let xs = match o.photino_sign {
        Label::Inverse => x,
        Label::Reflected => neg3(x),
    };
    let bm = block_mats(list, xs);
    let sign = o.photino_sign;
    let el = |i: i64| -> M2 {
        let m = i.rem_euclid(nbi) as usize;
        match sign {
            Label::Inverse => bm[m].adj(),
            Label::Reflected => bm[nb - 1 - m],
        }
    };
    match o.photino_def {
        PhDef::Pairs { offset } => {
            let off = offset as i64;
            let phi: Vec<M2> = (0..nbi)
                .map(|t| if o.photino_electron { el(t + off) } else { el(2 * t + off + 1).mul(el(2 * t + off)) })
                .collect();
            vec![phi]
        }
        PhDef::Squares => {
            let phi: Vec<M2> = (0..nb)
                .map(|t| {
                    let f = bm[nb - 1 - t];
                    let g = match sign {
                        Label::Inverse => f.adj(),
                        Label::Reflected => f,
                    };
                    g.mul(g)
                })
                .collect();
            vec![phi]
        }
        PhDef::UniformRoot | PhDef::OriginAvg => {
            let cs = if o.photino_def == PhDef::OriginAvg { nb } else { 1 };
            (0..cs as i64)
                .map(|c| {
                    let (n_el, base) = if o.photino_electron { (nbi, c) } else { (2 * nbi, 2 * c) };
                    let mut m = M2::id();
                    for i in 0..n_el {
                        m = el(base + i).mul(m);
                    }
                    vec![root_su2(m, nb); nb]
                })
                .collect()
        }
    }
}

/// The monodromy `M_t = Phi_{t+nb} ... Phi_{t+1}` of a step vector (indices mod nb), later factor on the left.
fn mono_of(phi: &[M2], t: usize) -> M2 {
    let nb = phi.len();
    let mut m = M2::id();
    for u in 1..=nb {
        m = phi[(t + u) % nb].mul(m);
    }
    m
}

/// The monodromy of arm `arm` at in-slot `t` (section 1.3: `W_P(l)^-1` up to conjugation, exactly for arm P with `o = 0`, `t = nb - 1`).
pub fn photino_monodromy(list: &[Sub], l: [f64; 3], o: &YOpts3, arm: usize, t: usize) -> M2 {
    let steps = photino_steps(list, l, o);
    mono_of(&steps[arm], t)
}

/// The transport from the in-slot `t`: `T(tau) = Phi_{t+tau} ... Phi_{t+1}` (`tau >= 1`), `T(0) = 1`,
/// `T(-n) = (Phi_t Phi_{t-1} ... Phi_{t-n+1})^-1`; indices mod nb.
fn transport(phi: &[M2], t: usize, tau: i64) -> M2 {
    let nb = phi.len() as i64;
    if tau >= 0 {
        let mut m = M2::id();
        for u in 1..=tau {
            m = phi[((t as i64 + u).rem_euclid(nb)) as usize].mul(m);
        }
        m
    } else {
        let n = -tau;
        let mut g = M2::id();
        for u in 0..n {
            g = g.mul(phi[((t as i64 - u).rem_euclid(nb)) as usize]);
        }
        g.adj()
    }
}

struct ArmData {
    phi: Vec<M2>,
    /// band of the monodromy `M_t` for every in-slot `t`
    bands: Vec<Bd>,
}

fn arm_data(list: &[Sub], l: [f64; 3], o: &YOpts3) -> Vec<ArmData> {
    let nb = nblocks(list);
    photino_steps(list, l, o)
        .into_iter()
        .map(|phi| {
            let bands: Vec<Bd> = (0..nb)
                .map(|t| {
                    let (v, s) = vs_of(mono_of(&phi, t));
                    band_vs(v, s)
                })
                .collect();
            ArmData { phi, bands }
        })
        .collect()
}

/// The photino's band at the reference slot `t = nb - 1` of the first arm: projectors of the monodromy, `w = w_B/nb` (the frame clock,
/// `w_B` for PP8) and `z = Z_ph = cos(w/2)`.
#[derive(Clone, Copy, Debug)]
pub struct PhotinoBand {
    pub pu: M2,
    pub pl: M2,
    pub w: f64,
    pub z: f64,
}

pub fn photino_band(list: &[Sub], l: [f64; 3], o: &YOpts3) -> PhotinoBand {
    let nb = nblocks(list);
    let ad = arm_data(list, l, o);
    let bd = ad[0].bands[nb - 1];
    let wb = 2.0 * omega_of(walk_matrix(list, half3(l)));
    let w = match o.photino_clock {
        PhClock::Frame => wb / nb as f64,
        PhClock::Beat => wb,
    };
    let (pu, pl) = if o.eps { (bd.pu, bd.pl) } else { (bd.pl, bd.pu) };
    PhotinoBand { pu, pl, w, z: photino_zph(list, l, o) }
}

/// GY-S2: `(|angle(W_P(l)) - w_B|, |tr M - tr W_P^-1| of the first arm's monodromy at t = nb - 1, max |M - W_P^-1|, |angle(M) - w_B|,
/// |nb * PhotinoBand.w - w_B|)`. On `F` the first is `<= 1e-12`; for arm P the second and third are `<= 1e-12`; the fourth is the band-phase
/// clause (the per-frame squares differ by up to `4.9e-3`); the fifth fails for the beat-clock photino (PP8).
pub fn photino_s2_residuals(list: &[Sub], l: [f64; 3], o: &YOpts3) -> [f64; 5] {
    let nb = nblocks(list);
    let (w, wb) = photino_beat(list, l);
    let steps = photino_steps(list, l, o);
    let m = mono_of(&steps[0], nb - 1);
    let winv = w.adj();
    let d = m.sub(winv);
    let tr = (half_tr(m) - half_tr(winv)).norm2().sqrt();
    let pb = photino_band(list, l, o);
    [(su2_angle(w) - wb).abs(), tr, max_abs(d), (su2_angle(m) - wb).abs(), (pb.w * nb as f64 - wb).abs()]
}

// ---------------------------------------------------------------------------------------------------------------------
// The loop and the contact (section 1.4)
// ---------------------------------------------------------------------------------------------------------------------

/// `(A_out(b), C_in(b))` per block: `A_out(b) = B_0 ... B_{b-1}`, `C_in(b) = B_b ... B_{nb-1}` at `p` (one block: `1` and `U(p)`).
pub fn chains(list: &[Sub], p: [f64; 3], _o: &YOpts3) -> Vec<(M2, M2)> {
    let bm = block_mats(list, p);
    let nb = bm.len();
    (0..nb)
        .map(|b| {
            let mut a = M2::id();
            for u in 0..b {
                a = a.mul(bm[u]);
            }
            let mut c = M2::id();
            for u in b..nb {
                c = c.mul(bm[u]);
            }
            (a, c)
        })
        .collect()
}

/// The two scalar coefficients of `N_t(delta)` for the monodromy phase `w` (eigenvalue `e^{-iw}` on `P_u`), the selectron phase `om`, the
/// photino factor `zph` and the frame fugacity `z` (`a = z e^{i om}`, `b = z e^{-i om}`, `q = 1/a`):
/// `N_t(delta) = T(r') P_u cu + T(-n0) P_l ch`, `r' = delta mod nb in {1..nb}`, `n0 = (-delta) mod nb in {0..nb-1}`,
/// `cu = z^delta zph/(2 sin om) q^{r'}/(1 - q^nb e^{-iw})`,
/// `ch = -z^delta zph/(2 sin om) b^{n0}/(1 - b^nb e^{-iw})` (inside).
/// Outside closing: the hole factor `(1/(2 sin om)) b^{n0}/(1 - b^nb e^{-iw})` is replaced by the same sum written over the `nb` roots
/// `rho_r = e^{i(w + 2 pi r)/nb}` of the monodromy (`= (1/nb) sum_r rho_r^{n0+1} /(2 sin om (rho_r - b))`) and each pole term moved to the
/// outside form `1/(2 sin om (rho - a)) - i z/((rho - a)(rho - b))` of `lorentz2::pole_coeffs` (identical algebraically; stake 1.4, "two closings").
fn pair_scalars(nb: usize, z: C, om: f64, w: f64, zph: f64, delta: i64, closing: Closing, o: &YOpts3) -> (C, C) {
    let nbi = nb as i64;
    let amp = 1.0 / (2.0 * om.sin());
    let a = z * C::exp_i(om);
    let b = z * C::exp_i(-om);
    let swap = o.swap_pole && closing == Closing::Inside;
    let q = if o.swap_pole { b.inv() } else { a.inv() };
    let bb = if swap { a } else { b };
    let r1 = (delta - 1).rem_euclid(nbi) + 1;
    let n0 = (-delta).rem_euclid(nbi);
    let ew = C::exp_i(-w);
    let zd = match o.weight {
        Weight::ZJ => cpow_i(z, delta),
        Weight::ZTau => C::ONE,
    };
    let cu = (zd * cpow_i(q, r1) * (C::ONE - cpow_i(q, nbi) * ew).inv()).scale(zph * amp);
    let ch = match closing {
        Closing::Inside => -(zd * cpow_i(bb, n0) * (C::ONE - cpow_i(bb, nbi) * ew).inv()).scale(zph * amp),
        Closing::Outside => {
            let mut s = C::ZERO;
            for r in 0..nb {
                let rho = C::exp_i((w + 2.0 * PI * r as f64) / nb as f64);
                let t = (rho - a).inv().scale(amp) - (C::I * z) * ((rho - a) * (rho - b)).inv();
                s = s + cpow_i(rho, n0 + 1) * t;
            }
            -(zd * s).scale(zph / nb as f64)
        }
    };
    (cu, ch)
}

/// The pair coefficients (particle, hole) of the closed form of `sum_J Z^{-J} D_sel(|nb J + delta|; k) K(nb J + delta; l)` for the
/// first arm at the reference slot `t = nb - 1`: `N = T(r') P_u cu + T(-n0) P_l ch` (see `pair_scalars`). NOTE: `z` is the FRAME fugacity.
pub fn pair_coeffs(list: &[Sub], z: C, k: [f64; 3], l: [f64; 3], delta: i64, closing: Closing, o: &YOpts3) -> (C, C) {
    let nb = nblocks(list);
    let ad = arm_data(list, l, o);
    let om = sel_phase_o(list, k, o);
    pair_scalars(nb, z, om, ad[0].bands[nb - 1].w, photino_zph(list, l, o), delta, closing, o)
}

/// The loop's pair terms `-coupling2 * sel_sign * A_out(bo) N_{t(bi)}(delta) C_in(bi)` (averaged over the arms), index `bo * nb + bi`; excluded sites are zero.
fn pair_terms_c(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts3) -> Vec<M2> {
    require_after(o);
    let nb = nblocks(list);
    let nbi = nb as i64;
    let k = sub3(p, l);
    let om = sel_phase_o(list, k, o);
    let zph = photino_zph(list, l, o);
    let arms = arm_data(list, l, o);
    let ch = chains(list, p, o);
    let pref = -o.coupling2 * o.sel_sign / arms.len() as f64;
    let mut out = vec![M2::ZERO; nb * nb];
    for bo in 0..nb {
        for bi in 0..nb {
            if !site_on(o, bo, bi) {
                continue;
            }
            let delta = bi as i64 - bo as i64;
            let t = nb - 1 - bi;
            let r1 = (delta - 1).rem_euclid(nbi) + 1;
            let n0 = (-delta).rem_euclid(nbi);
            let mut acc = M2::ZERO;
            for arm in &arms {
                let bd = arm.bands[t];
                let (cu, chh) = pair_scalars(nb, z, om, bd.w, zph, delta, closing, o);
                let (pu, pl) = if o.eps { (bd.pu, bd.pl) } else { (bd.pl, bd.pu) };
                let n = transport(&arm.phi, t, r1).mul(pu).sc(cu).add(transport(&arm.phi, t, -n0).mul(pl).sc(chh));
                acc = acc.add(n);
            }
            out[bo * nb + bi] = ch[bo].0.mul(acc).mul(ch[bi].1).sc(C::new(pref, 0.0));
        }
    }
    out
}

/// The loop at the complex frame fugacity `z`.
pub fn sigma_y_loop_c(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts3) -> M2 {
    let mut tot = M2::ZERO;
    for t in pair_terms_c(list, z, p, l, closing, o) {
        tot = tot.add(t);
    }
    tot
}

/// The loop at the real beat fugacity `z_beat` (`z = z_beat^(1/nb)`).
pub fn sigma_y_loop_l(list: &[Sub], z_beat: f64, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts3) -> M2 {
    let z = C::new(z_beat.powf(1.0 / nblocks(list) as f64), 0.0);
    sigma_y_loop_c(list, z, p, l, closing, o)
}

/// The contact `-(coupling2/2) sel_sign * contact * (sites) Z_ph/(2 sin Omega~) U_P(p)`, `-nb Z_ph/(2 sin Omega~) U_P(p)` at the ruled values.
pub fn sigma_y_contact_l(list: &[Sub], p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2 {
    require_after(o);
    let k = sub3(p, l);
    let c = -0.5 * o.coupling2 * o.sel_sign * site_count(list, o) * photino_zph(list, l, o) * selectron_amp(list, k, o) * o.contact;
    walk_matrix(list, p).sc(C::new(c, 0.0))
}

/// Loop (inside closing) plus contact at the real beat fugacity.
pub fn sigma_y_total_l(list: &[Sub], z_beat: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2 {
    sigma_y_loop_l(list, z_beat, p, l, Closing::Inside, o).add(sigma_y_contact_l(list, p, l, o))
}

/// Loop (inside closing) plus contact at the complex FRAME fugacity `z`, for GY-R2.
pub fn sigma_y_c(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2 {
    sigma_y_loop_c(list, z, p, l, Closing::Inside, o).add(sigma_y_contact_l(list, p, l, o))
}

/// The time-domain reference (section 1.4: "the definition is the time-domain sum"), written from the kernel and the explicit transports with
/// no use of the closed form's monodromy relation: for every pair, the particle terms `tau = r' + nb m` (`m < window`, then the geometric remainder
/// `last R/(1 - R)`, `R = z^-nb e^{-i Omega~ nb} e^{-iw}`; window `t_max/nb + 1`, three terms when `|R| > 1`) and the hole terms
/// `tau = -(n0 + nb m)`, `m <= t_max/nb + 1`, each with the weight `z^{delta - tau} D_sel(|tau|) Z_ph T(tau) P`. Plus the contact. `z` is the FRAME fugacity.
/// As `lorentz3_ref::sigma_ref`, the particle remainder is closed-form, so this tests the particle sum only through the explicit window.
pub fn sigma_y_ref(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], t_max: usize, o: &YOpts3) -> M2 {
    require_after(o);
    let nb = nblocks(list);
    let nbi = nb as i64;
    let k = sub3(p, l);
    let om = sel_phase_o(list, k, o);
    let amp = 1.0 / (2.0 * om.sin());
    let zph = photino_zph(list, l, o);
    let arms = arm_data(list, l, o);
    let ch = chains(list, p, o);
    let pref = -o.coupling2 * o.sel_sign / arms.len() as f64;
    let wz = |delta: i64, tau: i64| -> C {
        let e = match o.weight {
            Weight::ZJ => delta - tau,
            Weight::ZTau => -tau,
        };
        cpow_i(z, e) * C::exp_i(-om * tau.abs() as f64).scale(amp)
    };
    let mut tot = M2::ZERO;
    for bo in 0..nb {
        for bi in 0..nb {
            if !site_on(o, bo, bi) {
                continue;
            }
            let delta = bi as i64 - bo as i64;
            let t = nb - 1 - bi;
            let r1 = (delta - 1).rem_euclid(nbi) + 1;
            let n0 = (-delta).rem_euclid(nbi);
            let mut acc = M2::ZERO;
            for arm in &arms {
                let bd = arm.bands[t];
                let (pu, pl) = if o.eps { (bd.pu, bd.pl) } else { (bd.pl, bd.pu) };
                let ratio = cpow_i(z, -nbi) * C::exp_i(-om * nb as f64) * C::exp_i(-bd.w);
                let jwin = t_max / nb + 1;
                let jexp = if ratio.norm2() <= 1.0 { jwin } else { jwin.min(3) };
                let mut part = M2::ZERO;
                let mut last = M2::ZERO;
                for m in 0..jexp {
                    let tau = r1 + nbi * m as i64;
                    let term = transport(&arm.phi, t, tau).mul(pu).sc(wz(delta, tau));
                    part = part.add(term);
                    last = term;
                }
                let tail = last.sc(ratio * (C::ONE - ratio).inv());
                let mut hole = M2::ZERO;
                for m in 0..=(t_max / nb + 1) {
                    let tau = -(n0 + nbi * m as i64);
                    hole = hole.add(transport(&arm.phi, t, tau).mul(pl).sc(wz(delta, tau)));
                }
                acc = acc.add(part.add(tail).sub(hole).sc(C::new(zph, 0.0)));
            }
            tot = tot.add(ch[bo].0.mul(acc).mul(ch[bi].1).sc(C::new(pref, 0.0)));
        }
    }
    tot.add(sigma_y_contact_l(list, p, l, o))
}

// ---------------------------------------------------------------------------------------------------------------------
// Pointwise gates
// ---------------------------------------------------------------------------------------------------------------------

/// GY-T2 / gate 3 of section 2.0: `|(1/2) tr Sigma^Y(1, 0; l)| / max(1, 1/sin Omega~(-l))`; passes at `<= 1e-13`.
pub fn node_residual_y(list: &[Sub], l: [f64; 3], o: &YOpts3) -> f64 {
    let c = half_tr(sigma_y_total_l(list, 1.0, [0.0; 3], l, o));
    let om = sel_phase_o(list, neg3(l), o);
    c.norm2().sqrt() / (1.0f64).max(1.0 / om.sin())
}

/// The block that is moved by the shift lemma, to the front: `[B_{nb-1}, B_0, .., B_{nb-2}]` (labels kept with their blocks).
pub fn rotate_list(list: &[Sub]) -> Vec<Sub> {
    let bl = frame_blocks(list);
    let (s, e) = bl[bl.len() - 1];
    let mut v: Vec<Sub> = list[s..e].to_vec();
    v.extend_from_slice(&list[..s]);
    v
}

/// GY-SH / gates 1: RESIDUE3 Step 3 for `Sigma^Y`: `max | Sigma_{L'}(Z, P; l) - F3(P) [Sigma_L + Delta_Y] F3(P)^-1 |`, `L'` the list with its last
/// block moved to the front, `F3 = B_{nb-1}(P)`, `Delta_Y = (Z^-1 S_i2 U(P) - S_i2) + (Z U(P)^-1 S_o2 - S_o2) + (U(P)^-1 S_22 U(P) - S_22)`,
/// `S_i2` the pair terms with `bi = nb-1`, `bo != nb-1`; `S_o2` with `bo = nb-1`, `bi != nb-1`; `S_22` the pair `(nb-1, nb-1)`. `z` is the BEAT fugacity.
/// Plain conjugation (no `Delta_Y`) and the lemma without the `Z^-1`, `Z` factors are exposed through `shift_lemma_variants_y`.
pub fn shift_lemma_residual_y(list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> f64 {
    shift_lemma_variants_y(list, z, p, l, o)[0]
}

/// `[with Delta_Y, without the Z^-1 and Z factors (expected 0.26 for arm P), plain conjugation (expected 1.9)]`.
pub fn shift_lemma_variants_y(list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> [f64; 3] {
    let nb = nblocks(list);
    let zf = C::new(z.powf(1.0 / nb as f64), 0.0);
    let terms = pair_terms_c(list, zf, p, l, Closing::Inside, o);
    let sig = |li: &[Sub]| sigma_y_total_l(li, z, p, l, o);
    let last = nb - 1;
    let mut s_i2 = M2::ZERO;
    let mut s_o2 = M2::ZERO;
    for b in 0..last {
        s_i2 = s_i2.add(terms[b * nb + last]); // bo = b, bi = last
        s_o2 = s_o2.add(terms[last * nb + b]); // bo = last, bi = b
    }
    let s_22 = terms[last * nb + last];
    let u = walk_matrix(list, p);
    let ui = u.adj();
    let zc = C::new(z, 0.0);
    let zi = C::new(1.0 / z, 0.0);
    let delta = s_i2.mul(u).sc(zi).sub(s_i2).add(ui.mul(s_o2).sc(zc).sub(s_o2)).add(ui.mul(s_22).mul(u).sub(s_22));
    let delta_nofac = s_i2.mul(u).sub(s_i2).add(ui.mul(s_o2).sub(s_o2)).add(ui.mul(s_22).mul(u).sub(s_22));
    let f3 = block_mats(list, p)[last];
    let f3i = f3.adj();
    let sl = sig(list);
    let sr = sig(&rotate_list(list));
    let conj = |m: M2| f3.mul(m).mul(f3i);
    [
        max_abs(sr.sub(conj(sl.add(delta)))),
        max_abs(sr.sub(conj(sl.add(delta_nofac)))),
        max_abs(sr.sub(conj(sl))),
    ]
}

/// `pi l = (l_2, l_0, l_1)`, the cyclic permutation of the axes of gate 2.
pub fn cycle_perm(l: [f64; 3]) -> [f64; 3] {
    [l[2], l[0], l[1]]
}

/// Gate 2 of section 2.0: `S_j(l) = sum_{n=0}^{2} g_j(pi^n l)` with the fixed derivative step `h` (REPORT: `1e-3`); returns `(spread, S)`,
/// `spread = max_j S_j - min_j S_j`.
pub fn cycle_summed_y(list: &[Sub], l: [f64; 3], o: &YOpts3, h: f64) -> (f64, [f64; 3]) {
    let l1 = cycle_perm(l);
    let l2 = cycle_perm(l1);
    let (a, b, c) = (g_y_h(list, l, o, h, h), g_y_h(list, l1, o, h, h), g_y_h(list, l2, o, h, h));
    let s = [a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]];
    let mx = s[0].max(s[1]).max(s[2]);
    let mn = s[0].min(s[1]).min(s[2]);
    (mx - mn, s)
}

/// The scan quantity of section 1.6 (REPORT 10): `|1 - e^{-i(Omega_P(-l) + w_B)}| / dist(l, {0, six fold points})`, to be `>= 0.1` on `F`.
pub fn scan_ratio(list: &[Sub], l: [f64; 3]) -> f64 {
    let t = omega_of(walk_matrix(list, neg3(l))) + 2.0 * omega_of(walk_matrix(list, half3(l)));
    let num = (C::ONE - C::exp_i(-t)).norm2().sqrt();
    let mut d = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
    for a in 0..3 {
        for s in [1.0, -1.0] {
            let mut c = [0.0; 3];
            c[a] = s * PI / 3.0;
            let dd = sub3(l, c);
            d = d.min((dd[0] * dd[0] + dd[1] * dd[1] + dd[2] * dd[2]).sqrt());
        }
    }
    num / d
}

// ---------------------------------------------------------------------------------------------------------------------
// The route R integrand
// ---------------------------------------------------------------------------------------------------------------------

/// The derivative steps of the evaluator (`steps`): `(h_Z, h_p)` with `rho_res = min(t, 2 pi - t)`, `t = w_B + Omega_P(-l)`;
/// `h_Z = 0.01 rho_res`, `h_p = 0.01 min(|v(-l)|, rho_res)`, times `fac`.
pub fn y_steps(list: &[Sub], l: [f64; 3], fac: f64) -> (f64, f64) {
    let wb = 2.0 * omega_of(walk_matrix(list, half3(l)));
    let m = walk_matrix(list, neg3(l));
    let (v, _) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let t = wb + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    let hz = (0.01 * rho).clamp(1e-13, 0.02) * fac;
    // the selectron pole sits at p = l, a distance |l| away: a 5-point stencil of step h errs by about 4 (h/|l|)^4 relative, so h <= 0.003 |l|
    let ln = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
    let hp = (0.01 * vn.min(rho)).min(0.003 * ln).clamp(1e-12, 0.02) * fac;
    (hz, hp)
}

/// `g^Y_j = (1/2) Re tr d_Z Sigma^Y(Z, 0; l)|_{Z=1} + Re[(i/3) d_{p_j} c_j^Y(1, p; l)]_{p=0}` with 5-point stencils of steps `hz`, `hp`
/// (`A` part plus `B_j` part, as the evaluator's `derivative`).
pub fn g_y_h(list: &[Sub], l: [f64; 3], o: &YOpts3, hz: f64, hp: f64) -> [f64; 3] {
    let (a, b) = ab_y_h(list, l, o, hz, hp);
    [a + b[0], a + b[1], a + b[2]]
}

/// `(a, [b_j])` with `g_j = a + b_j`: `a = Re (1/2) tr d_Z Sigma^Y|_{Z=1,p=0}`, `b_j = Re[(i/3) d_{p_j} c_j^Y] = -Im(d_{p_j} c_j)/3`, steps `hz`, `hp`.
pub fn ab_y_h(list: &[Sub], l: [f64; 3], o: &YOpts3, hz: f64, hp: f64) -> (f64, [f64; 3]) {
    let fz = |z: f64| half_tr(sigma_y_total_l(list, z, [0.0; 3], l, o));
    let dz = st5(fz(1.0 + 2.0 * hz), fz(1.0 + hz), fz(1.0 - hz), fz(1.0 - 2.0 * hz), hz);
    let mut b = [0.0; 3];
    for j in 0..3 {
        let fc = |p: f64| {
            let mut pv = [0.0; 3];
            pv[j] = p;
            half_tr(M2::sigma(j).mul(sigma_y_total_l(list, 1.0, pv, l, o)))
        };
        let dc = st5(fc(2.0 * hp), fc(hp), fc(-hp), fc(-2.0 * hp), hp);
        b[j] = -dc.im / 3.0;
    }
    (dz.re, b)
}

/// `(a, [b_j])` with the evaluator's steps.
pub fn ab_y(list: &[Sub], l: [f64; 3], o: &YOpts3) -> (f64, [f64; 3]) {
    let (hz, hp) = y_steps(list, l, 1.0);
    ab_y_h(list, l, o, hz, hp)
}

/// `g^Y_j(l)` with the evaluator's steps.
pub fn g_y(list: &[Sub], l: [f64; 3], o: &YOpts3) -> [f64; 3] {
    let (hz, hp) = y_steps(list, l, 1.0);
    g_y_h(list, l, o, hz, hp)
}

/// The integrand of the ladder's `A_Y` at `l` (readout of `LORENTZ3C_STAKE.md` section 1): `-Re (1/2) tr[Sigma^Y(Z,0;l) - Sigma^Y(1,0;l)]/(Z - 1)`, `Z = e^{-nb mu}`.
pub fn a_y_point(list: &[Sub], mu: f64, l: [f64; 3], o: &YOpts3) -> f64 {
    let za = (-(nblocks(list) as f64) * mu).exp();
    -half_tr(sigma_y_total_l(list, za, [0.0; 3], l, o).sub(sigma_y_total_l(list, 1.0, [0.0; 3], l, o))).re / (za - 1.0)
}

/// The integrand of the ladder's `B_Y,j` at `l`: `Re[ i (c_j(p) - c_j(-p)) ] 0.5/v_j`, `Z_B = e^{-0.6 nb mu}`, `p = 0.8 mu e_j`, `v_j` from `vs_of(walk_matrix(list, p))`.
pub fn b_y_point(list: &[Sub], j: usize, mu: f64, l: [f64; 3], o: &YOpts3) -> f64 {
    let zb = (-(nblocks(list) as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let v = vs_of(walk_matrix(list, p)).0[j];
    let cj = |pp: [f64; 3]| half_tr(M2::sigma(j).mul(sigma_y_total_l(list, zb, pp, l, o)));
    let d = cj(p) - cj(neg3(p));
    (C::I * d).re * 0.5 / v
}

/// `A_Y(mu)` as the sum of `a_y_point` over a weighted point set `(l, weight)` (the weights integrate `d^3 l` over `F`, as the evaluator's `Pt`),
/// normalised by `1/(2 pi)^3` and times `e^2`. The region `F` is not a box, so the library has no cubature of its own for it.
pub fn big_a_piece_y(list: &[Sub], mu: f64, o: &YOpts3, pts: &[([f64; 3], f64)]) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let mut s = 0.0;
    for (l, w) in pts {
        s += w * a_y_point(list, mu, *l, o);
    }
    PieceVal { re: s * NORM * o.e * o.e, im: 0.0, boxes: pts.len() as u64, capped: 0 }
}

/// `B_Y,j(mu)` as the sum of `b_y_point` over a weighted point set (see `big_a_piece_y`).
pub fn big_b_piece_y(list: &[Sub], j: usize, mu: f64, o: &YOpts3, pts: &[([f64; 3], f64)]) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let mut s = 0.0;
    for (l, w) in pts {
        s += w * b_y_point(list, j, mu, *l, o);
    }
    PieceVal { re: s * NORM * o.e * o.e, im: 0.0, boxes: pts.len() as u64, capped: 0 }
}

/// Zone integrals of LORENTZ2's own form, for `frame_list()` (GY-N1 stored pieces, G3Y(i) integrated): `A_Y(mu) = -[(1/2) tr Sigma^Y(Z,0) - (1/2) tr Sigma^Y(1,0)]/(Z-1)`
/// from the loop (the contact cancels), `Z = e^{-nb mu}`, ball of radius `0.45 mu` at `l = 0`; returns (real, imaginary).
pub fn big_a_zone_y(list: &[Sub], mu: f64, closing: Closing, o: &YOpts3, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    let zb = (-(nblocks(list) as f64) * mu).exp();
    let f = |l: [f64; 3]| {
        let d = sigma_y_loop_l(list, zb, [0.0; 3], l, closing, o).sub(sigma_y_loop_l(list, 1.0, [0.0; 3], l, closing, o));
        let c = half_tr(d);
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    (-c.value[0] * s / (zb - 1.0), -c.value[1] * s / (zb - 1.0))
}

/// `B_Y,j(mu) = i (1/2) tr(sigma_j Sigma^Y(Z_B, 0.8 mu e_j))/v_j` over the zone (LORENTZ2's `big_b_y`), `Z_B = e^{-0.6 nb mu}`, balls at `l = 0` and `l = p`.
pub fn big_b_zone_y(list: &[Sub], j: usize, mu: f64, closing: Closing, o: &YOpts3, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let zb = (-(nblocks(list) as f64) * 0.6 * mu).exp();
    let f = |l: [f64; 3]| {
        let m = sigma_y_loop_l(list, zb, p, l, closing, o).add(sigma_y_contact_l(list, p, l, o));
        let c = half_tr(M2::sigma(j).mul(m));
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &[[0.0; 3], p], 0.45 * (0.8 * mu), tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    let sj = C::new(c.value[0] * s, c.value[1] * s);
    let vj = vs_of(walk_matrix(list, p)).0[j];
    let b = C::I * sj * C::new(1.0 / vj, 0.0);
    (b.re, b.im)
}

/// The sphere measurement (LORENTZ-1R, `64 x 128`, CG6's code with `Sigma^Y`) at `centre`, units `1/(16 pi^2)`, `mu = 1e-7` by the caller:
/// per radius `s = 4e-3, 2e-3, 1e-3` the shell values, then the Richardson combination `(8 c(1e-3) - 6 c(2e-3) + c(4e-3))/3`.
/// Returns `(G_A, [G_B,0, G_B,1, G_B,2])` in the route-R sign (the `g = a + b` convention: `G_A = G_B,j = -2` at the origin, `G_delta,j = G_A - G_B,j = 0`).
pub fn sphere_y(list: &[Sub], centre: [f64; 3], mu: f64, o: &YOpts3) -> (f64, [f64; 3]) {
    let c4 = sphere_shell_y(list, centre, 4e-3, mu, o);
    let c2 = sphere_shell_y(list, centre, 2e-3, mu, o);
    let c1 = sphere_shell_y(list, centre, 1e-3, mu, o);
    let mut gq = [0.0; 4];
    for n in 0..4 {
        gq[n] = (8.0 * c1[n] - 6.0 * c2[n] + c4[n]) / 3.0;
    }
    (gq[0], [gq[1], gq[2], gq[3]])
}

/// One shell of the sphere measurement: `[G_A, G_B,0, G_B,1, G_B,2]` at radius `s`.
pub fn sphere_shell_y(list: &[Sub], c: [f64; 3], s: f64, mu: f64, o: &YOpts3) -> [f64; 4] {
    let nb = nblocks(list) as f64;
    let (nth, nph) = (64, 128);
    let (x, w) = gauss_legendre(nth);
    let zb1 = (-nb * mu).exp() - 1.0;
    let zb = (-nb * 0.6 * mu).exp();
    let unit = 1.0 / (16.0 * PI * PI);
    let mut out = [0.0f64; 4];
    for i in 0..nth {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.37) / nph as f64;
            let l = [c[0] + s * st * ph.cos(), c[1] + s * st * ph.sin(), c[2] + s * x[i]];
            if l.iter().any(|v| v.abs() > PI) {
                continue;
            }
            let wt = w[i] * 2.0 * PI / nph as f64 * s * s * s / (8.0 * PI * PI * PI) / unit;
            let d = sigma_y_total_l(list, zb1 + 1.0, [0.0; 3], l, o).sub(sigma_y_total_l(list, 1.0, [0.0; 3], l, o));
            out[0] += wt * half_tr(d).re / zb1;
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let m = neg3(p);
                let cp = half_tr(M2::sigma(j).mul(sigma_y_total_l(list, zb, p, l, o)));
                let cm = half_tr(M2::sigma(j).mul(sigma_y_total_l(list, zb, m, l, o)));
                let v = vs_of(walk_matrix(list, p)).0;
                out[1 + j] -= wt * (C::I * (cp - cm) * C::new(0.5 / v[j], 0.0)).re;
            }
        }
    }
    out
}

/// The origin constant at general `(kappa, xi, p)` (REPORT_CY): `C_Y = (1/(16 pi^2)) { ln[kappa^2/(xi^2 + (3p)^2)] - 2/3 }`.
pub fn origin_constant_y_at(kappa: f64, xi: f64, p: f64) -> f64 {
    ((kappa * kappa / (xi * xi + 9.0 * p * p)).ln() - 2.0 / 3.0) / (16.0 * PI * PI)
}

/// `C_Y` at the stake's readout `(kappa, xi, p) = (3, 1.8, 0.8)`, where the logarithm vanishes: `-1/(24 pi^2)` (with the plant values of PP13, PP13b, PP13c).
pub fn origin_constant_y(o: &YOpts3) -> f64 {
    let c = -1.0 / (24.0 * PI * PI);
    match o.c_y {
        CyPlant::Derived => c,
        CyPlant::GaugeSign => -c,
        CyPlant::Zero => 0.0,
        CyPlant::Doubled => 2.0 * c,
        CyPlant::Halved => 0.5 * c,
    }
}

/// `I_0^Y`, the origin's contribution to `int g d^3 l` in raw units: `8 pi^3 C_Y` (`-pi/3 = -1.047198` at the readout).
pub fn origin_integral_y(o: &YOpts3) -> f64 {
    8.0 * PI * PI * PI * origin_constant_y(o)
}

// ---------------------------------------------------------------------------------------------------------------------
// Deterministic samplers for the pointwise gates
// ---------------------------------------------------------------------------------------------------------------------

/// A linear congruential stream (the repository's, as the evaluator's `Lcg`). The stake's seed 20261203 is a numpy stream: it is not reproduced.
pub struct Lcg3(pub u64);

impl Lcg3 {
    pub fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    pub fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
}

/// `n` points of `F` as the REPORT drew them: uniform in `[-1, 1]^3`, kept if `0.25 < |l| < 0.95` and `s(l/2) > 0.1`.
pub fn sample_f(list: &[Sub], n: usize, rng: &mut Lcg3) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    while v.len() < n {
        let l = [rng.s(1.0), rng.s(1.0), rng.s(1.0)];
        let r = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
        if r > 0.25 && r < 0.95 && s_band(list, l) > 0.1 {
            v.push(l);
        }
    }
    v
}

/// `n` triples `(Z, P, l)` for gate 1: `Z = exp(-U[0, 0.4])`, `P` in `[-0.25, 0.25]^3`, `l` a point of `F`.
pub fn sample_gate1(list: &[Sub], n: usize, seed: u64) -> Vec<(f64, [f64; 3], [f64; 3])> {
    let mut rng = Lcg3(seed);
    let ls = sample_f(list, n, &mut rng);
    ls.into_iter()
        .map(|l| {
            let z = (-0.4 * rng.u()).exp();
            let p = [rng.s(0.25), rng.s(0.25), rng.s(0.25)];
            (z, p, l)
        })
        .collect()
}

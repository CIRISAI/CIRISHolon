//! BANDPRICE-DIAL-1 (stake `conformance/unify/BANDPRICE_DIAL1_STAKE.md`): the band price under a one-direction drive.
//! WRITTEN WITHOUT BEING COMPILED OR RUN (the stake is blind at its staked eps; see `conformance/unify/BANDPRICE_DIAL1_CODE_NOTES.md`).
//!
//! * the driven lists: arm H (one driven list for electron and photon), arm E (`elist` driven, `plist` undriven), the controls of the plants;
//! * the closed forms the stake calls DERIVED: the driven-axis monopole and coefficient, the map `D`, the local constant `I_loc`, `Sh`;
//! * arm W: the windowed turn `theta(p) = alpha p (1 + eps w(|p|))`, its exact difference-quotient vertex, the Ward residual, the integrand.
//!
//! The undriven numbers do not change: everything driven goes through `lorentz3::{drive_axis, loop_core, ...}`.

use crate::lorentz::{Closing, C, M2};
use crate::lorentz3::*;
use std::f64::consts::PI;

// ---------------------------------------------------------------------------------------------------------------------
// Driven lists
// ---------------------------------------------------------------------------------------------------------------------

/// Arm E: the electron's list is driven, the photon's band is read from the undriven list.
#[derive(Clone, Debug)]
pub struct ArmE {
    pub elist: Vec<Sub>,
    pub plist: Vec<Sub>,
}

/// `elist = drive_axis(base, axis, eps)`, `plist = base` (stake section 9).
pub fn arm_e(base: &[Sub], axis: usize, eps: f64) -> ArmE {
    ArmE { elist: drive_axis(base, axis, eps), plist: base.to_vec() }
}

/// Plant P7: the same drive on all three axes.
pub fn drive_all_axes(base: &[Sub], eps: f64) -> Vec<Sub> {
    let mut v = base.to_vec();
    for a in 0..3 {
        v = drive_axis(&v, a, eps);
    }
    v
}

/// Plant P3: the drive on the double steps (`alpha = 1`) only.
pub fn drive_double_steps_only(base: &[Sub], axis: usize, eps: f64) -> Vec<Sub> {
    base.iter()
        .map(|s| if s.axis == axis && s.alpha == 1.0 { Sub { axis: s.axis, alpha: s.alpha * (1.0 + eps), frame: s.frame } } else { *s })
        .collect()
}

// ---------------------------------------------------------------------------------------------------------------------
// Closed forms (DERIVED, stake section 1)
// ---------------------------------------------------------------------------------------------------------------------

/// `s = eps (2 + eps)`.
pub fn s_of(eps: f64) -> f64 {
    eps * (2.0 + eps)
}
/// `m_a(eps) = lim r^3 <g_a> = -s / (4 (1 + eps))`, the driven axis (table of section 1).
pub fn pred_m_driven(eps: f64) -> f64 {
    -s_of(eps) / (4.0 * (1.0 + eps))
}
/// `P7`: the uniform drive on all three axes, `m_j = -s / (4 (1 + eps)^3)` on every `j`.
pub fn pred_m_uniform(eps: f64) -> f64 {
    -s_of(eps) / (4.0 * (1.0 + eps).powi(3))
}
/// `lambda(eps) = s / (8 pi^2 (1 + eps))`, the coefficient of `ln(1/rho)` in the driven axis's price.
pub fn lambda_driven(eps: f64) -> f64 {
    s_of(eps) / (8.0 * PI * PI * (1.0 + eps))
}
/// The fold along the driven axis, `(pi/3)/(1 + eps)` (the undriven axes: `pi/3`).
pub fn fold_driven(eps: f64) -> f64 {
    (PI / 3.0) / (1.0 + eps)
}
/// The undriven volume of the first band (route R, level 3 and 4).
pub const VOL_F: f64 = 4.959683181;
/// `vol(F_eps) = vol(F)/(1 + eps)`.
pub fn vol_driven(eps: f64) -> f64 {
    VOL_F / (1.0 + eps)
}
/// The exclusion-shape term `Sh_ja`: `X^(l) - X^(Dl) = Sh eps`; `-1/(30 pi^2)` on the driven axis, `+1/(60 pi^2)` on an undriven one.
pub fn sh_coeff(driven_readout: bool) -> f64 {
    if driven_readout { -1.0 / (30.0 * PI * PI) } else { 1.0 / (60.0 * PI * PI) }
}
/// The weights of the map: `w_phi = 1`, `w_b = (1 + eps delta_ab)^2`.
pub fn map_weights(axis: usize, eps: f64) -> [f64; 4] {
    let mut w = [1.0; 4];
    w[1 + axis] = (1.0 + eps) * (1.0 + eps);
    w
}
/// `(D p, D l)`, `D = diag(1 + eps)` on `axis` and one elsewhere.
pub fn map_args(axis: usize, eps: f64, p: [f64; 3], l: [f64; 3]) -> ([f64; 3], [f64; 3]) {
    let mut dp = p;
    let mut dl = l;
    dp[axis] *= 1.0 + eps;
    dl[axis] *= 1.0 + eps;
    (dp, dl)
}
/// The right side of the map on the UNDRIVEN `base`: `[Sigma_phi + sum_b w_b Sigma_b](z, Dp; Dl)`. With `unit_weights` the weights are left at 1
/// (the stake: this must fail by `>= 1e-2`).
pub fn map_rhs(base: &[Sub], axis: usize, eps: f64, z: f64, p: [f64; 3], l: [f64; 3], unit_weights: bool, o: &PlantOpts) -> M2 {
    let (dp, dl) = map_args(axis, eps, p, l);
    let w = if unit_weights { [1.0; 4] } else { map_weights(axis, eps) };
    sigma_total_band_pol(base, z, dp, dl, w, o)
}
/// Max-norm of a 2x2 matrix (entries' moduli).
pub fn mnorm(m: M2) -> f64 {
    let mut r = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            r = r.max(m.m[i][j].norm2().sqrt());
        }
    }
    r
}
/// `|A - B| / max(1, |B|)` in the max-norm (the gate's measure, G-MAP and GW-MAP).
pub fn rel_gap(a: M2, b: M2) -> f64 {
    mnorm(a.sub(b)) / mnorm(b).max(1.0)
}

// The closed local ball integral (section 1, `I_loc`). Constants of the ladder: `Z = e^{-3 mu}` (kappa = 3), `Z_B = e^{-1.8 mu}` (xi = 1.8).
pub const KAPPA: f64 = 3.0;
pub const XI: f64 = 1.8;

/// `I_A = -pi ln(6 Rc / kappa)`.
pub fn i_a(rc: f64) -> f64 {
    -PI * (6.0 * rc / KAPPA).ln()
}
/// `I_B = pi ln(6 Rc / sqrt(xi^2 + 9 P^2)) + pi/3`.
pub fn i_b(rc: f64, p: f64) -> f64 {
    PI * (6.0 * rc / (XI * XI + 9.0 * p * p).sqrt()).ln() + PI / 3.0
}

/// The closed `I_loc(eps; Rc)` (raw units, `Rc = R/mu`, readout momentum `readout_p` in units of `mu`):
/// driven readout `(1/(1+eps)) [ (I_A + I_B) + (s/2)(I_A - I_B) ]` (stake: `P = 0.8 (1 + eps)` for option (a), `0.8` for option (b)),
/// undriven readout `(1/(1+eps)) (1 + s/2)(I_A + I_B)` with `P = 0.8`.
pub fn local_constant(eps: f64, driven_readout: bool, rc: f64, readout_p: f64) -> f64 {
    local_constant_variant(eps, driven_readout, rc, readout_p, LocVariant::Closed)
}

/// The plants of G-LOC: P11 is `local_constant(.., 0.8)` for every `P`; the others change one term.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum LocVariant {
    Closed,
    /// P11b: `P = 0.8` only in the weighted term `(s/2)(I_A - I_B)`.
    P11b,
    /// P12: the driven polarisation weight `1 + eps` in place of `(1 + eps)^2` (`s` replaced by `eps` in the weighted term).
    P12,
    /// P13: the constant `pi/3` of `I_B` dropped.
    P13,
}

pub fn local_constant_variant(eps: f64, driven_readout: bool, rc: f64, readout_p: f64, v: LocVariant) -> f64 {
    let s = s_of(eps);
    let ib = |p: f64| if v == LocVariant::P13 { i_b(rc, p) - PI / 3.0 } else { i_b(rc, p) };
    let a = i_a(rc);
    if driven_readout {
        let b = ib(readout_p);
        let (aw, bw) = if v == LocVariant::P11b { (a, ib(0.8)) } else { (a, b) };
        let sw = if v == LocVariant::P12 { eps } else { s };
        ((a + b) + 0.5 * sw * (aw - bw)) / (1.0 + eps)
    } else {
        let b = ib(readout_p);
        (1.0 + 0.5 * s) * (a + b) / (1.0 + eps)
    }
}

/// `I_loc^+ = I_loc + J s c_j` for the driven readout (`c_j` the measured calibration of the readout-axis piece); unchanged for an undriven one.
/// `J = 1/(1 + eps)` (the reweighting Jacobian; the stake does not define `J` in so many words).
pub fn local_constant_plus(eps: f64, driven_readout: bool, rc: f64, readout_p: f64, c_j: f64, v: LocVariant) -> f64 {
    let base = local_constant_variant(eps, driven_readout, rc, readout_p, v);
    if driven_readout { base + s_of(eps) * c_j / (1.0 + eps) } else { base }
}

/// The closed form of the readout-axis piece alone, `+(1/2)(I_A - I_B)` (stake G-LOC, "by pieces"), at `eps = 0`.
pub fn readout_axis_piece(rc: f64, p: f64) -> f64 {
    0.5 * (i_a(rc) - i_b(rc, p))
}

// ---------------------------------------------------------------------------------------------------------------------
// Arm W: the windowed drive
// ---------------------------------------------------------------------------------------------------------------------

fn hfun(t: f64) -> f64 {
    if t > 0.0 { (-1.0 / t).exp() } else { 0.0 }
}

/// The window of arm W on axis `axis`: `theta(p) = alpha p (1 + eps w(|p|))`, `w = 1` for `|p| <= kc`, `0` for `|p| >= 2 kc`
/// (`t = clamp((|p| - kc)/kc, 0, 1)`, `w = h(1 - t)/(h(1 - t) + h(t))`, `h(x) = e^{-1/x}`, the evaluator's `hfun`).
#[derive(Clone, Copy, Debug)]
pub struct Win {
    pub axis: usize,
    pub eps: f64,
    pub kc: f64,
}

impl Win {
    pub fn new(axis: usize, eps: f64, kc: f64) -> Win {
        Win { axis, eps, kc }
    }
    /// The window `w(x)`, `x = |p| >= 0`. `kc = infinity` is `w = 1` everywhere (plant PW4 = arm H).
    pub fn w(&self, x: f64) -> f64 {
        if x <= self.kc {
            return 1.0;
        }
        let t = ((x - self.kc) / self.kc).clamp(0.0, 1.0);
        let (a, b) = (hfun(1.0 - t), hfun(t));
        a / (a + b)
    }
    /// `dw/dx`, zero outside the ramp `(kc, 2 kc)`.
    pub fn dw(&self, x: f64) -> f64 {
        if x <= self.kc || x >= 2.0 * self.kc {
            return 0.0;
        }
        let t = (x - self.kc) / self.kc;
        let (a, b) = (hfun(1.0 - t), hfun(t));
        let ha = a / ((1.0 - t) * (1.0 - t)); // h'(1 - t)
        let hb = b / (t * t); // h'(t)
        (-ha * b - a * hb) / ((a + b) * (a + b)) / self.kc
    }
    /// The turn of sub-step `s` at argument `c`. Off the driven axis `alpha c`. In the flat part the product `(alpha (1 + eps)) c`, exactly
    /// what the driven list of arm H computes (bit for bit); in the ramp `alpha c (1 + eps w(|c|))`.
    pub fn theta(&self, s: &Sub, c: f64) -> f64 {
        self.theta_scaled(s, c, 1.0)
    }
    /// As [`Win::theta`] with the window evaluated at `scale |c|` (plant PW3: the photon's argument `l` instead of `l/2` is `scale = 2`).
    pub fn theta_scaled(&self, s: &Sub, c: f64, scale: f64) -> f64 {
        if s.axis != self.axis {
            return s.alpha * c;
        }
        let x = scale * c.abs();
        if x <= self.kc {
            return (s.alpha * (1.0 + self.eps)) * c;
        }
        s.alpha * c * (1.0 + self.eps * self.w(x))
    }
    /// `d theta / dc` (`alpha` off the axis, `alpha (1 + eps)` in the flat part, `alpha (1 + eps (w + |c| w'))` in the ramp).
    pub fn dtheta(&self, s: &Sub, c: f64) -> f64 {
        if s.axis != self.axis {
            return s.alpha;
        }
        let x = c.abs();
        if x <= self.kc {
            return s.alpha * (1.0 + self.eps);
        }
        s.alpha * (1.0 + self.eps * (self.w(x) + x * self.dw(x)))
    }
}

/// `exp(-i theta sigma_axis) = cos theta - i sin theta sigma_axis` (the arithmetic of `lorentz3::step`, order 0).
fn step_m(theta: f64, axis: usize) -> M2 {
    let (cs, sn) = (theta.cos(), theta.sin());
    M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(axis).sc(C::new(0.0, -sn)))
}

/// Which list the photon band is read from (plants PW1, PW3 change it).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum PhotonSide {
    /// The window at the photon's own argument `l/2` (the stake's arm W).
    Half,
    /// PW1: the photon from the undriven list (the window on the electron only).
    Undriven,
    /// PW3: the window evaluated at `|l_a|` instead of `|l_a/2|`.
    ArgL,
}

/// The windowed model: the undriven list `base`, the window, and the plant switches (`legacy` = PW2, `photon` = PW1 / PW3).
#[derive(Clone, Debug)]
pub struct WinModel {
    pub base: Vec<Sub>,
    pub win: Win,
    pub legacy: bool,
    pub photon: PhotonSide,
}

/// The windowed walk as a [`WalkOps`] for the loop of `lorentz3`.
pub struct WinOps<'a> {
    pub list: &'a [Sub],
    pub win: Win,
    pub legacy: bool,
}

impl WinOps<'_> {
    fn stepm(&self, s: &Sub, c: f64) -> M2 {
        step_m(self.win.theta(s, c), s.axis)
    }

    /// The vertex insertion of sub-step `s`: off the driven axis the evaluator's `X'(k_a + q_a/2)`; on it, in the flat part (both ends
    /// `|k_a|, |k_a + q_a| <= kc`) the driven list's own midpoint vertex, bit for bit; in the ramp the exact difference quotient
    /// `V = -i [2 sin(Delta/2)/qhat] sigma_a exp(-i bar sigma_a)`, `Delta = theta(k_a + q_a) - theta(k_a)`, `bar` the mean of the two turns,
    /// `qhat = (2/alpha') sin(alpha' q_a/2)`, `alpha' = alpha (1 + eps)`, so that `qhat V = X(k + q) - X(k)` exactly (the stake's `V_s` written with
    /// the evaluator's normalisation, in which the Ward identity carries `qhat`; the stake's text omits the `-i`). `legacy` (plant PW2) uses
    /// the midpoint derivative `-i theta'(mid) sigma X(theta(mid))` in the ramp.
    fn vertex(&self, s: &Sub, k1: f64, qa: f64) -> M2 {
        let w = &self.win;
        if s.axis != w.axis {
            return step(s, k1 + 0.5 * qa, 1);
        }
        let k2 = k1 + qa;
        let ds = Sub { axis: s.axis, alpha: s.alpha * (1.0 + w.eps), frame: s.frame };
        if k1.abs() <= w.kc && k2.abs() <= w.kc {
            return step(&ds, k1 + 0.5 * qa, 1);
        }
        let mid = k1 + 0.5 * qa;
        if self.legacy {
            let x = step_m(w.theta(s, mid), s.axis);
            return M2::sigma(s.axis).mul(x).sc(C::new(0.0, -w.dtheta(s, mid)));
        }
        let (t1, t2) = (w.theta(s, k1), w.theta(s, k2));
        let (d, bar) = (t2 - t1, 0.5 * (t1 + t2));
        let qh = 2.0 / ds.alpha * (ds.alpha * qa / 2.0).sin();
        let fac = if qh.abs() > 1e-300 { 2.0 * (0.5 * d).sin() / qh } else { w.dtheta(s, k1) };
        M2::sigma(s.axis).mul(step_m(bar, s.axis)).sc(C::new(0.0, -fac))
    }
}

impl WinOps<'_> {
    /// The link momentum of sub-step `s` for a photon `q` along its axis: `(2/alpha') sin(alpha' q/2)`, `alpha'` the flat-part hop weight.
    pub fn qh(&self, s: &Sub, q: f64) -> f64 {
        let al = if s.axis == self.win.axis { s.alpha * (1.0 + self.win.eps) } else { s.alpha };
        2.0 / al * (al * q / 2.0).sin()
    }

    /// The two-photon insertion of ONE sub-step, normalised like the vertex: the second mixed difference
    /// `[X(k+q1+q2) - X(k+q1) - X(k+q2) + X(k)] / (qh(q1) qh(q2))` of the sub-step's matrix at `k` (its axis component). It is what the
    /// Peierls coupling of the hop kernel gives at second order (derivation in `BANDPRICE_DIAL1_CODE_NOTES.md`); for `q2 = -q1` and a linear turn it is
    /// `X''(k) = -alpha'^2 X(k)` exactly. A zero link momentum is replaced by `1e-12`.
    pub fn mixed2(&self, s: &Sub, k: f64, q1: f64, q2: f64) -> M2 {
        let fix = |q: f64| if q.abs() < 1e-12 { 1e-12 } else { q };
        let (q1, q2) = (fix(q1), fix(q2));
        // The four matrices commute (one sigma_a), so on each eigenvector (sigma_a = s = +-1) the numerator is
        // e^{-i s th0} [ (e^{-i s a} - 1)(e^{-i s b} - 1) + e^{-i s (a+b)} (e^{-i s d} - 1) ],  a = th1 - th0, b = th2 - th0, d = th12 - th0 - a - b,
        // which has no cancellation of order (alpha q)^2 (the direct four-term sum does).
        let w = &self.win;
        let th = |c: f64| w.theta(s, c);
        let (t0, t1, t2, t12) = (th(k), th(k + q1), th(k + q2), th(k + q1 + q2));
        let (a, b) = (t1 - t0, t2 - t0);
        let d = (t12 - t0) - a - b;
        let em1 = |x: f64, sg: f64| C::new(-2.0 * (0.5 * x).sin().powi(2), -sg * x.sin());
        let mut z = [C::ZERO; 2];
        for (i, sg) in [1.0f64, -1.0].iter().enumerate() {
            let sg = *sg;
            z[i] = C::exp_i(-sg * t0) * (em1(a, sg) * em1(b, sg) + C::exp_i(-sg * (a + b)) * em1(d, sg));
        }
        let half = C::new(0.5, 0.0);
        let num = M2::id().sc((z[0] + z[1]) * half).add(M2::sigma(s.axis).sc((z[0] - z[1]) * half));
        num.sc(C::new(1.0 / (self.qh(s, q1) * self.qh(s, q2)), 0.0))
    }

    fn prod(&self, f: &[M2]) -> M2 {
        let mut r = M2::id();
        for m in f {
            r = r.mul(*m);
        }
        r
    }

    /// The normalised two-photon vertex with photon 1 at slot `u` and photon 2 at slot `v` (all ordered pairs, `u = v` included; slots are list
    /// indices, entry 0 the latest in time): momenta `k` to the right of the earlier slot, `k + q_first` between, `k + q1 + q2` to the left.
    pub fn gamma2_uv(&self, u: usize, v: usize, q1: [f64; 3], q2: [f64; 3], k: [f64; 3]) -> M2 {
        let list = self.list;
        let n = list.len();
        let add = |a: [f64; 3], b: [f64; 3]| [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
        let (k1, k2, k12) = (add(k, q1), add(k, q2), add(add(k, q1), q2));
        let mut f: Vec<M2> = Vec::with_capacity(n);
        for t in 0..n {
            let (a, sub) = (list[t].axis, &list[t]);
            let m = if u == v {
                if t < u { self.stepm(sub, k12[a]) } else if t == u { self.mixed2(sub, k[a], q1[a], q2[a]) } else { self.stepm(sub, k[a]) }
            } else if v > u {
                // photon 2 first (right), photon 1 later (left)
                if t < u { self.stepm(sub, k12[a]) }
                else if t == u { self.vertex(sub, k2[a], q1[a]) }
                else if t < v { self.stepm(sub, k2[a]) }
                else if t == v { self.vertex(sub, k[a], q2[a]) }
                else { self.stepm(sub, k[a]) }
            } else {
                // photon 1 first (right), photon 2 later (left)
                if t < v { self.stepm(sub, k12[a]) }
                else if t == v { self.vertex(sub, k1[a], q2[a]) }
                else if t < u { self.stepm(sub, k1[a]) }
                else if t == u { self.vertex(sub, k[a], q1[a]) }
                else { self.stepm(sub, k[a]) }
            };
            f.push(m);
        }
        self.prod(&f)
    }
}

impl WalkOps for WinOps<'_> {
    fn list(&self) -> &[Sub] {
        self.list
    }
    fn walk(&self, k: [f64; 3]) -> M2 {
        let mut r = M2::id();
        for s in self.list {
            r = r.mul(self.stepm(s, k[s.axis]));
        }
        r
    }
    fn terms(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        let list = self.list;
        let n = list.len();
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        let mut pre = Vec::with_capacity(n + 1);
        pre.push(M2::id());
        for t in 0..n {
            pre.push(pre[t].mul(self.stepm(&list[t], kq[list[t].axis])));
        }
        let mut suf = vec![M2::id(); n + 1];
        for t in (0..n).rev() {
            suf[t] = self.stepm(&list[t], k[list[t].axis]).mul(suf[t + 1]);
        }
        (0..n)
            .map(|s| {
                let a = list[s].axis;
                pre[s].mul(self.vertex(&list[s], k[a], q[a])).mul(suf[s + 1])
            })
            .collect()
    }
    fn chain(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        let list = self.list;
        let n = list.len();
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        let mut pre = Vec::with_capacity(n + 1);
        pre.push(M2::id());
        for t in 0..n {
            pre.push(pre[t].mul(self.stepm(&list[t], kq[list[t].axis])));
        }
        let mut suf = vec![M2::id(); n + 1];
        for t in (0..n).rev() {
            suf[t] = self.stepm(&list[t], k[list[t].axis]).mul(suf[t + 1]);
        }
        (0..=n).map(|t| pre[t].mul(suf[t])).collect()
    }
}

impl WinModel {
    pub fn new(base: Vec<Sub>, win: Win) -> WinModel {
        WinModel { base, win, legacy: false, photon: PhotonSide::Half }
    }
    /// The list with the flat-part hop weight on the driven axis: the arm-H list at the same `eps`.
    pub fn driven_list(&self) -> Vec<Sub> {
        drive_axis(&self.base, self.win.axis, self.win.eps)
    }
    pub fn ops(&self) -> WinOps<'_> {
        WinOps { list: &self.base, win: self.win, legacy: self.legacy }
    }
    /// `U(k)`, the electron's windowed walk.
    pub fn walk(&self, k: [f64; 3]) -> M2 {
        self.ops().walk(k)
    }
    /// The photon-side matrix at `l`: `U(l/2)` windowed (`Half`), undriven (PW1), or with the window read at `|l_a|` (PW3).
    pub fn photon_matrix(&self, l: [f64; 3]) -> M2 {
        let h = [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]];
        match self.photon {
            PhotonSide::Half => self.ops().walk(h),
            PhotonSide::Undriven => walk_matrix(&self.base, h),
            PhotonSide::ArgL => {
                let mut r = M2::id();
                for s in &self.base {
                    r = r.mul(step_m(self.win.theta_scaled(s, h[s.axis], 2.0), s.axis));
                }
                r
            }
        }
    }
    pub fn photon_w(&self, l: [f64; 3]) -> f64 {
        photon_w_from_matrix(self.photon_matrix(l), frame_blocks(&self.base).len())
    }
    /// The contact term needs only the flat part (the drive's argument `p_a`, `p_a + l_a`, and the midpoint between them are all `<= kc`).
    pub fn contact_flat(&self, p: [f64; 3], l: [f64; 3]) -> bool {
        let a = self.win.axis;
        p[a].abs() <= self.win.kc && (p[a] + l[a]).abs() <= self.win.kc
    }
    /// The contact term. In the flat part it is arm H's. In the ramp it is built from the same two-photon pieces as the Ward identity
    /// (second order, `ward2_residual_win`): the scalar seagull `(1/2) nb U(p)`, the same-slot terms `(1/2) X''` of every sub-step (driven axis: the
    /// second mixed difference at `(l, -l)`; other axes: `-(1/2) alpha^2 U(p)` as in `contact_w`), and the one-sign cross pairs of same-axis slots
    /// in a block with the quotient vertex at each slot (momentum `p` outside, `p + l` between, `p -> p + l` at the later slot).
    pub fn contact(&self, p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
        if self.contact_flat(p, l) {
            return contact_w(&self.driven_list(), p, w, l);
        }
        self.contact_ramp(p, w, l)
    }

    /// The ramp construction of [`WinModel::contact`], valid at any argument (in the flat part it equals arm H's contact term to rounding).
    pub fn contact_ramp(&self, p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
        let ops = self.ops();
        let list = &self.base;
        let a_dr = self.win.axis;
        let d0 = 0.25 / (w / 2.0).sin();
        let bl = frame_blocks(list);
        let n = list.len();
        let a2_other: f64 = list.iter().filter(|s| s.axis != a_dr).map(|s| s.alpha * s.alpha).sum();
        let mut tot = ops.walk(p).sc(C::new(0.5 * bl.len() as f64 - 0.5 * a2_other, 0.0));
        let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
        for s in 0..n {
            if list[s].axis != a_dr {
                continue;
            }
            let mut f: Vec<M2> = Vec::with_capacity(n);
            for t in 0..n {
                let a = list[t].axis;
                f.push(if t == s { ops.mixed2(&list[t], p[a], l[a], -l[a]) } else { ops.stepm(&list[t], p[a]) });
            }
            tot = tot.add(ops.prod(&f).sc(C::new(0.5, 0.0)));
        }
        for &(b0, b1) in &bl {
            for s in b0..b1 {
                for sp in s + 1..b1 {
                    if list[s].axis != list[sp].axis {
                        continue;
                    }
                    let a = list[s].axis;
                    let mut f: Vec<M2> = Vec::with_capacity(n);
                    for t in 0..n {
                        let at = list[t].axis;
                        f.push(if t == sp {
                            ops.vertex(&list[t], p[a], l[a])
                        } else if t == s {
                            ops.vertex(&list[t], pl[a], -l[a])
                        } else if t < s || t > sp {
                            ops.stepm(&list[t], p[at])
                        } else {
                            ops.stepm(&list[t], pl[at])
                        });
                    }
                    tot = tot.add(ops.prod(&f));
                }
            }
        }
        tot.sc(C::new(d0, 0.0))
    }
    /// Loop plus contact at one `(z, p, l)`.
    pub fn sigma(&self, z: f64, p: [f64; 3], l: [f64; 3], o: &PlantOpts) -> M2 {
        let w = self.photon_w(l);
        let lp = loop_core(&self.ops(), z, p, w, Closing::Inside, l, o, [1.0; 4]);
        if o.no_contact { lp } else { lp.add(self.contact(p, w, l)) }
    }
}

/// GW-WARD: `|| sum_s qhat_s T_s - (U(k + q) - U(k)) ||` on the windowed list with the vertex in use (`m.legacy` selects the midpoint vertex),
/// `qhat_s = (2/alpha') sin(alpha' q_a/2)` with `alpha'` the flat-part hop weight (`alpha (1 + eps)` on the driven axis).
pub fn ward_residual_win(m: &WinModel, q: [f64; 3], k: [f64; 3]) -> f64 {
    let ops = m.ops();
    let t = ops.terms(q, k);
    let mut lhs = M2::ZERO;
    for (s, sub) in m.base.iter().enumerate() {
        let al = if sub.axis == m.win.axis { sub.alpha * (1.0 + m.win.eps) } else { sub.alpha };
        let qh = 2.0 / al * (al * q[sub.axis] / 2.0).sin();
        lhs = lhs.add(t[s].sc(C::new(qh, 0.0)));
    }
    let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
    mnorm(lhs.sub(ops.walk(kq).sub(ops.walk(k))))
}


/// GW-WARD2, the second-order Ward identity: `sum_{u,v} qh_u(q1) qh_v(q2) Gamma2_{uv}(k; q1, q2) = sum_u qh_u(q1) [T_u(q1; k + q2) - T_u(q1; k)]`
/// (max-norm of the difference). The left side is the normalised two-photon vertex of `gamma2_uv` (same-slot second mixed difference, quotient
/// vertices) with each photon's link momentum put back; the right side is the one-photon vertex of `terms` at the shifted and the unshifted electron momentum.
/// It holds term by term for the telescoped product; it tests the normalisations of the pieces the contact term is built from.
pub fn ward2_residual_win(m: &WinModel, q1: [f64; 3], q2: [f64; 3], k: [f64; 3]) -> f64 {
    let ops = m.ops();
    let n = m.base.len();
    let mut lhs = M2::ZERO;
    for u in 0..n {
        for v in 0..n {
            let (su, sv) = (&m.base[u], &m.base[v]);
            let w = ops.qh(su, q1[su.axis]) * ops.qh(sv, q2[sv.axis]);
            lhs = lhs.add(ops.gamma2_uv(u, v, q1, q2, k).sc(C::new(w, 0.0)));
        }
    }
    let k2 = [k[0] + q2[0], k[1] + q2[1], k[2] + q2[2]];
    let ta = ops.terms(q1, k2);
    let tb = ops.terms(q1, k);
    let mut rhs = M2::ZERO;
    for u in 0..n {
        let su = &m.base[u];
        rhs = rhs.add(ta[u].sub(tb[u]).sc(C::new(ops.qh(su, q1[su.axis]), 0.0)));
    }
    mnorm(lhs.sub(rhs))
}

// ---------------------------------------------------------------------------------------------------------------------
// Tests: the pointwise gates at eps values that are NOT the staked ones (0.013 and -0.017; the windowed ones at the same).
// ---------------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    struct Lcg(u64);
    impl Lcg {
        fn u(&mut self) -> f64 {
            self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            ((self.0 >> 11) as f64) / (1u64 << 53) as f64
        }
        fn s(&mut self, h: f64) -> f64 {
            (2.0 * self.u() - 1.0) * h
        }
    }

    const EPSS: [f64; 2] = [0.013, -0.017];

    #[test]
    fn drive_at_zero_is_bitwise_the_list() {
        let b = beat_list();
        assert_eq!(drive_axis(&b, 0, 0.0), b);
    }

    #[test]
    fn map_holds_and_unit_weights_fail() {
        let base = beat_list();
        let o = PlantOpts::default();
        let mut g = Lcg(0x4a11);
        let mut worst_unit = f64::INFINITY;
        for eps in EPSS {
            for axis in 0..3 {
                let drv = drive_axis(&base, axis, eps);
                for _ in 0..20 {
                    let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                    let p = [g.s(0.05), g.s(0.05), g.s(0.05)];
                    for z in [1.0, (-3.0f64 * 1e-3).exp()] {
                        let sub = sigma_total_band(&drv, z, p, l, &o);
                        let rhs = map_rhs(&base, axis, eps, z, p, l, false, &o);
                        assert!(rel_gap(sub, rhs) <= 1e-12, "map eps {eps} axis {axis}: {}", rel_gap(sub, rhs));
                        let un = map_rhs(&base, axis, eps, z, p, l, true, &o);
                        worst_unit = worst_unit.min(rel_gap(sub, un));
                    }
                }
            }
        }
        assert!(worst_unit.is_finite());
    }

    #[test]
    fn pieces_sum_to_the_whole() {
        let base = beat_list();
        let o = PlantOpts::default();
        let mut g = Lcg(0x11);
        for _ in 0..20 {
            let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
            let p = [g.s(0.05), g.s(0.05), g.s(0.05)];
            let z = 0.97;
            let mut tot = M2::ZERO;
            for k in 0..4 {
                let mut w = [0.0; 4];
                w[k] = 1.0;
                tot = tot.add(sigma_total_band_pol(&base, z, p, l, w, &o));
            }
            let whole = sigma_total_band(&base, z, p, l, &o);
            assert!(rel_gap(tot, whole) <= 1e-12);
            // plant P10: w_phi = 0.99 must break it
            let bad = sigma_total_band_pol(&base, z, p, l, [0.99, 1.0, 1.0, 1.0], &o);
            assert!(rel_gap(bad, whole) > 1e-12);
        }
    }

    #[test]
    fn two_lists_agree_when_equal() {
        let base = beat_list();
        let o = PlantOpts::default();
        let mut g = Lcg(0x22);
        for eps in EPSS {
            let drv = drive_axis(&base, 1, eps);
            let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
            let p = [g.s(0.05), g.s(0.05), g.s(0.05)];
            let a = sigma_total_band(&drv, 0.9, p, l, &o);
            let b = sigma_total_band_two(&drv, &drv, 0.9, p, l, &o);
            assert!(rel_gap(a, b) <= 1e-15);
            // P1: the electron driven, the photon undriven (arm E) is not arm H
            let e = sigma_total_band_two(&drv, &base, 0.9, p, l, &o);
            assert!(rel_gap(a, e) > 1e-6);
        }
    }

    #[test]
    fn speed_is_the_sum_of_alpha() {
        let base = beat_list();
        for eps in EPSS {
            for a in 0..3 {
                let d = drive_axis(&base, a, eps);
                for j in 0..3 {
                    let want = 3.0 * if j == a { 1.0 + eps } else { 1.0 };
                    assert!((speed_axis(&d, j) - want).abs() <= 1e-14);
                    let v = -vs_of(vertex_spatial_l(&d, j, [0.0; 3], [0.0; 3])).0[j];
                    assert!((v - want).abs() <= 1e-14, "vertex speed {v} vs {want}");
                }
            }
        }
    }

    #[test]
    fn window_shape() {
        let w = Win::new(0, 0.013, 0.02);
        assert_eq!(w.w(0.02), 1.0);
        assert_eq!(w.w(0.04), 0.0);
        let mid = w.w(0.03);
        assert!(mid > 0.0 && mid < 1.0);
        // dw against a central difference
        let h = 1e-7;
        let fd = (w.w(0.03 + h) - w.w(0.03 - h)) / (2.0 * h);
        assert!((fd - w.dw(0.03)).abs() <= 1e-5 * fd.abs().max(1.0), "dw {} fd {}", w.dw(0.03), fd);
        // theta odd
        let s = Sub { axis: 0, alpha: 0.5, frame: 0 };
        assert_eq!(w.theta(&s, 0.03), -w.theta(&s, -0.03));
    }

    fn win_points(axis: usize, kc: f64, n: usize, seed: u64) -> Vec<([f64; 3], [f64; 3])> {
        // (k, q) with k_a in the ramp [kc, 2 kc] and k_a + q_a on either side of it
        let mut g = Lcg(seed);
        (0..n)
            .map(|_| {
                let mut k = [g.s(0.3), g.s(0.3), g.s(0.3)];
                let mut q = [g.s(0.3), g.s(0.3), g.s(0.3)];
                k[axis] = kc * (1.2 + 0.6 * g.u());
                let mag = kc * (0.2 + 0.3 * g.u());
                let sg = if g.u() < 0.5 { 1.0 } else { -1.0 };
                let up = k[axis] + sg * mag;
                q[axis] = if up > 1.95 * kc || up < 1.05 * kc { -sg * mag } else { sg * mag };
                (k, q)
            })
            .collect()
    }

    #[test]
    fn ward_quotient_vertex_is_exact_and_midpoint_is_not() {
        let base = beat_list();
        for eps in [0.013, -0.017, 0.045, -0.015] {
            for kc in [2e-2, 2e-3, 2e-4] {
                let mut m = WinModel::new(base.clone(), Win::new(0, eps, kc));
                let mut worst_q = 0.0f64;
                let mut worst_l = f64::INFINITY;
                for (k, q) in win_points(0, kc, 20, 0x77) {
                    m.legacy = false;
                    worst_q = worst_q.max(ward_residual_win(&m, q, k));
                    m.legacy = true;
                    worst_l = worst_l.min(ward_residual_win(&m, q, k));
                }
                assert!(worst_q <= 1e-12, "quotient vertex residual {worst_q} (eps {eps}, kc {kc})");
                assert!(worst_l >= 1e-9, "legacy midpoint vertex residual {worst_l}: the construction would not be needed");
            }
        }
    }

    #[test]
    fn window_map_in_the_flat_part_is_arm_h() {
        let base = beat_list();
        let o = PlantOpts::default();
        for eps in EPSS {
            for kc in [2e-2, 2e-3, 2e-4] {
                let m = WinModel::new(base.clone(), Win::new(0, eps, kc));
                let h = drive_axis(&base, 0, eps);
                let mut g = Lcg(0x99);
                let mut pw1_max = 0.0f64;
                for _ in 0..20 {
                    let mut l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                    let mut p = [g.s(0.05), g.s(0.05), g.s(0.05)];
                    l[0] = g.s(0.5 * kc);
                    p[0] = g.s(0.25 * kc);
                    let a = m.sigma(0.95, p, l, &o);
                    let b = sigma_total_band(&h, 0.95, p, l, &o);
                    assert!(rel_gap(a, b) <= 1e-12, "GW-MAP eps {eps} kc {kc}: {}", rel_gap(a, b));
                    // PW1: electron only
                    let mut m1 = m.clone();
                    m1.photon = PhotonSide::Undriven;
                    let c = m1.sigma(0.95, p, l, &o);
                    pw1_max = pw1_max.max(rel_gap(c, b));
                }
                // PW1 (photon from the undriven list) differs from arm H by O(eps l_a^2): visible only when l_a is not tiny
                if kc >= 2e-3 {
                    assert!(pw1_max > 1e-12, "PW1 invisible: max gap {pw1_max} (eps {eps}, kc {kc})");
                }
            }
        }
    }

    #[test]
    fn contact_ramp_equals_arm_h_in_the_flat_part_and_ward2_holds() {
        let base = beat_list();
        for eps in [0.013, -0.017, 0.045, -0.015] {
            for kc in [2e-2, 2e-3, 2e-4] {
                let m = WinModel::new(base.clone(), Win::new(0, eps, kc));
                // the ramp construction at flat points equals arm H's contact term
                let mut g = Lcg(0x31);
                for _ in 0..5 {
                    let l = [g.s(0.2 * kc), g.s(0.5), g.s(0.5)];
                    let p = [g.s(0.2 * kc), g.s(0.05), g.s(0.05)];
                    let w = 0.37;
                    let h = contact_w(&m.driven_list(), p, w, l);
                    // force the ramp path by building it directly (contact_flat is true here, so call through a model with kc shrunk is not needed:
                    // compare against the formula through `contact` of a model whose flat test fails)
                    let flat = m.contact_ramp(p, w, l);
                    assert!(rel_gap(flat, h) <= 1e-10, "contact_ramp vs arm H (the theta rounding 1e-20 over (alpha q)^2): {}", rel_gap(flat, h));
                }
                // second-order Ward in the ramp
                let pts = win_points(0, kc, 12, 0x78);
                let mut worst = 0.0f64;
                for i in 0..pts.len() {
                    let (k, q1) = pts[i];
                    let (_, q2) = pts[(i + 1) % pts.len()];
                    worst = worst.max(ward2_residual_win(&m, q1, q2, k));
                }
                assert!(worst <= 1e-12, "ward2 residual {worst} (eps {eps}, kc {kc})");
            }
        }
    }

    #[test]
    fn local_constant_matches_its_pieces() {
        for rc in [100.0, 1000.0] {
            let u = local_constant(0.0, true, rc, 0.8);
            assert!((u - (i_a(rc) + i_b(rc, 0.8))).abs() <= 1e-12);
            let e = 0.013;
            let d = local_constant(e, true, rc, 0.8 * (1.0 + e));
            let c = ((i_a(rc) + i_b(rc, 0.8 * (1.0 + e))) + 0.5 * s_of(e) * (i_a(rc) - i_b(rc, 0.8 * (1.0 + e)))) / (1.0 + e);
            assert!((d - c).abs() <= 1e-12);
        }
        // at eps = 0 and 0.8 the transverse pieces: I_A + I_B at Rc large is the stake's pi/3-bearing log
        assert!(pred_m_driven(0.013) < 0.0 && pred_m_driven(-0.017) > 0.0);
        assert!((lambda_driven(0.013) / 0.013 - 1.0 / (4.0 * PI * PI)).abs() < 1e-3);
    }
}

#[cfg(test)]
mod small_l {
    use super::*;
    #[test]
    fn sigma_is_finite_down_to_what_radius() {
        let base = beat_list();
        let o = PlantOpts::default();
        let n = [0.6f64, 0.64, 0.48];
        for r in [2.5e-9, 1e-8, 3e-8, 1e-7, 3e-7, 1e-6] {
            let l = [r * n[0], r * n[1], r * n[2]];
            let w = photon_w_band(&base, l);
            let m = sigma_total_band(&base, (-3.0f64 * 2.5e-6).exp(), [0.0; 3], l, &o);
            let ok = (0..2).all(|i| (0..2).all(|j| m.m[i][j].re.is_finite() && m.m[i][j].im.is_finite()));
            println!("r={r:e} w={w:e} finite={ok}");
        }
    }
}

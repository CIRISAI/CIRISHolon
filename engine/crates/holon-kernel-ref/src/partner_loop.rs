//! The referee of tier PL (`engine/kernel/SPEC_PARTNER_LOOP.md`; PARTNER-READ-1, stake `c1b25b6a`, amendments 1 and 2):
//! the scalar partner's one-loop self-energy at `(z, p) = (1, 0)` with the word's line on the four-band carrier at strength
//! `lambda` and LORENTZ2's photino, in LORENTZ2's frame-frequency rule, and its adaptive Gauss-Legendre quadrature over the
//! zone. Operation for operation the kernel's `40_partner_loop.wat`; trigonometry is LANDSCAPE's carried `sincos` and
//! `atan2` (`crate::landscape`), so the two agree bit for bit. The f64-libm cross-check against `holon_unify::lorentz2`
//! is the test `partner_loop_ref.rs`.

use crate::landscape::{atan2, sincos};

/// The beat's fifteen hops: `(axis, width in half-cells)` (the referee's `SUBS`, `COMPOUND_KEEP_NOTE.md`).
pub const SUBS: [(usize, f64); 15] = [
    (0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0),
    (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0),
];
/// Gauss-Legendre, four points on `[-1, 1]`.
pub const GL_T: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
pub const GL_W: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
pub const PI: f64 = f64::from_bits(0x400921FB54442D18);

/// Switches: the staked arm is `Opts::staked()`; each other value is a plant.
#[derive(Clone, Copy, Debug)]
pub struct Opts {
    /// the contact's weight (`0` is P-CONTACT)
    pub contact: f64,
    /// P-READ: `K_b` replaced by its first order `lambda sum_s p_s`
    pub kb_first_order: bool,
    /// P-BIT: `K_b` moved by one ulp
    pub kb_ulp: bool,
    /// the depth cap (`12`; `4` is P-CONV)
    pub max_depth: u32,
}
impl Opts {
    pub fn staked() -> Opts { Opts { contact: 1.0, kb_first_order: false, kb_ulp: false, max_depth: 12 } }
}

/// The compounded leak `K_b = 1 - prod_s (1 - lambda p_s)`, `p_s = (1 - cos(w_s k_{a_s})) / 3`.
pub fn kb(k: [f64; 3], lam: f64, o: &Opts) -> f64 {
    let mut prod = 1.0;
    let mut sum = 0.0;
    for &(a, w) in SUBS.iter() {
        let (_, c) = sincos(w * k[a]);
        let p = (1.0 - c) / 3.0;
        prod = prod * (1.0 - lam * p);
        sum = sum + p;
    }
    let mut r = if o.kb_first_order { lam * sum } else { 1.0 - prod };
    if o.kb_ulp { r = f64::from_bits(r.to_bits() + 1); }
    r
}

/// The integrand's four parts at photino momentum `l`: `[Re loop, Im loop, Re contact, Im contact]`, and `sin Phi`.
pub fn integrand(l: [f64; 3], lam: f64, o: &Opts) -> ([f64; 4], f64) {
    let k = [-l[0], -l[1], -l[2]];
    let (s0, c0) = sincos(k[0]);
    let (s1, c1) = sincos(k[1]);
    let (s2, c2) = sincos(k[2]);
    let vx = s0 * c1 * c2;
    let vy = s1 * c2;
    let vz = s2;
    let s = c0 * c1 * c2;
    let kbv = kb(k, lam, o);
    let (skb, ckb) = sincos(kbv);
    let cphi = s * ckb;
    let vv = vx * vx + vy * vy + vz * vz;
    let sphi = (s * s * (skb * skb) + vv).sqrt();
    let phi = atan2(sphi, cphi);
    let (ax, ay, az) = if sphi > 1e-300 { (vx / sphi, vy / sphi, vz / sphi) } else { (0.0, 0.0, 0.0) };
    // photino W(l) = U(l/2)^2 under the eps contraction: W(-l), axis -v_W
    let (hs0, hc0) = sincos(l[0] * 0.5);
    let (hs1, hc1) = sincos(l[1] * 0.5);
    let (hs2, hc2) = sincos(l[2] * 0.5);
    let hvx = hs0 * hc1 * hc2;
    let hvy = hs1 * hc2;
    let hvz = hs2;
    let hs = hc0 * hc1 * hc2;
    let sw = hs * hs - (hvx * hvx + hvy * hvy + hvz * hvz);
    let tx = -(2.0 * hs * hvx);
    let ty = -(2.0 * hs * hvy);
    let tz = -(2.0 * hs * hvz);
    let nw = (tx * tx + ty * ty + tz * tz).sqrt();
    let w = atan2(nw, sw);
    let (mx, my, mz) = if nw > 1e-300 { (tx / nw, ty / nw, tz / nw) } else { (0.0, 0.0, 1.0) };
    let zl = { let z = hc0 * hc1 * hc2; if z > 0.0 { z } else { 0.0 } };
    let wp = 0.5 * (1.0 - (ax * mx + ay * my + az * mz));
    let wh = 0.5 * (1.0 - ((-ax) * (-mx) + (-ay) * (-my) + (-az) * (-mz)));
    let f = -2.0 * zl;
    let theta = phi + w;
    let (st, ct) = sincos(theta);
    let dre = ct - 1.0;
    let d2 = dre * dre + st * st;
    if d2 == 0.0 {
        return ([0.0; 4], sphi);
    }
    let rp_re = dre / d2;
    let rp_im = -st / d2;
    let rh_re = dre / d2;
    let rh_im = st / d2;
    let loop_re = f * (wp * rp_re + wh * rh_re);
    let loop_im = f * (wp * rp_im + wh * rh_im);
    let con_re = f * wp * o.contact;
    ([loop_re, loop_im, con_re, 0.0], sphi)
}

/// The quadrature's result: the integrals (before `NORM`) of the four parts, the boxes accepted and those at the cap.
#[derive(Clone, Copy, Debug, Default)]
pub struct Quad {
    pub v: [f64; 4],
    pub boxes: u64,
    pub capped: u64,
}

/// Gauss-Legendre 4^3 on the cube `[x0, x0 + h] x [y0, y0 + h] x [z0, z0 + h]`.
pub fn gl_box(x0: f64, y0: f64, z0: f64, h: f64, lam: f64, o: &Opts) -> [f64; 4] {
    let hh = 0.5 * h;
    let mut acc = [0.0; 4];
    for i in 0..4 {
        let x = x0 + hh * (1.0 + GL_T[i]);
        for j in 0..4 {
            let y = y0 + hh * (1.0 + GL_T[j]);
            for kk in 0..4 {
                let z = z0 + hh * (1.0 + GL_T[kk]);
                let wgt = GL_W[i] * GL_W[j] * GL_W[kk];
                let (f, _) = integrand([x, y, z], lam, o);
                acc[0] = acc[0] + wgt * f[0];
                acc[1] = acc[1] + wgt * f[1];
                acc[2] = acc[2] + wgt * f[2];
                acc[3] = acc[3] + wgt * f[3];
            }
        }
    }
    let vol = hh * hh * hh;
    [acc[0] * vol, acc[1] * vol, acc[2] * vol, acc[3] * vol]
}

fn rec(x0: f64, y0: f64, z0: f64, h: f64, depth: u32, parent: [f64; 4], lam: f64, tol: f64, o: &Opts, q: &mut Quad) {
    let hh = 0.5 * h;
    let mut kids = [[0.0; 4]; 8];
    let mut sum = [0.0; 4];
    for c in 0..8 {
        let (dx, dy, dz) = ((c >> 2) & 1, (c >> 1) & 1, c & 1);
        kids[c] = gl_box(x0 + hh * dx as f64, y0 + hh * dy as f64, z0 + hh * dz as f64, hh, lam, o);
        for t in 0..4 { sum[t] = sum[t] + kids[c][t]; }
    }
    let err = (sum[0] - parent[0]).abs();
    if err <= tol * h * h * h || depth + 1 >= o.max_depth {
        if !(err <= tol * h * h * h) { q.capped += 1; }
        for t in 0..4 { q.v[t] = q.v[t] + sum[t]; }
        q.boxes += 1;
        return;
    }
    for c in 0..8 {
        let (dx, dy, dz) = ((c >> 2) & 1, (c >> 1) & 1, c & 1);
        rec(x0 + hh * dx as f64, y0 + hh * dy as f64, z0 + hh * dz as f64, hh, depth + 1, kids[c], lam, tol, o, q);
    }
}

/// The adaptive quadrature over `[-pi, pi]^3` at the absolute tolerance `tol` per `e^2` (amendment 2).
pub fn quad(lam: f64, tol: f64, o: &Opts) -> Quad {
    let mut q = Quad::default();
    let h = 2.0 * PI;
    let root = gl_box(-PI, -PI, -PI, h, lam, o);
    rec(-PI, -PI, -PI, h, 0, root, lam, tol, o, &mut q);
    q
}

/// `NORM = 1 / (8 pi^3)`.
pub fn norm() -> f64 { 1.0 / (8.0 * PI * PI * PI) }

/// xorshift64 (G-NODE's points, amendment 1 item 4).
pub fn xorshift(s: &mut u64) -> u64 {
    let mut x = *s;
    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;
    *s = x;
    x
}

/// A point of `[-pi, pi]^3` from three draws.
pub fn draw_point(s: &mut u64) -> [f64; 3] {
    let mut p = [0.0; 3];
    for a in 0..3 {
        let u = (xorshift(s) >> 11) as f64 * (1.0 / 9007199254740992.0);
        p[a] = -PI + 2.0 * PI * u;
    }
    p
}

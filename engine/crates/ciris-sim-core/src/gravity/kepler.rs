//! Two bodies in gravity, solved exactly.
use super::{add, cross, dot, norm, scale, V3};
use alloc::vec::Vec;
use core::f64::consts::PI;
#[allow(unused_imports)] // the methods are inherent where std is linked
use super::Fm;

/// Kepler's equation `M = E - e sin E`, solved for `E` by Newton's method.
pub fn eccentric_anomaly(m: f64, e: f64) -> f64 {
    let m = m.rem_euclid(2.0 * PI);
    let mut x = if e < 0.8 { m } else { PI };
    for _ in 0..40 {
        let d = (x - e * x.sin() - m) / (1.0 - e * x.cos());
        x -= d;
        if d.abs() < 1e-14 {
            break;
        }
    }
    x
}

/// The position and velocity of a body on an ellipse of semi-major axis `a` and eccentricity
/// `e`, inclined `inc` to the reference plane, with the ascending node at `node` and the
/// perihelion `peri` from the node (all angles in radians), at mean anomaly `m`, about a mass
/// whose `G M` is `mu`.
pub fn state(a: f64, e: f64, inc: f64, node: f64, peri: f64, m: f64, mu: f64) -> (V3, V3) {
    let ea = eccentric_anomaly(m, e);
    let (se, ce) = ea.sin_cos();
    let r = a * (1.0 - e * ce);
    let (x, y) = (a * (ce - e), a * (1.0 - e * e).sqrt() * se);
    let k = (mu * a).sqrt() / r;
    let (vx, vy) = (-k * se, k * (1.0 - e * e).sqrt() * ce);
    let (so, co) = node.sin_cos();
    let (sw, cw) = peri.sin_cos();
    let (si, ci) = inc.sin_cos();
    let rot = |x: f64, y: f64| -> V3 {
        [
            (co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y,
            (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y,
            (sw * si) * x + (cw * si) * y,
        ]
    };
    (rot(x, y), rot(vx, vy))
}

/// The conic through a body: the unit vectors to the closest approach and a quarter turn on in
/// the orbit's plane, the semi-major axis, the eccentricity and the body's true anomaly. For a
/// bound orbit (`0 <= e < 1`).
#[derive(Clone, Copy, Debug)]
pub struct Conic {
    pub p: V3,
    pub q: V3,
    pub a: f64,
    pub e: f64,
    pub nu: f64,
}

/// The osculating orbit of a body at `r` with velocity `v` about a mass of `G M = mu`; `None`
/// if it is not bound.
pub fn osculating(r: V3, v: V3, mu: f64) -> Option<Conic> {
    let rn = norm(r);
    let h = cross(r, v);
    let hn = norm(h);
    let energy = 0.5 * dot(v, v) - mu / rn;
    if energy >= 0.0 || hn < 1e-300 {
        return None;
    }
    let a = -mu / (2.0 * energy);
    let evec = add(scale(cross(v, h), 1.0 / mu), scale(r, -1.0 / rn));
    let e = norm(evec);
    let w = scale(h, 1.0 / hn);
    // an exactly circular orbit has no closest approach: the body's own direction stands for it
    let p = if e > 1e-9 { scale(evec, 1.0 / e) } else { scale(r, 1.0 / rn) };
    let q = cross(w, p);
    let nu = dot(r, q).atan2(dot(r, p));
    Some(Conic { p, q, a, e, nu })
}

fn stumpff(psi: f64) -> (f64, f64) {
    if psi > 1e-6 {
        let s = psi.sqrt();
        ((1.0 - s.cos()) / psi, (s - s.sin()) / (psi * s))
    } else if psi < -1e-6 {
        let s = (-psi).sqrt();
        ((s.cosh() - 1.0) / -psi, (s.sinh() - s) / (-psi * s))
    } else {
        (0.5 - psi / 24.0, 1.0 / 6.0 - psi / 120.0)
    }
}

/// The period of a bound orbit of semi-major axis `a` about `G M = mu`.
pub fn period(a: f64, mu: f64) -> f64 {
    2.0 * PI * (a * a * a / mu).sqrt()
}

/// Where a body that was at `r0` with velocity `v0` is after `dt`, about `G M = mu` (the
/// universal-variable solution, exact for a bound orbit; `dt` is reduced by whole periods
/// first so that a long time costs no more than a short one).
pub fn propagate(r0: V3, v0: V3, mu: f64, dt: f64) -> (V3, V3) {
    let (rn0, sm) = (norm(r0), mu.sqrt());
    let alpha = 2.0 / rn0 - dot(v0, v0) / mu;
    let dt = if alpha > 0.0 { dt.rem_euclid(period(1.0 / alpha, mu)) } else { dt };
    let rv = dot(r0, v0) / sm;
    let mut chi = sm * alpha.abs() * dt;
    if alpha <= 0.0 {
        chi = sm * dt / rn0;
    }
    let (mut c2, mut c3, mut r) = (0.0, 0.0, rn0);
    for _ in 0..60 {
        let psi = chi * chi * alpha;
        (c2, c3) = stumpff(psi);
        r = chi * chi * c2 + rv * chi * (1.0 - psi * c3) + rn0 * (1.0 - psi * c2);
        let tn = chi * chi * chi * c3 + rv * chi * chi * c2 + rn0 * chi * (1.0 - psi * c3);
        let d = (sm * dt - tn) / r;
        chi += d;
        if d.abs() < 1e-13 * (1.0 + chi.abs()) {
            break;
        }
    }
    let psi = chi * chi * alpha;
    let f = 1.0 - chi * chi * c2 / rn0;
    let g = dt - chi * chi * chi * c3 / sm;
    let rr = add(scale(r0, f), scale(v0, g));
    let fd = sm * chi * (psi * c3 - 1.0) / (r * rn0);
    let gd = 1.0 - chi * chi * c2 / r;
    (rr, add(scale(r0, fd), scale(v0, gd)))
}


/// A cloud of comets on bound orbits about one mass, each moving by [`propagate`].
#[derive(Clone, Debug)]
pub struct Cloud {
    pub mu: f64,
    r0: Vec<V3>,
    v0: Vec<V3>,
}

impl Cloud {
    /// `n` comets whose closest and farthest points both lie between `lo` and `hi`: the
    /// semi-major axis log-uniform (the exponent `bias` weights it toward the small), the
    /// eccentricity from the thermal distribution `f(e) = 2e` (what random kicks from passing
    /// stars leave), the orientation and the phase random.
    pub fn thermal(n: usize, lo: f64, hi: f64, bias: f64, mu: f64, seed: u64) -> Cloud {
        let mut g = super::Rng(seed | 1);
        let (mut r0, mut v0) = (Vec::with_capacity(n), Vec::with_capacity(n));
        while r0.len() < n {
            let a = lo * (hi / lo).powf(g.f().powf(bias));
            let e = g.f().sqrt();
            if a * (1.0 - e) < lo || a * (1.0 + e) > hi {
                continue;
            }
            let (x, v) = state(a, e, (1.0 - 2.0 * g.f()).acos(), 2.0 * PI * g.f(), 2.0 * PI * g.f(), 2.0 * PI * g.f(), mu);
            r0.push(x);
            v0.push(v);
        }
        Cloud { mu, r0, v0 }
    }
    pub fn len(&self) -> usize {
        self.r0.len()
    }
    pub fn is_empty(&self) -> bool {
        self.r0.is_empty()
    }
    /// Comet `i` at its start.
    pub fn start(&self, i: usize) -> (V3, V3) {
        (self.r0[i], self.v0[i])
    }
    /// Comet `i` after `dt`.
    pub fn at(&self, i: usize, dt: f64) -> (V3, V3) {
        propagate(self.r0[i], self.v0[i], self.mu, dt)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keplers_equation_is_solved() {
        for e in [0.0, 0.2, 0.7, 0.95] {
            for k in 0..40 {
                let m = k as f64 * 0.16;
                let ea = eccentric_anomaly(m, e);
                assert!((ea - e * ea.sin() - m.rem_euclid(2.0 * PI)).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn a_state_has_the_orbits_energy_and_a_conic_returns_its_elements() {
        let mu = 4.0 * PI * PI; // au and years
        let (r, v) = state(5.2, 0.048, 0.02, 1.7, 0.3, 2.0, mu);
        let energy = 0.5 * dot(v, v) - mu / norm(r);
        assert!((energy + mu / (2.0 * 5.2)).abs() < 1e-12);
        let c = osculating(r, v, mu).unwrap();
        assert!((c.a - 5.2).abs() < 1e-10 && (c.e - 0.048).abs() < 1e-10);
        // and the conic passes through the body
        let rr = c.a * (1.0 - c.e * c.e) / (1.0 + c.e * c.nu.cos());
        let at = add(scale(c.p, rr * c.nu.cos()), scale(c.q, rr * c.nu.sin()));
        assert!(norm(add(at, scale(r, -1.0))) < 1e-10);
    }

    #[test]
    fn propagation_is_exact_and_keeps_energy_and_angular_momentum() {
        let mu = 4.0 * PI * PI;
        let (r0, v0) = state(2000.0, 0.9, 0.5, 0.3, 1.1, 0.4, mu);
        let (l0, e0) = (cross(r0, v0), 0.5 * dot(v0, v0) - mu / norm(r0));
        for dt in [1.0, 1.0e3, 3.7e4, 1.0e6, 7.3e7] {
            let (r, v) = propagate(r0, v0, mu, dt);
            let e = 0.5 * dot(v, v) - mu / norm(r);
            assert!(((e - e0) / e0).abs() < 1e-9, "{dt}: {e} {e0}");
            assert!(norm(add(cross(r, v), scale(l0, -1.0))) < 1e-9 * norm(l0), "{dt}");
        }
        // after exactly one period it is back
        let p = period(2000.0, mu);
        let (r, _) = propagate(r0, v0, mu, p);
        assert!(norm(add(r, scale(r0, -1.0))) < 1e-6 * norm(r0));
        // a quarter period on a circle is a quarter turn
        let (r0, v0) = state(1.0, 0.0, 0.0, 0.0, 0.0, 0.0, mu);
        let (r, _) = propagate(r0, v0, mu, 0.25);
        assert!((r[0]).abs() < 1e-9 && (r[1] - 1.0).abs() < 1e-9);
    }
}

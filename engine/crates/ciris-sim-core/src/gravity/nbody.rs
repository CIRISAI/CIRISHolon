//! `N` bodies in mutual gravity.
#[allow(unused_imports)]
use super::{add, cross, dot, norm, scale, sub, Fm, V3};
use alloc::vec::Vec;

/// `N` point masses pulling on one another, `G M_i` the strength of the `i`th (`gm[i]`, in the
/// caller's units of length cubed over time squared), softened by `soft` (a length: the force
/// is `G M d / (d^2 + soft^2)^(3/2)`; 0 for none).
#[derive(Clone, Debug)]
pub struct System<const N: usize> {
    pub t: f64,
    pub gm: [f64; N],
    pub soft: f64,
    pub x: [V3; N],
    pub v: [V3; N],
    /// Steps taken.
    pub steps: u64,
}

impl<const N: usize> System<N> {
    pub fn new(gm: [f64; N], soft: f64, x: [V3; N], v: [V3; N]) -> System<N> {
        System { t: 0.0, gm, soft, x, v, steps: 0 }
    }

    /// The acceleration of each body.
    pub fn accel(&self, x: &[V3; N]) -> [V3; N] {
        let mut a = [[0.0; 3]; N];
        let s2 = self.soft * self.soft;
        for i in 0..N {
            for j in (i + 1)..N {
                let d = sub(x[j], x[i]);
                let r2 = dot(d, d) + s2;
                let k = 1.0 / (r2 * r2.sqrt());
                a[i] = add(a[i], scale(d, k * self.gm[j]));
                a[j] = sub(a[j], scale(d, k * self.gm[i]));
            }
        }
        a
    }

    /// One kick-drift-kick leapfrog step of `h` (second order, symplectic, time-reversible).
    pub fn step2(&mut self, h: f64) {
        let a = self.accel(&self.x);
        for i in 0..N {
            self.v[i] = add(self.v[i], scale(a[i], 0.5 * h));
            self.x[i] = add(self.x[i], scale(self.v[i], h));
        }
        let a = self.accel(&self.x);
        for i in 0..N {
            self.v[i] = add(self.v[i], scale(a[i], 0.5 * h));
        }
        self.t += h;
        self.steps += 1;
    }

    /// One fourth-order symplectic step of `h`: three leapfrog steps with Yoshida's weights
    /// (Yoshida 1990), `w1 = 1/(2 - 2^(1/3))` and `w0 = -2^(1/3) w1`.
    pub fn step4(&mut self, h: f64) {
        const CBRT2: f64 = 1.259_921_049_894_873_2;
        let w1 = 1.0 / (2.0 - CBRT2);
        let w0 = -CBRT2 / (2.0 - CBRT2);
        let c = [0.5 * w1, 0.5 * (w0 + w1), 0.5 * (w0 + w1), 0.5 * w1];
        let d = [w1, w0, w1];
        for k in 0..4 {
            for i in 0..N {
                self.x[i] = add(self.x[i], scale(self.v[i], c[k] * h));
            }
            if k < 3 {
                let a = self.accel(&self.x);
                for i in 0..N {
                    self.v[i] = add(self.v[i], scale(a[i], d[k] * h));
                }
            }
        }
        self.t += h;
        self.steps += 1;
    }

    /// Total energy, `G` folded into `gm`: the kinetic `sum gm v^2 / 2` and the potential
    /// `-sum gm_i gm_j / r` are both in units of `G` times mass squared.
    pub fn energy(&self) -> f64 {
        let s2 = self.soft * self.soft;
        let mut e = 0.0;
        for i in 0..N {
            e += 0.5 * self.gm[i] * dot(self.v[i], self.v[i]);
            for j in (i + 1)..N {
                let d = sub(self.x[i], self.x[j]);
                e -= self.gm[i] * self.gm[j] / (dot(d, d) + s2).sqrt();
            }
        }
        e
    }
    /// Total angular momentum about the origin, in units of `G` times mass.
    pub fn angular_momentum(&self) -> V3 {
        (0..N).fold([0.0; 3], |l, i| add(l, scale(cross(self.x[i], self.v[i]), self.gm[i])))
    }
    /// Total momentum, in units of `G` times mass.
    pub fn momentum(&self) -> V3 {
        (0..N).fold([0.0; 3], |l, i| add(l, scale(self.v[i], self.gm[i])))
    }
    /// Move to the centre-of-mass frame: the centre of mass at the origin and at rest.
    pub fn centre(&mut self) {
        let m: f64 = self.gm.iter().sum();
        let (mut c, mut p) = ([0.0; 3], [0.0; 3]);
        for i in 0..N {
            c = add(c, scale(self.x[i], self.gm[i] / m));
            p = add(p, scale(self.v[i], self.gm[i] / m));
        }
        for i in 0..N {
            self.x[i] = sub(self.x[i], c);
            self.v[i] = sub(self.v[i], p);
        }
    }
    /// The separation of two bodies.
    pub fn sep(&self, i: usize, j: usize) -> V3 {
        sub(self.x[j], self.x[i])
    }
    pub fn dist(&self, i: usize, j: usize) -> f64 {
        norm(self.sep(i, j))
    }
}

/// A swarm of massless particles pulled by sources that move meanwhile.
#[derive(Clone, Debug, Default)]
pub struct Swarm {
    pub x: Vec<V3>,
    pub v: Vec<V3>,
}

impl Swarm {
    fn pull(&self, i: usize, srcs: &[(V3, f64)]) -> V3 {
        let mut a = [0.0; 3];
        for &(s, gm) in srcs {
            let d = sub(s, self.x[i]);
            let r2 = dot(d, d).max(1e-12);
            let k = gm / (r2 * r2.sqrt());
            a = add(a, scale(d, k));
        }
        a
    }
    /// One kick-drift-kick step of `h`, the sources `(place, gm)` moving in a straight line from
    /// `s0` to `s1`, the step running from `f0` to `f1` of the way along it.
    pub fn step(&mut self, s0: &[(V3, f64)], s1: &[(V3, f64)], f0: f64, f1: f64, h: f64) {
        let at = |f: f64| -> Vec<(V3, f64)> { s0.iter().zip(s1).map(|(a, b)| (add(scale(a.0, 1.0 - f), scale(b.0, f)), a.1)).collect() };
        let (a, b) = (at(f0), at(f1));
        for i in 0..self.x.len() {
            let k = self.pull(i, &a);
            self.v[i] = add(self.v[i], scale(k, 0.5 * h));
            self.x[i] = add(self.x[i], scale(self.v[i], h));
        }
        for i in 0..self.x.len() {
            let k = self.pull(i, &b);
            self.v[i] = add(self.v[i], scale(k, 0.5 * h));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const BOUND2: f64 = 2e-3;
    const BOUND4: f64 = 1e-6;

    /// A binary of unit masses, `G = 1`, separation 1: each moves at `sqrt(1/2)` on a circle of
    /// radius 1/2, and the period is `2 pi sqrt(a^3 / M)` with `M = 2`.
    fn binary() -> System<2> {
        let v = (0.5f64).sqrt();
        System::new([1.0, 1.0], 0.0, [[-0.5, 0.0, 0.0], [0.5, 0.0, 0.0]], [[0.0, -v, 0.0], [0.0, v, 0.0]])
    }

    #[test]
    fn a_circular_binary_returns_after_its_period_and_holds_its_integrals() {
        for fourth in [false, true] {
            let mut s = binary();
            let (e0, l0) = (s.energy(), s.angular_momentum());
            let period = 2.0 * core::f64::consts::PI * (1.0f64 / 2.0).sqrt();
            let n = 400;
            for _ in 0..n {
                if fourth {
                    s.step4(period / n as f64);
                } else {
                    s.step2(period / n as f64);
                }
            }
            // the angular step is w h = 2 pi / 400 = 0.0157 of a radian. The second-order step's
            // phase error is (w h)^2 / 24 of a turn a turn: 0.0157^2 / 24 x 2 pi = 6e-5 radians of
            // a radius 1/2 orbit, bounded by 2e-3 with the amplitude's own error. The fourth-order
            // step's is about (w h)^4 a turn, 6e-8 (times a constant under ten), so 1e-6; and its
            // energy oscillates by about (w h)^4, 6e-8, so 1e-7.
            assert!(norm(sub(s.x[0], [-0.5, 0.0, 0.0])) < if fourth { BOUND4 } else { BOUND2 }, "{fourth}");
            assert!(((s.energy() - e0) / e0).abs() < if fourth { 1e-7 } else { 1e-4 });
            assert!(norm(sub(s.angular_momentum(), l0)) < 1e-14);
        }
    }

    #[test]
    fn the_fourth_order_step_has_error_ratio_sixteen_and_runs_back() {
        let err = |n: usize| {
            let mut s = binary();
            let period = 2.0 * core::f64::consts::PI * (1.0f64 / 2.0).sqrt();
            for _ in 0..n {
                s.step4(period / n as f64);
            }
            norm(sub(s.x[0], [-0.5, 0.0, 0.0]))
        };
        let ratio = err(50) / err(100);
        assert!(ratio > 12.0 && ratio < 20.0, "{ratio}");
        let mut s = binary();
        let start = s.x;
        for _ in 0..500 {
            s.step4(0.01);
        }
        for _ in 0..500 {
            s.step4(-0.01);
        }
        assert!(norm(sub(s.x[1], start[1])) < 1e-12);
    }

    #[test]
    fn softening_removes_the_singularity_and_centring_sets_the_frame() {
        let mut s = System::new([1.0, 1.0, 0.5], 0.3, [[0.0; 3], [0.01, 0.0, 0.0], [3.0, 1.0, 0.0]], [[0.1, 0.0, 0.0], [0.0; 3], [0.0, 0.2, 0.0]]);
        s.centre();
        assert!(norm(s.momentum()) < 1e-15);
        let a = s.accel(&s.x);
        assert!(a.iter().all(|v| norm(*v) < 10.0));
    }
}

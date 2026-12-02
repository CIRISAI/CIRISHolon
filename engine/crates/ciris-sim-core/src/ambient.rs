//! Things that move in the open air and in water: a blade of grass as a damped cantilever
//! spring, the wind that drives it, and a speck's Brownian motion.
//!
//! All three are small and exact in their models, `no_std`, allocation-free and deterministic
//! (the seed is the caller's, as everywhere in this crate), so that a scene on a phone and a
//! test on a workstation step the same numbers.
//!
//! * [`Leaf`] and [`cantilever_hz`], [`tip_bend`]: a leaf of width `w` and thickness `t`, Young's
//!   modulus `E` and density `rho`, clamped at one end. Its first mode rings at
//!   `omega = 3.516 t / L^2 sqrt(E / 12 rho)`; a uniform load `q` bends its tip by `q L^4 / 8 E I`
//!   with `I = w t^3 / 12`, and the drag of a wind `u` on it is `q = rho_air Cd w u |u| / 2`.
//! * [`spring_step`]: `x'' = -2 zeta omega x' - omega^2 (x - target)`, semi-implicit Euler.
//! * [`Wind`]: a mean wind and gusts, eight plane waves in the power law of turbulence
//!   (amplitude as wavelength to the one third), carried along by the mean (Taylor's frozen
//!   turbulence).
//! * [`stokes_einstein`], [`brownian_step`], [`fold`]: a sphere's diffusion coefficient in a
//!   liquid, an exact step of free diffusion, and a reflecting wall.

use libm::{cos, floor, log, pow, sqrt, tanh};

const TAU: f64 = core::f64::consts::TAU;

/// A seeded stream (splitmix64): the same on every machine.
#[derive(Clone, Debug)]
pub struct Stream(pub u64);

impl Stream {
    pub fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    /// In [0, 1).
    pub fn uniform(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }
    /// A standard normal (Box-Muller).
    pub fn normal(&mut self) -> f64 {
        let (a, b) = (self.uniform().max(1e-300), self.uniform());
        sqrt(-2.0 * log(a)) * cos(TAU * b)
    }
}

/// A leaf clamped at one end, and the air about it.
#[derive(Clone, Copy, Debug)]
pub struct Leaf {
    /// Width and thickness (m).
    pub width: f64,
    pub thickness: f64,
    /// Young's modulus (Pa) and density (kg/m^3).
    pub youngs: f64,
    pub density: f64,
    /// The air's density (kg/m^3) and the leaf's drag coefficient in it.
    pub air_density: f64,
    pub drag: f64,
    /// Damping as a fraction of critical.
    pub zeta: f64,
}

/// A grass blade: 3 mm wide, a quarter of a millimetre thick, 0.3 GPa, 800 kg/m^3, in air of
/// 1.2 kg/m^3 with a drag coefficient of 1.2, damped at 0.15 of critical.
pub const GRASS: Leaf = Leaf { width: 3.0e-3, thickness: 2.5e-4, youngs: 3.0e8, density: 800.0, air_density: 1.2, drag: 1.2, zeta: 0.15 };

/// The natural frequency (Hz) of a leaf `length` metres long: the first mode of a cantilever.
pub fn cantilever_hz(leaf: &Leaf, length: f64) -> f64 {
    3.516 * leaf.thickness / (length * length) * sqrt(leaf.youngs / (12.0 * leaf.density)) / TAU
}

/// Centimetres of tip displacement per (m/s)^2 of wind for a leaf `length` metres long.
pub fn bend_per_wind_squared(leaf: &Leaf, length: f64) -> f64 {
    let i = leaf.width * pow(leaf.thickness, 3.0) / 12.0;
    100.0 * (0.5 * leaf.air_density * leaf.drag * leaf.width) * pow(length, 4.0) / (8.0 * leaf.youngs * i)
}

/// Where the drag of wind `u` (m/s, x and y) holds the tip at rest, in cm, given `gain` from
/// [`bend_per_wind_squared`] and the blade's length `cap_cm * 1.25` (the bend stiffens: it is
/// held under `cap_cm` by a tanh).
pub fn tip_bend(gain: f64, cap_cm: f64, u: [f64; 2]) -> [f32; 2] {
    let g = gain * sqrt(u[0] * u[0] + u[1] * u[1]);
    let (dx, dy) = (g * u[0], g * u[1]);
    let d = sqrt(dx * dx + dy * dy).max(1e-12);
    let k = cap_cm * tanh(d / cap_cm) / d;
    [(dx * k) as f32, (dy * k) as f32]
}

/// One step `h` seconds of a tip, `s` = its displacement and velocity (x, y, vx, vy), toward
/// `target`, for a spring of angular frequency `omega` and damping `zeta`.
pub fn spring_step(omega: f32, zeta: f32, s: &mut [f32; 4], target: [f32; 2], h: f32) {
    let w2 = omega * omega;
    for c in 0..2 {
        let a = -2.0 * zeta * omega * s[2 + c] - w2 * (s[c] - target[c]);
        s[2 + c] += a * h;
        s[c] += s[2 + c] * h;
    }
}

/// One gust: a wave vector (rad/m), an amplitude (m/s) and a phase.
#[derive(Clone, Copy, Debug)]
struct Gust {
    k: [f64; 2],
    amp: f64,
    phase: f64,
}

/// The wind at the blades: a mean and eight gusts, wavelengths 0.8 m times 1.7^k.
#[derive(Clone, Debug)]
pub struct Wind {
    mean: [f64; 2],
    gusts: [Gust; 8],
}

impl Wind {
    /// A mean wind of `speed` m/s toward `heading` radians, with gusts of turbulence
    /// `intensity` (their standard deviation along the mean, over the speed), turning up to 35
    /// degrees either side of the heading; the phases and turns from `seed`.
    pub fn new(speed: f64, heading: f64, intensity: f64, seed: u64) -> Wind {
        let mut r = Stream(seed);
        let mut waves = [0.0f64; 8];
        let mut l = 0.8;
        let mut norm = 0.0;
        for w in waves.iter_mut() {
            *w = l;
            norm += pow(l, 2.0 / 3.0);
            l *= 1.7;
        }
        let sigma = intensity * speed;
        let mut gusts = [Gust { k: [0.0; 2], amp: 0.0, phase: 0.0 }; 8];
        for (g, &l) in gusts.iter_mut().zip(&waves) {
            let a = heading + 35f64.to_radians() * (2.0 * r.uniform() - 1.0);
            let k = TAU / l;
            *g = Gust { k: [k * cos(a), k * cos(a - core::f64::consts::FRAC_PI_2)], amp: sigma * sqrt(2.0 * pow(l, 2.0 / 3.0) / norm), phase: r.uniform() * TAU };
        }
        Wind { mean: [speed * cos(heading), speed * cos(heading - core::f64::consts::FRAC_PI_2)], gusts }
    }
    /// The mean wind (m/s).
    pub fn mean(&self) -> [f64; 2] {
        self.mean
    }
    /// The wind (m/s) at (`x`, `y`) cm at time `t` seconds: the gusts at a point are those at
    /// the point `mean * t` upwind of it at time 0.
    pub fn at(&self, x: f64, y: f64, t: f64) -> [f64; 2] {
        let (xm, ym) = (0.01 * x - self.mean[0] * t, 0.01 * y - self.mean[1] * t);
        let n = sqrt(self.mean[0] * self.mean[0] + self.mean[1] * self.mean[1]).max(1e-9);
        let mut u = self.mean;
        for g in &self.gusts {
            let ph = g.k[0] * xm + g.k[1] * ym + g.phase;
            // along the mean, and across it a little out of step
            let (c, s) = (g.amp * cos(ph), 0.5 * g.amp * cos(ph + 1.7));
            u[0] += (c * self.mean[0] - s * self.mean[1]) / n;
            u[1] += (c * self.mean[1] + s * self.mean[0]) / n;
        }
        u
    }
}

/// Boltzmann's constant, J/K.
pub const K_B: f64 = 1.380_649e-23;

/// The diffusion coefficient (m^2/s) of a sphere of `radius` m in a liquid of `viscosity` Pa s
/// at `kelvin` (Stokes and Einstein): kT / (6 pi eta r).
pub fn stokes_einstein(kelvin: f64, viscosity: f64, radius: f64) -> f64 {
    K_B * kelvin / (6.0 * core::f64::consts::PI * viscosity * radius)
}

/// An exact step of free diffusion in the plane for `dt` seconds: each coordinate takes a
/// normal step of variance 2 D dt.
pub fn brownian_step(d: f64, dt: f64, r: &mut Stream) -> [f64; 2] {
    let sigma = sqrt(2.0 * d * dt);
    [sigma * r.normal(), sigma * r.normal()]
}

/// `x` folded into [lo, hi] as a wall at each end reflects it, however far it has run.
pub fn fold(x: f64, lo: f64, hi: f64) -> f64 {
    let w = hi - lo;
    let u = x - lo - 2.0 * w * floor((x - lo) / (2.0 * w));
    lo + if u > w { 2.0 * w - u } else { u }
}

#[cfg(test)]
mod tests {
    extern crate std;
    use super::*;

    #[test]
    fn a_seven_centimetre_blade_rings_at_five_hertz_and_the_range_is_two_to_fifteen() {
        assert!((cantilever_hz(&GRASS, 0.07) - 5.04).abs() < 0.1);
        assert!(cantilever_hz(&GRASS, 0.04) > 14.0 && cantilever_hz(&GRASS, 0.10) < 2.6);
    }

    #[test]
    fn a_step_in_the_target_overshoots_by_the_damped_oscillators_amount() {
        // exp(-pi zeta / sqrt(1 - zeta^2)) = 62% at zeta 0.15, the peak at pi over the damped frequency
        let omega = 2.0 * core::f32::consts::PI * 5.0;
        let (mut s, mut peak, mut at) = ([0.0f32; 4], 0.0f32, 0.0f32);
        for k in 1..=4800 {
            spring_step(omega, 0.15, &mut s, [1.0, 0.0], 1.0 / 240.0);
            if s[0] > peak {
                (peak, at) = (s[0], k as f32 / 240.0);
            }
        }
        assert!((peak - 1.621).abs() < 0.03, "peak {peak}");
        let damped = omega * sqrt(1.0 - 0.15 * 0.15) as f32;
        assert!((at - core::f32::consts::PI / damped).abs() < 0.01, "peak at {at}");
        assert!((s[0] - 1.0).abs() < 1e-3 && s[1].abs() < 1e-6);
    }

    #[test]
    fn the_drag_bend_is_the_cantilever_formula() {
        // 7 cm blade, 1 m/s: 0.5 * 1.2 * 1.2 * 3e-3 * L^4 / (8 E I) = 5.5 mm
        let g = bend_per_wind_squared(&GRASS, 0.07);
        assert!((g - 0.55).abs() < 0.03, "{g} cm per (m/s)^2");
        let b = tip_bend(g, 5.6, [1.0, 0.0]);
        assert!((b[0] as f64 - 0.55).abs() < 0.05 && b[1] == 0.0);
        // and is held under the cap in a gale
        assert!(tip_bend(g, 5.6, [30.0, 0.0])[0] <= 5.6);
    }

    #[test]
    fn the_wind_has_its_mean_and_its_intensity_and_is_carried_downwind() {
        let theta = 20f64.to_radians();
        let w = Wind::new(1.5, theta, 0.45, 0x77_696e_64);
        let n = 16000;
        let along: std::vec::Vec<f64> = (0..n)
            .map(|k| {
                let u = w.at(100.0, -40.0, 0.5 * k as f64);
                u[0] * cos(theta) + u[1] * libm::sin(theta)
            })
            .collect();
        let mean = along.iter().sum::<f64>() / n as f64;
        let sd = sqrt(along.iter().map(|u| (u - mean) * (u - mean)).sum::<f64>() / n as f64);
        assert!((mean - 1.5).abs() < 0.12, "mean {mean}");
        assert!((sd / 1.5 - 0.45).abs() < 0.08, "intensity {}", sd / 1.5);
        let (a, b) = (w.at(0.0, 0.0, 0.0), w.at(150.0 * cos(theta), 150.0 * libm::sin(theta), 1.0));
        assert!((a[0] - b[0]).abs() < 1e-9 && (a[1] - b[1]).abs() < 1e-9);
        assert_ne!(w.at(0.0, 0.0, 3.0), w.at(100.0, 0.0, 3.0));
    }

    #[test]
    fn free_diffusion_has_a_mean_squared_displacement_of_four_d_t_and_a_wall_keeps_it_in() {
        // D r = kT / 6 pi eta: 0.2139 um^3/s in water at 20 C
        let d = stokes_einstein(293.15, 1.002e-3, 1.0e-6) * 1e12;
        assert!((d - 0.2139).abs() < 0.002, "{d}");
        let mut r = Stream(7);
        let (n, t) = (4000, 10.0);
        let mut msd = 0.0;
        for _ in 0..n {
            let mut p = [0.0; 2];
            for _ in 0..100 {
                let s = brownian_step(d, t / 100.0, &mut r);
                p = [p[0] + s[0], p[1] + s[1]];
            }
            msd += (p[0] * p[0] + p[1] * p[1]) / n as f64;
        }
        assert!((msd / (4.0 * d * t) - 1.0).abs() < 0.06, "{}", msd / (4.0 * d * t));
        for k in -50..50 {
            let f = fold(k as f64 * 0.37, 2.0, 3.0);
            assert!((2.0..=3.0).contains(&f), "{f}");
        }
        assert_eq!(fold(2.4, 2.0, 3.0), 2.4);
        assert!((fold(3.2, 2.0, 3.0) - 2.8).abs() < 1e-12 && (fold(1.7, 2.0, 3.0) - 2.3).abs() < 1e-12);
    }
}

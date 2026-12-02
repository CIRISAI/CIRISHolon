//! The Local Group.
//!
//! Five galaxies (the Milky Way, Andromeda, Triangulum and the two Magellanic Clouds) are point
//! masses that pull on one another, softened at 15 kpc so that a close pass is not a
//! singularity, and stepped by leapfrog ([`System::step2`]). Andromeda's and Triangulum's
//! discs are test particles in the field of each galaxy alone (the Milky Way's, scaled), so
//! they turn differentially. The galaxies beyond the group are carried outward by the Hubble
//! flow.
//!
//! Units: kpc, Myr, solar masses; the origin is the Milky Way's centre at the start.
use super::galaxy::{disc_particle, DiscModel, Particles, Potential, G, KMS, LY_KPC, R0};
use super::nbody::System;
use super::{add, norm, scale, sub, Rng, V3};

pub const MW: usize = 0;
pub const M31: usize = 1;
pub const M33: usize = 2;
pub const LMC: usize = 3;
pub const SMC: usize = 4;
pub const N: usize = 5;

/// The softening, kpc.
pub const SOFT: f64 = 15.0;
/// The Hubble constant, 70 km/s per Mpc, per Myr.
pub const HUBBLE: f64 = 70.0e-3 * KMS;

/// How a galaxy moves: a velocity in the galactic frame (km/s) or an approach speed along the
/// line of sight from the Milky Way's centre.
#[derive(Clone, Copy, Debug)]
pub enum Motion {
    Cartesian([f64; 3]),
    Radial(f64),
}

/// A unit vector from a galactic longitude and latitude in degrees.
pub fn dir(l: f64, b: f64) -> V3 {
    let (sl, cl) = (l * core::f64::consts::PI / 180.0).sin_cos();
    let (sb, cb) = (b * core::f64::consts::PI / 180.0).sin_cos();
    [cb * cl, cb * sl, sb]
}

#[allow(unused_imports)] // the methods are inherent where std is linked
use super::Fm;

/// A galaxy's place and velocity about the Milky Way's centre from its galactic longitude and
/// latitude (degrees), its distance from the Sun (light years) and its motion.
pub fn catalogue(l: f64, b: f64, ly: f64, m: Motion) -> (V3, V3) {
    let x = add([-R0, 0.0, 0.0], scale(dir(l, b), ly * LY_KPC));
    let v = match m {
        Motion::Cartesian(v) => scale(v, KMS),
        Motion::Radial(vr) => scale(scale(x, 1.0 / norm(x)), vr * KMS),
    };
    (x, v)
}

/// The group: its five masses ([`System`], `gm` in kpc^3/Myr^2) and two discs.
#[derive(Clone, Debug)]
pub struct LocalSim {
    pub sys: System<N>,
    pub pot31: Potential,
    pub pot33: Potential,
    /// Andromeda's and Triangulum's discs about their own centres, in their own planes.
    pub disc31: Particles,
    pub disc33: Particles,
}

/// The longest step, Myr.
pub const H_MAX: f64 = 2.0;
pub const MAX_STEPS: usize = 4;

impl LocalSim {
    /// `masses` in solar masses (the Milky Way first); `start` gives each galaxy's place and
    /// velocity; `n31` and `n33` are the particles in the two discs.
    pub fn new(masses: [f64; N], start: [(V3, V3); N], n31: usize, n33: usize) -> LocalSim {
        let mw = Potential::milky_way();
        let pot31 = mw.scaled(1.4, 1.5);
        let pot33 = mw.scaled(0.12, 0.45);
        let disc = |pot: &Potential, n: usize, radius: f64, len: f64, seed: u64| {
            let mut g = Rng(seed | 1);
            let model = DiscModel { scale: 3.8 * len * 0.6, radius, height: 0.3 * len, sigma: 0.13, contrast: 0.5 };
            let mut p = Particles::default();
            while p.len() < n {
                let (x, v, young) = disc_particle(pot, &model, &mut g, None, 0.0);
                p.x.push(x);
                p.v.push(v);
                p.pop.push(if young { 2 } else { 1 });
            }
            p
        };
        let disc31 = disc(&pot31, n31, 110_000.0 * LY_KPC, 1.5, 0x4d31);
        let disc33 = disc(&pot33, n33, 30_000.0 * LY_KPC, 0.45, 0x4d33);
        let (mut x, mut v, mut gm) = ([[0.0; 3]; N], [[0.0; 3]; N], [0.0; N]);
        for i in 0..N {
            x[i] = start[i].0;
            v[i] = start[i].1;
            gm[i] = G * masses[i];
        }
        LocalSim { sys: System::new(gm, SOFT, x, v), pot31, pot33, disc31, disc33 }
    }

    /// Advance by `dt` Myr. `discs` says whether the two discs step too.
    pub fn advance(&mut self, dt: f64, discs: bool) {
        if dt == 0.0 {
            return;
        }
        let n = ((dt.abs() / H_MAX).ceil() as usize).clamp(1, MAX_STEPS);
        let h = dt / n as f64;
        for _ in 0..n {
            let t = self.sys.t;
            self.sys.step2(h);
            if discs {
                self.disc31.step(&self.pot31, t, h);
                self.disc33.step(&self.pot33, t, h);
            }
        }
    }

    /// A galaxy's place relative to the Milky Way.
    pub fn about_mw(&self, i: usize) -> V3 {
        sub(self.sys.x[i], self.sys.x[MW])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn start() -> [(V3, V3); N] {
        [
            ([0.0; 3], [0.0; 3]),
            catalogue(121.2, -21.6, 2.5e6, Motion::Radial(-109.0)),
            catalogue(133.6, -31.3, 2.73e6, Motion::Radial(-44.0)),
            catalogue(280.5, -32.9, 163_000.0, Motion::Cartesian([-57.0, -226.0, 221.0])),
            catalogue(302.8, -44.3, 200_000.0, Motion::Cartesian([-87.0, -247.0, 149.0])),
        ]
    }

    /// Solar masses: the Milky Way, Andromeda, Triangulum and the Clouds.
    const MASSES: [f64; N] = [1.3e12, 1.8e12, 3.0e11, 1.8e11, 6.5e9];

    #[test]
    fn the_group_keeps_its_energy_momentum_and_angular_momentum() {
        let mut s = LocalSim::new(MASSES, start(), 50, 50);
        // the group's own frame: zero total momentum
        s.sys.centre();
        let (e0, l0) = (s.sys.energy(), s.sys.angular_momentum());
        for _ in 0..2500 {
            s.advance(2.0, false);
        }
        assert!(s.sys.t > 4999.0);
        let (e, l) = (s.sys.energy(), s.sys.angular_momentum());
        assert!(((e - e0) / e0).abs() < 2e-3, "{e0} {e}");
        assert!(norm(sub(l, l0)) / norm(l0) < 1e-10);
        assert!(norm(s.sys.momentum()) < 1e-12 * G * MASSES[1]);
    }

    #[test]
    fn andromeda_falls_toward_us_at_a_hundred_kilometres_a_second() {
        let mut s = LocalSim::new(MASSES, start(), 10, 10);
        let d0 = norm(s.about_mw(M31));
        assert!((d0 / LY_KPC / 2.5e6 - 1.0).abs() < 0.02);
        for _ in 0..500 {
            s.advance(2.0, false);
        }
        // a Gyr later. Falling at 109 km/s is 111 kpc a Gyr, and the pull of the two (a = G M /
        // d^2 = 2.4e-5 kpc/Myr^2 on the pair's 3.1e12 solar masses) adds half a t^2, 12 kpc:
        // 123. The Milky Way itself recoils from the Large Cloud's pull: the Cloud has 0.14 of
        // its mass and moves at 321 km/s, so the Milky Way moves up to 45 km/s, 45 kpc in a
        // Gyr along the line of sight at the very most. So 123 +- 45.
        let gain = d0 - norm(s.about_mw(M31));
        assert!(gain > 78.0 && gain < 168.0, "{gain} kpc in a Gyr");
        // the Large Cloud stays bound to the Milky Way: after a Gyr it is within 130 kpc
        assert!(norm(s.about_mw(LMC)) < 130.0);
    }
}

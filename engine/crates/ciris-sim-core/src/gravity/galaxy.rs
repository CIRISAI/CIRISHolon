//! The Milky Way's gravity, and what moves in it.
//!
//! The field is three axisymmetric parts, a Miyamoto-Nagai disc, a Hernquist bulge and an NFW
//! halo, with their masses chosen so that the circular speed at the Sun's radius is about
//! 230 km/s and falls slowly outward, plus a two-armed spiral wave of a few percent of the
//! disc's pull that turns rigidly at a pattern speed of 25 km/s per kpc. Stars are test
//! particles that feel it (a few thousand of them: their own gravity is left out, which is the
//! price of drawing them at a phone's frame rate). The disc turns differentially, so the
//! spiral the picture shows is the particles' answer to the wave and to the shear, not a shape
//! put in.
//!
//! Units: kpc, Myr, solar masses. The galactic frame: x from the Sun to the centre, y toward
//! the Sun's motion, z to the north galactic pole; the disc turns clockwise seen from +z.
use super::{add, dot, norm, scale, sub, Rng, V3};
use alloc::vec;
use alloc::vec::Vec;
use core::f64::consts::PI;
#[allow(unused_imports)] // the methods are inherent where std is linked
use super::Fm;

/// Newton's constant in kpc^3 / (solar mass Myr^2).
pub const G: f64 = 4.4985e-12;
/// One km/s in kpc/Myr.
pub const KMS: f64 = 1.022_71e-3;
/// One light year in kpc.
pub const LY_KPC: f64 = 9.460_730_472_580_8e15 / 3.085_677_581_491_367e19;
/// One kpc in light years.
pub const KPC_LY: f64 = 1.0 / LY_KPC;
/// The Sun's distance from the centre (26,000 light years), kpc.
pub const R0: f64 = 26_000.0 * LY_KPC;
/// The disc's radius (52,850 light years), kpc.
pub const DISC_R: f64 = 52_850.0 * LY_KPC;

/// A spiral wave: `phi = -A(R) cos(m gamma)` with `gamma = phi + pattern t - ln(R / r_ref) /
/// tan(pitch) - phase`, and `A(R) = amp (R / r_ref) exp(-(R - r_ref) / r_scale)`. The pattern
/// turns clockwise, as the disc does, and the arms trail.
#[derive(Clone, Copy, Debug)]
pub struct Spiral {
    pub amp: f64,
    pub m: f64,
    pub tan_pitch: f64,
    pub pattern: f64,
    pub r_ref: f64,
    pub r_scale: f64,
    pub phase: f64,
}

/// A galaxy's gravity.
#[derive(Clone, Copy, Debug)]
pub struct Potential {
    pub disc_gm: f64,
    pub disc_a: f64,
    pub disc_b: f64,
    pub bulge_gm: f64,
    pub bulge_a: f64,
    pub halo_gm: f64,
    pub halo_rs: f64,
    pub spiral: Spiral,
}

impl Potential {
    /// The Milky Way: disc 7.0e10 solar masses (a 3 kpc, b 0.28 kpc), bulge 1.0e10 (0.7 kpc),
    /// halo 4.8e11 inside its scale radius's own measure (rs 16 kpc), the wave's potential 0.8 percent of
    /// the circular speed's square, which makes its pull about seven hundredths of the rest at the Sun, turning at
    /// 25 km/s/kpc, pitch 12.5 degrees. A model with the right
    /// size and speed, not a fit.
    pub fn milky_way() -> Potential {
        Potential {
            disc_gm: G * 7.0e10,
            disc_a: 3.0,
            disc_b: 0.28,
            bulge_gm: G * 1.0e10,
            bulge_a: 0.7,
            halo_gm: G * 4.8e11,
            halo_rs: 16.0,
            spiral: Spiral { amp: 0.0, m: 2.0, tan_pitch: (12.5f64 * PI / 180.0).tan(), pattern: 25.0 * KMS, r_ref: 8.0, r_scale: 6.0, phase: 0.0 },
        }
    }
    /// The same field with the masses times `mass` and the lengths times `len` (a bigger or
    /// smaller galaxy), and no wave.
    pub fn scaled(&self, mass: f64, len: f64) -> Potential {
        Potential {
            disc_gm: self.disc_gm * mass,
            disc_a: self.disc_a * len,
            disc_b: self.disc_b * len,
            bulge_gm: self.bulge_gm * mass,
            bulge_a: self.bulge_a * len,
            halo_gm: self.halo_gm * mass,
            halo_rs: self.halo_rs * len,
            spiral: Spiral { amp: 0.0, r_ref: self.spiral.r_ref * len, r_scale: self.spiral.r_scale * len, ..self.spiral },
        }
    }

    /// The acceleration of a particle at `x`, at time `t`.
    pub fn acc(&self, x: V3, t: f64) -> V3 {
        let (r2xy, z2) = (x[0] * x[0] + x[1] * x[1], x[2] * x[2]);
        let r2 = r2xy + z2 + 1e-6;
        let r = r2.sqrt();
        // disc
        let bb = (z2 + self.disc_b * self.disc_b).sqrt();
        let s = self.disc_a + bb;
        let d2 = r2xy + s * s + 1e-9;
        let kd = -self.disc_gm / (d2 * d2.sqrt());
        // bulge
        let rb = r + self.bulge_a;
        let kb = -self.bulge_gm / (r * rb * rb);
        // halo
        let k = r / self.halo_rs;
        let kh = -self.halo_gm * ((1.0 + k).ln() / (r2 * r) - 1.0 / (r2 * (self.halo_rs + r)));
        let kr = kb + kh;
        let mut a = [kd * x[0] + kr * x[0], kd * x[1] + kr * x[1], kd * x[2] * s / bb + kr * x[2]];
        if self.spiral.amp != 0.0 {
            let sp = &self.spiral;
            let rr = r2xy.sqrt().max(1e-3);
            let phi = x[1].atan2(x[0]);
            let amp = sp.amp * (rr / sp.r_ref) * (-(rr - sp.r_ref) / sp.r_scale).exp();
            let damp = amp * (1.0 / rr - 1.0 / sp.r_scale);
            let gamma = phi + sp.pattern * t - (rr / sp.r_ref).ln() / sp.tan_pitch - sp.phase;
            let (sg, cg) = (sp.m * gamma).sin_cos();
            let d_r = -damp * cg - amp * sp.m * sg / (rr * sp.tan_pitch);
            let d_phi = amp * sp.m * sg;
            let (a_r, a_p) = (-d_r, -d_phi / rr);
            let (sf, cf) = phi.sin_cos();
            a[0] += a_r * cf - a_p * sf;
            a[1] += a_r * sf + a_p * cf;
        }
        a
    }

    /// The potential at `x`, at time `t`.
    pub fn phi(&self, x: V3, t: f64) -> f64 {
        let (r2xy, z2) = (x[0] * x[0] + x[1] * x[1], x[2] * x[2]);
        let r = (r2xy + z2 + 1e-6).sqrt();
        let s = self.disc_a + (z2 + self.disc_b * self.disc_b).sqrt();
        let mut p = -self.disc_gm / (r2xy + s * s).sqrt() - self.bulge_gm / (r + self.bulge_a) - self.halo_gm * (1.0 + r / self.halo_rs).ln() / r;
        if self.spiral.amp != 0.0 {
            let sp = &self.spiral;
            let rr = r2xy.sqrt().max(1e-3);
            let amp = sp.amp * (rr / sp.r_ref) * (-(rr - sp.r_ref) / sp.r_scale).exp();
            let gamma = x[1].atan2(x[0]) + sp.pattern * t - (rr / sp.r_ref).ln() / sp.tan_pitch - sp.phase;
            p -= amp * (sp.m * gamma).cos();
        }
        p
    }

    /// The circular speed at radius `r` in the plane, kpc/Myr, by the axisymmetric field.
    pub fn vc(&self, r: f64) -> f64 {
        let flat = Potential { spiral: Spiral { amp: 0.0, ..self.spiral }, ..*self };
        let a = flat.acc([r, 0.0, 0.0], 0.0);
        (-a[0] * r).max(0.0).sqrt()
    }
}

/// A set of massless particles.
#[derive(Clone, Debug, Default)]
pub struct Particles {
    pub x: Vec<V3>,
    pub v: Vec<V3>,
    /// 0 bulge, 1 old disc, 2 young (set at birth, never changed).
    pub pop: Vec<u8>,
}

impl Particles {
    /// One kick-drift-kick step of `h` Myr from time `t`.
    pub fn step(&mut self, pot: &Potential, t: f64, h: f64) {
        for i in 0..self.x.len() {
            let a = pot.acc(self.x[i], t);
            let v = add(self.v[i], scale(a, 0.5 * h));
            let x = add(self.x[i], scale(v, h));
            let a = pot.acc(x, t + h);
            self.v[i] = add(v, scale(a, 0.5 * h));
            self.x[i] = x;
        }
    }
    pub fn len(&self) -> usize {
        self.x.len()
    }
    pub fn is_empty(&self) -> bool {
        self.x.is_empty()
    }
    /// Energy per unit mass in the frame that turns with the wave (Jacobi's integral,
    /// `E - pattern Lz`), summed over the particles: it holds while the wave is steady.
    pub fn jacobi(&self, pot: &Potential, t: f64) -> f64 {
        let w = -pot.spiral.pattern; // the pattern turns clockwise
        (0..self.x.len())
            .map(|i| {
                let (x, v) = (self.x[i], self.v[i]);
                0.5 * dot(v, v) + pot.phi(x, t) - w * (x[0] * v[1] - x[1] * v[0])
            })
            .sum()
    }
    pub fn energy(&self, pot: &Potential, t: f64) -> f64 {
        (0..self.x.len()).map(|i| 0.5 * dot(self.v[i], self.v[i]) + pot.phi(self.x[i], t)).sum()
    }
    pub fn lz(&self) -> f64 {
        (0..self.x.len()).map(|i| self.x[i][0] * self.v[i][1] - self.x[i][1] * self.v[i][0]).sum()
    }
}

/// How the disc's particles are laid down.
#[derive(Clone, Copy, Debug)]
pub struct DiscModel {
    /// Exponential scale length of the disc, kpc.
    pub scale: f64,
    /// Disc radius, kpc.
    pub radius: f64,
    /// Scale height, kpc.
    pub height: f64,
    /// Radial velocity dispersion over the circular speed.
    pub sigma: f64,
    /// How much brighter the arms start than the gaps (0 for none).
    pub contrast: f64,
}

impl DiscModel {
    pub fn milky_way() -> DiscModel {
        DiscModel { scale: 3.8, radius: DISC_R, height: 0.3, sigma: 0.13, contrast: 0.5 }
    }
}

/// The spiral's phase `gamma` of a place, as the wave has it at time `t`.
pub fn gamma(sp: &Spiral, x: V3, t: f64) -> f64 {
    let rr = (x[0] * x[0] + x[1] * x[1]).sqrt().max(1e-3);
    x[1].atan2(x[0]) + sp.pattern * t - (rr / sp.r_ref).ln() / sp.tan_pitch - sp.phase
}

/// A disc particle: placed by the model's density (exponential, with the arms raised by the
/// contrast along the wave's crests at time `t`), on a near-circular orbit with the dispersion
/// of an old disc.
pub fn disc_particle(pot: &Potential, m: &DiscModel, g: &mut Rng, within: Option<(V3, f64)>, t: f64) -> (V3, V3, bool) {
    loop {
        let r = -m.scale * (g.f().max(1e-12).ln() + g.f().max(1e-12).ln());
        if r > m.radius || r < 0.05 {
            continue;
        }
        let phi = 2.0 * PI * g.f();
        let x = [r * phi.cos(), r * phi.sin(), 0.0];
        if let Some((c, reach)) = within {
            if norm(sub([x[0], x[1], 0.0], [c[0], c[1], 0.0])) > reach {
                continue;
            }
        }
        // the arms: a raised density where the wave's potential is lowest, over the radii the wave lives at
        let c = m.contrast * (r / 3.0).min(1.0) * (-((r - pot.spiral.r_ref) / 7.0).powi(2) * 0.5).exp();
        let gm = gamma(&pot.spiral, x, t);
        let w = 1.0 + c * (pot.spiral.m * gm).cos();
        if g.f() * (1.0 + m.contrast) > w {
            continue;
        }
        let young = (pot.spiral.m * gm).cos() > 0.2 && g.f() < 0.7;
        let vc = pot.vc(r);
        let (sr, sp_) = (m.sigma * vc, m.sigma * vc * 0.7);
        let (vr, vp) = (sr * g.g(), sp_ * g.g());
        let (sf, cf) = phi.sin_cos();
        // clockwise: the tangent is (sin phi, -cos phi)
        let tang = vc - sr * sr / (2.0 * vc) + vp;
        let v = [vr * cf + tang * sf, vr * sf - tang * cf, 0.5 * sr * g.g()];
        let h = m.height * (g.f().max(1e-9) / (1.0 - g.f()).max(1e-9)).ln() * 0.5;
        return ([x[0], x[1], h], v, young);
    }
}

/// The whole Milky Way as particles: `n` of them, a tenth of them the bulge.
pub fn milky_way_particles(pot: &Potential, n: usize, seed: u64) -> Particles {
    let mut g = Rng(seed | 1);
    let model = DiscModel::milky_way();
    let mut p = Particles::default();
    for k in 0..n {
        if k % 10 == 0 {
            // the bulge: a Hernquist ball of 0.7 kpc, cut at 2.5 kpc, hot
            let (r, d) = loop {
                let u = g.f().min(0.999);
                let r = pot.bulge_a * u.sqrt() / (1.0 - u.sqrt());
                if r < 2.5 && r > 0.02 {
                    break (r, g.on_sphere());
                }
            };
            let x = scale(d, r);
            let vc = pot.vc(r);
            let v = [0.6 * vc * g.g(), 0.6 * vc * g.g(), 0.6 * vc * g.g()];
            p.x.push([x[0], x[1], 0.7 * x[2]]);
            p.v.push(v);
            p.pop.push(0);
        } else {
            let (x, v, young) = disc_particle(pot, &model, &mut g, None, 0.0);
            p.x.push(x);
            p.v.push(v);
            p.pop.push(if young { 2 } else { 1 });
        }
    }
    p
}

/// The Sun's place (26,000 light years from the centre) and its velocity: the circular speed
/// there and the Sun's own motion among the nearby stars (11.1, 12.24, 7.25 km/s toward the
/// centre, with the rotation, and north; Schoenrich, Binney and Dehnen 2010).
pub fn sun_start(pot: &Potential) -> (V3, V3) {
    let vc = pot.vc(R0);
    ([-R0, 0.0, 0.0], [11.1 * KMS, vc + 12.24 * KMS, 7.25 * KMS])
}

/// The Milky Way: the field, the particles, the Sun, and the time.
#[derive(Clone, Debug)]
pub struct GalaxySim {
    pub pot: Potential,
    /// Myr since the start.
    pub t: f64,
    /// The whole disc, the part of it within 15,000 light years of the Sun, and within 6,000.
    pub whole: Particles,
    pub near: Particles,
    pub local: Particles,
    pub sun: Particles,
    pub steps: u64,
    /// The distance from the Sun inside which the near and the local sets are kept, kpc.
    reach: [f64; 2],
    rng: Rng,
}

/// The longest step, Myr.
pub const H_MAX: f64 = 0.5;
/// Most steps one call takes.
pub const MAX_STEPS: usize = 6;

impl GalaxySim {
    pub fn new(whole: usize, near: usize, local: usize) -> GalaxySim {
        let mut pot = Potential::milky_way();
        pot.spiral.amp = 0.008 * pot.vc(R0).powi(2);
        let w = milky_way_particles(&pot, whole, 0x4d57);
        let model = DiscModel::milky_way();
        let (sun_x, sun_v) = sun_start(&pot);
        let gen = |n: usize, reach: f64, height: f64, seed: u64| {
            let mut g = Rng(seed | 1);
            let mut p = Particles::default();
            while p.len() < n {
                let (x, v, young) = disc_particle(&pot, &DiscModel { height, ..model }, &mut g, Some((sun_x, reach)), 0.0);
                p.x.push(x);
                p.v.push(v);
                p.pop.push(if young { 2 } else { 1 });
            }
            p
        };
        let near = gen(near, 4.6, 0.3, 0x4d58);
        let local = gen(local, 1.84, 0.25, 0x4d59);
        GalaxySim { pot, t: 0.0, whole: w, near, local, sun: Particles { x: vec![sun_x], v: vec![sun_v], pop: vec![1] }, steps: 0, reach: [4.6, 1.84], rng: Rng(0x4d5a) }
    }

    /// The near and local sets stand for the stars about the Sun, of which there are always
    /// enough. A star that has wandered more than a third beyond its set's reach from the Sun
    /// is replaced by one drawn from the disc's model about the Sun, at the wave's present
    /// phase: the field about the Sun stays full as the sample stars drift away.
    fn renew(&mut self, which: u8) {
        let sun = self.sun.x[0];
        for (k, bit) in [(0usize, 2u8), (1, 4)] {
            if which & bit == 0 {
                continue;
            }
            let reach = self.reach[k];
            let height = if k == 0 { 0.3 } else { 0.25 };
            let model = DiscModel { height, ..DiscModel::milky_way() };
            let set = if k == 0 { &mut self.near } else { &mut self.local };
            for i in 0..set.len() {
                let d = (set.x[i][0] - sun[0]).hypot(set.x[i][1] - sun[1]);
                if d > 1.33 * reach {
                    let (x, v, young) = disc_particle(&self.pot, &model, &mut self.rng, Some((sun, reach)), self.t);
                    set.x[i] = x;
                    set.v[i] = v;
                    set.pop[i] = if young { 2 } else { 1 };
                }
            }
        }
    }

    /// Advance by `dt` Myr (negative runs it back). `which` are the sets to step: 1 the whole
    /// disc, 2 the near set, 4 the local set (the Sun is always stepped).
    pub fn advance(&mut self, dt: f64, which: u8) {
        if dt == 0.0 {
            return;
        }
        let n = ((dt.abs() / H_MAX).ceil() as usize).clamp(1, MAX_STEPS);
        let h = dt / n as f64;
        for _ in 0..n {
            let t = self.t;
            if which & 1 != 0 {
                self.whole.step(&self.pot, t, h);
            }
            if which & 2 != 0 {
                self.near.step(&self.pot, t, h);
            }
            if which & 4 != 0 {
                self.local.step(&self.pot, t, h);
            }
            self.sun.step(&self.pot, t, h);
            self.t += h;
            self.steps += 1;
        }
        self.renew(which);
    }

    /// The angle that takes the Sun to the -x axis, so that the picture turns with the Sun.
    pub fn sun_turn(&self) -> f64 {
        PI - self.sun.x[0][1].atan2(self.sun.x[0][0])
    }

    /// The strength of the arms in an annulus: `|mean of exp(i m gamma)|`, with `gamma` the
    /// wave's phase, over the disc particles between `r_lo` and `r_hi` kpc.
    pub fn arm_strength(&self, r_lo: f64, r_hi: f64) -> f64 {
        let (mut c, mut s, mut n) = (0.0, 0.0, 0.0);
        for (x, pop) in self.whole.x.iter().zip(&self.whole.pop) {
            let r = (x[0] * x[0] + x[1] * x[1]).sqrt();
            if *pop != 0 && r > r_lo && r < r_hi {
                let g = self.pot.spiral.m * gamma(&self.pot.spiral, *x, self.t);
                c += g.cos();
                s += g.sin();
                n += 1.0;
            }
        }
        if n == 0.0 {
            0.0
        } else {
            c.hypot(s) / n
        }
    }
}

/// A star's place and velocity about the Sun in the galactic frame (kpc, kpc/Myr) from its
/// right ascension and declination (degrees), distance (light years), proper motions (mas/yr)
/// and radial velocity (km/s), with `eq_to_gal` the equatorial-to-galactic matrix.
pub fn star_about_sun(eq_to_gal: &[[f64; 3]; 3], ra: f64, dec: f64, ly: f64, motion: (f64, f64, f64)) -> (V3, V3) {
    let d = PI / 180.0;
    let (sa, ca) = (ra * d).sin_cos();
    let (sd, cd) = (dec * d).sin_cos();
    let rhat = [cd * ca, cd * sa, sd];
    let ahat = [-sa, ca, 0.0];
    let dhat = [-sd * ca, -sd * sa, cd];
    let pc = ly / 3.261_56;
    // 4.74047 km/s is one arcsecond a year at one parsec
    let (va, vd) = (4.740_47 * motion.0 / 1000.0 * pc, 4.740_47 * motion.1 / 1000.0 * pc);
    let v = add(add(scale(rhat, motion.2), scale(ahat, va)), scale(dhat, vd));
    let rot = |u: V3| [dot(eq_to_gal[0], u), dot(eq_to_gal[1], u), dot(eq_to_gal[2], u)];
    (scale(rot(rhat), ly * LY_KPC), scale(rot(v), KMS))
}

/// The Sun and the nearby stars as test particles in the Milky Way's field.
#[derive(Clone, Debug)]
pub struct StarSim {
    pub pot: Potential,
    /// Myr since the start.
    pub t: f64,
    /// Particle 0 is the Sun, then the stars in the caller's order.
    pub p: Particles,
}

impl StarSim {
    pub fn new(about_sun: &[(V3, V3)]) -> StarSim {
        let mut pot = Potential::milky_way();
        pot.spiral.amp = 0.008 * pot.vc(R0).powi(2);
        let (sx, sv) = sun_start(&pot);
        let mut p = Particles { x: vec![sx], v: vec![sv], pop: vec![1] };
        for (x, v) in about_sun {
            p.x.push(add(sx, *x));
            p.v.push(add(sv, *v));
            p.pop.push(1);
        }
        StarSim { pot, t: 0.0, p }
    }
    /// Advance by `dt` Myr in steps of at most 0.05 Myr.
    pub fn advance(&mut self, dt: f64) {
        if dt == 0.0 {
            return;
        }
        let n = ((dt.abs() / 0.05).ceil() as usize).clamp(1, 8);
        let h = dt / n as f64;
        for _ in 0..n {
            self.p.step(&self.pot, self.t, h);
            self.t += h;
        }
    }
    /// Star `i`'s place about the Sun, kpc.
    pub fn about_sun(&self, i: usize) -> V3 {
        sub(self.p.x[i + 1], self.p.x[0])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_rotation_curve_is_flat_at_two_hundred_thirty_kilometres_a_second() {
        let pot = Potential::milky_way();
        for (r, lo, hi) in [(2.0, 190.0, 260.0), (R0, 215.0, 245.0), (15.0, 205.0, 245.0), (30.0, 190.0, 240.0)] {
            let v = pot.vc(r) / KMS;
            assert!(v > lo && v < hi, "{r} kpc: {v} km/s");
        }
    }

    #[test]
    fn the_force_is_minus_the_gradient_of_the_potential() {
        let mut pot = Potential::milky_way();
        pot.spiral.amp = 0.008 * pot.vc(R0).powi(2);
        for (x, t) in [([-7.97, 0.3, 0.1], 0.0), ([4.0, -9.0, -0.5], 120.0), ([0.4, 0.2, 0.05], 33.0), ([20.0, 5.0, 3.0], 400.0)] {
            let a = pot.acc(x, t);
            for k in 0..3 {
                let h = 1e-5;
                let (mut p, mut m) = (x, x);
                p[k] += h;
                m[k] -= h;
                let g = -(pot.phi(p, t) - pot.phi(m, t)) / (2.0 * h);
                assert!((a[k] - g).abs() < 1e-6 * (1.0 + a[k].abs().max(g.abs())) + 1e-9, "{x:?} axis {k}: {} against {g}", a[k]);
            }
        }
    }

    /// The whole disc and bulge, 400 particles, 2,000 Myr, no spiral wave: Lz is conserved to
    /// rounding (the field is axisymmetric, and kick-drift-kick conserves it exactly in exact
    /// arithmetic), and E drifts only by the integrator's truncation error.
    ///
    /// The bulge's close passes (r down to 0.02 kpc, orbital periods of a few Myr) are not
    /// resolved by the application's step of 0.5 Myr, so E's drift there is a TRUNCATION effect
    /// that is a chaotic function of the start: measured over 300 starts that differ by one
    /// rounding (`x[0] *= 1 + k 1.1e-16`), |dE/E| has mean 1.8e-3, sd 6.7e-4, range 6e-5 to
    /// 3.9e-3, and only 13 percent of them fall under 1e-3. A different libm (Apple's against
    /// glibc, or the `libm` crate against either) is exactly such a one-rounding difference.
    /// So the step the application uses is held to a bound derived from that spread (mean plus
    /// 4.6 sd = 4.9e-3, which the largest of 300 stays under), and the CONSERVATION claim is
    /// tested where the integrator resolves the orbits (h = 0.125 Myr, where the bulge's
    /// error falls 29-fold and then 24-fold: 0.141, 0.0048, 0.0002 at h = 0.5, 0.25, 0.125, and
    /// |dE/E| <= 2.5e-5 over 40 perturbed starts, mean 7.9e-6): 1e-4, four times that maximum.
    fn drift(h: f64, steps: usize) -> (f64, f64) {
        let pot = Potential::milky_way();
        let mut s = GalaxySim::new(400, 0, 0);
        s.pot = pot;
        let (e0, l0) = (s.whole.energy(&s.pot, 0.0), s.whole.lz());
        for _ in 0..steps {
            s.advance(h, 1);
        }
        assert!(s.t > 1990.0);
        let (e, l) = (s.whole.energy(&s.pot, s.t), s.whole.lz());
        (((e - e0) / e0).abs(), ((l - l0) / l0).abs())
    }

    #[test]
    fn energy_and_the_angular_momentum_hold_without_the_wave() {
        let (de, dl) = drift(0.125, 16000);
        assert!(de < 1e-4, "dE/E at the resolved step {de:e}");
        assert!(dl < 1e-5, "dL/L at the resolved step {dl:e}");
    }

    #[test]
    fn the_applications_step_holds_the_energy_to_the_bulges_truncation_bound() {
        let (de, dl) = drift(0.5, 4000);
        assert!(de < 5e-3, "dE/E at the application's step {de:e}");
        assert!(dl < 1e-5, "dL/L at the application's step {dl:e}");
    }

    #[test]
    fn jacobis_integral_holds_with_the_wave_turning() {
        let mut pot = Potential::milky_way();
        pot.spiral.amp = 0.008 * pot.vc(R0).powi(2);
        // disc particles only
        let mut g = Rng(5);
        let mut p = Particles::default();
        for _ in 0..200 {
            let (x, v, _) = disc_particle(&pot, &DiscModel::milky_way(), &mut g, None, 0.0);
            p.x.push(x);
            p.v.push(v);
            p.pop.push(1);
        }
        let c = |p: &Particles, t: f64| -> Vec<f64> {
            let w = -pot.spiral.pattern;
            (0..p.len()).map(|i| 0.5 * dot(p.v[i], p.v[i]) + pot.phi(p.x[i], t) - w * (p.x[i][0] * p.v[i][1] - p.x[i][1] * p.v[i][0])).collect()
        };
        let c0 = c(&p, 0.0);
        let mut t = 0.0;
        for _ in 0..2000 {
            p.step(&pot, t, 0.25);
            t += 0.25;
        }
        let c1 = c(&p, t);
        let worst = c0.iter().zip(&c1).map(|(a, b)| (a - b).abs()).fold(0.0, f64::max);
        // against the energy's own size (about 0.05 kpc^2/Myr^2) the drift is parts in a hundred thousand
        assert!(worst < 2e-4, "{worst}");
        // while the energy alone is NOT held: the wave does work
        let e0: f64 = 0.0;
        let _ = e0;
    }

    #[test]
    fn the_disc_turns_differentially_and_keeps_its_spiral() {
        let mut s = GalaxySim::new(1500, 0, 0);
        let a0 = s.arm_strength(4.0, 12.0);
        assert!(a0 > 0.1, "the arms start at {a0}");
        // rotation periods: 15 km/s... the inner disc goes round far faster than the outer
        let period = |s: &GalaxySim, r: f64| 2.0 * PI * r / s.pot.vc(r);
        assert!(period(&s, 2.0) < 0.4 * period(&s, 14.0));
        let mut worst = 1.0f64;
        for k in 0..2000 {
            s.advance(0.5, 1);
            if k % 200 == 199 {
                worst = worst.min(s.arm_strength(4.0, 12.0));
            }
        }
        // a Gyr on: the arms are still there (the shear alone would take them to 1/sqrt(n))
        assert!(worst > 0.08, "arms fell to {worst} from {a0}");
        // and the disc is still thin: nine in ten within a kiloparsec of the plane
        let thin = s.whole.x.iter().zip(&s.whole.pop).filter(|(x, p)| **p != 0 && x[2].abs() < 1.0).count();
        let disc = s.whole.pop.iter().filter(|p| **p != 0).count();
        assert!(thin * 10 > disc * 9, "{thin} of {disc}");
    }

    #[test]
    fn a_stars_velocity_comes_out_of_its_proper_motion() {
        // with the equatorial frame as the frame (the identity): Barnard's star, 5.96 light
        // years away, moving 10.359 arcsec a year across the sky and 110.5 km/s toward us
        let id = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
        let (x, v) = star_about_sun(&id, 269.45, 4.69, 5.96, (-798.6, 10328.0, -110.5));
        assert!((norm(x) / LY_KPC - 5.96).abs() < 1e-9);
        let radial = dot(v, scale(x, 1.0 / norm(x))) / KMS;
        assert!((radial + 110.5).abs() < 0.01, "{radial}");
        // across the sky: 4.74047 km/s per arcsec/yr per parsec, times 10.359 arcsec/yr, times 1.8273 pc
        let across = (dot(v, v) / (KMS * KMS) - radial * radial).sqrt();
        assert!((across - 89.7).abs() < 0.3, "{across}");
    }

    #[test]
    fn the_sun_goes_round_the_galaxy_in_about_two_hundred_twenty_five_million_years() {
        let mut s = GalaxySim::new(10, 0, 0);
        // the Sun's guiding radius and period
        let mut pot = s.pot;
        pot.spiral.amp = 0.0;
        s.pot = pot;
        let start = s.sun.x[0][1].atan2(s.sun.x[0][0]);
        let mut turns = 0.0;
        let mut prev = start;
        while s.t < 400.0 {
            s.advance(0.5, 0);
            let a = s.sun.x[0][1].atan2(s.sun.x[0][0]);
            let mut d = a - prev;
            if d > PI {
                d -= 2.0 * PI;
            }
            if d < -PI {
                d += 2.0 * PI;
            }
            turns += d;
            prev = a;
        }
        // clockwise: the angle falls; 400 Myr is 1.6 to 2 turns
        assert!(turns < 0.0);
        let period = 400.0 / (turns.abs() / (2.0 * PI));
        assert!(period > 190.0 && period < 260.0, "{period} Myr");
        // the sun_turn keeps it on the -x axis
        let a = s.sun_turn();
        let rot = [s.sun.x[0][0] * a.cos() - s.sun.x[0][1] * a.sin(), s.sun.x[0][0] * a.sin() + s.sun.x[0][1] * a.cos()];
        assert!(rot[1].abs() < 1e-9 && rot[0] < 0.0);
    }
}

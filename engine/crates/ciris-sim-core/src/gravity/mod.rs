//! Newtonian gravity, stepped.
//!
//! The core's other dynamics are springs and contacts; this is the inverse-square law, for
//! the scales (a solar system, a galaxy, a group of galaxies, the growth of structure in an
//! expanding universe) that the ladder draws. Like the rest of the crate it is `no_std`,
//! allocation only behind `alloc`, and bit-reproducible: nothing here reads a clock or a
//! random source it was not handed.
//!
//! | module          | what it is                                                                   |
//! |-----------------|------------------------------------------------------------------------------|
//! | [`nbody`]       | `N` bodies in mutual gravity (softened if asked): kick-drift-kick and Yoshida's fourth-order step, with the integrals that check them; swarms of massless test particles pulled by moving sources |
//! | [`kepler`]      | orbital elements to state vectors and back, the osculating ellipse, and exact two-body propagation by universal variables; clouds of comets |
//! | [`solar`]       | the Sun, the eight planets, the Moon and Pluto from the catalogue's mean elements, with an asteroid and a Kuiper belt |
//! | [`galaxy`]      | a galaxy's field (disc, bulge, halo, a turning spiral wave), test particles in it, the Milky Way's start, and the nearby stars |
//! | [`local`]       | the Local Group: five softened masses and two discs of test particles       |
//! | [`zeldovich`]   | a random displacement field grown by the Zel'dovich approximation, given the growth factor `D` (the Friedmann clock and `D(a)` are `holon_closure::frame::Universe`'s) |
//!
//! Every function states its units; none reads the others' unit conventions.
pub mod galaxy;
pub mod kepler;
pub mod local;
pub mod nbody;
pub mod solar;
pub mod zeldovich;

pub type V3 = [f64; 3];

/// The floating-point functions of `std`, from `libm`, so that this `no_std` module can write
/// `x.sin()`. Where `std` is linked (the library's own `#[cfg(test)]` build) the inherent
/// methods take priority and call the HOST's libm, which differs from this one in the last bit
/// (measured: the Milky Way start's energy, -63.361667555465544 on glibc, -63.36166755546553 here), so
/// the bit-reproducible path is the one without `std`, pinned by `tests/galaxy_libm_path.rs`.
pub trait Fm: Sized {
    fn sqrt(self) -> f64;
    fn sin(self) -> f64;
    fn cos(self) -> f64;
    fn sin_cos(self) -> (f64, f64);
    fn tan(self) -> f64;
    fn atan2(self, x: f64) -> f64;
    fn acos(self) -> f64;
    fn ln(self) -> f64;
    fn exp(self) -> f64;
    fn powf(self, p: f64) -> f64;
    fn powi(self, n: i32) -> f64;
    fn abs(self) -> f64;
    fn ceil(self) -> f64;
    fn hypot(self, y: f64) -> f64;
    fn cosh(self) -> f64;
    fn sinh(self) -> f64;
    fn rem_euclid(self, m: f64) -> f64;
}

impl Fm for f64 {
    fn sqrt(self) -> f64 {
        libm::sqrt(self)
    }
    fn sin(self) -> f64 {
        libm::sin(self)
    }
    fn cos(self) -> f64 {
        libm::cos(self)
    }
    fn sin_cos(self) -> (f64, f64) {
        libm::sincos(self)
    }
    fn tan(self) -> f64 {
        libm::tan(self)
    }
    fn atan2(self, x: f64) -> f64 {
        libm::atan2(self, x)
    }
    fn acos(self) -> f64 {
        libm::acos(self)
    }
    fn ln(self) -> f64 {
        libm::log(self)
    }
    fn exp(self) -> f64 {
        libm::exp(self)
    }
    fn powf(self, p: f64) -> f64 {
        libm::pow(self, p)
    }
    fn powi(self, n: i32) -> f64 {
        libm::pow(self, n as f64)
    }
    fn abs(self) -> f64 {
        libm::fabs(self)
    }
    fn ceil(self) -> f64 {
        libm::ceil(self)
    }
    fn hypot(self, y: f64) -> f64 {
        libm::hypot(self, y)
    }
    fn cosh(self) -> f64 {
        libm::cosh(self)
    }
    fn sinh(self) -> f64 {
        libm::sinh(self)
    }
    fn rem_euclid(self, m: f64) -> f64 {
        let r = libm::fmod(self, m);
        if r < 0.0 {
            r + libm::fabs(m)
        } else {
            r
        }
    }
}

/// A small deterministic generator (xorshift64*), so that a simulation's start is the same on
/// every machine.
#[derive(Clone, Debug)]
pub struct Rng(pub u64);

impl Rng {
    pub fn next_u64(&mut self) -> u64 {
        self.0 ^= self.0 >> 12;
        self.0 ^= self.0 << 25;
        self.0 ^= self.0 >> 27;
        self.0.wrapping_mul(0x2545_f491_4f6c_dd1d)
    }
    /// Uniform in [0, 1).
    pub fn f(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }
    /// Standard normal (Box-Muller).
    pub fn g(&mut self) -> f64 {
        let (a, b) = (self.f().max(1e-300), self.f());
        (-2.0 * a.ln()).sqrt() * (2.0 * core::f64::consts::PI * b).cos()
    }
    pub fn on_sphere(&mut self) -> V3 {
        let z = 2.0 * self.f() - 1.0;
        let t = 2.0 * core::f64::consts::PI * self.f();
        let s = (1.0 - z * z).sqrt();
        [s * t.cos(), s * t.sin(), z]
    }
}

pub fn add(a: V3, b: V3) -> V3 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
pub fn sub(a: V3, b: V3) -> V3 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
pub fn scale(a: V3, k: f64) -> V3 {
    [a[0] * k, a[1] * k, a[2] * k]
}
pub fn dot(a: V3, b: V3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
pub fn cross(a: V3, b: V3) -> V3 {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
pub fn norm(a: V3) -> f64 {
    dot(a, a).sqrt()
}

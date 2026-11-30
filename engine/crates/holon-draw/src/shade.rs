//! The reference for holon-draw's clear surface and sky (`surface` on a world batch, draw.js's
//! SURFACE), written ONCE here. The two browser backends implement these functions in their
//! shaders and add no logic of their own; `tools/surface_referee.mjs` holds each to the numbers
//! this module writes into `web/surface_ref.json` (within 2 of 255), and the tests below hold
//! this module to closed forms.
//!
//! STUB: the signatures and the tests are committed first; every body fails its test.

pub type Rgb = [f64; 3];

/// A declared sky: a gradient from the horizon up to the zenith and down to the ground, and
/// optionally a sun.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sky {
    pub zenith: Rgb,
    pub horizon: Rgb,
    pub ground: Rgb,
    pub sun: Option<Sun>,
}

/// A sun in a sky: the unit direction toward it, its colour added, and its tightness.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sun {
    pub dir: [f64; 3],
    pub rgb: Rgb,
    pub power: f64,
}

/// Schlick's approximation of Fresnel reflectance: `f0 + (1 - f0) (1 - cos)^5`.
pub fn fresnel_schlick(_f0: f64, _cos_theta: f64) -> f64 {
    f64::NAN
}

/// Schlick per channel (a conductor's `f0` is its colour).
pub fn fresnel_schlick_rgb(_f0: Rgb, _cos_theta: f64) -> Rgb {
    [f64::NAN; 3]
}

/// Beer-Lambert transmittance per channel: `exp(-absorb * thickness)`.
pub fn beer_lambert(_absorb: Rgb, _thickness: f64) -> Rgb {
    [f64::NAN; 3]
}

/// The direction a view ray reflects to: `v` the unit vector from the surface toward the eye,
/// `n` the unit normal; `2 (n.v) n - v`.
pub fn reflect_view(_n: [f64; 3], _v: [f64; 3]) -> [f64; 3] {
    [f64::NAN; 3]
}

/// The sky's colour looking along the unit direction `d` (z is up).
pub fn sky(_s: &Sky, _d: [f64; 3]) -> Rgb {
    [f64::NAN; 3]
}

/// A clear surface (water, ice, glass) seen along `v` from a surface with normal `n`: the
/// straight (non-premultiplied) colour and the alpha to draw it with over what lies behind.
/// `body` is the colour the mark would have drawn without the surface, `mark_alpha` its alpha.
pub fn surface_clear(_s: &Sky, _f0: f64, _absorb: Rgb, _thickness: f64, _n: [f64; 3], _v: [f64; 3], _body: Rgb, _mark_alpha: f64) -> (Rgb, f64) {
    ([f64::NAN; 3], f64::NAN)
}

/// A metal's surface: `base` its colour (its `f0`), `body` what the mark drew without the surface.
pub fn surface_metal(_s: &Sky, _base: Rgb, _n: [f64; 3], _v: [f64; 3], _body: Rgb) -> Rgb {
    [f64::NAN; 3]
}

/// Planck's law, spectral radiance at wavelength `lambda_m` (metres) and temperature `kelvin`.
pub fn planck(_lambda_m: f64, _kelvin: f64) -> f64 {
    f64::NAN
}

/// The display colour (0..1 per channel, the brightest channel 1) of a black body at `kelvin`:
/// Planck's law integrated against the CIE 1931 colour matching functions, to linear sRGB, then
/// the sRGB transfer. Brightness is a separate matter, left to the caller.
pub fn black_body_rgb(_kelvin: f64) -> Rgb {
    [f64::NAN; 3]
}

/// The alpha of a disc of steam or cloud whose cell has optical depth `tau`: `1 - exp(-tau)`.
pub fn optical_alpha(_tau: f64) -> f64 {
    f64::NAN
}

/// A steam or cloud disc's straight RGBA bytes: grey by how much the sun lights its side
/// (`sun_cos` in -1..1, its normal against the sun), alpha by `optical_alpha(tau)`.
pub fn disc_rgba(_tau: f64, _sun_cos: f64) -> [u8; 4] {
    [0; 4]
}

/// The referee's fixture as JSON text: the scenes `tools/surface_referee.mjs` has both backends
/// draw, and for each sample point the colour this module says it is.
pub fn referee_json() -> String {
    String::new()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(a: f64, b: f64, tol: f64) -> bool {
        (a - b).abs() <= tol
    }
    fn close3(a: Rgb, b: Rgb, tol: f64) -> bool {
        (0..3).all(|i| close(a[i], b[i], tol))
    }
    fn test_sky() -> Sky {
        Sky { zenith: [0.2, 0.4, 0.9], horizon: [0.8, 0.85, 0.9], ground: [0.1, 0.1, 0.1], sun: None }
    }

    #[test]
    fn schlick_closed_forms() {
        assert!(close(fresnel_schlick(0.04, 1.0), 0.04, 1e-12), "normal incidence is f0");
        assert!(close(fresnel_schlick(0.04, 0.0), 1.0, 1e-12), "grazing is 1");
        assert!(close(fresnel_schlick(0.04, 0.5), 0.04 + 0.96 / 32.0, 1e-12));
        let mut last = 0.0;
        for k in (0..=10).rev() {
            let f = fresnel_schlick(0.02, k as f64 / 10.0);
            assert!(f >= last, "reflectance grows toward grazing");
            last = f;
        }
        let r = fresnel_schlick_rgb([1.0, 0.77, 0.34], 0.5);
        assert!(close3(r, [1.0, 0.77 + 0.23 / 32.0, 0.34 + 0.66 / 32.0], 1e-12));
    }

    #[test]
    fn beer_lambert_closed_forms() {
        assert!(close3(beer_lambert([0.5, 0.1, 0.02], 0.0), [1.0; 3], 1e-12));
        let ln2 = std::f64::consts::LN_2;
        assert!(close3(beer_lambert([ln2, 2.0 * ln2, 0.0], 1.0), [0.5, 0.25, 1.0], 1e-12));
        let a = [0.5, 0.1, 0.02];
        let (t1, t2) = (0.7, 1.9);
        let whole = beer_lambert(a, t1 + t2);
        let parts = beer_lambert(a, t1);
        let parts2 = beer_lambert(a, t2);
        for i in 0..3 {
            assert!(close(whole[i], parts[i] * parts2[i], 1e-12), "transmittance multiplies over thickness");
        }
        // channels are not interchangeable: red absorbs most
        let t = beer_lambert([0.5, 0.1, 0.02], 2.0);
        assert!(t[0] < t[1] && t[1] < t[2]);
    }

    #[test]
    fn reflection_closed_forms() {
        let n = [0.0, 0.0, 1.0];
        let s = (0.5f64).sqrt();
        let r = reflect_view(n, [s, 0.0, s]);
        assert!(close3(r, [-s, 0.0, s], 1e-12));
        assert!(close3(reflect_view(n, n), n, 1e-12), "straight on reflects straight back");
        let t = reflect_view([s, 0.0, s], [0.0, 0.0, 1.0]);
        assert!(close3(t, [1.0, 0.0, 0.0], 1e-12), "a 45 degree mirror turns the vertical to the horizontal");
    }

    #[test]
    fn sky_closed_forms() {
        let s = test_sky();
        assert!(close3(sky(&s, [0.0, 0.0, 1.0]), s.zenith, 1e-12));
        assert!(close3(sky(&s, [1.0, 0.0, 0.0]), s.horizon, 1e-12));
        assert!(close3(sky(&s, [0.0, 0.0, -1.0]), s.ground, 1e-12));
        let mid = sky(&s, [0.6, 0.0, 0.8]);
        for i in 0..3 {
            let (lo, hi) = (s.horizon[i].min(s.zenith[i]), s.horizon[i].max(s.zenith[i]));
            assert!(mid[i] >= lo - 1e-12 && mid[i] <= hi + 1e-12, "between horizon and zenith");
        }
        let sun = Sun { dir: [0.0, 0.0, 1.0], rgb: [0.5, 0.4, 0.3], power: 64.0 };
        let sd = Sky { sun: Some(sun), ..s };
        assert!(close3(sky(&sd, [0.0, 0.0, 1.0]), [0.7, 0.8, 1.0], 1e-12), "the sun's colour adds at its own direction, clamped to 1");
        let off = sky(&sd, [1.0, 0.0, 0.0]);
        assert!(close3(off, s.horizon, 1e-9), "a right angle from the sun adds nothing");
    }

    #[test]
    fn clear_surface_closed_forms() {
        let s = test_sky();
        let up = [0.0, 0.0, 1.0];
        let body = [0.1, 0.4, 0.5];
        // no thickness: only the reflection shows, with alpha F
        let (rgb, a) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 0.0, up, up, body, 1.0);
        assert!(close(a, 0.02, 1e-9) && close3(rgb, s.zenith, 1e-9), "{rgb:?} {a}");
        // very thick: opaque, the reflection mixed with the body by F
        let (rgb, a) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 1e4, up, up, body, 1.0);
        assert!(close(a, 1.0, 1e-9));
        for i in 0..3 {
            assert!(close(rgb[i], 0.02 * s.zenith[i] + 0.98 * body[i], 1e-9));
        }
        // the mark's own alpha scales the result's alpha only
        let (rgb2, a2) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 1e4, up, up, body, 0.5);
        assert!(close3(rgb2, rgb, 1e-12) && close(a2, 0.5, 1e-9));
        // thicker is more opaque and takes more of the body
        let (_, a1) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 1.0, up, up, body, 1.0);
        let (_, a3) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 3.0, up, up, body, 1.0);
        assert!(a3 > a1 && a1 > 0.02);
        // swapping the absorption channels changes the colour (what the referee's plant relies on)
        let (c1, _) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 2.0, up, up, body, 1.0);
        let (c2, _) = surface_clear(&s, 0.02, [0.02, 0.1, 0.5], 2.0, up, up, body, 1.0);
        assert!((0..3).map(|i| (c1[i] - c2[i]).abs()).fold(0.0, f64::max) > 2.0 / 255.0);
        // grazing: reflection takes over, alpha near 1 whatever the thickness
        let g = (1.0f64 - 1e-6).sqrt();
        let (_, a) = surface_clear(&s, 0.02, [0.5, 0.1, 0.02], 0.0, up, [g, 0.0, 1e-3], body, 1.0);
        assert!(a > 0.9);
    }

    #[test]
    fn metal_surface_closed_forms() {
        let s = test_sky();
        let up = [0.0, 0.0, 1.0];
        let gold = [1.0, 0.77, 0.34];
        let body = [0.3, 0.2, 0.05];
        let c = surface_metal(&s, gold, up, up, body);
        for i in 0..3 {
            assert!(close(c[i], gold[i] * s.zenith[i] + (1.0 - gold[i]) * body[i], 1e-9), "normal incidence: f0 is the colour");
        }
        let grazing = surface_metal(&s, gold, up, [1.0, 0.0, 0.0], body);
        assert!(close3(grazing, s.horizon, 1e-9), "at grazing incidence every metal is a mirror of the horizon");
    }

    #[test]
    fn planck_closed_forms() {
        // Wien's displacement law: the peak of B(lambda) at lambda T = 2.897771955e-3 m K
        for &t in &[1500.0, 3000.0, 5800.0] {
            let want = 2.897771955e-3 / t;
            let mut best = (0.0, 0.0);
            let mut l = want * 0.5;
            while l < want * 2.0 {
                let b = planck(l, t);
                if b > best.1 {
                    best = (l, b);
                }
                l += want * 1e-4;
            }
            assert!(close(best.0 / want, 1.0, 5e-4), "T {t}: peak at {} vs {want}", best.0);
        }
        // Rayleigh-Jeans at long wavelength: B ~ 2 c k T / lambda^4
        let (c, k) = (299_792_458.0, 1.380649e-23);
        let (l, t) = (1e-3, 300.0);
        assert!(close(planck(l, t) / (2.0 * c * k * t / l.powi(4)), 1.0, 1e-2));
        // Planck at 500 nm, 5800 K, to the constants: 2 h c^2 / l^5 / (exp(h c / l k T) - 1)
        let (h, l, t) = (6.62607015e-34, 500e-9, 5800.0);
        let want = 2.0 * h * c * c / l.powi(5) / ((h * c / (l * k * t)).exp() - 1.0);
        assert!(close(planck(l, t) / want, 1.0, 1e-9));
    }

    #[test]
    fn black_body_colours() {
        // Mitchell Charity's published black-body colours (2 degree observer), within 0.08 per channel
        let table: [(f64, [f64; 3]); 6] = [
            (1000.0, [255.0, 56.0, 0.0]),
            (2000.0, [255.0, 137.0, 18.0]),
            (3000.0, [255.0, 180.0, 107.0]),
            (4000.0, [255.0, 209.0, 163.0]),
            (5000.0, [255.0, 228.0, 206.0]),
            (6500.0, [255.0, 249.0, 253.0]),
        ];
        for (t, want) in table {
            let c = black_body_rgb(t);
            for i in 0..3 {
                assert!(close(c[i], want[i] / 255.0, 0.08), "T {t} channel {i}: {} vs {}", c[i], want[i] / 255.0);
            }
            assert!(close(c.iter().cloned().fold(0.0, f64::max), 1.0, 1e-12), "the brightest channel is 1");
        }
        // red over blue falls as the body heats
        let mut last = f64::INFINITY;
        for t in [1200.0, 1800.0, 2500.0, 4000.0, 6000.0, 9000.0] {
            let c = black_body_rgb(t);
            let ratio = c[0] / c[2].max(1e-9);
            assert!(ratio < last, "T {t}");
            last = ratio;
        }
        let w = black_body_rgb(6504.0);
        assert!(w.iter().all(|x| *x > 0.93), "about white at 6504 K: {w:?}");
    }

    #[test]
    fn steam_and_cloud_discs() {
        assert!(close(optical_alpha(0.0), 0.0, 1e-12));
        assert!(close(optical_alpha(std::f64::consts::LN_2), 0.5, 1e-12));
        assert!(optical_alpha(20.0) > 0.999999);
        assert_eq!(disc_rgba(0.0, 0.0)[3], 0);
        assert_eq!(disc_rgba(std::f64::consts::LN_2, 0.0)[3], 128);
        assert_eq!(disc_rgba(50.0, 0.0)[3], 255);
        let lit = disc_rgba(1.0, 1.0);
        let shade = disc_rgba(1.0, -1.0);
        assert!(lit[0] > shade[0] && lit[1] > shade[1] && lit[2] > shade[2], "the sunlit side is brighter");
        assert_eq!(lit[3], shade[3], "light does not change the alpha");
    }

    #[test]
    fn referee_fixture_is_current() {
        let json = referee_json();
        assert!(json.len() > 1000, "the fixture is written");
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/web/surface_ref.json");
        let on_disk = std::fs::read_to_string(path).expect("web/surface_ref.json exists (cargo run --example surface_ref > web/surface_ref.json)");
        assert_eq!(on_disk, json, "web/surface_ref.json is what referee_json() writes now");
    }
}

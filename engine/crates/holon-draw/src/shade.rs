//! The reference for holon-draw's clear surface and sky (`surface` on a world batch, draw.js's
//! SURFACE), written ONCE here. The two browser backends implement these functions in their
//! shaders and add no logic of their own; `tools/surface_referee.mjs` holds each to the numbers
//! this module writes into `web/surface_ref.json` (within 2 of 255), and the tests below hold
//! this module to closed forms.
//!
//! # What a surface mark draws
//!
//! A batch with `surface: { sky, f0, absorb }` draws each of its marks, by the mark's material
//! (draw.js's MATERIAL), as one of:
//!
//! * KIND or MATTE: a CLEAR surface (water, ice, glass): `F = schlick(f0, cos)`, the sky
//!   reflected by `F`, and the body (the colour the mark would have drawn without the option,
//!   lit or flat as the batch is) tinted in by the thickness the mark carries,
//!   `T = beer_lambert(absorb, thickness)`: straight colour `(F sky(r) + (1-F)(1-T) body) / a`
//!   with alpha `a = F + (1-F)(1 - mean T)`, times the mark's own alpha. A thin film is nearly
//!   transparent; a thick one is the body's colour; at grazing incidence either is a mirror.
//! * METAL: a conductor, `F` per channel from `f0` = the mark's colour; `F sky(r) + (1-F) body`,
//!   opaque.
//! * GLOW: untouched.
//!
//! No ray is bent, nothing is refracted, no caustic is made: the view ray reflects off the
//! mark's normal into the sky and the light that gets through is only dimmed and tinted.
//! `r = reflect_view(n, v)`, `cos = clamp(n . v, 0, 1)`.
//!
//! The thickness a mark carries: a TRIANGLE's `angle`, a BOX's or PRISM's `size.z`, a SPHERE's or
//! ROD's diameter `2 size.x`.
//!
//! Colour from temperature ([`black_body_rgb`]) and a steam or cloud disc's alpha from its cell's
//! optical depth ([`optical_alpha`]) are here too, as plain Rust: a host packs those colours into
//! its records, so no shader computes them.

use crate::digest::sha256;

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

fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn norm(a: [f64; 3]) -> [f64; 3] {
    let l = dot(a, a).sqrt();
    [a[0] / l, a[1] / l, a[2] / l]
}
fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
fn mix(a: f64, b: f64, t: f64) -> f64 {
    a + (b - a) * t
}

/// Schlick's approximation of Fresnel reflectance: `f0 + (1 - f0) (1 - cos)^5`.
pub fn fresnel_schlick(f0: f64, cos_theta: f64) -> f64 {
    let q = 1.0 - cos_theta.clamp(0.0, 1.0);
    let q2 = q * q;
    f0 + (1.0 - f0) * q2 * q2 * q
}

/// Schlick per channel (a conductor's `f0` is its colour).
pub fn fresnel_schlick_rgb(f0: Rgb, cos_theta: f64) -> Rgb {
    [fresnel_schlick(f0[0], cos_theta), fresnel_schlick(f0[1], cos_theta), fresnel_schlick(f0[2], cos_theta)]
}

/// Beer-Lambert transmittance per channel: `exp(-absorb * thickness)`.
pub fn beer_lambert(absorb: Rgb, thickness: f64) -> Rgb {
    [(-absorb[0] * thickness).exp(), (-absorb[1] * thickness).exp(), (-absorb[2] * thickness).exp()]
}

/// The direction a view ray reflects to: `v` the unit vector from the surface toward the eye,
/// `n` the unit normal; `2 (n.v) n - v`.
pub fn reflect_view(n: [f64; 3], v: [f64; 3]) -> [f64; 3] {
    let d = 2.0 * dot(n, v);
    [d * n[0] - v[0], d * n[1] - v[1], d * n[2] - v[2]]
}

/// The sky's colour looking along the unit direction `d` (z is up): from the horizon to the zenith
/// by `u (2 - u)` of the height `u`, from the horizon to the ground by twice the depth below it,
/// and the sun's colour added by `max(d . sun, 0)^power`, the sum held to 1.
pub fn sky(s: &Sky, d: [f64; 3]) -> Rgb {
    let mut c = [0.0; 3];
    if d[2] >= 0.0 {
        let u = d[2].clamp(0.0, 1.0);
        let t = u * (2.0 - u);
        for i in 0..3 {
            c[i] = mix(s.horizon[i], s.zenith[i], t);
        }
    } else {
        let w = (-d[2] * 2.0).clamp(0.0, 1.0);
        for i in 0..3 {
            c[i] = mix(s.horizon[i], s.ground[i], w);
        }
    }
    if let Some(sun) = s.sun {
        let g = dot(d, sun.dir).max(0.0).powf(sun.power);
        for i in 0..3 {
            c[i] += sun.rgb[i] * g;
        }
    }
    [c[0].min(1.0), c[1].min(1.0), c[2].min(1.0)]
}

/// A clear surface (water, ice, glass) seen along `v` from a surface with normal `n`: the
/// straight (non-premultiplied) colour and the alpha to draw it with over what lies behind.
/// `body` is the colour the mark would have drawn without the surface, `mark_alpha` its alpha.
#[allow(clippy::too_many_arguments)]
pub fn surface_clear(s: &Sky, f0: f64, absorb: Rgb, thickness: f64, n: [f64; 3], v: [f64; 3], body: Rgb, mark_alpha: f64) -> (Rgb, f64) {
    let f = fresnel_schlick(f0, dot(n, v));
    let t = beer_lambert(absorb, thickness);
    let tm = (t[0] + t[1] + t[2]) / 3.0;
    let a = f + (1.0 - f) * (1.0 - tm);
    let r = sky(s, reflect_view(n, v));
    let mut c = [0.0; 3];
    for i in 0..3 {
        c[i] = ((f * r[i] + (1.0 - f) * (1.0 - t[i]) * body[i]) / a.max(1e-4)).min(1.0);
    }
    (c, a * mark_alpha)
}

/// A metal's surface: `base` its colour (its `f0`), `body` what the mark drew without the surface.
pub fn surface_metal(s: &Sky, base: Rgb, n: [f64; 3], v: [f64; 3], body: Rgb) -> Rgb {
    let f = fresnel_schlick_rgb(base, dot(n, v));
    let r = sky(s, reflect_view(n, v));
    [f[0] * r[0] + (1.0 - f[0]) * body[0], f[1] * r[1] + (1.0 - f[1]) * body[1], f[2] * r[2] + (1.0 - f[2]) * body[2]]
}

/// Planck's law, spectral radiance at wavelength `lambda_m` (metres) and temperature `kelvin`.
pub fn planck(lambda_m: f64, kelvin: f64) -> f64 {
    const H: f64 = 6.62607015e-34;
    const C: f64 = 299_792_458.0;
    const K: f64 = 1.380649e-23;
    2.0 * H * C * C / lambda_m.powi(5) / ((H * C / (lambda_m * K * kelvin)).exp() - 1.0)
}

// CIE 1931 colour matching functions, the multi-lobe Gaussian fit of Wyman, Sloan and Shirley
// (JCGT 2, 2013), lambda in nanometres.
fn lobe(l: f64, mu: f64, s1: f64, s2: f64) -> f64 {
    let t = (l - mu) / if l < mu { s1 } else { s2 };
    (-0.5 * t * t).exp()
}
fn cmf(l: f64) -> [f64; 3] {
    [
        1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
        0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
        1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8),
    ]
}

/// The display colour (0..1 per channel, the brightest channel 1) of a black body at `kelvin`:
/// Planck's law integrated against the CIE 1931 colour matching functions (380 to 780 nm, 1 nm), to
/// linear sRGB, negative channels cut to 0, scaled so the brightest is 1, then the sRGB transfer.
/// Brightness is a separate matter, left to the caller.
pub fn black_body_rgb(kelvin: f64) -> Rgb {
    let mut xyz = [0.0; 3];
    for nm in 380..=780 {
        let l = nm as f64;
        let b = planck(l * 1e-9, kelvin);
        let m = cmf(l);
        for i in 0..3 {
            xyz[i] += b * m[i];
        }
    }
    let lin = [
        3.2404542 * xyz[0] - 1.5371385 * xyz[1] - 0.4985314 * xyz[2],
        -0.9692660 * xyz[0] + 1.8760108 * xyz[1] + 0.0415560 * xyz[2],
        0.0556434 * xyz[0] - 0.2040259 * xyz[1] + 1.0572252 * xyz[2],
    ];
    let top = lin.iter().cloned().fold(0.0, f64::max);
    let enc = |c: f64| {
        let c = (c / top).max(0.0);
        if c <= 0.0031308 { 12.92 * c } else { 1.055 * c.powf(1.0 / 2.4) - 0.055 }
    };
    [enc(lin[0]), enc(lin[1]), enc(lin[2])]
}

/// The alpha of a disc of steam or cloud whose cell has optical depth `tau`: `1 - exp(-tau)`.
pub fn optical_alpha(tau: f64) -> f64 {
    1.0 - (-tau.max(0.0)).exp()
}

/// A steam or cloud disc's straight RGBA bytes: grey by how much the sun lights its side
/// (`sun_cos` in -1..1, its normal against the sun), `0.6 + 0.4 (0.5 + 0.5 sun_cos)`, and alpha by
/// `optical_alpha(tau)`.
pub fn disc_rgba(tau: f64, sun_cos: f64) -> [u8; 4] {
    let g = (0.6 + 0.4 * (0.5 + 0.5 * sun_cos).clamp(0.0, 1.0)) * 255.0;
    let g = g.round() as u8;
    [g, g, g, (optical_alpha(tau) * 255.0).round() as u8]
}

// ---------------------------------------------------------------------------------------------
// The referee's fixture

const VIEWPORT: usize = 256;
const CLEAR: Rgb = [0.45, 0.42, 0.38];
const MATTE: u8 = 0x10;
const METAL: u8 = 0x20;
const F0: f64 = 0.02;
const ABSORB: Rgb = [0.60, 0.10, 0.04];

fn the_sky() -> Sky {
    Sky {
        zenith: [0.20, 0.42, 0.85],
        horizon: [0.78, 0.86, 0.93],
        ground: [0.22, 0.20, 0.17],
        sun: Some(Sun { dir: norm([-0.4, 0.5, 0.77]), rgb: [0.9, 0.8, 0.6], power: 48.0 }),
    }
}

/// A camera: its view-projection (column-major, GL clip) and where it sees from.
struct Cam {
    vp: [f64; 16],
    eye: Option<[f64; 3]>,   // None: orthographic, `toward` is the unit vector to the viewer
    toward: [f64; 3],
}

impl Cam {
    fn ortho(az_deg: f64, el_deg: f64, half: f64) -> Cam {
        let (az, el) = (az_deg.to_radians(), el_deg.to_radians());
        let v = [el.cos() * az.cos(), el.cos() * az.sin(), el.sin()];
        let x = norm(cross([0.0, 0.0, 1.0], v));
        let y = cross(v, x);
        let d = 40.0;
        let mut m = [0.0; 16];
        for k in 0..3 {
            m[4 * k] = x[k] / half;
            m[4 * k + 1] = y[k] / half;
            m[4 * k + 2] = -v[k] / d;
        }
        m[15] = 1.0;
        Cam { vp: m, eye: None, toward: v }
    }
    fn perspective(eye: [f64; 3], fov_deg: f64, aspect: f64) -> Cam {
        let f = norm([-eye[0], -eye[1], -eye[2]]);
        let x = norm(cross(f, [0.0, 0.0, 1.0]));
        let y = cross(x, f);
        let (near, far) = (1.0, 100.0);
        let t = 1.0 / (fov_deg.to_radians() / 2.0).tan();
        // view rows x, y, -f with the eye's translation, then the projection
        let view = |r: [f64; 3]| -dot(r, eye);
        let rows = [([x[0], x[1], x[2]], view(x)), ([y[0], y[1], y[2]], view(y)), ([-f[0], -f[1], -f[2]], -dot([-f[0], -f[1], -f[2]], eye))];
        let mut m = [0.0; 16];
        for k in 0..3 {
            m[4 * k] = t / aspect * rows[0].0[k];
            m[4 * k + 1] = t * rows[1].0[k];
            m[4 * k + 2] = (far + near) / (near - far) * rows[2].0[k];
            m[4 * k + 3] = -rows[2].0[k];
        }
        m[12] = t / aspect * rows[0].1;
        m[13] = t * rows[1].1;
        m[14] = (far + near) / (near - far) * rows[2].1 + 2.0 * far * near / (near - far);
        m[15] = -rows[2].1;
        Cam { vp: m, eye: Some(eye), toward: [0.0; 3] }
    }
    fn view_dir(&self, p: [f64; 3]) -> [f64; 3] {
        match self.eye {
            None => self.toward,
            Some(e) => norm([e[0] - p[0], e[1] - p[1], e[2] - p[2]]),
        }
    }
    /// The pixel (x right, y down) a world point lands on.
    fn pixel(&self, p: [f64; 3]) -> [usize; 2] {
        let m = &self.vp;
        let c = |r: usize| m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r];
        let (x, y, w) = (c(0), c(1), c(3));
        let (nx, ny) = (x / w, y / w);
        let s = VIEWPORT as f64;
        [((nx * 0.5 + 0.5) * s).floor() as usize, ((1.0 - (ny * 0.5 + 0.5)) * s).floor() as usize]
    }
}

struct Tri {
    c: [[f64; 3]; 3],
    n: [f64; 3],
    centre: [f64; 3],
    thick: f64,
    rgba: [u8; 4],
}

/// A triangle of circumradius `r` about `centre`, its plane normal `n`, wound counter-clockwise about it.
fn tri(centre: [f64; 3], n: [f64; 3], r: f64, thick: f64, rgba: [u8; 4]) -> Tri {
    let n = norm(n);
    let up = if n[2].abs() < 0.9 { [0.0, 0.0, 1.0] } else { [1.0, 0.0, 0.0] };
    let u = norm(cross(up, n));
    let v = cross(n, u);
    let corner = |a: f64| {
        let a = a.to_radians();
        [centre[0] + r * (a.cos() * u[0] + a.sin() * v[0]), centre[1] + r * (a.cos() * u[1] + a.sin() * v[1]), centre[2] + r * (a.cos() * u[2] + a.sin() * v[2])]
    };
    Tri { c: [corner(90.0), corner(210.0), corner(330.0)], n, centre, thick, rgba }
}

fn tilted(tilt_deg: f64, az_deg: f64) -> [f64; 3] {
    let (t, a) = (tilt_deg.to_radians(), az_deg.to_radians());
    [t.sin() * a.cos(), t.sin() * a.sin(), t.cos()]
}

fn jf(v: f64) -> String {
    assert!(v.is_finite());
    format!("{v}")
}
fn jv(v: &[f64]) -> String {
    format!("[{}]", v.iter().map(|x| jf(*x)).collect::<Vec<_>>().join(","))
}
fn expect8(c: Rgb) -> [u8; 3] {
    [(c[0].clamp(0.0, 1.0) * 255.0).round() as u8, (c[1].clamp(0.0, 1.0) * 255.0).round() as u8, (c[2].clamp(0.0, 1.0) * 255.0).round() as u8]
}
fn over(rgb: Rgb, a: f64) -> Rgb {
    [a * rgb[0] + (1.0 - a) * CLEAR[0], a * rgb[1] + (1.0 - a) * CLEAR[1], a * rgb[2] + (1.0 - a) * CLEAR[2]]
}

struct Point {
    id: String,
    px: [usize; 2],
    expect: Rgb,
}

struct Batch {
    kind: u8,
    variant: u8,
    surface: bool,
    shade: Option<[f64; 2]>,
    records: Vec<String>,
}

struct Scene {
    name: &'static str,
    cam: Cam,
    batches: Vec<Batch>,
    points: Vec<Point>,
}

fn record(pos: [f64; 3], size: [f64; 3], aux: [f64; 3], angle: f64, rgba: [u8; 4]) -> String {
    format!("{{\"pos\":{},\"size\":{},\"aux\":{},\"angle\":{},\"rgba\":[{},{},{},{}]}}", jv(&pos), jv(&size), jv(&aux), jf(angle), rgba[0], rgba[1], rgba[2], rgba[3])
}
fn tri_record(t: &Tri) -> String {
    record(t.c[0], t.c[1], t.c[2], t.thick, t.rgba)
}
fn rgb_of(c: [u8; 4]) -> Rgb {
    [c[0] as f64 / 255.0, c[1] as f64 / 255.0, c[2] as f64 / 255.0]
}

/// Points inside a triangle: its centroid and one third of the way to each of two corners.
fn tri_samples(t: &Tri) -> Vec<([f64; 3], &'static str)> {
    let m = |k: usize| [t.centre[0] + (t.c[k][0] - t.centre[0]) / 3.0, t.centre[1] + (t.c[k][1] - t.centre[1]) / 3.0, t.centre[2] + (t.c[k][2] - t.centre[2]) / 3.0];
    vec![(t.centre, "c"), (m(1), "a"), (m(2), "b")]
}

const WATER: [u8; 4] = [26, 115, 140, 255];

/// The unit normal a triangle is drawn with: toward the eye (a triangle seen from behind has its
/// normal flipped, as the shader does).
fn facing(n: [f64; 3], v: [f64; 3]) -> [f64; 3] {
    if dot(n, v) < 0.0 { [-n[0], -n[1], -n[2]] } else { n }
}

fn water_point(sky: &Sky, cam: &Cam, t: &Tri, id: String, p: [f64; 3]) -> Point {
    let v = cam.view_dir(p);
    let (c, a) = surface_clear(sky, F0, ABSORB, t.thick, facing(t.n, v), v, rgb_of(t.rgba), t.rgba[3] as f64 / 255.0);
    Point { id, px: cam.pixel(p), expect: over(c, a) }
}

fn metal_point(sky: &Sky, cam: &Cam, t: &Tri, id: String, p: [f64; 3]) -> Point {
    let v = cam.view_dir(p);
    let c = surface_metal(sky, rgb_of(t.rgba), facing(t.n, v), v, rgb_of(t.rgba));
    Point { id, px: cam.pixel(p), expect: over(c, 1.0) }
}

/// Flat triangles on a grid in the ground plane, seen from one orthographic camera: water at two
/// thicknesses and four tilts, the sun's glint, three metals at four tilts.
fn scene_tris(sky: &Sky) -> Scene {
    let cam = Cam::ortho(30.0, 55.0, 9.0);
    let v = cam.toward;
    let (mut points, mut water, mut metal) = (Vec::new(), Vec::new(), Vec::new());
    let col = |j: usize| -4.4 + 2.2 * j as f64;
    for (row, thick) in [0.4, 2.4].iter().enumerate() {
        for (j, tilt) in [0.0, 20.0, 40.0, 60.0].iter().enumerate() {
            let t = tri([col(j), col(0) + 2.2 * row as f64, 0.0], tilted(*tilt, 200.0), 0.9, *thick, WATER);
            water.push(tri_record(&t));
            for (p, tag) in tri_samples(&t) {
                points.push(water_point(sky, &cam, &t, format!("water-tilt{tilt}-thick{thick}-{tag}"), p));
            }
        }
    }
    if let Some(sun) = sky.sun {
        // the normal that sends the view into the sun, and 1.5 and 4 degrees off it
        let half = norm([sun.dir[0] + v[0], sun.dir[1] + v[1], sun.dir[2] + v[2]]);
        let axis = norm(cross(half, [0.0, 0.0, 1.0]));
        for (k, off) in [0.0f64, 1.5, 4.0].iter().enumerate() {
            let o = off.to_radians();
            let n = [half[0] * o.cos() + axis[0] * o.sin(), half[1] * o.cos() + axis[1] * o.sin(), half[2] * o.cos() + axis[2] * o.sin()];
            let t = tri([4.4, col(0) + 2.2 * k as f64, 0.0], n, 0.9, 1.2, WATER);
            water.push(tri_record(&t));
            points.push(water_point(sky, &cam, &t, format!("glint-off{off}"), t.centre));
        }
    }
    let colours = [("gold", [255u8, 196, 87, 255]), ("silver", [235, 233, 224, 255]), ("copper", [235, 140, 100, 255])];
    for (i, (name, rgba)) in colours.iter().enumerate() {
        for (j, tilt) in [0.0, 20.0, 40.0, 60.0].iter().enumerate() {
            let t = tri([col(j), col(0) + 2.2 * (2 + i) as f64, 0.0], tilted(*tilt, 20.0), 0.9, 0.0, *rgba);
            metal.push(tri_record(&t));
            points.push(metal_point(sky, &cam, &t, format!("metal-{name}-tilt{tilt}"), t.centre));
        }
    }
    Scene {
        name: "tris",
        cam,
        batches: vec![
            Batch { kind: 13, variant: 0, surface: true, shade: None, records: water },
            Batch { kind: 13, variant: METAL, surface: true, shade: None, records: metal },
        ],
        points,
    }
}

/// Lit solids from one orthographic camera, ambient 1: ice boxes whose thickness is their height
/// (matte, a mark alpha under 255), and spheres, whose middle pixel looks along the view vector.
fn scene_solids(sky: &Sky) -> Scene {
    let cam = Cam::ortho(30.0, 55.0, 9.0);
    let v = cam.toward;
    let (mut points, mut ice, mut balls) = (Vec::new(), Vec::new(), Vec::new());
    let ice_rgba = [200u8, 228, 245, 210];
    for (i, h) in [0.3, 1.0, 2.0].iter().enumerate() {
        let base = [-4.5 + 4.5 * i as f64, -3.0, 0.0];
        ice.push(record(base, [1.6, 1.6, *h], [0.0; 3], 0.0, ice_rgba));
        // the box stands on z = 0: its top face is at z = h with the normal +z
        let (c, a) = surface_clear(sky, F0, ABSORB, *h, [0.0, 0.0, 1.0], v, rgb_of(ice_rgba), ice_rgba[3] as f64 / 255.0);
        points.push(Point { id: format!("ice-h{h}"), px: cam.pixel([base[0], base[1], *h]), expect: over(c, a) });
    }
    let drop_rgba = [26u8, 115, 140, 255];
    for (i, r) in [0.5, 0.9, 1.3].iter().enumerate() {
        let c0 = [-4.5 + 4.5 * i as f64, 3.0, *r];
        balls.push(record(c0, [*r, 0.0, 0.0], [0.0; 3], 0.0, drop_rgba));
        // body lit with ambient 1: base x (0.75 + 0.25 n.z), the normal at the middle pixel being v
        let lit = 0.75 + 0.25 * v[2];
        let body = [rgb_of(drop_rgba)[0] * lit, rgb_of(drop_rgba)[1] * lit, rgb_of(drop_rgba)[2] * lit];
        let (c, a) = surface_clear(sky, F0, ABSORB, 2.0 * r, v, v, body, 1.0);
        points.push(Point { id: format!("sphere-r{r}"), px: cam.pixel(c0), expect: over(c, a) });
    }
    Scene {
        name: "solids",
        cam,
        batches: vec![
            Batch { kind: 5, variant: MATTE, surface: true, shade: Some([0.0, 0.0]), records: ice },
            Batch { kind: 7, variant: MATTE, surface: true, shade: Some([0.0, 0.0]), records: balls },
        ],
        points,
    }
}

/// A perspective camera, the eye in the declared sky's own world: the view vector changes across the
/// picture, and with it the reflection.
fn scene_persp(sky: &Sky) -> Scene {
    let cam = Cam::perspective([7.0, -16.0, 9.0], 40.0, 1.0);
    let (mut points, mut water, mut metal) = (Vec::new(), Vec::new(), Vec::new());
    for gx in 0..3 {
        for gy in 0..3 {
            let c = [-3.5 + 3.5 * gx as f64, -3.5 + 3.5 * gy as f64, 0.0];
            let wt = tri(c, tilted(8.0 * (gx + gy) as f64, 90.0 * gx as f64), 1.0, 0.5 + 0.9 * gy as f64, WATER);
            water.push(tri_record(&wt));
            points.push(water_point(sky, &cam, &wt, format!("water-g{gx}{gy}"), wt.centre));
            let mt = tri([c[0] + 1.75, c[1] + 1.75, 0.0], tilted(12.0 * gx as f64, 40.0), 0.6, 0.0, [255, 196, 87, 255]);
            metal.push(tri_record(&mt));
            points.push(metal_point(sky, &cam, &mt, format!("metal-g{gx}{gy}"), mt.centre));
        }
    }
    Scene {
        name: "persp",
        cam,
        batches: vec![
            Batch { kind: 13, variant: 0, surface: true, shade: None, records: water },
            Batch { kind: 13, variant: METAL, surface: true, shade: None, records: metal },
        ],
        points,
    }
}

fn surface_json(s: &Sky) -> String {
    let sun = match s.sun {
        Some(u) => format!(",\"sun\":{{\"dir\":{},\"rgb\":{},\"power\":{}}}", jv(&u.dir), jv(&u.rgb), jf(u.power)),
        None => String::new(),
    };
    format!("{{\"sky\":{{\"zenith\":{},\"horizon\":{},\"ground\":{}{}}},\"f0\":{},\"absorb\":{}}}", jv(&s.zenith), jv(&s.horizon), jv(&s.ground), sun, jf(F0), jv(&ABSORB))
}

/// The referee's fixture as JSON text: the scenes `tools/surface_referee.mjs` has both backends
/// draw, and for each sample point the colour this module says it is, and the SHA-256 of the 8-bit
/// colours (one line "scene/id r g b" per point) the referee's digests are compared with.
pub fn referee_json() -> String {
    let sky = the_sky();
    let scenes = [scene_tris(&sky), scene_solids(&sky), scene_persp(&sky)];
    let surf = surface_json(&sky);
    let mut lines = String::new();
    let mut out = String::new();
    out.push_str(&format!("{{\"format\":1,\"viewport\":[{VIEWPORT},{VIEWPORT}],\"clear\":{},\"scenes\":[\n", jv(&CLEAR)));
    for (si, sc) in scenes.iter().enumerate() {
        out.push_str(&format!("{{\"name\":\"{}\",\"vp\":{},\"ambient\":1,\"batches\":[\n", sc.name, jv(&sc.cam.vp)));
        for (bi, b) in sc.batches.iter().enumerate() {
            let shade = match b.shade {
                Some(s) => format!(",\"shade\":{}", jv(&s)),
                None => String::new(),
            };
            let surface = if b.surface { format!(",\"surface\":{surf}") } else { String::new() };
            out.push_str(&format!("{{\"kind\":{},\"variant\":{}{}{},\"records\":[{}]}}{}\n", b.kind, b.variant, shade, surface, b.records.join(","), if bi + 1 < sc.batches.len() { "," } else { "" }));
        }
        out.push_str("],\"points\":[\n");
        for (pi, p) in sc.points.iter().enumerate() {
            assert!(p.px[0] < VIEWPORT && p.px[1] < VIEWPORT, "{}/{} is off the picture", sc.name, p.id);
            let e = expect8(p.expect);
            lines.push_str(&format!("{}/{} {} {} {}\n", sc.name, p.id, e[0], e[1], e[2]));
            out.push_str(&format!("{{\"id\":\"{}\",\"px\":[{},{}],\"expect\":{}}}{}\n", p.id, p.px[0], p.px[1], jv(&p.expect), if pi + 1 < sc.points.len() { "," } else { "" }));
        }
        out.push_str(&format!("]}}{}\n", if si + 1 < scenes.len() { "," } else { "" }));
    }
    let d = sha256(lines.as_bytes());
    let hex: String = d.iter().map(|b| format!("{b:02x}")).collect();
    out.push_str(&format!("],\"digest\":\"{hex}\"}}\n"));
    out
}

// ---------------------------------------------------------------------------------------------
// The demo: water over a stepped bed, an ice block, a gold sphere and steam, for the before and
// after pictures (web/demo-surface.html). A scene of records, no sample points.

struct DemoBatch {
    kind: u8,
    variant: u8,
    surface: bool,
    shade: Option<[f64; 2]>,
    before_alpha: Option<u8>,
    records: Vec<String>,
}

/// The demo scene as JSON: one perspective camera, a sun, and batches in draw order. `before_alpha`
/// is the alpha the same batch gets without `surface` (what a host draws today to fake a clear surface).
pub fn demo_json() -> String {
    let sky = the_sky();
    let sun = sky.sun.unwrap();
    let cam = Cam::perspective([13.0, -17.0, 10.5], 36.0, 960.0 / 600.0);
    let mut ground = Vec::new();
    ground.push(record([0.0, 0.0, -0.6], [30.0, 30.0, 0.6], [0.0; 3], 0.0, [118, 128, 96, 255]));
    let mut bed = Vec::new();
    // three terraces under the water, tops at 0.0, 0.35 and 0.7
    let tops = [0.0, 0.35, 0.7];
    for (k, top) in tops.iter().enumerate() {
        let x0 = -4.0 + 8.0 / 3.0 * (k as f64 + 0.5);
        bed.push(record([x0, 0.0, 0.0], [8.0 / 3.0, 8.0, *top + 1e-3], [0.0; 3], 0.0, [196, 172, 124, 255]));
    }
    let mut walls = Vec::new();
    for (p, s) in [([0.0, 4.15, 0.0], [8.6, 0.3, 1.3]), ([0.0, -4.15, 0.0], [8.6, 0.3, 1.3]), ([4.15, 0.0, 0.0], [0.3, 8.0, 1.3]), ([-4.15, 0.0, 0.0], [0.3, 8.0, 1.3])] {
        walls.push(record(p, s, [0.0; 3], 0.0, [150, 146, 140, 255]));
    }
    let mut stones = Vec::new();
    for (x, y, r) in [(-2.6, 1.2, 0.35), (-1.2, -1.8, 0.28), (0.4, 2.4, 0.4), (1.9, -0.9, 0.3), (3.0, 2.2, 0.25)] {
        let top = tops[(((x + 4.0) / (8.0 / 3.0)) as usize).min(2)];
        stones.push(record([x, y, top + r * 0.8], [r, 0.0, 0.0], [0.0; 3], 0.0, [112, 108, 104, 255]));
    }
    // the water: a grid of triangles on a gentle swell, each carrying the depth of water under it
    let mut water = Vec::new();
    let n = 20;
    let h = |x: f64, y: f64| 1.05 + 0.05 * (1.3 * x + 0.7 * y).sin() + 0.04 * (1.9 * y - 0.4 * x).cos();
    let step = 8.0 / n as f64;
    for i in 0..n {
        for j in 0..n {
            let (x0, y0) = (-4.0 + step * i as f64, -4.0 + step * j as f64);
            let (x1, y1) = (x0 + step, y0 + step);
            let p = |x: f64, y: f64| [x, y, h(x, y)];
            for t in [[p(x0, y0), p(x1, y0), p(x1, y1)], [p(x0, y0), p(x1, y1), p(x0, y1)]] {
                let cx = (t[0][0] + t[1][0] + t[2][0]) / 3.0;
                let cz = (t[0][2] + t[1][2] + t[2][2]) / 3.0;
                let top = tops[(((cx + 4.0) / (8.0 / 3.0)) as usize).min(2)];
                water.push(record(t[0], t[1], t[2], cz - top, [24, 96, 118, 255]));
            }
        }
    }
    let ice = vec![record([7.2, -1.2, 0.0], [2.2, 2.2, 1.8], [0.0; 3], 0.4, [205, 230, 245, 215])];
    let gold = vec![record([-7.0, -1.5, 1.3], [1.3, 0.0, 0.0], [0.0; 3], 0.0, [255, 196, 87, 255])];
    // steam: stacked discs over a warm spot, alpha from the optical depth of each layer
    let mut steam = Vec::new();
    for (k, tau) in [1.6, 1.2, 0.85, 0.55, 0.3].iter().enumerate() {
        let c = disc_rgba(*tau, sun.dir[2]);
        steam.push(record([0.2 + 0.15 * k as f64, 6.4, 0.4 + 0.55 * k as f64], [1.7 - 0.2 * k as f64, 0.0, 0.0], [0.0; 3], 0.0, c));
    }
    let batches = [
        DemoBatch { kind: 5, variant: 0, surface: false, shade: None, before_alpha: None, records: ground },
        DemoBatch { kind: 5, variant: 0, surface: false, shade: None, before_alpha: None, records: bed },
        DemoBatch { kind: 5, variant: 0, surface: false, shade: None, before_alpha: None, records: walls },
        DemoBatch { kind: 7, variant: 0, surface: false, shade: None, before_alpha: None, records: stones },
        DemoBatch { kind: 7, variant: METAL, surface: true, shade: None, before_alpha: None, records: gold },
        DemoBatch { kind: 13, variant: 0, surface: true, shade: None, before_alpha: Some(150), records: water },
        DemoBatch { kind: 5, variant: MATTE, surface: true, shade: Some([0.0, 0.05]), before_alpha: Some(205), records: ice },
        DemoBatch { kind: 4, variant: 0, surface: false, shade: None, before_alpha: None, records: steam },
    ];
    let surf = surface_json(&sky);
    let mut out = String::new();
    out.push_str(&format!("{{\"format\":1,\"viewport\":[960,600],\"clear\":{},\"vp\":{},\"light\":{},\"ambient\":0.35,\"batches\":[\n", jv(&[0.62, 0.72, 0.84]), jv(&cam.vp), jv(&sun.dir)));
    for (bi, b) in batches.iter().enumerate() {
        let shade = b.shade.map(|s| format!(",\"shade\":{}", jv(&s))).unwrap_or_default();
        let surface = if b.surface { format!(",\"surface\":{surf}") } else { String::new() };
        let before = b.before_alpha.map(|a| format!(",\"before_alpha\":{a}")).unwrap_or_default();
        out.push_str(&format!("{{\"kind\":{},\"variant\":{}{}{}{},\"records\":[{}]}}{}\n", b.kind, b.variant, shade, surface, before, b.records.join(","), if bi + 1 < batches.len() { "," } else { "" }));
    }
    out.push_str("]}\n");
    out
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
        // Rayleigh-Jeans at long wavelength: B ~ 2 c k T / lambda^4. The law's error is x / 2 with
        // x = h c / (lambda k T): at 1 cm and 300 K x = 0.0048, so it holds to 0.24 %. (At 1 mm x = 0.048 and
        // the law is 2.4 % off, outside the 1 % asked here: the test as first written could not pass.)
        let (c, k) = (299_792_458.0, 1.380649e-23);
        let (l, t) = (1e-2, 300.0);
        assert!(close(planck(l, t) / (2.0 * c * k * t / l.powi(4)), 1.0, 1e-2));
        // Planck at 500 nm, 5800 K, to the constants: 2 h c^2 / l^5 / (exp(h c / l k T) - 1)
        let (h, l, t): (f64, f64, f64) = (6.62607015e-34, 500e-9, 5800.0);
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
        // red over blue falls as the body heats, once blue is above the cut: below about 1900 K the blue
        // channel is negative in linear sRGB and is cut to 0 (as in the published table), and the ratio stays at
        // its ceiling, so 1200 K and 1800 K are equal and not falling
        let mut last = f64::INFINITY;
        for t in [1200.0, 1800.0, 2500.0, 4000.0, 6000.0, 9000.0] {
            let c = black_body_rgb(t);
            let ratio = c[0] / c[2].max(1e-9);
            assert!(ratio < last || c[2] == 0.0, "T {t}");
            last = ratio;
        }
        assert!(black_body_rgb(1800.0)[2] == 0.0 && black_body_rgb(2500.0)[2] > 0.0, "blue is cut at 1800 K and seen at 2500 K");
        let w = black_body_rgb(6504.0);
        assert!(w.iter().all(|x| *x > 0.93), "about white at 6504 K: {w:?}");
    }

    #[test]
    fn steam_and_cloud_discs() {
        assert!(close(optical_alpha(0.0), 0.0, 1e-12));
        assert!(close(optical_alpha(std::f64::consts::LN_2), 0.5, 1e-12));
        assert!(optical_alpha(20.0) > 0.999999);
        assert_eq!(disc_rgba(0.0, 0.0)[3], 0);
        // 1 - exp(-0.7) = 0.50341: 128.4 of 255 (tau = ln 2 would sit on the rounding tie 127.5)
        assert_eq!(disc_rgba(0.7, 0.0)[3], 128);
        assert_eq!(disc_rgba(50.0, 0.0)[3], 255);
        let lit = disc_rgba(1.0, 1.0);
        let shade = disc_rgba(1.0, -1.0);
        assert!(lit[0] > shade[0] && lit[1] > shade[1] && lit[2] > shade[2], "the sunlit side is brighter");
        assert_eq!(lit[3], shade[3], "light does not change the alpha");
    }

    // `HOLON_DRAW_WRITE_FIXTURES=1 cargo test -p holon-draw --lib shade` writes the two files first (as the examples
    // surface_ref and surface_demo do); without it they are only compared.
    fn fixture(name: &str, now: String) {
        let path = format!("{}/web/{name}", env!("CARGO_MANIFEST_DIR"));
        if std::env::var("HOLON_DRAW_WRITE_FIXTURES").is_ok() {
            std::fs::write(&path, &now).unwrap();
        }
        let on_disk = std::fs::read_to_string(&path).unwrap_or_else(|_| panic!("web/{name} exists (HOLON_DRAW_WRITE_FIXTURES=1 writes it)"));
        assert!(on_disk == now, "web/{name} is what shade.rs writes now");
    }

    #[test]
    fn referee_fixture_is_current() {
        let json = referee_json();
        assert!(json.len() > 5000, "the fixture is written");
        fixture("surface_ref.json", json);
    }

    #[test]
    fn referee_points_cover_what_the_referee_claims() {
        let json = referee_json();
        for needle in ["water-tilt0-thick0.4-c", "glint-off0", "metal-gold-tilt60", "ice-h2", "sphere-r1.3", "water-g22", "metal-g22", "\"name\":\"persp\""] {
            assert!(json.contains(needle), "{needle}");
        }
        // every sample is inside the picture and its expectation is a colour (referee_json asserts both while writing)
        assert!(json.matches("\"expect\"").count() >= 60);
    }

    #[test]
    fn swapped_absorption_is_visible_to_the_referee() {
        // the plant: red and blue absorption swapped moves every thick water point by more than the tolerance
        let sky = the_sky();
        let cam = Cam::ortho(30.0, 55.0, 9.0);
        let v = cam.toward;
        let swapped = [ABSORB[2], ABSORB[1], ABSORB[0]];
        let (a, _) = surface_clear(&sky, F0, ABSORB, 2.4, [0.0, 0.0, 1.0], v, rgb_of(WATER), 1.0);
        let (b, _) = surface_clear(&sky, F0, swapped, 2.4, [0.0, 0.0, 1.0], v, rgb_of(WATER), 1.0);
        let da = expect8(a);
        let db = expect8(b);
        assert!((0..3).map(|k| (da[k] as i32 - db[k] as i32).abs()).max().unwrap() > 20, "{da:?} {db:?}");
    }

    #[test]
    fn demo_fixture_is_current() {
        let json = demo_json();
        assert!(json.len() > 5000);
        fixture("surface_demo.json", json);
    }
}

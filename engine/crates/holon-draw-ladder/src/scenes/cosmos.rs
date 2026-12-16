//! The rungs coarser than the globe: from the Earth and Moon to the cosmic web.
//!
//! Six scenes, laid end to end from `z = 4` to the top of the range (`z` is log10 of the
//! metres one device pixel spans; `zv = z + 3` is the same for the height of a view a
//! thousand pixels high, and is the scale this module's own thresholds are written on):
//!
//! | rung                    | span of z    | zv          | unit    | status       |
//! |-------------------------|--------------|-------------|---------|--------------|
//! | the Earth and the Moon  | 4.0 .. 6.5   | 7 .. 9.5    | 1e6 m   | simulated    |
//! | the solar system        | 6.5 .. 11    | 9.5 .. 14   | 1e11 m  | simulated    |
//! | the solar neighbourhood | 11 .. 15.5   | 14 .. 18.5  | 1e16 m  | simulated    |
//! | the Milky Way           | 15.5 .. 18.5 | 18.5 .. 21.5| 1e18 m  | simulated    |
//! | the Local Group         | 18.5 .. 21   | 21.5 .. 24  | 1e21 m  | simulated    |
//! | the cosmic web          | 21 .. 23.3   | 24 .. 26.3  | 1e24 m  | simulated    |
//!
//! # What moves, and what moves it
//!
//! Every rung is a simulation of Newtonian gravity stepped by `advance` as the page draws (the
//! code is in [`ciris_sim_core::gravity`]; this module only draws what it holds). The catalogue
//! gives the START of each: orbital elements, positions, proper motions and radial velocities.
//! From there the motion is computed. The Earth turns at its measured rate; the planets and
//! the Moon are eleven bodies in mutual gravity; the nearby stars and the Sun are particles in
//! the Milky Way's field; the disc is a few thousand particles in that field with a spiral wave
//! turning in it; the Local Group is five softened point masses; the cosmic web is grown from a
//! random field by the Zel'dovich approximation in an expanding universe. The rate of time on
//! each rung depends on the zoom (the readout says how many days, years or Myr pass in a
//! second) so that the motion shows at that scale.
//!
//! # How the rungs meet
//!
//! The ladder's camera always looks at a rung's origin, so a rung that is about something
//! else than its neighbour would jump. Each scene therefore MOVES ITS OWN ORIGIN AND FRAME
//! with `z`, so that at each shared edge the two rungs draw the same thing in the same
//! place: the Earth rung turns from the Earth's own frame (z = the north pole, x through
//! the Greenwich meridian: the twin's globe) to the ecliptic; the solar system starts about
//! the Earth and slides to the Sun; the neighbourhood turns from the ecliptic to the
//! galactic frame; the Milky Way starts about the Sun and slides to the galactic centre.
//!
//! # What is drawn with what
//!
//! The backend lights spheres from the host's one light, which is not the Sun. A body whose
//! day and night matter (the Earth, the Moon, the planets) is therefore built here from
//! UNLIT tubes (`Kind::Line`) laid along its parallels, each coloured by this module from
//! the Sun's direction. A point (a star, a galaxy) is two short crossed tubes. Sizes given
//! "in pixels" are device pixels at the view's focus (`10^z` metres each).
//!
//! Nothing here was fetched: every catalogue number is entered by hand from the standard
//! published values named in each scene's `source()`, rounded as written.
use ciris_sim_core::gravity as sim;
use holon_closure::frame::Universe;
use ciris_sim_core::gravity::galaxy::{GalaxySim, StarSim};
use ciris_sim_core::gravity::kepler;
use ciris_sim_core::gravity::local::LocalSim;
use ciris_sim_core::gravity::solar::{self, SolarSim};
use ciris_sim_core::gravity::zeldovich as zel;
use sim::Rng;
use crate::story::{Chip, Readout};
use crate::view::View;
use crate::Scene;
use holon_draw::ladder::{Status, REF_PX};
use std::cell::RefCell;
use std::rc::Rc;
use holon_draw::{Instance, Kind, Tile, PARAMS_NEUTRAL, PARAM_FLOOR};
use std::f64::consts::PI;

/// Where the cosmic web hands over to the horizon (`scenes::horizon`). The web's span used to run
/// to the top of the range (`Z_MAX`); it now ends here and the horizon takes the rest.
pub const WEB_TOP: f64 = 23.3;

/// Every outward scene. The Earth and the solar system draw one simulation of the solar
/// system, and the Milky Way and the Local Group draw one of the Galaxy.
pub fn outward() -> Vec<Box<dyn Scene>> {
    let (sky, gal) = (new_sky(), new_gal());
    vec![
        Box::new(EarthMoon::with_sky(sky.clone())),
        Box::new(SolarSystem::with_sky(sky)),
        Box::new(Neighbourhood::new()),
        Box::new(MilkyWay::with_gal(gal.clone())),
        Box::new(LocalGroup::with_gal(gal)),
        Box::new(CosmicWeb::new()),
    ]
}

// ---------------------------------------------------------------------------------------
// live simulations, and the rate of their time
// ---------------------------------------------------------------------------------------

/// A simulation that one or two rungs draw. The rungs each call [`Live::due`] as the ladder
/// advances them and exactly one of them steps it each frame, and only when a rung drawing it was
/// drawn in the frame before (a rung out of sight stands still, as the atoms do).
pub struct Live<T> {
    pub sim: T,
    ready: bool,
    pending: u8,
    drawn: bool,
    /// The zoom (log10 metres a pixel) of the last frame that drew it.
    pub z: f64,
    /// What parts were drawn since it last stepped.
    mask: u8,
    /// The simulation's own time when it started, for the live line.
    t0: f64,
}

impl<T> Live<T> {
    fn new(sim: T) -> Live<T> {
        Live { sim, ready: false, pending: 0, drawn: false, z: 0.0, mask: 0, t0: 0.0 }
    }
    /// A rung says it drew the simulation at zoom `z`, showing the parts `bits`.
    fn seen(&mut self, z: f64, bits: u8) {
        self.drawn = true;
        self.z = z;
        self.mask |= bits;
    }
    /// A rung `who` (a single bit) asks whether it should step the simulation now: for the
    /// first of the rungs to ask in a frame, if the simulation was drawn. Gives the parts drawn.
    fn due(&mut self, who: u8) -> Option<u8> {
        if self.pending & who != 0 {
            self.pending = 0;
        }
        let first = self.pending == 0;
        self.pending |= who;
        if first && self.drawn {
            self.drawn = false;
            Some(std::mem::take(&mut self.mask))
        } else {
            None
        }
    }
}

type Sky = Rc<RefCell<Live<SolarSim>>>;
type Gal = Rc<RefCell<Live<GalWorld>>>;

fn new_sky() -> Sky {
    Rc::new(RefCell::new(Live::new(SolarSim::new())))
}
fn new_gal() -> Gal {
    Rc::new(RefCell::new(Live::new(GalWorld::new())))
}

/// What the Milky Way's rung and the Local Group's draw: the Galaxy's particles and the
/// Local Group's galaxies, stepped together.
pub struct GalWorld {
    pub gal: GalaxySim,
    pub lg: LocalSim,
}

/// The Local Group's galaxies' velocities about the Milky Way's centre: Andromeda's and
/// Triangulum's approach speeds along the line of sight (km/s; the sideways motions are not
/// entered) and the Clouds' space velocities from the Hubble Space Telescope's proper motions
/// (Kallivayalil and others 2013), rounded, in the galactic frame.
/// The Local Group's masses in solar masses, halos included (rounded; the Milky Way's and Andromeda's are each uncertain by a third): the Milky Way, Andromeda, Triangulum, the Large and the Small Cloud.
pub const LG_MASSES: [f64; 5] = [1.3e12, 1.8e12, 3.0e11, 1.8e11, 6.5e9];

pub const LG_MOTION: [sim::local::Motion; 4] = [sim::local::Motion::Radial(-109.0), sim::local::Motion::Radial(-44.0), sim::local::Motion::Cartesian([-57.0, -226.0, 221.0]), sim::local::Motion::Cartesian([-87.0, -247.0, 149.0])];

impl GalWorld {
    pub fn new() -> GalWorld {
        let mut start = [([0.0; 3], [0.0; 3]); 5];
        for (i, g) in GALAXIES.iter().enumerate() {
            start[i + 1] = sim::local::catalogue(g.l, g.b, g.ly, LG_MOTION[i]);
        }
        GalWorld { gal: GalaxySim::new(2200, 450, 450), lg: LocalSim::new(LG_MASSES, start, 900, 250) }
    }
    /// Advance by `myr`. `mask`: 1, 2 and 4 the Galaxy's whole, near and local sets; 8 the Local
    /// Group's galaxies, 16 their discs.
    pub fn advance(&mut self, myr: f64, mask: u8) {
        self.gal.advance(myr, mask & 7);
        if mask & 8 != 0 {
            self.lg.advance(myr, mask & 16 != 0);
        }
    }
}

impl Default for GalWorld {
    fn default() -> Self {
        Self::new()
    }
}

fn galaxy_advance(gal: &Gal, who: u8, dt: f64) {
    let mut l = gal.borrow_mut();
    if let Some(mask) = l.due(who) {
        let myr = rate_at(l.z, &GAL_RATE) * dt.min(MAX_DT);
        l.sim.advance(myr, mask);
    }
}

fn galaxy_readouts(l: &Live<GalWorld>, z: f64, mut r: Vec<Readout>) -> Vec<Readout> {
    r.push(Readout { label: "time passing each second", value: rate_at(z, &GAL_RATE), unit: "million years", engine_fn: "GalaxySim::advance" });
    r.push(Readout { label: "million years since the stars were placed", value: l.sim.gal.t, unit: "million years", engine_fn: "GalaxySim::step" });
    r.push(Readout { label: "how much of the disc sits on the spiral's crests", value: l.sim.gal.arm_strength(4.0, 12.0), unit: "of 1", engine_fn: "GalaxySim::arm_strength" });
    r
}

/// The longest wall time one frame may advance a simulation by: a stalled tab does not leap.
const MAX_DT: f64 = 0.1;

/// A rate that depends on the zoom: log-linear between anchors `(z, rate)`, held at the ends.
fn rate_at(z: f64, anchors: &[(f64, f64)]) -> f64 {
    if z <= anchors[0].0 {
        return anchors[0].1;
    }
    for w in anchors.windows(2) {
        if z <= w[1].0 {
            let t = (z - w[0].0) / (w[1].0 - w[0].0);
            return (w[0].1.ln() * (1.0 - t) + w[1].1.ln() * t).exp();
        }
    }
    anchors[anchors.len() - 1].1
}

/// Days of the solar system's time in a second of the page's, by the zoom (log10 m a pixel): the
/// Earth turns about once in seven seconds at the globe, the Moon goes round in about fourteen
/// where its orbit fills the view, the inner planets go round in seconds to tens of seconds at
/// a few au, and the giants in tens of seconds at forty.
pub const SOLAR_RATE: [(f64, f64); 8] = [(4.0, 0.15), (5.2, 0.3), (6.2, 2.0), (8.0, 9.0), (9.0, 40.0), (10.0, 240.0), (11.0, 1_200.0), (12.0, 3_000.0)];
/// Million years of the Galaxy's time in a second of the page's.
pub const GAL_RATE: [(f64, f64); 5] = [(15.0, 2.0), (16.5, 6.0), (18.0, 12.0), (19.5, 25.0), (21.0, 45.0)];
/// Years of the nearby stars' time in a second of the page's.
pub const STAR_RATE: [(f64, f64); 4] = [(11.0, 3.0e3), (13.0, 2.0e4), (14.5, 6.0e4), (15.5, 1.5e5)];
/// Billions of years of the universe's time in a second of the page's.
pub const WEB_RATE: f64 = 0.9;
/// The web's universe: the Hubble constant (km/s/Mpc) and dark energy's share the frame's registry states, and where the run starts and ends (scale factor).
const WEB_H0: f64 = 67.4;
const WEB_OMEGA_L: f64 = 0.685;
const WEB_A: (f64, f64) = (0.2, 1.6);

/// The simulated solar system as `clock` (a Unix time) finds it the first time it is asked:
/// the bodies on the catalogue's mean orbits for that day (so the planets begin where they are
/// today), and the belts laid down about the Sun.
fn start_solar(l: &mut Live<SolarSim>, clock: f64) {
    if !l.ready {
        l.ready = true;
        l.sim = SolarSim::at(days_j2000(clock));
        l.t0 = l.sim.t;
        l.sim.seed_belts(500, 700, 0x4b55_4950);
    }
}

/// An ellipse about the focus `c`: the orbit `o`, drawn in `n` chords of equal eccentric
/// anomaly with the first vertex on the body itself, its semi-major axis `o.a * unit`.
fn conic(out: &mut Vec<Instance>, c: V3, o: &kepler::Conic, unit: f64, n: usize, w: f64, col: [u8; 4]) {
    let (a, e) = (o.a * unit, o.e);
    let b = a * (1.0 - e * e).sqrt();
    let h = 0.5 * o.nu;
    let e0 = 2.0 * ((1.0 - e).sqrt() * h.sin()).atan2((1.0 + e).sqrt() * h.cos());
    let at = |k: usize| {
        let (s, cs) = (e0 + 2.0 * PI * k as f64 / n as f64).sin_cos();
        add(c, add(mulk(o.p, a * (cs - e)), mulk(o.q, b * s)))
    };
    let mut p = at(0);
    for k in 1..=n {
        let q = at(k);
        out.push(seg(p, q, w, col));
        p = q;
    }
}

/// The Sun as seen from the Earth in the simulation, in the quantities of the almanac's
/// [`Sun`]: its ecliptic longitude, the obliquity, the right ascension and declination, and
/// Greenwich's sidereal angle at the simulation's time.
fn sun_of(s: &SolarSim) -> Sun {
    let d = sim::sub(s.x[solar::SUN], s.x[solar::EARTH]);
    let lambda = d[1].atan2(d[0]);
    let eps = OBLIQUITY * DEG;
    Sun { lambda, eps, ra: (eps.cos() * lambda.sin()).atan2(lambda.cos()), dec: (eps.sin() * lambda.sin()).asin(), gmst: solar::sidereal_angle(s.t) }
}

fn solar_readouts(l: &Live<SolarSim>, z: f64, mut r: Vec<Readout>) -> Vec<Readout> {
    r.push(Readout { label: "time passing each second", value: rate_at(z, &SOLAR_RATE), unit: "days", engine_fn: "SolarSim::advance" });
    r.push(Readout { label: "days since 1 January 2000, 12:00", value: l.sim.t, unit: "days", engine_fn: "SolarSim::step" });
    r
}

// ---------------------------------------------------------------------------------------
// numbers
// ---------------------------------------------------------------------------------------

const DEG: f64 = PI / 180.0;
/// The astronomical unit (IAU 2012, exact) and the light year (Julian year times c), metres.
pub const AU_M: f64 = 1.495_978_707e11;
pub const LY_M: f64 = 9.460_730_472_580_8e15;
/// The Earth's mean radius, the Moon's mean radius and mean distance (centre to centre), metres.
pub const EARTH_R_M: f64 = 6.371e6;
pub const MOON_R_M: f64 = 1.7374e6;
pub const MOON_D_M: f64 = 3.844e8;
/// The inclination of the Moon's orbit to the ecliptic, degrees.
pub const MOON_INCL: f64 = 5.145;
/// The Sun's radius (IAU nominal), metres.
pub const SUN_R_M: f64 = 6.957e8;
/// The Sun's distance from the galactic centre, light years (about 8 kpc).
pub const SUN_GC_LY: f64 = 26_000.0;
/// The Milky Way's stellar disc, radius in light years (about 1e21 m across).
pub const DISC_R_LY: f64 = 52_850.0;
/// Andromeda's distance, light years.
pub const M31_LY: f64 = 2.5e6;
/// The radius of the observable universe today (the particle horizon), metres.
pub const HORIZON_M: f64 = 4.4e26;
/// The decades between `z` (log10 metres per device pixel) and the logarithm of the height in
/// metres of a view a thousand pixels high. Every threshold inside this module (where a
/// frame turns, where an origin slides, where a level of points fades) is written on that
/// second scale, `zv = z + 3`, because that is the one a reader can check against the sizes
/// of things: the Moon's orbit fills a view at `zv` = 8.9, the galaxy at 21.
pub const VIEW_DECADES: f64 = 3.0;

const PAPER: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [240, 196, 120];
const BLUE: [u8; 3] = [140, 176, 214];

/// One device pixel in the rung's unit, at the view's focus.
fn px(z: f64, unit: i32) -> f64 {
    10f64.powf(z - unit as f64)
}

/// How far a scene's origin has moved from the thing its rung starts about (0) to the thing
/// it ends about (1), `gap` apart, when a pixel is `p` (both in the rung's unit). The first
/// stays within three tenths of the reference view ([`REF_PX`] pixels) of the middle until the second has
/// come into the view, so the zoom never loses sight of where it came from; while the view
/// is under three hundredths of the gap the origin does not move at all.
fn slide(p: f64, gap: f64) -> f64 {
    let g = REF_PX * p / gap;
    (0.3 * g * smooth(0.03, 0.6, g)).min(1.0)
}

fn smooth(a: f64, b: f64, x: f64) -> f64 {
    let t = ((x - a) / (b - a)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn rgba(c: [u8; 3], a: f64) -> [u8; 4] {
    [c[0], c[1], c[2], (a.clamp(0.0, 1.0) * 255.0 + 0.5) as u8]
}

fn scale_rgb(c: [u8; 3], k: f64) -> [u8; 3] {
    let f = |v: u8| (v as f64 * k).clamp(0.0, 255.0) as u8;
    [f(c[0]), f(c[1]), f(c[2])]
}

fn mix_rgb(a: [u8; 3], b: [u8; 3], t: f64) -> [u8; 3] {
    let f = |x: u8, y: u8| (x as f64 + (y as f64 - x as f64) * t).clamp(0.0, 255.0) as u8;
    [f(a[0], b[0]), f(a[1], b[1]), f(a[2], b[2])]
}

// ---------------------------------------------------------------------------------------
// vectors and frames
// ---------------------------------------------------------------------------------------

type V3 = [f64; 3];
type M3 = [[f64; 3]; 3];
const I3: M3 = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];

fn add(a: V3, b: V3) -> V3 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn mulk(a: V3, k: f64) -> V3 {
    [a[0] * k, a[1] * k, a[2] * k]
}
fn dot(a: V3, b: V3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn norm(a: V3) -> f64 {
    dot(a, a).sqrt()
}
fn unit(a: V3) -> V3 {
    let l = norm(a);
    if l > 0.0 {
        mulk(a, 1.0 / l)
    } else {
        [1.0, 0.0, 0.0]
    }
}
fn mv(m: &M3, v: V3) -> V3 {
    [dot(m[0], v), dot(m[1], v), dot(m[2], v)]
}
fn mm(a: &M3, b: &M3) -> M3 {
    let mut o = [[0.0; 3]; 3];
    for (r, row) in o.iter_mut().enumerate() {
        for (c, x) in row.iter_mut().enumerate() {
            *x = (0..3).map(|k| a[r][k] * b[k][c]).sum();
        }
    }
    o
}
fn tr(a: &M3) -> M3 {
    let mut o = [[0.0; 3]; 3];
    for (r, row) in o.iter_mut().enumerate() {
        for (c, x) in row.iter_mut().enumerate() {
            *x = a[c][r];
        }
    }
    o
}
fn rot_x(a: f64) -> M3 {
    let (s, c) = a.sin_cos();
    [[1.0, 0.0, 0.0], [0.0, c, -s], [0.0, s, c]]
}
fn rot_z(a: f64) -> M3 {
    let (s, c) = a.sin_cos();
    [[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]]
}
fn f3(v: V3) -> [f32; 3] {
    [v[0] as f32, v[1] as f32, v[2] as f32]
}
fn d3(v: [f32; 3]) -> V3 {
    [v[0] as f64, v[1] as f64, v[2] as f64]
}

/// The rotation `m` done by the fraction `s` of its angle about its own axis: the identity
/// at 0, `m` at 1. This is how a scene turns from one frame to the next as `z` passes.
pub fn rot_partial(m: &M3, s: f64) -> M3 {
    let cos = ((m[0][0] + m[1][1] + m[2][2] - 1.0) * 0.5).clamp(-1.0, 1.0);
    let angle = cos.acos();
    if angle < 1e-9 || s <= 0.0 {
        return I3;
    }
    let mut ax = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]];
    if norm(ax) < 1e-6 {
        // a half turn: the axis is the eigenvector of (m + 1) / 2 = a a^T
        let d = [((m[0][0] + 1.0) * 0.5).max(0.0).sqrt(), ((m[1][1] + 1.0) * 0.5).max(0.0).sqrt(), ((m[2][2] + 1.0) * 0.5).max(0.0).sqrt()];
        let k = if d[0] >= d[1] && d[0] >= d[2] { 0 } else if d[1] >= d[2] { 1 } else { 2 };
        ax = d;
        for j in 0..3 {
            if j != k && m[k][j] + m[j][k] < 0.0 {
                ax[j] = -ax[j];
            }
        }
    }
    let a = unit(ax);
    let (sn, cs) = (s * angle).sin_cos();
    let t = 1.0 - cs;
    [
        [cs + a[0] * a[0] * t, a[0] * a[1] * t - a[2] * sn, a[0] * a[2] * t + a[1] * sn],
        [a[1] * a[0] * t + a[2] * sn, cs + a[1] * a[1] * t, a[1] * a[2] * t - a[0] * sn],
        [a[2] * a[0] * t - a[1] * sn, a[2] * a[1] * t + a[0] * sn, cs + a[2] * a[2] * t],
    ]
}

/// Equatorial (J2000) to galactic: x to the galactic centre, z to the north galactic pole
/// (the Hipparcos catalogue's matrix, ESA SP-1200 vol. 1 eq. 1.5.11).
pub const EQ_TO_GAL: M3 = [[-0.054_875_560_4, -0.873_437_090_2, -0.483_835_015_5], [0.494_109_427_9, -0.444_829_630_0, 0.746_982_244_5], [-0.867_666_149_0, -0.198_076_373_4, 0.455_983_776_2]];
/// The obliquity of the ecliptic at J2000, degrees.
pub const OBLIQUITY: f64 = 23.4393;

/// A unit vector from a longitude and a latitude in degrees.
fn dir(lon: f64, lat: f64) -> V3 {
    let (sl, cl) = (lon * DEG).sin_cos();
    let (sb, cb) = (lat * DEG).sin_cos();
    [cb * cl, cb * sl, sb]
}
/// Equatorial (right ascension, declination, degrees) to the ecliptic frame of J2000.
fn eq_to_ecl(ra: f64, dec: f64) -> V3 {
    mv(&rot_x(-OBLIQUITY * DEG), dir(ra, dec))
}
/// Ecliptic to galactic.
fn ecl_to_gal() -> M3 {
    mm(&EQ_TO_GAL, &rot_x(OBLIQUITY * DEG))
}

// ---------------------------------------------------------------------------------------
// the clock: the Sun and the Moon at low precision
// ---------------------------------------------------------------------------------------

/// Days since J2000.0 (2000-01-01 12:00) of a Unix time in seconds. The 69 seconds between
/// UTC and terrestrial time are ignored (the Sun moves 0.0008 degrees in them).
pub fn days_j2000(unix: f64) -> f64 {
    unix / 86_400.0 - 10_957.5
}

/// The Sun as seen from the Earth, by the Astronomical Almanac's low-precision formula
/// (good to about 0.01 degrees between 1950 and 2050).
#[derive(Clone, Copy, Debug)]
pub struct Sun {
    /// Ecliptic longitude, radians.
    pub lambda: f64,
    /// Obliquity of the ecliptic, radians.
    pub eps: f64,
    pub ra: f64,
    pub dec: f64,
    /// Greenwich mean sidereal time, radians.
    pub gmst: f64,
}

pub fn sun(d: f64) -> Sun {
    let l = 280.460 + 0.985_647_4 * d;
    let g = (357.528 + 0.985_600_3 * d) * DEG;
    let lambda = (l + 1.915 * g.sin() + 0.020 * (2.0 * g).sin()) * DEG;
    let eps = (23.439 - 0.000_000_4 * d) * DEG;
    let ra = (eps.cos() * lambda.sin()).atan2(lambda.cos());
    let dec = (eps.sin() * lambda.sin()).asin();
    let gmst = ((280.460_618_37 + 360.985_647_366_29 * d) % 360.0) * DEG;
    Sun { lambda, eps, ra, dec, gmst }
}

/// The point on the Earth with the Sun overhead: latitude and east longitude in degrees.
pub fn subsolar(unix: f64) -> (f64, f64) {
    let s = sun(days_j2000(unix));
    let mut lon = (s.ra - s.gmst) / DEG % 360.0;
    if lon > 180.0 {
        lon -= 360.0;
    }
    if lon <= -180.0 {
        lon += 360.0;
    }
    (s.dec / DEG, lon)
}

/// The Moon's orbit and place on it in the ecliptic frame: the unit vector to the ascending
/// node, the unit vector a quarter turn on in the orbit's plane, and the Moon's angle from
/// the node. The longitude is the mean longitude with the six largest periodic terms (the
/// Almanac's low-precision series, good to about 0.3 degrees); the distance is held at the
/// mean, though it swings between 3.6e8 and 4.1e8 m.
pub fn moon(d: f64) -> (V3, V3, f64) {
    let t = d / 36_525.0;
    let lm = 218.316 + 481_267.881 * t;
    let m1 = (134.963 + 477_198.867 * t) * DEG; // the Moon's mean anomaly
    let m = (357.529 + 35_999.050 * t) * DEG; // the Sun's
    let el = (297.850 + 445_267.111 * t) * DEG; // mean elongation
    let f = (93.272 + 483_202.018 * t) * DEG; // argument of latitude
    let node = (125.045 - 1_934.136 * t) * DEG;
    let lon = (lm + 6.289 * m1.sin() + 1.274 * (2.0 * el - m1).sin() + 0.658 * (2.0 * el).sin() + 0.214 * (2.0 * m1).sin() - 0.186 * m.sin() - 0.114 * (2.0 * f).sin()) * DEG;
    let i = MOON_INCL * DEG;
    let n = [node.cos(), node.sin(), 0.0];
    let p = [-node.sin() * i.cos(), node.cos() * i.cos(), i.sin()];
    (n, p, lon - node)
}

thread_local! {
    static HOST_SUN: std::cell::Cell<Option<(f64, f64)>> = const { std::cell::Cell::new(None) };
}

/// A host's sun: the latitude and east longitude, in degrees, of the point on the Earth where
/// the host draws the sun overhead. While one is set the Earth rung lights the Earth from it
/// and not from [`sun`], so that the rung's day and night lie where the host's globe has them
/// (the CEWP twin's sun is a model of its own on a simulated clock). `None` returns to the
/// almanac.
pub fn set_host_sun(sun: Option<(f64, f64)>) {
    HOST_SUN.with(|s| s.set(sun));
}

pub fn host_sun() -> Option<(f64, f64)> {
    HOST_SUN.with(|s| s.get())
}

/// The Earth's own frame (z the north pole, x through the Greenwich meridian) to the
/// ecliptic frame of date.
fn earth_to_ecl(s: &Sun) -> M3 {
    mm(&rot_x(-s.eps), &rot_z(s.gmst))
}

// ---------------------------------------------------------------------------------------
// marks
// ---------------------------------------------------------------------------------------

fn seg(a: V3, b: V3, w: f64, c: [u8; 4]) -> Instance {
    let mut i = Instance::new(Kind::Line, f3(a), [w as f32, 0.0, 0.0]).colour(c);
    i.aux = f3(b);
    i
}

/// A circle of `n` chords about `c` in the plane of `u` and `v`, with a vertex at `phase`.
#[allow(clippy::too_many_arguments)]
fn circle(out: &mut Vec<Instance>, c: V3, u: V3, v: V3, r: f64, n: usize, phase: f64, w: f64, col: [u8; 4]) {
    let at = |k: usize| {
        let a = phase + 2.0 * PI * k as f64 / n as f64;
        add(c, add(mulk(u, r * a.cos()), mulk(v, r * a.sin())))
    };
    let mut p = at(0);
    for k in 1..=n {
        let q = at(k);
        out.push(seg(p, q, w, col));
        p = q;
    }
}

/// A point: two short crossed tubes of radius `r`, so that it shows from every side.
fn point(out: &mut Vec<Instance>, p: V3, r: f64, c: [u8; 4]) {
    out.push(seg([p[0] - r, p[1], p[2]], [p[0] + r, p[1], p[2]], 2.0 * r, c));
    out.push(seg([p[0], p[1], p[2] - r], [p[0], p[1], p[2] + r], 2.0 * r, c));
}

/// A star: a point with three thin rays of half length `r`.
fn star(out: &mut Vec<Instance>, p: V3, r: f64, c: [u8; 3], a: f64) {
    point(out, p, 0.34 * r, rgba(c, a));
    let w = 0.16 * r;
    let ray = rgba(c, 0.6 * a);
    out.push(seg([p[0] - r, p[1], p[2]], [p[0] + r, p[1], p[2]], w, ray));
    out.push(seg([p[0], p[1] - r, p[2]], [p[0], p[1] + r, p[2]], w, ray));
    out.push(seg([p[0], p[1], p[2] - r], [p[0], p[1], p[2] + r], w, ray));
}

/// One chord of a ball of radius 1 built from tubes along its parallels.
#[derive(Clone, Copy)]
struct Chord {
    a: [f32; 3],
    b: [f32; 3],
    /// The outward normal at the chord's middle.
    n: [f32; 3],
    /// The tube's width.
    w: f32,
}

/// A ball of radius 1 as tubes along its parallels, one parallel for each band between the
/// latitudes `edges` (degrees, rising from -90 to 90), cut into chords about `chord` degrees
/// long. The tubes' outer faces lie on the unit sphere and each overlaps its neighbours.
fn ball_of(edges: &[f64], chord: f64) -> Vec<Chord> {
    let mut out = Vec::new();
    for e in edges.windows(2) {
        let w = (e[1] - e[0]) * DEG;
        let rho = 0.65 * w;
        let lat = 0.5 * (e[0] + e[1]) * DEG;
        let m = ((2.0 * PI * lat.cos() / (chord * DEG)).round() as usize).max(6);
        let rc = (1.0 - rho) * lat.cos();
        let zc = (1.0 - rho) * lat.sin();
        for j in 0..m {
            let (t0, t1) = (2.0 * PI * j as f64 / m as f64, 2.0 * PI * (j as f64 + 1.0) / m as f64);
            let (a, b) = ([rc * t0.cos(), rc * t0.sin(), zc], [rc * t1.cos(), rc * t1.sin(), zc]);
            let mid = mulk(add(a, b), 0.5);
            // a little overlap, so that the joints between chords are closed
            let a = add(mid, mulk(add(a, mulk(mid, -1.0)), 1.04));
            let b = add(mid, mulk(add(b, mulk(mid, -1.0)), 1.04));
            let tm = 0.5 * (t0 + t1);
            out.push(Chord { a: f3(a), b: f3(b), n: f3([lat.cos() * tm.cos(), lat.cos() * tm.sin(), lat.sin()]), w: (2.0 * rho) as f32 });
        }
    }
    out
}

/// A ball of `rings` equal parallels.
fn ball(rings: usize) -> Vec<Chord> {
    let edges: Vec<f64> = (0..=rings).map(|i| -90.0 + 180.0 * i as f64 / rings as f64).collect();
    ball_of(&edges, 180.0 / rings as f64)
}

/// A ball for a body whose axis is turned to the Sun, so that each parallel is a line of
/// equal light: parallels one degree apart where day turns to night, four elsewhere.
fn ball_for_daylight() -> Vec<Chord> {
    let mut edges = vec![-90.0];
    let mut lat: f64 = -90.0;
    while lat < 90.0 - 1e-9 {
        lat += if (-10.0..6.0).contains(&lat) { 1.0 } else { 4.0 };
        edges.push(lat.min(90.0));
    }
    ball_of(&edges, 4.0)
}

/// The frame whose z axis is `s`: a ball emitted through it has its parallels about `s`.
fn toward(s: V3) -> M3 {
    let k = if s[2].abs() < 0.9 { [0.0, 0.0, 1.0] } else { [1.0, 0.0, 0.0] };
    let u = unit([k[1] * s[2] - k[2] * s[1], k[2] * s[0] - k[0] * s[2], k[0] * s[1] - k[1] * s[0]]);
    let v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    [[u[0], v[0], s[0]], [u[1], v[1], s[1]], [u[2], v[2], s[2]]]
}

/// Emit a ball at `c` with radius `r`, its axis turned by `q`, each chord coloured by `shade`
/// of its outward normal (already turned).
fn emit_ball(out: &mut Vec<Instance>, chords: &[Chord], c: V3, r: f64, q: &M3, shade: impl Fn(V3) -> [u8; 4]) {
    for ch in chords {
        let a = add(c, mulk(mv(q, d3(ch.a)), r));
        let b = add(c, mulk(mv(q, d3(ch.b)), r));
        out.push(seg(a, b, ch.w as f64 * r, shade(mv(q, d3(ch.n)))));
    }
}

/// A body lit by the Sun: `base` in full light, `floor` of it in the dark (a true night is
/// black; a floor above zero keeps a body that is drawn larger than life findable).
fn lit(base: [u8; 3], n: V3, to_sun: V3, floor: f64) -> [u8; 4] {
    let c = dot(n, to_sun);
    rgba(scale_rgb(base, floor + (1.0 - floor) * smooth(-0.05, 0.9, c)), 1.0)
}

/// A tile of this module. Its FLOOR setting is half a pixel: no tube is
/// drawn under one pixel wide, so a far orbit stays a line.
fn tile(id: u64, origin: V3, marks: Vec<Instance>) -> Tile {
    let mut params = PARAMS_NEUTRAL;
    params[PARAM_FLOOR] = 0.5;
    Tile { id, origin, version: 1, layer: 0, screen: false, params, marks }
}

/// Added to a tile's id for its depth-only twin ([`one_layer`]).
pub const DEPTH_ONLY: u64 = 1_000_000;

/// Make a rung of tube-built bodies fade as ONE layer. A ball's tubes overlap, so drawn
/// translucent (in a cross-fade, or under a host's weight) each pixel would be blended two or
/// three times over and the ball would show its seams and be more opaque than its weight.
/// While `alpha` is under 1 every tile is therefore given a twin on the layer beneath, the
/// same marks with no opacity at all: it leaves the colour as it was and writes the depth, and
/// the tile proper, drawn after it at the same depth, then passes the depth test only on the
/// surface nearest the eye. At full weight the tiles are returned as they are.
fn one_layer(tiles: Vec<Tile>, alpha: f64) -> Vec<Tile> {
    if alpha >= 0.999 {
        return tiles;
    }
    let mut out = Vec::with_capacity(2 * tiles.len());
    for t in &tiles {
        let mut d = t.clone();
        d.id += DEPTH_ONLY;
        for m in d.marks.iter_mut() {
            m.rgba[3] = 0;
        }
        out.push(d);
    }
    for mut t in tiles {
        t.layer = 1;
        out.push(t);
    }
    out
}

// ---------------------------------------------------------------------------------------
// a small generator, so that every illustration is the same on every machine
// ---------------------------------------------------------------------------------------

/// A point in the unit ball.
fn in_ball(r: &mut Rng) -> V3 {
    mulk(r.on_sphere(), r.f().cbrt())
}

/// A point of an illustration: where, what colour, how opaque and how large against its
/// neighbours.
#[derive(Clone, Copy)]
struct Dot {
    p: [f32; 3],
    c: [u8; 3],
    a: f32,
    s: f32,
}

/// Emit dots scaled by `k` about `c`, turned by `q`, each `r` in radius (times its own size,
/// and less with its distance from the focus: see [`depth`]). `origin` is the tile's.
#[allow(clippy::too_many_arguments)]
fn emit_dots(out: &mut Vec<Instance>, dots: &[Dot], c: V3, k: f64, q: Option<&M3>, r: f64, alpha: f64, px: f64, origin: V3) {
    if alpha <= 0.004 {
        return;
    }
    for d in dots {
        let p = mulk(d3(d.p), k);
        let p = match q {
            Some(m) => mv(m, p),
            None => p,
        };
        let at = add(c, p);
        point(out, at, r * d.s as f64 * depth(add(origin, at), px), rgba(d.c, alpha * d.a as f64));
    }
}

/// The eye's distance from the view's focus, in the rung's unit, when a pixel is `px`: the
/// ladder's camera stands where a view [`REF_PX`] pixels high at a field of view of a
/// quarter turn's half would put it, on every window (`holon_draw::ladder::rung_camera`).
pub fn eye_distance(px: f64) -> f64 {
    0.5 * px * REF_PX / (PI / 8.0).tan()
}

/// How much smaller a point is drawn for standing `at` from the view's focus (in the rung's
/// unit; `px` is one pixel). A point between the focus and the eye would swell to a blob. A
/// scene knows how far the eye is ([`eye_distance`]) but not in which direction, so every
/// point shrinks with its distance from the focus as if it stood toward the eye: by nine
/// tenths of that distance over the eye's, and never under a quarter. A point straight
/// toward the eye then keeps its size to within a half until four fifths of the way there.
/// (The tile's FLOOR keeps a far point at least a pixel wide.)
fn depth(at: V3, px: f64) -> f64 {
    (1.0 - 0.9 * norm(at) / eye_distance(px)).max(0.25)
}

// ---------------------------------------------------------------------------------------
// 1. the Earth and the Moon
// ---------------------------------------------------------------------------------------

/// The Earth as a ball with day and night where the Sun puts them now, and the Moon on its
/// orbit. Unit 1e6 m; the origin is the Earth's centre.
pub struct EarthMoon {
    earth: Vec<Chord>,
    /// The Earth once it is under 30 pixels in radius.
    earth_small: Vec<Chord>,
    moon: Vec<Chord>,
    sky: Sky,
}

pub const EARTH_TILE: u64 = 7100;
pub const MOON_TILE: u64 = 7101;
pub const MOON_ORBIT_TILE: u64 = 7102;
/// The parallels and meridians of the sea under the view, where the Earth is wider than the view.
pub const SEA_LINES_TILE: u64 = 7103;
/// The steps of those parallels and meridians, degrees: ten degrees, a degree, ten minutes, a
/// minute (along a meridian, a nautical mile), ten seconds and a second (31 m).
pub const SEA_STEPS: [f64; 6] = [10.0, 1.0, 1.0 / 6.0, 1.0 / 60.0, 1.0 / 360.0, 1.0 / 3600.0];

impl EarthMoon {
    /// One short live line: the days run and the Moon's trips round the Earth.
    fn line(&self) -> Option<String> {
        let l = self.sky.borrow();
        if !l.ready {
            return None;
        }
        let days = l.sim.t - l.t0;
        Some(format!("Day {} · the Moon has gone round {:.1} times", days.floor() as i64, l.sim.turns().0))
    }
    pub fn new() -> EarthMoon {
        Self::with_sky(new_sky())
    }
    /// The Earth and the Moon drawn from `sky`, which another rung may draw too.
    pub fn with_sky(sky: Sky) -> EarthMoon {
        EarthMoon { earth: ball_for_daylight(), earth_small: ball(20), moon: ball(12), sky }
    }
    /// The fraction of the turn from the Earth's own frame to the ecliptic done at `z`.
    fn turn(z: f64) -> f64 {
        smooth(8.3, 9.2, z)
    }
    /// How far the view has come DOWN from the Earth's centre to its surface when a pixel is `p`
    /// (in 1e6 m): 0 from 10 km a pixel up (the rung's own span: the camera looks at the centre,
    /// as a host's globe has it), 1 from 1 km a pixel down (the camera looks at the point of the
    /// SEA that was the middle of the picture, from straight above it). Between, the Earth's
    /// centre sinks away along the line of sight in step with the pixel, so the sea under the
    /// middle of the view is never drawn larger as the zoom goes out. A ladder with no host
    /// stretches this rung down to the ground's; with this the stretch is the sea seen from
    /// above at its true size, not the inside of a ball.
    pub fn descent(p: f64) -> f64 {
        1.0 - ((p - 1.0e-3) / 9.0e-3).clamp(0.0, 1.0)
    }
}

/// The parallels and meridians of the sea near the point under the middle of the view, at every
/// step of [`SEA_STEPS`] that is a few pixels apart there, each faded in from 4.5 of the eye's
/// pixels to 10. `centre` is the Earth's centre and `q` turns the Earth's own frame to the
/// rung's; `fade` multiplies every line's opacity.
#[allow(clippy::too_many_arguments)]
fn sea_lines(out: &mut Vec<Instance>, view: &View, p: f64, re: f64, centre: V3, q: &M3, to_sun: V3, fade: f64) {
    let e = view.toward_eye();
    // where the line of sight through the focus leaves the sphere, from the Earth's centre
    let o = add(view.focus, mulk(centre, -1.0));
    let b = dot(o, e);
    let disc = b * b - (dot(o, o) - re * re);
    let under = if disc > 0.0 { add(o, mulk(e, -b + disc.sqrt())) } else { mulk(e, re) };
    // a pixel there, in the rung's unit (the surface is nearer the eye than the focus is, once the centre has risen)
    let ps = p * (dot(add(view.eye, mulk(add(centre, under), -1.0)), e) / view.dist).max(1e-6);
    let n0 = mv(&tr(q), unit(under));
    let (lat0, lon0) = (n0[2].clamp(-1.0, 1.0).asin() / DEG, n0[1].atan2(n0[0]) / DEG);
    // the part of the sphere the window can show, as an angle from that point, degrees
    let half = (0.6 * view.width.hypot(view.height) * ps / re).min(1.0) / DEG;
    // a chord this long (degrees of arc) sags half a pixel under its arc
    let chord = (4.0 * ps / re).sqrt() / DEG;
    // a step is drawn while its lines, each cut into such chords, come to under 8000 marks one way
    let few = |lines: f64, arc: f64| (lines + 1.0) * (arc / chord).ceil().clamp(1.0, 48.0) <= 8000.0;
    let lift = re + 2.0 * ps;
    let at = |lat: f64, lon: f64| add(centre, mulk(mv(q, dir(lon, lat)), lift));
    let mut run = |from: (f64, f64), to: (f64, f64), arc: f64, a: f64, lift_c: f64| {
        let n = ((arc / chord).ceil() as usize).clamp(1, 48);
        for k in 0..n {
            let (t0, t1) = (k as f64 / n as f64, (k + 1) as f64 / n as f64);
            let (la0, lo0, la1, lo1) = (from.0 + t0 * (to.0 - from.0), from.1 + t0 * (to.1 - from.1), from.0 + t1 * (to.0 - from.0), from.1 + t1 * (to.1 - from.1));
            let mid = mv(q, dir(0.5 * (lo0 + lo1), 0.5 * (la0 + la1)));
            let mut c = sea(dot(mid, to_sun), lift_c);
            c[3] = (a.clamp(0.0, 1.0) * 255.0) as u8;
            out.push(seg(at(la0, lo0), at(la1, lo1), 1.1 * ps, c));
        }
    };
    for (tier, &step) in SEA_STEPS.iter().enumerate() {
        let lift_c = if tier < 2 { 0.6 } else { 0.45 };
        let apart = step * DEG * re / ps; // pixels between two parallels
        let a = fade * ((apart - view.eye_px(4.5)) / view.eye_px(5.5)).clamp(0.0, 1.0);
        // how far east and west of the point the parallels run, degrees
        let wide = (half / (lat0 * DEG).cos().abs().max(0.02)).min(180.0);
        if a > 0.02 && few(2.0 * half / step, 2.0 * wide * (lat0 * DEG).cos().abs()) {
            for k in ((lat0 - half) / step).ceil() as i64..=((lat0 + half) / step).floor() as i64 {
                let lat = k as f64 * step;
                if lat.abs() < 89.95 {
                    run((lat, lon0 - wide), (lat, lon0 + wide), 2.0 * wide * (lat * DEG).cos(), a, lift_c);
                }
            }
        }
        // meridians, where they are as far apart
        let a = fade * ((apart * (lat0 * DEG).cos().abs() - view.eye_px(4.5)) / view.eye_px(5.5)).clamp(0.0, 1.0);
        if a > 0.02 && few(2.0 * wide / step, 2.0 * half) {
            let (south, north) = ((lat0 - half).max(-89.95), (lat0 + half).min(89.95));
            for k in ((lon0 - wide) / step).ceil() as i64..=((lon0 + wide) / step).floor() as i64 {
                let lon = k as f64 * step;
                run((south, lon), (north, lon), north - south, a, lift_c);
            }
        }
    }
}

impl Default for EarthMoon {
    fn default() -> Self {
        Self::new()
    }
}

/// The colour of the sea at a place whose normal makes cosine `c` with the Sun's direction:
/// day, a band of twilight about 12 degrees wide, and night.
fn sea(c: f64, lift: f64) -> [u8; 4] {
    let day = scale_rgb([56, 112, 170], (0.62 + 0.38 * c.max(0.0)) * (1.0 + lift));
    let night = scale_rgb([14, 21, 44], 1.0 + 2.0 * lift);
    rgba(mix_rgb(night, day, smooth(-0.14, 0.07, c)), 1.0)
}

// #TODO Holon: Keep the barycentre and relative orbit of the pair. Blend into one solar-system
// mark and compare the next acceleration with both bodies resolved.
impl Scene for EarthMoon {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the Earth and the Moon"
    }
    fn unit(&self) -> i32 {
        6
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::OtherMeasure, Chip::Measured]
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::PhaseIII
    }
    fn source(&self) -> &'static str {
        if host_sun().is_some() {
            return "Computed live: the Moon goes round the Earth and the Earth round the Sun under Newton's gravity, in the engine's eleven-body integration of the solar system (started from the catalogue's mean orbital elements for today, then stepped as you watch, a few days of its time to each second of yours), and the Earth turns at its measured rate (360.9856 degrees a day) with day and night where the host draws its sun (the host's own model of the sun and its own clock). The Earth at its mean radius (6371 km), the Moon at its mean radius (1737 km), never drawn under 3 pixels, its night side at three tenths of full light so that it can be found; a ring marks the Earth once it is a speck. No land, cloud or ice is drawn. Closer than 10 km to the pixel the view comes down onto the sea under its middle, ruled with parallels and meridians from ten degrees to one second of arc (31 m).";
        }
        "Computed live: the Moon goes round the Earth and the Earth round the Sun under Newton's gravity, in the engine's eleven-body integration of the solar system (started from the catalogue's mean orbital elements for today, then stepped as you watch, a few days of its time to each second of yours), and the Earth turns at its measured rate (360.9856 degrees a day); day and night lie where the simulated Sun is. The Earth at its mean radius (6371 km), the Moon at its mean radius (1737 km), never drawn under 3 pixels, its night side at three tenths of full light so that it can be found; a ring marks the Earth once it is a speck. No land, cloud or ice is drawn. Closer than 10 km to the pixel the view comes down onto the sea under its middle, ruled with parallels and meridians from ten degrees to one second of arc (31 m)."
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        self.line()
    }
    fn advance(&mut self, dt: f64) {
        let mut l = self.sky.borrow_mut();
        if l.due(1).is_some() {
            let days = rate_at(l.z, &SOLAR_RATE) * dt.min(MAX_DT);
            l.sim.advance(days);
        }
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        solar_readouts(&self.sky.borrow(), z, crate::story::view_readouts(z, width_px))
    }
    fn span(&self) -> (f64, f64) {
        (4.0, 6.5)
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        self.tiles_in(z, clock, alpha, &View::standard(z, 6))
    }
    fn tiles_in(&mut self, z: f64, clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        let zin = z;
        let (p, z) = (px(z, 6), z + VIEW_DECADES);
        let mut live = self.sky.borrow_mut();
        start_solar(&mut live, clock);
        live.seen(zin, 0);
        let s = sun_of(&live.sim);
        let full = earth_to_ecl(&s);
        let q = rot_partial(&full, EarthMoon::turn(z));
        let from_ecl = mm(&q, &tr(&full));
        let almanac = mv(&from_ecl, unit(sim::sub(live.sim.x[solar::SUN], live.sim.x[solar::EARTH])));
        // a host's sun is a point on the Earth, so it turns with the Earth's frame; it gives
        // way to the almanac's as the frame turns to the ecliptic, where the next rung, which
        // puts the Earth on its orbit by the almanac, takes over
        let to_sun = match host_sun() {
            Some((lat, lon)) => {
                let (h, t) = (mv(&q, dir(lon, lat)), EarthMoon::turn(z));
                unit(add(mulk(h, 1.0 - t), mulk(almanac, t)))
            }
            None => almanac,
        };
        let re = EARTH_R_M / 1e6;
        // where the Earth's centre is: at the origin on the rung's own span; below it, sunk
        // along the line of sight until the sea is what the camera looks at ([`EarthMoon::descent`])
        let down = if view.hosted { 0.0 } else { EarthMoon::descent(p) };
        let centre = if down > 0.0 { mulk(view.toward_eye(), -down * re) } else { [0.0; 3] };

        let mut earth = Vec::with_capacity(self.earth.len() + 1200);
        let chords = if re / p < 30.0 { &self.earth_small } else { &self.earth };
        emit_ball(&mut earth, chords, [0.0; 3], re, &toward(to_sun), |n| sea(dot(n, to_sun), 0.0));
        // the equator, four parallels and twelve meridians, a little lighter than the sea
        if alpha > 0.05 && re / p > 12.0 {
            // 25 km wide on the rung's own span (2.5 pixels at its fine end), and never wider than 2.6 pixels below it
            let w = (1.1 * p).max((0.004 * re).min(2.6 * p));
            let rg = re * 1.004;
            let (ex, ey, ez) = (mv(&q, [1.0, 0.0, 0.0]), mv(&q, [0.0, 1.0, 0.0]), mv(&q, [0.0, 0.0, 1.0]));
            let mut ring = |c: V3, u: V3, v: V3, r: f64, n: usize| {
                let at = |k: usize| {
                    let a = 2.0 * PI * k as f64 / n as f64;
                    add(c, add(mulk(u, r * a.cos()), mulk(v, r * a.sin())))
                };
                for k in 0..n {
                    let (a, b) = (at(k), at(k + 1));
                    let n = unit(add(a, b));
                    earth.push(seg(a, b, w, sea(dot(n, to_sun), 0.28)));
                }
            };
            for lat in [-60.0f64, -30.0, 0.0, 30.0, 60.0] {
                let (sl, cl) = (lat * DEG).sin_cos();
                ring(mulk(ez, rg * sl), ex, ey, rg * cl, 72);
            }
            for k in 0..6 {
                let a = k as f64 * 30.0 * DEG;
                ring([0.0; 3], add(mulk(ex, a.cos()), mulk(ey, a.sin())), ez, rg, 72);
            }
        }

        // a ring about the Earth once it is a speck
        let speck = 1.0 - smooth(4.0, 8.0, re / p);
        if speck > 0.0 {
            circle(&mut earth, [0.0; 3], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0], 10.0 * p, 48, 0.0, 1.2 * p, rgba(BLUE, 0.7 * speck));
        }

        // the Moon and its orbit, from the integration: its place about the Earth and the
        // ellipse its place and velocity make
        let to_unit = AU_M / 1e6;
        let (rel, _) = live.sim.moon_about_earth();
        let at = mv(&from_ecl, mulk(rel, to_unit));
        let mut orbit = Vec::with_capacity(160);
        if let Some(mut o) = live.sim.orbit(solar::MOON) {
            o.p = mv(&from_ecl, o.p);
            o.q = mv(&from_ecl, o.q);
            conic(&mut orbit, [0.0; 3], &o, to_unit, 160, 1.1 * p, rgba(PAPER, 0.34));
        }
        let mut body = Vec::with_capacity(self.moon.len());
        let rm = (MOON_R_M / 1e6).max(3.0 * p);
        emit_ball(&mut body, &self.moon, [0.0; 3], rm, &toward(to_sun), |nn| lit([188, 184, 176], nn, to_sun, 0.3));
        let mut tiles = vec![tile(EARTH_TILE, centre, earth), tile(MOON_ORBIT_TILE, centre, orbit), tile(MOON_TILE, add(centre, at), body)];
        // the sea under the view, ruled at its true size: it is there while the view is coming down
        if down > 0.0 && alpha > 0.05 {
            let mut lines = Vec::new();
            sea_lines(&mut lines, view, p, re, centre, &q, to_sun, smooth(0.0, 0.5, down));
            if !lines.is_empty() {
                tiles.push(tile(SEA_LINES_TILE, [0.0; 3], lines));
            }
        }
        one_layer(tiles, alpha)
    }
}

// ---------------------------------------------------------------------------------------
// 2. the solar system
// ---------------------------------------------------------------------------------------

/// A planet: its name, semi-major axis (au), mean longitude at J2000 (degrees) and its rate
/// (degrees a Julian century), mean radius (km), colour, and least radius on screen (pixels).
/// Elements: Standish's "Keplerian elements for approximate positions of the major planets"
/// (JPL, valid 1800 to 2050), rounded. Radii: IAU/NASA fact-sheet volumetric means.
pub struct Planet {
    pub name: &'static str,
    pub a: f64,
    pub l0: f64,
    pub rate: f64,
    pub radius_km: f64,
    colour: [u8; 3],
    least_px: f64,
}

pub const PLANETS: [Planet; 8] = [
    Planet { name: "Mercury", a: 0.387_10, l0: 252.250_3, rate: 149_472.674_1, radius_km: 2_439.7, colour: [156, 150, 142], least_px: 3.0 },
    Planet { name: "Venus", a: 0.723_33, l0: 181.979_1, rate: 58_517.815_4, radius_km: 6_051.8, colour: [224, 204, 158], least_px: 3.5 },
    Planet { name: "Earth", a: 1.000_00, l0: 100.464_6, rate: 35_999.372_4, radius_km: 6_371.0, colour: [84, 138, 192], least_px: 3.5 },
    Planet { name: "Mars", a: 1.523_71, l0: -4.553_4, rate: 19_140.302_7, radius_km: 3_389.5, colour: [196, 112, 84], least_px: 3.0 },
    Planet { name: "Jupiter", a: 5.202_89, l0: 34.396_4, rate: 3_034.746_1, radius_km: 69_911.0, colour: [208, 174, 134], least_px: 5.5 },
    Planet { name: "Saturn", a: 9.536_68, l0: 49.954_2, rate: 1_222.493_6, radius_km: 58_232.0, colour: [218, 198, 152], least_px: 5.0 },
    Planet { name: "Uranus", a: 19.189_16, l0: 313.238_1, rate: 428.482_0, radius_km: 25_362.0, colour: [160, 206, 212], least_px: 4.2 },
    Planet { name: "Neptune", a: 30.069_92, l0: -55.120_0, rate: 218.459_5, radius_km: 24_622.0, colour: [100, 134, 204], least_px: 4.2 },
];
/// Pluto: semi-major axis (au), mean longitude and rate as above, inclination and node
/// (degrees), radius (km; New Horizons).
pub const PLUTO: (f64, f64, f64, f64, f64, f64) = (39.482_1, 238.929_0, 145.207_8, 17.14, 110.30, 1_188.3);
/// The Kuiper belt as drawn: 30 to 50 au, thickest about its classical part (42 to 48 au).
pub const KUIPER_AU: (f64, f64) = (30.0, 50.0);

pub const SUN_TILE: u64 = 7200;
pub const PLANET_TILE: u64 = 7210; // + index; Pluto is + 8

/// The Sun, the eight planets, the Moon and Pluto as the engine integrates them, and the two
/// belts. Unit 1e11 m; the ecliptic frame (x to the equinox, z to the ecliptic's north pole).
/// The origin is the EARTH below about zv = 9.7 and slides to the SUN by zv = 11.7 ([`slide`]).
pub struct SolarSystem {
    sun: Vec<Chord>,
    body: Vec<Chord>,
    sky: Sky,
}

impl SolarSystem {
    /// One short live line from the simulation: how long it has run and how far the Earth has gone round.
    fn line(&self) -> Option<String> {
        let l = self.sky.borrow();
        if !l.ready {
            return None;
        }
        let days = l.sim.t - l.t0;
        Some(format!("Day {} · the Earth has gone round {:.1} times", days.floor() as i64, l.sim.turns().1))
    }
    pub fn new() -> SolarSystem {
        Self::with_sky(new_sky())
    }
    /// The solar system drawn from `sky`, which another rung may draw too.
    pub fn with_sky(sky: Sky) -> SolarSystem {
        SolarSystem { sun: ball(16), body: ball(10), sky }
    }
    /// A body's place about the Sun in the rung's unit.
    fn about_sun(s: &SolarSim, b: usize) -> V3 {
        mulk(s.about_sun(b).0, AU_M / 1e11)
    }
    /// A planet's place (0 Mercury to 7 Neptune) about the Sun in the rung's unit, as the
    /// simulation has it.
    pub fn place(&self, i: usize) -> V3 {
        let mut l = self.sky.borrow_mut();
        if !l.ready {
            start_solar(&mut l, NOW_DEFAULT);
        }
        SolarSystem::about_sun(&l.sim, solar::planet_body(i))
    }
    /// How far the origin has moved from the Earth (0) to the Sun (1) when a pixel is `p`.
    fn slide(p: f64) -> f64 {
        slide(p, PLANETS[2].a * AU_M / 1e11)
    }
}

/// The time the simulation starts at when nothing has asked the host for one: 2026-11-15 12:00 UTC.
const NOW_DEFAULT: f64 = 1_794_744_000.0;

impl Default for SolarSystem {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Collapse the planetary orbits into a moving barycentre with total mass and angular
// momentum. Check the far field against the resolved orbits.
impl Scene for SolarSystem {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the solar system"
    }
    fn unit(&self) -> i32 {
        11
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::OtherMeasure, Chip::Measured]
    }
    fn source(&self) -> &'static str {
        "Computed live: the Sun, the eight planets, the Moon and Pluto pull on one another by Newton's law, eleven bodies stepped by the engine's fourth-order symplectic integrator (energy and angular momentum held to parts in a billion), a few days to a few years of their time to each second of yours by the zoom. They start from the catalogue's mean orbital elements for today (JPL's, Standish; the Moon's from the Astronomical Almanac); each orbit drawn is the ellipse the planet's present place and speed make. Five hundred asteroids and seven hundred Kuiper-belt bodies are test particles pulled by the Sun and the four giants; where they start (2.1 to 3.3 au and 30 to 50 au, on ellipses drawn by rule) is an illustration, their motion is computed. Bodies are at their true radii but never under 3 to 7 pixels, so their sizes are exaggerated at almost every zoom; their night sides are drawn at three tenths of full light, not black; a ring marks the Earth."
    }
    fn span(&self) -> (f64, f64) {
        (6.5, 11.0)
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        self.line()
    }
    fn advance(&mut self, dt: f64) {
        let mut l = self.sky.borrow_mut();
        if l.due(2).is_some() {
            let days = rate_at(l.z, &SOLAR_RATE) * dt.min(MAX_DT);
            l.sim.advance(days);
        }
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        solar_readouts(&self.sky.borrow(), z, crate::story::view_readouts(z, width_px))
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let zin = z;
        let (p, z) = (px(z, 11), z + VIEW_DECADES);
        let mut live = self.sky.borrow_mut();
        start_solar(&mut live, clock);
        live.seen(zin, 0);
        let sim = &live.sim;
        let au = AU_M / 1e11;
        let earth = SolarSystem::about_sun(sim, solar::EARTH);
        let shift = mulk(earth, -(1.0 - SolarSystem::slide(p)));
        let (ex, ey) = ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]);
        let mut out = Vec::with_capacity(11);

        // the Sun, the orbits and the belts
        let mut m = Vec::with_capacity(self.sun.len() + 9 * 360 + 1300 * 2);
        let rs = (SUN_R_M / 1e11).max(7.0 * p);
        emit_ball(&mut m, &self.sun, [0.0; 3], rs, &I3, |n| rgba(scale_rgb([255, 216, 146], 0.94 + 0.06 * n[2]), 1.0));
        let w = 1.1 * p;
        for (i, pl) in PLANETS.iter().enumerate() {
            // the ellipse the planet's place and speed make about the Sun
            let Some(o) = sim.orbit(solar::planet_body(i)) else { continue };
            // skip an orbit that is a speck, and the giants' while the view is about the Earth
            if o.a * au < 4.0 * p {
                continue;
            }
            conic(&mut m, [0.0; 3], &o, au, 360, w, rgba(mix_rgb(PAPER, pl.colour, 0.45), 0.42));
        }
        let pluto = sim.orbit(solar::PLUTO);
        let pluto_far = pluto.map_or(false, |o| o.a * au > 40.0 * p);
        if let (Some(o), true) = (pluto, pluto_far) {
            conic(&mut m, [0.0; 3], &o, au, 360, w, rgba(PAPER, 0.2));
        }
        // the belts: each body is where the integration has it
        let belt = |m: &mut Vec<Instance>, swarm: &sim::nbody::Swarm, r: f64, c: [u8; 3], a: f64| {
            if a <= 0.004 {
                return;
            }
            for x in &swarm.x {
                let at = mulk(sim::sub(*x, sim.x[solar::SUN]), au);
                point(m, at, r * depth(add(shift, at), p), rgba(c, a * 0.55));
            }
        };
        belt(&mut m, &sim.kuiper, 0.8 * p, [150, 168, 196], smooth(11.6, 12.2, z));
        belt(&mut m, &sim.asteroids, 0.7 * p, [196, 186, 168], (1.0 - smooth(13.2, 13.9, z)) * smooth(9.6, 10.4, z) * 1.6);
        out.push(tile(SUN_TILE, shift, m));

        // the planets, each in its own tile about its own centre
        for (i, pl) in PLANETS.iter().enumerate() {
            let at = SolarSystem::about_sun(sim, solar::planet_body(i));
            let to_sun = unit(mulk(at, -1.0));
            let r = (pl.radius_km * 1e3 / 1e11).max(pl.least_px * p);
            let mut m = Vec::with_capacity(self.body.len() + 300);
            let sunward = toward(to_sun);
            emit_ball(&mut m, &self.body, [0.0; 3], r, &sunward, |n| lit(pl.colour, n, to_sun, 0.3));
            if i == 2 {
                // home: a ring about the Earth while it is a speck
                let speck = 1.0 - smooth(4.0, 8.0, r / p);
                if speck > 0.0 {
                    circle(&mut m, [0.0; 3], ex, ey, 10.0 * p, 48, 0.0, 1.2 * p, rgba(BLUE, 0.7 * speck));
                }
            }
            if i == 2 && z < 11.2 {
                // the Moon, where the integration has it about the Earth
                let fade = 1.0 - smooth(10.6, 11.2, z);
                if let Some(o) = sim.orbit(solar::MOON) {
                    conic(&mut m, [0.0; 3], &o, au, 160, w, rgba(PAPER, 0.34 * fade));
                }
                let c = mulk(sim.moon_about_earth().0, au);
                let rm = (MOON_R_M / 1e11).max(3.0 * p);
                emit_ball(&mut m, &self.body, c, rm, &sunward, |nn| {
                    let mut k = lit([188, 184, 176], nn, to_sun, 0.3);
                    k[3] = (fade * 255.0) as u8;
                    k
                });
            }
            out.push(tile(PLANET_TILE + i as u64, add(shift, at), m));
        }
        if pluto_far {
            let at = SolarSystem::about_sun(sim, solar::PLUTO);
            let to_sun = unit(mulk(at, -1.0));
            let mut m = Vec::with_capacity(self.body.len());
            emit_ball(&mut m, &self.body, [0.0; 3], (PLUTO.5 * 1e3 / 1e11).max(2.5 * p), &toward(to_sun), |n| lit([190, 170, 150], n, to_sun, 0.3));
            out.push(tile(PLANET_TILE + 8, add(shift, at), m));
        }
        one_layer(out, alpha)
    }
}

// ---------------------------------------------------------------------------------------
// 3. the solar neighbourhood
// ---------------------------------------------------------------------------------------

/// A star: its name, right ascension and declination (J2000, degrees), distance (light
/// years), a colour for its spectral class, and a size on screen (pixels).
pub struct Star {
    pub name: &'static str,
    pub ra: f64,
    pub dec: f64,
    pub ly: f64,
    colour: [u8; 3],
    px: f64,
}

const fn st(name: &'static str, ra: f64, dec: f64, ly: f64, class: u8, px: f64) -> Star {
    let colour = match class {
        b'B' => [170, 196, 240],
        b'A' => [206, 220, 244],
        b'F' => [238, 236, 226],
        b'G' => [246, 228, 176],
        b'K' => [240, 190, 130],
        _ => [224, 150, 112], // M
    };
    Star { name, ra, dec, ly, colour, px }
}

/// Every star system within 12 light years that has a common name, and the brightest stars
/// out to 140. Positions are the catalogue's (Hipparcos; RECONS for the red dwarfs) rounded
/// to a hundredth of a degree, distances to three figures. Entered by hand.
pub const STARS: [Star; 29] = [
    st("Proxima Centauri", 217.43, -62.68, 4.25, b'M', 3.0),
    st("Alpha Centauri", 219.90, -60.83, 4.37, b'G', 5.5),
    st("Barnard's Star", 269.45, 4.69, 5.96, b'M', 3.5),
    st("Wolf 359", 164.12, 7.01, 7.86, b'M', 3.0),
    st("Lalande 21185", 165.83, 35.97, 8.31, b'M', 3.5),
    st("Sirius", 101.29, -16.72, 8.60, b'A', 6.5),
    st("Luyten 726-8", 24.76, -17.95, 8.73, b'M', 3.0),
    st("Ross 154", 282.46, -23.84, 9.70, b'M', 3.0),
    st("Ross 248", 355.48, 44.18, 10.3, b'M', 3.0),
    st("Epsilon Eridani", 53.23, -9.46, 10.5, b'K', 4.5),
    st("Lacaille 9352", 346.47, -35.85, 10.7, b'M', 3.5),
    st("Ross 128", 176.94, 0.80, 11.0, b'M', 3.0),
    st("61 Cygni", 316.72, 38.75, 11.4, b'K', 4.5),
    st("Procyon", 114.83, 5.22, 11.5, b'F', 6.0),
    st("Epsilon Indi", 330.84, -56.79, 11.9, b'K', 4.5),
    st("Tau Ceti", 26.02, -15.94, 11.9, b'G', 4.5),
    st("Altair", 297.70, 8.87, 16.7, b'A', 6.0),
    st("Vega", 279.23, 38.78, 25.0, b'A', 6.5),
    st("Fomalhaut", 344.41, -29.62, 25.1, b'A', 6.0),
    st("Pollux", 116.33, 28.03, 33.8, b'K', 6.0),
    st("Denebola", 177.26, 14.57, 36.0, b'A', 5.0),
    st("Arcturus", 213.92, 19.18, 36.7, b'K', 6.5),
    st("Capella", 79.17, 46.00, 42.9, b'G', 6.5),
    st("Rasalhague", 263.73, 12.56, 48.6, b'A', 5.0),
    st("Castor", 113.65, 31.89, 51.0, b'A', 5.5),
    st("Aldebaran", 68.98, 16.51, 65.0, b'K', 6.0),
    st("Regulus", 152.09, 11.97, 79.0, b'B', 6.0),
    st("Alkaid", 206.89, 49.31, 104.0, b'B', 5.5),
    st("Achernar", 24.43, -57.24, 139.0, b'B', 6.0),
];
/// Where Voyager 1 left the Sun's wind (August 2012), au.
/// The nearby stars' motions: proper motion in right ascension (times cos dec) and in
/// declination, mas/yr, and radial velocity, km/s, in the order of `cosmos::STARS`. Hipparcos
/// and Gaia values, rounded; entered by hand.
pub const STAR_MOTION: [(f64, f64, f64); 29] = [
    (-3781.0, 770.0, -22.4),
    (-3679.0, 474.0, -21.4),
    (-798.6, 10328.0, -110.5),
    (-3866.0, -2699.0, 19.5),
    (-580.0, -4766.0, -85.0),
    (-546.0, -1223.0, -5.5),
    (3385.0, 532.0, 29.0),
    (637.0, -193.0, -10.0),
    (111.0, -1593.0, -77.4),
    (-976.0, 18.0, 16.0),
    (6766.0, 1327.0, 9.7),
    (607.0, -1224.0, -31.1),
    (4164.0, 3250.0, -65.7),
    (-715.0, -1037.0, -3.2),
    (3966.0, -2536.0, -40.4),
    (-1721.0, 854.0, -16.7),
    (537.0, 385.0, -26.1),
    (201.0, 286.0, -13.9),
    (329.0, -165.0, 6.5),
    (-626.0, -46.0, 3.3),
    (-499.0, -115.0, -0.2),
    (-1093.0, -1999.0, -5.2),
    (75.0, -427.0, 30.2),
    (110.0, -223.0, 12.7),
    (-206.0, -148.0, 5.4),
    (63.0, -190.0, 54.3),
    (-249.0, 5.0, 5.9),
    (-121.0, -16.0, -10.9),
    (87.0, -38.0, 16.0),
];

pub const HELIOPAUSE_AU: f64 = 121.0;
/// The Oort cloud as drawn: 2,000 to 100,000 au. It has never been seen.
pub const OORT_AU: (f64, f64) = (2_000.0, 100_000.0);

pub const NEIGHBOUR_TILE: u64 = 7300;

/// The Sun, the edge of its wind, the Oort cloud, and the stars near it, moving. Unit 1e16 m
/// (1.06 light years); the origin is the Sun. The frame is the ecliptic up to about zv = 17.3
/// and turns to the galactic by zv = 18.2.
pub struct Neighbourhood {
    /// The stars in the ecliptic frame, in the unit, where the simulation has them now.
    stars: Vec<V3>,
    /// Their velocities in the same frame, in the unit per million years.
    vel: Vec<V3>,
    /// The Sun and the stars as test particles in the Milky Way's field.
    world: StarSim,
    /// Comets on bound orbits about the Sun, 2,000 to 100,000 au from it.
    oort: kepler::Cloud,
    /// Years of the cloud's time since the start.
    t_yr: f64,
    to_gal: M3,
    drawn: Option<f64>,
}

/// 1 kpc in units of 1e16 m.
const KPC_U16: f64 = 3_085.677_581_491_367;

impl Neighbourhood {
    pub fn new() -> Neighbourhood {
        let to_gal = ecl_to_gal();
        let about: Vec<(V3, V3)> = STARS.iter().zip(STAR_MOTION).map(|(s, m)| sim::galaxy::star_about_sun(&EQ_TO_GAL, s.ra, s.dec, s.ly, m)).collect();
        let world = StarSim::new(&about);
        let mu = 4.0 * PI * PI; // au and years
        let oort = kepler::Cloud::thermal(1500, OORT_AU.0, OORT_AU.1, 0.55, mu, 0x4f4f_5254);
        let mut n = Neighbourhood { stars: Vec::new(), vel: Vec::new(), world, oort, t_yr: 0.0, to_gal, drawn: None };
        n.refresh();
        n
    }
    /// Take the stars' places and velocities from the simulation.
    fn refresh(&mut self) {
        let back = tr(&self.to_gal);
        self.stars = (0..STARS.len()).map(|i| mv(&back, mulk(self.world.about_sun(i), KPC_U16))).collect();
        self.vel = (0..STARS.len()).map(|i| mv(&back, mulk(sim::sub(self.world.p.v[i + 1], self.world.p.v[0]), KPC_U16))).collect();
    }
    /// The comets' places `t` years in, in the unit.
    pub fn oort_at(&self, t: f64) -> Vec<V3> {
        let k = AU_M / 1e16;
        (0..self.oort.len()).map(|i| mulk(self.oort.at(i, t).0, k)).collect()
    }
    fn turn(z: f64) -> f64 {
        smooth(17.3, 18.2, z)
    }
    /// A star's place in the scene's frame at `zv` (the view-height scale, `z + 3`).
    pub fn star(&self, i: usize, z: f64) -> V3 {
        mv(&rot_partial(&self.to_gal, Neighbourhood::turn(z)), self.stars[i])
    }
}

impl Default for Neighbourhood {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Track stellar systems as moving groups rather than isolated dots. Preserve measured
// positions and compare their tidal field with a grouped step.
impl Scene for Neighbourhood {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the solar neighbourhood"
    }
    fn unit(&self) -> i32 {
        16
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::OtherMeasure, Chip::Measured]
    }
    fn source(&self) -> &'static str {
        "Computed live: twenty-nine stars and the Sun move as particles in the Milky Way's gravity (the engine's model of its disc, bulge and halo, 230 km/s round at the Sun), thousands of years of their time to each second of yours. They start from the catalogue: directions and distances (Hipparcos and RECONS, rounded to 0.01 degrees and three figures), proper motions and radial velocities (Hipparcos and Gaia, rounded), and the Sun's own motion among them (Schoenrich, Binney and Dehnen 2010), all entered by hand; each star stands on a stem from the plane, with rings at 1, 10 and 100 light years, and its tail is the path of its last few seconds. The Oort cloud's fifteen hundred comets move by Kepler's exact solution about the Sun; where they start (2,000 to 100,000 au, thermal eccentricities, random orientations) is an illustration, because the cloud has never been observed. Neptune's orbit and the edge of the Sun's wind where Voyager 1 crossed it (121 au) are measured. Star sizes are not to scale."
    }
    fn span(&self) -> (f64, f64) {
        (11.0, 15.5)
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(format!("{} years have gone by; the stars move", self.t_yr.floor() as i64))
    }
    fn advance(&mut self, dt: f64) {
        if let Some(z) = self.drawn.take() {
            let years = rate_at(z, &STAR_RATE) * dt.min(MAX_DT);
            self.t_yr += years;
            self.world.advance(years / 1e6);
            self.refresh();
        }
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = crate::story::view_readouts(z, width_px);
        r.push(Readout { label: "time passing each second", value: rate_at(z, &STAR_RATE), unit: "years", engine_fn: "StarSim::advance" });
        r.push(Readout { label: "years since the stars were placed", value: self.t_yr, unit: "years", engine_fn: "StarSim::step" });
        r
    }
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        self.drawn = Some(z);
        let zin = z;
        let (p, z) = (px(z, 16), z + VIEW_DECADES);
        let q = rot_partial(&self.to_gal, Neighbourhood::turn(z));
        let (ex, ey) = ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]);
        let (qx, qy) = (mv(&q, ex), mv(&q, ey));
        let mut m = Vec::with_capacity(4000);
        let w = 1.1 * p;
        let view = 10f64.powf(z - 16.0);
        // Neptune's orbit and the heliopause, in the ecliptic
        let au = AU_M / 1e16;
        for (r, c, a) in [(PLANETS[7].a * au, PLANETS[7].colour, 0.5), (HELIOPAUSE_AU * au, BLUE, 0.45)] {
            if r > 3.0 * p && r < 4.0 * view {
                circle(&mut m, [0.0; 3], qx, qy, r, 128, 0.0, w, rgba(c, a));
            }
        }
        // the Oort cloud
        let oort = smooth(14.6, 15.3, z) * (1.0 - smooth(17.2, 17.9, z));
        if oort > 0.004 {
            let au_k = AU_M / 1e16;
            for i in 0..self.oort.len() {
                let at = mulk(self.oort.at(i, self.t_yr).0, au_k);
                point(&mut m, at, 0.85 * p * depth(at, p), rgba([150, 170, 204], oort * 0.5));
            }
        }
        // rings at 1, 10 and 100 light years, in the scene's plane
        let ly = LY_M / 1e16;
        for r in [ly, 10.0 * ly, 100.0 * ly] {
            if r > 20.0 * p && r < 3.0 * view {
                circle(&mut m, [0.0; 3], ex, ey, r, 180, 0.0, 0.9 * p, rgba(PAPER, 0.16));
            }
        }
        // the Sun and the stars, each on a stem from the plane
        star(&mut m, [0.0; 3], 6.0 * p, AMBER, 1.0);
        let stars = smooth(15.6, 16.2, z);
        if stars > 0.0 {
            // a tail as long as four seconds of the page's time
            let tail = rate_at(zin, &STAR_RATE) * 4.0 / 1e6;
            for ((s, v), vel) in STARS.iter().zip(&self.stars).zip(&self.vel) {
                let at = mv(&q, *v);
                if norm(at) > 4.0 * view {
                    continue;
                }
                m.push(seg([at[0], at[1], 0.0], at, 0.7 * p, rgba(PAPER, 0.17 * stars)));
                m.push(seg(add(at, mulk(mv(&q, *vel), -tail)), at, 0.8 * p, rgba(s.colour, 0.55 * stars)));
                star(&mut m, at, s.px * p * depth(at, p), s.colour, stars);
            }
        }
        vec![tile(NEIGHBOUR_TILE, [0.0; 3], m)]
    }
}

// ---------------------------------------------------------------------------------------
// 4. the Milky Way
// ---------------------------------------------------------------------------------------

pub const GALAXY_TILE: u64 = 7400; // + level
pub const GALAXY_SUN_TILE: u64 = 7410;

/// The Milky Way: test particles in the engine's model of its gravity, with the Sun among them.
/// Unit 1e18 m (106 light years); the galactic frame (x from the Sun to the centre, z to the
/// north galactic pole). The origin is the SUN below about zv = 18.9 and slides to the CENTRE by
/// zv = 20.9 ([`slide`]); while it is the Sun the picture turns with the Sun's orbit, so that the
/// Sun stays put and the disc turns past it, and as it leaves the Sun the picture comes loose from
/// the Sun's turning.
pub struct MilkyWay {
    gal: Gal,
}

/// The Sun's place about the galactic centre, in units of 1e18 m.
pub fn sun_in_galaxy() -> V3 {
    [-SUN_GC_LY * LY_M / 1e18, 0.0, 0.0]
}

/// 1 kpc in units of 1e18 m.
const KPC_U18: f64 = 30.856_775_814_913_67;

/// How a particle of the Milky Way is drawn: its colour, opacity and size by its population
/// (0 the bulge, 1 old disc stars, 2 young ones) and index.
fn galaxy_dot(pop: u8, i: usize) -> ([u8; 3], f64, f64) {
    match pop {
        0 => ([244, 206, 150], 0.85, 1.0),
        2 => ([176, 204, 236], 0.9, if i % 8 == 0 { 1.5 } else { 1.0 }),
        _ => ([224, 220, 208], 0.6, 0.95),
    }
}

impl MilkyWay {
    pub fn new() -> MilkyWay {
        Self::with_gal(new_gal())
    }
    /// The Milky Way drawn from `gal`, which the Local Group draws too.
    pub fn with_gal(gal: Gal) -> MilkyWay {
        MilkyWay { gal }
    }
    /// How far the origin has moved from the Sun (0) to the centre (1) when a pixel is `p`.
    fn slide(p: f64) -> f64 {
        slide(p, norm(sun_in_galaxy()))
    }
}

impl Default for MilkyWay {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Collect stars into phase-space cells, retaining velocity dispersion. Check the
// rotation curve before blending the galaxy into a single Local Group member.
impl Scene for MilkyWay {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the Milky Way"
    }
    fn unit(&self) -> i32 {
        18
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::Given, Chip::Measured]
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::Wager
    }
    fn source(&self) -> &'static str {
        "Computed live: the engine steps about twenty-two hundred stars (test particles, tens of millions of years of their time to each second of yours) in a model of the Milky Way's gravity: a disc, a bulge and a halo that give 230 km/s round at the Sun, and a two-armed spiral wave whose pull is a few hundredths of the rest, turning at 25 km/s per kpc. The stars start on near-circular orbits of the model's disc (an exponential disc 100,000 light years across, a bulge, and extra stars along the wave's crests); the arms you see are the stars' answer to the wave and to the shear, and the inner disc turns faster than the outer. The Sun is a particle too, at its measured 26,000 light years from the centre with its measured motion; the picture turns with the Sun's orbit so that the Sun stays still, and the circle through the Sun about the centre is drawn. The model is a choice, not a fit, and its stars number a few thousand where the Milky Way's number hundreds of billions; the stars near the Sun that wander off are replaced by new ones drawn from the same disc."
    }
    fn span(&self) -> (f64, f64) {
        (15.5, 18.5)
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(format!("{} million years have gone by", self.gal.borrow().sim.gal.t.floor() as i64))
    }
    fn advance(&mut self, dt: f64) {
        galaxy_advance(&self.gal, 1, dt);
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        galaxy_readouts(&self.gal.borrow(), z, crate::story::view_readouts(z, width_px))
    }
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        let zin = z;
        let (p, z) = (px(z, 18), z + VIEW_DECADES);
        let mut live = self.gal.borrow_mut();
        let levels = [
            (4u8, 1.0 - smooth(19.4, 19.9, z), 1.25),
            (2u8, smooth(19.2, 19.7, z) * (1.0 - smooth(20.2, 20.7, z)), 1.2),
            (1u8, smooth(19.9, 20.5, z), 1.25),
        ];
        let bits = levels.iter().filter(|l| l.1 > 0.004).fold(0u8, |b, l| b | l.0);
        live.seen(zin, bits);
        let g = &live.sim.gal;
        // the Sun, in the picture's frame: the frame turns with the Sun's orbit while the origin is the Sun
        let slid = MilkyWay::slide(p);
        let turn = rot_z(g.sun_turn() * (1.0 - slid));
        let sun = mulk(mv(&turn, g.sun.x[0]), KPC_U18);
        let shift = mulk(sun, -(1.0 - slid));
        let mut out = Vec::with_capacity(4);
        for (bit, a, r) in levels {
            if a <= 0.004 {
                continue;
            }
            let set = match bit {
                1 => &g.whole,
                2 => &g.near,
                _ => &g.local,
            };
            let mut m = Vec::with_capacity(2 * set.len());
            for (i, (x, pop)) in set.x.iter().zip(&set.pop).enumerate() {
                let at = mulk(mv(&turn, *x), KPC_U18);
                let (c, ca, s) = galaxy_dot(*pop, i);
                point(&mut m, at, r * p * s * depth(add(shift, at), p), rgba(c, a * ca));
            }
            let k = match bit {
                1 => 2,
                2 => 1,
                _ => 0,
            };
            out.push(tile(GALAXY_TILE + k, shift, m));
        }
        // the Sun: a point, a ring about it, and the circle through it about the centre
        let mut m = Vec::with_capacity(600);
        let (ex, ey) = ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]);
        point(&mut m, [0.0; 3], 2.2 * p, rgba(AMBER, 1.0));
        circle(&mut m, [0.0; 3], ex, ey, 11.0 * p, 48, 0.0, 1.3 * p, rgba(AMBER, 0.9));
        let orbit = smooth(19.9, 20.5, z);
        if orbit > 0.0 {
            circle(&mut m, mulk(sun, -1.0), ex, ey, sun[0].hypot(sun[1]), 360, sun[1].atan2(sun[0]), 1.0 * p, rgba(AMBER, 0.3 * orbit));
        }
        out.push(tile(GALAXY_SUN_TILE, add(shift, sun), m));
        out
    }
}

// ---------------------------------------------------------------------------------------
// 5. the Local Group
// ---------------------------------------------------------------------------------------

/// A neighbour galaxy: its name, galactic longitude and latitude (degrees), distance (light
/// years), radius as drawn (light years), and how many points draw it.
pub struct Galaxy {
    pub name: &'static str,
    pub l: f64,
    pub b: f64,
    pub ly: f64,
    pub radius_ly: f64,
    points: usize,
}

/// The Local Group's large members and the Milky Way's two bright companions. Directions
/// from the NASA/IPAC Extragalactic Database's galactic coordinates, rounded to 0.1 degree;
/// distances and sizes the commonly quoted ones, good to about a tenth.
pub const GALAXIES: [Galaxy; 4] = [
    Galaxy { name: "Andromeda (M31)", l: 121.2, b: -21.6, ly: M31_LY, radius_ly: 110_000.0, points: 1800 },
    Galaxy { name: "Triangulum (M33)", l: 133.6, b: -31.3, ly: 2.73e6, radius_ly: 30_000.0, points: 420 },
    Galaxy { name: "Large Magellanic Cloud", l: 280.5, b: -32.9, ly: 163_000.0, radius_ly: 16_000.0, points: 150 },
    Galaxy { name: "Small Magellanic Cloud", l: 302.8, b: -44.3, ly: 200_000.0, radius_ly: 9_000.0, points: 80 },
];
/// The Virgo cluster's centre (M87): galactic longitude and latitude, distance in light years.
pub const VIRGO: (f64, f64, f64) = (283.8, 74.5, 5.4e7);

pub const LOCAL_GROUP_TILE: u64 = 7500;

/// The Milky Way, Andromeda, Triangulum and the Magellanic Clouds as the engine moves them, then a
/// scatter of galaxies carried out by the expansion to the Virgo cluster. Unit 1e21 m (106,000
/// light years); the galactic frame about the Milky Way's centre.
pub struct LocalGroup {
    gal: Gal,
    /// Each of the four members' radius in the unit, and its disc's tilt (chosen, not measured).
    members: Vec<(f64, M3)>,
    /// The Clouds' stars, about their centres, in the unit: they move with their centres.
    clouds: [Vec<V3>; 2],
    field: Vec<Dot>,
}

/// 1 kpc in units of 1e21 m.
const KPC_U21: f64 = 0.030_856_775_814_913_67;

impl LocalGroup {
    pub fn new() -> LocalGroup {
        Self::with_gal(new_gal())
    }
    /// The Local Group drawn from `gal`, which the Milky Way's rung draws too.
    pub fn with_gal(gal: Gal) -> LocalGroup {
        let ly = LY_M / 1e21;
        let mut r = Rng(0x4c47);
        let members = GALAXIES
            .iter()
            .enumerate()
            .map(|(i, g)| {
                // each disc's tilt is chosen, not measured
                let tilt = mm(&rot_z(1.1 + 1.7 * i as f64), &rot_x(0.9 + 0.5 * i as f64));
                (g.radius_ly * ly, tilt)
            })
            .collect();
        let cloud = |n: usize, radius: f64, r: &mut Rng| -> Vec<V3> { (0..n).map(|_| [0.4 * radius * r.g(), 0.4 * radius * r.g(), 0.25 * radius * r.g()]).collect() };
        let clouds = [cloud(GALAXIES[2].points, GALAXIES[2].radius_ly * ly, &mut r), cloud(GALAXIES[3].points, GALAXIES[3].radius_ly * ly, &mut r)];
        // galaxies beyond the group, as single points: a thin scatter and the Virgo cluster
        let mut field = Vec::with_capacity(1500);
        while field.len() < 520 {
            let p = mulk(in_ball(&mut r), 950.0);
            if norm(p) > 45.0 {
                field.push(Dot { p: f3(p), c: if r.f() < 0.5 { [226, 220, 204] } else { [198, 212, 236] }, a: 0.95, s: 1.5 });
            }
        }
        // and small groups of a few galaxies each, thicker toward the middle, as galaxies gather
        for _ in 0..70 {
            let c = mulk(r.on_sphere(), 70.0 + 600.0 * r.f().powf(1.2));
            let n = 4 + (r.f() * 9.0) as usize;
            for _ in 0..n {
                field.push(Dot { p: f3(add(c, [9.0 * r.g(), 9.0 * r.g(), 9.0 * r.g()])), c: if r.f() < 0.5 { [236, 222, 190] } else { [204, 216, 238] }, a: 0.95, s: 1.5 });
            }
        }
        let virgo = mulk(dir(VIRGO.0, VIRGO.1), VIRGO.2 * ly);
        for _ in 0..220 {
            field.push(Dot { p: f3(add(virgo, [38.0 * r.g(), 38.0 * r.g(), 38.0 * r.g()])), c: [240, 212, 166], a: 0.8, s: 1.1 });
        }
        LocalGroup { gal, members, clouds, field }
    }
    /// A member's centre (0 Andromeda to 3 the Small Cloud) about the Milky Way's, in the unit.
    pub fn member(&self, i: usize) -> V3 {
        mulk(self.gal.borrow().sim.lg.about_mw(i + 1), KPC_U21)
    }
}

impl Default for LocalGroup {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Carry galaxy masses, relative velocities and tidal correlations into one group.
// Check the resulting centre of mass against the separate galaxy tracks.
impl Scene for LocalGroup {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the Local Group"
    }
    fn unit(&self) -> i32 {
        21
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::OtherMeasure, Chip::Measured]
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::Wager
    }
    fn source(&self) -> &'static str {
        "Computed live: the Milky Way, Andromeda, Triangulum and the two Magellanic Clouds are five masses that pull on one another by Newton's law (stepped by the engine, softened at 50,000 light years), tens of millions of years of their time to each second of yours. They start at their catalogue places and distances (galactic coordinates from NED, rounded; Andromeda's and Triangulum's approach speeds, 109 and 44 km/s, and the Clouds' space velocities from the Hubble Space Telescope's proper motions, rounded, all entered by hand) with masses of the right size (not a fit). The stars of the Milky Way are the ones the engine moves on the rung below; Andromeda's and Triangulum's are particles in a scaled copy of the same gravity, so they turn differentially; the Clouds' stars ride with their centres, and the disc's tilts are chosen, not measured. The galaxies and small groups beyond are carried outward by the expansion at 70 km/s per Mpc, but where they start is scattered by rule, none of them a real one, except that the Virgo cluster is put at its measured direction and distance (54 million light years)."
    }
    fn span(&self) -> (f64, f64) {
        (18.5, 21.0)
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(format!("{} million years have gone by", self.gal.borrow().sim.lg.sys.t.floor() as i64))
    }
    fn advance(&mut self, dt: f64) {
        galaxy_advance(&self.gal, 2, dt);
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let l = self.gal.borrow();
        let mut r = crate::story::view_readouts(z, width_px);
        r.push(Readout { label: "time passing each second", value: rate_at(z, &GAL_RATE), unit: "million years", engine_fn: "LocalSim::advance" });
        r.push(Readout { label: "million years since the galaxies were placed", value: l.sim.lg.sys.t, unit: "million years", engine_fn: "LocalSim::step" });
        r.push(Readout { label: "distance from the Milky Way to Andromeda", value: norm(l.sim.lg.about_mw(sim::local::M31)) * sim::galaxy::KPC_LY, unit: "light years", engine_fn: "LocalSim::about_mw" });
        r
    }
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        let zin = z;
        let (p, z) = (px(z, 21), z + VIEW_DECADES);
        let mut live = self.gal.borrow_mut();
        live.seen(zin, 1 | 8 | 16);
        let w = &live.sim;
        let mut m = Vec::with_capacity(9000);
        // a galaxy too small to see is a point in a thin ring that says it is placed by measurement
        let speck = |m: &mut Vec<Instance>, c: V3, tint: [u8; 3]| {
            point(m, c, 1.7 * p, rgba(tint, 0.95));
            if norm(c) > 0.0 {
                circle(m, c, [1.0, 0.0, 0.0], [0.0, 1.0, 0.0], 7.0 * p * depth(c, p), 24, 0.0, 1.0 * p, rgba(PAPER, 0.55));
            }
        };
        // stars as the engine has them, about a centre, tilted, a share of them while the galaxy is small on screen
        let disc = |m: &mut Vec<Instance>, c: V3, radius: f64, tilt: Option<&M3>, set: &sim::galaxy::Particles| {
            let keep = ((radius / p / 60.0).clamp(0.12, 1.0) * set.len() as f64) as usize;
            for (i, (x, pop)) in set.x.iter().zip(&set.pop).take(keep).enumerate() {
                let x = mulk(*x, KPC_U21);
                let at = add(c, match tilt {
                    Some(t) => mv(t, x),
                    None => x,
                });
                let (col, a, sz) = galaxy_dot(*pop, i);
                point(m, at, 1.05 * p * sz * depth(at, p), rgba(col, a));
            }
        };
        let rm = DISC_R_LY * LY_M / 1e21;
        if rm < 3.0 * p {
            speck(&mut m, [0.0; 3], AMBER);
        } else {
            disc(&mut m, [0.0; 3], rm, None, &w.gal.whole);
        }
        for (k, (radius, tilt)) in self.members.iter().enumerate() {
            let c = mulk(w.lg.about_mw(k + 1), KPC_U21);
            if *radius < 3.0 * p {
                speck(&mut m, c, PAPER);
            } else if k < 2 {
                disc(&mut m, c, *radius, Some(tilt), if k == 0 { &w.lg.disc31 } else { &w.lg.disc33 });
            } else {
                let dots = &self.clouds[k - 2];
                let keep = ((radius / p / 60.0).clamp(0.12, 1.0) * dots.len() as f64) as usize;
                for x in dots.iter().take(keep) {
                    let at = add(c, *x);
                    point(&mut m, at, 1.05 * p * depth(at, p), rgba([206, 214, 232], 0.7));
                }
            }
        }
        // a ring about the Milky Way, so that home can be found
        circle(&mut m, [0.0; 3], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0], 12.0 * p, 48, 0.0, 1.2 * p, rgba(AMBER, 0.8 * smooth(22.3, 22.8, z)));
        // the galaxies beyond are carried out by the expansion
        let stretch = 1.0 + sim::local::HUBBLE * w.lg.sys.t;
        emit_dots(&mut m, &self.field, [0.0; 3], stretch, None, 1.4 * p, smooth(22.3, 22.9, z), p, [0.0; 3]);
        vec![tile(LOCAL_GROUP_TILE, [0.0; 3], m)]
    }
}

// ---------------------------------------------------------------------------------------
// 6. the cosmic web
// ---------------------------------------------------------------------------------------

pub const WEB_TILE: u64 = 7600; // + level
pub const WEB_MARK_TILE: u64 = 7610;

/// The cosmic web, grown, out to the edge of the observable universe. Unit 1e24 m (106 million
/// light years); the galactic frame about the Local Group.
pub struct CosmicWeb {
    /// Three boxes of particles, each ten times the last in reach and in the size of its cells,
    /// made when each first comes into view.
    boxes: [Option<zel::Web>; 3],
    /// The flat matter-plus-constant universe of the frame's registry (H0 67.4, Omega_Lambda 0.685), whose clock and growth factor these are.
    universe: Universe,
    /// Frames since the start, and the scale factor and growth factor they give.
    t_frames: f64,
    a: f64,
    /// The growth factor at the clock's scale factor.
    d: f64,
    virgo: Vec<Dot>,
    drawn: bool,
}

/// The reach of each web, in units of 1e24 m. The innermost has cells of about 1e24 m (100
/// million light years), which is the true size; the outer two are enlarged 10 and 100 times.
pub const WEB_REACH: [f64; 3] = [4.4, 44.0, HORIZON_M / 1e24];

/// How many of each box's particles are drawn, and how far the displacement field is taken at
/// a growth factor of 1 (in grid spacings, rms).
const WEB_DRAWN: usize = 4200;
const WEB_AMP: f64 = 1.1;

impl CosmicWeb {
    pub fn new() -> CosmicWeb {
        let mut r = Rng(0x5649);
        let c = mulk(dir(VIRGO.0, VIRGO.1), VIRGO.2 * LY_M / 1e24);
        let virgo = (0..70).map(|_| Dot { p: f3(add(c, [0.04 * r.g(), 0.04 * r.g(), 0.04 * r.g()])), c: [240, 212, 166], a: 0.85, s: 1.1 }).collect();
        let universe = Universe::new(WEB_H0, WEB_OMEGA_L).expect("the registry's inputs are in domain");
        let mut w = CosmicWeb { boxes: [None, None, None], universe, t_frames: 0.0, a: WEB_A.0, d: 0.0, virgo, drawn: false };
        w.restart();
        w
    }
    /// Begin the run again at its first scale factor.
    fn restart(&mut self) {
        self.a = WEB_A.0;
        self.t_frames = self.universe.age_at_scale_factor(self.a);
        self.d = self.universe.growth_factor(self.a);
    }
    /// Run the clock on by `gyr` billion years: the scale factor from the Friedmann solution, the
    /// growth factor of structure from it; at the end of the run, begin again.
    fn run(&mut self, gyr: f64) {
        self.t_frames += Universe::gyr_to_frames(gyr);
        self.a = self.universe.scale_factor_at(self.t_frames);
        if self.a > WEB_A.1 {
            self.restart();
        } else {
            self.d = self.universe.growth_factor(self.a);
        }
    }
    /// The particles of level `k` as the clock has them, in the unit: each place and its density.
    pub fn level(&mut self, k: usize) -> Vec<(V3, f64)> {
        let web = self.boxes[k].get_or_insert_with(|| zel::Web::new(0x5745_4230 + k as u64, WEB_DRAWN));
        // the outermost level ends at the horizon: a particle its flow has carried past the edge
        // of what can be seen is not drawn
        let edge = if k == 2 { 1.0 } else { f64::MAX };
        web.drawn.iter().map(|&x| web.at(x, self.d, WEB_AMP)).filter(|(p, _)| norm(*p) <= edge).map(|(p, rho)| (mulk(p, WEB_REACH[k]), rho)).collect()
    }
}

impl Default for CosmicWeb {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Join groups into density and flow cells on the same expansion history. Check
// conserved mass and large-scale power across the change of resolution.
impl Scene for CosmicWeb {
    /// Story scene 10, the tiers between: the engine integrates gravity here.
    fn story(&self) -> &'static [u8] {
        &[10]
    }
    fn name(&self) -> &'static str {
        "the cosmic web"
    }
    fn unit(&self) -> i32 {
        24
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::Given, Chip::Measured]
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::Wager
    }
    fn source(&self) -> &'static str {
        "Computed live: structure grows in an expanding universe, about a billion years of its time to each second of yours. The engine makes a random field of small pushes on a grid of 32,768 particles (a Gaussian field with the power spectrum of cold dark matter on these scales, falling as k to the power -1.5), and moves each particle by the Zel'dovich approximation, the first-order solution of gravity: where its flow meets others it piles into sheets, threads and knots, and a particle's brightness is the density its flow gives it. The universe grows by the Friedmann equation (the frame's own: dark energy 0.685, 67.4 km/s per Mpc, the engine's Universe), so that today is 13.8 billion years after the start; the run begins again after about 25 billion. A thread's growth is real, but this is not our universe's web: the random field is drawn from a seed, the cells are true to size (about 100 million light years) only near the middle, and farther out they are enlarged ten and a hundred times so that a web can be seen at all. Only the ring about the Local Group, the Virgo cluster beside it and the edge (4.4e26 m, 46 billion light years, from the standard cosmology) are placed by measurement. The step to a computed rung of the real universe is a wager (TIERS.md section 4)."
    }
    fn span(&self) -> (f64, f64) {
        (21.0, WEB_TOP)
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(format!("The universe is {:.1} billion years old", Universe::frames_to_gyr(self.t_frames)))
    }
    fn advance(&mut self, dt: f64) {
        if self.drawn {
            self.drawn = false;
            self.run(WEB_RATE * dt.min(MAX_DT));
        }
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = crate::story::view_readouts(z, width_px);
        r.push(Readout { label: "time passing each second", value: WEB_RATE, unit: "billion years", engine_fn: "Universe::scale_factor_at" });
        r.push(Readout { label: "age of the universe in the run", value: Universe::frames_to_gyr(self.t_frames), unit: "billion years", engine_fn: "Universe::scale_factor_at" });
        r.push(Readout { label: "how much space has stretched since then (today is 1)", value: self.a, unit: "times", engine_fn: "Universe::scale_factor_at" });
        r
    }
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        self.drawn = true;
        let zin = z;
        let (p, z) = (px(z, 24), z + VIEW_DECADES);
        let mut out = Vec::with_capacity(4);
        let fades = [1.0 - smooth(25.0, 25.6, z), smooth(24.7, 25.2, z) * (1.0 - smooth(26.0, 26.5, z)), smooth(25.7, 26.2, z)];
        for (k, a) in fades.into_iter().enumerate() {
            if a <= 0.004 {
                continue;
            }
            let places = self.level(k);
            let mut m = Vec::with_capacity(2 * places.len());
            // under the horizon (z above the web's own span) the web is drawn as an underlay in two
            // passes: half the particles, so that the marks stay near the web's own
            let thin = if zin > WEB_TOP { 2 } else { 1 };
            for (at, rho) in places.into_iter().step_by(thin) {
                // dense where the flow has piled up: warm and bright; thin: cool and faint
                let t = ((rho.ln() + 0.6) / 3.0).clamp(0.0, 1.0);
                let c = mix_rgb([150, 172, 208], [250, 214, 160], t);
                point(&mut m, at, 1.25 * p * (0.85 + 0.35 * t) * depth(at, p), rgba(c, a * (0.3 + 0.65 * t)));
            }
            out.push(tile(WEB_TILE + k as u64, [0.0; 3], m));
        }
        let mut m = Vec::with_capacity(900);
        let (ex, ey, ez) = ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]);
        // home, the Virgo cluster, and the horizon as three great circles
        point(&mut m, [0.0; 3], 2.0 * p, rgba(AMBER, 1.0));
        circle(&mut m, [0.0; 3], ex, ey, 11.0 * p, 48, 0.0, 1.2 * p, rgba(AMBER, 0.85));
        emit_dots(&mut m, &self.virgo, [0.0; 3], 1.0, None, 1.2 * p, 1.0 - smooth(24.8, 25.4, z), p, [0.0; 3]);
        let edge = smooth(25.9, 26.4, z);
        if edge > 0.0 {
            let r = HORIZON_M / 1e24;
            for (u, v) in [(ex, ey), (ey, ez), (ez, ex)] {
                circle(&mut m, [0.0; 3], u, v, r, 240, 0.0, 1.1 * p, rgba(PAPER, 0.36 * edge));
            }
        }
        out.push(tile(WEB_MARK_TILE, [0.0; 3], m));
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const R0_KPC: f64 = sim::galaxy::R0;

    /// 2026-11-15 12:00 UTC.
    const NOW: f64 = 1_794_744_000.0;
    const MOON_PHASE_TOLERANCE: f64 = 10.0;

    fn find(tiles: &[Tile], id: u64) -> &Tile {
        tiles.iter().find(|t| t.id == id).unwrap_or_else(|| panic!("no tile {id}"))
    }
    /// The farthest reach of a tile's tubes from its origin.
    fn reach(t: &Tile) -> f64 {
        t.marks.iter().map(|m| norm(d3(m.pos)).max(norm(d3(m.aux))) + 0.5 * m.size[0] as f64).fold(0.0, f64::max)
    }
    fn close(a: f64, b: f64, rel: f64) -> bool {
        (a - b).abs() <= rel * b.abs()
    }

    #[test]
    fn the_rungs_tile_from_the_globe_to_the_top_and_say_where_they_come_from() {
        let mut s = outward();
        s.sort_by(|a, b| a.span().0.total_cmp(&b.span().0));
        assert_eq!(s.len(), 6);
        assert_eq!(s[0].span().0, 4.0);
        assert_eq!(s[5].span().1, WEB_TOP);
        for w in s.windows(2) {
            assert_eq!(w[0].span().1, w[1].span().0, "{} meets {}", w[0].name(), w[1].name());
        }
        for x in &s {
            assert!(!x.name().is_empty() && x.source().len() > 80 && !x.status().label().is_empty());
            // a view a thousand pixels high, in the rung's unit, stays between a hundredth and a few thousand
            let (lo, hi) = x.span();
            assert!(lo + VIEW_DECADES - x.unit() as f64 >= -2.0 && hi + VIEW_DECADES - x.unit() as f64 <= 3.5, "{}", x.name());
        }
        // every rung is stepped by the engine as it is drawn
        let st: Vec<Status> = s.iter().map(|x| x.status()).collect();
        assert_eq!(st, [Status::Simulated; 6]);
        // and says what is measured and what is computed
        for x in &s {
            assert_eq!(x.chips(x.span().0 + 0.1).last(), Some(&Chip::Measured), "{}", x.name());
            assert!(x.chips(x.span().0 + 0.1).len() == 2, "{}", x.name());
        }
        assert!(s[5].source().contains("wager") && s[5].source().contains("TIERS.md"));
        assert!(s[1].source().contains("exaggerated"));
    }

    #[test]
    fn every_rung_draws_finite_marks_across_its_span_and_not_too_many() {
        for mut s in outward() {
            let (lo, hi) = s.span();
            let mut k = lo - 0.25;
            while k <= hi + 0.25 {
                for clock in [NOW, 946_728_000.0, 0.0] {
                    let tiles = s.tiles(k, clock, 1.0);
                    let n: usize = tiles.iter().map(|t| t.marks.len()).sum();
                    assert!(n > 0, "{} draws nothing at {k}", s.name());
                    assert!(n < 30_000, "{} draws {n} marks at {k}", s.name());
                    for t in &tiles {
                        assert!(t.origin.iter().all(|v| v.is_finite()));
                        for m in &t.marks {
                            assert!(m.pos.iter().chain(&m.size).chain(&m.aux).all(|v| v.is_finite()), "{} at {k}", s.name());
                            assert!(m.size[0] > 0.0);
                        }
                    }
                }
                k += 0.25;
            }
        }
    }

    #[test]
    fn the_sun_is_overhead_where_the_almanac_says() {
        // J2000.0: declination -23.03, and the Sun 3.3 minutes short of the Greenwich meridian
        let (lat, lon) = subsolar(946_728_000.0);
        assert!((lat + 23.03).abs() < 0.03, "{lat}");
        assert!((lon - 0.83).abs() < 0.1, "{lon}");
        // the equinox of 2024-03-20 03:06 UTC and the solstice of 2024-06-20 20:51 UTC
        let (lat, lon) = subsolar(1_710_903_960.0);
        assert!(lat.abs() < 0.03, "{lat}");
        assert!((lon - 135.4).abs() < 1.0, "{lon}"); // 03:06 UTC, equation of time -7.5 minutes
        let (lat, _) = subsolar(1_718_916_660.0);
        assert!((lat - 23.44).abs() < 0.01, "{lat}");
    }

    #[test]
    fn the_earth_and_the_moon_have_their_sizes_and_the_day_side_faces_the_sun() {
        let mut s = EarthMoon::new();
        let t = s.tiles(4.6, NOW, 1.0);
        // the Earth's sea reaches 6.371 units (thousand km); the graticule sits 0.6 % above
        let earth = find(&t, EARTH_TILE);
        let sea_reach = earth.marks.iter().filter(|m| m.size[0] > 0.1).map(|m| norm(d3(m.pos)) + 0.5 * m.size[0] as f64).fold(0.0, f64::max);
        assert!(close(sea_reach, 6.371, 0.01), "{sea_reach}");
        assert!(reach(earth) < 6.371 * 1.02);
        // the Moon: between its perigee and apogee (356,400 and 406,700 km), its radius 1.737,
        // its orbit an ellipse through it about the Earth
        let moon_t = find(&t, MOON_TILE);
        assert!(norm(moon_t.origin) > 352.0 && norm(moon_t.origin) < 410.0, "{}", norm(moon_t.origin));
        assert!(close(reach(moon_t), 1.7374, 0.03), "{}", reach(moon_t));
        let orbit = find(&t, MOON_ORBIT_TILE);
        assert!(orbit.marks.iter().all(|m| norm(d3(m.pos)) > 340.0 && norm(d3(m.pos)) < 420.0));
        assert!(norm(add(d3(orbit.marks[0].pos), mulk(moon_t.origin, -1.0))) < 1e-3);
        // in the Earth's own frame (low z) the brightest sea is at the sub-solar point (colours
        // are bytes, so "at" is within the 14 degrees over which the brightest byte holds)
        let (lat, lon) = subsolar(NOW);
        let sub = dir(lon, lat);
        let lum = |m: &Instance| m.rgba[0] as f64 + m.rgba[1] as f64 + m.rgba[2] as f64;
        let brightest = earth.marks.iter().filter(|m| m.size[0] > 0.1).max_by(|a, b| lum(a).total_cmp(&lum(b))).unwrap();
        let mid = unit(add(d3(brightest.pos), d3(brightest.aux)));
        assert!(dot(mid, sub) > 0.97, "{mid:?} against {sub:?}");
        // and the far side is dark
        let darkest = earth.marks.iter().filter(|m| m.size[0] > 0.1).min_by(|a, b| lum(a).total_cmp(&lum(b))).unwrap();
        assert!(dot(unit(add(d3(darkest.pos), d3(darkest.aux))), sub) < -0.1);
        assert!(lum(brightest) > 4.0 * lum(darkest));
    }

    #[test]
    fn the_moon_is_where_the_fuller_series_puts_it() {
        // at J2000.0 the Moon's ecliptic longitude was 223.3 degrees and its latitude +5.2
        let (n, p, u) = moon(0.0);
        let at = add(mulk(n, u.cos()), mulk(p, u.sin()));
        let lon = at[1].atan2(at[0]) / DEG + 360.0;
        assert!((lon - 223.3).abs() < 0.8, "{lon}");
        assert!((at[2].asin() / DEG - 5.17).abs() < 0.4, "{}", at[2].asin() / DEG);
        // the integration puts the Moon where the series does, to within the drift of a month's length (a few degrees a year)
        let mut e = EarthMoon::new();
        let t = e.tiles(6.4, NOW, 1.0);
        let at = find(&t, MOON_TILE).origin;
        let (n, pq, u) = moon(days_j2000(NOW));
        let want = add(mulk(n, u.cos()), mulk(pq, u.sin()));
        let off = dot(unit(at), want).acos() / DEG;
        assert!(off < MOON_PHASE_TOLERANCE, "{off} degrees from the series");
        // the two rungs that draw it agree at their shared edge
        let (mut a, mut b) = (EarthMoon::new(), SolarSystem::new());
        let ta = a.tiles(6.5, NOW, 0.5);
        let tb = b.tiles(6.5, NOW, 0.5);
        let ma = find(&ta, MOON_TILE).origin; // units of 1e6 m about the Earth
        let earth = find(&tb, PLANET_TILE + 2);
        assert!(norm(earth.origin) < 1e-12, "the solar system starts about the Earth");
        let n = b.body.len();
        let moon_ball = earth.marks.iter().rev().take(n).fold([0.0; 3], |s, m| add(s, mulk(add(d3(m.pos), d3(m.aux)), 0.5 / n as f64)));
        assert!(norm(add(mulk(moon_ball, 1e5), mulk(ma, -1.0))) < 0.02 * 384.4, "{moon_ball:?} {ma:?}");
    }

    #[test]
    fn the_planets_are_on_their_orbits() {
        let mut s = SolarSystem::new();
        let t = s.tiles(10.0, NOW, 1.0);
        // by zv = 13 the origin is the Sun
        assert_eq!(find(&t, SUN_TILE).origin, [0.0; 3]);
        // each planet is between its perihelion and aphelion (and inside its inclination's reach of the ecliptic)
        let sun_t = find(&t, SUN_TILE);
        for (i, (b, e)) in solar::ELEMENTS.iter().take(8).enumerate() {
            let o = find(&t, PLANET_TILE + i as u64).origin;
            let (lo, hi) = (e.a * (1.0 - e.e) * 0.995, e.a * (1.0 + e.e) * 1.005);
            let r = norm(o) / (AU_M / 1e11);
            assert!(r > lo && r < hi, "{}: {r} outside {lo} .. {hi}", PLANETS[i].name);
            // the Earth also swings about its centre of mass with the Moon: 384,400 km x the
            // Moon's share of the pair's mass (1/82.3) is 4,671 km, 3.12e-5 of its distance from
            // the Sun, of which the Moon's 5.145 degree tilt puts 0.0897 out of the ecliptic
            let wobble = if i == 2 { 3.12e-5 * 0.0897 } else { 0.0 };
            assert!(o[2].abs() <= norm(o) * ((e.i * DEG).sin().abs() * 1.001 + wobble) + 1e-9, "{}: {} of its distance out of the ecliptic", PLANETS[i].name, o[2].abs() / norm(o));
            // its orbit is an ellipse with a vertex on the planet itself
            let near = sun_t.marks.iter().filter(|m| norm(add(d3(m.pos), mulk(o, -1.0))) < 1e-5 * norm(o)).count();
            let least = sun_t.marks.iter().map(|m| norm(add(d3(m.pos), mulk(o, -1.0)))).fold(f64::MAX, f64::min) / norm(o);
            assert!(near >= 1, "{} has no orbit through it: nearest vertex {least} of its distance away", PLANETS[i].name);
            let _ = b;
        }
        // 360 chords to an orbit
        let chords = sun_t.marks.iter().filter(|m| m.size[0] as f64 > 0.0 && norm(d3(m.aux)) > 40.0).count();
        assert!(chords >= 360);
        // Pluto, on its tilted orbit between 29.7 and 49.3 au
        let pluto = norm(find(&t, PLANET_TILE + 8).origin) / (AU_M / 1e11);
        assert!(pluto > 29.5 && pluto < 49.5, "{pluto}");
        // sizes are exaggerated here: Jupiter's ball is 5.5 pixels, far over its true 7e-4 units
        let jup = reach(find(&t, PLANET_TILE + 4));
        assert!(close(jup, 5.5 * px(10.0, 11), 0.03) && jup > 100.0 * 6.9911e-4);
        // and true where there is room: the Sun at zv = 9.6 is 6.957e-3 units
        let t = s.tiles(6.6, NOW, 1.0);
        assert!(close(reach_ball(find(&t, SUN_TILE)), 6.957e-3, 0.02));
        // the Earth is opposite the Sun of the almanac. The almanac's longitude is of the date and
        // the integration's is of J2000: the equinox precesses 1.39697 degrees a century, so the
        // almanac's is brought back by that. What is left is the almanac series' 0.01 degree, the
        // Earth's swing about its centre of mass with the Moon (0.004) and the planets' short
        // terms the mean elements leave out (a few hundredths): a tenth of a degree
        let d = days_j2000(NOW);
        let e = s.place(2);
        let precessed = 1.396_97 * DEG * d / 36_525.0;
        let sep = (e[1].atan2(e[0]) - (sun(d).lambda - precessed + PI)).sin().asin() / DEG;
        assert!(sep.abs() < 0.1, "{sep}");
        // Jupiter's place today against the mean longitude of the catalogue: within its equation of centre (5.5 degrees)
        let j = s.place(4);
        let mean = (PLANETS[4].l0 + PLANETS[4].rate * d / 36_525.0) * DEG;
        assert!((j[1].atan2(j[0]) - mean).sin().asin().abs() / DEG < 6.5);
    }

    /// The reach of the first ball of a tile (its widest tubes), leaving out thin lines.
    fn reach_ball(t: &Tile) -> f64 {
        t.marks.iter().take(100).map(|m| norm(mulk(add(d3(m.pos), d3(m.aux)), 0.5)) + 0.5 * m.size[0] as f64).fold(0.0, f64::max)
    }

    #[test]
    fn a_ball_of_tubes_is_closed_and_touches_its_radius() {
        for chords in [ball(10), ball(16), ball(64), ball_for_daylight()] {
            let out = chords.iter().map(|c| norm(mulk(add(d3(c.a), d3(c.b)), 0.5)) + 0.5 * c.w as f64).fold(0.0, f64::max);
            assert!(out <= 1.0 + 1e-6 && out > 0.985, "{out}");
            assert!(chords.iter().all(|c| close(norm(d3(c.n)), 1.0, 1e-5)));
            // every direction is under some tube: the nearest chord's middle is within its width
            let mut r = Rng(3);
            for _ in 0..300 {
                let v = r.on_sphere();
                let near = chords.iter().map(|c| (norm(add(unit(mulk(add(d3(c.a), d3(c.b)), 0.5)), mulk(v, -1.0))), c.w as f64, norm(add(d3(c.a), mulk(d3(c.b), -1.0))))).min_by(|a, b| a.0.total_cmp(&b.0)).unwrap();
                assert!(near.0 < 0.5 * near.1 + 0.5 * near.2, "{v:?}: {near:?}");
            }
        }
        assert!(ball_for_daylight().len() < 5000);
        // a ball turned toward a direction has that direction as its pole
        let s = unit([0.3, -0.5, 0.8]);
        let q = toward(s);
        assert!(norm(add(mv(&q, [0.0, 0.0, 1.0]), mulk(s, -1.0))) < 1e-12);
        let qq = mm(&q, &tr(&q));
        assert!((0..3).all(|i| (0..3).all(|j| (qq[i][j] - I3[i][j]).abs() < 1e-12)));
    }

    #[test]
    fn the_frames_turn_from_one_to_the_next() {
        // the galactic frame: the pole is z, the centre is x
        let pole = mv(&EQ_TO_GAL, dir(192.859_48, 27.128_25));
        let centre = mv(&EQ_TO_GAL, dir(266.405, -28.936));
        assert!(pole[2] > 0.999_999 && centre[0] > 0.999_999, "{pole:?} {centre:?}");
        // a partial turn is the identity at 0, the whole at 1, and a rotation between
        for m in [ecl_to_gal(), earth_to_ecl(&sun(9_815.0)), rot_z(PI), rot_x(PI - 1e-9), mm(&rot_z(1.0), &rot_x(PI))] {
            let (a, b, h) = (rot_partial(&m, 0.0), rot_partial(&m, 1.0), rot_partial(&m, 0.5));
            let hh = mm(&h, &h);
            let hth = mm(&h, &tr(&h));
            for r in 0..3 {
                for c in 0..3 {
                    assert!((a[r][c] - I3[r][c]).abs() < 1e-12);
                    assert!((b[r][c] - m[r][c]).abs() < 1e-6, "{m:?}");
                    assert!((hh[r][c] - m[r][c]).abs() < 1e-6, "two halves make the whole");
                    assert!((hth[r][c] - I3[r][c]).abs() < 1e-9);
                }
            }
        }
        // the Earth rung is in the Earth's frame at the globe and in the ecliptic at its top:
        // there the Moon's orbit lies within 5.2 degrees of the plane z = 0
        let mut s = EarthMoon::new();
        let top = s.tiles(6.4, NOW, 1.0);
        let tilt = find(&top, MOON_ORBIT_TILE).marks.iter().map(|m| (m.pos[2] as f64 / 384.4).abs()).fold(0.0, f64::max);
        assert!(close(tilt, (MOON_INCL * DEG).sin(), 0.12), "{tilt}");
        let low = s.tiles(4.4, NOW, 1.0);
        // the sine of the tilt is the height over the distance at the orbit's highest point (the
        // orbit is an ellipse, so the height over the MEAN distance would carry its eccentricity)
        let tilt = find(&low, MOON_ORBIT_TILE).marks.iter().map(|m| (m.pos[2] as f64).abs() / norm(d3(m.pos))).fold(0.0, f64::max);
        assert!(tilt > (18.0 * DEG).sin() && tilt < (29.0 * DEG).sin(), "against the equator the orbit tilts 18 to 29 degrees: {tilt}");
    }

    #[test]
    fn the_stars_are_at_their_distances_and_the_brightest_are_where_they_should_be() {
        let s = Neighbourhood::new();
        let ly = LY_M / 1e16;
        for (i, st) in STARS.iter().enumerate() {
            assert!(close(norm(s.star(i, 16.5)), st.ly * ly, 1e-9), "{}", st.name);
            assert!(close(norm(s.star(i, 18.4)), st.ly * ly, 1e-9), "{}", st.name);
            assert!((-90.0..=90.0).contains(&st.dec) && (0.0..360.0).contains(&st.ra));
        }
        assert!(STARS.windows(2).all(|w| w[0].ly <= w[1].ly), "listed nearest first");
        let i = |n: &str| STARS.iter().position(|s| s.name == n).unwrap();
        // Alpha Centauri: 4.37 light years is 4.134 units of 1e16 m
        assert!(close(norm(s.star(i("Alpha Centauri"), 16.0)), 4.134, 1e-3));
        // Proxima is 2.2 degrees from Alpha Centauri; Sirius and Procyon are 25.7 apart
        let sep = |a: &str, b: &str| dot(unit(s.star(i(a), 16.0)), unit(s.star(i(b), 16.0))).acos() / DEG;
        assert!((sep("Proxima Centauri", "Alpha Centauri") - 2.18).abs() < 0.05, "{}", sep("Proxima Centauri", "Alpha Centauri"));
        assert!((sep("Sirius", "Procyon") - 25.7).abs() < 0.2, "{}", sep("Sirius", "Procyon"));
        // in the galactic frame (the top of the rung): Alpha Centauri at l 315.7, b -0.7;
        // Vega at l 67.4, b +19.2; Sirius at l 227.2, b -8.9
        for (n, l, b) in [("Alpha Centauri", 315.73, -0.68), ("Vega", 67.45, 19.24), ("Sirius", 227.23, -8.89)] {
            let v = unit(s.star(i(n), 18.4));
            let (gl, gb) = ((v[1].atan2(v[0]) / DEG + 360.0) % 360.0, v[2].asin() / DEG);
            assert!((gl - l).abs() < 0.1 && (gb - b).abs() < 0.1, "{n}: {gl} {gb}");
        }
        // in the ecliptic frame (the bottom): Regulus lies within half a degree of the ecliptic
        let v = unit(s.star(i("Regulus"), 15.0));
        assert!((v[2].asin() / DEG - 0.46).abs() < 0.1, "{}", v[2].asin() / DEG);
        // the Oort cloud is a shell from 2,000 to 100,000 au, and stays one as the comets go round
        let au = AU_M / 1e16;
        for t in [0.0, 1.0e5, 3.7e6, 8.2e7] {
            let (lo, hi) = s.oort_at(t).iter().map(|p| norm(*p)).fold((f64::MAX, 0.0f64), |a, r| (a.0.min(r), a.1.max(r)));
            assert!(lo >= 2_000.0 * au * 0.999 && hi <= 100_000.0 * au * 1.001 && hi > 40_000.0 * au, "{t}: {lo} {hi}");
        }
        // and they have moved
        let (a, b) = (s.oort_at(0.0), s.oort_at(2.0e4));
        assert!(a.iter().zip(&b).filter(|(x, y)| norm(add(**x, mulk(**y, -1.0))) > 1e-4 * norm(**x)).count() > 1000);
    }

    #[test]
    fn the_milky_way_has_its_size_and_the_sun_its_place() {
        let mut s = MilkyWay::new();
        let (whole, near, local, sun0) = {
            let g = s.gal.borrow();
            (g.sim.gal.whole.clone(), g.sim.gal.near.clone(), g.sim.gal.local.clone(), g.sim.gal.sun.x[0])
        };
        // 1e21 m across: 1000 units of 1e18 m
        let across = 2.0 * KPC_U18 * whole.x.iter().map(|x| x[0].hypot(x[1])).fold(0.0, f64::max);
        assert!(close(across, 1000.0, 0.04), "{across}");
        // the disc is thin: nine points in ten within 3 % of its radius of the plane
        let thin = whole.x.iter().filter(|x| x[2].abs() * KPC_U18 < 15.0).count();
        assert!(thin * 10 > whole.len() * 9);
        // the Sun: 26,000 light years, 246 units, from the centre
        assert!(close(norm(sun_in_galaxy()), 245.98, 1e-3), "{}", norm(sun_in_galaxy()));
        assert!(close(norm(sun0) * KPC_U18, 245.98, 1e-3), "{}", norm(sun0) * KPC_U18);
        // low in the rung the Sun is the origin, high in it the centre is
        let t = s.tiles(15.6, NOW, 1.0);
        assert!(norm(find(&t, GALAXY_SUN_TILE).origin) < 1e-9);
        assert!(close(norm(find(&t, GALAXY_TILE).origin), 245.98, 1e-3));
        let t = s.tiles(18.0, NOW, 1.0);
        assert!(close(norm(find(&t, GALAXY_SUN_TILE).origin), 245.98, 1e-3));
        assert!(norm(find(&t, GALAXY_TILE + 2).origin) < 1e-9);
        // the near levels really are about the Sun (in the plane: the stars' heights are their own)
        let sun = [-R0_KPC, 0.0, 0.0];
        let flat = |x: &V3| (x[0] - sun[0]).hypot(x[1] - sun[1]);
        assert!(local.x.iter().all(|x| flat(x) < 6_300.0 * LY_M / 3.0857e19));
        assert!(near.len() > 400 && near.x.iter().all(|x| flat(x) < 15_100.0 * LY_M / 3.0857e19));
    }

    #[test]
    fn andromeda_virgo_and_the_horizon_are_at_their_distances() {
        let s = LocalGroup::new();
        // about the Sun (the origin is the Milky Way's centre): 2.5 million light years is 23.65 units of 1e21 m
        let sun = mulk(sun_in_galaxy(), 1e18 / 1e21);
        let helio = |i: usize| add(s.member(i), mulk(sun, -1.0));
        assert!(close(norm(helio(0)), 23.652, 1e-3), "{}", norm(helio(0)));
        // Andromeda and Triangulum are 14.8 degrees apart on the sky as seen from here
        let sep = dot(unit(helio(0)), unit(helio(1))).acos() / DEG;
        assert!((sep - 14.8).abs() < 0.5, "{sep}");
        // the Clouds are 21 degrees apart
        let sep = dot(unit(helio(2)), unit(helio(3))).acos() / DEG;
        assert!((sep - 21.0).abs() < 1.5, "{sep}");
        // the horizon: 4.4e26 m is 440 units of 1e24 m, and nothing of the web is beyond it
        let mut w = CosmicWeb::new();
        assert_eq!(WEB_REACH[2], 440.0);
        let far = w.level(2).iter().map(|(p, _)| norm(*p)).fold(0.0, f64::max);
        assert!(far < 440.0 * 1.01 && far > 300.0, "{far}");
        let t = w.tiles(23.8, NOW, 1.0);
        let marks = find(&t, WEB_MARK_TILE);
        let ring = marks.marks.iter().filter(|m| close(norm(d3(m.pos)), 440.0, 1e-5)).count();
        assert_eq!(ring, 3 * 240);
        // the Virgo cluster: 54 million light years is 0.51 units
        let c = w.virgo.iter().fold([0.0; 3], |s, d| add(s, mulk(d3(d.p), 1.0 / w.virgo.len() as f64)));
        assert!(close(norm(c), 0.511, 0.05), "{}", norm(c));
        // the innermost web's structures (a sixth of its box) are about 100 million light years: one to two and a half units
        let feature = 2.0 * WEB_REACH[0] / 6.0;
        assert!(feature > 0.8 && feature < 2.5, "{feature}");
    }

    #[test]
    fn an_origin_slides_without_losing_sight_of_where_it_came_from() {
        let gap = 1.496;
        let mut last = 0.0;
        for k in 0..400 {
            let p = 10f64.powf(-6.0 + 0.02 * k as f64);
            let s = slide(p, gap);
            assert!((0.0..=1.0).contains(&s) && s >= last);
            // the thing left behind is within 0.3 of a thousand-pixel view of the middle
            assert!(s * gap <= 0.3 * REF_PX * p + 1e-12 || s == 1.0);
            last = s;
        }
        assert_eq!(slide(1e-6, gap), 0.0);
        assert_eq!(slide(0.01, gap), 1.0);
        // at the edge shared with the rung below (zv = 9.75 at most) the Earth is still the middle
        assert!(SolarSystem::slide(px(6.75, 11)) * 1.496 < 2.0 * px(6.75, 11));
        assert!(MilkyWay::slide(px(15.75, 18)) * 246.0 < 2.0 * px(15.75, 18));
    }

    #[test]
    fn what_is_drawn_depends_on_the_pixel_alone() {
        // A scene is given `z` (metres per device pixel) and never the window's size, so a
        // phone and a wall at the same `z` get the same marks: two scenes built apart agree
        // mark for mark, and every size chosen "in pixels" is that many times 10^z metres.
        for (mut a, mut b) in outward().into_iter().zip(outward()) {
            let (lo, hi) = a.span();
            for z in [lo, 0.5 * (lo + hi), hi] {
                let (ta, tb) = (a.tiles(z, NOW, 1.0), b.tiles(z, NOW, 1.0));
                assert!(ta == tb, "{} at {z}", a.name());
            }
        }
        // the Moon's least radius is 3 pixels at any zoom where its true radius is less
        let mut s = EarthMoon::new();
        for z in [6.0, 6.4] {
            let t = s.tiles(z, NOW, 1.0);
            assert!(close(reach(find(&t, MOON_TILE)), 3.0 * 10f64.powf(z - 6.0), 0.03));
        }
    }

    #[test]
    fn what_a_rung_draws_at_a_zoom_does_not_depend_on_the_windows_size() {
        // through the ladder, as the inward rungs test it: a phone and a large screen at one z
        // get the same world batches, byte for byte; only the camera differs
        use crate::Ladder;
        use holon_draw::ladder::Band;
        let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
        let (mut small, mut large) = (Ladder::standard(band), Ladder::standard(band)); // with the inward rungs, so that the band is where it is on the page
        for k in 0..=41 {
            let z = 4.0 + k as f64 * 0.5;
            let a = small.passes(z, 0.8, 0.42, 390.0, 844.0, 3.0, NOW);
            let b = large.passes(z, 0.8, 0.42, 2560.0, 1440.0, 1.0, NOW);
            assert_eq!(a.len(), b.len(), "z = {z}");
            assert!(!a.is_empty() || z < 4.5, "z = {z}");
            for (p, q) in a.iter().zip(&b) {
                assert_eq!((p.rung, p.weight), (q.rung, q.weight));
                // the horizon is a diagram that fits a tall narrow window above its caption
                // (`Horizon::fit`), so its marks follow the window
                // (and so does the ring it keeps the web inside: `Scene::underlay`)
                if small.rungs[p.rung].name == "the horizon" || p.under {
                    continue;
                }
                let world = |f: &holon_draw::Frame| f.batches.iter().filter(|b| !b.screen).map(|b| (b.tile, b.kind, b.coarse, b.bytes.clone(), b.params)).collect::<Vec<_>>();
                assert!(world(&p.frame) == world(&q.frame), "z = {z}, rung {}", small.rungs[p.rung].name);
            }
        }
    }

    /// Run with `cargo test --release -p holon-draw-ladder timing -- --ignored --nocapture`.
    #[test]
    #[ignore = "a timing, to be read in release"]
    fn timing_of_a_scenes_tiles_and_of_the_cores_packing() {
        use crate::Ladder;
        use holon_draw::ladder::Band;
        use std::time::Instant;
        const N: u32 = 200;
        let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
        let mut ladder = Ladder::standard(band);
        let mut worst = (0.0f64, 0.0f64);
        println!("    z  rungs   marks  tiles() ms  passes() ms  packing ms");
        for k in 0..=40 {
            let z = 4.5 + k as f64 * 0.5;
            // the scenes the ladder draws at z, timed alone
            let live: Vec<usize> = holon_draw::ladder::visible(&ladder.rungs, z).into_iter().map(|x| x.0).collect();
            let mut marks = 0;
            let t = Instant::now();
            for _ in 0..N {
                marks = 0;
                for &i in &live {
                    marks += ladder.scenes[i].tiles(z, NOW, 1.0).iter().map(|t| t.marks.len()).sum::<usize>();
                }
            }
            let tiles = t.elapsed().as_secs_f64() * 1e3 / N as f64;
            let t = Instant::now();
            for _ in 0..N {
                std::hint::black_box(ladder.passes(z, 0.8, 0.42, 1200.0, 800.0, 1.0, NOW));
            }
            let passes = t.elapsed().as_secs_f64() * 1e3 / N as f64;
            println!("{z:5.1}  {:5}  {marks:6}  {tiles:10.3}  {passes:11.3}  {:10.3}", live.len(), passes - tiles);
            worst = (worst.0.max(tiles), worst.1.max(passes));
        }
        println!("worst: tiles() {:.3} ms, passes() {:.3} ms", worst.0, worst.1);
        if !cfg!(debug_assertions) {
            assert!(worst.0 < 1.0, "a scene's tiles() took {:.3} ms", worst.0);
        }
    }

    /// Run with `cargo test --release -p holon-draw-ladder timing_of_the_simulations -- --ignored --nocapture`.
    #[test]
    #[ignore = "a timing, to be read in release"]
    fn timing_of_the_simulations_steps() {
        use crate::Ladder;
        use holon_draw::ladder::Band;
        use std::time::Instant;
        const N: u32 = 300;
        let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
        let mut ladder = Ladder::standard(band);
        println!("    z  advance ms  passes ms");
        let mut worst = 0.0f64;
        for z in [4.7, 6.2, 8.0, 10.0, 11.5, 13.0, 15.0, 17.0, 18.8, 19.6, 20.5, 21.5, 22.4, 23.0] {
            ladder.passes(z, 0.8, 0.42, 412.0, 915.0, 2.625, NOW); // starts what starts on first sight
            let t = Instant::now();
            for _ in 0..N {
                ladder.advance(1.0 / 60.0);
                std::hint::black_box(ladder.passes(z, 0.8, 0.42, 412.0, 915.0, 2.625, NOW));
            }
            let both = t.elapsed().as_secs_f64() * 1e3 / N as f64;
            let t = Instant::now();
            for _ in 0..N {
                std::hint::black_box(ladder.passes(z, 0.8, 0.42, 412.0, 915.0, 2.625, NOW));
            }
            let passes = t.elapsed().as_secs_f64() * 1e3 / N as f64;
            let adv = (both - passes).max(0.0);
            println!("{z:5.1}  {adv:10.3}  {passes:9.3}");
            worst = worst.max(adv);
        }
        println!("worst advance: {worst:.3} ms");
        if !cfg!(debug_assertions) {
            assert!(worst < 3.0, "a frame's simulation step took {worst:.3} ms");
        }
    }

    #[test]
    fn a_point_toward_the_eye_does_not_swell() {
        // the eye is where the core's camera puts it: check against the camera itself
        use holon_draw::ladder::{rung_camera, Rung};
        let r = Rung { name: "", z_lo: 0.0, z_hi: 30.0, unit: 18, status: Status::Illustration };
        for (w, h) in [(390.0, 844.0), (2560.0, 1440.0)] {
            let cam = rung_camera(&r, 17.0, [0.0; 3], 0.0, 0.0, std::f64::consts::FRAC_PI_4, w, h);
            // at yaw 0, pitch 0 the eye is on +x: a point there projects behind the view
            let e = eye_distance(px(17.0, 18));
            assert!(cam.project([e * 1.001, 0.0, 0.0]).is_none() && cam.project([e * 0.9, 0.0, 0.0]).is_some(), "{w}x{h}");
        }
        // apparent size toward the eye, against the size at the focus: shrink over (1 - x)
        let p = 0.1;
        for k in 0..=80 {
            let x = k as f64 / 100.0;
            let seen = depth([x * eye_distance(p), 0.0, 0.0], p) / (1.0 - x);
            assert!((1.0..=1.5).contains(&seen), "{x}: {seen}");
        }
        assert_eq!(depth([0.0; 3], p), 1.0);
        assert_eq!(depth([1e9, 0.0, 0.0], p), 0.25);
    }

    #[test]
    fn a_hosts_sun_takes_the_almanacs_place_on_the_earth() {
        // (the setting is per thread, and each test has its own)
        let mut s = EarthMoon::new();
        let lum = |m: &Instance| m.rgba[0] as f64 + m.rgba[1] as f64 + m.rgba[2] as f64;
        let noon_at = |s: &mut EarthMoon, z: f64| {
            let t = s.tiles(z, NOW, 1.0);
            let e = find(&t, EARTH_TILE);
            let b = e.marks.iter().filter(|m| m.size[0] > 0.1).max_by(|a, b| lum(a).total_cmp(&lum(b))).unwrap();
            unit(add(d3(b.pos), d3(b.aux)))
        };
        let (lat, lon) = subsolar(NOW);
        assert!(dot(noon_at(&mut s, 4.6), dir(lon, lat)) > 0.97);
        assert!(s.source().contains("where the simulated Sun is") && !s.source().contains("where the host draws"));
        // the twin's model sun on a simulated clock: say 10 degrees north over 100 degrees east
        set_host_sun(Some((10.0, 100.0)));
        assert!(dot(noon_at(&mut s, 4.6), dir(100.0, 10.0)) > 0.97, "{:?}", noon_at(&mut s, 4.6));
        assert!(dot(noon_at(&mut s, 4.6), dir(lon, lat)) < 0.9);
        assert!(s.source().contains("where the host draws") && !s.source().contains("where the simulated Sun is"));
        // by the top of the rung, in the ecliptic frame, the almanac's sun is back: the rung
        // above places the Earth by it
        let top = s.tiles(6.4, NOW, 1.0);
        set_host_sun(None);
        let plain = s.tiles(6.4, NOW, 1.0);
        assert!(top == plain);
        assert!(dot(noon_at(&mut s, 4.6), dir(lon, lat)) > 0.97);
    }

    #[test]
    fn a_fading_ball_is_drawn_as_one_layer() {
        for mut s in [Box::new(EarthMoon::new()) as Box<dyn Scene>, Box::new(SolarSystem::new())] {
            let z = s.span().1;
            let whole = s.tiles(z, NOW, 1.0);
            let fading = s.tiles(z, NOW, 0.5);
            assert!(whole.iter().all(|t| t.layer == 0 && t.id < DEPTH_ONLY));
            assert_eq!(fading.len(), 2 * whole.len());
            for t in &whole {
                // the depth-only twin: the same marks, invisible, on the layer beneath
                let (d, c) = (find(&fading, t.id + DEPTH_ONLY), find(&fading, t.id));
                assert_eq!((d.layer, c.layer), (0, 1));
                assert!(c.marks == t.marks && d.origin == t.origin && d.params == t.params);
                assert!(d.marks.iter().zip(&t.marks).all(|(a, b)| a.rgba[3] == 0 && (a.pos, a.aux, a.size) == (b.pos, b.aux, b.size)));
            }
        }
    }

    #[test]
    fn the_same_picture_every_time() {
        // two ladders of rungs, started and stepped alike, draw alike mark for mark
        let (mut a, mut b) = (outward(), outward());
        for (x, y) in a.iter_mut().zip(b.iter_mut()) {
            let z = 0.5 * (x.span().0 + x.span().1);
            let _ = (x.tiles(z, NOW, 1.0), y.tiles(z, NOW, 1.0));
            for _ in 0..90 {
                x.advance(1.0 / 60.0);
                y.advance(1.0 / 60.0);
                let _ = (x.tiles(z, NOW, 1.0), y.tiles(z, NOW, 1.0));
            }
            assert!(x.tiles(z, NOW, 1.0) == y.tiles(z, NOW, 1.0), "{}", x.name());
        }
    }

    /// The marks of a rung's tiles, as a number that changes when any mark moves.
    fn fingerprint(tiles: &[Tile]) -> u64 {
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        for t in tiles {
            for m in &t.marks {
                for v in m.pos.iter().chain(&m.aux) {
                    h = (h ^ v.to_bits() as u64).wrapping_mul(0x0100_0000_01b3);
                }
            }
            for v in t.origin {
                h = (h ^ v.to_bits()).wrapping_mul(0x0100_0000_01b3);
            }
        }
        h
    }

    #[test]
    fn every_rung_changes_what_it_draws_at_every_half_second_of_a_twenty_second_hold() {
        // a rung is stepped and drawn at a zoom it is shown at; the picture 0.5 s on is never
        // the one before, and no two of the forty are alike
        let zooms = [4.7, 6.2, 10.0, 13.0, 17.0, 19.6, 22.4];
        for (k, &z) in zooms.iter().enumerate() {
            for mut sc in outward() {
                let (lo, hi) = sc.span();
                if z < lo || z >= hi {
                    continue;
                }
                let _ = k;
                let mut seen = Vec::new();
                sc.tiles(z, NOW, 1.0);
                for half in 0..40 {
                    // five frames of a tenth of a second (the longest a frame may step by) make half a second
                    for _ in 0..5 {
                        sc.advance(0.1);
                        sc.tiles(z, NOW, 1.0);
                    }
                    seen.push(fingerprint(&sc.tiles(z, NOW, 1.0)));
                    assert!(half == 0 || seen[half] != seen[half - 1], "{} at z = {z}: still at {} s", sc.name(), 0.5 * (half + 1) as f64);
                }
                let mut sorted = seen.clone();
                sorted.sort_unstable();
                sorted.dedup();
                assert_eq!(sorted.len(), seen.len(), "{} at z = {z} repeats itself", sc.name());
            }
        }
    }

    #[test]
    fn a_rung_out_of_sight_stands_still_and_the_pair_that_share_one_step_it_once() {
        let mut v = outward();
        let (mut earth, mut solar_) = (v.remove(0), v.remove(0));
        earth.tiles(5.5, NOW, 1.0);
        solar_.tiles(5.5, NOW, 1.0);
        let before = earth.readouts(5.5, 800.0)[3].value;
        // both rungs advance every frame; the shared system is stepped once a frame, not twice
        for _ in 0..60 {
            earth.advance(1.0 / 60.0);
            solar_.advance(1.0 / 60.0);
            earth.tiles(5.5, NOW, 1.0);
        }
        let after = earth.readouts(5.5, 800.0)[3].value;
        let rate = earth.readouts(5.5, 800.0)[2].value;
        assert!((after - before - rate).abs() < 1e-6 * rate, "{} days passed against {rate} a second", after - before);
        // a frame in which nothing was drawn steps nothing
        earth.advance(1.0 / 60.0);
        earth.advance(1.0 / 60.0);
        let again = earth.readouts(5.5, 800.0)[3].value;
        assert!((again - after - rate / 60.0).abs() < 1e-6 * rate, "{}", again - after);
    }

}

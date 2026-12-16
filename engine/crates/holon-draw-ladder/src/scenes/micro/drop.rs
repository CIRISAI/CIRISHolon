//! A drop of water on the paving, then its surface: the specks afloat on it diffuse by
//! Brownian motion while it is on screen.
use super::*;
use ciris_sim_core::ambient::{brownian_step, fold, stokes_einstein, Stream};
use holon_draw::ladder::Status;

/// Micrometres.
pub const UNIT: i32 = -6;
/// The water's temperature (K) and viscosity (Pa s) at 20 degrees: what a speck swims in.
pub const KELVIN: f64 = 293.15;
pub const VISCOSITY: f64 = 1.002e-3;
/// The most one step of the dynamics may be (s); a longer frame is taken as this.
const MAX_STEP: f64 = 0.1;

pub struct Drop {
    tiles: Vec<Tile>,
    specks: Vec<Speck>,
    rng: Stream,
    /// Set by `tiles`, cleared by `advance`: the specks move only while they are on screen.
    seen: bool,
}

/// A speck afloat on the surface: a sphere of `radius` (µm) at (`x`, `y`) (µm), free to wander
/// in the ring of the surface between `lo` and `hi` µm from the point the zoom goes into.
struct Speck {
    x: f64,
    y: f64,
    radius: f64,
    lo: f64,
    hi: f64,
    colour: [u8; 4],
}

impl Speck {
    /// Its diffusion coefficient in a liquid of viscosity `eta` (Stokes and Einstein): µm² per second.
    fn diffusion(&self) -> f64 {
        stokes_einstein(KELVIN, VISCOSITY, self.radius * 1e-6) * 1e12
    }
    fn mark(&self) -> Instance {
        let rho = self.x.hypot(self.y);
        sphere([self.x as f32, self.y as f32, (-sag(rho) + 0.4 * self.radius) as f32], self.radius as f32, self.colour)
    }
}

/// How far the drop's surface lies below its top at a distance `rho` from the axis (µm).
fn sag(rho: f64) -> f64 {
    let r = DROP_RADIUS_M * 1e6;
    r - (r * r - rho * rho).max(0.0).sqrt()
}

impl Drop {
    /// The top of the drop when the view is 10^`zv` metres high: the radius (µm) and alpha of
    /// one flat disc on the tangent plane, or none. A sphere's mesh is flat-sided, so close
    /// to its top the surface is drawn as the plane it is there, out to the drop's own
    /// horizon from a view's height above it: sqrt(R x view). Wider views show the sphere.
    pub fn top(zv: f64) -> Option<(f32, f64)> {
        let view = 10f64.powf(zv + 6.0);
        let a = ramp(view.log10(), 150f64.log10(), 60f64.log10());
        (a > 0.0).then(|| ((DROP_RADIUS_M * 1e6 * view).sqrt().min(300.0) as f32, a))
    }

    /// The specks, in the order and places the rung has always had them.
    pub fn specks(&self) -> usize {
        self.specks.len()
    }
    /// Speck `i`'s distance from the axis, its ring and its radius (µm).
    pub fn speck(&self, i: usize) -> (f64, (f64, f64), f64) {
        let s = &self.specks[i];
        (s.x.hypot(s.y), (s.lo, s.hi), s.radius)
    }
    /// Speck `i`'s diffusion coefficient (µm² per second).
    pub fn diffusion(&self, i: usize) -> f64 {
        self.specks[i].diffusion()
    }
    /// Speck `i`'s position (µm).
    pub fn at(&self, i: usize) -> (f64, f64) {
        (self.specks[i].x, self.specks[i].y)
    }

    pub fn new() -> Drop {
        let mut r = Rng::new(0x64_726f_70);
        let rd = DROP_RADIUS_M * 1e6;
        let floor = -(DROP_APEX_M * 1e6) as f32;
        let mut base = vec![quad([0.0, 0.0, floor], 2.0e5, 2.0e5, SLAB)];
        for g in grit() {
            let c = if g[3] < 0.5 { shade(SLAB, 0.55 + g[3] as f32 * 0.6) } else { shade(SLAB, 0.7 + g[3] as f32 * 0.55) };
            base.push(disc([(g[0] * 1e6) as f32, (g[1] * 1e6) as f32, floor + 20.0], (g[2] * 1e6) as f32, c));
        }
        base.push(sphere([0.0, 0.0, -rd as f32], rd as f32, WATER));
        // Specks afloat on the surface, at every distance from 0.4 µm to 0.5 mm from the
        // point the zoom goes into, each about a twentieth of its distance across, so that there
        // is a thing of known size in view at every zoom: from a pollen grain to soot.
        let mut specks = Vec::new();
        let colours = [[196u8, 170, 96, 255], [88, 80, 70, 255], [150, 132, 110, 255], [60, 58, 56, 255], [176, 150, 120, 255]];
        let mut d = 0.4f64;
        while d < 500.0 {
            for _ in 0..3 {
                let rho = d * (1.0 + 0.6 * r.f() as f64);
                let a = r.f() as f64 * std::f64::consts::TAU;
                let size = (rho * (0.03 + 0.05 * r.f() as f64)).min(12.0);
                let c = colours[(r.u64() % colours.len() as u64) as usize];
                specks.push(Speck { x: rho * a.cos(), y: rho * a.sin(), radius: size, lo: d, hi: 1.6 * d, colour: c });
            }
            d *= 1.6;
        }
        // And finer still, from 3 nm out to where those begin, four to a ring, on a stream of
        // their own (so the specks above are where they always were): things of 1 to 60 nm, a
        // large molecule, a protein, a virus, a grain of soot. Liquid water is smooth from its
        // molecules up, so between the molecules' rung and the first speck above there would
        // otherwise be nothing in view to give the scale.
        let mut r = Rng::new(0x66_696e_6572);
        let mut d = 0.003f64;
        while d < 0.4 {
            for _ in 0..4 {
                let rho = d * (1.0 + 0.45 * r.f() as f64);
                let a = r.f() as f64 * std::f64::consts::TAU;
                let size = (rho * (0.03 + 0.05 * r.f() as f64)).max(0.0005 + 0.0005 * r.f() as f64);
                let c = colours[(r.u64() % colours.len() as u64) as usize];
                specks.push(Speck { x: rho * a.cos(), y: rho * a.sin(), radius: size, lo: d, hi: 1.45 * d, colour: c });
            }
            d *= 1.45;
        }
        Drop { tiles: vec![tile(1, 0, base)], specks, rng: Stream(0x62_726f_776e), seen: false }
    }

    /// Diffuse every speck for `dt` seconds: each coordinate takes a normal step of variance
    /// 2 D dt, and a speck that leaves its ring is reflected back into it.
    pub fn diffuse(&mut self, dt: f64) {
        for i in 0..self.specks.len() {
            let d = self.specks[i].diffusion();
            let step = brownian_step(d, dt, &mut self.rng);
            let s = &mut self.specks[i];
            let (x, y) = (s.x + step[0], s.y + step[1]);
            let rho = x.hypot(y).max(1e-12);
            let folded = fold(rho, s.lo, s.hi);
            (s.x, s.y) = (x * folded / rho, y * folded / rho);
        }
    }
}

impl Default for Drop {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Group molecules into moving parcels with mass, momentum and heat. Compare parcel
// fluxes with the molecular run before drawing a continuous drop.
impl Scene for Drop {
    fn name(&self) -> &'static str {
        "a drop of water"
    }
    fn unit(&self) -> i32 {
        UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::PhaseII
    }
    fn source(&self) -> &'static str {
        "The specks afloat on the drop (1 nm to 24 µm across, a large molecule to a pollen grain) are computed as you watch: each takes the random steps of Brownian motion, by the engine's ambient module (ciris-sim-core), with the diffusion coefficient Stokes and Einstein give for its size in water at 20 °C (kT over 6 pi, viscosity 1.002 mPa s, radius), kept in its own ring of the surface so that something of known size is always in view; those under about 0.3 µm cross their ring within a frame, and so flicker, and those over 5 µm move about a pixel in a second. Their sizes, rings and starting places are drawn from a seed. The rest is a picture at true size: a dew drop 2 mm across on the paving, whose surface is smooth at every scale down to the molecules, and the grit. A drop that size takes about an hour to dry in still air, so nothing about it moves in a few seconds."
    }
    fn span(&self) -> (f64, f64) {
        (-7.5 - VIEW_DECADES, -2.0 - VIEW_DECADES)
    }
    /// The live line: the specks, and where the one at the edge of the view is now.
    fn action_line(&self, z: f64, _width_px: f64) -> Option<String> {
        let edge = 10f64.powf(z + VIEW_DECADES + 6.0) / 3.0;
        let at = self.specks.iter().map(|s| s.x.hypot(s.y)).min_by(|a, b| (a / edge).ln().abs().total_cmp(&(b / edge).ln().abs()))?;
        Some(format!("{} specks jiggling in the water · one at the edge of the view is {at:.2} micrometres from the middle", self.specks.len()))
    }
    fn advance(&mut self, dt: f64) {
        if self.seen && dt.is_finite() && dt > 0.0 {
            self.diffuse(dt.min(MAX_STEP));
        }
        self.seen = false;
    }
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        self.seen = true;
        let mut out = self.tiles.clone();
        if let Some((radius, a)) = Self::top(z + VIEW_DECADES) {
            out.insert(1, faded(tile(2, 1, vec![disc([0.0; 3], radius, shade(WATER, 1.05))]), a));
        }
        out.push(tile(3, 2, self.specks.iter().map(Speck::mark).collect()));
        out
    }
}

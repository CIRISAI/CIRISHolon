//! The ground underfoot: a paving edge, a kerb, soil and grass, at true size, as far as the view shows.
//!
//! The paving and the lawn have no edge: each is a lattice of 40 cm squares (a slab; a square of
//! turf) that is drawn over all of the view ([`crate::view`]). Where a square is too fine for a
//! pixel the squares are GATHERED, four by four, into the square of the next level, drawn in the
//! mean shade of what it holds times a shade of its own; and so on up, level after level. A slab
//! is a slab at every zoom, and at every zoom there is a square a few pixels to a few tens of
//! pixels across under every part of the view.
//!
//! The grass moves: each blade is a damped spring (a cantilever of its own length, whose
//! frequency follows from its stiffness and mass), driven by the drag of a wind that is computed
//! at its place and time ([`Wind`]: a mean wind and gusts carried along on it).
use super::*;
use std::collections::HashMap;
use crate::view::{cell_hash, cells, levels, View};
use holon_draw::ladder::Status;

/// Centimetres.
pub const UNIT: i32 = -2;
/// A paving slab's side and the joint between two, in cm.
pub const SLAB_PITCH: f32 = 40.0;
pub const JOINT: f32 = 0.8;
/// Squares a side that gather into one square of the next level, and the coarsest level: 40 cm
/// times 4 to the 13th is 27,000 km, wider than any view the rung has.
pub const GATHER: f64 = 4.0;
pub const TOP_LEVEL: u32 = 13;
/// The paving ends this far (cm) from the point the zoom goes into; the lawn begins this far.
const EDGE: f32 = 14.0;
const LAWN_FROM: f32 = EDGE + 28.0;
/// The mean shade of paving against one slab's: the slabs' own shades (0.93 to 1.05) and 4% of dark joint.
const PAVING_MEAN: f32 = 0.97;
const JOINT_DARK: [u8; 4] = [72, 70, 66, 255];
const LAWN: [u8; 4] = [62, 96, 46, 255];
const SOIL: [u8; 4] = [78, 60, 42, 255];
const SEED_PAVING: u64 = 0x7061_7669_6e67;
const SEED_LAWN: u64 = 0x6c61_776e;
const SEED_KERB: u64 = 0x6b65_7262;
/// The most squares of paving, and of lawn, drawn in one frame.
const BUDGET: usize = 20_000;

pub struct Ground {
    /// Grit on the slab, and the drop.
    fine: Tile,
    /// The last frame's zoom, view and tiles: the paving, the soil and the lawn's squares do not
    /// move, so a view that has not moved is handed the same tiles again, and the grass is
    /// added to them.
    last: Option<(f64, View, Vec<Tile>, Vec<Turf>)>,
    /// The blades in each square of turf in view: their springs' states.
    grass: HashMap<(u8, i64, i64), Patch>,
    wind: Wind,
    /// Seconds the grass has been watched (the wind's clock).
    time: f64,
    /// Set by `tiles_in`, cleared by `advance`: the grass moves only while it is on screen.
    seen: bool,
}

/// A 40 cm square of lawn (kind 0) or of the strip of soil (kind 1) whose grass is drawn: the
/// middle of its grass, and how far it has faded in.
#[derive(Clone, Copy)]
struct Turf {
    kind: u8,
    i: i64,
    j: i64,
    x: f32,
    y: f32,
    fade: f64,
}

/// One blade: where it is rooted, how tall, how it leans unloaded, its shade, its spring's
/// natural frequency (rad/s) and how far the drag of a 1 m/s wind bends its tip (cm).
#[derive(Clone, Copy)]
struct Blade {
    x: f32,
    y: f32,
    h: f32,
    lean: [f32; 2],
    shade: f32,
    omega: f32,
    gain: f32,
}

/// The blades of one square: each one's tip displacement and velocity (cm, cm/s, along x and y).
struct Patch {
    centre: [f64; 2],
    blades: Vec<Blade>,
    state: Vec<[f32; 4]>,
    touched: bool,
    idle: u8,
}

// A grass blade as a cantilever: a leaf 3 mm wide and a quarter of a millimetre thick, of
// Young's modulus 0.3 GPa and density 800 kg/m^3, in air of density 1.2 kg/m^3 whose drag
// coefficient on it is 1.2, damped at 0.15 of critical.
const BLADE_W: f64 = 3.0e-3;
const BLADE_T: f64 = 2.5e-4;
const BLADE_E: f64 = 3.0e8;
const BLADE_RHO: f64 = 800.0;
const AIR_RHO: f64 = 1.2;
const DRAG_CD: f64 = 1.2;
const DAMPING: f32 = 0.15;
/// The spring is stepped at this rate (per second), at most `MAX_SUBSTEPS` to a frame.
const SUBSTEP: f64 = 1.0 / 240.0;
const MAX_SUBSTEPS: usize = 12;

/// The wind at the blades: a mean wind of 1.5 m/s at 20 degrees to the lawn's x axis, and
/// gusts: eight plane waves from 0.8 m to 33 m long, in the power law of turbulence (amplitude
/// as wavelength to the one third), turning 35 degrees either side of the mean's direction, with a
/// turbulence intensity of 45%, and carried along by the mean wind (Taylor's frozen turbulence).
pub struct Wind {
    mean: [f64; 2],
    modes: Vec<([f64; 2], f64, f64)>,
}

impl Wind {
    pub fn new() -> Wind {
        let mean_speed = 1.5;
        let theta = 20f64.to_radians();
        let mean = [mean_speed * theta.cos(), mean_speed * theta.sin()];
        let mut r = Rng::new(0x77_696e_64);
        let waves: Vec<f64> = (0..8).map(|k| 0.8 * 1.7f64.powi(k)).collect();
        let norm: f64 = waves.iter().map(|l| l.powf(2.0 / 3.0)).sum::<f64>();
        let sigma = 0.45 * mean_speed;
        let modes = waves
            .iter()
            .map(|&l| {
                let a = theta + 35f64.to_radians() * r.s() as f64;
                let k = std::f64::consts::TAU / l;
                // amplitude: variance sigma^2 shared over the modes as l^(2/3), half of it each in cos^2
                let amp = sigma * (2.0 * l.powf(2.0 / 3.0) / norm).sqrt();
                ([k * a.cos(), k * a.sin()], amp, r.f() as f64 * std::f64::consts::TAU)
            })
            .collect();
        Wind { mean, modes }
    }
    /// The wind (m/s) at (`x`, `y`) cm at time `t` seconds: the gusts are the same at the point
    /// `mean * t` upwind of it at time 0.
    pub fn at(&self, x: f64, y: f64, t: f64) -> [f64; 2] {
        let (xm, ym) = (0.01 * x - self.mean[0] * t, 0.01 * y - self.mean[1] * t);
        let mut u = self.mean;
        for (k, amp, phase) in &self.modes {
            let ph = k[0] * xm + k[1] * ym + phase;
            // along the mean, and across it a little out of step
            let (c, s) = (amp * ph.cos(), 0.5 * amp * (ph + 1.7).cos());
            let n = (self.mean[0].hypot(self.mean[1])).max(1e-9);
            u[0] += (c * self.mean[0] - s * self.mean[1]) / n;
            u[1] += (c * self.mean[1] + s * self.mean[0]) / n;
        }
        u
    }
}

impl Default for Wind {
    fn default() -> Self {
        Self::new()
    }
}

impl Blade {
    /// Where drag at wind `u` (m/s) would hold the tip at rest: a cantilever under a uniform
    /// load q = rho_air Cd w u|u| / 2 deflects L^4 q / (8 E I) at its tip, with I = w t^3 / 12;
    /// stiffening where it bends far.
    fn target(&self, u: [f64; 2]) -> [f32; 2] {
        let speed = u[0].hypot(u[1]);
        let g = self.gain as f64 * speed;
        let (dx, dy) = (g * u[0], g * u[1]);
        let d = dx.hypot(dy).max(1e-12);
        let cap = 0.8 * self.h as f64;
        let k = cap * (d / cap).tanh() / d;
        [(dx * k) as f32, (dy * k) as f32]
    }
}

/// The natural frequency (Hz) of a blade `h` cm tall: the first mode of a cantilever,
/// omega = 3.516 / L^2 sqrt(E I / (rho A)) = 3.516 t / L^2 sqrt(E / 12 rho).
pub fn blade_hz(h: f64) -> f64 {
    let l = h * 0.01;
    3.516 * BLADE_T / (l * l) * (BLADE_E / (12.0 * BLADE_RHO)).sqrt() / std::f64::consts::TAU
}

/// One step `h` seconds of a blade's tip, `s` its displacement and velocity (cm, cm/s; x, y):
/// x'' = -2 zeta omega x' - omega^2 (x - target), semi-implicit Euler.
pub fn spring(omega: f32, s: &mut [f32; 4], target: [f32; 2], h: f32) {
    let w2 = omega * omega;
    for c in 0..2 {
        let a = -2.0 * DAMPING * omega * s[2 + c] - w2 * (s[c] - target[c]);
        s[2 + c] += a * h;
        s[c] += s[2 + c] * h;
    }
}

/// The blades of one square of turf, from its seed: `n` blades rooted about (`cx`, `cy`)
/// (the lawn) or in the strip of soil (`kind` 1), 4 to 10 cm tall, leaning.
fn blades(kind: u8, i: i64, j: i64, cx: f32, cy: f32, n: usize) -> Vec<Blade> {
    let mut r = Rng::new(mix(0x626c_6164_6573 ^ mix(i as u64) ^ (j as u64).rotate_left(21) ^ ((kind as u64) << 60)));
    (0..n)
        .map(|_| {
            let (x, y) = if kind == 0 { (cx + r.range(-20.0, 20.0), cy + r.range(-20.0, 20.0)) } else { (EDGE + r.range(14.0, 30.0), cy + r.range(-20.0, 20.0)) };
            let h = r.range(4.0, 10.0);
            let lean = [r.s() * 0.35 * h, r.s() * 0.35 * h];
            let shade = r.range(0.75, 1.3);
            let l = h as f64 * 0.01;
            let omega = blade_hz(h as f64) * std::f64::consts::TAU;
            let i2 = BLADE_W * BLADE_T.powi(3) / 12.0;
            // cm of tip displacement per (m/s)^2 of wind
            let gain = 100.0 * (0.5 * AIR_RHO * DRAG_CD * BLADE_W) * l.powi(4) / (8.0 * BLADE_E * i2);
            Blade { x, y, h, lean, shade, omega: omega as f32, gain: gain as f32 }
        })
        .collect()
}

/// One blade of grass: two lines, its root, middle and tip, the tip at `d` cm from where the
/// wind is not moving it.
fn draw_blade(out: &mut Vec<Instance>, b: &Blade, d: [f32; 4], z0: f32, fade: f64) {
    let dm = d[0].hypot(d[1]);
    let tilt = (dm / b.h).min(0.9);
    let base = [b.x, b.y, z0 - 1.2];
    let (m, h) = (0.3125 * dm, 0.6 * b.h);
    let mid = [b.x + 0.35 * b.lean[0] + 0.3125 * d[0], b.y + 0.35 * b.lean[1] + 0.3125 * d[1], z0 - 1.2 + h * (1.0 - (m / h).min(0.9).powi(2)).sqrt()];
    let tip = [b.x + b.lean[0] + d[0], b.y + b.lean[1] + d[1], z0 - 1.2 + b.h * (1.0 - tilt * tilt).sqrt()];
    let c = alpha(shade([74, 128, 52, 255], b.shade), fade);
    out.push(line(base, mid, 0.36, shade(c, 0.85)));
    out.push(line(mid, tip, 0.2, c));
}

/// The paving's top, cm: the drop stands on it and the drop's top is the origin.
fn paving_top() -> f32 {
    -(DROP_APEX_M * 100.0) as f32
}

/// A square's shade: its own level's (between `own`'s two), times that of every coarser square
/// it lies in (between `coarser`'s two). The same square has the same shade at every zoom.
fn tone(seed: u64, level: u32, i: i64, j: i64, own: (f32, f32), coarser: (f32, f32)) -> f32 {
    let mut k = own.0 + (own.1 - own.0) * cell_hash(seed, level, i, j) as f32;
    let (mut i, mut j) = (i, j);
    for m in level + 1..=TOP_LEVEL {
        i = i.div_euclid(GATHER as i64);
        j = j.div_euclid(GATHER as i64);
        k *= coarser.0 + (coarser.1 - coarser.0) * cell_hash(seed, m, i, j) as f32;
    }
    k
}

impl Ground {
    pub fn new() -> Ground {
        let z0 = paving_top();
        // grit on the slab, and the drop
        let mut fine = Vec::new();
        for g in grit() {
            let c = if g[3] < 0.5 { shade(SLAB, 0.55 + g[3] as f32 * 0.6) } else { shade(SLAB, 0.7 + g[3] as f32 * 0.55) };
            fine.push(disc([(g[0] * 100.0) as f32, (g[1] * 100.0) as f32, z0 + 0.002], (g[2] * 100.0) as f32, c));
        }
        let rd = (DROP_RADIUS_M * 100.0) as f32;
        fine.push(sphere([0.0, 0.0, -rd], rd, WATER));
        Ground { fine: tile(3, 2, fine), last: None, grass: HashMap::new(), wind: Wind::new(), time: 0.0, seen: false }
    }
}

impl Default for Ground {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Ground {
    fn name(&self) -> &'static str {
        "the ground underfoot"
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
        "The grass is computed as you watch: each blade is a damped spring, a cantilever of 0.3 GPa leaf 3 mm wide and a quarter of a millimetre thick, 4 to 10 cm tall, with the natural frequency its length gives (3.516 t over L squared times the root of E over 12 rho: 2 to 15 Hz), driven by the drag of a wind computed at its place and time (a mean of 1.5 m/s at the blades, and gusts in the power law of turbulence from 0.8 to 33 m, carried along on it). Each blade's tip is stepped at 240 steps a second. The rest is a picture at true size, of no particular place: 40 cm paving slabs with 8 mm joints, a 10 cm kerb, soil crumbs of 1 to 7 mm, grit, and a dew drop 2 mm across on the slab. The paving and the lawn go on as far as the view shows: where a 40 cm square is too fine for a pixel the squares are gathered four by four into larger ones, each drawn in the mean shade of what it holds. Their positions and shades, and the blades' places, heights and shades, are drawn from a seed."
    }
    fn span(&self) -> (f64, f64) {
        (-2.0 - VIEW_DECADES, 2.0 - VIEW_DECADES)
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        self.tiles_in(z, clock, alpha, &View::standard(z, UNIT))
    }
    fn advance(&mut self, dt: f64) {
        if self.seen && dt.is_finite() && dt > 0.0 {
            self.step(dt.min(SUBSTEP * MAX_SUBSTEPS as f64));
        }
        self.seen = false;
    }
    fn tiles_in(&mut self, z: f64, _clock: f64, _alpha: f64, view: &View) -> Vec<Tile> {
        self.seen = true;
        if !self.last.as_ref().is_some_and(|l| l.0 == z && l.1 == *view) {
            let (out, turf) = self.build(z, view);
            self.last = Some((z, *view, out, turf));
        }
        let (_, _, tiles, turf) = self.last.as_ref().unwrap();
        let mut out = tiles.clone();
        // the grass, in the springs' present states
        let mut grass: Vec<Instance> = Vec::new();
        let z0 = paving_top();
        for t in turf {
            let key = (t.kind, t.i, t.j);
            let wind = &self.wind;
            let time = self.time;
            let patch = self.grass.entry(key).or_insert_with(|| {
                let b = blades(t.kind, t.i, t.j, t.x, t.y, if t.kind == 0 { 30 } else { 8 });
                let u = wind.at(t.x as f64, t.y as f64, time);
                let state = b.iter().map(|b| {
                    let d = b.target(u);
                    [d[0], d[1], 0.0, 0.0]
                });
                let state = state.collect();
                Patch { centre: [t.x as f64, t.y as f64], blades: b, state, touched: false, idle: 0 }
            });
            patch.touched = true;
            for (b, d) in patch.blades.iter().zip(&patch.state) {
                draw_blade(&mut grass, b, *d, z0, t.fade);
            }
        }
        if !grass.is_empty() {
            out.push(faded(tile(4, 1, grass), ramp(z + VIEW_DECADES, 1.5, 1.2)));
        }
        out
    }
}

impl Ground {
    /// Step every spring in view by `dt` seconds: the tip's displacement x from rest obeys
    /// x'' = -2 zeta omega x' - omega^2 (x - target(wind)), the wind that of the blade's square.
    pub fn step(&mut self, dt: f64) {
        let n = ((dt / SUBSTEP).ceil() as usize).clamp(1, MAX_SUBSTEPS);
        let h = (dt / n as f64) as f32;
        for _ in 0..n {
            self.time += h as f64;
            for patch in self.grass.values_mut().filter(|p| p.touched) {
                let u = self.wind.at(patch.centre[0], patch.centre[1], self.time);
                for (b, s) in patch.blades.iter().zip(patch.state.iter_mut()) {
                    spring(b.omega, s, b.target(u), h);
                }
            }
        }
        // squares not in view for two steps are forgotten
        for p in self.grass.values_mut() {
            p.idle = if p.touched { 0 } else { p.idle.saturating_add(1) };
            p.touched = false;
        }
        self.grass.retain(|_, p| p.idle < 2);
    }
    /// The state of the blades in a square: tip displacements (cm), for the tests.
    pub fn patch(&self, kind: u8, i: i64, j: i64) -> Option<&[[f32; 4]]> {
        self.grass.get(&(kind, i, j)).map(|p| &p.state[..])
    }
}

impl Ground {
    /// The ground as `view` sees it at `z`.
    fn build(&self, z: f64, view: &View) -> (Vec<Tile>, Vec<Turf>) {
        let zv = z + VIEW_DECADES; // the view's height, as the rest of this function has it
        let z0 = paving_top();
        let px = view.px;
        // each surface's sheet reaches fifteen thousand pixels from the paving's edge, past what any window shows of it
        let far = (1.5e4 * px).max(1.0e5) as f32;
        let mut ground: Vec<Instance> = Vec::new();

        // THE PAVING, x below EDGE. The finest level drawn has its top at the paving's own height;
        // each coarser one lies under it, a step lower (over half a pixel, so the depth buffer
        // tells them apart, and below the dark that shows in the joints).
        let step = (0.6 * px).max(1.5);
        let (paving, _) = levels(view, z0 as f64, [EDGE as f64, -15.0], SLAB_PITCH as f64, GATHER, TOP_LEVEL, view.eye_px(5.0), 24.0, BUDGET, &|_, i, _| i < 0);
        for (rank, l) in paving.iter().enumerate() {
            let top = z0 - (rank as f64 * step) as f32;
            let a = l.a as f32;
            for c in &l.cells {
                let at = [c.x as f32, c.y as f32];
                if l.level == 0 {
                    // the slab the drop stands on is the drop rung's slab, in its exact shade
                    let k = if c.i == -1 && c.j == 0 { 1.0 } else { tone(SEED_PAVING, 0, c.i, c.j, (0.93, 1.05), (0.975, 1.025)) };
                    ground.push(block([at[0], at[1], top - 4.0], [SLAB_PITCH - JOINT, SLAB_PITCH - JOINT, 4.0], shade(SLAB, k)));
                    // the joint, once it is a third of a pixel wide: the dark under the slab's edges
                    if JOINT as f64 * c.short / SLAB_PITCH as f64 >= 0.3 {
                        ground.push(quad([at[0], at[1], top - 1.0], SLAB_PITCH, SLAB_PITCH, JOINT_DARK));
                    }
                } else {
                    let k = PAVING_MEAN * tone(SEED_PAVING, l.level, c.i, c.j, (0.96, 1.04), (0.975, 1.025));
                    ground.push(block([at[0], at[1], top - 4.0], [a, a, 4.0], shade(SLAB, k)));
                }
            }
        }
        let under = z0 - (paving.len() as f64 * step) as f32;
        ground.push(block([EDGE - 0.5 * far, 0.0, under - 4.0], [far, 2.0 * far, 4.0], shade(SLAB, PAVING_MEAN)));

        // THE KERB: one long stone, and a metre at a time where a metre shows
        ground.push(block([EDGE + 5.0, 0.0, z0 - 12.0], [10.0, 2.0 * far, 13.8], [168, 164, 156, 255]));
        if let Some(stones) = cells(view, z0 as f64, [EDGE as f64, 0.0], 100.0, view.eye_px(8.0), 24.0, 2_000, &|i, _| i == 0) {
            for c in &stones.cells {
                ground.push(block([EDGE + 5.0, c.y as f32, z0 - 12.0], [10.0, 99.2, 14.0], shade([178, 174, 166, 255], 0.95 + 0.08 * cell_hash(SEED_KERB, 0, 0, c.j) as f32)));
            }
        }

        // THE SOIL, a strip, and THE LAWN beyond it: turf in the same squares, gathered the same way
        ground.push(quad([EDGE + 19.0, 0.0, z0 - 1.6], 18.0, 2.0 * far, SOIL));
        let lstep = (0.6 * px).max(0.05);
        let (lawn, _) = levels(view, (z0 - 0.8) as f64, [LAWN_FROM as f64, -15.0], SLAB_PITCH as f64, GATHER, TOP_LEVEL, view.eye_px(5.0), 24.0, BUDGET, &|_, i, _| i >= 0);
        for (rank, l) in lawn.iter().enumerate() {
            let at_z = z0 - 0.8 - (rank as f64 * lstep) as f32;
            let a = l.a as f32;
            for c in &l.cells {
                ground.push(quad([c.x as f32, c.y as f32, at_z], a, a, shade(LAWN, tone(SEED_LAWN, l.level, c.i, c.j, (0.92, 1.08), (0.97, 1.03)))));
            }
        }
        let lawn_under = z0 - 0.8 - (lawn.len() as f64 * lstep) as f32;
        ground.push(quad([LAWN_FROM + 0.5 * far, 0.0, lawn_under], far, 2.0 * far, LAWN));
        let mut out = vec![tile(1, 0, ground)];

        // SOIL CRUMBS AND GRASS BLADES. A blade is a third of a centimetre wide and a crumb seven
        // millimetres at most: they are built in the 40 cm squares that are some 80 of the eye's
        // pixels across, and fade in over the half beyond that.
        let near = ramp(zv, 1.5, 1.2);
        let mut turfs: Vec<Turf> = Vec::new();
        if near > 0.0 {
            let min = view.eye_px(80.0);
            let mut small: Vec<Instance> = Vec::new();
            if let Some(turf) = cells(view, (z0 - 0.8) as f64, [LAWN_FROM as f64, -15.0], SLAB_PITCH as f64, min, 24.0, 400, &|i, _| i >= 0) {
                for c in &turf.cells {
                    turfs.push(Turf { kind: 0, i: c.i, j: c.j, x: c.x as f32, y: c.y as f32, fade: ramp(c.short, min, 1.5 * min) });
                }
            }
            // the strip of soil: crumbs, and grass thin among them
            if let Some(strip) = cells(view, (z0 - 1.6) as f64, [(EDGE + 10.0) as f64, -15.0], SLAB_PITCH as f64, min, 24.0, 200, &|i, _| i == 0) {
                for c in &strip.cells {
                    let mut r = Rng::new(mix(0x6372_756d_6273 ^ (c.j as u64).rotate_left(17)));
                    let fade = ramp(c.short, min, 1.5 * min);
                    for _ in 0..23 {
                        let s = r.range(0.12, 0.7);
                        let k = r.range(0.75, 1.25);
                        small.push(sphere([EDGE + 10.0 + r.range(0.5, 19.0), c.y as f32 + r.range(-20.0, 20.0), z0 - 1.6 + 0.5 * s], s, alpha(shade([92, 70, 48, 255], k), fade)));
                    }
                    turfs.push(Turf { kind: 1, i: c.i, j: c.j, x: EDGE + 22.0, y: c.y as f32, fade });
                }
            }
            if !small.is_empty() {
                out.push(faded(tile(2, 1, small), near));
            }
        }
        // grit under a metre
        let fine = ramp(zv, 0.3, 0.0);
        if fine > 0.0 {
            out.push(faded(self.fine.clone(), fine));
        }
        (out, turfs)
    }
}

//! Scenes 10 and 11: the horizon, and the two ends.
//!
//! # Scene 10
//!
//! ONE SPHERE whose surface fills. The sphere is the final horizon's size, `N` cells
//! (`frame::final_horizon_cells`); its surface is cut into [`PATCHES`] patches of equal area, the
//! Record's capacity (`frame::record_capacity`); the LIT patches are the share written,
//! `(n / N)^2` (`frame::record_written_fraction`), which is also dark energy's share of the
//! density (`frame::dark_energy_fraction`). They fill from the north pole, so the lit part is a
//! cap that grows. Inside it a glow sphere is the horizon now, radius `n / N` of the final one,
//! its area the same share. The one control is time, from the start to far ahead, and the
//! curve under it is the flat matter-plus-constant solution `frame::horizon_fraction_at`
//! (radiation neglected). The horizon here is the Hubble radius (`1.37e26 m` now), not the
//! `4.4e26 m` edge of the observable universe the cosmic web rung draws.
//!
//! # Scene 11
//!
//! The smallest and the biggest, side by side: a line whose length is the logarithm of the count of
//! cells, from one cell to the final horizon `N`, with a tick at every factor of ten and marks at
//! one cell, the horizon now and the final horizon. The caption carries the walk's link between the two ends, measured in the engine (`frame::joining_constant`, `final_horizon_from_epoch`); the drawing is only the line.
//!
//! # The look
//!
//! A DIAGRAM: glow patches, flat bars. It cannot be photographed.
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::{CoordinationPhase, Scene};
use holon_closure::frame::{self, Universe, PLANCK_LENGTH_M};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, MATERIAL_GLOW};

/// The walk's frame count per Hubble time at the origin of matter, READ from the record
/// (`conformance/omega/FRAME_JOIN1_RESULTS.md`, the table row "primary, tan beta 50" (line 15) and
/// line 7: n* = 1.686e4, N_pred = 1.979e61), at the run's printed precision
/// (`FRAME_JOIN1_RUN.txt` line 11: n* = 1.68561e4, N_pred = 1.97881e61): the engine's measured
/// result, banked, not computed here.
pub const WALK_N_STAR: f64 = 1.68561e4;
/// The relativistic degrees of freedom the walk staked and ran with: supersymmetric content,
/// `g*` 228.75, joining constant 3.336e65 (`FRAME_JOIN1_RESULTS.md` line 11; `FRAME_JOIN1_STAKE.md`),
/// and the electroweak scale, GeV.
pub const WALK_G_STAR: f64 = 228.75;
pub const ELECTROWEAK_V_GEV: f64 = 174.0;

/// The registry's inputs (`conformance/omega/FRAME_SUMMARY.txt`).
pub const H0_KM_S_MPC: f64 = 67.4;
pub const OMEGA_LAMBDA: f64 = 0.685;
/// How many equal patches the final horizon's surface is cut into.
pub const PATCHES: usize = 1600;
/// A lit patch, a patch not yet written, the horizon now, and the three bars of scene 11.
pub const LIT_TAG: u32 = 0x5300_0001;
pub const DARK_TAG: u32 = 0x5300_0002;
pub const INNER_TAG: u32 = 0x5300_0003;
pub const LINE_TAG: u32 = 0x5300_0004;
pub const MARK_NOW_TAG: u32 = 0x5300_0005;
pub const MARK_END_TAG: u32 = 0x5300_0006;
/// log10 of the scene's unit in metres: `1e26 m`.
pub const HORIZON_UNIT: i32 = 26;
/// Where the cosmic web hands over to the horizon.
pub const HORIZON_BOTTOM: f64 = 23.3;
/// Above this zoom the scene tells the two ends (scene 11); below it, the horizon (scene 10).
pub const SPLIT_Z: f64 = 24.15;
/// Drawn length of a decade of the two ends' logarithms, in the scene's unit.
const DECADE: f64 = 0.22;

const AMBER: [u8; 4] = [212, 154, 54, 255];
const DARK: [u8; 4] = [38, 66, 58, 255];
const PAPER: [u8; 4] = [237, 233, 223, 255];
const GREEN: [u8; 4] = [112, 166, 142, 255];

/// Scenes 10 and 11.
pub struct Horizon {
    u: Universe,
    /// The final horizon, cells, as `frame::final_horizon_cells` makes it.
    n_final: f64,
    /// Now, and the far end of the slider, in frames.
    now: f64,
    far: f64,
    /// The time shown, frames, and the horizon's share of its final size, `n / N`, integrated
    /// forward each frame from `df/dt = (3 / 2N)(1 - f^2)`, the flat matter-plus-constant
    /// solution that `frame::horizon_fraction_at` states in closed form.
    t: f64,
    f: f64,
    /// Which story scene (11 or 12) the clock was last started for, whether the scene was drawn
    /// since the last `advance`, and whether a frame went by with it off screen.
    mode: u8,
    shown: bool,
    away: bool,
    /// Wall seconds not yet stepped.
    owed: f64,
}

/// The fixed step of the integration, wall seconds, and the most steps one drawn frame takes.
const STEP_S: f64 = 1.0 / 60.0;
const MAX_STEPS: usize = 16;
/// Scene 11 runs from the start to the far end in this many seconds, linearly in time.
const RUN_11_S: f64 = 16.0;
/// Scene 12 starts one frame after the start and runs on a time-lapse: the clock gains a factor
/// `GAIN_12` per second until the rate is the far end in `RUN_12_LIN_S` seconds, then linearly.
const GAIN_12: f64 = 25.0;
const RUN_12_LIN_S: f64 = 5.0;
const GHOST_TAG: u32 = 0x5300_0008;
const MARK_LIVE_TAG: u32 = 0x5300_0007;

impl Default for Horizon {
    fn default() -> Self {
        Self::new()
    }
}

impl Horizon {
    pub fn new() -> Horizon {
        let u = Universe::new(H0_KM_S_MPC, OMEGA_LAMBDA).expect("the registry's inputs are in domain");
        let n = frame::horizon_cells(H0_KM_S_MPC).expect("in domain");
        let n_final = frame::final_horizon_cells(n, OMEGA_LAMBDA).expect("in domain");
        let now = frame::age_frames(u.n(), n_final).expect("now is before the end");
        let far = now + u.frames_until(0.999).expect("0.999 of N is ahead");
        Horizon { u, n_final, now, far, t: now, f: (1.5 * now / n_final).tanh(), mode: 11, shown: false, away: false, owed: 0.0 }
    }

    /// The final horizon's radius in metres: `N` cells.
    pub fn final_radius_m(&self) -> f64 {
        self.n_final * PLANCK_LENGTH_M
    }

    /// The horizon now, cells, from the time shown.
    fn n_at(&self) -> f64 {
        self.n_final * self.f
    }

    /// The clock's rate, frames per wall second, at time `t` for the scene shown.
    fn rate(&self, t: f64) -> f64 {
        if self.mode == 12 {
            (GAIN_12 * (t + 1.0)).min(self.far / RUN_12_LIN_S)
        } else {
            self.far / RUN_11_S
        }
    }

    /// Start the clock for story scene `m`: 11 from the start, 12 one frame after it.
    fn restart(&mut self, m: u8) {
        self.mode = m;
        self.owed = 0.0;
        self.t = if m == 12 { 1.0 } else { 0.0 };
        self.f = (1.5 * self.t / self.n_final).tanh();
    }

    /// How many patches are lit: the share written, `(n / N)^2`, of [`PATCHES`], rounded.
    fn lit_count(&self) -> usize {
        let share = frame::record_written_fraction(self.n_at(), self.n_final).unwrap_or(0.0);
        ((share * PATCHES as f64).round() as usize).min(PATCHES)
    }

    /// The line scene 11 draws, in decades of cells: from one cell (0), to the horizon now, to the
    /// final horizon. Each is the base-ten logarithm of a count from `frame`.
    pub fn ends_in_decades() -> (f64, f64, f64) {
        let h = Horizon::new();
        (frame::cells(PLANCK_LENGTH_M).expect("one cell").log10(), h.u.n().log10(), h.n_final.log10())
    }
}

impl Scene for Horizon {
    fn name(&self) -> &'static str {
        "the horizon"
    }
    fn unit(&self) -> i32 {
        HORIZON_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn phase(&self) -> CoordinationPhase {
        CoordinationPhase::Wager
    }
    fn source(&self) -> &'static str {
        "The edge of what can ever be seen, drawn from the frame's own arithmetic (holon-closure, frame.rs): the Hubble horizon is n cells across now and approaches N = 1.026e61 cells, from H0 = 67.4 km/s/Mpc and a dark-energy share of 0.685 taken as the registry's inputs (conformance/omega/FRAME_SUMMARY.txt). The sphere is the final horizon's size; its surface, cut into equal patches, stands for the horizon's entropy, the Record's capacity in nats (a quarter of its area in cell areas), and the lit patches are the share of it written, (n over N) squared, which is also dark energy's share of the density The curve is the flat matter-plus-constant solution with radiation neglected: Friedmann's, with the horizon-entropy reading of Gibbons and Hawking. Reading the lit share as the Record written is the project's. This repository does not test the cosmology; its cosmological rung is a wager (TIERS.md section 4)."
    }
    fn span(&self) -> (f64, f64) {
        (HORIZON_BOTTOM, holon_draw::ladder::Z_MAX)
    }
    fn story(&self) -> &'static [u8] {
        &[11, 12]
    }
    fn story_at(&self, z: f64) -> Option<u8> {
        Some(if z >= SPLIT_Z { 12 } else { 11 })
    }
    fn chips(&self, z: f64) -> Vec<Chip> {
        story::scene(if z >= SPLIT_Z { 12 } else { 11 }).chips.to_vec()
    }
    fn control(&self) -> Option<Control> {
        Some(Control {
            label: story::scene(11).control.unwrap_or(""),
            lo: 0.0,
            hi: self.far,
            value: self.t,
            log: false,
            stops: vec![("the start", 0.0), ("now", self.now), ("far ahead", self.far)],
            button: false,
        })
    }
    fn set_control(&mut self, v: f64) {
        if v.is_finite() {
            self.t = v.clamp(0.0, self.far);
            self.f = (1.5 * self.t / self.n_final).tanh();
        }
    }
    fn advance(&mut self, dt: f64) {
        if !self.shown {
            self.away = true;
            return;
        }
        if !dt.is_finite() {
            return;
        }
        self.shown = false;
        self.owed = (self.owed + dt.clamp(0.0, 0.25)).min(STEP_S * MAX_STEPS as f64);
        while self.owed >= STEP_S && self.t < self.far {
            let h = (self.rate(self.t) * STEP_S).min(self.far - self.t);
            self.f = frame::horizon_fraction_step(self.f, h, self.n_final).unwrap_or(self.f);
            self.t += h;
            self.owed -= STEP_S;
        }
        self.owed = self.owed.min(STEP_S);
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        let (n, nf) = (self.n_at(), self.n_final);
        let ok = |x: Result<f64, frame::FrameRefusal>| x.unwrap_or(f64::NAN);
        if z >= SPLIT_Z {
            r.push(Readout { label: "the smallest: one cell across", value: ok(frame::cells(PLANCK_LENGTH_M)), unit: "cells", engine_fn: "frame::cells" });
            r.push(Readout { label: "the horizon now, n", value: self.u.n(), unit: "cells", engine_fn: "frame::horizon_cells" });
            r.push(Readout { label: "the biggest, measured: the final horizon, N", value: nf, unit: "cells", engine_fn: "frame::final_horizon_cells" });
            r.push(Readout { label: "the joining constant, N times n-star", value: ok(frame::joining_constant(WALK_G_STAR, ELECTROWEAK_V_GEV)), unit: "", engine_fn: "frame::joining_constant" });
            r.push(Readout { label: "the walk's frame count at the origin of matter, from the record", value: WALK_N_STAR, unit: "frames per Hubble time", engine_fn: "FRAME_JOIN1_RESULTS" });
            r.push(Readout { label: "the biggest, from the walk: the engine's final horizon", value: ok(frame::final_horizon_from_epoch(WALK_N_STAR, WALK_G_STAR, ELECTROWEAK_V_GEV)), unit: "cells", engine_fn: "frame::final_horizon_from_epoch" });
            r.push(Readout { label: "the lightest neutrino the measured horizon implies", value: ok(frame::lightest_mass_mev(nf)), unit: "meV", engine_fn: "frame::lightest_mass_mev" });
            r.push(Readout { label: "the age now", value: ok(frame::age_frames(self.u.n(), nf)), unit: "frames", engine_fn: "frame::age_frames" });
            r.push(Readout { label: "the horizon as the clock runs, n", value: n, unit: "cells", engine_fn: "Horizon::advance" });
            r.push(Readout { label: "the share of the final size reached", value: self.f, unit: "", engine_fn: "Horizon::advance" });
            r.push(Readout { label: "the share of the Record written", value: ok(frame::record_written_fraction(n, nf)), unit: "", engine_fn: "frame::record_written_fraction" });
        } else {
            r.push(Readout { label: "the horizon's final size, N", value: nf, unit: "cells", engine_fn: "frame::final_horizon_cells" });
            r.push(Readout { label: "how far the horizon has grown, n over N", value: self.f, unit: "", engine_fn: "Horizon::advance" });
            r.push(Readout { label: "the time since the start", value: Universe::frames_to_gyr(self.t), unit: "Gyr", engine_fn: "Universe::frames_to_gyr" });
            r.push(Readout { label: "dark energy's share of the density", value: ok(frame::dark_energy_fraction(n, nf)), unit: "", engine_fn: "frame::dark_energy_fraction" });
            r.push(Readout { label: "the share of the Record written", value: ok(frame::record_written_fraction(n, nf)), unit: "", engine_fn: "frame::record_written_fraction" });
            r.push(Readout { label: "the Record's capacity, the horizon's entropy", value: ok(frame::record_capacity(nf)), unit: "nats", engine_fn: "frame::record_capacity" });
            let age = ok(frame::age_frames(n, nf));
            r.push(Readout { label: "the age at this horizon", value: age, unit: "frames", engine_fn: "frame::age_frames" });
            r.push(Readout { label: "the same age in billions of years", value: Universe::frames_to_gyr(age), unit: "Gyr", engine_fn: "Universe::frames_to_gyr" });
        }
        r
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        self.build(z, clock, alpha, None)
    }
    fn tiles_in(&mut self, z: f64, clock: f64, alpha: f64, view: &crate::view::View) -> Vec<Tile> {
        self.build(z, clock, alpha, Some(view))
    }
}

/// The share of the width and of the height a narrow portrait screen gives the picture's radius,
/// and where its centre stands, as a share of the height from the top: the picture sits below
/// the story's dock (the top fifth) and above the caption, which takes the lower part.
const PORTRAIT_R_WIDTH: f64 = 0.44;
const PORTRAIT_R_HEIGHT: f64 = 0.185;
const PORTRAIT_CENTRE: f64 = 0.375;

impl Horizon {
    /// How much smaller the whole picture is drawn on this window, and how far up the screen
    /// (world units along the screen's up axis) its centre moves: on a window that is taller than
    /// it is wide the sphere is drawn to fit the width and the room above the caption; on any
    /// other it is drawn at its own size about the centre.
    pub fn fit(&self, view: &crate::view::View) -> (f64, f64) {
        if view.width >= 0.8 * view.height {
            return (1.0, 0.0);
        }
        let r_units = self.final_radius_m() / 10f64.powi(HORIZON_UNIT);
        // the silhouette of a sphere seen in perspective from `dist`
        let sil = 1.0 / (1.0 - (r_units / view.dist).powi(2)).max(1e-6).sqrt();
        let drawn_px = sil * r_units / view.px;
        let target = (PORTRAIT_R_WIDTH * view.width).min(PORTRAIT_R_HEIGHT * view.height);
        let k = (target / drawn_px).min(1.0);
        (k, (0.5 - PORTRAIT_CENTRE) * view.height * view.px)
    }

    fn build(&mut self, z: f64, clock: f64, alpha: f64, view: Option<&crate::view::View>) -> Vec<Tile> {
        let _ = alpha;
        let (k_fit, lift) = view.map_or((1.0, 0.0), |v| self.fit(v));
        let m = if z >= SPLIT_Z { 12 } else { 11 };
        let _ = clock;
        if m != self.mode || self.away {
            self.restart(m);
            self.away = false;
        }
        self.shown = true;
        let r = (self.final_radius_m() / 10f64.powi(HORIZON_UNIT) * k_fit) as f32;
        let (n, nf) = (self.n_at(), self.n_final);
        let lit = self.lit_count();
        // equal patches on a Fibonacci spiral from the north pole: the first `lit` are the cap
        let rp = 1.8 * r / (PATCHES as f32).sqrt();
        let golden = std::f64::consts::PI * (3.0 - 5f64.sqrt());
        let mut patches: Vec<Instance> = Vec::with_capacity(PATCHES);
        for i in 0..PATCHES {
            let zc = 1.0 - 2.0 * (i as f64 + 0.5) / PATCHES as f64;
            let s = (1.0 - zc * zc).max(0.0).sqrt();
            let phi = golden * i as f64;
            let p = [r * (s * phi.cos()) as f32, r * (s * phi.sin()) as f32, r * zc as f32];
            let mut m = Instance::new(Kind::Sphere, p, [rp, 0.0, 0.0]);
            m.variant = MATERIAL_GLOW;
            if i < lit {
                m = m.colour(AMBER).tagged(LIT_TAG);
            } else {
                m = m.colour(DARK).tagged(DARK_TAG);
            }
            patches.push(m);
        }
        // every tile carries version 1, the version the ladder draws: the renderer skips any other
        // as stale, so a counter here hid the whole horizon
        let mut out = vec![tile(0x5300_0100, 10, patches)];
        // the horizon now, inside the final one
        let mut inner = Instance::new(Kind::Sphere, [0.0; 3], [r * (n / nf) as f32, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 80]).tagged(INNER_TAG);
        inner.variant = MATERIAL_GLOW;
        let mut marks = vec![inner];
        // scene 11: the smallest and the biggest, as one line in decades of cells
        let k = ((z - (SPLIT_Z - 0.3)) / 0.3).clamp(0.0, 1.0);
        if k > 0.0 {
            let (lo, now_dec, hi) = Horizon::ends_in_decades();
            let d = (DECADE * k_fit) as f32;
            let x0 = -0.5 * (hi - lo) as f32 * d;
            let fade = |c: [u8; 4]| [c[0], c[1], c[2], (c[3] as f64 * k) as u8];
            let y = -(r + 3.0 * k_fit as f32);
            marks.push(Instance::new(Kind::Quad, [x0 + 0.5 * (hi - lo) as f32 * d, y, 0.0], [(hi - lo) as f32 * d, 0.12, 0.0]).colour(fade([GREEN[0], GREEN[1], GREEN[2], 220])).tagged(LINE_TAG));
            for step in 0..=(hi.floor() as i32) {
                let x = x0 + (step as f64 - lo) as f32 * d;
                let tall = if step % 10 == 0 { 0.5 } else { 0.22 };
                let mut tick = Instance::new(Kind::Line, [x, y - tall, 0.0], [0.03, 0.0, 0.0]).colour(fade([PAPER[0], PAPER[1], PAPER[2], 150]));
                tick.aux = [x, y + tall, 0.0];
                marks.push(tick);
            }
            marks.push(Instance::new(Kind::Quad, [x0 + now_dec as f32 * d, y, 0.0], [0.1, 1.1, 0.0]).colour(fade(AMBER)).tagged(MARK_NOW_TAG));
            // the horizon as the clock runs: a mark that rides the line from one cell to the final size
            let live = (n.max(1.0).log10() - lo) as f32;
            marks.push(Instance::new(Kind::Quad, [x0 + live * d, y, 0.0], [0.07, 0.8, 0.0]).colour(fade([PAPER[0], PAPER[1], PAPER[2], 255])).tagged(MARK_LIVE_TAG));
            // the walk's own final horizon, N_pred, faint, outside the measured one
            let ratio = frame::final_horizon_from_epoch(WALK_N_STAR, WALK_G_STAR, ELECTROWEAK_V_GEV).map(|p| p / nf).unwrap_or(1.0) as f32;
            let mut ghost = Instance::new(Kind::Sphere, [0.0; 3], [r * ratio, 0.0, 0.0]).colour([GREEN[0], GREEN[1], GREEN[2], (26.0 * k) as u8]).tagged(GHOST_TAG);
            ghost.variant = MATERIAL_GLOW;
            marks.push(ghost);
            marks.push(Instance::new(Kind::Quad, [x0 + (hi - lo) as f32 * d, y, 0.0], [0.1, 1.1, 0.0]).colour(fade(PAPER)).tagged(MARK_END_TAG));
        }
        let t = faded(tile(0x5300_0200, 11, marks), 1.0);
        out.push(t);
        // a narrow portrait window lifts the picture above the caption along the screen's up axis
        if let Some(v) = view {
            for t in out.iter_mut() {
                for i in 0..3 {
                    t.origin[i] += v.up[i] * lift;
                }
            }
        }
        out
    }
}

/// Scenes 10 and 11.
pub fn story() -> Vec<Box<dyn Scene>> {
    vec![Box::new(Horizon::new())]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run(h: &mut Horizon, z: f64, secs: f64, mut each: impl FnMut(&mut Horizon, f64)) {
        h.advance(0.0); // the host's first frame: the scene is not yet on screen
        let mut clock = 1.0;
        let mut next = 1.0;
        while clock < 1.0 + secs {
            h.tiles(z, clock, 1.0);
            h.advance(1.0 / 60.0);
            clock += 1.0 / 60.0;
            if clock >= next {
                each(h, clock);
                next += 0.5;
            }
        }
    }

    fn sig(h: &mut Horizon, z: f64) -> Vec<(u32, [u32; 3], u8)> {
        let mut v = Vec::new();
        for t in h.tiles(z, 0.0, 1.0) {
            for i in t.marks.iter() {
                if i.tag == INNER_TAG || i.tag == MARK_LIVE_TAG {
                    v.push((i.tag, [i.pos[0].to_bits(), i.size[0].to_bits(), 0], 0));
                }
            }
        }
        v
    }

    #[test]
    fn the_picture_changes_every_half_second_of_both_holds() {
        for (z, secs) in [(23.9, 14.0), (24.4, 10.0)] {
            let mut h = Horizon::new();
            let mut seen: Vec<(usize, f64, Vec<(u32, [u32; 3], u8)>)> = Vec::new();
            run(&mut h, z, secs, |h, _| {
                let lit = h.lit_count();
                let s = sig(h, z);
                seen.push((lit, h.n_at(), s));
            });
            for w in seen.windows(2) {
                assert!(w[0].1 != w[1].1 && w[0].2 != w[1].2, "z {z}: the picture did not change between half seconds: {} -> {}", w[0].1, w[1].1);
            }
        }
    }

    #[test]
    fn scene_11_runs_from_the_start_past_now_and_the_patches_fill() {
        let mut h = Horizon::new();
        let mut lits = Vec::new();
        run(&mut h, 23.9, 16.0, |h, _| lits.push(h.lit_count()));
        assert!(lits.windows(2).all(|w| w[1] >= w[0]));
        assert!(lits[0] < 400 && *lits.last().unwrap() > 1500);
        assert!(h.t > h.now, "the clock passed now");
    }

    #[test]
    fn scene_12_runs_from_one_cell_to_the_final_size() {
        let mut h = Horizon::new();
        let mut first = None;
        run(&mut h, 24.4, 11.0, |h, _| {
            first.get_or_insert(h.n_at());
        });
        assert!(first.unwrap() < 1.0e9, "starts near one cell: {:?}", first);
        assert!(h.f > 0.95, "converged: {}", h.f);
    }

    #[test]
    fn the_integration_reproduces_the_closed_form() {
        let mut h = Horizon::new();
        h.mode = 11;
        h.t = 0.0;
        h.f = 0.0;
        let step = h.far / 780.0;
        for _ in 0..780 {
            h.f = frame::horizon_fraction_step(h.f, step, h.n_final).unwrap();
            h.t += step;
        }
        let exact = frame::horizon_fraction_at(h.t, h.n_final).unwrap();
        assert!((h.f - exact).abs() < 1e-9, "{} vs {}", h.f, exact);
        // the record written is (n/N)^2 and dark energy's share the same
        assert!((frame::record_written_fraction(h.n_at(), h.n_final).unwrap() - h.f * h.f).abs() < 1e-12);
    }

    #[test]
    fn the_control_sets_the_clock_and_it_runs_on() {
        let mut h = Horizon::new();
        h.tiles(23.9, 1.0, 1.0);
        h.set_control(h.now);
        let f0 = h.f;
        assert!((f0 - OMEGA_LAMBDA.sqrt()).abs() < 1e-3);
        h.advance(0.05);
        assert!(h.f > f0 && h.t > h.now);
    }
}

#[cfg(test)]
mod cost {
    use super::*;

    /// One drawn frame of the horizon (clock steps and the marks) is cheap enough for a phone.
    #[test]
    fn a_frame_of_the_running_horizon_is_cheap() {
        let mut h = Horizon::new();
        let t0 = std::time::Instant::now();
        let frames = 600;
        for i in 0..frames {
            h.tiles(24.4, 1.0 + i as f64 / 60.0, 1.0);
            h.advance(1.0 / 60.0);
        }
        let ms = t0.elapsed().as_secs_f64() * 1e3 / frames as f64;
        eprintln!("horizon frame: {ms:.3} ms (native, debug)");
        assert!(ms < 3.0, "{ms} ms per frame");
    }
}

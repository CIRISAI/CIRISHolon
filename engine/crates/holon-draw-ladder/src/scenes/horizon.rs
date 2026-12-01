//! Scenes 11 and 12: the horizon, and the two ends.
//!
//! Both are circles seen from above, flat in the scene's own plane, and nothing else.
//!
//! # Scene 11
//!
//! ONE CIRCLE, the horizon: the edge of what we can see. It grows as cosmic time runs: the
//! scene steps `df/dt = (3 / 2N)(1 - f^2)` forward each frame (`frame::horizon_fraction_step`,
//! whose closed form is `frame::horizon_fraction_at`; radiation neglected). A DASHED circle is
//! its final size, `N` cells (`frame::final_horizon_cells`), which it approaches and never
//! passes. The horizon's disc is filled, so the filled share of the dashed circle's area is
//! `(n / N)^2`: the share of the Record written (`frame::record_written_fraction`), which is
//! also dark energy's share of the density (`frame::dark_energy_fraction`). The clock runs from
//! the start, rests a moment at now, and runs on: it does not stop. The horizon here is the
//! Hubble radius (`1.37e26 m` now), not the `4.4e26 m` edge of the observable universe the
//! cosmic web rung draws.
//!
//! # Scene 12
//!
//! TWO DASHED CIRCLES about one centre: the final size measured in the sky (`N`, white) and the
//! final size the engine worked out from left-over matter (`frame::final_horizon_from_epoch`,
//! green). The horizon grows inside them on the same clock.
//!
//! # The look
//!
//! A DIAGRAM: flat discs and lines. It cannot be photographed.
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::{CoordinationPhase, Scene};
use holon_closure::frame::{self, Universe, PLANCK_LENGTH_M};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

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
/// The horizon's filled disc, the dashes of its final size, the dashes of the engine's final
/// size (scene 12), and the horizon's own edge.
pub const HORIZON_TAG: u32 = 0x5300_0003;
pub const FINAL_TAG: u32 = 0x5300_0004;
pub const ENGINE_TAG: u32 = 0x5300_0005;
pub const EDGE_TAG: u32 = 0x5300_0006;
/// log10 of the scene's unit in metres: `1e26 m`.
pub const HORIZON_UNIT: i32 = 26;
/// Where the cosmic web hands over to the horizon.
pub const HORIZON_BOTTOM: f64 = 23.3;
/// Above this zoom the scene tells the two ends (scene 12); below it, the horizon (scene 11).
pub const SPLIT_Z: f64 = 23.9;
/// The engine's circle fades in over this many decades below [`SPLIT_Z`].
const SPLIT_FADE: f64 = 0.15;
/// Dashes round a dashed circle, and segments round the horizon's edge.
pub const DASHES: usize = 72;
const EDGE_SEGMENTS: usize = 144;

const AMBER: [u8; 4] = [212, 154, 54, 255];
const PAPER: [u8; 4] = [237, 233, 223, 255];
const GREEN: [u8; 4] = [112, 166, 142, 255];

/// Scenes 11 and 12.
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
    /// Wall seconds not yet stepped, and wall seconds the clock still rests at now.
    owed: f64,
    rest: f64,
}

/// The fixed step of the integration, wall seconds, and the most steps one drawn frame takes.
const STEP_S: f64 = 1.0 / 60.0;
const MAX_STEPS: usize = 16;
/// The clock runs from the start to the far end in this many seconds, evenly in time, and stops
/// there (the horizon then has 0.999 of its final size): sixteen seconds on scene 11, twelve on
/// scene 12.
const RUN_11_S: f64 = 16.0;
const RUN_12_S: f64 = 12.0;
/// On scene 11 the clock rests this long at now, so the visitor sees where we are.
const REST_S: f64 = 1.2;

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
        Horizon { u, n_final, now, far, t: now, f: (1.5 * now / n_final).tanh(), mode: 11, shown: false, away: false, owed: 0.0, rest: 0.0 }
    }

    /// The final horizon's radius in metres: `N` cells.
    pub fn final_radius_m(&self) -> f64 {
        self.n_final * PLANCK_LENGTH_M
    }

    /// The horizon now, cells, from the time shown.
    fn n_at(&self) -> f64 {
        self.n_final * self.f
    }

    /// The clock's rate, frames per wall second, for the scene shown.
    fn rate(&self) -> f64 {
        self.far / if self.mode == 12 { RUN_12_S } else { RUN_11_S }
    }

    /// Start the clock for story scene `m` (11 or 12): from the start.
    fn restart(&mut self, m: u8) {
        self.mode = m;
        self.owed = 0.0;
        self.rest = 0.0;
        self.t = 0.0;
        self.f = 0.0;
    }

    /// The horizon's share of its final size, `n / N`, at the time shown.
    pub fn share_of_final_size(&self) -> f64 {
        self.f
    }

    /// The share of the Record written at the time shown, `(n / N)^2`.
    pub fn share_written(&self) -> f64 {
        frame::record_written_fraction(self.n_at(), self.n_final).unwrap_or(0.0)
    }

    /// The time shown, in billions of years.
    pub fn age_gyr(&self) -> f64 {
        Universe::frames_to_gyr(self.t)
    }

    /// The final horizon the engine worked out from left-over matter, over the one measured in
    /// the sky: `frame::final_horizon_from_epoch` over `N`.
    pub fn engine_over_measured(&self) -> f64 {
        frame::final_horizon_from_epoch(WALK_N_STAR, WALK_G_STAR, ELECTROWEAK_V_GEV).map(|p| p / self.n_final).unwrap_or(f64::NAN)
    }

    /// How far the engine's circle has faded in at `z`: 0 on scene 11, 1 on scene 12.
    fn engine_shown(z: f64) -> f64 {
        ((z - (SPLIT_Z - SPLIT_FADE)) / SPLIT_FADE).clamp(0.0, 1.0)
    }
}

/// A share as a percentage in plain digits: whole below 99.5 (a half rounds up), to a tenth above, and never 100
/// (the horizon never reaches its final size).
fn percent(share: f64) -> String {
    let p = 100.0 * share.clamp(0.0, 1.0);
    if p < 99.5 {
        // a half rounds up, and a share the stepping left a millionth short of a half is that half
        format!("{}%", (p + 1e-6 + 0.5).floor())
    } else {
        format!("{:.1}%", p.min(99.9))
    }
}

/// An age in billions of years in plain digits: to a tenth below twenty, whole above.
fn gyr(x: f64) -> String {
    if x < 20.0 {
        format!("{x:.1}")
    } else {
        format!("{x:.0}")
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
        "The edge of what can ever be seen, drawn from the frame's own arithmetic (holon-closure, frame.rs): the Hubble horizon is n cells across now and approaches N = 1.026e61 cells, from H0 = 67.4 km/s/Mpc and a dark-energy share of 0.685 taken as the registry's inputs (conformance/omega/FRAME_SUMMARY.txt). The solid circle is the horizon, seen from above, growing on the engine's clock; the dashed circle is its final size. The horizon's entropy is the Record's capacity in nats (a quarter of its area in cell areas), and the filled share of the dashed circle's area is the share of it written, (n over N) squared, which is also dark energy's share of the density. The curve is the flat matter-plus-constant solution with radiation neglected: Friedmann's, with the horizon-entropy reading of Gibbons and Hawking. Reading the filled share as the Record written is the project's. Past the split a second dashed circle is the final size the frame's own walk gives (conformance/omega/FRAME_JOIN1_RESULTS.md). This repository does not test the cosmology; its cosmological rung is a wager (TIERS.md section 4)."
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
    /// The age the clock shows and what the horizon has done by then, from the live state.
    fn action_line(&self, z: f64, _width_px: f64) -> Option<String> {
        let age = gyr(self.age_gyr());
        Some(if z >= SPLIT_Z {
            if self.f < 0.95 {
                format!("White ring: the final size we measure in the sky · the horizon is {} of it", percent(self.f))
            } else {
                format!("Green ring: the engine's answer, {:.1} times as big: less than twice · {age} billion years", self.engine_over_measured())
            }
        } else if self.t < self.now {
            format!("{age} billion years · {} of the record is written", percent(self.share_written()))
        } else if self.t == self.now {
            format!("{age} billion years · now · {} of the record is written", percent(self.share_written()))
        } else if self.t < self.far {
            format!("{age} billion years · after now · {} written, still growing", percent(self.share_written()))
        } else {
            format!("{age} billion years · far ahead · {} written · it nears its final size and never passes it", percent(self.share_written()))
        })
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
            self.rest = 0.0;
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
        while self.owed >= STEP_S {
            self.owed -= STEP_S;
            if self.rest > 0.0 {
                self.rest -= STEP_S;
                continue;
            }
            if self.t >= self.far {
                // the clock stops at the far end: the horizon is all but its final size
                self.owed = 0.0;
                break;
            }
            let mut h = (self.rate() * STEP_S).min(self.far - self.t);
            let mut lands = false;
            if self.mode == 11 && self.t < self.now && self.t + h >= self.now {
                // the step that reaches now ends exactly there, and the clock rests
                h = self.now - self.t;
                self.rest = REST_S;
                lands = true;
            }
            // the share never reaches one: past the last float below it the horizon is drawn there
            self.f = frame::horizon_fraction_step(self.f, h, self.n_final).unwrap_or(self.f).min(1.0 - f64::EPSILON);
            self.t = if lands { self.now } else { self.t + h };
        }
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
    fn tiles(&mut self, z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        self.build(z, None)
    }
    fn tiles_in(&mut self, z: f64, _clock: f64, _alpha: f64, view: &crate::view::View) -> Vec<Tile> {
        self.build(z, Some(view))
    }
}

/// The share of the shorter side of the free window (above a host's card) the outermost circle's
/// radius may take.
const FIT: f64 = 0.44;

fn seg(a: [f32; 3], b: [f32; 3], w: f32, c: [u8; 4], tag: u32) -> Instance {
    let mut m = Instance::new(Kind::Line, a, [w, 0.0, 0.0]).colour(c).tagged(tag);
    m.aux = b;
    m
}

/// A circle of radius `r` in the scene's plane at height `z`, as `n` straight pieces; `dashed`
/// draws every other half piece, so there are `n` dashes and `n` gaps of the same length.
#[allow(clippy::too_many_arguments)]
fn circle(marks: &mut Vec<Instance>, r: f32, z: f32, n: usize, dashed: bool, w: f32, c: [u8; 4], tag: u32) {
    let at = |k: f64| {
        let a = std::f64::consts::TAU * k / n as f64;
        [r * a.cos() as f32, r * a.sin() as f32, z]
    };
    for k in 0..n {
        marks.push(seg(at(k as f64), at(k as f64 + if dashed { 0.5 } else { 1.0 }), w, c, tag));
    }
}

impl Horizon {
    /// The radius of the outermost circle drawn at `z`, in units of the final horizon's: 1 on
    /// scene 11, the engine's circle on scene 12.
    pub fn outer(&self, z: f64) -> f64 {
        1.0 + (self.engine_over_measured().max(1.0) - 1.0) * Horizon::engine_shown(z)
    }

    /// How much smaller than its true size at this zoom the picture is drawn so that its
    /// outermost circle fits the window above a host's card: 1 where it fits already.
    pub fn fit(&self, view: &crate::view::View) -> f64 {
        let z = view.px.log10() + HORIZON_UNIT as f64;
        let drawn_px = self.outer(z) * self.final_radius_m() / 10f64.powi(HORIZON_UNIT) / view.px;
        let free = (view.width - view.inset_right).min(view.height - view.inset_bottom).max(1.0);
        (FIT * free / drawn_px).min(1.0)
    }

    fn build(&mut self, z: f64, view: Option<&crate::view::View>) -> Vec<Tile> {
        let m = if z >= SPLIT_Z { 12 } else { 11 };
        if m != self.mode || self.away {
            self.restart(m);
            self.away = false;
        }
        self.shown = true;
        let k_fit = view.map_or(1.0, |v| self.fit(v));
        let mpp = 10f64.powf(z - HORIZON_UNIT as f64); // units per device pixel
        let r = (self.final_radius_m() / 10f64.powi(HORIZON_UNIT) * k_fit) as f32;
        let px = |n: f64| (n * mpp) as f32;
        let mut marks: Vec<Instance> = Vec::new();
        // the horizon: a filled disc whose share of the dashed circle's area is the share written
        let now = r * self.f as f32;
        marks.push(Instance::new(Kind::Disc, [0.0; 3], [now, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 120]).tagged(HORIZON_TAG));
        circle(&mut marks, now, px(1.0), EDGE_SEGMENTS, false, px(3.0), AMBER, EDGE_TAG);
        // its final size, which it approaches and never passes; drawn over the horizon's own edge,
        // so the dashes still show when the two all but meet
        circle(&mut marks, r, px(6.0), DASHES, true, px(2.5), PAPER, FINAL_TAG);
        // scene 12: the final size the engine worked out from left-over matter
        let k = Horizon::engine_shown(z);
        if k > 0.0 {
            let ratio = self.engine_over_measured() as f32;
            circle(&mut marks, r * ratio, px(6.0), DASHES, true, px(2.5), [GREEN[0], GREEN[1], GREEN[2], (255.0 * k) as u8], ENGINE_TAG);
        }
        // every tile carries version 1, the version the ladder draws: the renderer skips any other
        // as stale
        let mut t = faded(tile(0x5300_0200, 11, marks), 1.0);
        t.params[PARAM_FLOOR] = 0.6;
        vec![t]
    }
}

/// Scenes 11 and 12.
pub fn story() -> Vec<Box<dyn Scene>> {
    vec![Box::new(Horizon::new())]
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run(h: &mut Horizon, z: f64, secs: f64, mut each: impl FnMut(&mut Horizon, f64)) {
        h.advance(0.0); // the host's first frame: the scene is not yet on screen
        let mut clock = 0.0;
        let mut next = 0.5;
        while clock < secs {
            h.tiles(z, clock, 1.0);
            h.advance(1.0 / 60.0);
            clock += 1.0 / 60.0;
            if clock >= next {
                each(h, clock);
                next += 0.5;
            }
        }
    }

    fn radius(h: &mut Horizon, z: f64, tag: u32) -> f64 {
        let t = h.tiles(z, 0.0, 1.0);
        let m = t.iter().flat_map(|t| t.marks.iter()).find(|m| m.tag == tag).unwrap_or_else(|| panic!("no mark {tag:#x}"));
        if m.kind == Kind::Disc { m.size[0] as f64 } else { (m.pos[0] as f64).hypot(m.pos[1] as f64) }
    }

    #[test]
    fn the_horizon_circle_grows_every_half_second_and_never_passes_the_dashed_one() {
        let mut h = Horizon::new();
        let mut seen = Vec::new();
        run(&mut h, 23.7, 40.0, |h, clock| {
            let (r, last) = (radius(h, 23.7, HORIZON_TAG), radius(h, 23.7, FINAL_TAG));
            seen.push((clock, r, last, h.t, h.f));
        });
        for w in seen.windows(2) {
            assert!(w[1].1 >= w[0].1, "the circle shrank at {} s: {} -> {}", w[1].0, w[0].1, w[1].1);
            assert!(w[1].3 >= w[0].3, "the clock ran back");
        }
        assert!(seen.iter().all(|s| s.1 <= s.2 && s.4 < 1.0), "the horizon passed its final size");
        // it grows visibly through the first sixteen seconds but for the rest at now
        let moving = seen.iter().take(32).zip(seen.iter().skip(1)).filter(|(a, b)| b.1 > a.1).count();
        assert!(moving >= 28, "the circle grew in {moving} of the first 31 half seconds");
        // and it stops at the far end: forty seconds in, the clock rests there
        let last = seen.last().unwrap();
        assert!(last.3 == h.far && seen[seen.len() - 2].3 == h.far, "the clock is at {}, not the far end {}", last.3, h.far);
    }

    #[test]
    fn the_filled_share_of_the_dashed_circle_is_the_share_written() {
        let mut h = Horizon::new();
        run(&mut h, 23.7, 12.0, |h, _| {
            let (r, last) = (radius(h, 23.7, HORIZON_TAG), radius(h, 23.7, FINAL_TAG));
            let area = (r / last).powi(2);
            assert!((area - h.share_written()).abs() < 1e-5, "area share {area}, written {}", h.share_written());
            assert!((h.share_written() - h.f * h.f).abs() < 1e-12);
        });
    }

    #[test]
    fn scene_11_rests_at_now_and_says_so_then_runs_on() {
        let mut h = Horizon::new();
        let mut lines = Vec::new();
        run(&mut h, 23.7, 20.0, |h, _| lines.push((h.t, h.action_line(23.7, 1000.0).unwrap())));
        let now: Vec<&String> = lines.iter().filter(|l| l.1.contains("· now ·")).map(|l| &l.1).collect();
        assert!(!now.is_empty(), "no line said now: {lines:?}");
        assert!(now.iter().all(|l| l.as_str() == "13.8 billion years · now · 69% of the record is written"), "{now:?}");
        assert!(lines.first().unwrap().1.ends_with("of the record is written") && lines.first().unwrap().0 < h.now);
        assert!(lines.iter().any(|l| l.0 > h.now && l.0 < h.far && l.1.contains("after now") && l.1.ends_with("still growing")), "no line ran on after now");
        let after = &lines.last().unwrap();
        assert!(after.0 == h.far && after.1.contains("far ahead") && after.1.ends_with("never passes it"), "{after:?}");
    }

    #[test]
    fn scene_12_draws_two_dashed_circles_under_a_factor_of_two_apart() {
        let mut h = Horizon::new();
        h.advance(0.0);
        let (sky, engine) = (radius(&mut h, 24.0, FINAL_TAG), radius(&mut h, 24.0, ENGINE_TAG));
        let ratio = engine / sky;
        assert!((ratio - h.engine_over_measured()).abs() < 1e-5 && ratio > 1.0 && ratio < 2.0, "{ratio}");
        let t = h.tiles(24.0, 0.0, 1.0);
        let count = |tag: u32| t.iter().flat_map(|t| t.marks.iter()).filter(|m| m.tag == tag).count();
        assert_eq!((count(FINAL_TAG), count(ENGINE_TAG)), (DASHES, DASHES));
        // scene 11 draws the one dashed circle only
        let t = h.tiles(23.7, 0.0, 1.0);
        assert_eq!(t.iter().flat_map(|t| t.marks.iter()).filter(|m| m.tag == ENGINE_TAG).count(), 0);
        // nothing but discs and lines: no sphere, no patch, no ticked line
        for z in [23.4, 23.7, 24.0, 24.4] {
            assert!(h.tiles(z, 0.0, 1.0).iter().flat_map(|t| t.marks.iter()).all(|m| m.kind == Kind::Disc || m.kind == Kind::Line));
        }
    }

    #[test]
    fn scene_12_grows_toward_the_measured_circle_and_its_line_names_both() {
        let mut h = Horizon::new();
        let mut lines = Vec::new();
        run(&mut h, 24.0, 12.0, |h, _| lines.push(h.action_line(24.0, 1000.0).unwrap()));
        assert!(lines.first().unwrap().starts_with("White ring: the final size we measure in the sky"));
        assert!(lines.last().unwrap().starts_with("Green ring: the engine's answer, 1.9 times as big: less than twice"), "{:?}", lines.last());
        assert!(h.f > 0.99 && h.f < 1.0, "converged, never there: {}", h.f);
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
        // and the scene's own clock, stepped a sixtieth at a time with its rest at now, agrees
        let mut h = Horizon::new();
        run(&mut h, 23.7, 9.0, |_, _| {});
        let exact = frame::horizon_fraction_at(h.t, h.n_final).unwrap();
        assert!((h.f - exact).abs() < 1e-9, "{} vs {}", h.f, exact);
    }

    #[test]
    fn the_control_sets_the_clock_and_it_runs_on() {
        let mut h = Horizon::new();
        h.tiles(23.7, 1.0, 1.0);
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
            h.tiles(24.0, 1.0 + i as f64 / 60.0, 1.0);
            h.advance(1.0 / 60.0);
        }
        let ms = t0.elapsed().as_secs_f64() * 1e3 / frames as f64;
        eprintln!("horizon frame: {ms:.3} ms (native, debug)");
        assert!(ms < 3.0, "{ms} ms per frame");
    }

    /// The clock stops at the far end: it never counts on past it, however long the scene stays
    /// on screen.
    #[test]
    fn the_clock_stops_at_the_far_end() {
        for z in [23.7, 24.0] {
            let mut h = Horizon::new();
            for _ in 0..(90 * 60) {
                h.tiles(z, 0.0, 1.0);
                h.advance(1.0 / 60.0);
            }
            assert_eq!(h.t, h.far, "z {z}: the clock rests at the far end");
            let line = h.action_line(z, 1000.0);
            for _ in 0..600 {
                h.tiles(z, 0.0, 1.0);
                h.advance(1.0 / 60.0);
            }
            assert_eq!(h.t, h.far);
            assert_eq!(h.action_line(z, 1000.0), line, "z {z}: the line no longer counts");
            assert!(h.age_gyr() < 80.0, "z {z}: far ahead is {} billion years", h.age_gyr());
        }
    }

}

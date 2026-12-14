//! What the four kernel scenes (3, 4, 14, 15) share: a SCRIPT of the tier calls each makes and
//! when, the PLAYER that makes them on the scene's clock, and the tile of the bytes it draws.
//!
//! A script is a list of segments. Each segment starts at a time on the scene's clock, opens with
//! its calls (an init, a setting), and then takes frames at its own rate; it may also move one
//! setting smoothly (the lanes drawn apart). The state at a time `t` is the state after the
//! segments before `t` ran whole and the one at `t` ran for its share: so a clock that goes back
//! (the story started again, the reader's own cycle wrapped) starts the run afresh and runs it
//! forward to `t`, and the picture at `t` is always the same picture.
//!
//! The clock is the story's on rails (the page's time into the scene's hold, given through
//! [`crate::Scene::zoom_at`]) and the scene's own off them, wrapping at the script's cycle.
use std::cell::Cell;

use crate::tier::{Call, Run, Source};
use holon_draw::{Tile, PARAMS_NEUTRAL, PARAM_DIM, PARAM_FLOOR};

/// One segment of a script.
#[derive(Clone, Debug)]
pub struct Seg {
    /// When it starts, seconds on the scene's clock.
    pub at: f64,
    /// Frames a second while it runs.
    pub fps: f64,
    /// Its opening calls.
    pub open: Vec<Call>,
    /// The lanes drawn apart while it runs: from `.1` to `.2` over its first `.0` seconds.
    pub lanes: Option<(f64, f64, f64)>,
}

impl Seg {
    pub fn new(at: f64, fps: f64, open: Vec<Call>) -> Seg {
        Seg { at, fps, open, lanes: None }
    }
    pub fn lanes(mut self, secs: f64, from: f64, to: f64) -> Seg {
        self.lanes = Some((secs, from, to));
        self
    }
}

/// A scene's calls on the tier, in time.
#[derive(Clone, Debug)]
pub struct Script {
    /// The calls that set every field the marks read and no init sets (the style, the paint, the
    /// budget): made after the first segment's first call (its init), so the first init of a
    /// fresh referee does not undo them.
    pub preamble: Vec<Call>,
    pub segs: Vec<Seg>,
    /// The length of the scene's own cycle off the rails: its hold.
    pub cycle: f64,
}

impl Script {
    /// The segment running at `t`.
    pub fn seg_at(&self, t: f64) -> usize {
        self.segs.iter().rposition(|s| s.at <= t).unwrap_or(0)
    }
    /// The frames segment `i` has taken by `t`.
    fn frames_by(&self, i: usize, t: f64) -> i64 {
        let s = &self.segs[i];
        let end = self.segs.get(i + 1).map_or(f64::INFINITY, |n| n.at);
        (s.fps * (t.min(end) - s.at).max(0.0) + 1e-9).floor() as i64
    }
    /// The frames segment `i` has taken by `t`.
    pub fn frames_by_pub(&self, i: usize, t: f64) -> i64 {
        self.frames_by(i, t)
    }
    fn lanes_at(&self, i: usize, t: f64) -> Option<f64> {
        let s = &self.segs[i];
        s.lanes.map(|(secs, a, b)| a + (b - a) * ((t - s.at) / secs.max(1e-9)).clamp(0.0, 1.0))
    }
}

/// A script played on a run of the tier.
pub struct Player {
    pub run: Run,
    pub script: Script,
    /// The segment being run, the frames it has taken, and the last lanes value sent.
    seg: usize,
    frames: i64,
    lanes: Option<f64>,
    /// The scene's clock now, seconds.
    pub t: f64,
    started: bool,
    /// How many times the run has started afresh (a reader of its history starts over too).
    pub restarts: u64,
    /// The story's time on rails, as `zoom_at` last said it.
    pub rail: Cell<Option<f64>>,
    /// The scene's picture was drawn since the last tick, and seconds since it last was.
    drawn: Cell<bool>,
    away: f64,
}

impl Player {
    /// A player of `script` on a run of the kernel in `slot` (0 and 4 the tier LADDER, 1 to 3 a base
    /// kernel, 5 the tier COPIES, 6 the tier LANDSCAPE, 7 the tier LINE).
    pub fn new(id: u32, slot: u32, script: Script) -> Player {
        Player { run: Run::new(id, slot), script, seg: 0, frames: 0, lanes: None, t: 0.0, started: false, restarts: 0, rail: Cell::new(None), drawn: Cell::new(false), away: 1e9 }
    }

    /// Start the run afresh at the clock's zero.
    pub fn restart(&mut self) {
        let s0 = &self.script.segs[0];
        let mut open: Vec<Call> = Vec::new();
        open.extend(s0.open.first().copied());
        open.extend(self.script.preamble.iter().copied());
        open.extend(s0.open.iter().skip(1).copied());
        // an init writes no marks: they are written once the run's opening is made
        open.push(Call::Marks);
        self.run.restart(&open);
        self.seg = 0;
        self.frames = 0;
        self.lanes = None;
        self.started = true;
        self.restarts += 1;
        self.send_lanes(0.0);
    }

    fn send_lanes(&mut self, t: f64) {
        if let Some(v) = self.script.lanes_at(self.seg, t) {
            if self.lanes != Some(v) {
                self.run.call(Call::SetLanes(v));
                self.lanes = Some(v);
            }
        }
    }

    /// `k` frames on this run's kernel: `ld_frame` on the tier LADDER, `w3_frame` on a base kernel.
    fn frame_call(&self, k: i32) -> Call {
        if crate::tier::is_ladder(self.run.slot()) {
            Call::Frame(k)
        } else if crate::tier::is_copies(self.run.slot()) || crate::tier::is_line(self.run.slot()) {
            Call::CpFrame(k)
        } else if crate::tier::is_landscape(self.run.slot()) {
            Call::LsFrame
        } else {
            Call::W3Frame(k)
        }
    }

    /// Run the script forward to `t` (afresh if `t` is behind where it is).
    pub fn sync(&mut self, t: f64) {
        if !self.started || t < self.t || self.run.stale() {
            self.restart();
            self.t = 0.0;
        }
        let made = self.run.log.len();
        let target = self.script.seg_at(t);
        while self.seg < target {
            let want = self.script.frames_by(self.seg, t);
            if want > self.frames {
                self.run.call(self.frame_call((want - self.frames) as i32));
            }
            self.seg += 1;
            self.frames = 0;
            for c in self.script.segs[self.seg].open.clone() {
                self.run.call(c);
            }
            self.lanes = None;
        }
        self.send_lanes(t);
        let want = self.script.frames_by(self.seg, t);
        if want > self.frames {
            self.run.call(self.frame_call((want - self.frames) as i32));
            self.frames = want;
        }
        // a setting made after the last frame: the marks are written again
        if self.run.log.len() > made && !matches!(self.run.log.last(), Some(Call::Frame(_)) | Some(Call::W3Frame(_)) | Some(Call::CpFrame(_)) | Some(Call::CpBack(_)) | Some(Call::LnNow(..)) | Some(Call::LnClear(_))) {
            self.run.call(Call::Marks);
        }
        self.t = t;
    }

    /// One tick of the page: the clock moves (the rail's, else the scene's own, wrapping at its
    /// cycle), and the run follows it. Only a scene whose picture is on the screen runs and
    /// writes to the bus; one that comes back into view starts afresh.
    pub fn advance(&mut self, dt: f64) {
        let dt = dt.clamp(0.0, 0.1);
        if self.drawn.replace(false) {
            self.away = 0.0;
        } else {
            self.away += dt;
        }
        // in view: drawn since the last tick (two scenes must not both claim a slot)
        let in_view = self.away == 0.0;
        if !in_view {
            self.run.live = false;
            self.rail.set(None);
            // a base kernel's referee holds 8 MB and the tier COPIES' 30 MB: let it go a second after
            // the scene left the view
            if !crate::tier::is_ladder(self.run.slot()) && self.away > 1.0 && self.started {
                self.run.release();
                self.started = false;
            }
            return;
        }
        if !self.run.live {
            // into view: a fresh run, on the bus from its first call
            self.run.claim();
            self.started = false;
        }
        self.run.claim();
        let t = match self.rail.take() {
            Some(r) => r.max(0.0),
            None => {
                let mut t = self.t + dt;
                if t >= self.script.cycle {
                    t = 0.0;
                }
                t
            }
        };
        self.sync(t);
    }

    /// The story on rails begins the scene: the clock is at zero.
    pub fn begin(&mut self) {
        self.started = false;
        self.t = 0.0;
        self.rail.set(None);
    }

    /// The segment running now.
    pub fn seg(&self) -> usize {
        self.seg
    }

    /// The tile of the bytes drawn now, at `origin` in the scene's unit, faded by `alpha`; and where the bytes came from.
    pub fn tile(&mut self, id: u64, origin: [f64; 3], alpha: f64) -> (Tile, Source) {
        self.drawn.set(true);
        if !self.started {
            // not started (a test, `rungs_dump`, or a view before the run's first tick): the
            // script's state at zero, made off the bus; the next tick starts the run afresh on it,
            // so the kernel is given every call
            let live = self.run.live;
            self.run.live = false;
            self.sync(0.0);
            self.run.live = live;
            self.started = false;
        }
        let (bytes, src) = self.run.marks();
        let mut params = PARAMS_NEUTRAL;
        params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        params[PARAM_FLOOR] = 0.6;
        let t = holon_draw::kernel::tile(&bytes, id, origin, 1, 0, params).map(|k| k.tile).unwrap_or(Tile { id, origin, version: 1, layer: 0, screen: false, params, marks: Vec::new() });
        (t, src)
    }

    /// Where the bytes drawn now come from.
    pub fn source(&self) -> Source {
        self.run.source()
    }
}

/// A strip of cells under a track of the tier's walk: one flat box a cell, from cell `i0` to
/// `i1` (only those of class `class` when the lane holds every `every`th cell), at the tier's own placing across (`i - (n - 1) / 2`) and `y` across the track. It is the
/// ground the walk runs on, drawn by the scene and never moved; the walk's own marks stand on it.
pub fn strip(id: u64, origin: [f64; 3], y: f64, i0: i32, i1: i32, n: i32, every: i32, class: i32, alpha: f64) -> Tile {
    let marks = (i0..=i1)
        .filter(|i| i.rem_euclid(every) == class)
        .map(|i| {
            let x = i as f32 - (n - 1) as f32 * 0.5;
            holon_draw::Instance::new(holon_draw::Kind::Box, [x, y as f32, -0.06], [0.9, 0.9, 0.06]).colour([70, 82, 77, 255])
        })
        .collect();
    let mut params = PARAMS_NEUTRAL;
    params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
    Tile { id, origin, version: 1, layer: 0, screen: false, params, marks }
}

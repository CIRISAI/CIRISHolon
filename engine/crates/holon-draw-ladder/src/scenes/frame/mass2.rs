//! Scene 4, what mass is: two tracks at once, two instances of the kernel's tier LADDER.
//!
//! The top track is light (`a = 1`): one bright pulse going one cell a frame, never turning, no
//! sparks. The bottom track is matter (`a = 0.8`): it starts beside light, sparks where the read
//! turns it, spreads, and its holon falls behind; a faint marker on matter's track stands where
//! light is, so the gap is seen at a glance. From beat 3 both start again and matter is heavier
//! (`a = 0.5`): it falls further behind. Each track is the base kernel's walk at a hop of one with
//! the read on every cell (`SPEC_LADDER.md` section 3, bit for bit with `SPEC.md`'s law: gate
//! G-L2), in its own slot of the tier bus (light slot 4, matter slot 0), drawn from its own bytes.
use super::kscene::{strip, Player, Script, Seg};
use super::kwalk::{beat_start, init, x_of, I0, MASS_HI, MASS_LO, MASS_UNIT, N};
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source};
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAMS_NEUTRAL, PARAM_DIM};

pub const SCENE: u8 = 4;
/// Frames a second, and how far the two tracks stand apart across (cells).
pub const FPS: f64 = 3.5;
pub const TRACK_Y: f64 = 4.5;
/// Where the camera sits: the walks' start a little left of the middle.
const ORIGIN_X: f64 = 144.5;
/// Matter's read at the start and once it is heavier.
pub const A_MATTER: f64 = 0.8;
pub const A_HEAVIER: f64 = 0.5;

const BONE: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [212, 154, 54];
const SAGE: [u8; 3] = [143, 195, 171];

/// The STYLE both tracks set (section 6): cells no taller than a cell and a half, sparks a third
/// of a cell, the holon a little above; light's pulse in bone, matter's in amber (PAINT 3).
fn style(colour: [u8; 3]) -> Vec<Call> {
    let rgba = colour[0] as u32 | (colour[1] as u32) << 8 | (colour[2] as u32) << 16 | 255 << 24;
    vec![
        Call::StyleReset,
        Call::SetBudget(2048),
        Call::Style(1, 1.5),   // HMAX
        Call::Style(3, 0.86),  // CELLW
        Call::Style(5, 0.1),   // FLASH0
        Call::Style(6, 0.22),  // FLASH1: a spark is at most a third of a cell
        Call::Style(7, 0.55),  // HOLONR
        Call::Style(8, 2.7),   // HOLONZ
        Call::Paint(3, rgba),  // the lone walker's colour
    ]
}

fn script(light: bool) -> Script {
    let at = |k: usize| beat_start(SCENE, k);
    let (a0, a1) = if light { (1.0, 1.0) } else { (A_MATTER, A_HEAVIER) };
    Script {
        preamble: style(if light { BONE } else { AMBER }),
        segs: vec![
            Seg::new(0.0, FPS, vec![init(1, 1, 0, 0, 1, a0)]),
            Seg::new(at(2), FPS, vec![init(1, 1, 0, 0, 1, a0)]),
            Seg::new(at(3), FPS, vec![init(1, 1, 0, 0, 1, a1)]),
        ],
        cycle: story::reading_hold(SCENE),
    }
}

/// Story scene 4.
pub struct Mass2 {
    pub light: Player,
    pub matter: Player,
    /// (the tier's frame, light's mean, matter's mean) at the last few frames: the speeds.
    history: Vec<(i64, f64, f64)>,
    seen: u64,
}

impl Mass2 {
    pub fn new() -> Mass2 {
        Mass2 { light: Player::new(0x0400, 4, script(true)), matter: Player::new(0x0401, 0, script(false)), history: Vec::new(), seen: 0 }
    }
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.matter.t, story::reading_hold(SCENE))
    }
    pub fn frames(&self) -> i64 {
        self.matter.run.tier().ld_t()
    }
    /// What the last frame's read turned on each track (`ld_out(2)`).
    pub fn turned(&self) -> (f64, f64) {
        (self.light.run.tier().ld_out(2), self.matter.run.tier().ld_out(2))
    }
    /// Each track's speed as a share of light's: its mean, from a few frames back to now, over the
    /// frames (light goes one cell a frame).
    pub fn speeds(&self) -> Option<(f64, f64)> {
        let now = self.history.last()?;
        let then = self.history.iter().find(|h| h.0 < now.0 && now.0 - h.0 <= 6)?;
        let d = (now.0 - then.0) as f64;
        Some(((now.1 - then.1) / d, (now.2 - then.2) / d))
    }
    fn record(&mut self) {
        let t = self.frames();
        if self.light.run.tier().ld_t() != t {
            return;
        }
        let r = self.light.restarts + self.matter.restarts;
        if r != self.seen {
            self.history.clear();
            self.seen = r;
        }
        if self.history.last().is_some_and(|h| h.0 > t) {
            self.history.clear();
        }
        if self.history.last().map_or(true, |h| h.0 != t) {
            self.history.push((t, self.light.run.tier().ld_mean(), self.matter.run.tier().ld_mean()));
            if self.history.len() > 8 {
                self.history.remove(0);
            }
        }
    }
    pub fn source(&self) -> Source {
        Source::all(&[self.light.source(), self.matter.source()])
    }
    pub fn line_text(&self) -> String {
        let what = if self.matter.seg() >= 2 { "heavier" } else { "matter" };
        match self.speeds() {
            Some((l, m)) => format!("frame {} · light {:.2} · {what} {:.2} of light's speed · {}", self.frames(), l, m, self.source().words()),
            None => format!("frame {} · light and {what} start together · {}", self.frames(), self.source().words()),
        }
    }
}

impl Default for Mass2 {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Replace the turning-rate proxy with the charged pole and residue. Verify a rest
// minimum survives a momentum scan and volume change (M3).
impl Scene for Mass2 {
    fn name(&self) -> &'static str {
        "what mass is"
    }
    fn unit(&self) -> i32 {
        MASS_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "Two tracks, two instances of the kernel's tier LADDER at a hop of one with the read on every cell (the base kernel's law, SPEC.md section 4): light (a = 1) goes one cell a frame and never turns; matter (a = 0.8, then 0.5) turns where it meets the read, spreads and falls behind (Feynman)."
    }
    fn span(&self) -> (f64, f64) {
        (MASS_LO, MASS_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.light.advance(dt);
        self.matter.advance(dt);
        self.record();
    }
    fn begin(&mut self, _n: u8) {
        self.light.begin();
        self.matter.begin();
        self.history.clear();
    }
    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        let (tl, tm) = self.turned();
        r.push(Readout { label: "what the read turned on light's track in the last frame", value: tl, unit: "", engine_fn: "kernel tier LADDER (slot 4), ld_out(2)" });
        r.push(Readout { label: "what the read turned on matter's track in the last frame", value: tm, unit: "", engine_fn: "kernel tier LADDER (slot 0), ld_out(2)" });
        if let Some((l, m)) = self.speeds() {
            r.push(Readout { label: "light's speed", value: l, unit: "of light's", engine_fn: "kernel tier LADDER, ld_mean from frame to frame" });
            r.push(Readout { label: "matter's speed", value: m, unit: "of light's", engine_fn: "kernel tier LADDER, ld_mean from frame to frame" });
        }
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.source().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.light.rail.set(Some(t));
        self.matter.rail.set(Some(t));
        Some(super::MASS_HOME)
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let mut labels = Vec::new();
        let ol = [ORIGIN_X, TRACK_Y, 0.0];
        let om = [ORIGIN_X, -TRACK_Y, 0.0];
        let xl = x_of(self.light.run.tier().ld_mean());
        let xm = x_of(self.matter.run.tier().ld_mean());
        if let Some(l) = label_at(view, [xl, 0.0, 3.6], ol, "light", 0.0, -20.0, BONE) {
            labels.push(l);
        }
        let what = if self.matter.seg() >= 2 { "heavier" } else { "matter" };
        if let Some(l) = label_at(view, [xm, 0.0, 3.6], om, what, 0.0, -20.0, AMBER) {
            labels.push(l);
        }
        if b >= 2 && self.turned().1 > 0.0 {
            // beside a spark on matter's track, a few cells behind its front
            if let Some(l) = label_at(view, [xm - 3.0, 0.0, 0.0], om, "turns here", 0.0, 16.0, BONE) {
                labels.push(l);
            }
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let ol = [ORIGIN_X, TRACK_Y, 0.0];
        let om = [ORIGIN_X, -TRACK_Y, 0.0];
        let (i0, i1) = (I0 - 30, I0 + 50);
        let mut out = vec![strip(0x5300_0410, ol, 0.0, i0, i1, N, 1, 0, alpha), strip(0x5300_0411, om, 0.0, i0, i1, N, 1, 0, alpha)];
        out.push(self.light.tile(0x5300_0412, ol, alpha).0);
        out.push(self.matter.tile(0x5300_0413, om, alpha).0);
        // where light is, marked faintly on matter's track: the gap at a glance
        let xl = x_of(self.light.run.tier().ld_mean()) as f32;
        let mut m = Instance::new(Kind::Rod, [xl, 0.0, 0.0], [0.08, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 120]);
        m.aux = [xl, 0.0, 2.2];
        let mut params = PARAMS_NEUTRAL;
        params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        out.push(Tile { id: 0x5300_0414, origin: om, version: 1, layer: 1, screen: false, params, marks: vec![m, Instance::new(Kind::Disc, [xl, 0.0, 0.01], [0.42, 0.0, 0.0]).colour([SAGE[0], SAGE[1], SAGE[2], 110])] });
        out
    }
}

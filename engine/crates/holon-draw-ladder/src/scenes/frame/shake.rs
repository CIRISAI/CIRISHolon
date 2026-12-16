//! Scene 16, the first frame's shake: the first frame shakes space itself, as well as filling it.
//!
//! The read is FIRST-HEAT-3's tensor arm (`conformance/omega/FIRST_HEAT3_B3_RESULTS.md`): the walk
//! carries each tensor helicity as general relativity's radiation-era mode (on the kernel, to
//! `2.6e-13` over a million frames); what the first frame leaves today is a thermal hum of
//! gravitons at `0.70202` K, whose strain power at the pivot is `7.1009e-82`, `1.327e-71` of the
//! bound a telescope can reach, `5.3502e-11`. The stake's branch at a cell of one is B-HOT-QUIET.
//!
//! The picture, beat by beat. 1 and 2: the shake as two massless pulses, one for each of its two
//! twists, on strips of cells, each drawn by its own instance of the kernel's tier LADDER at a
//! hop of one with `a = 1` (one cell a frame, never turning), bit for bit, as light is drawn in
//! what mass is (slots 4 and 0). 3: the view pulls back along the zoom, so the cells shrink and
//! the pulses with them: space growing. 4 and 5: the banked run's two numbers as two marks, a
//! bar for what a telescope can reach and the hum beside it, which at `1.3e-71` of that bar is a
//! single dot.
use super::kscene::{strip, Player, Script, Seg};
use super::kwalk::{beat_start, init, x_of, I0, N};
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source};
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile};

pub const SCENE: u8 = 16;
/// The rung's span: the start of what was the counted gap, 0.4 decades of it.
pub const SHAKE_LO: f64 = super::FIRST_TOP; // -33.9
pub const SHAKE_HI: f64 = super::SHAKE_TOP; // -33.5
/// `log10` of the scene's unit in metres: one unit is one cell of the picture.
pub const SHAKE_UNIT: i32 = -32;
/// The zoom held through beats 1 and 2, and the zoom the view pulls back to in beat 3.
pub const Z_NEAR: f64 = -33.86;
pub const Z_FAR: f64 = -33.52;
/// Frames a second, and how far apart the two twists' tracks stand (cells).
pub const FPS: f64 = 1.2;
pub const TRACK_Y: f64 = 1.6;
/// Where the camera sits: the pulses start a few cells left of the middle.
const ORIGIN_X: f64 = 145.5;

/// FIRST-HEAT-3 arm B3's banked read (`conformance/omega/FIRST_HEAT3_B3_RESULTS.md`).
pub const Q_PIVOT: f64 = 7.1009e-82;
pub const Q_BAR: f64 = 5.3502e-11;
pub const Q_RATIO: f64 = 1.327e-71;
pub const R_EQUIV: f64 = 4.78e-73;
pub const T_GRAVITON_K: f64 = 0.70202;
pub const DELTA_N_EFF: f64 = 0.01938;

const BONE: [u8; 3] = [237, 233, 223];
const SKY: [u8; 3] = [138, 178, 214];
const AMBER: [u8; 3] = [212, 154, 54];

/// The STYLE both tracks set: cells no taller than a cell and a half, the holon just above, the
/// lone walker's colour (PAINT 3) light blue for one twist and bone for the other.
fn style(colour: [u8; 3]) -> Vec<Call> {
    let rgba = colour[0] as u32 | (colour[1] as u32) << 8 | (colour[2] as u32) << 16 | 255 << 24;
    vec![Call::StyleReset, Call::SetBudget(2048), Call::Style(1, 1.4), Call::Style(3, 0.86), Call::Style(7, 0.42), Call::Style(8, 2.3), Call::Paint(3, rgba)]
}

fn script(colour: [u8; 3]) -> Script {
    // the pulses run through beats 1 to 3; under the two numbers of beats 4 and 5 a fresh pair runs
    // faint from the start again, so they stay in view
    Script { preamble: style(colour), segs: vec![Seg::new(0.0, FPS, vec![init(1, 1, 0, 0, 1, 1.0)]), Seg::new(beat_start(SCENE, 3), FPS, vec![init(1, 1, 0, 0, 1, 1.0)])], cycle: story::reading_hold(SCENE) }
}

fn smooth(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// Story scene 16.
pub struct Shake {
    /// The two twists, slots 4 and 0.
    pub one: Player,
    pub two: Player,
}

impl Shake {
    pub fn new() -> Shake {
        Shake { one: Player::new(0x1600, 4, script(SKY)), two: Player::new(0x1601, 0, script(BONE)) }
    }
    fn t(&self) -> f64 {
        self.one.t
    }
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.t(), story::reading_hold(SCENE))
    }
    /// How far the view has pulled back, 0 to 1, over beat 3.
    fn back_at(t: f64) -> f64 {
        let (b2, b3) = (beat_start(SCENE, 2), beat_start(SCENE, 3));
        smooth((t - b2) / (b3 - b2))
    }
    /// The frames the kernel has taken, and how many cells out the pulse is (its mean from where it started).
    pub fn frames(&self) -> i64 {
        self.one.run.tier().ld_t()
    }
    pub fn out(&self) -> f64 {
        self.one.run.tier().ld_mean() - I0 as f64
    }
    pub fn source(&self) -> Source {
        Source::all(&[self.one.source(), self.two.source()])
    }
    pub fn line_text(&self) -> String {
        format!("frame {} · the shake is {:.0} cell{} out · {}", self.frames(), self.out(), if self.out() == 1.0 { "" } else { "s" }, self.source().words())
    }
}

impl Default for Shake {
    fn default() -> Self {
        Self::new()
    }
}

// #TODO Holon: Carry the two transverse correlations from the first write. Propagate each with the
// same expansion history and check power at the displayed scale.
impl Scene for Shake {
    fn name(&self) -> &'static str {
        "the first frame's shake"
    }
    fn unit(&self) -> i32 {
        SHAKE_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The first frame's shake of space, each of its two twists a massless pulse on the kernel's tier LADDER at a hop of one, one cell a frame; what is left today is FIRST-HEAT-3 arm B3's banked read: a hum of gravitons at 0.70202 K, strain power 7.1009e-82 at the pivot, 1.327e-71 of the 5.3502e-11 a telescope can reach (B-HOT-QUIET)."
    }
    fn span(&self) -> (f64, f64) {
        (SHAKE_LO, SHAKE_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.one.advance(dt);
        self.two.advance(dt);
    }
    fn begin(&mut self, _n: u8) {
        self.one.begin();
        self.two.begin();
    }
    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        r.push(Readout { label: "cells the shake has gone", value: self.out(), unit: "cells", engine_fn: "kernel tier LADDER, ld_mean" });
        r.push(Readout { label: "the hum's strain power at the pivot", value: Q_PIVOT, unit: "", engine_fn: "FIRST-HEAT-3 arm B3, banked read" });
        r.push(Readout { label: "what a telescope can reach", value: Q_BAR, unit: "", engine_fn: "FIRST-HEAT-3 stake, the bound" });
        r.push(Readout { label: "the hum over what a telescope can reach", value: Q_RATIO, unit: "", engine_fn: "FIRST-HEAT-3 arm B3, banked read" });
        r.push(Readout { label: "the hum's temperature today", value: T_GRAVITON_K, unit: "K", engine_fn: "FIRST-HEAT-3 arm B3, banked read" });
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.source().code())
    }
    fn travel(&self) -> Option<(f64, f64, f64)> {
        Some((Z_NEAR, Z_FAR, story::reading_hold(SCENE)))
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.one.rail.set(Some(t));
        self.two.rail.set(Some(t));
        Some(Z_NEAR + (Z_FAR - Z_NEAR) * Self::back_at(t))
    }
    /// The spotlight on what each sentence names: the shake's pulse (beats 1 to 3), then the faint
    /// hum, the dot at the bar's start (beats 4 and 5).
    fn spotlight(&self, _z: f64, view: &View, beat: usize) -> Option<[f32; 3]> {
        let d = view.dpr as f32;
        if beat <= 2 {
            let x = x_of(self.one.run.tier().ld_mean());
            let o = [ORIGIN_X, TRACK_Y, 0.0];
            let [px, py] = view.project([x + o[0], o[1], 1.0 + o[2]])?;
            return Some([px as f32, py as f32, 26.0 * d]);
        }
        let w = ((view.width - view.inset_right) as f32 * 0.75).min(560.0 * d);
        let x0 = 0.5 * ((view.width - view.inset_right) as f32 - w);
        let y2 = crate::SAY_TOP * d + 6.0 * d + 60.0 * d;
        Some([x0 + 2.0 * d, y2 + 9.0 * d, 12.0 * d])
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let mut labels = Vec::new();
        let mut marks = Vec::new();
        let x = x_of(self.one.run.tier().ld_mean());
        let o1 = [ORIGIN_X, TRACK_Y, 0.0];
        let o2 = [ORIGIN_X, -TRACK_Y, 0.0];
        if b <= 2 {
            if let Some(l) = label_at(view, [x, 0.0, 3.0], o1, "one twist", 0.0, -20.0, SKY) {
                labels.push(l);
            }
            if let Some(l) = label_at(view, [x, 0.0, -0.4], o2, "the other twist", 0.0, 18.0, BONE) {
                labels.push(l);
            }
            if b == 1 {
                if let Some(l) = label_at(view, [x - 3.0, 0.0, -0.4], o2, "one cell a frame", 0.0, 44.0, BONE) {
                    labels.push(l);
                }
            }
        } else {
            // the banked run's two numbers: a bar for what a telescope can reach, and the hum beside
            // it, a single dot at 1.3e-71 of the bar
            let d = view.dpr as f32;
            let w = ((view.width - view.inset_right) as f32 * 0.75).min(560.0 * d);
            let x0 = 0.5 * ((view.width - view.inset_right) as f32 - w);
            let y = crate::SAY_TOP * d + 6.0 * d; // below the band the page keeps for its controls
            let mut bar = Instance::new(Kind::Quad, [x0 + 0.5 * w, y + 9.0 * d, 0.0], [w, 18.0 * d, 0.0]).colour([BONE[0], BONE[1], BONE[2], 210]);
            bar.aux[0] = 4.0 * d;
            marks.push(bar);
            labels.push(crate::Label { at: Some([x0 + 0.5 * w, y + 9.0 * d]), text: format!("what a telescope can reach: {Q_BAR:.4e}"), x: x0, y: y + 22.0 * d, align: -1, style: holon_draw::ui::HEADING, colour: [BONE[0], BONE[1], BONE[2], 240] });
            let y2 = y + 60.0 * d;
            marks.push(Instance::new(Kind::Disc, [x0 + 2.0 * d, y2 + 9.0 * d, 0.0], [2.0 * d, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 255]));
            labels.push(crate::Label { at: Some([x0 + 2.0 * d, y2 + 9.0 * d]), text: format!("the hum today: {Q_PIVOT:.4e}, {Q_RATIO:.3e} of the bar"), x: x0, y: y2 + 22.0 * d, align: -1, style: holon_draw::ui::HEADING, colour: [AMBER[0], AMBER[1], AMBER[2], 240] });
            labels.push(crate::Label { at: None, text: "the engine's banked run".into(), x: x0, y: y2 + 44.0 * d, align: -1, style: holon_draw::ui::HEADING, colour: [150, 160, 154, 230] });
        }
        Overlay { marks, labels }
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let o1 = [ORIGIN_X, TRACK_Y, 0.0];
        let o2 = [ORIGIN_X, -TRACK_Y, 0.0];
        let (i0, i1) = (I0 - 40, I0 + 60);
        // the pulses go faint behind the two numbers in beats 4 and 5
        let a = alpha * if self.beat() >= 3 { 0.45 } else { 1.0 };
        let mut out = vec![strip(0x5300_1610, o1, 0.0, i0, i1, N, 1, 0, a), strip(0x5300_1611, o2, 0.0, i0, i1, N, 1, 0, a)];
        out.push(self.one.tile(0x5300_1612, o1, a).0);
        out.push(self.two.tile(0x5300_1613, o2, a).0);
        out
    }
}

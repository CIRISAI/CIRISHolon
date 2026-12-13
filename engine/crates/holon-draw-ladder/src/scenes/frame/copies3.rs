//! Scene 14, three copies: three running base kernels in the walk's own 3D shape, then the read on
//! one of them, along the line.
//!
//! Beats 0 and 1 ("Each frame moves a thing one cell in each of three directions." / "So a thing
//! lands on every third cell."): one copy of the base kernel's 3D walk on the cycled beat (tier
//! S1P, `engine/kernel/SPEC_S1P.md`: `w3_init`, `w3_cycle(1)`, `w3_frame`) grows from one site;
//! the line through the three directions, `(1, 1, 1)`, is drawn, with the cells it lands on, one
//! cell along each direction a frame. Beat 2 ("The cells in between hold two more copies of
//! it."): the other two copies appear, each its own kernel running the same calls, interleaved
//! along that line at a third and two thirds of a cell. Beats 3 to 5: the view turns to look along
//! the line and hands over, by a fade in the same three colours, to the tier LADDER's walk at a hop
//! of three with the lanes apart (`kwalk`): the read's comb on one lane, that copy turning and
//! slowing, the other two running on, then `ld_set_cls` moving the read.
//!
//! Why the read is shown along the line and not in 3D: the base kernel's 3D walk carries no mass
//! term. A 3D mass needs a thing, its mirror and the read between them: the consolidator, a
//! fourth kernel beside the three, which is the next tier.
//!
//! Copy `r` is slot `r + 1` of the tier bus (`crate::tier`): three runs of the same script, three
//! referees natively and three instances of `kernel.wasm` on the page, each drawn from its own
//! bytes as its own tile, offset `2 r / 3` half-cells along `(1, 1, 1)` and tinted with the class
//! colour through the tile's settings. Each copy is run to frame 8, 4,914 marks (4,913 lit sites
//! and the holon), under a budget of 4,915 a copy, so no mark is ever cut: 14,742 boxes for the
//! three, which a phone draws.
use super::kscene::{Player, Script, Seg};
use super::kwalk::{beat_start, Walk, COPIES_HI, COPIES_LO, COPIES_UNIT};
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source};
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_DIM};

pub const SCENE: u8 = 14;
/// Frames each copy runs, and the marks budget that never cuts one at that frame.
pub const FRAMES_3D: i32 = 8;
pub const BUDGET_3D: i32 = 4915;
/// The work budget that keeps the kernel's walk fine (SPEC_S1 section 3).
pub const WORK_3D: i32 = 262_144;
/// The zoom and the pose of the 3D half, and of the half along the line.
pub const Z_3D: f64 = -20.22;
pub const Z_LINE: f64 = -20.4;
pub const POSE_3D: (f64, f64) = (0.72, 0.5);
pub const POSE_LINE: (f64, f64) = (-std::f64::consts::FRAC_PI_2, 1.05);
/// Seconds the turn and the fade take, from the start of beat 3.
pub const TURN_S: f64 = 1.4;

/// The tile fades of the boxes and of the holon, the stand-alone page's (`kernel3d.html`).
pub const BOX_FADE: f64 = 45.0;
pub const HOLON_FADE: f64 = 0.035;

const CLASS: [[u8; 3]; 3] = [[224, 122, 95], [130, 179, 102], [106, 155, 204]];
const BONE: [u8; 3] = [237, 233, 223];

/// The frame the copies stand at while they are shown apart, and how far apart they stand
/// (half-cells along each axis, copy `r` at `(r - 1) x APART`): the stand-alone page's
/// composition (`docs/holon-draw/checks/kernel3d.html`), at a size the phone shows whole.
pub const FRAME_APART: i32 = 5;
pub const APART: f64 = 12.0;
/// The tile fades of the boxes off the middle layer once the three are together, and on it.
pub const FAINT: f64 = 4.0;

/// Beat 2's steps, seconds from its start: the two copies fade in as the three move apart, stand
/// apart, slide together, then all three run on to frame 8.
const APPEAR: (f64, f64) = (0.0, 0.6);
const SLIDE: (f64, f64) = (0.9, 1.9);
const ON: (f64, f64) = (2.0, 2.8);

/// The script every copy runs, the same calls on each kernel: to frame 5 by the end of beat 1,
/// held while the three stand apart and slide together, then on to frame 8.
pub fn script3() -> Script {
    let b2 = beat_start(SCENE, 2);
    Script {
        preamble: vec![Call::W3SetBudget(BUDGET_3D, WORK_3D)],
        segs: vec![
            Seg::new(0.0, FRAME_APART as f64 / b2 * 1.0001, vec![Call::W3Init, Call::W3Cycle(1)]),
            Seg::new(b2, 0.0, vec![]),
            Seg::new(b2 + ON.0, (FRAMES_3D - FRAME_APART) as f64 / (ON.1 - ON.0) * 1.0001, vec![]),
            Seg::new(b2 + ON.1, 0.0, vec![]),
        ],
        cycle: story::reading_hold(SCENE),
    }
}

fn smooth(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// Story scene 14.
pub struct Copies3 {
    /// The three copies, slots 1 to 3.
    pub three: [Player; 3],
    /// The half along the line, on the tier LADDER (slot 0).
    pub line: Walk,
}

impl Copies3 {
    pub fn new() -> Copies3 {
        Copies3 { three: [0, 1, 2].map(|r| Player::new(0x1400 + r, r + 1, script3())), line: Walk::copies() }
    }

    fn t(&self) -> f64 {
        self.line.player.t
    }
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.t(), story::reading_hold(SCENE))
    }
    /// How far the handover from the 3D copies to the line has gone, 0 to 1.
    pub fn handover(&self) -> f64 {
        smooth((self.t() - beat_start(SCENE, 3)) / TURN_S)
    }
    fn at(&self, t: f64) -> f64 {
        smooth((t - beat_start(SCENE, 3)) / TURN_S)
    }

    /// How far apart the three stand (1 apart, 0 together), and how far the layers off the middle
    /// have faded once they are together (0 not at all, 1 to FAINT).
    pub fn apart(&self) -> (f64, f64) {
        let u = self.t() - beat_start(SCENE, 2);
        if u < 0.0 {
            return (0.0, 0.0);
        }
        let out = smooth((u - APPEAR.0) / (APPEAR.1 - APPEAR.0));
        let back = smooth((u - SLIDE.0) / (SLIDE.1 - SLIDE.0));
        (out * (1.0 - back), back)
    }

    /// The frame each copy is on, and its cells digest (the kernel's when its bytes are drawn).
    pub fn copies(&self) -> [(u64, Option<u64>); 3] {
        [0, 1, 2].map(|r| (self.three[r].run.walk3().map_or(0, |k| k.t()), self.three[r].run.cells_digest()))
    }
    /// Where the three copies' bytes come from.
    pub fn source3(&self) -> Source {
        Source::all(&[0, 1, 2].map(|r| self.three[r].source()))
    }

    pub fn line_text(&self) -> String {
        if self.handover() >= 0.5 {
            return self.line.line_text();
        }
        let c = self.copies();
        let src = self.source3().words();
        let hex = |d: Option<u64>| d.map_or("…".to_string(), |d| format!("{:08x}", d >> 32));
        if self.beat() < 2 {
            format!("frame {} · one copy · digest {} · {src}", c[0].0, hex(c[0].1))
        } else if c.iter().all(|x| x.1 == c[0].1 && x.0 == c[0].0) {
            format!("frame {} · three copies, one digest {} · {src}", c[0].0, hex(c[0].1))
        } else {
            format!("frame {} · three copies, digests differ · {src}", c[0].0)
        }
    }

    /// The scene's own marks: the line through the three directions and the cells a copy lands
    /// on along it, one a frame (half-cells: one cell along each direction is 2).
    fn guide(&self, alpha: f64) -> Tile {
        let n = FRAMES_3D as f32;
        let mut marks = Vec::new();
        let mut rod = Instance::new(Kind::Rod, [-2.0 * n - 1.0; 3], [0.3, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 230]);
        rod.aux = [2.0 * n + 1.0; 3];
        marks.push(rod);
        for k in -(FRAMES_3D)..=FRAMES_3D {
            let p = 2.0 * k as f32;
            marks.push(Instance::new(Kind::Sphere, [p, p, p], [0.5, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 255]));
        }
        let mut params = holon_draw::PARAMS_NEUTRAL;
        params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        Tile { id: 0x5300_1400, origin: [0.0; 3], version: 1, layer: 1, screen: false, params, marks }
    }
}

impl Default for Copies3 {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Copies3 {
    fn name(&self) -> &'static str {
        "three copies"
    }
    fn unit(&self) -> i32 {
        COPIES_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "Three base kernels side by side, each the 3D walk on the cycled beat (tier S1P, kernel.wasm), the same calls on each and one digest; then, along the line through the three directions, the walk at a hop of three on the kernel's tier LADDER: each class carries a copy (ForcedThree.lean) and the read on one class gives that copy alone its turns."
    }
    fn span(&self) -> (f64, f64) {
        (COPIES_LO, COPIES_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.line.advance(dt);
        for p in self.three.iter_mut() {
            p.advance(dt);
        }
    }
    fn begin(&mut self, n: u8) {
        self.line.begin(n);
        for p in self.three.iter_mut() {
            p.begin();
        }
    }
    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = self.line.readouts(z, width_px);
        let c = self.copies();
        r.push(Readout { label: "the frame each 3D copy is on", value: c[0].0 as f64, unit: "frames", engine_fn: "kernel tier S1P, w3_t" });
        r.push(Readout { label: "3D copies whose cells digest is the first's", value: c.iter().filter(|x| x.1 == c[0].1).count() as f64, unit: "of three", engine_fn: "kernel tier S1P, w3_cells_digest" });
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(if self.handover() >= 0.5 { self.line.player.source() } else { self.source3() }.code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.line.player.rail.set(Some(t));
        for p in &self.three {
            p.rail.set(Some(t));
        }
        Some(Z_3D + (Z_LINE - Z_3D) * self.at(t))
    }
    fn pose_at(&self, t: f64) -> Option<(f64, f64)> {
        let u = self.at(t);
        Some((POSE_3D.0 + (POSE_LINE.0 - POSE_3D.0) * u, POSE_3D.1 + (POSE_LINE.1 - POSE_3D.1) * u))
    }
    fn overlay(&self, z: f64, view: &View) -> Overlay {
        let h = self.handover();
        if h >= 0.5 {
            return self.line.overlay(z, view);
        }
        let b = self.beat();
        let mut labels = Vec::new();
        let mut put = |p: [f64; 3], text: &str, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, [0.0; 3], text, 0.0, dy, c) {
                labels.push(l);
            }
        };
        let f = self.copies()[0].0 as f64;
        let end = 2.0 * FRAMES_3D as f64 + 1.0;
        put([end, end, end], "the line through the three directions", -22.0, BONE);
        if b >= 1 && f >= 1.0 {
            put([2.0 * f, 2.0 * f, 2.0 * f], "it lands here", 18.0, BONE);
        }
        if b < 2 {
            put([0.0, 0.0, -10.0], "one copy", 0.0, CLASS[0]);
        } else {
            // the three named beside their shapes while apart, and down the line once together
            let (apart, _) = self.apart();
            for (r, name) in ["copy one", "copy two", "copy three"].iter().enumerate() {
                let o = 2.0 * r as f64 / 3.0 + (r as f64 - 1.0) * APART * apart;
                let below = -(2.0 * FRAME_APART as f64 + 2.0) - 3.0 * r as f64 * (1.0 - apart);
                put([o, o, o + below], name, 0.0, CLASS[r]);
            }
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let h = self.handover();
        let mut out = Vec::new();
        // the half along the line, faded in as the 3D half fades out
        let mut line = self.line.tiles(z, clock, alpha);
        for t in line.iter_mut() {
            t.params[PARAM_DIM + 3] *= h as f32;
        }
        if h > 0.01 {
            out.extend(line);
        }
        let a3 = alpha * (1.0 - h);
        let appear = smooth((self.t() - beat_start(SCENE, 2)) / 1.0);
        if a3 > 0.01 {
            out.push(self.guide(a3 * if self.beat() < 3 { 1.0 } else { 0.5 }));
        }
        let (apart, together) = self.apart();
        for r in 0..3usize {
            let o = 2.0 * r as f64 / 3.0 + (r as f64 - 1.0) * APART * apart;
            let a = a3 * if r == 0 { 1.0 } else { appear };
            let (t, _) = self.three[r].tile(0x5300_1410 + r as u64, [o, o, o], a);
            if a <= 0.01 {
                continue;
            }
            // the kernel's records as they stand, cut (read, not changed) into three tiles: the
            // boxes off the middle layer, the middle layer's (the kernel's layer at z = 0), and
            // the holon (the last record), each tinted with the class colour
            let c = CLASS[r];
            let mut boxes = t;
            let holon = boxes.marks.pop();
            for k in 0..3 {
                boxes.params[PARAM_DIM + k] = c[k] as f32 / 255.0;
            }
            let (mid, rest): (Vec<Instance>, Vec<Instance>) = boxes.marks.drain(..).partition(|m| m.pos[2] == 0.0);
            let fade = BOX_FADE - (BOX_FADE - FAINT) * together;
            let mut rest_t = boxes.clone();
            rest_t.marks = rest;
            // a lit site's alpha is the kernel's sqrt of its weight, a few hundredths: the tile's
            // fade lifts all of them alike, as the stand-alone page does (FULL = 45, FAINT = 4)
            rest_t.params[PARAM_DIM + 3] = (a * fade) as f32;
            let mut mid_t = boxes;
            mid_t.id += 4;
            mid_t.layer = 2;
            mid_t.marks = mid;
            mid_t.params[PARAM_DIM + 3] = (a * BOX_FADE) as f32;
            if let Some(hm) = holon {
                let mut ht = mid_t.clone();
                ht.id += 4;
                ht.marks = vec![hm];
                ht.params[PARAM_DIM + 3] = (a * HOLON_FADE) as f32;
                out.push(ht);
            }
            out.push(rest_t);
            out.push(mid_t);
        }
        out
    }
}

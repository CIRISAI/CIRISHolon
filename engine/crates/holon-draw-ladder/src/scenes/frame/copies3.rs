//! Scene 14, three copies: three running base kernels in the walk's own 3D shape, then the read on
//! one of them, along the line.
//!
//! Beats 0 and 1 ("Each frame moves a thing one cell in each of three directions." / "So a thing
//! lands on every third cell."): one copy of the base kernel's 3D walk on the cycled beat (tier
//! S1P, `engine/kernel/SPEC_S1P.md`: `w3_init`, `w3_cycle(1)`, `w3_frame`) grows from one site;
//! the line through the three directions, `(1, 1, 1)`, is drawn, with the cells it lands on, one
//! cell along each direction a frame. Beat 2 ("The cells in between hold two more copies of
//! it."): the other two copies appear well apart along that line, each its own kernel running the
//! same calls, each bright in its colour and named; that holds for a third of the beat; they
//! slide together, interleaved along the line at a third and two thirds of a cell, and the view
//! comes round face-on to one layer, bright in all three colours, the rest faint: three copies,
//! one finer lattice. Beats 3 to 5: the view turns to look along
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
//! colour through the tile's settings. Each copy is run to frame 3, 325 marks (324 lit sites and
//! the holon), a size at which the three stand apart on a phone, under a budget of 4,915 a copy,
//! so no mark is ever cut.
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
pub const FRAMES_3D: i32 = 3;
pub const BUDGET_3D: i32 = 4915;
/// The work budget that keeps the kernel's walk fine (SPEC_S1 section 3).
pub const WORK_3D: i32 = 262_144;
/// The zoom of the half along the line, and the poses: the 3D half looks across the line
/// through the three directions (it runs left to right), face-on to a layer once the three are
/// together, then along the line.
pub const Z_LINE: f64 = -20.4;
/// The zoom when the whole span is shown (at the rung's coarse edge) and when closest.
pub const Z_WIDE: f64 = -20.22;
pub const Z_CLOSE: f64 = -20.86;
pub const POSE_3D: (f64, f64) = (-std::f64::consts::FRAC_PI_4, 0.45);
pub const POSE_FACE: (f64, f64) = (-std::f64::consts::FRAC_PI_4, 1.45);
pub const POSE_LINE: (f64, f64) = (-std::f64::consts::FRAC_PI_2, 1.05);
/// Seconds the turn and the fade take, from the start of beat 3.
pub const TURN_S: f64 = 1.4;

/// The tile fades of the boxes and of the holon, the stand-alone page's (`kernel3d.html`), and of
/// the layers off the bright one once the three are together (raised from its 4 so the shape reads).
pub const BOX_FADE: f64 = 45.0;
pub const HOLON_FADE: f64 = 0.035;
pub const FAINT: f64 = 15.0;

/// Beat 2's steps, seconds from its start: the three move apart as the two new ones appear, stand
/// apart a third of the beat, slide together, and the view comes round face-on to the layer.
const APPEAR: (f64, f64) = (0.0, 0.35);
const SLIDE: (f64, f64) = (1.0, 2.0);
const FACE: (f64, f64) = (1.7, 2.4);

const CLASS: [[u8; 3]; 3] = [[224, 122, 95], [130, 179, 102], [106, 155, 204]];
const BONE: [u8; 3] = [237, 233, 223];

/// The script every copy runs, the same calls on each kernel: to frame 3 by the end of beat 1.
pub fn script3() -> Script {
    let b2 = beat_start(SCENE, 2);
    // frame 1 at 0.4 s, so beat 0 shows the shape already grown once; frames 2 and 3 by a second
    // before beat 2
    Script {
        preamble: vec![Call::W3SetBudget(BUDGET_3D, WORK_3D)],
        segs: vec![
            Seg::new(0.0, 2.5, vec![Call::W3Init, Call::W3Cycle(1)]),
            Seg::new(0.41, (FRAMES_3D - 1) as f64 / (b2 - 1.41) * 1.0001, vec![]),
            Seg::new(b2 - 1.0, 0.0, vec![]),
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
    /// The last view's free width and height, device pixels, and its pixel ratio: the camera fits
    /// the shape to them.
    width: std::cell::Cell<(f64, f64, f64)>,
}

impl Copies3 {
    pub fn new() -> Copies3 {
        Copies3 { three: [0, 1, 2].map(|r| Player::new(0x1400 + r, r + 1, script3())), line: Walk::copies(), width: std::cell::Cell::new((780.0, 1100.0, 2.0)) }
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

    /// Beat 2's state at `t`: how far apart the three stand (1 apart, 0 together), how far they
    /// have come together (0 to 1), and how far the view has come round face-on to the layer.
    pub fn phase_at(t: f64) -> (f64, f64, f64) {
        let u = t - beat_start(SCENE, 2);
        if u < 0.0 {
            return (0.0, 0.0, 0.0);
        }
        let out = smooth((u - APPEAR.0) / (APPEAR.1 - APPEAR.0));
        let together = smooth((u - SLIDE.0) / (SLIDE.1 - SLIDE.0));
        let face = smooth((u - FACE.0) / (FACE.1 - FACE.0));
        (out * (1.0 - together), together, face)
    }
    pub fn phase(&self) -> (f64, f64, f64) {
        Self::phase_at(self.t())
    }

    /// How far apart the three stand at full apart, half-cells along each axis: as far as the
    /// window holds them (the shape at frame 3 is 13 half-cells across), more on a desk.
    pub fn apart_step(&self) -> f64 {
        let (w, h, _) = self.width.get();
        let px = Self::px_at(Z_WIDE);
        let across = ((w * 0.85 / px) * 0.5 - 9.2) / 1.414;
        let up = ((h * 0.8 / px) - 1.25 * (4.0 * FRAMES_3D as f64 + 1.0)) / 1.8;
        across.min(up).clamp(8.0, 18.0)
    }
    /// Device pixels a unit (a half-cell) spans at zoom `z`.
    fn px_at(z: f64) -> f64 {
        10f64.powf(COPIES_UNIT as f64 - z)
    }
    /// Copy `r`'s place: its third of a cell along `(1, 1, 1)`, and apart.
    fn offset(&self, r: usize, apart: f64) -> f64 {
        2.0 * r as f64 / 3.0 + (r as f64 - 1.0) * self.apart_step() * apart
    }

    /// The zoom that fits the 3D picture at `t` into the window: the shape at its frame, the
    /// three apart, or the one layer face-on; then on to the line's zoom.
    fn zoom3(&self, t: f64) -> f64 {
        let (w, h, dpr) = self.width.get();
        let phone = w / dpr < 700.0;
        let (tw, th) = (w * if phone { 0.85 } else { 0.6 }, h * 0.8);
        let f = (self.frames_at(t) as f64).max(1.0);
        // the shape's width and height on the screen: a cube seen from its corner side
        let side = 4.0 * f + 1.0;
        let (apart, _, face) = Self::phase_at(t);
        let step = self.apart_step() * apart;
        let (w3, h3) = (1.414 * side + 2.0 * 1.414 * step, 1.25 * side + 2.0 * 0.9 * step);
        let layer = 1.414 * (4.0 * FRAMES_3D as f64 + 1.0) + 2.0;
        let (ew, eh) = (w3 + (layer - w3) * face, h3 + (layer - h3) * face);
        let px = (tw / ew).min(th / eh);
        (COPIES_UNIT as f64 - px.log10()).clamp(Z_CLOSE, Z_WIDE)
    }

    /// The frame the copies are on at `t` (the script's own count).
    fn frames_at(&self, t: f64) -> i64 {
        let s = &self.three[0].script;
        let i = s.seg_at(t);
        (0..=i).map(|k| s.frames_by_pub(k, t)).sum()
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
            let (apart, together, _) = self.phase();
            let now = if apart > 0.5 { "apart" } else if together < 0.95 { "coming together" } else { "one lattice" };
            format!("frame {} · three copies, one digest {} · {now} · {src}", c[0].0, hex(c[0].1))
        } else {
            format!("frame {} · three copies, digests differ · {src}", c[0].0)
        }
    }

    /// The scene's own marks: the line through the three directions and the cells a copy lands
    /// on along it, one a frame (half-cells: one cell along each direction is 2).
    fn guide(&self, alpha: f64) -> Tile {
        let reach = 2.0 * self.apart_step() + 2.0 * FRAMES_3D as f64 + 4.0;
        let mut marks = Vec::new();
        let mut rod = Instance::new(Kind::Rod, [-reach as f32; 3], [0.22, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 235]);
        rod.aux = [reach as f32; 3];
        marks.push(rod);
        for k in -(FRAMES_3D)..=FRAMES_3D {
            let p = 2.0 * k as f32;
            marks.push(Instance::new(Kind::Sphere, [p, p, p], [0.42, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 255]));
        }
        let mut params = holon_draw::PARAMS_NEUTRAL;
        params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        Tile { id: 0x5300_1400, origin: [0.0; 3], version: 1, layer: 5, screen: false, params, marks }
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
        let z3 = self.zoom3(t);
        Some(z3 + (Z_LINE - z3) * self.at(t))
    }
    fn pose_at(&self, t: f64) -> Option<(f64, f64)> {
        let (_, _, face) = Self::phase_at(t);
        let p = (POSE_3D.0 + (POSE_FACE.0 - POSE_3D.0) * face, POSE_3D.1 + (POSE_FACE.1 - POSE_3D.1) * face);
        let u = self.at(t);
        Some((p.0 + (POSE_LINE.0 - p.0) * u, p.1 + (POSE_LINE.1 - p.1) * u))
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
        let (apart, together, face) = self.phase();
        let end = 2.0 * self.apart_step() + 2.0 * FRAMES_3D as f64 + 3.0;
        if face < 0.5 {
            put([end, end, end], "the line through the three directions", -22.0, BONE);
        }
        if b == 1 && f >= 1.0 {
            put([2.0 * f, 2.0 * f, 2.0 * f], "it lands here", 22.0, BONE);
        }
        if b < 2 {
            put([0.0, 0.0, -2.0 * f - 2.0], "one copy", 18.0, CLASS[0]);
        } else if apart > 0.5 {
            // each named beside its own shape, below it
            for (r, name) in ["copy one", "copy two", "copy three"].iter().enumerate() {
                let o = self.offset(r, apart);
                put([o, o, o - 2.0 * f - 2.0], name, 18.0, CLASS[r]);
            }
        } else if together > 0.6 {
            put([0.0, 0.0, 0.0], "three copies, one finer lattice", if face > 0.5 { -150.0 } else { -110.0 }, BONE);
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles_in(&mut self, z: f64, clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        self.width.set(((view.width - view.inset_right).max(100.0), (view.height - view.inset_bottom).max(100.0), view.dpr.max(0.5)));
        self.tiles(z, clock, alpha)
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
            out.push(self.guide(a3 * (1.0 - self.phase().2)));
        }
        let (apart, together, face) = self.phase();
        let mut mids = Vec::new();
        let mut rests = Vec::new();
        let mut holons = Vec::new();
        for r in 0..3usize {
            let o = self.offset(r, apart);
            let a = a3 * if r == 0 { 1.0 } else { appear };
            let (t, _) = self.three[r].tile(0x5300_1410 + r as u64, [o, o, o], a);
            if a <= 0.01 {
                continue;
            }
            // the kernel's records as they stand, cut (read, not changed) into tiles: the middle
            // layer's boxes (the kernel's layer at z = 0), the layers above it and below it, and
            // the holon (the last record), each tinted with the copy's class colour
            let c = CLASS[r];
            let mut boxes = t;
            let holon = boxes.marks.pop();
            for k in 0..3 {
                boxes.params[PARAM_DIM + k] = c[k] as f32 / 255.0;
            }
            let all: Vec<Instance> = boxes.marks.drain(..).collect();
            let pick = |f: &dyn Fn(f32) -> bool| all.iter().filter(|m| f(m.pos[2])).copied().collect::<Vec<Instance>>();
            let (mid, above, below) = (pick(&|z| z == 0.0), pick(&|z| z > 0.0), pick(&|z| z < 0.0));
            // a lit site's alpha is the kernel's sqrt of its weight, a few hundredths: a tile's
            // fade lifts all of them alike. Apart, every layer is bright; together, the layers
            // off the middle go faint, and the ones above it (between the eye and the bright
            // layer once the view is face-on) fade away as the view comes round
            let off = BOX_FADE - (BOX_FADE - FAINT) * together;
            let tile_of = |marks: Vec<Instance>, id: u64, layer: u8, fade: f64| {
                let mut t = boxes.clone();
                t.id = id;
                t.layer = layer;
                t.marks = marks;
                t.params[PARAM_DIM + 3] = (a * fade) as f32;
                t
            };
            // the bright layer of all three first, then the faint layers over and beside it: no
            // copy's bright layer is hidden behind another's faint one
            mids.push(tile_of(mid, 0x5300_1420 + r as u64, 1, BOX_FADE));
            if off * (1.0 - face) > 0.05 {
                rests.push(tile_of(above, 0x5300_1430 + r as u64, 2, off * (1.0 - face)));
            }
            rests.push(tile_of(below, 0x5300_1440 + r as u64, 3, off));
            if let Some(hm) = holon {
                if together < 0.99 {
                    holons.push(tile_of(vec![hm], 0x5300_1450 + r as u64, 4, HOLON_FADE * (1.0 - together)));
                }
            }
        }
        out.extend(mids);
        out.extend(rests);
        out.extend(holons);
        out
    }
}

//! Scene 14, three copies: the three copies of the walk in its own 3D shape, each a thing and its
//! mirror, and the read on one of them, all from one kernel, the tier COPIES
//! (`engine/kernel/SPEC_COPIES.md`, `kernel_copies.wasm`, slot 5 of the tier bus).
//!
//! Beats 0 and 1 ("Each frame moves a thing one cell in each of three directions." / "So a thing
//! lands on every third cell."): copy 0 grows from one site on the cycled beat (S1P's walk, in
//! every bit), with the line through the three directions, `(1, 1, 1)`, and the cells it lands on.
//! Beat 2 ("The cells in between hold two more copies of it."): the other two copies appear well
//! apart along that line, each bright in its colour and named; they slide together to their
//! thirds of a cell, and the view comes round face-on to one layer, bright in all three colours,
//! the rest faint: three copies, one finer lattice, alike in every bit. Beat 3 ("One read sits on
//! one copy and gives it its mass."): the read sits on copy 0 at the beat's two ends
//! (`MirrorCarrier.carrier`, `E diag(P, P^dagger) E`); at the beat's start it turns part of copy
//! 0's thing into its mirror, drawn as its own block in the mirror's paint, and between the ends
//! the travel alone runs; the view turns back to see the mirror's cloud. Beats 4 and 5 ("The other
//! two get none." / "That is why matter comes in three families, with one heavy."): the read
//! stays on copy 0 for a second beat; the other two copies run on exactly as they were
//! (`OneClass.one_class_read`), their thing lanes S1P's in every bit, and hold no mirror. Through
//! beat 5 the run is taken back to its start a frame at a time from the tier's log of each beat's
//! read: copies two and three return in every bit, copy one to the gates' bound.
//!
//! One run, one call stream, one mark list. The kernel writes each copy at its third of a cell
//! along `(1, 1, 1)` and splits its list into blocks (the layer through the centre, the layers
//! above, the layers below, the mirror, the holon); the scene cuts its tiles from the block table
//! as the kernel wrote it, moves the copies apart by its own offset, and fades the layers.
use super::kscene::{Player, Script, Seg};
use super::kwalk::{beat_start, COPIES_HI, COPIES_LO, COPIES_UNIT};
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source, COPIES_SLOT};
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_DIM};

pub const SCENE: u8 = 14;
/// Frames the copies take by beat 2 (one beat of the walk), and in all (three beats, the tier's cap).
pub const FRAMES_3D: i32 = 3;
pub const FRAMES_ALL: i32 = 9;
/// The budget that never cuts a mark: MARKS' 41,168 records (SPEC_COPIES section 7, at most 41,157
/// at nine frames).
pub const BUDGET_3D: i32 = 41168;
/// The read's half-angle tangent the scene sends (`cp_set_read`): `theta = 2 atan(0.5)`, so each
/// read turns `sin^2 theta = 0.64` of the copy's thing into its mirror and back. The walk's own
/// value of the read's strength is campaign 44's.
pub const READ_U: f64 = 0.5;
/// The copy the read sits on.
pub const READ_COPY: i32 = 0;
/// The zoom when the whole span is shown (at the rung's coarse edge) and when closest.
pub const Z_WIDE: f64 = -36.22;
pub const Z_CLOSE: f64 = -36.86;
/// The poses: across the line through the three directions, and face-on to a layer once the three
/// are together.
pub const POSE_3D: (f64, f64) = (-std::f64::consts::FRAC_PI_4, 0.45);
pub const POSE_FACE: (f64, f64) = (-std::f64::consts::FRAC_PI_4, 1.45);
/// Seconds the view takes to turn back from face-on, from the start of beat 3.
pub const TURN_S: f64 = 1.4;

/// The tile fades of the boxes and of the holon, and of the layers off the bright one once the
/// three are together.
pub const BOX_FADE: f64 = 45.0;
pub const HOLON_FADE: f64 = 0.035;
pub const FAINT: f64 = 15.0;
/// The mirror block's fade: its weight is a share of the thing's, drawn as bright.
pub const MIRROR_FADE: f64 = 45.0;

/// Beat 2's steps, seconds from its start: the three move apart as the two new ones appear, stand
/// apart a third of the beat, slide together, and the view comes round face-on to the layer.
const APPEAR: (f64, f64) = (0.0, 0.35);
const SLIDE: (f64, f64) = (1.0, 2.0);
const FACE: (f64, f64) = (1.7, 2.4);

const CLASS: [[u8; 3]; 3] = [[224, 122, 95], [130, 179, 102], [106, 155, 204]];
const BONE: [u8; 3] = [237, 233, 223];

/// The scene's call stream on the tier COPIES: the first beat of the walk (frames 1 to 3) by a
/// second before beat 2, no read; the read on copy 0 from beat 3, frames 4 to 6 in beat 3 and 7 to
/// 9 in beat 4; then, through beat 5, the run taken back to its start a frame at a time.
pub fn script3() -> Script {
    let b2 = beat_start(SCENE, 2);
    let b3 = beat_start(SCENE, 3);
    let b4 = beat_start(SCENE, 4);
    let b5 = beat_start(SCENE, 5);
    // three frames within the first 0.9 of each beat
    let per = |a: f64, b: f64| 3.0 / ((b - a) * 0.9);
    let hold = story::reading_hold(SCENE);
    let back_step = (hold - b5 - 0.6) / FRAMES_ALL as f64;
    Script {
        preamble: vec![Call::StyleReset, Call::SetBudget(BUDGET_3D)],
        segs: vec![
            // frame 1 at 0.4 s, so beat 0 shows the shape already grown once; frames 2 and 3 by a
            // second before beat 2
            Seg::new(0.0, 2.5, vec![Call::CpInit(1)]),
            Seg::new(0.41, (FRAMES_3D - 1) as f64 / (b2 - 1.41) * 1.0001, vec![]),
            Seg::new(b2 - 1.0, 0.0, vec![]),
            Seg::new(b3, per(b3, b4), vec![Call::CpSetRead(READ_COPY, READ_U)]),
            Seg::new(b4, per(b4, b5), vec![]),
            Seg::new(b5, 0.0, vec![]),
        ]
        .into_iter()
        // the hold: the run taken back to its start, one frame a step, from the tier's log of each
        // beat's read (SPEC_COPIES section 11); the copies no read touched return in every bit
        .chain((0..FRAMES_ALL).map(|k| Seg::new(b5 + 0.3 + k as f64 * back_step, 0.0, vec![Call::CpBack(1)])))
        .collect(),
        cycle: hold,
    }
}

fn smooth(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// Story scene 14.
pub struct Copies3 {
    /// The run of the tier COPIES (slot 5).
    pub player: Player,
    /// The last view's free width and height, device pixels, and its pixel ratio: the camera fits
    /// the shape to them.
    width: std::cell::Cell<(f64, f64, f64)>,
}

impl Copies3 {
    pub fn new() -> Copies3 {
        Copies3 { player: Player::new(0x1400, COPIES_SLOT, script3()), width: std::cell::Cell::new((780.0, 1100.0, 2.0)) }
    }

    fn t(&self) -> f64 {
        self.player.t
    }
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.t(), story::reading_hold(SCENE))
    }
    /// How far the view has turned back from face-on, 0 to 1, from the start of beat 3.
    fn back_at(t: f64) -> f64 {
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
        let face = smooth((u - FACE.0) / (FACE.1 - FACE.0)) * (1.0 - Self::back_at(t));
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
    /// The page's own offset of copy `r` along `(1, 1, 1)` when the three stand apart (the kernel
    /// already writes each copy at its third of a cell).
    fn apart(&self, r: usize, apart: f64) -> f64 {
        (r as f64 - 1.0) * self.apart_step() * apart
    }

    /// The frame the copies are on, from the tier's own count (`cp_t`).
    pub fn frame(&self) -> i32 {
        self.player.run.copies().map_or(0, |c| c.cp_t())
    }

    /// The zoom that fits the 3D picture at `t` into the window: the shape at its frame, the
    /// three apart, or the one layer face-on.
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
        let layer = 1.414 * side + 2.0;
        let (ew, eh) = (w3 + (layer - w3) * face, h3 + (layer - h3) * face);
        let px = (tw / ew).min(th / eh);
        (COPIES_UNIT as f64 - px.log10()).clamp(Z_CLOSE, Z_WIDE)
    }

    /// The frame the copies are on at `t` (the script's own count).
    fn frames_at(&self, t: f64) -> i64 {
        let s = &self.player.script;
        let i = s.seg_at(t);
        (0..=i).map(|k| s.frames_by_pub(k, t)).sum::<i64>().min(FRAMES_ALL as i64)
    }

    /// Each copy's cells digest (its thing), the kernel's for copy 0 when its bytes are drawn.
    pub fn digests(&self) -> [Option<u64>; 3] {
        let Some(c) = self.player.run.copies() else { return [None; 3] };
        [0, 1, 2].map(|v| Some(c.cp_cells_digest(v, 0) as u64))
    }
    /// The tier's readout slot `k` (SPEC_COPIES section 6).
    pub fn out(&self, k: i32) -> f64 {
        self.player.run.copies().map_or(0.0, |c| c.cp_out(k))
    }
    /// Where the bytes drawn now come from.
    pub fn source3(&self) -> Source {
        self.player.source()
    }

    pub fn line_text(&self) -> String {
        let f = self.frame();
        let src = self.source3().words();
        let hex = |d: Option<u64>| d.map_or("…".to_string(), |d| format!("{:08x}", d >> 32));
        let d = self.digests();
        let alike = self.out(10) == 1.0;
        if self.beat() < 2 {
            format!("frame {f} · one copy · digest {} · {src}", hex(d[0]))
        } else if alike {
            let (apart, together, _) = self.phase();
            let now = if apart > 0.5 { "apart" } else if together < 0.95 { "coming together" } else { "one lattice" };
            format!("frame {f} · three copies, one digest {} · {now} · {src}", hex(d[0]))
        } else {
            format!("frame {f} · read on copy one · mirror {:.3} · {src}", self.out(3 + READ_COPY))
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

// #TODO Holon: Colour the three translation classes by residue and light only transfers measured
// in the joint return. Check against the class projectors.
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
        "One kernel holds the three copies of the 3D walk on the cycled beat as lanes, each a thing and its mirror (tier COPIES, kernel_copies.wasm): each copy's thing is the base kernel's walk in every bit, and the read at the beat's two ends (MirrorCarrier.lean) turns one copy's thing into its mirror while the other two run on exactly as they were (OneClass.lean)."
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
        self.player.advance(dt);
    }
    fn begin(&mut self, _n: u8) {
        self.player.begin();
    }
    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let d = self.digests();
        let mut r = story::view_readouts(z, width_px);
        r.extend([
            Readout { label: "the frame the copies are on", value: self.frame() as f64, unit: "frames", engine_fn: "kernel tier COPIES, cp_t" },
            Readout { label: "copies whose cells digest is copy one's", value: d.iter().filter(|x| **x == d[0]).count() as f64, unit: "of three", engine_fn: "kernel tier COPIES, cp_cells_digest" },
            Readout { label: "the read copy's mirror weight", value: self.out(3 + READ_COPY), unit: "of one", engine_fn: "kernel tier COPIES, cp_out(3)" },
        ]);
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.source3().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.player.rail.set(Some(t));
        Some(self.zoom3(t))
    }
    fn pose_at(&self, t: f64) -> Option<(f64, f64)> {
        let (_, _, face) = Self::phase_at(t);
        Some((POSE_3D.0 + (POSE_FACE.0 - POSE_3D.0) * face, POSE_3D.1 + (POSE_FACE.1 - POSE_3D.1) * face))
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let mut labels = Vec::new();
        let mut put = |p: [f64; 3], text: &str, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, [0.0; 3], text, 0.0, dy, c) {
                labels.push(l);
            }
        };
        let f = self.frame().min(FRAMES_3D) as f64;
        let (apart, together, face) = self.phase();
        let end = 2.0 * self.apart_step() + 2.0 * FRAMES_3D as f64 + 3.0;
        if face < 0.5 && b < 3 {
            put([end, end, end], "the line through the three directions", -22.0, BONE);
        }
        if b == 1 && f >= 1.0 {
            put([2.0 * f, 2.0 * f, 2.0 * f], "it lands here", 22.0, BONE);
        }
        if b < 2 {
            put([0.0, 0.0, -2.0 * f - 2.0], "one copy", 18.0, CLASS[0]);
        } else if b == 2 && apart > 0.5 {
            // each named beside its own shape, below it
            for (r, name) in ["copy one", "copy two", "copy three"].iter().enumerate() {
                let o = 2.0 * r as f64 / 3.0 + self.apart(r, apart);
                put([o, o, o - 2.0 * f - 2.0], name, 18.0, CLASS[r]);
            }
        } else if b == 2 && together > 0.6 {
            put([0.0, 0.0, 0.0], "three copies, one finer lattice", if face > 0.5 { -150.0 } else { -110.0 }, BONE);
        } else if b >= 3 {
            let g = 2.0 * self.frame() as f64 + 2.0;
            put([0.0, 0.0, -g], "copy one, read: its mirror in white", 18.0, CLASS[0]);
            put([0.0, 0.0, g], "copies two and three: no read, no mirror", -18.0, BONE);
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles_in(&mut self, z: f64, clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        self.width.set(((view.width - view.inset_right).max(100.0), (view.height - view.inset_bottom).max(100.0), view.dpr.max(0.5)));
        self.tiles(z, clock, alpha)
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let mut out = Vec::new();
        let appear = smooth((self.t() - beat_start(SCENE, 2)) / 1.0);
        let (apart, together, face) = self.phase();
        if alpha > 0.01 && self.beat() < 3 {
            out.push(self.guide(alpha * (1.0 - face)));
        }
        // the kernel's list as it stands, one tile, cut (read, not changed) by its block table
        let (mut all, _) = self.player.tile(0x5300_1410, [0.0; 3], alpha);
        let records = std::mem::take(&mut all.marks);
        let blocks: [i32; 16] = self.player.run.copies().map_or([0; 16], |c| c.blocks());
        let n = records.len();
        let range = |a: i32, b: i32| -> Vec<Instance> {
            let (a, b) = ((a.max(0) as usize).min(n), (b.max(0) as usize).min(n));
            if a < b {
                records[a..b].to_vec()
            } else {
                Vec::new()
            }
        };
        let mut mids = Vec::new();
        let mut rests = Vec::new();
        let mut mirrors = Vec::new();
        let mut holons = Vec::new();
        for r in 0..3usize {
            let o = self.apart(r, apart);
            let a = alpha * if r == 0 { 1.0 } else { appear };
            if a <= 0.01 {
                continue;
            }
            let b = |k: usize| blocks[5 * r + k];
            // apart, every layer is bright; together, the layers off the middle go faint, and the
            // ones above it (between the eye and the bright layer once the view is face-on) fade
            // away as the view comes round
            let off = BOX_FADE - (BOX_FADE - FAINT) * together;
            let tile_of = |marks: Vec<Instance>, id: u64, layer: u8, fade: f64| {
                let mut t = all.clone();
                t.id = id;
                t.layer = layer;
                t.origin = [o, o, o];
                t.marks = marks;
                t.params[PARAM_DIM + 3] = (a * fade) as f32;
                t
            };
            // the bright layer of all three first, then the faint layers over and beside it: no
            // copy's bright layer is hidden behind another's faint one
            mids.push(tile_of(range(b(0), b(1)), 0x5300_1420 + r as u64, 1, BOX_FADE));
            if off * (1.0 - face) > 0.05 {
                rests.push(tile_of(range(b(1), b(2)), 0x5300_1430 + r as u64, 2, off * (1.0 - face)));
            }
            rests.push(tile_of(range(b(2), b(3)), 0x5300_1440 + r as u64, 3, off));
            let mirror = range(b(3), b(4));
            if !mirror.is_empty() {
                mirrors.push(tile_of(mirror, 0x5300_1460 + r as u64, 1, MIRROR_FADE));
            }
            if together < 0.99 || self.beat() >= 3 {
                holons.push(tile_of(range(b(4), b(4) + 1), 0x5300_1450 + r as u64, 4, HOLON_FADE));
            }
        }
        out.extend(mids);
        out.extend(mirrors);
        out.extend(rests);
        out.extend(holons);
        out
    }
}

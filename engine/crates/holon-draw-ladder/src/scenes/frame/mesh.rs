//! Scenes 1, 3 and 4, the opening of the story, on the mesh: the walk in its own three directions,
//! drawn by the kernel's tier COPIES (`engine/kernel/SPEC_COPIES.md`, `kernel_copies.wasm`, slot 5 of
//! the tier bus), as scene 14 is, and scene 3 by its fork, the tier LINE (`engine/kernel/SPEC_LINE.md`,
//! `kernel_line.wasm`, slot 7). One rung tells the three; the story on rails says which.
//!
//! Scene 1, space and time come in pieces: one thing starts in one cell; each frame it moves one cell
//! along each of the three directions; three frames make a beat; its front is light's, one cell a
//! frame (`StraightLine.step1_one_cell_per_frame`).
//!
//! Scene 3, what a read does: a frame is a travel and then a read. The read looks along one line (the
//! tier LINE's `ln_now`, `E_a`, about `z`): along the line the thing's flavour vector is kept whole,
//! across it fades by the read's keep `3713 / 4225` (`Read.read_mixture` on an empty mirror), and the
//! part that turns is its mirror, drawn in white. Two bars hold the kernel's own numbers at the read.
//!
//! Scene 4, what mass is: the three copies side by side, the read on copy one only
//! (`OneClass.one_class_read`). The two the read does not touch spread at light's pace; the read one
//! keeps its front at one cell a frame while most of it falls behind (the copies' spread,
//! `cp_out(14 ..= 31)`, against their reach, `cp_out(32 ..= 37)`).
//!
//! Nothing here moves a mark. The scene makes the tier's calls; the kernel writes every record; the
//! scene cuts its tiles from the kernel's block table, places each copy by its tile's origin, and
//! puts words beside them.
use super::kscene::{Player, Script, Seg};
use super::kwalk::beat_start;
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source, COPIES_SLOT, LINE_SLOT};
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use crate::Label;
use holon_draw::{Instance, Kind, Tile, PARAM_DIM};

/// The rung's span and unit: the cell's own band, below the land (scene 17).
pub const MESH_LO: f64 = -38.0;
pub const MESH_HI: f64 = -37.25;
pub const MESH_UNIT: i32 = -37;
/// Each scene's home: the whole of nine frames in view (one copy), and the three side by side.
pub const ONE_HOME: f64 = -37.95;
pub const READ_HOME: f64 = -37.8;
pub const MASS_HOME: f64 = -37.7;
/// The pose: the 3D view of scene 14.
pub const POSE: (f64, f64) = (-std::f64::consts::FRAC_PI_4, 0.45);
/// Frames each scene runs to: three beats, the tier's cap.
pub const FRAMES: i32 = 9;
/// The budget that never cuts a mark (SPEC_COPIES section 7).
pub const BUDGET: i32 = 41168;
/// The read's half-angle tangent (`cp_set_read`), scene 14's: each read turns `0.64` of the thing.
pub const READ_U: f64 = 0.5;
/// Scene 3's read on the tier LINE (SPEC_LINE section 4, the research lead's ruling): `u = 1/8` about
/// `z`, so `cc = 63 / 65`, `ss = 16 / 65`, and what lies across keeps `e = 3713 / 4225 = 0.879`.
/// G-LN8 reads these two lines of this file.
pub const LINE_U: f64 = 0.125;
pub const LINE_AXIS: i32 = 2;
/// Seconds after beat 1 starts that the mirror is emptied, the read is made, and the travel begins.
const CLEAR_AT: f64 = 0.0;
const READ_AT: f64 = 0.3;
const TRAVEL_AT: f64 = 0.9;
/// How far apart the three copies stand in scene 4, and the thing and its turned part in scene 3,
/// half-cells along `(1, 1, 0)`, the screen's across at the scene's yaw.
pub const APART: f64 = 26.0;
pub const SPLIT: f64 = 14.0;

const CLASS: [[u8; 3]; 3] = [[224, 122, 95], [130, 179, 102], [106, 155, 204]];
const BONE: [u8; 3] = [237, 233, 223];
const BOX_FADE: f64 = 45.0;
const MIRROR_FADE: f64 = 45.0;

/// Which of the three scenes the rung is telling.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    One,
    Read,
    Mass,
}

impl Mode {
    pub fn scene(self) -> u8 {
        match self {
            Mode::One => 1,
            Mode::Read => 3,
            Mode::Mass => 4,
        }
    }
    fn index(self) -> usize {
        match self {
            Mode::One => 0,
            Mode::Read => 1,
            Mode::Mass => 2,
        }
    }
}

/// The scene's calls on the tier COPIES: an init (and, for scene 4, the read on copy one), then the
/// nine frames spread over the hold, the first by the second beat in scene 1. Scene 3's are on the
/// tier LINE ([`read_script`]).
pub fn script(mode: Mode) -> Script {
    if mode == Mode::Read {
        return read_script();
    }
    let n = mode.scene();
    let hold = story::reading_hold(n);
    let start = match mode {
        Mode::One => beat_start(n, 1),
        _ => 0.3,
    };
    let end = 0.9 * hold;
    let mut open = vec![Call::CpInit(1)];
    if mode != Mode::One {
        open.push(Call::CpSetRead(0, READ_U));
    }
    // the first frame at the start, then the other eight spread to 0.9 of the hold
    let fps = (FRAMES - 1) as f64 / (end - start - 0.4).max(1.0) * 1.0001;
    Script {
        preamble: vec![Call::StyleReset, Call::SetBudget(BUDGET)],
        segs: vec![Seg::new(0.0, 0.0, open), Seg::new(start, 0.0, vec![Call::CpFrame(1)]), Seg::new(start + 0.4, fps, vec![])],
        cycle: hold,
    }
}

/// Scene 3's calls on the tier LINE (SPEC_LINE section 4): start 4, shown at its start through beat
/// 0; at beat 1 the mirror emptied (`ln_clear(0)`), then the read about `z` at `LINE_U` once on copy
/// 0 (`ln_now`); then the nine frames of travel over the rest of the hold.
pub fn read_script() -> Script {
    let n = 3;
    let hold = story::reading_hold(n);
    let b1 = beat_start(n, 1);
    let start = b1 + TRAVEL_AT;
    let end = 0.9 * hold;
    let fps = FRAMES as f64 / (end - start).max(1.0) * 1.0001;
    Script {
        preamble: vec![Call::StyleReset, Call::SetBudget(BUDGET)],
        segs: vec![
            Seg::new(0.0, 0.0, vec![Call::LnInit4]),
            Seg::new(b1 + CLEAR_AT, 0.0, vec![Call::LnClear(0)]),
            Seg::new(b1 + READ_AT, 0.0, vec![Call::LnNow(0, LINE_U, LINE_AXIS)]),
            Seg::new(start, fps, vec![]),
        ],
        cycle: hold,
    }
}

/// Along the line and across it, each over the count, from a tier LINE OUT (SPEC_LINE section 4):
/// `Bz / n` and `sqrt(Bx^2 + By^2) / n` of copy 0.
pub fn along_across(o: &[f64]) -> (f64, f64) {
    let n = o[0] + o[3];
    if n == 0.0 {
        return (0.0, 0.0);
    }
    (o[46] / n, o[44].hypot(o[45]) / n)
}

/// The opening's rung: scenes 1, 3 and 4.
pub struct Mesh {
    pub players: [Player; 3],
    pub mode: Mode,
}

impl Default for Mesh {
    fn default() -> Self {
        Self::new()
    }
}

/// Which scene the rung tells at zoom `z`: each takes the band from halfway to the home below to
/// halfway to the home above.
pub fn mode_at(z: f64) -> Mode {
    if z < 0.5 * (ONE_HOME + READ_HOME) {
        Mode::One
    } else if z < 0.5 * (READ_HOME + MASS_HOME) {
        Mode::Read
    } else {
        Mode::Mass
    }
}

impl Mesh {
    pub fn new() -> Mesh {
        Mesh {
            players: [
                Player::new(0x0100, COPIES_SLOT, script(Mode::One)),
                Player::new(0x0300, LINE_SLOT, script(Mode::Read)),
                Player::new(0x0310, COPIES_SLOT, script(Mode::Mass)),
            ],
            mode: Mode::One,
        }
    }
    fn player(&self) -> &Player {
        &self.players[self.mode.index()]
    }
    fn player_mut(&mut self) -> &mut Player {
        &mut self.players[self.mode.index()]
    }
    pub fn beat(&self) -> usize {
        let n = self.mode.scene();
        story::beat_at(n, self.player().t, story::reading_hold(n))
    }
    /// The tier's readout slot `k` (SPEC_COPIES section 6; on the tier LINE, SPEC_LINE section 2).
    pub fn out(&self, k: i32) -> f64 {
        let r = &self.player().run;
        r.copies().map(|c| c.cp_out(k)).or_else(|| r.line().map(|c| c.cp_out(k))).unwrap_or(0.0)
    }
    /// The frame the copies are on (`cp_t`).
    pub fn frame(&self) -> i32 {
        let r = &self.player().run;
        r.copies().map(|c| c.cp_t()).or_else(|| r.line().map(|c| c.cp_t())).unwrap_or(0)
    }
    /// The read's bars (scene 3): along the line and across it, before and after the read, from the
    /// kernel's OUT just after `ln_clear` and just after `ln_now`. None before the read.
    pub fn read_bars(&self) -> Option<[(f64, f64); 2]> {
        let snaps = &self.players[Mode::Read.index()].run.snaps;
        let now = snaps.iter().rposition(|(c, _)| matches!(c, Call::LnNow(..)))?;
        let clear = snaps[..now].iter().rposition(|(c, _)| matches!(c, Call::LnClear(_)))?;
        Some([along_across(&snaps[clear].1), along_across(&snaps[now].1)])
    }
    /// The share of the thing turned into its mirror (copy 0): `cp_out(3)` over the count.
    pub fn turned(&self) -> f64 {
        let n = self.out(0) + self.out(3);
        if n == 0.0 {
            0.0
        } else {
            self.out(3) / n
        }
    }
    /// Copy `v`'s reach, in cells: the farthest displacement holding any of it (`cp_out(32 + v)`,
    /// half-cells).
    pub fn reach(&self, v: i32) -> f64 {
        0.5 * self.out(32 + v).max(self.out(35 + v))
    }
    /// Copy `v`'s spread, in cells: the square root of its second moment, thing and mirror together
    /// (`cp_out(14 ..= 31)`, half-cells squared).
    pub fn spread(&self, v: i32) -> f64 {
        let s: f64 = (0..3).map(|a| self.out(14 + 3 * v + a) + self.out(23 + 3 * v + a)).sum();
        0.5 * s.sqrt()
    }
    pub fn source_now(&self) -> Source {
        self.player().source()
    }
    pub fn line_text(&self) -> String {
        let f = self.frame();
        let src = self.source_now().words();
        match self.mode {
            Mode::One => {
                let r = self.reach(0);
                format!("frame {f} · beat {} · front {r:.0} {} out · {src}", f.div_euclid(3) + if f % 3 == 0 { 0 } else { 1 }, if r == 1.0 { "cell" } else { "cells" })
            }
            Mode::Read => match self.read_bars() {
                Some([b, a]) => format!("frame {f} · along kept {:.3} · across kept {:.3} · turned {:.3} · {src}", a.0 / b.0, a.1 / b.1, self.turned()),
                None => format!("frame {f} · before the read · {src}"),
            },
            Mode::Mass => format!("frame {f} · spread: light {:.2}, matter {:.2} cells · {src}", self.spread(1), self.spread(0)),
        }
    }
    /// Where copy `r`'s thing stands: one copy alone at the centre, or, in scene 3, left of its
    /// turned part; in scene 4 the three side by side, across the screen.
    fn origin(&self, r: usize) -> [f64; 3] {
        match self.mode {
            Mode::One => [0.0; 3],
            Mode::Read => [-SPLIT, -SPLIT, 0.0],
            Mode::Mass => {
                let o = (r as f64 - 1.0) * APART;
                [o, o, 0.0]
            }
        }
    }
    /// Where copy `r`'s turned part (its mirror) stands: in scene 3 beside the thing, on its right;
    /// else with the thing.
    fn mirror_origin(&self, r: usize) -> [f64; 3] {
        if self.mode == Mode::Read {
            [SPLIT, SPLIT, 0.0]
        } else {
            self.origin(r)
        }
    }
}

impl Scene for Mesh {
    fn name(&self) -> &'static str {
        "the walk on the mesh"
    }
    fn unit(&self) -> i32 {
        MESH_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The walk in its own three directions on the kernel's tier COPIES (kernel_copies.wasm): one thing from one cell on the cycled beat, one cell a frame along each direction (S1P's walk in every bit); the read at the beat's two ends turns part of it into its mirror (MirrorCarrier.lean); a copy the read does not sit on runs on exactly as it was (OneClass.lean). Scene 3's read is the tier LINE's (kernel_line.wasm), about one line: along it kept whole, across it faded by the read's keep (Read.lean, read_mixture)."
    }
    fn span(&self) -> (f64, f64) {
        (MESH_LO, MESH_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.player_mut().advance(dt);
    }
    fn begin(&mut self, n: u8) {
        self.mode = match n {
            3 => Mode::Read,
            4 => Mode::Mass,
            _ => Mode::One,
        };
        self.player_mut().begin();
    }
    fn story(&self) -> &'static [u8] {
        &[1, 3, 4]
    }
    fn story_at(&self, z: f64) -> Option<u8> {
        Some(mode_at(z).scene())
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(self.mode.scene()).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        r.extend([
            Readout { label: "the frame the walk is on", value: self.frame() as f64, unit: "frames", engine_fn: "kernel tier COPIES, cp_t" },
            Readout { label: "how far the front has gone", value: self.reach(0), unit: "cells", engine_fn: "kernel tier COPIES, cp_out(32)" },
            Readout { label: "the share the read has turned", value: self.turned(), unit: "of one", engine_fn: if self.mode == Mode::Read { "kernel tier LINE, cp_out(3) over the count" } else { "kernel tier COPIES, cp_out(3) over the count" } },
        ]);
        if let Some([b, a]) = self.read_bars() {
            r.extend([
                Readout { label: "along the line, after the read over before", value: a.0 / b.0, unit: "kept", engine_fn: "kernel tier LINE, cp_out(46) over the count" },
                Readout { label: "across the line, after the read over before", value: a.1 / b.1, unit: "kept", engine_fn: "kernel tier LINE, cp_out(44), cp_out(45) over the count" },
            ]);
        }
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.source_now().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        // the rail's time for the scene being told; held at that scene's own home
        self.player().rail.set(Some(t));
        None
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let mut labels = Vec::new();
        let mut put = |p: [f64; 3], o: [f64; 3], text: &str, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, o, text, 0.0, dy, c) {
                labels.push(l);
            }
        };
        let f = self.frame() as f64;
        match self.mode {
            Mode::One => {
                if b == 0 {
                    put([0.0; 3], [0.0; 3], "one cell", -26.0, BONE);
                }
                if b >= 4 {
                    let r = 2.0 * self.reach(0);
                    put([r, 0.0, 0.0], [0.0; 3], "light: one cell a frame", -16.0, BONE);
                }
                if (2..4).contains(&b) {
                    put([0.0, 0.0, 2.0 * f + 2.0], [0.0; 3], "three directions", -16.0, BONE);
                }
            }
            Mode::Read => {
                if self.out(3) > 0.0 {
                    // a line lower than the thing's name, so the two never run into each other on a phone
                    put([0.0, 0.0, -2.0 * f - 2.0], self.mirror_origin(0), "turned around, in white", 40.0, BONE);
                }
                put([0.0, 0.0, -2.0 * f - 2.0], self.origin(0), "a thing, read", 18.0, CLASS[0]);
                if let Some(bars) = self.read_bars() {
                    drop(put);
                    let mut marks = Vec::new();
                    read_panel(view, bars, &mut marks, &mut labels);
                    return Overlay { marks, labels };
                }
            }
            Mode::Mass => {
                for r in 0..3usize {
                    let o = self.origin(r);
                    let (text, c) = if r == 0 { ("read: matter", CLASS[0]) } else { ("no read: light", CLASS[r]) };
                    // staggered down the screen, so the three names never run into each other on a phone
                    put([0.0, 0.0, -2.0 * f - 2.0], o, text, 18.0 + 22.0 * r as f32, c);
                }
                if b >= 2 {
                    let o = self.origin(0);
                    // above the matter copy, clear of its cloud and its name
                    put([0.0, 0.0, 2.0 * f + 4.0], o, "its front", -26.0, BONE);
                }
            }
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles(&mut self, z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        // the scene told at this zoom; on rails it is the one begun
        if mode_at(z) != self.mode {
            self.mode = mode_at(z);
        }
        let mode = self.mode;
        let origins: Vec<[f64; 3]> = (0..3).map(|r| self.origin(r)).collect();
        let mirrors: Vec<[f64; 3]> = (0..3).map(|r| self.mirror_origin(r)).collect();
        let p = self.player_mut();
        let (mut all, _) = p.tile(0x5300_0110, [0.0; 3], alpha);
        let records = std::mem::take(&mut all.marks);
        let blocks: [i32; 16] = p.run.copies().map(|c| c.blocks()).or_else(|| p.run.line().map(|c| c.blocks())).unwrap_or([0; 16]);
        let n = records.len();
        let range = |a: i32, b: i32| -> Vec<Instance> {
            let (a, b) = ((a.max(0) as usize).min(n), (b.max(0) as usize).min(n));
            if a < b {
                records[a..b].to_vec()
            } else {
                Vec::new()
            }
        };
        let copies: &[usize] = if mode == Mode::Mass { &[0, 1, 2] } else { &[0] };
        let mut out = Vec::new();
        for &r in copies {
            let b = |k: usize| blocks[5 * r + k];
            let tile_of = |marks: Vec<Instance>, id: u64, layer: u8, fade: f64, at: [f64; 3]| {
                let mut t = all.clone();
                t.id = id;
                t.layer = layer;
                t.origin = at;
                t.marks = marks;
                t.params[PARAM_DIM + 3] = (alpha * fade) as f32;
                t
            };
            // the copy's thing, every layer, and its mirror part
            out.push(tile_of(range(b(0), b(3)), 0x5300_0120 + r as u64, 1, BOX_FADE, origins[r]));
            let mirror = range(b(3), b(4));
            if !mirror.is_empty() {
                out.push(tile_of(mirror, 0x5300_0130 + r as u64, 2, MIRROR_FADE, mirrors[r]));
            }
        }
        out
    }
}

/// Scene 3's two bars, in device pixels, from the kernel's OUT at the read: along the line and across
/// it, each over the count, before the read (the pale bar) and after it (the bright one), each
/// labelled with its two numbers; "at the read" over them. On a wide view they stand at the top
/// left; on a narrow one, across the top.
fn read_panel(view: &View, bars: [(f64, f64); 2], marks: &mut Vec<Instance>, labels: &mut Vec<Label>) {
    let d = view.dpr as f32;
    let w = (view.width - view.inset_right) as f32;
    let wide = w / d >= 700.0;
    let len = if wide { 240.0 * d } else { 0.62 * w };
    let x0 = if wide { 28.0 * d } else { 0.5 * (w - len) };
    let mut y = 16.0 * d;
    labels.push(Label { text: "at the read".into(), x: x0, y, align: -1, style: holon_draw::ui::HEADING, colour: [BONE[0], BONE[1], BONE[2], 240] });
    y += 26.0 * d;
    let [before, after] = bars;
    for (name, b, a, c) in [("along the line", before.0, after.0, BONE), ("across", before.1, after.1, CLASS[0])] {
        labels.push(Label { text: format!("{name}: {b:.3} to {a:.3}"), x: x0, y, align: -1, style: holon_draw::ui::HEADING, colour: [c[0], c[1], c[2], 240] });
        y += 24.0 * d;
        let bar = |v: f64, thick: f32, alpha: u8| {
            let mut m = Instance::new(Kind::Line, [x0, y, 0.0], [thick * d, 0.0, 0.0]).colour([c[0], c[1], c[2], alpha]);
            m.aux = [x0 + len * v.clamp(0.0, 1.0) as f32, y, 0.0];
            m
        };
        marks.push(bar(b, 10.0, 90));
        marks.push(bar(a, 5.0, 255));
        y += 18.0 * d;
    }
}

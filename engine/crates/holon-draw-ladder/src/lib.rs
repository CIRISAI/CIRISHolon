//! One zoom from the vacuum to the universe (`holon_draw::ladder`), as scenes.
//!
//! A [`Scene`] draws one rung in that rung's own unit about its own origin. [`Ladder`] keeps
//! the rungs in order, tiles the whole range of `z` outside a host's band with them, and
//! builds one PASS per visible rung: its tiles, its camera, its cross-fade weight (put into
//! every tile's `PARAM_DIM` alpha), and a screen tile with the rung's name, a scale bar and
//! its status, so what is drawn always says where it comes from.
//!
//! The scenes live in `scenes/`, one module each. Adding a rung is adding a module and a line
//! in [`Ladder::standard`].
use holon_draw::ladder::{host_weight, rung_camera, visible, Band, Rung, Status, REF_PX, Z_MAX, Z_MIN};
use holon_draw::{Acuity, Camera, Frame, Scene as DrawScene, Tile, PARAM_DIM};

pub mod abi;
pub mod acu;
pub mod nav;
pub mod scenes;
pub mod story;
pub mod tier;
/// The referee of the kernel's tier LADDER, compiled here from its one source so the page's wasm
/// runs it beside `kernel_ladder.wasm` (`tier`). It needs only `std` and `holon_draw`.
#[path = "../../holon-kernel-ref/src/ladder.rs"]
#[allow(clippy::all, dead_code)]
pub mod ladder;
/// The referee of the base kernel's 3D walk (tier S1 and S1P), compiled here from its one source
/// for scene 14's three copies (`tier`, slots 1 to 3). It needs only `std`, `holon_closure` and
/// `holon_draw`.
#[path = "../../holon-kernel-ref/src/kernel3.rs"]
#[allow(clippy::all, dead_code)]
pub mod kernel3;
/// The referee of the tier COPIES (`engine/kernel/SPEC_COPIES.md`), compiled here from its one
/// source for scene 14's three copies and their mirrors (`tier`, slot 5). It needs only `std` and
/// `holon_draw`.
#[path = "../../holon-kernel-ref/src/copies.rs"]
#[allow(clippy::all, dead_code)]
pub mod copies;
/// The referee of the tier LANDSCAPE (`engine/kernel/SPEC_LANDSCAPE.md`), compiled here from its one
/// source for scene 17, why light keeps one speed (`tier`, slot 6). It needs only `std` and
/// `holon_draw`.
#[path = "../../holon-kernel-ref/src/landscape.rs"]
#[allow(clippy::all, dead_code)]
pub mod landscape;
/// The referee of the tier LINE (`engine/kernel/SPEC_LINE.md`), compiled here from its one source for
/// scene 3, what a read does (`tier`, slot 7). It needs only `std` and `holon_draw`.
#[path = "../../holon-kernel-ref/src/line.rs"]
#[allow(clippy::all, dead_code)]
pub mod line;
pub mod view;

pub use story::{Chip, Control, Readout};
pub use view::View;

/// The three proved coordination phases of `lean/CIRISHolon/Object.lean` (`Factors` / `Carried`),
/// plus the open cosmological wager at the top of the ladder.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum CoordinationPhase {
    /// Phase I (`C`, `phase_I_not_carried_of_factors`): conserved baseline closes the target.
    PhaseI,
    /// Phase II (`A''`, `phase_II_within_system_core`): shared internal bottleneck carries core.
    PhaseII,
    /// Phase III (`D`, `phase_III_consumer_blind_impossibility`): cross-system symmetry interface.
    PhaseIII,
    /// Cosmological wager (`TIERS.md` §4): settled dark precedent + open ledger.
    Wager,
}

impl CoordinationPhase {
    pub fn label(self) -> &'static str {
        match self {
            CoordinationPhase::PhaseI => "Phase I · conserved core",
            CoordinationPhase::PhaseII => "Phase II · autonomous core",
            CoordinationPhase::PhaseIII => "Phase III · cross-system interface",
            CoordinationPhase::Wager => "Wager · dark precedent + open ledger",
        }
    }
    pub fn code(self) -> u32 {
        match self {
            CoordinationPhase::PhaseI => 1,
            CoordinationPhase::PhaseII => 2,
            CoordinationPhase::PhaseIII => 3,
            CoordinationPhase::Wager => 4,
        }
    }
}

/// One rung's scene.
pub trait Scene {
    /// The rung's name, unit and status. Its band of `z` is assigned by the [`Ladder`].
    fn name(&self) -> &'static str;
    /// log10 of the scene's unit in metres.
    fn unit(&self) -> i32;
    fn status(&self) -> Status;
    /// Coordination phase of this rung (`lean/CIRISHolon/Object.lean`).
    fn phase(&self) -> CoordinationPhase {
        CoordinationPhase::PhaseI
    }
    /// One line saying what the scene shows and where its numbers come from.
    fn source(&self) -> &'static str;
    /// The finest and coarsest `z` (log10 metres per device pixel) the scene is meant for (the
    /// ladder may stretch the outermost rungs to meet a host's band or the ends of the range).
    fn span(&self) -> (f64, f64);
    /// True when the boundary with the next FINER rung is a CUT: a hard switch with no
    /// cross-fade. A fade is honest only when the coarser picture is a function of the finer
    /// one; between two different theories (the 1+1D chain and the 3+1D gauge field) it would
    /// show frames that are states of neither, so the ladder cuts there (the CIRISOntology
    /// session's reading of its fibre results, as relayed, 2026-11-16).
    fn cut_below(&self) -> bool {
        false
    }
    /// True when the boundary with the next COARSER rung is a cut.
    fn cut_above(&self) -> bool {
        false
    }
    /// Advance by `dt` seconds of wall time (a simulated scene steps; others may animate).
    fn advance(&mut self, _dt: f64) {}

    /// A guided illustration can follow the caption clock instead of free-running.
    fn advance_guided(&mut self, dt: f64, _elapsed: f64) {
        self.advance(dt);
    }
    /// The scene's tiles at zoom `z` (log10 metres per device pixel; marks in the scene's unit
    /// about its origin). A scene decides its detail by what a pixel resolves: a feature of
    /// size `s` metres spans `s / 10^z` pixels, and one under about a pixel is not drawn. `clock` is
    /// the host's time in seconds; `alpha` is the cross-fade weight, already applied by the
    /// ladder through each tile's settings, given in case a scene wants to skip detail.
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile>;
    /// The scene's tiles as seen through `view` (the eye, the screen's axes and the window, in
    /// the scene's unit). A scene that is a CONTINUOUS MEDIUM (a grid, a liquid, paving, the sea)
    /// repeats at its true spacing over all the view shows and so builds from this; a scene that
    /// is a body or a diagram about its own origin needs only `z`, and this is its `tiles`.
    /// The ladder always draws through here.
    fn tiles_in(&mut self, z: f64, clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        let _ = view;
        self.tiles(z, clock, alpha)
    }

    // ---- the story of the frame (stage 1; `story.rs`) ----

    /// The story scenes (1 to 17, `story::SCENES`) this rung tells; none for a rung that only
    /// carries its count of cells and frames.
    fn story(&self) -> &'static [u8] {
        &[]
    }
    /// Which of the rung's story scenes is told at `z` (a rung that tells more than one decides).
    fn story_at(&self, _z: f64) -> Option<u8> {
        self.story().first().copied()
    }
    /// The chips this rung wears: by default its own status, in plain words.
    fn chips(&self, _z: f64) -> Vec<Chip> {
        vec![Chip::from_status(self.status())]
    }
    /// The numbers on the rung at `z` in a view `width_px` pixels wide. The FIRST TWO are always the
    /// count of cells across the view and the frames light takes to cross it, from
    /// `holon_closure::frame`; a rung with more adds them after.
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        story::view_readouts(z, width_px)
    }
    /// The rung's one control, if it has one.
    fn control(&self) -> Option<Control> {
        None
    }
    /// Set the control to `v` (clamped to its range).
    fn set_control(&mut self, _v: f64) {}
    /// One short line, in plain words and plain digits, saying what the scene is doing NOW, made
    /// from its live state (the frame the walk is on, the age the horizon's clock shows). A host
    /// shows it under the scene's sentences and asks again a few times a second. `None`: the
    /// ladder says the count of cells across the view ([`Ladder::story_status`]).
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        None
    }
    /// A scene told as a JOURNEY across the zoom: the `z` it starts at, the `z` it ends at, and
    /// the seconds it takes. The story on rails then moves the view along it while the scene is
    /// held ([`Ladder::story_zoom`]). `None`: the scene is held at its home.
    fn travel(&self) -> Option<(f64, f64, f64)> {
        None
    }
    /// The zoom on rails `t` seconds into a journey whose path is not a straight run from
    /// [`Scene::travel`]'s start to its end (it holds, then moves). `None`: the straight run.
    fn zoom_at(&self, _t: f64) -> Option<f64> {
        None
    }
    /// The yaw and pitch the story on rails shows this scene at `t` seconds into its hold, for a
    /// scene whose view turns while it is held (the three copies: from the 3D walk to a look
    /// along the line). `None`: the scene's home pose. Like [`Scene::zoom_at`], it is where the
    /// camera sits, not a picture.
    fn pose_at(&self, _t: f64) -> Option<(f64, f64)> {
        None
    }
    /// The story on rails begins (or begins again) story scene `n` on this rung: a scene whose
    /// picture runs on a clock starts it from the start.
    fn begin(&mut self, _n: u8) {}
    /// What the scene draws ON its picture in screen pixels, seen through `view`: labels beside
    /// its marks, a timeline. The picture has to say what it shows without a caption.
    fn overlay(&self, _z: f64, _view: &View) -> Overlay {
        Overlay::default()
    }
    /// For a scene drawn from the kernel's tier LADDER (`tier`): where the bytes it draws now came
    /// from, `tier::Source::code` (1 the kernel's own, bit for bit; 0 the referee's, no kernel; 2
    /// the referee's, the kernel's digest differs). `None` for every other scene.
    fn tier_source(&self) -> Option<u32> {
        None
    }
    /// The next finer rung, kept on the screen under this one ([`Underlay`]): so a zoom out of
    /// one rung into the next does not lose what was being looked at.
    fn underlay(&self, _z: f64, _view: &View) -> Vec<Underlay> {
        Vec::new()
    }
    /// Where the story's sentence `beat` stands in this scene's picture, seen through `view`:
    /// the top centre of its block, device pixels, beside the thing it describes. `None`: the
    /// sentence stands in the band at the top of the picture ([`SAY_TOP`]).
    fn say_at(&self, _z: f64, _view: &View, _beat: usize) -> Option<[f32; 2]> {
        None
    }
    /// The exact thing the story's sentence `beat` names, as a circle on the screen, device pixels
    /// `[x, y, r]`: the engine rings it while the sentence is on show (after CEWPOS's spotlight).
    /// `None`: no ring.
    fn spotlight(&self, _z: f64, _view: &View, _beat: usize) -> Option<[f32; 3]> {
        None
    }
}

/// Switch between the two reflected contact schedules.
///
/// Returns `true` when the handle has been consumed.
pub fn encounter_story_action(scene: &mut dyn Scene, handle: u32) -> bool {
    if !scene.story().contains(&crate::scenes::frame::encounter::SCENE) {
        return false;
    }
    match handle {
        story::ENCOUNTER_PAIR => {
            scene.set_control(crate::scenes::frame::TOGGLE_PAIR);
            true
        }
        _ => false,
    }
}

/// On rails no number is written on the picture (Eric, 2026-12-14): the numbers are behind the
/// page's "i". A label with a digit keeps its words before a colon, if they have none; else it is
/// not drawn.
pub fn rails_words(text: &str) -> Option<String> {
    // a label of two parts keeps its first: "matter · travel then read" is "matter"
    let text = text.split(" · ").next().unwrap_or(text).trim();
    if !text.chars().any(|c| c.is_ascii_digit()) {
        return Some(text.to_string());
    }
    let head = text.split(':').next().unwrap_or("").trim();
    (text.contains(':') && !head.is_empty() && !head.chars().any(|c| c.is_ascii_digit())).then(|| head.to_string())
}

/// CSS pixels at the top of the window kept for the page's own row of small controls and its
/// progress line: no sentence and no label is drawn there on rails.
pub const SAY_TOP: f32 = 52.0;
/// The widest a sentence's block is, CSS pixels.
pub const SAY_WIDE: f32 = 560.0;
/// Seconds a sentence takes to fade in at the start of its beat and out at its end.
pub const SAY_FADE: f64 = 0.45;

/// Where a label is drawn, device pixels `[left, top, width, height]`, as `hl_view` draws it:
/// its run measured by the host's provider, placed by its alignment, held 4 CSS pixels inside
/// the window, and kept below the band of the page's controls ([`SAY_TOP`]) and above the foot.
pub fn label_rect(l: &Label, text: &mut dyn holon_draw::ui::Text, width: f64, height: f64, dpr: f64) -> [f32; 4] {
    let p = if l.text.trim().is_empty() { holon_draw::ui::Placed::default() } else { text.place(&l.text, l.style) };
    let pad = (4.0 * dpr as f32).round();
    let w = p.w;
    let x = (l.x - if l.align == 0 { 0.5 * w } else if l.align > 0 { w } else { 0.0 }).clamp(pad, (width as f32 - w - pad).max(pad));
    let h = (holon_draw::ui::STYLE_PX[l.style as usize % holon_draw::ui::STYLE_PX.len()] * 1.15 * dpr as f32).ceil();
    let top = SAY_TOP * dpr as f32;
    let y = l.y.clamp(top, (height as f32 - h - pad).max(top));
    [x, y, w, h]
}

/// The box a screen mark of an overlay covers, device pixels `[left, top, width, height]`: its
/// centre and, for a line, its other end, grown by its size.
pub fn mark_rect(m: &holon_draw::Instance) -> [f32; 4] {
    if m.kind == holon_draw::Kind::Quad {
        let (w, h) = (m.size[0].abs(), m.size[1].abs());
        return [m.pos[0] - 0.5 * w, m.pos[1] - 0.5 * h, w, h];
    }
    let r = m.size[0].abs().max(1.0);
    let (x0, x1) = if m.kind == holon_draw::Kind::Line { (m.pos[0].min(m.aux[0]), m.pos[0].max(m.aux[0])) } else { (m.pos[0], m.pos[0]) };
    let (y0, y1) = if m.kind == holon_draw::Kind::Line { (m.pos[1].min(m.aux[1]), m.pos[1].max(m.aux[1])) } else { (m.pos[1], m.pos[1]) };
    [x0 - r, y0 - r, x1 - x0 + 2.0 * r, y1 - y0 + 2.0 * r]
}

/// A screen mark of an overlay that is a figure (a panel, a line, a tick, a dot, a needle: a quad
/// of any size, or any other mark at most 24 CSS pixels thick), not a soft glow laid under the
/// picture.
pub fn is_figure(m: &holon_draw::Instance, dpr: f64) -> bool {
    m.kind == holon_draw::Kind::Quad || m.size[0].abs() <= 24.0 * dpr as f32
}

/// The dark backings of the labels that had to lie on the picture (no clear place in the window):
/// one near-opaque box round each, and one round labels stacked a line apart over each other, so
/// a block of words reads as one. `forced` is [`layout_labels`]'s mark, one per label.
pub fn label_backings(labels: &[Label], forced: &[bool], text: &mut dyn holon_draw::ui::Text, width: f64, height: f64, dpr: f64) -> Vec<[f32; 4]> {
    let d = dpr as f32;
    let mut rects: Vec<[f32; 4]> = labels.iter().zip(forced).filter(|(_, f)| **f).map(|(l, _)| label_rect(l, text, width, height, dpr)).collect();
    rects.sort_by(|a, b| a[1].total_cmp(&b[1]));
    let mut blocks: Vec<[f32; 4]> = Vec::new();
    for r in rects {
        // [x0, y0, x1, y1]
        let b = [r[0], r[1], r[0] + r[2], r[1] + r[3]];
        if let Some(last) = blocks.last_mut() {
            let near = b[1] - last[3] <= 0.6 * r[3] && b[0] < last[2] && last[0] < b[2];
            if near {
                *last = [last[0].min(b[0]), last[1], last[2].max(b[2]), last[3].max(b[3])];
                continue;
            }
        }
        blocks.push(b);
    }
    blocks.into_iter().map(|b| [b[0] - 8.0 * d, b[1] - 4.0 * d, b[2] - b[0] + 16.0 * d, b[3] - b[1] + 8.0 * d]).collect()
}

/// Farther than this (CSS pixels) from the point of the thing it names, a label is joined to it
/// by a leader line.
pub const LEADER_CSS: f32 = 56.0;

/// A label's reach to the thing it names ([`Label::at`]): from a point just off that thing to
/// the nearest point of the label's box, and the distance between them, device pixels.
pub fn label_reach(l: &Label, text: &mut dyn holon_draw::ui::Text, width: f64, height: f64, dpr: f64) -> Option<([f32; 2], [f32; 2], f32)> {
    let [ax, ay] = l.at?;
    // a thing off the screen has no point to reach
    if !(ax >= 0.0 && ax <= width as f32 && ay >= 0.0 && ay <= height as f32) {
        return None;
    }
    let r = label_rect(l, text, width, height, dpr);
    let nx = ax.clamp(r[0], r[0] + r[2]);
    let ny = ay.clamp(r[1], r[1] + r[3]);
    let (dx, dy) = (nx - ax, ny - ay);
    let far = (dx * dx + dy * dy).sqrt();
    if far <= 0.0 {
        return Some(([ax, ay], [nx, ny], 0.0));
    }
    let off = (5.0 * dpr as f32).min(0.5 * far);
    Some(([ax + dx / far * off, ay + dy / far * off], [nx, ny], far))
}

fn rects_meet(a: &[f32; 4], b: &[f32; 4]) -> bool {
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]
}

/// Does a box `[left, top, width, height]` cover any drawn mark (`[x, y, r]`, device pixels)?
fn covers_drawing(r: &[f32; 4], marks: &[[f32; 3]]) -> bool {
    marks.iter().any(|m| m[0] + m[2] > r[0] && m[0] - m[2] < r[0] + r[2] && m[1] + m[2] > r[1] && m[1] - m[2] < r[1] + r[3])
}

/// Lays labels out so that no two meet and, where it can, none lies on the drawing: each, in the
/// order given, keeps its place if it is clear; else it moves down or up, the nearest first, by
/// half a line at a time. Within four steps it looks for a place clear of the labels before it
/// AND of the drawn marks (`marks`, `[x, y, r]` device pixels); failing that, the nearest place
/// clear of the labels. So a label stays beside its mark.
pub fn layout_labels(labels: &mut [Label], text: &mut dyn holon_draw::ui::Text, width: f64, height: f64, dpr: f64, marks: &[[f32; 3]], hard: &[[f32; 4]]) -> Vec<bool> {
    let gap = (2.0 * dpr as f32).round();
    let mut forced = Vec::with_capacity(labels.len());
    // boxes no label may meet, as if labels already placed (the spotlight's ring)
    let mut placed: Vec<[f32; 4]> = hard.to_vec();
    for l in labels.iter_mut() {
        let r0 = label_rect(l, text, width, height, dpr);
        let step = 0.6 * r0[3];
        let at = |k: i32| if k == 0 { 0.0 } else if k % 2 == 1 { step * ((k + 1) / 2) as f32 } else { -step * (k / 2) as f32 };
        let mut try_at = |k: i32, l: &Label, text: &mut dyn holon_draw::ui::Text| {
            let mut cand = l.clone();
            cand.y = r0[1] + at(k);
            let r = label_rect(&cand, text, width, height, dpr);
            let grown = [r[0], r[1] - gap, r[2], r[3] + 2.0 * gap];
            (r, placed.iter().all(|p| !rects_meet(&grown, p)))
        };
        // the whole window, nearest first: clear of the labels before it and of the drawing
        let reach = (2.0 * height as f32 / step).ceil() as i32 + 2;
        let mut chosen = None;
        for k in 0..reach {
            let (r, clear) = try_at(k, l, text);
            if clear && !covers_drawing(&r, marks) {
                chosen = Some(r);
                break;
            }
        }
        // none clear of the drawing anywhere: the nearest clear of the labels
        forced.push(chosen.is_none());
        if chosen.is_none() {
            for k in 0..reach {
                let (r, clear) = try_at(k, l, text);
                if clear {
                    chosen = Some(r);
                    break;
                }
            }
        }
        let chosen = chosen.unwrap_or(r0);
        l.y = chosen[1];
        placed.push(chosen);
    }
    forced
}

/// One pass: the frame of one visible rung, with the camera it was built for.
pub struct Pass {
    pub rung: usize,
    pub weight: f64,
    pub camera: Camera,
    pub frame: Frame,
    /// A pass of the rung BELOW the one on screen, kept under it at that scene's asking
    /// ([`Scene::underlay`]); its weight is over and above the rungs' own, which sum to one.
    pub under: bool,
}

/// What a scene draws ON its picture in screen pixels: marks (device pixels from the window's
/// top left) and words beside them. The words are drawn by the host's text provider, the same
/// path as the engine's caption; a scene holds no font.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Overlay {
    pub marks: Vec<holon_draw::Instance>,
    pub labels: Vec<Label>,
}

/// One run of words on the picture.
#[derive(Clone, Debug, PartialEq)]
pub struct Label {
    pub text: String,
    /// Device pixels: where the run is anchored across, and the top of its line.
    pub x: f32,
    pub y: f32,
    /// -1: `x` is the run's left edge; 0: its middle; 1: its right edge.
    pub align: i8,
    /// A `holon_draw::ui` text style (2 is the largest).
    pub style: u8,
    pub colour: [u8; 4],
    /// The point on the screen, device pixels, of the thing the label names, where the scene
    /// knows it (the story's spotlight rings it when a sentence names the label's words).
    pub at: Option<[f32; 2]>,
}

/// The rung below kept under a scene: at `weight` of the scene's own, and only inside `ring`
/// (centre x, y and radius in device pixels; the picture fades out over the ring's last seventh).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Underlay {
    pub weight: f64,
    pub ring: [f32; 3],
}

pub struct Ladder {
    pub scenes: Vec<Box<dyn Scene>>,
    pub rungs: Vec<Rung>,
    pub band: Band,
    /// The view's pan, in METRES along the screen's right and up at the focus. Metres, not a
    /// rung's units, so a pan carries across rungs; as the zoom widens the same pan is a smaller
    /// share of the view.
    pub pan: [f64; 2],
    /// A host that draws its own band on the same canvas and says what its own weight is
    /// ([`Host`]). `None`: the ladder works its share out itself from the band.
    pub host: Option<Host>,
    /// The `z` of each boundary between rungs that is a cut (see [`Scene::cut_below`]).
    pub cuts: Vec<f64>,
    /// Device pixels at the BOTTOM of the window that a host's own card covers (the story's dock).
    /// The point looked at is drawn at the middle of what is left above it, a scene that fits
    /// itself to the window fits to that, and the navigation control stands above it.
    pub inset: f64,
    /// Device pixels at the RIGHT of the window that a control covers (the engine's own
    /// navigation control, when it is drawn): the point looked at is drawn at the middle of
    /// what is left beside it.
    pub inset_right: f64,
    /// The story on rails says its sentence in the picture: the `i`th scene told, `t` seconds
    /// into its hold (`hl_story_say`). `None`: no sentence is drawn.
    pub say: Option<(usize, f64)>,
    /// Where the weightiest rung's picture was drawn in the last [`Ladder::passes`], device pixels
    /// `[left, top, right, bottom]` of its marks on the screen: the sentence stands beside it.
    pub drawn_box: Option<[f32; 4]>,
    /// The marks of that picture on the screen, `[x, y, r]` device pixels (at most a few
    /// thousand, every so many taken): the sentence and the labels keep off them.
    pub drawn_marks: Vec<[f32; 3]>,
}

/// A host on whose canvas the ladder draws (the CEWP twin).
///
/// The host's `weight` is its own share of the picture at this frame (1 in its band, falling
/// to 0 past either edge by its own rule); the ladder draws at one minus that and does not
/// compute a fade of its own. With `far_eye` the rungs coarser than the band are seen at the
/// band's edge from [`FAR_EYE`] times the usual distance, which is an orthographic view to
/// within a hundredth of a percent, and the eye comes in to its usual place over the decade
/// beyond ([`Ladder::eye_factor`]): a host whose globe is drawn orthographically hands over to
/// an Earth of the same size and the same visible half.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Host {
    pub weight: f64,
    pub far_eye: bool,
}

/// How many times the usual distance the eye stands at the edge of a far-eyed host's band.
pub const FAR_EYE: f64 = 30.0;

/// An orbit camera as `holon_draw::ladder::rung_camera` makes it, with the eye `far` times as
/// far and the field of view narrowed to match, so that a device pixel still spans `10^z`
/// metres at the focus; and with NORTH (the rung's z axis) up at every pitch short of the
/// pole itself, where the core's orbit swaps its up axis three degrees early. `far` 1 at a
/// pitch under 87 degrees is the core's camera exactly.
#[allow(clippy::too_many_arguments)]
pub fn hosted_camera(r: &Rung, z: f64, pan: [f64; 3], yaw: f64, pitch: f64, fov_y: f64, width: f64, height: f64, far: f64) -> Camera {
    let mpp = 10f64.powf(z - r.unit as f64);
    let dist = far * 0.5 * mpp * REF_PX / (0.5 * fov_y).tan();
    let fov = 2.0 * (0.5 * mpp * height / dist).atan();
    let (cp, sp, cy, sy) = (pitch.cos(), pitch.sin(), yaw.cos(), yaw.sin());
    let eye = [pan[0] + dist * cp * cy, pan[1] + dist * cp * sy, pan[2] + dist * sp];
    let dot = |a: [f64; 3], b: [f64; 3]| a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let cross = |a: [f64; 3], b: [f64; 3]| [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let f = [-cp * cy, -cp * sy, -sp];
    // the screen's right is level and a quarter turn on from the eye's meridian; at the pole
    // itself the same formula still holds (it does not depend on the pitch)
    let s = [-sy, cy, 0.0];
    let u = cross(s, f);
    let view = [s[0], s[1], s[2], -dot(s, eye), u[0], u[1], u[2], -dot(u, eye), -f[0], -f[1], -f[2], dot(f, eye), 0.0, 0.0, 0.0, 1.0];
    let (near, far_plane) = (dist * 0.02, dist * 20.0);
    let t = 1.0 / (0.5 * fov).tan();
    let aspect = width / height;
    let proj = [t / aspect, 0.0, 0.0, 0.0, 0.0, t, 0.0, 0.0, 0.0, 0.0, (far_plane + near) / (near - far_plane), 2.0 * far_plane * near / (near - far_plane), 0.0, 0.0, -1.0, 0.0];
    let mut m = [0.0; 16];
    for r in 0..4 {
        for c in 0..4 {
            m[4 * r + c] = (0..4).map(|k| proj[4 * r + k] * view[4 * k + c]).sum();
        }
    }
    Camera { m, width, height, scale: height * t / (2.0 * dist), focus: pan }
}

/// The world direction of the screen's right and up for an orbit at `yaw` and `pitch` (z up).
pub fn screen_axes(yaw: f64, pitch: f64) -> ([f64; 3], [f64; 3]) {
    let (cp, sp, cy, sy) = (pitch.cos(), pitch.sin(), yaw.cos(), yaw.sin());
    let f = [-cp * cy, -cp * sy, -sp]; // from the eye toward the focus
    let right = {
        let r = [f[1], -f[0], 0.0]; // f x z
        let l = (r[0] * r[0] + r[1] * r[1]).sqrt().max(1e-12);
        [r[0] / l, r[1] / l, 0.0]
    };
    let up = [right[1] * f[2] - right[2] * f[1], right[2] * f[0] - right[0] * f[2], right[0] * f[1] - right[1] * f[0]];
    (right, up)
}

impl Ladder {
    /// Lay the scenes end to end over `z`: each rung covers its scene's span, and the edges
    /// between neighbours are moved to meet halfway, so the rungs tile the range with no gap.
    /// Rungs wholly inside the host's band are dropped; the rung below the band ends at its
    /// lower edge and the rung above starts at its upper edge.
    pub fn new(scenes: Vec<Box<dyn Scene>>, band: Band) -> Ladder {
        let mut order: Vec<usize> = (0..scenes.len()).collect();
        order.sort_by(|&a, &b| scenes[a].span().0.total_cmp(&scenes[b].span().0));
        let scenes: Vec<Box<dyn Scene>> = {
            let mut s: Vec<Option<Box<dyn Scene>>> = scenes.into_iter().map(Some).collect();
            order.iter().map(|&i| s[i].take().unwrap()).collect()
        };
        let mut rungs: Vec<Rung> = scenes.iter().map(|s| Rung { name: s.name(), z_lo: s.span().0, z_hi: s.span().1, unit: s.unit(), status: s.status() }).collect();
        // meet halfway between neighbours
        for i in 1..rungs.len() {
            let mid = 0.5 * (rungs[i - 1].z_hi + rungs[i].z_lo);
            rungs[i - 1].z_hi = mid;
            rungs[i].z_lo = mid;
        }
        if let Some(r) = rungs.first_mut() {
            r.z_lo = Z_MIN;
        }
        if let Some(r) = rungs.last_mut() {
            r.z_hi = Z_MAX;
        }
        // the host's band: a rung whose own span lies below the band ends at its lower edge, one
        // whose span lies above starts at its upper edge, one inside it is never drawn (decided
        // on the scene's OWN span, so a ladder built from one half alone is clipped on the
        // right side; found by the outward scene worker)
        // an empty band means no host on the page: the rungs meet each other and nothing is clipped
        for (r, sc) in rungs.iter_mut().zip(scenes.iter()).filter(|_| band.z_hi > band.z_lo) {
            let mid = 0.5 * (sc.span().0 + sc.span().1);
            if mid < band.z_lo {
                r.z_hi = r.z_hi.min(band.z_lo);
            } else if mid > band.z_hi {
                r.z_lo = r.z_lo.max(band.z_hi);
            } else {
                r.z_hi = r.z_lo; // inside the host's band: never drawn
            }
            if r.z_hi < r.z_lo {
                r.z_hi = r.z_lo;
            }
        }
        let cuts = (1..rungs.len()).filter(|&i| scenes[i].cut_below() || scenes[i - 1].cut_above()).map(|i| rungs[i].z_lo).collect();
        Ladder { scenes, rungs, band, pan: [0.0; 2], host: None, cuts, inset: 0.0, inset_right: 0.0, say: None, drawn_box: None, drawn_marks: Vec::new() }
    }

    /// The standard ladder: every scene of `scenes::micro` and `scenes::cosmos`, around a
    /// host's band.
    pub fn standard(band: Band) -> Ladder {
        let mut s = scenes::micro::inward();
        s.extend(scenes::cosmos::outward());
        // the story's two ends: one cell and the counted gap below the record, the horizon above
        s.extend(scenes::frame::story());
        s.extend(scenes::horizon::story());
        Ladder::new(s, band)
    }

    pub fn advance(&mut self, dt: f64) {
        // a new tick of the kernel scenes' calls (`tier`): only the scene in view makes any
        tier::tick();
        let guided = self.say.map(|(i, t)| (self.story_home(i).0, t));
        for s in self.scenes.iter_mut() {
            if let Some((n, elapsed)) = guided {
                if s.story().contains(&n) {
                    s.advance_guided(dt, elapsed);
                    continue;
                }
            }
            s.advance(dt);
        }
    }

    /// The host's share at `z`: what a host on the canvas says it is, else the band's own fade.
    pub fn host_share(&self, z: f64) -> f64 {
        match self.host {
            Some(_) if self.band.clamp => 1.0,
            Some(h) if h.weight.is_finite() => h.weight.clamp(0.0, 1.0),
            _ => host_weight(&self.band, z),
        }
    }

    /// How many times the usual distance the eye stands for rung `i` at `z`: [`FAR_EYE`] from
    /// the upper edge of a far-eyed host's band to a quarter decade past it (where the host
    /// has half faded), easing to 1 by a whole decade past. 1 for every rung finer than the
    /// band, and with no such host.
    pub fn eye_factor(&self, i: usize, z: f64) -> f64 {
        match self.host {
            Some(h) if h.far_eye && self.band.z_hi > self.band.z_lo && self.rungs[i].z_lo >= self.band.z_hi => {
                let t = ((z - self.band.z_hi - 0.25) / 0.75).clamp(0.0, 1.0);
                FAR_EYE.powf(1.0 - t * t * (3.0 - 2.0 * t))
            }
            _ => 1.0,
        }
    }

    /// The camera rung `i` is drawn with at this view, and the view its scene is told.
    #[allow(clippy::too_many_arguments)]
    fn seen(&self, i: usize, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> (Camera, View) {
        let r = &self.rungs[i];
        let (rt, up) = screen_axes(yaw, pitch);
        let k = 10f64.powi(-r.unit); // metres to the rung's units
        // the point looked at stands half the inset below the scene's focus, so the focus
        // is drawn at the middle of the window above the inset
        let lift = -0.5 * self.inset.max(0.0) * 10f64.powf(z);
        let aside = 0.5 * self.inset_right.max(0.0) * 10f64.powf(z);
        let pan = [0, 1, 2].map(|i| ((self.pan[0] + aside) * rt[i] + (self.pan[1] + lift) * up[i]) * k);
        let cam = match self.host {
            Some(_) => hosted_camera(r, z, pan, yaw, pitch, std::f64::consts::FRAC_PI_4, width, height, self.eye_factor(i, z)),
            None => rung_camera(r, z, pan, yaw, pitch, std::f64::consts::FRAC_PI_4, width, height),
        };
        // the scene is told what it is seen through, so a medium can fill the window
        let far = if self.host.is_some() { self.eye_factor(i, z) } else { 1.0 };
        let mut view = View::new(pan, yaw, pitch, width, height, 10f64.powf(z - r.unit as f64), dpr, far);
        view.hosted = self.host.is_some() || self.band.z_hi > self.band.z_lo;
        view.inset_bottom = self.inset.max(0.0);
        view.inset_right = self.inset_right.max(0.0);
        view.rails = self.say.is_some();
        (cam, view)
    }

    /// What the rungs on screen at this view draw ON the picture in screen pixels (labels beside
    /// their marks, a timeline): each rung's weight and its [`Overlay`]. A host draws them over
    /// the passes, through its text provider.
    #[allow(clippy::too_many_arguments)]
    /// Of the rungs visible at `z`, keep those with no cut between them and the rung whose span
    /// holds `z` (two rungs that meet at a cut never fade into each other, and a narrow rung's
    /// view takes neither neighbour across its cuts); a rung left alone is at full weight.
    fn keep_uncut(&self, live: &mut Vec<(usize, f64)>, z: f64) {
        if live.len() < 2 {
            return;
        }
        let Some(h) = live.iter().find(|(i, _)| self.rungs[*i].z_lo <= z && z < self.rungs[*i].z_hi).map(|x| x.0) else { return };
        let cut_below = |k: usize| self.cuts.iter().any(|&c| (c - self.rungs[k].z_lo).abs() < 1e-12);
        live.retain(|(i, _)| {
            let (a, b) = if *i < h { (*i + 1, h) } else { (h + 1, *i) };
            !(a..=b).any(cut_below)
        });
        if live.len() == 1 {
            live[0].1 = 1.0;
        }
    }

    /// [`Ladder::overlays`], with every label of every rung laid out together so that no two
    /// meet ([`layout_labels`]): what `hl_view` draws.
    #[allow(clippy::too_many_arguments)]
    pub fn picture_overlays(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> Vec<(f64, Overlay)> {
        self.picture_overlays_forced(text, z, yaw, pitch, width, height, dpr).0
    }

    /// [`Ladder::picture_overlays`], with each label's mark: true where no place in the window
    /// was clear of the drawing, so it lies on the picture ([`layout_labels`]).
    #[allow(clippy::too_many_arguments)]
    pub fn picture_overlays_forced(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> (Vec<(f64, Overlay)>, Vec<bool>) {
        let mut o = self.overlays(z, yaw, pitch, width, height, dpr);
        // on rails, words only: no number on the picture
        if self.say.is_some() {
            for (_, x) in o.iter_mut() {
                x.labels = std::mem::take(&mut x.labels)
                    .into_iter()
                    .filter_map(|mut l| {
                        l.text = rails_words(&l.text)?;
                        Some(l)
                    })
                    .collect();
            }
        }
        let mut all: Vec<Label> = o.iter().flat_map(|(_, x)| x.labels.iter().cloned()).collect();
        // the labels keep off the drawing where they can, and off the spotlight's ring always
        let ring: Vec<[f32; 4]> = self.spotlight_marks(z, yaw, pitch, width, height, dpr, 0.0).iter().map(mark_rect).collect();
        let forced = layout_labels(&mut all, text, width, height, dpr, &self.drawn_marks, &ring);
        let mut it = all.into_iter();
        let d = dpr as f32;
        for (_, x) in o.iter_mut() {
            for l in x.labels.iter_mut() {
                *l = it.next().expect("one laid-out label for each");
            }
            // A LABEL MOVED AWAY FROM ITS MARK keeps a thin leader line to it: from the point of
            // the thing it names to the nearest edge of its words
            for l in &x.labels {
                if let Some((from, to, far)) = label_reach(l, text, width, height, dpr) {
                    if far > LEADER_CSS * d {
                        let mut m = holon_draw::Instance::new(holon_draw::Kind::Line, [from[0], from[1], 0.0], [1.2 * d, 0.0, 0.0]).colour([l.colour[0], l.colour[1], l.colour[2], (l.colour[3] as f32 * 0.6) as u8]);
                        m.aux = [to[0], to[1], 0.0];
                        x.marks.push(m);
                    }
                }
            }
        }
        (o, forced)
    }

    pub fn overlays(&self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> Vec<(f64, Overlay)> {
        let host = self.host_share(z);
        if host >= 1.0 {
            return Vec::new();
        }
        let mut live: Vec<(usize, f64)> = visible(&self.rungs, z).into_iter().filter(|(i, _)| self.rungs[*i].z_hi > self.rungs[*i].z_lo).collect();
        // at a cut, as in the passes: only the rungs on z's side of every cut write on the picture
        self.keep_uncut(&mut live, z);
        let total: f64 = live.iter().map(|x| x.1).sum::<f64>().max(1e-12);
        live.into_iter()
            .map(|(i, w)| ((1.0 - host) * w / total, self.scenes[i].overlay(z, &self.seen(i, z, yaw, pitch, width, height, dpr).1)))
            .filter(|(_, o)| !o.marks.is_empty() || !o.labels.is_empty())
            .collect()
    }

    /// What each pass at `z` is drawn from, in the passes' own order: the rung, the weight, the camera, the
    /// tiles as that pass frames them, and whether it is an underlay.
    #[allow(clippy::too_many_arguments)]
    fn pass_tiles(&mut self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> Vec<(usize, f64, Camera, Vec<Tile>, bool)> {
        let host = self.host_share(z);
        let mut out = Vec::new();
        if host >= 1.0 {
            return out;
        }
        let mut live: Vec<(usize, f64)> = visible(&self.rungs, z).into_iter().filter(|(i, _)| self.rungs[*i].z_hi > self.rungs[*i].z_lo).collect();
        // at a cut, no fade: a rung across a cut from the one whose span holds z is not drawn; the
        // one left alone is drawn at full weight
        self.keep_uncut(&mut live, z);
        let total: f64 = live.iter().map(|x| x.1).sum::<f64>().max(1e-12);
        for (i, w) in live {
            // the ladder's share is (1 - host), split between its visible rungs
            let weight = (1.0 - host) * w / total;
            let (cam, view) = self.seen(i, z, yaw, pitch, width, height, dpr);
            // THE RUNG BELOW, KEPT: a scene may ask that the next finer rung stay on the screen
            // under it (the web inside the horizon), each time inside a ring it names
            if i > 0 {
                for u in self.scenes[i].underlay(z, &view) {
                    let (ucam, uview) = self.seen(i - 1, z, yaw, pitch, width, height, dpr);
                    let mut tiles = self.scenes[i - 1].tiles_in(z, clock, weight * u.weight, &uview);
                    for t in tiles.iter_mut() {
                        t.params[PARAM_DIM + 3] *= (weight * u.weight) as f32;
                        t.params[holon_draw::PARAM_RING..holon_draw::PARAM_RING + 3].copy_from_slice(&u.ring);
                    }
                    out.push((i - 1, weight * u.weight, ucam, tiles, true));
                }
            }
            let mut tiles = self.scenes[i].tiles_in(z, clock, weight, &view);
            // Keep the kernel records and their byte comparison intact. Only the
            // display geometry changes, after the tiers have supplied their marks.
            let scene = self.scenes[i].story_at(z);
            let time = self.say.map_or(clock, |(_, t)| t);
            for t in tiles.iter_mut() {
                if !t.screen && matches!(scene, Some(1 | 3 | 4 | 14 | 15 | 18)) {
                    let whole = (0x5300_0120..=0x5300_0122).contains(&t.id)
                        || (0x5300_1420..=0x5300_1422).contains(&t.id);
                    scenes::frame::encounter::pattern_marks(&mut t.marks, time, whole);
                }
                t.params[PARAM_DIM + 3] *= weight as f32;
            }
            out.push((i, weight, cam, tiles, false));
        }
        out
    }

    /// The passes to draw at `z`, coarsest scale first is irrelevant: each pass clears depth.
    #[allow(clippy::too_many_arguments)]
    pub fn passes(&mut self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> Vec<Pass> {
        self.passes_and_tiles(z, yaw, pitch, width, height, dpr, clock).0
    }

    /// The passes to draw at `z` and, beside each, the tiles it was framed from. A gate that rebuilds a pass's
    /// frame takes its tiles from here: they come from the one call that drew the frame, so the gate looks at
    /// the frame the ladder drew. (Asking the scenes a second time is not the same question: a scene may
    /// answer by what it last drew.)
    #[allow(clippy::too_many_arguments)]
    pub fn passes_and_tiles(&mut self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> (Vec<Pass>, Vec<Vec<Tile>>) {
        // the pixel is the acuity: a tile whose detail spans under a pixel is drawn coarse
        let mut kept = Vec::new();
        let out: Vec<Pass> = self
            .pass_tiles(z, yaw, pitch, width, height, dpr, clock)
            .into_iter()
            .map(|(rung, weight, camera, tiles, under)| {
                let scene = DrawScene { tiles, modal: None };
                let frame = scene.frame(&camera, 1, &Acuity { eps_px: 1.0 }, u64::MAX).unwrap_or(Frame::default());
                kept.push(scene.tiles);
                Pass { rung, weight, camera, frame, under }
            })
            .collect();
        // WHERE THE PICTURE IS ON THE SCREEN: every instance the weightiest pass draws (its world
        // batches, each record's centre and size projected by the pass's camera, every so many
        // taken so at most 6,000 are kept), its pickable marks, and their box
        let (w, h) = (width as f32, height as f32);
        self.drawn_marks = out
            .iter()
            .filter(|p| !p.under)
            .max_by(|a, b| a.weight.total_cmp(&b.weight))
            .map(|p| {
                let mut v: Vec<[f32; 3]> = Vec::new();
                let total: usize = p.frame.batches.iter().filter(|b| !b.screen).map(|b| b.count as usize).sum();
                let every = (total / 6000).max(1);
                let f32_at = |b: &[u8], o: usize| f32::from_le_bytes([b[o], b[o + 1], b[o + 2], b[o + 3]]);
                let mut k = 0usize;
                for b in p.frame.batches.iter().filter(|b| !b.screen) {
                    for r in b.bytes.chunks_exact(52) {
                        k += 1;
                        if k % every != 0 || r[43] == 0 {
                            continue;
                        }
                        let at = |o: usize| [p.camera.focus[0] + b.offset[0] as f64 + f32_at(r, o) as f64, p.camera.focus[1] + b.offset[1] as f64 + f32_at(r, o + 4) as f64, p.camera.focus[2] + b.offset[2] as f64 + f32_at(r, o + 8) as f64];
                        let c = at(0);
                        // a line or a rod covers its whole length: eight points along it
                        if r[48] == holon_draw::Kind::Line as u8 || r[48] == holon_draw::Kind::Rod as u8 {
                            let e = at(24);
                            for q in 0..=8 {
                                let f = q as f64 / 8.0;
                                let pt = [c[0] + (e[0] - c[0]) * f, c[1] + (e[1] - c[1]) * f, c[2] + (e[2] - c[2]) * f];
                                if let Some([x, y, _]) = p.camera.project(pt) {
                                    if x >= 0.0 && x <= width && y >= 0.0 && y <= height {
                                        v.push([x as f32, y as f32, (3.0 * dpr) as f32]);
                                    }
                                }
                            }
                            continue;
                        }
                        let size = f32_at(r, 12).abs().max(f32_at(r, 16).abs()).max(f32_at(r, 20).abs()) as f64;
                        if let Some([x, y, _]) = p.camera.project(c) {
                            let rad = (0.5 * p.camera.pixels(c, 0.5 * size)).min(0.25 * width.min(height)) as f32;
                            if x >= -(rad as f64) && x <= width + rad as f64 && y >= -(rad as f64) && y <= height + rad as f64 {
                                v.push([x as f32, y as f32, rad.max(1.0)]);
                            }
                        }
                    }
                }
                v.extend(p.frame.marks.iter().filter(|m| m.on_screen && m.r < 0.25 * width.min(height)).map(|m| [m.x as f32, m.y as f32, m.r as f32]));
                v
            })
            .unwrap_or_default();
        self.drawn_box = {
            let mut b = [f32::MAX, f32::MAX, f32::MIN, f32::MIN];
            for &[x, y, r] in &self.drawn_marks {
                b = [b[0].min(x - r).max(0.0), b[1].min(y - r).max(0.0), b[2].max(x + r).min(w), b[3].max(y + r).min(h)];
            }
            (b[0] < b[2] && b[1] < b[3]).then_some(b)
        };
        (out, kept)
    }

    /// The caption of the rung that carries most weight at `z`: its name, its status, its
    /// source line, and the scale bar's length as words (for example "1 nm").
    /// The fifth field is the scale bar's length in device pixels.
    pub fn caption(&self, z: f64, height: f64) -> Option<(&'static str, &'static str, &'static str, String, f64)> {
        let best = visible(&self.rungs, z).into_iter().filter(|(i, _)| self.rungs[*i].z_hi > self.rungs[*i].z_lo).max_by(|a, b| a.1.total_cmp(&b.1))?;
        let s = &self.scenes[best.0];
        let (px, name) = scale_bar(z, height);
        Some((s.name(), s.status().label(), s.source(), name, px))
    }

    /// The coordination phase of the dominant rung at `z`.
    pub fn phase_at(&self, z: f64) -> Option<CoordinationPhase> {
        let best = visible(&self.rungs, z).into_iter().filter(|(i, _)| self.rungs[*i].z_hi > self.rungs[*i].z_lo).max_by(|a, b| a.1.total_cmp(&b.1))?;
        Some(self.scenes[best.0].phase())
    }

    /// The rung that carries most weight at `z`, if any is drawn there.
    pub fn dominant(&self, z: f64) -> Option<usize> {
        visible(&self.rungs, z).into_iter().filter(|(i, _)| self.rungs[*i].z_hi > self.rungs[*i].z_lo).max_by(|a, b| a.1.total_cmp(&b.1)).map(|b| b.0)
    }

    // ---- the story of the frame ----

    /// The story scenes this ladder tells, in the order told ([`story::TOLD`]), with no repeats.
    fn story_scenes(&self) -> Vec<u8> {
        let mut v: Vec<u8> = self.scenes.iter().flat_map(|s| s.story().iter().copied()).collect();
        v.sort_unstable_by_key(|&n| (story::told_rank(n), n));
        v.dedup();
        v
    }

    /// How many scenes of the story this ladder tells.
    pub fn story_len(&self) -> usize {
        self.story_scenes().len()
    }

    /// The `i`th told scene's number and the zoom it is best seen at.
    pub fn story_home(&self, i: usize) -> (u8, f64) {
        let n = self.story_scenes().get(i).copied().unwrap_or(1);
        (n, story::scene(n).home.0)
    }

    /// The story scene told at `z`: the dominant rung's.
    pub fn story_at(&self, z: f64) -> Option<u8> {
        self.dominant(z).and_then(|i| self.scenes[i].story_at(z))
    }

    /// The chips at `z`.
    pub fn chips_at(&self, z: f64) -> Vec<Chip> {
        self.dominant(z).map(|i| self.scenes[i].chips(z)).unwrap_or_default()
    }

    /// The numbers at `z` for a view `width_px` wide: the dominant rung's (cells, frames, then its own).
    pub fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        self.dominant(z).map(|i| self.scenes[i].readouts(z, width_px)).unwrap_or_else(|| story::view_readouts(z, width_px))
    }

    /// The control at `z`: scene 11's button, else the dominant rung's own.
    pub fn control_at(&self, z: f64) -> Option<Control> {
        if self.story_at(z) == Some(12) {
            return story::scene(12).control.map(Control::button);
        }
        self.dominant(z).and_then(|i| self.scenes[i].control())
    }

    /// Set the dominant rung's control at `z`.
    pub fn set_control_at(&mut self, z: f64, v: f64) {
        if let Some(i) = self.dominant(z) {
            self.scenes[i].set_control(v);
        }
    }

    /// Every sentence a visitor reads at `z`: the scene's, then the two counts in words.
    pub fn visitor_sentences(&self, z: f64, width_px: f64) -> Vec<String> {
        story::view_sentences(self.story_at(z).map(story::scene), &self.readouts(z, width_px))
    }

    /// How long the story on rails holds the `i`th scene told, in seconds: long enough to read
    /// its caption (three seconds to look, then a quarter of a second a word, about 240 words a
    /// minute), and never under six. The numbers under the caption are not counted: they are
    /// there to look up, not to wait for.
    pub fn story_hold(&self, i: usize) -> f64 {
        let (n, _) = self.story_home(i);
        let read = story::reading_hold(n);
        // a scene that is a journey is held for as long as the journey takes
        self.story_travel(i).map_or(read, |t| read.max(t.2))
    }

    /// The story on rails begins the `i`th scene told: every rung that tells it is told so.
    pub fn story_begin(&mut self, i: usize) {
        let (n, _) = self.story_home(i);
        for s in self.scenes.iter_mut().filter(|s| s.story().contains(&n)) {
            s.begin(n);
        }
    }

    /// The journey of the `i`th scene told, if it is one ([`Scene::travel`]).
    pub fn story_travel(&self, i: usize) -> Option<(f64, f64, f64)> {
        let (n, _) = self.story_home(i);
        self.scenes.iter().filter(|s| s.story().contains(&n)).find_map(|s| s.travel())
    }

    /// The zoom the story on rails shows the `i`th scene told at, `t` seconds into its hold: its
    /// home, or for a journey the place along it (even in decades, so the count of cells across
    /// the view climbs by the same factor every second).
    pub fn story_zoom(&self, i: usize, t: f64) -> f64 {
        let (n, _) = self.story_home(i);
        // a journey that says its own path (it holds, then moves) is taken as it says
        if let Some(z) = self.scenes.iter().filter(|s| s.story().contains(&n)).find_map(|s| s.zoom_at(t)) {
            return z;
        }
        match self.story_travel(i) {
            Some((z0, z1, secs)) if secs > 0.0 => z0 + (z1 - z0) * (t / secs).clamp(0.0, 1.0),
            _ => self.story_home(i).1,
        }
    }

    /// The yaw and pitch the story on rails shows the `i`th scene told at, `t` seconds into its
    /// hold ([`Scene::pose_at`]), or `None` for its home pose.
    pub fn story_pose(&self, i: usize, t: f64) -> Option<(f64, f64)> {
        let (n, _) = self.story_home(i);
        self.scenes.iter().filter(|s| s.story().contains(&n)).find_map(|s| s.pose_at(t))
    }

    /// Which sentence of the `i`th scene told is on the card `t` seconds into its hold. The
    /// sentences are BEATS, one at a time: each is held for its share of the scene's hold, by its
    /// words plus four (a short sentence is still looked at).
    pub fn story_beat(&self, i: usize, t: f64) -> usize {
        let (n, _) = self.story_home(i);
        story::beat_at(n, t, self.story_hold(i))
    }

    /// Where the dominant rung's kernel bytes came from ([`Scene::tier_source`]), or `None`.
    pub fn tier_source(&self, z: f64) -> Option<u32> {
        self.dominant(z).and_then(|i| self.scenes[i].tier_source())
    }

    /// The live line at `z` for a view `width_px` wide: what the dominant rung says it is doing
    /// now ([`Scene::action_line`]), else the count of cells across the view, from
    /// `holon_closure::frame::cells`.
    pub fn story_status(&self, z: f64, width_px: f64) -> String {
        self.dominant(z).and_then(|i| self.scenes[i].action_line(z, width_px)).unwrap_or_else(|| story::cells_line(z, width_px))
    }

    /// The ring round the thing the sentence on show names ([`Scene::spotlight`]): amber, drawn as
    /// line marks in device pixels, faded in and out with the sentence and breathing slowly.
    #[allow(clippy::too_many_arguments)]
    pub fn spotlight(&self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> Option<([f32; 3], f32)> {
        let (i, t) = self.say?;
        if i >= self.story_len() {
            return None;
        }
        let (n, _) = self.story_home(i);
        let hold = self.story_hold(i);
        let (k, part) = story::beat_and_part(n, t, hold);
        let sc = story::scene(n);
        let weight = |x: &str| x.split_whitespace().count() as f64 + 4.0;
        let total: f64 = sc.sentences.iter().map(|x| weight(x)).sum();
        let share = hold * sc.sentences.get(k).map_or(4.0, |x| weight(x)) / total;
        let a = ((part * share / SAY_FADE).min((1.0 - part) * share / SAY_FADE)).clamp(0.0, 1.0) as f32;
        let r = self.dominant(z)?;
        let (_, view) = self.seen(r, z, yaw, pitch, width, height, dpr);
        self.scenes[r].spotlight(z, &view, k).map(|c| (c, a))
    }

    /// [`Ladder::spotlight`] as marks: a ring of 72 short lines.
    #[allow(clippy::too_many_arguments)]
    pub fn spotlight_marks(&self, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> Vec<holon_draw::Instance> {
        let Some(([x, y, r], a)) = self.spotlight(z, yaw, pitch, width, height, dpr) else { return Vec::new() };
        let d = dpr as f32;
        let breathe = 0.75 + 0.25 * (clock as f32 * 2.4).sin();
        let alpha = (235.0 * a * breathe) as u8;
        let seg = 72;
        (0..seg)
            .map(|s| {
                let a0 = std::f32::consts::TAU * s as f32 / seg as f32;
                let a1 = std::f32::consts::TAU * (s + 1) as f32 / seg as f32;
                let mut m = holon_draw::Instance::new(holon_draw::Kind::Line, [x + r * a0.cos(), y + r * a0.sin(), 0.0], [2.5 * d, 0.0, 0.0]).colour([212, 154, 54, alpha]);
                m.aux = [x + r * a1.cos(), y + r * a1.sin(), 0.0];
                m
            })
            .collect()
    }

    /// Where a scene names no part to ring ([`Scene::spotlight`] is `None`), the spotlight goes to
    /// the scene's own label that shares the most words with the sentence on show: a ring on the
    /// point of the thing it names where the label knows it ([`Label::at`]), else an outline
    /// round the label (after CEWPOS's outline on the element a step names); none where no label
    /// shares a word.
    #[allow(clippy::too_many_arguments)]
    pub fn outline_marks(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> Vec<holon_draw::Instance> {
        let Some((i, t)) = self.say else { return Vec::new() };
        if i >= self.story_len() || self.spotlight(z, yaw, pitch, width, height, dpr).is_some() {
            return Vec::new();
        }
        let (n, _) = self.story_home(i);
        let hold = self.story_hold(i);
        let (k, part) = story::beat_and_part(n, t, hold);
        let sc = story::scene(n);
        let Some(sentence) = sc.sentences.get(k) else { return Vec::new() };
        const STOP: [&str; 24] = ["the", "and", "that", "this", "with", "from", "its", "are", "for", "one", "each", "every", "then", "into", "only", "all", "what", "when", "will", "has", "have", "was", "not", "but"];
        let words = |x: &str| -> Vec<String> {
            x.to_lowercase()
                .split(|c: char| !c.is_alphabetic())
                .filter(|w| w.len() >= 3 && !STOP.contains(w))
                .map(|w| w.chars().take(5).collect::<String>())
                .collect()
        };
        let said = words(sentence);
        let labels: Vec<Label> = self.picture_overlays(text, z, yaw, pitch, width, height, dpr).into_iter().flat_map(|(_, o)| o.labels).collect();
        // a scene with no words on its picture names no part: no ring
        if labels.is_empty() {
            return Vec::new();
        }
        let best = labels.iter().map(|l| (words(&l.text).iter().filter(|w| said.contains(w)).count(), l)).filter(|(c, _)| *c > 0).max_by_key(|(c, _)| *c);
        let Some((_, l)) = best else { return Vec::new() };
        let r = label_rect(l, text, width, height, dpr);
        let weight = |x: &str| x.split_whitespace().count() as f64 + 4.0;
        let total: f64 = sc.sentences.iter().map(|x| weight(x)).sum();
        let share = hold * weight(sentence) / total;
        let a = ((part * share / SAY_FADE).min((1.0 - part) * share / SAY_FADE)).clamp(0.0, 1.0) as f32;
        let d = dpr as f32;
        let breathe = 0.75 + 0.25 * (clock as f32 * 2.4).sin();
        let alpha = (235.0 * a * breathe) as u8;
        // the label knows the point of the thing it names: a ring on that point
        if let Some([x, y]) = l.at {
            let rr = 12.0 * d;
            let seg = 48;
            return (0..seg)
                .map(|q| {
                    let a0 = std::f32::consts::TAU * q as f32 / seg as f32;
                    let a1 = std::f32::consts::TAU * (q + 1) as f32 / seg as f32;
                    let mut m = holon_draw::Instance::new(holon_draw::Kind::Line, [x + rr * a0.cos(), y + rr * a0.sin(), 0.0], [2.5 * d, 0.0, 0.0]).colour([212, 154, 54, alpha]);
                    m.aux = [x + rr * a1.cos(), y + rr * a1.sin(), 0.0];
                    m
                })
                .collect();
        }
        let (x0, y0, x1, y1) = (r[0] - 8.0 * d, r[1] - 6.0 * d, r[0] + r[2] + 8.0 * d, r[1] + r[3] + 6.0 * d);
        [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]]
            .iter()
            .map(|e| {
                let mut m = holon_draw::Instance::new(holon_draw::Kind::Line, [e[0], e[1], 0.0], [2.0 * d, 0.0, 0.0]).colour([212, 154, 54, alpha]);
                m.aux = [e[2], e[3], 0.0];
                m
            })
            .collect()
    }

    /// The story's sentence drawn in the picture ([`Ladder::say`]): the sentence of the beat on
    /// show, in the STORY style, wrapped to its block, one label a line, centred on the point
    /// the dominant scene names ([`Scene::say_at`]) or in the band under the page's controls;
    /// faded in over the first [`SAY_FADE`] seconds of its beat and out over the last.
    #[allow(clippy::too_many_arguments)]
    pub fn say_labels(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> Vec<Label> {
        self.say_layout(text, z, yaw, pitch, width, height, dpr).0
    }

    /// [`Ladder::say_labels`], and whether the sentence had to stand on the picture: true only
    /// where no band of the window, in any column, was clear of the labels, the overlay's figures
    /// and the drawing.
    #[allow(clippy::too_many_arguments)]
    pub fn say_layout(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> (Vec<Label>, bool) {
        let lines = self.say_place(text, z, yaw, pitch, width, height, dpr);
        let d = dpr as f32;
        let on = lines.iter().any(|l| {
            let r = label_rect(l, text, width, height, dpr);
            covers_drawing(&[r[0] - 4.0 * d, r[1] - 2.0 * d, r[2] + 8.0 * d, r[3] + 4.0 * d], &self.drawn_marks)
        });
        (lines, on)
    }

    #[allow(clippy::too_many_arguments)]
    fn say_place(&self, text: &mut dyn holon_draw::ui::Text, z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64) -> Vec<Label> {
        let Some((i, t)) = self.say else { return Vec::new() };
        if i >= self.story_len() {
            return Vec::new();
        }
        let (n, _) = self.story_home(i);
        let hold = self.story_hold(i);
        let (k, part) = story::beat_and_part(n, t, hold);
        let sc = story::scene(n);
        let Some(sentence) = sc.sentences.get(k) else { return Vec::new() };
        let weight = |x: &str| x.split_whitespace().count() as f64 + 4.0;
        let total: f64 = sc.sentences.iter().map(|x| weight(x)).sum();
        let share = hold * weight(sentence) / total;
        let a = ((part * share / SAY_FADE).min((1.0 - part) * share / SAY_FADE)).clamp(0.0, 1.0);
        let d = dpr as f32;
        let wide = (SAY_WIDE * d).min(0.88 * width as f32);
        // the words, wrapped greedily by the provider's own measure, to a block `maxw` wide
        let wrap = |maxw: f32, text: &mut dyn holon_draw::ui::Text| -> Vec<String> {
            let mut lines: Vec<String> = Vec::new();
            for word in sentence.split_whitespace() {
                let next = match lines.last() {
                    Some(l) => format!("{l} {word}"),
                    None => word.to_string(),
                };
                if lines.is_empty() || text.place(&next, holon_draw::ui::STORY).w > maxw {
                    lines.push(word.to_string());
                } else {
                    *lines.last_mut().unwrap() = next;
                }
            }
            lines
        };
        let line_h = (holon_draw::ui::STYLE_PX[holon_draw::ui::STORY as usize] * 1.32 * d).ceil();
        let at = self.dominant(z).and_then(|r| {
            let (_, view) = self.seen(r, z, yaw, pitch, width, height, dpr);
            self.scenes[r].say_at(z, &view, k)
        });
        let top = SAY_TOP * d;
        let colour = [237, 233, 223, (255.0 * a) as u8];
        // the columns the block may stand in: across the middle, and on a window wider than it is
        // tall, down either side, narrower
        let mut columns: Vec<(f32, Vec<String>)> = vec![(0.5 * width as f32, wrap(wide, text))];
        if width > height {
            let side = wide.min(0.3 * width as f32);
            let lines = wrap(side, text);
            columns.push((16.0 * d + 0.5 * side, lines.clone()));
            columns.push((width as f32 - 16.0 * d - 0.5 * side, lines));
        }
        // CLEAR OF EVERY LABEL OF THE PICTURE, of the overlay's figures and of the drawing
        let pic = self.picture_overlays(text, z, yaw, pitch, width, height, dpr);
        let mut others: Vec<[f32; 4]> = pic.iter().flat_map(|(_, o)| o.labels.iter()).map(|l| label_rect(l, text, width, height, dpr)).collect();
        others.extend(pic.iter().flat_map(|(_, o)| o.marks.iter()).filter(|m| is_figure(m, dpr)).map(mark_rect));
        // and off the spotlight's ring
        others.extend(self.spotlight_marks(z, yaw, pitch, width, height, dpr, 0.0).iter().map(mark_rect));
        let make = |cx: f32, lines: &[String], y: f32| -> Vec<Label> {
            lines.iter().enumerate().map(|(j, line)| Label { at: None, text: line.clone(), x: cx, y: y + j as f32 * line_h, align: 0, style: holon_draw::ui::STORY, colour }).collect()
        };
        let mut first: Option<Vec<Label>> = None;
        // first clear of all three; then of the labels and the figures alone
        for keep_off_drawing in [true, false] {
            for (c, (cx0, lines)) in columns.iter().enumerate() {
                let block = line_h * lines.len() as f32;
                let bottom = (height as f32 - block - 8.0 * d).max(top);
                // BESIDE WHAT IT NAMES: where the scene says, else just above its picture, else
                // just below it, else in the band under the controls
                let ring = self.spotlight(z, yaw, pitch, width, height, dpr).map(|(c, _)| [c[0] - c[2], c[1] - c[2], c[0] + c[2], c[1] + c[2]]);
                let beside = ring.or(self.drawn_box).map(|b| {
                    let above = b[1] - block - 16.0 * d;
                    let below = b[3] + 16.0 * d;
                    if above >= top {
                        above
                    } else if below + block <= height as f32 - 8.0 * d {
                        below
                    } else {
                        top + 8.0 * d
                    }
                });
                let (cx, y0) = match (c, at) {
                    (0, Some([x, y])) => (x, y),
                    _ => (*cx0, beside.unwrap_or(top + 8.0 * d)),
                };
                let y0 = y0.clamp(top, bottom);
                let half = 0.5 * if c == 0 { wide } else { wide.min(0.3 * width as f32) };
                let cx = cx.clamp(half.min(0.5 * width as f32), (width as f32 - half).max(0.5 * width as f32));
                if first.is_none() {
                    first = Some(make(cx, lines, y0));
                }
                // the nearest height first, down then up, half a line at a time
                let step = 0.5 * line_h;
                let mut tries = vec![y0];
                let mut k = 1.0;
                while y0 + k * step <= bottom || y0 - k * step >= top {
                    if y0 + k * step <= bottom {
                        tries.push(y0 + k * step);
                    }
                    if y0 - k * step >= top {
                        tries.push(y0 - k * step);
                    }
                    k += 1.0;
                }
                for &y in &tries {
                    let cand = make(cx, lines, y);
                    let clear = cand.iter().all(|l| {
                        let r = label_rect(l, text, width, height, dpr);
                        // a little air round each line of the sentence; more against the labels and
                        // figures, so the sentence's pill and a label's backing never touch
                        let near = [r[0] - 22.0 * d, r[1] - 12.0 * d, r[2] + 44.0 * d, r[3] + 24.0 * d];
                        let r = [r[0] - 4.0 * d, r[1] - 2.0 * d, r[2] + 8.0 * d, r[3] + 4.0 * d];
                        others.iter().all(|o| !rects_meet(&near, o)) && !(keep_off_drawing && covers_drawing(&r, &self.drawn_marks))
                    });
                    if clear {
                        return cand;
                    }
                }
            }
        }
        first.unwrap_or_default()
    }
}

/// A scale bar at `z` (log10 metres per device pixel) on a viewport `height` pixels high: the
/// largest 1, 2 or 5 times a power of ten that is at most a fifth of the view, its length in
/// pixels, and its name.
pub fn scale_bar(z: f64, height: f64) -> (f64, String) {
    let z = z + height.log10(); // the view's height in metres, as a logarithm
    const LY: f64 = 9.4607e15;
    let target = 10f64.powf(z) / 5.0;
    // a round number of light years beyond a tenth of one, else of metres
    let unit = if target >= 0.1 * LY { LY } else { 1.0 };
    let t = target / unit;
    let e = t.log10().floor();
    let base = 10f64.powf(e);
    let m = if t >= 5.0 * base { 5.0 } else if t >= 2.0 * base { 2.0 } else { 1.0 };
    let metres = m * base * unit;
    let px = metres / 10f64.powf(z) * height;
    (px, name_length(metres))
}

/// A length in words, in the unit that reads best: from yoctometres to light years.
pub fn name_length(m: f64) -> String {
    const LY: f64 = 9.4607e15;
    if m >= 0.1 * LY {
        let ly = m / LY;
        for (u, n) in [(1e9, " billion"), (1e6, " million")] {
            if ly >= u {
                return format!("{}{} light years", trim(ly / u), n);
            }
        }
        return format!("{} light year{}", trim(ly), if ly == 1.0 { "" } else { "s" });
    }
    let units = [(1e24, "Ym"), (1e21, "Zm"), (1e18, "Em"), (1e15, "Pm"), (1e12, "Tm"), (1e9, "Gm"), (1e6, "Mm"), (1e3, "km"), (1.0, "m"), (1e-2, "cm"), (1e-3, "mm"), (1e-6, "µm"), (1e-9, "nm"), (1e-12, "pm"), (1e-15, "fm"), (1e-18, "am"), (1e-21, "zm"), (1e-24, "ym")];
    for (u, n) in units {
        if m >= u {
            return format!("{} {}", trim(m / u), n);
        }
    }
    format!("{:.0e} m", m)
}

fn trim(x: f64) -> String {
    let s = if x >= 100.0 { format!("{:.0}", x) } else if x >= 10.0 { format!("{:.1}", x) } else { format!("{:.2}", x) };
    let s = if s.contains('.') { s.trim_end_matches('0').trim_end_matches('.').to_string() } else { s };
    s
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Dummy(&'static str, f64, f64, i32);
    impl Scene for Dummy {
        fn name(&self) -> &'static str {
            self.0
        }
        fn unit(&self) -> i32 {
            self.3
        }
        fn status(&self) -> Status {
            Status::Illustration
        }
        fn source(&self) -> &'static str {
            "test"
        }
        fn span(&self) -> (f64, f64) {
            (self.1, self.2)
        }
        fn tiles(&mut self, _z: f64, _c: f64, _a: f64) -> Vec<Tile> {
            vec![Tile { id: 1, origin: [0.0; 3], version: 1, layer: 0, screen: false, params: holon_draw::PARAMS_NEUTRAL, marks: vec![holon_draw::Instance::new(holon_draw::Kind::Sphere, [0.0; 3], [1.0, 0.0, 0.0]).tagged(1)] }]
        }
    }

    fn ladder(clamp: bool) -> Ladder {
        let s: Vec<Box<dyn Scene>> = vec![Box::new(Dummy("far", 5.0, 11.0, 11)), Box::new(Dummy("vacuum", -38.0, -19.0, -25)), Box::new(Dummy("atoms", -14.0, -11.0, -10)), Box::new(Dummy("drop", -11.0, -3.0, -4))];
        Ladder::new(s, Band { z_lo: -1.0, z_hi: 4.2, clamp })
    }

    #[test]
    fn the_rungs_tile_the_whole_range_outside_the_host_with_no_gap() {
        let l = ladder(false);
        let names: Vec<&str> = l.rungs.iter().map(|r| r.name).collect();
        assert_eq!(names, ["vacuum", "atoms", "drop", "far"]);
        assert_eq!(l.rungs[0].z_lo, Z_MIN);
        assert_eq!(l.rungs[3].z_hi, Z_MAX);
        for w in l.rungs.windows(2) {
            assert!(w[0].z_hi <= w[1].z_lo + 1e-12);
        }
        // the drop rung ends where the host begins, the far rung starts where it ends
        assert_eq!(l.rungs[2].z_hi, -1.0);
        assert_eq!(l.rungs[3].z_lo, 4.2);
        // every z outside the host's band is covered by the ladder or the host, summing to 1
        for k in 0..620 {
            let z = Z_MIN + k as f64 * 0.1;
            let host = host_weight(&l.band, z);
            let rungs: f64 = visible(&l.rungs, z).iter().map(|x| x.1).sum();
            if z > Z_MIN + 0.3 && z < Z_MAX - 0.3 {
                assert!((host + rungs - 1.0).abs() < 1e-9 || (host == 1.0), "{z}: host {host} rungs {rungs}");
            }
        }
    }

    struct Cut(&'static str, f64, f64, bool);
    impl Scene for Cut {
        fn name(&self) -> &'static str {
            self.0
        }
        fn unit(&self) -> i32 {
            -15
        }
        fn status(&self) -> Status {
            Status::Simulated
        }
        fn source(&self) -> &'static str {
            "test"
        }
        fn span(&self) -> (f64, f64) {
            (self.1, self.2)
        }
        fn cut_below(&self) -> bool {
            self.3
        }
        fn tiles(&mut self, _z: f64, _c: f64, _a: f64) -> Vec<Tile> {
            Vec::new()
        }
    }

    #[test]
    fn at_a_cut_one_rung_is_drawn_whole_and_elsewhere_neighbours_fade() {
        // a field below, a chain above it (a cut between: a different theory), a nucleus above
        // the chain (a fade)
        let s: Vec<Box<dyn Scene>> = vec![Box::new(Cut("field", -20.0, -19.0, false)), Box::new(Cut("chain", -19.0, -18.0, true)), Box::new(Cut("nucleus", -18.0, -16.0, false))];
        let mut l = Ladder::new(s, Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
        assert_eq!(l.cuts, vec![-19.0]);
        for (z, want) in [(-19.1, vec![("field", 1.0)]), (-18.95, vec![("chain", 1.0)]), (-19.0, vec![("chain", 1.0)])] {
            let p = l.passes(z, 0.4, 0.3, 800.0, 600.0, 1.0, 0.0);
            let got: Vec<(&str, f64)> = p.iter().map(|x| (l.rungs[x.rung].name, x.weight)).collect();
            assert_eq!(got, want, "at {z}");
        }
        // the chain to nucleus boundary still fades
        assert_eq!(l.passes(-18.0, 0.4, 0.3, 800.0, 600.0, 1.0, 0.0).len(), 2);
    }

    #[test]
    fn a_pan_moves_the_view_by_its_metres_across_the_screen() {
        let mut l = ladder(false);
        let (w, h) = (800.0, 600.0);
        let z = -12.5; // the atoms rung: a pixel is 10^-12.5 m
        let before = l.passes(z, 0.5, 0.3, w, h, 1.0, 0.0);
        let p0 = before[0].camera.project([0.0; 3]).unwrap();
        // pan 100 pixels' worth of metres to the right: the scene's origin moves 100 px left
        l.pan = [100.0 * 10f64.powf(z), 0.0];
        let after = l.passes(z, 0.5, 0.3, w, h, 1.0, 0.0);
        let p1 = after[0].camera.project([0.0; 3]).unwrap();
        assert!((p0[0] - p1[0] - 100.0).abs() < 1e-6 && (p0[1] - p1[1]).abs() < 1e-6, "{p0:?} {p1:?}");
    }

    #[test]
    fn with_no_host_the_rungs_meet_each_other_and_cover_everything() {
        let s: Vec<Box<dyn Scene>> = vec![Box::new(Dummy("far", 5.0, 11.0, 11)), Box::new(Dummy("vacuum", -38.0, -19.0, -25)), Box::new(Dummy("atoms", -14.0, -11.0, -10)), Box::new(Dummy("drop", -11.0, -3.0, -4))];
        let mut l = Ladder::new(s, Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
        assert_eq!(l.rungs[2].z_hi, l.rungs[3].z_lo, "the drop meets the far rung");
        for k in 0..600 {
            let z = Z_MIN + 0.3 + k as f64 * 0.1;
            if z > Z_MAX - 0.3 {
                break;
            }
            assert!(!l.passes(z, 0.5, 0.3, 800.0, 600.0, 1.0, 0.0).is_empty(), "nothing drawn at {z}");
        }
    }

    #[test]
    fn with_the_switch_on_nothing_is_drawn_and_off_a_pass_per_visible_rung() {
        let mut on = ladder(true);
        assert!(on.passes(-12.5, 0.5, 0.3, 800.0, 600.0, 1.0, 0.0).is_empty());
        let mut off = ladder(false);
        let p = off.passes(-12.5, 0.5, 0.3, 800.0, 600.0, 1.0, 0.0);
        assert_eq!(p.len(), 1);
        assert_eq!(off.rungs[p[0].rung].name, "atoms");
        assert!((p[0].weight - 1.0).abs() < 1e-12);
        // at the edge between two rungs, two passes whose weights sum to 1
        let edge = off.rungs[1].z_hi;
        let p = off.passes(edge, 0.5, 0.3, 800.0, 600.0, 1.0, 0.0);
        assert_eq!(p.len(), 2);
        assert!((p.iter().map(|x| x.weight).sum::<f64>() - 1.0).abs() < 1e-9);
        // the weight is in every world batch's alpha
        assert!(p[0].frame.batches.iter().all(|b| (b.params[PARAM_DIM + 3] as f64 - p[0].weight).abs() < 1e-6));
    }

    #[test]
    fn a_host_on_the_canvas_sets_the_ladders_share_and_sees_its_globe_orthographically() {
        use holon_draw::ladder::Band;
        // the twin's band: street 0.1 m a pixel, globe at 10^4.2 m a pixel
        let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
        let mut l = Ladder::standard(band);
        let earth = l.rungs.iter().position(|r| r.name == "the Earth and the Moon").unwrap();
        assert_eq!(l.rungs[earth].z_lo, 4.2);
        // the host's weight falls PAST the edge (the ladder's own fade is centred on it): at the
        // edge the host says 1 and nothing is drawn; a quarter decade past, a half each
        l.host = Some(Host { weight: 1.0, far_eye: true });
        assert!(l.passes(4.2, 0.3, 0.5, 780.0, 1688.0, 2.0, 0.0).is_empty());
        l.host = Some(Host { weight: 0.5, far_eye: true });
        let p = l.passes(4.45, 0.3, 0.5, 780.0, 1688.0, 2.0, 0.0);
        assert_eq!((p.len(), p[0].rung, p[0].weight), (1, earth, 0.5));
        assert!(p[0].frame.batches.iter().filter(|b| !b.screen).all(|b| b.params[PARAM_DIM + 3] == 0.5));
        l.host = Some(Host { weight: 0.25, far_eye: true });
        assert_eq!(l.passes(4.3, 0.3, 0.5, 780.0, 1688.0, 2.0, 0.0)[0].weight, 0.75);
        // the same going in, on the finest rung below the street
        let p = l.passes(-1.2, 0.3, 0.5, 780.0, 1688.0, 2.0, 0.0);
        assert!((p.iter().map(|x| x.weight).sum::<f64>() - 0.75).abs() < 1e-12);
        // with the switch on, nothing, whatever the host says
        l.band.clamp = true;
        assert!(l.passes(4.6, 0.3, 0.5, 780.0, 1688.0, 2.0, 0.0).is_empty());
        l.band.clamp = false;

        // THE EARTH'S SIZE AT THE HAND-OFF. The twin's globe is orthographic: the Earth's limb
        // is 6,371,000 / 10^z pixels from the centre. Seen in perspective from the usual
        // distance the limb is some 6 % wider; from FAR_EYE times as far it is within a tenth
        // of a pixel (a third of one on the 4K window), on a phone and on a desk (390 x 844 at 2 and 1440 x 900 at 1, where the
        // twin's globe has radius k = 0.86 * min(w, h) / 2 CSS pixels at zoom 1, and on a
        // 4K window, the largest globe)
        let limb = |cam: &Camera, yaw: f64, pitch: f64| {
            // the widest any point of the sphere is drawn from the centre, in pixels
            let (rt, up) = screen_axes(yaw, pitch);
            let eye = [pitch.cos() * yaw.cos(), pitch.cos() * yaw.sin(), pitch.sin()];
            let c = cam.project([0.0; 3]).unwrap();
            (0..=2000).map(|k| {
                let th = std::f64::consts::PI * k as f64 / 2000.0;
                let p = [0, 1, 2].map(|i| 6.371 * (th.sin() * (0.6 * rt[i] + 0.8 * up[i]) + th.cos() * eye[i]));
                let q = cam.project(p).unwrap();
                ((q[0] - c[0]).powi(2) + (q[1] - c[1]).powi(2)).sqrt()
            }).fold(0.0, f64::max)
        };
        for (w, h, scale) in [(390.0, 844.0, 2.0), (1440.0, 900.0, 1.0), (3840.0, 2160.0, 1.0)] {
            let k = 0.86 * f64::min(w, h) / 2.0 * scale; // device pixels
            let z = (6.371e6 / k).log10();
            let mut l = Ladder::standard(Band { z_lo: -1.0, z_hi: z, clamp: false });
            l.host = Some(Host { weight: 0.5, far_eye: true });
            let (yaw, pitch) = (-1.3, 0.7);
            for dz in [0.0, 0.25] {
                let p = l.passes(z + dz, yaw, pitch, w * scale, h * scale, scale, 0.0);
                let want = k / 10f64.powf(dz);
                let got = limb(&p[0].camera, yaw, pitch);
                assert!((got - want).abs() < if w > 2000.0 { 0.5 } else { 0.1 }, "{w} x {h}: the limb at {got} px, the twin's at {want}");
                // the view's centre is the point of the Earth at longitude yaw, latitude pitch
                let c = p[0].camera.project([0.0; 3]).unwrap();
                let sub = p[0].camera.project([6.371 * pitch.cos() * yaw.cos(), 6.371 * pitch.cos() * yaw.sin(), 6.371 * pitch.sin()]).unwrap();
                assert!((sub[0] - c[0]).abs() < 1e-6 && (sub[1] - c[1]).abs() < 1e-6);
                // and north is up: the pole is straight above the centre
                let pole = p[0].camera.project([0.0, 0.0, 6.371]).unwrap();
                assert!((pole[0] - c[0]).abs() < 1e-6 && pole[1] < c[1]);
            }
            // without the far eye the same Earth would be drawn too large by more than a pixel
            l.host = Some(Host { weight: 0.5, far_eye: false });
            let p = l.passes(z, yaw, pitch, w * scale, h * scale, scale, 0.0);
            assert!(limb(&p[0].camera, yaw, pitch) - k > 1.0);
            // the eye is back at its usual place a decade past the edge, and was never moved
            // for the rungs finer than the band
            l.host = Some(Host { weight: 0.0, far_eye: true });
            let e = l.rungs.iter().position(|r| r.name == "the Earth and the Moon").unwrap();
            assert_eq!((l.eye_factor(e, z), l.eye_factor(e, z + 0.25), l.eye_factor(e, z + 1.0), l.eye_factor(0, -3.0)), (FAR_EYE, FAR_EYE, 1.0, 1.0));
            assert!(l.eye_factor(e, z + 0.6) > 1.0 && l.eye_factor(e, z + 0.6) < FAR_EYE);
        }
        // at the usual distance and an ordinary pitch the hosted camera is the core's camera
        let r = Rung { name: "", z_lo: 0.0, z_hi: 9.0, unit: 6, status: Status::Catalogue };
        let (a, b) = (hosted_camera(&r, 5.0, [1.0, 2.0, 3.0], 0.7, -0.4, 0.785, 800.0, 600.0, 1.0), rung_camera(&r, 5.0, [1.0, 2.0, 3.0], 0.7, -0.4, 0.785, 800.0, 600.0));
        assert!(a.m.iter().zip(&b.m).all(|(x, y)| (x - y).abs() <= 1e-12 * y.abs().max(1.0)) && a.scale == b.scale);
        // and at the pole north is still up (the pole is the centre; Greenwich's far meridian is above it)
        let c = hosted_camera(&r, 5.0, [0.0; 3], 0.0, std::f64::consts::FRAC_PI_2, 0.785, 800.0, 600.0, FAR_EYE);
        let (centre, away) = (c.project([0.0, 0.0, 6.371]).unwrap(), c.project([-3.0, 0.0, 5.0]).unwrap());
        assert!((centre[0] - 400.0).abs() < 1e-6 && (centre[1] - 300.0).abs() < 1e-6 && (away[0] - 400.0).abs() < 1e-6 && away[1] < 300.0);
    }

    #[test]
    fn a_scale_bar_reads_in_words_at_every_scale() {
        // z is metres per pixel: on a 1000-pixel viewport the view is 10^(z+3) metres high
        assert_eq!(scale_bar(-3.0, 1000.0).1, "20 cm");
        assert_eq!(scale_bar(-12.0, 1000.0).1, "200 pm");
        assert_eq!(scale_bar(-18.0, 1000.0).1, "200 am");
        assert_eq!(scale_bar(9.0, 1000.0).1, "200 Gm");
        assert_eq!(scale_bar(18.0, 1000.0).1, "20000 light years");
        assert_eq!(scale_bar(23.9, 1000.0).1, "10 billion light years");
        // the same z on a window twice as tall: the same metres per pixel, so the same bar is
        // the same number of pixels long; the taller window just shows more of the scene
        assert_eq!(scale_bar(-3.0, 2000.0).1, "20 cm");
        assert!((scale_bar(-3.0, 2000.0).0 - scale_bar(-3.0, 1000.0).0).abs() < 1e-9);
        let (px, _) = scale_bar(0.3, 900.0);
        assert!(px > 900.0 / 10.0 && px <= 900.0 / 5.0 + 1e-9);
    }
}

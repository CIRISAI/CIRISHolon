//! Scenes 4 (what mass is), 14 (three copies) and 15 (one read, shared), drawn from the marks the
//! kernel's tier LADDER writes in its WALK scene (`engine/kernel/SPEC_LADDER.md` section 3).
//!
//! The walk is the base kernel's law: on each cell a part moving right and a part moving left; a
//! read on a cell mixes the two (`a` keeps, `b = sqrt(1 - a a)` turns), and a travel moves each
//! part `hop` cells its way. With a hop of one and the read on every cell it is the base kernel's
//! walk bit for bit (gate G-L2). With a hop of three the cells fall into three classes, each a
//! copy of the walk (`ForcedThree.lean`, gate G-L4), and the read sits on one class
//! (`OneClass.lean`): that copy alone turns. A thing spread evenly over the three classes is read
//! by a third (`ThirdShare.lean`, gate G-L5).
//!
//! Nothing here moves a mark. Each scene's script says which tier calls are made when; the tier
//! writes every mark (the comb of the read, the cells, the flashes where the read turned, the
//! holons); the scene puts words beside them.
use super::kscene::{Player, Script, Seg};
use super::meet::label_at;
use crate::story::{self, Chip, Readout};
use crate::tier::Call;
use crate::view::View;
use crate::{Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile};

/// The strips' span of what mass is (`mass2.rs`), off the story since the opening moved onto the mesh.
pub const MASS_LO: f64 = super::meet::MEET_HI; // -21.6
pub const MASS_HI: f64 = -21.25;
/// Scene 14's span, from why light keeps one speed (scene 17) to one read shared, in the cell's own
/// band.
pub const COPIES_LO: f64 = -36.9;
pub const COPIES_HI: f64 = -36.2;
/// Scene 15's span, up to the local relational encounter (scene 19).
pub const SHARED_LO: f64 = COPIES_HI;
pub const SHARED_HI: f64 = super::SHARED_TOP;
/// `log10` of each scene's unit in metres: one unit is one cell of the walk.
pub const MASS_UNIT: i32 = -20;
pub const COPIES_UNIT: i32 = -35;
pub const SHARED_UNIT: i32 = -35;

/// Cells in use, and the first cell of every start (section 3).
pub const N: i32 = 600;
pub const I0: i32 = 150;

/// THIRD-JOIN-1's banked run (`conformance/unify/THIRD_JOIN1_RESULTS.md`, branch `unify/third-join1`):
/// the top quark's mass from the tau's, the heavy family's charged pieces read by a third, and the
/// measured value, GeV.
pub const TOP_ENGINE_GEV: f64 = 173.27;
pub const TOP_MEASURED_GEV: f64 = 172.57;
pub const TOP_MEASURED_ERR_GEV: f64 = 0.29;

/// Where cell `i` is drawn across, in the tier's own placing (section 6): `i - (n - 1) / 2`.
pub fn x_of(i: f64) -> f64 {
    i - (N - 1) as f64 * 0.5
}

pub(crate) fn init(hop: i32, period: i32, cls: i32, order: i32, start: i32, a: f64) -> Call {
    Call::WalkInit { hop, period, cls, n: N, order, start, a }
}

/// The STYLE every walk scene sets (section 6): taller cells and holons than the tier's
/// defaults, so a cell of the picture reads on a phone, and lanes far enough apart to be seen
/// side by side from above; the page's palette (PAINT's defaults) kept.
fn preamble(hmax: f64, lane: f64, holonz: f64, holonr: f64, gain: f64) -> Vec<Call> {
    vec![
        Call::StyleReset,
        Call::SetBudget(2048),
        Call::Style(0, gain),   // GAIN: how much weight a cell needs to stand full height
        Call::Style(1, hmax),   // HMAX: how tall a cell holding all the thing stands
        Call::Style(2, lane),   // LANE: how far apart the three lanes are drawn
        Call::Style(3, 0.86),   // CELLW
        Call::Style(4, 0.3),    // COMBR
        Call::Style(5, 0.1),    // FLASH0
        Call::Style(6, 0.22),   // FLASH1: a spark is at most a third of a cell
        Call::Style(7, holonr), // HOLONR
        Call::Style(8, holonz), // HOLONZ
    ]
}

/// When beat `k` of scene `n` starts in its hold.
pub fn beat_start(n: u8, k: usize) -> f64 {
    let hold = story::reading_hold(n);
    let s = story::scene(n).sentences;
    let w = |x: &str| x.split_whitespace().count() as f64 + 4.0;
    let total: f64 = s.iter().map(|x| w(x)).sum();
    s.iter().take(k).map(|x| w(x)).sum::<f64>() / total * hold
}

/// The three kinds of walk scene.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kindof {
    Mass,
    Copies,
    Shared,
}

impl Kindof {
    pub fn scene(self) -> u8 {
        match self {
            Kindof::Mass => 4,
            Kindof::Copies => 14,
            Kindof::Shared => 15,
        }
    }

    /// The script of each scene, beat by beat (`story::beat_and_part`).
    pub fn script(self) -> Script {
        let n = self.scene();
        let at = |k: usize| beat_start(n, k);
        let hold = story::reading_hold(n);
        match self {
            // 0 and 1: light, a = 1, one cell a frame, never turning. 2: matter, a = 0.8, turning at
            // every cell it meets, spreading and slower. 3 and 4: heavier, a = 0.5.
            Kindof::Mass => Script {
                preamble: preamble(7.0, 3.0, 9.5, 1.4, 12.0),
                segs: vec![
                    Seg::new(0.0, 4.0, vec![init(1, 1, 0, 0, 1, 1.0)]),
                    Seg::new(at(2), 4.0, vec![init(1, 1, 0, 0, 1, 0.8)]),
                    Seg::new(at(3), 4.0, vec![init(1, 1, 0, 0, 1, 0.5)]),
                ],
                cycle: hold,
            },
            // The three copies along the line on the tier LADDER, timed to scene 14's beats (scene 14
            // draws the tier COPIES in 3D; this run is read by its own test): three pulses one on
            // each class, the lanes apart. 3 and 4: the read on class 0 turns that copy alone, the
            // other two run on. 5: `ld_set_cls` moves the read to class 1.
            Kindof::Copies => Script {
                preamble: preamble(1.5, 7.0, 3.0, 0.8, 12.0),
                segs: vec![
                    Seg::new(0.0, 0.0, vec![init(3, 3, 0, 1, 2, 1.0)]).lanes(0.01, 1.0, 1.0),
                    Seg::new(at(3), 1.2, vec![Call::SetA(0.8)]).lanes(0.01, 1.0, 1.0),
                    Seg::new(at(5), 1.2, vec![Call::SetCls(1)]).lanes(0.01, 1.0, 1.0),
                ],
                cycle: hold,
            },
            // 0: a thing spread evenly over the three classes, the read on class 0. 1: a thing on
            // the read's own class. 2: spread again, and the three shares. 3 to 5: spread again,
            // the top quark's line.
            Kindof::Shared => Script {
                // the spread thing holds 1/48 a cell: GAIN 80 stands it up
                preamble: preamble(1.5, 7.0, 3.0, 0.8, 80.0),
                segs: vec![
                    Seg::new(0.0, 1.2, vec![init(3, 3, 0, 1, 3, 0.8)]).lanes(0.8, 0.0, 1.0),
                    Seg::new(at(1), 1.2, vec![init(3, 3, 0, 1, 6, 0.8)]).lanes(0.01, 1.0, 1.0),
                    Seg::new(at(2), 1.2, vec![init(3, 3, 0, 1, 3, 0.8)]).lanes(0.01, 1.0, 1.0),
                    Seg::new(at(4), 1.2, vec![init(3, 3, 0, 1, 3, 0.8)]).lanes(0.01, 1.0, 1.0),
                ],
                cycle: hold,
            },
        }
    }

    /// The tile's origin, in cells, in segment `seg`: where the camera sits. Light starts left of
    /// the middle and crosses it; matter and the copies start near the middle.
    fn origin(self, seg: usize) -> [f64; 3] {
        match self {
            Kindof::Mass => [if seg == 0 { 141.5 } else { 149.5 }, 0.0, -4.0],
            Kindof::Copies => [134.5, 0.0, -3.0],
            // the spread thing (cells 150 to 197) in the middle; the thing on the read's own copy (cell 150) in the middle too
            Kindof::Shared => [if seg == 1 { 149.5 } else { 125.5 }, 0.0, -3.0],
        }
    }
}

/// One of the three walk scenes.
pub struct Walk {
    pub kind: Kindof,
    pub player: Player,
    /// The tier's frame count and holon middles at the last few frames: the holon's speed is the
    /// kernel's mean from one frame to the next.
    history: Vec<(i64, f64, [f64; 3])>,
    seen: u64,
}

impl Walk {
    pub fn new(kind: Kindof) -> Walk {
        Walk { kind, player: Player::new(kind.scene() as u32, 0, kind.script()), history: Vec::new(), seen: 0 }
    }
    pub fn mass() -> Walk {
        Walk::new(Kindof::Mass)
    }
    pub fn copies() -> Walk {
        Walk::new(Kindof::Copies)
    }
    pub fn shared() -> Walk {
        Walk::new(Kindof::Shared)
    }

    fn n(&self) -> u8 {
        self.kind.scene()
    }
    /// The beat of the card the picture is on.
    pub fn beat(&self) -> usize {
        story::beat_at(self.n(), self.player.t, story::reading_hold(self.n()))
    }
    /// A readout slot of the tier (section 5).
    pub fn out(&self, k: i32) -> f64 {
        self.player.run.tier().ld_out(k)
    }
    /// What the last frame's read turned.
    pub fn turned(&self) -> f64 {
        self.out(2)
    }
    /// The frames the tier has taken since its init.
    pub fn frames(&self) -> i64 {
        self.player.run.tier().ld_t()
    }
    /// The holon's speed as a share of light's: the kernel's mean, from frames back to now, over
    /// the cells light goes in those frames (`hop` a frame). `k` is the class, or 3 for the whole.
    pub fn speed(&self, k: usize) -> Option<f64> {
        let hop = if self.kind == Kindof::Mass { 1.0 } else { 3.0 };
        let now = self.history.last()?;
        let then = self.history.iter().find(|h| h.0 < now.0 && now.0 - h.0 <= 6)?;
        let m = |h: &(i64, f64, [f64; 3])| if k >= 3 { h.1 } else { h.2[k] };
        Some((m(now) - m(then)) / ((now.0 - then.0) as f64 * hop))
    }

    fn record(&mut self) {
        let t = self.frames();
        let tier = self.player.run.tier();
        let m = (tier.ld_mean(), [tier.ld_mean_class(0), tier.ld_mean_class(1), tier.ld_mean_class(2)]);
        if self.history.last().is_some_and(|h| h.0 > t) || self.seen != self.player.restarts {
            self.history.clear();
            self.seen = self.player.restarts;
        }
        if self.history.last().map_or(true, |h| h.0 != t) {
            self.history.push((t, m.0, m.1));
            if self.history.len() > 8 {
                self.history.remove(0);
            }
        }
    }

    /// The share of the thing on the read's own class: a third for the spread thing, the whole for one on it.
    pub fn caught(&self) -> f64 {
        let tier = self.player.run.tier();
        let all = tier.ld_norm();
        if all > 0.0 {
            tier.ld_norm_class(0) / all
        } else {
            0.0
        }
    }

    /// The three shares the read takes of the three spread forms (`ld_share(m, m, 0)`).
    pub fn shares(&self) -> [f64; 3] {
        let tier = self.player.run.tier();
        [0, 1, 2].map(|m| tier.ld_share(m, m, 0))
    }

    pub fn line_text(&self) -> String {
        let src = self.player.source().words();
        let sp = |k| self.speed(k).map_or("…".to_string(), |v| format!("{v:.2}"));
        match self.kind {
            Kindof::Mass => format!("frame {} · turned this frame {:.3} · speed {} of light's · {src}", self.frames(), self.turned(), sp(3)),
            Kindof::Copies => format!("frame {} · turned: one {:.3} · two {:.3} · three {:.3} · {src}", self.frames(), self.out(7), self.out(8), self.out(9)),
            Kindof::Shared => {
                let f = self.frames();
                if self.beat() >= 4 {
                    format!("frame {f} · top quark: engine {TOP_ENGINE_GEV:.2} GeV, measured {TOP_MEASURED_GEV:.2} · {src}")
                } else if self.beat() == 2 {
                    let s = self.shares();
                    format!("frame {f} · shares {:.4} + {:.4} + {:.4} = {:.4} · {src}", s[0], s[1], s[2], s[0] + s[1] + s[2])
                } else {
                    format!("frame {f} · caught: {} · {:.4} on the read's copy · {src}", if self.player.seg() == 1 { "the whole" } else { "a third" }, self.caught())
                }
            }
        }
    }

    /// Where lane `k` is drawn, as the tier places it: `(k - 1) x LANE x lanes` (section 6).
    fn lanes_y(&self, k: usize) -> f64 {
        let tier = self.player.run.tier();
        if tier.period() != 3 {
            return 0.0;
        }
        (k as f64 - 1.0) * tier.style_values()[2] * tier.lanes()
    }
}

const BONE: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [212, 154, 54];
const CLASS: [[u8; 3]; 3] = [[224, 122, 95], [130, 179, 102], [106, 155, 204]];

// #TODO Holon: Carry the occupied class weights through a local encounter; compare the shared read
// with the one-class limit and check the total weight.
impl Scene for Walk {
    fn name(&self) -> &'static str {
        match self.kind {
            Kindof::Mass => "what mass is",
            Kindof::Copies => "three copies",
            Kindof::Shared => "one read, shared",
        }
    }
    fn unit(&self) -> i32 {
        match self.kind {
            Kindof::Mass => MASS_UNIT,
            Kindof::Copies => COPIES_UNIT,
            Kindof::Shared => SHARED_UNIT,
        }
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        match self.kind {
            Kindof::Mass => "The base kernel's walk (SPEC.md section 4) on the kernel's tier LADDER at a hop of one, the read on every cell: light (a = 1) goes one cell a frame and never turns; matter (a = 0.8, then 0.5) turns where it meets the read, spreads and is slower (Feynman).",
            Kindof::Copies => "The walk at a hop of three cells on the kernel's tier LADDER (engine/kernel/SPEC_LADDER.md section 3): each class of cells carries an exact copy of the walk (ForcedThree.lean), and the read on one class gives that copy alone its turns.",
            Kindof::Shared => "A thing spread over the three classes crosses the read on one class on the kernel's tier LADDER (engine/kernel/SPEC_LADDER.md section 3): a third of it is caught and turns (ThirdShare.lean); the top quark's mass from that third is THIRD-JOIN-1's banked run.",
        }
    }
    fn span(&self) -> (f64, f64) {
        match self.kind {
            Kindof::Mass => (MASS_LO, MASS_HI),
            Kindof::Copies => (COPIES_LO, COPIES_HI),
            Kindof::Shared => (SHARED_LO, SHARED_HI),
        }
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.player.advance(dt);
        self.record();
    }
    fn begin(&mut self, _n: u8) {
        self.player.begin();
        self.history.clear();
    }
    fn story(&self) -> &'static [u8] {
        match self.kind {
            Kindof::Mass => &[4],
            Kindof::Copies => &[14],
            Kindof::Shared => &[15],
        }
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(self.n()).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        r.push(Readout { label: "what the read turned in the last frame", value: self.turned(), unit: "", engine_fn: "kernel tier LADDER, ld_out(2)" });
        r.push(Readout { label: "how much of the thing there is", value: self.out(0), unit: "", engine_fn: "kernel tier LADDER, ld_norm" });
        match self.kind {
            Kindof::Mass => {}
            Kindof::Copies => {
                for k in 0..3 {
                    r.push(Readout { label: ["the part of copy one that turned", "the part of copy two that turned", "the part of copy three that turned"][k], value: self.out(7 + k as i32), unit: "", engine_fn: "kernel tier LADDER, ld_left_class" });
                }
            }
            Kindof::Shared => {
                r.push(Readout { label: "the share on the read's copy", value: self.caught(), unit: "", engine_fn: "kernel tier LADDER, ld_norm_class over ld_norm" });
                let s = self.shares();
                r.push(Readout { label: "the read's share of each spread form", value: s[0], unit: "for each of the three", engine_fn: "kernel tier LADDER, ld_share(m, m, 0)" });
                r.push(Readout { label: "the top quark's mass, from the tau's", value: TOP_ENGINE_GEV, unit: "GeV", engine_fn: "THIRD-JOIN-1, banked run" });
                r.push(Readout { label: "the top quark's mass, measured", value: TOP_MEASURED_GEV, unit: "GeV", engine_fn: "the measured value (PDG)" });
            }
        }
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.player.source().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.player.rail.set(Some(t));
        Some(match self.kind {
            Kindof::Mass => super::MASS_HOME,
            Kindof::Copies => super::COPIES_HOME,
            Kindof::Shared => super::SHARED_HOME,
        })
    }
    /// Scene 15, one read shared: the spotlight on what each sentence names. The thing on copy
    /// one (beats 1, 2, 4, 5, 6: read by a third, read whole, the heavy family's piece, its mass),
    /// and the three shares filling one whole (beat 3, the bar at the top).
    fn spotlight(&self, _z: f64, view: &View, beat: usize) -> Option<[f32; 3]> {
        if self.kind != Kindof::Shared {
            return None;
        }
        let d = view.dpr as f32;
        if beat == 2 {
            let w = ((view.width - view.inset_right) as f32 * 0.6).min(420.0 * d);
            let x0 = 0.5 * ((view.width - view.inset_right) as f32 - w);
            let y0 = crate::SAY_TOP * d + 6.0 * d;
            return Some([x0 + 0.5 * w, y0 + 12.0 * d, 0.5 * w + 8.0 * d]);
        }
        let o = self.kind.origin(self.player.seg());
        let tier = self.player.run.tier();
        let m = x_of(tier.ld_mean_class(0));
        let [x, y] = view.project([m + o[0], self.lanes_y(0) + o[1], o[2]])?;
        Some([x as f32, y as f32, 30.0 * d])
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let o = self.kind.origin(self.player.seg());
        let b = self.beat();
        let tier = self.player.run.tier();
        let mut labels = Vec::new();
        let mut extra: Vec<crate::Label> = Vec::new();
        let mut marks = Vec::new();
        // above the holon: HOLONZ and HOLONR as the tier holds them
        let st = tier.style_values();
        let hz = st[8] + st[7] + 0.5;
        let mut put = |p: [f64; 3], text: &str, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, o, text, 0.0, dy, c) {
                labels.push(l);
            }
        };
        match self.kind {
            Kindof::Mass => {
                let m = x_of(tier.ld_mean());
                let what = match self.player.seg() {
                    0 => "light",
                    1 => "matter",
                    _ => "heavier matter",
                };
                put([m, 0.0, hz], what, -18.0, AMBER);
                if self.player.seg() >= 1 {
                    put([m, 0.0, -1.0], "it turns where it meets the read", 22.0, BONE);
                }
                if self.player.seg() == 0 && b >= 1 {
                    put([m, 0.0, 0.0], "never turns", 14.0, BONE);
                }
            }
            Kindof::Copies => {
                if self.player.seg() >= 1 {
                    let heavy = if self.player.seg() >= 2 { 1 } else { 0 };
                    for k in 0..3usize {
                        let m = x_of(tier.ld_mean_class(k as i32));
                        let y = self.lanes_y(k);
                        let text = if k == heavy { "heavy" } else { "no mass" };
                        if k == heavy {
                            put([m - 5.0, y, 0.0], "the read sits here", 16.0, BONE);
                        }
                        put([m, y, hz], text, -18.0, CLASS[k]);
                    }
                }
            }
            Kindof::Shared => {
                let seg = self.player.seg();
                let m = x_of(tier.ld_mean_class(0));
                if b <= 1 {
                    let caught = if seg == 1 { "caught whole".to_string() } else { format!("caught: a third, {:.4}", self.caught()) };
                    put([m, self.lanes_y(0), hz], &caught, -18.0, CLASS[0]);
                    if seg == 0 {
                        for k in 1..3usize {
                            put([x_of(tier.ld_mean_class(k as i32)), self.lanes_y(k), hz], "runs on", -18.0, CLASS[k]);
                        }
                    }
                }
                if b == 2 {
                    // the three shares the kernel reads, as three parts filling one whole
                    let d = view.dpr as f32;
                    let w = ((view.width - view.inset_right) as f32 * 0.6).min(420.0 * d);
                    let x0 = 0.5 * ((view.width - view.inset_right) as f32 - w);
                    let y0 = crate::SAY_TOP * d + 6.0 * d; // below the band the page keeps for its controls
                    let s = self.shares();
                    let mut x = x0;
                    for (k, v) in s.iter().enumerate() {
                        let pw = w * *v as f32;
                        let c = CLASS[k];
                        let mut q = Instance::new(Kind::Quad, [x + 0.5 * pw, y0 + 12.0 * d, 0.0], [pw - 2.0 * d, 24.0 * d, 0.0]).colour([c[0], c[1], c[2], 230]);
                        q.aux[0] = 5.0 * d;
                        marks.push(q);
                        x += pw;
                    }
                    let mut frame = Instance::new(Kind::Quad, [x0 + 0.5 * w, y0 + 12.0 * d, 0.0], [w + 6.0 * d, 30.0 * d, 0.0]).colour([237, 233, 223, 60]);
                    frame.aux[0] = 7.0 * d;
                    marks.insert(0, frame);
                    extra.push(crate::Label { at: None, text: format!("a third, a third, a third: {:.4} in all", s[0] + s[1] + s[2]), x: x0, y: y0 + 32.0 * d, align: -1, style: holon_draw::ui::HEADING, colour: [BONE[0], BONE[1], BONE[2], 235] });
                }
                if b >= 3 {
                    put([m, self.lanes_y(0), hz], "the charged pieces: a third", -18.0, CLASS[0]);
                }
                if b >= 3 {
                    // the top quark's mass: two bars of nearly equal length, with their numbers
                    let d = view.dpr as f32;
                    let w = ((view.width - view.inset_right) as f32 * 0.7).min(520.0 * d);
                    let x0 = 0.5 * ((view.width - view.inset_right) as f32 - w);
                    let full = 180.0f32;
                    for (k, (v, text, c)) in [(TOP_ENGINE_GEV, format!("from the tau's mass: {TOP_ENGINE_GEV:.2} GeV"), AMBER), (TOP_MEASURED_GEV, format!("measured: {TOP_MEASURED_GEV:.2} GeV"), BONE)].into_iter().enumerate() {
                        let y = crate::SAY_TOP * d + 6.0 * d + k as f32 * 46.0 * d;
                        let len = w * v as f32 / full;
                        let mut q = Instance::new(Kind::Quad, [x0 + 0.5 * len, y + 9.0 * d, 0.0], [len, 18.0 * d, 0.0]).colour([c[0], c[1], c[2], 220]);
                        q.aux[0] = 4.0 * d;
                        marks.push(q);
                        extra.push(crate::Label { at: None, text, x: x0, y: y + 20.0 * d, align: -1, style: holon_draw::ui::HEADING, colour: [c[0], c[1], c[2], 240] });
                    }
                }
            }
        }
        labels.extend(extra);
        Overlay { marks, labels }
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let id = 0x5300_0400 + self.kind.scene() as u64;
        let o = self.kind.origin(self.player.seg());
        let kernel = self.player.tile(id, o, alpha).0;
        let mut out = Vec::new();
        // each lane's strip of cells, under the tier's own lanes
        if self.kind != Kindof::Mass {
            for k in 0..3usize {
                out.push(super::kscene::strip(id + 0x10 + k as u64, o, self.lanes_y(k), I0 - 36, I0 + 90, N, 3, k as i32, alpha));
            }
        }
        out.push(kernel);
        out
    }
}

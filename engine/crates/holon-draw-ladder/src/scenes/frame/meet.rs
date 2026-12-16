//! Scene 3: what a read does, drawn from the marks the kernel's tier LADDER writes in its MEET
//! scene (`engine/kernel/SPEC_LADDER.md` section 4; `lean/CIRISHolon/Meeting.lean`).
//!
//! Two things on a line of sixteen cells, the thing and a partner, each with an arrow. They travel
//! toward each other, their arrows turning, and meet; at the meeting the read's line lights
//! between them. The read is the step both share: each keeps what it holds along the line and
//! loses across it by what the other holds along it. Then the partner is let go and fresh partners
//! keep coming: with the pump on, the thing's part across is paid back each time; with it off,
//! the part across fades meeting by meeting until the arrow lies on the line, and further meetings
//! leave it whole.
//!
//! Nothing here moves a mark. The scene's script says which tier calls are made when; the tier
//! writes every mark; the scene puts words beside them.
use super::kscene::{Player, Script, Seg};
use crate::story::{self, Chip, Control, Readout};
use crate::tier::Call;
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile};

/// The rung's span: from the counted gap's top to scene 4 (what mass is).
pub const MEET_LO: f64 = super::GAP_TOP; // -22.3
pub const MEET_HI: f64 = -21.6;
/// `log10` of the scene's unit in metres: one unit is one cell of the track.
pub const MEET_UNIT: i32 = -20;
/// The story number.
pub const SCENE: u8 = 3;

/// The thing's arrow and the partner's at the start, and the read (`cos 2 chi`, `sin 2 chi`).
pub const THING: [f64; 3] = [0.0, 0.8, -0.6];
pub const PARTNER: [f64; 3] = [0.0, 1.0, 0.0];
pub const C2: f64 = 0.85;
/// The thing's and the partner's own turn each frame, radians.
pub const TURN_T: f64 = 0.45;
pub const TURN_P: f64 = -0.6;

/// The arrows' length (STYLE ARROW): a whole arrow is this many cells long.
pub const ARROW: f64 = 2.6;

/// The tile's origin: the meeting place, in the middle of the picture.
const ORIGIN: [f64; 3] = [0.0, 0.0, -1.0];

fn set(pump: f64) -> Call {
    let s2 = (1.0 - C2 * C2).sqrt();
    Call::MeetSet { c2: C2, s2, ct: TURN_T.cos(), st: TURN_T.sin(), cp: TURN_P.cos(), sp: TURN_P.sin(), pump, kept: 0 }
}

/// The script: each sentence of the card has its own beat (`story::beat_and_part`). Beat 0 the two
/// travel; 1 to 4 they meet, and a fresh partner comes now and then, the pump off: the part across
/// fades a little at each meeting; 5 the pump on, fresh partners faster: what fades is paid back;
/// 6 the pump off and partners faster still: the part across fades until the arrow lies on the
/// line, and further meetings leave it whole.
pub fn script() -> Script {
    let hold = story::reading_hold(SCENE);
    let at = |k: usize| beat_start(k, hold);
    Script {
        preamble: vec![Call::StyleReset, Call::SetBudget(2048), Call::Style(9, ARROW), Call::Style(10, 0.38)],
        segs: vec![
            Seg::new(0.0, 3.0001 / at(1).max(1e-9), vec![Call::MeetInit { t: THING, p: PARTNER }, set(0.0)]),
            Seg::new(at(1), 1.15, vec![]),
            Seg::new(at(5), 4.0, vec![set(1.0)]),
            Seg::new(at(6), 24.0, vec![set(0.0)]),
        ],
        cycle: hold,
    }
}

/// When beat `k` of the scene starts in a hold of `hold` seconds.
pub fn beat_start(k: usize, hold: f64) -> f64 {
    let s = story::scene(SCENE).sentences;
    let w = |x: &str| x.split_whitespace().count() as f64 + 4.0;
    let total: f64 = s.iter().map(|x| w(x)).sum();
    s.iter().take(k).map(|x| w(x)).sum::<f64>() / total * hold
}

/// Story scene 3.
pub struct Meet {
    pub player: Player,
}

impl Meet {
    pub fn new() -> Meet {
        Meet { player: Player::new(SCENE as u32, 0, script()) }
    }

    /// The kernel's readouts (`ld_out`, section 5): what the thing holds across and along the line,
    /// the partner's, the pair's whole, and the meetings.
    pub fn out(&self, k: i32) -> f64 {
        self.player.run.tier().ld_out(k)
    }
    pub fn across(&self) -> f64 {
        self.out(0)
    }
    pub fn along(&self) -> f64 {
        self.out(1)
    }
    pub fn meetings(&self) -> u32 {
        self.out(5) as u32
    }
    /// The beat of the card the picture is on.
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.player.t, story::reading_hold(SCENE))
    }
    /// The read's line is lit: the last frame was a meeting (the header's `met`).
    fn met(&self) -> bool {
        self.player.run.tier().met() == 1
    }

    pub fn line_text(&self) -> String {
        let pump = match self.player.seg() {
            2 => "the pump pays it back",
            0 => "travelling",
            _ => "the pump is off",
        };
        format!("across {:.2} · along {:.2} · meetings {} · {} · {}", self.across(), self.along(), self.meetings(), pump, self.player.source().words())
    }
}

impl Default for Meet {
    fn default() -> Self {
        Self::new()
    }
}

/// A run of words beside a point of the scene (in its unit, the tile's origin added), kept inside
/// the free part of the window.
pub(crate) fn label_at(view: &View, p: [f64; 3], origin: [f64; 3], text: &str, dx: f32, dy: f32, colour: [u8; 3]) -> Option<Label> {
    let d = view.dpr as f32;
    let [x, y] = view.project([p[0] + origin[0], p[1] + origin[1], p[2] + origin[2]])?;
    let (w, h) = ((view.width - view.inset_right) as f32, (view.height - view.inset_bottom) as f32);
    let tw = 0.72 * 11.0 * d * text.chars().count() as f32;
    let lx = (x as f32 + dx * d - 0.5 * tw).clamp(4.0 * d, (w - 4.0 * d - tw).max(4.0 * d));
    let ty = (y as f32 + dy * d).clamp(4.0 * d, (h - 19.0 * d).max(4.0 * d));
    Some(Label { at: Some([x as f32, y as f32]), text: text.into(), x: lx, y: ty, align: -1, style: holon_draw::ui::HEADING, colour: [colour[0], colour[1], colour[2], 235] })
}

const BONE: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [212, 154, 54];
const SAGE: [u8; 3] = [143, 195, 171];

// #TODO Holon: Retain the joint record when the paths separate. Show two equal single views whose
// next readings differ after the partner returns.
impl Scene for Meet {
    fn name(&self) -> &'static str {
        "what a read does"
    }
    fn unit(&self) -> i32 {
        MEET_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "Two things and the reversible step they share, run on the kernel's tier LADDER (engine/kernel/SPEC_LADDER.md section 4; Meeting.lean): each keeps what it holds along the read's line and loses across it by what the other holds along it; fresh partners come, with the pump on or off."
    }
    fn span(&self) -> (f64, f64) {
        (MEET_LO, MEET_HI)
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
        let mut r = story::view_readouts(z, width_px);
        r.push(Readout { label: "what the thing holds across the line", value: self.across(), unit: "", engine_fn: "kernel tier LADDER, ld_out(0)" });
        r.push(Readout { label: "what the thing holds along the line", value: self.along(), unit: "", engine_fn: "kernel tier LADDER, ld_out(1)" });
        r.push(Readout { label: "the pair's whole", value: self.out(4), unit: "", engine_fn: "kernel tier LADDER, ld_out(4)" });
        r.push(Readout { label: "meetings", value: self.meetings() as f64, unit: "", engine_fn: "kernel tier LADDER, ld_out(5)" });
        r
    }
    fn control(&self) -> Option<Control> {
        None
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.player.source().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.player.rail.set(Some(t));
        Some(super::MEET_HOME)
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let g = self.geometry();
        let mut labels = Vec::new();
        let mut put = |p: [f64; 3], text: &str, dx: f32, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, ORIGIN, text, dx, dy, c) {
                labels.push(l);
            }
        };
        put([g.xt, 0.0, -0.5], "the thing", -30.0, 34.0, AMBER);
        put([g.xp, 0.0, -0.5], "a partner", 30.0, 34.0, SAGE);
        if b >= 1 && g.met {
            put([5.5, 0.0, 1.0], "the read's line", 0.0, -22.0, BONE);
        }
        if b >= 3 {
            put([g.xt + ARROW * g.along, 0.0, 1.0], "kept whole", -20.0, 14.0, AMBER);
        }
        if (4..6).contains(&b) && g.across > 0.2 {
            put(g.tip, "fades", -36.0, -18.0, BONE);
        }
        if let Some(q) = g.gone {
            if b >= 1 && q < 4.0 {
                put([g.xt + 1.0 + 1.5 * q, 0.8 * q, 1.0 + 0.6 * q], "takes a mark", 0.0, -46.0, SAGE);
            }
        }
        if g.paid {
            put([g.xt, 0.0, 1.0 + 0.9], "pays", 0.0, -40.0, AMBER);
        }
        if b == 6 && g.across <= 0.2 {
            put([g.xt + ARROW * g.along, 0.0, 1.0], "on the line, it lasts", -30.0, -40.0, AMBER);
        }
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let kernel = self.player.tile(0x5300_0300, ORIGIN, alpha).0;
        let g = self.geometry();
        // the scene's own marks, placed by the kernel's numbers: the read's line through both
        // things and well past them while they meet; the part of each arrow along that line,
        // bright in its colour (the tier draws the part across, pale); a pulse into the thing
        // when the pump pays
        let mut m = Vec::new();
        if g.met {
            let mut line = Instance::new(Kind::Rod, [-7.5, 0.0, 1.0], [0.035, 0.0, 0.0]).colour([255, 255, 255, 150]);
            line.aux = [7.5, 0.0, 1.0];
            m.push(line);
        }
        for (x, along, c) in [(g.xt, g.along, AMBER), (g.xp, g.p_along, SAGE)] {
            if along.abs() > 1e-9 {
                let mut r = Instance::new(Kind::Rod, [x as f32, 0.0, 1.0], [0.11, 0.0, 0.0]).colour([c[0], c[1], c[2], 255]);
                r.aux = [(x + ARROW * along) as f32, 0.0, 1.0];
                m.push(r);
            }
        }
        if g.paid {
            m.push(Instance::new(Kind::Sphere, [g.xt as f32, 0.0, 1.0], [0.75, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 90]));
        }
        let mut params = holon_draw::PARAMS_NEUTRAL;
        params[holon_draw::PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        vec![kernel, Tile { id: 0x5300_0301, origin: ORIGIN, version: 1, layer: 1, screen: false, params, marks: m }]
    }
}

/// Where the kernel's two things stand and what they hold, read from the tier (its header and
/// `ld_out`), for the scene's own marks and words.
struct Geometry {
    xt: f64,
    xp: f64,
    met: bool,
    along: f64,
    across: f64,
    p_along: f64,
    tip: [f64; 3],
    /// Frames since a partner left, while one is leaving.
    gone: Option<f64>,
    /// The pump just paid the thing back.
    paid: bool,
}

impl Meet {
    fn geometry(&self) -> Geometry {
        let r = self.player.run.tier();
        let a = r.a_t();
        let xt = r.x_t() as f64 - 7.5;
        let gone = (r.gone_age() >= 0 && r.gone_age() < 6).then(|| r.gone_age() as f64);
        Geometry {
            xt,
            xp: r.x_p() as f64 - 7.5,
            met: r.met() == 1,
            along: a[2],
            across: (a[0] * a[0] + a[1] * a[1]).sqrt(),
            p_along: r.a_p()[2],
            tip: [xt + ARROW * a[2], ARROW * a[0], 1.0 + ARROW * a[1]],
            gone,
            paid: r.gone_age() == 0 && self.player.seg() == 2,
        }
    }
}

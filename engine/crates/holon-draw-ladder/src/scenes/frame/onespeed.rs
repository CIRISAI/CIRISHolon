//! Scene 17, why light keeps one speed: the four-band carrier HAND-5 stakes, drawn as a land over one
//! face of the walk's zone, from the kernel's tier LANDSCAPE (`engine/kernel/SPEC_LANDSCAPE.md`,
//! `kernel_landscape.wasm`, slot 6 of the tier bus).
//!
//! Each cell of the face is a block whose height and colour are the smallest gap of the carrier on
//! the line of the zone behind it: dark and flat where some way through that line is slow, tall and
//! lit where every way is fast. Beats 0 and 1 ("Each point shows the slowest way in a row." / "Dark
//! pits and valleys are the slow ways."): the massless beat (`lambda = 0`), the nodes' shadows dark
//! pits, HAND-1's ridges the dark valleys between them, the origin light's own. Beats 2 and 3 ("Turn
//! up the read, and they fill in." / "Some pits go dark for a moment on the way."): the read's
//! strength rises from 0 to 1, stopping a quarter second at each strength where a node's gap closes
//! (`NoLogAtOne.closings`: `pi/8`, `0.397241`, `pi/6`, `3 pi/16`, `pi/4`, `0.794481`); the kernel
//! flashes each closed node. Beat 4 ("At the full read, only light's fast way stays dark."): at the
//! walk's own strength every cell is lit but the origin's (`NoLogAtOne.massless_at_one`), the floor
//! `0.111` at four basins. Beat 5 ("Read once a beat, light and electron slow differently; the run owed reads every frame."):
//! two dials with HAND-6's read on them, one read a beat: light's needle at 0.0341, the electron's at
//! 0.0214 (SPEC_LANDSCAPE amendment 4); they do not meet. Formerly: no needle is drawn until a
//! value at `lambda = 1` is read.
//!
//! Nothing here moves a mark: the scene sets the strength and asks for a frame; the kernel writes the
//! land, the flashes and the cone. The scene puts words and the dials beside them.
use super::kscene::{Player, Script, Seg};
use super::kwalk::beat_start;
use super::meet::label_at;
use crate::landscape::{closings, coord, node_rows};
use crate::story::{self, Chip, Readout};
use crate::tier::{Call, Source, LANDSCAPE_SLOT};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile};

pub const SCENE: u8 = 17;
/// The scene's span, in the cell's own band: from the mesh's opening (scenes 1, 3 and 4) to the three
/// copies (scene 14).
pub const ONESPEED_LO: f64 = -37.25;
pub const ONESPEED_HI: f64 = -36.9;
/// One unit is one radian of wave number; at the home a face cell (`2 pi / 60`) is 12.3 device
/// pixels and the face 738 across (SPEC_LANDSCAPE section 11).
pub const ONESPEED_UNIT: i32 = -35;
pub const ONESPEED_HOME: f64 = -36.95;
/// The three-quarter view from above.
pub const POSE: (f64, f64) = (-std::f64::consts::FRAC_PI_2, 1.0);
/// The STYLE the scene sets (SPEC_LANDSCAPE section 8): a low land, so the pits and the ridges read
/// from above, and the flashes and light's cone the size of a few cells.
pub const STYLE: [(i32, f64); 3] = [(1, 0.8), (3, 0.06), (4, 0.1)];
/// The floor of the land at the full strength: the smallest gap between the grid's points, found by
/// gate G-LS5's descents on the kernel (`ls_gap_at`, four basins near the corners `(pi/2)^3`); the
/// grid's own smallest cell is `ls_hmin`.
pub const FLOOR: f64 = 0.11104;
/// HAND-6's read at the walk's strength, one read a beat (`conformance/unify/HAND6_RESULTS.md`,
/// LIGHT-SLOWER): light's deficit at zero momentum and the electron's.
pub const HAND6_READ: [f64; 2] = [0.034147230, 0.0213699295377];
/// The dials' shared scale: zero at the left end of the upper half, this at the right.
pub const DIAL_TOP: f64 = 0.05;
/// Seconds the strength rests at each closing.
pub const REST_S: f64 = 0.25;
/// Seconds between two strengths on the way up.
pub const STEP_S: f64 = 0.15;

const BONE: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [212, 154, 54];
const SKY: [u8; 3] = [140, 190, 230];

/// The strengths the scene sets, each `(seconds into the scene, lambda)`: zero through beats 0 and 1,
/// then the rise from the start of beat 2 to the end of beat 3, resting `REST_S` at each closing
/// strength set exactly, then one, held.
pub fn strengths() -> Vec<(f64, f64)> {
    let t0 = beat_start(SCENE, 2) + 0.2;
    let t1 = beat_start(SCENE, 4) - 0.2;
    let cl: Vec<f64> = closings().iter().map(|c| c.2).collect();
    let rate = (t1 - t0 - REST_S * cl.len() as f64).max(0.5); // seconds per unit of lambda
    let mut out = vec![(0.0, 0.0)];
    let (mut t, mut l) = (t0, 0.0f64);
    let mut stops = cl.clone();
    stops.push(1.0);
    for (q, &lc) in stops.iter().enumerate() {
        let tc = t + rate * (lc - l);
        let mut s = t + STEP_S;
        while s < tc - 0.5 * STEP_S {
            out.push((s, l + (s - t) / rate));
            s += STEP_S;
        }
        out.push((tc, lc));
        t = tc + if q < cl.len() { REST_S } else { 0.0 };
        l = lc;
    }
    out
}

/// The scene's calls on the tier LANDSCAPE: the table once and the land at zero, then each strength
/// and its frame.
pub fn script() -> Script {
    let mut segs = vec![Seg::new(0.0, 0.0, vec![Call::LsTable, Call::LsSetLambda(0.0), Call::LsFrame])];
    for (t, l) in strengths().into_iter().skip(1) {
        segs.push(Seg::new(t, 0.0, vec![Call::LsSetLambda(l), Call::LsFrame]));
    }
    let mut preamble = vec![Call::StyleReset];
    preamble.extend(STYLE.iter().map(|&(s, v)| Call::Style(s, v)));
    Script { preamble, segs, cycle: story::reading_hold(SCENE) }
}

/// Story scene 17.
pub struct OneSpeed {
    /// The run of the tier LANDSCAPE (slot 6).
    pub player: Player,
}

impl OneSpeed {
    pub fn new() -> OneSpeed {
        OneSpeed { player: Player::new(0x1700, LANDSCAPE_SLOT, script()) }
    }
    fn t(&self) -> f64 {
        self.player.t
    }
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.t(), story::reading_hold(SCENE))
    }
    /// The strength set now, from the tier's own header.
    pub fn lam(&self) -> f64 {
        self.player.run.landscape().map_or(0.0, |k| k.lam())
    }
    /// The smallest height on the face, the origin's cell out (`ls_hmin`).
    pub fn hmin(&self) -> f64 {
        self.player.run.landscape().map_or(0.0, |k| k.ls_hmin())
    }
    /// The node rows whose own gap is closed now (`ls_nodeg <= 1e-9`), and how many (`ls_nclose`).
    pub fn closed(&self) -> Vec<usize> {
        let Some(k) = self.player.run.landscape() else { return Vec::new() };
        (1..36).filter(|&r| k.ls_nodeg(r as i32) <= crate::landscape::CLOSE_EPS).collect()
    }
    pub fn nclose(&self) -> i32 {
        self.player.run.landscape().map_or(0, |k| k.ls_nclose())
    }
    /// Where the bytes drawn now come from.
    pub fn source_now(&self) -> Source {
        self.player.source()
    }
    /// The closing passed last, `(its strength, the cell of its first row)`, if one has been.
    fn last_closing(&self) -> Option<(f64, [i32; 2])> {
        let lam = self.lam();
        let rows = node_rows();
        closings().into_iter().filter(|c| c.2 <= lam + 1e-12).last().map(|(o, _, l)| {
            let r = rows.iter().find(|r| r.orbit as usize == o).unwrap();
            (l, [r.idx[0], r.idx[1]])
        })
    }

    /// The scene's own marks: in beat 1 a ring round the named pit and beads along the ridge's
    /// shadow, from `(pi/3, 0)` toward `(theta, -theta)`; in beat 4 a bead at each of the floor's
    /// four basins. They stand just above the land and are never moved by it.
    fn guide(&self, beat: usize, alpha: f64) -> Tile {
        let mut marks = Vec::new();
        // just above the land's tallest block (STYLE's HMAX)
        let z = (STYLE[0].1 + 0.05) as f32;
        if beat == 1 {
            let c = [coord(45) as f32, coord(45) as f32];
            let r = 0.2f32;
            for s in 0..24 {
                let a0 = std::f32::consts::TAU * s as f32 / 24.0;
                let a1 = std::f32::consts::TAU * (s + 1) as f32 / 24.0;
                let mut m = Instance::new(Kind::Rod, [c[0] + r * a0.cos(), c[1] + r * a0.sin(), z], [0.025, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 240]);
                m.aux = [c[0] + r * a1.cos(), c[1] + r * a1.sin(), z];
                marks.push(m);
            }
            let (_, _, theta) = crate::landscape::golden();
            let (a, e) = ([std::f64::consts::PI / 3.0, 0.0], [theta, -theta]);
            for k in 0..=10 {
                let u = k as f64 / 10.0;
                let p = [a[0] + u * (e[0] - a[0]), a[1] + u * (e[1] - a[1])];
                marks.push(Instance::new(Kind::Sphere, [p[0] as f32, p[1] as f32, z], [0.035, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 240]));
            }
        } else {
            let h = 0.5 * std::f64::consts::PI;
            for (sx, sy) in [(1.0, 1.0), (1.0, -1.0), (-1.0, 1.0), (-1.0, -1.0)] {
                marks.push(Instance::new(Kind::Sphere, [(sx * h) as f32, (sy * h) as f32, 0.55], [0.07, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 255]));
            }
        }
        let mut params = holon_draw::PARAMS_NEUTRAL;
        params[holon_draw::PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
        Tile { id: 0x5300_1711, origin: [0.0; 3], version: 1, layer: 5, screen: false, params, marks }
    }

    pub fn line_text(&self) -> String {
        let src = self.source_now().words();
        let lam = self.lam();
        let closed = self.closed();
        if !closed.is_empty() && lam > 0.0 {
            let k = self.player.run.landscape().unwrap();
            let g = closed.iter().map(|&r| k.ls_nodeg(r as i32)).fold(0.0, f64::max);
            let what = if closed.len() == 1 { "1 pit closes".to_string() } else { format!("{} pits close", closed.len()) };
            format!("strength {lam:.3} · {what}, gap {g:.3} · {src}")
        } else {
            format!("strength {lam:.3} · lowest square {:.3} · {src}", self.hmin())
        }
    }

    /// The two empty dials of beat 5, in device pixels: rings with ticks and no needle, each named
    /// below it, and the run they wait on. On a wide view they stand either side of the land; on a
    /// narrow one, above it.
    fn dials(&self, view: &View, marks: &mut Vec<Instance>, labels: &mut Vec<Label>) {
        let d = view.dpr as f32;
        let w = (view.width - view.inset_right) as f32;
        let h = (view.height - view.inset_bottom) as f32;
        let wide = w / d >= 700.0;
        let r = if wide { 46.0 * d } else { 26.0 * d };
        // below the band the page keeps for its controls (crate::SAY_TOP)
        let top = crate::SAY_TOP * d;
        let centres = if wide { [[0.14 * w, 0.42 * h], [0.86 * w, 0.42 * h]] } else { [[0.27 * w, top + 8.0 * d + r], [0.73 * w, top + 8.0 * d + r]] };
        for (q, (name, c)) in [("light", BONE), ("the electron", SKY)].iter().enumerate() {
            let [x, y] = centres[q];
            let seg = 48;
            for s in 0..seg {
                let a0 = std::f32::consts::TAU * s as f32 / seg as f32;
                let a1 = std::f32::consts::TAU * (s + 1) as f32 / seg as f32;
                let mut m = Instance::new(Kind::Line, [x + r * a0.cos(), y + r * a0.sin(), 0.0], [2.0 * d, 0.0, 0.0]).colour([c[0], c[1], c[2], 235]);
                m.aux = [x + r * a1.cos(), y + r * a1.sin(), 0.0];
                marks.push(m);
            }
            // ticks over the upper half, as a gauge's face
            for k in 0..7 {
                let a = std::f32::consts::PI * (1.0 + k as f32 / 6.0);
                let mut m = Instance::new(Kind::Line, [x + 0.74 * r * a.cos(), y + 0.74 * r * a.sin(), 0.0], [1.5 * d, 0.0, 0.0]).colour([c[0], c[1], c[2], 200]);
                m.aux = [x + 0.94 * r * a.cos(), y + 0.94 * r * a.sin(), 0.0];
                marks.push(m);
            }
            // the needle: HAND-6's banked read on the shared scale, 0 at the left end of the upper
            // half and DIAL_TOP at the right (amendment 4)
            let v = HAND6_READ[q];
            let a = std::f32::consts::PI * (1.0 + (v / DIAL_TOP) as f32);
            let mut needle = Instance::new(Kind::Line, [x, y, 0.0], [3.0 * d, 0.0, 0.0]).colour([c[0], c[1], c[2], 255]);
            needle.aux = [x + 0.85 * r * a.cos(), y + 0.85 * r * a.sin(), 0.0];
            marks.push(needle);
            marks.push(Instance::new(Kind::Disc, [x, y, 0.0], [3.0 * d, 0.0, 0.0]).colour([c[0], c[1], c[2], 255]));
            // the name and its number: one line on a wide view, two on a narrow one
            let lines = if wide { vec![format!("{name}: {v:.4}")] } else { vec![name.to_string(), format!("{v:.4}")] };
            for (k, text) in lines.into_iter().enumerate() {
                labels.push(Label { at: Some([x, y + r]), text, x, y: y + r + (6.0 + 20.0 * k as f32) * d, align: 0, style: holon_draw::ui::HEADING, colour: [c[0], c[1], c[2], 240] });
            }
        }
        // one caption for the two: over the land on a wide view; under the dials on a narrow one, in
        // two lines
        // on rails the story's sentence says it, so the caption is left out
        let caption: &[&str] = if view.rails { &[] } else if wide { &["read once a beat, light and the electron do not meet"] } else { &["read once a beat,", "light and the electron do not meet"] };
        let y0 = if wide { top + 4.0 * d } else { top + 8.0 * d + 2.0 * r + 48.0 * d };
        for (k, text) in caption.iter().enumerate() {
            labels.push(Label { at: None, text: (*text).into(), x: 0.5 * w, y: y0 + 20.0 * k as f32 * d, align: 0, style: holon_draw::ui::HEADING, colour: [BONE[0], BONE[1], BONE[2], 240] });
        }
    }
}

impl Default for OneSpeed {
    fn default() -> Self {
        Self::new()
    }
}

/// A face cell's place on the land, at height `z`.
fn cell_at(i: i32, j: i32, z: f64) -> [f64; 3] {
    [coord(i as usize), coord(j as usize), z]
}

// #TODO Holon: Track charged and transverse poles on the same state; compare their slopes along
// axes and diagonals before drawing a common cone (M4).
impl Scene for OneSpeed {
    fn name(&self) -> &'static str {
        "why light keeps one speed"
    }
    fn unit(&self) -> i32 {
        ONESPEED_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The four-band carrier HAND-5 stakes, W = E diag(U, U^dagger) E with the read's mass m = lambda G / 3, on the kernel's tier LANDSCAPE (kernel_landscape.wasm): each cell of one face of the zone is the smallest gap on the line behind it, by the closed form cos Phi = s cos m (MirrorCarrier.lean); the nodes' gaps close where NoLogAtOne.lean says, and at lambda = 1 only the origin, light, is massless."
    }
    fn span(&self) -> (f64, f64) {
        (ONESPEED_LO, ONESPEED_HI)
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
        r.extend([
            Readout { label: "the read's strength", value: self.lam(), unit: "of the walk's own", engine_fn: "kernel tier LANDSCAPE, ls_set_lambda" },
            Readout { label: "the lowest square of the face, light's cell out", value: self.hmin(), unit: "radians a beat", engine_fn: "kernel tier LANDSCAPE, ls_hmin" },
            Readout { label: "nodes whose gap is closed", value: self.nclose() as f64, unit: "of 35", engine_fn: "kernel tier LANDSCAPE, ls_nclose" },
        ]);
        r
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn tier_source(&self) -> Option<u32> {
        Some(self.source_now().code())
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.player.rail.set(Some(t));
        Some(ONESPEED_HOME)
    }
    fn pose_at(&self, _t: f64) -> Option<(f64, f64)> {
        Some(POSE)
    }
    /// The spotlight on what each sentence names: a slow way (beats 1 and 2), the land filling in
    /// (beat 3), the pit that closes (beat 4), light's fast way (beat 5), the two dials (beat 6,
    /// at light's).
    fn spotlight(&self, _z: f64, view: &View, beat: usize) -> Option<[f32; 3]> {
        let d = view.dpr as f32;
        let ring = |p: [f64; 3], r: f32| view.project(p).map(|[x, y]| [x as f32, y as f32, r * d]);
        match beat {
            0 | 1 => ring(cell_at(45, 45, 0.0), 22.0),
            2 => ring([0.0, 0.0, 0.0], 60.0),
            3 => self.last_closing().and_then(|(_, c)| ring(cell_at(c[0], c[1], 2.5), 22.0)),
            4 => ring([0.0, 0.0, 0.6], 22.0),
            _ => {
                let w = (view.width - view.inset_right) as f32;
                let h = (view.height - view.inset_bottom) as f32;
                let wide = w / d >= 700.0;
                let r = if wide { 46.0 * d } else { 26.0 * d };
                let top = crate::SAY_TOP * d;
                let c = if wide { [0.14 * w, 0.42 * h] } else { [0.27 * w, top + 8.0 * d + r] };
                Some([c[0], c[1], r + 6.0 * d])
            }
        }
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let b = self.beat();
        let mut labels = Vec::new();
        let mut marks = Vec::new();
        let mut put = |p: [f64; 3], text: &str, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, p, [0.0; 3], text, 0.0, dy, c) {
                labels.push(l);
            }
        };
        put([0.0, 0.0, 0.6], "light", -22.0, BONE);
        match b {
            0 => put(cell_at(45, 45, 0.0), "a slow way", 18.0, AMBER),
            1 => {
                put(cell_at(45, 45, 0.0), "a slow way", 18.0, AMBER);
                // a point of the ridge's shadow, half way from (pi/3, 0) toward (theta, -theta)
                put([0.857, -0.333, 0.0], "a ridge", 18.0, AMBER);
            }
            2 | 3 => {
                if let Some((l, c)) = self.last_closing() {
                    put(cell_at(c[0], c[1], 2.5), &format!("closes at {l:.3}"), -18.0, BONE);
                }
            }
            4 => put(cell_at(14, 46, 0.5), &format!("the lowest point, {FLOOR:.3}"), 18.0, AMBER),
            _ => self.dials(view, &mut marks, &mut labels),
        }
        Overlay { marks, labels }
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let mut out = vec![self.player.tile(0x5300_1710, [0.0; 3], alpha).0];
        let b = self.beat();
        if b == 1 || b == 4 {
            out.push(self.guide(b, alpha));
        }
        out
    }
}

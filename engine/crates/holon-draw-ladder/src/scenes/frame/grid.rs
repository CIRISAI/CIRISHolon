//! Scene 1, one cell and one frame, and scene 2, the counted gap: both in 3D.
//!
//! # Two layers
//!
//! 1. THE CERTIFIED MARKS: [`scene1_marks`] and [`scene2_marks`] are pure functions of the
//!    walk's state ([`Walk3`] and its frame counter) and explicit parameters. No clock, no
//!    randomness, no view, no easing. They are the bit referee for a hand-written kernel that
//!    emits the same 52-byte records. Every f64-to-f32 conversion is `as f32` on a fully
//!    computed f64, sums run left to right, and the only functions called are `sqrt`, `sin`
//!    and `cos` (sites listed at each use). Parameters that depend on the view (the pixel
//!    floors, the decade levels, the fade) are inputs, computed by the caller.
//! 2. THE DISPLAY LAYER ([`Grid`], [`Gap`] and the `ease_*` functions): the engine is one frame
//!    ahead of the picture, and the display layer glides between the marks of the frame before
//!    and the marks of the frame now by the owed part of the next frame, lights the braid's
//!    five beads in turn, and draws the braid's clock ring. This is DISPLAYED, NOT CERTIFIED.
//!    At `owed = 0` the cloud, the reach and the cell are exactly [`scene1_marks`] of the
//!    previous frame's walk.
//!
//! # Scene 1
//!
//! The engine's own three-direction walk on the beat (`Walk3` with `cycle = true`): a thing
//! starts in the middle cell of a periodic lattice of 64 half-cells a side, each frame is five
//! sub-steps, half, half, full, half, half, one direction each, the three axes taking turns, so
//! three frames make one beat. Every site holding weight is a glowing mote; there is no grid.
//! The faint box is the walk's reach, one cell per frame in every direction.
//!
//! The BRAID above the cloud is the order of the sub-steps: three strands, one per direction,
//! in scene 6's phase colours (x red, y green, z blue). A frame has three places: outer,
//! middle, centre. In frame one x, y, z hold outer, middle, centre; in frame two y, z, x; in
//! frame three z, x, y ([`braid_place`]). Each frame the strand that was outer takes the centre
//! and passes in front of the other two; after three frames every strand is home.
//!
//! The lattice is 32 cells across, so light would meet its far side on frame sixteen: a run is
//! [`RUN_FRAMES`] frames, then the walk starts again from the one cell.
//!
//! # Scene 2
//!
//! The same picture from further and further away: cloud, braid and reach shrink to a thread
//! of light, and the cells are counted by nested faint spheres and cube corners at ten, a
//! hundred, a thousand cells ([`decade_levels`]). No flat grid.
use holon_closure::frame::PLANCK_LENGTH_M;
use holon_closure::walk3::{Walk3, C, L, N};
use std::cell::RefCell;
use std::cmp::Ordering;
use std::rc::Rc;

use super::beat::{push_ring, AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::view::View;
use crate::{CoordinationPhase, Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// log10 of scene 1's unit in metres: `1e-35 m`, so one cell is `1.616` units.
pub const GRID_UNIT: i32 = -35;
/// The tag of the box that is the cell numbered zero: where the walk started. The one holon.
pub const CELL_TAG: u32 = 0x5200_0001;
/// The tag of the corner of the walk's reach (its front, one cell out per frame).
pub const WALL_TAG: u32 = 0x5200_0002;
/// The tag of the light's path from the start cell to the face of the reach.
pub const WORLD_LINE_TAG: u32 = 0x5200_0003;

/// Frames in one run of the walk: light would meet its own far side on the next.
pub const RUN_FRAMES: u64 = 15;
/// The most engine frames a second the control gives.
pub const RATE_HI: f64 = 12.0;

/// The cloud's budget the display layer chooses its cull for, and the whole picture's cap.
const CLOUD_BUDGET: usize = 1400;
const MARK_CAP: usize = 1600;
/// The least cull the display layer uses.
const CULL_MIN: f64 = 0.02;
/// The yaw scene 1 and scene 2 open at; the braid's strands cross toward this eye.
const HOME_YAW: f64 = 0.72;
/// The picture is lowered this many cells so the cloud and the braid above it share the window.
const LIFT_CELLS: f64 = -9.0;
/// Cells: the braid's foot above the start cell, the height of one frame, the width of a place,
/// how far the passing strand stands out toward the eye, a strand's radius.
const BRAID_Z0: f64 = 18.0;
const FRAME_H: f64 = 5.0;
const SLOT: f64 = 1.7;
const PASS_DEPTH: f64 = 1.3;
const STRAND_R: f64 = 0.26;
/// Rods to a strand's frame.
const SEG: usize = 10;
/// The lattice site that starts with all the weight.
const CENTRE: usize = (C as usize) + L * ((C as usize) + L * (C as usize));

/// One cell, in the scene's unit.
pub fn cell_units() -> f64 {
    PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT)
}

// ---------------------------------------------------------------------------------------
// the braid's arithmetic (certified)
// ---------------------------------------------------------------------------------------

/// The three places of a frame.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Place {
    /// A half step first and last.
    Outer,
    /// A half step second and fourth.
    Middle,
    /// The one full step.
    Centre,
}

/// The place direction `dir` (0 x, 1 y, 2 z) holds in the frame whose zero-based index is
/// `frame` (the engine's `Walk3::frames()` before that frame is taken), as `Walk3::step` runs the
/// cycled beat: frame one `S_1 S_2 S_3(2) S_2 S_1`, frame two `S_2 S_3 S_1(2) S_3 S_2`, frame
/// three `S_3 S_1 S_2(2) S_1 S_3`.
pub fn braid_place(dir: usize, frame: u64) -> Place {
    match (dir as u64 + 3 - frame % 3) % 3 {
        0 => Place::Outer,
        1 => Place::Middle,
        _ => Place::Centre,
    }
}

/// The five sub-steps of the frame whose zero-based index is `frame`: the direction and whether
/// it is the full step.
pub fn braid_substeps(frame: u64) -> [(usize, bool); 5] {
    let r = (frame % 3) as usize;
    let d = |k: usize| (r + k) % 3;
    [(d(0), false), (d(1), false), (d(2), true), (d(1), false), (d(0), false)]
}

fn slot(p: Place) -> f64 {
    match p {
        Place::Outer => -1.0,
        Place::Middle => 0.0,
        Place::Centre => 1.0,
    }
}

/// Where strand `dir` is a fraction `u` of the way through frame `q` of the beat (zero-based), in
/// cells about the cloud's own axis. It slides from the place it holds in frame `q` to the place
/// it holds in frame `q + 1`; the one that was outer stands out toward the eye as it passes.
///
/// Calls: `sin` once (`PI * w`), and `sin_cos` of the constant `HOME_YAW` (a constant).
fn braid_pt(dir: usize, q: u64, u: f64) -> [f64; 3] {
    let (a, b) = (slot(braid_place(dir, q)), slot(braid_place(dir, q + 1)));
    let w = u * u * (3.0 - 2.0 * u);
    let lat = (a + (b - a) * w) * SLOT;
    let dep = if braid_place(dir, q) == Place::Outer { PASS_DEPTH * (std::f64::consts::PI * w).sin() } else { 0.0 };
    let (sy, cy) = HOME_YAW.sin_cos();
    [(-sy * lat) + (cy * dep), (cy * lat) + (sy * dep), BRAID_Z0 + ((q % 3) as f64 + u) * FRAME_H]
}

fn p32(p: [f64; 3], cell: f64) -> [f32; 3] {
    [(p[0] * cell) as f32, (p[1] * cell) as f32, (p[2] * cell) as f32]
}

// ---------------------------------------------------------------------------------------
// the certified marks
// ---------------------------------------------------------------------------------------

/// The marks of a walk, by section, in the order they are written.
#[derive(Clone, Debug, Default)]
pub struct Sections {
    /// One glowing sphere per site holding weight, in site-index order (`x + 64 (y + 64 z)`).
    pub cloud: Vec<Instance>,
    /// The reach: a faint box, the light's path (`WORLD_LINE_TAG`), then the eight corners
    /// (corner index bits: 1 is x, 2 is y, 4 is z, set meaning +; corner 7 is `WALL_TAG`).
    pub shell: Vec<Instance>,
    /// The braid's strands: direction 0, 1, 2; in each, frame 0, 1, 2 of the beat; in each,
    /// `SEG` rods.
    pub braid: Vec<Instance>,
    /// The five sub-step beads of the frame last taken.
    pub beads: Vec<Instance>,
    /// The holon, written last: the start cell, one cell across, tagged `CELL_TAG`.
    pub holon: Option<Instance>,
}

/// What scene 1's marks depend on besides the walk.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Scene1Params {
    /// Units per cell.
    pub cell: f64,
    /// The most marks written, the holon included.
    pub cap: usize,
    /// A site is drawn when its density over the largest is at least this.
    pub cull: f64,
}

impl Scene1Params {
    pub fn new(cull: f64) -> Scene1Params {
        Scene1Params { cell: cell_units(), cap: MARK_CAP, cull }
    }
}

/// The density at site `i`: `((u_re^2 + u_im^2) + d_re^2) + d_im^2`, as `Walk3` sums it.
fn rho_at(walk: &Walk3, i: usize) -> f64 {
    let a = walk.cell(i);
    ((a[0] * a[0] + a[1] * a[1]) + a[2] * a[2]) + a[3] * a[3]
}

/// The frame last taken, zero-based (0 before any).
fn last_frame(walk: &Walk3) -> u64 {
    walk.frames().saturating_sub(1)
}

/// The sections of `walk` (the cloud stops at `CLOUD_BUDGET` sites, in index order). Floors are in units (a radius is `max(true, floor)` in f64 before it
/// is cast); `fade` multiplies the cloud's alpha; `cull` is relative to the largest density.
///
/// Calls: `sqrt` once per mote (`v.sqrt()`), through `braid_pt` `sin`.
#[allow(clippy::too_many_arguments)]
fn sections(walk: &Walk3, cell: f64, cull: f64, cloud_floor: f64, braid_floor: f64, reach_floor: f64, fade: f64) -> Sections {
    let half = 0.5 * cell;
    // the cloud, in site-index order
    let mut peak = 0.0f64;
    for i in 0..N {
        let r = rho_at(walk, i);
        if r > peak {
            peak = r;
        }
    }
    let mut cloud = Vec::new();
    if peak > 0.0 {
        for i in 0..N {
            let r = rho_at(walk, i);
            let v = r / peak;
            if !(r > 0.0) || v < cull {
                continue;
            }
            let d = [((i & 63) as i32 - C) as f64, (((i >> 6) & 63) as i32 - C) as f64, ((i >> 12) as i32 - C) as f64];
            let q = v.sqrt();
            let t = [d[0].abs() + 0.35, d[1].abs() + 0.35, d[2].abs() + 0.35];
            let sum = (t[0] + t[1]) + t[2];
            let mut rgb = [0u8; 3];
            for k in 0..3 {
                let mix = (((PHASE_RGB[0][k] as f64 * t[0]) + (PHASE_RGB[1][k] as f64 * t[1])) + (PHASE_RGB[2][k] as f64 * t[2])) / sum;
                rgb[k] = ((0.72 * mix) + (0.28 * BONE[k] as f64)) as u8;
            }
            let radius = (half * (0.32 + 0.42 * q)).max(cloud_floor);
            let alpha = ((50.0 + 200.0 * q) * fade) as u8;
            let mut m = Instance::new(Kind::Sphere, [(d[0] * half) as f32, (d[1] * half) as f32, (d[2] * half) as f32], [radius as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], alpha]);
            m.variant = VARIANT_GLOW;
            cloud.push(m);
        }
    }
    cloud.truncate(CLOUD_BUDGET);
    // the reach: the light has gone one cell for each frame the walk has taken
    let reach = walk.frames() as f64 * cell;
    let mut shell = Vec::with_capacity(10);
    shell.push(Instance::new(Kind::Box, [0.0; 3], [(2.0 * reach) as f32; 3]).colour([AMBER[0], AMBER[1], AMBER[2], 22]));
    let mut path = Instance::new(Kind::Line, [0.0; 3], [(0.07 * cell).max(0.5 * reach_floor) as f32, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 230]).tagged(WORLD_LINE_TAG);
    path.aux = [reach as f32, 0.0, 0.0];
    shell.push(path);
    for corner in 0..8u8 {
        let sg = |bit: u8| if corner & bit == 0 { -1.0f64 } else { 1.0f64 };
        let p = [(sg(1) * reach) as f32, (sg(2) * reach) as f32, (sg(4) * reach) as f32];
        let mut m = Instance::new(Kind::Sphere, p, [(0.3 * cell).max(reach_floor) as f32, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 205]);
        m.variant = VARIANT_GLOW;
        if corner == 7 {
            m = m.tagged(WALL_TAG);
        }
        shell.push(m);
    }
    // the braid: three strands, three frames, SEG rods each; the frame last taken is bright
    let cur = last_frame(walk) % 3;
    let mut braid = Vec::with_capacity(9 * SEG);
    for dir in 0..3usize {
        let rgb = PHASE_RGB[dir];
        for q in 0..3u64 {
            let now = q == cur;
            for k in 0..SEG {
                let u0 = k as f64 / SEG as f64;
                let u1 = ((k + 1) as f64 / SEG as f64 + 0.01).min(1.0);
                let r = (STRAND_R * cell).max(braid_floor);
                let mut rod = Instance::new(Kind::Rod, p32(braid_pt(dir, q, u0), cell), [r as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], if now { 240 } else { 120 }]);
                rod.aux = p32(braid_pt(dir, q, u1), cell);
                rod.variant = if now { VARIANT_GLOW } else { VARIANT_METAL };
                braid.push(rod);
            }
        }
    }
    // the five sub-steps of that frame, on the strands of their directions
    let mut beads = Vec::with_capacity(5);
    for (j, (dir, full)) in braid_substeps(cur).into_iter().enumerate() {
        let u = (j as f64 + 0.5) / 5.0;
        let rgb = PHASE_RGB[dir];
        let r = ((if full { 0.62f64 } else { 0.40f64 }) * cell).max(braid_floor);
        let mut bead = Instance::new(Kind::Sphere, p32(braid_pt(dir, cur, u), cell), [r as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], 235]);
        bead.variant = VARIANT_GLOW;
        beads.push(bead);
    }
    let holon = Instance::new(Kind::Box, [0.0; 3], [cell as f32; 3]).colour([BONE[0], BONE[1], BONE[2], 110]).tagged(CELL_TAG);
    Sections { cloud, shell, braid, beads, holon: Some(holon) }
}

/// Write the sections as one list: cloud, shell, braid strands, beads, then the holon last.
/// Everything before the holon stops at `cap - 1`; the holon is always written.
fn flatten(s: Sections, cap: usize) -> Vec<Instance> {
    let mut all = s.cloud;
    all.extend(s.shell);
    all.extend(s.braid);
    all.extend(s.beads);
    all.truncate(cap.saturating_sub(1));
    all.extend(s.holon);
    all
}

/// SCENE 1'S CERTIFIED MARKS, a pure function of the walk's state and `params`. Order: cloud
/// (site-index order), reach shell (box, path, eight corners), braid strands, five beads, the
/// holon last. The brightest frame of the braid and the beads is the frame last taken.
pub fn scene1_marks(walk: &Walk3, params: &Scene1Params) -> Vec<Instance> {
    flatten(sections(walk, params.cell, params.cull, 0.0, 0.0, 0.0, 1.0), params.cap)
}

/// What scene 2's marks depend on besides the walk. The pixel quantities are inputs from the
/// caller (they depend on the zoom, which is the story's, not the window's).
#[derive(Clone, Debug, PartialEq)]
pub struct Scene2Params {
    /// Units per cell (`PLANCK_LENGTH_M / 10^GAP_UNIT`).
    pub cell: f64,
    /// Units per device pixel.
    pub mpp: f64,
    pub cap: usize,
    pub cull: f64,
    /// The cloud's alpha multiplier, 0 to 1.
    pub fade: f64,
    /// [`decade_levels`] at this zoom: the power and the weight.
    pub levels: Vec<(i32, f64)>,
}

/// SCENE 2'S CERTIFIED MARKS. Order: cloud, reach shell, braid strands, beads, then for each
/// level in order its translucent sphere (only if its radius is under 520 pixels) and its eight
/// corner dots (corner bits as in [`Sections::shell`]), then the thread of the start cell's time
/// (a rod), then the holon last (the start cell's light, tagged `CELL_TAG`).
///
/// Extra calls: none beyond [`scene1_marks`]'s. The decade radius is `cell * 10^e` taken as
/// `cell * pow10(e)` where `pow10` multiplies 10.0 left to right `e` times (e is at least 0).
pub fn scene2_marks(walk: &Walk3, p: &Scene2Params) -> Vec<Instance> {
    let m = p.mpp;
    let s = sections(walk, p.cell, p.cull, 0.4 * m, 0.45 * m, 1.2 * m, p.fade);
    let mut all = s.cloud;
    all.extend(s.shell);
    all.extend(s.braid);
    all.extend(s.beads);
    for (e, w) in &p.levels {
        let mut tens = 1.0f64;
        for _ in 0..*e {
            tens *= 10.0;
        }
        let r = p.cell * tens;
        if r / m < 520.0 {
            all.push(Instance::new(Kind::Sphere, [0.0; 3], [r as f32, 0.0, 0.0]).colour([SAGE[0], SAGE[1], SAGE[2], (26.0 * w) as u8]));
        }
        for corner in 0..8u8 {
            let sg = |bit: u8| if corner & bit == 0 { -r } else { r };
            let mut dot = Instance::new(Kind::Sphere, [sg(1) as f32, sg(2) as f32, sg(4) as f32], [(1.5 * m) as f32, 0.0, 0.0]).colour([SAGE[0], SAGE[1], SAGE[2], (190.0 * w) as u8]);
            dot.variant = VARIANT_GLOW;
            all.push(dot);
        }
    }
    let mut thread = Instance::new(Kind::Rod, [0.0, 0.0, (-2.0 * p.cell) as f32], [(0.04 * p.cell).max(0.35 * m) as f32, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 150]);
    thread.aux = [0.0, 0.0, ((BRAID_Z0 + 3.0 * FRAME_H + 2.0) * p.cell) as f32];
    thread.variant = VARIANT_GLOW;
    all.push(thread);
    all.truncate(p.cap.saturating_sub(1));
    let mut core = Instance::new(Kind::Sphere, [0.0; 3], [(0.3 * p.cell).max(1.6 * m) as f32, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 255]).tagged(CELL_TAG);
    core.variant = VARIANT_GLOW;
    all.push(core);
    all
}

// ---------------------------------------------------------------------------------------
// the display layer (displayed, not certified)
// ---------------------------------------------------------------------------------------

fn lerp(a: f32, b: f32, s: f32) -> f32 {
    a + (b - a) * s
}

fn scaled_alpha(m: &Instance, k: f32) -> Instance {
    let mut o = m.clone();
    o.rgba[3] = (m.rgba[3] as f32 * k) as u8;
    o
}

/// The cloud between two frames: a site in both fades from one density to the other, a site in
/// one only fades in or out. Both lists are in site-index order, which is the order of `(z, y, x)`.
fn ease_cloud(prev: &[Instance], cur: &[Instance], s: f32, out: &mut Vec<Instance>) {
    let key = |m: &Instance| (m.pos[2], m.pos[1], m.pos[0]);
    let (mut i, mut j) = (0, 0);
    while i < prev.len() || j < cur.len() {
        let ord = if i >= prev.len() {
            Ordering::Greater
        } else if j >= cur.len() {
            Ordering::Less
        } else {
            key(&prev[i]).partial_cmp(&key(&cur[j])).unwrap_or(Ordering::Equal)
        };
        match ord {
            Ordering::Equal => {
                let mut o = cur[j].clone();
                o.size[0] = lerp(prev[i].size[0], cur[j].size[0], s);
                o.rgba[3] = lerp(prev[i].rgba[3] as f32, cur[j].rgba[3] as f32, s) as u8;
                out.push(o);
                i += 1;
                j += 1;
            }
            Ordering::Less => {
                out.push(scaled_alpha(&prev[i], 1.0 - s));
                i += 1;
            }
            Ordering::Greater => {
                out.push(scaled_alpha(&cur[j], s));
                j += 1;
            }
        }
    }
}

/// The reach between two frames: every mark's place and size glides. A box or a path that has no
/// extent yet is not drawn.
fn ease_shell(prev: &[Instance], cur: &[Instance], s: f32, solid: &mut Vec<Instance>, shell: &mut Vec<Instance>) {
    for (a, b) in prev.iter().zip(cur) {
        let mut o = b.clone();
        for k in 0..3 {
            o.pos[k] = lerp(a.pos[k], b.pos[k], s);
            o.aux[k] = lerp(a.aux[k], b.aux[k], s);
            if b.kind == Kind::Box {
                o.size[k] = lerp(a.size[k], b.size[k], s);
            }
        }
        match o.kind {
            Kind::Box if o.size[0] > 0.0 => shell.push(o),
            Kind::Line if o.aux[0] > o.pos[0] => shell.push(o),
            Kind::Box | Kind::Line => {}
            _ => solid.push(o),
        }
    }
}

fn thin_tile(id: u64, layer: u8, marks: Vec<Instance>, alpha: f64, lift: f64) -> Tile {
    let mut t = faded(tile(id, layer, marks), alpha);
    t.params[PARAM_FLOOR] = 0.6;
    t.origin[2] = lift;
    t
}

/// A label at a projected point: `side` -1 puts the words to the right of it (left if there is no
/// room), 1 to the left, 0 centred above it. Kept inside the window above the dock.
fn put(labels: &mut Vec<Label>, view: &View, at: Option<[f64; 2]>, text: &str, style: u8, colour: [u8; 4], side: i8) {
    let Some([x, y]) = at else { return };
    let (x, y) = (x as f32, y as f32);
    let d = view.dpr as f32;
    let (w, h) = (view.width as f32, (view.height - view.inset_bottom) as f32);
    let run = text.chars().count() as f32 * (if style == 1 { 7.4 } else { 6.6 }) * d;
    let pad = 10.0 * d;
    let (lx, align) = if side == 0 {
        (x.clamp(0.5 * run + pad, (w - 0.5 * run - pad).max(0.5 * run + pad)), 0)
    } else if side < 0 && x + 10.0 * d + run < w - pad {
        (x + 10.0 * d, -1)
    } else {
        (x - 10.0 * d, 1)
    };
    let ly = if side == 0 { y - 22.0 * d } else { y - 8.0 * d };
    labels.push(Label { text: text.to_string(), x: lx, y: ly.clamp(14.0 * d, (h - 24.0 * d).max(14.0 * d)), align, style, colour });
}

// ---------------------------------------------------------------------------------------
// scene 1
// ---------------------------------------------------------------------------------------

/// Scene 1: one cell, one frame, and the walk in three directions.
pub struct Grid {
    walk: Rc<RefCell<Walk3>>,
    /// Engine frames owed from the visitor's time, below one.
    owed: f64,
    /// Engine frames per second of the visitor's time.
    rate: f64,
    run: u64,
    /// The marks' sections for the walk before its last frame and as it stands.
    prev: Sections,
    cur: Sections,
    scratch: Vec<f64>,
}

impl Default for Grid {
    fn default() -> Self {
        Self::new()
    }
}

fn start() -> Walk3 {
    let mut w = Walk3::new();
    w.cycle = true;
    w
}

impl Grid {
    pub fn new() -> Grid {
        // the engine is always one frame ahead of the picture: the frame being taken arrives
        // from above as the owed part of it grows, so the picture glides instead of jumping
        let mut g = Grid { walk: Rc::new(RefCell::new(start())), owed: 0.0, rate: 2.0, run: 0, prev: Sections::default(), cur: Sections::default(), scratch: Vec::new() };
        g.cur = g.read();
        g.take();
        g
    }
    /// The walk, shared with the counted gap above.
    pub fn walk_rc(&self) -> Rc<RefCell<Walk3>> {
        self.walk.clone()
    }
    /// The walk itself, as it stands.
    pub fn walk(&self) -> std::cell::Ref<'_, Walk3> {
        self.walk.borrow()
    }
    /// Frames taken: the frame the picture is on (`Walk3::frames() - 1`, the engine being one ahead).
    pub fn wall_cell(&self) -> u64 {
        last_frame(&self.walk.borrow())
    }
    /// Whole runs of the walk finished.
    pub fn run(&self) -> u64 {
        self.run
    }
    /// Take `n` engine frames.
    pub fn step_frames(&mut self, n: u64) {
        for _ in 0..n {
            self.take();
        }
    }

    /// The marks' sections of the walk as it stands, with a cull chosen (display-only) so the
    /// cloud is within its budget.
    fn read(&mut self) -> Sections {
        let walk = self.walk.borrow();
        self.scratch.clear();
        let mut peak = 0.0f64;
        for i in 0..N {
            let r = rho_at(&walk, i);
            if r > 0.0 {
                self.scratch.push(r);
                if r > peak {
                    peak = r;
                }
            }
        }
        let mut cull = CULL_MIN;
        if self.scratch.len() > CLOUD_BUDGET && peak > 0.0 {
            self.scratch.select_nth_unstable_by(CLOUD_BUDGET, |a, b| b.total_cmp(a));
            cull = cull.max(self.scratch[CLOUD_BUDGET] / peak);
        }
        let p = Scene1Params::new(cull);
        sections(&walk, p.cell, p.cull, 0.0, 0.0, 0.0, 1.0)
    }

    /// One engine frame.
    fn take(&mut self) {
        if self.walk.borrow().frames() >= RUN_FRAMES {
            *self.walk.borrow_mut() = start();
            self.run += 1;
            self.cur = self.read();
        }
        self.prev = std::mem::take(&mut self.cur);
        self.walk.borrow_mut().step();
        self.cur = self.read();
    }
}

impl Scene for Grid {
    fn name(&self) -> &'static str {
        "one cell, one frame"
    }
    fn unit(&self) -> i32 {
        GRID_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn phase(&self) -> CoordinationPhase {
        CoordinationPhase::PhaseI
    }
    fn source(&self) -> &'static str {
        "Computed live and drawn in 3D: nothing this small can be seen. One cell is the Planck length, 1.6e-35 m, and one frame is the Planck time, 5.4e-44 s (holon-closure, frame.rs). The cloud is the engine's own three-direction walk on the beat (holon-closure, walk3.rs, cycled): a thing starts in the middle cell of a periodic lattice of 64 half-cells a side, and each frame is five sub-steps, half, half, full, half, half, one direction each, the three axes taking turns from frame to frame, so three frames make one beat (the discrete-time Dirac walk of D'Ariano and Perinotti; Feynman, and Jacobson and Schulman, walked such grids first). Every mote is a lattice site that holds weight, its size and glow the engine's density there; the engine holds the total at one and its reach inside one cell per frame in its tests, and the faint box is that limit. The braid above is the order of the sub-steps: three places in a frame, outer, middle and centre, and each frame the strand that was outer takes the centre and passes in front of the other two; after three frames every strand is home. It is driven by the engine's frame counter. The lattice is 32 cells across, so a run is 15 frames and then the walk starts again. The marks of each frame are a pure function of the walk's state; the glide between frames is only displayed. The constants are CODATA 2018 values typed from memory of the tables and held only by the module's own consistency tests. That space is a grid of cells and time a count of frames is the project's reading (STANCE.md statement 10), not a measurement."
    }
    fn span(&self) -> (f64, f64) {
        (-38.0, super::GRID_TOP)
    }
    fn story(&self) -> &'static [u8] {
        &[1]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(1).chips.to_vec()
    }
    fn control(&self) -> Option<Control> {
        Some(Control { label: story::scene(1).control.unwrap_or(""), lo: 0.5, hi: RATE_HI, value: self.rate, log: true, stops: Vec::new(), button: false })
    }
    fn set_control(&mut self, v: f64) {
        if v.is_finite() {
            self.rate = v.clamp(0.5, RATE_HI);
        }
    }
    /// At most one engine frame per drawn frame, whatever the time that passed.
    fn advance(&mut self, dt: f64) {
        if !(dt.is_finite() && dt > 0.0) {
            return;
        }
        self.owed += self.rate * dt;
        if self.owed >= 1.0 {
            self.take();
            self.owed = (self.owed - 1.0).min(0.99);
        }
    }
    /// The frame the walk is on and how far its light has gone: one cell every frame.
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        let k = self.wall_cell();
        Some(format!("Frame {k} \u{b7} the light is {k} cell{} out", if k == 1 { "" } else { "s" }))
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let home = story::scene(1).home;
        self.tiles_in(z, clock, alpha, &View::posed(z, GRID_UNIT, home.1, home.2))
    }
    fn tiles_in(&mut self, _z: f64, _clock: f64, alpha: f64, _view: &View) -> Vec<Tile> {
        let cell = cell_units();
        let c = cell as f32;
        let s = self.owed.clamp(0.0, 1.0) as f32;
        let taken = self.wall_cell();
        let mut solid: Vec<Instance> = Vec::with_capacity(self.cur.cloud.len() + 200);
        let mut shell: Vec<Instance> = Vec::with_capacity(64);
        ease_cloud(&self.prev.cloud, &self.cur.cloud, s, &mut solid);
        ease_shell(&self.prev.shell, &self.cur.shell, s, &mut solid, &mut shell);
        solid.extend(self.cur.braid.iter().cloned());
        // the five beads light in turn as the next frame arrives
        let active = ((s * 5.0) as usize).min(4);
        for (j, b) in self.cur.beads.iter().enumerate() {
            let mut b = b.clone();
            b.rgba[3] = if j < active { 235 } else if j == active { 255 } else { 110 };
            if j == active {
                b.size[0] *= 1.3;
            }
            solid.push(b);
        }
        solid.extend(self.cur.holon.clone());
        // the clock ring at the height the engine's counter has reached
        let zc = ((BRAID_Z0 + ((taken % 3) as f64 + s as f64) * FRAME_H) * cell) as f32;
        push_ring(&mut shell, [0.0, 0.0, zc], 2.4 * c, 0.06 * c, [BONE[0], BONE[1], BONE[2], 150], 28);
        let lift = LIFT_CELLS * cell;
        vec![thin_tile(0x5200_0100, 10, solid, alpha, lift), thin_tile(0x5200_0101, 11, shell, alpha, lift)]
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let cell = cell_units();
        let lift = LIFT_CELLS * cell;
        let (taken, s) = (self.wall_cell(), self.owed.clamp(0.0, 1.0));
        let cur = (taken % 3) as f64;
        let mut labels = Vec::new();
        let at = |p: [f64; 3]| view.project([p[0] * cell, p[1] * cell, p[2] * cell + lift]);
        // the current frame, beside the braid on the screen's right
        let zmid = BRAID_Z0 + (cur + 0.5) * FRAME_H;
        let r = view.right;
        put(&mut labels, view, at([3.0 * r[0], 3.0 * r[1], zmid]), "one frame", 1, [BONE[0], BONE[1], BONE[2], 235], -1);
        // the whole beat, over the braid's head
        put(&mut labels, view, at([0.0, 0.0, BRAID_Z0 + 3.0 * FRAME_H + 1.2]), "one beat is three frames", 1, [SAGE[0], SAGE[1], SAGE[2], 225], 0);
        // the light's limit, at the corner of the reach
        let front = taken as f64 + s;
        if front >= 1.0 {
            put(&mut labels, view, at([front, front, front]), "light's limit: one cell per frame", 0, [AMBER[0], AMBER[1], AMBER[2], 225], -1);
        }
        Overlay { marks: Vec::new(), labels }
    }
}

// ---------------------------------------------------------------------------------------
// scene 2
// ---------------------------------------------------------------------------------------

/// The squares of the grid counted in powers of ten that a view at zoom `z` shows: for each, the
/// power (a shell is `10^e` cells out) and its weight, from 0 where its width is fourteen device
/// pixels to 1 at ninety. A shell wider than thirty thousand pixels is not drawn.
pub fn decade_levels(z: f64) -> Vec<(i32, f64)> {
    let ppc = PLANCK_LENGTH_M / 10f64.powf(z); // device pixels per cell
    let lo = (14.0 / ppc).log10().ceil().max(0.0) as i32;
    let hi = (30000.0 / ppc).log10().floor() as i32;
    (lo..=hi)
        .map(|e| {
            let t = ((ppc * 10f64.powi(e) - 14.0) / 76.0).clamp(0.0, 1.0);
            (e, t * t * (3.0 - 2.0 * t))
        })
        .filter(|l| l.1 > 0.0)
        .collect()
}

/// Scene 2: the counted gap.
pub struct Gap {
    /// The walk of scene 1 ([`Grid::walk_rc`]).
    walk: Rc<RefCell<Walk3>>,
}

impl Default for Gap {
    fn default() -> Self {
        Self::new()
    }
}

/// The seconds the story takes to pull the view back across the gap.
pub const GAP_RUN_S: f64 = 10.0;

impl Gap {
    /// A gap with no walk below it: the walk stands at its start.
    pub fn new() -> Gap {
        Gap { walk: Rc::new(RefCell::new(start())) }
    }
    /// The gap above `grid`: it draws that scene's walk, still running.
    pub fn above(grid: &Grid) -> Gap {
        Gap { walk: grid.walk_rc() }
    }
    /// Frames the walk below has taken, as its picture counts them.
    pub fn frames(&self) -> u64 {
        last_frame(&self.walk.borrow())
    }
}

/// log10 of scene 2's unit in metres.
pub const GAP_UNIT: i32 = -27;

impl Scene for Gap {
    fn name(&self) -> &'static str {
        "the counted gap"
    }
    fn unit(&self) -> i32 {
        GAP_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "Computed live and drawn in 3D: nothing on this record is worked out between one cell and the first rung that is (the one-space-dimension chain, at about 1e-18 m), so this rung only counts. The thread of light at the centre is the walk of the rung below, still running (its cloud, its braid and its reach, one cell per frame in every direction), seen from further and further away until it is a point. The faint shells and the dots at their corners are ten, a hundred, a thousand cells out and so ten, a hundred, a thousand frames of light, each drawn while it is wide enough to see. The counts of cells and of frames across the view are the engine's (holon-closure, frame::cells and frame::frames). Nothing is drawn of the vacuum between that the record does not have. Where the first horizon's scene lands it will take part of this stretch."
    }
    fn span(&self) -> (f64, f64) {
        (super::GRID_TOP, super::GAP_TOP)
    }
    /// The boundary with the first computed rung is a cut: between a count and a theory there is
    /// nothing to fade.
    fn cut_above(&self) -> bool {
        true
    }
    fn story(&self) -> &'static [u8] {
        &[2]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(2).chips.to_vec()
    }
    /// The count of cells across the view, live: it climbs as the view pulls back.
    fn action_line(&self, z: f64, width_px: f64) -> Option<String> {
        Some(story::cells_line(z, width_px))
    }
    /// The scene is the zoom: from where scene 1 hands over to just short of the first computed rung.
    fn travel(&self) -> Option<(f64, f64, f64)> {
        Some((super::GRID_TOP, super::GAP_TOP - 0.1, GAP_RUN_S))
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let home = story::scene(2).home;
        self.tiles_in(z, clock, alpha, &View::posed(z, GAP_UNIT, home.1, home.2))
    }
    /// The marks of the walk as it stands (no glide: from here a frame is under a pixel).
    fn tiles_in(&mut self, z: f64, _clock: f64, alpha: f64, _view: &View) -> Vec<Tile> {
        let mpp = 10f64.powf(z - GAP_UNIT as f64); // units per device pixel
        let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
        let fade = ((cell / mpp - 0.25) / 0.75).clamp(0.0, 1.0);
        let params = Scene2Params { cell, mpp, cap: MARK_CAP, cull: 0.05, fade, levels: decade_levels(z) };
        let marks = scene2_marks(&self.walk.borrow(), &params);
        // faint translucent shells go over the opaque marks, in a layer of their own
        let translucent = |m: &Instance| matches!(m.kind, Kind::Box | Kind::Line) || (m.kind == Kind::Sphere && m.variant == 0 && m.rgba[3] < 40);
        let (shell, solid): (Vec<Instance>, Vec<Instance>) = marks.into_iter().partition(|m| translucent(m));
        let lift = LIFT_CELLS * cell;
        vec![thin_tile(0x5200_0200, 10, solid, alpha, lift), thin_tile(0x5200_0201, 11, shell, alpha, lift)]
    }
    /// How many cells out each shell is, written beside its corner.
    fn overlay(&self, z: f64, view: &View) -> Overlay {
        let mpp = 10f64.powf(z - GAP_UNIT as f64);
        let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
        let lift = LIFT_CELLS * cell;
        let mut labels = Vec::new();
        for (e, w) in decade_levels(z) {
            let r = cell * 10f64.powi(e);
            let px = r / mpp;
            if e > 12 || w < 0.25 || px < 30.0 || px > 0.45 * view.width.min(view.height) {
                continue;
            }
            let text = format!("{} cells out", story::plain_number(10f64.powi(e)));
            put(&mut labels, view, view.project([r, r, r + lift]), &text, 0, [SAGE[0], SAGE[1], SAGE[2], (225.0 * w) as u8], -1);
        }
        Overlay { marks: Vec::new(), labels }
    }
}

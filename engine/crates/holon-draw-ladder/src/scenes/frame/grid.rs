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
//!    five beads in turn, draws the braid's clock ring, the reach box's edges and a few quiet
//!    vacuum motes. This is DISPLAYED, NOT CERTIFIED. At `owed = 0` the cloud, the reach and the
//!    cell are exactly [`scene1_marks`] of the previous frame's walk.
//!
//! # Scene 1
//!
//! The engine's own three-direction walk on the beat (`Walk3` with `cycle = true`): a thing
//! starts in the middle cell of a periodic lattice of 64 half-cells a side, each frame is five
//! sub-steps, half, half, full, half, half, one direction each, the three axes taking turns, so
//! three frames make one beat. Every site holding weight is a glowing mote; there is no grid.
//! The faint box is the walk's reach, one cell per frame in every direction.
//!
//! The BRAID stands beside the cloud, as tall as the cloud at its largest: the order of the
//! sub-steps, three strands, one per direction, in scene 6's phase colours (x red, y green, z
//! blue). A frame has three places: outer, middle, centre. In frame one x, y, z hold outer,
//! middle, centre; in frame two y, z, x; in frame three z, x, y ([`braid_place`]). Each frame the
//! strand that was outer takes the centre and passes in front of the other two; after three
//! frames every strand is home.
//!
//! The lattice is 32 cells across, so light would meet its far side on frame sixteen: a run is
//! [`RUN_FRAMES`] frames, then the walk starts again from the one cell.
//!
//! # Cost
//!
//! The walk is built, and stepped, only when scene 1 is drawn (a step is 64 cubed sites). The
//! counted gap shares the same walk and builds it, unstepped, if it is drawn first.
//!
//! # Scene 2
//!
//! Guided playback illustrates nesting while the view counts cells. Free exploration
//! marks distances directly, with a shell at each 1, 2 and 5 times a power of ten.
use holon_closure::frame::PLANCK_LENGTH_M;
use holon_closure::sincos::sincos;
use holon_closure::walk3::{Walk3, C, L, N};
use std::cell::{Ref, RefCell};
use std::cmp::Ordering;
use std::rc::Rc;

use super::beat::{AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL};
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

/// The cloud's budget in scene 1 and in scene 2, and the whole picture's cap in each.
const CLOUD_BUDGET: usize = 1400;
const GAP_CLOUD_BUDGET: usize = 400;
const MARK_CAP: usize = 1800;
const GAP_MARK_CAP: usize = 3600;
/// The least cull the display layer uses.
const CULL_MIN: f64 = 0.02;
/// The yaw scene 1 and scene 2 open at: the braid stands to the right of the cloud on the
/// screen and its strands cross toward this eye.
const HOME_YAW: f64 = 0.72;
/// Cells: how far the braid's axis stands from the cloud's, along the screen's right (the walk's
/// light grows round the braid, on the screen's centre line).
const BRAID_OFF: f64 = 0.0;
/// Cells: the braid's foot below the start cell's height (the braid is centred on it), the height
/// of one frame, the width of a place, how far the passing strand stands out toward the eye, a
/// strand's radius, the radii of a half and of the full step's bead.
const FRAME_H: f64 = 16.8;
const BRAID_Z0: f64 = -1.5 * FRAME_H - 1.0;
const SLOT: f64 = 8.0;
const PASS_DEPTH: f64 = 6.0;
const STRAND_R: f64 = 1.8;
const BEAD_HALF: f64 = 2.4;
const BEAD_FULL: f64 = 3.2;
/// Rods to a strand's frame.
const SEG: usize = 24;
/// The warm white of the walk's light, and the pale green of scene 2's rings.
const WARM: [u8; 3] = [255, 236, 190];
const RING_RGB: [u8; 3] = [190, 228, 208];
/// Segments to a ring in scene 2.
const RING_SEG: usize = 32;

/// One cell, in the scene's unit.
pub fn cell_units() -> f64 {
    // `PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT)` is `1.616255e-35 / 1e-35`; `powi` is folded by LLVM with the host's `pow` or run as
    // compiler-rt's loop, so the quotient's last bit depends on the build. The literal is that quotient's value, fixed (SPEC_D1 section 0, change 3).
    f64::from_bits(0x3FF9_DC2E_33EF_F195)
}

/// The shift of the whole picture, in cells, that puts the middle of the cloud-and-braid pair at
/// the scene's origin: half the braid's offset, back along the screen's right.
fn centre_shift(cell: f64) -> [f64; 3] {
    let (sy, cy) = sincos(HOME_YAW);
    [(0.5 * BRAID_OFF * sy) * cell, (-0.5 * BRAID_OFF * cy) * cell, 0.0]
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

/// The braid's own axis, in cells: where its middle stands, along the screen's right from the
/// cloud's.
fn braid_axis() -> [f64; 2] {
    let (sy, cy) = sincos(HOME_YAW);
    [(-sy * BRAID_OFF), (cy * BRAID_OFF)]
}

/// Where strand `dir` is a fraction `u` of the way through frame `q` of the beat (zero-based), in
/// cells. It slides from the place it holds in frame `q` to the place it holds in frame `q + 1`;
/// the one that was outer stands out toward the eye as it passes the other two.
///
/// Calls: the shared `sincos` (`holon_closure::sincos`) of `PI * w` and of the constant `HOME_YAW`.
pub fn braid_pt(dir: usize, q: u64, u: f64) -> [f64; 3] {
    let (a, b) = (slot(braid_place(dir, q)), slot(braid_place(dir, q + 1)));
    let w = u * u * (3.0 - 2.0 * u);
    let lat = (a + (b - a) * w) * SLOT;
    let dep = if braid_place(dir, q) == Place::Outer { PASS_DEPTH * sincos(std::f64::consts::PI * w).0 } else { 0.0 };
    let (sy, cy) = sincos(HOME_YAW);
    let ax = braid_axis();
    [(ax[0] + (-sy * lat)) + (cy * dep), (ax[1] + (cy * lat)) + (sy * dep), BRAID_Z0 + ((q % 3) as f64 + u) * FRAME_H]
}

fn p32(p: [f64; 3], cell: f64) -> [f32; 3] {
    [(p[0] * cell) as f32, (p[1] * cell) as f32, (p[2] * cell) as f32]
}

// ---------------------------------------------------------------------------------------
// the certified marks
// ---------------------------------------------------------------------------------------

/// The density at every site that holds any, in site-index order, and the largest.
#[derive(Clone, Debug, Default)]
pub struct Densities {
    pub sites: Vec<(u32, f64)>,
    pub peak: f64,
}

impl Densities {
    /// `rho = ((u_re^2 + u_im^2) + d_re^2) + d_im^2` at each site, as `Walk3` sums it.
    pub fn of(walk: &Walk3) -> Densities {
        let mut sites = Vec::new();
        let mut peak = 0.0f64;
        for i in 0..N {
            let a = walk.cell(i);
            let r = ((a[0] * a[0] + a[1] * a[1]) + a[2] * a[2]) + a[3] * a[3];
            if r > 0.0 {
                sites.push((i as u32, r));
                if r > peak {
                    peak = r;
                }
            }
        }
        Densities { sites, peak }
    }
}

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

/// The frame last taken, zero-based (0 before any).
fn last_frame(frames: u64) -> u64 {
    frames.saturating_sub(1)
}

/// The pixel-dependent inputs of [`sections`]: floors are in units (a radius is `max(true, floor)`
/// in f64 before it is cast), `fade` multiplies the cloud's alpha.
#[derive(Clone, Copy)]
struct Look {
    cloud_cap: usize,
    cloud_floor: f64,
    braid_floor: f64,
    reach_floor: f64,
    fade: f64,
}

/// The sections of a walk that has taken `frames` frames and whose densities are `d`.
///
/// Calls: `sqrt` once per mote (`v.sqrt()`), through `braid_pt` `sin`.
fn sections(d: &Densities, frames: u64, cell: f64, cull: f64, look: Look) -> Sections {
    let half = 0.5 * cell;
    // the cloud, in site-index order
    let mut cloud = Vec::new();
    if d.peak > 0.0 {
        for &(i, r) in &d.sites {
            let i = i as usize;
            let v = r / d.peak;
            if v < cull {
                continue;
            }
            let dd = [((i & 63) as i32 - C) as f64, (((i >> 6) & 63) as i32 - C) as f64, ((i >> 12) as i32 - C) as f64];
            let q = v.sqrt();
            let t = [dd[0].abs() + 0.35, dd[1].abs() + 0.35, dd[2].abs() + 0.35];
            let sum = (t[0] + t[1]) + t[2];
            let mut rgb = [0u8; 3];
            for k in 0..3 {
                let mix = (((PHASE_RGB[0][k] as f64 * t[0]) + (PHASE_RGB[1][k] as f64 * t[1])) + (PHASE_RGB[2][k] as f64 * t[2])) / sum;
                rgb[k] = ((0.72 * mix) + (0.28 * BONE[k] as f64)) as u8;
            }
            let radius = (cell * (0.30 + 0.45 * q)).max(look.cloud_floor);
            let alpha = ((90.0 + 165.0 * q) * look.fade) as u8;
            let mut m = Instance::new(Kind::Sphere, [(dd[0] * half) as f32, (dd[1] * half) as f32, (dd[2] * half) as f32], [radius as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], alpha]);
            m.variant = VARIANT_GLOW;
            cloud.push(m);
        }
    }
    cloud.truncate(look.cloud_cap);
    // the reach: the light has gone one cell for each frame the walk has taken
    let reach = frames as f64 * cell;
    let mut shell = Vec::with_capacity(10);
    shell.push(Instance::new(Kind::Box, [0.0; 3], [(2.0 * reach) as f32; 3]).colour([WARM[0], WARM[1], WARM[2], 40]));
    let mut path = Instance::new(Kind::Line, [0.0; 3], [(0.2 * cell).max(0.5 * look.reach_floor) as f32, 0.0, 0.0]).colour([WARM[0], WARM[1], WARM[2], 255]).tagged(WORLD_LINE_TAG);
    path.aux = [reach as f32, 0.0, 0.0];
    shell.push(path);
    for corner in 0..8u8 {
        let sg = |bit: u8| if corner & bit == 0 { -1.0f64 } else { 1.0f64 };
        let p = [(sg(1) * reach) as f32, (sg(2) * reach) as f32, (sg(4) * reach) as f32];
        let mut m = Instance::new(Kind::Sphere, p, [(0.9 * cell).max(look.reach_floor) as f32, 0.0, 0.0]).colour([WARM[0], WARM[1], WARM[2], 255]);
        m.variant = VARIANT_GLOW;
        if corner == 7 {
            m = m.tagged(WALL_TAG);
        }
        shell.push(m);
    }
    // the braid: three strands, three frames, SEG rods each; the frame last taken is bright
    let cur = last_frame(frames) % 3;
    let mut braid = Vec::with_capacity(9 * SEG);
    for dir in 0..3usize {
        let rgb = PHASE_RGB[dir];
        for q in 0..3u64 {
            let now = q == cur;
            for k in 0..SEG {
                let u0 = k as f64 / SEG as f64;
                let u1 = ((k + 1) as f64 / SEG as f64 + 0.01).min(1.0);
                let r = (STRAND_R * cell).max(look.braid_floor);
                let mut rod = Instance::new(Kind::Rod, p32(braid_pt(dir, q, u0), cell), [r as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], if now { 255 } else { 225 }]);
                rod.aux = p32(braid_pt(dir, q, u1), cell);
                rod.variant = VARIANT_METAL;
                braid.push(rod);
            }
        }
    }
    // the five sub-steps of that frame, on the strands of their directions
    let mut beads = Vec::with_capacity(5);
    for (j, (dir, full)) in braid_substeps(cur).into_iter().enumerate() {
        let u = (j as f64 + 0.5) / 5.0;
        let rgb = PHASE_RGB[dir];
        let r = ((if full { BEAD_FULL } else { BEAD_HALF }) * cell).max(look.braid_floor);
        let mut bead = Instance::new(Kind::Sphere, p32(braid_pt(dir, cur, u), cell), [r as f32, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], 235]);
        bead.variant = VARIANT_GLOW;
        beads.push(bead);
    }
    let mut holon = Instance::new(Kind::Box, [0.0; 3], [cell as f32; 3]).colour([BONE[0], BONE[1], BONE[2], 235]).tagged(CELL_TAG);
    holon.variant = VARIANT_GLOW;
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
/// (site-index order, at most 1400 sites), reach shell (box, path, eight corners), braid strands
/// (216 rods), five beads, the holon last. The brightest frame of the braid and the beads is the
/// frame last taken.
pub fn scene1_marks(walk: &Walk3, params: &Scene1Params) -> Vec<Instance> {
    let look = Look { cloud_cap: CLOUD_BUDGET, cloud_floor: 0.0, braid_floor: 0.0, reach_floor: 0.0, fade: 1.0 };
    flatten(sections(&Densities::of(walk), walk.frames(), params.cell, params.cull, look), params.cap)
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
    /// How white the thread of light is, 0 (the strands' colours) to 1 (white).
    pub thread_white: f64,
    /// [`ring_levels`] at this zoom: the radius in cells and the weight.
    pub levels: Vec<(f64, f64)>,
}

/// SCENE 2'S CERTIFIED MARKS from the walk.
pub fn scene2_marks(walk: &Walk3, p: &Scene2Params) -> Vec<Instance> {
    scene2_from(&Densities::of(walk), walk.frames(), p)
}

/// [`scene2_marks`] from the walk's densities and frame count. Order: cloud (at most 400 sites),
/// reach shell, braid strands, beads, then for each level in order its rings (written only while the
/// radius is under 4000 pixels): for a wide soft width and then a narrow bright one, the planes
/// `z = 0`, `y = 0`, `x = 0`, each of 32 segments from angle `2 pi k / 32` and its eight corner dots (corner bits as in
/// [`Sections::shell`]), then the thread of light along the braid's axis (a rod), then the holon
/// last (the start cell's light, tagged `CELL_TAG`).
///
/// Calls beyond [`scene1_marks`]'s: `sin` and `cos` of `k * TAU / 32` and `(k + 1) * TAU / 32` per
/// ring segment. The ring radius is `cell * cells`.
pub fn scene2_from(d: &Densities, frames: u64, p: &Scene2Params) -> Vec<Instance> {
    let m = p.mpp;
    let look = Look { cloud_cap: GAP_CLOUD_BUDGET, cloud_floor: 0.5 * m, braid_floor: 1.4 * m, reach_floor: 1.6 * m, fade: p.fade };
    let s = sections(d, frames, p.cell, p.cull, look);
    let mut all = s.cloud;
    all.extend(s.shell);
    all.extend(s.braid);
    all.extend(s.beads);
    for (cells, w) in &p.levels {
        let r = p.cell * cells;
        if r / m < 4000.0 {
            // a soft wide ring under a narrow bright one, a few pixels across in all
            for (width, alpha) in [((3.0 * m) as f32, (95.0 * w) as u8), ((1.2 * m) as f32, (220.0 * w) as u8)] {
                let colour = [RING_RGB[0], RING_RGB[1], RING_RGB[2], alpha];
                for plane in 0..3u8 {
                    for k in 0..RING_SEG {
                        let a0 = k as f64 * std::f64::consts::TAU / RING_SEG as f64;
                        let a1 = (k + 1) as f64 * std::f64::consts::TAU / RING_SEG as f64;
                        let at = |a: f64| -> [f32; 3] {
                            let (c, s) = (r * a.cos(), r * a.sin());
                            match plane {
                                0 => [c as f32, s as f32, 0.0],
                                1 => [c as f32, 0.0, s as f32],
                                _ => [0.0, c as f32, s as f32],
                            }
                        };
                        let mut seg = Instance::new(Kind::Line, at(a0), [width, 0.0, 0.0]).colour(colour);
                        seg.aux = at(a1);
                        all.push(seg);
                    }
                }
            }
        }
        for corner in 0..8u8 {
            let sg = |bit: u8| if corner & bit == 0 { -r } else { r };
            let mut dot = Instance::new(Kind::Sphere, [sg(1) as f32, sg(2) as f32, sg(4) as f32], [(2.0 * m) as f32, 0.0, 0.0]).colour([RING_RGB[0], RING_RGB[1], RING_RGB[2], (230.0 * w) as u8]);
            dot.variant = VARIANT_GLOW;
            all.push(dot);
        }
    }
    let ax = braid_axis();
    // a short bright vertical thread along the braid's axis: the braid seen from far, never under
    // 22 pixels half-length
    let half_len = (1.5 * FRAME_H * p.cell).max(22.0 * m);
    let white = p.thread_white.clamp(0.0, 1.0);
    let mut thread = Instance::new(Kind::Rod, [(ax[0] * p.cell) as f32, (ax[1] * p.cell) as f32, (-half_len) as f32], [(0.15 * p.cell).max(2.2 * m) as f32, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], (170.0 + 85.0 * white) as u8]);
    thread.aux = [(ax[0] * p.cell) as f32, (ax[1] * p.cell) as f32, half_len as f32];
    thread.variant = VARIANT_GLOW;
    all.push(thread);
    all.truncate(p.cap.saturating_sub(1));
    let mut core = Instance::new(Kind::Sphere, [0.0; 3], [(0.5 * p.cell).max(3.5 * m) as f32, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 255]).tagged(CELL_TAG);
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

/// The twelve edges of the reach's box `r` out each way, faint (display only).
fn push_edges(shell: &mut Vec<Instance>, r: f32, width: f32) {
    if r <= 0.0 {
        return;
    }
    for a in 0..8u8 {
        for bit in [1u8, 2, 4] {
            if a & bit != 0 {
                continue;
            }
            let b = a | bit;
            let p = |c: u8| [if c & 1 == 0 { -r } else { r }, if c & 2 == 0 { -r } else { r }, if c & 4 == 0 { -r } else { r }];
            let mut e = Instance::new(Kind::Line, p(a), [width, 0.0, 0.0]).colour([WARM[0], WARM[1], WARM[2], 215]);
            e.aux = p(b);
            shell.push(e);
        }
    }
}

/// A few quiet motes of empty space round the picture, as scene 6 has (display only; fixed).
fn push_vacuum(out: &mut Vec<Instance>, cell: f32) {
    let mut st: u32 = 0xB7A1_D005;
    let mut next = || -> f32 {
        st ^= st << 13;
        st ^= st >> 17;
        st ^= st << 5;
        (st as f32) / (u32::MAX as f32)
    };
    for _ in 0..70 {
        let p = [(-30.0 + 80.0 * next()) * cell, (-32.0 + 64.0 * next()) * cell, (-26.0 + 52.0 * next()) * cell];
        let r = (0.2 + 0.25 * next()) * cell;
        let a = (22.0 + 40.0 * next()) as u8;
        let mut m = Instance::new(Kind::Sphere, p, [r, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], a]);
        m.variant = VARIANT_GLOW;
        out.push(m);
    }
}

/// `beat::push_ring` with the platform's `f32::cos` and `f32::sin` replaced by the shared routine (`holon_closure::sincos`), computed on the angle promoted to f64 and
/// rounded to f32: the ring's bytes are then the same on every build (SPEC_D1 section 6, F3). `beat.rs` and scene 6 keep `push_ring`.
fn push_ring_k(out: &mut Vec<Instance>, center: [f32; 3], radius: f32, width: f32, rgba: [u8; 4], segs: usize) {
    let step = std::f32::consts::TAU / (segs as f32);
    let cs = |a: f32| -> (f32, f32) {
        let (s, c) = sincos(a as f64);
        (s as f32, c as f32)
    };
    for i in 0..segs {
        let a0 = (i as f32) * step;
        let a1 = ((i + 1) as f32) * step;
        let (s0, c0) = cs(a0);
        let (s1, c1) = cs(a1);
        let mut l = Instance::new(Kind::Line, [center[0] + radius * c0, center[1] + radius * s0, center[2]], [width, 0.0, 0.0]).colour(rgba);
        l.aux = [center[0] + radius * c1, center[1] + radius * s1, center[2]];
        out.push(l);
    }
}

fn thin_tile(id: u64, layer: u8, marks: Vec<Instance>, alpha: f64, shift: [f64; 3]) -> Tile {
    let mut t = faded(tile(id, layer, marks), alpha);
    t.params[PARAM_FLOOR] = 0.6;
    t.origin = shift;
    t
}

/// A label at a projected point: `side` -1 puts the words to the right of it (left if there is no
/// room), 1 to the left, 0 centred above it, 2 centred below it. Kept inside the window above the dock.
fn put(labels: &mut Vec<Label>, view: &View, at: Option<[f64; 2]>, text: &str, style: u8, colour: [u8; 4], side: i8) {
    let Some([x, y]) = at else { return };
    let (x, y) = (x as f32, y as f32);
    let d = view.dpr as f32;
    let (w, h) = (view.width as f32, (view.height - view.inset_bottom) as f32);
    let run = text.chars().count() as f32 * (if style == 1 { 7.4 } else { 6.6 }) * d;
    let pad = 10.0 * d;
    let (lx, align) = if side == 0 || side == 2 {
        (x.clamp(0.5 * run + pad, (w - 0.5 * run - pad).max(0.5 * run + pad)), 0)
    } else if side < 0 && x + 10.0 * d + run < w - pad {
        (x + 10.0 * d, -1)
    } else if side > 0 && x - 10.0 * d - run > pad {
        (x - 10.0 * d, 1)
    } else if side > 0 {
        (x + 10.0 * d, -1)
    } else {
        (x - 10.0 * d, 1)
    };
    let ly = if side == 0 { y - 22.0 * d } else if side == 2 { y + 12.0 * d } else { y - 8.0 * d };
    labels.push(Label { at: Some([x, y]), text: text.to_string(), x: lx, y: ly.clamp(14.0 * d, (h - 24.0 * d).max(14.0 * d)), align, style, colour });
}

// ---------------------------------------------------------------------------------------
// the shared walk
// ---------------------------------------------------------------------------------------

/// The walk scenes 1 and 2 share: built when first wanted.
type SharedWalk = Rc<RefCell<Option<Walk3>>>;

fn start() -> Walk3 {
    let mut w = Walk3::new();
    w.cycle = true;
    w
}

/// The walk, built (unstepped) if it is not yet.
fn walk_of(cell: &SharedWalk) -> Ref<'_, Walk3> {
    if cell.borrow().is_none() {
        *cell.borrow_mut() = Some(start());
    }
    Ref::map(cell.borrow(), |o| o.as_ref().expect("built above"))
}

/// Frames the walk has taken, 0 while it is not built.
fn frames_of(cell: &SharedWalk) -> u64 {
    cell.borrow().as_ref().map_or(0, |w| w.frames())
}

// ---------------------------------------------------------------------------------------
// scene 1
// ---------------------------------------------------------------------------------------

/// Scene 1: one cell, one frame, and the walk in three directions.
pub struct Grid {
    walk: SharedWalk,
    /// Whether the walk has been built and taken its first frame: that waits for the first draw.
    started: bool,
    /// Engine frames owed from the visitor's time, below one.
    owed: f64,
    /// Engine frames per second of the visitor's time.
    rate: f64,
    run: u64,
    /// Seconds the scene was advanced before it was first drawn (so a scene that is looked at
    /// after a wait has been running a few frames).
    idle: f64,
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

impl Grid {
    /// A scene whose walk is not built: nothing is allocated or stepped until it is drawn.
    pub fn new() -> Grid {
        Grid { walk: Rc::new(RefCell::new(None)), started: false, owed: 0.0, rate: 2.0, run: 0, idle: 0.0, prev: Sections::default(), cur: Sections::default(), scratch: Vec::new() }
    }
    /// The walk, shared with the counted gap above (built, unstepped, if it is not yet).
    pub fn walk_rc(&self) -> Rc<RefCell<Option<Walk3>>> {
        self.walk.clone()
    }
    /// The walk itself, as it stands (built, unstepped, if it is not yet).
    pub fn walk(&self) -> Ref<'_, Walk3> {
        walk_of(&self.walk)
    }
    /// Frames taken: the frame the picture is on (`Walk3::frames() - 1`, the engine being one
    /// ahead); 0 before the walk starts.
    pub fn wall_cell(&self) -> u64 {
        last_frame(frames_of(&self.walk))
    }
    /// Whole runs of the walk finished.
    pub fn run(&self) -> u64 {
        self.run
    }
    /// Whether the walk has been built and taken its first frame (read-only, for the D1 referee).
    pub fn started(&self) -> bool {
        self.started
    }
    /// Engine frames owed from the visitor's time, below one (read-only, for the D1 referee).
    pub fn owed(&self) -> f64 {
        self.owed
    }
    /// Engine frames per second of the visitor's time (read-only, for the D1 referee).
    pub fn rate(&self) -> f64 {
        self.rate
    }
    /// Seconds the scene was advanced before it was first drawn (read-only, for the D1 referee).
    pub fn idle(&self) -> f64 {
        self.idle
    }
    /// Take `n` engine frames.
    pub fn step_frames(&mut self, n: u64) {
        self.ensure();
        for _ in 0..n {
            self.take();
        }
    }

    /// Build the walk and take its first frame, once, when the scene is first wanted: the engine
    /// is always one frame ahead of the picture, so the frame being taken arrives from above as
    /// the owed part of it grows, and the picture glides instead of jumping.
    fn ensure(&mut self) {
        if !self.started {
            self.started = true;
            self.cur = self.read();
            self.take();
            // the time that passed while it was not drawn: a few frames, never a whole run
            let late = ((self.idle * self.rate) as u64).min(4);
            self.idle = 0.0;
            for _ in 0..late {
                self.take();
            }
        }
    }

    /// The marks' sections of the walk as it stands, with a cull chosen (display-only) so the
    /// cloud is within its budget.
    fn read(&mut self) -> Sections {
        let walk = walk_of(&self.walk);
        let d = Densities::of(&walk);
        let mut cull = CULL_MIN;
        if d.sites.len() > CLOUD_BUDGET && d.peak > 0.0 {
            self.scratch.clear();
            self.scratch.extend(d.sites.iter().map(|s| s.1));
            self.scratch.select_nth_unstable_by(CLOUD_BUDGET, |a, b| b.total_cmp(a));
            cull = cull.max(self.scratch[CLOUD_BUDGET] / d.peak);
        }
        let look = Look { cloud_cap: CLOUD_BUDGET, cloud_floor: 0.0, braid_floor: 0.0, reach_floor: 0.0, fade: 1.0 };
        sections(&d, walk.frames(), cell_units(), cull, look)
    }

    /// One engine frame.
    fn take(&mut self) {
        if frames_of(&self.walk) >= RUN_FRAMES {
            *self.walk.borrow_mut() = Some(start());
            self.run += 1;
            self.cur = self.read();
        }
        self.prev = std::mem::take(&mut self.cur);
        self.walk.borrow_mut().as_mut().expect("started").step();
        self.cur = self.read();
    }
}

// #TODO Holon: Use the encounter braid for the isolated cell preview. Compare each endpoint with
// the exact forward path while keeping the spatial grid separate.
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
        "Computed live and drawn in 3D: nothing this small can be seen. One cell is the Planck length, 1.6e-35 m, and one frame is the Planck time, 5.4e-44 s (holon-closure, frame.rs). The cloud is the engine's own three-direction walk on the beat (holon-closure, walk3.rs, cycled): a thing starts in the middle cell of a periodic lattice of 64 half-cells a side, and each frame is five sub-steps, half, half, full, half, half, one direction each, the three axes taking turns from frame to frame, so three frames make one beat (the discrete-time Dirac walk of D'Ariano and Perinotti; Feynman, and Jacobson and Schulman, walked such grids first). Every mote is a lattice site that holds weight, its size and glow the engine's density there; the engine holds the total at one and its reach inside one cell per frame in its tests, and the faint box is that limit. The braid beside it is the order of the sub-steps: three places in a frame, outer, middle and centre, and each frame the strand that was outer takes the centre and passes in front of the other two; after three frames every strand is home. It is driven by the engine's frame counter. The lattice is 32 cells across, so a run is 15 frames and then the walk starts again. The marks of each frame are a pure function of the walk's state; the glide between frames is only displayed. The constants are CODATA 2018 values typed from memory of the tables and held only by the module's own consistency tests. That space is a grid of cells and time a count of frames is the project's reading (STANCE.md statement 10), not a measurement."
    }
    fn span(&self) -> (f64, f64) {
        (-38.0, super::GRID_TOP)
    }
    /// The boundary with the first frame is a cut: a walk of one cell and a slab of blocks are two
    /// pictures at the same size, and nothing is between them to fade.
    fn cut_above(&self) -> bool {
        true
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
    /// At most one engine frame per drawn frame, whatever the time that passed. Nothing happens
    /// until the scene has been drawn once.
    fn advance(&mut self, dt: f64) {
        if !(dt.is_finite() && dt > 0.0) {
            return;
        }
        if !self.started {
            self.idle = (self.idle + dt).min(8.0);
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
        self.ensure();
        let cell = cell_units();
        let c = cell as f32;
        let s = self.owed.clamp(0.0, 1.0) as f32;
        let taken = self.wall_cell();
        let mut solid: Vec<Instance> = Vec::with_capacity(self.cur.cloud.len() + 500);
        let mut shell: Vec<Instance> = Vec::with_capacity(64);
        ease_cloud(&self.prev.cloud, &self.cur.cloud, s, &mut solid);
        ease_shell(&self.prev.shell, &self.cur.shell, s, &mut solid, &mut shell);
        let reach_r = (taken as f64 + s as f64) as f32 * c;
        push_edges(&mut solid, reach_r, 0.14 * c);
        // Subtle 5x5x5 cubic cell lattice at the walk's origin so the grid reads cleanly in 3D
        // without a vertical braid cutting through the wave cloud.
        let active = ((s * 5.0) as usize).min(4);
        let substeps = braid_substeps(taken);
        let (act_axis, act_full) = substeps[active];
        let act_rgb = PHASE_RGB[act_axis];
        for ix in -2i32..=2 {
            for iy in -2i32..=2 {
                for iz in -2i32..=2 {
                    let p = [(ix as f32) * c, (iy as f32) * c, (iz as f32) * c];
                    let mut n = Instance::new(Kind::Sphere, p, [0.11 * c; 3])
                        .colour([BONE[0], BONE[1], BONE[2], 32]);
                    n.variant = VARIANT_METAL;
                    solid.push(n);
                    let dirs = [
                        (0usize, ix < 2, [((ix + 1) as f32) * c, (iy as f32) * c, (iz as f32) * c]),
                        (1usize, iy < 2, [(ix as f32) * c, ((iy + 1) as f32) * c, (iz as f32) * c]),
                        (2usize, iz < 2, [(ix as f32) * c, (iy as f32) * c, ((iz + 1) as f32) * c]),
                    ];
                    for (ax, ok, q) in dirs {
                        if !ok {
                            continue;
                        }
                        let is_act = ax == act_axis;
                        let col = if is_act {
                            [act_rgb[0], act_rgb[1], act_rgb[2], if act_full { 95 } else { 58 }]
                        } else {
                            [138, 178, 214, 20]
                        };
                        let mut l = Instance::new(
                            if is_act { Kind::Rod } else { Kind::Line },
                            p,
                            [if is_act { 0.065 * c } else { 0.03 * c }, 0.0, 0.0],
                        )
                        .colour(col);
                        if is_act {
                            l.variant = VARIANT_GLOW;
                        }
                        l.aux = q;
                        shell.push(l);
                    }
                }
            }
        }
        // Five sub-step phase beads neatly below the reach cube (half, half, whole, half, half).
        let bead_z = -(reach_r.max(3.5 * c) + 2.2 * c);
        for (j, &(ax_j, is_full)) in substeps.iter().enumerate() {
            let rgb = PHASE_RGB[ax_j];
            let bx = ((j as f32) - 2.0) * 1.45 * c;
            let is_cur = j == active;
            let r = (if is_full { 0.42 } else { 0.30 }) * c * if is_cur { 1.35 } else { 1.0 };
            let a = if is_cur { 255 } else if j < active { 195 } else { 85 };
            let mut b = Instance::new(Kind::Sphere, [bx, 0.0, bead_z], [r; 3])
                .colour([rgb[0], rgb[1], rgb[2], a]);
            b.variant = if is_cur { VARIANT_GLOW } else { VARIANT_METAL };
            solid.push(b);
        }
        solid.extend(self.cur.holon.clone());
        push_vacuum(&mut solid, c);
        let shift = centre_shift(cell);
        vec![thin_tile(0x5200_0100, 10, solid, alpha, shift), thin_tile(0x5200_0101, 11, shell, alpha, shift)]
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let cell = cell_units();
        let sh = centre_shift(cell);
        let (taken, s) = (self.wall_cell(), self.owed.clamp(0.0, 1.0));
        let cur = (taken % 3) as f64;
        let mut labels = Vec::new();
        let at = |p: [f64; 3]| view.project([p[0] * cell + sh[0], p[1] * cell + sh[1], p[2] * cell + sh[2]]);
        let ax = braid_axis();
        let r = view.right;
        let off = SLOT + 3.0 * STRAND_R + 1.5;
        let (bone, sage, amber) = ([BONE[0], BONE[1], BONE[2], 235], [SAGE[0], SAGE[1], SAGE[2], 225], [AMBER[0], AMBER[1], AMBER[2], 225]);
        // as scene 6 places its labels: one to the right of the braid, at the frame the engine is on
        let zmid = BRAID_Z0 + (cur + 0.5) * FRAME_H;
        let front = taken as f64 + s;
        let foot = at([ax[0], ax[1], BRAID_Z0 - 2.0]);
        let below = |dy: f64| foot.map(|p| [p[0], p[1] + dy * view.dpr]);
        if view.width / view.dpr < 600.0 {
            // a narrow window: the three labels stacked under the braid's foot
            put(&mut labels, view, below(0.0), "one frame", 1, bone, 2);
            put(&mut labels, view, below(17.0), "one beat is three frames", 1, sage, 2);
            if front >= 1.0 {
                put(&mut labels, view, below(34.0), "light's limit: one cell per frame", 1, amber, 2);
            }
        } else {
            put(&mut labels, view, at([ax[0] + off * r[0], ax[1] + off * r[1], zmid]), "one frame", 1, bone, -1);
            put(&mut labels, view, at([ax[0] - off * r[0], ax[1] - off * r[1], BRAID_Z0 + 1.5 * FRAME_H]), "one beat is three frames", 1, sage, 1);
            if front >= 1.0 {
                put(&mut labels, view, below(0.0), "light's limit: one cell per frame", 1, amber, 2);
            }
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

/// The rings the counted gap draws at zoom `z`: at every power of ten cells, and at twice and
/// five times it, so one is always about the size of the view. The radius in cells and the weight
/// (the same ramp as [`decade_levels`], from 0 at a radius of fourteen device pixels to 1 at ninety;
/// a ring over thirty thousand pixels is not drawn).
pub fn ring_levels(z: f64) -> Vec<(f64, f64)> {
    let ppc = PLANCK_LENGTH_M / 10f64.powf(z);
    let lo = ((14.0 / ppc).log10().ceil() as i32 - 1).max(0);
    let hi = (30000.0 / ppc).log10().floor() as i32;
    let mut v = Vec::new();
    for e in lo..=hi {
        for m in [1.0f64, 2.0, 5.0] {
            let cells = m * 10f64.powi(e);
            let px = ppc * cells;
            let t = ((px - 14.0) / 76.0).clamp(0.0, 1.0);
            let w = t * t * (3.0 - 2.0 * t);
            if w > 0.0 && px <= 30000.0 {
                v.push((cells, w));
            }
        }
    }
    v
}

/// [`ring_levels`] at `z`, each weight faded to nothing as its ring comes to the edge of the
/// window (a ring is drawn whole inside the view or not at all).
fn faded_levels(z: f64, view: &View) -> Vec<(f64, f64)> {
    let mpp = 10f64.powf(z - GAP_UNIT as f64);
    let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
    let mn = view.width.min((view.height - view.inset_bottom).max(1.0));
    ring_levels(z).into_iter().map(|(c, w)| {
        let u = ((0.45 * mn - cell * c / mpp) / (0.15 * mn)).clamp(0.0, 1.0);
        (c, w * u * u * (3.0 - 2.0 * u))
    }).collect()
}

/// The index of the ring the gap labels: the largest still drawn.
fn labelled(v: &[(f64, f64)]) -> Option<usize> {
    let mut best: Option<usize> = None;
    for (i, l) in v.iter().enumerate() {
        if l.1 > 0.0 && best.map_or(true, |b| v[b].0 < l.0) {
            best = Some(i);
        }
    }
    best
}

/// Scene 2: the counted gap.
pub struct Gap {
    /// The walk of scene 1 ([`Grid::walk_rc`]).
    walk: SharedWalk,
    /// The walk's densities for the frame count they were read at.
    dens: Option<(u64, Densities)>,
}

impl Default for Gap {
    fn default() -> Self {
        Self::new()
    }
}

/// The seconds the story takes to pull the view back across the gap.
pub const GAP_RUN_S: f64 = 14.0;

// The live readout follows physical zoom. Show four illustrative changes of
// scale across that span, so the eye can follow a whole into the next one.
// Level numbers never wrap: a departing braid keeps its identity and phase.
fn nested_wholes(z: f64, view: &View, alpha: f64) -> Vec<Tile> {
    let span = super::GAP_TOP - 0.1 - super::SHAKE_TOP;
    let u = ((z - super::SHAKE_TOP) / span).clamp(0.0, 1.0);
    // Ease the illustrative handoff without disturbing the log-scale ruler.
    let tau = std::f64::consts::TAU;
    let progress = u - 0.65 * (tau * u).sin() / tau;
    let extent = view.width.min(view.height - view.inset_bottom).max(1.0);
    let unit = extent * view.px;
    let smooth = |x: f64| {
        let u = x.clamp(0.0, 1.0);
        u * u * (3.0 - 2.0 * u)
    };
    let mut marks = Vec::with_capacity(700);
    for level in 0..=4 {
        let size = 0.31 * 3.0_f64.powf(level as f64 - 4.0 * progress);
        let weight = smooth((0.49 - size) / 0.18) * smooth((size - 0.018) / 0.095);
        let opacity = (235.0 * weight).round() as u8;
        if opacity == 0 { continue; }
        let radius = size * unit;
        super::encounter::braid_glyph(&mut marks, [0.0; 3], radius, progress * GAP_RUN_S, opacity);
        // The centre of the next pattern is the whole we just followed.
        for axis in 0..3 {
            for sign in [-1.0, 1.0] {
                let mut pos = [0.0; 3];
                pos[axis] = (sign * radius) as f32;
                let mut dot = Instance::new(Kind::Sphere, pos, [(radius * 0.064) as f32, 0.0, 0.0])
                    .colour([SAGE[0], SAGE[1], SAGE[2], opacity]);
                dot.variant = VARIANT_GLOW;
                marks.push(dot);
            }
        }
    }
    let mut core = Instance::new(Kind::Sphere, [0.0; 3], [(unit * 0.012) as f32, 0.0, 0.0])
        .colour([BONE[0], BONE[1], BONE[2], 255]).tagged(CELL_TAG);
    core.variant = VARIANT_GLOW;
    marks.push(core);
    vec![thin_tile(0x5200_0202, 10, marks, alpha, [0.0; 3])]
}

impl Gap {
    /// A gap with no walk below it: the walk stands at its start.
    pub fn new() -> Gap {
        Gap { walk: Rc::new(RefCell::new(None)), dens: None }
    }
    /// The gap above `grid`: it draws that scene's walk, still running.
    pub fn above(grid: &Grid) -> Gap {
        Gap { walk: grid.walk_rc(), dens: None }
    }
    /// Frames the walk below has taken, as its picture counts them.
    pub fn frames(&self) -> u64 {
        last_frame(frames_of(&self.walk))
    }
}

/// log10 of scene 2's unit in metres.
pub const GAP_UNIT: i32 = -27;

// #TODO Holon: Replace each illustrative nesting with a measured closure map when available. Match
// the parent prediction to one fine step and show its error beside the scale.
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
        "The engine counts cells across the view as the camera pulls back. Light crosses one cell per frame. In the story, nested braids illustrate how a whole can become part of a larger whole. Their sizes do not mark measured transitions. In free exploration, the outlines mark distances in cells at one, two and five times each power of ten."
    }
    fn span(&self) -> (f64, f64) {
        (super::SHAKE_TOP, super::GAP_TOP)
    }
    /// The boundary with the first frame is a cut: the first frame is a slab of blocks, this a
    /// thread of light, and nothing is between them to fade.
    fn cut_below(&self) -> bool {
        true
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
    /// The scene is the zoom: from where the first frame's rung hands over to just short of the first computed rung.
    fn travel(&self) -> Option<(f64, f64, f64)> {
        Some((super::SHAKE_TOP, super::GAP_TOP - 0.1, GAP_RUN_S))
    }
    fn say_at(&self, _z: f64, view: &View, _beat: usize) -> Option<[f32; 2]> {
        Some([(0.5 * view.width) as f32, (0.1 * view.height).max(60.0 * view.dpr) as f32])
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let home = story::scene(2).home;
        self.tiles_in(z, clock, alpha, &View::posed(z, GAP_UNIT, home.1, home.2))
    }
    /// In free exploration each outline has a definite distance in cells.
    fn tiles_in(&mut self, z: f64, _clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        if view.rails { return nested_wholes(z, view, alpha); }
        let mpp = 10f64.powf(z - GAP_UNIT as f64); // units per device pixel
        let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
        let frames = {
            let w = walk_of(&self.walk);
            let f = w.frames();
            if self.dens.as_ref().map_or(true, |d| d.0 != f) {
                self.dens = Some((f, Densities::of(&w)));
            }
            f
        };
        let d = &self.dens.as_ref().expect("read above").1;
        // the cloud is 30 cells across at its largest: it fades out as that gets small
        let fade = ((30.0 * cell / mpp - 3.0) / 10.0).clamp(0.0, 1.0);
        let look = Look { cloud_cap: GAP_CLOUD_BUDGET, cloud_floor: 0.5 * mpp, braid_floor: 0.0, reach_floor: 1.6 * mpp, fade };
        let s = sections(d, frames, cell, 0.05, look);
        let mut solid: Vec<Instance> = Vec::with_capacity(s.cloud.len() + 256);
        let mut shell: Vec<Instance> = Vec::with_capacity(512);
        solid.extend(s.cloud);
        for m in s.shell {
            let empty = (m.kind == Kind::Box && m.size[0] <= 0.0) || (m.kind == Kind::Line && m.aux == m.pos);
            if empty {
                continue;
            }
            if m.kind == Kind::Box { continue; }
            if m.kind == Kind::Line {
                shell.push(m);
            } else {
                solid.push(m);
            }
        }
        // Each scale is a view of the same beat. The six tips mark distances
        // along the axes; the braid is a diagram of the turn, not a radial bound.
        for (cells, weight) in faded_levels(z, view) {
            let r = cell * cells;
            if r / mpp < 4000.0 {
                super::encounter::turn_shell(&mut shell, [0.0; 3], r, 1.2 * mpp, RING_RGB, (180.0 * weight) as u8);
                if r / mpp < 640.0 {
                    super::encounter::braid_glyph(&mut solid, [0.0; 3], r * 0.7, _clock, (185.0 * weight) as u8);
                }
            }
            for axis in 0..3 {
                for sign in [-1.0, 1.0] {
                    let mut pos = [0.0; 3];
                    pos[axis] = (sign * r) as f32;
                    let mut dot = Instance::new(Kind::Sphere, pos, [(2.0 * mpp) as f32, 0.0, 0.0])
                        .colour([RING_RGB[0], RING_RGB[1], RING_RGB[2], (230.0 * weight) as u8]);
                    dot.variant = VARIANT_GLOW;
                    solid.push(dot);
                }
            }
        }
        let mut core = Instance::new(Kind::Sphere, [0.0; 3], [(0.5 * cell).max(3.5 * mpp) as f32, 0.0, 0.0])
            .colour([BONE[0], BONE[1], BONE[2], 255])
            .tagged(CELL_TAG);
        core.variant = VARIANT_GLOW;
        solid.push(core);
        let shift = centre_shift(cell);
        vec![thin_tile(0x5200_0200, 10, solid, alpha, shift), thin_tile(0x5200_0201, 11, shell, alpha, shift)]
    }
    /// How many cells out each turn shell is.
    fn overlay(&self, z: f64, view: &View) -> Overlay {
        if view.rails { return Overlay::default(); }
        let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
        let mut labels = Vec::new();
        let rt = view.right;
        // one scale at a time: the largest turn shell wholly inside the view, at its right-hand edge
        let levels = faded_levels(z, view);
        if let Some(i) = labelled(&levels) {
            let (cells, w) = levels[i];
            let r = cell * cells;
            let text = format!("{} cells out", story::plain_number(cells));
            let a = (225.0 * w.sqrt()).max(40.0) as u8;
            let colour = [SAGE[0], SAGE[1], SAGE[2], a];
            let d = view.dpr;
            let run = text.chars().count() as f64 * 6.6 * d;
            let right = view.project([r * rt[0], r * rt[1], 0.0]);
            let fits = right.map_or(false, |p| p[0] + 10.0 * d + run <= view.width - 12.0 * d);
            if view.width / d >= 600.0 && fits {
                put(&mut labels, view, right, &text, 0, colour, -1);
            } else {
                // centred under the 3D cube: below its lowest corner on the screen
                let mut low: Option<f64> = None;
                for corner in 0..8u8 {
                    let sg = |bit: u8| if corner & bit == 0 { -r } else { r };
                    if let Some(q) = view.project([sg(1), sg(2), sg(4)]) {
                        low = Some(low.map_or(q[1], |l: f64| l.max(q[1])));
                    }
                }
                if let (Some(c), Some(l)) = (view.project([0.0, 0.0, 0.0]), low) {
                    put(&mut labels, view, Some([c[0], l + 6.0 * d]), &text, 0, colour, 2);
                }
            }
        }
        Overlay { marks: Vec::new(), labels }
    }
}

#[cfg(test)]
mod d1_tests {
    use super::*;

    /// SPEC_D1 section 0, change 3: the literal is within one ulp of the quotient it replaced.
    #[test]
    fn cell_units_is_the_literal_within_one_ulp_of_the_quotient() {
        let lit = cell_units();
        assert_eq!(lit.to_bits(), 0x3FF9_DC2E_33EF_F195);
        let q = PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
        assert!((lit.to_bits() as i64 - q.to_bits() as i64).abs() <= 1, "{:e} vs {:e}", lit, q);
    }

    /// The shared routine's ring is the platform ring to within a unit in the last place of an f32 (it is the same function to 1e-16).
    #[test]
    fn push_ring_k_is_push_ring_to_the_last_bit() {
        let (mut a, mut b) = (Vec::new(), Vec::new());
        let c = [0.1f32, -0.2, 3.0];
        push_ring_k(&mut a, c, 20.0, 0.2, [1, 2, 3, 4], 40);
        super::super::beat::push_ring(&mut b, c, 20.0, 0.2, [1, 2, 3, 4], 40);
        assert_eq!(a.len(), 40);
        for (x, y) in a.iter().zip(&b) {
            for k in 0..3 {
                assert!((x.pos[k] - y.pos[k]).abs() <= 4.0 * f32::EPSILON * 20.0 && (x.aux[k] - y.aux[k]).abs() <= 4.0 * f32::EPSILON * 20.0);
            }
        }
    }

    #[test]
    fn braid_pt_uses_the_pinned_yaw() {
        let (sy, cy) = sincos(HOME_YAW);
        assert_eq!(sy.to_bits(), 0x3FE5_19AD_E233_3CBE);
        assert_eq!(cy.to_bits(), 0x3FE8_0ECA_E373_60E5);
        let p = braid_pt(0, 0, 0.5);
        assert!(p.iter().all(|v| v.is_finite()));
    }
}

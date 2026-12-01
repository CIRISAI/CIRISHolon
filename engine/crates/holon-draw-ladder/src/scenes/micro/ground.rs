//! The ground underfoot: a paving edge, a kerb, soil and grass, at true size, as far as the view shows.
//!
//! The paving and the lawn have no edge: each is a lattice of 40 cm squares (a slab; a square of
//! turf) that is drawn over all of the view ([`crate::view`]). Where a square is too fine for a
//! pixel the squares are GATHERED, four by four, into the square of the next level, drawn in the
//! mean shade of what it holds times a shade of its own; and so on up, level after level. A slab
//! is a slab at every zoom, and at every zoom there is a square a few pixels to a few tens of
//! pixels across under every part of the view.
use super::*;
use crate::view::{cell_hash, cells, levels, View};
use holon_draw::ladder::Status;

/// Centimetres.
pub const UNIT: i32 = -2;
/// A paving slab's side and the joint between two, in cm.
pub const SLAB_PITCH: f32 = 40.0;
pub const JOINT: f32 = 0.8;
/// Squares a side that gather into one square of the next level, and the coarsest level: 40 cm
/// times 4 to the 13th is 27,000 km, wider than any view the rung has.
pub const GATHER: f64 = 4.0;
pub const TOP_LEVEL: u32 = 13;
/// The paving ends this far (cm) from the point the zoom goes into; the lawn begins this far.
const EDGE: f32 = 14.0;
const LAWN_FROM: f32 = EDGE + 28.0;
/// The mean shade of paving against one slab's: the slabs' own shades (0.93 to 1.05) and 4% of dark joint.
const PAVING_MEAN: f32 = 0.97;
const JOINT_DARK: [u8; 4] = [72, 70, 66, 255];
const LAWN: [u8; 4] = [62, 96, 46, 255];
const SOIL: [u8; 4] = [78, 60, 42, 255];
const SEED_PAVING: u64 = 0x7061_7669_6e67;
const SEED_LAWN: u64 = 0x6c61_776e;
const SEED_KERB: u64 = 0x6b65_7262;
/// The most squares of paving, and of lawn, drawn in one frame.
const BUDGET: usize = 20_000;

pub struct Ground {
    /// Grit on the slab, and the drop.
    fine: Tile,
    /// The last frame's zoom, view and tiles: the ground does not move, so a view that has not
    /// moved is handed the same tiles again.
    last: Option<(f64, View, Vec<Tile>)>,
}

/// The paving's top, cm: the drop stands on it and the drop's top is the origin.
fn paving_top() -> f32 {
    -(DROP_APEX_M * 100.0) as f32
}

/// A square's shade: its own level's (between `own`'s two), times that of every coarser square
/// it lies in (between `coarser`'s two). The same square has the same shade at every zoom.
fn tone(seed: u64, level: u32, i: i64, j: i64, own: (f32, f32), coarser: (f32, f32)) -> f32 {
    let mut k = own.0 + (own.1 - own.0) * cell_hash(seed, level, i, j) as f32;
    let (mut i, mut j) = (i, j);
    for m in level + 1..=TOP_LEVEL {
        i = i.div_euclid(GATHER as i64);
        j = j.div_euclid(GATHER as i64);
        k *= coarser.0 + (coarser.1 - coarser.0) * cell_hash(seed, m, i, j) as f32;
    }
    k
}

/// One blade of grass rooted at (x, y): two lines, 4 to 10 cm tall, leaning.
fn blade(out: &mut Vec<Instance>, r: &mut Rng, x: f32, y: f32, z0: f32, fade: f64) {
    let h = r.range(4.0, 10.0);
    let lean = [r.s() * 0.35 * h, r.s() * 0.35 * h];
    let base = [x, y, z0 - 1.2];
    let mid = [x + 0.35 * lean[0], y + 0.35 * lean[1], z0 - 1.2 + 0.6 * h];
    let tip = [x + lean[0], y + lean[1], z0 - 1.2 + h];
    let c = alpha(shade([74, 128, 52, 255], r.range(0.75, 1.3)), fade);
    out.push(line(base, mid, 0.36, shade(c, 0.85)));
    out.push(line(mid, tip, 0.2, c));
}

impl Ground {
    pub fn new() -> Ground {
        let z0 = paving_top();
        // grit on the slab, and the drop
        let mut fine = Vec::new();
        for g in grit() {
            let c = if g[3] < 0.5 { shade(SLAB, 0.55 + g[3] as f32 * 0.6) } else { shade(SLAB, 0.7 + g[3] as f32 * 0.55) };
            fine.push(disc([(g[0] * 100.0) as f32, (g[1] * 100.0) as f32, z0 + 0.002], (g[2] * 100.0) as f32, c));
        }
        let rd = (DROP_RADIUS_M * 100.0) as f32;
        fine.push(sphere([0.0, 0.0, -rd], rd, WATER));
        Ground { fine: tile(3, 2, fine), last: None }
    }
}

impl Default for Ground {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Ground {
    fn name(&self) -> &'static str {
        "the ground underfoot"
    }
    fn unit(&self) -> i32 {
        UNIT
    }
    fn status(&self) -> Status {
        Status::Illustration
    }
    fn phase(&self) -> crate::CoordinationPhase {
        crate::CoordinationPhase::PhaseII
    }
    fn source(&self) -> &'static str {
        "A picture at true size, of no particular place: 40 cm paving slabs with 8 mm joints, a 10 cm kerb, soil crumbs of 1 to 7 mm, grass blades 4 to 10 cm tall, grit, and a dew drop 2 mm across on the slab. The paving and the lawn go on as far as the view shows: where a 40 cm square is too fine for a pixel the squares are gathered four by four into larger ones, each drawn in the mean shade of what it holds. Every position and shade is drawn from a seed; nothing is measured or computed."
    }
    fn span(&self) -> (f64, f64) {
        (-2.0 - VIEW_DECADES, 2.0 - VIEW_DECADES)
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        self.tiles_in(z, clock, alpha, &View::standard(z, UNIT))
    }
    fn tiles_in(&mut self, z: f64, _clock: f64, _alpha: f64, view: &View) -> Vec<Tile> {
        if let Some((_, _, tiles)) = self.last.as_ref().filter(|l| l.0 == z && l.1 == *view) {
            return tiles.clone();
        }
        let out = self.build(z, view);
        self.last = Some((z, *view, out.clone()));
        out
    }
}

impl Ground {
    /// The ground as `view` sees it at `z`.
    fn build(&self, z: f64, view: &View) -> Vec<Tile> {
        let zv = z + VIEW_DECADES; // the view's height, as the rest of this function has it
        let z0 = paving_top();
        let px = view.px;
        // each surface's sheet reaches fifteen thousand pixels from the paving's edge, past what any window shows of it
        let far = (1.5e4 * px).max(1.0e5) as f32;
        let mut ground: Vec<Instance> = Vec::new();

        // THE PAVING, x below EDGE. The finest level drawn has its top at the paving's own height;
        // each coarser one lies under it, a step lower (over half a pixel, so the depth buffer
        // tells them apart, and below the dark that shows in the joints).
        let step = (0.6 * px).max(1.5);
        let (paving, _) = levels(view, z0 as f64, [EDGE as f64, -15.0], SLAB_PITCH as f64, GATHER, TOP_LEVEL, view.eye_px(5.0), 24.0, BUDGET, &|_, i, _| i < 0);
        for (rank, l) in paving.iter().enumerate() {
            let top = z0 - (rank as f64 * step) as f32;
            let a = l.a as f32;
            for c in &l.cells {
                let at = [c.x as f32, c.y as f32];
                if l.level == 0 {
                    // the slab the drop stands on is the drop rung's slab, in its exact shade
                    let k = if c.i == -1 && c.j == 0 { 1.0 } else { tone(SEED_PAVING, 0, c.i, c.j, (0.93, 1.05), (0.975, 1.025)) };
                    ground.push(block([at[0], at[1], top - 4.0], [SLAB_PITCH - JOINT, SLAB_PITCH - JOINT, 4.0], shade(SLAB, k)));
                    // the joint, once it is a third of a pixel wide: the dark under the slab's edges
                    if JOINT as f64 * c.short / SLAB_PITCH as f64 >= 0.3 {
                        ground.push(quad([at[0], at[1], top - 1.0], SLAB_PITCH, SLAB_PITCH, JOINT_DARK));
                    }
                } else {
                    let k = PAVING_MEAN * tone(SEED_PAVING, l.level, c.i, c.j, (0.96, 1.04), (0.975, 1.025));
                    ground.push(block([at[0], at[1], top - 4.0], [a, a, 4.0], shade(SLAB, k)));
                }
            }
        }
        let under = z0 - (paving.len() as f64 * step) as f32;
        ground.push(block([EDGE - 0.5 * far, 0.0, under - 4.0], [far, 2.0 * far, 4.0], shade(SLAB, PAVING_MEAN)));

        // THE KERB: one long stone, and a metre at a time where a metre shows
        ground.push(block([EDGE + 5.0, 0.0, z0 - 12.0], [10.0, 2.0 * far, 13.8], [168, 164, 156, 255]));
        if let Some(stones) = cells(view, z0 as f64, [EDGE as f64, 0.0], 100.0, view.eye_px(8.0), 24.0, 2_000, &|i, _| i == 0) {
            for c in &stones.cells {
                ground.push(block([EDGE + 5.0, c.y as f32, z0 - 12.0], [10.0, 99.2, 14.0], shade([178, 174, 166, 255], 0.95 + 0.08 * cell_hash(SEED_KERB, 0, 0, c.j) as f32)));
            }
        }

        // THE SOIL, a strip, and THE LAWN beyond it: turf in the same squares, gathered the same way
        ground.push(quad([EDGE + 19.0, 0.0, z0 - 1.6], 18.0, 2.0 * far, SOIL));
        let lstep = (0.6 * px).max(0.05);
        let (lawn, _) = levels(view, (z0 - 0.8) as f64, [LAWN_FROM as f64, -15.0], SLAB_PITCH as f64, GATHER, TOP_LEVEL, view.eye_px(5.0), 24.0, BUDGET, &|_, i, _| i >= 0);
        for (rank, l) in lawn.iter().enumerate() {
            let at_z = z0 - 0.8 - (rank as f64 * lstep) as f32;
            let a = l.a as f32;
            for c in &l.cells {
                ground.push(quad([c.x as f32, c.y as f32, at_z], a, a, shade(LAWN, tone(SEED_LAWN, l.level, c.i, c.j, (0.92, 1.08), (0.97, 1.03)))));
            }
        }
        let lawn_under = z0 - 0.8 - (lawn.len() as f64 * lstep) as f32;
        ground.push(quad([LAWN_FROM + 0.5 * far, 0.0, lawn_under], far, 2.0 * far, LAWN));
        let mut out = vec![tile(1, 0, ground)];

        // SOIL CRUMBS AND GRASS BLADES. A blade is a third of a centimetre wide and a crumb seven
        // millimetres at most: they are built in the 40 cm squares that are some 80 of the eye's
        // pixels across, and fade in over the half beyond that.
        let near = ramp(zv, 1.5, 1.2);
        if near > 0.0 {
            let min = view.eye_px(80.0);
            let mut small: Vec<Instance> = Vec::new();
            if let Some(turf) = cells(view, (z0 - 0.8) as f64, [LAWN_FROM as f64, -15.0], SLAB_PITCH as f64, min, 24.0, 400, &|i, _| i >= 0) {
                for c in &turf.cells {
                    let mut r = Rng::new(mix(0x626c_6164_6573 ^ mix(c.i as u64) ^ (c.j as u64).rotate_left(21)));
                    let fade = ramp(c.short, min, 1.5 * min);
                    for _ in 0..30 {
                        let (x, y) = (c.x as f32 + r.range(-20.0, 20.0), c.y as f32 + r.range(-20.0, 20.0));
                        blade(&mut small, &mut r, x, y, z0, fade);
                    }
                }
            }
            // the strip of soil: crumbs, and grass thin among them
            if let Some(strip) = cells(view, (z0 - 1.6) as f64, [(EDGE + 10.0) as f64, -15.0], SLAB_PITCH as f64, min, 24.0, 200, &|i, _| i == 0) {
                for c in &strip.cells {
                    let mut r = Rng::new(mix(0x6372_756d_6273 ^ (c.j as u64).rotate_left(17)));
                    let fade = ramp(c.short, min, 1.5 * min);
                    for _ in 0..23 {
                        let s = r.range(0.12, 0.7);
                        let k = r.range(0.75, 1.25);
                        small.push(sphere([EDGE + 10.0 + r.range(0.5, 19.0), c.y as f32 + r.range(-20.0, 20.0), z0 - 1.6 + 0.5 * s], s, alpha(shade([92, 70, 48, 255], k), fade)));
                    }
                    for _ in 0..8 {
                        let (x, y) = (EDGE + r.range(14.0, 30.0), c.y as f32 + r.range(-20.0, 20.0));
                        blade(&mut small, &mut r, x, y, z0, fade);
                    }
                }
            }
            if !small.is_empty() {
                out.push(faded(tile(2, 1, small), near));
            }
        }
        // grit under a metre
        let fine = ramp(zv, 0.3, 0.0);
        if fine > 0.0 {
            out.push(faded(self.fine.clone(), fine));
        }
        out
    }
}

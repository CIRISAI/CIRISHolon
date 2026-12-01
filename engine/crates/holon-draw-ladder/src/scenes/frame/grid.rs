//! Scene 1, one cell and one frame, and scene 3, the counted gap.
//!
//! # Scene 1
//!
//! Space runs across, frames run up, and the frames already taken stack below the present one
//! (the Record: appended, never edited). A thing sits in cell zero and the engine's own walk
//! ([`super::walk::Walk`]) runs on the grid: in each frame the thing travels one cell, right or
//! left, and is then read by the coin, so its amplitude spreads through the light cone, never
//! one cell past it, and the interference builds. Every cell of every row is drawn at the density
//! the walk computed there, amber for the share that is moving right and green for the share
//! moving left; the straight edges of the cone are light at one cell per frame. The frames go
//! by smoothly: the lattice, the record and the starting cell are moved by the owed part of the
//! next frame, so they glide one row down between engine frames instead of jumping. Every tenth
//! column and every tenth row, counted in the world's own numbering (frame zero, cell zero), is a
//! stronger line. At zoom `z` a cell is `frame::cells(10^z)^-1` device pixels wide
//! ([`Grid::tiles`] draws it at exactly that width; a test holds it).
//!
//! # Scene 3
//!
//! The same walk, counted in powers of ten of frames: each row is the walk's density over the
//! fraction of the way to the edge of the cone, at the frame count the row stands for, and the
//! rows climb as the count does. Nothing is computed between one cell and the first computed
//! rung but this walk and the count (`frame::cells`, `frame::frames`).
//!
//! # The look
//!
//! A DIAGRAM of a computed walk: flat marks in their exact colour, a glow made of two lines.
//! Nothing this small can be seen, and the sentence says so.
use super::walk::{CountedWalk, Walk, BINS, COIN_A, HALF_WIDTH};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::view::View;
use crate::{CoordinationPhase, Scene};
use holon_closure::frame::PLANCK_LENGTH_M;
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// log10 of scene 1's unit in metres: `1e-35 m`, so one cell is `1.616` units.
pub const GRID_UNIT: i32 = -35;
/// The tag of the cell numbered zero in the present row: where the wall started.
pub const CELL_TAG: u32 = 0x5200_0001;
/// The tag of the wall.
pub const WALL_TAG: u32 = 0x5200_0002;
/// The tag of the wall's world line (the bright one of the glow's two).
pub const WORLD_LINE_TAG: u32 = 0x5200_0003;

const AMBER: [u8; 4] = [212, 154, 54, 255];
const GREEN: [u8; 4] = [112, 166, 142, 255];
const PAPER: [u8; 4] = [237, 233, 223, 255];

/// One cell, in the scene's unit.
pub fn cell_units() -> f64 {
    PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT)
}

fn line(a: [f32; 3], b: [f32; 3], w: f32, c: [u8; 4]) -> Instance {
    let mut m = Instance::new(Kind::Line, a, [w, 0.0, 0.0]).colour(c);
    m.aux = b;
    m
}

fn thin_tile(id: u64, layer: u8, marks: Vec<Instance>, alpha: f64) -> Tile {
    let mut t = faded(tile(id, layer, marks), alpha);
    t.params[PARAM_FLOOR] = 0.6;
    t
}

/// Densities kept per frame on scene 1: as many rows as a tall phone shows at the closest zoom the
/// scene's span reaches, and a few more.
const KEEP: usize = 128;
/// The most marks one drawn frame of the walk's cells may hold.
const CELL_BUDGET: usize = 6000;

fn mix(share: f32, v: f32) -> [u8; 4] {
    let s = share.clamp(0.0, 1.0);
    let f = |g: u8, a: u8| (g as f32 + (a as f32 - g as f32) * s) as u8;
    let alpha = 55.0 + 200.0 * v.clamp(0.0, 1.0).sqrt();
    [f(GREEN[0], AMBER[0]), f(GREEN[1], AMBER[1]), f(GREEN[2], AMBER[2]), alpha as u8]
}

/// Scene 1: one cell, one frame, and the walk on the grid.
pub struct Grid {
    walk: Walk,
    /// Engine frames owed from the visitor's time, below one.
    owed: f64,
    /// Engine frames per second of the visitor's time.
    rate: f64,
}

impl Default for Grid {
    fn default() -> Self {
        Self::new()
    }
}

impl Grid {
    pub fn new() -> Grid {
        // the engine is always one frame ahead of the picture: the frame being taken arrives
        // from above as the owed part of it grows, so the picture glides instead of jumping
        let mut walk = Walk::new(COIN_A, KEEP);
        walk.step();
        Grid { walk, owed: 0.0, rate: 3.0 }
    }
    /// Frames taken: how many rows below the present one the picture has to show.
    pub fn wall_cell(&self) -> u64 {
        self.walk.frames().saturating_sub(1)
    }
    /// The walk itself, as it stands.
    pub fn walk(&self) -> &Walk {
        &self.walk
    }
    /// Take `n` engine frames, one cell each.
    pub fn step_frames(&mut self, n: u64) {
        for _ in 0..n {
            self.walk.step();
        }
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
        "Computed live, drawn as a diagram: nothing this small can be seen. The grid is the frame's own arithmetic (holon-closure, frame.rs): one cell is the Planck length, 1.6e-35 m, and one frame is the Planck time, 5.4e-44 s. A thing in cell zero walks the grid: each frame it travels one cell, right or left, and is then read by a fixed coin (the discrete-time Dirac walk of D'Ariano and Perinotti; the Hadamard walk of Aharonov, Davidovich and Zagury; Feynman, and Jacobson and Schulman, walked such grids first). The engine computes every cell's amplitude at every frame, in this crate (scenes/frame/walk.rs), and holds its total at one and its spread to Konno's law in its tests; the amber and green are the density moving right and left, and the straight edges are light, one cell per frame. The rows below the present are the frames already taken, stacked and never edited; the fainter rows above are frames not yet taken. The constants are CODATA 2018 values typed from memory of the tables and held only by the module's own consistency tests. That space is a grid of cells and time a count of frames is the project's reading (STANCE.md statement 10), not a measurement."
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
        Some(Control { label: story::scene(1).control.unwrap_or(""), lo: 0.5, hi: 30.0, value: self.rate, log: true, stops: Vec::new(), button: false })
    }
    fn set_control(&mut self, v: f64) {
        if v.is_finite() {
            self.rate = v.clamp(0.5, 30.0);
        }
    }
    /// At most one engine frame per drawn frame, whatever the time that passed.
    fn advance(&mut self, dt: f64) {
        if !(dt.is_finite() && dt > 0.0) {
            return;
        }
        self.owed += self.rate * dt;
        if self.owed >= 1.0 {
            self.walk.step();
            self.owed = (self.owed - 1.0).min(0.99);
        }
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        // seen flat on, as scene 1 opens
        let home = story::scene(1).home;
        self.tiles_in(z, clock, alpha, &View::posed(z, GRID_UNIT, home.1, home.2))
    }
    fn tiles_in(&mut self, z: f64, _clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        let mpp = 10f64.powf(z - GRID_UNIT as f64); // units per device pixel
        let cell = cell_units();
        let ppc = cell / mpp; // device pixels per cell
        let k = self.wall_cell();
        let kf = k as f64;
        let s = self.owed.clamp(0.0, 1.0); // the owed part of the next frame: how far the glide has gone
        let c = cell as f32;
        let dz = |layer: f64| (layer * 0.3 * mpp) as f32;
        // how far the window reaches over the sheet (four thousand pixels of it at the most): the
        // record is drawn as deep as that, or as deep as it is
        let seen = view.region(0.0, 8.0, 4000.0 * mpp);
        let rows_visible = if seen.empty { (900.0 * mpp / cell).ceil().clamp(1.0, 90.0) } else { (-seen.lo[1] / cell).ceil().clamp(1.0, 1.0e7) };
        let mut m: Vec<Instance> = Vec::new();

        // THE GRID, over all the window shows, once a cell is wide enough to see; it fades in over
        // a decade of width. Space has no edge and neither has the count of frames: the cells run
        // on to the window's edge every way. The present row and the rows below it (the frames
        // taken) are drawn in full; the rows above it, frames not yet taken, at half that.
        let fade = ((ppc - 2.5) / 3.5).clamp(0.0, 1.0);
        let lines = view.region(0.0, 8.0, view.reach(0.0, cell, 1.0).min(4000.0 * mpp));
        // the cells in the window, at the most 1600 about the point looked at
        let mut cols = (0i64, -1i64);
        if !lines.empty {
            let span = |lo: f64, hi: f64, mid: f64| ((lo / cell - 0.5).floor().max(mid - 800.0) as i64, (hi / cell - 0.5).ceil().min(mid + 800.0) as i64);
            cols = span(lines.lo[0], lines.hi[0], (view.focus[0] / cell).round());
        }
        if fade > 0.0 && !lines.empty {
            let col = [GREEN[0], GREEN[1], GREEN[2], (70.0 * fade) as u8];
            let dim = [GREEN[0], GREEN[1], GREEN[2], (35.0 * fade) as u8];
            let major = [GREEN[0], GREEN[1], GREEN[2], (150.0 * fade) as u8];
            let major_dim = [GREEN[0], GREEN[1], GREEN[2], (75.0 * fade) as u8];
            let now = (0.5 - s) * cell; // the top of the present row
            let span = |lo: f64, hi: f64, mid: f64| ((lo / cell - 0.5).floor().max(mid - 800.0) as i64, (hi / cell - 0.5).ceil().min(mid + 800.0) as i64);
            let (j0, j1) = cols;
            let (bottom, top) = (lines.lo[1] as f32, lines.hi[1] as f32);
            // a column's number is the world's: cell zero is where the thing began
            for j in j0 - 1..=j1 + 1 {
                let x = ((j as f64 + 0.5) * cell) as f32;
                let ten = j.rem_euclid(10) == 0;
                let w = if ten { 0.1 * c } else { 0.04 * c };
                if (bottom as f64) < now {
                    m.push(line([x, top.min(now as f32), 0.0], [x, bottom, 0.0], w, if ten { major } else { col }));
                }
                if (top as f64) > now {
                    m.push(line([x, top, 0.0], [x, bottom.max(now as f32), 0.0], w, if ten { major_dim } else { dim }));
                }
            }
            // the line at y = (0.5 - r - s) cells is the top of row r: row 0 is now, rows above it are r < 0
            let (r0, r1) = span(-lines.hi[1], -lines.lo[1], -(view.focus[1] / cell).round());
            let (left, right) = (lines.lo[0] as f32, lines.hi[0] as f32);
            for r in r0 - 1..=r1 + 2 {
                let y = ((0.5 - r as f64 - s) * cell) as f32;
                // the frame this line begins: the present one is `k`, the row `r` below it `k - r`
                let ten = (k as i64 - r).rem_euclid(10) == 0;
                let c4 = match (ten, r >= 0) {
                    (true, true) => major,
                    (true, false) => major_dim,
                    (false, true) => col,
                    (false, false) => dim,
                };
                m.push(line([left, y, 0.0], [right, y, 0.0], if ten { 0.1 * c } else { 0.04 * c }, c4));
            }
        }

        // THE WALK: every cell of every row at the density the engine computed there, the present
        // row and the frames already taken below it
        if ppc >= 1.0 && cols.1 >= cols.0 {
            let n_cols = (cols.1 - cols.0 + 1).max(1) as usize;
            let rows_cap = (CELL_BUDGET / n_cols).max(8);
            let depth = (rows_visible as usize + 2).min(self.walk.held()).min(rows_cap);
            let half = HALF_WIDTH as i64;
            for age in 0..depth {
                let Some(row) = self.walk.row(age) else { break };
                // the row `age` frames before the newest: the newest is the frame arriving
                let reach = (self.walk.frames() as i64 - age as i64).min(half);
                let (a0, a1) = (cols.0.max(-reach), cols.1.min(reach));
                if a1 < a0 {
                    continue;
                }
                let at = |j: i64| row[(j + half) as usize];
                let peak = (a0..=a1).map(|j| at(j)[0] + at(j)[1]).fold(0.0f32, f32::max);
                if peak <= 0.0 {
                    continue;
                }
                let y = (-(age as f64 - 1.0 + s) * cell) as f32;
                let arrive = if age == 0 { s as f32 } else { 1.0 };
                for j in a0..=a1 {
                    let p = at(j);
                    let tot = p[0] + p[1];
                    let v = tot / peak;
                    // a cell that holds no amplitude is a faint cell, once cells are wide enough to see
                    if v < 0.01 && ppc < 8.0 {
                        continue;
                    }
                    let mut col = mix(if tot > 0.0 { p[0] / tot } else { 0.5 }, v);
                    if tot <= 0.0 && ppc < 100.0 {
                        col[3] = 18; // the walk puts nothing here: every other cell, every frame
                    }
                    col[3] = (col[3] as f32 * arrive) as u8;
                    m.push(Instance::new(Kind::Quad, [(j as f64 * cell) as f32, y, dz(1.0)], [c * 0.94, c * 0.94, 0.0]).colour(col));
                }
            }
        }
        // the edges of the light cone: light, one cell every frame, from the cell the thing began
        // in (frame zero) to where the front is now, the right one the world line
        let apex_y = (-(kf + s) * cell) as f32;
        let now_y = 0.0f32;
        let edge = ((kf + s) * cell) as f32;
        m.push(line([0.0, apex_y, dz(1.0)], [edge, now_y, dz(1.0)], 0.5 * c, [AMBER[0], AMBER[1], AMBER[2], 60]));
        m.push(line([0.0, apex_y, dz(1.5)], [edge, now_y, dz(1.5)], 0.12 * c, AMBER).tagged(WORLD_LINE_TAG));
        m.push(line([0.0, apex_y, dz(1.0)], [-edge, now_y, dz(1.0)], 0.5 * c, [GREEN[0], GREEN[1], GREEN[2], 60]));
        m.push(line([0.0, apex_y, dz(1.5)], [-edge, now_y, dz(1.5)], 0.12 * c, GREEN));
        // the cell the thing started in: frame zero, one row further back with every frame
        m.push(Instance::new(Kind::Quad, [0.0, apex_y, dz(2.0)], [c, c, 0.0]).colour([GREEN[0], GREEN[1], GREEN[2], 150]).tagged(CELL_TAG));
        // the front of the light now
        if ppc >= 4.0 {
            m.push(Instance::new(Kind::Quad, [edge, now_y, dz(3.0)], [c, c, 0.0]).colour(AMBER).tagged(WALL_TAG));
            m.push(Instance::new(Kind::Quad, [-edge, now_y, dz(3.0)], [c, c, 0.0]).colour(GREEN));
        } else {
            m.push(Instance::new(Kind::Disc, [edge, now_y, dz(3.0)], [(2.5 * mpp) as f32, 0.0, 0.0]).colour(AMBER).tagged(WALL_TAG));
            m.push(Instance::new(Kind::Disc, [-edge, now_y, dz(3.0)], [(2.5 * mpp) as f32, 0.0, 0.0]).colour(GREEN));
        }
        vec![thin_tile(0x5200_0100, 10, m, alpha)]
    }
}

/// Scene 3: the counted gap.
pub struct Gap {
    walk: CountedWalk,
    owed: f64,
    /// Whether the last drawn frame showed this scene: the count runs only while it is looked at.
    seen: bool,
}

impl Default for Gap {
    fn default() -> Self {
        Self::new()
    }
}

/// Engine frames per second of the visitor's time on scene 2.
const GAP_RATE: f64 = 12.0;
/// Device pixels per decade of frames, and half the width of the cone, on scene 2.
const DECADE_PX: f64 = 260.0;
const HALF_PX: f64 = 330.0;

impl Gap {
    pub fn new() -> Gap {
        Gap { walk: CountedWalk::new(), owed: 0.0, seen: false }
    }
    /// Frames the counted walk has taken.
    pub fn frames(&self) -> u64 {
        self.walk.frames()
    }
    /// Take `n` frames.
    pub fn step_frames(&mut self, n: u64) {
        for _ in 0..n {
            self.walk.step();
        }
    }
}

/// log10 of scene 3's unit in metres.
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
        "Computed live, drawn as a diagram: nothing on this record is worked out between one cell and the first rung that is (the one-space-dimension chain, at about 1e-18 m) except the walk of the rung below, which keeps running here and is counted in powers of ten of frames. Each row is the walk's density at the frame count the row stands for, across the fraction of the way to the edge of the light cone (the edge is the same at every count, one cell per frame), in amber for the share moving right and green for the share moving left; the tick on each power of ten is at that count, and the bright line is the count now, 12 frames a second of the visitor's time. The engine computes every row in this crate (scenes/frame/walk.rs) and the counts in cells and in frames (holon-closure, frame::cells and frame::frames). Nothing is drawn of the vacuum between that the record does not have. Where the first horizon's scene lands it will take part of this stretch."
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
    /// The count climbs only while the scene is on the screen; at most one frame per drawn frame.
    fn advance(&mut self, dt: f64) {
        if !(dt.is_finite() && dt > 0.0) || !self.seen {
            self.seen = false;
            return;
        }
        self.seen = false;
        self.owed += GAP_RATE * dt;
        if self.owed >= 1.0 {
            self.walk.step();
            self.owed = (self.owed - 1.0).min(0.99);
        }
    }
    fn tiles(&mut self, z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        self.seen = true;
        let mpp = 10f64.powf(z - GAP_UNIT as f64);
        let px = |v: f64| (v * mpp) as f32;
        let (d, half) = (DECADE_PX, HALF_PX);
        let k = self.walk.frames().max(1);
        let lk = (k as f64).log10();
        // the count now is the top; a decade is `d` pixels; the diagram slides down as the count climbs
        let y_of = |t: f64| 100.0 - (lk - t.max(1.0).log10()) * d;
        let mut m: Vec<Instance> = Vec::new();
        // a rule at every power of ten frames, from 1 up to the count
        let mut e = 0i32;
        while 10f64.powi(e) <= k as f64 {
            let y = y_of(10f64.powi(e));
            m.push(line([px(-half - 26.0), px(y), 0.0], [px(half), px(y), 0.0], px(1.0), [PAPER[0], PAPER[1], PAPER[2], if e == 0 { 120 } else { 70 }]));
            m.push(line([px(-half - 26.0), px(y), 0.0], [px(-half - 6.0), px(y), 0.0], px(3.0), [PAPER[0], PAPER[1], PAPER[2], 220]));
            e += 1;
        }
        // the walk's rows: the ones kept, and the one it is on
        let live = self.walk.profile();
        let mut rows: Vec<(u64, &[[f32; 2]])> = self.walk.rows().iter().filter(|r| r.0 >= 1).map(|r| (r.0, r.1.as_slice())).collect();
        if rows.last().map_or(true, |r| r.0 != self.walk.frames()) {
            rows.push((self.walk.frames().max(1), live.as_slice()));
        }
        let bin_w = 2.0 * half / BINS as f64;
        for i in 0..rows.len() {
            let (t, prof) = rows[i];
            let y1 = y_of(t as f64);
            let y0 = if i == 0 { y1 - 0.05 * d } else { y_of(rows[i - 1].0 as f64) };
            let h = (y1 - y0).max(1.5);
            let peak = prof.iter().map(|b| b[0]).fold(0.0f32, f32::max);
            if peak <= 0.0 {
                continue;
            }
            for (b, bin) in prof.iter().enumerate() {
                let v = bin[0] / peak;
                if v < 0.01 {
                    continue;
                }
                let x = -half + (b as f64 + 0.5) * bin_w;
                m.push(Instance::new(Kind::Quad, [px(x), px(0.5 * (y0 + y1)), 0.0], [px(bin_w * 0.96), px(h * 0.96), 0.0]).colour(mix(bin[1], v)));
            }
        }
        // the edge of the cone, the same at every count, and the count now
        m.push(line([px(-half), px(y_of(1.0)), 0.0], [px(-half), px(y_of(k as f64)), 0.0], px(2.0), [GREEN[0], GREEN[1], GREEN[2], 200]));
        m.push(line([px(half), px(y_of(1.0)), 0.0], [px(half), px(y_of(k as f64)), 0.0], px(2.0), [AMBER[0], AMBER[1], AMBER[2], 200]));
        m.push(line([px(-half - 26.0), px(y_of(k as f64)), 0.0], [px(half + 26.0), px(y_of(k as f64)), 0.0], px(3.0), AMBER).tagged(WALL_TAG));
        vec![thin_tile(0x5200_0200, 10, m, alpha)]
    }
}

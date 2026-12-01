//! Scene 1, one cell and one frame, and scene 3, the counted gap.
//!
//! # Scene 1
//!
//! Space runs across, frames run up, and the frames already taken stack below the present one
//! (the Record: appended, never edited). A WALL that never reverses steps one cell every frame,
//! so its world line is a straight diagonal: the picture of "light moves one cell every frame".
//! The wall is the view's centre; the grid moves under it, so the starting cell slides one cell
//! to the left at each engine frame ([`CELL_TAG`]). The frames go by smoothly: the lattice, the
//! record and the starting cell are all moved by the owed part of the next frame, so they glide
//! one cell left and one row down between engine frames instead of jumping. Every tenth column
//! and every tenth row, counted in the world's own numbering (frame zero, cell zero), is a
//! stronger line, so the lattice has a mark the eye can follow and the picture repeats at no
//! moment of the hold. At zoom `z` a cell is
//! `frame::cells(10^z)^-1` device pixels wide ([`Grid::tiles`] draws it at exactly that width;
//! a test holds it).
//!
//! # Scene 3
//!
//! The same world line, a tick at every power of ten frames, and nothing else: no rung is
//! computed between one cell and the first computed rung. The counter is the only thing the
//! engine computes here (the readouts, `frame::cells` and `frame::frames`).
//!
//! # The look
//!
//! A DIAGRAM: flat marks in their exact colour, a glow made of two lines. Nothing this small can
//! be seen, and the sentence says so.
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

/// Scene 1: one cell, one frame.
pub struct Grid {
    /// Frames taken: the wall's cell.
    k: u64,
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
        Grid { k: 0, owed: 0.0, rate: 2.0 }
    }
    /// The wall's cell: how many engine frames have been taken.
    pub fn wall_cell(&self) -> u64 {
        self.k
    }
    /// Take `n` engine frames, one cell each.
    pub fn step_frames(&mut self, n: u64) {
        self.k += n;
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
        Status::Declared
    }
    fn phase(&self) -> CoordinationPhase {
        CoordinationPhase::PhaseI
    }
    fn source(&self) -> &'static str {
        "A diagram, not a photograph: nothing this small can be seen. The grid is the frame's own arithmetic (holon-closure, frame.rs): one cell is the Planck length, 1.6e-35 m, and one frame is the Planck time, 5.4e-44 s; light moves one cell per frame, so a wall that never turns steps one cell every frame and its world line is a straight diagonal. The rows below the wall are the frames already taken, stacked and never edited; the fainter rows above it are frames not yet taken, and the cells run on to the edge of the view every way. The constants are CODATA 2018 values typed from memory of the tables and held only by the module's own consistency tests. That space is a grid of cells and time a count of frames is the project's reading (STANCE.md statement 10), not a measurement; Feynman, Jacobson and Schulman, and D'Ariano and Perinotti walked on such grids first."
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
            self.k += 1;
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
        let k = self.k as f64;
        let s = self.owed.clamp(0.0, 1.0); // the owed part of the next frame: how far the glide has gone
        let c = cell as f32;
        let dz = |layer: f64| (layer * 0.3 * mpp) as f32;
        // how far the window reaches over the sheet (four thousand pixels of it at the most): the
        // record is drawn as deep as that, or as deep as it is
        let seen = view.region(0.0, 8.0, 4000.0 * mpp);
        let rows_visible = if seen.empty { (900.0 * mpp / cell).ceil().clamp(1.0, 90.0) } else { (-seen.lo[1] / cell).ceil().clamp(1.0, 1.0e7) };
        let rows = self.k.min(rows_visible as u64); // the record below the present row
        let mut m: Vec<Instance> = Vec::new();

        // THE GRID, over all the window shows, once a cell is wide enough to see; it fades in over
        // a decade of width. Space has no edge and neither has the count of frames: the cells run
        // on to the window's edge every way. The present row and the rows below it (the frames
        // taken) are drawn in full; the rows above it, frames not yet taken, at half that.
        let fade = ((ppc - 2.5) / 3.5).clamp(0.0, 1.0);
        let lines = view.region(0.0, 8.0, view.reach(0.0, cell, 1.0).min(4000.0 * mpp));
        if fade > 0.0 && !lines.empty {
            let col = [GREEN[0], GREEN[1], GREEN[2], (70.0 * fade) as u8];
            let dim = [GREEN[0], GREEN[1], GREEN[2], (35.0 * fade) as u8];
            let major = [GREEN[0], GREEN[1], GREEN[2], (150.0 * fade) as u8];
            let major_dim = [GREEN[0], GREEN[1], GREEN[2], (75.0 * fade) as u8];
            let now = 0.5 * cell; // the top of the present row
            // at most 1600 lines each way, about the point looked at
            let span = |lo: f64, hi: f64, mid: f64| ((lo / cell - 0.5).floor().max(mid - 800.0) as i64, (hi / cell - 0.5).ceil().min(mid + 800.0) as i64);
            let (j0, j1) = span(lines.lo[0], lines.hi[0], (view.focus[0] / cell).round());
            let (bottom, top) = (lines.lo[1] as f32, lines.hi[1] as f32);
            // the lattice glides: a line's place is shifted by the owed part of a frame, and a
            // line's number is the world's (the window slides over it as the frames go by)
            let kk = self.k as i64;
            for j in j0 - 1..=j1 + 1 {
                let x = ((j as f64 + 0.5 - s) * cell) as f32;
                let ten = (j + kk).rem_euclid(10) == 0;
                let w = if ten { 0.1 * c } else { 0.04 * c };
                if (bottom as f64) < now {
                    m.push(line([x, top.min(now as f32), 0.0], [x, bottom, 0.0], w, if ten { major } else { col }));
                }
                if (top as f64) > now {
                    m.push(line([x, top, 0.0], [x, bottom.max(now as f32), 0.0], w, if ten { major_dim } else { dim }));
                }
            }
            // the line at y = (0.5 - r) cells is the top of row r: row 0 is now, rows above it are r < 0
            let (r0, r1) = span(-lines.hi[1], -lines.lo[1], -(view.focus[1] / cell).round());
            let (left, right) = (lines.lo[0] as f32, lines.hi[0] as f32);
            for r in r0 - 1..=r1 + 2 {
                let y = ((0.5 - r as f64 - s) * cell) as f32;
                // the frame this line begins: the present one is `k`, the row `r` below it `k - r`
                let ten = (kk - r).rem_euclid(10) == 0;
                let c4 = match (ten, r >= 0) {
                    (true, true) => major,
                    (true, false) => major_dim,
                    (false, true) => col,
                    (false, false) => dim,
                };
                m.push(line([left, y, 0.0], [right, y, 0.0], if ten { 0.1 * c } else { 0.04 * c }, c4));
            }
        }
        // the frames already taken: where the wall was, one cell and one row back each time
        if ppc >= 1.0 {
            for r in 1..=rows.min(1500) {
                let p = [-(r as f32 + s as f32) * c, -(r as f32 + s as f32) * c, dz(1.0)];
                m.push(Instance::new(Kind::Quad, p, [c, c, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 110]));
            }
        }
        // the cell the wall started in, in the present row: it slides one cell left each frame
        m.push(Instance::new(Kind::Quad, [(-(k + s) * cell) as f32, 0.0, dz(2.0)], [c, c, 0.0]).colour([GREEN[0], GREEN[1], GREEN[2], 150]).tagged(CELL_TAG));
        // the wall, and its world line: a glow of two lines, from the earliest row drawn to now
        if rows > 0 {
            let far = -(rows as f32 + s as f32) * c;
            m.push(line([far, far, dz(1.0)], [0.0, 0.0, dz(1.0)], 0.5 * c, [AMBER[0], AMBER[1], AMBER[2], 60]));
            m.push(line([far, far, dz(1.5)], [0.0, 0.0, dz(1.5)], 0.12 * c, AMBER).tagged(WORLD_LINE_TAG));
        }
        if ppc >= 4.0 {
            m.push(Instance::new(Kind::Quad, [0.0, 0.0, dz(3.0)], [c, c, 0.0]).colour(AMBER).tagged(WALL_TAG));
        } else {
            m.push(Instance::new(Kind::Disc, [0.0, 0.0, dz(3.0)], [(2.5 * mpp) as f32, 0.0, 0.0]).colour(AMBER).tagged(WALL_TAG));
        }
        vec![thin_tile(0x5200_0100, 10, m, alpha)]
    }
}

/// Scene 3: the counted gap.
pub struct Gap;

impl Default for Gap {
    fn default() -> Self {
        Self::new()
    }
}

impl Gap {
    pub fn new() -> Gap {
        Gap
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
        Status::Illustration
    }
    fn source(&self) -> &'static str {
        "The counted gap: nothing on this record is computed between one cell and the first rung that is (the one-space-dimension chain, at about 1e-18 m). The picture is the same world line as the rung below, straight at one cell per frame, with a tick at every power of ten frames, and nothing else; the only thing the engine computes here is the count, in cells and in frames (holon-closure, frame::cells and frame::frames). An invented picture of the vacuum between would be a price in a regime the record does not have, so none is drawn. Where the first horizon's scene lands it will take part of this stretch."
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
    fn tiles(&mut self, z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let mpp = 10f64.powf(z - GAP_UNIT as f64);
        let cell = PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT); // one cell in this scene's unit
        let reach = (800.0 * mpp) as f32;
        let mut m: Vec<Instance> = Vec::new();
        // now, and the past straight down the diagonal
        m.push(line([-reach, 0.0, 0.0], [reach, 0.0, 0.0], (1.0 * mpp) as f32, [GREEN[0], GREEN[1], GREEN[2], 70]));
        m.push(line([-reach, -reach, 0.0], [0.0, 0.0, 0.0], (6.0 * mpp) as f32, [AMBER[0], AMBER[1], AMBER[2], 60]));
        m.push(line([-reach, -reach, 0.0], [0.0, 0.0, 0.0], (1.5 * mpp) as f32, AMBER).tagged(WORLD_LINE_TAG));
        // a tick at every power of ten frames (a frame is a cell of the world line)
        let mut e = 0i32;
        loop {
            let d = (10f64.powi(e) * cell) as f32;
            if d > reach {
                break;
            }
            if d as f64 >= 24.0 * mpp {
                let t = (7.0 * mpp) as f32;
                m.push(line([-d - t, -d + t, 0.0], [-d + t, -d - t, 0.0], (1.5 * mpp) as f32, [PAPER[0], PAPER[1], PAPER[2], 200]));
            }
            e += 1;
            if e > 200 {
                break;
            }
        }
        m.push(Instance::new(Kind::Disc, [0.0, 0.0, 0.0], [(4.0 * mpp) as f32, 0.0, 0.0]).colour(AMBER).tagged(WALL_TAG));
        vec![thin_tile(0x5200_0200, 10, m, alpha)]
    }
}

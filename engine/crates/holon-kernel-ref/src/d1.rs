//! The referee for the kernel tier D1 (`engine/kernel/SPEC_D1.md`, FROZEN 2026-12-04): scene 1 of the ladder, everything the page draws
//! for it (the two world tiles `Grid::tiles_in` returns), on the kernel's own walk and clock.
//!
//! THE REFEREE IS THE REAL RUST SCENE OBJECT (SPEC_D1 section 0). [`D1Ref`] holds a `holon_draw_ladder::scenes::frame::Grid` and drives it with
//! `Scene::advance` and `Scene::tiles_in`, exactly as `Ladder::advance` and `Ladder::passes` do; it packs the returned tiles with
//! `Instance::pack_as(.., false)` and builds the draw buffer with [`crate::draw::Draw`]. No part of `Grid` is transcribed here.
//!
//! What this file adds to that object is what the kernel's gates need to read and the `Grid` does not show:
//! * the read-only accessors of `Grid` (`started`, `owed`, `rate`, `idle`, `run`, and the walk through `walk_rc`, which does not build the walk);
//! * the [`Timeline`]: the certified marks of a fresh cycled walk at each of its 16 frames `t = 0 ..= 15` (`scene1_marks`, the DD3 subset), with
//!   the densities' count, peak and cull (the referee's OWN cull, a full descending sort, not `select_nth`), because `Grid`'s `prev` and `cur`
//!   sections are private. They are the walk at `t - 1` and `t` of the Grid's own run (`take` is `prev := cur; step; cur := read`), and every
//!   time the live walk is observed its cell bytes are checked against the timeline's, so the timeline IS the Grid's walk;
//! * the scripts of section 11 as data ([`scripts`]) and their runner ([`run_script`]), which `examples/pind1.rs` writes as `pinsd1.json`;
//! * the braid grid of DD2b ([`braid_grid`]) and the trig points of DD2 ([`trig_points`]).
//!
//! Every comparison the gate script makes is on bits. See `kernel/PINSD1_SHAPE.md` for the JSON and `kernel/D1_REF_NOTES.md` for the map from
//! the spec's sections to this file and the readings taken where the spec was ambiguous.

use crate::draw::{fnv, Built, Draw, Row, TileIn, RECORD};
use holon_closure::sincos::sincos;
use holon_closure::walk3::Walk3;
use holon_draw::{Instance, Tile, PARAM_DIM};
use holon_draw_ladder::scenes::frame::{braid_pt, cell_units, scene1_marks, Densities, Grid, Scene1Params, GRID_UNIT, RUN_FRAMES};
use holon_draw_ladder::{Scene, View};
use std::sync::OnceLock;

/// The page's home for scene 1 (`story::scene(1).home`): `z`, yaw, pitch.
pub const HOME_Z: f64 = -35.72;
pub const HOME_YAW: f64 = 0.72;
pub const HOME_PITCH: f64 = 0.5;
/// The tile ids of `Grid::tiles_in` (`grid.rs:813`): the solid tile (layer 10) and the shell tile (layer 11).
pub const TILE_SOLID: u64 = 0x5200_0100;
pub const TILE_SHELL: u64 = 0x5200_0101;
/// `cell_units()` as the literal (SPEC_D1 section 0, change 3).
pub const CELL_BITS: u64 = 0x3FF9_DC2E_33EF_F195;
/// The cloud's budget (`CLOUD_BUDGET`), and the display cull's floor (`CULL_MIN`, bits `0x3F947AE147AE147B`).
pub const CLOUD_BUDGET: usize = 1400;
pub const CULL_MIN: f64 = 0.02;
/// Records of a section block other than the cloud: shell 10, braid 216, beads 5, holon 1.
pub const BLOCK_TAIL: usize = 232;
/// The sites of the lattice.
pub const SITES: usize = 262_144;
/// The seed of the L1 generator (`pinl1.rs` `Gen::new`).
pub const L1_SEED: u64 = 0x4C31_2026;

// ------------------------------------------------------------------ packing and settings

/// `Instance::pack_as(.., false)` of every mark, in order: the bytes `Scene::frame` puts in a batch (before the kind grouping).
pub fn pack(marks: &[Instance]) -> Vec<u8> {
    let mut out = Vec::with_capacity(marks.len() * RECORD);
    for m in marks {
        m.pack_as(&mut out, false);
    }
    out
}

/// A tile's settings, as bits: what the host gets with a tile (SPEC_D1 section 5.5). `version` is 1 and is not stored by the kernel.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Settings {
    pub id: u64,
    pub layer: u8,
    pub screen: bool,
    pub version: u64,
    pub origin: [u64; 3],
    pub params: [u32; 32],
}

impl Settings {
    pub fn of(t: &Tile) -> Settings {
        let mut params = [0u32; 32];
        for (k, p) in t.params.iter().enumerate() {
            params[k] = p.to_bits();
        }
        Settings { id: t.id, layer: t.layer, screen: t.screen, version: t.version, origin: [t.origin[0].to_bits(), t.origin[1].to_bits(), t.origin[2].to_bits()], params }
    }
    /// The 0x100-byte block the kernel writes at `$D1HEAD + 0x100 + 0x100 i` (section 5.5): `id` u64 @0x00, `layer` u8 @0x08, `screen` u8 @0x09,
    /// `origin` f64 x3 @0x10, `params` f32 x32 @0x30, every other byte zero.
    pub fn block(&self) -> [u8; 0x100] {
        let mut b = [0u8; 0x100];
        b[0..8].copy_from_slice(&self.id.to_le_bytes());
        b[8] = self.layer;
        b[9] = self.screen as u8;
        for k in 0..3 {
            b[0x10 + 8 * k..0x18 + 8 * k].copy_from_slice(&self.origin[k].to_le_bytes());
        }
        for k in 0..32 {
            b[0x30 + 4 * k..0x34 + 4 * k].copy_from_slice(&self.params[k].to_le_bytes());
        }
        b
    }
}

// ------------------------------------------------------------------ the referee's own cull and the timeline

/// The cull of a walk, by the referee's own route (SPEC_D1 section 9): `0.02`, raised to `sorted[1400] / peak` when there are more than 1400
/// densities above zero, `sorted` the densities in descending `total_cmp` order (a full sort, not `select_nth`).
pub fn cull_of(walk: &Walk3) -> f64 {
    cull_of_d(&Densities::of(walk))
}

fn cull_of_d(d: &Densities) -> f64 {
    let mut cull = CULL_MIN;
    if d.sites.len() > CLOUD_BUDGET && d.peak > 0.0 {
        let mut v: Vec<f64> = d.sites.iter().map(|s| s.1).collect();
        v.sort_by(|a, b| b.total_cmp(a));
        cull = cull.max(v[CLOUD_BUDGET] / d.peak);
    }
    cull
}

/// The densities at descending ranks 1399, 1400, 1401 (`None` where fewer sites hold weight).
pub fn rank_values(walk: &Walk3) -> [Option<f64>; 3] {
    let d = Densities::of(walk);
    let mut v: Vec<f64> = d.sites.iter().map(|s| s.1).collect();
    v.sort_by(|a, b| b.total_cmp(a));
    [v.get(1399).copied(), v.get(1400).copied(), v.get(1401).copied()]
}

/// `scene1_marks(walk, Scene1Params { cell, cap: 65536, cull })` packed: the cloud, the 10 shell records, the 216 rods, the 5 beads, the holon.
/// This is the kernel's cur block in slot order with the cloud's unused slots left out (DD3).
pub fn block_bytes(walk: &Walk3, cull: f64) -> Vec<u8> {
    pack(&scene1_marks(walk, &Scene1Params { cell: cell_units(), cap: 65536, cull }))
}

/// One frame of a fresh cycled walk, as the referee reads it.
#[derive(Clone, Debug)]
pub struct Frame {
    pub t: u64,
    /// FNV-1a 64 of `Walk3::cells_bytes()` (`w3_cells_digest`, `60_walk3.wat:353`).
    pub cells_fnv: u64,
    /// Sites with density above zero (`Densities.sites.len()`).
    pub nsites: usize,
    pub peak: f64,
    pub cull: f64,
    /// Records of the cloud in `block`.
    pub ncloud: usize,
    /// `min(1400, sites with v >= cull)`, counted from the densities (the gate counts it from the cells bytes).
    pub ncloud_cull: usize,
    pub rank: [Option<f64>; 3],
    /// Sites whose `v = r / peak` equals `cull` exactly (PD10).
    pub n_eq_cull: usize,
    /// Sites with `cull <= v < cull * 1.0000000000000002` (PD10b).
    pub n_gap_cull: usize,
    /// The cur block bytes at this frame: cloud then the 232 other records.
    pub block: Vec<u8>,
}

/// Frames `t = 0 ..= 15` of a fresh cycled walk (`RUN_FRAMES = 15`: a run's frames, then the restart).
pub struct Timeline {
    pub frames: Vec<Frame>,
}

static TIMELINE: OnceLock<Timeline> = OnceLock::new();

/// The timeline, built once.
pub fn timeline() -> &'static Timeline {
    TIMELINE.get_or_init(Timeline::build)
}

impl Timeline {
    fn build() -> Timeline {
        let mut w = Walk3::new();
        w.cycle = true;
        Self::of_walk(w, RUN_FRAMES)
    }

    /// Frames `t = 0 ..= upto` of the walk `w` (at `t = 0`), stepping it.
    fn of_walk(mut w: Walk3, upto: u64) -> Timeline {
        let mut frames = Vec::new();
        for t in 0..=upto {
            frames.push(Self::frame_of(&w, t));
            if t < upto {
                w.step();
            }
        }
        Timeline { frames }
    }

    fn frame_of(w: &Walk3, t: u64) -> Frame {
        assert_eq!(w.frames(), t);
        let d = Densities::of(w);
        let cull = cull_of_d(&d);
        let block = block_bytes(w, cull);
        assert!(block.len() >= BLOCK_TAIL * RECORD);
        let ncloud = block.len() / RECORD - BLOCK_TAIL;
        let (mut ge, mut eq, mut gap) = (0usize, 0usize, 0usize);
        if d.peak > 0.0 {
            for &(_, r) in &d.sites {
                let v = r / d.peak;
                if v >= cull {
                    ge += 1;
                }
                if v == cull {
                    eq += 1;
                }
                if v >= cull && v < cull * 1.0000000000000002 {
                    gap += 1;
                }
            }
        }
        Frame {
            t,
            cells_fnv: fnv(&w.cells_bytes()),
            nsites: d.sites.len(),
            peak: d.peak,
            cull,
            ncloud,
            ncloud_cull: ge.min(CLOUD_BUDGET),
            rank: rank_values(w),
            n_eq_cull: eq,
            n_gap_cull: gap,
            block,
        }
    }
}

// ------------------------------------------------------------------ the cloud merge's branches (coverage only)

fn key(rec: &[u8]) -> (f32, f32, f32) {
    let f = |o: usize| f32::from_le_bytes([rec[o], rec[o + 1], rec[o + 2], rec[o + 3]]);
    (f(8), f(4), f(0))
}

/// How many Less, Equal and Greater steps `ease_cloud` takes between two cloud lists (the records' bytes), by the same lexicographic
/// `partial_cmp` of `(z, y, x)` on the f32 positions. Used for DD11's coverage claim only; the tiles themselves come from the real `Grid`.
pub fn merge_branches(prev_cloud: &[u8], cur_cloud: &[u8]) -> (usize, usize, usize) {
    let (np, nc) = (prev_cloud.len() / RECORD, cur_cloud.len() / RECORD);
    let (mut i, mut j, mut less, mut eq, mut gr) = (0, 0, 0, 0, 0);
    while i < np || j < nc {
        let ord = if i >= np {
            std::cmp::Ordering::Greater
        } else if j >= nc {
            std::cmp::Ordering::Less
        } else {
            key(&prev_cloud[i * RECORD..]).partial_cmp(&key(&cur_cloud[j * RECORD..])).unwrap_or(std::cmp::Ordering::Equal)
        };
        match ord {
            std::cmp::Ordering::Equal => {
                eq += 1;
                i += 1;
                j += 1;
            }
            std::cmp::Ordering::Less => {
                less += 1;
                i += 1;
            }
            std::cmp::Ordering::Greater => {
                gr += 1;
                j += 1;
            }
        }
    }
    (less, eq, gr)
}

// ------------------------------------------------------------------ the referee

/// What `d1_head` (SPEC_D1 section 1) should hold, as the referee reads the Grid. `None` is a field the kernel's header holds no defined
/// value for yet (before the walk is built there is no read, so no densities, no cull and no `sin 0.72`); the gate does not compare it.
#[derive(Clone, Debug, Default)]
pub struct Head {
    pub t: u64,
    pub cycle: u32,
    pub cur_parity: u32,
    pub built: u32,
    pub started: u32,
    pub owed: u64,
    pub rate: u64,
    pub idle: u64,
    pub run: u64,
    pub prev_valid: u32,
    pub refusals: u32,
    pub ncloud_cur: Option<u32>,
    pub ncloud_prev: Option<u32>,
    pub nsites: Option<u32>,
    pub peak: Option<u64>,
    pub cull: Option<u64>,
    pub sy: Option<u64>,
    pub cy: Option<u64>,
    pub nsolid: Option<u32>,
    pub nshell: Option<u32>,
}

/// One build of the two world tiles at a `weight`, with everything the gate compares.
#[derive(Clone, Debug)]
pub struct BuildRec {
    pub ret: i32,
    pub built: Built,
    pub rows_fnv: u64,
    pub solid_fnv: u64,
    pub shell_fnv: u64,
    pub nsolid: u32,
    pub nshell: u32,
    pub settings: [Settings; 2],
    /// The five-bead index `min(usize(s * 5.0), 4)` for this build (`s` the f32 of `owed` clamped to [0, 1]).
    pub active: usize,
    pub s_bits: u32,
    /// The cloud merge's (Less, Equal, Greater) step counts between the prev and cur cloud.
    pub branches: (usize, usize, usize),
    /// The prev block was the walk at `t = 0` (the shell's reach 0, the negative zeros of the corners).
    pub prev_at_zero: bool,
    pub solid: Vec<u8>,
    pub shell: Vec<u8>,
}

/// The scene as the page drives it, and what the gates read from it.
pub struct D1Ref {
    grid: Grid,
    refusals: u32,
    nsolid: Option<u32>,
    nshell: Option<u32>,
    /// `(run, t)` of the live walk whose cell bytes were last checked against the timeline.
    checked: Option<(u64, u64)>,
    /// The walk was poked (`new_poked`): the timeline is the poked state's.
    poked: bool,
}

impl Default for D1Ref {
    fn default() -> Self {
        D1Ref::new()
    }
}

impl D1Ref {
    /// `Grid::new()` (section 9).
    pub fn new() -> D1Ref {
        D1Ref { grid: Grid::new(), refusals: 0, nsolid: None, nshell: None, checked: None, poked: false }
    }

    /// The `poke` script's scene: `Grid::new()` whose shared walk is replaced, before anything is drawn, by [`poke_cells`] at `t = 0` with `cycle = true`.
    /// `ensure` then reads it (the prev block) and takes one engine frame (the cur block is the poked walk stepped once): a draw build always takes
    /// that frame, so the pinned state is the poked cells after ONE step. The walk is built (`built` 1) and not started (`started` 0), as `d1_walk_init(1)` leaves the kernel.
    pub fn new_poked() -> D1Ref {
        let r = D1Ref { poked: true, ..D1Ref::new() };
        let _ = poked_timeline();
        *r.grid.walk_rc().borrow_mut() = Some(Walk3::from_cells(poke_cells(), 0, true));
        r
    }

    fn tl(&self) -> &'static Timeline {
        if self.poked {
            poked_timeline()
        } else {
            timeline()
        }
    }

    /// `Scene::set_control(v)` (`d1_set_rate`).
    pub fn set_rate(&mut self, v: f64) {
        self.grid.set_control(v);
    }

    /// `Scene::advance(dt)` (`d1_frame`): returns the engine frames taken, 0 or 1. A take is seen as the walk's `(run, t)` moving after the call
    /// on a started scene.
    pub fn frame(&mut self, dt: f64) -> i32 {
        let before = (self.grid.started(), self.grid.run(), self.t_live());
        self.grid.advance(dt);
        let after = (self.grid.started(), self.grid.run(), self.t_live());
        (before.0 && before != after) as i32
    }

    /// `Grid::step_frames`'s `take` has no public single entry; `advance` and `tiles_in` are the page's, and they are all the gate uses.
    pub fn started(&self) -> bool {
        self.grid.started()
    }
    pub fn owed(&self) -> f64 {
        self.grid.owed()
    }
    pub fn rate(&self) -> f64 {
        self.grid.rate()
    }
    pub fn idle(&self) -> f64 {
        self.grid.idle()
    }
    pub fn run(&self) -> u64 {
        self.grid.run()
    }

    /// Whether the walk is built (`Grid.walk` is `Some`); does NOT build it (the `Grid::walk` accessor would).
    pub fn built(&self) -> bool {
        self.grid.walk_rc().borrow().is_some()
    }
    /// `Walk3::frames()` of the live walk, 0 while it is not built.
    pub fn t_live(&self) -> u64 {
        self.grid.walk_rc().borrow().as_ref().map_or(0, |w| w.frames())
    }
    /// FNV-1a 64 of the live walk's `cells_bytes()` (DD1), `None` while it is not built. Verified against the timeline the first time a
    /// `(run, t)` is seen, and then taken from it.
    pub fn cells_fnv(&mut self) -> Option<u64> {
        if !self.built() {
            return None;
        }
        let key = (self.grid.run(), self.t_live());
        let t = key.1 as usize;
        let want = self.tl().frames[t].cells_fnv;
        if self.checked != Some(key) {
            let got = {
                let rc = self.grid.walk_rc();
                let b = rc.borrow();
                let h = fnv(&b.as_ref().expect("built").cells_bytes());
                h
            };
            assert_eq!(got, want, "the live walk at run {} t {} is not the timeline's walk", key.0, key.1);
            self.checked = Some(key);
        }
        Some(want)
    }

    /// `Scene::tiles_in(-35.72, 0.0, weight, &View::posed(-35.72, GRID_UNIT, 0.72, 0.5))`, then for each tile `params[PARAM_DIM + 3] *= weight as f32`
    /// (`Ladder::passes`, `ladder lib.rs:450-452`). Builds the walk and takes the first frames if the scene has not started (`ensure`).
    pub fn tiles(&mut self, weight: f64) -> Vec<Tile> {
        let view = View::posed(HOME_Z, GRID_UNIT, HOME_YAW, HOME_PITCH);
        let mut tiles = self.grid.tiles_in(HOME_Z, 0.0, weight, &view);
        for t in tiles.iter_mut() {
            t.params[PARAM_DIM + 3] *= weight as f32;
        }
        tiles
    }

    /// The timeline frame of the cur block and, once started, of the prev block (`t - 1`).
    fn cur_frame(&self) -> Option<&'static Frame> {
        if self.grid.started() {
            Some(&self.tl().frames[self.t_live() as usize])
        } else {
            None
        }
    }
    fn prev_frame(&self) -> Option<&'static Frame> {
        if self.grid.started() {
            let t = self.t_live();
            assert!(t >= 1, "a started scene is at t >= 1");
            Some(&self.tl().frames[t as usize - 1])
        } else {
            None
        }
    }

    /// FNV-1a 64 of the cur block (cloud then the 232 other records), `None` before the scene has started.
    pub fn cur_fnv(&self) -> Option<u64> {
        self.cur_frame().map(|f| fnv(&f.block))
    }
    /// FNV-1a 64 of the prev block.
    pub fn prev_fnv(&self) -> Option<u64> {
        self.prev_frame().map(|f| fnv(&f.block))
    }

    /// The header fields the referee can state (section 1), after a call.
    pub fn head(&self) -> Head {
        let t = self.t_live();
        let started = self.grid.started();
        let cur = self.cur_frame();
        let prev = self.prev_frame();
        let (sy, cy) = sincos(HOME_YAW);
        Head {
            t,
            cycle: 1,
            cur_parity: (t & 1) as u32,
            built: self.built() as u32,
            started: started as u32,
            owed: self.grid.owed().to_bits(),
            rate: self.grid.rate().to_bits(),
            idle: self.grid.idle().to_bits(),
            run: self.grid.run(),
            prev_valid: started as u32,
            refusals: self.refusals,
            ncloud_cur: cur.map(|f| f.ncloud as u32),
            ncloud_prev: prev.map(|f| f.ncloud as u32),
            nsites: cur.map(|f| f.nsites as u32),
            peak: cur.map(|f| f.peak.to_bits()),
            cull: cur.map(|f| f.cull.to_bits()),
            sy: cur.map(|_| sy.to_bits()),
            cy: cur.map(|_| cy.to_bits()),
            nsolid: self.nsolid,
            nshell: self.nshell,
        }
    }

    /// `d1_draw_build(weight)`: `None` (the kernel's -1) and nothing changed where `weight` is not finite (the refusal is counted); else the
    /// real tiles, packed as the frame stage packs them, built into `draw` as the ABI builds (`Draw::build`, digest asserted equal to the
    /// frame digest, R6).
    pub fn build(&mut self, draw: &mut Draw, weight: f64) -> Option<BuildRec> {
        if !weight.is_finite() {
            // ruling (lead, DD8): a refused build changes nothing, header included; `refusals` (+0x70) counts only `d1_braid_pt` rejections, which the referee never makes
            return None;
        }
        let tiles = self.tiles(weight);
        assert_eq!(tiles.len(), 2, "Grid::tiles_in returns the solid and the shell tile");
        assert_eq!((tiles[0].id, tiles[1].id), (TILE_SOLID, TILE_SHELL));
        assert!(tiles.iter().all(|t| !t.screen));
        let solid = pack(&tiles[0].marks);
        let shell = pack(&tiles[1].marks);
        let built = draw.build(&[TileIn { tile: tiles[0].id, coarse: false, marks: &solid }, TileIn { tile: tiles[1].id, coarse: false, marks: &shell }]);
        assert_eq!(built.digest, built.frame_digest, "R6: the folded digest equals Frame::digest of the hand-assembled batches");
        let (nsolid, nshell) = ((solid.len() / RECORD) as u32, (shell.len() / RECORD) as u32);
        self.nsolid = Some(nsolid);
        self.nshell = Some(nshell);
        let s = self.grid.owed().clamp(0.0, 1.0) as f32;
        let active = ((s * 5.0) as usize).min(4);
        let (cur, prev) = (self.cur_frame().expect("started by tiles"), self.prev_frame().expect("started by tiles"));
        let branches = merge_branches(&prev.block[..prev.ncloud * RECORD], &cur.block[..cur.ncloud * RECORD]);
        let rows_fnv = fnv(&draw.rows_bytes());
        Some(BuildRec {
            ret: built.count as i32,
            rows_fnv,
            solid_fnv: fnv(&solid),
            shell_fnv: fnv(&shell),
            nsolid,
            nshell,
            settings: [Settings::of(&tiles[0]), Settings::of(&tiles[1])],
            active,
            s_bits: s.to_bits(),
            branches,
            prev_at_zero: prev.t == 0,
            built,
            solid,
            shell,
        })
    }
}

// ------------------------------------------------------------------ the scripts (section 11)

/// A cap of a `caps` step: absolute, or relative to `n`, the count of the last build at the default cap.
#[derive(Clone, Copy, Debug)]
pub enum CapSpec {
    Abs(i32),
    RelN(i32),
}

/// One call of a script.
#[derive(Clone, Copy, Debug)]
pub enum Op {
    SetRate(f64),
    Frame(f64),
    Build(f64),
    /// `draw_set_cap(c)` then a build of the scene as it stands (weight 1.0, no state change) under that cap.
    Cap(CapSpec),
}

#[derive(Clone, Debug)]
pub struct Script {
    pub name: &'static str,
    pub ops: Vec<Op>,
    /// Runs on [`D1Ref::new_poked`] (the `poke` script).
    pub poked: bool,
}

/// The scripts of section 11, in the order `pinsd1.json` lists them (`plain` is [`run_plain`]).
pub fn scripts() -> Vec<Script> {
    let nan = f64::NAN;
    let mut v = Vec::new();
    // straight: a build after each of 540 frames at 1/60 s, the default rate 2.0
    let mut ops = vec![Op::SetRate(2.0)];
    for _ in 0..540 {
        ops.push(Op::Frame(1.0 / 60.0));
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "straight", ops, poked: false });
    // fast: rate 12, 0.1 s a call, a build after each
    let mut ops = vec![Op::SetRate(12.0)];
    for _ in 0..40 {
        ops.push(Op::Frame(0.1));
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "fast", ops, poked: false });
    // cold: 3 s of idle before the first draw, rate 12 (late = 4), then 5 frames of 0.05 s (a build after each: reading 8 of NOTES)
    let mut ops = vec![Op::Frame(3.0), Op::SetRate(12.0), Op::Build(1.0)];
    for _ in 0..5 {
        ops.push(Op::Frame(0.05));
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "cold", ops, poked: false });
    // dt: after start
    let mut ops = vec![Op::Build(1.0)];
    for dt in [0.0, -1.0, nan, f64::INFINITY, 100.0, 1e-9] {
        ops.push(Op::Frame(dt));
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "dt", ops, poked: false });
    // rate: a frame of 0.05 s and a build after each setting
    let mut ops = vec![Op::Build(1.0)];
    for r in [0.1, 99.0, nan, f64::INFINITY, 0.5, 12.0] {
        ops.push(Op::SetRate(r));
        ops.push(Op::Frame(0.05));
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "rate", ops, poked: false });
    // weights: builds only (the last returns -1)
    let mut ops = vec![Op::Build(1.0)];
    for w in [1.0, 0.5, 0.0, 1.5, -0.5, nan] {
        ops.push(Op::Build(w));
    }
    v.push(Script { name: "weights", ops, poked: false });
    // owed: rate 1.0 so one frame of dt adds dt to owed; cumulative targets stay below 1 so no take happens; the five-bead index at each of 0..4
    let mut ops = vec![Op::Build(1.0), Op::SetRate(1.0), Op::Build(1.0)];
    let mut at = 0.0f64;
    for target in [0.1999999999, 0.2, 0.3999999999, 0.4, 0.5, 0.6, 0.7999999999, 0.8, 0.9, 0.99] {
        ops.push(Op::Frame(target - at));
        at = target;
        ops.push(Op::Build(1.0));
    }
    v.push(Script { name: "owed", ops, poked: false });
    // caps: the scene at owed 0.2 (the world line is present), then every cap of DD6, then 65536 restored
    let mut ops = vec![Op::Build(1.0), Op::Frame(0.1), Op::Build(1.0)];
    for c in [CapSpec::Abs(1), CapSpec::Abs(2), CapSpec::Abs(3), CapSpec::Abs(4), CapSpec::Abs(100), CapSpec::RelN(-1), CapSpec::RelN(0), CapSpec::RelN(1), CapSpec::Abs(65536)] {
        ops.push(Op::Cap(c));
    }
    v.push(Script { name: "caps", ops, poked: false });
    // poke: the scene on poked cells (PINSD1_SHAPE, "poke"): one build (which takes one engine frame), then a second take and a build
    v.push(Script { name: "poke", ops: vec![Op::Build(1.0), Op::Frame(0.6), Op::Build(1.0)], poked: true });
    v
}

/// What one op returned and what the referee holds after it.
#[derive(Clone, Debug)]
pub struct Step {
    pub op: Op,
    /// `d1_frame`'s 0 or 1; `d1_draw_build`'s count or -1; `draw_set_cap`'s 1 or 0; 0 for `set_rate`.
    pub ret: i32,
    pub head: Head,
    pub cells_fnv: Option<u64>,
    pub cur_fnv: Option<u64>,
    pub prev_fnv: Option<u64>,
    pub build: Option<BuildRec>,
    /// The cap in force after the op (`Draw::cap`), and `n` (the last default-cap build's count) for a `Cap` op.
    pub cap: i32,
    pub cap_n: Option<i32>,
    /// The cap a `Cap` op set (resolved against `n`).
    pub cap_arg: Option<i32>,
    /// A refused build (-1) changed no state: the referee asserts it.
    pub unchanged: Option<bool>,
}

/// Run a script from a fresh `D1Ref` and a fresh `Draw`.
pub fn run_script(s: &Script) -> Vec<Step> {
    let mut r = if s.poked { D1Ref::new_poked() } else { D1Ref::new() };
    let mut draw = Draw::new();
    let mut out = Vec::new();
    let mut n_base: Option<i32> = None;
    for &op in &s.ops {
        let mut ret = 0;
        let mut build = None;
        let mut cap_n = None;
        let mut cap_arg = None;
        let mut unchanged = None;
        match op {
            Op::SetRate(v) => r.set_rate(v),
            Op::Frame(dt) => ret = r.frame(dt),
            Op::Build(w) => {
                let pre = (r.started(), r.owed().to_bits(), r.run(), r.t_live(), r.rate().to_bits(), r.idle().to_bits());
                match r.build(&mut draw, w) {
                    Some(b) => {
                        ret = b.ret;
                        if draw.cap() == 65536 {
                            n_base = Some(b.ret);
                        }
                        build = Some(b);
                    }
                    None => {
                        ret = -1;
                        let post = (r.started(), r.owed().to_bits(), r.run(), r.t_live(), r.rate().to_bits(), r.idle().to_bits());
                        assert_eq!(pre, post, "a refused build changes nothing");
                        unchanged = Some(true);
                    }
                }
            }
            Op::Cap(c) => {
                let n = n_base.expect("a Cap follows a default-cap build");
                let c = match c {
                    CapSpec::Abs(c) => c,
                    CapSpec::RelN(d) => n + d,
                };
                cap_n = Some(n);
                cap_arg = Some(c);
                ret = draw.set_cap(c);
                build = r.build(&mut draw, 1.0);
            }
        }
        let head = r.head();
        let cells_fnv = r.cells_fnv();
        out.push(Step { op, ret, head, cells_fnv, cur_fnv: r.cur_fnv(), prev_fnv: r.prev_fnv(), build, cap: draw.cap(), cap_n, cap_arg, unchanged });
    }
    out
}

/// The `plain` script: `d1_walk_init(0)` then 4 `d1_step`, on a bare `Walk3` with `cycle = false` (the real Rust object, not the Grid).
/// One entry per call: `(t, cells_fnv)`, the first after the init.
pub fn run_plain() -> Vec<(u64, u64)> {
    let mut w = Walk3::new();
    w.cycle = false;
    let mut out = vec![(w.frames(), fnv(&w.cells_bytes()))];
    for _ in 0..4 {
        w.step();
        out.push((w.frames(), fnv(&w.cells_bytes())));
    }
    out
}

// ------------------------------------------------------------------ DD11's coverage, over a set of runs

/// What the scripts reached (DD11). `pind1` asserts every field.
#[derive(Clone, Debug, Default)]
pub struct Coverage {
    pub nsites_over_1400: bool,
    pub ranks_not_all_equal: bool,
    pub prev_at_zero: bool,
    pub parity: [bool; 2],
    pub active: [bool; 5],
    pub less: bool,
    pub equal: bool,
    pub greater: bool,
    pub restart: bool,
    pub late4: bool,
    pub weight_outside: bool,
    pub refused: bool,
    pub site_at_cull: bool,
    pub site_in_gap: bool,
}

impl Coverage {
    pub fn add(&mut self, script: &str, steps: &[Step]) {
        for s in steps {
            if s.ret == -1 && matches!(s.op, Op::Build(_)) {
                self.refused = true;
            }
            if let Op::Build(w) = s.op {
                if w.is_finite() && !(0.0..=1.0).contains(&w) {
                    self.weight_outside = true;
                }
            }
            let Some(b) = &s.build else { continue };
            let f = &timeline().frames[s.head.t as usize];
            self.nsites_over_1400 |= f.nsites > CLOUD_BUDGET;
            if let [Some(a), Some(b2), Some(c)] = f.rank {
                self.ranks_not_all_equal |= !(a.to_bits() == b2.to_bits() && b2.to_bits() == c.to_bits());
            }
            self.site_at_cull |= f.n_eq_cull > 0 && f.cull > CULL_MIN;
            self.site_in_gap |= f.n_gap_cull > 0;
            self.prev_at_zero |= b.prev_at_zero;
            self.parity[(s.head.t & 1) as usize] = true;
            self.active[b.active] = true;
            self.less |= b.branches.0 > 0;
            self.equal |= b.branches.1 > 0;
            self.greater |= b.branches.2 > 0;
            self.restart |= s.head.run >= 1;
            if script == "cold" && s.head.t == 5 && s.head.run == 0 {
                self.late4 = true;
            }
        }
    }
    pub fn complete(&self) -> bool {
        self.nsites_over_1400
            && self.ranks_not_all_equal
            && self.prev_at_zero
            && self.parity == [true, true]
            && self.active == [true; 5]
            && self.less
            && self.equal
            && self.greater
            && self.restart
            && self.late4
            && self.weight_outside
            && self.refused
            && self.site_at_cull
    }
}

// ------------------------------------------------------------------ the poked state (script `poke`, plant PD11)

/// The seed of the poked cells' generator (the L1 generator's recurrence, `Gen`): `"D1PE"` in ASCII.
pub const POKE_SEED: u64 = 0x4431_5045;

/// The poked cell state: `4 * 262144` f64, the `j`-th being `(g_j - 0.5) * 2.0` with `g_j` the `j`-th output of `Gen` seeded with [`POKE_SEED`]
/// (`state = state * 6364136223846793005 + 1442695040888963407 mod 2^64`; `g = (state >> 11) / 2^53`; the value is exact in f64). `j = 4 i + c` is
/// component `c` (`u_re, u_im, d_re, d_im`) of site `i = x + 64 (y + 64 z)`: the bytes are the little-endian f64 of `j = 0, 1, 2, ...` in order, the layout of
/// the kernel's live buffer and of `Walk3::cells_bytes`.
pub fn poke_cells() -> Vec<f64> {
    let mut g = Gen(POKE_SEED);
    (0..4 * SITES).map(|_| (g.next() - 0.5) * 2.0).collect()
}

/// `fnv` of the poked cells' bytes (what `d1_cells_digest` returns right after the gate writes them).
pub fn poke_fnv() -> u64 {
    let mut b = Vec::with_capacity(32 * SITES);
    for v in poke_cells() {
        b.extend_from_slice(&v.to_le_bytes());
    }
    fnv(&b)
}

static POKED: OnceLock<Timeline> = OnceLock::new();

/// Frames `t = 0, 1, 2` of the poked walk (`cycle = true`). Panics unless, at every one of them, there are more than 1400 densities above zero, the densities at
/// ranks 1399 and 1400 (zero-based, descending) differ, and the rank-1400 density over the peak exceeds 0.02 (so the cull is the selection's and PD11 is visible).
pub fn poked_timeline() -> &'static Timeline {
    POKED.get_or_init(|| {
        let tl = Timeline::of_walk(Walk3::from_cells(poke_cells(), 0, true), 2);
        for f in &tl.frames {
            assert!(f.nsites > CLOUD_BUDGET, "poke t {}: nsites {} not above 1400", f.t, f.nsites);
            let (a, b) = (f.rank[0].expect("rank 1399"), f.rank[1].expect("rank 1400"));
            assert!(a.to_bits() != b.to_bits(), "poke t {}: ranks 1399 and 1400 tie", f.t);
            assert!(b / f.peak > CULL_MIN, "poke t {}: rank-1400 over peak {} not above 0.02", f.t, b / f.peak);
            assert!(f.cull > CULL_MIN);
        }
        tl
    })
}

// ------------------------------------------------------------------ DD2 and DD2b inputs

/// The L1 generator (`pinl1.rs` `Gen`): the seed `0x4C312026`, `g = (state >> 11) / 2^53`.
struct Gen(u64);

impl Gen {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

/// DD2's 4096 points of `[0, 2 pi)`: `x = g * 6.283185307179586` from the L1 generator at its seed (reading 4 of NOTES), with
/// `holon_closure::sincos::sincos` of each.
pub fn trig_points() -> Vec<(f64, f64, f64)> {
    let mut g = Gen(L1_SEED);
    let two_pi = 6.283185307179586f64;
    (0..4096)
        .map(|_| {
            let x = g.next() * two_pi;
            let (s, c) = sincos(x);
            (x, s, c)
        })
        .collect()
}

/// The 52 distinct `u` of scene 1's braid, as bits, in order of first occurrence over `k/24` (`k = 0..23`), `min((k+1)/24 + 0.01, 1)`
/// (`k = 0..23`), `(j + 0.5)/5` (`j = 0..4`): `u` of rod starts, rod ends and beads (`sections`, `grid.rs:318-342`).
pub fn braid_us() -> Vec<f64> {
    let mut us: Vec<f64> = Vec::new();
    let mut add = |u: f64| {
        if !us.iter().any(|x| x.to_bits() == u.to_bits()) {
            us.push(u);
        }
    };
    for k in 0..24 {
        add(k as f64 / 24.0);
    }
    for k in 0..24 {
        add(((k + 1) as f64 / 24.0 + 0.01).min(1.0));
    }
    for j in 0..5 {
        add((j as f64 + 0.5) / 5.0);
    }
    us
}

/// DD2b's 468 points: `dir` 0..2, `q` 0..2, the 52 `u` in [`braid_us`] order (index in the third field), and the three f64 of the real
/// `braid_pt` as bits.
pub fn braid_grid() -> Vec<(u32, u32, usize, [u64; 3])> {
    let us = braid_us();
    let mut out = Vec::new();
    for dir in 0..3u32 {
        for q in 0..3u32 {
            for (i, &u) in us.iter().enumerate() {
                let p = braid_pt(dir as usize, q as u64, u);
                out.push((dir, q, i, [p[0].to_bits(), p[1].to_bits(), p[2].to_bits()]));
            }
        }
    }
    out
}

/// Rows of a build as the gate compares them: `(tile, first, count, layer, screen, kind, pinned, coarse)`.
pub fn row_tuple(r: &Row) -> (u64, u32, u32, u8, u8, u8, u8, u8) {
    (r.tile, r.first, r.count, r.layer, r.screen, r.kind, r.pinned, r.coarse)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The poked state meets the three facts (asserted inside `poked_timeline`), and a build on it takes one frame and agrees with its timeline.
    #[test]
    fn the_poked_scene_is_the_poked_timeline() {
        let tl = poked_timeline();
        assert_eq!(tl.frames.len(), 3);
        assert_eq!(tl.frames[0].cells_fnv, poke_fnv());
        let mut r = D1Ref::new_poked();
        assert!(r.built() && !r.started());
        assert_eq!(r.cells_fnv(), Some(poke_fnv()));
        let mut d = Draw::new();
        r.build(&mut d, 1.0).expect("finite");
        assert_eq!(r.t_live(), 1);
        assert_eq!(r.cells_fnv(), Some(tl.frames[1].cells_fnv));
    }

    #[test]
    fn the_cell_is_the_literal() {
        assert_eq!(cell_units().to_bits(), CELL_BITS);
        assert_eq!(CULL_MIN.to_bits(), 0x3F94_7AE1_47AE_147B);
    }

    #[test]
    fn the_braid_grid_is_468_points_of_52_us() {
        assert_eq!(braid_us().len(), 52);
        let g = braid_grid();
        assert_eq!(g.len(), 468);
        assert!(g.iter().all(|p| p.3.iter().all(|b| f64::from_bits(*b).is_finite())));
    }

    #[test]
    fn the_settings_block_has_the_stated_offsets() {
        let t = Tile { id: TILE_SOLID, origin: [0.0, -0.0, 0.0], version: 1, layer: 10, screen: false, params: holon_draw::PARAMS_NEUTRAL, marks: Vec::new() };
        let b = Settings::of(&t).block();
        assert_eq!(u64::from_le_bytes(b[0..8].try_into().unwrap()), 0x5200_0100);
        assert_eq!((b[8], b[9]), (10, 0));
        assert_eq!(u64::from_le_bytes(b[0x18..0x20].try_into().unwrap()), (-0.0f64).to_bits());
        assert_eq!(f32::from_le_bytes(b[0x30..0x34].try_into().unwrap()), 1.0);
    }

    #[test]
    fn trig_points_cover_the_circle() {
        let p = trig_points();
        assert_eq!(p.len(), 4096);
        assert!(p.iter().all(|x| x.0 >= 0.0 && x.0 < 6.283185307179587));
    }

    /// The first frames of a started scene: the live walk is the timeline's, the two tiles are the solid and the shell, the digest folds.
    #[test]
    fn a_first_build_matches_its_timeline() {
        let mut r = D1Ref::new();
        let mut d = Draw::new();
        assert!(!r.built());
        let b = r.build(&mut d, 1.0).expect("finite weight");
        assert!(r.started() && r.built());
        assert_eq!(r.t_live(), 1);
        assert_eq!(r.cells_fnv(), Some(timeline().frames[1].cells_fnv));
        assert_eq!(b.settings[0].id, TILE_SOLID);
        assert!(b.prev_at_zero);
        assert_eq!(b.built.digest, b.built.frame_digest);
        assert!(r.build(&mut d, f64::NAN).is_none());
        assert_eq!(r.head().refusals, 0);
    }
}

//! Liquid water as molecules, computed: the surface of the drop, a slab of rigid TIP3P molecules
//! stepped by molecular dynamics ([`super::md`]) while it is on screen.
use super::md::{self, WaterMd};
use super::*;
use crate::view::{cells, View};
use holon_draw::ladder::Status;

/// Ångströms.
pub const UNIT: i32 = -10;
/// The rigid water molecule: O-H in Å, H-O-H in degrees.
pub const OH: f32 = 0.9572;
pub const HOH_DEG: f32 = 104.52;
/// Molecules per cubic Ångström in the liquid (33.4 per nm³).
pub const DENSITY: f64 = 0.0334;
/// Radii the atoms are DRAWN at (ball and stick), in Å.
pub const R_O: f32 = 0.50;
pub const R_H: f32 = 0.30;
const R_BOND: f32 = 0.11;
const SIDE: i32 = md::SIDE as i32;
const LAYERS: i32 = md::LAYERS as i32;
/// The slab the dynamics starts from: equilibrated by `examples/export_water.rs`.
const START: &str = include_str!("../../../data/water_slab.txt");
/// Dynamics time run for each second the scene is watched (ps), as steps of [`md::DT`], and the
/// most steps taken in one drawn frame.
pub const PS_PER_SECOND: f64 = 0.1;
const MAX_STEPS: usize = 8;
/// A hydrogen bond: the hydrogen is within this of the next oxygen (Å) and the O-H...O angle is
/// over 140 degrees.
pub const HBOND_REACH: f64 = 2.4;
const HBOND_COS: f64 = -0.766_044_443_118_978;
/// Molecules are dealt into tiles by distance from the point the zoom goes into, so that the
/// allocator can draw each tile's balls on the backend's full mesh or its cheap one by what a
/// pixel resolves THERE (the core prices a ball on the cheap mesh at its outline's shortfall,
/// 4.9% of its size). These are the ranks at which a new ring of tiles starts.
const RINGS: [usize; 4] = [0, 30, 75, 144];
const C_O: [u8; 4] = [204, 58, 50, 255];
const C_H: [u8; 4] = [236, 236, 232, 255];
const C_BOND: [u8; 4] = [150, 150, 146, 255];
const C_HBOND: [u8; 4] = [140, 205, 255, 235];

/// A molecule as drawn: its oxygen about the zoom's hydrogen, the hydrogens from it, and its
/// layer of the slab (0 is the surface).
#[derive(Clone, Copy)]
struct Mol {
    o: [f32; 3],
    h1: [f32; 3],
    h2: [f32; 3],
    layer: u8,
}

/// A hydrogen bond as drawn: from molecule `mol`'s hydrogen `h` (0 or 1) by `to`.
#[derive(Clone, Copy)]
struct Bond {
    mol: u32,
    h: u8,
    to: [f32; 3],
}

pub struct Water {
    md: WaterMd,
    mols: Vec<Mol>,
    bonds: Vec<Bond>,
    /// Molecule ranks, nearest the zoom's hydrogen first.
    order: Vec<usize>,
    /// The liquid's floor, a smooth sheet under the molecules.
    floor: Tile,
    /// The corner of the box about the zoom's hydrogen (Å): the box is drawn once there, and the
    /// liquid beyond it is the same box again, and again ([`Water::images`]).
    corner: [f64; 2],
    /// The box cut into `BLOCKS` by `BLOCKS` squares: the molecules and the bonds in each, so that
    /// a copy of the box is built only where the view is.
    blocks: Vec<Vec<usize>>,
    block_bonds: Vec<Vec<usize>>,
    /// Set by `tiles`, cleared by `advance`: the dynamics runs only while it is on screen.
    seen: bool,
    owed: f64,
}

/// The most marks the copies of the box may come to in one frame, and the most triangles
/// (a ball is 728 on the backend's full mesh and 100 on its cheap one, a flat square 2).
const IMAGE_BUDGET: usize = 60_000;
const IMAGE_TRIANGLES: usize = 1_600_000;
/// Squares a side the box is cut into for its copies.
const BLOCKS: i64 = 4;

fn add(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn dot(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

impl Water {
    /// The lattice spacing that gives the liquid's density (Å).
    pub fn spacing() -> f64 {
        md::spacing()
    }
    pub fn molecules(&self) -> usize {
        self.mols.len()
    }
    /// The dynamics, for the tests.
    pub fn dynamics(&self) -> &WaterMd {
        &self.md
    }
    pub fn dynamics_mut(&mut self) -> &mut WaterMd {
        &mut self.md
    }
    pub fn bonds(&self) -> usize {
        self.bonds.len()
    }

    pub fn new() -> Water {
        let md = WaterMd::from_text(START).expect("data/water_slab.txt parses");
        let side = md.side;
        let floor = tile(3, 0, vec![disc([0.0, 0.0, -20.0], 6000.0, shade(WATER, 1.05))]);
        let mut w = Water { mols: Vec::new(), bonds: Vec::new(), order: Vec::new(), floor, corner: [-0.5 * side; 2], blocks: vec![Vec::new(); (BLOCKS * BLOCKS) as usize], block_bonds: vec![Vec::new(); (BLOCKS * BLOCKS) as usize], seen: false, owed: 0.0, md };
        w.refresh();
        w
    }

    /// Draw the dynamics' present state: every molecule at the nearest image to the zoom's
    /// hydrogen (the first molecule's first hydrogen, which is the origin), its layer, the
    /// hydrogen bonds, and the box cut into blocks.
    fn refresh(&mut self) {
        let md = &self.md;
        let (l, a) = (md.side, Self::spacing());
        let s = md.r[1];
        let n = md.n;
        self.mols.clear();
        let mut zs: Vec<f64> = Vec::with_capacity(n);
        for m in 0..n {
            let o = md.r[3 * m];
            let mut d = [o[0] - s[0], o[1] - s[1], o[2] - s[2]];
            d[0] -= l * (d[0] / l).round();
            d[1] -= l * (d[1] / l).round();
            let of = [d[0] as f32, d[1] as f32, d[2] as f32];
            let rel = |k: usize| {
                let h = md.r[3 * m + k];
                [(h[0] - o[0]) as f32, (h[1] - o[1]) as f32, (h[2] - o[2]) as f32]
            };
            // the zoom's hydrogen is exactly the origin
            let h1 = if m == 0 { [-of[0], -of[1], -of[2]] } else { rel(1) };
            zs.push(o[2]);
            self.mols.push(Mol { o: of, h1, h2: rel(2), layer: 0 });
        }
        // layers: by depth below the surface, the mean height of the top eighth of the oxygens
        let mut top = zs.clone();
        top.sort_by(|x, y| y.total_cmp(x));
        let k = (n / 8).max(1);
        let surface = top[..k].iter().sum::<f64>() / k as f64;
        for (m, mol) in self.mols.iter_mut().enumerate() {
            mol.layer = (((surface - zs[m]) / a).floor().max(0.0) as i32).min(LAYERS - 1) as u8;
        }
        self.order = (0..n).collect();
        let near = |m: &Mol| dot(m.o, m.o);
        let mols = &self.mols;
        self.order.sort_by(|&x, &y| near(&mols[x]).total_cmp(&near(&mols[y])));
        // hydrogen bonds, among the pairs the dynamics already lists
        self.bonds.clear();
        for &(i, j) in md.pair_list() {
            let (i, j) = (i as usize, j as usize);
            let d = mols[i].o;
            let e = mols[j].o;
            let mut v = [e[0] - d[0], e[1] - d[1], e[2] - d[2]];
            v[0] -= l as f32 * (v[0] / l as f32).round();
            v[1] -= l as f32 * (v[1] / l as f32).round();
            if dot(v, v) > 3.6 * 3.6 {
                continue;
            }
            for (donor, acceptor, sign) in [(i, j, 1.0f32), (j, i, -1.0)] {
                let v = [sign * v[0], sign * v[1], sign * v[2]];
                for (h, rel) in [mols[donor].h1, mols[donor].h2].into_iter().enumerate() {
                    // from the hydrogen to the acceptor's oxygen; from the hydrogen to its own oxygen is -rel
                    let to = [v[0] - rel[0], v[1] - rel[1], v[2] - rel[2]];
                    let r2 = dot(to, to) as f64;
                    if r2 >= HBOND_REACH * HBOND_REACH || r2 < 1.0 {
                        continue;
                    }
                    let back = [-rel[0], -rel[1], -rel[2]];
                    let cos = dot(back, to) as f64 / (OH as f64 * r2.sqrt());
                    if cos < HBOND_COS {
                        self.bonds.push(Bond { mol: donor as u32, h: h as u8, to });
                    }
                }
                let _ = acceptor;
            }
        }
        // the box in blocks
        let side = l;
        for b in self.blocks.iter_mut().chain(self.block_bonds.iter_mut()) {
            b.clear();
        }
        let at = |p: [f32; 3]| {
            let c = |x: f32, lo: f64| (((x as f64 - lo) / side * BLOCKS as f64).floor() as i64).clamp(0, BLOCKS - 1);
            (c(p[0], self.corner[0]) + BLOCKS * c(p[1], self.corner[1])) as usize
        };
        for (i, m) in self.mols.iter().enumerate() {
            self.blocks[at(m.o)].push(i);
        }
        for (k, b) in self.bonds.iter().enumerate() {
            self.block_bonds[at(self.mols[b.mol as usize].o)].push(k);
        }
        // the floor under the liquid, a little below the wall
        let z = (md.floor - s[2] - 1.0) as f32;
        self.floor.marks[0].pos[2] = z;
    }

    /// THE LIQUID BEYOND THE PATCH. The slab is one patch of lattice, `SIDE` sites square; liquid
    /// water has no edge, so the same patch is drawn again at every place of its own lattice that
    /// the view shows, at rest, a square of it (a `BLOCKS`th of its side) at a time. How each
    /// square is drawn goes by what a pixel resolves there, in the eye's pixels to the molecules'
    /// spacing: 45 and over, every atom a ball, with its sticks; from 30, every atom a ball; from
    /// 20, the surface layer's atoms as balls and the layers under it as flat squares turned to
    /// the eye; from 12 (an oxygen is under 6 pixels, and a square that small is a dot), every
    /// atom of the surface and the oxygens under it as flat squares; from 8, the oxygens of the
    /// top two layers; under that the surface's oxygens alone, fading out toward 5, where an
    /// oxygen is a pixel and a half and the liquid is the smooth sheet beneath. If the whole
    /// would pass the budget of marks or of triangles the steps are taken sooner. With `all` the
    /// patch itself is drawn this way too (it is, once its own balls would be under 6 pixels, so
    /// that the patch does not stand out from the liquid about it).
    fn images(&self, out: &mut Vec<Tile>, view: &View, all: bool) {
        let side = self.md.side;
        let sites = SIDE as f64 / BLOCKS as f64; // molecules' spacings to a square's side
        let (lo, hi) = (view.eye_px(5.0), view.eye_px(7.0));
        let own = |i: i64, j: i64| (0..BLOCKS).contains(&i) && (0..BLOCKS).contains(&j);
        let Some(squares) = cells(view, 0.0, self.corner, side / BLOCKS as f64, sites * lo, 24.0, 8_000, &|i, j| all || !own(i, j)) else { return };
        let squares = squares.cells;
        if squares.is_empty() {
            return;
        }
        // an atom as a flat square of its ball's area, turned to face the eye's side and
        // lengthened along the line of sight so that it is square on screen
        let tilt = view.pitch.sin().abs().max(0.25) as f32;
        let turn = (view.yaw + std::f64::consts::FRAC_PI_2) as f32;
        let flat = |p: [f32; 3], r: f32, c: [u8; 4]| {
            let mut m = quad(p, 1.77 * r, 1.77 * r / tilt, c);
            m.angle = turn;
            m
        };
        // the steps, taken sooner (by `k`) while the whole is over the budget
        let which = |c: &crate::view::Cell| (c.i.rem_euclid(BLOCKS) + BLOCKS * c.j.rem_euclid(BLOCKS)) as usize;
        let tier = |w: f64, k: f64| if w >= 45.0 * k { 0usize } else if w >= 30.0 * k { 1 } else if w >= 20.0 * k { 2 } else if w >= 12.0 * k { 3 } else if w >= 8.0 * k { 4 } else { 5 };
        let layers = |t: usize| [LAYERS as u8, LAYERS as u8, LAYERS as u8, LAYERS as u8, 2, 1][t];
        // (triangles, marks) of a square drawn at a step
        let cost = |c: &crate::view::Cell, t: usize| {
            let b = &self.blocks[which(c)];
            let drawn = b.iter().filter(|&&i| self.mols[i].layer < layers(t)).count();
            let top = b.iter().filter(|&&i| self.mols[i].layer == 0).count();
            let ball = if c.long / sites / view.dpr >= 60.0 { 3 * 728 } else { 300 };
            match t {
                0 => (drawn * (ball + 64), 5 * drawn),
                1 => (drawn * ball, 3 * drawn),
                2 => (top * ball + (drawn - top) * 6, 3 * drawn),
                3 => (2 * (drawn + 2 * top), drawn + 2 * top),
                _ => (2 * drawn, drawn),
            }
        };
        let spacing = |c: &crate::view::Cell| c.short / sites / view.dpr;
        let within = |k: f64| {
            let (mut triangles, mut marks) = (0usize, 0usize);
            for c in &squares {
                let (t, m) = cost(c, tier(spacing(c), k));
                triangles += t;
                marks += m;
            }
            triangles <= IMAGE_TRIANGLES && marks <= IMAGE_BUDGET
        };
        let k = [1.0, 1.25, 1.5, 2.25, 3.4, 5.0, 1.0e9].into_iter().find(|k| within(*k)).unwrap_or(1.0e9);
        // few tiles, whatever the number of squares: balls near and far (so that the allocator
        // can put the far ones on the cheap mesh), their sticks, and one of flat squares a step
        let (mut near, mut far, mut sticks, mut bonds) = (Vec::new(), Vec::new(), Vec::new(), Vec::new());
        let mut flats: [Vec<Instance>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut spent = 0usize;
        for c in &squares {
            let w = spacing(c);
            let t = tier(w, k);
            spent += cost(c, t).1;
            if spent > IMAGE_BUDGET {
                break;
            }
            let off = [(c.i.div_euclid(BLOCKS) as f64 * side) as f32, (c.j.div_euclid(BLOCKS) as f64 * side) as f32, 0.0];
            let seen = ramp(c.short / sites, lo, hi);
            if t <= 1 {
                for &k in &self.block_bonds[which(c)] {
                    let b = &self.bonds[k];
                    if self.mols[b.mol as usize].layer < layers(t) {
                        bonds.push(hbond(&self.mols[b.mol as usize], b, off));
                    }
                }
            }
            for &i in self.blocks[which(c)].iter().filter(|&&i| self.mols[i].layer < layers(t)) {
                let m = &self.mols[i];
                let (o, h1, h2) = (add(m.o, off), add(add(m.o, m.h1), off), add(add(m.o, m.h2), off));
                if t <= 1 || (t == 2 && m.layer == 0) {
                    let mut none = Vec::new();
                    let balls = if c.long / sites / view.dpr >= 60.0 { &mut near } else { &mut far };
                    molecule(balls, if t == 0 { &mut sticks } else { &mut none }, o, h1, h2);
                } else {
                    flats[t - 2].push(flat(o, R_O, alpha(C_O, seen)));
                    if t == 2 || (t == 3 && m.layer == 0) {
                        flats[t - 2].push(flat(h1, R_H, alpha(C_H, seen)));
                        flats[t - 2].push(flat(h2, R_H, alpha(C_H, seen)));
                    }
                }
            }
        }
        if !bonds.is_empty() {
            out.push(faded(thin(tile(1010, 1, bonds)), 1.0));
        }
        for (id, marks) in [(1000u64, near), (1001, far), (1002, sticks)].into_iter().chain(flats.into_iter().enumerate().map(|(t, m)| (1003 + t as u64, m))) {
            if !marks.is_empty() {
                out.push(tile(id, 1, marks));
            }
        }
    }
}

impl Default for Water {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Water {
    /// Story scene 9, atoms and molecules.
    fn story(&self) -> &'static [u8] {
        &[9]
    }
    fn name(&self) -> &'static str {
        "liquid water, molecule by molecule"
    }
    fn unit(&self) -> i32 {
        UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "Computed as you watch by this crate's own molecular dynamics (micro/md.rs): 144 rigid TIP3P molecules (Jorgensen and others, 1983: O-H 0.9572 Å, H-O-H 104.52°, charges -0.834 and +0.417, a Lennard-Jones centre on the oxygen), stepped at 2.5 fs by leapfrog with SHAKE holding the bonds, every pair force shifted to zero at 6 Å, a Berendsen bath at 300 K, in a box 1.86 nm across, periodic across and walled below and above. It starts from the slab this same code equilibrated for 25 ps (data/water_slab.txt, written by examples/export_water.rs) and runs 0.1 ps for every second watched. The box starts at the liquid's 33.4 molecules per nm³ across (3.1 Å a molecule) and settles in depth; it is repeated over all the view shows, so its copies move together. Pale lines are hydrogen bonds (hydrogen within 2.4 Å of an oxygen, angle over 140°), found every frame. Atoms are drawn as balls of 0.5 and 0.3 Å. Exact in that model, not a prediction of experiment."
    }
    fn span(&self) -> (f64, f64) {
        (-9.0 - VIEW_DECADES, -7.5 - VIEW_DECADES)
    }
    fn advance(&mut self, dt: f64) {
        if self.seen && dt.is_finite() && dt > 0.0 {
            self.owed += dt.min(0.1) * PS_PER_SECOND / md::DT;
            let steps = (self.owed.floor() as usize).min(MAX_STEPS);
            self.owed = (self.owed - steps as f64).min(1.0);
            if steps > 0 {
                for _ in 0..steps {
                    self.md.step(md::DT);
                }
                self.refresh();
            }
        }
        self.seen = false;
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        self.tiles_in(z, clock, alpha, &View::standard(z, UNIT))
    }
    fn tiles_in(&mut self, z: f64, _clock: f64, _alpha: f64, view: &View) -> Vec<Tile> {
        self.seen = true;
        // a stick is 0.22 Å across: drawn while a pixel resolves it
        let sticks = 2.0e-10 * R_BOND as f64 / 10f64.powf(z) >= 1.0;
        // the liquid under the molecules, a smooth sheet as far as the view goes
        let mut floor = self.floor.clone();
        floor.marks[0].size[0] = (3.0e4 * view.px).max(6000.0) as f32;
        let mut out = vec![floor];
        // the molecules fade into that sheet as their spacing nears five of the eye's pixels,
        // where an oxygen is a pixel and a half across
        let seen = ramp(Self::spacing() / view.px, view.eye_px(5.0), view.eye_px(7.0));
        if seen <= 0.0 {
            return out;
        }
        // the box's own molecules are balls while a ball is 6 of the eye's pixels and more
        // (a spacing of 20); under that the box is drawn as the liquid about it is
        let own = Self::spacing() / view.px / view.dpr >= 20.0;
        if own {
            for k in 0..RINGS.len() - 1 {
                let (mut balls, mut rods) = (Vec::with_capacity(3 * (RINGS[k + 1] - RINGS[k])), Vec::with_capacity(2 * (RINGS[k + 1] - RINGS[k])));
                for &i in &self.order[RINGS[k]..RINGS[k + 1]] {
                    let m = &self.mols[i];
                    molecule(&mut balls, &mut rods, m.o, add(m.o, m.h1), add(m.o, m.h2));
                }
                out.push(faded(tile(10 + k as u64, 0, balls), seen));
                if sticks {
                    out.push(faded(tile(20 + k as u64, 0, rods), seen));
                }
            }
            if sticks && !self.bonds.is_empty() {
                let lines = self.bonds.iter().map(|b| hbond(&self.mols[b.mol as usize], b, [0.0; 3])).collect();
                out.push(faded(thin(tile(30, 0, lines)), seen));
            }
        }
        // and the liquid beyond the box
        self.images(&mut out, view, !own);
        out
    }
}

/// A hydrogen bond's line, the box's copy at `off`.
fn hbond(m: &Mol, b: &Bond, off: [f32; 3]) -> Instance {
    let h = if b.h == 0 { m.h1 } else { m.h2 };
    let from = add(add(m.o, h), off);
    line(from, add(from, b.to), 0.07, C_HBOND)
}

/// One molecule's marks: three balls into one tile's list and two sticks into another's.
/// They are in separate tiles because the core prices a rod on the cheap mesh by its LENGTH
/// (7.6% of the bond, not of the stick's width), which would hold a tile of balls on the full
/// mesh half a decade longer than the balls need.
fn molecule(balls: &mut Vec<Instance>, sticks: &mut Vec<Instance>, o: [f32; 3], h1: [f32; 3], h2: [f32; 3]) {
    balls.push(sphere(o, R_O, C_O));
    balls.push(sphere(h1, R_H, C_H));
    balls.push(sphere(h2, R_H, C_H));
    sticks.push(rod(o, h1, R_BOND, C_BOND));
    sticks.push(rod(o, h2, R_BOND, C_BOND));
}

#[cfg(test)]
pub(super) fn geometry(w: &Water, i: usize) -> (f32, f32, f32) {
    let m = &w.mols[i];
    let (a, b) = (m.h1, m.h2);
    let (la, lb) = (dot(a, a).sqrt(), dot(b, b).sqrt());
    (la, lb, (dot(a, b) / (la * lb)).acos().to_degrees())
}
#[cfg(test)]
pub(super) fn oxygen(w: &Water, i: usize) -> [f32; 3] {
    w.mols[i].o
}

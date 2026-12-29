//! `holon-draw-fluid`: the smooth picture of a fluid that an engine moves in cells.
//!
//! The engine hands over STATES: the numbers of its cells at a time of the water. The page asks for a PICTURE sixty
//! times a second. Between the two stand three steps, and nothing else:
//!
//! 1. [`play`]: which time of the water to show. The engine is uneven, the picture is not.
//! 2. [`Fluid::cells_at`]: the cells at that time, on a cubic through the states beside it that never leaves the two
//!    states it lies between (Fritsch and Carlson, SIAM J. Numer. Anal. 17, 238 (1980); Fritsch and Butland's mean).
//! 3. [`shape`] and [`picture`]: the surface that leaves each cell its own share, drawn on 64 x 64 x 64 places.
//!
//! # What it refuses
//!
//! It moves nothing by itself. A state that stands still gives one picture for ever: the page's rule is that nothing
//! drawn moves unless the engine's numbers do. It adds no wave, no drop and no noise. It changes no number of the
//! engine: what it smooths is the picture, and the water never sees it.
//!
//! # The picture
//!
//! Two pictures of 512 x 512 places of four half floats, the 64 slices of the cube as 8 x 8 tiles: slice z is tile
//! (z mod 8, z div 8), x along a row. The water page's drawer (`docs/water-cube/cube-draw.js`) reads them.
//!
//! * phase: the liquid's share, the ice's share, the liquid's part of the two, the temperature in K;
//! * white: how white the air and the steam at the place are, how white the water at the place is, how much of the
//!   surface there froth covers, and the froth's body: 1/2 at its lower edge and 1/16 more for each place up from it.
//!
//! Water, steam and ice are clear; drops, bubbles and crystals among them are white. The engine tells how white a cell
//! is by its shares and its speed (`docs/water-cube/beat-engine.js`), from 0 to 1: what a layer as deep as the cell is
//! wide throws back. The picture holds the same number for a layer one place deep, so that the drawer can follow
//! light through it. Thrown water that the picture draws as a surface is water there and no spray.
//!
//! The boundary is `abi.rs`: plain `extern "C"` numbers and buffers, as `holon-draw`'s own.
pub mod abi;
pub mod picture;
pub mod play;
pub mod shape;

use picture::Work;
use play::Play;
use std::collections::VecDeque;

/// Places along a side of the picture, and along a side of its sheet of tiles.
pub const NF: usize = 64;
pub const ATLAS: usize = 512;
/// The numbers of a cell in a state, one after another, each for all cells: the liquid's and the ice's share of the
/// cell, the temperature in K (0 for a cell that holds no water), how white the drops and crystals in its steam make
/// it, how white the water thrown into its air makes it, the metres of air in the froth on its column's water, how
/// white the bubbles in its water make it, and how its parts lie ([`lies`]).
pub const LANES: usize = 8;
pub const LIQUID: usize = 0;
pub const ICE: usize = 1;
pub const WARMTH: usize = 2;
pub const MIST: usize = 3;
pub const THROWN: usize = 4;
pub const FROTH: usize = 5;
pub const BUBBLES: usize = 6;
pub const LIES: usize = 7;

/// The cells at the time shown hold what [`lies`] says as four numbers instead: the floor's, and the ice's side along
/// x, y and z.
pub const FLOOR: usize = 7;
pub const SIDE: usize = 8;
const SHOWN: usize = 11;

/// How a cell's parts lie, in one number: 1 where the dense part lies on the cell's floor, plus 2 times the ice's
/// side: 0 for none told, else 1 to 6 for the low and the high side along x, y and z.
pub fn lies(floor: bool, side: u32) -> f32 {
    (floor as u32 + 2 * side) as f32
}

/// What [`lies`] put in one number: the floor's, and the ice's side.
fn parts(lies: f32) -> [f32; 4] {
    let k = lies as u32;
    let mut o = [(k & 1) as f32, 0.0, 0.0, 0.0];
    if (2..14).contains(&k) {
        let side = k / 2 - 1;
        o[1 + side as usize / 2] = if side % 2 == 0 { -1.0 } else { 1.0 };
    }
    o
}

/// The most states kept. The engine is asked for thirty a second and runs under a second ahead.
const KEEP: usize = 64;

struct State {
    time: f64,
    cells: Vec<f32>,
}

/// One cube of water between its engine and its picture.
pub struct Fluid {
    pub n: usize,
    /// How deep a cell is, m.
    deep: f32,
    pub play: Play,
    states: VecDeque<State>,
    spare: Vec<Vec<f32>>,
    /// The state being written by the engine's side, and the cells at the time shown (see [`FLOOR`]).
    pub next: Vec<f32>,
    pub now: Vec<f32>,
    work: Work,
    /// Whether the picture of the air holds anything.
    air: bool,
    /// The two pictures: a place is two words of two half floats, the first in the low half.
    pub phase: Vec<u32>,
    pub over: Vec<u32>,
}

impl Fluid {
    /// A cube of `n` cells a side whose cells are `deep` metres deep.
    pub fn new(n: usize, deep: f32) -> Fluid {
        let len = LANES * n * n * n;
        Fluid {
            n,
            deep: deep.max(1.0),
            play: Play::new(0.0),
            states: VecDeque::new(),
            spare: Vec::new(),
            next: vec![0.0; len],
            now: vec![0.0; SHOWN * n * n * n],
            work: Work::new(n),
            air: true,
            phase: vec![0; ATLAS * ATLAS * 2],
            over: vec![0; ATLAS * ATLAS * 2],
        }
    }

    /// The state in `next` is the water's at `time`, reached with `work` seconds of the engine's work in all. A time
    /// that does not pass the last one's takes its place.
    pub fn put(&mut self, time: f64, work: f64) -> usize {
        let first = self.states.is_empty();
        while self.states.back().is_some_and(|s| time <= s.time) || self.states.len() >= KEEP {
            let s = self.states.pop_back().unwrap();
            self.spare.push(s.cells);
        }
        let len = self.next.len();
        let mut cells = self.spare.pop().unwrap_or_else(|| vec![0.0; len]);
        cells.copy_from_slice(&self.next);
        self.states.push_back(State { time, cells });
        if first {
            self.play = Play::new(time);
        }
        self.play.got(time, work);
        self.states.len()
    }

    /// The page's clock goes on by `dt` seconds. Gives the water's time to draw.
    pub fn tick(&mut self, dt: f64, pace: f64) -> f64 {
        let at = self.play.tick(dt, pace);
        // one state before the two that hold the time is kept: the cubic asks for it
        while self.states.len() > 3 && self.states[2].time <= at {
            let s = self.states.pop_front().unwrap();
            self.spare.push(s.cells);
        }
        at
    }

    /// The cells at the water's time `t`, into `now`. False where no state has come.
    pub fn cells_at(&mut self, t: f64) -> bool {
        let count = self.states.len();
        if count == 0 {
            return false;
        }
        let nc = self.n * self.n * self.n;
        let i = (0..count).rev().find(|&i| self.states[i].time <= t).unwrap_or(0);
        if i + 1 >= count || t <= self.states[i].time {
            let cells = &self.states[i].cells;
            self.now[..LIES * nc].copy_from_slice(&cells[..LIES * nc]);
            for (c, &k) in cells[LIES * nc..].iter().enumerate() {
                for (a, v) in parts(k).into_iter().enumerate() {
                    self.now[(FLOOR + a) * nc + c] = v;
                }
            }
            return true;
        }
        let (a, b) = (&self.states[i], &self.states[i + 1]);
        let h = b.time - a.time;
        let u = ((t - a.time) / h) as f32;
        let before = (i > 0).then(|| &self.states[i - 1]);
        let after = (i + 2 < count).then(|| &self.states[i + 2]);
        for lane in [LIQUID, ICE] {
            let r = lane * nc..(lane + 1) * nc;
            let (y0, y1) = (&a.cells[r.clone()], &b.cells[r.clone()]);
            let ym = before.map(|s| (&s.cells[r.clone()], (a.time - s.time) as f32));
            let yp = after.map(|s| (&s.cells[r.clone()], (s.time - b.time) as f32));
            curve(y0, y1, ym, yp, h as f32, u, &mut self.now[r]);
        }
        let (x, y) = (&a.cells[WARMTH * nc..], &b.cells[WARMTH * nc..]);
        for (c, o) in self.now[WARMTH * nc..(WARMTH + 1) * nc].iter_mut().enumerate() {
            let (p, q) = (x[c], y[c]);
            *o = if p <= 0.0 { q } else if q <= 0.0 { p } else { p + u * (q - p) };
        }
        let r = MIST * nc..LIES * nc;
        for ((o, p), q) in self.now[r.clone()].iter_mut().zip(&a.cells[r.clone()]).zip(&b.cells[r]) {
            *o = p + u * (q - p);
        }
        // a cell with the surface in it tells no white. One that is more than half water tells none of its air, and
        // one that is less tells none of its water. Where a cell tells in one of the two states alone, that holds
        for c in 0..nc {
            let tells = |s: &State| {
                let clear = s.cells[LIES * nc + c] as u32 % 2 == 1;
                (!clear).then_some(s.cells[LIQUID * nc + c] + s.cells[ICE * nc + c] >= 0.5)
            };
            let (p, q) = (tells(a), tells(b));
            if p == q {
                continue;
            }
            for (lane, water) in [(MIST, false), (THROWN, false), (BUBBLES, true)] {
                if p == Some(water) {
                    self.now[lane * nc + c] = a.cells[lane * nc + c];
                } else if q == Some(water) {
                    self.now[lane * nc + c] = b.cells[lane * nc + c];
                }
            }
        }
        for (c, (&p, &q)) in a.cells[LIES * nc..].iter().zip(&b.cells[LIES * nc..]).enumerate() {
            let (p, q) = (parts(p), parts(q));
            for a in 0..4 {
                self.now[(FLOOR + a) * nc + c] = p[a] + u * (q[a] - p[a]);
            }
        }
        true
    }

    /// Draws the picture of the cells in `now`. `one` says that liquid and vapour are one fluid and no surface parts
    /// them. Gives 1 where the picture of the water was drawn, and 2 more where that of the air was.
    pub fn draw(&mut self, one: bool) -> u32 {
        let had = self.air;
        self.air = self.work.draw(&self.now, self.deep, one, had, &mut self.phase, &mut self.over);
        1 + if self.air || had { 2 } else { 0 }
    }

    /// The picture at the time the clock shows.
    pub fn draw_now(&mut self, one: bool) -> u32 {
        if self.cells_at(self.play.at) {
            self.draw(one)
        } else {
            0
        }
    }

    /// The planes the last picture's surface was drawn from.
    pub fn planes(&self) -> &[shape::Piece] {
        &self.work.water
    }
}

/// The cubic from `y0` to `y1`, `h` seconds apart, at the part `u` of the way. Its slopes at the two ends are the
/// weighed harmonic mean of the slopes beside them, and 0 where those part ways, so it never leaves the two values.
/// It is formed as `y0` and what is added to it: a cell that stands is its own number to the bit.
fn curve(y0: &[f32], y1: &[f32], ym: Option<(&[f32], f32)>, yp: Option<(&[f32], f32)>, h: f32, u: f32, out: &mut [f32]) {
    let v = 1.0 - u;
    let way = u * u * (3.0 - 2.0 * u);
    let (h10, h11) = (u * v * v * h, -u * u * v * h);
    let mean = |a: f32, b: f32, ha: f32, hb: f32| {
        // over hb the slope is b, over ha it is a
        let (wa, wb) = (2.0 * hb + ha, hb + 2.0 * ha);
        let p = a * b;
        let m = (wa + wb) * p / (wa * b + wb * a);
        if p > 0.0 { m } else { 0.0 }
    };
    let n = out.len();
    let (y0, y1) = (&y0[..n], &y1[..n]);
    for c in 0..n {
        let d = (y1[c] - y0[c]) / h;
        let m0 = match ym {
            Some((y, k)) => mean((y0[c] - y[c]) / k, d, k, h),
            None => d,
        };
        let m1 = match yp {
            Some((y, k)) => mean(d, (y[c] - y1[c]) / k, h, k),
            None => d,
        };
        out[c] = y0[c] + (way * (y1[c] - y0[c]) + h10 * m0 + h11 * m1);
    }
}

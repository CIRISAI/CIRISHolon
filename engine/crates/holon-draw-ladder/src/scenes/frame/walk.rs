//! The frame's own walk on the grid: a particle that, each frame, travels and is then read.
//!
//! One space dimension, one cell per step. A thing on the grid carries two amplitudes in every
//! cell, one for a right-mover and one for a left-mover. A frame has two halves (scene 3 of the
//! story): in the first half, travel, a right-mover moves one cell right and a left-mover one cell
//! left, so nothing is ever more than `t` cells from where it began after `t` frames (light moves
//! one cell every frame, and nothing goes faster); in the second half, the read, a fixed unitary
//! coin mixes the two movers in each cell. This is the discrete-time Dirac walk of D'Ariano and
//! Perinotti, and with the coin below (`a = cos(theta)`, `b = sin(theta)`) the Hadamard walk of
//! Aharonov, Davidovich and Zagury at `theta = pi/4`. Konno's limit law fixes its spread:
//! `<x^2> / t^2 -> 1 - sqrt(1 - a^2)`, which the tests hold.
//!
//! The amplitudes are plain `f64` pairs, stepped in a fixed order, so the same number of frames
//! always gives the same bits, on every target. A step costs a few multiplies per cell of the
//! lattice (601 cells), far under a millisecond.

/// Half the lattice width, in cells: the walk is exact until the light cone reaches this far.
pub const HALF_WIDTH: usize = 300;
/// Lattice cells.
pub const WIDTH: usize = 2 * HALF_WIDTH + 1;
/// The coin: `a = cos(theta)` is the amplitude that a mover goes on as it was. `a = 0.9` keeps
/// the bulk of the amplitude well inside the light cone, with its edge lobes near `0.9 t`.
pub const COIN_A: f64 = 0.9;

/// One cell's two amplitudes: `[re, im]` of the right-mover and of the left-mover.
#[derive(Clone, Copy, Default)]
struct Cell {
    r: [f64; 2],
    l: [f64; 2],
}

/// The walk: amplitudes on the lattice, the frames taken, and the densities of the last frames.
pub struct Walk {
    a: f64,
    b: f64,
    cells: Vec<Cell>,
    scratch: Vec<Cell>,
    t: u64,
    /// The densities `[right, left]` of the frames already taken, newest last; at most `keep`.
    history: std::collections::VecDeque<Vec<[f32; 2]>>,
    keep: usize,
}

impl Walk {
    /// A walk with coin `a` (clamped to `[0, 1]`), the thing at cell zero in the state
    /// `(right, left) = (1, i) / sqrt 2` (which keeps the spread symmetric), keeping the
    /// densities of the last `keep` frames.
    pub fn new(a: f64, keep: usize) -> Walk {
        let a = a.clamp(0.0, 1.0);
        let mut w = Walk {
            a,
            b: (1.0 - a * a).sqrt(),
            cells: vec![Cell::default(); WIDTH],
            scratch: vec![Cell::default(); WIDTH],
            t: 0,
            history: std::collections::VecDeque::new(),
            keep,
        };
        w.reset();
        w
    }
    /// Back to one thing in one cell at frame zero.
    pub fn reset(&mut self) {
        for c in self.cells.iter_mut() {
            *c = Cell::default();
        }
        let h = std::f64::consts::FRAC_1_SQRT_2;
        self.cells[HALF_WIDTH] = Cell { r: [h, 0.0], l: [0.0, h] };
        self.t = 0;
        self.history.clear();
        self.push_history();
    }
    fn push_history(&mut self) {
        if self.keep == 0 {
            return;
        }
        let mut row = if self.history.len() >= self.keep { self.history.pop_front().unwrap() } else { Vec::with_capacity(WIDTH) };
        row.clear();
        row.extend(self.cells.iter().map(|c| [(c.r[0] * c.r[0] + c.r[1] * c.r[1]) as f32, (c.l[0] * c.l[0] + c.l[1] * c.l[1]) as f32]));
        self.history.push_back(row);
    }
    /// Frames taken.
    pub fn frames(&self) -> u64 {
        self.t
    }
    /// True once the light cone has reached the lattice's edge: the walk stays exact only until then.
    pub fn full(&self) -> bool {
        self.t as usize >= HALF_WIDTH
    }
    /// One frame: travel, then read.
    pub fn step(&mut self) {
        if self.full() {
            self.reset();
        }
        let (a, b) = (self.a, self.b);
        // the read: the coin mixes the two movers of each cell
        for c in self.cells.iter_mut() {
            let r = [a * c.r[0] + b * c.l[0], a * c.r[1] + b * c.l[1]];
            let l = [b * c.r[0] - a * c.l[0], b * c.r[1] - a * c.l[1]];
            c.r = r;
            c.l = l;
        }
        // the travel: right-movers one cell right, left-movers one cell left, nothing farther
        for c in self.scratch.iter_mut() {
            *c = Cell::default();
        }
        for j in 0..WIDTH {
            if j + 1 < WIDTH {
                self.scratch[j + 1].r = self.cells[j].r;
            }
            if j > 0 {
                self.scratch[j - 1].l = self.cells[j].l;
            }
        }
        std::mem::swap(&mut self.cells, &mut self.scratch);
        self.t += 1;
        self.push_history();
    }
    /// The densities `[right, left]` at cell `j` (zero is where it began), now.
    pub fn density(&self, j: i64) -> [f64; 2] {
        let i = j + HALF_WIDTH as i64;
        if i < 0 || i >= WIDTH as i64 {
            return [0.0, 0.0];
        }
        let c = &self.cells[i as usize];
        [c.r[0] * c.r[0] + c.r[1] * c.r[1], c.l[0] * c.l[0] + c.l[1] * c.l[1]]
    }
    /// The densities of every cell `age` frames ago (zero is now), cell `j` at index `j + HALF_WIDTH`.
    pub fn row(&self, age: usize) -> Option<&[[f32; 2]]> {
        let n = self.history.len();
        if age >= n {
            return None;
        }
        self.history.get(n - 1 - age).map(|v| v.as_slice())
    }
    /// How many rows of history are held (at most `keep`, at most one more than the frames taken).
    pub fn held(&self) -> usize {
        self.history.len()
    }
    /// The total density: one, to rounding, at every frame (the walk is unitary).
    pub fn norm(&self) -> f64 {
        self.cells.iter().map(|c| c.r[0] * c.r[0] + c.r[1] * c.r[1] + c.l[0] * c.l[0] + c.l[1] * c.l[1]).sum()
    }
    /// The mean of `j^2` under the density.
    pub fn second_moment(&self) -> f64 {
        self.cells
            .iter()
            .enumerate()
            .map(|(i, c)| {
                let j = i as f64 - HALF_WIDTH as f64;
                j * j * (c.r[0] * c.r[0] + c.r[1] * c.r[1] + c.l[0] * c.l[0] + c.l[1] * c.l[1])
            })
            .sum()
    }
    /// The farthest cell, either way, that holds any amplitude at all.
    pub fn reach(&self) -> i64 {
        let mut far = 0i64;
        for (i, c) in self.cells.iter().enumerate() {
            if c.r[0] != 0.0 || c.r[1] != 0.0 || c.l[0] != 0.0 || c.l[1] != 0.0 {
                far = far.max((i as i64 - HALF_WIDTH as i64).abs());
            }
        }
        far
    }
}

/// Columns the log-time picture of the walk keeps (scene 2).
pub const BINS: usize = 64;

/// The walk seen in powers of ten of frames (scene 2): one row each time the count of frames has
/// grown by a twentieth of a decade, each a density over `x / t` (the fraction of the way to the
/// edge of the light cone) in [`BINS`] bins, as `[total, share of right-movers]`.
pub struct CountedWalk {
    pub walk: Walk,
    rows: Vec<(u64, Vec<[f32; 2]>)>,
}

impl CountedWalk {
    pub fn new() -> CountedWalk {
        let mut c = CountedWalk { walk: Walk::new(COIN_A, 0), rows: Vec::new() };
        c.snapshot();
        c
    }
    pub fn frames(&self) -> u64 {
        self.walk.frames()
    }
    pub fn rows(&self) -> &[(u64, Vec<[f32; 2]>)] {
        &self.rows
    }
    /// The density of the walk now over `x / t`, binned: `[total, right share]` per bin.
    pub fn profile(&self) -> Vec<[f32; 2]> {
        let t = self.walk.frames().max(1) as f64;
        let mut tot = vec![0.0f64; BINS];
        let mut rs = vec![0.0f64; BINS];
        let lo = -(t as i64);
        for j in lo..=t as i64 {
            let d = self.walk.density(j);
            let u = (j as f64 / t + 1.0) * 0.5; // 0..1 across the cone
            let k = ((u * BINS as f64) as usize).min(BINS - 1);
            tot[k] += d[0] + d[1];
            rs[k] += d[0];
        }
        // density per unit of u: divide by the bin's share of the cone (cells in it), so a bin is
        // an average over its cells, and bins are comparable at every count
        let per = (2.0 * t + 1.0) / BINS as f64;
        (0..BINS).map(|k| [(tot[k] / per) as f32, if tot[k] > 0.0 { (rs[k] / tot[k]) as f32 } else { 0.5 }]).collect()
    }
    fn snapshot(&mut self) {
        let t = self.walk.frames();
        self.rows.push((t, self.profile()));
    }
    /// One frame, and a row kept when the count has grown by a twentieth of a decade.
    pub fn step(&mut self) {
        let before = self.walk.frames();
        self.walk.step();
        if self.walk.frames() < before {
            self.rows.clear();
            self.snapshot();
            return;
        }
        let t = self.walk.frames();
        let last = self.rows.last().map_or(0, |r| r.0);
        if last == 0 || (t as f64).log10() - (last as f64).log10() >= 0.05 || t <= 12 {
            self.snapshot();
        }
    }
}

impl Default for CountedWalk {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_walk_is_unitary_and_never_outruns_light() {
        let mut w = Walk::new(COIN_A, 8);
        for t in 1..=150u64 {
            w.step();
            assert!((w.norm() - 1.0).abs() < 1e-12, "norm at frame {t}: {}", w.norm());
            assert!(w.reach() <= t as i64, "amplitude {} cells out after {t} frames", w.reach());
        }
        assert!(w.reach() >= 148, "the amplitude does reach the light cone's edge: {}", w.reach());
    }

    #[test]
    fn the_spread_is_konnos() {
        // <x^2> / t^2 -> 1 - sqrt(1 - a^2), at the Hadamard coin and at the scene's own
        for a in [std::f64::consts::FRAC_1_SQRT_2, COIN_A, 0.5] {
            let mut w = Walk::new(a, 0);
            for _ in 0..180 {
                w.step();
            }
            let got = w.second_moment() / (180.0 * 180.0);
            let want = 1.0 - (1.0 - a * a).sqrt();
            assert!((got - want).abs() < 0.02 * want, "a = {a}: {got} against {want}");
        }
    }

    #[test]
    fn the_spread_is_left_right_symmetric() {
        let mut w = Walk::new(COIN_A, 0);
        for _ in 0..90 {
            w.step();
        }
        for j in 1..=90 {
            let (p, m) = (w.density(j), w.density(-j));
            assert!(((p[0] + p[1]) - (m[0] + m[1])).abs() < 1e-12, "cell {j}");
        }
    }

    #[test]
    fn the_walk_is_deterministic_and_restarts_at_the_lattice_edge() {
        let (mut a, mut b) = (Walk::new(COIN_A, 4), Walk::new(COIN_A, 4));
        for _ in 0..77 {
            a.step();
            b.step();
        }
        for j in -80..=80 {
            assert_eq!(a.density(j)[0].to_bits(), b.density(j)[0].to_bits());
        }
        for _ in 0..(HALF_WIDTH + 5) {
            a.step();
        }
        assert!(a.frames() < HALF_WIDTH as u64, "restarted");
        assert!((a.norm() - 1.0).abs() < 1e-12);
    }

    #[test]
    fn history_holds_the_last_frames() {
        let mut w = Walk::new(COIN_A, 5);
        for _ in 0..10 {
            w.step();
        }
        assert_eq!(w.held(), 5);
        let now = w.row(0).unwrap();
        let d = w.density(3);
        assert_eq!(now[HALF_WIDTH + 3][0], d[0] as f32);
        assert!(w.row(5).is_none());
    }

    #[test]
    fn counted_rows_gain_one_per_twentieth_decade() {
        let mut c = CountedWalk::new();
        for _ in 0..150 {
            c.step();
        }
        let n = c.rows().len();
        // frames 0..12 each, then 0.05 decade apart up to 150
        assert!(n > 12 && n < 12 + 25, "{n} rows");
        for (_, r) in c.rows() {
            let s: f32 = r.iter().map(|x| x[0]).sum();
            assert!(s.is_finite() && s > 0.0);
        }
    }
}

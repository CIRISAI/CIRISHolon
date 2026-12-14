//! SPEC_S1X amendment 8, amendment 4: lane W2's referee, the twin of `kernel/fork_dl2/g0_dl2walk.wat` in two modes. In kernel mode
//! `exp` is S4's `exp_k`; in platform mode it is `f64::exp`. Every line is in the unit's order: TS's kind-0 walk (`two_sector.rs`
//! `walk_y`, orders 2 and 1) with the travel's `perp` line, and the kind-0 read of `read_y`.
use crate::two_sector::Mode;

pub const EQ: f64 = 0.5;

/// The fork's tables and state.
pub struct D2 {
    pub mode: Mode,
    pub om: Vec<f64>,
    pub sv: Vec<f64>,
    pub h: Vec<f64>,
    pub omq: Vec<f64>,
    pub decays: f64,
    /// Start states: the lepton's, the antilepton's.
    pub start: [[f64; 3]; 2],
    /// End states after `net`.
    pub out: [[f64; 3]; 2],
}

impl D2 {
    pub fn new(mode: Mode) -> D2 {
        D2 { mode, om: vec![], sv: vec![], h: vec![], omq: vec![], decays: 1.0, start: [[EQ, EQ, 0.0]; 2], out: [[0.0; 3]; 2] }
    }
    pub fn exp(&self, x: f64) -> f64 {
        match self.mode {
            Mode::Platform => x.exp(),
            Mode::Kernel => crate::atom4::exp_k(x),
        }
    }
    fn travel(&self, y: &mut [f64; 3], k: usize) {
        let (om, sv, omq) = (self.om[k], self.sv[k], self.omq[k]);
        y[0] = EQ + (y[0] - EQ) * self.exp(-om) + sv;
        y[1] = y[1] + (y[1] - EQ) * (self.exp(-omq) - 1.0);
        y[2] = (y[2] * self.exp(-0.5 * om)) * self.exp(-0.5 * omq);
    }
    fn read(&self, y: &mut [f64; 3], s2: f64, c2: f64, kappa: f64, w: f64) {
        let e = self.exp(-kappa * w);
        let vec3 = [s2, -s2, c2];
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = (e - 1.0) * c;
        for j in 0..3 {
            y[j] += f * vec3[j];
        }
    }
    fn walk(&self, order: i32, p: f64, kappa: f64, read: bool, start: [f64; 3]) -> [f64; 3] {
        let s2 = 2.0 * (p * (1.0 - p)).sqrt();
        let c2 = 2.0 * p - 1.0;
        let mut y = start;
        for k in 0..self.h.len() {
            if order != 1 {
                self.travel(&mut y, k);
            }
            if read {
                self.read(&mut y, s2, c2, kappa, self.h[k]);
            }
            if order == 1 {
                self.travel(&mut y, k);
            }
        }
        y
    }
    /// `dl_net`: the lepton at order 2, the antilepton at order 1; `(excess0 - excess1) / decays`.
    pub fn net(&mut self, p: f64, kappa: f64, read: bool) -> f64 {
        let l = self.walk(2, p, kappa, read, self.start[0]);
        let a = self.walk(1, p, kappa, read, self.start[1]);
        self.out = [l, a];
        let ex = |y: [f64; 3]| y[0] + y[1] - 2.0 * EQ;
        (ex(l) - ex(a)) / self.decays
    }
}

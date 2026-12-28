//! The count with the walk's step right (`engine/kernel/briefs/STEP.md`, brief 43): S5n's count, `count5`, with the
//! step in its weight.
//!
//! A child of `water5`, beside `count5`, which stays as it is. `src_s5c/9v_count5.wat` is typed from this file and
//! from `count5.rs`, operation for operation. A walk of step `t` swings a spring of frequency `w` at the heard `W`,
//! `w = (2/t) sin(W t/2)`, and its half steps' speeds are hot by `tan(y)/y`, `y = W t/2`.
//!
//! ```text
//! at frequency j, with om the heard frequency and y = (step/2) om
//!   s = sin y / y, c = cos y        twelve steps each, x = 1 - y² x / d from k = 12 down to 1
//!   w = om s                        the spring's own frequency
//!   g = c / s                       the weight of the share, y cos y / sin y
//! each motion: its sums times 3/norm (travel) or 1/norm (a turning), norm the sum of the weighed shares
//! ```
//!
//! With the word at zero [`Mirror::c_count`] is [`Mirror::u_count`], and the ten words of this file are zero.

use super::count5::{ACTION, APART, HEAT, INV, INVM, MOM, ON, REFUSALS, RES, SPEC_ROW, TONES, USPEC, WHY};
use super::fit5::ln_k;
use super::*;
use crate::atom4::exp_k;

/// The words of the count's first page that S5c adds: the step (ps), the heats of travel, the three turnings and the
/// whole, and the first order that the walk's own pushes show, the same five, in `kT`.
pub const STEP: usize = 352;
pub const HEATS: usize = 360;
pub const PUSHED: usize = 400;
/// The terms of the two sums.
pub const TERMS: usize = 12;
/// The code of a step that `u_step` refuses.
pub const NO_STEP: i32 = 10;

/// `sin(y)/y` where `odd` is 1 and `cos(y)` where it is 0, from `y²`, by [`TERMS`] steps.
pub fn turn(y2: f64, odd: f64) -> f64 {
    let mut x = 1.0f64;
    let mut k = TERMS;
    while k > 0 {
        let a = (2 * k) as f64;
        x = 1.0 - ((y2 * x) / (((a - 1.0) + odd) * (a + odd)));
        k -= 1;
    }
    x
}

impl Mirror {
    fn cf(&self, o: usize) -> f64 {
        get_f64(&self.count.page, o)
    }
    fn cput(&mut self, o: usize, x: f64) {
        put_f64(&mut self.count.page, o, x);
    }
    /// A refusal, as `count5`'s: `refusals + 1`, the code in `why`, and -1.
    fn crefuse(&mut self, code: i32) -> i32 {
        let n = get_i32(&self.count.page, REFUSALS) + 1;
        put_i32(&mut self.count.page, REFUSALS, n);
        put_i32(&mut self.count.page, WHY, code);
        -1
    }

    /// `u_start(gap, lo, hi) -> i32` of S5c (B3): S5n's, and then the walk's own step in the word.
    pub fn c_start(&mut self, gap: i32, lo: f64, hi: f64) -> i32 {
        let named = self.u_start(gap, lo, hi);
        if named > 0 {
            let dt = self.dt5;
            self.cput(STEP, dt);
        }
        named
    }

    /// `u_step(t) -> i32` (B4): the step that the count takes the walk to have made, ps; 0 gives S5n's reading.
    pub fn c_step(&mut self, t: f64) -> i32 {
        if get_i32(&self.count.page, ON) == 0 {
            return self.crefuse(5);
        }
        if !(t >= 0.0 && t <= self.cf(APART)) {
            return self.crefuse(NO_STEP);
        }
        self.cput(STEP, t.abs());
        0
    }

    /// `u_count(t) -> i32` of S5c (B5): S5n's refusals and shares, and the weight with the step.
    pub fn c_count(&mut self, t: f64) -> i32 {
        let ret = self.u_count(t);
        if ret == 0 {
            self.weigh_step(t);
        }
        ret
    }

    /// The count of the shares at `t` kelvin with the step in the weight (B5), over the results that `count5`'s
    /// `weigh` left. At a step of zero those stand, and the ten words are zero.
    fn weigh_step(&mut self, t: f64) {
        let (act, apart, step) = (self.cf(ACTION), self.cf(APART), self.cf(STEP));
        if step == 0.0 {
            for k in 0..10 {
                self.cput(HEATS + 8 * k, 0.0);
            }
            return;
        }
        let kt = K_B * t;
        let half = act / (2.0 * kt);
        let ht = 0.5 * step;
        let mut r = [[0.0f64; 4]; 5];
        let mut norm = [0.0f64; 4];
        let mut pushed = [0.0f64; 4];
        for j in 0..TONES {
            let s: [f64; 4] = std::array::from_fn(|q| self.cf(USPEC + SPEC_ROW * j + 8 * q));
            if j == 0 {
                let x = (half * half) / 3.0;
                for q in 0..4 {
                    r[4][q] = r[4][q] + (s[q] * x);
                    norm[q] = norm[q] + s[q];
                }
                continue;
            }
            let om = (std::f64::consts::PI * (j as f64)) / (1024.0 * apart);
            let y = ht * om;
            let y2 = y * y;
            let sinc = turn(y2, 1.0);
            let cos = turn(y2, 0.0);
            let w = om * sinc;
            let g = cos / sinc;
            let sg = s.map(|x| x * g);
            let h = half * w;
            let h2 = 2.0 * h;
            let e = exp_k(-h2);
            let d = 1.0 - e;
            let held = ((h * (1.0 + e)) / d) - 1.0;
            let first = (h * h) / 6.0;
            let kinds =
                [h + ln_k(d / h2), held, (((h2 * h2) * e) / (d * d)) - 1.0, first, held / (w * w)];
            for (kind, x) in kinds.into_iter().enumerate() {
                for q in 0..4 {
                    r[kind][q] = r[kind][q] + (sg[q] * x);
                }
            }
            for q in 0..4 {
                norm[q] = norm[q] + sg[q];
                pushed[q] = pushed[q] + (s[q] * first);
            }
        }
        // each motion made whole again: travel weighs 3, a turning 1
        let heat = [3.0 / norm[0], 1.0 / norm[1], 1.0 / norm[2], 1.0 / norm[3]];
        for q in 0..4 {
            for row in r.iter_mut() {
                row[q] = row[q] * heat[q];
            }
            pushed[q] = pushed[q] * heat[q];
        }
        // from here on count5's weigh: the widths, the whole, the turning's own part
        let push = kt * ACCEL;
        r[4][0] = r[4][0] * ((push * self.cf(INVM)) / 3.0);
        for a in 0..3 {
            r[4][1 + a] = r[4][1 + a] * (push * self.cf(INV + 8 * a));
        }
        let all = |v: [f64; 4]| ((v[0] + v[1]) + v[2]) + v[3];
        let [x, y, z] = [0, 1, 2].map(|a| self.cf(MOM + 8 * a));
        let shape = ((x / (y * z)) + (y / (z * x))) + (z / (x * y));
        let part = ((((act * act) * ACCEL) / 24.0) * shape) / kt;
        for kind in 0..5 {
            for q in 0..4 {
                self.cput(RES + 40 * q + 8 * kind, r[kind][q]);
            }
        }
        for kind in 0..4 {
            let whole = all(r[kind]);
            self.cput(RES + 160 + 8 * kind, if kind < 2 { whole - part } else { whole });
        }
        self.cput(RES + 192, 0.0);
        self.cput(HEAT, t);
        for q in 0..4 {
            self.cput(HEATS + 8 * q, heat[q]);
            self.cput(PUSHED + 8 * q, pushed[q]);
        }
        self.cput(HEATS + 32, ((((3.0 * heat[0]) + heat[1]) + heat[2]) + heat[3]) / 6.0);
        self.cput(PUSHED + 32, all(pushed));
    }

    /// `u_read(kind, motion) -> f64` of S5c (B6): S5n's five kinds, and kind 5, the first order that the walk's own
    /// pushes show.
    pub fn c_read(&self, kind: i32, motion: i32) -> f64 {
        if kind != 5 {
            return self.u_read(kind, motion);
        }
        if (0..5).contains(&motion) {
            self.cf(PUSHED + 8 * motion as usize)
        } else {
            0.0
        }
    }

    /// `u_heat(motion) -> f64` (B6): the heat of a motion's speeds over the heat of the soft motions' places; motion 4
    /// is the whole. 0.0 out of range, at a step of zero and before a count.
    pub fn c_heat(&self, motion: i32) -> f64 {
        if (0..5).contains(&motion) {
            self.cf(HEATS + 8 * motion as usize)
        } else {
            0.0
        }
    }
}

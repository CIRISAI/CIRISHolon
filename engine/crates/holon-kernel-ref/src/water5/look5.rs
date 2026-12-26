//! The looks, the clocks they pick and the beat (`engine/kernel/briefs/LOOKS.md`, brief 23, B2 to B7), on the
//! Mirror. A child of `water5`, as the third water's term is. `src_s5o/9v_look5.wat` and the edits of
//! `src_s5o/99_water5.wat` and `src_s5o/9s_sum5.wat` are this file and `water5.rs` typed by hand, operation for
//! operation. Lengths are in Å, times in ps, energies in kJ/mol. `((a b) + c)` below names the order.
//!
//! **`$OW5`**, 256 bytes, the head. All of it is zero at the boot.
//!
//! | word | holds |
//! |---|---|
//! | i32 @0, @4 | `refusals`, `why` |
//! | i32 @8, @12, @16 | `m`, the steps a beat, 0 before a beat is set; `j`, the third water's looks a beat; `s` |
//! | i32 @20, @24, @28 | `looks` closed; `open`; `split` |
//! | f64 @32, @40, @48, @56 | `tau`; the weights `wn`, `wf`, `w3` |
//! | f64 @64, @72, @80 | `pot`; `level`; `own`, the law's step, written by the first `o_beat` |
//! | i64 @88 | `at`, `steps5` when the open look was made |
//! | f64 @96, @104, @112 | of the last pick: `e`; the root of the parts' squares; that of the parts that beat |
//!
//! **1. The pass with `split` = 1** (`Mirror::forces`). `wn`, `wf`, `w3` are read once a pass, `dw = wn - wf`. The
//! pairs, their order and their images are S5z's, and `roo` is the pair test's own square. A pair inside the third
//! water's cut is kept where `w3` is not 0, whatever its own weight. The pair's weight is
//!
//! ```text
//! t = min(max((roo - 20.25) / 10, 0), 1)      q = t t
//! W = wf + (dw (1 - ((q t) ((10 - (15 t)) + (6 q)))))
//! ```
//!
//! Where `W` is 0 the pair is not made: no site pair, no contact, no count in `DEG5`. Else the site pairs and the
//! contact go as they stand, `ep` with them, but `asum` starts at 0 for the pair: `held` is what it was. At the
//! pair's end, before `fi` and `fj` are booked, `u` the pair's energy and `oo` the oxygens' separation, `i` less `j`:
//!
//! ```text
//! g = ((u dw) (6 q)) ((1 - t) (1 - t))        p = (g oox, g ooy, g oz)
//! fi = fi W, fj = fj W, each of the eighteen; then fi[0] = fi[0] + p, fj[0] = fj[0] - p
//! asum = (held + (W asum)) + ((|px| + |py|) + |pz|)
//! ```
//!
//! A wall's push is multiplied by `wn` once formed, its energy is not. The third water's run is left out where `w3`
//! is 0. Else it goes as it stands, and its slope `g` on a site leaves as `F5 = F5 - ((g unit) w3)`, its sizes as
//! `asum = asum + (size w3)`, `size` with its unit; its energy goes whole into `ep` and `$ZW5`. `epot5` takes `ep`
//! where none of the three weights is 0, and stands else. With `split` = 0 none of this runs and `epot5` takes `ep`.
//!
//! **2. The step** (`Mirror::step`, `dt` its own). At its start, where `m` is under 2 or `s` is 0: `pot = epot5`, and
//! the step leaves a common look. Before its pass, where `m` is over 1: `s = s + 1`, 0 where that is `m`; `wn = 1`,
//! `wf = m` where `s` is 0 and else 0, `w3 = m / j` where the whole number `m / j` divides `s` and else 0;
//! `split = 1` for the pass and 0 after it. Where `m` is 0 or 1 nothing is written and the pass is whole. After
//! `ekmean5` is formed, where the step left a common look: `level = pot + ekmean5`.
//!
//! **3. The change of a clock**, `clock(tau, m, j)`. A velocity stands half a step behind its site. `same` is `m` = 1
//! with the old `m` under 2 and `tau` the bits of `$m_DT`. Unless `same`, each site's velocity, molecules and sites
//! ascending, is brought to the look by half of the pushes that stand: `V5 = V5 + ((F5 a) (0.5 $m_DT))`, `a = ACCEL /
//! mass`. Then `own = $m_DT` where the old `m` is 0; `tau`, `m`, `j`, `$m_DT = tau`; `s`, `looks` and `open` 0; `wn =
//! 1`, `wf = m`, `w3 = m / j`; the pass, with `split` = 1 where `m` is over 1. Unless `same`, `V5 = V5 - ((F5 a) (0.5
//! tau))` with the new pushes. No other word of the header is written.
//!
//! **4. The head's zeros.** Where a scene's state is cleared (`$m_zero_regions`' callers: a boot and every scene
//! laid) `$m_DT = own` if `own` is not 0, and the head is zero from @8 on. The two words of the refusals stand. A
//! frame set by `m_set_frame` or `m_use_alloc` calls `clock(own, 1, 1)` first where `m` is not 0, before `framed5` is
//! written, and then clears the head the same way. No law is laid while a scene is live.
//!
//! **5. `o_look`.** Where `open` is 1 and `steps5` is `at + 1`, the look closes as row `looks` of `$OTAB5`: for part
//! `p` the sum from 0.0 over the molecules, their sites, `x`, `y`, `z`, one after the other, of `f ((VB5 + V5) / 2)`,
//! `f` its word of `$OPUSH5`; `ekmean5`; `(2 ekmean5) / ((K_B 6) (dof / 6))`; three words 0.0. Then `looks` rises by
//! 1. Where `open` is 1 and the steps are not one, `looks` is 0. Then the next opens: three passes with `split` = 1
//! and one weight 1, near, far, third, the first `72 n` bytes of `F5` copied after each; the weights 1, 1, 1 and the
//! pass with `split` = 0; `at = steps5`, `open = 1`. The return is `looks`.
//!
//! **6. `o_third(p, k)`.** `h = (k $m_DT) 0.5`; over `q` ascending with `q + 2k < looks`, from 0.0, `d = (P(q) - (2
//! P(q + k))) + P(q + 2k)`, `z = z + (d d)`; the return is `(h sqrt(z / count)) / n`. 0.0 for a `p` outside 0 to 2, a
//! `k` under 1, or no such `q`. `o_power(p, q)` is word `p` of row `q`, 0.0 for a `p` outside 0 to 7 or a `q` not
//! closed.
//!
//! **7. `o_pick`.** Steps are counted in 2.5 fs, `x` for the step `2.5 x` fs. `look(p, x)` is `o_third(p, 1) x` under
//! 1, and else with `k = trunc(x)` and `r = x / k` it is `o_third(p, k) ((r r) r)`. `t` the mean of the table's
//! temperatures, their sum over `looks`; `e = (K_B t) / sqrt(n)`; `whole = e / 6`, `beats = e / 16`. `b = 1`; while
//! `b < 8` and `look(1, 2b) < beats`, `b = 2b`. Then for `m` from 1 to 8 (to 4 where `b` is 1, from 2 where `b` is 8,
//! so that the step is one `o_beat` takes), `x = b / m`, `near = look(0, x)`, `far = look(1, b)`: `m` stands where
//! `root(near, look(2, x), far) < whole`, `root(a, c, f) = sqrt(((a a) + (c c)) + (f f))`. Where none stands `b` is
//! halved, and code 6 is given where none stands at `b` = 1. For `j` from 1 to `m` with `m % j` = 0, `c = look(2, b /
//! j)`: `j` stands where `all = root(near, c, far) < whole` and, where `j < m`, `beat = root(0, c, far) < beats`. At
//! `j = m` it always stands, and `beat` is `far`, 0 where `m` is 1. Then `clock((b 0.0025) / m, m, j)`; `e`, `all`
//! and `beat` into the head; the return is `m`.
//!
//! **8. The refusals**, in this order: each adds 1 to `refusals`, writes `why`, gives -1 and changes nothing else.
//!
//! | code | the case | read by |
//! |---|---|---|
//! | 1 | no scene is live (`n5` = 0) | `o_beat`, `o_beats`, `o_look`, `o_pick` |
//! | 2 | a frame stands (`framed5`) | `o_beat`, `o_beats`, `o_look`, `o_pick` |
//! | 3 | `m` is over 1 | `o_look`, `o_pick` |
//! | 4 | `m` outside 1 to 8, `j` no divisor of it, `tau` outside 0.0005 to 0.01, or a beat too long | `o_beat` |
//! | 5 | `looks` is 4,096; for the pick, `looks` under 400 or `$m_DT` not 0.00125 | `o_look`; `o_pick` |
//! | 6 | no choice stands | `o_pick` |
//!
//! A beat `B = m tau` is too long where `n = nearest(0.02 / B)` is under 1 or `|(n B) - 0.02|` is over `0.02 2^-40`.
//!
//! **9. The walk's own calls.** `o_beats(n)` is `n max(m, 1)` steps of `$m_DT` and gives 0. `m_frame` takes
//! `nearest(0.02 / $m_DT)` steps for its eight where `m` is not 0. `o_level()`, `o_why()` and `o_refusals()` read.

use super::*;

/// The tier's regions (B1) and the module's pages.
pub const OW5_BASE: u32 = 0x633_0000;
pub const OPUSH5_BASE: u32 = 0x634_0000;
pub const OTAB5_BASE: u32 = 0x639_0000;
pub const PAGES: u32 = 1597;
pub const HEAD_BYTES: usize = 256;
pub const LOOKS_MAX: usize = 4096;
pub const LOOK: usize = 64;

/// The head's words.
pub const M: usize = 8;
pub const J: usize = 12;
pub const S: usize = 16;
pub const LOOKS: usize = 20;
pub const OPEN: usize = 24;
pub const SPLIT: usize = 28;
pub const TAU: usize = 32;
pub const WN: usize = 40;
pub const WF: usize = 48;
pub const W3: usize = 56;
pub const POT: usize = 64;
pub const LEVEL: usize = 72;
pub const OWN: usize = 80;
const AT: usize = 88;
pub const E: usize = 96;
pub const ALL: usize = 104;
pub const BEAT: usize = 112;

/// The squares of the lengths between which a pair goes from near to far (Å²), and their difference.
const ON2: f64 = 20.25;
const BAND2: f64 = 10.0;
/// A frame, the pick's unit of a step, and the looks' step (ps).
const FRAME: f64 = 0.02;
const UNIT: f64 = 0.0025;
const LOOK_STEP: f64 = 0.00125;

/// The head, the table and the three parts' forces.
#[derive(Clone, Debug)]
pub struct Look {
    /// `$OW5`. The gate writes into it.
    pub head: Vec<u8>,
    /// `$OTAB5`, `LOOK` bytes a row; grown as the rows are written, and zero past them.
    pub table: Vec<u8>,
    /// `$OPUSH5`, a list of the sites' forces a part.
    push: [Vec<[f64; 3]>; 3],
}

impl Look {
    pub fn new() -> Look {
        Look { head: vec![0; HEAD_BYTES], table: vec![0; LOOK * LOOKS_MAX], push: Default::default() }
    }
    pub fn int(&self, at: usize) -> i32 {
        get_i32(&self.head, at)
    }
    pub fn real(&self, at: usize) -> f64 {
        get_f64(&self.head, at)
    }
    fn set(&mut self, at: usize, x: i32) {
        put_i32(&mut self.head, at, x);
    }
    fn put(&mut self, at: usize, x: f64) {
        put_f64(&mut self.head, at, x);
    }
    fn weigh(&mut self, wn: f64, wf: f64, w3: f64) {
        self.put(WN, wn);
        self.put(WF, wf);
        self.put(W3, w3);
    }
}

impl Default for Look {
    fn default() -> Look {
        Look::new()
    }
}

/// What a pass with `split` = 1 reads (part 1 of the head).
#[derive(Clone, Copy, Debug)]
pub(super) struct Weights {
    pub wn: f64,
    pub wf: f64,
    pub w3: f64,
}

/// A pair's weight, and its slope's factor but for the pair's energy: `(6 q)` and `(1 - t) (1 - t)`.
#[derive(Clone, Copy, Debug)]
pub(super) struct Share {
    pub w: f64,
    dw: f64,
    rise: f64,
    fall: f64,
}

impl Weights {
    /// The three weights are over 0, so the pass makes every pair and its potential is the whole's.
    pub fn whole(&self) -> bool {
        self.wn != 0.0 && self.wf != 0.0 && self.w3 != 0.0
    }
    pub fn of(&self, roo: f64) -> Share {
        let t = ((roo - ON2) / BAND2).max(0.0).min(1.0);
        let q = t * t;
        let dw = self.wn - self.wf;
        let w = self.wf + (dw * (1.0 - ((q * t) * ((10.0 - (15.0 * t)) + (6.0 * q)))));
        Share { w, dw, rise: 6.0 * q, fall: (1.0 - t) * (1.0 - t) }
    }
}

impl Share {
    /// The pair's forces weighed, and the slope of its weight on the two oxygens. Returns that slope's sizes.
    pub fn weigh(&self, u: f64, oo: [f64; 3], fi: &mut [[f64; 3]; 3], fj: &mut [[f64; 3]; 3]) -> f64 {
        for f in fi.iter_mut().chain(fj.iter_mut()) {
            for x in f.iter_mut() {
                *x = *x * self.w;
            }
        }
        let g = ((u * self.dw) * self.rise) * self.fall;
        let p = [g * oo[0], g * oo[1], g * oo[2]];
        for c in 0..3 {
            fi[0][c] = fi[0][c] + p[c];
            fj[0][c] = fj[0][c] - p[c];
        }
        (p[0].abs() + p[1].abs()) + p[2].abs()
    }
}

fn root(a: f64, c: f64, f: f64) -> f64 {
    (((a * a) + (c * c)) + (f * f)).sqrt()
}

impl Mirror {
    // ---------------------------------------------------------- what the parent reads

    /// The weights of the pass where `split` is 1.
    pub(super) fn weights(&self) -> Option<Weights> {
        let l = &self.look;
        (l.int(SPLIT) != 0).then(|| Weights { wn: l.real(WN), wf: l.real(WF), w3: l.real(W3) })
    }

    /// The step's first line (part 2): whether it leaves a common look, whose potential it then holds.
    pub(super) fn leaves_look(&mut self) -> bool {
        let common = self.look.int(M) < 2 || self.look.int(S) == 0;
        if common {
            let pot = self.epot5;
            self.look.put(POT, pot);
        }
        common
    }

    /// The step's pass, with the weights of its place in the beat.
    pub(super) fn beat_pass(&mut self) -> f64 {
        let (m, j, s) = (self.look.int(M), self.look.int(J), self.look.int(S));
        if m < 2 {
            return self.forces();
        }
        let s = if s + 1 == m { 0 } else { s + 1 };
        self.look.set(S, s);
        let every = m / j;
        let wf = if s == 0 { m as f64 } else { 0.0 };
        let w3 = if s % every == 0 { every as f64 } else { 0.0 };
        self.look.weigh(1.0, wf, w3);
        self.split_pass()
    }

    /// The step's last word on the look it left.
    pub(super) fn reads_level(&mut self, common: bool) {
        if common {
            let level = self.look.real(POT) + self.ekmean5;
            self.look.put(LEVEL, level);
        }
    }

    /// The head's zeros (part 4).
    pub(super) fn clears_look(&mut self) {
        let own = self.look.real(OWN);
        if own != 0.0 {
            self.dt5 = own;
        }
        self.look.head[M..].fill(0);
    }

    /// A frame is about to be set.
    pub(super) fn frames_look(&mut self) {
        if self.look.int(M) != 0 {
            let own = self.look.real(OWN);
            self.clock_change(own, 1, 1);
        }
        self.clears_look();
    }

    /// `m_frame`'s steps.
    pub(super) fn frame_steps(&self) -> usize {
        if self.look.int(M) == 0 {
            return FSUB5;
        }
        (FRAME / self.dt5).round_ties_even() as usize
    }

    // ---------------------------------------------------------- the beat (B3)

    /// The pass with the head's weights.
    fn split_pass(&mut self) -> f64 {
        self.look.set(SPLIT, 1);
        let size = self.forces();
        self.look.set(SPLIT, 0);
        size
    }

    /// Each velocity pushed by the forces that stand for a time `half`, or taken `back` by it.
    fn half_push(&mut self, half: f64, back: bool) {
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let a = ACCEL / self.mass(m, k);
                let s = 3 * m + k;
                for c in 0..3 {
                    let d = (self.f5[s][c] * a) * half;
                    self.v5[s][c] = if back { self.v5[s][c] - d } else { self.v5[s][c] + d };
                }
            }
        }
    }

    /// Part 3.
    fn clock_change(&mut self, tau: f64, m: i32, j: i32) {
        let old = self.look.int(M);
        let same = m == 1 && old < 2 && tau.to_bits() == self.dt5.to_bits();
        if !same {
            self.half_push(0.5 * self.dt5, false);
        }
        if old == 0 {
            let own = self.dt5;
            self.look.put(OWN, own);
        }
        for (at, x) in [(M, m), (J, j), (S, 0), (LOOKS, 0), (OPEN, 0)] {
            self.look.set(at, x);
        }
        self.look.put(TAU, tau);
        self.dt5 = tau;
        self.look.weigh(1.0, m as f64, (m / j) as f64);
        let _ = if m > 1 { self.split_pass() } else { self.forces() };
        if !same {
            self.half_push(0.5 * tau, true);
        }
    }

    fn orefuse(&mut self, code: i32) -> i32 {
        let n = self.look.int(0) + 1;
        self.look.set(0, n);
        self.look.set(4, code);
        -1
    }

    /// Codes 1 to 3, 0 where none is given.
    fn o_shut(&self, reads: bool) -> i32 {
        if self.n5 == 0 {
            1
        } else if self.framed5 != 0 {
            2
        } else if reads && self.look.int(M) > 1 {
            3
        } else {
            0
        }
    }

    /// `o_beat(tau, m, j) -> i32`.
    pub fn o_beat(&mut self, tau: f64, m: i32, j: i32) -> i32 {
        let shut = self.o_shut(false);
        if shut != 0 {
            return self.orefuse(shut);
        }
        let whole = (1..=8).contains(&m) && (1..=m).contains(&j) && m % j == 0;
        if !(whole && tau >= 0.0005 && tau <= 0.01) {
            return self.orefuse(4);
        }
        let beat = (m as f64) * tau;
        let n = (FRAME / beat).round_ties_even();
        if !(n >= 1.0 && ((n * beat) - FRAME).abs() <= FRAME * f64::from_bits(0x3d70_0000_0000_0000)) {
            return self.orefuse(4);
        }
        self.clock_change(tau, m, j);
        0
    }

    /// `o_beats(n) -> i32`.
    pub fn o_beats(&mut self, n: i32) -> i32 {
        let shut = self.o_shut(false);
        if shut != 0 {
            return self.orefuse(shut);
        }
        for _ in 0..n * self.look.int(M).max(1) {
            self.step(self.dt5);
        }
        0
    }

    // ---------------------------------------------------------- the looks (B5)

    /// `o_look() -> i32`.
    pub fn o_look(&mut self) -> i32 {
        let shut = self.o_shut(true);
        if shut != 0 {
            return self.orefuse(shut);
        }
        let row = self.look.int(LOOKS);
        if row as usize >= LOOKS_MAX {
            return self.orefuse(5);
        }
        if self.look.int(OPEN) != 0 {
            let one = self.steps5 == get_u64(&self.look.head, AT) as i64 + 1;
            if one {
                self.close_look(row as usize);
            }
            self.look.set(LOOKS, if one { row + 1 } else { 0 });
        }
        let sites = 3 * self.n5;
        for p in 0..3 {
            let at = |q: usize| (p == q) as i32 as f64;
            self.look.weigh(at(0), at(1), at(2));
            let _ = self.split_pass();
            self.look.push[p] = self.f5[..sites].to_vec();
        }
        self.look.weigh(1.0, 1.0, 1.0);
        let _ = self.forces();
        put_u64(&mut self.look.head, AT, self.steps5 as u64);
        self.look.set(OPEN, 1);
        self.look.int(LOOKS)
    }

    /// The open look closed as a row of the table.
    fn close_look(&mut self, row: usize) {
        let mut w = [0.0f64; 8];
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let s = 3 * m + k;
                for c in 0..3 {
                    let v = (self.vb5[s][c] + self.v5[s][c]) / 2.0;
                    for p in 0..3 {
                        w[p] = w[p] + (self.look.push[p][s][c] * v);
                    }
                }
            }
        }
        w[3] = self.ekmean5;
        w[4] = (2.0 * self.ekmean5) / ((K_B * 6.0) * ((self.dof() as f64) / 6.0));
        for (k, x) in w.into_iter().enumerate() {
            put_f64(&mut self.look.table, (LOOK * row) + (8 * k), x);
        }
    }

    /// `o_power(p, q) -> f64`.
    pub fn o_power(&self, p: i32, q: i32) -> f64 {
        if !((0..8).contains(&p) && (0..self.look.int(LOOKS)).contains(&q)) {
            return 0.0;
        }
        get_f64(&self.look.table, (LOOK * q as usize) + (8 * p as usize))
    }

    /// `o_third(p, k) -> f64`.
    pub fn o_third(&self, p: i32, k: i32) -> f64 {
        let looks = self.look.int(LOOKS) as i64;
        let count = looks - (2 * i64::from(k));
        if !((0..3).contains(&p) && k >= 1 && count >= 1) {
            return 0.0;
        }
        let at = |q: i64| get_f64(&self.look.table, (LOOK * q as usize) + (8 * p as usize));
        let k = i64::from(k);
        let mut z = 0.0f64;
        for q in 0..count {
            let d = (at(q) - (2.0 * at(q + k))) + at(q + (2 * k));
            z = z + (d * d);
        }
        let h = ((k as f64) * self.dt5) * 0.5;
        (h * (z / (count as f64)).sqrt()) / (self.n5 as f64)
    }

    // ---------------------------------------------------------- the pick (B6)

    /// A part's third look at a step of `2.5 x` fs.
    fn look_at(&self, p: i32, x: f64) -> f64 {
        if x < 1.0 {
            return self.o_third(p, 1) * x;
        }
        let k = x.trunc();
        let r = x / k;
        self.o_third(p, k as i32) * ((r * r) * r)
    }

    /// `o_pick() -> i32`.
    pub fn o_pick(&mut self) -> i32 {
        let shut = self.o_shut(true);
        if shut != 0 {
            return self.orefuse(shut);
        }
        let looks = self.look.int(LOOKS);
        if looks < 400 || self.dt5 != LOOK_STEP {
            return self.orefuse(5);
        }
        let mut t = 0.0f64;
        for q in 0..looks {
            t = t + self.o_power(4, q);
        }
        let e = (K_B * (t / (looks as f64))) / (self.n5 as f64).sqrt();
        let (whole, beats) = (e / 6.0, e / 16.0);
        let mut b = 1i32;
        while b < 8 && self.look_at(1, (2 * b) as f64) < beats {
            b = 2 * b;
        }
        let (mut m, mut near, mut far);
        'beat: loop {
            far = self.look_at(1, b as f64);
            m = if b == 8 { 2 } else { 1 };
            while m <= if b == 1 { 4 } else { 8 } {
                let x = (b as f64) / (m as f64);
                near = self.look_at(0, x);
                if root(near, self.look_at(2, x), far) < whole {
                    break 'beat;
                }
                m += 1;
            }
            if b == 1 {
                return self.orefuse(6);
            }
            b = b / 2;
        }
        let mut j = 1;
        let (mut all, mut beat);
        loop {
            let c = self.look_at(2, (b as f64) / (j as f64));
            all = root(near, c, far);
            beat = if j < m {
                root(0.0, c, far)
            } else if m > 1 {
                far
            } else {
                0.0
            };
            if j == m || (m % j == 0 && all < whole && beat < beats) {
                break;
            }
            j += 1;
        }
        self.clock_change(((b as f64) * UNIT) / (m as f64), m, j);
        for (at, x) in [(E, e), (ALL, all), (BEAT, beat)] {
            self.look.put(at, x);
        }
        m
    }

    /// `o_level() -> f64`: the energy of the last common look a step has left.
    pub fn o_level(&self) -> f64 {
        self.look.real(LEVEL)
    }
    pub fn o_why(&self) -> i32 {
        self.look.int(4)
    }
    pub fn o_refusals(&self) -> i32 {
        self.look.int(0)
    }

    // ---------------------------------------------------------- the referee's own, for its test

    /// The pass at the present sites with three weights, `split` = 1.
    pub fn weighted_pass(&mut self, [wn, wf, w3]: [f64; 3]) {
        self.look.weigh(wn, wf, w3);
        let _ = self.split_pass();
    }

    /// The velocities turned at a common look: each stands half a step behind its site, so the turned one is the one
    /// the next push leaves, taken back.
    pub fn turn(&mut self, tau: f64) {
        self.half_push(tau, false);
        for v in self.v5.iter_mut().flatten() {
            *v = -*v;
        }
    }
}

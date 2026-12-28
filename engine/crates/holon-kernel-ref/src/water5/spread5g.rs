//! The spread walk (`engine/kernel/briefs/SPREAD.md`, brief 34, tier S5g): each molecule laid to both sides of its
//! place by a width times a draw, the law's pass on each side, the mean push and the mean turning moment back on the
//! molecule's own place, a bath for each of four kinds of motion, and the gap `V_s - V` read at a third look. A bath
//! is a factor on its kind's heat, or under `g_noise` a step of its own that draws noise (B8').
//!
//! A child of `water5`, as the count is. `src_s5g/9z_spread5.wat` is typed from this file, operation for operation.
//! The pass of the law is [`Mirror::forces0`], which no line here changes.
//!
//! ```text
//! a site of side s      (r + t) + d,  t = s w0 (c0, c1, c2),  w = s (w1 c3 x + w2 c4 y + w3 c5 z)
//!                       d = S (w x arm) + C (w (w.arm) - (w.w) arm),  S = sin|w| / |w|,  C = (1 - cos|w|) / |w|^2
//! the way back          dN = sum d x f,  alpha = sum e_k (e_k.dN) / I_k,  a site takes f + m (alpha x arm)
//! a spring's width      (kT / k) (f coth f - 1),  f = hbar omega / 2kT;  hbar^2 / (12 m kT) where k is not over 0
//! a bath with noise     v' = e v + sqrt((1 - e^2) kB T ACCEL / m) xi,  e = exp(-rate dt),  xi one of three values
//! where it stands       between the two halves of the move: a half and SHAKE, the four baths, a half and SHAKE
//! its heat              the mean of its heats before the draw and after it
//! ```

use super::law::{Record, LBANK_HEAD, LREC_BYTES};
use super::*;
use crate::atom4::exp_k;
use holon_chem::elements::M_E_PER_U;

/// The first page past S5s's regions, and the pages the spread takes.
pub const FIRST_PAGE: u32 = 5058;
pub const GW5_BASE: u32 = FIRST_PAGE * 65536;
pub const GPAGES: u32 = 16;
/// The regions past `$GW5`: the kept places, the two sides' pushes, the sides for the push, the draws, the
/// molecules' own sums and the homes.
pub const GKEPT: usize = 0x10000;
pub const GPLUS: usize = 0x30000;
pub const GMINUS: usize = 0x50000;
pub const GSIDE: usize = 0x70000;
pub const GDRAW: usize = 0x90000;
pub const GOWN: usize = 0xB0000;
pub const GHOME: usize = 0xD0000;
/// The baths' draws, six f64 a molecule: travel's three along the box's axes, then the three turnings'.
pub const GNOISE: usize = 0xE0000;
/// The words of the first 512 bytes.
pub const WORDS: usize = 512;
pub const REFUSALS: usize = 0;
pub const WHY: usize = 4;
pub const MODE: usize = 8;
pub const KIND: usize = 12;
pub const BATHS: usize = 16;
pub const EVERY: usize = 20;
pub const OWN: usize = 24;
pub const N: usize = 28;
pub const SEED: usize = 32;
pub const LAST: usize = 40;
pub const LASTK: usize = 48;
pub const WIDTH: usize = 56;
pub const HEAT: usize = 88;
pub const HSUM: usize = 120;
pub const HCOUNT: usize = 152;
pub const LOOKS: usize = 160;
pub const GAP: usize = 168;
pub const GAP2: usize = 176;
pub const VS: usize = 184;
pub const VM: usize = 192;
pub const TOWN: usize = 200;
pub const FORGET: usize = 208;
pub const SPRING: usize = 216;
pub const MO: usize = 224;
pub const MH: usize = 232;
pub const MT: usize = 240;
pub const INVM: usize = 248;
pub const MOM: usize = 256;
pub const INV: usize = 280;
pub const ACTION: usize = 304;
pub const SHARE: usize = 312;
pub const STARTED: usize = 320;
pub const HOLD: usize = 328;
pub const SHIFT: usize = 336;
/// The two rates of the baths' noise, a ps: travel's, then the three turnings' (B8').
pub const NOISE: usize = 368;
/// The largest rate that `g_noise` takes, a ps.
pub const RATE_MAX: f64 = 1000.0;
/// The plane of the baths' keys: a bath's key is a side's with bit 32 of its number set, so no draw of a side
/// shares a word with a bath's.
pub const PLANE: u64 = 1 << 32;
/// The kept sheet's words (`engine/kernel/briefs/KEPT.md`, B2, tier S5e), past the page's 512 bytes and taken where
/// [`Spread::sums`] is set: four sums of `w^2 num`, of `num`, of `den` and of `w^2`, a kind each, and the count of
/// the passes that took them. `g_digest` eats them after the page's words.
pub const KSUM: usize = 512;
pub const NSUM: usize = 544;
pub const DSUM: usize = 576;
pub const ASUM: usize = 608;
pub const PASSES: usize = 640;
/// The bytes of the kept words.
pub const KEPT: usize = 136;
/// The root of three, the nearest double.
pub const ROOT3: f64 = 1.7320508075688772;
const GOLD: u64 = 0x9E37_79B9_7F4A_7C15;
const KEY: u64 = 0xD1B5_4A32_D192_ED03;

/// The spread's page and regions.
#[derive(Clone, Debug)]
pub struct Spread {
    pub page: Vec<u8>,
    pub kept: Vec<[f64; 3]>,
    pub plus: Vec<[f64; 3]>,
    pub minus: Vec<[f64; 3]>,
    pub side: Vec<[f64; 3]>,
    pub draws: Vec<f64>,
    pub own: Vec<f64>,
    pub homes: Vec<[f64; 3]>,
    /// The module mirrored is the kept sheet's fork, `src_s5e/` (KEPT.md, B1). No word of the page: where it is clear
    /// every bit is S5g's.
    pub sums: bool,
    pub noise: Vec<f64>,
}

impl Default for Spread {
    fn default() -> Spread {
        Spread {
            page: vec![0; WORDS + KEPT],
            kept: Vec::new(),
            plus: Vec::new(),
            minus: Vec::new(),
            side: Vec::new(),
            draws: Vec::new(),
            own: Vec::new(),
            homes: Vec::new(),
            sums: false,
            noise: Vec::new(),
        }
    }
}

impl Spread {
    pub fn i(&self, o: usize) -> i32 {
        get_i32(&self.page, o)
    }
    pub fn f(&self, o: usize) -> f64 {
        get_f64(&self.page, o)
    }
    pub fn long(&self, o: usize) -> i64 {
        i64::from_le_bytes(self.page[o..o + 8].try_into().unwrap())
    }
    fn put_i(&mut self, o: usize, x: i32) {
        put_i32(&mut self.page, o, x);
    }
    fn put_f(&mut self, o: usize, x: f64) {
        put_f64(&mut self.page, o, x);
    }
    fn put_long(&mut self, o: usize, x: i64) {
        self.page[o..o + 8].copy_from_slice(&x.to_le_bytes());
    }
}

/// `$g_mix(z)` (B2).
pub fn mix(mut z: u64) -> u64 {
    z ^= z >> 30;
    z = z.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z ^= z >> 27;
    z = z.wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// The step's part of a key's word, and the word (B2).
pub fn step_word(seed: u64, step: i64) -> u64 {
    mix(seed.wrapping_add(GOLD.wrapping_mul((step as u64).wrapping_add(1))))
}
pub fn word(of_step: u64, molecule: u32, motion: u32) -> u64 {
    mix(of_step ^ KEY.wrapping_mul(u64::from(molecule.wrapping_mul(6).wrapping_add(motion).wrapping_add(1))))
}

/// The word of a bath's draw (B8'): the step's word, the molecule and the motion, 6 to 8 travel along x, y, z of the
/// box and 9 to 11 the turnings about the molecule's own x, y, z, in the baths' plane of keys.
pub fn bath_word(of_step: u64, molecule: u32, motion: u32) -> u64 {
    mix(of_step ^ KEY.wrapping_mul(PLANE | u64::from(molecule.wrapping_mul(6).wrapping_add(motion).wrapping_add(1))))
}

/// A draw of a kind from a word (B2): a coin, or one of three values.
pub fn draw(kind: i32, w: u64) -> f64 {
    if kind == 1 {
        return if w >> 63 == 0 { 1.0 } else { -1.0 };
    }
    match w % 6 {
        0 => -ROOT3,
        1 => ROOT3,
        _ => 0.0,
    }
}

/// `$g_turn(x)` (B4): `sin t / t` and `(1 - cos t) / t^2` at `x = t^2`.
pub fn turn(x: f64) -> (f64, f64) {
    let (mut s, mut c) = (1.0f64, 1.0f64);
    for k in (1..=9i32).rev() {
        let k2 = 2 * k;
        s = 1.0 - ((x * s) / f64::from(k2 * (k2 + 1)));
        c = 1.0 - ((x * c) / f64::from((k2 + 1) * (k2 + 2)));
    }
    (s, 0.5 * c)
}

/// `$g_wide_of(hbar, k, m, T)` (B7): the square of a spring's width; `m` a mass or a moment in the walk's units.
pub fn wide(hbar: f64, k: f64, m: f64, t: f64) -> f64 {
    let kt = K_B * t;
    let free = ((hbar * hbar) * ACCEL) / ((12.0 * m) * kt);
    if !(k > 0.0) {
        return free;
    }
    let om = ((k * ACCEL) / m).sqrt();
    let f = (hbar * om) / (2.0 * kt);
    if f < 0.03125 {
        let f2 = f * f;
        return free * (1.0 - ((f2 / 15.0) * (1.0 - ((2.0 * f2) / 21.0))));
    }
    let e = exp_k(-(2.0 * f));
    (kt / k) * (((f * (1.0 + e)) / (1.0 - e)) - 1.0)
}

fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
}
fn unit(a: [f64; 3]) -> [f64; 3] {
    let s = 1.0 / dot(a, a).sqrt();
    [a[0] * s, a[1] * s, a[2] * s]
}
fn add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
/// `(a x + b y) + c z` of three vectors.
fn along(a: f64, x: [f64; 3], b: f64, y: [f64; 3], c: f64, z: [f64; 3]) -> [f64; 3] {
    std::array::from_fn(|i| ((a * x[i]) + (b * y[i])) + (c * z[i]))
}

/// A molecule's own frame (B3): its axes, its centre and its three sites' arms from the centre.
#[derive(Clone, Copy, Debug)]
pub struct Frame {
    pub x: [f64; 3],
    pub y: [f64; 3],
    pub z: [f64; 3],
    pub c: [f64; 3],
    pub d: [[f64; 3]; 3],
    /// The arms from the oxygen.
    pub a: [f64; 3],
    pub b: [f64; 3],
}

/// The frame of the sites `o`, `h1`, `h2`, with `share` the hydrogen's mass over the molecule's.
pub fn frame(o: [f64; 3], h1: [f64; 3], h2: [f64; 3], share: f64) -> Frame {
    let (a, b) = (sub(h1, o), sub(h2, o));
    let p = add(a, b);
    let x = unit(sub(a, b));
    let z = unit(p);
    let y = cross(z, x);
    let up = [share * p[0], share * p[1], share * p[2]];
    let d0 = [-up[0], -up[1], -up[2]];
    Frame { x, y, z, c: add(o, up), d: [d0, add(a, d0), add(b, d0)], a, b }
}

/// The shifts of a molecule at a side `sg` (B4): its travel `t` and its three sites' `d`.
pub fn shifts(fr: &Frame, w: [f64; 4], c: &[f64], sg: f64) -> ([f64; 3], [[f64; 3]; 3]) {
    let s0 = sg * w[0];
    let t = [s0 * c[0], s0 * c[1], s0 * c[2]];
    let v = along((sg * w[1]) * c[3], fr.x, (sg * w[2]) * c[4], fr.y, (sg * w[3]) * c[5], fr.z);
    let x = dot(v, v);
    let (s, cc) = turn(x);
    let d = std::array::from_fn(|a| {
        let arm = fr.d[a];
        let e = cross(v, arm);
        let on = dot(v, arm);
        std::array::from_fn(|i| (s * e[i]) + (cc * ((v[i] * on) - (x * arm[i]))))
    });
    (t, d)
}

impl Mirror {
    /// A refusal: `refusals + 1`, the code in `why`, and -1.
    fn grefuse(&mut self, code: i32) -> i32 {
        let n = self.spread.i(REFUSALS) + 1;
        self.spread.put_i(REFUSALS, n);
        self.spread.put_i(WHY, code);
        -1
    }

    /// A start stands for the scene as it is.
    fn g_started(&self) -> bool {
        self.spread.i(STARTED) != 0 && self.spread.i(N) == self.n5 as i32
    }

    /// The spread stands in the pass: a start for this scene, and a mode.
    pub(super) fn g_stands(&self) -> bool {
        self.spread.i(MODE) != 0 && self.g_started()
    }

    /// `g_start(kind, seed) -> i32` (B11): the molecules of the scene, or -1.
    pub fn g_start(&mut self, kind: i32, seed: i32) -> i32 {
        if self.no_water() {
            return self.grefuse(1);
        }
        if kind != 1 && kind != 2 {
            return self.grefuse(2);
        }
        if self.l_now() == 0 {
            return self.grefuse(8);
        }
        let rec = Record::read(&self.laws.bank[LBANK_HEAD + LREC_BYTES * self.l_now() as usize..][..LREC_BYTES]);
        let n = self.n5;
        let f = |o: usize| get_f64(&self.moltype, o);
        let (mo, mh, mt, arm) = (f(MT_MASS), f(MT_MASS + 8), f(MT_MTOT), f(MT_CONS + 8));
        let two = 2.0 * mh;
        let xh = 0.5 * f(MT_CONS + 40);
        let up = ((arm * arm) - (xh * xh)).sqrt();
        let zc = (two * up) / mt;
        let zh = up - zc;
        let ix = (mo * (zc * zc)) + (two * (zh * zh));
        let iz = two * (xh * xh);
        let g = &mut self.spread;
        g.page[MODE..].fill(0);
        g.put_i(KIND, kind);
        g.put_i(N, n as i32);
        g.put_long(SEED, i64::from(seed as u32));
        g.put_long(LAST, -1);
        g.put_long(LASTK, -1);
        g.put_f(MO, mo);
        g.put_f(MH, mh);
        g.put_f(MT, mt);
        g.put_f(INVM, 1.0 / mt);
        for (a, i) in [ix, ix + iz, iz].into_iter().enumerate() {
            g.put_f(MOM + 8 * a, i);
            g.put_f(INV + 8 * a, 1.0 / i);
        }
        g.put_f(ACTION, rec.unit_l * (rec.unit_e / (ACCEL * M_E_PER_U)).sqrt());
        g.put_f(SHARE, mh / mt);
        g.put_i(STARTED, 1);
        g.kept = vec![[0.0; 3]; 3 * n];
        g.plus = vec![[0.0; 3]; 3 * n];
        g.minus = vec![[0.0; 3]; 3 * n];
        g.side = vec![[0.0; 3]; 3 * n];
        g.draws = vec![0.0; 6 * n];
        g.own = vec![0.0; 8 * n];
        g.homes = vec![[0.0; 3]; n];
        g.noise = vec![0.0; 6 * n];
        n as i32
    }

    /// `g_mode(mode) -> i32`: 0 the walk as it stood, 1 the spread walk, 2 the classical walk with the sides read.
    pub fn g_mode(&mut self, mode: i32) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !(0..=2).contains(&mode) {
            return self.grefuse(4);
        }
        self.spread.put_i(MODE, mode);
        0
    }

    /// `g_widths(a0, a1, a2, a3) -> i32` (B7): the squares of one width a kind, travel's and the three turnings'.
    pub fn g_widths(&mut self, a0: f64, a1: f64, a2: f64, a3: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        let a = [a0, a1, a2, a3];
        if !(a.iter().all(|&x| x >= 0.0) && a0 <= 1.0 && ((a1 + a2) + a3) <= (1.0 / 9.0)) {
            return self.grefuse(4);
        }
        for (q, x) in a.into_iter().enumerate() {
            self.spread.put_f(WIDTH + 8 * q, x.sqrt());
        }
        0
    }

    /// The masses of the four kinds: the molecule's, and its three moments.
    fn g_masses(&self) -> [f64; 4] {
        let g = &self.spread;
        [g.f(MT), g.f(MOM), g.f(MOM + 8), g.f(MOM + 16)]
    }

    /// `g_own(on, T, keep) -> i32` (B7): each molecule's own widths from its own springs, at `T` kelvin, the sums
    /// kept over `keep` steps.
    pub fn g_own(&mut self, on: i32, t: f64, keep: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if on == 0 {
            self.spread.put_i(OWN, 0);
            return 0;
        }
        if !(t >= 1.0 && t <= 10000.0) {
            return self.grefuse(5);
        }
        if !(keep >= 1.0 && keep <= 1.0e6) {
            return self.grefuse(6);
        }
        let (hbar, m) = (self.spread.f(ACTION), self.g_masses());
        let free: [f64; 4] = std::array::from_fn(|q| wide(hbar, 0.0, m[q], t));
        if !(free[0] <= 1.0 && ((free[1] + free[2]) + free[3]) <= (1.0 / 9.0)) {
            return self.grefuse(5);
        }
        let g = &mut self.spread;
        if g.i(OWN) == 0 {
            g.own.fill(0.0);
        }
        g.put_i(OWN, 1);
        g.put_f(TOWN, t);
        g.put_f(FORGET, 1.0 - (1.0 / keep));
        0
    }

    /// `g_baths(on, hold) -> i32` (B8): the four baths, each steered over `hold` ps to its kind's own heat; a hold of
    /// 0.0 steers none. The four shifts start at 0.0 K.
    pub fn g_baths(&mut self, on: i32, hold: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !(hold == 0.0 || (hold >= 0.01 && hold <= 1000.0)) {
            return self.grefuse(4);
        }
        let g = &mut self.spread;
        g.put_i(BATHS, (on != 0) as i32);
        g.put_f(HOLD, hold);
        (0..4).for_each(|q| g.put_f(SHIFT + 8 * q, 0.0));
        0
    }

    /// `g_noise(g0, g1) -> i32` (B8'): the rates of the baths' noise, a ps: `g0` for travel, `g1` for the three
    /// turnings. A kind whose rate is over 0.0 has a bath that draws its own noise in the place of its factor.
    pub fn g_noise(&mut self, g0: f64, g1: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !((g0 >= 0.0 && g0 <= RATE_MAX) && (g1 >= 0.0 && g1 <= RATE_MAX)) {
            return self.grefuse(4);
        }
        self.spread.put_f(NOISE, g0);
        self.spread.put_f(NOISE + 8, g1);
        0
    }

    /// The rate of the noise of kind `q`, a ps.
    fn g_rate(&self, q: usize) -> f64 {
        self.spread.f(NOISE + 8 * (q != 0) as usize)
    }

    /// The baths' draws of the step under way (B8'), whose number is `steps5 + 1` until its forces, into the noise's
    /// region: six a molecule, each one of three values; where `held`, travel's draws less their mean over the
    /// molecules, axis by axis.
    fn g_noises(&mut self, held: bool) {
        let n = self.n5;
        let of_step = step_word(self.spread.long(SEED) as u64, self.steps5 + 1);
        let z = &mut self.spread.noise;
        for m in 0..n {
            for q in 0..6 {
                z[6 * m + q] = draw(2, bath_word(of_step, m as u32, 6 + q as u32));
            }
        }
        if held {
            for c in 0..3 {
                let mut s = 0.0f64;
                for m in 0..n {
                    s = s + z[6 * m + c];
                }
                let mean = s / f64::from(n as i32);
                for m in 0..n {
                    z[6 * m + c] = z[6 * m + c] - mean;
                }
            }
        }
    }

    /// `g_every(k) -> i32` (B6): a third look at every k-th step, 0 for none.
    pub fn g_every(&mut self, k: i32) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !(0..=100_000).contains(&k) {
            return self.grefuse(6);
        }
        self.spread.put_i(EVERY, k);
        0
    }

    /// A molecule's centre as its sites stand.
    fn g_centre(&self, m: usize) -> [f64; 3] {
        let g = &self.spread;
        let (mo, mh, im) = (g.f(MO), g.f(MH), g.f(INVM));
        let (o, h1, h2) = (self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]);
        std::array::from_fn(|c| (((mo * o[c]) + (mh * h1[c])) + (mh * h2[c])) * im)
    }

    /// `g_spring(K) -> i32` (B10): every centre a home, and a spring of `K` kJ/mol/Å² to it; 0.0 takes it off.
    pub fn g_spring(&mut self, k: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !(k >= 0.0 && k <= 1.0e9) {
            return self.grefuse(4);
        }
        for m in 0..self.n5 {
            self.spread.homes[m] = self.g_centre(m);
        }
        self.spread.put_f(SPRING, k);
        0
    }

    /// The spring's part of a pass (B10): its pushes at every pass, its energy where the look is whole.
    fn g_bind(&mut self, whole: bool) {
        let k = self.spread.f(SPRING);
        if k == 0.0 {
            return;
        }
        let (mo, mh, im) = (self.spread.f(MO), self.spread.f(MH), self.spread.f(INVM));
        let mut e = 0.0f64;
        for m in 0..self.n5 {
            let dr = sub(self.g_centre(m), self.spread.homes[m]);
            e = e + ((0.5 * k) * dot(dr, dr));
            for (a, mass) in [mo, mh, mh].into_iter().enumerate() {
                for c in 0..3 {
                    self.f5[3 * m + a][c] = self.f5[3 * m + a][c] - (((k * dr[c]) * mass) * im);
                }
            }
        }
        if whole {
            self.epot5 = self.epot5 + e;
        }
    }

    /// The draws of a step for the first `n` molecules (B2), into the draws' region.
    fn g_draws(&mut self, step: i64, n: usize) {
        let g = &mut self.spread;
        let (kind, of_step) = (g.i(KIND), step_word(g.long(SEED) as u64, step));
        for m in 0..n {
            for q in 0..6 {
                g.draws[6 * m + q] = draw(kind, word(of_step, m as u32, q as u32));
            }
        }
    }

    /// `g_fill(step, n) -> i32`: the draws of a step for the first `n` molecules, for a host that reads them.
    pub fn g_fill(&mut self, step: i32, n: i32) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if n < 0 || n as usize > self.n5 {
            return self.grefuse(6);
        }
        self.g_draws(i64::from(step), n as usize);
        n
    }

    /// `g_draw(step, molecule, motion) -> f64`: one draw; 0.0 before a start.
    pub fn g_draw(&self, step: i32, molecule: i32, motion: i32) -> f64 {
        let g = &self.spread;
        if g.i(STARTED) == 0 {
            return 0.0;
        }
        draw(g.i(KIND), word(step_word(g.long(SEED) as u64, i64::from(step)), molecule as u32, motion as u32))
    }

    /// `g_wide(k, m, T) -> f64` (B7): the square of the width of a spring `k` on a mass or a moment `m`.
    pub fn g_wide(&self, k: f64, m: f64, t: f64) -> f64 {
        wide(self.spread.f(ACTION), k, m, t)
    }

    /// The four widths that molecule `m` is laid by (B7).
    fn g_laid(&self, m: usize) -> [f64; 4] {
        let g = &self.spread;
        if g.i(OWN) == 0 {
            return std::array::from_fn(|q| g.f(WIDTH + 8 * q));
        }
        let (hbar, t, mass) = (g.f(ACTION), g.f(TOWN), self.g_masses());
        std::array::from_fn(|q| {
            let (num, den) = (g.own[8 * m + q], g.own[8 * m + 4 + q]);
            let k = if den > 0.0 { num / den } else { 0.0 };
            wide(hbar, k, mass[q], t).sqrt()
        })
    }

    /// `g_width(molecule, motion) -> f64`: the width a molecule is laid by, kind 0 to 3; 0.0 where there is none.
    pub fn g_width(&self, molecule: i32, kind: i32) -> f64 {
        if !self.g_started() || molecule < 0 || molecule as usize >= self.n5 || !(0..4).contains(&kind) {
            return 0.0;
        }
        self.g_laid(molecule as usize)[kind as usize]
    }

    /// The frame of molecule `m` of `r`.
    fn g_frame(&self, r: &[[f64; 3]], m: usize) -> Frame {
        frame(r[3 * m], r[3 * m + 1], r[3 * m + 2], self.spread.f(SHARE))
    }

    /// The sites of side `sg` from the kept places, into `$R5` (B4).
    fn g_lay(&mut self, sg: f64) {
        for m in 0..self.n5 {
            let fr = self.g_frame(&self.spread.kept, m);
            let (t, d) = shifts(&fr, self.g_laid(m), &self.spread.draws[6 * m..6 * m + 6], sg);
            for a in 0..3 {
                for c in 0..3 {
                    self.r5[3 * m + a][c] = (self.spread.kept[3 * m + a][c] + t[c]) + d[a][c];
                }
            }
        }
    }

    /// The pass is a whole look: no weights, or none of them zero.
    fn g_whole(&self) -> bool {
        match self.weights() {
            None => true,
            Some(w) => w.wn != 0.0 && w.wf != 0.0 && w.w3 != 0.0,
        }
    }

    /// A side's pushes sent back to the molecule's own sites (B5), and its whole push and moment.
    fn g_back(&self, fr: &Frame, d: &[[f64; 3]; 3], f: &[[f64; 3]]) -> ([[f64; 3]; 3], [f64; 3], [f64; 3]) {
        let g = &self.spread;
        let mut dn = [0.0f64; 3];
        for a in 0..3 {
            dn = add(dn, cross(d[a], f[a]));
        }
        let al = along(
            dot(fr.x, dn) * g.f(INV),
            fr.x,
            dot(fr.y, dn) * g.f(INV + 8),
            fr.y,
            dot(fr.z, dn) * g.f(INV + 16),
            fr.z,
        );
        let mass = [g.f(MO), g.f(MH), g.f(MH)];
        let mut out = [[0.0f64; 3]; 3];
        let (mut p, mut nn) = ([0.0f64; 3], [0.0f64; 3]);
        for a in 0..3 {
            let h = cross(al, fr.d[a]);
            out[a] = std::array::from_fn(|c| f[a][c] + (mass[a] * h[c]));
            p = add(p, out[a]);
            nn = add(nn, cross(fr.d[a], out[a]));
        }
        (out, p, nn)
    }

    /// The end of a spread pass (B5, B7): `F5` from the two sides, and the molecules' own sums.
    fn g_finish(&mut self, read: bool) {
        let own = self.spread.i(OWN) != 0 && read;
        let sums = self.spread.sums;
        let forget = self.spread.f(FORGET);
        for m in 0..self.n5 {
            let fr = self.g_frame(&self.spread.kept, m);
            let w = self.g_laid(m);
            let c: [f64; 6] = std::array::from_fn(|q| self.spread.draws[6 * m + q]);
            let (_, dp) = shifts(&fr, w, &c, 1.0);
            let (_, dm) = shifts(&fr, w, &c, -1.0);
            let (gp, pp, np) = self.g_back(&fr, &dp, &self.spread.plus[3 * m..3 * m + 3]);
            let (gm, pm, nm) = self.g_back(&fr, &dm, &self.spread.minus[3 * m..3 * m + 3]);
            for a in 0..3 {
                for i in 0..3 {
                    self.f5[3 * m + a][i] = 0.5 * (gp[a][i] + gm[a][i]);
                }
            }
            if !(own || (sums && read)) {
                continue;
            }
            let dp3 = sub(pm, pp);
            let dn3 = sub(nm, np);
            let axes = [fr.x, fr.y, fr.z];
            let mut num = [0.0f64; 4];
            let mut den = [0.0f64; 4];
            if w[0] > 0.0 {
                num[0] = (((c[0] * dp3[0]) + (c[1] * dp3[1])) + (c[2] * dp3[2])) / (2.0 * w[0]);
                den[0] = ((c[0] * c[0]) + (c[1] * c[1])) + (c[2] * c[2]);
            }
            for k in 0..3 {
                if w[1 + k] > 0.0 {
                    num[1 + k] = (c[3 + k] * dot(dn3, axes[k])) / (2.0 * w[1 + k]);
                    den[1 + k] = c[3 + k] * c[3 + k];
                }
            }
            if sums {
                // KEPT.md B3: the four sums a kind, in the table's order
                let g = &mut self.spread;
                for q in 0..4 {
                    let a = w[q] * w[q];
                    g.put_f(KSUM + 8 * q, g.f(KSUM + 8 * q) + (a * num[q]));
                    g.put_f(NSUM + 8 * q, g.f(NSUM + 8 * q) + num[q]);
                    g.put_f(DSUM + 8 * q, g.f(DSUM + 8 * q) + den[q]);
                    g.put_f(ASUM + 8 * q, g.f(ASUM + 8 * q) + a);
                }
            }
            if !own {
                continue;
            }
            for q in 0..4 {
                let o = &mut self.spread.own;
                o[8 * m + q] = (o[8 * m + q] * forget) + num[q];
                o[8 * m + 4 + q] = (o[8 * m + 4 + q] * forget) + den[q];
            }
        }
        if sums && read {
            let g = &mut self.spread;
            g.put_long(PASSES, g.long(PASSES) + 1);
        }
    }

    /// The referee mirrors the kept sheet's fork (KEPT.md, B9): the sums of B2 are taken and `g_read` gives them.
    pub fn g_kept(&mut self, on: bool) {
        self.spread.sums = on;
    }

    /// `$g_pass` (B6): the pass of the law under the spread. Returns the size that `$m_step` sums.
    pub(super) fn g_pass(&mut self) -> f64 {
        let n = self.n5;
        let step = self.steps5;
        let (mode, every) = (self.spread.i(MODE), i64::from(self.spread.i(EVERY)));
        let whole = self.g_whole();
        let look = every > 0 && step % every == 0 && whole && step != self.spread.long(LAST);
        if mode == 2 && !look {
            let a = self.forces0();
            self.g_bind(whole);
            return a;
        }
        self.g_draws(step, n);
        self.spread.kept.copy_from_slice(&self.r5[..3 * n]);
        self.g_lay(1.0);
        let a = self.forces0();
        self.g_bind(whole);
        self.spread.plus.copy_from_slice(&self.f5[..3 * n]);
        let ep = self.epot5;
        self.g_lay(-1.0);
        let b = self.forces0();
        self.g_bind(whole);
        self.spread.minus.copy_from_slice(&self.f5[..3 * n]);
        let em = self.epot5;
        self.r5[..3 * n].copy_from_slice(&self.spread.kept);
        let vs = 0.5 * (ep + em);
        let mut size = 0.5 * (a + b);
        if look || mode == 2 {
            if mode == 2 {
                let read = step != self.spread.long(LASTK);
                self.g_finish(read);
                self.spread.put_long(LASTK, step);
            }
            let c = self.forces0();
            self.g_bind(whole);
            let gap = vs - self.epot5;
            let v = self.epot5;
            let g = &mut self.spread;
            g.put_long(LOOKS, g.long(LOOKS) + 1);
            g.put_f(GAP, g.f(GAP) + gap);
            g.put_f(GAP2, g.f(GAP2) + (gap * gap));
            g.put_f(VS, vs);
            g.put_f(VM, v);
            g.put_long(LAST, step);
            if mode == 2 {
                size = c;
            }
        }
        if mode == 1 {
            let read = step != self.spread.long(LASTK);
            self.g_finish(read);
            self.spread.put_long(LASTK, step);
            if whole {
                self.epot5 = vs;
            }
        }
        size
    }

    /// A molecule's travel and its turning about its own axes (B8), the count's reading.
    fn g_motion(&self, m: usize, fr: &Frame) -> ([f64; 3], [f64; 3]) {
        let g = &self.spread;
        let (mo, mh, im) = (g.f(MO), g.f(MH), g.f(INVM));
        let (vo, v1, v2) = (self.v5[3 * m], self.v5[3 * m + 1], self.v5[3 * m + 2]);
        let v: [f64; 3] = std::array::from_fn(|c| (((mo * vo[c]) + (mh * v1[c])) + (mh * v2[c])) * im);
        let (la, lb) = (cross(fr.a, sub(v1, v)), cross(fr.b, sub(v2, v)));
        let l: [f64; 3] = std::array::from_fn(|c| mh * (la[c] + lb[c]));
        (v, [dot(l, fr.x) * g.f(INV), dot(l, fr.y) * g.f(INV + 8), dot(l, fr.z) * g.f(INV + 16)])
    }

    /// The four baths stand, and a rate of the noise is over 0.0: the step's move goes in two halves with
    /// [`Mirror::g_bath`] between them (B8'').
    pub(super) fn g_mid(&self) -> bool {
        let draws = self.g_rate(0) > 0.0 || self.g_rate(1) > 0.0;
        self.spread.i(BATHS) != 0 && self.bath_on5 != 0 && self.g_started() && draws
    }

    /// `$g_bath(dt) -> i32` (B8, B8', B8''): the four baths in the place of the step's one, at the step's end, or in
    /// the middle of its move where [`Mirror::g_mid`] holds; false where they do not stand.
    /// A kind's bath stands at the step's bath plus the kind's shift. A kind whose rate of noise is 0.0 has its
    /// factor, and its shift gains `(dt / hold) (T - heat)` from the heat that the factor is formed on. A kind whose
    /// rate is over 0.0 has `v' = e v + a xi`: `e = exp(-rate dt)`, `a = sqrt((1 - e^2) kB T_k ACCEL / m)` with
    /// `T_k` at 0.0 where it is under 0.0. Its heat is the mean of its heats before the draw and after it, and its
    /// shift gains from that.
    pub(super) fn g_bath(&mut self, dt: f64) -> bool {
        if self.spread.i(BATHS) == 0 || self.bath_on5 == 0 || !self.g_started() {
            return false;
        }
        let n = self.n5;
        let mut sum = [0.0f64; 4];
        for m in 0..n {
            let fr = self.g_frame(&self.r5, m);
            let (v, om) = self.g_motion(m, &fr);
            sum[0] = sum[0] + dot(v, v);
            for k in 0..3 {
                sum[1 + k] = sum[1 + k] + (om[k] * om[k]);
            }
        }
        let held = if self.bench.khold != 0 { 3 } else { 0 };
        let unit = ACCEL * K_B;
        let mass = self.g_masses();
        let hold = self.spread.f(HOLD);
        let rate: [f64; 4] = std::array::from_fn(|q| self.g_rate(q));
        let degs: [i32; 4] = std::array::from_fn(|q| if q == 0 { (3 * n as i32) - held } else { n as i32 });
        let mut lam = [0.0f64; 4];
        let (mut keep, mut amp, mut before) = ([0.0f64; 4], [0.0f64; 4], [0.0f64; 4]);
        for q in 0..4 {
            let heat = (mass[q] * sum[q]) / (unit * f64::from(degs[q]));
            let shift = self.spread.f(SHIFT + 8 * q);
            let goal = self.bath_t0 + shift;
            if rate[q] > 0.0 {
                let tk = if goal > 0.0 { goal } else { 0.0 };
                let e = exp_k(-(rate[q] * dt));
                keep[q] = e;
                amp[q] = (((1.0 - (e * e)) * (unit * tk)) / mass[q]).sqrt();
                before[q] = heat;
                continue;
            }
            let t = if heat > 1.0 { heat } else { 1.0 };
            let tb = if goal > 1.0 { goal } else { 1.0 };
            let arg = 1.0 + ((dt / self.bath_tau) * ((tb / t) - 1.0));
            lam[q] = (if arg > 0.0 { arg } else { 0.0 }).sqrt();
            let g = &mut self.spread;
            g.put_f(HEAT + 8 * q, heat);
            g.put_f(HSUM + 8 * q, g.f(HSUM + 8 * q) + heat);
            if hold > 0.0 {
                g.put_f(SHIFT + 8 * q, shift + ((dt / hold) * (self.bath_t0 - heat)));
            }
        }
        let count = self.spread.long(HCOUNT) + 1;
        self.spread.put_long(HCOUNT, count);
        if rate[0] > 0.0 || rate[1] > 0.0 {
            self.g_noises(held != 0);
        }
        let mut after = [0.0f64; 4];
        for m in 0..n {
            let fr = self.g_frame(&self.r5, m);
            let (v, om) = self.g_motion(m, &fr);
            let mut dv = [0.0f64; 3];
            let mut dom = [0.0f64; 3];
            if rate[0] > 0.0 {
                let mut to = [0.0f64; 3];
                for c in 0..3 {
                    to[c] = (keep[0] * v[c]) + (amp[0] * self.spread.noise[6 * m + c]);
                    dv[c] = to[c] - v[c];
                }
                after[0] = after[0] + dot(to, to);
            } else {
                for c in 0..3 {
                    dv[c] = (lam[0] - 1.0) * v[c];
                }
            }
            for k in 0..3 {
                if rate[1 + k] > 0.0 {
                    let to = (keep[1 + k] * om[k]) + (amp[1 + k] * self.spread.noise[6 * m + 3 + k]);
                    dom[k] = to - om[k];
                    after[1 + k] = after[1 + k] + (to * to);
                } else {
                    dom[k] = (lam[1 + k] - 1.0) * om[k];
                }
            }
            let turn = along(dom[0], fr.x, dom[1], fr.y, dom[2], fr.z);
            for a in 0..3 {
                let e = cross(turn, fr.d[a]);
                for c in 0..3 {
                    self.v5[3 * m + a][c] = self.v5[3 * m + a][c] + (dv[c] + e[c]);
                }
            }
        }
        for q in 0..4 {
            if !(rate[q] > 0.0) {
                continue;
            }
            let heat = 0.5 * (before[q] + ((mass[q] * after[q]) / (unit * f64::from(degs[q]))));
            let g = &mut self.spread;
            g.put_f(HEAT + 8 * q, heat);
            g.put_f(HSUM + 8 * q, g.f(HSUM + 8 * q) + heat);
            if hold > 0.0 {
                g.put_f(SHIFT + 8 * q, g.f(SHIFT + 8 * q) + ((dt / hold) * (self.bath_t0 - heat)));
            }
        }
        self.ekin5 = self.ekin();
        true
    }

    /// `g_side(sg, sx) -> i32` (B9): the sites of a side, or of the middle at 0, each molecule moved whole by
    /// `sx - 1` times its middle's centre along x and y, into the sides' region.
    pub fn g_side(&mut self, sg: i32, sx: f64) -> i32 {
        if !self.g_started() {
            return self.grefuse(3);
        }
        if !(-1..=1).contains(&sg) || !(sx > 0.5 && sx < 2.0) {
            return self.grefuse(4);
        }
        let n = self.n5;
        self.g_draws(self.steps5, n);
        for m in 0..n {
            let fr = self.g_frame(&self.r5, m);
            let (t, d) = shifts(&fr, self.g_laid(m), &self.spread.draws[6 * m..6 * m + 6], f64::from(sg));
            let carry = [(sx - 1.0) * fr.c[0], (sx - 1.0) * fr.c[1], 0.0];
            for a in 0..3 {
                for c in 0..3 {
                    self.spread.side[3 * m + a][c] = ((self.r5[3 * m + a][c] + t[c]) + d[a][c]) + carry[c];
                }
            }
        }
        n as i32
    }

    /// `g_read(k) -> f64`: 0 the looks; 1 and 2 the gap's sum and its squares'; 3 and 4 the last `V_s` and `V`; 5 to
    /// 8 the four heats; 9 to 12 their sums; 13 their count; 14 to 17 the widths given; 18 the unit of action; 19 to
    /// 21 the moments; 22 the molecule's mass; 23 to 26 the four baths' shifts, K; 27 the hold, ps; 28 and 29 the
    /// rates of the noise, a ps, travel's and the turnings'. 0.0 elsewhere.
    pub fn g_read(&self, k: i32) -> f64 {
        let g = &self.spread;
        match k {
            0 => g.long(LOOKS) as f64,
            1 => g.f(GAP),
            2 => g.f(GAP2),
            3 => g.f(VS),
            4 => g.f(VM),
            5..=8 => g.f(HEAT + 8 * (k as usize - 5)),
            9..=12 => g.f(HSUM + 8 * (k as usize - 9)),
            13 => g.long(HCOUNT) as f64,
            14..=17 => g.f(WIDTH + 8 * (k as usize - 14)),
            18 => g.f(ACTION),
            19..=21 => g.f(MOM + 8 * (k as usize - 19)),
            22 => g.f(MT),
            23..=26 => g.f(SHIFT + 8 * (k as usize - 23)),
            27 => g.f(HOLD),
            28 | 29 => g.f(NOISE + 8 * (k as usize - 28)),
            30..=45 if g.sums => g.f(KSUM + 8 * (k as usize - 30)),
            46 if g.sums => g.long(PASSES) as f64,
            _ => 0.0,
        }
    }

    /// `g_refusals() -> i32` and `g_why() -> i32`.
    pub fn g_refusals(&self) -> i32 {
        self.spread.i(REFUSALS)
    }
    pub fn g_why(&self) -> i32 {
        self.spread.i(WHY)
    }

    /// `g_digest() -> i64`: FNV-1a 64 over whole words: the page past its refusals, then, after a start, the draws,
    /// the own sums and `F5` of the scene's molecules, and where a rate of the noise is over 0.0 the baths' draws.
    pub fn g_digest(&self) -> u64 {
        let g = &self.spread;
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        let mut eat = |x: u64| h = (h ^ x).wrapping_mul(0x100_0000_01b3);
        for o in (MODE..WORDS).step_by(8) {
            eat(u64::from_le_bytes(g.page[o..o + 8].try_into().unwrap()));
        }
        if g.sums {
            // KEPT.md B5: the seventeen kept words
            for o in (KSUM..KSUM + KEPT).step_by(8) {
                eat(u64::from_le_bytes(g.page[o..o + 8].try_into().unwrap()));
            }
        }
        if self.g_started() {
            let n = self.n5;
            g.draws[..6 * n].iter().for_each(|x| eat(x.to_bits()));
            g.own[..8 * n].iter().for_each(|x| eat(x.to_bits()));
            self.f5[..3 * n].iter().flatten().for_each(|x| eat(x.to_bits()));
            if g.f(NOISE) > 0.0 || g.f(NOISE + 8) > 0.0 {
                g.noise[..6 * n].iter().for_each(|x| eat(x.to_bits()));
            }
        }
        h
    }

    // ---------------------------------------------------------- for the scripts and the test

    /// The sides' region as `g_side` left it, in one number: FNV-1a 64 over whole words.
    pub fn g_side_word(&self) -> u64 {
        self.spread
            .side
            .iter()
            .flatten()
            .fold(0xcbf2_9ce4_8422_2325u64, |h, x| (h ^ x.to_bits()).wrapping_mul(0x100_0000_01b3))
    }
    /// A molecule's centre less its home, for the test of the spring.
    pub fn g_from_home(&self, m: usize) -> [f64; 3] {
        sub(self.g_centre(m), self.spread.homes[m])
    }
    /// The gate's write of a place's words from the word `at` of `$R5` on, and the words found there.
    pub fn write_r5(&mut self, at: usize, x: &[f64]) -> Vec<f64> {
        x.iter().enumerate().map(|(i, &x)| std::mem::replace(&mut self.r5[(at + i) / 3][(at + i) % 3], x)).collect()
    }
    /// The baths' draws as the last bath's step left them, six a molecule, for the tests.
    pub fn g_noise_draws(&self) -> &[f64] {
        &self.spread.noise[..6 * self.n5]
    }
    /// The places, the velocities and the pushes of the scene's sites, for the tests.
    pub fn g_sites(&self) -> (&[[f64; 3]], &[[f64; 3]], &[[f64; 3]]) {
        let n = 3 * self.n5;
        (&self.r5[..n], &self.v5[..n], &self.f5[..n])
    }
    pub fn g_potential(&self) -> f64 {
        self.epot5
    }
}

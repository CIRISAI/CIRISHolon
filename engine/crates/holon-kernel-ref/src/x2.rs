//! Tier X2's referee (`engine/kernel/SPEC_B2X.md`, frozen `dad5233d`; amendment 1 `d7556fba`): the kernel extension
//! `{E-SHIFT, E-BATH, E-COUP}`. Every export of SPEC_B2X section 6, operation for operation, no `mul_add`.
//! `Trig::Kernel` fills TRIG2X with L1's `sincos` (the tier's referee); `Trig::Platform` with Rust's `sin`, `cos`
//! (`frames_exact::Cyc::to_f64` written a second time). The programs of section 8 and their expansion are here too,
//! shared by the pin writer, the gate referee and (written a second time) the host.

use crate::coarse;
use crate::exact3::Exact3;
use crate::loop1;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Trig {
    Platform,
    Kernel,
}

pub const PI_BITS: u64 = 0x4009_21FB_5444_2D18;
pub const N0_BITS: u64 = 0x3FEB_B67A_E858_4CAA;

/// A `Cyc<32>`: `sum c[j] zeta^j`, `zeta = exp(i pi / 32)`, `zeta^32 = -1`.
pub type C32 = [i64; 32];

const FNV_OFF: u64 = 0xcbf2_9ce4_8422_2325;
const FNV_PRIME: u64 = 0x0000_0100_0000_01b3;

pub fn fnv_feed(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(FNV_PRIME);
    }
    h
}

fn chk_add(a: i64, b: i64) -> i64 {
    a.checked_add(b).expect("X2: checked add overflowed")
}
fn chk_sub(a: i64, b: i64) -> i64 {
    a.checked_sub(b).expect("X2: checked sub overflowed")
}
fn chk_mul(a: i64, b: i64) -> i64 {
    a.checked_mul(b).expect("X2: checked mul overflowed")
}

pub fn c_zero() -> C32 {
    [0; 32]
}

/// `acc += v zeta^k`, `k` any integer (reduced mod 64).
fn c_add_pow(acc: &mut C32, v: i64, k: i64) {
    let r = k.rem_euclid(64) as usize;
    if r < 32 {
        acc[r] = chk_add(acc[r], v);
    } else {
        acc[r - 32] = chk_sub(acc[r - 32], v);
    }
}

pub fn c_pow(k: i64) -> C32 {
    let mut c = c_zero();
    c_add_pow(&mut c, 1, k);
    c
}

pub fn c_add(a: &C32, b: &C32) -> C32 {
    let mut c = c_zero();
    for j in 0..32 {
        c[j] = chk_add(a[j], b[j]);
    }
    c
}

pub fn c_sub(a: &C32, b: &C32) -> C32 {
    let mut c = c_zero();
    for j in 0..32 {
        c[j] = chk_sub(a[j], b[j]);
    }
    c
}

pub fn c_neg(a: &C32) -> C32 {
    c_sub(&c_zero(), a)
}

/// `zeta^j -> zeta^-j`: `c_0 -> c_0`, `c_j -> -c_{32-j}`.
pub fn c_conj(a: &C32) -> C32 {
    let mut c = c_zero();
    c[0] = a[0];
    for j in 1..32 {
        c[32 - j] = chk_sub(0, a[j]);
    }
    c
}

pub fn c_mul(a: &C32, b: &C32) -> C32 {
    let mut c = c_zero();
    for i in 0..32 {
        if a[i] == 0 {
            continue;
        }
        for j in 0..32 {
            if b[j] == 0 {
                continue;
            }
            let p = chk_mul(a[i], b[j]);
            let k = i + j;
            if k < 32 {
                c[k] = chk_add(c[k], p);
            } else {
                c[k - 32] = chk_sub(c[k - 32], p);
            }
        }
    }
    c
}

/// Lowest terms over a set of entries sharing one exponent.
pub fn reduce(e: &mut i32, v: &mut [C32]) {
    while *e > 0 && v.iter().all(|c| c.iter().all(|x| x & 1 == 0)) {
        for c in v.iter_mut() {
            for x in c.iter_mut() {
                *x /= 2;
            }
        }
        *e -= 1;
    }
}

/// `2^-e`, formed as `f64::from_bits((1023 - e) << 52)` (`0 <= e <= 1022`).
pub fn pow2neg(e: i32) -> f64 {
    assert!((0..=1022).contains(&e), "X2: exponent out of range");
    f64::from_bits(((1023 - e) as u64) << 52)
}

#[derive(Clone, Copy, Debug)]
pub struct Cx {
    pub re: f64,
    pub im: f64,
}

/// L1's `$l1_cmul`: `(a, b)(c, d) = (a c - b d, a d + b c)`, `a` the first operand.
pub fn cmul(a: Cx, b: Cx) -> Cx {
    Cx { re: (a.re * b.re) - (a.im * b.im), im: (a.re * b.im) + (a.im * b.re) }
}

pub fn cadd(a: Cx, b: Cx) -> Cx {
    Cx { re: a.re + b.re, im: a.im + b.im }
}

/// The 15 frames of SPEC_B2X section 8, `(name, (m_1, m_2, m_3))`.
pub const FRAMES: [(&str, [i32; 3]); 15] = [
    ("id", [0, 0, 0]),
    ("a", [8, 0, 0]),
    ("ai", [24, 0, 0]),
    ("x", [0, 0, 2]),
    ("xi", [0, 0, 30]),
    ("y", [0, 4, 0]),
    ("yi", [0, 28, 0]),
    ("c", [0, 0, 24]),
    ("ci", [0, 0, 8]),
    ("vy", [0, 2, 0]),
    ("vyi", [0, 30, 0]),
    ("vx", [0, 0, 1]),
    ("vxi", [0, 0, 31]),
    ("u28", [0, 0, 28]),
    ("u4", [0, 0, 4]),
];

pub fn mode_index(m: [i32; 3]) -> i32 {
    m[0] + 32 * (m[1] + 32 * m[2])
}

pub fn mode_comps(i: i32) -> [i32; 3] {
    [i % 32, (i / 32) % 32, i / 1024]
}

/// Tier X2's state and exports (SPEC_B2X section 6).
#[derive(Clone)]
pub struct X2 {
    pub trig: Trig,
    pub ma: i32,
    pub mb: i32,
    pub stale: i32,
    pub imp: i32,
    pub refusals: i32,
    pub e2x: i32,
    /// AMP2X: `re, im` of `|00>, |01>, |10>, |11>`.
    pub amp: [f64; 8],
    pub cos32: [f64; 32],
    pub sin32: [f64; 32],
    pub exa: [C32; 4],
    /// IMP2X: `dz` outer to `dx` inner, `u_re, u_im, d_re, d_im`.
    pub impb: [[i32; 4]; 125],
}

impl X2 {
    pub fn new(trig: Trig) -> X2 {
        X2 {
            trig,
            ma: 0,
            mb: 0,
            stale: 0,
            imp: 0,
            refusals: 0,
            e2x: 0,
            amp: [0.0; 8],
            cos32: [0.0; 32],
            sin32: [0.0; 32],
            exa: [c_zero(); 4],
            impb: [[0; 4]; 125],
        }
    }

    /// `x2_load_impulse`: S1's exact arm after one frame (`x3_t = 1`) into IMP2X, TRIG2X filled.
    pub fn load_impulse(&mut self, ex: &Exact3) -> i32 {
        if ex.t != 1 {
            return 0;
        }
        let mut n = 0;
        for dz in -2i32..=2 {
            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let site = ((16 + dx) + 32 * ((16 + dy) + 32 * (16 + dz))) as usize;
                    self.impb[n] = ex.cells[site];
                    n += 1;
                }
            }
        }
        self.imp = 1;
        let pi = f64::from_bits(PI_BITS);
        for j in 0..32 {
            let x = (pi * (j as f64)) / 32.0;
            let (s, c) = match self.trig {
                Trig::Kernel => loop1::sincos(x),
                Trig::Platform => (x.sin(), x.cos()),
            };
            self.sin32[j] = s;
            self.cos32[j] = c;
        }
        1
    }

    /// `to_f64` of one exact entry under exponent `e`: `re = sum_j f64(c_j) COS32[j]` from `0.0`, the same for `im`,
    /// then each times `2^-e`.
    pub fn to_f64(&self, c: &C32, e: i32) -> Cx {
        let mut re = 0.0f64;
        let mut im = 0.0f64;
        for j in 0..32 {
            re += (c[j] as f64) * self.cos32[j];
            im += (c[j] as f64) * self.sin32[j];
        }
        let s = pow2neg(e);
        Cx { re: re * s, im: im * s }
    }

    fn exact_to_f64(&mut self) {
        for k in 0..4 {
            let v = self.to_f64(&self.exa[k], self.e2x);
            self.amp[2 * k] = v.re;
            self.amp[2 * k + 1] = v.im;
        }
    }

    /// The exact probe of `kind` (section 6) as `(e, four amplitudes)`.
    pub fn probe_exact(kind: i32) -> (i32, [C32; 4]) {
        let mut a = [c_zero(); 4];
        match kind {
            0..=3 => {
                a[kind as usize] = c_pow(0);
                (0, a)
            }
            4 => {
                for x in a.iter_mut() {
                    *x = c_pow(0);
                }
                (1, a)
            }
            5 => {
                let w = c_sub(&c_pow(8), &c_pow(24));
                a[0] = w;
                a[2] = w;
                (1, a)
            }
            _ => {
                a[0] = c_sub(&c_pow(8), &c_pow(24));
                a[2] = c_add(&c_pow(8), &c_pow(24));
                (1, a)
            }
        }
    }

    pub fn init(&mut self, ma: i32, mb: i32, kind: i32) -> i32 {
        if self.imp != 1 || !(0..=32767).contains(&ma) || !(0..=32767).contains(&mb) || !(0..=6).contains(&kind) {
            return 0;
        }
        self.ma = ma;
        self.mb = mb;
        self.stale = 0;
        self.refusals = 0;
        let (e, a) = X2::probe_exact(kind);
        self.e2x = e;
        self.exa = a;
        self.exact_to_f64();
        1
    }

    pub fn shift(&mut self, side: i32, d1: i32, d2: i32, d3: i32) -> i32 {
        if !(0..=1).contains(&side) || !(0..=31).contains(&d1) || !(0..=31).contains(&d2) || !(0..=31).contains(&d3) {
            return 0;
        }
        let m = if side == 0 { self.ma } else { self.mb };
        let c = mode_comps(m);
        let n = mode_index([(c[0] + d1) % 32, (c[1] + d2) % 32, (c[2] + d3) % 32]);
        if side == 0 {
            self.ma = n;
        } else {
            self.mb = n;
        }
        1
    }

    /// S1's frame symbol at mode `mi`, exact: `(e, [U00, U01, U10, U11])` in lowest terms.
    pub fn symbol(&self, mi: i32) -> (i32, [C32; 4]) {
        let m = mode_comps(mi);
        let mut alpha = c_zero();
        let mut beta = c_zero();
        let mut n = 0;
        for dz in -2i64..=2 {
            for dy in -2i64..=2 {
                for dx in -2i64..=2 {
                    let s = self.impb[n];
                    n += 1;
                    let k = -((m[0] as i64) * dx + (m[1] as i64) * dy + (m[2] as i64) * dz);
                    c_add_pow(&mut alpha, s[0] as i64, k);
                    c_add_pow(&mut alpha, s[1] as i64, k + 16);
                    c_add_pow(&mut beta, s[2] as i64, k);
                    c_add_pow(&mut beta, s[3] as i64, k + 16);
                }
            }
        }
        let mut e = 4;
        let mut u = [alpha, c_neg(&c_conj(&beta)), beta, c_conj(&alpha)];
        reduce(&mut e, &mut u);
        (e, u)
    }

    /// The f64 symbol: each exact entry by `to_f64`.
    pub fn symbol_f64(&self, e: i32, u: &[C32; 4]) -> [Cx; 4] {
        [self.to_f64(&u[0], e), self.to_f64(&u[1], e), self.to_f64(&u[2], e), self.to_f64(&u[3], e)]
    }

    /// Pairs of amplitude indices a side's `2 x 2` acts on: side 0 `(|0b>, |1b>)`, side 1 `(|a0>, |a1>)`.
    pub fn pairs(side: i32) -> [(usize, usize); 2] {
        if side == 0 {
            [(0, 2), (1, 3)]
        } else {
            [(0, 1), (2, 3)]
        }
    }

    fn apply_f64_2x2(&mut self, side: i32, u: &[Cx; 4]) {
        for (p, q) in X2::pairs(side) {
            let a0 = Cx { re: self.amp[2 * p], im: self.amp[2 * p + 1] };
            let a1 = Cx { re: self.amp[2 * q], im: self.amp[2 * q + 1] };
            let n0 = cadd(cmul(u[0], a0), cmul(u[1], a1));
            let n1 = cadd(cmul(u[2], a0), cmul(u[3], a1));
            self.amp[2 * p] = n0.re;
            self.amp[2 * p + 1] = n0.im;
            self.amp[2 * q] = n1.re;
            self.amp[2 * q + 1] = n1.im;
        }
    }

    pub fn frame(&mut self, side: i32) -> i32 {
        if !(0..=1).contains(&side) || self.imp != 1 {
            return 0;
        }
        let m = if side == 0 { self.ma } else { self.mb };
        let (e, u) = self.symbol(m);
        let uf = self.symbol_f64(e, &u);
        self.apply_f64_2x2(side, &uf);
        if self.stale == 0 {
            let mut out = self.exa;
            for (p, q) in X2::pairs(side) {
                let a0 = self.exa[p];
                let a1 = self.exa[q];
                out[p] = c_add(&c_mul(&u[0], &a0), &c_mul(&u[1], &a1));
                out[q] = c_add(&c_mul(&u[2], &a0), &c_mul(&u[3], &a1));
            }
            let mut ne = self.e2x + e;
            reduce(&mut ne, &mut out);
            self.e2x = ne;
            self.exa = out;
        }
        1
    }

    pub fn align(&mut self, dir: i32) -> i32 {
        if !(0..=1).contains(&dir) {
            return 0;
        }
        let n0 = f64::from_bits(N0_BITS);
        let r = |x: f64| Cx { re: x, im: 0.0 };
        let u = if dir == 1 { [r(n0), r(-0.5), r(0.5), r(n0)] } else { [r(n0), r(0.5), r(-0.5), r(n0)] };
        self.apply_f64_2x2(0, &u);
        self.stale = 1;
        1
    }

    /// The f64 `U_read(n, g(h))` entries `[r][c]` (section 3, E-COUP).
    pub fn contact_matrix(h: f64, axis: i32) -> [[Cx; 4]; 4] {
        let t2 = 0.5 * h;
        let cg = 1.0 / (1.0 + t2).sqrt();
        let sg = t2.sqrt() * cg;
        let (n0, n2) = if axis == 0 { (f64::from_bits(N0_BITS), 0.5) } else { (0.0, 1.0) };
        let ns = [[n2, n0], [n0, -n2]];
        let mut u = [[Cx { re: 0.0, im: 0.0 }; 4]; 4];
        for r in 0..4 {
            for c in 0..4 {
                let (a, b) = (r >> 1, r & 1);
                let (a2, b2) = (c >> 1, c & 1);
                let re = if r == c { cg } else { 0.0 };
                let im = if b != b2 { -(sg * ns[a][a2]) } else { 0.0 };
                u[r][c] = Cx { re, im };
            }
        }
        u
    }

    pub fn contact(&mut self, h: f64, axis: i32) -> i32 {
        if !(h > 0.0 && h <= 2.0) || !(0..=1).contains(&axis) {
            self.refusals += 1;
            return 0;
        }
        let u = X2::contact_matrix(h, axis);
        let a: Vec<Cx> = (0..4).map(|k| Cx { re: self.amp[2 * k], im: self.amp[2 * k + 1] }).collect();
        for r in 0..4 {
            let mut s = cmul(u[r][0], a[0]);
            for c in 1..4 {
                s = cadd(s, cmul(u[r][c], a[c]));
            }
            self.amp[2 * r] = s.re;
            self.amp[2 * r + 1] = s.im;
        }
        if axis == 1 && h == 2.0 && self.stale == 0 {
            let w = c_sub(&c_pow(8), &c_pow(24));
            let v = c_add(&c_pow(8), &c_pow(24));
            let mut out = self.exa;
            for a2 in 0..2usize {
                for b in 0..2usize {
                    let t1 = c_mul(&w, &self.exa[2 * a2 + b]);
                    let t2 = c_mul(&v, &self.exa[2 * a2 + (1 - b)]);
                    out[2 * a2 + b] = if a2 == 0 { c_sub(&t1, &t2) } else { c_add(&t1, &t2) };
                }
            }
            let mut ne = self.e2x + 1;
            reduce(&mut ne, &mut out);
            self.e2x = ne;
            self.exa = out;
        } else {
            self.stale = 1;
        }
        1
    }

    /// `x2_g`: `atan(sqrt(0.5 h))` by S0's `atan`; `-1.0` outside `0 < h <= 2`.
    pub fn g(h: f64) -> f64 {
        if !(h > 0.0 && h <= 2.0) {
            return -1.0;
        }
        coarse::atan((0.5 * h).sqrt())
    }

    pub fn amp_word(&self, k: i32) -> f64 {
        if (0..8).contains(&k) {
            self.amp[k as usize]
        } else {
            0.0
        }
    }

    pub fn mode(&self, side: i32) -> i32 {
        match side {
            0 => self.ma,
            1 => self.mb,
            _ => -1,
        }
    }

    /// `x2_digest`: FNV-1a 64 over `mA`, `mB`, `stale2x` (12 bytes) and AMP2X (64 bytes).
    pub fn digest(&self) -> u64 {
        let mut h = FNV_OFF;
        h = fnv_feed(h, &self.ma.to_le_bytes());
        h = fnv_feed(h, &self.mb.to_le_bytes());
        h = fnv_feed(h, &self.stale.to_le_bytes());
        for v in &self.amp {
            h = fnv_feed(h, &v.to_bits().to_le_bytes());
        }
        h
    }

    /// `x2_exact_digest`: FNV-1a 64 over `e2x` (4 bytes) and EXA2X (1,024 bytes); `0` when stale.
    pub fn exact_digest(&self) -> u64 {
        if self.stale == 1 {
            return 0;
        }
        exact_digest_of(self.e2x, &self.exa)
    }

    pub fn run(&mut self, calls: &[Call]) -> bool {
        let mut ok = true;
        for c in calls {
            let r = match *c {
                Call::Init(a, b, k) => self.init(a, b, k),
                Call::Shift(s, d1, d2, d3) => self.shift(s, d1, d2, d3),
                Call::Frame(s) => self.frame(s),
                Call::Align(d) => self.align(d),
                Call::Contact(h, ax) => self.contact(h, ax),
            };
            ok &= r == 1;
        }
        ok
    }
}

/// The exact digest of `(e, four amplitudes)` as `x2_exact_digest` forms it.
pub fn exact_digest_of(e: i32, a: &[C32; 4]) -> u64 {
    let mut h = FNV_OFF;
    h = fnv_feed(h, &e.to_le_bytes());
    for c in a {
        for x in c {
            h = fnv_feed(h, &x.to_le_bytes());
        }
    }
    h
}

/// One call of an expanded program.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Init(i32, i32, i32),
    Shift(i32, i32, i32, i32),
    Frame(i32),
    Align(i32),
    Contact(f64, i32),
}

/// FNV-1a 64 of an expanded call list: per call an `i32` op code (`init 0, shift 1, frame 2, align 3, contact 4`),
/// then every argument in call order as `i32` (4 bytes) or `f64` bits (8 bytes), little-endian.
pub fn calls_digest(calls: &[Call]) -> u64 {
    let mut h = FNV_OFF;
    for c in calls {
        match *c {
            Call::Init(a, b, k) => {
                for v in [0, a, b, k] {
                    h = fnv_feed(h, &v.to_le_bytes());
                }
            }
            Call::Shift(s, d1, d2, d3) => {
                for v in [1, s, d1, d2, d3] {
                    h = fnv_feed(h, &v.to_le_bytes());
                }
            }
            Call::Frame(s) => {
                for v in [2, s] {
                    h = fnv_feed(h, &v.to_le_bytes());
                }
            }
            Call::Align(d) => {
                for v in [3, d] {
                    h = fnv_feed(h, &v.to_le_bytes());
                }
            }
            Call::Contact(hh, ax) => {
                h = fnv_feed(h, &4i32.to_le_bytes());
                h = fnv_feed(h, &hh.to_bits().to_le_bytes());
                h = fnv_feed(h, &ax.to_le_bytes());
            }
        }
    }
    h
}

/// A program entry: frame `F` (index into FRAMES) on a side, or the contact block `C(h)^m`.
#[derive(Clone, Copy, Debug)]
pub enum Step {
    F(usize, i32),
    C,
}

pub const GEN_NAMES: [&str; 7] = ["K", "U_read", "W_c", "W_ci", "W_a", "W_y", "W_x"];

fn fi(name: &str) -> usize {
    FRAMES.iter().position(|f| f.0 == name).expect("frame name")
}

/// The seven generators of section 8, in time order.
pub fn program(g: usize) -> Vec<Step> {
    use Step::*;
    let f = |n: &str, s: i32| F(fi(n), s);
    match g {
        0 => vec![f("y", 1), C, f("yi", 1)],
        1 => vec![C],
        2 => vec![f("y", 1), C, f("yi", 1), f("u28", 1)],
        3 => vec![f("ai", 0), f("y", 1), C, f("yi", 1), f("a", 0), f("u4", 1)],
        4 => vec![f("y", 1), f("y", 1), C, f("yi", 1), f("u28", 1), f("yi", 1)],
        5 | 6 => {
            let (v, vi) = if g == 5 { ("vy", "vyi") } else { ("vx", "vxi") };
            vec![
                f("y", 1), f("ai", 0), f("y", 1), C, f("yi", 1), f("a", 0), f("u4", 1), f("yi", 1),
                f(vi, 1), f("y", 1), f("y", 1), C, f("yi", 1), f("u28", 1), f("yi", 1), f(v, 1),
            ]
        }
        _ => panic!("generator index"),
    }
}

/// The expansion of section 8: the opening `x2_init(0, 0, kind)`; `F@s` as `x2_shift(s, d)` then `x2_frame(s)` with
/// `d_a = (m_F,a - m_s,a) mod 32` against the side's current mode; `C` as `m` calls `x2_contact(h, 1)`.
pub fn expand(prog: &[Step], kind: i32, h: f64, m: usize) -> Vec<Call> {
    let mut out = vec![Call::Init(0, 0, kind)];
    let mut cur = [[0i32; 3]; 2];
    for st in prog {
        match *st {
            Step::F(f, s) => {
                let t = FRAMES[f].1;
                let c = cur[s as usize];
                out.push(Call::Shift(
                    s,
                    (t[0] - c[0]).rem_euclid(32),
                    (t[1] - c[1]).rem_euclid(32),
                    (t[2] - c[2]).rem_euclid(32),
                ));
                out.push(Call::Frame(s));
                cur[s as usize] = t;
            }
            Step::C => {
                for _ in 0..m {
                    out.push(Call::Contact(h, 1));
                }
            }
        }
    }
    out
}

/// `m(g) = round((pi/4) / g)`.
pub fn m_of(g: f64) -> usize {
    (std::f64::consts::FRAC_PI_4 / g).round() as usize
}

/// The widths `H` of section 11.
pub const H: [f64; 8] = [3.0 / 4096.0, 3.0 / 512.0, 3.0 / 128.0, 3.0 / 16.0, 0.5, 1.0, 1.5, 2.0];

/// An X2 with S1's impulse loaded (S1's exact arm after one frame).
pub fn loaded(trig: Trig) -> X2 {
    let mut ex = Exact3::new();
    ex.step();
    let mut x = X2::new(trig);
    assert_eq!(x.load_impulse(&ex), 1);
    x
}

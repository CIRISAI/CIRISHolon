//! The WC kernel's referee (`engine/kernel/SPEC_WC.md` sections 1 to 5): the sixteen words held on the walk, with
//! the pump, the rent and the shared read. Stationary mode binds to `holon_closure::held_reads::Held::beat`'s
//! operation order; the moving mode binds to `held_reads::p_places_n`'s per-mode pass. No `mul_add`, no
//! reassociation. `Trig::Platform` calls Rust's `sin`, `cos`, `exp`; `Trig::Kernel` calls L1's `sincos`
//! (`loop1::sincos`) and S4's `exp` (`atom4::exp_k`).
//!
//! Plants (`plant`, 0 = none) are one-line switches named as SPEC_WC section 10 names them; the referee carries
//! those whose named gate reads the referee (WP1 and WP8 for WCG2, WP10 for WCG2m) and the others for the record.

use std::f64::consts::PI;

pub const MAXS: usize = 4096;
/// SPEC_WC section 1: `N0`, the double with bits `0x3FEBB67AE8584CAA`.
pub const N0: f64 = f64::from_bits(0x3FEB_B67A_E858_4CAA);

/// `held_reads::SUBS`: `(axis, size)` in time order.
pub const SUBS: [(usize, usize); 15] = [
    (0, 1), (1, 1), (2, 2), (1, 1), (0, 1),
    (1, 1), (2, 1), (0, 2), (2, 1), (1, 1),
    (2, 1), (0, 1), (1, 2), (0, 1), (2, 1),
];

/// The read axis. SPEC_WC section 1 writes `n = (N0, 0.0, 0.5)` and says the source binds where the two differ:
/// the source is `held_reads::chi_axis()`, whose third component is `cos(PI / 3.0)` (bits `0x3FE0000000000001`).
pub fn n_axis() -> [f64; 3] {
    let chi = PI / 3.0;
    [chi.sin(), 0.0, chi.cos()]
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Trig {
    Platform,
    Kernel,
}

pub const HALF16: i32 = 0;
pub const CORNERS: i32 = 1;
pub const AXIS32: i32 = 2;

/// `G16[c-1][m] = 1.0 - cos(c k)`, `k = (2.0 * PI * (m as f64 + 0.5)) / 16.0` (`Lattice::HalfOffset16::k_of`).
pub fn table16() -> [[f64; 16]; 2] {
    let mut g = [[0.0; 16]; 2];
    for c in 1..=2usize {
        for m in 0..16usize {
            let k = 2.0 * PI * (m as f64 + 0.5) / 16.0;
            g[c - 1][m] = 1.0 - (c as f64 * k).cos();
        }
    }
    g
}
/// `G2[c-1][m]`, `k = (2.0 * PI * m) / 2.0`, `m = 0, 1` (`Lattice::Small { l: 2, half: false }::k_of`).
pub fn table2() -> [[f64; 2]; 2] {
    let mut g = [[0.0; 2]; 2];
    for c in 1..=2usize {
        for m in 0..2usize {
            let k = 2.0 * PI * (m as f64 + 0.0) / 2.0;
            g[c - 1][m] = 1.0 - (c as f64 * k).cos();
        }
    }
    g
}
/// `G32[c-1][m]`, `k = (2.0 * PI * m) / 32.0`, `m = 0 .. 4` (`Lattice::Full32::k_of`).
pub fn table32() -> [[f64; 5]; 2] {
    let mut g = [[0.0; 5]; 2];
    for c in 1..=2usize {
        for m in 0..5usize {
            let k = 2.0 * PI * (m as f64 + 0.0) / 32.0;
            g[c - 1][m] = 1.0 - (c as f64 * k).cos();
        }
    }
    g
}
/// Plant WP5's table: the corners built at `k = pi (m + 1/2)` (a half-offset 2-lattice).
pub fn table2_half() -> [[f64; 2]; 2] {
    let mut g = [[0.0; 2]; 2];
    for c in 1..=2usize {
        for m in 0..2usize {
            let k = 2.0 * PI * (m as f64 + 0.5) / 2.0;
            g[c - 1][m] = 1.0 - (c as f64 * k).cos();
        }
    }
    g
}

/// The per-axis lattice index of state `i`'s mode on carrier `kind` (`[m_1, m_2, m_3]`), and the table it reads.
pub fn mode_m(kind: i32, i: usize) -> [usize; 3] {
    match kind {
        HALF16 => [i % 16, (i / 16) % 16, i / 256],
        CORNERS => {
            let c = i / 2;
            [c & 1, (c >> 1) & 1, (c >> 2) & 1]
        }
        _ => {
            let (a, m) = (i / 4, i % 4 + 1);
            let mut v = [0usize; 3];
            v[a] = m;
            v
        }
    }
}

pub fn nstate(kind: i32) -> usize {
    match kind {
        HALF16 => 4096,
        CORNERS => 16,
        _ => 12,
    }
}

#[derive(Clone)]
pub struct Words {
    pub trig: Trig,
    pub plant: u32,
    pub carrier: i32,
    pub nstate: usize,
    pub flags: i32,
    pub t_n: i32,
    pub t: i64,
    pub delta: f64,
    pub h: f64,
    pub a: f64,
    pub refusals: i32,
    pub rmask: Vec<i32>,
    pub f: Vec<[f64; 3]>,
    pub bank: Vec<[f64; 3]>,
    pub rent: Vec<f64>,
    /// `(c_i, s_i)` of up to 4 segments, then `e`, per state (stationary mode).
    pub trigc: Vec<[(f64, f64); 4]>,
    pub e: Vec<f64>,
    n: [f64; 3],
    t16: [[f64; 16]; 2],
    t2: [[f64; 2]; 2],
    t32: [[f64; 5]; 2],
}

impl Words {
    pub fn new(trig: Trig) -> Words {
        Words {
            trig,
            plant: 0,
            carrier: -1,
            nstate: 0,
            flags: 0,
            t_n: 1,
            t: 0,
            delta: 0.0,
            h: 0.0,
            a: 0.0,
            refusals: 0,
            rmask: vec![0; MAXS],
            f: vec![[0.0; 3]; MAXS],
            bank: vec![[0.0; 3]; MAXS],
            rent: vec![0.0; MAXS],
            trigc: vec![[(1.0, 0.0); 4]; MAXS],
            e: vec![1.0; MAXS],
            n: n_axis(),
            t16: table16(),
            t2: table2(),
            t32: table32(),
        }
    }

    fn sincos(&self, x: f64) -> (f64, f64) {
        match self.trig {
            Trig::Platform => (x.sin(), x.cos()),
            Trig::Kernel => crate::loop1::sincos(x),
        }
    }
    fn exp(&self, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => x.exp(),
            Trig::Kernel => crate::atom4::exp_k(x),
        }
    }

    /// The fifteen `g_s` of state `i`.
    pub fn gvec(&self, i: usize) -> [f64; 15] {
        let m = mode_m(self.carrier, i);
        let mut g = [0.0; 15];
        let t2h = table2_half();
        for (s, (ax, c)) in SUBS.iter().enumerate() {
            g[s] = match self.carrier {
                HALF16 => self.t16[c - 1][m[*ax]],
                CORNERS => {
                    if self.plant == 5 {
                        t2h[c - 1][m[*ax]]
                    } else {
                        self.t2[c - 1][m[*ax]]
                    }
                }
                _ => self.t32[c - 1][m[*ax]],
            };
        }
        g
    }

    /// `held_reads::cum` at an integer place `p` (`0 ..= 15`): `sum_(s < p) g_s` from `0.0`, then `+ 0.0 g_p`
    /// below 15 (the instrument's `f * g[i]` with `f = 0`).
    pub fn cum(g: &[f64; 15], p: usize) -> f64 {
        if p >= 15 {
            let mut s = 0.0;
            for x in g.iter() {
                s += *x;
            }
            return s;
        }
        let mut s = 0.0;
        for x in g[..p].iter() {
            s += *x;
        }
        s + 0.0 * g[p]
    }

    fn places(mask: i32) -> Vec<usize> {
        (0..16usize).filter(|p| mask >> p & 1 == 1).collect()
    }

    /// Stationary TRIG and `e` of state `i` (SPEC section 1, `Held::with_groups`'s segments).
    fn set_trig(&mut self, i: usize) {
        let g = self.gvec(i);
        let mut pos = Self::places(self.rmask[i]);
        if self.plant == 1 {
            // WP1: the read placed before sub-step p + 1
            pos = pos.iter().map(|p| (p + 1).min(15)).collect();
        }
        let mut prev = 0.0;
        // unused segment slots are zero (the kernel clears the state's 64 TRIG bytes first)
        let mut tc = [(0.0, 0.0); 4];
        let mut si = 0;
        for p in pos.iter() {
            let c = Self::cum(&g, *p);
            let seg = c - prev;
            prev = c;
            let (s, co) = self.sincos(self.delta * seg);
            tc[si] = (co, s);
            si += 1;
        }
        let seg = Self::cum(&g, 15) - prev;
        let (s, co) = self.sincos(self.delta * seg);
        tc[si] = (co, s);
        self.trigc[i] = tc;
        self.e[i] = if self.plant == 3 { 1.0 - self.h } else { self.exp(-self.h) };
        if self.plant == 4 && i % 2 == 1 && self.carrier == CORNERS {
            self.e[i] = self.exp(-(2.0 * self.h));
        }
    }

    pub fn init(&mut self) {
        *self = Words { trig: self.trig, plant: self.plant, ..Words::new(self.trig) };
    }

    pub fn set_carrier(&mut self, kind: i32) -> i32 {
        if !(0..=2).contains(&kind) {
            self.refusals += 1;
            return 0;
        }
        self.carrier = kind;
        self.nstate = nstate(kind);
        self.t = 0;
        for i in 0..self.nstate {
            self.f[i] = self.n;
            self.rmask[i] = 1;
            self.rent[i] = 0.0;
            self.set_trig(i);
        }
        1
    }

    pub fn params(&mut self, delta: f64, h: f64, a: f64, flags: i32, t_n: i32) -> i32 {
        let ok = delta > 0.0 && delta < 1.0 && h > 0.0 && h < 1.0 && a >= 0.0 && a < 1.0 && (0..=1).contains(&flags) && (flags == 0 || t_n >= 1);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        self.delta = delta;
        self.h = h;
        self.a = a;
        self.flags = flags;
        self.t_n = t_n;
        self.t = 0;
        if self.carrier >= 0 {
            for i in 0..self.nstate {
                self.set_trig(i);
            }
        }
        1
    }

    pub fn reads(&mut self, lo: i32, hi: i32, mask: i32) -> i32 {
        let cnt = (mask & 0xFFFF).count_ones();
        if self.carrier < 0 || lo < 0 || hi as usize > self.nstate || lo >= hi || mask & !0xFFFF != 0 || cnt == 0 || cnt > 3 {
            self.refusals += 1;
            return 0;
        }
        for i in lo as usize..hi as usize {
            self.rmask[i] = mask;
            self.set_trig(i);
        }
        1
    }

    #[inline]
    fn dot(&self, f: &[f64; 3]) -> f64 {
        f[0] * self.n[0] + f[1] * self.n[1] + f[2] * self.n[2]
    }
    #[inline]
    fn rotate_z(f: &mut [f64; 3], c: f64, s: f64) {
        let (x, y) = (f[0], f[1]);
        f[0] = c * x - s * y;
        f[1] = s * x + c * y;
    }
    #[inline]
    fn read_vec(&self, f: &mut [f64; 3], e: f64) {
        let n = self.n;
        let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
        for q in 0..3 {
            f[q] = n[q] * d + e * (f[q] - n[q] * d);
        }
    }
    #[inline]
    fn pump(&self, f: &mut [f64; 3], a: f64) {
        for q in 0..3 {
            f[q] += a * (self.n[q] - f[q]);
        }
    }

    /// One beat over every state; returns the sum of RENT in rising index.
    pub fn beat(&mut self, pump: i32) -> f64 {
        let a = if pump == 1 { self.a } else { 0.0 };
        let moving = self.flags & 1 == 1;
        let tf = self.t_n as f64;
        let (dl_t, h_t, h_t1) = if moving {
            let x = self.t as f64 / tf;
            let x1 = (self.t + 1) as f64 / tf;
            let h1 = if self.t + 1 >= self.t_n as i64 { 0.0 } else { 2.0 / tf * (1.5 - x1) };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), h1)
        } else {
            (0.0, 0.0, 0.0)
        };
        let mut total = 0.0;
        for i in 0..self.nstate {
            let mut f = self.f[i];
            let bef;
            if moving {
                // p_places_n's per-mode pass, one read at the state's place
                let g = self.gvec(i);
                let mut pre = [0.0f64; 16];
                for s in 0..15 {
                    let th = dl_t * g[s];
                    pre[s + 1] = pre[s] + th;
                }
                let p = Self::places(self.rmask[i])[0];
                let before = if p >= 15 { pre[15] } else { pre[p] + 0.0 * (dl_t * g[p]) };
                let after = if self.plant == 10 && p < 15 { pre[15] - pre[p + 1] } else { pre[15] - before };
                let hb = if self.carrier == CORNERS && i % 2 == 1 { h_t1 } else { h_t };
                let e = self.exp(-hb);
                let (s1, c1) = self.sincos(before);
                Self::rotate_z(&mut f, c1, s1);
                self.read_vec(&mut f, e);
                let (s2, c2) = self.sincos(after);
                Self::rotate_z(&mut f, c2, s2);
                // the moving mode carries no pump (SPEC section 1)
                let _ = a;
                bef = self.dot(&f);
            } else {
                let tc = self.trigc[i];
                let npos = (self.rmask[i] & 0xFFFF).count_ones() as usize;
                let e = self.e[i];
                let mut pumped = false;
                let mut b0 = 0.0;
                for si in 0..=npos {
                    Self::rotate_z(&mut f, tc[si].0, tc[si].1);
                    if si < npos {
                        self.read_vec(&mut f, e);
                        if self.plant == 2 && si == 0 {
                            b0 = self.dot(&f);
                            self.pump(&mut f, a);
                            pumped = true;
                        }
                    }
                }
                if pumped {
                    bef = b0;
                } else {
                    bef = self.dot(&f);
                    self.pump(&mut f, a);
                }
            }
            let aft = self.dot(&f);
            self.f[i] = f;
            self.rent[i] = if self.plant == 8 { a * (1.0 - aft) } else { aft - bef };
            total += self.rent[i];
        }
        self.t += 1;
        total
    }

    pub fn rho(&self, lo: usize, hi: usize) -> f64 {
        let mut s = 0.0;
        for i in lo..hi {
            s += self.dot(&self.f[i]);
        }
        s / (hi - lo) as f64
    }
    pub fn rent_sum(&self, lo: usize, hi: usize) -> f64 {
        let mut s = 0.0;
        for i in lo..hi {
            s += self.rent[i];
        }
        s
    }
    fn set_states(&self, bits: u32) -> Vec<usize> {
        let mut v: Vec<usize> = (0..self.nstate.min(32)).filter(|i| bits >> i & 1 == 1).collect();
        if self.plant == 9 {
            v.reverse();
        }
        v
    }
    pub fn rent_set(&mut self, bits: i32) -> f64 {
        if self.carrier != CORNERS {
            self.refusals += 1;
            return 0.0;
        }
        let mut s = 0.0;
        for i in self.set_states(bits as u32) {
            s += self.rent[i];
        }
        s
    }
    pub fn rho_set(&mut self, bits: i32) -> f64 {
        if self.carrier != CORNERS || bits & 0xFFFF == 0 {
            self.refusals += 1;
            return 0.0;
        }
        let mut s = 0.0;
        for i in self.set_states(bits as u32) {
            s += self.dot(&self.f[i]);
        }
        s
    }
    pub fn push(&mut self, eps: f64) {
        for i in 0..self.nstate {
            for q in 0..3 {
                self.f[i][q] += eps * self.n[q];
            }
        }
    }
    pub fn save(&mut self) {
        for i in 0..self.nstate {
            self.bank[i] = self.f[i];
        }
    }
    pub fn load(&mut self) {
        for i in 0..self.nstate {
            self.f[i] = self.bank[i];
        }
    }
}

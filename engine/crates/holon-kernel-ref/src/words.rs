//! The WC kernel's referee (`engine/kernel/SPEC_WC.md` sections 1 to 5): the sixteen words held on the walk, with
//! the pump, the rent and the shared read. Stationary mode binds to `holon_closure::held_reads::Held::beat`'s
//! operation order; the moving mode binds to `held_reads::p_places_n`'s per-mode pass. No `mul_add`, no
//! reassociation. `Trig::Platform` calls Rust's `sin`, `cos`, `exp`; `Trig::Kernel` calls L1's `sincos`
//! (`loop1::sincos`) and S4's `exp` (`atom4::exp_k`).
//!
//! Plants (`plant`, 0 = none) are one-line switches named as SPEC_WC section 10 names them; the referee carries
//! those whose named gate reads the referee (WP1 and WP8 for WCG2, WP10 for WCG2m) and the others for the record.

use std::f64::consts::PI;

/// `one_read::read_bloch`'s order (amendment 2, section 1): `((B_q0 f0) + (B_q1 f1)) + (B_q2 f2)`, from the old `f`.
/// `regroup` is SPEC_WC amendment 3's referee plant (`PLANT_A3_REGROUP`): `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))`. When
/// [`GROUPING_COUNT`] holds a count, both groupings are formed and the applications whose bits differ are counted (amendment 3,
/// section 4, the landing's rerun); the result is the same bits either way.
fn read_bloch(b: &[[f64; 3]; 3], f: [f64; 3], regroup: bool, slot1: bool) -> [f64; 3] {
    let a = [0, 1, 2].map(|i| b[i][0] * f[0] + b[i][1] * f[1] + b[i][2] * f[2]);
    let counting = GROUPING_COUNT.with(|c| c.get().is_some());
    if !regroup && !counting {
        return a;
    }
    let g = [0, 1, 2].map(|i| b[i][0] * f[0] + (b[i][1] * f[1] + b[i][2] * f[2]));
    if counting {
        let diff = (0..3).any(|i| a[i].to_bits() != g[i].to_bits()) as u64;
        GROUPING_COUNT.with(|c| {
            let mut v = c.get().unwrap();
            v[0] += 1;
            v[1] += diff;
            if slot1 {
                v[2] += 1;
                v[3] += diff;
            }
            c.set(Some(v));
        });
    }
    if regroup { g } else { a }
}

thread_local! {
    /// Amendment 3's landing count, off unless set: `[applications, of them differing, applications on BM1, of them differing]`.
    pub static GROUPING_COUNT: std::cell::Cell<Option<[u64; 4]>> = const { std::cell::Cell::new(None) };
}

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
/// SPEC_WC amendment 1, carrier 3: the host-written table (`wc_table`, `wc_gtab`, `wc_mode`).
pub const TABLE: i32 = 3;
/// Amendment 1's table sizes: GTAB `128 x 15` f64, MTAB `4096` i32.
pub const TAB_MODES: usize = 128;
/// `0x1p-51`, the unit check's bar on `(n0 n0 + n2 n2) - 1` (amendment 1, section 4).
pub const UNIT_BAR: f64 = f64::from_bits(0x3CC0_0000_0000_0000);

/// Amendment 1's referee plants (the frozen plants keep their numbers 1 to 10): the axis stores exchanged (WA-P1),
/// the dot and the read keeping the record's `n2` (WA-P4), carrier 3's `g` read transposed (WA-P5).
pub const PLANT_A1_SWAP: u32 = 101;
pub const PLANT_A1_DOT_N2: u32 = 104;
pub const PLANT_A1_TRANSPOSE: u32 = 105;
/// WA-P6 on the referee (WA2 (iii), read once p_modes_scaled is bound): the width scale applied to delta(t), not h(t).
pub const PLANT_A1_SCALE_DELTA: u32 = 106;
/// SPEC_WC amendment 2, WB-P2 (in the fragment and the referee together): in the moving mode `b = 0` states read `BM1`.
pub const PLANT_A2_B0_READS_BM1: u32 = 202;
/// SPEC_WC amendment 3, the referee's WB-P3: the application's sum regrouped, at both read sites and both slots.
pub const PLANT_A3_REGROUP: u32 = 203;

/// How the host forms an axis's bits (amendment 1, section 1, binding): `chi = d * PI / 180.0`, `(chi.sin(), chi.cos())`,
/// in platform mode.
pub fn axis_bits(d: f64) -> (f64, f64) {
    let chi = d * PI / 180.0;
    (chi.sin(), chi.cos())
}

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
        AXIS32 => {
            let (a, m) = (i / 4, i % 4 + 1);
            let mut v = [0usize; 3];
            v[a] = m;
            v
        }
        // carrier 3 has no lattice index: its rows are host-written
        _ => [0, 0, 0],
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
    /// The read axis, header `@64` (`n0`) and `@72` (`n2`); `n[1]` is the literal `+0.0` (amendment 1, section 1).
    pub n: [f64; 3],
    t16: [[f64; 16]; 2],
    t2: [[f64; 2]; 2],
    t32: [[f64; 5]; 2],
    /// Amendment 1: the moving mode's width scale `s` (header `@88`, default `1.0`).
    pub ws: f64,
    /// Amendment 1: `gcount` `@80`, `mcount` `@84`, `tab_nmodes` `@96`, `tab_nstate` `@100`.
    pub gcount: i32,
    pub mcount: i32,
    pub tab_nmodes: i32,
    pub tab_nstate: i32,
    /// GTAB (`128 x 15`, row-major by mode), MTAB (i32 per state), META's `mode` per state.
    pub gtab: Vec<f64>,
    pub mtab: Vec<i32>,
    pub meta_mode: Vec<i32>,
    /// Amendment 2: `rkind` `@104`, `bcount` `@108`, `BM0` and `BM1` (nine f64 each, row-major; kept by `wc_init`).
    pub rkind: i32,
    pub bcount: i32,
    pub bm: [f64; 18],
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
            ws: 1.0,
            gcount: 0,
            mcount: 0,
            tab_nmodes: 0,
            tab_nstate: 0,
            rkind: 0,
            bcount: 0,
            bm: [0.0; 18],
            gtab: vec![0.0; TAB_MODES * 15],
            mtab: vec![0; MAXS],
            meta_mode: vec![0; MAXS],
        }
    }

    fn sincos(&self, x: f64) -> (f64, f64) {
        match self.trig {
            Trig::Platform => (x.sin(), x.cos()),
            Trig::Kernel => crate::loop1::sincos(x),
        }
    }
    /// The mode's `exp` (kernel mode: S4's `atom4`; platform: Rust's), as the beat forms `e` (amendment 2 forms `B` from it).
    pub fn exp(&self, x: f64) -> f64 {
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
                AXIS32 => self.t32[c - 1][m[*ax]],
                _ => {
                    let mode = self.meta_mode[i] as usize;
                    if self.plant == PLANT_A1_TRANSPOSE {
                        self.gtab[s * self.tab_nmodes as usize + mode]
                    } else {
                        self.gtab[mode * 15 + s]
                    }
                }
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

    /// `wc_init` (amendment 1, section 4): the header's bytes `0x0 .. 0x67` zeroed, then the record's axis bits at `@64`, `@72`
    /// and `1.0` at `@88`. Memory outside the header (FLAV, BANK, RENT, TRIG, META, GTAB, MTAB) is the kernel's and is kept.
    pub fn init(&mut self) {
        self.carrier = -1;
        self.nstate = 0;
        self.flags = 0;
        self.t_n = 0;
        self.t = 0;
        self.delta = 0.0;
        self.h = 0.0;
        self.a = 0.0;
        self.refusals = 0;
        self.n = n_axis();
        self.ws = 1.0;
        self.gcount = 0;
        self.mcount = 0;
        self.tab_nmodes = 0;
        self.tab_nstate = 0;
        // amendment 2: header bytes 0x68 .. 0x6F zeroed; BM0 and BM1 kept
        self.rkind = 0;
        self.bcount = 0;
    }

    fn refuse(&mut self) -> i32 {
        self.refusals += 1;
        0
    }

    pub fn set_carrier(&mut self, kind: i32) -> i32 {
        if !(0..=3).contains(&kind) {
            return self.refuse();
        }
        if kind == TABLE && (self.tab_nmodes == 0 || self.gcount != 15 * self.tab_nmodes || self.mcount != self.tab_nstate) {
            return self.refuse();
        }
        self.carrier = kind;
        self.nstate = if kind == TABLE { self.tab_nstate as usize } else { nstate(kind) };
        self.t = 0;
        for i in 0..self.nstate {
            self.meta_mode[i] = match kind {
                TABLE => self.mtab[i],
                CORNERS => (i >> 1) as i32,
                _ => i as i32,
            };
            self.f[i] = self.n;
            self.rmask[i] = 1;
            self.rent[i] = 0.0;
            self.set_trig(i);
        }
        self.bcount = 0;
        1
    }

    /// `wc_axis(n0, n2)` (amendment 1, section 4).
    pub fn axis(&mut self, n0: f64, n2: f64) -> i32 {
        let fin = |x: f64| x.abs() < f64::INFINITY;
        if !fin(n0) || !fin(n2) || n0 < 0.0 || n0 > 1.0 || n2.abs() > 1.0 {
            return self.refuse();
        }
        let r = (n0 * n0 + n2 * n2) - 1.0;
        if r.abs() > UNIT_BAR {
            return self.refuse();
        }
        self.n = if self.plant == PLANT_A1_SWAP { [n2, 0.0, n0] } else { [n0, 0.0, n2] };
        for i in 0..self.nstate {
            self.f[i] = self.n;
            self.bank[i] = self.n;
            self.rent[i] = 0.0;
        }
        self.t = 0;
        self.bcount = 0;
        1
    }

    /// `wc_table(nmodes, nstate)`.
    pub fn table(&mut self, nmodes: i32, nstate: i32) -> i32 {
        if !(1..=TAB_MODES as i32).contains(&nmodes) || !(1..=MAXS as i32).contains(&nstate) {
            return self.refuse();
        }
        self.tab_nmodes = nmodes;
        self.tab_nstate = nstate;
        self.gcount = 0;
        self.mcount = 0;
        if self.carrier == TABLE {
            self.nstate = 0;
        }
        1
    }

    /// `wc_gtab(m, s_idx, g)`: row-major, slot `m * 15 + s_idx` must be the next.
    pub fn gtab_set(&mut self, m: i32, s_idx: i32, g: f64) -> i32 {
        if self.tab_nmodes == 0
            || m < 0
            || m >= self.tab_nmodes
            || !(0..15).contains(&s_idx)
            || m * 15 + s_idx != self.gcount
            || !(g.abs() < f64::INFINITY)
            || g < 0.0
            || g > 2.0
        {
            return self.refuse();
        }
        self.gtab[(m * 15 + s_idx) as usize] = g;
        self.gcount += 1;
        1
    }

    /// `wc_mode(i, m)`: states in rising order.
    pub fn mode_set(&mut self, i: i32, m: i32) -> i32 {
        if self.tab_nmodes == 0 || i != self.mcount || i < 0 || i >= self.tab_nstate || m < 0 || m >= self.tab_nmodes {
            return self.refuse();
        }
        self.mtab[i as usize] = m;
        self.mcount += 1;
        1
    }

    /// `wc_wscale(s)`.
    pub fn wscale(&mut self, s: f64) -> i32 {
        if !(s.abs() < f64::INFINITY) || s <= 0.0 || s > 4.0 {
            return self.refuse();
        }
        self.ws = s;
        self.bcount = 0;
        1
    }

    /// `wc_kind(k)` (amendment 2).
    pub fn kind(&mut self, k: i32) -> i32 {
        if !(0..=1).contains(&k) {
            return self.refuse();
        }
        self.rkind = k;
        self.bcount = 0;
        1
    }

    /// `wc_bmat(slot, q, x)` (amendment 2): entries in order, slot 0's nine then slot 1's.
    pub fn bmat(&mut self, slot: i32, q: i32, x: f64) -> i32 {
        if self.rkind != 1 || !(0..=1).contains(&slot) || !(0..=8).contains(&q) || slot * 9 + q != self.bcount || !(x.abs() < f64::INFINITY) || x.abs() > 1.0 {
            return self.refuse();
        }
        self.bm[(slot * 9 + q) as usize] = x;
        self.bcount += 1;
        1
    }

    /// The moving mode's widths before beat `t` as the beat forms them (amendment 1's scale first): `(ht, ht1)`.
    pub fn moving_widths(&self) -> (f64, f64) {
        let tf = self.t_n as f64;
        let x = self.t as f64 / tf;
        let x1 = (self.t + 1) as f64 / tf;
        let h1 = if self.t + 1 >= self.t_n as i64 { 0.0 } else { 2.0 / tf * (1.5 - x1) };
        (self.ws * (2.0 / tf * (1.5 - x)), self.ws * h1)
    }

    /// Header bytes `0x0 .. 0x6F` and `BM0`, `BM1` (144 bytes): amendment 2's state digest (B6).
    pub fn header_a2_bytes(&self) -> Vec<u8> {
        let mut b = self.header_bytes();
        b.extend_from_slice(&self.rkind.to_le_bytes());
        b.extend_from_slice(&self.bcount.to_le_bytes());
        for x in self.bm.iter() {
            b.extend_from_slice(&x.to_le_bytes());
        }
        b
    }

    /// `wc_fset(i, f0, f1, f2)`.
    pub fn fset(&mut self, i: i32, f0: f64, f1: f64, f2: f64) -> i32 {
        let fin = |x: f64| x.abs() < f64::INFINITY;
        if i < 0 || i as usize >= self.nstate || !fin(f0) || !fin(f1) || !fin(f2) {
            return self.refuse();
        }
        self.f[i as usize] = [f0, f1, f2];
        1
    }

    /// `wc_flav(i, q)`.
    pub fn flav(&mut self, i: i32, q: i32) -> f64 {
        if i < 0 || i as usize >= self.nstate || !(0..3).contains(&q) {
            self.refusals += 1;
            return 0.0;
        }
        self.f[i as usize][q as usize]
    }

    /// The header's bytes `0x0 .. 0x67` as the kernel lays them out (amendment 1, section 3).
    pub fn header_bytes(&self) -> Vec<u8> {
        let mut b = vec![0u8; 0x68];
        let put = |b: &mut Vec<u8>, at: usize, x: &[u8]| b[at..at + x.len()].copy_from_slice(x);
        put(&mut b, 0, &self.carrier.max(0).to_le_bytes());
        put(&mut b, 4, &(self.nstate as i32).to_le_bytes());
        put(&mut b, 8, &self.flags.to_le_bytes());
        put(&mut b, 12, &self.t_n.to_le_bytes());
        put(&mut b, 16, &self.t.to_le_bytes());
        put(&mut b, 24, &self.delta.to_le_bytes());
        put(&mut b, 32, &self.h.to_le_bytes());
        put(&mut b, 40, &self.a.to_le_bytes());
        put(&mut b, 48, &self.refusals.to_le_bytes());
        put(&mut b, 64, &self.n[0].to_le_bytes());
        put(&mut b, 72, &self.n[2].to_le_bytes());
        put(&mut b, 80, &self.gcount.to_le_bytes());
        put(&mut b, 84, &self.mcount.to_le_bytes());
        put(&mut b, 88, &self.ws.to_le_bytes());
        put(&mut b, 96, &self.tab_nmodes.to_le_bytes());
        put(&mut b, 100, &self.tab_nstate.to_le_bytes());
        b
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
        self.bcount = 0;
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
        let n2 = if self.plant == PLANT_A1_DOT_N2 { n_axis()[2] } else { self.n[2] };
        f[0] * self.n[0] + f[1] * self.n[1] + f[2] * n2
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
        // the kernel forms the read's d with $wc_dot
        let d = self.dot(f);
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
        // amendment 2: kind 1 needs its matrices; a refused beat changes nothing
        if self.rkind == 1 && (if moving { self.bcount != 18 || self.t >= self.t_n as i64 } else { self.bcount < 9 }) {
            self.refusals += 1;
            return 0.0;
        }
        let bm0: [[f64; 3]; 3] = [[self.bm[0], self.bm[1], self.bm[2]], [self.bm[3], self.bm[4], self.bm[5]], [self.bm[6], self.bm[7], self.bm[8]]];
        let bm1: [[f64; 3]; 3] = [[self.bm[9], self.bm[10], self.bm[11]], [self.bm[12], self.bm[13], self.bm[14]], [self.bm[15], self.bm[16], self.bm[17]]];
        let tf = self.t_n as f64;
        let (dl_t, h_t, h_t1) = if moving {
            let x = self.t as f64 / tf;
            let x1 = (self.t + 1) as f64 / tf;
            let h1 = if self.t + 1 >= self.t_n as i64 { 0.0 } else { 2.0 / tf * (1.5 - x1) };
            // amendment 1: the width scale, left operand s (s = 1.0 changes no bit)
            if self.plant == PLANT_A1_SCALE_DELTA {
                (self.ws * (2.0 / tf * (1.0 + x)), 2.0 / tf * (1.5 - x), h1)
            } else {
                (2.0 / tf * (1.0 + x), self.ws * (2.0 / tf * (1.5 - x)), self.ws * h1)
            }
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
                let b1 = self.carrier == CORNERS && i % 2 == 1;
                let (s1, c1) = self.sincos(before);
                Self::rotate_z(&mut f, c1, s1);
                if self.rkind == 1 {
                    let use1 = b1 || self.plant == PLANT_A2_B0_READS_BM1;
                    f = read_bloch(if use1 { &bm1 } else { &bm0 }, f, self.plant == PLANT_A3_REGROUP, use1);
                } else {
                    let hb = if b1 { h_t1 } else { h_t };
                    let e = self.exp(-hb);
                    self.read_vec(&mut f, e);
                }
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
                        if self.rkind == 1 {
                            f = read_bloch(&bm0, f, self.plant == PLANT_A3_REGROUP, false);
                        } else {
                            self.read_vec(&mut f, e);
                        }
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
        if self.rkind == 1 && moving {
            self.bcount = 0;
        }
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

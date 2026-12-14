//! The referee for tier LINE (`engine/kernel/SPEC_LINE.md`, FROZEN 2026-12-14 at `e1e8e8d8`, with amendment 1): a
//! fork of tier COPIES' referee (`copies.rs`) with the line read `E_a = cos(theta) 1 - i sin(theta) (sigma_a (x)
//! tau_x)` on one copy, as the binding lane table of section 1 (row 0 is COPIES' read), start 4 (a thing with a
//! flavour vector across every axis, its mirror empty), the flavour vector per copy into OUT 44 to 52 under `lflag`,
//! and the exports `ln_set_line`, `ln_now` and `ln_clear`.
//!
//! [`Line`] owns the tier's whole memory image (`(memory 464 464)`) laid out as COPIES' section 2, so the kernel's
//! memory and this image are compared region by region. It is written lane by lane in scalar `f64`: each lane of the
//! kernel's `f64x2` arithmetic is the scalar expression of the same shape, so the two agree in every bit. It is
//! self-contained outside its tests (`std` and `holon_draw` only), so the ladder page's crate compiles this file by
//! `#[path]`.
//!
//! The law it draws is `CIRISHolon.Read.read_mixture` on an empty mirror (`Meeting.meet_across_thing` with `pz = 0`):
//! along the axis kept, across multiplied by `e = cc^2 - ss^2`, the count kept; two reads in a row are one read of the
//! summed angle (`MirrorCarrier.mix_add`); a read on one copy leaves the others (`OneClass.one_class_read`).

use holon_draw::{Instance, Kind};

/// Bytes of the memory image: 464 pages.
pub const MEM_BYTES: usize = 464 * 65536;
/// Sites per axis, the centre, the sites of the box.
pub const L: usize = 38;
pub const C: i32 = 19;
pub const N: usize = L * L * L;
/// Bytes of one site: four reals, four vectors, two lanes.
pub const SITE: usize = 256;
/// Frames the tier never steps past: three beats.
pub const CAP: i32 = 9;
/// Bytes of one mark record, and the records MARKS holds.
pub const MARK_BYTES: usize = 52;
pub const MARKS_MAX: usize = 41168;

// Header (section 2).
pub const H_REGIME: usize = 0;
pub const H_T: usize = 4;
pub const H_CLS: usize = 8;
pub const H_START: usize = 12;
pub const H_MARK_COUNT: usize = 16;
pub const H_BUDGET: usize = 20;
pub const H_ALIKE: usize = 24;
pub const H_RU: usize = 32;
pub const H_CC: usize = 40;
pub const H_SS: usize = 48;
/// The pending read's kind (SPEC_LINE 2): 0 plain, 1 to 3 the line about x, y, z.
pub const H_LAX: usize = 28;
/// The flavour flag (SPEC_LINE 2).
pub const H_LFLAG: usize = 56;
pub const HEADER_BYTES: usize = 64;

// Regions (section 2).
pub const BLOCKS: usize = 0x40;
pub const LOG: usize = 0x80;
pub const LOG_BYTES: usize = 72;
/// The LINE block (amendment 1): `ln_now`'s cc at +0, ss at +8.
pub const LINEB: usize = 0xC8;
pub const LINEB_BYTES: usize = 16;
pub const OUT: usize = 0x100;
pub const OUT_SLOTS: usize = 64;
pub const STYLE: usize = 0x400;
pub const PAINT: usize = 0x500;
pub const CELLS: usize = 0x10000;
pub const SCRATCH: usize = 0xD80000;
pub const MARKS: usize = 0x1AF0000;
pub const CELLS_BYTES: usize = N * SITE;

/// The gaps no routine writes (section 2), as `[start, end)`.
pub const GAPS: [(usize, usize); 7] = [
    (0x00D8, 0x0100),
    (0x0300, 0x0400),
    (0x0480, 0x0500),
    (0x0520, 0x10000),
    (0xD75800, 0xD80000),
    (0x1AE5800, 0x1AF0000),
    (0x1CFAA40, MEM_BYTES),
];

/// The thing's three frames, each `(axis, hop)` in the order applied (`SPEC_S1P.md` section 1).
pub const FRAMES: [[(usize, i32); 5]; 3] = [
    [(1, 1), (2, 1), (3, 2), (2, 1), (1, 1)],
    [(2, 1), (3, 1), (1, 2), (3, 1), (2, 1)],
    [(3, 1), (1, 1), (2, 2), (1, 1), (3, 1)],
];

/// The defaults of STYLE slots 0 and 1 (section 7).
pub const STYLE_DEFAULTS: [f64; 2] = [1.0, 1.0];
/// The defaults of PAINT slots 0 to 7.
pub const PAINT_DEFAULTS: [[u8; 4]; 8] = [
    [224, 122, 95, 255],
    [130, 179, 102, 255],
    [106, 155, 204, 255],
    [255, 255, 255, 255],
    [237, 233, 223, 255],
    [237, 233, 223, 255],
    [237, 233, 223, 255],
    [237, 233, 223, 255],
];

/// The largest `abs(u)` `cp_set_read` takes, `2^26`.
pub const U_MAX: f64 = 67108864.0;

/// `clamp01` (section 1), as two comparisons.
pub fn clamp01(x: f64) -> f64 {
    if x > 1.0 {
        1.0
    } else if x > 0.0 {
        x
    } else {
        0.0
    }
}

/// `alpha(x) = i32.trunc_f64_u(clamp01(x) x 255.0)`, as a byte.
pub fn alpha(x: f64) -> u8 {
    (clamp01(x) * 255.0) as u32 as u8
}

/// FNV-1a 64 over bytes, from a running hash.
pub fn fnv(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}
pub const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

/// Site index of `(x, y, z)`.
#[inline]
pub fn site(x: usize, y: usize, z: usize) -> usize {
    x + L * (y + L * z)
}

/// The coordinates of site `i`.
#[inline]
pub fn coords(i: usize) -> [usize; 3] {
    [i % L, (i / L) % L, i / (L * L)]
}

/// The neighbour of site `i` displaced by `n` along axis `a` (1 to 3), wrapped mod 38.
#[inline]
fn shift(i: usize, a: usize, n: i32) -> usize {
    let mut c = coords(i);
    let k = a - 1;
    c[k] = ((c[k] as i32 + n).rem_euclid(L as i32)) as usize;
    site(c[0], c[1], c[2])
}

/// One sub-step line of `SPEC_S1.md` section 1 on one lane, with `a` the minus operand and `b` the plus operand,
/// each `[u_re, u_im, d_re, d_im]`.
#[inline]
pub fn s1_line(axis: usize, a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    match axis {
        1 => {
            let t1re = a[0] + a[2];
            let t1im = a[1] + a[3];
            let t2re = b[0] - b[2];
            let t2im = b[1] - b[3];
            [0.5 * (t1re + t2re), 0.5 * (t1im + t2im), 0.5 * (t1re - t2re), 0.5 * (t1im - t2im)]
        }
        2 => {
            let p_re = a[0] + a[3];
            let p_im = a[1] - a[2];
            let q_re = b[0] - b[3];
            let q_im = b[1] + b[2];
            [0.5 * (p_re + q_re), 0.5 * (p_im + q_im), 0.5 * (q_im - p_im), 0.5 * (p_re - q_re)]
        }
        _ => [a[0], a[1], b[2], b[3]],
    }
}

/// The whole state of tier LINE: its memory image.
pub struct Line {
    mem: Vec<u8>,
}

impl Default for Line {
    fn default() -> Self {
        Self::new()
    }
}

impl Line {
    /// The image before any call: all zero (`regime = 0`).
    pub fn new() -> Line {
        Line { mem: vec![0u8; MEM_BYTES] }
    }

    // ---- the image -------------------------------------------------------------------------------------------

    #[inline]
    fn i32_at(&self, o: usize) -> i32 {
        i32::from_le_bytes(self.mem[o..o + 4].try_into().unwrap())
    }
    #[inline]
    fn set_i32(&mut self, o: usize, v: i32) {
        self.mem[o..o + 4].copy_from_slice(&v.to_le_bytes());
    }
    #[inline]
    fn f64_at(&self, o: usize) -> f64 {
        f64::from_le_bytes(self.mem[o..o + 8].try_into().unwrap())
    }
    #[inline]
    fn set_f64(&mut self, o: usize, v: f64) {
        self.mem[o..o + 8].copy_from_slice(&v.to_le_bytes());
    }
    /// The byte address of real `j`, vector `v`, lane `l` at site `i` of a region.
    #[inline]
    pub fn addr(base: usize, i: usize, j: usize, v: usize, l: usize) -> usize {
        base + SITE * i + 64 * j + 16 * v + 8 * l
    }
    /// The four reals of lane `l` of vector `v` at site `i`.
    #[inline]
    fn lane4(&self, base: usize, i: usize, v: usize, l: usize) -> [f64; 4] {
        std::array::from_fn(|j| self.f64_at(Self::addr(base, i, j, v, l)))
    }
    #[inline]
    fn set_lane4(&mut self, base: usize, i: usize, v: usize, l: usize, x: [f64; 4]) {
        for (j, val) in x.iter().enumerate() {
            self.set_f64(Self::addr(base, i, j, v, l), *val);
        }
    }

    /// The whole memory image.
    pub fn memory(&self) -> &[u8] {
        &self.mem
    }
    pub fn header_bytes(&self) -> &[u8] {
        &self.mem[0..HEADER_BYTES]
    }
    pub fn blocks_bytes(&self) -> &[u8] {
        &self.mem[BLOCKS..BLOCKS + 64]
    }
    pub fn log_bytes(&self) -> &[u8] {
        &self.mem[LOG..LOG + LOG_BYTES]
    }
    pub fn lineb_bytes(&self) -> &[u8] {
        &self.mem[LINEB..LINEB + LINEB_BYTES]
    }
    pub fn out_bytes(&self) -> &[u8] {
        &self.mem[OUT..OUT + 8 * OUT_SLOTS]
    }
    pub fn style_bytes(&self) -> &[u8] {
        &self.mem[STYLE..STYLE + 128]
    }
    pub fn paint_bytes(&self) -> &[u8] {
        &self.mem[PAINT..PAINT + 32]
    }
    pub fn cells_bytes(&self) -> &[u8] {
        &self.mem[CELLS..CELLS + CELLS_BYTES]
    }
    /// MARKS over `mark_count x 52` bytes.
    pub fn marks_bytes(&self) -> &[u8] {
        let n = self.mark_count().max(0) as usize;
        &self.mem[MARKS..MARKS + n * MARK_BYTES]
    }
    /// MARKS whole, the stale records past the list included.
    pub fn marks_region(&self) -> &[u8] {
        &self.mem[MARKS..MARKS + MARKS_MAX * MARK_BYTES]
    }
    /// The four reals of lane `l` of vector `v` at site `i` of CELLS.
    pub fn cell(&self, i: usize, v: usize, l: usize) -> [f64; 4] {
        self.lane4(CELLS, i, v, l)
    }
    pub fn out_values(&self) -> [f64; OUT_SLOTS] {
        std::array::from_fn(|k| self.f64_at(OUT + 8 * k))
    }
    pub fn blocks(&self) -> [i32; 16] {
        std::array::from_fn(|k| self.i32_at(BLOCKS + 4 * k))
    }
    pub fn paint_values(&self) -> [[u8; 4]; 8] {
        std::array::from_fn(|k| self.mem[PAINT + 4 * k..PAINT + 4 * k + 4].try_into().unwrap())
    }
    pub fn regime(&self) -> i32 {
        self.i32_at(H_REGIME)
    }
    pub fn t(&self) -> i32 {
        self.i32_at(H_T)
    }
    pub fn cls(&self) -> i32 {
        self.i32_at(H_CLS)
    }
    pub fn mark_count(&self) -> i32 {
        self.i32_at(H_MARK_COUNT)
    }
    pub fn budget_marks(&self) -> i32 {
        self.i32_at(H_BUDGET)
    }
    pub fn lax(&self) -> i32 {
        self.i32_at(H_LAX)
    }
    pub fn lflag(&self) -> i32 {
        self.i32_at(H_LFLAG)
    }
    pub fn cc(&self) -> f64 {
        self.f64_at(H_CC)
    }
    pub fn ss(&self) -> f64 {
        self.f64_at(H_SS)
    }
    fn style(&self, s: usize) -> f64 {
        self.f64_at(STYLE + 8 * s)
    }

    // ---- STYLE, PAINT, budget (sections 2, 7) --------------------------------------------------------------

    fn first_init(&mut self) {
        if self.i32_at(H_REGIME) == 0 {
            self.set_i32(H_BUDGET, MARKS_MAX as i32);
            self.cp_style_reset();
            self.set_i32(H_REGIME, 1);
        }
    }

    /// `cp_style_reset()`.
    pub fn cp_style_reset(&mut self) {
        for s in 0..16 {
            let v = if s < 2 { STYLE_DEFAULTS[s] } else { 0.0 };
            self.set_f64(STYLE + 8 * s, v);
        }
        for p in 0..8 {
            self.mem[PAINT + 4 * p..PAINT + 4 * p + 4].copy_from_slice(&PAINT_DEFAULTS[p]);
        }
    }
    /// `cp_style(slot, v)`.
    pub fn cp_style(&mut self, slot: i32, v: f64) {
        if (0..16).contains(&slot) {
            self.set_f64(STYLE + 8 * slot as usize, v);
        }
    }
    /// `cp_paint(slot, rgba)`.
    pub fn cp_paint(&mut self, slot: i32, rgba: i32) {
        if (0..8).contains(&slot) {
            self.set_i32(PAINT + 4 * slot as usize, rgba);
        }
    }
    /// `cp_set_budget(m)`.
    pub fn cp_set_budget(&mut self, m: i32) {
        let v = if m < 8 {
            8
        } else if m > MARKS_MAX as i32 {
            MARKS_MAX as i32
        } else {
            m
        };
        self.set_i32(H_BUDGET, v);
    }

    // ---- section 3: the walk ---------------------------------------------------------------------------------

    /// `cp_init(start)`.
    pub fn cp_init(&mut self, start: i32) {
        self.first_init();
        self.mem[CELLS..CELLS + CELLS_BYTES].fill(0);
        self.mem[SCRATCH..SCRATCH + CELLS_BYTES].fill(0);
        self.mem[BLOCKS..BLOCKS + 64].fill(0);
        self.mem[LOG..LOG + LOG_BYTES].fill(0);
        self.mem[LINEB..LINEB + LINEB_BYTES].fill(0);
        self.mem[OUT..OUT + 8 * OUT_SLOTS].fill(0);
        self.mem[MARKS..MARKS + MARKS_MAX * MARK_BYTES].fill(0);
        self.set_i32(H_T, 0);
        self.set_i32(H_MARK_COUNT, 0);
        self.set_i32(H_START, start);
        self.set_i32(H_CLS, -1);
        self.set_f64(H_RU, 0.0);
        self.set_f64(H_CC, 1.0);
        self.set_f64(H_SS, 0.0);
        self.set_i32(H_LAX, 0);
        self.set_i32(H_LFLAG, (start == 4) as i32);
        let c = site(C as usize, C as usize, C as usize);
        for v in 0..3 {
            if start & 1 != 0 {
                self.set_f64(Self::addr(CELLS, c, 0, v, 0), 1.0);
            }
            if start & 2 != 0 {
                self.set_f64(Self::addr(CELLS, c, 0, v, 1), 1.0);
            }
            if start == 4 {
                self.set_f64(Self::addr(CELLS, c, 0, v, 0), 0.75);
                self.set_f64(Self::addr(CELLS, c, 2, v, 0), 0.5);
                self.set_f64(Self::addr(CELLS, c, 3, v, 0), 0.25);
            }
        }
        self.cp_marks();
    }

    /// One sub-step on the pair: lane 0 by `(a0, n0)`, lane 1 by `(a1, n1)`, every copy, every site.
    fn sub_step(&mut self, a0: usize, n0: i32, a1: usize, n1: i32) {
        for i in 0..N {
            let m0 = shift(i, a0, -n0);
            let p0 = shift(i, a0, n0);
            let m1 = shift(i, a1, -n1);
            let p1 = shift(i, a1, n1);
            for v in 0..3 {
                let q0 = s1_line(a0, self.lane4(CELLS, m0, v, 0), self.lane4(CELLS, p0, v, 0));
                let q1 = s1_line(a1, self.lane4(CELLS, m1, v, 1), self.lane4(CELLS, p1, v, 1));
                self.set_lane4(SCRATCH, i, v, 0, q0);
                self.set_lane4(SCRATCH, i, v, 1, q1);
            }
        }
        for i in 0..N {
            for j in 0..4 {
                let src = Self::addr(SCRATCH, i, j, 0, 0);
                let dst = Self::addr(CELLS, i, j, 0, 0);
                self.mem.copy_within(src..src + 48, dst);
            }
        }
    }

    /// The read, row `lax` of SPEC_LINE section 1's binding table, on copy `cls` at every site, from the OLD values.
    /// Lane `l`'s swap partner is lane `1 - l`; each product is formed, then one add or sub.
    fn read(&mut self, cls: usize, c: f64, s: f64, lax: i32) {
        for i in 0..N {
            let a = |j: usize| Self::addr(CELLS, i, j, cls, 0);
            let old: [[f64; 2]; 4] = std::array::from_fn(|j| [self.f64_at(a(j)), self.f64_at(a(j) + 8)]);
            let mut new = [[0.0f64; 2]; 4];
            for l in 0..2 {
                let o = 1 - l;
                let (ru, iu, rd, id) = (old[0][l], old[1][l], old[2][l], old[3][l]);
                let (wru, wiu, wrd, wid) = (s * old[0][o], s * old[1][o], s * old[2][o], s * old[3][o]);
                let v = match lax {
                    0 => [c * ru + wiu, c * iu - wru, c * rd + wid, c * id - wrd],
                    1 => [c * ru + wid, c * iu - wrd, c * rd + wiu, c * id - wru],
                    2 => [c * ru - wrd, c * iu - wid, c * rd + wru, c * id + wiu],
                    _ => [c * ru + wiu, c * iu - wru, c * rd - wid, c * id + wrd],
                };
                for (j, x) in v.iter().enumerate() {
                    new[j][l] = *x;
                }
            }
            for (j, x) in new.iter().enumerate() {
                self.set_f64(a(j), x[0]);
                self.set_f64(a(j) + 8, x[1]);
            }
        }
    }

    fn log_entry(&self, b: usize) -> (i32, f64, f64, i32) {
        let o = LOG + 24 * b;
        (self.i32_at(o), self.f64_at(o + 8), self.f64_at(o + 16), self.i32_at(o + 4))
    }

    fn frame_forward(&mut self) {
        let t = self.t();
        let r = (t % 3) as usize;
        if r == 0 {
            let o = LOG + 24 * (t / 3) as usize;
            let (cls, cc, ss) = (self.cls(), self.cc(), self.ss());
            self.set_i32(o, cls);
            let lax = self.lax();
            self.set_i32(o + 4, lax);
            self.set_f64(o + 8, cc);
            self.set_f64(o + 16, ss);
            if cls >= 0 {
                self.read(cls as usize, cc, ss, lax);
            }
        }
        for k in 0..5 {
            let (a0, n0) = FRAMES[r][k];
            let (a1, n1) = FRAMES[2 - r][k];
            self.sub_step(a0, n0, a1, -n1);
        }
        self.set_i32(H_T, t + 1);
        if r == 2 {
            let (cls, cc, ss, lax) = self.log_entry((t / 3) as usize);
            if cls >= 0 {
                self.read(cls as usize, cc, ss, lax);
            }
        }
    }

    fn frame_backward(&mut self) {
        let t = self.t() - 1;
        self.set_i32(H_T, t);
        let r = (t % 3) as usize;
        let (cls, cc, ss, lax) = self.log_entry((t / 3) as usize);
        if r == 2 && cls >= 0 {
            self.read(cls as usize, cc, ss * -1.0, lax);
        }
        for k in 0..5 {
            let (a0, n0) = FRAMES[r][k];
            let (a1, n1) = FRAMES[2 - r][k];
            self.sub_step(a0, -n0, a1, n1);
        }
        if r == 0 && cls >= 0 {
            self.read(cls as usize, cc, ss * -1.0, lax);
        }
    }

    /// `cp_frame(k)`.
    pub fn cp_frame(&mut self, k: i32) -> i32 {
        let k = k.min(CAP - self.t());
        for _ in 0..k.max(0) {
            self.frame_forward();
        }
        self.cp_marks()
    }

    /// `cp_back(k)`.
    pub fn cp_back(&mut self, k: i32) -> i32 {
        let k = k.min(self.t());
        for _ in 0..k.max(0) {
            self.frame_backward();
        }
        self.cp_marks()
    }

    // ---- section 4: the read ---------------------------------------------------------------------------------

    /// `cp_set_read(c, u) -> i32`: 0 stored, 1 `u` refused, 2 `c` refused.
    pub fn cp_set_read(&mut self, c: i32, u: f64) -> i32 {
        if !(-1..=2).contains(&c) {
            return 2;
        }
        if !(u >= -U_MAX && u <= U_MAX) {
            return 1;
        }
        self.set_i32(H_CLS, c);
        self.set_i32(H_LAX, 0);
        self.set_f64(H_RU, u);
        let q = u * u;
        let w = 1.0 + q;
        let cc = (1.0 - q) / w;
        let ss = (u + u) / w;
        self.set_f64(H_CC, cc);
        self.set_f64(H_SS, ss);
        self.set_f64(OUT + 8 * 38, c as f64);
        self.set_f64(OUT + 8 * 39, cc);
        self.set_f64(OUT + 8 * 40, ss);
        0
    }

    // ---- section 5 and 6: the consolidator and OUT -----------------------------------------------------------

    fn consolidate(&mut self) {
        let mut alike_bits: u64 = 0;
        let mut nv = [[0.0f64; 2]; 4];
        let mut mv = [[[0.0f64; 2]; 3]; 3];
        let mut reach = [[0i32; 2]; 3];
        for i in 0..N {
            let c = coords(i);
            let d = [c[0] as i32 - C, c[1] as i32 - C, c[2] as i32 - C];
            let fa: [f64; 3] = std::array::from_fn(|a| (d[a] as f64) * (d[a] as f64));
            let ext = d.iter().map(|x| x.abs()).max().unwrap();
            // 1. K
            for j in 0..4 {
                for l in 0..2 {
                    let k = (self.f64_at(Self::addr(CELLS, i, j, 0, l)) + self.f64_at(Self::addr(CELLS, i, j, 1, l)))
                        + self.f64_at(Self::addr(CELLS, i, j, 2, l));
                    self.set_f64(Self::addr(CELLS, i, j, 3, l), k);
                }
            }
            // 2. alike, on bits
            for j in 0..4 {
                for l in 0..2 {
                    let b0 = self.f64_at(Self::addr(CELLS, i, j, 0, l)).to_bits();
                    let b1 = self.f64_at(Self::addr(CELLS, i, j, 1, l)).to_bits();
                    let b2 = self.f64_at(Self::addr(CELLS, i, j, 2, l)).to_bits();
                    alike_bits |= (b0 ^ b1) | (b0 ^ b2);
                }
            }
            // 3, 4. weights and sums
            for v in 0..4 {
                for l in 0..2 {
                    let x = self.lane4(CELLS, i, v, l);
                    let rho = ((x[0] * x[0] + x[1] * x[1]) + x[2] * x[2]) + x[3] * x[3];
                    nv[v][l] += rho;
                    if v < 3 {
                        for a in 0..3 {
                            mv[v][a][l] += fa[a] * rho;
                        }
                        // 5. reach
                        if x.iter().any(|&y| y != 0.0) && ext > reach[v][l] {
                            reach[v][l] = ext;
                        }
                    }
                }
            }
        }
        let alike = if alike_bits == 0 { 1 } else { 0 };
        self.set_i32(H_ALIKE, alike);
        let n: [f64; 3] = std::array::from_fn(|v| nv[v][0] + nv[v][1]);
        let w = (n[0] + n[1]) + n[2];
        let share: [f64; 3] = std::array::from_fn(|v| if w == 0.0 { 0.0 } else { n[v] / w });
        let whole = (share[0] + share[1]) + share[2];
        let mut o = [0.0f64; OUT_SLOTS];
        for v in 0..3 {
            o[v] = nv[v][0];
            o[3 + v] = nv[v][1];
            o[6 + v] = share[v];
            for a in 0..3 {
                o[14 + 3 * v + a] = mv[v][a][0];
                o[23 + 3 * v + a] = mv[v][a][1];
            }
            o[32 + v] = reach[v][0] as f64;
            o[35 + v] = reach[v][1] as f64;
        }
        o[9] = whole;
        o[10] = alike as f64;
        o[11] = nv[3][0];
        o[12] = nv[3][1];
        o[13] = self.t() as f64;
        o[38] = self.cls() as f64;
        o[39] = self.cc();
        o[40] = self.ss();
        for b in 0..3 {
            o[41 + b] = self.log_entry(b).0 as f64;
        }
        if self.lflag() != 0 {
            let b = self.flavour();
            for v in 0..3 {
                for k in 0..3 {
                    o[44 + 3 * v + k] = b[v][k];
                }
            }
            o[53] = self.f64_at(LINEB);
            o[54] = self.f64_at(LINEB + 8);
        }
        for (k, v) in o.iter().enumerate() {
            self.set_f64(OUT + 8 * k, *v);
        }
    }

    /// `cp_out(k)`.
    pub fn cp_out(&self, k: i32) -> f64 {
        if (0..OUT_SLOTS as i32).contains(&k) {
            self.f64_at(OUT + 8 * k as usize)
        } else {
            0.0
        }
    }
    /// `cp_t()`.
    pub fn cp_t(&self) -> i32 {
        self.t()
    }
    /// `cp_alike()`.
    pub fn cp_alike(&self) -> i32 {
        self.i32_at(H_ALIKE)
    }

    /// SPEC_LINE section 2's flavour vector `B_v` of each copy over both lanes and every site: per lane summed from
    /// `+0.0` in site index order, then `Bx = 2.0 (lane0 + lane1)`, `By` the same, `Bz = lane0 + lane1`.
    pub fn flavour(&self) -> [[f64; 3]; 3] {
        let mut acc = [[[0.0f64; 2]; 3]; 3];
        for i in 0..N {
            for (v, av) in acc.iter_mut().enumerate() {
                for l in 0..2 {
                    let x = self.lane4(CELLS, i, v, l);
                    let (ru, iu, rd, id) = (x[0], x[1], x[2], x[3]);
                    av[0][l] += (ru * rd) + (iu * id);
                    av[1][l] += (ru * id) - (iu * rd);
                    av[2][l] += ((ru * ru) + (iu * iu)) - ((rd * rd) + (id * id));
                }
            }
        }
        std::array::from_fn(|v| {
            [2.0 * (acc[v][0][0] + acc[v][0][1]), 2.0 * (acc[v][1][0] + acc[v][1][1]), acc[v][2][0] + acc[v][2][1]]
        })
    }

    // ---- SPEC_LINE section 2: the three line exports ---------------------------------------------------------

    fn u_ok(u: f64) -> bool {
        (-U_MAX..=U_MAX).contains(&u)
    }

    /// `ln_set_line(c, u, a) -> i32`: 2 copy refused, else 1 `u` refused, else 3 axis refused; else 0.
    pub fn ln_set_line(&mut self, c: i32, u: f64, a: i32) -> i32 {
        if !(-1..=2).contains(&c) {
            return 2;
        }
        if !Self::u_ok(u) {
            return 1;
        }
        if !(0..=2).contains(&a) {
            return 3;
        }
        self.cp_set_read(c, u);
        self.set_i32(H_LAX, if c < 0 { 0 } else { a + 1 });
        self.set_i32(H_LFLAG, 1);
        0
    }

    /// `ln_now(c, u, a) -> i32`: the line read now on copy `c`; `mark_count`, or 2, 1, 3 refused.
    pub fn ln_now(&mut self, c: i32, u: f64, a: i32) -> i32 {
        if !(0..=2).contains(&c) {
            return 2;
        }
        if !Self::u_ok(u) {
            return 1;
        }
        if !(0..=2).contains(&a) {
            return 3;
        }
        let q = u * u;
        let w = 1.0 + q;
        let cc = (1.0 - q) / w;
        let ss = (u + u) / w;
        self.set_f64(LINEB, cc);
        self.set_f64(LINEB + 8, ss);
        self.read(c as usize, cc, ss, a + 1);
        self.set_i32(H_LFLAG, 1);
        self.cp_marks()
    }

    /// `ln_clear(c) -> i32`: copy `c`'s mirror lane to `+0.0`; `mark_count`, or 2 refused.
    pub fn ln_clear(&mut self, c: i32) -> i32 {
        if !(0..=2).contains(&c) {
            return 2;
        }
        for i in 0..N {
            for j in 0..4 {
                self.set_f64(Self::addr(CELLS, i, j, c as usize, 1), 0.0);
            }
        }
        self.set_i32(H_LFLAG, 1);
        self.cp_marks()
    }

    // ---- section 7: marks ------------------------------------------------------------------------------------

    #[allow(clippy::too_many_arguments)]
    fn put(&mut self, kind: Kind, pos: [f32; 3], size: [f32; 3], aux: [f32; 3], paint: usize, a: u8, tag: u32, pin: bool) {
        let mc = self.mark_count();
        if tag == 0 && mc >= self.budget_marks() - 8 {
            return;
        }
        let p = &self.mem[PAINT + 4 * paint..PAINT + 4 * paint + 4];
        let mut m = Instance::new(kind, pos, size);
        m.aux = aux;
        m.rgba = [p[0], p[1], p[2], a];
        m.tag = tag;
        m.pin = pin;
        let mut rec = Vec::with_capacity(MARK_BYTES);
        m.pack_as(&mut rec, false);
        let at = MARKS + MARK_BYTES * mc as usize;
        self.mem[at..at + MARK_BYTES].copy_from_slice(&rec);
        self.set_i32(H_MARK_COUNT, mc + 1);
    }

    fn rho(&self, i: usize, v: usize, l: usize) -> f64 {
        let x = self.lane4(CELLS, i, v, l);
        ((x[0] * x[0] + x[1] * x[1]) + x[2] * x[2]) + x[3] * x[3]
    }

    fn boxes(&mut self, v: usize, l: usize, paint: usize, tag: u32, layer: impl Fn(i32) -> bool) {
        let o = (2.0 * v as f64) / 3.0;
        let gain = self.style(0);
        let w = self.style(1) as f32;
        for i in 0..N {
            let c = coords(i);
            let dz = c[2] as i32 - C;
            if !layer(dz) {
                continue;
            }
            let rho = self.rho(i, v, l);
            if rho != 0.0 {
                let pos = [
                    ((c[0] as i32 - C) as f64 + o) as f32,
                    ((c[1] as i32 - C) as f64 + o) as f32,
                    (dz as f64 + o) as f32,
                ];
                self.put(Kind::Box, pos, [w, w, w], [rho as f32, 0.0, 0.0], paint, alpha(rho.sqrt() * gain), tag, false);
            }
        }
    }

    /// `cp_marks()`: the consolidator, then the list.
    pub fn cp_marks(&mut self) -> i32 {
        self.consolidate();
        self.set_i32(H_MARK_COUNT, 0);
        let out = self.out_values();
        for v in 0..3 {
            let base = 5 * v;
            self.set_i32(BLOCKS + 4 * base, self.mark_count());
            self.boxes(v, 0, v, 0, |dz| dz == 0);
            self.set_i32(BLOCKS + 4 * (base + 1), self.mark_count());
            self.boxes(v, 0, v, 0, |dz| dz > 0);
            self.set_i32(BLOCKS + 4 * (base + 2), self.mark_count());
            self.boxes(v, 0, v, 0, |dz| dz < 0);
            self.set_i32(BLOCKS + 4 * (base + 3), self.mark_count());
            self.boxes(v, 1, 3, 4, |_| true);
            self.set_i32(BLOCKS + 4 * (base + 4), self.mark_count());
            let o = ((2.0 * v as f64) / 3.0) as f32;
            let size = [out[14 + 3 * v].sqrt() as f32, out[15 + 3 * v].sqrt() as f32, out[16 + 3 * v].sqrt() as f32];
            self.put(Kind::Sphere, [o, o, o], size, [out[32 + v] as f32, 0.0, 0.0], v, 255, 1 + v as u32, true);
        }
        self.set_i32(BLOCKS + 4 * 15, self.mark_count());
        self.mark_count()
    }

    /// `cp_marks_ptr()`.
    pub fn cp_marks_ptr(&self) -> i32 {
        MARKS as i32
    }
    /// `cp_mark_count()`.
    pub fn cp_mark_count(&self) -> i32 {
        self.mark_count()
    }
    /// `cp_digest()`: FNV-1a 64 over MARKS, BLOCKS, LOG, OUT.
    pub fn cp_digest(&self) -> i64 {
        let h = fnv(FNV0, self.marks_bytes());
        let h = fnv(h, self.blocks_bytes());
        let h = fnv(h, self.log_bytes());
        fnv(h, self.out_bytes()) as i64
    }
    /// `cp_cells_digest(v, l)`: FNV-1a 64 over lane `l` of vector `v`, every site, reals 0 to 3. A `v` or `l` out of
    /// range hashes no byte.
    pub fn cp_cells_digest(&self, v: i32, l: i32) -> i64 {
        let mut h = FNV0;
        if (0..4).contains(&v) && (0..2).contains(&l) {
            for i in 0..N {
                for j in 0..4 {
                    let a = Self::addr(CELLS, i, j, v as usize, l as usize);
                    h = fnv(h, &self.mem[a..a + 8]);
                }
            }
        }
        h as i64
    }
}

/// G-C2's mirror reference, formed outside [`Line`]: S1's scalar lines on the 38-box with the frames in the order
/// `F2, F1, F0, F2, ...` from a thing at the centre, reflected through the centre (`R F_r^dagger R = F_r`). Returns
/// the FNV-1a 64 of the reflected image after each frame 1 to `frames`, in the order `cp_cells_digest(v, 1)` hashes.
pub fn mirror_beat_reference(frames: usize) -> Vec<u64> {
    let mut psi = vec![[0.0f64; 4]; N];
    let c = site(C as usize, C as usize, C as usize);
    psi[c][0] = 1.0;
    let mut out = Vec::with_capacity(frames);
    for t in 0..frames {
        let r = 2 - (t % 3);
        for &(a, n) in FRAMES[r].iter() {
            let mut next = vec![[0.0f64; 4]; N];
            for (i, slot) in next.iter_mut().enumerate() {
                *slot = s1_line(a, psi[shift(i, a, -n)], psi[shift(i, a, n)]);
            }
            psi = next;
        }
        let mut h = FNV0;
        for i in 0..N {
            let x = coords(i);
            let rx = site((2 * C as usize + L - x[0]) % L, (2 * C as usize + L - x[1]) % L, (2 * C as usize + L - x[2]) % L);
            for j in 0..4 {
                h = fnv(h, &psi[rx][j].to_le_bytes());
            }
        }
        out.push(h);
    }
    out
}

/// The G-LN1 scripts (SPEC_LINE section 3), drawn from splitmix64 with seed 4.
pub mod pins {
    use super::Line;

    pub struct SplitMix(pub u64);
    impl SplitMix {
        pub fn next_u64(&mut self) -> u64 {
            self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.0;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }
        pub fn u(&mut self) -> f64 {
            (self.next_u64() >> 11) as f64 / 9007199254740992.0
        }
        pub fn pick(&mut self, m: i32) -> i32 {
            (self.u() * m as f64) as i32
        }
    }

    #[derive(Clone, Debug)]
    pub enum Call {
        Init(i32),
        Frame(i32),
        Back(i32),
        SetRead(i32, f64),
        Style(i32, f64),
        Paint(i32, i32),
        Budget(i32),
        Marks,
        SetLine(i32, f64, i32),
        Now(i32, f64, i32),
        Clear(i32),
    }

    /// The 48 scripts: as G-C1's, seed 4, starts 1 to 4, ten rows (8 and 9 the line read set and now), every fourth
    /// call `ln_clear(pick(4) - 1)`, and script 3's fixed calls.
    pub fn scripts() -> Vec<Vec<Call>> {
        let mut r = SplitMix(4);
        let mut out = Vec::with_capacity(48);
        for s in 0..48 {
            let mut v = vec![Call::Init(1 + r.pick(4))];
            match s {
                0 => v.push(Call::SetRead(r.pick(3), 1.0)),
                1 => v.push(Call::SetRead(r.pick(3), -1.0)),
                2 => {
                    v.push(Call::SetRead(0, 1e200));
                    v.push(Call::SetRead(0, f64::NAN));
                    v.push(Call::SetRead(3, 0.5));
                }
                3 => {
                    v.push(Call::Now(0, f64::NAN, 0));
                    v.push(Call::Now(0, 0.5, 3));
                    v.push(Call::SetLine(0, 0.25, -1));
                }
                _ => {}
            }
            let calls = 4 + r.pick(13);
            for n in 0..calls {
                if n % 4 == 3 {
                    v.push(Call::Clear(r.pick(4) - 1));
                    continue;
                }
                let c = match r.pick(10) {
                    0..=3 => Call::Frame(1 + r.pick(4)),
                    4 => Call::Back(1 + r.pick(4)),
                    5 => {
                        let c = r.pick(4) - 1;
                        Call::SetRead(c, 4.0 * r.u() - 2.0)
                    }
                    6 => match r.pick(3) {
                        0 => {
                            let slot = r.pick(2);
                            let d = super::STYLE_DEFAULTS[slot as usize];
                            Call::Style(slot, d * (0.5 + r.u()))
                        }
                        1 => {
                            let slot = r.pick(8);
                            Call::Paint(slot, (r.next_u64() >> 32) as u32 as i32)
                        }
                        _ => Call::Budget(r.pick(49152)),
                    },
                    7 => Call::Marks,
                    8 => {
                        let c = r.pick(4) - 1;
                        let u = 4.0 * r.u() - 2.0;
                        Call::SetLine(c, u, r.pick(5) - 1)
                    }
                    _ => {
                        let c = r.pick(4) - 1;
                        let u = 4.0 * r.u() - 2.0;
                        Call::Now(c, u, r.pick(5) - 1)
                    }
                };
                v.push(c);
            }
            out.push(v);
        }
        out
    }

    /// Applies one call; returns the export's i32 result where it has one.
    pub fn apply(c: &mut Line, call: &Call) -> Option<i32> {
        match *call {
            Call::Init(s) => {
                c.cp_init(s);
                None
            }
            Call::Frame(k) => Some(c.cp_frame(k)),
            Call::Back(k) => Some(c.cp_back(k)),
            Call::SetRead(k, u) => Some(c.cp_set_read(k, u)),
            Call::Style(s, v) => {
                c.cp_style(s, v);
                None
            }
            Call::Paint(s, v) => {
                c.cp_paint(s, v);
                None
            }
            Call::Budget(m) => {
                c.cp_set_budget(m);
                None
            }
            Call::Marks => Some(c.cp_marks()),
            Call::SetLine(k, u, a) => Some(c.ln_set_line(k, u, a)),
            Call::Now(k, u, a) => Some(c.ln_now(k, u, a)),
            Call::Clear(k) => Some(c.ln_clear(k)),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// G-C2's mirror clause on the referee: lane 1 of every copy is the reflected `F2, F1, F0` walk, frames 1 to 9.
    #[test]
    fn g_c2_mirror_is_the_beats_adjoint() {
        let want = mirror_beat_reference(9);
        let mut c = Line::new();
        c.cp_init(3);
        for (f, w) in want.iter().enumerate() {
            c.cp_frame(1);
            for v in 0..3 {
                assert_eq!(c.cp_cells_digest(v, 1) as u64, *w, "frame {} copy {v}", f + 1);
            }
            assert_eq!(c.cp_alike(), 1);
        }
    }

    /// G-C4 on the referee: the weight, the back run on the scene's stream, angle zero.
    #[test]
    fn g_c4_read_copy() {
        let mut worst = 0.0f64;
        for cls in 0..3 {
            for &u in &[0.5, -0.3, 1.0] {
                let mut c = Line::new();
                c.cp_init(1);
                assert_eq!(c.cp_set_read(cls, u), 0);
                for _ in 0..9 {
                    c.cp_frame(1);
                    let o = c.out_values();
                    worst = worst.max(((o[cls as usize] + o[3 + cls as usize]) - 1.0).abs());
                }
            }
        }
        println!("G-C4 weight worst {worst:e}");
        assert!(worst <= 2e-12);
        // back, the scene's stream
        let mut c = Line::new();
        c.cp_init(1);
        let start = c.cells_bytes().to_vec();
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_set_read(0, 0.5);
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_set_read(1, 0.5);
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_frame(1);
        c.cp_back(9);
        let mut back = 0.0f64;
        for i in 0..N {
            for j in 0..4 {
                for l in 0..2 {
                    let a = Line::addr(CELLS, i, j, 2, l) - CELLS;
                    assert_eq!(c.cells_bytes()[a..a + 8], start[a..a + 8]);
                    for v in 0..2 {
                        let a = Line::addr(CELLS, i, j, v, l) - CELLS;
                        let x = f64::from_le_bytes(c.cells_bytes()[a..a + 8].try_into().unwrap());
                        let y = f64::from_le_bytes(start[a..a + 8].try_into().unwrap());
                        back = back.max((x - y).abs());
                    }
                }
            }
        }
        println!("G-C4 back worst {back:e}");
        assert!(back <= 1e-13);
    }
}

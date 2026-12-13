//! The referee for tier LADDER (`engine/kernel/SPEC_LADDER.md`, FROZEN 2026-12-13): the walk on
//! copies and the meeting of two things, bit for bit with `engine/kernel/kernel_ladder.wasm`.
//!
//! [`Ladder`] owns the tier's whole memory image (`(memory 4 4)`, 262,144 bytes) laid out as the
//! contract's section 2 lays it out, so the kernel's memory and this image are compared region by
//! region. Every export of section 7 is one method here, in the contract's exact operation order:
//! a product binds before a sum, every chain runs left to right as written, every sum over cells
//! starts from `0.0` at the first cell named. The marks are packed by `holon_draw::Instance::pack_as`.
//!
//! The walk is the base kernel's read and travel (`SPEC.md` section 4) with a hop of one or three
//! and the read on one class of cells (`ForcedThree.step_three_keeps_class`,
//! `step_three_is_the_walk_on_a_class`, `OneClass.plane_in_one_class`). The meeting is
//! `Meeting.lean`'s step `exp(-i chi z z)`, written on what the two things hold.

use holon_draw::{Instance, Kind, MATERIAL_GLOW, MATERIAL_METAL};

/// Bytes of the memory image: four pages.
pub const MEM_BYTES: usize = 4 * 65536;
/// Bytes of the header.
pub const HEADER_BYTES: usize = 160;
/// Cells of the walk's regions.
pub const WIDTH: usize = 601;
/// Bytes of one packed mark.
pub const MARK_BYTES: usize = 52;
/// Marks the MARKS region holds.
pub const MARKS_MAX: usize = 2048;

// Header offsets (section 2).
pub const H_REGIME: usize = 0;
pub const H_SCENE: usize = 4;
pub const H_T: usize = 8;
pub const H_MARK_COUNT: usize = 16;
pub const H_BUDGET: usize = 20;
pub const H_HOP: usize = 24;
pub const H_PERIOD: usize = 28;
pub const H_CLS: usize = 32;
pub const H_N: usize = 36;
pub const H_ORDER: usize = 40;
pub const H_START: usize = 44;
pub const H_A: usize = 48;
pub const H_B: usize = 56;
pub const H_LANES: usize = 64;
pub const H_MET: usize = 72;
pub const H_KEPT: usize = 76;
pub const H_C2: usize = 80;
pub const H_S2: usize = 88;
pub const H_CT: usize = 96;
pub const H_ST: usize = 104;
pub const H_CP: usize = 112;
pub const H_SP: usize = 120;
pub const H_PUMP: usize = 128;
pub const H_XT: usize = 136;
pub const H_XP: usize = 140;
pub const H_MEETINGS: usize = 144;
pub const H_GONE_AGE: usize = 148;
pub const H_TURNED: usize = 152;

// Regions (section 2).
pub const CELLS: usize = 0x1000;
pub const SCRATCH: usize = 0x6000;
pub const PAIR: usize = 0xAC00;
pub const FLASH: usize = 0xB000;
pub const OUT: usize = 0xC800;
pub const STYLE: usize = 0xD000;
pub const PAINT: usize = 0xD100;
pub const MARKS: usize = 0x10000;

// PAIR's f64 slots.
const P_AT: usize = 0;
const P_AP: usize = 3;
const P_C: usize = 6;
const P_AT0: usize = 15;
const P_AP0: usize = 18;
const P_GONE: usize = 21;

// Section 3's constants, by their bits.
pub const H: f64 = f64::from_bits(0x3FE6_A09E_667F_3BCD);
pub const C3: f64 = f64::from_bits(0x3FE2_79A7_4590_331C);
pub const A48: f64 = f64::from_bits(0x3FC2_79A7_4590_331C);
pub const S32: f64 = f64::from_bits(0x3FEB_B67A_E858_4CAA);
pub const I0: i32 = 150;
pub const W: i32 = 48;

// STYLE slots (section 6).
pub const GAIN: usize = 0;
pub const HMAX: usize = 1;
pub const LANE: usize = 2;
pub const CELLW: usize = 3;
pub const COMBR: usize = 4;
pub const FLASH0: usize = 5;
pub const FLASH1: usize = 6;
pub const HOLONR: usize = 7;
pub const HOLONZ: usize = 8;
pub const ARROW: usize = 9;
pub const THINGR: usize = 10;
pub const DMIN: usize = 11;

/// The defaults of STYLE slots 0 to 11.
pub const STYLE_DEFAULTS: [f64; 12] = [12.0, 2.4, 3.0, 0.82, 0.18, 0.3, 0.5, 0.9, 3.4, 2.2, 0.45, 1e-7];
/// The defaults of PAINT slots 0 to 7, red, green, blue, alpha.
pub const PAINT_DEFAULTS: [[u8; 4]; 8] = [
    [224, 122, 95, 255],
    [130, 179, 102, 255],
    [106, 155, 204, 255],
    [212, 154, 54, 255],
    [237, 233, 223, 255],
    [212, 154, 54, 255],
    [143, 195, 171, 255],
    [255, 255, 255, 255],
];

/// `clamp01` (section 1), as comparisons: a NaN or a negative zero gives `+0.0`.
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

/// splitmix64, the pins' draw (section 8, G-L1).
pub struct SplitMix(pub u64);

impl SplitMix {
    pub fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    /// `u`: the next 53 bits over `2^53`.
    pub fn u(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / 9007199254740992.0
    }
    /// `pick(m) = floor(u m)`.
    pub fn pick(&mut self, m: i32) -> i32 {
        (self.u() * m as f64) as i32
    }
    /// The next 32 bits: the high 32 of the next draw.
    pub fn bits32(&mut self) -> u32 {
        (self.next_u64() >> 32) as u32
    }
}

/// The amplitude of spread form `m` at cell `i` (section 3, starts 3 to 5; `ld_share`'s `e`).
fn form(m: i32, i: i32) -> (f64, f64) {
    let e = (((m.wrapping_mul(i - I0)) % 3) + 3) % 3;
    match e {
        0 => (A48, 0.0),
        1 => (A48 * -0.5, A48 * S32),
        _ => (A48 * -0.5, A48 * -S32),
    }
}

/// The whole state of tier LADDER: its memory image.
pub struct Ladder {
    mem: Vec<u8>,
}

impl Default for Ladder {
    fn default() -> Self {
        Self::new()
    }
}

impl Ladder {
    /// The image before any call: all zero (`regime = 0`).
    pub fn new() -> Ladder {
        Ladder { mem: vec![0u8; MEM_BYTES] }
    }

    // ---- the image -----------------------------------------------------------------------------

    fn i32_at(&self, o: usize) -> i32 {
        i32::from_le_bytes(self.mem[o..o + 4].try_into().unwrap())
    }
    fn set_i32(&mut self, o: usize, v: i32) {
        self.mem[o..o + 4].copy_from_slice(&v.to_le_bytes());
    }
    fn i64_at(&self, o: usize) -> i64 {
        i64::from_le_bytes(self.mem[o..o + 8].try_into().unwrap())
    }
    fn set_i64(&mut self, o: usize, v: i64) {
        self.mem[o..o + 8].copy_from_slice(&v.to_le_bytes());
    }
    fn f64_at(&self, o: usize) -> f64 {
        f64::from_le_bytes(self.mem[o..o + 8].try_into().unwrap())
    }
    fn set_f64(&mut self, o: usize, v: f64) {
        self.mem[o..o + 8].copy_from_slice(&v.to_le_bytes());
    }
    /// Cell `i`, field `f` (0 `r_re`, 1 `r_im`, 2 `l_re`, 3 `l_im`).
    fn cell(&self, base: usize, i: usize, f: usize) -> f64 {
        self.f64_at(base + 32 * i + 8 * f)
    }
    fn set_cell(&mut self, base: usize, i: usize, f: usize, v: f64) {
        self.set_f64(base + 32 * i + 8 * f, v);
    }
    fn pair(&self, k: usize) -> f64 {
        self.f64_at(PAIR + 8 * k)
    }
    fn set_pair(&mut self, k: usize, v: f64) {
        self.set_f64(PAIR + 8 * k, v);
    }
    fn style(&self, s: usize) -> f64 {
        self.f64_at(STYLE + 8 * s)
    }

    /// The whole memory image.
    pub fn memory(&self) -> &[u8] {
        &self.mem
    }
    /// The header's 160 bytes.
    pub fn header_bytes(&self) -> &[u8] {
        &self.mem[0..HEADER_BYTES]
    }
    /// CELLS over 601 cells.
    pub fn cells_bytes(&self) -> &[u8] {
        &self.mem[CELLS..CELLS + WIDTH * 32]
    }
    /// SCRATCH over 601 cells.
    pub fn scratch_bytes(&self) -> &[u8] {
        &self.mem[SCRATCH..SCRATCH + WIDTH * 32]
    }
    /// PAIR's 192 bytes.
    pub fn pair_bytes(&self) -> &[u8] {
        &self.mem[PAIR..PAIR + 192]
    }
    /// FLASH over 601 cells.
    pub fn flash_bytes(&self) -> &[u8] {
        &self.mem[FLASH..FLASH + WIDTH * 8]
    }
    /// OUT's 256 bytes.
    pub fn out_bytes(&self) -> &[u8] {
        &self.mem[OUT..OUT + 256]
    }
    /// STYLE's 128 bytes.
    pub fn style_bytes(&self) -> &[u8] {
        &self.mem[STYLE..STYLE + 128]
    }
    /// PAINT's 32 bytes.
    pub fn paint_bytes(&self) -> &[u8] {
        &self.mem[PAINT..PAINT + 32]
    }
    /// MARKS over `mark_count x 52` bytes.
    pub fn marks_bytes(&self) -> &[u8] {
        let n = self.mark_count().max(0) as usize;
        &self.mem[MARKS..MARKS + n * MARK_BYTES]
    }
    /// The cells as `r_re, r_im, l_re, l_im` per cell, 601 cells.
    pub fn cells(&self) -> Vec<[f64; 4]> {
        (0..WIDTH).map(|i| [0, 1, 2, 3].map(|f| self.cell(CELLS, i, f))).collect()
    }
    /// FLASH, 601 cells.
    pub fn flash(&self) -> Vec<f64> {
        (0..WIDTH).map(|i| self.f64_at(FLASH + 8 * i)).collect()
    }
    /// PAIR as its 24 f64: `aT[3]`, `aP[3]`, `C[9]`, `aT0[3]`, `aP0[3]`, `GONE[3]`.
    pub fn pair_values(&self) -> [f64; 24] {
        std::array::from_fn(|k| self.pair(k))
    }
    pub fn a_t(&self) -> [f64; 3] {
        std::array::from_fn(|k| self.pair(P_AT + k))
    }
    pub fn a_p(&self) -> [f64; 3] {
        std::array::from_fn(|k| self.pair(P_AP + k))
    }
    pub fn c(&self) -> [f64; 9] {
        std::array::from_fn(|k| self.pair(P_C + k))
    }
    pub fn a_t0(&self) -> [f64; 3] {
        std::array::from_fn(|k| self.pair(P_AT0 + k))
    }
    pub fn a_p0(&self) -> [f64; 3] {
        std::array::from_fn(|k| self.pair(P_AP0 + k))
    }
    pub fn gone(&self) -> [f64; 3] {
        std::array::from_fn(|k| self.pair(P_GONE + k))
    }
    /// OUT as its 32 f64.
    pub fn out_values(&self) -> [f64; 32] {
        std::array::from_fn(|k| self.f64_at(OUT + 8 * k))
    }
    pub fn style_values(&self) -> [f64; 16] {
        std::array::from_fn(|k| self.f64_at(STYLE + 8 * k))
    }
    pub fn paint_values(&self) -> [[u8; 4]; 8] {
        std::array::from_fn(|k| self.mem[PAINT + 4 * k..PAINT + 4 * k + 4].try_into().unwrap())
    }

    // header fields
    pub fn regime(&self) -> i32 {
        self.i32_at(H_REGIME)
    }
    pub fn scene(&self) -> i32 {
        self.i32_at(H_SCENE)
    }
    pub fn mark_count(&self) -> i32 {
        self.i32_at(H_MARK_COUNT)
    }
    pub fn budget_marks(&self) -> i32 {
        self.i32_at(H_BUDGET)
    }
    pub fn hop(&self) -> i32 {
        self.i32_at(H_HOP)
    }
    pub fn period(&self) -> i32 {
        self.i32_at(H_PERIOD)
    }
    pub fn cls(&self) -> i32 {
        self.i32_at(H_CLS)
    }
    pub fn n(&self) -> i32 {
        self.i32_at(H_N)
    }
    pub fn order(&self) -> i32 {
        self.i32_at(H_ORDER)
    }
    pub fn start(&self) -> i32 {
        self.i32_at(H_START)
    }
    pub fn a(&self) -> f64 {
        self.f64_at(H_A)
    }
    pub fn b(&self) -> f64 {
        self.f64_at(H_B)
    }
    pub fn lanes(&self) -> f64 {
        self.f64_at(H_LANES)
    }
    pub fn met(&self) -> i32 {
        self.i32_at(H_MET)
    }
    pub fn kept(&self) -> i32 {
        self.i32_at(H_KEPT)
    }
    pub fn x_t(&self) -> i32 {
        self.i32_at(H_XT)
    }
    pub fn x_p(&self) -> i32 {
        self.i32_at(H_XP)
    }
    pub fn meetings(&self) -> i32 {
        self.i32_at(H_MEETINGS)
    }
    pub fn gone_age(&self) -> i32 {
        self.i32_at(H_GONE_AGE)
    }
    pub fn turned(&self) -> f64 {
        self.f64_at(H_TURNED)
    }

    // ---- section 2: the first init; STYLE, PAINT, budget -----------------------------------------

    fn first_init(&mut self) {
        if self.i32_at(H_REGIME) == 0 {
            self.set_i32(H_BUDGET, 2048);
            self.ld_style_reset();
            self.set_i32(H_REGIME, 1);
        }
    }

    /// `ld_style_reset()`: the defaults in STYLE 0 to 11, `0.0` in 12 to 15; PAINT's defaults.
    pub fn ld_style_reset(&mut self) {
        for s in 0..16 {
            let v = if s < 12 { STYLE_DEFAULTS[s] } else { 0.0 };
            self.set_f64(STYLE + 8 * s, v);
        }
        for p in 0..8 {
            self.mem[PAINT + 4 * p..PAINT + 4 * p + 4].copy_from_slice(&PAINT_DEFAULTS[p]);
        }
    }

    /// `ld_style(slot, v)`: stores one slot; a slot outside 0 to 15 is ignored.
    pub fn ld_style(&mut self, slot: i32, v: f64) {
        if (0..16).contains(&slot) {
            self.set_f64(STYLE + 8 * slot as usize, v);
        }
    }

    /// `ld_paint(slot, rgba)`: the four bytes of `rgba` little-endian; a slot outside 0 to 7 is ignored.
    pub fn ld_paint(&mut self, slot: i32, rgba: i32) {
        if (0..8).contains(&slot) {
            self.set_i32(PAINT + 4 * slot as usize, rgba);
        }
    }

    /// `ld_set_budget(m)`: 8 if `m < 8`, 2048 if `m > 2048`, else `m`.
    pub fn ld_set_budget(&mut self, m: i32) {
        let v = if m < 8 {
            8
        } else if m > 2048 {
            2048
        } else {
            m
        };
        self.set_i32(H_BUDGET, v);
    }

    /// `ld_set_lanes(v)`.
    pub fn ld_set_lanes(&mut self, v: f64) {
        self.set_f64(H_LANES, v);
    }

    /// `ld_set_cls(c)`: the walk goes on from where it is.
    pub fn ld_set_cls(&mut self, c: i32) {
        self.set_i32(H_CLS, c);
    }

    /// `ld_set_a(a)`: `a <- clamp01(a)`, `b <- sqrt(1 - a a)`.
    pub fn ld_set_a(&mut self, a: f64) {
        let a = clamp01(a);
        self.set_f64(H_A, a);
        self.set_f64(H_B, (1.0 - a * a).sqrt());
    }

    // ---- section 3: WALK -------------------------------------------------------------------------

    /// `ld_walk_init(hop, period, cls, n, order, start, a)`.
    #[allow(clippy::too_many_arguments)]
    pub fn ld_walk_init(&mut self, hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64) {
        // 1.
        self.first_init();
        self.set_i32(H_HOP, hop);
        self.set_i32(H_PERIOD, period);
        self.set_i32(H_CLS, cls);
        self.set_i32(H_N, n);
        self.set_i32(H_ORDER, order);
        self.set_i32(H_START, start);
        self.ld_set_a(a);
        // 2.
        self.mem[CELLS..CELLS + WIDTH * 32].fill(0);
        self.mem[SCRATCH..SCRATCH + WIDTH * 32].fill(0);
        self.mem[FLASH..FLASH + WIDTH * 8].fill(0);
        self.set_i64(H_T, 0);
        self.set_i32(H_SCENE, 2);
        self.set_i32(H_MARK_COUNT, 0);
        self.set_f64(H_TURNED, 0.0);
        self.set_f64(H_LANES, 0.0);
        // 3. the start
        match start {
            0 => {
                self.set_cell(CELLS, 300, 0, H);
                self.set_cell(CELLS, 300, 3, H);
            }
            1 => self.set_cell(CELLS, I0 as usize, 0, 1.0),
            2 => {
                for d in 0..3 {
                    self.set_cell(CELLS, I0 as usize + d, 0, C3);
                }
            }
            3..=5 => {
                let m = start - 3;
                for i in I0..I0 + W {
                    let e = (m * (i - I0)) % 3;
                    let (re, im) = match e {
                        0 => (A48, 0.0),
                        1 => (A48 * -0.5, A48 * S32),
                        _ => (A48 * -0.5, A48 * -S32),
                    };
                    self.set_cell(CELLS, i as usize, 0, re);
                    self.set_cell(CELLS, i as usize, 1, im);
                }
            }
            6 => self.set_cell(CELLS, I0 as usize, 0, C3),
            _ => {}
        }
    }

    /// The read on the cells of class `cls` (section 3, *Read*).
    fn walk_read(&mut self) {
        let a = self.a();
        let b = self.b();
        let n = self.n();
        let period = self.period();
        let cls = self.cls();
        let mut turned = 0.0f64;
        for i in 0..n {
            let iu = i as usize;
            self.set_f64(FLASH + 8 * iu, 0.0);
            if i % period == cls {
                let rre = self.cell(CELLS, iu, 0);
                let rim = self.cell(CELLS, iu, 1);
                let lre = self.cell(CELLS, iu, 2);
                let lim = self.cell(CELLS, iu, 3);
                self.set_cell(CELLS, iu, 0, a * rre + b * lre);
                self.set_cell(CELLS, iu, 1, a * rim + b * lim);
                self.set_cell(CELLS, iu, 2, b * rre - a * lre);
                self.set_cell(CELLS, iu, 3, b * rim - a * lim);
                let x0 = b * rre;
                let x1 = b * rim;
                let x2 = b * lre;
                let x3 = b * lim;
                let f = ((x0 * x0 + x1 * x1) + x2 * x2) + x3 * x3;
                self.set_f64(FLASH + 8 * iu, f);
                turned += f;
            }
        }
        self.set_f64(H_TURNED, turned);
    }

    /// The travel by `hop` cells (section 3, *Travel*); bits move, no arithmetic.
    fn walk_travel(&mut self) {
        let n = self.n();
        let hop = self.hop();
        self.mem[SCRATCH..SCRATCH + n as usize * 32].fill(0);
        for i in 0..n {
            let src = CELLS + 32 * i as usize;
            if i + hop < n {
                let dst = SCRATCH + 32 * (i + hop) as usize;
                self.mem.copy_within(src..src + 16, dst);
            }
            if i - hop >= 0 {
                let dst = SCRATCH + 32 * (i - hop) as usize;
                self.mem.copy_within(src + 16..src + 32, dst + 16);
            }
        }
        self.mem.copy_within(SCRATCH..SCRATCH + n as usize * 32, CELLS);
    }

    fn walk_frame(&mut self) {
        if self.order() == 0 {
            self.walk_read();
            self.walk_travel();
        } else {
            self.walk_travel();
            self.walk_read();
        }
        let t = self.i64_at(H_T);
        self.set_i64(H_T, t.wrapping_add(1));
    }

    /// `d_i` of cell `i`.
    fn d(&self, i: usize) -> f64 {
        let rre = self.cell(CELLS, i, 0);
        let rim = self.cell(CELLS, i, 1);
        let lre = self.cell(CELLS, i, 2);
        let lim = self.cell(CELLS, i, 3);
        ((rre * rre + rim * rim) + lre * lre) + lim * lim
    }
    fn left_term(&self, i: usize) -> f64 {
        let lre = self.cell(CELLS, i, 2);
        let lim = self.cell(CELLS, i, 3);
        lre * lre + lim * lim
    }

    /// `ld_norm()`.
    pub fn ld_norm(&self) -> f64 {
        let mut s = 0.0;
        for i in 0..self.n() {
            s += self.d(i as usize);
        }
        s
    }
    /// `ld_norm_class(k)`.
    pub fn ld_norm_class(&self, k: i32) -> f64 {
        let mut s = 0.0;
        for i in 0..self.n() {
            if i % 3 == k {
                s += self.d(i as usize);
            }
        }
        s
    }
    /// `ld_left()`.
    pub fn ld_left(&self) -> f64 {
        let mut s = 0.0;
        for i in 0..self.n() {
            s += self.left_term(i as usize);
        }
        s
    }
    /// `ld_left_class(k)`.
    pub fn ld_left_class(&self, k: i32) -> f64 {
        let mut s = 0.0;
        for i in 0..self.n() {
            if i % 3 == k {
                s += self.left_term(i as usize);
            }
        }
        s
    }
    fn mean_over(&self, k: Option<i32>) -> f64 {
        let mut num = 0.0;
        let mut den = 0.0;
        for i in 0..self.n() {
            if k.map_or(true, |k| i % 3 == k) {
                let d = self.d(i as usize);
                num += i as f64 * d;
                den += d;
            }
        }
        if den == 0.0 {
            0.0
        } else {
            num / den
        }
    }
    /// `ld_mean()`.
    pub fn ld_mean(&self) -> f64 {
        self.mean_over(None)
    }
    /// `ld_mean_class(k)`.
    pub fn ld_mean_class(&self, k: i32) -> f64 {
        self.mean_over(Some(k))
    }
    /// `ld_share(m1, m2, part)`.
    pub fn ld_share(&self, m1: i32, m2: i32, part: i32) -> f64 {
        let cls = self.cls();
        let mut s = 0.0;
        for i in I0..I0 + W {
            if i % 3 == cls {
                let (p, q) = form(m1, i);
                let (u, v) = form(m2, i);
                if part == 0 {
                    s += p * u + q * v;
                } else {
                    s += p * v - q * u;
                }
            }
        }
        s
    }
    /// `ld_t()`.
    pub fn ld_t(&self) -> i64 {
        self.i64_at(H_T)
    }

    // ---- section 4: MEET -------------------------------------------------------------------------

    /// `ld_meet_init(tx, ty, tz, px, py, pz)`.
    pub fn ld_meet_init(&mut self, tx: f64, ty: f64, tz: f64, px: f64, py: f64, pz: f64) {
        self.first_init();
        let at = [tx, ty, tz];
        let ap = [px, py, pz];
        for k in 0..3 {
            self.set_pair(P_AT + k, at[k]);
            self.set_pair(P_AT0 + k, at[k]);
            self.set_pair(P_AP + k, ap[k]);
            self.set_pair(P_AP0 + k, ap[k]);
        }
        for i in 0..3 {
            for j in 0..3 {
                self.set_pair(P_C + 3 * i + j, at[i] * ap[j]);
            }
        }
        for k in 0..3 {
            self.set_pair(P_GONE + k, 0.0);
        }
        self.set_i32(H_XT, 4);
        self.set_i32(H_XP, 11);
        self.set_i64(H_T, 0);
        self.set_i32(H_MEETINGS, 0);
        self.set_i32(H_MET, 0);
        self.set_i32(H_GONE_AGE, -1);
        self.set_i32(H_SCENE, 1);
        self.set_i32(H_MARK_COUNT, 0);
    }

    /// `ld_meet_set(c2, s2, cT, sT, cP, sP, pump, kept)`.
    #[allow(clippy::too_many_arguments)]
    pub fn ld_meet_set(&mut self, c2: f64, s2: f64, ct: f64, st: f64, cp: f64, sp: f64, pump: f64, kept: i32) {
        self.set_f64(H_C2, c2);
        self.set_f64(H_S2, s2);
        self.set_f64(H_CT, ct);
        self.set_f64(H_ST, st);
        self.set_f64(H_CP, cp);
        self.set_f64(H_SP, sp);
        self.set_f64(H_PUMP, pump);
        self.set_i32(H_KEPT, kept);
    }

    fn meet_frame(&mut self) {
        // 1. a partner that left is replaced
        let ga = self.gone_age();
        if ga >= 0 {
            self.set_i32(H_GONE_AGE, ga.wrapping_add(1));
        }
        if self.kept() == 0 && self.met() == 1 {
            for k in 0..3 {
                let v = self.pair(P_AP + k);
                self.set_pair(P_GONE + k, v);
            }
            self.set_i32(H_GONE_AGE, 0);
            let pump = self.f64_at(H_PUMP);
            for i in 0..3 {
                let at = self.pair(P_AT + i);
                let at0 = self.pair(P_AT0 + i);
                self.set_pair(P_AT + i, at + pump * (at0 - at));
            }
            for k in 0..3 {
                let v = self.pair(P_AP0 + k);
                self.set_pair(P_AP + k, v);
            }
            for i in 0..3 {
                for j in 0..3 {
                    let v = self.pair(P_AT + i) * self.pair(P_AP + j);
                    self.set_pair(P_C + 3 * i + j, v);
                }
            }
            self.set_i32(H_XP, 11);
        }
        // 2. travel, then the own turns
        if self.x_t() < 7 {
            self.set_i32(H_XT, self.x_t() + 1);
        }
        if self.x_p() - self.x_t() > 1 {
            self.set_i32(H_XP, self.x_p() - 1);
        }
        let ct = self.f64_at(H_CT);
        let st = self.f64_at(H_ST);
        let cp = self.f64_at(H_CP);
        let sp = self.f64_at(H_SP);
        let (x, y) = (self.pair(P_AT), self.pair(P_AT + 1));
        self.set_pair(P_AT, ct * x - st * y);
        self.set_pair(P_AT + 1, st * x + ct * y);
        for j in 0..3 {
            let (x, y) = (self.pair(P_C + j), self.pair(P_C + 3 + j));
            self.set_pair(P_C + j, ct * x - st * y);
            self.set_pair(P_C + 3 + j, st * x + ct * y);
        }
        let (x, y) = (self.pair(P_AP), self.pair(P_AP + 1));
        self.set_pair(P_AP, cp * x - sp * y);
        self.set_pair(P_AP + 1, sp * x + cp * y);
        for i in 0..3 {
            let (x, y) = (self.pair(P_C + 3 * i), self.pair(P_C + 3 * i + 1));
            self.set_pair(P_C + 3 * i, cp * x - sp * y);
            self.set_pair(P_C + 3 * i + 1, sp * x + cp * y);
        }
        // 3. the read
        self.set_i32(H_MET, 0);
        if self.x_p() - self.x_t() == 1 {
            self.set_i32(H_MET, 1);
            self.set_i32(H_MEETINGS, self.meetings().wrapping_add(1));
            let c2 = self.f64_at(H_C2);
            let s2 = self.f64_at(H_S2);
            let c = |k: usize| P_C + k;
            // the thing's x with the partner's z and the thing's y; each pair from its OLD values
            let (t0, c5) = (self.pair(P_AT), self.pair(c(5)));
            self.set_pair(P_AT, c2 * t0 - s2 * c5);
            self.set_pair(c(5), s2 * t0 + c2 * c5);
            let (t1, c2v) = (self.pair(P_AT + 1), self.pair(c(2)));
            self.set_pair(P_AT + 1, c2 * t1 + s2 * c2v);
            self.set_pair(c(2), c2 * c2v - s2 * t1);
            let (p0, c7) = (self.pair(P_AP), self.pair(c(7)));
            self.set_pair(P_AP, c2 * p0 - s2 * c7);
            self.set_pair(c(7), s2 * p0 + c2 * c7);
            let (p1, c6) = (self.pair(P_AP + 1), self.pair(c(6)));
            self.set_pair(P_AP + 1, c2 * p1 + s2 * c6);
            self.set_pair(c(6), c2 * c6 - s2 * p1);
        }
        // 4.
        let t = self.i64_at(H_T);
        self.set_i64(H_T, t.wrapping_add(1));
    }

    /// `ld_frame(k)`: `k` frames of the scene, then `ld_marks`; returns `mark_count`.
    pub fn ld_frame(&mut self, k: i32) -> i32 {
        match self.scene() {
            2 => {
                for _ in 0..k.max(0) {
                    self.walk_frame();
                }
            }
            1 => {
                for _ in 0..k.max(0) {
                    self.meet_frame();
                }
            }
            _ => {}
        }
        self.ld_marks()
    }

    // ---- section 5: OUT --------------------------------------------------------------------------

    fn write_out(&mut self) {
        let mut o = [0.0f64; 32];
        if self.scene() == 2 {
            o[0] = self.ld_norm();
            o[1] = self.ld_left();
            o[2] = self.turned();
            o[3] = self.ld_mean();
            for k in 0..3 {
                o[4 + k] = self.ld_norm_class(k as i32);
                o[7 + k] = self.ld_left_class(k as i32);
                o[10 + k] = self.ld_mean_class(k as i32);
            }
        } else {
            let at = self.a_t();
            let ap = self.a_p();
            let c = self.c();
            let g = self.gone();
            o[0] = (at[0] * at[0] + at[1] * at[1]).sqrt();
            o[1] = at[2];
            o[2] = (ap[0] * ap[0] + ap[1] * ap[1]).sqrt();
            o[3] = ap[2];
            let st = (at[0] * at[0] + at[1] * at[1]) + at[2] * at[2];
            let sp = (ap[0] * ap[0] + ap[1] * ap[1]) + ap[2] * ap[2];
            let mut sc = c[0] * c[0];
            for v in &c[1..] {
                sc += v * v;
            }
            o[4] = (st + sp) + sc;
            o[5] = self.meetings() as f64;
            o[6] = st.sqrt();
            o[7] = (g[0] * g[0] + g[1] * g[1]).sqrt();
            o[8] = g[2];
            o[9] = self.gone_age() as f64;
        }
        o[13] = self.ld_t() as f64;
        for (k, v) in o.iter().enumerate() {
            self.set_f64(OUT + 8 * k, *v);
        }
    }

    /// `ld_out(k)`: OUT slot `k`, or `0.0` outside 0 to 31.
    pub fn ld_out(&self, k: i32) -> f64 {
        if (0..32).contains(&k) {
            self.f64_at(OUT + 8 * k as usize)
        } else {
            0.0
        }
    }

    // ---- section 6: marks ------------------------------------------------------------------------

    /// Writes one mark at the next record, under the budget rule for untagged marks.
    #[allow(clippy::too_many_arguments)]
    fn put(&mut self, kind: Kind, pos: [f64; 3], size: [f64; 3], aux: [f32; 3], paint: usize, a: u8, tag: u32, pin: bool, variant: u8) {
        let mc = self.mark_count();
        if tag == 0 && mc >= self.budget_marks() - 8 {
            return;
        }
        let p = &self.mem[PAINT + 4 * paint..PAINT + 4 * paint + 4];
        let mut m = Instance::new(kind, pos.map(|v| v as f32), size.map(|v| v as f32));
        m.aux = aux;
        m.rgba = [p[0], p[1], p[2], a];
        m.tag = tag;
        m.pin = pin;
        m.variant = variant;
        let mut rec = Vec::with_capacity(MARK_BYTES);
        m.pack_as(&mut rec, false);
        let at = MARKS + MARK_BYTES * mc as usize;
        self.mem[at..at + MARK_BYTES].copy_from_slice(&rec);
        self.set_i32(H_MARK_COUNT, mc + 1);
    }

    fn g(&self, d: f64) -> f64 {
        clamp01(d * self.style(GAIN))
    }

    fn walk_marks(&mut self) {
        let n = self.n();
        let period = self.period();
        let cls = self.cls();
        let half = (n - 1) as f64 * 0.5;
        let lane = self.style(LANE);
        let lanes = self.lanes();
        let x = |i: i32| i as f64 - half;
        let k_of = |i: i32| if period == 3 { i % 3 } else { 3 };
        let y = |i: i32| if period == 3 { ((i % 3) as f64 - 1.0) * lane * lanes } else { 0.0 };
        // 1. the comb
        if period == 3 {
            let r = self.style(COMBR);
            for i in 0..n {
                if i % 3 == cls {
                    self.put(Kind::Disc, [x(i), y(i), -0.02], [r, 0.0, 0.0], [0.0; 3], 4, 60, 0, false, 0);
                }
            }
        }
        // 2. the cells
        let dmin = self.style(DMIN);
        let hmax = self.style(HMAX);
        let cellw = self.style(CELLW);
        for i in 0..n {
            let iu = i as usize;
            let d = self.d(iu);
            if d >= dmin {
                let gd = self.g(d);
                let h = hmax * gd.sqrt();
                let rre = self.cell(CELLS, iu, 0);
                let rim = self.cell(CELLS, iu, 1);
                let lre = self.cell(CELLS, iu, 2);
                let lim = self.cell(CELLS, iu, 3);
                let aux = [(rre * rre + rim * rim) as f32, (lre * lre + lim * lim) as f32, 0.0];
                let al = alpha(gd);
                let al = if al < 40 { 40 } else { al };
                self.put(Kind::Box, [x(i), y(i), h * 0.5], [cellw, cellw, h], aux, k_of(i) as usize, al, 0, false, MATERIAL_GLOW);
            }
        }
        // 3. the meetings
        let f0 = self.style(FLASH0);
        let f1 = self.style(FLASH1);
        for i in 0..n {
            let fl = self.f64_at(FLASH + 8 * i as usize);
            if fl >= dmin {
                let gf = self.g(fl);
                let size = f0 + f1 * gf.sqrt();
                self.put(Kind::Sphere, [x(i), y(i), hmax + 0.5], [size, 0.0, 0.0], [0.0; 3], 7, alpha(gf * 4.0), 0, false, MATERIAL_GLOW);
            }
        }
        // 4. the holons, last
        let hr = self.style(HOLONR);
        let hz = self.style(HOLONZ);
        if period == 3 {
            for k in 0..3 {
                let nc = self.ld_norm_class(k);
                if nc > 0.0 {
                    let pos = [self.ld_mean_class(k) - half, (k as f64 - 1.0) * lane * lanes, hz];
                    let size = [hr * clamp01(nc * 3.0).sqrt(), 0.0, 0.0];
                    let aux = [self.ld_left_class(k) as f32, 0.0, 0.0];
                    self.put(Kind::Sphere, pos, size, aux, k as usize, 255, 1 + k as u32, true, MATERIAL_METAL);
                }
            }
        } else {
            let nm = self.ld_norm();
            if nm > 0.0 {
                let pos = [self.ld_mean() - half, 0.0, hz];
                let size = [hr * clamp01(nm).sqrt(), 0.0, 0.0];
                let aux = [self.ld_left() as f32, 0.0, 0.0];
                self.put(Kind::Sphere, pos, size, aux, 3, 255, 1, true, MATERIAL_METAL);
            }
        }
    }

    /// The tip of `v` drawn from the centre `(X, Y, Z)`: `(X + ARROW v[2], Y + ARROW v[0], Z + ARROW v[1])`.
    fn tip(&self, c: [f64; 3], v: [f64; 3]) -> [f64; 3] {
        let ar = self.style(ARROW);
        [c[0] + ar * v[2], c[1] + ar * v[0], c[2] + ar * v[1]]
    }

    /// The thing or the partner: its sphere, its arrow, what it holds across.
    fn meet_side(&mut self, xc: f64, v: [f64; 3], paint: usize, tag: u32) {
        let thingr = self.style(THINGR);
        let ar = self.style(ARROW);
        let centre = [xc, 0.0, 1.0];
        self.put(Kind::Sphere, centre, [thingr, 0.0, 0.0], [0.0; 3], paint, 255, tag, true, MATERIAL_METAL);
        let tip = self.tip(centre, v);
        let tipf = tip.map(|t| t as f32);
        if (v[0] * v[0] + v[1] * v[1]) + v[2] * v[2] > 0.0 {
            self.put(Kind::Rod, centre, [0.08, 0.0, 0.0], tipf, paint, 255, 0, false, MATERIAL_GLOW);
        }
        if v[0] * v[0] + v[1] * v[1] > 0.0 {
            self.put(Kind::Rod, [xc + ar * v[2], 0.0, 1.0], [0.04, 0.0, 0.0], tipf, 4, 160, 0, false, MATERIAL_GLOW);
        }
    }

    fn meet_marks(&mut self) {
        let x = |c: i32| c as f64 - 7.5;
        // 1. the cells
        for c in 0..16 {
            self.put(Kind::Box, [x(c), 0.0, -0.5], [0.9, 0.9, 0.1], [0.0; 3], 4, 50, 0, false, 0);
        }
        let xt = x(self.x_t());
        let xp = x(self.x_p());
        // 2. the line
        if self.met() == 1 {
            self.put(Kind::Rod, [xt, 0.0, 1.0], [0.06, 0.0, 0.0], [xp as f32, 0.0, 1.0], 7, 255, 0, false, MATERIAL_GLOW);
        }
        // 3. the thing; 4. the partner
        self.meet_side(xt, self.a_t(), 5, 1);
        self.meet_side(xp, self.a_p(), 6, 2);
        // 5. the partner that left
        let ga = self.gone_age();
        if (0..6).contains(&ga) {
            let q = ga as f64;
            let centre = [(xt + 1.0) + 1.5 * q, 0.8 * q, 1.0 + 0.6 * q];
            let al = alpha(1.0 - q * 0.16);
            let thingr = self.style(THINGR);
            self.put(Kind::Sphere, centre, [thingr, 0.0, 0.0], [0.0; 3], 6, al, 0, false, MATERIAL_METAL);
            let g = self.gone();
            if (g[0] * g[0] + g[1] * g[1]) + g[2] * g[2] > 0.0 {
                let tip = self.tip(centre, g).map(|t| t as f32);
                self.put(Kind::Rod, centre, [0.08, 0.0, 0.0], tip, 6, al, 0, false, MATERIAL_GLOW);
            }
        }
    }

    /// `ld_marks()`: OUT, then the scene's marks; returns `mark_count`.
    pub fn ld_marks(&mut self) -> i32 {
        let scene = self.scene();
        if scene != 1 && scene != 2 {
            self.set_i32(H_MARK_COUNT, 0);
            return 0;
        }
        self.write_out();
        self.set_i32(H_MARK_COUNT, 0);
        if scene == 2 {
            self.walk_marks();
        } else {
            self.meet_marks();
        }
        self.mark_count()
    }

    /// `ld_marks_ptr()`.
    pub fn ld_marks_ptr(&self) -> i32 {
        MARKS as i32
    }
    /// `ld_mark_count()`.
    pub fn ld_mark_count(&self) -> i32 {
        self.mark_count()
    }
    /// `ld_digest()`: FNV-1a 64 over MARKS `[0, mark_count x 52)` then OUT `[0, 256)`.
    pub fn ld_digest(&self) -> i64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        for &b in self.marks_bytes().iter().chain(self.out_bytes().iter()) {
            h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
        }
        h as i64
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run_walk(hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64, frames: i32) -> Ladder {
        let mut l = Ladder::new();
        l.ld_walk_init(hop, period, cls, n, order, start, a);
        l.ld_frame(frames);
        l
    }

    /// G-L3 on the referee: the count is kept, for every start, hop, period and order, up to t = 40.
    #[test]
    fn g_l3_count_kept() {
        let mut worst = 0.0f64;
        for start in 0..7 {
            for &(hop, period) in &[(1, 1), (1, 3), (3, 1), (3, 3)] {
                for cls in 0..period {
                    for order in 0..2 {
                        for &n in &[600, 601] {
                            let mut l = Ladder::new();
                            l.ld_walk_init(hop, period, cls, n, order, start, 0.37);
                            let n0 = l.ld_norm();
                            for _ in 0..40 {
                                l.ld_frame(1);
                                worst = worst.max((l.ld_norm() - n0).abs());
                            }
                        }
                    }
                }
            }
        }
        assert!(worst <= 1e-12, "G-L3 worst {worst:e}");
    }

    /// G-L4 on the referee: each class is a copy of the walk.
    #[test]
    fn g_l4_classes_are_copies() {
        let base = run_walk(1, 1, 0, 600, 1, 6, 0.8, 40);
        let bc = base.cells();
        for cls in 0..3 {
            let l = run_walk(3, 3, cls, 600, 1, 2, 0.8, 40);
            let cells = l.cells();
            for k in 0..3 {
                if k == cls {
                    continue;
                }
                assert_eq!(l.ld_left_class(k).to_bits(), 0.0f64.to_bits(), "cls {cls} k {k}");
                let nonzero: Vec<usize> =
                    (0..600).filter(|&i| i % 3 == k as usize && cells[i].iter().any(|&v| v != 0.0)).collect();
                assert_eq!(nonzero, vec![(150 + k + 120) as usize], "cls {cls} k {k}");
                let c = cells[(270 + k) as usize];
                assert_eq!(c[0], C3);
                assert_eq!(c[1], 0.0);
                assert!((l.ld_mean_class(k) - (270 + k) as f64).abs() <= 1e-12);
            }
            for j in -50i32..=149 {
                let ic = (I0 + cls + 3 * j) as usize;
                let ib = (I0 + j) as usize;
                for f in 0..4 {
                    assert_eq!(cells[ic][f].to_bits(), bc[ib][f].to_bits(), "cls {cls} j {j} f {f}");
                }
            }
        }
    }

    /// G-L5 on the referee: the third.
    #[test]
    fn g_l5_the_third() {
        for cls in 0..3 {
            let mut l = Ladder::new();
            l.ld_walk_init(3, 3, cls, 600, 1, 2, 0.8);
            let mut diag = 0.0;
            for m in 0..3 {
                let s = l.ld_share(m, m, 0);
                assert!((s - 1.0 / 3.0).abs() <= 1e-15, "cls {cls} m {m} {s}");
                assert_eq!(l.ld_share(m, m, 1).to_bits(), 0.0f64.to_bits());
                diag += s;
            }
            assert!((diag - 1.0).abs() <= 1e-15);
            for m1 in 0..3 {
                for m2 in 0..3 {
                    if m1 != m2 {
                        let p = l.ld_share(m1, m2, 0);
                        let q = l.ld_share(m1, m2, 1);
                        assert!((p * p + q * q - 1.0 / 9.0).abs() <= 1e-15);
                    }
                }
            }
            for m in 0..3 {
                let w = run_walk(3, 3, cls, 600, 1, 3 + m, 0.8, 1);
                assert!((w.ld_left() - 0.36 / 3.0).abs() <= 1e-15, "cls {cls} m {m} {}", w.ld_left());
                assert_eq!(w.turned().to_bits(), w.ld_left().to_bits());
            }
        }
    }

    fn meet(at: [f64; 3], ap: [f64; 3], c2: f64, s2: f64, pump: f64, kept: i32) -> Ladder {
        let mut l = Ladder::new();
        l.ld_meet_init(at[0], at[1], at[2], ap[0], ap[1], ap[2]);
        l.ld_meet_set(c2, s2, 1.0, 0.0, 1.0, 0.0, pump, kept);
        l
    }

    /// G-L6 on the referee: the meeting keeps the whole and the line.
    #[test]
    fn g_l6_whole_and_line() {
        let (c2, s2) = (0.4f64.cos(), 0.4f64.sin());
        let mut l = meet([0.6, 0.0, 0.8], [0.8, 0.0, 0.6], c2, s2, 0.0, 1);
        l.ld_frame(2);
        let (at2, ap2) = (l.a_t(), l.a_p());
        l.ld_frame(1);
        let o = l.out_values();
        assert!((o[0] - 0.6 * (c2 * c2 + s2 * s2 * 0.36).sqrt()).abs() <= 1e-14);
        assert!((o[2] - 0.8 * (c2 * c2 + s2 * s2 * 0.64).sqrt()).abs() <= 1e-14);
        l.ld_frame(49);
        assert_eq!(l.meetings(), 50);
        let o = l.out_values();
        assert!((o[4] - 3.0).abs() <= 1e-12, "whole {}", o[4]);
        assert_eq!(l.a_t()[2].to_bits(), 0.8f64.to_bits());
        assert_eq!(l.a_p()[2].to_bits(), 0.6f64.to_bits());
        l.ld_meet_set(c2, -s2, 1.0, 0.0, 1.0, 0.0, 0.0, 1);
        l.ld_frame(50);
        for k in 0..3 {
            assert!((l.a_t()[k] - at2[k]).abs() <= 1e-12);
            assert!((l.a_p()[k] - ap2[k]).abs() <= 1e-12);
        }
    }

    /// G-L6b on the referee: the sense of the turn, signed.
    #[test]
    fn g_l6b_sense() {
        let (c2, s2) = (0.4f64.cos(), 0.4f64.sin());
        let mut l = meet([1.0, 0.0, 0.0], [0.0, 0.0, 1.0], c2, s2, 0.0, 1);
        l.ld_frame(3);
        let at = l.a_t();
        assert!((at[0] - c2).abs() <= 1e-15 && (at[1] - s2).abs() <= 1e-15 && at[2].abs() <= 1e-15, "{at:?}");
        let mut l = meet([0.0, 0.6, 0.8], [0.0, 0.8, 0.6], c2, s2, 0.0, 1);
        l.ld_frame(3);
        assert!((l.a_t()[0] - -0.36 * s2).abs() <= 1e-15, "{:?}", l.a_t());
        assert!((l.a_p()[0] - -0.64 * s2).abs() <= 1e-15, "{:?}", l.a_p());
    }

    type C = (f64, f64);
    fn cm(a: C, b: C) -> C {
        (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
    }
    fn ca(a: C, b: C) -> C {
        (a.0 + b.0, a.1 + b.1)
    }
    fn pauli(k: usize) -> [[C; 2]; 2] {
        let z = (0.0, 0.0);
        let o = (1.0, 0.0);
        match k {
            0 => [[o, z], [z, o]],
            1 => [[z, o], [o, z]],
            2 => [[z, (0.0, -1.0)], [(0.0, 1.0), z]],
            _ => [[o, z], [z, (-1.0, 0.0)]],
        }
    }
    fn kron(a: [[C; 2]; 2], b: [[C; 2]; 2]) -> [[C; 4]; 4] {
        let mut m = [[(0.0, 0.0); 4]; 4];
        for i in 0..2 {
            for j in 0..2 {
                for k in 0..2 {
                    for l in 0..2 {
                        m[2 * i + k][2 * j + l] = cm(a[i][j], b[k][l]);
                    }
                }
            }
        }
        m
    }

    /// G-L6c, the step itself, in the referee's own test: the 4 by 4 matrix taken through
    /// `diag(e^{-i chi}, e^{i chi}, e^{i chi}, e^{-i chi})` and its adjoint, read back.
    #[test]
    fn g_l6c_step_through_4x4() {
        let mut r = SplitMix(2);
        let mut worst = 0.0f64;
        for _ in 0..64 {
            let mut unit = |r: &mut SplitMix| {
                let th = std::f64::consts::PI * r.u();
                let ph = 2.0 * std::f64::consts::PI * r.u();
                [th.sin() * ph.cos(), th.sin() * ph.sin(), th.cos()]
            };
            let at = unit(&mut r);
            let ap = unit(&mut r);
            let c: [f64; 9] = std::array::from_fn(|_| 2.0 * r.u() - 1.0);
            let chi = std::f64::consts::PI * r.u() - std::f64::consts::FRAC_PI_2;
            // R[mu][nu]: R00 = 1, Ri0 = aT, R0j = aP, Rij = C[3i + j] (axes 1..3 = x, y, z).
            let rr = |mu: usize, nu: usize| -> f64 {
                match (mu, nu) {
                    (0, 0) => 1.0,
                    (i, 0) => at[i - 1],
                    (0, j) => ap[j - 1],
                    (i, j) => c[3 * (i - 1) + (j - 1)],
                }
            };
            let mut rho = [[(0.0, 0.0); 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let k = kron(pauli(mu), pauli(nu));
                    for a in 0..4 {
                        for b in 0..4 {
                            rho[a][b] = ca(rho[a][b], cm((0.25 * rr(mu, nu), 0.0), k[a][b]));
                        }
                    }
                }
            }
            let ph = [(-chi).sin(), chi.sin(), chi.sin(), (-chi).sin()];
            let pc = [chi.cos(); 4];
            let u: [C; 4] = std::array::from_fn(|k| (pc[k], ph[k]));
            let mut rho2 = [[(0.0, 0.0); 4]; 4];
            for a in 0..4 {
                for b in 0..4 {
                    let ub = (u[b].0, -u[b].1);
                    rho2[a][b] = cm(cm(u[a], rho[a][b]), ub);
                }
            }
            let read = |mu: usize, nu: usize| -> f64 {
                let k = kron(pauli(mu), pauli(nu));
                let mut s = (0.0, 0.0);
                for a in 0..4 {
                    for b in 0..4 {
                        s = ca(s, cm(rho2[a][b], k[b][a]));
                    }
                }
                s.0
            };
            // the tier's read on the same fifteen numbers
            let mut l = Ladder::new();
            l.ld_meet_init(at[0], at[1], at[2], ap[0], ap[1], ap[2]);
            for k in 0..9 {
                l.set_pair(P_C + k, c[k]);
            }
            l.set_f64(H_C2, (2.0 * chi).cos());
            l.set_f64(H_S2, (2.0 * chi).sin());
            l.set_i32(H_XT, 7);
            l.set_i32(H_XP, 8);
            l.set_f64(H_CT, 1.0);
            l.set_f64(H_CP, 1.0);
            l.set_i32(H_KEPT, 1);
            l.meet_frame();
            assert_eq!(l.met(), 1);
            let (at2, ap2, c2) = (l.a_t(), l.a_p(), l.c());
            for i in 1..4 {
                worst = worst.max((read(i, 0) - at2[i - 1]).abs());
                worst = worst.max((read(0, i) - ap2[i - 1]).abs());
                for j in 1..4 {
                    worst = worst.max((read(i, j) - c2[3 * (i - 1) + (j - 1)]).abs());
                }
            }
        }
        println!("G-L6c worst {worst:e}");
        assert!(worst <= 1e-14, "G-L6c worst {worst:e}");
    }

    /// The vectors of a MEET pin as G-L1 draws them (section 8), for the pin count `count`.
    fn meet_pin_vectors(count: usize) -> Vec<([f64; 3], [f64; 3], [f64; 8])> {
        crate::ladder::pins::meet_heads(count)
    }

    /// G-L6d on the referee: the own turns keep a product, before any read.
    #[test]
    fn g_l6d_own_turns_keep_product() {
        for (at, ap, s) in meet_pin_vectors(8) {
            let mut l = Ladder::new();
            l.ld_meet_init(at[0], at[1], at[2], ap[0], ap[1], ap[2]);
            l.ld_meet_set(s[0], s[1], s[2], s[3], s[4], s[5], s[6], 1);
            l.ld_frame(2);
            assert_eq!(l.meetings(), 0);
            let (a, p, c) = (l.a_t(), l.a_p(), l.c());
            for i in 0..3 {
                for j in 0..3 {
                    assert!((c[3 * i + j] - a[i] * p[j]).abs() <= 1e-15);
                }
            }
        }
    }

    /// G-L6e on the referee: letting go.
    #[test]
    fn g_l6e_letting_go() {
        for (at, ap, s) in meet_pin_vectors(8) {
            let mut l = Ladder::new();
            l.ld_meet_init(at[0], at[1], at[2], ap[0], ap[1], ap[2]);
            // the pin's own read; no own turn, the pump 0.25, the partner let go
            l.ld_meet_set(s[0], s[1], 1.0, 0.0, 1.0, 0.0, 0.25, 0);
            l.ld_frame(3);
            assert_eq!(l.met(), 1);
            let (rt, rp) = (l.a_t(), l.a_p());
            l.ld_frame(1);
            let (nt, np, c, g, t0, p0) = (l.a_t(), l.a_p(), l.c(), l.gone(), l.a_t0(), l.a_p0());
            for i in 0..3 {
                assert_eq!(g[i], rp[i]);
                assert_eq!(nt[i], rt[i] + 0.25 * (t0[i] - rt[i]));
                assert_eq!(np[i], p0[i]);
                for j in 0..3 {
                    assert_eq!(c[3 * i + j], nt[i] * p0[j]);
                }
            }
            assert_eq!(l.gone_age(), 0);
            assert_eq!(l.x_p(), 10);
            assert_eq!(l.met(), 0);
        }
    }

    fn decode(rec: &[u8]) -> (u8, [f32; 3], [u8; 4], u32) {
        let f = |k: usize| f32::from_le_bytes(rec[4 * k..4 * k + 4].try_into().unwrap());
        (rec[48], [f(0), f(1), f(2)], rec[40..44].try_into().unwrap(), u32::from_le_bytes(rec[44..48].try_into().unwrap()))
    }

    /// G-L7 on the referee: the marks' fields.
    #[test]
    fn g_l7_marks_fields() {
        let mut l = Ladder::new();
        l.ld_walk_init(3, 3, 1, 600, 1, 2, 0.8);
        l.ld_set_lanes(1.0);
        l.ld_paint(1, 0x00FF8040);
        let count = l.ld_frame(5) as usize;
        let marks = l.marks_bytes().to_vec();
        let recs: Vec<_> = marks.chunks(MARK_BYTES).map(decode).collect();
        assert_eq!(recs.len(), count);
        let combs: Vec<_> = recs.iter().filter(|r| r.0 == 4).collect();
        assert_eq!(combs.len(), 200);
        assert!(combs.iter().all(|r| r.1[1] == 0.0));
        let paint = l.paint_values();
        assert_eq!(paint[1][..3], [64, 128, 255]);
        let cells_end = recs.len() - 3;
        for r in &recs[200..cells_end] {
            if r.0 == 5 {
                // class from x: x = i - 299.5
                let i = (r.1[0] as f64 + 299.5).round() as i32;
                let k = i % 3;
                assert_eq!(r.1[1], ((k - 1) as f64 * 3.0) as f32);
                assert_eq!(r.2[..3], paint[k as usize][..3]);
            }
        }
        for (k, r) in recs[cells_end..].iter().enumerate() {
            assert_eq!(r.0, 7);
            assert_eq!(r.3, 1 + k as u32);
            assert_eq!(r.1[1], ((k as f64 - 1.0) * 3.0) as f32);
            assert_eq!(r.2[..3], paint[k][..3]);
        }
        l.ld_set_budget(16);
        assert_eq!(l.ld_marks(), 11);
        let recs: Vec<_> = l.marks_bytes().chunks(MARK_BYTES).map(decode).collect();
        assert_eq!(recs.iter().filter(|r| r.3 == 0).count(), 8);
        assert_eq!(recs.iter().filter(|r| r.3 != 0).count(), 3);
    }
}

/// The pin scripts of G-L1 (section 8), drawn from splitmix64 with seed 1, shared by the pin writer
/// and the gates' referee tests.
pub mod pins {
    use super::SplitMix;
    use std::f64::consts::PI;

    /// One call of a script.
    #[derive(Clone, Debug)]
    pub enum Call {
        WalkInit { hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64 },
        MeetInit { t: [f64; 3], p: [f64; 3] },
        MeetSet { s: [f64; 7], kept: i32 },
        Frame(i32),
        SetCls(i32),
        SetA(f64),
        SetLanes(f64),
        Style(i32, f64),
        Paint(i32, i32),
        Budget(i32),
    }

    fn unit(r: &mut SplitMix) -> [f64; 3] {
        let th = PI * r.u();
        let ph = 2.0 * PI * r.u();
        [th.sin() * ph.cos(), th.sin() * ph.sin(), th.cos()]
    }

    fn angle(r: &mut SplitMix) -> (f64, f64) {
        let psi = 2.0 * PI * r.u() - PI;
        (psi.cos(), psi.sin())
    }

    fn meet_set(r: &mut SplitMix) -> ([f64; 7], i32) {
        let (c2, s2) = angle(r);
        let (ct, st) = angle(r);
        let (cp, sp) = angle(r);
        let pump = r.u();
        let kept = r.pick(2);
        ([c2, s2, ct, st, cp, sp, pump], kept)
    }

    fn misc(r: &mut SplitMix) -> Call {
        match r.pick(3) {
            0 => {
                let slot = r.pick(12);
                let d = super::STYLE_DEFAULTS[slot as usize];
                Call::Style(slot, d * (0.5 + r.u()))
            }
            1 => {
                let slot = r.pick(8);
                Call::Paint(slot, r.bits32() as i32)
            }
            _ => Call::Budget(r.pick(4096)),
        }
    }

    /// The 128 scripts: 64 WALK, then 64 MEET, from one stream with seed 1.
    pub fn scripts() -> Vec<Vec<Call>> {
        let mut r = SplitMix(1);
        let mut out = Vec::with_capacity(128);
        for _ in 0..64 {
            let hop = if r.pick(2) == 0 { 1 } else { 3 };
            let period = if r.pick(2) == 0 { 1 } else { 3 };
            let cls = r.pick(period);
            let n = if r.pick(2) == 0 { 600 } else { 601 };
            let order = r.pick(2);
            let start = r.pick(7);
            let a = if r.pick(8) == 0 { 1.0 } else { r.u() };
            let mut s = vec![Call::WalkInit { hop, period, cls, n, order, start, a }];
            let calls = 4 + r.pick(37);
            for _ in 0..calls {
                let c = match r.pick(8) {
                    0..=3 => Call::Frame(1 + r.pick(12)),
                    4 => Call::SetCls(r.pick(period)),
                    5 => Call::SetA(r.u()),
                    6 => Call::SetLanes(r.u()),
                    _ => misc(&mut r),
                };
                s.push(c);
            }
            out.push(s);
        }
        for _ in 0..64 {
            let t = unit(&mut r);
            let p = unit(&mut r);
            let (set, kept) = meet_set(&mut r);
            let mut s = vec![Call::MeetInit { t, p }, Call::MeetSet { s: set, kept }];
            let mut last = (set, kept);
            let calls = 4 + r.pick(37);
            for _ in 0..calls {
                let c = match r.pick(8) {
                    0..=4 => Call::Frame(1 + r.pick(12)),
                    5 => {
                        let (s2, k2) = meet_set(&mut r);
                        last = (s2, k2);
                        Call::MeetSet { s: s2, kept: k2 }
                    }
                    6 => {
                        last.0[1] = -last.0[1];
                        Call::MeetSet { s: last.0, kept: last.1 }
                    }
                    _ => misc(&mut r),
                };
                s.push(c);
            }
            out.push(s);
        }
        out
    }

    /// The heads of the first `count` MEET scripts: the two vectors and the eight set values
    /// (`c2, s2, cT, sT, cP, sP, pump`, and `kept` as f64).
    pub fn meet_heads(count: usize) -> Vec<([f64; 3], [f64; 3], [f64; 8])> {
        scripts()
            .into_iter()
            .skip(64)
            .take(count)
            .map(|s| match (&s[0], &s[1]) {
                (Call::MeetInit { t, p }, Call::MeetSet { s, kept }) => {
                    (*t, *p, [s[0], s[1], s[2], s[3], s[4], s[5], s[6], *kept as f64])
                }
                _ => unreachable!(),
            })
            .collect()
    }

    /// Applies one call to the referee; returns the export's result as i32 where it has one.
    pub fn apply(l: &mut super::Ladder, c: &Call) {
        match *c {
            Call::WalkInit { hop, period, cls, n, order, start, a } => l.ld_walk_init(hop, period, cls, n, order, start, a),
            Call::MeetInit { t, p } => l.ld_meet_init(t[0], t[1], t[2], p[0], p[1], p[2]),
            Call::MeetSet { s, kept } => l.ld_meet_set(s[0], s[1], s[2], s[3], s[4], s[5], s[6], kept),
            Call::Frame(k) => {
                l.ld_frame(k);
            }
            Call::SetCls(c) => l.ld_set_cls(c),
            Call::SetA(a) => l.ld_set_a(a),
            Call::SetLanes(v) => l.ld_set_lanes(v),
            Call::Style(s, v) => l.ld_style(s, v),
            Call::Paint(s, v) => l.ld_paint(s, v),
            Call::Budget(m) => l.ld_set_budget(m),
        }
    }
}

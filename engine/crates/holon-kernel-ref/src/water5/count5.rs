//! The nuclei's motion held in counts of `hν` (`engine/kernel/briefs/COUNT.md`, brief 20): the molecules' readings of
//! travel and turning, their agreement with themselves later, the share of the heat at each frequency, and the count
//! that weighs each share.
//!
//! A child of `water5`, as the bench is. `src_s5n/9v_count5.wat` is typed from this file, operation for operation. A
//! pair of numbers `[f64; 2]` is a `v128` of the kernel's. No call here writes a place, a velocity or a force of the
//! walk: [`Mirror::u_steps`] takes the bench's own steps and reads.
//!
//! ```text
//! the count over the classical heat, h = ħω/2kT, e = exp(-2h)
//!   free energy   h + ln((1 - e)/(2h))        = ln(sinh h / h), in kT
//!   energy        h (1 + e)/(1 - e) - 1       = h coth h - 1
//!   heat          (2h)² e/(1 - e)² - 1        = (h / sinh h)² - 1
//!   first order   h²/6
//! ```

use super::fit5::ln_k;
use super::law::{Record, LBANK_HEAD, LREC_BYTES};
use super::*;
use crate::atom4::exp_k;
use holon_chem::elements::M_E_PER_U;

/// The first page past the regions of S5y's module, and the pages the count takes: one of words, 225 of readings.
pub const FIRST_PAGE: u32 = 1387;
pub const UW5_BASE: u32 = FIRST_PAGE * 65536;
pub const UPAGES: u32 = 226;
/// The readings kept, the molecules a start names at the most, the frequencies, and the turns a circle is cut into.
pub const KEPT: usize = 256;
pub const NAMED: usize = 1200;
pub const TONES: usize = 1024;
pub const CIRCLE: usize = 2048;
/// The first page: the words, the names, the sums, the cosines and the shares.
pub const PAGE_BYTES: usize = 65536;
pub const UNAME: usize = 0x200;
pub const USUM: usize = 0x1800;
pub const UCOS: usize = 0x4000;
pub const USPEC: usize = 0x8000;
/// The rows of the sums: travel's, the three turnings', and the readings that stand in them, an i64.
pub const SUM_ROW: usize = 40;
pub const SPEC_ROW: usize = 32;
/// The words of the page.
pub const REFUSALS: usize = 0;
pub const WHY: usize = 4;
pub const GAP: usize = 8;
pub const ON: usize = 12;
pub const N: usize = 16;
pub const SINCE: usize = 20;
pub const TAKEN: usize = 24;
pub const ACTION: usize = 32;
pub const INV: usize = 40;
pub const MOM: usize = 64;
pub const ZC: usize = 88;
pub const ZH: usize = 96;
pub const XH: usize = 104;
pub const STEPS: usize = 112;
pub const HEAT: usize = 120;
pub const RES: usize = 128;
pub const INVM: usize = 328;
pub const APART: usize = 336;
pub const N5: usize = 344;
/// The speed of light (cm a picosecond), exact by the metre's definition.
pub const LIGHT: f64 = 0.0299792458;

/// The count's pages.
#[derive(Clone, Debug)]
pub struct Count {
    /// `$UW5`'s first page as the kernel holds it.
    pub page: Vec<u8>,
    /// The kept readings: 256 rows, a row six pairs for every two molecules: travel x, y, z, turning x, y, z.
    pub ring: Vec<f64>,
}

impl Default for Count {
    fn default() -> Count {
        Count { page: vec![0; PAGE_BYTES], ring: Vec::new() }
    }
}

impl Count {
    fn i(&self, o: usize) -> i32 {
        get_i32(&self.page, o)
    }
    fn f(&self, o: usize) -> f64 {
        get_f64(&self.page, o)
    }
    fn long(&self, o: usize) -> i64 {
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
    /// The doubles of a row of the ring: twelve for every two molecules.
    fn row_words(&self) -> usize {
        12 * ((self.i(N) as usize + 1) / 2)
    }

    /// The table of cosines (B6): entry `m` is the cosine of `πm/1024`, from three of its values by halves.
    fn cosines(&mut self) {
        let at = |m: usize| UCOS + 8 * m;
        self.put_f(at(0), 1.0);
        self.put_f(at(512), 0.0);
        self.put_f(at(1024), -1.0);
        let mut s = 256;
        while s > 0 {
            let d = 2.0 * ((1.0 + self.f(at(2 * s))) / 2.0).sqrt();
            let mut m = s;
            while m < 1024 {
                let x = (self.f(at(m - s)) + self.f(at(m + s))) / d;
                self.put_f(at(m), x);
                m += 2 * s;
            }
            s /= 2;
        }
        for m in 1..1024 {
            let x = self.f(at(m));
            self.put_f(at(CIRCLE - m), x);
        }
    }

    /// The products of two rows, the newest and the one two readings before it, with the 256 rows that the ring holds
    /// (B4), molecules ascending in two lanes.
    fn products(&mut self) {
        let (taken, w) = (self.long(TAKEN), self.row_words());
        let slot = (taken & 255) as usize;
        let row = |k: usize| ((slot + KEPT - k) & 255) * w;
        for k in 0..=taken.min(255) as usize {
            let (x, x2, y) = (&self.ring[row(0)..][..w], &self.ring[row(2)..][..w], &self.ring[row(k)..][..w]);
            let mut s = [[0.0f64; 2]; 6];
            let mut s2 = [[0.0f64; 2]; 6];
            for i in (0..w).step_by(12) {
                for c in 0..6 {
                    for l in 0..2 {
                        let at = i + 2 * c + l;
                        s[c][l] = s[c][l] + (x[at] * y[at]);
                        s2[c][l] = s2[c][l] + (x2[at] * y[at]);
                    }
                }
            }
            self.put_sums(k, s);
            if k >= 2 {
                self.put_sums(k - 2, s2);
            }
        }
    }

    /// A product's six sums into the row of the sums `k` readings apart.
    fn put_sums(&mut self, k: usize, s: [[f64; 2]; 6]) {
        let h = s.map(|[a, b]| a + b);
        let o = USUM + SUM_ROW * k;
        for (c, add) in [(h[0] + h[1]) + h[2], h[3], h[4], h[5]].into_iter().enumerate() {
            let sum = self.f(o + 8 * c) + add;
            self.put_f(o + 8 * c, sum);
        }
        let n = self.long(o + 32) + 1;
        self.put_long(o + 32, n);
    }

    /// The shares of the four motions at the 1,024 frequencies (B7).
    fn shares(&mut self) {
        let mut s = vec![[0.0f64; 4]; TONES];
        let n0 = self.long(USUM + 32) as f64;
        let half: [f64; 4] = std::array::from_fn(|c| (0.5 * self.f(USUM + 8 * c)) / n0);
        s.fill(half);
        for k in 1..KEPT {
            let o = USUM + SUM_ROW * k;
            let w = ((1.0 + self.f(UCOS + 8 * (4 * k))) / 2.0) / (self.long(o + 32) as f64);
            let c: [f64; 4] = std::array::from_fn(|q| w * self.f(o + 8 * q));
            let mut at = 0;
            for row in s.iter_mut() {
                let x = self.f(UCOS + 8 * at);
                for q in 0..4 {
                    row[q] = row[q] + (c[q] * x);
                }
                at = (at + k) & (CIRCLE - 1);
            }
        }
        let mut sum = [0.0f64; 4];
        s[0] = s[0].map(|x| 0.5 * x);
        for row in &s {
            for q in 0..4 {
                sum[q] = sum[q] + row[q];
            }
        }
        // travel weighs 3, a turning 1
        let g = [3.0 / sum[0], 1.0 / sum[1], 1.0 / sum[2], 1.0 / sum[3]];
        for (j, row) in s.iter().enumerate() {
            for q in 0..4 {
                self.put_f(USPEC + SPEC_ROW * j + 8 * q, row[q] * g[q]);
            }
        }
    }

    /// The count of the shares at `t` kelvin (B7), into the results.
    fn weigh(&mut self, t: f64) {
        let (act, apart) = (self.f(ACTION), self.f(APART));
        let kt = K_B * t;
        let half = act / (2.0 * kt);
        let mut r = [[0.0f64; 4]; 5];
        for j in 0..TONES {
            let s: [f64; 4] = std::array::from_fn(|q| self.f(USPEC + SPEC_ROW * j + 8 * q));
            let mut add = |kind: usize, x: f64| {
                for q in 0..4 {
                    r[kind][q] = r[kind][q] + (s[q] * x);
                }
            };
            if j == 0 {
                add(4, (half * half) / 3.0);
                continue;
            }
            let om = (std::f64::consts::PI * (j as f64)) / (1024.0 * apart);
            let h = half * om;
            let h2 = 2.0 * h;
            let e = exp_k(-h2);
            let d = 1.0 - e;
            let held = ((h * (1.0 + e)) / d) - 1.0;
            add(0, h + ln_k(d / h2));
            add(1, held);
            add(2, (((h2 * h2) * e) / (d * d)) - 1.0);
            add(3, (h * h) / 6.0);
            add(4, held / (om * om));
        }
        // the widths: kT over the mass or the moment, and travel's weight of 3 off
        let push = kt * ACCEL;
        r[4][0] = r[4][0] * ((push * self.f(INVM)) / 3.0);
        for a in 0..3 {
            r[4][1 + a] = r[4][1 + a] * (push * self.f(INV + 8 * a));
        }
        // the whole, less the turning's own part (choice 3)
        let whole: [f64; 4] = std::array::from_fn(|k| ((r[k][0] + r[k][1]) + r[k][2]) + r[k][3]);
        let [x, y, z] = [0, 1, 2].map(|a| self.f(MOM + 8 * a));
        let shape = ((x / (y * z)) + (y / (z * x))) + (z / (x * y));
        let part = ((((act * act) * ACCEL) / 24.0) * shape) / kt;
        for kind in 0..5 {
            for q in 0..4 {
                self.put_f(RES + 40 * q + 8 * kind, r[kind][q]);
            }
        }
        for kind in 0..4 {
            self.put_f(RES + 160 + 8 * kind, if kind < 2 { whole[kind] - part } else { whole[kind] });
        }
        self.put_f(RES + 192, 0.0);
        self.put_f(HEAT, t);
    }
}

impl Mirror {
    /// A refusal: `refusals + 1`, the code in `why`, and -1.
    fn urefuse(&mut self, code: i32) -> i32 {
        let n = self.count.i(REFUSALS) + 1;
        self.count.put_i(REFUSALS, n);
        self.count.put_i(WHY, code);
        -1
    }

    /// The scene is not one of rigid waters of type 0 whose two arms and two hydrogens are alike.
    pub(super) fn no_water(&self) -> bool {
        let w = |o: usize| get_i32(&self.moltype, o);
        let d = |c: usize| get_f64(&self.moltype, MT_CONS + 16 * c + 8);
        let pair = |c: usize| (w(MT_CONS + 16 * c), w(MT_CONS + 16 * c + 4));
        self.n5 == 0
            || (w(MT_NSITES), w(MT_NCONS)) != (3, 3)
            || [pair(0), pair(1), pair(2)] != [(0, 1), (0, 2), (1, 2)]
            || get_f64(&self.moltype, MT_MASS + 8) != get_f64(&self.moltype, MT_MASS + 16)
            || d(0) != d(1)
            || self.mtype[..self.n5].iter().any(|&t| t != 0)
    }

    /// `u_start(gap, lo, hi) -> i32` (B3): the molecules named, or -1.
    pub fn u_start(&mut self, gap: i32, lo: f64, hi: f64) -> i32 {
        if self.no_water() {
            return self.urefuse(1);
        }
        if !(1..=8).contains(&gap) {
            return self.urefuse(2);
        }
        if !(lo <= hi) {
            return self.urefuse(4);
        }
        if self.l_now() == 0 {
            return self.urefuse(8);
        }
        let z = |m: usize| self.r5[3 * m][2];
        let names: Vec<usize> = (0..self.n5).filter(|&m| z(m) >= lo && z(m) <= hi).collect();
        if names.is_empty() || names.len() > NAMED {
            return self.urefuse(3);
        }
        let rec = Record::read(&self.laws.bank[LBANK_HEAD + LREC_BYTES * self.l_now() as usize..][..LREC_BYTES]);
        let u = &mut self.count;
        u.page[GAP..].fill(0);
        u.put_i(GAP, gap);
        u.put_i(ON, 1);
        u.put_i(N, names.len() as i32);
        for (q, &m) in names.iter().enumerate() {
            u.put_i(UNAME + 4 * q, m as i32);
        }
        u.ring = vec![0.0; KEPT * u.row_words()];
        // the unit of action (kJ/mol ps) from the law's units and the electron's mass
        u.put_f(ACTION, rec.unit_l * (rec.unit_e / (ACCEL * M_E_PER_U)).sqrt());
        // the molecule in its own frame: the oxygen at -zc on z, the hydrogens at zh on z and at xh and -xh on x
        let f = |o: usize| get_f64(&self.moltype, o);
        let (mo, mt, arm) = (f(MT_MASS), f(MT_MTOT), f(MT_CONS + 8));
        let two = 2.0 * f(MT_MASS + 8);
        let xh = 0.5 * f(MT_CONS + 40);
        let up = ((arm * arm) - (xh * xh)).sqrt();
        let zc = (two * up) / mt;
        let zh = up - zc;
        let ix = (mo * (zc * zc)) + (two * (zh * zh));
        let iz = two * (xh * xh);
        for (a, i) in [ix, ix + iz, iz].into_iter().enumerate() {
            u.put_f(INV + 8 * a, 1.0 / i);
            u.put_f(MOM + 8 * a, i);
        }
        u.put_f(ZC, zc);
        u.put_f(ZH, zh);
        u.put_f(XH, xh);
        u.put_f(INVM, 1.0 / mt);
        u.put_f(APART, (gap as f64) * self.dt5);
        u.put_long(STEPS, self.steps5);
        u.put_i(N5, self.n5 as i32);
        u.cosines();
        names.len() as i32
    }

    /// A molecule's six numbers (B4): its travel along the scene's axes, and its turning about its own.
    fn motion(&self, m: usize) -> [f64; 6] {
        let u = &self.count;
        let (mo, mh, im) = (get_f64(&self.moltype, MT_MASS), get_f64(&self.moltype, MT_MASS + 8), u.f(INVM));
        let (o, h1, h2) = (self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]);
        let (vo, v1, v2) = (self.v5[3 * m], self.v5[3 * m + 1], self.v5[3 * m + 2]);
        let less = |a: [f64; 3], b: [f64; 3]| [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        let normal = |a: [f64; 3], b: [f64; 3]| {
            [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
        };
        let unit = |a: [f64; 3]| {
            let s = 1.0 / dot(a, a).sqrt();
            [a[0] * s, a[1] * s, a[2] * s]
        };
        let v: [f64; 3] = std::array::from_fn(|c| (((mo * vo[c]) + (mh * v1[c])) + (mh * v2[c])) * im);
        let (a, b) = (less(h1, o), less(h2, o));
        let x = unit(less(a, b));
        let z = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
        let y = normal(z, x);
        // the arms start at the oxygen: the momenta about V sum to nothing, so the centre drops out
        let (la, lb) = (normal(a, less(v1, v)), normal(b, less(v2, v)));
        let l: [f64; 3] = std::array::from_fn(|c| mh * (la[c] + lb[c]));
        [v[0], v[1], v[2], dot(l, x) * u.f(INV), dot(l, y) * u.f(INV + 8), dot(l, z) * u.f(INV + 16)]
    }

    /// One take (B4): the row of the readings, and at every fourth one the products of two rows.
    fn take(&mut self) {
        let (n, w) = (self.count.i(N) as usize, self.count.row_words());
        let slot = (self.count.long(TAKEN) & 255) as usize;
        for q in 0..n {
            let six = self.motion(self.count.i(UNAME + 4 * q) as usize);
            let at = slot * w + 12 * (q / 2) + (q & 1);
            for c in 0..6 {
                self.count.ring[at + 2 * c] = six[c];
            }
        }
        let taken = self.count.long(TAKEN);
        if taken & 3 == 2 {
            self.count.products();
        }
        self.count.put_long(TAKEN, taken + 1);
    }

    /// The names of the last start are not the scene's.
    fn unnamed(&self) -> bool {
        self.count.i(ON) == 0 || self.count.i(N5) != self.n5 as i32
    }

    /// `u_take() -> i32`: one take of the walk as it stands.
    pub fn u_take(&mut self) -> i32 {
        if self.unnamed() {
            return self.urefuse(5);
        }
        self.take();
        0
    }

    /// `u_steps(n) -> i32` (B5): `n` steps of the bench, a take after every `gap`-th.
    pub fn u_steps(&mut self, n: i32) -> i32 {
        if self.unnamed() || self.count.long(STEPS) != self.steps5 {
            return self.urefuse(5);
        }
        for _ in 0..n {
            if self.k_steps(1) != 0 {
                return -1;
            }
            let steps = self.steps5;
            self.count.put_long(STEPS, steps);
            let since = self.count.i(SINCE) + 1;
            if since == self.count.i(GAP) {
                self.count.put_i(SINCE, 0);
                self.take();
            } else {
                self.count.put_i(SINCE, since);
            }
        }
        0
    }

    /// `u_count(t) -> i32` (B7).
    pub fn u_count(&mut self, t: f64) -> i32 {
        if self.count.i(ON) == 0 {
            return self.urefuse(5);
        }
        if !(t >= 1.0 && t <= 10000.0) {
            return self.urefuse(6);
        }
        if self.count.long(TAKEN) < 512 {
            return self.urefuse(7);
        }
        if (0..4).any(|c| !(self.count.f(USUM + 8 * c) > 0.0)) {
            return self.urefuse(9);
        }
        self.count.shares();
        self.count.weigh(t);
        0
    }

    // ---------------------------------------------------------- the readings (B8)

    /// `u_read(kind, motion) -> f64`; 0.0 out of range and before a count.
    pub fn u_read(&self, kind: i32, motion: i32) -> f64 {
        if (0..5).contains(&kind) && (0..5).contains(&motion) {
            self.count.f(RES + 40 * motion as usize + 8 * kind as usize)
        } else {
            0.0
        }
    }
    /// `u_power(j, motion) -> f64`: the share at frequency `j`, travel's three together; motion 4 is all six.
    pub fn u_power(&self, j: i32, motion: i32) -> f64 {
        if !(0..TONES as i32).contains(&j) || !(0..5).contains(&motion) {
            return 0.0;
        }
        let s = |q: usize| self.count.f(USPEC + SPEC_ROW * j as usize + 8 * q);
        if motion < 4 {
            s(motion as usize)
        } else {
            ((s(0) + s(1)) + s(2)) + s(3)
        }
    }
    /// `u_wave(j) -> f64`: frequency `j` in waves a centimetre.
    pub fn u_wave(&self, j: i32) -> f64 {
        if self.count.i(ON) == 0 || !(0..TONES as i32).contains(&j) {
            return 0.0;
        }
        (j as f64) / ((2048.0 * self.count.f(APART)) * LIGHT)
    }
    /// `u_width(site) -> f64`: the square of the width a direction that the count adds to a nucleus (Å²).
    pub fn u_width(&self, site: i32) -> f64 {
        if !(0..3).contains(&site) {
            return 0.0;
        }
        let s = |q: usize| self.count.f(RES + 40 * q + 32);
        let (zz, xx) = if site == 0 {
            (self.count.f(ZC) * self.count.f(ZC), 0.0)
        } else {
            (self.count.f(ZH) * self.count.f(ZH), self.count.f(XH) * self.count.f(XH))
        };
        ((((3.0 * s(0)) + (s(1) * zz)) + (s(2) * (xx + zz))) + (s(3) * xx)) / 3.0
    }
    /// `u_action() -> f64`: the unit of action, `ħ` (kJ/mol ps), 0.0 before a start.
    pub fn u_action(&self) -> f64 {
        self.count.f(ACTION)
    }
    /// `u_taken() -> i64`: the takes since the start.
    pub fn u_taken(&self) -> i64 {
        self.count.long(TAKEN)
    }
    pub fn u_refusals(&self) -> i32 {
        self.count.i(REFUSALS)
    }
    pub fn u_why(&self) -> i32 {
        self.count.i(WHY)
    }
    /// `u_digest() -> i64`: FNV-1a 64 of the first page past the refusals, then of the row taken last.
    pub fn u_digest(&self) -> u64 {
        let mut b = self.count.page[GAP..].to_vec();
        let (taken, w) = (self.count.long(TAKEN), self.count.row_words());
        if taken > 0 {
            let at = (((taken - 1) & 255) as usize) * w;
            b.extend(self.count.ring[at..at + w].iter().flat_map(|x| x.to_le_bytes()));
        }
        fnv_bytes(&b)
    }

    // ---------------------------------------------------------- for the scripts and the test

    /// The ring's doubles in one number: FNV-1a 64 over whole words in the place of bytes, 256 rows.
    pub fn ring_word(&self) -> u64 {
        self.count.ring.iter().fold(0xcbf2_9ce4_8422_2325u64, |h, x| (h ^ x.to_bits()).wrapping_mul(0x100_0000_01b3))
    }
    /// The gate's write into the count's first page.
    pub fn write_count(&mut self, off: usize, b: &[u8]) {
        self.count.page[off..off + b.len()].copy_from_slice(b);
    }
    /// The gate's write of a velocity's words from the word `at` of `$V5` on, and the words found there.
    pub fn write_v5(&mut self, at: usize, x: &[f64]) -> Vec<f64> {
        x.iter().enumerate().map(|(i, &x)| std::mem::replace(&mut self.v5[(at + i) / 3][(at + i) % 3], x)).collect()
    }
}

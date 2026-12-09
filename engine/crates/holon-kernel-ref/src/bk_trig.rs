//! The transcendentals of the BARRINGTON-4 and -5 twins (`conformance/omega/BARRINGTON4_AMEND1.md`,
//! `BARRINGTON5_AMEND1.md`, section "The transcendentals in kernel mode").
//!
//! `Trig::Platform` calls Rust's `f64` methods, so a twin run with it is the referee written a second time.
//! `Trig::Kernel` calls the kernel's: L1's `l1_sincos` (with L1's `wrap` first where `|x| >= 64`), S0's
//! `$atan`, S4's `$a_exp`, `acos` as `atan2(sqrt((1 - x)(1 + x)), x)` with SPEC_L2 section 1's `atan2`, and
//! msun's `e_log2.c`. Tiers B4 and B5 carry the same functions, operation for operation.
//!
//! A recorder (gate K2) lists every argument the kernel mode is called at, once, with the kernel's value and the
//! platform's.

use std::cell::RefCell;
use std::collections::BTreeMap;

use crate::{atom4, coarse, loop1};

/// Which transcendentals a twin calls.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Trig {
    Platform,
    Kernel,
}

/// The function of a K2 listing.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Fun {
    Sin,
    Cos,
    Atan,
    Acos,
    Exp,
    Log2,
}

thread_local! {
    static LOG: RefCell<Option<BTreeMap<(Fun, u64), (f64, f64)>>> = const { RefCell::new(None) };
}

/// Start listing every kernel-mode argument (K2). Clears any listing in progress.
pub fn record_start() {
    LOG.with(|l| *l.borrow_mut() = Some(BTreeMap::new()));
}

/// Stop listing; return `(function, argument, kernel value, platform value)` in `(function, argument bits)` order.
pub fn record_take() -> Vec<(Fun, f64, f64, f64)> {
    LOG.with(|l| {
        l.borrow_mut()
            .take()
            .unwrap_or_default()
            .into_iter()
            .map(|((f, b), (k, p))| (f, f64::from_bits(b), k, p))
            .collect()
    })
}

fn note(f: Fun, x: f64, k: f64, p: impl FnOnce() -> f64) {
    LOG.with(|l| {
        if let Some(m) = l.borrow_mut().as_mut() {
            m.entry((f, x.to_bits())).or_insert_with(|| (k, p()));
        }
    });
}

const PI_BITS: u64 = 0x400921FB54442D18;
const PIO2_BITS: u64 = 0x3FF921FB54442D18;
/// SPEC_L2 section 1.
pub const PI_LO: f64 = 1.2246467991473532e-16;

/// `atan2(y, x)` for `y >= +0`, exactly as SPEC_L2 section 1 defines it (fdlibm `e_atan2.c` on that half plane).
pub fn atan2_k(y: f64, x: f64) -> f64 {
    let pi = f64::from_bits(PI_BITS);
    let pio2 = f64::from_bits(PIO2_BITS);
    if y == 0.0 {
        return if x > 0.0 || (x == 0.0 && x.is_sign_positive()) { 0.0 } else { pi };
    }
    if x == 0.0 {
        return pio2;
    }
    let iy = (((y.to_bits() >> 32) as u32) & 0x7fff_ffff) as i32;
    let ix = (((x.to_bits() >> 32) as u32) & 0x7fff_ffff) as i32;
    let k = (iy - ix) >> 20;
    let z = if k > 60 {
        pio2 + 0.5 * PI_LO
    } else if x < 0.0 && k < -60 {
        0.0
    } else {
        coarse::atan((y / x).abs())
    };
    if x > 0.0 {
        z
    } else {
        pi - (z - PI_LO)
    }
}

/// The kernel's `acos x`, `-1 <= x <= 1`: `atan2(sqrt((1 - x) * (1 + x)), x)`.
pub fn acos_k(x: f64) -> f64 {
    atan2_k(((1.0 - x) * (1.0 + x)).sqrt(), x)
}

const TWO54: f64 = 1.801_439_850_948_198_4e16;
const IVLN2HI_BITS: u64 = 0x3ff7_1547_6520_0000;
const IVLN2LO_BITS: u64 = 0x3de7_05fc_2eef_a200;
const LG: [u64; 7] = [
    0x3FE5_5555_5555_5593,
    0x3FD9_9999_9997_FA04,
    0x3FD2_4924_9422_9359,
    0x3FCC_71C5_1D8E_78AF,
    0x3FC7_4664_96CB_03DE,
    0x3FC3_9A09_D078_C69F,
    0x3FC2_F112_DF3E_5244,
];

/// msun `k_log.h` `k_log1p(f)`.
fn k_log1p(f: f64) -> f64 {
    let lg = |i: usize| f64::from_bits(LG[i]);
    let s = f / (2.0 + f);
    let z = s * s;
    let w = z * z;
    let t1 = w * (lg(1) + w * (lg(3) + w * lg(5)));
    let t2 = z * (lg(0) + w * (lg(2) + w * (lg(4) + w * lg(6))));
    let r = t2 + t1;
    let hfsq = 0.5 * f * f;
    s * (hfsq + r)
}

fn set_high_word(x: f64, hi: u32) -> f64 {
    f64::from_bits(((hi as u64) << 32) | (x.to_bits() & 0xffff_ffff))
}

/// msun `e_log2.c` `__ieee754_log2`, line for line.
pub fn log2_k(x0: f64) -> f64 {
    let mut x = x0;
    let mut hx = (x.to_bits() >> 32) as u32 as i32;
    let lx = x.to_bits() as u32;
    let mut k: i32 = 0;
    if hx < 0x0010_0000 {
        if (((hx & 0x7fff_ffff) as u32) | lx) == 0 {
            return f64::NEG_INFINITY;
        }
        if hx < 0 {
            return f64::NAN;
        }
        k -= 54;
        x *= TWO54;
        hx = (x.to_bits() >> 32) as u32 as i32;
    }
    if hx >= 0x7ff0_0000 {
        return x + x;
    }
    if hx == 0x3ff0_0000 && lx == 0 {
        return 0.0;
    }
    k += (hx >> 20) - 1023;
    hx &= 0x000f_ffff;
    let i = (hx + 0x95f64) & 0x0010_0000;
    x = set_high_word(x, (hx | (i ^ 0x3ff0_0000)) as u32);
    k += i >> 20;
    let y = k as f64;
    let f = x - 1.0;
    let hfsq = 0.5 * f * f;
    let r = k_log1p(f);
    let hi = f64::from_bits((f - hfsq).to_bits() & 0xffff_ffff_0000_0000);
    let lo = (f - hi) - hfsq + r;
    let ivln2hi = f64::from_bits(IVLN2HI_BITS);
    let ivln2lo = f64::from_bits(IVLN2LO_BITS);
    let mut val_hi = hi * ivln2hi;
    let mut val_lo = (lo + hi) * ivln2lo + lo * ivln2hi;
    let w = y + val_hi;
    val_lo += (y - w) + val_hi;
    val_hi = w;
    val_lo + val_hi
}

/// The kernel's `(sin x, cos x)`: L1's `sincos`, after L1's `wrap` where `|x| >= 64`.
pub fn sincos_k(x: f64) -> (f64, f64) {
    if x.abs() < 64.0 {
        loop1::sincos(x)
    } else {
        loop1::sincos(loop1::wrap(x))
    }
}

impl Trig {
    pub fn sin_cos(self, x: f64) -> (f64, f64) {
        match self {
            Trig::Platform => (x.sin(), x.cos()),
            Trig::Kernel => {
                let (s, c) = sincos_k(x);
                note(Fun::Sin, x, s, || x.sin());
                note(Fun::Cos, x, c, || x.cos());
                (s, c)
            }
        }
    }
    pub fn sin(self, x: f64) -> f64 {
        self.sin_cos(x).0
    }
    pub fn cos(self, x: f64) -> f64 {
        self.sin_cos(x).1
    }
    pub fn atan(self, x: f64) -> f64 {
        match self {
            Trig::Platform => x.atan(),
            Trig::Kernel => {
                let v = coarse::atan(x);
                note(Fun::Atan, x, v, || x.atan());
                v
            }
        }
    }
    pub fn acos(self, x: f64) -> f64 {
        match self {
            Trig::Platform => x.acos(),
            Trig::Kernel => {
                let v = acos_k(x);
                note(Fun::Acos, x, v, || x.acos());
                v
            }
        }
    }
    pub fn exp(self, x: f64) -> f64 {
        match self {
            Trig::Platform => x.exp(),
            Trig::Kernel => {
                let v = atom4::exp_k(x);
                note(Fun::Exp, x, v, || x.exp());
                v
            }
        }
    }
    pub fn log2(self, x: f64) -> f64 {
        match self {
            Trig::Platform => x.log2(),
            Trig::Kernel => {
                let v = log2_k(x);
                note(Fun::Log2, x, v, || x.log2());
                v
            }
        }
    }
}

/// `ulp(v) = 2^(floor(log2 |v|) - 52)` for normal `v` (the amendments' definition); `2^-1074` below.
pub fn ulp(v: f64) -> f64 {
    let e = ((v.abs().to_bits() >> 52) & 0x7ff) as i32;
    if e == 0 {
        f64::from_bits(1)
    } else {
        // 2^(e - 1023 - 52)
        let p = e - 1075;
        if p >= -1022 {
            f64::from_bits(((p + 1023) as u64) << 52)
        } else {
            f64::from_bits(1u64 << (p + 1074))
        }
    }
}

/// Gate K2 over a listing. Returns `(green, worst sin/cos absolute difference on |x| <= 20, worst ulp ratio of the
/// others, count of sin/cos arguments with |x| > 20 (left to K2(b)), entries checked)`.
pub fn k2_check(list: &[(Fun, f64, f64, f64)]) -> (bool, f64, f64, usize, usize) {
    let mut worst_abs = 0.0f64;
    let mut worst_ulp = 0.0f64;
    let mut wide = 0usize;
    let mut green = true;
    for &(f, x, k, p) in list {
        match f {
            Fun::Sin | Fun::Cos => {
                if x.abs() > 20.0 {
                    wide += 1;
                    continue;
                }
                let d = (k - p).abs();
                if d > worst_abs {
                    worst_abs = d;
                }
                if !(d <= 4e-16) {
                    green = false;
                }
            }
            _ => {
                let r = (k - p).abs() / ulp(p);
                let r = if k == p { 0.0 } else { r };
                if r > worst_ulp || r.is_nan() {
                    worst_ulp = r;
                }
                if !(r <= 4.0) {
                    green = false;
                }
            }
        }
    }
    (green, worst_abs, worst_ulp, wide, list.len())
}

/// Plant P-K2: the first listed kernel cosine with value in `[0.5, 1)` moved by `8 ulp`.
pub fn k2_plant(list: &[(Fun, f64, f64, f64)]) -> Vec<(Fun, f64, f64, f64)> {
    let mut out = list.to_vec();
    if let Some(e) = out.iter_mut().find(|e| e.0 == Fun::Cos && e.2 >= 0.5 && e.2 < 1.0 && e.1.abs() <= 20.0) {
        e.2 = f64::from_bits(e.2.to_bits() + 8);
    }
    out
}

/// FNV-1a 64 over a record of 8-byte words, little-endian (the amendments' "Records and digests").
pub fn fnv_words(words: &[u64]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for w in words {
        for b in w.to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    h
}

/// FNV-1a 64 over raw bytes.
pub fn fnv_bytes(bytes: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

/// A record under construction.
#[derive(Default, Clone, Debug)]
pub struct Rec(pub Vec<u64>);

impl Rec {
    pub fn f(&mut self, v: f64) -> &mut Self {
        self.0.push(v.to_bits());
        self
    }
    pub fn i(&mut self, v: i64) -> &mut Self {
        self.0.push(v as u64);
        self
    }
    pub fn b(&mut self, v: bool) -> &mut Self {
        self.0.push(v as u64);
        self
    }
    pub fn opt(&mut self, v: Option<usize>) -> &mut Self {
        self.0.push(v.map(|x| x as i64).unwrap_or(-1) as u64);
        self
    }
    pub fn digest(&self) -> u64 {
        fnv_words(&self.0)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kernel_transcendentals_sit_by_the_platform() {
        // off the staked arguments
        for &x in &[0.1234, 0.7, 1.3, 2.9, 5.5, -3.3] {
            let (s, c) = sincos_k(x);
            assert!((s - x.sin()).abs() <= 4e-16 && (c - x.cos()).abs() <= 4e-16);
        }
        for &x in &[0.3, 0.9, 1.7, 1e-3, 123.0, 0.999999, 1.0 - 1e-15, 3e-300] {
            let v = log2_k(x);
            assert!(((v - x.log2()).abs() / ulp(x.log2())) <= 4.0, "log2 {x}: {v} vs {}", x.log2());
        }
        for &x in &[-0.97, -0.3, 0.0, 0.11, 0.6, 0.97, 1.0, -1.0] {
            let v = acos_k(x);
            assert!(((v - x.acos()).abs() / ulp(x.acos())) <= 4.0 || v == x.acos(), "acos {x}");
        }
        assert_eq!(log2_k(1.0), 0.0);
        assert_eq!(log2_k(0.25), -2.0);
    }
}

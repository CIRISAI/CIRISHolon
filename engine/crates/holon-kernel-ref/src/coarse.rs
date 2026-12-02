//! The coarse law (SPEC S5), twin of `engine/kernel/src/30_coarse.wat`, operation for operation.
//! No std maths except `sqrt` and `abs`; nothing here can fuse or reorder.

pub const INV_PI: f64 = f64::from_bits(0x3FD45F306DC9C883);

const ATANHI: [f64; 4] = [
    f64::from_bits(0x3FDDAC670561BB4F),
    f64::from_bits(0x3FE921FB54442D18),
    f64::from_bits(0x3FEF730BD281F69B),
    f64::from_bits(0x3FF921FB54442D18),
];
const ATANLO: [f64; 4] = [
    f64::from_bits(0x3C7A2B7F222F65E2),
    f64::from_bits(0x3C81A62633145C07),
    f64::from_bits(0x3C7007887AF0CBBD),
    f64::from_bits(0x3C91A62633145C07),
];
const AT: [f64; 11] = [
    f64::from_bits(0x3FD555555555550D),
    f64::from_bits(0xBFC999999998EBC4),
    f64::from_bits(0x3FC24924920083FF),
    f64::from_bits(0xBFBC71C6FE231671),
    f64::from_bits(0x3FB745CDC54C206E),
    f64::from_bits(0xBFB3B0F2AF749A6D),
    f64::from_bits(0x3FB10D66A0D03D51),
    f64::from_bits(0xBFADDE2D52DEFD9A),
    f64::from_bits(0x3FA97B4B24760DEB),
    f64::from_bits(0xBFA2B4442C6A6C2F),
    f64::from_bits(0x3F90AD3AE322DA11),
];

/// fdlibm `s_atan.c`. Branch tests on |x| against the exact thresholds
/// 2^66, 2^-29, 7/16, 11/16, 19/16, 39/16 (each equals the high-word test).
pub fn atan(x: f64) -> f64 {
    let ax = x.abs();
    let neg = x < 0.0;
    if ax >= 7.378697629483821e19 {
        // 2^66: atanhi[3] + atanlo[3]
        let z = ATANHI[3] + ATANLO[3];
        return if neg { -z } else { z };
    }
    let mut xx = x;
    let id: i32;
    if ax < 0.4375 {
        if ax < 1.862645149230957e-9 {
            // 2^-29
            return x;
        }
        id = -1;
    } else if ax < 1.1875 {
        if ax < 0.6875 {
            id = 0;
            xx = (2.0 * ax - 1.0) / (2.0 + ax);
        } else {
            id = 1;
            xx = (ax - 1.0) / (ax + 1.0);
        }
    } else if ax < 2.4375 {
        id = 2;
        xx = (ax - 1.5) / (1.0 + 1.5 * ax);
    } else {
        id = 3;
        xx = -1.0 / ax;
    }
    let z = xx * xx;
    let w = z * z;
    let s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
    let s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
    if id < 0 {
        return xx - xx * (s1 + s2);
    }
    let i = id as usize;
    let r = ATANHI[i] - ((xx * (s1 + s2) - ATANLO[i]) - xx);
    if neg {
        -r
    } else {
        r
    }
}

/// `x <= -a` gives 0, `x >= a` gives 1, else `0.5 + INV_PI * atan((b*x) / sqrt(a*a - x*x))`.
pub fn cdf(a: f64, b: f64, x: f64) -> f64 {
    if x <= -a {
        return 0.0;
    }
    if x >= a {
        return 1.0;
    }
    0.5 + INV_PI * atan((b * x) / (a * a - x * x).sqrt())
}

/// Mass in centred cells `j0..=j1` at frame `t`.
pub fn bin_mass(a: f64, b: f64, t: u64, j0: i32, j1: i32) -> f64 {
    let t = t as i64;
    let lo = j0 as i64;
    let hi = j1 as i64;
    if t == 0 {
        return if lo <= 0 && 0 <= hi { 1.0 } else { 0.0 };
    }
    if b == 0.0 {
        let m1 = if lo <= -t && -t <= hi { 0.5 } else { 0.0 };
        let m2 = if lo <= t && t <= hi { 0.5 } else { 0.0 };
        return m1 + m2;
    }
    let ft = t as f64;
    cdf(a, b, (j1 as f64 + 0.5) / ft) - cdf(a, b, (j0 as f64 - 0.5) / ft)
}

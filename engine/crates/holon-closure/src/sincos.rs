//! The shared sine and cosine (`engine/kernel/SPEC_D1.md` section 6, `SPEC_L1.md` section 1): the arithmetic of the
//! kernel's `$l1_sincos` (`b0_loop1.wat`), operation for operation, so that a scene which draws a sine or a cosine
//! draws the same bits natively, in the shipped wasm, and in the hand-written kernel, whatever the platform's libm does.
//!
//! Cody-Waite reduction (`n = nearest(x * INVPIO2)`, ties to even; `r = x - n * PIO2_1`; `w = n * PIO2_1T`;
//! `y0 = r - w`; `y1 = (r - y0) - w`), then the FreeBSD/musl kernels `ks` (sine on [-pi/4, pi/4]) and `kc` (cosine),
//! then the quadrant `n mod 4`. No fused multiply-add, no reassociation, no small-argument shortcut. Only `+ - *` and
//! `round_ties_even` are used, all of which are exact IEEE operations on every target. The constants are the
//! decimals of `SPEC_L1.md` section 7 (Rust parses a decimal literal to the nearest f64, as `str::parse` does).
//!
//! `holon_kernel_ref::loop1::sincos` delegates to this function, and a test there asserts that the decimals of its
//! `CONSTANTS` table and the literals below are bit-equal.
//!
//! Zero dependencies.

/// `1 / (pi / 2)`.
pub const INVPIO2: f64 = 6.36619772367581382433e-01;
/// The high part of `pi / 2` (33 bits).
pub const PIO2_1: f64 = 1.57079632673412561417e+00;
/// `pi / 2` minus `PIO2_1`.
pub const PIO2_1T: f64 = 6.07710050650619224932e-11;
/// The sine kernel's coefficients `S1 .. S6`.
pub const S: [f64; 6] = [
    -1.66666666666666324348e-01,
    8.33333333332248946124e-03,
    -1.98412698298579493134e-04,
    2.75573137070700676789e-06,
    -2.50507602534068634195e-08,
    1.58969099521155010221e-10,
];
/// The cosine kernel's coefficients `C1 .. C6`.
pub const C: [f64; 6] = [
    4.16666666666666019037e-02,
    -1.38888888888741095749e-03,
    2.48015872894767294178e-05,
    -2.75573143513906633035e-07,
    2.08757232129817482790e-09,
    -1.13596475577881948265e-11,
];

/// `(sin x, cos x)`. Panics where `!(|x| < 64)` (the kernel executes `unreachable`).
pub fn sincos(x: f64) -> (f64, f64) {
    if !(x.abs() < 64.0) {
        panic!("sincos: |x| >= 64 or NaN (the kernel executes unreachable)");
    }
    let n = (x * INVPIO2).round_ties_even();
    let r = x - n * PIO2_1;
    let w = n * PIO2_1T;
    let y0 = r - w;
    let y1 = (r - y0) - w;
    let z = y0 * y0;
    // ks
    let v = z * y0;
    let q = S[1] + z * (S[2] + z * (S[3] + z * (S[4] + z * S[5])));
    let ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * S[0]);
    // kc
    let ww = z * z;
    let q = z * (C[0] + z * (C[1] + z * C[2])) + (ww * ww) * (C[3] + z * (C[4] + z * C[5]));
    let hz = 0.5 * z;
    let w1 = 1.0 - hz;
    let kcv = w1 + (((1.0 - w1) - hz) + (z * q - y0 * y1));
    match (n as i64) & 3 {
        0 => (ks, kcv),
        1 => (kcv, -ks),
        2 => (-ks, -kcv),
        _ => (-kcv, ks),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_pinned_values_at_the_home_yaw() {
        // SPEC_D1 DD2: l1_sin(0.72), l1_cos(0.72)
        let (s, c) = sincos(0.72);
        assert_eq!(s.to_bits(), 0x3FE519ADE2333CBE);
        assert_eq!(c.to_bits(), 0x3FE80ECAE37360E5);
    }

    #[test]
    fn the_quadrants_and_the_signs() {
        let (s, c) = sincos(0.0);
        assert_eq!((s.to_bits(), c.to_bits()), (0, 1.0f64.to_bits()));
        for k in 0..64 {
            let x = k as f64 * 0.1;
            let (s, c) = sincos(x);
            assert!((s - x.sin()).abs() < 1e-15 && (c - x.cos()).abs() < 1e-15, "x = {}", x);
        }
    }

    #[test]
    #[should_panic]
    fn out_of_range_traps() {
        sincos(64.0);
    }
}

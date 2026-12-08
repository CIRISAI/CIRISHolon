//! SPEC_S1X section 1: the two modes' transcendentals, and the plant switch of the referee.
//!
//! `Mode::Platform` calls Rust's `sin`, `cos`, `atan2`, `acos`, `powi` exactly as the instrument does. `Mode::Kernel` calls L1's
//! `l1_sincos` (one call per distinct argument), L2's `l2_atan2` for `y >= +0` (written here from SPEC_L2 section 1's text, as the
//! fragment's `$sx_atan2p` is), `sx_acos` and the explicit `powi(5)` tree. The closed list of differences between the modes has, for
//! lane M, this one entry.
//!
//! Every sine or cosine argument is checked before the call (section 1): a failing argument marks the record refused (a thread-local
//! flag the record layer reads) in both modes; the kernel mode then returns `(0, 0)` and never traps.
use crate::coarse;
use crate::loop1;
use std::cell::Cell;

/// The referee's plants: set at build time, `S1X_PLANT=<name> cargo build ...`; each plant is one line at its site.
pub const PLANT: Option<&str> = option_env!("S1X_PLANT");
#[inline]
pub fn planted(p: &str) -> bool {
    matches!(PLANT, Some(x) if x == p)
}

thread_local! {
    static REFUSED: Cell<bool> = const { Cell::new(false) };
}
pub fn clear_refused() {
    REFUSED.with(|r| r.set(false));
}
pub fn take_refused() -> bool {
    REFUSED.with(|r| r.replace(false))
}
#[inline]
fn check_arg(x: f64) -> bool {
    let ok = x.abs() < 64.0;
    if !ok {
        REFUSED.with(|r| r.set(true));
    }
    ok
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Platform,
    Kernel,
}

/// `l1_sincos` (SPEC_L1 section 1) as `loop1::sincos`, with plant XP17's one line (L1's `C1` moved by `1e-12` relative).
pub fn l1_sincos(x: f64) -> (f64, f64) {
    if !planted("XP17") && !planted("XK-P5") {
        return loop1::sincos(x);
    }
    let c1 = loop1::constant("C1") * (1.0 + if planted("XK-P5") { 1e-8 } else { 1e-12 }); // XK-P5 (amendment 5): 1e-8
    let invpio2 = loop1::constant("INVPIO2");
    let (pio2_1, pio2_1t) = (loop1::constant("PIO2_1"), loop1::constant("PIO2_1T"));
    let s = ["S1", "S2", "S3", "S4", "S5", "S6"].map(loop1::constant);
    let c = [c1, loop1::constant("C2"), loop1::constant("C3"), loop1::constant("C4"), loop1::constant("C5"), loop1::constant("C6")];
    let n = (x * invpio2).round_ties_even();
    let r = x - n * pio2_1;
    let w = n * pio2_1t;
    let y0 = r - w;
    let y1 = (r - y0) - w;
    let z = y0 * y0;
    let v = z * y0;
    let q = s[1] + z * (s[2] + z * (s[3] + z * (s[4] + z * s[5])));
    let ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * s[0]);
    let ww = z * z;
    let q = z * (c[0] + z * (c[1] + z * c[2])) + (ww * ww) * (c[3] + z * (c[4] + z * c[5]));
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

pub const PI_B: u64 = 0x400921FB54442D18;
pub const PIO2_B: u64 = 0x3FF921FB54442D18;
pub const PI_LO: f64 = 1.2246467991473532e-16;

/// `l2_atan2(y, x)` (SPEC_L2 section 1): fdlibm `e_atan2.c`, `k = (iy - ix) >> 20` on the high words masked with `0x7fffffff`;
/// S0's `$atan` (`coarse::atan`). On `y >= +0` this is SPEC_L2's text exactly. Where `y = -0` (which `sx_atan2` hands in, "`-0`
/// included"), the sign rule is fdlibm's quadrant word, as L2's built fragment (`$b2_atan2`) has it: `-0` for `x >= +0`, `-PI` for
/// `x < 0` or `x = -0`.
pub fn l2_atan2(y: f64, x: f64) -> f64 {
    let pi = f64::from_bits(PI_B);
    let pio2 = f64::from_bits(PIO2_B);
    let hx = (x.to_bits() >> 32) as u32 as i32;
    let lx = x.to_bits() as u32;
    let hy = (y.to_bits() >> 32) as u32 as i32;
    let ly = y.to_bits() as u32;
    let ix = hx & 0x7fffffff;
    let iy = hy & 0x7fffffff;
    let mut m = ((hy >> 31) & 1) | ((hx >> 30) & 2);
    if (iy as u32 | ly) == 0 {
        return match m {
            0 | 1 => y,
            2 => pi,
            _ => -pi,
        };
    }
    if (ix as u32 | lx) == 0 {
        return if hy < 0 { -pio2 } else { pio2 };
    }
    let k = (iy - ix) >> 20;
    let z = if k > 60 {
        m &= 1;
        pio2 + 0.5 * PI_LO
    } else if hx < 0 && k < -60 {
        0.0
    } else {
        coarse::atan((y / x).abs())
    };
    match m {
        0 => z,
        1 => -z,
        2 => pi - (z - PI_LO),
        _ => (z - PI_LO) - pi,
    }
}

/// `sx_atan2(y, x)` on the whole plane: `l2_atan2(y, x)` where `y >= 0` is true (`-0` included), else `-l2_atan2(-y, x)`.
pub fn sx_atan2(y: f64, x: f64) -> f64 {
    if y >= 0.0 {
        l2_atan2(y, x)
    } else {
        -l2_atan2(-y, x)
    }
}

/// `sx_acos(x)` for `-1 <= x <= 1`: `l2_atan2(sqrt((1 - x) * (1 + x)), x)`.
pub fn sx_acos(x: f64) -> f64 {
    l2_atan2(((1.0 - x) * (1.0 + x)).sqrt(), x)
}

impl Mode {
    /// `(sin x, cos x)`.
    #[inline]
    pub fn sin_cos(self, x: f64) -> (f64, f64) {
        let ok = check_arg(x);
        match self {
            Mode::Platform => {
                if planted("XP15") {
                    return l1_sincos(if ok { x } else { 0.0 });
                }
                x.sin_cos()
            }
            Mode::Kernel => {
                if ok {
                    l1_sincos(x)
                } else {
                    (0.0, 0.0)
                }
            }
        }
    }
    #[inline]
    pub fn sin(self, x: f64) -> f64 {
        match self {
            Mode::Platform => {
                let ok = check_arg(x);
                if planted("XP15") {
                    return l1_sincos(if ok { x } else { 0.0 }).0;
                }
                x.sin()
            }
            Mode::Kernel => self.sin_cos(x).0,
        }
    }
    #[inline]
    pub fn cos(self, x: f64) -> f64 {
        match self {
            Mode::Platform => {
                check_arg(x);
                x.cos()
            }
            Mode::Kernel => self.sin_cos(x).1,
        }
    }
    /// `y.atan2(x)` where the instrument's `y` is a square root (`y >= +0`).
    #[inline]
    pub fn atan2p(self, y: f64, x: f64) -> f64 {
        match self {
            Mode::Platform => y.atan2(x),
            Mode::Kernel => l2_atan2(y, x),
        }
    }
    #[inline]
    pub fn atan2(self, y: f64, x: f64) -> f64 {
        match self {
            Mode::Platform => y.atan2(x),
            Mode::Kernel => sx_atan2(y, x),
        }
    }
    #[inline]
    pub fn acos(self, x: f64) -> f64 {
        match self {
            Mode::Platform => x.acos(),
            Mode::Kernel => sx_acos(x),
        }
    }
    /// `s.powi(5)`; the kernel's tree `s * ((s * s) * (s * s))`.
    #[inline]
    pub fn powi5(self, s: f64) -> f64 {
        match self {
            Mode::Platform => s.powi(5),
            Mode::Kernel => {
                let s2 = s * s;
                let s4 = s2 * s2;
                s * s4
            }
        }
    }
}

//! SPEC_S1X amendment 7, lane C (the correlator lane) for RIPPLES-1: the bound referee.
//!
//! Every function here is the amendment's text in Rust, generic over [`Tx`] (the four transcendentals), so that
//! `holon-kernel-ref` supplies the kernel mode (L1's sincos, L2's atan2, S4's exp, fdlibm's log as transcribed here)
//! and the platform mode. The crate keeps zero dependencies. No fused multiply-add: Rust neither contracts nor
//! reassociates, and every expression below is written in the amendment's operation order.

pub const TWO_PI: f64 = f64::from_bits(0x401921FB54442D18);
pub const PI: f64 = f64::from_bits(0x400921FB54442D18);
pub const S3H: f64 = f64::from_bits(0x3FEBB67AE8584CAA);

/// The plant switch of the lane's referee: `RIPPLES_PLANT=<name>` at build time; one line at each site.
pub const PLANT: Option<&str> = option_env!("RIPPLES_PLANT");
#[inline]
pub fn planted(p: &str) -> bool {
    matches!(PLANT, Some(x) if x == p)
}

/// The four transcendentals of the lane. `sincos` is called only on `|x| < 64` (the callers reduce or refuse first).
pub trait Tx {
    fn sincos(&self, x: f64) -> (f64, f64);
    fn atan2p(&self, y: f64, x: f64) -> f64;
    fn exp(&self, x: f64) -> f64;
    fn ln(&self, x: f64) -> f64;
}

pub type C = (f64, f64);
pub type M2 = [[C; 2]; 2];
pub type Q = [f64; 4];
pub const M2_ZERO: M2 = [[(0.0, 0.0); 2]; 2];

#[inline]
pub fn cadd(a: C, b: C) -> C {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
pub fn csub(a: C, b: C) -> C {
    (a.0 - b.0, a.1 - b.1)
}
#[inline]
pub fn cmul(a: C, b: C) -> C {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
pub fn cconj(a: C) -> C {
    (a.0, -a.1)
}
#[inline]
pub fn cnorm2(a: C) -> f64 {
    a.0 * a.0 + a.1 * a.1
}
/// `o_ij = ((0 + x_i0 y_0j) + x_i1 y_1j)`, lane M's `$sx_m2mul`.
pub fn m2mul(x: &M2, y: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let mut s = (0.0, 0.0);
            for k in 0..2 {
                s = cadd(s, cmul(x[i][k], y[k][j]));
            }
            o[i][j] = s;
        }
    }
    o
}
/// `I - X` entrywise: `(delta_ij - re, 0.0 - im)`.
pub fn i_minus(x: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let d = if i == j { 1.0 } else { 0.0 };
            o[i][j] = (d - x[i][j].0, 0.0 - x[i][j].1);
        }
    }
    o
}
pub fn diag(a: f64, b: f64) -> M2 {
    [[(a, 0.0), (0.0, 0.0)], [(0.0, 0.0), (b, 0.0)]]
}

/// The quaternion product, lane M's `$sx_mul` (walkx `quat::mul`) in its operation order.
pub fn qmul(a: Q, b: Q) -> Q {
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [a[0] * b[0] - dot, a[0] * v2[0] + b[0] * v1[0] + cr[0], a[0] * v2[1] + b[0] * v1[1] + cr[1], a[0] * v2[2] + b[0] * v1[2] + cr[2]]
}
pub fn qrot<T: Tx>(tx: &T, a: usize, th: f64) -> Q {
    let (s, c) = tx.sincos(th);
    let mut q = [c, 0.0, 0.0, 0.0];
    q[a + 1] = s;
    q
}
/// Lane M's `$sx_frame_k(o, k)`.
pub fn frame<T: Tx>(tx: &T, o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (qrot(tx, o[0], k[o[0]] / 2.0), qrot(tx, o[1], k[o[1]] / 2.0), qrot(tx, o[2], k[o[2]]));
    qmul(a, qmul(b, qmul(c, qmul(b, a))))
}
/// Lane M's `$sx_beat(p, k)`: `p = false` the frame, `p = true` beat P.
pub fn beat<T: Tx>(tx: &T, p: bool, k: [f64; 3]) -> Q {
    if !p {
        return frame(tx, [0, 1, 2], k);
    }
    qmul(frame(tx, [2, 0, 1], k), qmul(frame(tx, [1, 2, 0], k), frame(tx, [0, 1, 2], k)))
}
pub fn omega_of<T: Tx>(tx: &T, q: Q) -> f64 {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    tx.atan2p(vn, q[0])
}
/// `eig_plus(q)`, lane M's `$sx_eig` (never called at a cone).
pub fn eig_plus(q: Q) -> [C; 2] {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let (n1, n2, n3) = (q[1] / vn, q[2] / vn, q[3] / vn);
    if n3 >= 0.0 {
        let nrm = (2.0 * (1.0 + n3)).sqrt();
        [((1.0 + n3) / nrm, 0.0), (n1 / nrm, n2 / nrm)]
    } else {
        let nrm = (2.0 * (1.0 - n3)).sqrt();
        [(n1 / nrm, -n2 / nrm), ((1.0 - n3) / nrm, 0.0)]
    }
}
pub fn mat_of_q(q: Q) -> M2 {
    [[(q[0], -q[3]), (-q[2], -q[1])], [(q[2], -q[1]), (q[0], q[3])]]
}

// ------------------------------------------------------------------------------------------------ section 1

/// The bound tree: `S(a, 1) = a[0]`; `S(a, n) = S(a, h) + S(a + h, n - h)`, `h` the largest power of two below `n`.
pub fn tree(a: &[f64]) -> f64 {
    let n = a.len();
    assert!(n >= 1, "tree of no terms");
    if n == 1 {
        return a[0];
    }
    let h = 1usize << (usize::BITS - 1 - (n - 1).leading_zeros());
    tree(&a[..h]) + tree(&a[h..])
}
/// The cascade form the kernel runs (and the device per block): equal to [`tree`] for every `n`.
pub fn cascade(a: &[f64]) -> f64 {
    let mut st: Vec<f64> = Vec::with_capacity(64);
    for (i, &x) in a.iter().enumerate() {
        st.push(x);
        let mut c = i + 1;
        while c & 1 == 0 {
            let y = st.pop().unwrap();
            let z = st.pop().unwrap();
            st.push(z + y);
            c >>= 1;
        }
    }
    if planted("XC-P1") {
        // the final stack combined from the bottom up
        let mut acc = st[0];
        for &y in &st[1..] {
            acc = acc + y;
        }
        return acc;
    }
    while st.len() > 1 {
        let y = st.pop().unwrap();
        let z = st.pop().unwrap();
        st.push(z + y);
    }
    st[0]
}
/// Shewchuk's adaptive expansion sum (J. R. Shewchuk, 1997), rounded once: the exactly rounded sum.
pub fn exact_sum(a: &[f64]) -> f64 {
    let mut parts: Vec<f64> = Vec::new();
    for &x0 in a {
        let mut x = x0;
        let mut i = 0;
        for j in 0..parts.len() {
            let y = parts[j];
            let (hi, lo) = if x.abs() < y.abs() { (y, x) } else { (x, y) };
            let s = hi + lo;
            let e = lo - (s - hi);
            if e != 0.0 {
                parts[i] = e;
                i += 1;
            }
            x = s;
        }
        parts.truncate(i);
        parts.push(x);
    }
    // round the expansion once (Python's fsum tail rule)
    let mut n = parts.len();
    if n == 0 {
        return 0.0;
    }
    n -= 1;
    let mut hi = parts[n];
    let mut lo = 0.0;
    while n > 0 {
        let x = hi;
        n -= 1;
        let y = parts[n];
        hi = x + y;
        let yr = hi - x;
        lo = y - yr;
        if lo != 0.0 {
            break;
        }
    }
    if n > 0 && ((lo < 0.0 && parts[n - 1] < 0.0) || (lo > 0.0 && parts[n - 1] > 0.0)) {
        let y = lo * 2.0;
        let x = hi + y;
        let yr = x - hi;
        if y == yr {
            hi = x;
        }
    }
    hi
}

/// `(sin, cos)` of `2 pi n / N`, reduced in integers: `r = n mod N` (`rem_s`, plus `N` where negative),
/// `x = (TWO_PI * r) / N`, and the call on `x - TWO_PI` where `2 r > N`.
pub fn sc_int<T: Tx>(tx: &T, n: i64, nn: i64) -> (f64, f64) {
    let mut r = n % nn;
    if r < 0 {
        r += nn;
    }
    let x = (TWO_PI * r as f64) / nn as f64;
    if 2 * r > nn {
        tx.sincos(x - TWO_PI)
    } else {
        tx.sincos(x)
    }
}
/// The float reduction: `r = y - TWO_PI * nearest(y / TWO_PI)`, applied again to `r` while `|r| >= 64` (RIPPLES lanes ruling 3),
/// at most 32 passes in all; a non-finite `r` is left for the sine's domain check.
#[inline]
pub fn red(y: f64) -> f64 {
    let mut r = y - TWO_PI * (y / TWO_PI).round_ties_even();
    let mut n = 1;
    while !(r.abs() < 64.0) && n < 32 {
        r = r - TWO_PI * (r / TWO_PI).round_ties_even();
        n += 1;
    }
    r
}

/// fdlibm's `__ieee754_log` (Sun Microsystems, 1993; e_log.c 1.3 95/01/18), for `x` positive, finite and normal.
pub fn ln_fdlibm(x: f64) -> f64 {
    let ln2_hi = f64::from_bits(0x3FE62E42FEE00000);
    let ln2_lo = f64::from_bits(0x3DEA39EF35793C76);
    let mut lg1 = f64::from_bits(0x3FE5555555555593);
    if planted("XC-P3") {
        lg1 = lg1 * (1.0 + 1e-12);
    }
    let lg2 = f64::from_bits(0x3FD999999997FA04);
    let lg3 = f64::from_bits(0x3FD2492494229359);
    let lg4 = f64::from_bits(0x3FCC71C51D8E78AF);
    let lg5 = f64::from_bits(0x3FC7466496CB03DE);
    let lg6 = f64::from_bits(0x3FC39A09D078C69F);
    let lg7 = f64::from_bits(0x3FC2F112DF3E5244);
    let third = f64::from_bits(0x3FD5555555555555); // 0.33333333333333333
    let bits = x.to_bits();
    let mut hx = (bits >> 32) as u32 as i32;
    let lx = bits & 0xFFFF_FFFF;
    let mut k: i32 = (hx >> 20) - 1023;
    hx &= 0x000F_FFFF;
    let i = (hx + 0x95F64) & 0x10_0000;
    let xn = f64::from_bits((((hx | (i ^ 0x3FF0_0000)) as u32 as u64) << 32) | lx);
    k += i >> 20;
    let f = xn - 1.0;
    if (0x000F_FFFF & (2 + hx)) < 3 {
        if f == 0.0 {
            if k == 0 {
                return 0.0;
            }
            let dk = k as f64;
            return dk * ln2_hi + dk * ln2_lo;
        }
        let r = f * f * (0.5 - third * f);
        if k == 0 {
            return f - r;
        }
        let dk = k as f64;
        return dk * ln2_hi - ((r - dk * ln2_lo) - f);
    }
    let s = f / (2.0 + f);
    let dk = k as f64;
    let z = s * s;
    let mut ii = hx - 0x6147A;
    let w = z * z;
    let j = 0x6B851 - hx;
    let t1 = w * (lg2 + w * (lg4 + w * lg6));
    let t2 = z * (lg1 + w * (lg3 + w * (lg5 + w * lg7)));
    ii |= j;
    let r = t2 + t1;
    if ii > 0 {
        let hfsq = 0.5 * f * f;
        if k == 0 {
            f - (hfsq - s * (hfsq + r))
        } else {
            dk * ln2_hi - ((hfsq - (s * (hfsq + r) + dk * ln2_lo)) - f)
        }
    } else if k == 0 {
        f - s * (f - r)
    } else {
        dk * ln2_hi - ((s * (f - r) - dk * ln2_lo) - f)
    }
}
/// The lane's guard before `$sx_ln`: positive, finite, normal.
pub fn ln_ok(x: f64) -> bool {
    x.is_finite() && x >= f64::MIN_POSITIVE
}

/// `3^i` for `i` in `[-40, 40]`, correctly rounded (round to nearest, ties to even), from big integers.
pub fn pow3_table() -> [f64; 81] {
    let mut t = [0.0f64; 81];
    for i in -40i32..=40 {
        let k = i.unsigned_abs();
        let n: u128 = 3u128.pow(k);
        t[(i + 40) as usize] = if i >= 0 { n as f64 } else { recip_rounded(n) };
    }
    t
}
fn recip_rounded(n: u128) -> f64 {
    let nb = 128 - n.leading_zeros(); // bits of n
    let s = 55 + nb; // 2^s / n has 55 or 56 bits
    let num: u128 = 1u128 << s;
    let q = num / n;
    let rem = num % n;
    let qb = 128 - q.leading_zeros();
    let shift = qb - 53;
    let mut mant = q >> shift;
    let low = q & ((1u128 << shift) - 1);
    let half = 1u128 << (shift - 1);
    let sticky = rem != 0;
    if low > half || (low == half && (sticky || mant & 1 == 1)) {
        mant += 1;
    }
    (mant as f64) * 2f64.powi(shift as i32 - s as i32)
}

// ------------------------------------------------------------------------------------------------ section 2.1, 2.2

/// One band at a momentum `m` of the `L^3` torus.
#[derive(Clone, Copy, Debug)]
pub struct Band {
    /// `0` off the cones; `+1` a quasi-energy-0 cone; `-1` a pi cone.
    pub cone: i32,
    pub omega: f64,
    pub q: Q,
    pub pp: M2,
    pub pm: M2,
    pub h: M2,
}

pub fn momentum(l: i64, m: [i64; 3]) -> [f64; 3] {
    [0, 1, 2].map(|a| (TWO_PI * m[a] as f64) / l as f64)
}
/// The cone test in integers: every `m_a` in `{0, L/2}` (`L` even); the kind is the parity of the count of `L/2`'s.
pub fn cone_kind(l: i64, m: [i64; 3]) -> i32 {
    if l % 2 != 0 {
        return 0;
    }
    let mut half = 0;
    for a in 0..3 {
        if m[a] == l / 2 {
            half += 1;
        } else if m[a] != 0 {
            return 0;
        }
    }
    if half % 2 == 0 { 1 } else { -1 }
}

pub fn band<T: Tx>(tx: &T, l: i64, m: [i64; 3], p: bool, rule: i32) -> Band {
    let k = momentum(l, m);
    let q = beat(tx, p, k);
    let omega = omega_of(tx, q);
    let mut cone = cone_kind(l, m);
    if planted("XC-P2") {
        let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
        cone = if vn < 0.1 { if q[0] > 0.0 { 1 } else { -1 } } else { 0 };
    }
    if cone != 0 {
        let pp = if rule == 0 { diag(0.5, 0.5) } else { diag(1.0, 0.0) };
        let pm = i_minus(&pp);
        let h = if cone == 1 { diag(0.0, 0.0) } else { diag(-PI, -PI) };
        return Band { cone, omega, q, pp, pm, h };
    }
    let u = eig_plus(q);
    let p00 = cnorm2(u[0]);
    let p01 = cmul(u[0], cconj(u[1]));
    let p11 = cnorm2(u[1]);
    let pp: M2 = [[(p00, 0.0), p01], [cconj(p01), (p11, 0.0)]];
    let pm = i_minus(&pp);
    let mut h = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let d = if i == j { 1.0 } else { 0.0 };
            h[i][j] = (omega * ((2.0 * pp[i][j].0) - d), omega * ((2.0 * pp[i][j].1) - 0.0));
        }
    }
    Band { cone, omega, q, pp, pm, h }
}

/// A state's parameters: `p` (C0), `p0, p1, ell` (G0-P1), `t` (C2's temperature in the carrier's quasi-energy),
/// `mu` (G-FS), `r` (G-AN-SUM).
#[derive(Clone, Copy, Debug, Default)]
pub struct Par {
    pub p: f64,
    pub p0: f64,
    pub p1: f64,
    pub ell: i64,
    pub t: f64,
    pub mu: f64,
    pub r: f64,
}

pub fn fermi<T: Tx>(tx: &T, x: f64, t: f64) -> f64 {
    1.0 / (tx.exp(x / t) + 1.0)
}

/// `C(q)` for a state at momentum `m` (its band `b`).
pub fn corr<T: Tx>(tx: &T, l: i64, m: [i64; 3], b: &Band, state: u32, rule: i32, par: &Par) -> M2 {
    match state {
        0 => diag(par.p, par.p),
        1 => {
            let c = sc_int(tx, par.ell * m[0], l).1;
            let v = par.p0 + (par.p1 * c);
            diag(v, v)
        }
        5 => {
            let c1 = sc_int(tx, m[0], l).1;
            diag((1.0 + (par.r * c1)) / 2.0, (1.0 - (par.r * c1)) / 2.0)
        }
        6 => diag(1.5, 1.5),
        2 | 3 | 4 => {
            if b.cone != 0 && rule == 0 {
                return diag(0.5, 0.5);
            }
            match state {
                2 => b.pm,
                3 => {
                    let a = fermi(tx, -b.omega, par.t);
                    let bb = fermi(tx, b.omega, par.t);
                    let mut o = M2_ZERO;
                    for i in 0..2 {
                        for j in 0..2 {
                            o[i][j] = ((a * b.pm[i][j].0) + (bb * b.pp[i][j].0), (a * b.pm[i][j].1) + (bb * b.pp[i][j].1));
                        }
                    }
                    o
                }
                _ => {
                    if b.omega < par.mu {
                        let mut o = M2_ZERO;
                        for i in 0..2 {
                            for j in 0..2 {
                                o[i][j] = cadd(b.pm[i][j], b.pp[i][j]);
                            }
                        }
                        o
                    } else {
                        b.pm
                    }
                }
            }
        }
        _ => panic!("corr: unknown state {state}"),
    }
}

pub fn wrap(l: i64, m: [i64; 3], d: [i64; 3]) -> [i64; 3] {
    [0, 1, 2].map(|a| (m[a] + d[a]).rem_euclid(l))
}

/// The summand at momentum `m`, wave vector index `delta`: `(Tr X).re, (Tr X).im`.
pub fn term<T: Tx>(tx: &T, l: i64, m: [i64; 3], delta: [i64; 3], p: bool, state: u32, vertex: u32, rule: i32, par: &Par) -> C {
    let m2 = wrap(l, m, delta);
    let b1 = band(tx, l, m, p, rule);
    let b2 = band(tx, l, m2, p, rule);
    let c1 = corr(tx, l, m, &b1, state, rule, par);
    let c2 = corr(tx, l, m2, &b2, state, rule, par);
    let x = if vertex == 0 {
        m2mul(&c1, &i_minus(&c2))
    } else {
        let mut v = M2_ZERO;
        for i in 0..2 {
            for j in 0..2 {
                v[i][j] = ((b1.h[i][j].0 + b2.h[i][j].0) * 0.5, (b1.h[i][j].1 + b2.h[i][j].1) * 0.5);
            }
        }
        let m1 = m2mul(&v, &i_minus(&c2));
        let mm2 = m2mul(&m1, &v);
        m2mul(&c1, &mm2)
    };
    (x[0][0].0 + x[1][1].0, x[0][0].1 + x[1][1].1)
}
pub fn index_m(l: i64, i: i64) -> [i64; 3] {
    [i % l, (i / l) % l, i / (l * l)]
}
/// The real parts of the summands over an index range `[i0, i0 + n)` (a block), `skip0` replacing `i = 0` by `+0`.
pub fn terms<T: Tx>(tx: &T, l: i64, delta: [i64; 3], p: bool, state: u32, vertex: u32, rule: i32, par: &Par, i0: i64, n: i64, skip0: bool) -> Vec<f64> {
    (i0..i0 + n)
        .map(|i| if skip0 && i == 0 { 0.0 } else { term(tx, l, index_m(l, i), delta, p, state, vertex, rule, par).0 })
        .collect()
}
/// `P_O(k) = S / f64(L^3)`.
pub fn power<T: Tx>(tx: &T, l: i64, delta: [i64; 3], p: bool, state: u32, vertex: u32, rule: i32, par: &Par, skip0: bool) -> f64 {
    let t = terms(tx, l, delta, p, state, vertex, rule, par, 0, l * l * l, skip0);
    tree(&t) / (l * l * l) as f64
}
/// G-AN's lattice scalar `P_phi(k) = 1 / (2 w)`.
pub fn scalar<T: Tx>(tx: &T, l: i64, delta: [i64; 3], m2: f64) -> f64 {
    let s: Vec<f64> = (0..3).map(|a| sc_int(tx, delta[a], 2 * l).0).collect();
    let w = ((((4.0 * (s[0] * s[0])) + 4.0 * (s[1] * s[1])) + 4.0 * (s[2] * s[2])) + m2).sqrt();
    1.0 / (2.0 * w)
}

// ------------------------------------------------------------------------------------------------ section 2.3

/// C-3: `Var(R) = f64(L) * S`, `win` 0 sharp, 1 smooth; `pz[m] = P(k_m e_z)`.
pub fn slab<T: Tx>(tx: &T, l: i64, r: i64, win: u32, pz: &[f64]) -> f64 {
    let rr = r as f64;
    let t: Vec<f64> = (0..l)
        .map(|m| {
            let f = if win == 0 {
                if m == 0 {
                    rr * rr
                } else {
                    let s1 = sc_int(tx, m * r, 2 * l).0;
                    let s2 = sc_int(tx, m, 2 * l).0;
                    (s1 * s1) / (s2 * s2)
                }
            } else {
                let s = sc_int(tx, m, 2 * l).0;
                let qt2 = 4.0 * (s * s);
                (TWO_PI * (rr * rr)) * tx.exp(-(rr * rr) * qt2)
            };
            f * pz[m as usize]
        })
        .collect();
    l as f64 * tree(&t)
}

// ------------------------------------------------------------------------------------------------ section 2.4

/// Cyclic Jacobi on a complex hermitian `n x n` matrix, row-major `(re, im)` pairs. Returns the diagonal,
/// the sweeps and the applied rotations.
pub fn jacobi_herm(a: &mut [C], n: usize) -> (Vec<f64>, u32, u64) {
    let mut sweeps = 0u32;
    let mut rots = 0u64;
    let thr = f64::from_bits(((1023 - 106) as u64) << 52); // 2^-106
    loop {
        if n > 1 {
            let mut offs = Vec::with_capacity(n * (n - 1) / 2);
            for p in 0..n - 1 {
                for q in p + 1..n {
                    offs.push(cnorm2(a[p * n + q]));
                }
            }
            let off = tree(&offs);
            let dgs: Vec<f64> = (0..n).map(|i| a[i * n + i].0 * a[i * n + i].0).collect();
            let dg = tree(&dgs);
            if off <= thr * dg || sweeps >= 64 {
                break;
            }
        } else {
            break;
        }
        sweeps += 1;
        for p in 0..n - 1 {
            for q in p + 1..n {
                let aa = a[p * n + p].0;
                let bb = a[q * n + q].0;
                let c = a[p * n + q];
                let g = (c.0 * c.0 + c.1 * c.1).sqrt();
                if g == 0.0 {
                    continue;
                }
                rots += 1;
                let tau = (bb - aa) / (2.0 * g);
                let sgn = if tau >= 0.0 { 1.0 } else { -1.0 };
                let t = sgn / (tau.abs() + (1.0 + tau * tau).sqrt());
                let kc = 1.0 / (1.0 + t * t).sqrt();
                let ks = t * kc;
                let e = (c.0 / g, c.1 / g);
                let ebar = if planted("XC-P4") { (ks * e.0, ks * e.1) } else { (ks * e.0, -(ks * e.1)) };
                let eks = (ks * e.0, ks * e.1);
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let x = a[k * n + p];
                    let y = a[k * n + q];
                    let t2 = cmul(y, ebar);
                    let kp = (kc * x.0 - t2.0, kc * x.1 - t2.1);
                    let u = cmul(x, eks);
                    let kq = (u.0 + kc * y.0, u.1 + kc * y.1);
                    a[k * n + p] = kp;
                    a[k * n + q] = kq;
                    a[p * n + k] = cconj(kp);
                    a[q * n + k] = cconj(kq);
                }
                a[p * n + p] = (aa - t * g, 0.0);
                a[q * n + q] = (bb + t * g, 0.0);
                a[p * n + q] = (0.0, 0.0);
                a[q * n + p] = (0.0, 0.0);
            }
        }
    }
    ((0..n).map(|i| a[i * n + i].0).collect(), sweeps, rots)
}

/// The entropy and capacity terms of one eigenvalue (`0` where `nu < 2^-1022` or `nu == 1` after the clamp).
pub fn nu_terms<T: Tx>(tx: &T, nu0: f64) -> (f64, f64) {
    let nu = if nu0 < 0.0 { 0.0 } else if nu0 > 1.0 { 1.0 } else { nu0 };
    if nu < f64::MIN_POSITIVE || nu == 1.0 {
        return (0.0, 0.0);
    }
    let l1 = tx.ln(nu);
    let l0 = tx.ln(1.0 - nu);
    let ent = -(nu * l1 + (1.0 - nu) * l0);
    let cap = (nu * (1.0 - nu)) * ((l0 - l1) * (l0 - l1));
    (ent, cap)
}

pub fn others(axis: usize) -> (usize, usize) {
    match axis {
        0 => (1, 2),
        1 => (0, 2),
        _ => (0, 1),
    }
}

/// The chain's Hermitian matrix (C-4 steps 1 to 3).
pub fn chain_matrix<T: Tx>(tx: &T, l: i64, r: i64, axis: usize, p: bool, state: u32, rule: i32, par: &Par, mb: i64, mc: i64, drop: i64) -> (Vec<C>, usize) {
    let (b, c) = others(axis);
    let cs: Vec<M2> = (0..l)
        .map(|ma| {
            let mut m = [0i64; 3];
            m[axis] = ma;
            m[b] = mb;
            m[c] = mc;
            let bd = band(tx, l, m, p, rule);
            corr(tx, l, m, &bd, state, rule, par)
        })
        .collect();
    let mut tt: Vec<M2> = Vec::with_capacity(r as usize);
    for dl in 0..r {
        let ph: Vec<C> = (0..l).map(|ma| { let (s, co) = sc_int(tx, ma * dl, l); (co, s) }).collect();
        let mut tm = M2_ZERO;
        for i in 0..2 {
            for j in 0..2 {
                let prods: Vec<C> = (0..l as usize).map(|ma| cmul(cs[ma][i][j], ph[ma])).collect();
                let re: Vec<f64> = prods.iter().map(|z| z.0).collect();
                let im: Vec<f64> = prods.iter().map(|z| z.1).collect();
                tm[i][j] = (tree(&re) / l as f64, tree(&im) / l as f64);
            }
        }
        tt.push(tm);
    }
    let layers: Vec<i64> = (0..r).filter(|&z| z != drop).collect();
    let n = 2 * layers.len();
    let mut a = vec![(0.0, 0.0); n * n];
    for (zi, &z) in layers.iter().enumerate() {
        for (zj, &z2) in layers.iter().enumerate() {
            for s in 0..2 {
                for s2 in 0..2 {
                    let v = if z >= z2 {
                        tt[(z - z2) as usize][s][s2]
                    } else {
                        let w = tt[(z2 - z) as usize][s2][s];
                        (w.0, -w.1)
                    };
                    a[(2 * zi + s) * n + (2 * zj + s2)] = v;
                }
            }
        }
    }
    (a, n)
}
/// C-4 for one transverse momentum: `(entropy, capacity, sweeps, rotations)`.
pub fn chain<T: Tx>(tx: &T, l: i64, r: i64, axis: usize, p: bool, state: u32, rule: i32, par: &Par, mb: i64, mc: i64, drop: i64) -> (f64, f64, u32, u64) {
    let (mut a, n) = chain_matrix(tx, l, r, axis, p, state, rule, par, mb, mc, drop);
    let (ev, sw, rot) = jacobi_herm(&mut a, n);
    let (mut e, mut c) = (Vec::with_capacity(n), Vec::with_capacity(n));
    for &nu in &ev {
        let (x, y) = nu_terms(tx, nu);
        e.push(x);
        c.push(y);
    }
    (tree(&e), tree(&c), sw, rot)
}

// ------------------------------------------------------------------------------------------------ section 2.5, 2.7

pub const W_SHARP: u32 = 0;
pub const W_GAUSS: u32 = 1;
pub const W_POISSON: u32 = 2;
pub const W_ROOT: u32 = 3;
pub const W_TOPHAT: u32 = 4;
/// G-ISO-P's planted W-GAUSS on the `l1` norm.
pub const W_GAUSS_L1: u32 = 5;

/// An isotropic window's `|W(x)|^2`.
pub fn w2_iso<T: Tx>(tx: &T, win: u32, x: f64, xth: f64) -> f64 {
    match win {
        W_GAUSS | W_GAUSS_L1 => tx.exp(-(x * x)),
        W_POISSON => tx.exp(-x),
        W_ROOT => tx.exp(-(x.sqrt())),
        W_TOPHAT => {
            if x < xth { 1.0 } else { 0.0 }
        }
        _ => panic!("w2_iso: window {win}"),
    }
}
/// `sinc^2(y)`, the sine reduced in floats; `1` at `y == 0`.
pub fn sinc2<T: Tx>(tx: &T, y: f64) -> f64 {
    if y == 0.0 {
        return 1.0;
    }
    let s = tx.sincos(red(y)).0;
    let v = s / y;
    v * v
}
/// The continuum cube `prod_a sinc^2(x n_a / 2)`.
pub fn sharp_cont<T: Tx>(tx: &T, x: f64, n: [f64; 3]) -> f64 {
    let f: Vec<f64> = (0..3).map(|a| sinc2(tx, (x * n[a]) / 2.0)).collect();
    (f[0] * f[1]) * f[2]
}
/// The midpoint direction `d = i n_phi + k` of the octant rule `n_mu x n_phi`.
pub fn direction<T: Tx>(tx: &T, nmu: i64, nphi: i64, d: i64) -> [f64; 3] {
    let (i, k) = (d / nphi, d % nphi);
    let mu = (i as f64 + 0.5) / nmu as f64;
    let phi = ((PI / 2.0) * (k as f64 + 0.5)) / nphi as f64;
    let st = (1.0 - mu * mu).sqrt();
    let (sp, cp) = tx.sincos(phi);
    [st * cp, st * sp, mu]
}

/// R6's carriers.
pub const CAR_WALK: u32 = 0;
pub const CAR_CONE: u32 = 1;
pub const CAR_DISP: u32 = 2;
pub const CAR_MASS: u32 = 3;

/// `b = 3^j`, by repeated multiplication by `3.0`.
pub fn pow3i(j: u32) -> f64 {
    let mut b = 1.0;
    for _ in 0..j {
        b = b * 3.0;
    }
    b
}
/// One alias term of R6: `(w, w X_j)`. `d` is the integer direction (its zeros), `dh` the host's `d / |d|`.
pub fn alias<T: Tx>(tx: &T, j: u32, kappa: f64, d: [i64; 3], dh: [f64; 3], win: u32, carrier: u32, m: [i64; 3], m2: f64) -> (f64, Q) {
    let b = pow3i(j);
    let bi = 3i64.pow(j);
    let lift = |qa: f64, ma: i64| -> f64 { if ma <= (bi - 1) / 2 { qa + (TWO_PI * ma as f64) / b } else { qa + (TWO_PI * (ma - bi) as f64) / b } };
    let one_d = carrier != CAR_WALK;
    let (w, qv) = if one_d {
        let qq = lift(kappa / b, m[0]);
        let w = if win == W_SHARP {
            let s = tx.sincos(kappa / 2.0).0;
            let sd = tx.sincos(qq / 2.0).0;
            let bs = b * sd;
            (s * s) / (bs * bs)
        } else {
            let s = tx.sincos(qq / 2.0).0;
            let x = b * (4.0 * (s * s)).sqrt();
            w2_iso(tx, win, x, 0.0)
        };
        (w, [qq, 0.0, 0.0])
    } else {
        let qa: Vec<f64> = (0..3).map(|a| lift((kappa * dh[a]) / b, m[a])).collect();
        let w = if win == W_SHARP {
            let f: Vec<f64> = (0..3)
                .map(|a| {
                    if d[a] == 0 {
                        if m[a] == 0 { 1.0 } else { 0.0 }
                    } else {
                        let s = tx.sincos((kappa * dh[a]) / 2.0).0;
                        let sd = tx.sincos(qa[a] / 2.0).0;
                        let bs = b * sd;
                        (s * s) / (bs * bs)
                    }
                })
                .collect();
            (f[0] * f[1]) * f[2]
        } else {
            let s: Vec<f64> = (0..3).map(|a| tx.sincos(qa[a] / 2.0).0).collect();
            let q2 = (4.0 * (s[0] * s[0]) + 4.0 * (s[1] * s[1])) + 4.0 * (s[2] * s[2]);
            w2_iso(tx, win, b * q2.sqrt(), 0.0)
        };
        (w, [qa[0], qa[1], qa[2]])
    };
    let x = if one_d {
        let q = qv[0];
        let ang = match carrier {
            CAR_CONE => q,
            CAR_DISP => q * (1.0 - (q * q) / 18.0),
            _ => {
                let sg = if q >= 0.0 { 1.0 } else { -1.0 };
                sg * (q * q + m2).sqrt()
            }
        };
        let (s, c) = tx.sincos(ang);
        let mut y = [c, 0.0, 0.0, s];
        for _ in 0..j {
            y = qmul(qmul(y, y), y);
        }
        y
    } else {
        let mut y = beat(tx, true, qv);
        for _ in 1..j {
            y = qmul(qmul(y, y), y);
        }
        y
    };
    (w, [w * x[0], w * x[1], w * x[2], w * x[3]])
}
pub fn price_of(w: f64, s: [f64; 4]) -> f64 {
    let v: Vec<f64> = s.iter().map(|x| x / w).collect();
    1.0 - (((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2]) + v[3] * v[3]).sqrt()
}
/// The whole price `eps_j` (trees over the alias index).
pub fn price<T: Tx>(tx: &T, j: u32, kappa: f64, d: [i64; 3], dh: [f64; 3], win: u32, carrier: u32, m2: f64) -> f64 {
    let bi = 3i64.pow(j);
    let n = if carrier == CAR_WALK { bi * bi * bi } else { bi };
    let mut ws = Vec::with_capacity(n as usize);
    let mut xs: [Vec<f64>; 4] = Default::default();
    for idx in 0..n {
        let m = [idx % bi, (idx / bi) % bi, idx / (bi * bi)];
        let (w, x) = alias(tx, j, kappa, d, dh, win, carrier, m, m2);
        ws.push(w);
        for c in 0..4 {
            xs[c].push(x[c]);
        }
    }
    price_of(tree(&ws), [tree(&xs[0]), tree(&xs[1]), tree(&xs[2]), tree(&xs[3])])
}

/// G-C6's W-SHARP factor `F_(j,a) = |B|^2 / b`, `B` the tree over `z < b` of `e^(-i 2 pi m z / L)`.
pub fn sharp_factor<T: Tx>(tx: &T, l: i64, ma: i64, j: u32) -> f64 {
    let bi = 3i64.pow(j);
    let (mut re, mut im) = (Vec::with_capacity(bi as usize), Vec::with_capacity(bi as usize));
    for z in 0..bi {
        let (s, c) = sc_int(tx, -ma * z, l);
        re.push(c);
        im.push(s);
    }
    let (br, bim) = (tree(&re), tree(&im));
    ((br * br) + (bim * bim)) / bi as f64
}
pub fn lad_sharp<T: Tx>(tx: &T, l: i64, m: [i64; 3], j: u32, sig2: f64) -> f64 {
    let f: Vec<f64> = (0..3).map(|a| sharp_factor(tx, l, m[a], j)).collect();
    sig2 * ((f[0] * f[1]) * f[2])
}

/// The radix-3 transform of one line (`(re, im)` pairs), length `3^n`, forward sign `e^(-2 pi i k z / N)`.
pub fn fft3_line<T: Tx>(tx: &T, a: &mut [C], inv: bool) {
    let nn = a.len();
    let n = {
        let mut k = 0;
        let mut x = 1;
        while x < nn {
            x *= 3;
            k += 1;
        }
        assert_eq!(x, nn, "fft3_line: length not a power of 3");
        k
    };
    if inv {
        for z in a.iter_mut() {
            *z = cconj(*z);
        }
    }
    // base-3 digit reversal
    let mut b = vec![(0.0, 0.0); nn];
    for i in 0..nn {
        let (mut x, mut rv) = (i, 0);
        for _ in 0..n {
            rv = rv * 3 + x % 3;
            x /= 3;
        }
        b[rv] = a[i];
    }
    a.copy_from_slice(&b);
    let (mut c1, mut c2) = ((-0.5, -S3H), (-0.5, S3H));
    if planted("XC-P5") {
        std::mem::swap(&mut c1, &mut c2);
    }
    let mut h = 1usize;
    for _s in 0..n {
        let n3 = (3 * h) as i64;
        let mut g = 0;
        while g < nn {
            for j in 0..h {
                let (s1, co1) = sc_int(tx, -(j as i64), n3);
                let (s2, co2) = sc_int(tx, -2 * j as i64, n3);
                let (w1, w2) = ((co1, s1), (co2, s2));
                let u0 = a[g + j];
                let u1 = cmul(w1, a[g + j + h]);
                let u2 = cmul(w2, a[g + j + 2 * h]);
                a[g + j] = cadd(u0, cadd(u1, u2));
                a[g + j + h] = cadd(u0, cadd(cmul(c1, u1), cmul(c2, u2)));
                a[g + j + 2 * h] = cadd(u0, cadd(cmul(c2, u1), cmul(c1, u2)));
            }
            g += 3 * h;
        }
        h *= 3;
    }
    if inv {
        for z in a.iter_mut() {
            *z = cconj(*z);
        }
    }
}
/// The three-dimensional transform of a cube of side `3^n` (index `x + N (y + N z)`), every line along axis 0,
/// then 1, then 2; the inverse scaled by `INV = 1 / N^3`.
pub fn fft3_cube<T: Tx>(tx: &T, a: &mut [C], side: usize, inv: bool) {
    let mut line = vec![(0.0, 0.0); side];
    for axis in 0..3 {
        let stride = side.pow(axis as u32);
        for o in 0..side * side {
            let base = match axis {
                0 => o * side,
                1 => (o % side) + (o / side) * side * side,
                _ => o,
            };
            for t in 0..side {
                line[t] = a[base + t * stride];
            }
            fft3_line(tx, &mut line, inv);
            for t in 0..side {
                a[base + t * stride] = line[t];
            }
        }
    }
    if inv {
        let s = 1.0 / (side * side * side) as f64;
        for z in a.iter_mut() {
            *z = (z.0 * s, z.1 * s);
        }
    }
}

/// G-C6-NEST's witness count on one axis: tier `j` against tier `j - 1`, offsets `o_i = o` (and `o_3 = o3`).
pub fn nest(l: i64, j: u32, o: i64, o3: i64) -> u64 {
    let off = |t: u32| if t == 3 { o3 } else { o };
    let lab = |t: u32, x: i64| {
        let b = 3i64.pow(t);
        (x - off(t)).div_euclid(b).rem_euclid(l / b)
    };
    (0..l).filter(|&x| lab(j, x) != lab(j - 1, x).div_euclid(3)).count() as u64
}
/// `c_(ij,a)` on one axis: the mean over the tier-`j` averaging blocks (offset `o`) in one tier-`i` period of
/// `sum_label n^2 / b_j^2`, the field's tier-`i` intervals at offset `oi`. Integer counts, one division.
pub fn cfrac(i: u32, j: u32, o: i64, oi: i64) -> f64 {
    let (bi, bj) = (3i64.pow(i), 3i64.pow(j));
    let nblk = bi / bj;
    let mut tot: i64 = 0;
    for blk in 0..nblk {
        let start = o + blk * bj;
        let mut counts = std::collections::BTreeMap::new();
        for x in start..start + bj {
            *counts.entry((x - oi).div_euclid(bi)).or_insert(0i64) += 1;
        }
        tot += counts.values().map(|c| c * c).sum::<i64>();
    }
    tot as f64 / (bj * bj * nblk) as f64
}
pub fn bvar(i: u32, j: u32, o: i64, oi: [i64; 3]) -> f64 {
    let c: Vec<f64> = (0..3).map(|a| cfrac(i, j, o, oi[a])).collect();
    (c[0] * c[1]) * c[2]
}

// ------------------------------------------------------------------------------------------------ section 2.6

/// One block of W-SHARP's directions at `t = ln x`: the tree of the block's terms.
pub fn profile_block<T: Tx>(tx: &T, t: f64, nmu: i64, nphi: i64, d0: i64, nb: i64) -> f64 {
    let x = tx.exp(t);
    let end = (d0 + nb).min(nmu * nphi);
    let v: Vec<f64> = (d0..end).map(|d| sharp_cont(tx, x, direction(tx, nmu, nphi, d))).collect();
    tree(&v)
}
/// One quadrature point's term `c_i g_i e^(i n omega t_i)`. `prof` is W-SHARP's profile (the host's bits).
pub fn mel_point<T: Tx>(tx: &T, win: u32, omega: f64, n: i64, s: f64, i0: i64, dd: i64, i: i64, npts: i64, prof: f64, xth: f64) -> C {
    let t = (i + i0) as f64 / dd as f64;
    let p = if win == W_SHARP { prof } else { w2_iso(tx, win, tx.exp(t), xth) };
    let g = tx.exp((3.0 - s) * t) * p;
    let c = if i == 0 || i == npts - 1 { 0.5 } else { 1.0 };
    let w = c * g;
    let ph = (n as f64 * omega) * t;
    let (sp, cp) = tx.sincos(red(ph));
    (w * cp, w * sp)
}
/// The long ladder's `G(x)` at `t = ln x` along direction `nv`, tiers `[ilo, ihi]`.
pub fn ladder_point<T: Tx>(tx: &T, pow3: &[f64; 81], ln3: f64, win: u32, nv: [f64; 3], t: f64, s: f64, ilo: i64, ihi: i64, xth: f64) -> f64 {
    let x = tx.exp(t);
    let v: Vec<f64> = (ilo..=ihi)
        .map(|i| {
            let y = pow3[(i + 40) as usize] * x;
            let lny = (i as f64 * ln3) + t;
            let pw = tx.exp((3.0 - s) * lny);
            let w2 = match win {
                W_SHARP => sharp_cont(tx, y, nv),
                W_GAUSS_L1 => {
                    let y1 = y * ((nv[0].abs() + nv[1].abs()) + nv[2].abs());
                    tx.exp(-(y1 * y1))
                }
                _ => w2_iso(tx, win, y, xth),
            };
            pw * w2
        })
        .collect();
    tree(&v)
}

//! The referee for the L1 tier of the hand-written kernel (`engine/kernel/SPEC_L1.md`, sections 1 to 3 and 5):
//! the single frame's one-loop integrand at a point, its integral over one base box, and the header the
//! kernel keeps. Every operation is written in the order the SPEC states: no `mul_add`, no `f64::max`
//! (a NaN must reach `err`), every product formed first and then one sum, every product with a structural
//! zero formed too (except `cos(a c) 1`, which is written entry by entry). The exponential is atom4's
//! `exp_k`, the constants are parsed from the decimals of SPEC section 7.

use crate::atom4::exp_k;
use std::sync::OnceLock;

/// The constants of SPEC_L1 section 7: the name (as in the table fragment, `$L1_<NAME>`) and the decimal.
/// The constant is the f64 nearest the decimal, `str::parse::<f64>`.
pub const CONSTANTS: &[(&str, &str)] = &[
    ("INVPIO2", "6.36619772367581382433e-01"),
    ("PIO2_1", "1.57079632673412561417e+00"),
    ("PIO2_1T", "6.07710050650619224932e-11"),
    ("S1", "-1.66666666666666324348e-01"),
    ("S2", "8.33333333332248946124e-03"),
    ("S3", "-1.98412698298579493134e-04"),
    ("S4", "2.75573137070700676789e-06"),
    ("S5", "-2.50507602534068634195e-08"),
    ("S6", "1.58969099521155010221e-10"),
    ("C1", "4.16666666666666019037e-02"),
    ("C2", "-1.38888888888741095749e-03"),
    ("C3", "2.48015872894767294178e-05"),
    ("C4", "-2.75573143513906633035e-07"),
    ("C5", "2.08757232129817482790e-09"),
    ("C6", "-1.13596475577881948265e-11"),
    ("PI", "3.141592653589793"),
    ("TWO_PI", "6.283185307179586"),
    ("INV_TWO_PI", "0.15915494309189535"),
    ("GX0", "-0.8611363115940526"),
    ("GX1", "-0.3399810435848563"),
    ("GX2", "0.3399810435848563"),
    ("GX3", "0.8611363115940526"),
    ("GW0", "0.3478548451374538"),
    ("GW1", "0.6521451548625461"),
    ("GW2", "0.6521451548625461"),
    ("GW3", "0.3478548451374538"),
];

/// The f64 nearest the decimal of the named constant.
pub fn constant(name: &str) -> f64 {
    let d = CONSTANTS.iter().find(|(n, _)| *n == name).expect("unknown L1 constant").1;
    d.parse::<f64>().expect("a decimal")
}

struct K {
    invpio2: f64,
    pio2_1: f64,
    pio2_1t: f64,
    s: [f64; 6],
    c: [f64; 6],
    pi: f64,
    two_pi: f64,
    inv_two_pi: f64,
    gx: [f64; 4],
    gw: [f64; 4],
}

fn kc() -> &'static K {
    static T: OnceLock<K> = OnceLock::new();
    T.get_or_init(|| K {
        invpio2: constant("INVPIO2"),
        pio2_1: constant("PIO2_1"),
        pio2_1t: constant("PIO2_1T"),
        s: [constant("S1"), constant("S2"), constant("S3"), constant("S4"), constant("S5"), constant("S6")],
        c: [constant("C1"), constant("C2"), constant("C3"), constant("C4"), constant("C5"), constant("C6")],
        pi: constant("PI"),
        two_pi: constant("TWO_PI"),
        inv_two_pi: constant("INV_TWO_PI"),
        gx: [constant("GX0"), constant("GX1"), constant("GX2"), constant("GX3")],
        gw: [constant("GW0"), constant("GW1"), constant("GW2"), constant("GW3")],
    })
}

/// `l1_sincos`: `(sin x, cos x)`, SPEC section 1. Panics where `!(|x| < 64)` (the kernel executes `unreachable`).
/// Delegates to `holon_closure::sincos::sincos` (SPEC_D1 section 6), the one body the ladder's scene 1 also calls.
pub fn sincos(x: f64) -> (f64, f64) {
    holon_closure::sincos::sincos(x)
}

/// `wrap(x) = x - TWO_PI * floor((x + PI) * INV_TWO_PI)`.
pub fn wrap(x: f64) -> f64 {
    let k = kc();
    x - k.two_pi * ((x + k.pi) * k.inv_two_pi).floor()
}

// ------------------------------------------------------------------ complex numbers and 2 x 2 matrices (SPEC section 1)

/// A complex number; public only so that `Loop1::photon` can return `ew`.
#[derive(Clone, Copy, Debug)]
pub struct C {
    pub re: f64,
    pub im: f64,
}

const CZ: C = C { re: 0.0, im: 0.0 };

fn cadd(a: C, b: C) -> C {
    C { re: a.re + b.re, im: a.im + b.im }
}
fn csub(a: C, b: C) -> C {
    C { re: a.re - b.re, im: a.im - b.im }
}
/// `(a, b) (c, d) = (a c - b d, a d + b c)`, each product formed first.
fn cmul(a: C, b: C) -> C {
    let ac = a.re * b.re;
    let bd = a.im * b.im;
    let ad = a.re * b.im;
    let bc = a.im * b.re;
    C { re: ac - bd, im: ad + bc }
}
/// `1 / (c, d)`: `n = c c + d d`; `(c / n, (-d) / n)`.
fn crecip(a: C) -> C {
    let n = a.re * a.re + a.im * a.im;
    C { re: a.re / n, im: (-a.im) / n }
}
/// `x (c, d) = (x c, x d)`, real `x`.
fn cscale(x: f64, a: C) -> C {
    C { re: x * a.re, im: x * a.im }
}
fn cneg(a: C) -> C {
    C { re: -a.re, im: -a.im }
}

type M = [[C; 2]; 2];

const MZ: M = [[CZ, CZ], [CZ, CZ]];
const ID: M = [[C { re: 1.0, im: 0.0 }, CZ], [CZ, C { re: 1.0, im: 0.0 }]];

fn madd(a: M, b: M) -> M {
    let mut r = MZ;
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = cadd(a[i][j], b[i][j]);
        }
    }
    r
}
fn msub(a: M, b: M) -> M {
    let mut r = MZ;
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = csub(a[i][j], b[i][j]);
        }
    }
    r
}
/// `(A B)_ij = A_i0 B_0j + A_i1 B_1j`, each complex product formed first, then the one complex sum.
fn mmul(a: M, b: M) -> M {
    let mut r = MZ;
    for i in 0..2 {
        for j in 0..2 {
            let p0 = cmul(a[i][0], b[0][j]);
            let p1 = cmul(a[i][1], b[1][j]);
            r[i][j] = cadd(p0, p1);
        }
    }
    r
}
/// `c A`, complex `c`, entry by entry.
fn mscale_c(c: C, a: M) -> M {
    let mut r = MZ;
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = cmul(c, a[i][j]);
        }
    }
    r
}
/// `x A`, real `x`, entry by entry.
fn mscale_r(x: f64, a: M) -> M {
    let mut r = MZ;
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = cscale(x, a[i][j]);
        }
    }
    r
}

/// `sigma_0 = [[0, 1], [1, 0]]`, `sigma_1 = [[0, -i], [i, 0]]`, `sigma_2 = [[1, 0], [0, -1]]`.
fn sigma(ax: usize) -> M {
    let one = C { re: 1.0, im: 0.0 };
    match ax {
        0 => [[CZ, one], [one, CZ]],
        1 => [[CZ, C { re: 0.0, im: -1.0 }], [C { re: 0.0, im: 1.0 }, CZ]],
        _ => [[one, CZ], [CZ, C { re: -1.0, im: 0.0 }]],
    }
}

const AX: [usize; 5] = [0, 1, 2, 1, 0];
const AL: [f64; 5] = [0.5, 0.5, 1.0, 0.5, 0.5];

/// `X(t, c) = cos(al_t c) 1 - i sin(al_t c) sigma_ax_t`, one `l1_sincos(al_t * c)`.
fn xmat(t: usize, c: f64) -> M {
    let (s, co) = sincos(AL[t] * c);
    let cos1: M = [[C { re: co, im: 0.0 }, CZ], [CZ, C { re: co, im: 0.0 }]];
    let isg = mscale_c(C { re: 0.0, im: s }, sigma(AX[t]));
    msub(cos1, isg)
}

/// `X'(t, c) = (0, -al_t) (sigma_ax_t X(t, c))`.
fn xprime(t: usize, c: f64) -> M {
    let x = xmat(t, c);
    mscale_c(C { re: 0.0, im: -AL[t] }, mmul(sigma(AX[t]), x))
}

/// Prefixes `P_0 = 1`, `P_{t+1} = P_t x_t`, and suffixes `S_5 = 1`, `S_t = x_t S_{t+1}`.
fn prefix_suffix(x: &[M; 5]) -> ([M; 6], [M; 6]) {
    let mut pp = [ID; 6];
    for t in 0..5 {
        pp[t + 1] = mmul(pp[t], x[t]);
    }
    let mut sp = [ID; 6];
    for t in (0..5).rev() {
        sp[t] = mmul(x[t], sp[t + 1]);
    }
    (pp, sp)
}

/// The part that depends on `p` alone (kept from `set`, with the bits the point would form again).
#[derive(Clone)]
struct PData {
    pp: [M; 6],
    sp: [M; 6],
    phi_in: M,
}

impl PData {
    fn new(p: [f64; 3]) -> PData {
        let mut xp = [ID; 5];
        for t in 0..5 {
            xp[t] = xmat(t, p[AX[t]]);
        }
        let (pp, sp) = prefix_suffix(&xp);
        let phi_in = mscale_c(C { re: 0.0, im: -1.0 }, sp[0]);
        PData { pp, sp, phi_in }
    }
}

/// `max` with a NaN propagating (`f64.max`), not Rust's `f64::max`.
fn fmax(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if a > b {
        a
    } else if b > a {
        b
    } else if a.is_sign_negative() {
        b
    } else {
        a
    }
}

/// `f64.min` with a NaN propagating.
fn fmin(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if a < b {
        a
    } else if b < a {
        b
    } else if a.is_sign_negative() {
        a
    } else {
        b
    }
}

/// The L1 tier: the header of SPEC_L1 section 4 (the `OUT` is `out`), and the operations of section 5.
#[derive(Clone)]
pub struct Loop1 {
    pub z: f64,
    pub p: [f64; 3],
    pub images: i32,
    pub mode: i32,
    pub t0: f64,
    pub t1: f64,
    pub tol: f64,
    pub nslab: i32,
    pub mind: i32,
    pub maxd: i32,
    pub refusals: i32,
    /// Of the last `base`.
    pub boxes: i64,
    /// Of the last `base`.
    pub capped: i64,
    /// `OUT`: the last `base`'s total (zero after a refused id). `point` returns its values, it does not store them.
    pub out: [f64; 8],
    /// On by default (`SPEC_L1_AMEND1.md`): the photon's `1 - q` is taken as `prod_a cos^2(l_a / 2)`, the same
    /// function without the cancellation of `1 - q` near `(pi, pi, pi)`. `false` is `SPEC_L1.md`'s original
    /// step 4, kept for reproducing LORENTZ-1Q's first setting; with it off, the bits are not the kernel's.
    pub phase_product: bool,
    pd: PData,
}

#[derive(Clone, Copy)]
struct Node {
    x: [f64; 3],
    h: [f64; 3],
    val: [f64; 8],
    d: i32,
}

impl Default for Loop1 {
    fn default() -> Self {
        Loop1::new()
    }
}

impl Loop1 {
    /// `l1_init`: the header zeroed; `z = 1.0`, `images = 1`, `nslab = 1`, `mind = 1`, `maxd = 1`, `t1 = 1.0`, `tol = 1.0`.
    pub fn new() -> Loop1 {
        Loop1 {
            z: 1.0,
            p: [0.0; 3],
            images: 1,
            mode: 0,
            t0: 0.0,
            t1: 1.0,
            tol: 1.0,
            nslab: 1,
            mind: 1,
            maxd: 1,
            refusals: 0,
            boxes: 0,
            capped: 0,
            out: [0.0; 8],
            phase_product: true,
            pd: PData::new([0.0; 3]),
        }
    }

    /// `l1_set`: stores and returns 1 where `0 < z <= 1`, `|p_a| < 8`, `images` 1 or 4, `mode` 0 to 3 (each test
    /// written so that a NaN fails it); where not, nothing changes, `refusals` gains 1 and it returns 0.
    pub fn set(&mut self, z: f64, p0: f64, p1: f64, p2: f64, images: i32, mode: i32) -> i32 {
        let ok = z > 0.0
            && z <= 1.0
            && p0.abs() < 8.0
            && p1.abs() < 8.0
            && p2.abs() < 8.0
            && (images == 1 || images == 4)
            && (0..=3).contains(&mode);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        self.z = z;
        self.p = [p0, p1, p2];
        self.images = images;
        self.mode = mode;
        self.pd = PData::new(self.p);
        1
    }

    /// `l1_grid`: stores and returns 1 where `t0 < t1`, `t0 >= -34.0`, `t1 <= 1.0`, `tol > 0`, `nslab >= 1`,
    /// `mind >= 1`, `maxd <= 32`, `mind <= maxd` (NaN fails); where not, nothing changes, `refusals` gains 1, returns 0.
    pub fn grid(&mut self, t0: f64, t1: f64, nslab: i32, tol: f64, mind: i32, maxd: i32) -> i32 {
        let ok = t0 < t1 && t0 >= -34.0 && t1 <= 1.0 && tol > 0.0 && nslab >= 1 && mind >= 1 && maxd <= 32 && mind <= maxd;
        if !ok {
            self.refusals += 1;
            return 0;
        }
        self.t0 = t0;
        self.t1 = t1;
        self.tol = tol;
        self.nslab = nslab;
        self.mind = mind;
        self.maxd = maxd;
        1
    }

    /// `l1_refusals`.
    pub fn refusals(&self) -> i32 {
        self.refusals
    }

    /// `l1_sincos` (the free function [`sincos`]).
    pub fn sincos(&self, x: f64) -> (f64, f64) {
        sincos(x)
    }

    /// Step 3's `v_0` formed from `Up` at the stored `p`: `-0.5 (Up_01.im + Up_10.im)` (the gate LG3's `B_0`).
    pub fn v0_up(&self) -> f64 {
        let up = self.pd.sp[0];
        (-0.5) * (up[0][1].im + up[1][0].im)
    }

    /// Step 3's `v_j` formed from `Up` at the stored `p` (the campaign's `B_j`).
    pub fn v_up(&self, j: usize) -> f64 {
        let up = self.pd.sp[0];
        match j {
            0 => (-0.5) * (up[0][1].im + up[1][0].im),
            1 => 0.5 * (up[1][0].re - up[0][1].re),
            _ => 0.5 * (up[1][1].im - up[0][0].im),
        }
    }

    /// `l1_point`: SPEC section 2 at `l`, the images included; the eight values of `OUT`.
    pub fn point(&self, l: [f64; 3]) -> [f64; 8] {
        let tp = kc().two_pi;
        let w = [wrap(l[0]), wrap(l[1]), wrap(l[2])];
        if self.mode >= 2 || self.images == 1 {
            return self.f_one(w);
        }
        let shifts = [
            w,
            [w[0] + tp, w[1], w[2]],
            [w[0], w[1] + tp, w[2]],
            [w[0] + tp, w[1] + tp, w[2]],
        ];
        let mut acc = self.f_one(shifts[0]);
        for s in &shifts[1..] {
            let f = self.f_one(*s);
            for n in 0..8 {
                acc[n] = acc[n] + f[n];
            }
        }
        for n in 0..8 {
            acc[n] = 0.25 * acc[n];
        }
        acc
    }

    fn f_one(&self, l: [f64; 3]) -> [f64; 8] {
        match self.mode {
            0 | 1 => self.f_sig(l),
            _ => self.f_test(l),
        }
    }

    /// Modes 2 and 3.
    fn f_test(&self, l: [f64; 3]) -> [f64; 8] {
        let m = self.p[0];
        let g0 = sincos(l[0]).0;
        let g1 = sincos(l[1]).0;
        let g2 = sincos(l[2]).0;
        let d = (((g0 * g0) + (g1 * g1)) + (g2 * g2)) + (m * m);
        let v = if self.mode == 2 { 1.0 / d } else { 1.0 / (d * d.sqrt()) };
        [v, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    }

    /// Modes 0 and 1 at one (wrapped, possibly shifted) `l`: steps 1 to 7.
    /// `SPEC_L1.md` section 2 step 4 alone (as amended): `(q, ew)` at the `l` step 4 receives, that is the `l`
    /// given here with no wrap and no image shift. `point` calls this same code through `f_sig`.
    pub fn photon(&self, l: [f64; 3]) -> (f64, C) {
        let mut sa = [0.0f64; 3];
        let mut omq = 1.0f64;
        for a in 0..3 {
            let (h, c) = sincos(0.5 * l[a]);
            sa[a] = h * h;
            omq = omq * (c * c);
        }
        let q = ((((sa[0] + sa[1]) + sa[2]) - (((sa[0] * sa[1]) + (sa[0] * sa[2])) + (sa[1] * sa[2]))) + ((sa[0] * sa[1]) * sa[2]));
        let q = fmin(q, 1.0);
        let ew = if self.phase_product {
            C { re: 2.0 * omq - 1.0, im: 2.0 * (q * omq).sqrt() }
        } else {
            C { re: 1.0 - 2.0 * q, im: 2.0 * (q * (1.0 - q)).sqrt() }
        };
        (q, ew)
    }

    fn f_sig(&self, l: [f64; 3]) -> [f64; 8] {
        let p = self.p;
        let pd = &self.pd;
        // 1, 2: xk, prefixes and suffixes of k = p - l
        let mut xk = [ID; 5];
        for t in 0..5 {
            let a = AX[t];
            xk[t] = xmat(t, p[a] - l[a]);
        }
        let (pk, sk) = prefix_suffix(&xk);
        let uk = sk[0];
        // 3: band of Uk
        let s = 0.5 * (uk[0][0].re + uk[1][1].re);
        let v0 = (-0.5) * (uk[0][1].im + uk[1][0].im);
        let v1 = 0.5 * (uk[1][0].re - uk[0][1].re);
        let v2 = 0.5 * (uk[1][1].im - uk[0][0].im);
        let vn = (((v0 * v0) + (v1 * v1)) + (v2 * v2)).sqrt();
        let n = if vn > 1e-14 { [v0 / vn, v1 / vn, v2 / vn] } else { [0.0, 0.0, 1.0] };
        let ns = madd(madd(mscale_r(n[0], sigma(0)), mscale_r(n[1], sigma(1))), mscale_r(n[2], sigma(2)));
        let pu = mscale_r(0.5, madd(ID, ns));
        let pl = mscale_r(0.5, msub(ID, ns));
        let r = ((s * s) + (vn * vn)).sqrt();
        let lu = C { re: s / r, im: -(vn / r) };
        let ll = C { re: s / r, im: vn / r };
        // 4: the photon (one copy: `photon`)
        let (q, ew) = self.photon(l);
        let sh = q.sqrt();
        let pref = 0.25 / sh;
        // 5: the vertices
        let phi_out = mscale_c(C { re: 0.0, im: -1.0 }, uk);
        let mut so = [MZ; 3];
        let mut si = [MZ; 3];
        for a in 0..3 {
            for t in 0..5 {
                if AX[t] == a {
                    let ka = p[a] - l[a];
                    let xo = xprime(t, ka + 0.5 * l[a]);
                    let term_o = mmul(mmul(pd.pp[t], xo), sk[t + 1]);
                    so[a] = msub(so[a], term_o);
                    let xi = xprime(t, p[a] - 0.5 * l[a]);
                    let term_i = mmul(mmul(pk[t], xi), pd.sp[t + 1]);
                    si[a] = msub(si[a], term_i);
                }
            }
        }
        // 6: loop(z)
        let lp = |z: f64| -> M {
            let an = C { re: z * ew.re, im: z * ew.im };
            let bn = C { re: z * ew.re, im: z * (-ew.im) };
            let cu = cscale(pref, crecip(csub(an, lu)));
            let cl = cneg(cscale(pref, crecip(csub(ll, bn))));
            let mm = madd(mscale_c(cu, pu), mscale_c(cl, pl));
            let mut acc = msub(MZ, mmul(mmul(phi_out, mm), pd.phi_in));
            for a in 0..3 {
                acc = madd(acc, mmul(mmul(so[a], mm), si[a]));
            }
            acc
        };
        if self.mode == 1 {
            let d = msub(lp(self.z), lp(1.0));
            let a = cadd(d[0][0], d[1][1]);
            return [0.5 * a.re, 0.5 * a.im, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
        }
        // 7: contact
        let mut xc = [ID; 5];
        let mut xq = [ID; 5];
        for &t in &[0usize, 1, 3, 4] {
            xc[t] = xprime(t, p[AX[t]] + 0.5 * l[AX[t]]);
        }
        for &t in &[1usize, 2, 3] {
            xq[t] = xmat(t, p[AX[t]] + l[AX[t]]);
        }
        let first = mmul(mmul(pd.pp[0], xc[0]), mmul(mmul(xq[1], xq[2]), xq[3]));
        let first = mmul(first, mmul(xc[4], pd.sp[5]));
        let second = mmul(mmul(mmul(pd.pp[1], xc[1]), xq[2]), mmul(xc[3], pd.sp[4]));
        let up = pd.sp[0];
        let tt = madd(madd(mscale_r(-0.5, up), first), second);
        let contact = mscale_r(pref, tt);
        let sm = madd(lp(self.z), contact);
        let c0 = cscale(0.5, cadd(sm[0][0], sm[1][1]));
        let c1 = cscale(0.5, cadd(sm[1][0], sm[0][1]));
        let c2 = cscale(
            0.5,
            cadd(cmul(C { re: 0.0, im: -1.0 }, sm[1][0]), cmul(C { re: 0.0, im: 1.0 }, sm[0][1])),
        );
        let c3 = cscale(0.5, csub(sm[0][0], sm[1][1]));
        [c0.re, c0.im, c1.re, c1.im, c2.re, c2.im, c3.re, c3.im]
    }

    /// The integrand `g` of one box at `(t, u, v)` for the box's cube centre `c`, `axis` and `sign`.
    fn g_at(&self, c: [f64; 3], axis: usize, sign: f64, t: f64, u: f64, v: f64) -> [f64; 8] {
        let s = exp_k(t);
        let a1 = (axis + 1) % 3;
        let a2 = (axis + 2) % 3;
        let mut l = [0.0f64; 3];
        l[axis] = c[axis] + sign * s;
        l[a1] = c[a1] + s * u;
        l[a2] = c[a2] + s * v;
        let o = self.point(l);
        let jac = (s * s) * s;
        let mut g = [0.0f64; 8];
        for n in 0..8 {
            g[n] = o[n] * jac;
        }
        g
    }

    /// The 4 x 4 x 4 Gauss rule of SPEC section 3 on the box of centre `x`, half-widths `h`.
    fn rule(&self, c: [f64; 3], axis: usize, sign: f64, x: [f64; 3], h: [f64; 3]) -> [f64; 8] {
        let k = kc();
        let mut r = [0.0f64; 8];
        for i in 0..4 {
            for j in 0..4 {
                for kk in 0..4 {
                    let w = (((((k.gw[i] * k.gw[j]) * k.gw[kk]) * h[0]) * h[1]) * h[2]);
                    let g = self.g_at(c, axis, sign, x[0] + h[0] * k.gx[i], x[1] + h[1] * k.gx[j], x[2] + h[2] * k.gx[kk]);
                    for n in 0..8 {
                        r[n] = r[n] + w * g[n];
                    }
                }
            }
        }
        r
    }

    /// `l1_base`: the integral of one base box (SPEC section 3). `total` goes to `out`, `boxes` and `capped` to the
    /// header, and the tuple is `(total, boxes, capped)`; `boxes` is the value `l1_base` returns. An `id` outside
    /// `[0, 192 nslab)` adds 1 to `refusals`, zeroes `out`, and gives `([0; 8], -1, capped of the last base)`.
    pub fn base(&mut self, id: i32) -> ([f64; 8], i64, i64) {
        let nslab = self.nslab as i64;
        if id < 0 || (id as i64) >= 192 * nslab {
            self.refusals += 1;
            self.out = [0.0; 8];
            return ([0.0; 8], -1, self.capped);
        }
        let k = kc();
        let id = id as i64;
        let ks = id % nslab;
        let rest = id / nslab;
        let qd = rest % 4;
        let rest = rest / 4;
        let f = rest % 6;
        let ci = rest / 6;
        let mut c = [0.0f64; 3];
        for a in 0..3 {
            if (ci >> a) & 1 == 1 {
                c[a] = k.pi;
            }
        }
        let axis = (f / 2) as usize;
        let sign = if f % 2 == 1 { 1.0 } else { -1.0 };
        let u_lo = if qd & 1 == 1 { 0.0 } else { -1.0 };
        let v_lo = if qd & 2 == 2 { 0.0 } else { -1.0 };
        let dt = (self.t1 - self.t0) / (self.nslab as f64);
        let t_lo = self.t0 + dt * (ks as f64);
        let x0 = [(t_lo + 0.5 * dt), u_lo + 0.5, v_lo + 0.5];
        let h0 = [0.5 * dt, 0.5, 0.5];
        let val0 = self.rule(c, axis, sign, x0, h0);
        let mut stack = vec![Node { x: x0, h: h0, val: val0, d: 0 }];
        let mut total = [0.0f64; 8];
        let mut boxes: i64 = 0;
        let mut capped: i64 = 0;
        while let Some(nd) = stack.pop() {
            let hh = [0.5 * nd.h[0], 0.5 * nd.h[1], 0.5 * nd.h[2]];
            let mut kids: Vec<Node> = Vec::with_capacity(8);
            for ex in [-1.0f64, 1.0] {
                for ey in [-1.0f64, 1.0] {
                    for ez in [-1.0f64, 1.0] {
                        let cc = [nd.x[0] + ex * hh[0], nd.x[1] + ey * hh[1], nd.x[2] + ez * hh[2]];
                        let val = self.rule(c, axis, sign, cc, hh);
                        kids.push(Node { x: cc, h: hh, val, d: nd.d + 1 });
                    }
                }
            }
            let mut sum = [0.0f64; 8];
            for kid in &kids {
                for n in 0..8 {
                    sum[n] = sum[n] + kid.val[n];
                }
            }
            boxes += 8;
            let mut err = 0.0f64;
            for n in 0..8 {
                err = fmax(err, (sum[n] - nd.val[n]).abs());
            }
            let mut share = 1.0f64;
            for _ in 0..nd.d {
                share = share * 0.125;
            }
            let thr = self.tol * share;
            let within = err <= thr;
            let accepted = (within && nd.d + 1 >= self.mind) || nd.d + 1 >= self.maxd;
            if accepted {
                if err > thr {
                    capped += 1;
                }
                for n in 0..8 {
                    total[n] = total[n] + sum[n];
                }
            } else {
                for kid in kids {
                    stack.push(kid);
                }
            }
        }
        self.out = total;
        self.boxes = boxes;
        self.capped = capped;
        (total, boxes, capped)
    }
}

#[cfg(test)]
mod sincos_tests {
    use super::*;
    use holon_closure::sincos as shared;

    /// SPEC_D1 section 6, open choice 3: the decimals parsed here and the literals of the shared routine are bit-equal,
    /// and the delegating function returns the shared routine's bits.
    #[test]
    fn the_two_decimal_sets_are_bit_equal() {
        assert_eq!(constant("INVPIO2").to_bits(), shared::INVPIO2.to_bits());
        assert_eq!(constant("PIO2_1").to_bits(), shared::PIO2_1.to_bits());
        assert_eq!(constant("PIO2_1T").to_bits(), shared::PIO2_1T.to_bits());
        for (i, n) in ["S1", "S2", "S3", "S4", "S5", "S6"].iter().enumerate() {
            assert_eq!(constant(n).to_bits(), shared::S[i].to_bits(), "{}", n);
        }
        for (i, n) in ["C1", "C2", "C3", "C4", "C5", "C6"].iter().enumerate() {
            assert_eq!(constant(n).to_bits(), shared::C[i].to_bits(), "{}", n);
        }
        for k in 0..2000 {
            let x = k as f64 * 0.0031 - 3.0;
            let (a, b) = sincos(x);
            let (c, d) = shared::sincos(x);
            assert_eq!((a.to_bits(), b.to_bits()), (c.to_bits(), d.to_bits()));
        }
    }
}

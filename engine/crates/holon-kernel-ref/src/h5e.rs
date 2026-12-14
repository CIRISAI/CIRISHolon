//! The bit referee of the HAND-5 electron tier (`engine/kernel/SPEC_HAND5_ELECTRON.md`): sections 2 to 4 in the contract's
//! order, with the kernel's transcendentals (`Trig::Kernel`: L1's `sincos`, L2's `asin` and `atan2`) or the platform's
//! (`Trig::Platform`, the instrument written a second time). No `mul_add`. The point set and the fold are lane L2's
//! (`beat2::Beat2`), on `P`.

use crate::beat2::{asin_k, atan2_k, Beat2, Trig};
use crate::hand5::M4;
use crate::loop1;
use holon_unify::lorentz::{C, M2};

pub const PW9A: u32 = 0x01;
pub const PW9B: u32 = 0x02;
pub const QFROZEN: u32 = 0x04;
pub const SWAPB: u32 = 0x08;
pub const NOE: u32 = 0x10;
pub const LEFTE0: u32 = 0x20;
pub const MIRORD: u32 = 0x40;
pub const NOEPAIR: u32 = 0x80;
/// P-M0 (`SPEC_HAND8_MASS.md` section 4): every `sincos (tw * x)` of the F3 and F5 mass functions takes `(tw * x) * (1 + 1e-6)`.
pub const PM0: u32 = 0x100;
pub const PLANT_MASK: u32 = 0x1ff;

const ZC: C = C { re: 0.0, im: 0.0 };
const L2_PI: f64 = std::f64::consts::PI;

/// `(c, s)`: the matrix `c 1 + s (-i tau_x)`.
pub type Pair = (C, C);

fn padd(a: Pair, b: Pair) -> Pair {
    (a.0 + b.0, a.1 + b.1)
}
fn pscale(a: Pair, r: f64) -> Pair {
    (a.0 * C::new(r, 0.0), a.1 * C::new(r, 0.0))
}

/// `S(e, X, Y, e') = e bdiag(X, Y) e'` (section 1).
pub fn sandwich(e: Pair, x: &M2, y: &M2, f: Pair) -> M4 {
    let (c, s) = e;
    let (cp, sp) = f;
    let al = c * cp;
    let be = -(s * sp);
    let ga = C::new(0.0, -1.0) * (c * sp);
    let de = C::new(0.0, -1.0) * (s * cp);
    let b00 = x.sc(al).add(y.sc(be));
    let b01 = x.sc(ga).add(y.sc(de));
    let b10 = x.sc(de).add(y.sc(ga));
    let b11 = x.sc(be).add(y.sc(al));
    let mut r = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r.m[i][j] = b00.m[i][j];
            r.m[i][2 + j] = b01.m[i][j];
            r.m[2 + i][j] = b10.m[i][j];
            r.m[2 + i][2 + j] = b11.m[i][j];
        }
    }
    r
}

/// `trQ(A, B) = sum_ij A_ij B_ji` from `(+0, +0)`, `i` outer.
pub fn trq(a: &M4, b: &M4) -> C {
    let mut s = ZC;
    for i in 0..4 {
        for j in 0..4 {
            s = s + a.m[i][j] * b.m[j][i];
        }
    }
    s
}

fn kron(t: &[[C; 2]; 2], s: &M2) -> M4 {
    let mut r = M4::ZERO;
    for b in 0..2 {
        for bp in 0..2 {
            for i in 0..2 {
                for j in 0..2 {
                    r.m[2 * b + i][2 * bp + j] = t[b][bp] * s.m[i][j];
                }
            }
        }
    }
    r
}

fn vs_of(m: &M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0].re + m.m[1][1].re);
    let v0 = (-0.5) * (m.m[0][1].im + m.m[1][0].im);
    let v1 = 0.5 * (m.m[1][0].re - m.m[0][1].re);
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

fn cabs(c: C) -> f64 {
    ((c.re * c.re) + (c.im * c.im)).sqrt()
}
fn fmax(a: f64, b: f64) -> f64 {
    if a > b { a } else { b }
}

fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    let sc = 1.0 / (12.0 * h);
    C::new(((fm2.re - fp2.re) + ((fp1.re - fm1.re) * 8.0)) * sc, ((fm2.im - fp2.im) + ((fp1.im - fm1.im) * 8.0)) * sc)
}

/// One vertex set (section 2, `chains`, and 3.1 / 3.2).
#[derive(Clone)]
pub struct VSet {
    /// thing and mirror prefix products (16 each), suffix products (16 each)
    pt: Vec<M2>,
    st: Vec<M2>,
    pm: Vec<M2>,
    sm: Vec<M2>,
    /// per run 1..3 and axis: the summed `-T`; per run 1..3: `W` at the run's start
    vt: [[M2; 3]; 4],
    vm: [[M2; 3]; 4],
    wt: [M2; 4],
    wm: [M2; 4],
}

/// The electron tier's referee.
pub struct H5e {
    pub trig: Trig,
    pub lam: f64,
    pub plants: u32,
    /// `P` in matrix order: (axis, alpha)
    list: Vec<(usize, f64)>,
    /// `ML[u]`: the `P` entry the mirror's entry `u` is the adjoint of
    ml: [usize; 15],
    pub refusals: i32,
    /// the mass form (`SPEC_HAND8_MASS.md`): 0 F0 (HAND-5's), 3 F3 (`K_b`), 5 F5 (`Gamma`)
    pub form: i32,
}

/// The point's outputs (section 4).
#[derive(Clone, Copy, Debug)]
pub struct PointE {
    pub v: [f64; 8],
    pub hz: f64,
    pub hp: f64,
    pub sa: f64,
    pub sb: [f64; 3],
}

impl H5e {
    pub fn new(trig: Trig) -> H5e {
        let list: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
        let mut h = H5e { trig, lam: 0.0, plants: 0, list, ml: [0; 15], refusals: 0, form: 0 };
        h.set_ml();
        h
    }

    fn set_ml(&mut self) {
        let ord: [usize; 15] = if self.plants & MIRORD != 0 {
            [9, 8, 7, 6, 5, 14, 13, 12, 11, 10, 4, 3, 2, 1, 0]
        } else {
            [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
        };
        self.ml = ord;
    }

    /// `h5e_set`.
    pub fn set(&mut self, lam: f64, plants: i32) -> i32 {
        if !(lam >= 0.0 && lam <= 4.0) || (plants as u32 & !PLANT_MASK) != 0 {
            self.refusals += 1;
            return 0;
        }
        self.lam = lam;
        self.plants = plants as u32;
        self.set_ml();
        1
    }

    /// `h5e_form`: `0`, `3` or `5`; any other value is refused.
    pub fn set_form(&mut self, f: i32) -> i32 {
        if f != 0 && f != 3 && f != 5 {
            self.refusals += 1;
            return 0;
        }
        self.form = f;
        1
    }

    fn has(&self, b: u32) -> bool {
        self.plants & b != 0
    }

    // ---- transcendentals
    fn sincos(&self, x: f64) -> (f64, f64) {
        match self.trig {
            Trig::Platform => (x.sin(), x.cos()),
            Trig::Kernel => loop1::sincos(x),
        }
    }
    fn exp_i(&self, t: f64) -> C {
        let (s, c) = self.sincos(t);
        C::new(c, s)
    }
    fn asin(&self, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => x.asin(),
            Trig::Kernel => asin_k(x),
        }
    }
    fn atan2(&self, y: f64, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => y.atan2(x),
            Trig::Kernel => atan2_k(y, x),
        }
    }
    fn inv(z: C) -> C {
        let n = (z.re * z.re) + (z.im * z.im);
        C::new(z.re / n, (-z.im) / n)
    }

    // ---- the hops
    /// `X_t(c)` (`mirror = false`, entry `t` of `P`) or `Y_u(c)` (`mirror = true`, entry `u` of `ML`), order 0 or 1.
    fn hop(&self, mirror: bool, t: usize, c: f64, ord: u8) -> M2 {
        let (ax, al) = if mirror { self.list[self.ml[t]] } else { self.list[t] };
        let (s, co) = self.sincos(al * c);
        let sig = M2::sigma(ax);
        let x = M2::id().sc(C::new(co, 0.0)).add(sig.sc(C::new(0.0, if mirror { s } else { -s })));
        if ord == 1 {
            sig.mul(x).sc(C::new(0.0, if mirror { al } else { -al }))
        } else {
            x
        }
    }
    fn axis(&self, mirror: bool, t: usize) -> usize {
        if mirror { self.list[self.ml[t]].0 } else { self.list[t].0 }
    }

    /// The walk of `P` at `k` (from `id`, `r = r.mul(X_t(k_a))`).
    fn walk(&self, k: [f64; 3]) -> M2 {
        let mut r = M2::id();
        for t in 0..15 {
            r = r.mul(self.hop(false, t, k[self.list[t].0], 0));
        }
        r
    }

    // ---- the mass
    fn g_of(&self, p: [f64; 3]) -> f64 {
        let mut g = 0.0f64;
        for &(a, al) in &self.list {
            let (_, cs) = self.sincos((2.0 * al) * p[a]);
            g = g + (1.0 - cs);
        }
        g
    }
    fn mlam(&self) -> f64 {
        self.lam / 3.0
    }
    fn m(&self, p: [f64; 3]) -> f64 {
        match self.form {
            3 => self.lam * (1.0 - self.pprod(p)),
            5 => self.lam * self.gam(p),
            _ => self.mlam() * self.g_of(p),
        }
    }
    pub fn mass(&self, p: [f64; 3]) -> f64 {
        self.m(p)
    }
    pub fn mass1(&self, a: usize, qq: [f64; 3], p: [f64; 3]) -> f64 {
        self.m1(a, qq, p)
    }
    pub fn mass2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        self.m2(a, l, p)
    }
    fn m1(&self, a: usize, qq: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            3 => self.lam * self.f3_1(a, qq, p),
            5 => self.lam * self.f5_1(a, qq, p),
            _ => self.m1_f0(a, qq, p),
        }
    }
    fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            3 => self.lam * self.f3_2(a, l, p),
            5 => self.lam * self.f5_2(a, l, p),
            _ => self.m2_f0(a, p),
        }
    }
    fn m1_f0(&self, a: usize, qq: [f64; 3], p: [f64; 3]) -> f64 {
        let c = p[a] + (0.5 * qq[a]);
        let mut acc = 0.0f64;
        for &(ax, al) in &self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (sn, _) = self.sincos(tw * c);
            acc = acc + (tw * sn);
        }
        (-self.mlam()) * acc
    }
    fn m2_f0(&self, a: usize, p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in &self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.sincos(tw * p[a]);
            acc = acc + ((tw * tw) * cs);
        }
        self.mlam() * acc
    }

    // ---- the forms F3 and F5 (SPEC_HAND8_MASS.md section 3)
    /// `l1_sincos (tw * x)` with P-M0's scaling: the argument is formed by the caller as `tw * x`.
    fn fsc(&self, arg: f64) -> (f64, f64) {
        if self.has(PM0) {
            self.sincos(arg * (1.0 + 1e-6))
        } else {
            self.sincos(arg)
        }
    }
    fn atl(z: f64) -> f64 {
        let y = z * z;
        let mut acc = 1.0 / 55.0;
        for i in (0..=26).rev() {
            acc = (acc * y) + (1.0 / ((2 * i + 1) as f64));
        }
        acc
    }
    fn ln_k(x: f64) -> f64 {
        let z = (x - 1.0) / (x + 1.0);
        (2.0 * z) * H5e::atl(z)
    }
    fn psi1(u: f64) -> f64 {
        (2.0 / (2.0 + u)) * H5e::atl(u / (2.0 + u))
    }
    fn psi2(u: f64) -> f64 {
        if u.abs() < 1e-2 {
            let mut acc = 1.0 / 8.0;
            acc = (acc * u) + ((-1.0) / 7.0);
            acc = (acc * u) + (1.0 / 6.0);
            acc = (acc * u) + ((-1.0) / 5.0);
            acc = (acc * u) + (1.0 / 4.0);
            acc = (acc * u) + ((-1.0) / 3.0);
            (acc * u) + (1.0 / 2.0)
        } else {
            (1.0 - H5e::psi1(u)) / u
        }
    }
    fn ph1(z: f64, ez: f64) -> f64 {
        if z.abs() < 1e-3 {
            let z2 = z * z;
            (((1.0 + (z / 2.0)) + (z2 / 6.0)) + ((z2 * z) / 24.0)) + ((z2 * z2) / 120.0)
        } else {
            (ez - 1.0) / z
        }
    }
    fn ph2(z: f64, ez: f64) -> f64 {
        if z.abs() < 1e-2 {
            let z2 = z * z;
            (((0.5 + (z / 6.0)) + (z2 / 24.0)) + ((z2 * z) / 120.0)) + ((z2 * z2) / 720.0)
        } else {
            ((ez - 1.0) - z) / (z * z)
        }
    }
    /// `r_t (p) = (2 + cos (tw p_a)) / 3`, the hop's keep.
    fn keep(&self, t: usize, p: [f64; 3]) -> f64 {
        let (a, al) = self.list[t];
        let tw = 2.0 * al;
        let (_, cs) = self.fsc(tw * p[a]);
        (2.0 + cs) / 3.0
    }
    /// `Gamma (p) = sum_t (-ln r_t (p))`, F5's mass at strength one.
    fn gam(&self, p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for t in 0..15 {
            acc = acc + (-H5e::ln_k(self.keep(t, p)));
        }
        acc
    }
    /// `P (p) = prod_t r_t (p)`.
    fn pprod(&self, p: [f64; 3]) -> f64 {
        let mut acc = 1.0f64;
        for t in 0..15 {
            acc = acc * self.keep(t, p);
        }
        acc
    }
    fn f5_1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in &self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.fsc(tw * p[a]);
            let c = p[a] + (0.5 * l[a]);
            let (sc, _) = self.fsc(tw * c);
            let (sh, _) = self.fsc(tw * (0.5 * l[a]));
            let d = (2.0 / tw) * sh;
            let den = 2.0 + cs;
            let u = (-((tw * d) * sc)) / den;
            acc = acc + (((-(tw * sc)) / den) * H5e::psi1(u));
        }
        acc
    }
    fn f5_2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in &self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.fsc(tw * p[a]);
            let (sp, _) = self.fsc(tw * (p[a] + (0.5 * l[a])));
            let (sm, _) = self.fsc(tw * (p[a] - (0.5 * l[a])));
            let (sh, _) = self.fsc(tw * (0.5 * l[a]));
            let d = (2.0 / tw) * sh;
            let den = 2.0 + cs;
            let vp = (-(tw * sp)) / den;
            let vm = (tw * sm) / den;
            let up = d * vp;
            let um = d * vm;
            acc = acc + (((((tw * tw) * cs) / den) + ((vp * vp) * H5e::psi2(up))) + ((vm * vm) * H5e::psi2(um)));
        }
        acc
    }
    fn f3_1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
        let pp = self.pprod(p);
        let dg = self.gam(pl) - self.gam(p);
        let ez = self.pprod(pl) / pp;
        (pp * H5e::ph1(-dg, ez)) * self.f5_1(a, l, p)
    }
    fn f3_2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let pp = self.pprod(p);
        let gp = self.gam(p);
        let mut acc = pp * self.f5_2(a, l, p);
        for sg in [1.0f64, -1.0] {
            let qs = [sg * l[0], sg * l[1], sg * l[2]];
            let pq = [p[0] + qs[0], p[1] + qs[1], p[2] + qs[2]];
            let nqs = [-qs[0], -qs[1], -qs[2]];
            let dgs = self.gam(pq) - gp;
            let ez = self.pprod(pq) / pp;
            acc = acc + ((-(pp * H5e::ph2(-dgs, ez))) * (self.f5_1(a, nqs, pq) * self.f5_1(a, qs, p)));
        }
        acc
    }

    // ---- E
    fn phi1(&self, z: f64) -> C {
        if z.abs() < 1e-3 {
            let z2 = z * z;
            C::new((1.0 - (z2 / 6.0)) + ((z2 * z2) / 120.0), (z / 2.0) - ((z * z2) / 24.0))
        } else {
            (self.exp_i(z) - C::ONE) * C::new(0.0, (-1.0) / z)
        }
    }
    fn phi2(&self, z: f64) -> C {
        if z.abs() < 1e-2 {
            let z2 = z * z;
            C::new((1.0 - (z2 / 12.0)) + ((z2 * z2) / 360.0), (z / 3.0) - ((z * z2) / 60.0))
        } else {
            let iz = C::new(0.0, z);
            let q = H5e::inv(iz * iz);
            ((self.exp_i(z) - C::ONE) - iz) * C::new(q.re * 2.0, q.im * 2.0)
        }
    }
    fn e1(&self, h: f64, x: f64, y: f64) -> C {
        (self.exp_i(h * x) * C::new(0.0, h)) * self.phi1(h * (y - x))
    }
    fn e2(&self, h: f64, x: f64, y: f64) -> C {
        (self.exp_i(h * x) * C::new((-(h * h)) / 2.0, 0.0)) * self.phi2(h * (y - x))
    }
    fn fof(dp: C, dm: C) -> Pair {
        let a = dp + dm;
        (C::new(a.re * 0.5, a.im * 0.5), (dp - dm) * C::new(0.0, -0.5))
    }
    fn ev(&self, x: f64) -> Pair {
        H5e::fof(self.exp_i(0.5 * x), self.exp_i((-0.5) * x))
    }
    fn ed1(&self, x: f64, y: f64) -> Pair {
        H5e::fof(self.e1(0.5, x, y), self.e1(-0.5, x, y))
    }
    fn ed2(&self, x: f64, y: f64) -> Pair {
        H5e::fof(self.e2(0.5, x, y), self.e2(-0.5, x, y))
    }

    // ---- section 2: chains
    fn chains(&self, q: [f64; 3], kq: [f64; 3], k: [f64; 3]) -> VSet {
        let mut v = VSet {
            pt: vec![M2::id(); 16],
            st: vec![M2::id(); 16],
            pm: vec![M2::id(); 16],
            sm: vec![M2::id(); 16],
            vt: [[M2::ZERO; 3]; 4],
            vm: [[M2::ZERO; 3]; 4],
            wt: [M2::ZERO; 4],
            wm: [M2::ZERO; 4],
        };
        for mirror in [false, true] {
            let mut pre = vec![M2::id(); 16];
            let mut suf = vec![M2::id(); 16];
            for t in 0..15 {
                let a = self.axis(mirror, t);
                pre[t + 1] = pre[t].mul(self.hop(mirror, t, kq[a], 0));
            }
            for t in (0..15).rev() {
                let a = self.axis(mirror, t);
                suf[t] = self.hop(mirror, t, k[a], 0).mul(suf[t + 1]);
            }
            let mut vv = [[M2::ZERO; 3]; 4];
            let mut ww = [M2::ZERO; 4];
            for r in 1..4 {
                let s0 = 5 * (r - 1);
                for u in s0..s0 + 5 {
                    let a = self.axis(mirror, u);
                    let tt = pre[u].mul(self.hop(mirror, u, k[a] + (0.5 * q[a]), 1)).mul(suf[u + 1]);
                    vv[r][a] = vv[r][a].sub(tt);
                }
                ww[r] = pre[s0].mul(suf[s0]);
            }
            if mirror {
                v.pm = pre;
                v.sm = suf;
                v.vm = vv;
                v.wm = ww;
            } else {
                v.pt = pre;
                v.st = suf;
                v.vt = vv;
                v.wt = ww;
            }
        }
        v
    }

    /// `VO` (or `VI`) of section 3.1 (3.2): `el` the left E, `er` the right, `e1` the first-order pairs.
    fn vertices(&self, s: &VSet, el: Pair, er: Pair, e1: &[Pair; 3]) -> [[M4; 4]; 4] {
        let mi = C::new(0.0, -1.0);
        let mut v = [[M4::ZERO; 4]; 4];
        for a in 0..3 {
            v[0][1 + a] = sandwich(e1[a], &s.st[0], &s.sm[0], er);
        }
        for r in 1..4 {
            v[r][0] = sandwich(el, &s.wt[r].sc(mi), &s.wm[r].sc(mi), er);
            for a in 0..3 {
                v[r][1 + a] = sandwich(el, &s.vt[r][a], &s.vm[r][a], er);
            }
        }
        for a in 0..3 {
            v[3][1 + a] = v[3][1 + a].add4(&sandwich(el, &s.pt[15], &s.pm[15], e1[a]));
        }
        v
    }

    /// SPEC_HAND5 section 3.6: `PF`, `lam_F`.
    fn filled(&self, m: f64, u: &M2) -> (M4, C) {
        let (v, s) = vs_of(u);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let (sm, cm) = self.sincos(m);
        let mut ns = M2::ZERO;
        for a in 0..3 {
            ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
        }
        let mut pf = M4::ZERO;
        let mut an = 0.0;
        for sg in [1.0f64, -1.0] {
            let ps = M2::id().add(ns.sc(C::new(sg, 0.0))).sc(C::new(0.5, 0.0));
            let a0 = s * sm;
            let a2 = sg * vn;
            an = ((a0 * a0) + (a2 * a2)).sqrt();
            let (u0, u2) = if an > 1e-14 { (a0 / an, a2 / an) } else { (0.0, sg) };
            let t = [
                [C::new(0.5 * (1.0 - u2), 0.0), C::new((-0.5) * u0, 0.0)],
                [C::new((-0.5) * u0, 0.0), C::new(0.5 * (1.0 + u2), 0.0)],
            ];
            pf = pf.add4(&kron(&t, &ps));
        }
        (pf, C::new(cm * s, an))
    }

    /// The pair product of section 3.4 item 2: `s < s'` on one axis, `p` outside, `p + l` strictly inside.
    fn pair_prod(&self, mirror: bool, s: usize, sp: usize, p: [f64; 3], pl: [f64; 3], l: [f64; 3]) -> M2 {
        let mut r = M2::id();
        for t in 0..15 {
            let a = self.axis(mirror, t);
            let x = if t == s || t == sp {
                self.hop(mirror, t, p[a] + (0.5 * l[a]), 1)
            } else if t > s && t < sp {
                self.hop(mirror, t, pl[a], 0)
            } else {
                self.hop(mirror, t, p[a], 0)
            };
            r = r.mul(x);
        }
        r
    }

    /// The prepared parts at `(p, l)`: vertices, band, the `Z`-independent products and the contact.
    fn prep(&self, p: [f64; 3], l: [f64; 3], w: f64) -> Prep {
        let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
        let kl = [k[0] + l[0], k[1] + l[1], k[2] + l[2]];
        let nl = [-l[0], -l[1], -l[2]];
        let noe = self.has(NOE);
        // 3.1
        let so = self.chains(l, kl, k);
        let mk = self.m(k);
        let mkl = self.m(kl);
        let ek = self.ev(mk);
        let ekl = self.ev(mkl);
        let zp: Pair = (ZC, ZC);
        let mut e1o = [zp; 3];
        if !noe {
            let d = self.ed1(mk, mkl);
            for a in 0..3 {
                e1o[a] = pscale(d, self.m1(a, l, k));
            }
        }
        let vo = self.vertices(&so, ekl, ek, &e1o);
        // 3.2
        let si = self.chains(nl, k, p);
        let mp = self.m(p);
        let ep = self.ev(mp);
        let mut e1i = [zp; 3];
        if !noe {
            let d = self.ed1(mp, mk);
            for a in 0..3 {
                e1i[a] = pscale(d, self.m1(a, nl, p));
            }
        }
        let vi = self.vertices(&si, ek, ep, &e1i);
        // 3.3
        let (pf, lf) = self.filled(mk, &so.st[0]);
        let plo = pf;
        let pup = M4::id().sub4(&pf);
        let ll = lf;
        let lu = C::new(lf.re, -lf.im);
        let mut lup = [[M4::ZERO; 4]; 4];
        let mut llo = [[M4::ZERO; 4]; 4];
        for r in 0..4 {
            for f in 0..4 {
                if r == 0 && f == 0 {
                    continue;
                }
                lup[r][f] = vo[r][f].mul4(&pup);
                llo[r][f] = vo[r][f].mul4(&plo);
            }
        }
        // 3.4
        let (utp, ump) = (si.st[0], si.sm[0]);
        let wp = sandwich(ep, &utp, &ump, ep);
        let mut ct = wp.sc4(C::new(-1.5, 0.0));
        let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
        let mut pts = M2::ZERO;
        let mut pms = M2::ZERO;
        for r in 1..4 {
            let s0 = 5 * (r - 1);
            for mirror in [false, true] {
                for s in s0..s0 + 5 {
                    for sp in s + 1..s0 + 5 {
                        if self.axis(mirror, s) != self.axis(mirror, sp) {
                            continue;
                        }
                        let x = self.pair_prod(mirror, s, sp, p, pl, l);
                        if mirror {
                            pms = pms.add(x);
                        } else {
                            pts = pts.add(x);
                        }
                    }
                }
            }
        }
        ct = ct.add4(&sandwich(ep, &pts, &pms, ep));
        if !noe {
            for a in 0..3 {
                let mut e2 = pscale(self.ed1(mp, mp), self.m2(a, l, p));
                for sg in [1.0f64, -1.0] {
                    let qs = [sg * l[0], sg * l[1], sg * l[2]];
                    let pq = [p[0] + qs[0], p[1] + qs[1], p[2] + qs[2]];
                    let nqs = [-qs[0], -qs[1], -qs[2]];
                    let f = self.m1(a, nqs, pq) * self.m1(a, qs, p);
                    e2 = padd(e2, pscale(self.ed2(mp, self.m(pq)), f));
                }
                let e2h = pscale(e2, 0.5);
                ct = ct.add4(&sandwich(e2h, &utp, &ump, ep)).add4(&sandwich(ep, &utp, &ump, e2h));
            }
        }
        if !noe && !self.has(NOEPAIR) {
            // prefix products at p and suffix products at p + l, thing and mirror
            let mut pre = [vec![M2::id(); 16], vec![M2::id(); 16]];
            let mut suf = [vec![M2::id(); 16], vec![M2::id(); 16]];
            for (mi, mirror) in [false, true].into_iter().enumerate() {
                for t in 0..15 {
                    let a = self.axis(mirror, t);
                    pre[mi][t + 1] = pre[mi][t].mul(self.hop(mirror, t, p[a], 0));
                }
                for t in (0..15).rev() {
                    let a = self.axis(mirror, t);
                    suf[mi][t] = self.hop(mirror, t, pl[a], 0).mul(suf[mi][t + 1]);
                }
            }
            let dpl = self.ed1(mp, self.m(pl));
            for a in 0..3 {
                let mut h = [M2::ZERO, M2::ZERO];
                for (mi, mirror) in [false, true].into_iter().enumerate() {
                    for u in 10..15 {
                        if self.axis(mirror, u) != a {
                            continue;
                        }
                        let qt = pre[mi][u].mul(self.hop(mirror, u, p[a] + (0.5 * l[a]), 1)).mul(suf[mi][u + 1]).sc(C::new(-1.0, 0.0));
                        h[mi] = h[mi].add(qt);
                    }
                }
                let ec = pscale(dpl, self.m1(a, l, p));
                ct = ct.add4(&sandwich(ep, &h[0], &h[1], ec));
            }
        }
        let sh = self.sincos(w / 2.0).0;
        let d0 = 0.25 / sh;
        ct = ct.sc4(C::new(d0, 0.0));
        Prep { vi, lup, llo, lu, ll, ct, sh, utp, mp }
    }

    /// `$b2_cpart` (kernel order).
    fn cpart(&self, w: f64, sh: f64, zn: f64, lam: C, d: i32) -> C {
        let e = self.exp_i((-w) * (d as f64));
        let first = if d >= 1 { e * H5e::inv(lam) } else { ZC };
        let a = self.exp_i(3.0 * w);
        let a = C::new(a.re * zn, a.im * zn);
        let t = e * H5e::inv(C::new(a.re - lam.re, a.im - lam.im));
        let sc = 0.25 / sh;
        C::new((first.re + t.re) * sc, (first.im + t.im) * sc)
    }
    /// `$b2_chole` (kernel order).
    fn chole(&self, w: f64, sh: f64, zn: f64, lam: C, d: i32) -> C {
        let e = self.exp_i(w * (d as f64));
        let b = self.exp_i((-3.0) * w);
        let b = C::new(b.re * zn, b.im * zn);
        let y = if d <= 0 {
            H5e::inv(C::new(lam.re - b.re, lam.im - b.im))
        } else {
            let x = lam * C::new(lam.re - b.re, lam.im - b.im);
            b * H5e::inv(x)
        };
        let y = e * y;
        let sc = 0.25 / sh;
        C::new(-(y.re * sc), -(y.im * sc))
    }

    fn times(&self) -> [i32; 4] {
        if self.has(LEFTE0) { [0, 2, 1, 0] } else { [3, 2, 1, 0] }
    }

    /// 3.5: the loop at `Z` plus the contact.
    fn sigma_z(&self, pr: &Prep, zn: f64, w: f64) -> M4 {
        let mut cu = [ZC; 7];
        let mut cl = [ZC; 7];
        for d in -3i32..=3 {
            cu[(d + 3) as usize] = self.cpart(w, pr.sh, zn, pr.lu, d);
            cl[(d + 3) as usize] = self.chole(w, pr.sh, zn, pr.ll, d);
        }
        if self.has(SWAPB) {
            std::mem::swap(&mut cu, &mut cl);
        }
        let tm = self.times();
        let mut tot = M4::ZERO;
        for bo in 0..4 {
            for f in 0..4 {
                if f == 0 && bo == 0 {
                    continue;
                }
                let mut ru = M4::ZERO;
                let mut rl = M4::ZERO;
                for bi in 0..4 {
                    if f == 0 && bi == 0 {
                        continue;
                    }
                    let dd = (tm[bo] - tm[bi] + 3) as usize;
                    ru = ru.add4(&pr.vi[bi][f].sc4(cu[dd]));
                    rl = rl.add4(&pr.vi[bi][f].sc4(cl[dd]));
                }
                let t = pr.lup[bo][f].mul4(&ru).add4(&pr.llo[bo][f].mul4(&rl));
                tot = if f == 0 { tot.sub4(&t) } else { tot.add4(&t) };
            }
        }
        tot.add4(&pr.ct)
    }

    /// `w` of section 3.
    pub fn photon(&self, l: [f64; 3]) -> f64 {
        let m = self.walk([0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]);
        let (_, s) = vs_of(&m);
        let mut x = 1.0 - (s * s);
        if !(x > 0.0) {
            x = 0.0;
        }
        x = x.sqrt();
        if !(x < 1.0) {
            x = 1.0;
        }
        (2.0 * self.asin(x)) / 3.0
    }

    /// `Q(p)` of section 4 (with `zero` the Z stencil's `Q0`).
    fn q_of(&self, p: [f64; 3], utp: &M2, mp: f64, zero: bool, j: usize) -> M4 {
        let q0 = kron(&[[C::ONE, ZC], [ZC, ZC]], &M2::id());
        let (v, s) = vs_of(utp);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let (sm, _cm) = self.sincos(mp);
        let ssm = s * sm;
        let an = ((ssm * ssm) + (vn * vn)).sqrt();
        let (a, b) = if an > 1e-14 { (ssm / an, vn / an) } else { (0.0, 1.0) };
        let mut ns = M2::ZERO;
        for i in 0..3 {
            ns = ns.add(M2::sigma(i).sc(C::new(n[i], 0.0)));
        }
        let _ = p;
        if self.has(PW9A) {
            // amendment 1 section 8: the spin axis fixed at e_j over the p_j stencil, e_2 at p = 0
            let ps = M2::id().sub(M2::sigma(j)).sc(C::new(0.5, 0.0));
            let t = [[C::new(0.5 * (1.0 + b), 0.0), C::new((-0.5) * a, 0.0)], [C::new((-0.5) * a, 0.0), C::new(0.5 * (1.0 - b), 0.0)]];
            return kron(&t, &ps).sc4(C::new(2.0, 0.0));
        }
        let q = if zero || self.has(QFROZEN) {
            q0
        } else {
            let tzb = [[C::new(b, 0.0), ZC], [ZC, C::new(-b, 0.0)]];
            let txa = [[ZC, C::new(a, 0.0)], [C::new(a, 0.0), ZC]];
            M4::id().add4(&kron(&tzb, &M2::id())).add4(&kron(&txa, &ns)).sc4(C::new(0.5, 0.0))
        };
        if self.has(PW9B) {
            return M4::id().sub4(&q);
        }
        q
    }

    /// `(a, [r_i], c_j)` of section 4.
    fn readout(&self, q: &M4, sig: &M4, j: usize) -> (C, [C; 3], C) {
        let a = trq(q, sig) * C::new(0.5, 0.0);
        let mut o = [M4::ZERO; 3];
        for i in 0..3 {
            let s4 = kron(&[[C::ONE, ZC], [ZC, C::ONE]], &M2::sigma(i));
            o[i] = q.mul4(&s4).mul4(q);
        }
        let mut r = [ZC; 3];
        for i in 0..3 {
            r[i] = trq(&o[i], sig);
        }
        let mut g = [[0.0f64; 3]; 3];
        for i in 0..3 {
            for k in 0..3 {
                g[i][k] = trq(&o[i], &o[k]).re;
            }
        }
        if self.has(PW9A) {
            let tg = (g[0][0] + g[1][1]) + g[2][2];
            return (a, r, C::new(r[j].re / tg, r[j].im / tg));
        }
        let det = ((g[0][0] * ((g[1][1] * g[2][2]) - (g[1][2] * g[2][1]))) - (g[0][1] * ((g[1][0] * g[2][2]) - (g[1][2] * g[2][0]))))
            + (g[0][2] * ((g[1][0] * g[2][1]) - (g[1][1] * g[2][0])));
        let mut num = ZC;
        for i in 0..3 {
            let cf = cofactor(&g, i, j);
            num = num + C::new(r[i].re * cf, r[i].im * cf);
        }
        (a, r, C::new(num.re / det, num.im / det))
    }

    /// `h5e_sigma`: `Sigma` (16 complex) and `a`, `r_0..r_2` (with `Q0` where `p = 0`).
    pub fn sigma(&mut self, z: f64, p: [f64; 3], l: [f64; 3]) -> Option<[f64; 40]> {
        let ok = p.iter().all(|x| x.abs() < 1.0) && l.iter().all(|x| x.abs() < 8.0) && z > 0.5 && z < 1.5;
        if !ok {
            self.refusals += 1;
            return None;
        }
        let w = self.photon(l);
        let pr = self.prep(p, l, w);
        let sig = self.sigma_z(&pr, z, w);
        let zero = p[0] == 0.0 && p[1] == 0.0 && p[2] == 0.0;
        let jj = if zero { 2 } else { (0..3).find(|&i| p[i] != 0.0).unwrap_or(2) };
        let q = self.q_of(p, &pr.utp, pr.mp, zero, jj);
        let (a, r, _) = self.readout(&q, &sig, 0);
        let mut out = [0.0f64; 40];
        for i in 0..4 {
            for j in 0..4 {
                out[8 * i + 2 * j] = sig.m[i][j].re;
                out[8 * i + 2 * j + 1] = sig.m[i][j].im;
            }
        }
        out[32] = a.re;
        out[33] = a.im;
        for i in 0..3 {
            out[34 + 2 * i] = r[i].re;
            out[35 + 2 * i] = r[i].im;
        }
        Some(out)
    }

    /// The steps of section 4.
    pub fn steps(&self, l: [f64; 3], w: f64) -> (f64, f64) {
        let wb = 3.0 * w;
        let nl = [-l[0], -l[1], -l[2]];
        let u = self.walk(nl);
        let (v, s) = vs_of(&u);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let (sm, cm) = self.sincos(self.m(nl));
        let ssm = s * sm;
        let an = ((ssm * ssm) + (vn * vn)).sqrt();
        let phi = self.atan2(an, cm * s);
        let t = wb + phi;
        let x = (2.0 * L2_PI) - t;
        let mut rho = t;
        if !(t < x) {
            rho = x;
        }
        if !(rho > 0.0) {
            rho = 0.0;
        }
        let mut hz = 0.01 * rho;
        if hz < 1e-13 {
            hz = 1e-13;
        }
        if hz > 0.02 {
            hz = 0.02;
        }
        let mut x = an;
        if !(an < rho) {
            x = rho;
        }
        let mut hp = 0.01 * x;
        if hp < 1e-12 {
            hp = 1e-12;
        }
        if hp > 0.02 {
            hp = 0.02;
        }
        (hz, hp)
    }

    /// `h5e_point`.
    pub fn point(&mut self, l: [f64; 3]) -> Option<PointE> {
        if !l.iter().all(|x| x.abs() < 8.0) {
            self.refusals += 1;
            return None;
        }
        Some(self.point_in(l))
    }

    fn point_in(&self, l: [f64; 3]) -> PointE {
        let w = self.photon(l);
        let (hz, hp) = self.steps(l, w);
        let pr = self.prep([0.0; 3], l, w);
        let q0 = self.q_of([0.0; 3], &pr.utp, pr.mp, true, 2);
        let zs = [1.0 + (2.0 * hz), 1.0 + hz, 1.0 - hz, 1.0 - (2.0 * hz)];
        let mut az = [ZC; 4];
        let mut sa = 0.0f64;
        for i in 0..4 {
            let sig = self.sigma_z(&pr, zs[i], w);
            az[i] = self.readout(&q0, &sig, 0).0;
            sa = fmax(sa, cabs(az[i]));
        }
        let a = st5(az[0], az[1], az[2], az[3], hz).re;
        let mut v = [0.0f64; 8];
        let mut sb = [0.0f64; 3];
        let pvs = [2.0 * hp, hp, -hp, (-2.0) * hp];
        for j in 0..3 {
            let mut cs = [ZC; 4];
            for i in 0..4 {
                let mut p = [0.0f64; 3];
                p[j] = pvs[i];
                let pr = self.prep(p, l, w);
                let sig = self.sigma_z(&pr, 1.0, w);
                let q = self.q_of(p, &pr.utp, pr.mp, false, j);
                cs[i] = self.readout(&q, &sig, j).2;
                sb[j] = fmax(sb[j], cabs(cs[i]));
            }
            let dc = st5(cs[0], cs[1], cs[2], cs[3], hp);
            v[j] = a + ((-dc.im) / 3.0);
        }
        let r2 = ((l[0] * l[0]) + (l[1] * l[1])) + (l[2] * l[2]);
        let r5 = (r2 * r2) * r2.sqrt();
        v[3] = 1.0;
        for j in 0..3 {
            v[4 + j] = (0.25 * (r2 - ((3.0 * l[j]) * l[j]))) / r5;
        }
        // amendment 1 section 8: channel 7 carries A
        v[7] = a;
        PointE { v, hz, hp, sa, sb }
    }

    /// `h5e_dir(d)` on `b`'s rule (P): PART and the count (-1 refused, -2 no fold).
    pub fn dir(&mut self, b: &Beat2, d: i64) -> ([f64; 24], i64) {
        if d < 0 || d as usize >= b.ndir() {
            self.refusals += 1;
            return ([0.0; 24], -1);
        }
        let pts = match b.dir_points(d as usize) {
            Some(p) => p,
            None => return ([0.0; 24], -2),
        };
        let mut part = [0.0f64; 24];
        for (l, w, tag) in &pts {
            let v = self.point_in(*l).v;
            for k in 0..8 {
                let wv = *w * v[k];
                part[k] = part[k] + wv;
                if *tag == 1 {
                    part[8 + k] = part[8 + k] + wv;
                }
                if *tag == 2 {
                    part[16 + k] = part[16 + k] + wv;
                }
            }
        }
        (part, pts.len() as i64)
    }
}

fn cofactor(g: &[[f64; 3]; 3], i: usize, j: usize) -> f64 {
    let rs: [usize; 2] = match i {
        0 => [1, 2],
        1 => [0, 2],
        _ => [0, 1],
    };
    let cs: [usize; 2] = match j {
        0 => [1, 2],
        1 => [0, 2],
        _ => [0, 1],
    };
    let mi = (g[rs[0]][cs[0]] * g[rs[1]][cs[1]]) - (g[rs[0]][cs[1]] * g[rs[1]][cs[0]]);
    if (i + j) % 2 == 0 { mi } else { -mi }
}

/// What `prep` hands to the loop and the readout.
pub struct Prep {
    vi: [[M4; 4]; 4],
    lup: [[M4; 4]; 4],
    llo: [[M4; 4]; 4],
    lu: C,
    ll: C,
    ct: M4,
    sh: f64,
    utp: M2,
    mp: f64,
}

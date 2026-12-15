//! The referee of tier PS, line E (`engine/kernel/SPEC_PARTNER_SPEED.md`; PARTNER-SPEED-1, stake `b7dc0d4c`, amendment 1):
//! the electron's photino-selectron self-energy on HAND-8's F3 carrier at strength `lam`, read by Route R on region F.
//!
//! The external word is HAND-5's four-band carrier `W = E diag(U, U^dagger) E` (the thing's hops in list order, the mirror's
//! the adjoints in reverse, `E = mix(m/2)` outside both blocks; HAND-5's electron referee `h5e` for the conventions). The
//! Yukawa step acts at the three frame boundaries inside each block (`s0 = 0, 5, 10`), the block-diagonal vertex
//! `sqrt 2 e sum_b phi_b^* lambda^T eps psi_b`: the word, carried from the beat's start through `suf[s0]`, is absorbed at
//! boundary `r_i` and re-emitted at `r_o`, continuing through `pre[s0]`. Between them run the photino at `l` (a frame
//! walker, phase `w_f` a frame on the axis of `U(l/2)`, band projectors of `W(-l)` under `eps`, weight `Z = cos(w_f/2)`) and
//! the selectron of the block at `p - l` (phase `Phi/3` a frame, `cos Phi = s cos m`, normalisation `1/(2 sin(Phi/3))`). The
//! frame-time sum is LORENTZ2's rule: `sum_{n >= 1} z_f^{-n} [P_u e^{-i theta n} + P_l e^{+i theta n}]`, `theta = w_f + Phi/3`,
//! over `n = d + 3m`, `d = r_i - r_o`, `z_f^3 = Z`; three contacts `-(1/2) H_Y^2` a beat. The readout is `h5e`'s: `Q`, `A`
//! from the `Z` stencil, `c_j` from the `p_j` stencil, `v_j = A - Im(dc_j)/3`.
//!
//! Plants (bits): `P_CONTACT` the contacts dropped; `P_LOCAL` the gauge routing (the photino at `p - l`, the selectron at
//! `l`); `P_LOCAL9` the selectron counted in beats (`1/(2 sin Phi)`); `P_SEL` the selectron's sign flipped (LORENTZ2 P3);
//! `P_EPS` the `eps` dropped (LORENTZ2 P5); `P_Z1` the photino's `Z = 1`; `P_BIT` one ulp on `m`.

use crate::beat2::{asin_k, atan2_k};
use crate::h5e::{sandwich, trq, Pair};
use crate::hand5::M4;
use crate::loop1;
use holon_unify::lorentz::{C, M2};

pub const P_CONTACT: u32 = 0x01;
pub const P_LOCAL: u32 = 0x02;
pub const P_LOCAL9: u32 = 0x04;
pub const P_SEL: u32 = 0x08;
pub const P_EPS: u32 = 0x10;
pub const P_Z1: u32 = 0x20;
pub const P_BIT: u32 = 0x40;

const ZC: C = C { re: 0.0, im: 0.0 };
const PI: f64 = std::f64::consts::PI;

fn inv(z: C) -> C {
    let n = (z.re * z.re) + (z.im * z.im);
    C::new(z.re / n, (-z.im) / n)
}
fn kron(t: &[[C; 2]; 2], s: &M2) -> M4 {
    let mut r = M4::ZERO;
    for b in 0..2 { for bp in 0..2 { for i in 0..2 { for j in 0..2 { r.m[2 * b + i][2 * bp + j] = t[b][bp] * s.m[i][j]; } } } }
    r
}
pub fn vs_of(m: &M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0].re + m.m[1][1].re);
    let v0 = (-0.5) * (m.m[0][1].im + m.m[1][0].im);
    let v1 = 0.5 * (m.m[1][0].re - m.m[0][1].re);
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}
fn cabs(c: C) -> f64 { ((c.re * c.re) + (c.im * c.im)).sqrt() }
fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    let sc = 1.0 / (12.0 * h);
    C::new(((fm2.re - fp2.re) + ((fp1.re - fm1.re) * 8.0)) * sc, ((fm2.im - fp2.im) + ((fp1.im - fm1.im) * 8.0)) * sc)
}
fn cofactor(g: &[[f64; 3]; 3], i: usize, j: usize) -> f64 {
    let rs: [usize; 2] = match i { 0 => [1, 2], 1 => [0, 2], _ => [0, 1] };
    let cs: [usize; 2] = match j { 0 => [1, 2], 1 => [0, 2], _ => [0, 1] };
    let mi = (g[rs[0]][cs[0]] * g[rs[1]][cs[1]]) - (g[rs[0]][cs[1]] * g[rs[1]][cs[0]]);
    if (i + j) % 2 == 0 { mi } else { -mi }
}
fn proj(n: [f64; 3], sg: f64) -> M2 {
    let mut ns = M2::ZERO;
    for a in 0..3 { ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0))); }
    M2::id().add(ns.sc(C::new(sg, 0.0))).sc(C::new(0.5, 0.0))
}

/// The cube root the kernel takes op for op: Newton from `1 + (z - 1)/3`, six steps (`z` near 1 on every call of the read).
pub fn cbrt_k(z: f64) -> f64 {
    let mut y = 1.0 + ((z - 1.0) / 3.0);
    for _ in 0..6 { y = y - ((((y * y) * y) - z) / ((3.0 * y) * y)); }
    y
}

/// The frame-time sum of LORENTZ2's rule over `n = n0 + period m`, `m >= 0`: `x^n0 / (1 - x^period)` (closed form).
pub fn frame_sum(x: C, n0: i32, period: i32) -> C {
    let mut xn = C::ONE;
    for _ in 0..n0 { xn = xn * x; }
    let mut xp = C::ONE;
    for _ in 0..period { xp = xp * x; }
    xn * inv(C::ONE - xp)
}

/// The split arm (amendment 3): the same frame-time sum on LORENTZ2's single frame, one vertex a frame after the frame,
/// period one; the split walk's lines from `holon_unify::lorentz2`. `coupling2` is `2` (P-SPLIT: `1`).
pub fn split_sigma(z: f64, p: [f64; 3], l: [f64; 3], coupling2: f64) -> M2 {
    use holon_unify::lorentz::{frame, omega};
    use holon_unify::lorentz2::{band_vs, photino_vs, photon_z};
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let om = omega(k);
    let zl = photon_z(l);
    let (v, s) = photino_vs(l, false);
    let bd = band_vs([-v[0], -v[1], -v[2]], s);
    let th = om + bd.w;
    let xu = C::new(th.cos() / z, -th.sin() / z);
    let xl = C::new(th.cos() / z, th.sin() / z);
    let (cu, cl) = (frame_sum(xu, 1, 1), frame_sum(xl, 1, 1));
    let norm = 1.0 / (2.0 * om.sin());
    let f = C::new(-coupling2 * zl * norm, 0.0);
    let up = frame(p);
    let lp = bd.pu.sc(cu * f).add(bd.pl.sc(cl * f)).mul(up);
    let ct = up.sc(C::new(-0.5 * coupling2 * zl * norm, 0.0));
    lp.add(ct)
}

/// The point's outputs: `v[0..2]` the speed channels, `v[3] = 1`, `v[4..6]` the `mu = 0` quadrupole (turned), `v[7] = A`.
#[derive(Clone, Copy, Debug)]
pub struct PointY {
    pub v: [f64; 8],
    pub hz: f64,
    pub hp: f64,
}

/// What `prep` hands to the loop.
pub struct PrepY {
    xt: [[M2; 4]; 4],
    xm: [[M2; 4]; 4],
    pu: [M2; 2],
    pl: [M2; 2],
    theta: f64,
    zn: f64,
    norm: f64,
    e: Pair,
    ct: M4,
    utp: M2,
    mp: f64,
}

pub struct Ps {
    pub lam: f64,
    pub form: i32,
    pub plants: u32,
    list: Vec<(usize, f64)>,
    ml: [usize; 15],
}

impl Ps {
    pub fn new(lam: f64, form: i32, plants: u32) -> Ps {
        let list: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
        Ps { lam, form, plants, list, ml: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0] }
    }
    fn has(&self, b: u32) -> bool { self.plants & b != 0 }
    fn sincos(&self, x: f64) -> (f64, f64) { loop1::sincos(x) }
    fn exp_i(&self, t: f64) -> C { let (s, c) = self.sincos(t); C::new(c, s) }
    fn hop(&self, mirror: bool, t: usize, c: f64) -> M2 {
        let (ax, al) = if mirror { self.list[self.ml[t]] } else { self.list[t] };
        let (s, co) = self.sincos(al * c);
        M2::id().sc(C::new(co, 0.0)).add(M2::sigma(ax).sc(C::new(0.0, if mirror { s } else { -s })))
    }
    fn axis(&self, mirror: bool, t: usize) -> usize { if mirror { self.list[self.ml[t]].0 } else { self.list[t].0 } }
    pub fn walk(&self, k: [f64; 3]) -> M2 {
        let mut r = M2::id();
        for t in 0..15 { r = r.mul(self.hop(false, t, k[self.list[t].0])); }
        r
    }
    pub fn m(&self, p: [f64; 3]) -> f64 {
        let m8 = crate::mass8::Mass8 { form: self.form, lam: self.lam, plant_pm0: false, list: &self.list, sincos: loop1::sincos };
        let x = if self.form == 0 {
            let mut g = 0.0f64;
            for &(a, al) in &self.list { let (_, cs) = self.sincos((2.0 * al) * p[a]); g = g + (1.0 - cs); }
            (self.lam / 3.0) * g
        } else { m8.m(p) };
        if self.has(P_BIT) { f64::from_bits(x.to_bits() + 1) } else { x }
    }
    fn ev(&self, x: f64) -> Pair {
        let (dp, dm) = (self.exp_i(0.5 * x), self.exp_i((-0.5) * x));
        let a = dp + dm;
        (C::new(a.re * 0.5, a.im * 0.5), (dp - dm) * C::new(0.0, -0.5))
    }
    /// The photino's phase a frame (Route R's photon W, `h5e::photon`).
    pub fn photon(&self, l: [f64; 3]) -> f64 {
        let m = self.walk([0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]);
        let (_, s) = vs_of(&m);
        let mut x = 1.0 - (s * s);
        if !(x > 0.0) { x = 0.0; }
        x = x.sqrt();
        if !(x < 1.0) { x = 1.0; }
        (2.0 * asin_k(x)) / 3.0
    }
    /// The carrier's beat phase `Phi(k)`, `cos Phi = s cos m`.
    pub fn phase(&self, k: [f64; 3]) -> f64 {
        let u = self.walk(k);
        let (v, s) = vs_of(&u);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let (sm, cm) = self.sincos(self.m(k));
        let ssm = s * sm;
        let an = ((ssm * ssm) + (vn * vn)).sqrt();
        atan2_k(an, cm * s)
    }

    pub fn prep(&self, p: [f64; 3], l: [f64; 3]) -> PrepY {
        let (lph, ksel) = if self.has(P_LOCAL) { ([p[0] - l[0], p[1] - l[1], p[2] - l[2]], l) } else { (l, [p[0] - l[0], p[1] - l[1], p[2] - l[2]]) };
        let wf = self.photon(lph);
        let hm = self.walk([0.5 * lph[0], 0.5 * lph[1], 0.5 * lph[2]]);
        let (hv, _) = vs_of(&hm);
        let hn = (((hv[0] * hv[0]) + (hv[1] * hv[1])) + (hv[2] * hv[2])).sqrt();
        let n = if hn > 1e-14 { [hv[0] / hn, hv[1] / hn, hv[2] / hn] } else { [0.0, 0.0, 1.0] };
        // W(-l) under eps: the axis turned; the mirror's block the axis kept; P_EPS keeps the thing's axis too
        let st = if self.has(P_EPS) { 1.0 } else { -1.0 };
        let pu = [proj(n, st), proj(n, -st)];
        let pl = [proj(n, -st), proj(n, st)];
        let zn = if self.has(P_Z1) { 1.0 } else { self.sincos(0.5 * wf).1 };
        let phi = self.phase(ksel);
        let om = phi / 3.0;
        let mut norm = if self.has(P_LOCAL9) { 0.5 / self.sincos(phi).0 } else { 0.5 / self.sincos(om).0 };
        if self.has(P_SEL) { norm = -norm; }
        // the word's chains at p
        let mut pre = [vec![M2::id(); 16], vec![M2::id(); 16]];
        let mut suf = [vec![M2::id(); 16], vec![M2::id(); 16]];
        for (mi, mirror) in [false, true].into_iter().enumerate() {
            for t in 0..15 { let a = self.axis(mirror, t); pre[mi][t + 1] = pre[mi][t].mul(self.hop(mirror, t, p[a])); }
            for t in (0..15).rev() { let a = self.axis(mirror, t); suf[mi][t] = self.hop(mirror, t, p[a]).mul(suf[mi][t + 1]); }
        }
        let mut xt = [[M2::ZERO; 4]; 4];
        let mut xm = [[M2::ZERO; 4]; 4];
        for ro in 1..4 {
            for ri in 1..4 {
                let (so, si) = (5 * (ro - 1), 5 * (ri - 1));
                xt[ro][ri] = pre[0][so].mul(pu[0]).mul(suf[0][si]); // P_u part; the P_l part is formed in sigma_z
                xm[ro][ri] = pre[1][so].mul(pu[1]).mul(suf[1][si]);
            }
        }
        let mp = self.m(p);
        let e = self.ev(mp);
        let wp = sandwich(e, &suf[0][0], &suf[1][0], e);
        let ct = if self.has(P_CONTACT) { M4::ZERO } else { wp.sc4(C::new(-3.0 * zn * norm, 0.0)) };
        // keep the P_l chains in the same arrays' companions: store them in pre-multiplied form below
        let _ = &pl;
        PrepY { xt, xm, pu, pl, theta: wf + om, zn, norm, e, ct, utp: suf[0][0], mp }
    }

    /// The loop at `Z` plus the contacts. The chains are rebuilt for the `P_l` part from the stored `P_u` ones by
    /// `pre P_l suf = pre suf - pre P_u suf` (`P_u + P_l = 1`).
    pub fn sigma_z(&self, pr: &PrepY, z: f64, pre_suf: &([[M2; 4]; 4], [[M2; 4]; 4])) -> M4 {
        let zf = cbrt_k(z);
        let mut tot = M4::ZERO;
        for ro in 1..4 {
            for ri in 1..4 {
                let d = ri as i32 - ro as i32;
                let n0 = if d >= 1 { d } else { d + 3 };
                let xu = C::new(self.sincos(pr.theta).1 / zf, -self.sincos(pr.theta).0 / zf); // z_f^{-1} e^{-i theta}
                let xl = C::new(xu.re, -xu.im);
                let (cu, cl) = (frame_sum(xu, n0, 3), frame_sum(xl, n0, 3));
                let f = C::new(-2.0 * pr.zn * pr.norm, 0.0);
                let ut = pr.xt[ro][ri];
                let um = pr.xm[ro][ri];
                let lt = pre_suf.0[ro][ri].sub(ut);
                let lm = pre_suf.1[ro][ri].sub(um);
                let xtt = ut.sc(cu * f).add(lt.sc(cl * f));
                let xmm = um.sc(cu * f).add(lm.sc(cl * f));
                tot = tot.add4(&sandwich(pr.e, &xtt, &xmm, pr.e));
            }
        }
        tot.add4(&pr.ct)
    }

    /// `pre[s0] suf[s0']` for both blocks at `p` (the `P_l` complement).
    pub fn pre_suf(&self, p: [f64; 3]) -> ([[M2; 4]; 4], [[M2; 4]; 4]) {
        let mut pre = [vec![M2::id(); 16], vec![M2::id(); 16]];
        let mut suf = [vec![M2::id(); 16], vec![M2::id(); 16]];
        for (mi, mirror) in [false, true].into_iter().enumerate() {
            for t in 0..15 { let a = self.axis(mirror, t); pre[mi][t + 1] = pre[mi][t].mul(self.hop(mirror, t, p[a])); }
            for t in (0..15).rev() { let a = self.axis(mirror, t); suf[mi][t] = self.hop(mirror, t, p[a]).mul(suf[mi][t + 1]); }
        }
        let mut a = [[M2::ZERO; 4]; 4];
        let mut b = [[M2::ZERO; 4]; 4];
        for ro in 1..4 { for ri in 1..4 {
            a[ro][ri] = pre[0][5 * (ro - 1)].mul(suf[0][5 * (ri - 1)]);
            b[ro][ri] = pre[1][5 * (ro - 1)].mul(suf[1][5 * (ri - 1)]);
        } }
        (a, b)
    }

    pub fn sigma(&self, z: f64, p: [f64; 3], l: [f64; 3]) -> M4 {
        let pr = self.prep(p, l);
        let ps = self.pre_suf(p);
        self.sigma_z(&pr, z, &ps)
    }

    fn q_of(&self, utp: &M2, mp: f64, zero: bool) -> M4 {
        let q0 = kron(&[[C::ONE, ZC], [ZC, ZC]], &M2::id());
        if zero { return q0; }
        let (v, s) = vs_of(utp);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let (sm, _cm) = self.sincos(mp);
        let ssm = s * sm;
        let an = ((ssm * ssm) + (vn * vn)).sqrt();
        let (a, b) = if an > 1e-14 { (ssm / an, vn / an) } else { (0.0, 1.0) };
        let mut ns = M2::ZERO;
        for i in 0..3 { ns = ns.add(M2::sigma(i).sc(C::new(n[i], 0.0))); }
        let tzb = [[C::new(b, 0.0), ZC], [ZC, C::new(-b, 0.0)]];
        let txa = [[ZC, C::new(a, 0.0)], [C::new(a, 0.0), ZC]];
        M4::id().add4(&kron(&tzb, &M2::id())).add4(&kron(&txa, &ns)).sc4(C::new(0.5, 0.0))
    }

    fn readout(&self, q: &M4, sig: &M4, j: usize) -> (C, C) {
        let a = trq(q, sig) * C::new(0.5, 0.0);
        let mut o = [M4::ZERO; 3];
        for i in 0..3 { let s4 = kron(&[[C::ONE, ZC], [ZC, C::ONE]], &M2::sigma(i)); o[i] = q.mul4(&s4).mul4(q); }
        let mut r = [ZC; 3];
        for i in 0..3 { r[i] = trq(&o[i], sig); }
        let mut g = [[0.0f64; 3]; 3];
        for i in 0..3 { for k in 0..3 { g[i][k] = trq(&o[i], &o[k]).re; } }
        let det = ((g[0][0] * ((g[1][1] * g[2][2]) - (g[1][2] * g[2][1]))) - (g[0][1] * ((g[1][0] * g[2][2]) - (g[1][2] * g[2][0]))))
            + (g[0][2] * ((g[1][0] * g[2][1]) - (g[1][1] * g[2][0])));
        let mut num = ZC;
        for i in 0..3 { let cf = cofactor(&g, i, j); num = num + C::new(r[i].re * cf, r[i].im * cf); }
        (a, C::new(num.re / det, num.im / det))
    }

    /// The stencil steps (`h5e::steps` with the pair's phase `3 w_f + Phi`).
    fn steps(&self, l: [f64; 3]) -> (f64, f64) {
        let wf = self.photon(l);
        let ksel = [-l[0], -l[1], -l[2]];
        let u = self.walk(ksel);
        let (v, s) = vs_of(&u);
        let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
        let (sm, _) = self.sincos(self.m(ksel));
        let an = (((s * sm) * (s * sm)) + (vn * vn)).sqrt();
        let t = (3.0 * wf) + self.phase(ksel);
        let x = (2.0 * PI) - t;
        let mut rho = if t < x { t } else { x };
        if !(rho > 0.0) { rho = 0.0; }
        let hz = (0.01 * rho).clamp(1e-13, 0.02);
        let hp = (0.01 * if an < rho { an } else { rho }).clamp(1e-12, 0.02);
        (hz, hp)
    }

    pub fn point(&self, l: [f64; 3]) -> PointY {
        let (hz, hp) = self.steps(l);
        let p0 = [0.0; 3];
        let pr = self.prep(p0, l);
        let ps0 = self.pre_suf(p0);
        let q0 = self.q_of(&pr.utp, pr.mp, true);
        let zs = [1.0 + (2.0 * hz), 1.0 + hz, 1.0 - hz, 1.0 - (2.0 * hz)];
        let mut az = [ZC; 4];
        for i in 0..4 { az[i] = self.readout(&q0, &self.sigma_z(&pr, zs[i], &ps0), 0).0; }
        let a = st5(az[0], az[1], az[2], az[3], hz).re;
        let mut v = [0.0f64; 8];
        let pvs = [2.0 * hp, hp, -hp, (-2.0) * hp];
        for j in 0..3 {
            let mut cs = [ZC; 4];
            for i in 0..4 {
                let mut p = [0.0f64; 3];
                p[j] = pvs[i];
                let pr = self.prep(p, l);
                let ps = self.pre_suf(p);
                let q = self.q_of(&pr.utp, pr.mp, false);
                cs[i] = self.readout(&q, &self.sigma_z(&pr, 1.0, &ps), j).1;
            }
            let dc = st5(cs[0], cs[1], cs[2], cs[3], hp);
            v[j] = a + ((-dc.im) / 3.0);
        }
        let r2 = ((l[0] * l[0]) + (l[1] * l[1])) + (l[2] * l[2]);
        let r5 = (r2 * r2) * r2.sqrt();
        v[3] = 1.0;
        for j in 0..3 { v[4 + j] = -(0.25 * (r2 - ((3.0 * l[j]) * l[j]))) / r5; }
        v[7] = a;
        let _ = cabs;
        PointY { v, hz, hp }
    }

    /// Route R's direction part on `b`'s rule: the 24 partials (`v`, and the tagged sums) and the count.
    pub fn dir(&self, b: &crate::beat2::Beat2, d: usize) -> ([f64; 24], i64) {
        let pts = match b.dir_points(d) { Some(p) => p, None => return ([0.0; 24], -2) };
        let mut part = [0.0f64; 24];
        for (l, w, tag) in &pts {
            let v = self.point(*l).v;
            for k in 0..8 {
                let wv = *w * v[k];
                part[k] = part[k] + wv;
                if *tag == 1 { part[8 + k] = part[8 + k] + wv; }
                if *tag == 2 { part[16 + k] = part[16 + k] + wv; }
            }
        }
        (part, pts.len() as i64)
    }
}

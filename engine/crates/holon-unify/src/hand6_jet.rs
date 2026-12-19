//! HAND-6's referee for `S` (`conformance/unify/HAND6_STAKE.md`, frozen, section 3): HAND-5's factored integrand
//! [`crate::hand5::pol_integrand_f`] made generic in its scalar type, so that at `q = t e` with `t` a truncated Taylor variable
//! ([`J2`], order 2) it returns the exact coefficient of `t^2`, the second-order jet in `q` along `e`. Every function is the f64
//! original's, line for line, with the scalar generic: `lorentz3`'s step, walk, scalar and link vertices and contact term, and
//! `hand5`'s mass, divided differences of `E`, filled projector and the assembled integrand. At `q = 0` every branch is on its
//! series side (`phi1` below `|z| = 1e-3`, `phi2` below `1e-2`, exact through `z^4`), the branches taken on the value part.
//! `hand6_checks` compares the f64 instance with `pol_integrand_f`.
use crate::lorentz3::{beat_list, beat_rev_list, slots_from_labels, Sub};
use std::ops::{Add, Div, Mul, Neg, Sub as SubOp};

/// A scalar the integrand can be evaluated in.
pub trait Sc: Copy + Add<Output = Self> + SubOp<Output = Self> + Mul<Output = Self> + Div<Output = Self> + Neg<Output = Self> {
    fn c(x: f64) -> Self;
    fn v(self) -> f64;
    fn sin(self) -> Self;
    fn cos(self) -> Self;
    fn sqrt(self) -> Self;
}

impl Sc for f64 {
    fn c(x: f64) -> f64 { x }
    fn v(self) -> f64 { self }
    fn sin(self) -> f64 { f64::sin(self) }
    fn cos(self) -> f64 { f64::cos(self) }
    fn sqrt(self) -> f64 { f64::sqrt(self) }
}

/// `a0 + a1 t + a2 t^2`, truncated after `t^2`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct J2(pub [f64; 3]);

impl Add for J2 { type Output = J2; fn add(self, o: J2) -> J2 { J2([self.0[0] + o.0[0], self.0[1] + o.0[1], self.0[2] + o.0[2]]) } }
impl SubOp for J2 { type Output = J2; fn sub(self, o: J2) -> J2 { J2([self.0[0] - o.0[0], self.0[1] - o.0[1], self.0[2] - o.0[2]]) } }
impl Neg for J2 { type Output = J2; fn neg(self) -> J2 { J2([-self.0[0], -self.0[1], -self.0[2]]) } }
impl Mul for J2 {
    type Output = J2;
    fn mul(self, o: J2) -> J2 {
        let (a, b) = (self.0, o.0);
        J2([a[0] * b[0], a[0] * b[1] + a[1] * b[0], a[0] * b[2] + a[1] * b[1] + a[2] * b[0]])
    }
}
impl Div for J2 {
    type Output = J2;
    fn div(self, o: J2) -> J2 {
        let (a, b) = (self.0, o.0);
        let q0 = a[0] / b[0];
        let q1 = (a[1] - q0 * b[1]) / b[0];
        let q2 = (a[2] - q0 * b[2] - q1 * b[1]) / b[0];
        J2([q0, q1, q2])
    }
}
impl Sc for J2 {
    fn c(x: f64) -> J2 { J2([x, 0.0, 0.0]) }
    fn v(self) -> f64 { self.0[0] }
    fn sin(self) -> J2 {
        let (s, c) = (self.0[0].sin(), self.0[0].cos());
        let (d1, d2) = (self.0[1], self.0[2]);
        J2([s, c * d1, c * d2 - 0.5 * s * d1 * d1])
    }
    fn cos(self) -> J2 {
        let (s, c) = (self.0[0].sin(), self.0[0].cos());
        let (d1, d2) = (self.0[1], self.0[2]);
        J2([c, -s * d1, -s * d2 - 0.5 * c * d1 * d1])
    }
    fn sqrt(self) -> J2 {
        let r0 = self.0[0].sqrt();
        let r1 = self.0[1] / (2.0 * r0);
        let r2 = (self.0[2] - r1 * r1) / (2.0 * r0);
        J2([r0, r1, r2])
    }
}

// ----- complex numbers and 2 by 2, 4 by 4 matrices over a scalar ------------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
pub struct Cg<T: Sc> { pub re: T, pub im: T }

impl<T: Sc> Cg<T> {
    pub fn new(re: T, im: T) -> Self { Cg { re, im } }
    pub fn r(re: f64, im: f64) -> Self { Cg { re: T::c(re), im: T::c(im) } }
    pub fn zero() -> Self { Self::r(0.0, 0.0) }
    pub fn one() -> Self { Self::r(1.0, 0.0) }
    pub fn exp_i(t: T) -> Self { Cg { re: t.cos(), im: t.sin() } }
    pub fn conj(self) -> Self { Cg { re: self.re, im: -self.im } }
    pub fn inv(self) -> Self {
        let n = self.re * self.re + self.im * self.im;
        Cg { re: self.re / n, im: -self.im / n }
    }
    pub fn scale(self, s: T) -> Self { Cg { re: self.re * s, im: self.im * s } }
}
impl<T: Sc> Add for Cg<T> { type Output = Self; fn add(self, o: Self) -> Self { Cg { re: self.re + o.re, im: self.im + o.im } } }
impl<T: Sc> SubOp for Cg<T> { type Output = Self; fn sub(self, o: Self) -> Self { Cg { re: self.re - o.re, im: self.im - o.im } } }
impl<T: Sc> Mul for Cg<T> {
    type Output = Self;
    fn mul(self, o: Self) -> Self { Cg { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re } }
}
impl<T: Sc> Neg for Cg<T> { type Output = Self; fn neg(self) -> Self { Cg { re: -self.re, im: -self.im } } }

#[derive(Clone, Copy, Debug)]
pub struct M2g<T: Sc> { pub m: [[Cg<T>; 2]; 2] }

impl<T: Sc> M2g<T> {
    pub fn zero() -> Self { M2g { m: [[Cg::zero(); 2]; 2] } }
    pub fn id() -> Self { M2g { m: [[Cg::one(), Cg::zero()], [Cg::zero(), Cg::one()]] } }
    pub fn sigma(a: usize) -> Self {
        let (z, o, i) = (Cg::zero(), Cg::one(), Cg::r(0.0, 1.0));
        match a {
            0 => M2g { m: [[z, o], [o, z]] },
            1 => M2g { m: [[z, -i], [i, z]] },
            _ => M2g { m: [[o, z], [z, -o]] },
        }
    }
    pub fn mul(self, o: Self) -> Self {
        let mut r = Self::zero();
        for i in 0..2 {
            for j in 0..2 {
                r.m[i][j] = self.m[i][0] * o.m[0][j] + self.m[i][1] * o.m[1][j];
            }
        }
        r
    }
    pub fn add(self, o: Self) -> Self {
        let mut r = self;
        for i in 0..2 { for j in 0..2 { r.m[i][j] = r.m[i][j] + o.m[i][j]; } }
        r
    }
    pub fn sub(self, o: Self) -> Self {
        let mut r = self;
        for i in 0..2 { for j in 0..2 { r.m[i][j] = r.m[i][j] - o.m[i][j]; } }
        r
    }
    pub fn sc(self, c: Cg<T>) -> Self {
        let mut r = self;
        for i in 0..2 { for j in 0..2 { r.m[i][j] = r.m[i][j] * c; } }
        r
    }
    pub fn adj(self) -> Self {
        M2g { m: [[self.m[0][0].conj(), self.m[1][0].conj()], [self.m[0][1].conj(), self.m[1][1].conj()]] }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct M4g<T: Sc> { pub m: [[Cg<T>; 4]; 4] }

impl<T: Sc> M4g<T> {
    pub fn zero() -> Self { M4g { m: [[Cg::zero(); 4]; 4] } }
    pub fn id() -> Self { let mut r = Self::zero(); for i in 0..4 { r.m[i][i] = Cg::one(); } r }
    pub fn mul(&self, o: &Self) -> Self {
        let mut r = Self::zero();
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = Cg::zero();
                for l in 0..4 { acc = acc + self.m[i][l] * o.m[l][j]; }
                r.m[i][j] = acc;
            }
        }
        r
    }
    pub fn add(&self, o: &Self) -> Self { let mut r = *self; for i in 0..4 { for j in 0..4 { r.m[i][j] = r.m[i][j] + o.m[i][j]; } } r }
    pub fn sub(&self, o: &Self) -> Self { let mut r = *self; for i in 0..4 { for j in 0..4 { r.m[i][j] = r.m[i][j] - o.m[i][j]; } } r }
    pub fn sc(&self, c: Cg<T>) -> Self { let mut r = *self; for i in 0..4 { for j in 0..4 { r.m[i][j] = r.m[i][j] * c; } } r }
    pub fn tr(&self) -> Cg<T> { self.m[0][0] + self.m[1][1] + self.m[2][2] + self.m[3][3] }
    pub fn cs(c: Cg<T>, s: Cg<T>) -> Self {
        let mut r = Self::zero();
        let mis = s * Cg::r(0.0, -1.0);
        for i in 0..4 { r.m[i][i] = c; }
        for t in 0..2 { r.m[t][2 + t] = mis; r.m[2 + t][t] = mis; }
        r
    }
}

// ----- lorentz3's routines, generic --------------------------------------------------------------------------------------------

fn step<T: Sc>(s: &Sub, c: T, order: u8) -> M2g<T> {
    let a = s.alpha;
    let ac = T::c(a) * c;
    let (cs, sn) = (ac.cos(), ac.sin());
    let x = M2g::id().sc(Cg::new(cs, T::c(0.0))).add(M2g::sigma(s.axis).sc(Cg::new(T::c(0.0), -sn)));
    match order {
        0 => x,
        1 => M2g::sigma(s.axis).mul(x).sc(Cg::r(0.0, -a)),
        _ => x.sc(Cg::r(-a * a, 0.0)),
    }
}

fn prod_with<T: Sc>(list: &[Sub], c: &[T], ord: &[u8]) -> M2g<T> {
    let mut r = M2g::id();
    for (t, s) in list.iter().enumerate() { r = r.mul(step(s, c[t], ord[t])); }
    r
}

fn add3<T: Sc>(a: [T; 3], b: [T; 3]) -> [T; 3] { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }

pub fn walk_matrix<T: Sc>(list: &[Sub], k: [T; 3]) -> M2g<T> {
    let mut r = M2g::id();
    for s in list { r = r.mul(step(s, k[s.axis], 0)); }
    r
}

pub fn vs_of<T: Sc>(m: M2g<T>) -> ([T; 3], T) {
    let h = T::c(0.5);
    let s = h * (m.m[0][0] + m.m[1][1]).re;
    let v0 = -(h * (m.m[0][1] + m.m[1][0]).im);
    let v1 = h * (m.m[1][0] - m.m[0][1]).re;
    let v2 = h * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

fn sub_terms<T: Sc>(list: &[Sub], q: [T; 3], k: [T; 3]) -> Vec<M2g<T>> {
    let n = list.len();
    let kq = add3(k, q);
    let mut pre = Vec::with_capacity(n + 1);
    pre.push(M2g::id());
    for t in 0..n { let nx = pre[t].mul(step(&list[t], kq[list[t].axis], 0)); pre.push(nx); }
    let mut suf = vec![M2g::id(); n + 1];
    for t in (0..n).rev() { suf[t] = step(&list[t], k[list[t].axis], 0).mul(suf[t + 1]); }
    (0..n).map(|s| { let a = list[s].axis; pre[s].mul(step(&list[s], k[a] + T::c(0.5) * q[a], 1)).mul(suf[s + 1]) }).collect()
}

fn vertex_spatial_l<T: Sc>(list: &[Sub], a: usize, q: [T; 3], k: [T; 3]) -> M2g<T> {
    let t = sub_terms(list, q, k);
    let mut tot = M2g::zero();
    for (s, sub) in list.iter().enumerate() { if sub.axis == a { tot = tot.add(t[s]); } }
    tot.sc(Cg::r(-1.0, 0.0))
}

fn contact_pair_l<T: Sc>(list: &[Sub], a: usize, q: [T; 3], k: [T; 3]) -> M2g<T> {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a).collect();
    let kc: Vec<T> = list.iter().map(|s| k[s.axis]).collect();
    let mut tot = M2g::zero();
    for &s in &slots {
        let mut ord = vec![0u8; n];
        ord[s] = 2;
        tot = tot.add(prod_with(list, &kc, &ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            for sg in [1.0, -1.0] {
                let sgt = T::c(sg);
                let kq = [k[0] + sgt * q[0], k[1] + sgt * q[1], k[2] + sgt * q[2]];
                let mut c = vec![T::c(0.0); n];
                let mut ord = vec![0u8; n];
                for t in 0..n { c[t] = if t < s || t > sp { k[list[t].axis] } else { kq[list[t].axis] }; }
                c[s] = k[a] + T::c(0.5) * sgt * q[a];
                c[sp] = k[a] + T::c(0.5) * sgt * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot
}

fn phi_static_vertex_l<T: Sc>(list: &[Sub], q: [T; 3], k: [T; 3]) -> M2g<T> {
    let kq = add3(k, q);
    let mut tot = M2g::zero();
    for &i in &slots_from_labels(list) {
        let mut r = M2g::id();
        for (t, s) in list.iter().enumerate() { r = r.mul(step(s, if t < i { kq[s.axis] } else { k[s.axis] }, 0)); }
        tot = tot.add(r);
    }
    tot.sc(Cg::r(0.0, -1.0))
}

fn phi_static_d2_l<T: Sc>(list: &[Sub], q: [T; 3], k: [T; 3]) -> M2g<T> {
    let slots = slots_from_labels(list);
    let mut tot = walk_matrix(list, k).sc(Cg::r(-(slots.len() as f64), 0.0));
    for (n, &i) in slots.iter().enumerate() {
        for &ip in &slots[n + 1..] {
            for sg in [1.0, -1.0] {
                let sgt = T::c(sg);
                let kq = [k[0] + sgt * q[0], k[1] + sgt * q[1], k[2] + sgt * q[2]];
                let mut r = M2g::id();
                for (t, s) in list.iter().enumerate() { r = r.mul(step(s, if t >= i && t < ip { kq[s.axis] } else { k[s.axis] }, 0)); }
                tot = tot.sub(r);
            }
        }
    }
    tot
}

// ----- hand5's carrier, generic (the staked carrier: no plants but P-Z1b's, which acts on phi1) -----------------------------------

/// The referee's plants (HAND6_STAKE section 4): P-Z1b drops the second-order part of `phi1`'s series.
#[derive(Clone, Copy, Debug, Default)]
pub struct JetPlant {
    pub phi1_no_z2: bool,
    /// HAND-8's form word (`engine/kernel/SPEC_HAND8_MASS.md` with amendment 1): `0` HAND-5's mass (every bit as before), `3` F3
    /// (`mu = K_b`), `5` F5 (`Gamma = -ln(1 - K_b)`); bit `0x100` is P-M0, the form's argument scaled by `1 + 1e-6`.
    pub form: i32,
}

fn phi1<T: Sc>(z: T, pl: JetPlant) -> Cg<T> {
    if z.v().abs() < 1e-3 {
        let z2 = z * z;
        let re = if pl.phi1_no_z2 { T::c(1.0) + z2 * z2 / T::c(120.0) } else { T::c(1.0) - z2 / T::c(6.0) + z2 * z2 / T::c(120.0) };
        Cg::new(re, z / T::c(2.0) - z * z2 / T::c(24.0))
    } else {
        (Cg::exp_i(z) - Cg::one()) * Cg::new(T::c(0.0), T::c(-1.0) / z)
    }
}

fn phi2<T: Sc>(z: T) -> Cg<T> {
    if z.v().abs() < 1e-2 {
        let z2 = z * z;
        Cg::new(T::c(1.0) - z2 / T::c(12.0) + z2 * z2 / T::c(360.0), z / T::c(3.0) - z * z2 / T::c(60.0))
    } else {
        let iz = Cg::new(T::c(0.0), z);
        (Cg::exp_i(z) - Cg::one() - iz) * (iz * iz).inv().scale(T::c(2.0))
    }
}

fn e1<T: Sc>(a: f64, x: T, y: T, pl: JetPlant) -> Cg<T> {
    Cg::exp_i(T::c(a) * x) * Cg::r(0.0, a) * phi1(T::c(a) * (y - x), pl)
}
fn e2<T: Sc>(a: f64, x: T, y: T) -> Cg<T> {
    Cg::exp_i(T::c(a) * x) * Cg::r(-a * a / 2.0, 0.0) * phi2(T::c(a) * (y - x))
}
fn f_of<T: Sc>(dp: Cg<T>, dm: Cg<T>) -> M4g<T> {
    let c = (dp + dm).scale(T::c(0.5));
    let s = (dp - dm) * Cg::r(0.0, -0.5);
    M4g::cs(c, s)
}
fn f_val<T: Sc>(x: T) -> M4g<T> { f_of(Cg::exp_i(T::c(0.5) * x), Cg::exp_i(T::c(-0.5) * x)) }
fn f_d1<T: Sc>(x: T, y: T, pl: JetPlant) -> M4g<T> { f_of(e1(0.5, x, y, pl), e1(-0.5, x, y, pl)) }
fn f_d2<T: Sc>(x: T, y: T) -> M4g<T> { f_of(e2(0.5, x, y), e2(-0.5, x, y)) }

fn mass<T: Sc>(lam: f64, k: [T; 3]) -> T {
    let mut g = T::c(0.0);
    for s in beat_list() { g = g + (T::c(1.0) - (T::c(2.0 * s.alpha) * k[s.axis]).cos()); }
    T::c(lam / 3.0) * g
}

fn m1<T: Sc>(lam: f64, a: usize, q: [T; 3], k: [T; 3]) -> T {
    let c = k[a] + T::c(0.5) * q[a];
    let mut acc = T::c(0.0);
    for s in beat_list().iter().filter(|s| s.axis == a) { acc = acc + T::c(2.0 * s.alpha) * (T::c(2.0 * s.alpha) * c).sin(); }
    T::c(-lam / 3.0) * acc
}

fn m2<T: Sc>(lam: f64, a: usize, k: [T; 3]) -> T {
    let mut acc = T::c(0.0);
    for s in beat_list().iter().filter(|s| s.axis == a) { acc = acc + T::c(4.0 * s.alpha * s.alpha) * (T::c(2.0 * s.alpha) * k[a]).cos(); }
    T::c(lam / 3.0) * acc
}

// ----- HAND-8's forms, generic in the scalar (`SPEC_HAND8_MASS.md` section 3; branches on the value part) -------------------------

fn atl_g<T: Sc>(z: T) -> T {
    let y = z * z;
    let mut acc = T::c(1.0 / 55.0);
    for i in (0..27usize).rev() { acc = acc * y + T::c(1.0 / ((2 * i + 1) as f64)); }
    acc
}
fn ln_g<T: Sc>(x: T) -> T { let z = (x - T::c(1.0)) / (x + T::c(1.0)); T::c(2.0) * z * atl_g(z) }
fn psi1_g<T: Sc>(u: T) -> T { (T::c(2.0) / (T::c(2.0) + u)) * atl_g(u / (T::c(2.0) + u)) }
fn psi2_g<T: Sc>(u: T) -> T {
    if u.v().abs() < 1e-2 {
        let mut acc = T::c(1.0 / 8.0);
        for c in [-1.0 / 7.0, 1.0 / 6.0, -1.0 / 5.0, 1.0 / 4.0, -1.0 / 3.0, 1.0 / 2.0] { acc = acc * u + T::c(c); }
        acc
    } else { (T::c(1.0) - psi1_g(u)) / u }
}
fn inv_fact(n: u32) -> f64 {
    let mut f = 1.0f64;
    for i in 2..=n { f = f * (i as f64); }
    1.0 / f
}
fn ph1_g<T: Sc>(z: T, ez: T) -> T {
    if z.v().abs() < 0.1 {
        let mut acc = T::c(inv_fact(11));
        for n in (0..10u32).rev() { acc = acc * z + T::c(inv_fact(n + 1)); }
        acc
    } else { (ez - T::c(1.0)) / z }
}
fn ph2_g<T: Sc>(z: T, ez: T) -> T {
    if z.v().abs() < 0.1 {
        let mut acc = T::c(inv_fact(12));
        for n in (0..10u32).rev() { acc = acc * z + T::c(inv_fact(n + 2)); }
        acc
    } else { (ez - T::c(1.0) - z) / (z * z) }
}
fn scale8(pl: JetPlant) -> f64 { if pl.form & 0x100 != 0 { 1.0 + 1e-6 } else { 1.0 } }
fn prod8<T: Sc>(k: [T; 3], sf: f64) -> T {
    let mut p = T::c(1.0);
    for s in beat_list() { p = p * ((T::c(2.0) + (T::c(2.0 * s.alpha) * k[s.axis] * T::c(sf)).cos()) / T::c(3.0)); }
    p
}
fn gamma8<T: Sc>(k: [T; 3], sf: f64) -> T {
    let mut g = T::c(0.0);
    for s in beat_list() { g = g - ln_g((T::c(2.0) + (T::c(2.0 * s.alpha) * k[s.axis] * T::c(sf)).cos()) / T::c(3.0)); }
    g
}
fn f1_f5<T: Sc>(a: usize, l: [T; 3], p: [T; 3], sf: f64) -> T {
    let mut acc = T::c(0.0);
    for s in beat_list().iter().filter(|s| s.axis == a) {
        let tw = T::c(2.0 * s.alpha);
        let cs = (tw * p[a] * T::c(sf)).cos();
        let sc = (tw * (p[a] + T::c(0.5) * l[a]) * T::c(sf)).sin();
        let sh = (tw * (T::c(0.5) * l[a]) * T::c(sf)).sin();
        let d = (T::c(2.0) / tw) * sh;
        let u = -(tw * d * sc) / (T::c(2.0) + cs);
        acc = acc + (-(tw * sc) / (T::c(2.0) + cs)) * psi1_g(u);
    }
    acc
}
fn f2_f5<T: Sc>(a: usize, l: [T; 3], p: [T; 3], sf: f64) -> T {
    let mut acc = T::c(0.0);
    for s in beat_list().iter().filter(|s| s.axis == a) {
        let tw = T::c(2.0 * s.alpha);
        let cs = (tw * p[a] * T::c(sf)).cos();
        let sh = (tw * (T::c(0.5) * l[a]) * T::c(sf)).sin();
        let d = (T::c(2.0) / tw) * sh;
        let sp = (tw * (p[a] + T::c(0.5) * l[a]) * T::c(sf)).sin();
        let sm = (tw * (p[a] - T::c(0.5) * l[a]) * T::c(sf)).sin();
        let vp = -(tw * sp) / (T::c(2.0) + cs);
        let vm = (tw * sm) / (T::c(2.0) + cs);
        acc = acc + (tw * tw * cs) / (T::c(2.0) + cs) + vp * vp * psi2_g(d * vp) + vm * vm * psi2_g(d * vm);
    }
    acc
}
fn kept_p(lam: f64, pl: JetPlant) -> Option<crate::kept9::KeptG> {
    if [9, 10, 11].contains(&(pl.form & 0xff)) { Some(crate::kept9::KeptG::new(pl.form, lam)) } else { None }
}
fn mass_p<T: Sc>(lam: f64, k: [T; 3], pl: JetPlant) -> T {
    if let Some(kg) = kept_p(lam, pl) { return kg.m(k); }
    let sf = scale8(pl);
    match pl.form & 0xff {
        0 => mass(lam, k),
        3 => T::c(lam) * (T::c(1.0) - prod8(k, sf)),
        5 => T::c(lam) * gamma8(k, sf),
        f => panic!("form {f}"),
    }
}
fn m1_p<T: Sc>(lam: f64, a: usize, l: [T; 3], p: [T; 3], pl: JetPlant) -> T {
    if let Some(kg) = kept_p(lam, pl) { return kg.m1(a, l, p); }
    let sf = scale8(pl);
    match pl.form & 0xff {
        0 => m1(lam, a, l, p),
        5 => T::c(lam) * f1_f5(a, l, p, sf),
        3 => {
            let pq = add3(p, l);
            let (pp, pql) = (prod8(p, sf), prod8(pq, sf));
            let dg = gamma8(pq, sf) - gamma8(p, sf);
            T::c(lam) * (pp * ph1_g(-dg, pql / pp)) * f1_f5(a, l, p, sf)
        }
        f => panic!("form {f}"),
    }
}
fn m2_p<T: Sc>(lam: f64, a: usize, l: [T; 3], p: [T; 3], pl: JetPlant) -> T {
    if let Some(kg) = kept_p(lam, pl) { return kg.m2(a, l, p); }
    let sf = scale8(pl);
    match pl.form & 0xff {
        0 => m2(lam, a, p),
        5 => T::c(lam) * f2_f5(a, l, p, sf),
        3 => {
            let pp = prod8(p, sf);
            let gp = gamma8(p, sf);
            let mut acc = pp * f2_f5(a, l, p, sf);
            for sg in [1.0f64, -1.0] {
                let sgt = T::c(sg);
                let qs = [sgt * l[0], sgt * l[1], sgt * l[2]];
                let pq = add3(p, qs);
                let nqs = [-qs[0], -qs[1], -qs[2]];
                let w = -(pp * ph2_g(-(gamma8(pq, sf) - gp), prod8(pq, sf) / pp));
                acc = acc + w * (f1_f5(a, nqs, pq, sf) * f1_f5(a, qs, p, sf));
            }
            T::c(lam) * acc
        }
        f => panic!("form {f}"),
    }
}

fn kron<T: Sc>(t: [[Cg<T>; 2]; 2], s: M2g<T>) -> M4g<T> {
    let mut r = M4g::zero();
    for b in 0..2 { for bp in 0..2 { for i in 0..2 { for j in 0..2 { r.m[2 * b + i][2 * bp + j] = t[b][bp] * s.m[i][j]; } } } }
    r
}
fn bdiag<T: Sc>(x: M2g<T>, y: M2g<T>) -> M4g<T> {
    let mut r = M4g::zero();
    for i in 0..2 { for j in 0..2 { r.m[i][j] = x.m[i][j]; r.m[2 + i][2 + j] = y.m[i][j]; } }
    r
}

fn filled_fm<T: Sc>(m: T, k: [T; 3]) -> (M4g<T>, Cg<T>) {
    let (v, s) = vs_of(walk_matrix(&beat_list(), k));
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn.v() > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [T::c(0.0), T::c(0.0), T::c(1.0)] };
    let (cm, sm) = (m.cos(), m.sin());
    let mut ns = M2g::zero();
    for a in 0..3 { ns = ns.add(M2g::sigma(a).sc(Cg::new(n[a], T::c(0.0)))); }
    let h = Cg::r(0.5, 0.0);
    let mut pf = M4g::zero();
    let mut sin_phi = T::c(0.0);
    for sg in [1.0f64, -1.0] {
        let pspin = M2g::id().add(ns.sc(Cg::r(sg, 0.0))).sc(h);
        let a = [s * sm, T::c(0.0), T::c(sg) * vn];
        let an = (a[0] * a[0] + a[2] * a[2]).sqrt();
        sin_phi = an;
        let u = if an.v() > 1e-14 { [a[0] / an, T::c(0.0), a[2] / an] } else { [T::c(0.0), T::c(0.0), T::c(sg)] };
        let qf = [[Cg::new(T::c(0.5) * (T::c(1.0) - u[2]), T::c(0.0)), Cg::new(T::c(-0.5) * u[0], T::c(0.0))],
                  [Cg::new(T::c(-0.5) * u[0], T::c(0.0)), Cg::new(T::c(0.5) * (T::c(1.0) + u[2]), T::c(0.0))]];
        pf = pf.add(&kron(qf, pspin));
    }
    (pf, Cg::new(cm * s, sin_phi))
}

fn d_vertex1<T: Sc>(field: usize, q: [T; 3], k: [T; 3]) -> M4g<T> {
    let (f, r) = (beat_list(), beat_rev_list());
    let (nq, nk) = ([-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]]);
    if field == 0 {
        bdiag(phi_static_vertex_l(&f, q, k), phi_static_vertex_l(&r, nq, nk))
    } else {
        let a = field - 1;
        bdiag(vertex_spatial_l(&f, a, q, k), vertex_spatial_l(&r, a, nq, nk).sc(Cg::r(-1.0, 0.0)))
    }
}
fn d_vertex2<T: Sc>(field: usize, q: [T; 3], k: [T; 3]) -> M4g<T> {
    let (f, r) = (beat_list(), beat_rev_list());
    let (nq, nk) = ([-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]]);
    if field == 0 {
        bdiag(phi_static_d2_l(&f, q, k), phi_static_d2_l(&r, nq, nk))
    } else {
        let a = field - 1;
        bdiag(contact_pair_l(&f, a, q, k), contact_pair_l(&r, a, nq, nk))
    }
}
fn d_val<T: Sc>(k: [T; 3]) -> M4g<T> {
    let u = walk_matrix(&beat_list(), k);
    bdiag(u, u.adj())
}

fn tr4<T: Sc>(a: &M4g<T>, b: &M4g<T>, c: &M4g<T>, d: &M4g<T>) -> Cg<T> { a.mul(b).mul(c).mul(d).tr() }

/// HAND-5's factored integrand (`hand5::pol_integrand_f` on the staked carrier), generic in the scalar; field 0 the scalar, `a + 1`
/// the link `A_a`. Returns the complex value.
pub fn pol_integrand_g<T: Sc>(lam: f64, field: usize, q: [T; 3], k: [T; 3], pl: JetPlant) -> Cg<T> {
    let mm = |p: [T; 3]| mass_p(lam, p, pl);
    let e = |p: [T; 3]| f_val(mm(p));
    let e1v = |qq: [T; 3], p: [T; 3]| -> M4g<T> {
        if field == 0 { return M4g::zero(); }
        let kq = add3(p, qq);
        f_d1(mm(p), mm(kq), pl).sc(Cg::new(m1_p(lam, field - 1, qq, p, pl), T::c(0.0)))
    };
    let e2v = |p: [T; 3]| -> M4g<T> {
        if field == 0 { return M4g::zero(); }
        let a = field - 1;
        let mk = mm(p);
        let mut t = f_d1(mk, mk, pl).sc(Cg::new(m2_p(lam, a, q, p, pl), T::c(0.0)));
        for sg in [1.0f64, -1.0] {
            let sgt = T::c(sg);
            let qs = [sgt * q[0], sgt * q[1], sgt * q[2]];
            let kq = add3(p, qs);
            let back = m1_p(lam, a, [-qs[0], -qs[1], -qs[2]], kq, pl);
            let out = m1_p(lam, a, qs, p, pl);
            t = t.add(&f_d2(mk, mm(kq)).sc(Cg::new(back * out, T::c(0.0))));
        }
        t
    };
    let (ek, dk) = (e(k), d_val(k));
    let (pf0, l0) = filled_fm(mm(k), k);
    let mut v2 = e2v(k).mul(&dk).mul(&ek).add(&ek.mul(&d_vertex2(field, q, k)).mul(&ek)).add(&ek.mul(&dk).mul(&e2v(k)));
    let mut outs = Vec::new();
    for sg in [1.0f64, -1.0] {
        let sgt = T::c(sg);
        let qs = [sgt * q[0], sgt * q[1], sgt * q[2]];
        let mq = [-qs[0], -qs[1], -qs[2]];
        let kq = add3(k, qs);
        let (ekq, dkq) = (e(kq), d_val(kq));
        let (eb, db) = (e1v(mq, kq), d_vertex1(field, mq, kq));
        let (eo, d_o) = (e1v(qs, k), d_vertex1(field, qs, k));
        v2 = v2.add(&eb.mul(&d_o).mul(&ek)).add(&eb.mul(&dkq).mul(&eo)).add(&ek.mul(&db).mul(&eo));
        let out = eo.mul(&dk).mul(&ek).add(&ekq.mul(&d_o).mul(&ek)).add(&ekq.mul(&dkq).mul(&eo));
        let back = eb.mul(&dkq).mul(&ekq).add(&ek.mul(&db).mul(&ekq)).add(&ek.mul(&dk).mul(&eb));
        outs.push((kq, out, back));
    }
    let ci = Cg::r(0.0, 1.0);
    let il0 = ci * l0.inv();
    let mut r = il0 * pf0.mul(&v2).tr();
    for (n, (kq, out, back)) in outs.iter().enumerate() {
        let (pfq, lq) = filled_fm(mm(*kq), *kq);
        let peq = M4g::id().sub(&pfq);
        r = r + il0 * tr4(&pf0, back, &peq, out) * (l0 - lq.conj()).inv();
        if n == 0 {
            r = r - ci * tr4(&pf0, back, &pfq, out) * (l0 * lq).inv();
        }
    }
    r
}

/// The exact coefficient of `q^2` of the integrand's real part along the unit axis `e`, at `k` (HAND6_STAKE section 2,
/// `[I_X]_2(k; e)`): the jet at `q = t e_e`.
pub fn jet_q2(lam: f64, field: usize, e: usize, k: [f64; 3], pl: JetPlant) -> f64 {
    let kj = [J2::c(k[0]), J2::c(k[1]), J2::c(k[2])];
    let mut q = [J2::c(0.0); 3];
    q[e] = J2([0.0, 1.0, 0.0]);
    pol_integrand_g(lam, field, q, kj, pl).re.0[2]
}

/// The f64 instance, for the check against `hand5::pol_integrand_f`.
pub fn pol_integrand_f64(lam: f64, field: usize, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
    let r = pol_integrand_g(lam, field, q, k, JetPlant::default());
    [r.re, r.im]
}

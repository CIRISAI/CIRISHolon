//! HAND-9's forms in any scalar (`engine/kernel/SPEC_HAND9_MASS.md`, the same algebra as the bit referee
//! `holon_kernel_ref::kept9`, written a second time): the kept reader's leak per beat `L` (`f = 9`, the read's turn `pi/60`
//! after every hop; `f = 10`, by size), its link vertices `m1_a`, `m2_a`, and `f = 11` (`-ln(1 - L)`). For the survey
//! (real and complex momenta) and the light referee's jets. Branches are taken on the value part.
use crate::hand6_jet::Sc;
use crate::lorentz3::beat_list;
use std::f64::consts::PI;

type Qg<T> = [T; 4];

fn qmul<T: Sc>(p: Qg<T>, q: Qg<T>) -> Qg<T> {
    [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
    ]
}

/// The kept beat's list started `r` frames later in time, matrix order (start 0 is `beat_list()`).
pub fn list_from(r: usize) -> Vec<(usize, f64)> {
    let time: Vec<(usize, f64)> = beat_list().iter().rev().map(|s| (s.axis, s.alpha)).collect();
    let mut t2 = Vec::with_capacity(15);
    for f in 0..3 {
        let fr = (f + r) % 3;
        t2.extend_from_slice(&time[5 * fr..5 * fr + 5]);
    }
    t2.into_iter().rev().collect()
}

/// One kept form: `form` 9, 10 or 11, the strength inside the reads, P-K0 the turn scaled by `1 + 1e-6`.
#[derive(Clone, Debug)]
pub struct KeptG {
    pub form: i32,
    pub lam: f64,
    pub pk0: bool,
    pub list: Vec<(usize, f64)>,
}

impl KeptG {
    pub fn new(form: i32, lam: f64) -> KeptG {
        KeptG { form: form & 0xff, lam, pk0: form & 0x100 != 0, list: list_from(0) }
    }
    fn th(&self, t: usize) -> f64 {
        let tw = 2.0 * self.list[t].1;
        let th = if self.form == 10 { self.lam * ((PI / 72.0) * tw) } else { self.lam * (PI / 60.0) };
        if self.pk0 { th * (1.0 + 1e-6) } else { th }
    }
    fn product<T: Sc>(&self, sg: f64, mom: &[[T; 3]; 15], ins: &[bool; 15]) -> Qg<T> {
        let nn = 1.0 / 3f64.sqrt();
        let mut a: Option<Qg<T>> = None;
        for t in 0..15 {
            let th = self.th(t);
            let e = (sg * th.sin()) * nn;
            let eq = [T::c(th.cos()), T::c(-e), T::c(-e), T::c(-e)];
            let (ax, al) = self.list[t];
            let x = T::c(al) * mom[t][ax];
            let (s, c) = (x.sin(), x.cos());
            let z = T::c(0.0);
            let mut r = [z, z, z, z];
            if ins[t] {
                r[0] = T::c(-0.5) * s;
                r[1 + ax] = T::c(0.5) * c;
            } else {
                r[0] = c;
                r[1 + ax] = s;
            }
            let g = qmul(eq, r);
            a = Some(match a { None => g, Some(a) => qmul(a, g) });
        }
        a.unwrap()
    }
    fn part<T: Sc>(a: &Qg<T>, x: usize) -> T {
        if x == 0 { a[0] } else { (a[1] + a[2] + a[3]) * T::c(1.0 / 3f64.sqrt()) }
    }
    pub fn w<T: Sc>(&self, sg: f64, p: [T; 3]) -> Qg<T> {
        self.product(sg, &[p; 15], &[false; 15])
    }
    fn t1<T: Sc>(&self, sg: f64, t: usize, l: [T; 3], p: [T; 3]) -> Qg<T> {
        let half = [p[0] + T::c(0.5) * l[0], p[1] + T::c(0.5) * l[1], p[2] + T::c(0.5) * l[2]];
        let full = add(p, l);
        let mut mom = [p; 15];
        let mut ins = [false; 15];
        for i in 0..15 {
            mom[i] = if i > t { p } else if i == t { half } else { full };
        }
        ins[t] = true;
        self.product(sg, &mom, &ins)
    }
    fn t2<T: Sc>(&self, sg: f64, t: usize, u: usize, l: [T; 3], p: [T; 3]) -> Qg<T> {
        let nl = neg(l);
        let (e, f, ye, yf) = if t > u { (t, u, l, nl) } else { (u, t, nl, l) };
        let at_e = [p[0] + T::c(0.5) * ye[0], p[1] + T::c(0.5) * ye[1], p[2] + T::c(0.5) * ye[2]];
        let mid = add(p, ye);
        let at_f = [mid[0] + T::c(0.5) * yf[0], mid[1] + T::c(0.5) * yf[1], mid[2] + T::c(0.5) * yf[2]];
        let mut mom = [p; 15];
        let mut ins = [false; 15];
        for i in 0..15 {
            mom[i] = if i > e { p } else if i == e { at_e } else if i > f { mid } else if i == f { at_f } else { p };
        }
        ins[e] = true;
        ins[f] = true;
        self.product(sg, &mom, &ins)
    }
    fn on_axis(&self, a: usize) -> Vec<usize> {
        (0..15).filter(|&t| self.list[t].0 == a).collect()
    }
    fn vx<T: Sc>(&self, sg: f64, x: usize, a: usize, l: [T; 3], p: [T; 3]) -> T {
        let mut acc = T::c(0.0);
        for t in self.on_axis(a) {
            acc = acc + T::c(2.0 * self.list[t].1) * Self::part(&self.t1(sg, t, l, p), x);
        }
        acc
    }
    /// The leak `L(p)` (form 9 or 10; form 11 reads form 9's).
    pub fn leak<T: Sc>(&self, p: [T; 3]) -> T {
        let mut c = T::c(0.0);
        for sg in [1.0f64, -1.0] {
            let a = self.w(sg, p);
            let (d1, d2, d3) = (a[2] - a[3], a[3] - a[1], a[1] - a[2]);
            c = c + d1 * d1 + d2 * d2 + d3 * d3;
        }
        c / T::c(6.0)
    }
    fn m1_kept<T: Sc>(&self, a: usize, l: [T; 3], p: [T; 3]) -> T {
        let pl = add(p, l);
        let nl = neg(l);
        let mut acc = T::c(0.0);
        for sg in [1.0f64, -1.0] {
            let (w0, w1) = (self.w(sg, p), self.w(sg, pl));
            for x in 0..2 {
                acc = acc + (Self::part(&w0, x) + Self::part(&w1, x)) * (self.vx(sg, x, a, l, p) + self.vx(sg, x, a, nl, pl));
            }
        }
        T::c(0.25) * acc
    }
    fn m2_kept<T: Sc>(&self, a: usize, l: [T; 3], p: [T; 3]) -> T {
        let hops = self.on_axis(a);
        let mut acc = T::c(0.0);
        let mut w2 = 0.0f64;
        for &t in &hops {
            let tw = 2.0 * self.list[t].1;
            w2 += tw * tw;
        }
        for sg in [1.0f64, -1.0] {
            let w0 = self.w(sg, p);
            for x in 0..2 {
                let x0 = Self::part(&w0, x);
                let mut y2 = T::c(0.0);
                for &t in &hops {
                    for &u in &hops {
                        if u == t {
                            continue;
                        }
                        let tt = (2.0 * self.list[t].1) * (2.0 * self.list[u].1);
                        y2 = y2 + T::c(tt) * Self::part(&self.t2(sg, t, u, l, p), x);
                    }
                }
                y2 = y2 + T::c(-0.25 * w2) * x0;
                let mut pp = T::c(0.0);
                for sig in [1.0f64, -1.0] {
                    let sl = [T::c(sig) * l[0], T::c(sig) * l[1], T::c(sig) * l[2]];
                    let psl = add(p, sl);
                    let v1 = self.vx(sg, x, a, sl, p);
                    let v2 = self.vx(sg, x, a, neg(sl), psl);
                    pp = pp + v1 * v1 + v2 * v2;
                }
                acc = acc + x0 * y2 + T::c(0.25) * pp;
            }
        }
        -acc
    }
    fn base(&self) -> KeptG {
        KeptG { form: 9, lam: self.lam, pk0: self.pk0, list: self.list.clone() }
    }
    pub fn m<T: Sc>(&self, p: [T; 3]) -> T {
        match self.form {
            9 | 10 => self.leak(p),
            11 => gam(self.leak(p)),
            f => panic!("kept9: form {f}"),
        }
    }
    pub fn m1<T: Sc>(&self, a: usize, l: [T; 3], p: [T; 3]) -> T {
        match self.form {
            9 | 10 => self.m1_kept(a, l, p),
            11 => {
                let b = self.base();
                g1(b.leak(p), b.leak(add(p, l))) * b.m1_kept(a, l, p)
            }
            f => panic!("kept9: form {f}"),
        }
    }
    pub fn m2<T: Sc>(&self, a: usize, l: [T; 3], p: [T; 3]) -> T {
        match self.form {
            9 | 10 => self.m2_kept(a, l, p),
            11 => {
                let b = self.base();
                let lp = b.leak(p);
                let mut acc = b.m2_kept(a, l, p) / (T::c(1.0) - lp);
                for sig in [1.0f64, -1.0] {
                    let sl = [T::c(sig) * l[0], T::c(sig) * l[1], T::c(sig) * l[2]];
                    let psl = add(p, sl);
                    acc = acc + g2(lp, b.leak(psl)) * (b.m1_kept(a, neg(sl), psl) * b.m1_kept(a, sl, p));
                }
                acc
            }
            f => panic!("kept9: form {f}"),
        }
    }
}

fn add<T: Sc>(p: [T; 3], q: [T; 3]) -> [T; 3] {
    [p[0] + q[0], p[1] + q[1], p[2] + q[2]]
}
fn neg<T: Sc>(p: [T; 3]) -> [T; 3] {
    [-p[0], -p[1], -p[2]]
}
fn atl<T: Sc>(z: T) -> T {
    let y = z * z;
    let mut acc = T::c(1.0 / 55.0);
    for i in (0..27usize).rev() {
        acc = acc * y + T::c(1.0 / ((2 * i + 1) as f64));
    }
    acc
}
fn psi1<T: Sc>(u: T) -> T {
    (T::c(2.0) / (T::c(2.0) + u)) * atl(u / (T::c(2.0) + u))
}
fn psi2<T: Sc>(u: T) -> T {
    if u.v().abs() < 1e-2 {
        let mut acc = T::c(1.0 / 8.0);
        for c in [-1.0 / 7.0, 1.0 / 6.0, -1.0 / 5.0, 1.0 / 4.0, -1.0 / 3.0, 1.0 / 2.0] {
            acc = acc * u + T::c(c);
        }
        acc
    } else {
        (T::c(1.0) - psi1(u)) / u
    }
}
/// `ln x` for `x` of positive value part: `x = 2^e y`, `y` near 1.
fn lnq<T: Sc>(x: T) -> T {
    let e = x.v().log2().round();
    let y = x * T::c((-e).exp2());
    let z = (y - T::c(1.0)) / (y + T::c(1.0));
    T::c(e * std::f64::consts::LN_2) + T::c(2.0) * z * atl(z)
}
fn gam<T: Sc>(l: T) -> T {
    if l.v() <= 0.5 { l * psi1(-l) } else { -lnq(T::c(1.0) - l) }
}
fn g1<T: Sc>(a: T, b: T) -> T {
    let u = (a - b) / (T::c(1.0) - a);
    if u.v().abs() < 0.5 { psi1(u) / (T::c(1.0) - a) } else { (lnq(T::c(1.0) - a) - lnq(T::c(1.0) - b)) / (b - a) }
}
fn g2<T: Sc>(a: T, b: T) -> T {
    let u = (a - b) / (T::c(1.0) - a);
    if u.v().abs() < 0.5 { psi2(u) / ((T::c(1.0) - a) * (T::c(1.0) - a)) } else { (g1(a, b) - T::c(1.0) / (T::c(1.0) - a)) / (b - a) }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn forms_agree_with_their_definitions() {
        let k = KeptG::new(9, 1.0);
        let p = [0.3f64, -1.1, 0.7];
        for a in 0..3 {
            let h = 1e-4;
            let mut pp = p;
            pp[a] += h;
            let mut pm = p;
            pm[a] -= h;
            let d1 = (k.m(pp) - k.m(pm)) / (2.0 * h);
            assert!((k.m1(a, [0.0; 3], p) + d1).abs() < 1e-7);
        }
        let k11 = KeptG::new(11, 1.0);
        let pi = PI;
        for q in [[0.3, -1.1, 0.7], [pi, 0.75 * pi, -0.5 * pi]] {
            let l = k.m(q);
            assert!((k11.m(q) - (-(1.0 - l).ln())).abs() < 1e-13);
        }
    }
}

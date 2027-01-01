//! The bit referee of HAND-9's forms (`engine/kernel/SPEC_HAND9_MASS.md`): the kept reader's leak per beat as the mass
//! (`f = 9`, the read's turn `pi/60` after every hop; `f = 10`, the turn by size), its link vertices `m1_a`, `m2_a`, and
//! `f = 11` (`-ln(1 - L)`), over a hop list `(axis, alpha)` in matrix order with the instrument's own `sincos`. No `mul_add`;
//! every sum in the order the contract writes it.

use crate::mass8::{ln_k, psi1, psi2};

pub const FORM_K9: i32 = 9;
pub const FORM_K10: i32 = 10;
pub const FORM_K11: i32 = 11;

/// The referee's switches for the stake's plants (never in a kernel; SPEC_HAND9_MASS section 4).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct KeptPlants {
    /// P-K1a: `m1_a` from the one-sided routing.
    pub k1a: bool,
    /// P-K1b: the cross terms between hops dropped from `X_2`.
    pub k1b: bool,
    /// P-K2: the read's axis `(1, 1, 0) / sqrt 2`.
    pub k2: bool,
    /// P-K4: the read `pi/12` after the fifth hop of each frame in time, none between.
    pub k4: bool,
    /// Not a plant: the reversed carrier's own mass, with the hop list reversed by the caller: every read before its hop, the
    /// antiparticle's step order. Conjugating the forward product gives `m_rev(p) = m(-p)` on every kept form (HAND9_AMEND3
    /// section 4 item 10). The point's bit `0x10` leaves the mass on the forward beat.
    pub rev: bool,
}

type Q = [f64; 4];

#[inline]
pub fn qmul(p: Q, q: Q) -> Q {
    [
        (((p[0] * q[0]) - (p[1] * q[1])) - (p[2] * q[2])) - (p[3] * q[3]),
        (((p[0] * q[1]) + (p[1] * q[0])) + (p[2] * q[3])) - (p[3] * q[2]),
        (((p[0] * q[2]) - (p[1] * q[3])) + (p[2] * q[0])) + (p[3] * q[1]),
        (((p[0] * q[3]) + (p[1] * q[2])) - (p[2] * q[1])) + (p[3] * q[0]),
    ]
}

/// `ln x` for normal `x > 0` (SPEC_HAND9_MASS section 3, `lnq`).
pub fn lnq(x: f64) -> f64 {
    let bits = x.to_bits() as i64;
    let mut e = ((bits >> 52) & 0x7ff) - 1023;
    let mut y = f64::from_bits(((bits & 0x000f_ffff_ffff_ffff) | 0x3ff0_0000_0000_0000) as u64);
    if y > f64::sqrt(2.0) {
        y = 0.5 * y;
        e = e + 1;
    }
    ((e as f64) * f64::from_bits(0x3FE6_2E42_FEFA_39EF)) + ln_k(y)
}

/// One kept form over a hop list.
pub struct Kept9<'a> {
    /// `9`, `10` or `11` (the form, without the plant bit)
    pub form: i32,
    pub lam: f64,
    /// P-K0: the read's turn scaled by `1 + 1e-6`
    pub plant_pk0: bool,
    pub plants: KeptPlants,
    /// matrix order
    pub list: &'a [(usize, f64)],
    pub sincos: fn(f64) -> (f64, f64),
}

impl<'a> Kept9<'a> {
    fn nn(&self) -> f64 {
        1.0 / f64::sqrt(3.0)
    }
    /// The read's `(st, ct)` after hop `t` (matrix index).
    fn read_sc(&self, t: usize) -> (f64, f64) {
        let pi = std::f64::consts::PI;
        let tw = 2.0 * self.list[t].1;
        let mut th = if self.plants.k4 {
            // in time order the hops are 14 - t; the fifth hop of a frame in time is time index 4, 9, 14, i.e. t = 10, 5, 0
            if t % 5 == 0 { self.lam * (pi / 12.0) } else { 0.0 }
        } else if self.form == FORM_K10 {
            self.lam * ((pi / 72.0) * tw)
        } else {
            self.lam * (pi / 60.0)
        };
        if self.plant_pk0 {
            th = th * (1.0 + 1e-6);
        }
        (self.sincos)(th)
    }
    fn read_q(&self, t: usize, sg: f64) -> Q {
        let (st, ct) = self.read_sc(t);
        if self.plants.k2 {
            let e = (sg * st) / f64::sqrt(2.0);
            [ct, -e, -e, 0.0]
        } else {
            let e = (sg * st) * self.nn();
            [ct, -e, -e, -e]
        }
    }
    /// `X(A)`: `S` (x = 0) or `N` (x = 1).
    fn part(&self, a: &Q, x: usize) -> f64 {
        if x == 0 {
            a[0]
        } else if self.plants.k2 {
            (a[1] + a[2]) / f64::sqrt(2.0)
        } else {
            ((a[1] + a[2]) + a[3]) * self.nn()
        }
    }
    fn hop_f(&self, e: &Q, t: usize, x: f64, ins: bool) -> Q {
        let (ax, al) = self.list[t];
        let (s, c) = (self.sincos)(al * x);
        let mut r = [0.0f64; 4];
        if ins {
            r[0] = (-0.5) * s;
            r[1 + ax] = 0.5 * c;
        } else {
            r[0] = c;
            r[1 + ax] = s;
        }
        if self.plants.rev { qmul(r, *e) } else { qmul(*e, r) }
    }
    /// The product over a routing: `mom[t]` the momentum vector of hop `t`, `ins[t]` whether it carries the insertion.
    fn product(&self, sg: f64, mom: &[[f64; 3]; 15], ins: &[bool; 15]) -> Q {
        let mut a = [0.0f64; 4];
        for t in 0..15 {
            let e = self.read_q(t, sg);
            let g = self.hop_f(&e, t, mom[t][self.list[t].0], ins[t]);
            a = if t == 0 { g } else { qmul(a, g) };
        }
        a
    }
    fn w(&self, sg: f64, p: [f64; 3]) -> Q {
        self.product(sg, &[p; 15], &[false; 15])
    }
    /// `T_t(l, p)`.
    fn t1(&self, sg: f64, t: usize, l: [f64; 3], p: [f64; 3]) -> Q {
        let half = [p[0] + (0.5 * l[0]), p[1] + (0.5 * l[1]), p[2] + (0.5 * l[2])];
        let full = add(p, l);
        let mut mom = [p; 15];
        let mut ins = [false; 15];
        for i in 0..15 {
            mom[i] = if i > t { p } else if i == t { half } else { full };
        }
        ins[t] = true;
        self.product(sg, &mom, &ins)
    }
    /// `T_{t,u}(l, p)`: `t` carries `+l`, `u` carries `-l`.
    fn t2(&self, sg: f64, t: usize, u: usize, l: [f64; 3], p: [f64; 3]) -> Q {
        let nl = neg(l);
        let (e, f, ye, yf) = if t > u { (t, u, l, nl) } else { (u, t, nl, l) };
        let at_e = [p[0] + (0.5 * ye[0]), p[1] + (0.5 * ye[1]), p[2] + (0.5 * ye[2])];
        let mid = add(p, ye);
        let at_f = [mid[0] + (0.5 * yf[0]), mid[1] + (0.5 * yf[1]), mid[2] + (0.5 * yf[2])];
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
    fn tw(&self, t: usize) -> f64 {
        2.0 * self.list[t].1
    }
    /// `V_X(l, p)` on branch `sg`.
    fn vx(&self, sg: f64, x: usize, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for t in self.on_axis(a) {
            acc = acc + (self.tw(t) * self.part(&self.t1(sg, t, l, p), x));
        }
        acc
    }
    /// The leak `L(p)` of form 9 or 10 (form 11 reads form 9's).
    pub fn leak(&self, p: [f64; 3]) -> f64 {
        let mut c = [0.0f64; 2];
        for (i, sg) in [1.0f64, -1.0].into_iter().enumerate() {
            let a = self.w(sg, p);
            if self.plants.k2 {
                // |n' x v|^2 with n' = (1, 1, 0)/sqrt 2, times 3 so that L = (c+ + c-)/6 stays the leak
                let n = [1.0 / f64::sqrt(2.0), 1.0 / f64::sqrt(2.0), 0.0];
                let v = [a[1], a[2], a[3]];
                let cr = [(n[1] * v[2]) - (n[2] * v[1]), (n[2] * v[0]) - (n[0] * v[2]), (n[0] * v[1]) - (n[1] * v[0])];
                c[i] = 3.0 * (((cr[0] * cr[0]) + (cr[1] * cr[1])) + (cr[2] * cr[2]));
            } else {
                let (v1, v2, v3) = (a[1], a[2], a[3]);
                let (d1, d2, d3) = (v2 - v3, v3 - v1, v1 - v2);
                c[i] = ((d1 * d1) + (d2 * d2)) + (d3 * d3);
            }
        }
        (c[0] + c[1]) / 6.0
    }
    fn m1_kept(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let pl = add(p, l);
        let nl = neg(l);
        let mut acc = 0.0f64;
        for sg in [1.0f64, -1.0] {
            let (w0, w1) = (self.w(sg, p), self.w(sg, pl));
            for x in 0..2 {
                if self.plants.k1a {
                    acc = acc + ((self.part(&w0, x) + self.part(&w1, x)) * (2.0 * self.vx(sg, x, a, l, p)));
                } else {
                    acc = acc + ((self.part(&w0, x) + self.part(&w1, x)) * (self.vx(sg, x, a, l, p) + self.vx(sg, x, a, nl, pl)));
                }
            }
        }
        0.25 * acc
    }
    /// `m1_kept` with each hop's term weighted by its Ward momentum `Delta_t(l) = (2 / alpha_t) sin(alpha_t l_a / 2)`: summed over the
    /// axes it telescopes to `L(p) - L(p + l)` (HAND-5's G-W3). The gates' function; the instrument does not call it.
    fn m1_kept_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let (pl, nl) = (add(p, l), neg(l));
        let mut acc = 0.0f64;
        for sg in [1.0f64, -1.0] {
            let (w0, w1) = (self.w(sg, p), self.w(sg, pl));
            for x in 0..2 {
                let mut v = 0.0f64;
                for t in self.on_axis(a) {
                    let al = self.list[t].1;
                    let d = (2.0 / al) * (self.sincos)(al * (0.5 * l[a])).0;
                    v = v + ((d * self.tw(t)) * (self.part(&self.t1(sg, t, l, p), x) + self.part(&self.t1(sg, t, nl, pl), x)));
                }
                acc = acc + ((self.part(&w0, x) + self.part(&w1, x)) * v);
            }
        }
        0.25 * acc
    }
    fn m2_kept(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let hops = self.on_axis(a);
        let mut acc = 0.0f64;
        for sg in [1.0f64, -1.0] {
            let w0 = self.w(sg, p);
            for x in 0..2 {
                let x0 = self.part(&w0, x);
                let mut y2 = 0.0f64;
                if !self.plants.k1b {
                    for &t in &hops {
                        for &u in &hops {
                            if u == t {
                                continue;
                            }
                            y2 = y2 + ((self.tw(t) * self.tw(u)) * self.part(&self.t2(sg, t, u, l, p), x));
                        }
                    }
                }
                let mut w2 = 0.0f64;
                for &t in &hops {
                    w2 = w2 + (self.tw(t) * self.tw(t));
                }
                y2 = y2 + (((-0.25) * w2) * x0);
                let mut pp = 0.0f64;
                for sig in [1.0f64, -1.0] {
                    let sl = [sig * l[0], sig * l[1], sig * l[2]];
                    let psl = add(p, sl);
                    let v1 = self.vx(sg, x, a, sl, p);
                    pp = pp + (v1 * v1);
                    let v2 = self.vx(sg, x, a, neg(sl), psl);
                    pp = pp + (v2 * v2);
                }
                acc = acc + ((x0 * y2) + (0.25 * pp));
            }
        }
        -acc
    }
    fn kept_base(&self) -> Kept9<'a> {
        Kept9 { form: FORM_K9, lam: self.lam, plant_pk0: self.plant_pk0, plants: self.plants, list: self.list, sincos: self.sincos }
    }
    /// `m(p)`.
    pub fn m(&self, p: [f64; 3]) -> f64 {
        match self.form {
            FORM_K9 | FORM_K10 => self.leak(p),
            FORM_K11 => {
                let l = self.leak(p);
                if l <= 0.5 { l * psi1(-l) } else { -lnq(1.0 - l) }
            }
            f => panic!("kept9: form {f}"),
        }
    }
    /// `m1_a(l, p)`.
    pub fn m1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_K9 | FORM_K10 => self.m1_kept(a, l, p),
            FORM_K11 => {
                let b = self.kept_base();
                g1(b.leak(p), b.leak(add(p, l))) * b.m1_kept(a, l, p)
            }
            f => panic!("kept9: form {f}"),
        }
    }
    /// `m1_a(l, p)` with each hop's term weighted by its Ward momentum (HAND-5's G-W3 on the kept forms); the gates' alone.
    pub fn m1_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_K9 | FORM_K10 => self.m1_kept_ward(a, l, p),
            FORM_K11 => {
                let b = self.kept_base();
                g1(b.leak(p), b.leak(add(p, l))) * b.m1_kept_ward(a, l, p)
            }
            f => panic!("kept9: form {f}"),
        }
    }
    /// `m2_a(l, p)`.
    pub fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_K9 | FORM_K10 => self.m2_kept(a, l, p),
            FORM_K11 => {
                let b = self.kept_base();
                let lp = b.leak(p);
                let mut acc = (1.0 / (1.0 - lp)) * b.m2_kept(a, l, p);
                for sig in [1.0f64, -1.0] {
                    let sl = [sig * l[0], sig * l[1], sig * l[2]];
                    let psl = add(p, sl);
                    acc = acc + (g2(lp, b.leak(psl)) * (b.m1_kept(a, neg(sl), psl) * b.m1_kept(a, sl, p)));
                }
                acc
            }
            f => panic!("kept9: form {f}"),
        }
    }
}

/// `g[a, b]` for `g(x) = -ln(1 - x)`.
pub fn g1(a: f64, b: f64) -> f64 {
    let u = (a - b) / (1.0 - a);
    if u.abs() < 0.5 {
        psi1(u) / (1.0 - a)
    } else {
        (lnq(1.0 - a) - lnq(1.0 - b)) / (b - a)
    }
}

/// `g[a, a, b]` for `g(x) = -ln(1 - x)`.
pub fn g2(a: f64, b: f64) -> f64 {
    let u = (a - b) / (1.0 - a);
    if u.abs() < 0.5 {
        psi2(u) / ((1.0 - a) * (1.0 - a))
    } else {
        (g1(a, b) - (1.0 / (1.0 - a))) / (b - a)
    }
}

fn add(p: [f64; 3], q: [f64; 3]) -> [f64; 3] {
    [p[0] + q[0], p[1] + q[1], p[2] + q[2]]
}
fn neg(p: [f64; 3]) -> [f64; 3] {
    [-p[0], -p[1], -p[2]]
}

/// The hop list of `beat_list()` started `r` frames later in time (matrix order): in time order the frames are
/// `r, r + 1, r + 2`; `beat_list()` in matrix order is frames 0, 1, 2 of matrix order = time frames 2, 1, 0.
pub fn list_from(r: usize) -> Vec<(usize, f64)> {
    let base: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
    // time order: reverse of matrix order
    let time: Vec<(usize, f64)> = base.iter().rev().cloned().collect();
    let mut t2 = Vec::with_capacity(15);
    for f in 0..3 {
        let fr = (f + r) % 3;
        t2.extend_from_slice(&time[5 * fr..5 * fr + 5]);
    }
    t2.into_iter().rev().collect()
}

/// P-K3: the beat with the frames in time positions 1 and 2 swapped (matrix order).
pub fn list_pk3() -> Vec<(usize, f64)> {
    let base: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
    let time: Vec<(usize, f64)> = base.iter().rev().cloned().collect();
    let mut t2 = Vec::with_capacity(15);
    for fr in [0usize, 2, 1] {
        t2.extend_from_slice(&time[5 * fr..5 * fr + 5]);
    }
    t2.into_iter().rev().collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    fn sc(x: f64) -> (f64, f64) {
        (x.sin(), x.cos())
    }
    fn kept(form: i32, list: &[(usize, f64)]) -> Kept9<'_> {
        Kept9 { form, lam: 1.0, plant_pk0: false, plants: KeptPlants::default(), list, sincos: sc }
    }

    #[test]
    fn nodes_and_vertices() {
        let l0 = list_from(0);
        let k = kept(FORM_K9, &l0);
        let pi = std::f64::consts::PI;
        // KEPT_NODES.txt: (pi, pi, pi) 3.604e-5 at start 0; (pi/3) e_a 0.0977 .. 0.151
        let v = k.m([pi, pi, pi]);
        assert!((v - 3.604e-5).abs() < 5e-8, "{v}");
        assert!(k.m([0.0; 3]).abs() < 1e-30);
        // m1 at l = 0 against -d_a m, m2 at l = 0 against d_a^2 m
        let p = [0.3, -1.1, 0.7];
        for a in 0..3 {
            let h = 1e-4;
            let mut pp = p;
            pp[a] += h;
            let mut pm = p;
            pm[a] -= h;
            let d1 = (k.m(pp) - k.m(pm)) / (2.0 * h);
            let d2 = (k.m(pp) + k.m(pm) - 2.0 * k.m(p)) / (h * h);
            let m1 = k.m1(a, [0.0; 3], p);
            let m2 = k.m2(a, [0.0; 3], p);
            assert!((m1 + d1).abs() < 1e-7, "m1 {a} {m1} {d1}");
            assert!((m2 - d2).abs() < 1e-5, "m2 {a} {m2} {d2}");
            // Hermitian: m1(l, p) = m1(-l, p + l)
            let l = [0.2, -0.4, 0.3];
            let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
            let x = k.m1(a, l, p);
            let y = k.m1(a, [-l[0], -l[1], -l[2]], pl);
            assert!((x - y).abs() < 1e-14, "herm {x} {y}");
        }
        // form 11 against -ln(1 - L)
        let k11 = kept(FORM_K11, &l0);
        for q in [[0.3, -1.1, 0.7], [pi, 0.75 * pi, -0.5 * pi], [1e-3, 0.0, 2e-3]] {
            let lv = k.m(q);
            assert!((k11.m(q) - (-(1.0 - lv).ln())).abs() < 1e-14 * (1.0 + k11.m(q)), "{q:?}");
        }
        // start: m(T k, start 0) = m(k, start 1)
        let l1 = list_from(1);
        let k1 = kept(FORM_K9, &l1);
        let kk = [0.4, -1.3, 2.2];
        let tk = [kk[1], kk[2], kk[0]];
        assert!((k.m(tk) - k1.m(kk)).abs() < 1e-14, "{} {}", k.m(tk), k1.m(kk));
    }

    /// HAND9_AMEND3 section 4 item 10: the reversed carrier whole (the point's bit `0x10` and the mass on the reversed beat) at
    /// `(q, k)` is the forward carrier at `(-q, -k)`; the bit alone leaves the mass on the forward beat and is another carrier.
    #[test]
    fn reversed_carrier_takes_the_reversed_mass() {
        use crate::hand5::{pol_integrand5f_g, CARRIER_REV};
        let mut u: u64 = 0x4839_2027;
        let mut next = || {
            u = u.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            ((u >> 11) as f64 / (1u64 << 53) as f64 * 2.0 - 1.0) * std::f64::consts::PI
        };
        for form in [FORM_K9, FORM_K10, FORM_K11] {
            let (mut whole, mut bit) = (0.0f64, 0.0f64);
            for i in 0..12 {
                let k = [next(), next(), next()];
                let mut q = [0.0; 3];
                q[i % 3] = 0.05;
                for field in 0..4 {
                    let at = |pl: u32, q: [f64; 3], k: [f64; 3], rev: bool| {
                        pol_integrand5f_g(form, field, pl, 0.5, q, k, [0, 1, 2], KeptPlants { rev, ..Default::default() })
                    };
                    let f = at(0, neg(q), neg(k), false);
                    let sc = 1.0 + f[0].abs().max(f[1].abs());
                    let d = |v: [f64; 2]| (v[0] - f[0]).abs().max((v[1] - f[1]).abs()) / sc;
                    whole = whole.max(d(at(CARRIER_REV, q, k, true)));
                    bit = bit.max(d(at(CARRIER_REV, q, k, false)));
                }
            }
            println!("form {form}: whole {whole:.2e}, the bit alone {bit:.2e}");
            assert!(whole < 1e-11, "form {form}: {whole:e}");
            assert!(bit > 1e-3, "form {form}: {bit:e}");
        }
    }
}

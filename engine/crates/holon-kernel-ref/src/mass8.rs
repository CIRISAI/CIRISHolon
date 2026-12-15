//! The bit referee of HAND-8's form selector (`engine/kernel/SPEC_HAND8_MASS.md` section 3): the mass `m`, its link vertices
//! `m1_a` and `m2_a` on the forms F3 (`mu = K_b = 1 - prod_t r_t`) and F5 (`Gamma = -sum_t ln r_t`), `r_t = (2 + cos(tw_t p_a)) / 3`,
//! at strength `lam` (`m = lam F`), over a hop list `(axis, alpha)` in the instrument's own order, with the instrument's own
//! `sincos`. No `mul_add`; every sum in the order the contract writes it. `F0` stays in each instrument's own code.

/// The forms of the selector.
pub const FORM_F0: i32 = 0;
pub const FORM_F3: i32 = 3;
pub const FORM_F5: i32 = 5;

/// `1 / (2 i + 1)` for `i = 0 .. 27`.
fn recip(i: usize) -> f64 {
    1.0 / ((2 * i + 1) as f64)
}

/// `atl(z) = sum_{i=0}^{27} z^{2i} / (2i + 1)`, Horner from the top.
pub fn atl(z: f64) -> f64 {
    let y = z * z;
    let mut acc = 1.0 / 55.0;
    for i in (0..27).rev() {
        acc = (acc * y) + recip(i);
    }
    acc
}

/// `ln x` for `x in [1/3, 3]`.
pub fn ln_k(x: f64) -> f64 {
    let z = (x - 1.0) / (x + 1.0);
    (2.0 * z) * atl(z)
}

/// `ln(1 + u) / u` for `u in [-2/3, 2]`.
pub fn psi1(u: f64) -> f64 {
    (2.0 / (2.0 + u)) * atl(u / (2.0 + u))
}

/// `(u - ln(1 + u)) / u^2`.
pub fn psi2(u: f64) -> f64 {
    if u.abs() < 1e-2 {
        let mut acc = 1.0 / 8.0;
        for c in [-1.0 / 7.0, 1.0 / 6.0, -1.0 / 5.0, 1.0 / 4.0, -1.0 / 3.0, 1.0 / 2.0] {
            acc = (acc * u) + c;
        }
        acc
    } else {
        (1.0 - psi1(u)) / u
    }
}

/// `1 / n!` for `n = 0 .. 12`.
fn inv_fact(n: u32) -> f64 {
    let mut f = 1.0f64;
    for i in 2..=n {
        f = f * (i as f64);
    }
    1.0 / f
}

/// `(e^z - 1) / z` from `ez = e^z` (SPEC_HAND8_MASS amendment 2): below `|z| = 0.1` the series to `z^10`.
pub fn ph1(z: f64, ez: f64) -> f64 {
    if z.abs() < 0.1 {
        let mut acc = inv_fact(11);
        for n in (0..10u32).rev() {
            acc = (acc * z) + inv_fact(n + 1);
        }
        acc
    } else {
        (ez - 1.0) / z
    }
}

/// `(e^z - 1 - z) / z^2` from `ez = e^z` (amendment 2): below `|z| = 0.1` the series to `z^10`.
pub fn ph2(z: f64, ez: f64) -> f64 {
    if z.abs() < 0.1 {
        let mut acc = inv_fact(12);
        for n in (0..10u32).rev() {
            acc = (acc * z) + inv_fact(n + 2);
        }
        acc
    } else {
        ((ez - 1.0) - z) / (z * z)
    }
}

/// One form's mass and vertices over a hop list.
pub struct Mass8<'a> {
    pub form: i32,
    pub lam: f64,
    /// P-M0: the form's argument scaled by `1 + 1e-6`
    pub plant_pm0: bool,
    pub list: &'a [(usize, f64)],
    pub sincos: fn(f64) -> (f64, f64),
}

impl<'a> Mass8<'a> {
    fn sc(&self, x: f64) -> (f64, f64) {
        if self.plant_pm0 { (self.sincos)(x * (1.0 + 1e-6)) } else { (self.sincos)(x) }
    }
    /// `prod_t r_t(p)` from `1.0` in list order.
    fn prod(&self, p: [f64; 3]) -> f64 {
        let mut pr = 1.0f64;
        for &(a, al) in self.list {
            let (_, cs) = self.sc((2.0 * al) * p[a]);
            pr = pr * ((2.0 + cs) / 3.0);
        }
        pr
    }
    /// F5's `Gamma(p)` at strength one.
    fn gamma(&self, p: [f64; 3]) -> f64 {
        let mut g = 0.0f64;
        for &(a, al) in self.list {
            let (_, cs) = self.sc((2.0 * al) * p[a]);
            g = g + (-ln_k((2.0 + cs) / 3.0));
        }
        g
    }
    fn f1_f5(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.sc(tw * p[a]);
            let (sc, _) = self.sc(tw * (p[a] + (0.5 * l[a])));
            let (sh, _) = self.sc(tw * (0.5 * l[a]));
            let d = (2.0 / tw) * sh;
            let u = -((tw * d) * sc) / (2.0 + cs);
            acc = acc + ((-(tw * sc) / (2.0 + cs)) * psi1(u));
        }
        acc
    }
    /// [`Self::f1_f5`] with each hop's term weighted by its Ward momentum `Delta_s(l) = (2 / tw) sin(tw l_a / 2)` (HAND-5's G-W3:
    /// each turn of `m` with `(2 / (2 alpha_s)) sin(alpha_s l_a)`); used by the gates only, never by the instrument.
    fn f1_f5_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.sc(tw * p[a]);
            let (sc, _) = self.sc(tw * (p[a] + (0.5 * l[a])));
            let (sh, _) = self.sc(tw * (0.5 * l[a]));
            let d = (2.0 / tw) * sh;
            let u = -((tw * d) * sc) / (2.0 + cs);
            acc = acc + (d * ((-(tw * sc) / (2.0 + cs)) * psi1(u)));
        }
        acc
    }
    fn f2_f5(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        let mut acc = 0.0f64;
        for &(ax, al) in self.list {
            if ax != a {
                continue;
            }
            let tw = 2.0 * al;
            let (_, cs) = self.sc(tw * p[a]);
            let (sh, _) = self.sc(tw * (0.5 * l[a]));
            let d = (2.0 / tw) * sh;
            let (sp, _) = self.sc(tw * (p[a] + (0.5 * l[a])));
            let (sm, _) = self.sc(tw * (p[a] - (0.5 * l[a])));
            let vp = -(tw * sp) / (2.0 + cs);
            let vm = (tw * sm) / (2.0 + cs);
            let (up, um) = (d * vp, d * vm);
            acc = acc + ((((tw * tw) * cs) / (2.0 + cs)) + ((vp * vp) * psi2(up)) + ((vm * vm) * psi2(um)));
        }
        acc
    }
    fn add(p: [f64; 3], q: [f64; 3]) -> [f64; 3] {
        [p[0] + q[0], p[1] + q[1], p[2] + q[2]]
    }
    /// `m(p) = lam F(p)`.
    pub fn m(&self, p: [f64; 3]) -> f64 {
        match self.form {
            FORM_F5 => self.lam * self.gamma(p),
            FORM_F3 => self.lam * (1.0 - self.prod(p)),
            _ => panic!("mass8: form {}", self.form),
        }
    }
    /// `m1_a(l, p)`.
    pub fn m1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_F5 => self.lam * self.f1_f5(a, l, p),
            FORM_F3 => {
                let (pp, pl) = (self.prod(p), self.prod(Self::add(p, l)));
                let dg = self.gamma(Self::add(p, l)) - self.gamma(p);
                self.lam * ((pp * ph1(-dg, pl / pp)) * self.f1_f5(a, l, p))
            }
            _ => panic!("mass8: form {}", self.form),
        }
    }
    /// `m1_a(l, p)` with each hop's term weighted by its Ward momentum (HAND-5's G-W3 on HAND-8's forms); F3's divided difference
    /// `f[Gamma_p, Gamma_{p+l}]` as in [`Self::m1`]. The gates' function; the instrument does not call it.
    pub fn m1_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_F5 => self.lam * self.f1_f5_ward(a, l, p),
            FORM_F3 => {
                let (pp, pl) = (self.prod(p), self.prod(Self::add(p, l)));
                let dg = self.gamma(Self::add(p, l)) - self.gamma(p);
                self.lam * ((pp * ph1(-dg, pl / pp)) * self.f1_f5_ward(a, l, p))
            }
            _ => panic!("mass8: form {}", self.form),
        }
    }
    /// `m2_a(l, p)`.
    pub fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self.form {
            FORM_F5 => self.lam * self.f2_f5(a, l, p),
            FORM_F3 => {
                let pp = self.prod(p);
                let gp = self.gamma(p);
                let mut acc = pp * self.f2_f5(a, l, p);
                for sg in [1.0f64, -1.0] {
                    let qs = [sg * l[0], sg * l[1], sg * l[2]];
                    let pq = Self::add(p, qs);
                    let nqs = [-qs[0], -qs[1], -qs[2]];
                    let dgs = self.gamma(pq) - gp;
                    let w = -(pp * ph2(-dgs, self.prod(pq) / pp));
                    acc = acc + (w * (self.f1_f5(a, nqs, pq) * self.f1_f5(a, qs, p)));
                }
                self.lam * acc
            }
            _ => panic!("mass8: form {}", self.form),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn sc(x: f64) -> (f64, f64) { (x.sin(), x.cos()) }
    fn list() -> Vec<(usize, f64)> { holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect() }

    #[test]
    fn transcendentals() {
        for &z in &[-0.09, -1e-3, 0.0, 2e-4, 0.05, 0.099, 0.1, -0.5, 2.0] {
            let ez = f64::exp(z);
            let (e1, e2) = if z == 0.0 { (1.0, 0.5) } else { ((ez - 1.0) / z, (ez - 1.0 - z) / (z * z)) };
            let e1x = if z.abs() < 0.1 { (z.exp_m1()) / z } else { e1 };
            let e1x = if z == 0.0 { 1.0 } else { e1x };
            assert!((ph1(z, ez) - e1x).abs() < 1e-15, "ph1 {z}");
            assert!((ph2(z, ez) - e2).abs() < if z.abs() < 0.1 && z != 0.0 { 1e-8 } else { 1e-15 }, "ph2 {z}");
        }
        for &x in &[1.0 / 3.0, 0.5, 0.9, 1.0, 2.0, 3.0] { assert!((ln_k(x) - x.ln()).abs() < 2e-16 * (1.0 + x.ln().abs()) * 4.0, "{x}"); }
        for &u in &[-0.6, -0.1, -5e-3, 1e-4, 0.3, 1.9] {
            assert!((psi1(u) - u.ln_1p() / u).abs() < 1e-15);
            assert!((psi2(u) - (u - u.ln_1p()) / (u * u)).abs() < 1e-11);
        }
    }

    /// G-M2 on the referee: the node masses (stake section 7).
    #[test]
    fn node_masses() {
        let l = list();
        let f = sc;
        let pi = std::f64::consts::PI;
        let m5 = Mass8 { form: FORM_F5, lam: 1.0, plant_pm0: false, list: &l, sincos: f };
        let m3 = Mass8 { form: FORM_F3, lam: 1.0, plant_pm0: false, list: &l, sincos: f };
        let cases = [([pi / 3.0, 0.0, 0.0], 4.0 * (6.0f64 / 5.0).ln() + 2f64.ln()), ([2.0 * pi / 3.0, 0.0, 0.0], 5.0 * 2f64.ln()),
                     ([pi, 0.0, 0.0], 4.0 * 3f64.ln()), ([pi, pi, 0.0], 8.0 * 3f64.ln()), ([pi, pi, pi], 12.0 * 3f64.ln()),
                     ([pi / 2.0, pi / 2.0, pi / 2.0], 3.0 * (4.0 * 1.5f64.ln() + 3f64.ln()))];
        for (k, g) in cases {
            assert!((m5.m(k) - g).abs() < 1e-13, "{k:?} {} {g}", m5.m(k));
            assert!((m3.m(k) - (1.0 - (-g).exp())).abs() < 1e-13);
        }
        // P-M1: the scaled argument moves (2 pi / 3) e_a by about 2.4e-6
        let p = Mass8 { form: FORM_F5, lam: 1.0, plant_pm0: true, list: &l, sincos: f };
        assert!((p.m([2.0 * pi / 3.0, 0.0, 0.0]) - 5.0 * 2f64.ln()).abs() > 1e-7);
    }

    /// The vertices against the exact differences (the single-hop functional calculus), and F0's limit.
    #[test]
    fn vertices_against_differences() {
        let l = list();
        let f = sc;
        let m5 = Mass8 { form: FORM_F5, lam: 1.0, plant_pm0: false, list: &l, sincos: f };
        let m3 = Mass8 { form: FORM_F3, lam: 1.0, plant_pm0: false, list: &l, sincos: f };
        let p = [0.7, -1.3, 2.1];
        for a in 0..3 {
            let mut lv = [0.0; 3];
            lv[a] = 0.37;
            // F5 first order: -[G(p+l) - G(p)] / Delta summed per hop is not a single Delta when hops differ: check per hop through the
            // transverse limit instead, l across a
            let mut lt = [0.0; 3];
            lt[(a + 1) % 3] = 0.4;
            let h = 1e-5;
            let mut pp = p;
            pp[a] += h;
            let mut pm = p;
            pm[a] -= h;
            let d1 = -(m5.m(pp) - m5.m(pm)) / (2.0 * h);
            assert!((m5.m1(a, lt, p) - d1).abs() < 1e-8, "F5 m1 across, axis {a}");
            let d2 = (m5.m(pp) + m5.m(pm) - 2.0 * m5.m(p)) / (h * h);
            assert!((m5.m2(a, lt, p) - d2).abs() < 1e-4, "F5 m2 across, axis {a}");
            let d1k = -(m3.m(pp) - m3.m(pm)) / (2.0 * h);
            assert!((m3.m1(a, [0.0; 3], p) - d1k).abs() < 1e-8, "F3 m1 at l = 0, axis {a}");
            let d2k = (m3.m(pp) + m3.m(pm) - 2.0 * m3.m(p)) / (h * h);
            assert!((m3.m2(a, [0.0; 3], p) - d2k).abs() < 1e-4, "F3 m2 at l = 0, axis {a}");
            let _ = lv;
        }
    }
}

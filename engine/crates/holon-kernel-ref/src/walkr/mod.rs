//! SPEC_S1X amendment 2, lane R (the block lane): the referee. The bound functions of MOVING-READ-1's instrument (commit `0c74eddc`,
//! `moving_read.rs` and `held_reads.rs`'s `beat_from_n`) moved source for source with lane M's switch [`Mode`]:
//! - `Platform`: the platform's `sin`, `cos`, `exp` and the instrument's unreduced `C::cis(-q sigma)`, equal in bits to the frozen
//!   crate (XR2 (a));
//! - `Kernel`: L1's `l1_sincos`, S4's `exp_k` (`$a_exp`), and the phase reduced in integers (closed-list entries (1) and (5)),
//!   equal in bits to the kernel (XR1).
//! Every sine argument is checked (`|x| < 64`) before its call in both modes, through lane M's refusal flag.
pub mod record;

use crate::atom4;
use crate::walkx::quat::{mul, rot, Q};
pub use crate::walkx::trig::{clear_refused, planted, take_refused, Mode};
use std::f64::consts::PI;

#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct C {
    pub re: f64,
    pub im: f64,
}
impl C {
    pub const ZERO: C = C { re: 0.0, im: 0.0 };
    pub fn new(re: f64, im: f64) -> C {
        C { re, im }
    }
    pub fn conj(self) -> C {
        C { re: self.re, im: -self.im }
    }
    pub fn norm2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    pub fn scale(self, s: f64) -> C {
        C { re: self.re * s, im: self.im * s }
    }
}
impl std::ops::Add for C {
    type Output = C;
    fn add(self, o: C) -> C {
        C { re: self.re + o.re, im: self.im + o.im }
    }
}
impl std::ops::Sub for C {
    type Output = C;
    fn sub(self, o: C) -> C {
        C { re: self.re - o.re, im: self.im - o.im }
    }
}
impl std::ops::Mul for C {
    type Output = C;
    fn mul(self, o: C) -> C {
        C { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
}
impl std::ops::AddAssign for C {
    fn add_assign(&mut self, o: C) {
        self.re += o.re;
        self.im += o.im;
    }
}

pub type M2 = [[C; 2]; 2];

pub fn m2_mul(a: &M2, b: &M2) -> M2 {
    let mut r = [[C::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j];
        }
    }
    r
}
pub fn m2_dag(a: &M2) -> M2 {
    [[a[0][0].conj(), a[1][0].conj()], [a[0][1].conj(), a[1][1].conj()]]
}
pub fn m2_add(a: &M2, b: &M2) -> M2 {
    [[a[0][0] + b[0][0], a[0][1] + b[0][1]], [a[1][0] + b[1][0], a[1][1] + b[1][1]]]
}
pub fn m2_scale(a: &M2, s: C) -> M2 {
    [[a[0][0] * s, a[0][1] * s], [a[1][0] * s, a[1][1] * s]]
}
pub fn su2(q: Q) -> M2 {
    let (w, x, y, z) = (q[0], q[1], q[2], q[3]);
    [[C::new(w, -z), C::new(-y, -x)], [C::new(y, -x), C::new(w, z)]]
}
pub fn pauli_dot(n: [f64; 3]) -> M2 {
    [[C::new(n[2], 0.0), C::new(n[0], -n[1])], [C::new(n[0], n[1]), C::new(-n[2], 0.0)]]
}

/// `held_reads::split_place_n` at `4e24b016`.
pub fn split_place_n(place: f64, n: usize) -> (usize, f64) {
    let x = place.rem_euclid(n as f64);
    let mut i = x.floor() as usize;
    let mut f = x - i as f64;
    if f < 1e-12 {
        f = 0.0;
    } else if f > 1.0 - 1e-12 {
        f = 0.0;
        i += 1;
    }
    (i % n, f)
}

/// `held_reads::beat_from_n` at `4e24b016`, with the mode in `rot`.
pub fn beat_from_n(m: Mode, subs: &[(usize, f64)], k: [f64; 3], place: f64) -> Q {
    let n = subs.len();
    let h = |t: (usize, f64)| -> (usize, f64) { (t.0, k[t.0] * t.1 / 2.0) };
    let (i, f) = split_place_n(place, n);
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    if f > 0.0 {
        let si = h(subs[i]);
        acc = mul(rot(m, si.0, (1.0 - f) * si.1), acc);
        for j in 1..n {
            let t = h(subs[(i + j) % n]);
            acc = mul(rot(m, t.0, t.1), acc);
        }
        acc = mul(rot(m, si.0, f * si.1), acc);
    } else {
        for j in 0..n {
            let t = h(subs[(i + j) % n]);
            acc = mul(rot(m, t.0, t.1), acc);
        }
    }
    acc
}

/// `exp`: the platform's, or S4's `exp_k` (the kernel's `$a_exp`).
pub fn exp(m: Mode, x: f64) -> f64 {
    match m {
        Mode::Platform => x.exp(),
        Mode::Kernel => atom4::exp_k(x),
    }
}

/// `two_p(h) = 1 - e^-h`.
pub fn two_p(m: Mode, h: f64) -> f64 {
    1.0 - exp(m, -h)
}

/// The bits of `2.0 * PI` (amendment 2 section 1).
pub const TWO_PI_BITS: u64 = 0x401921FB54442D18;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Channel {
    A,
    Global,
    Diluted,
}

/// One block (the instrument's `Block`), in one mode.
#[derive(Clone)]
pub struct Block {
    pub mode: Mode,
    pub l: usize,
    pub k: [f64; 3],
    pub subs: Vec<(usize, f64)>,
    pub place: usize,
    pub qs: Vec<f64>,
    pub bq: Vec<M2>,
    pub sn: M2,
    pub n_axis: [f64; 3],
}

impl Block {
    pub fn new(mode: Mode, l: usize, k: [f64; 3], subs: Vec<(usize, f64)>, place: usize, n_axis: [f64; 3]) -> Block {
        let nq = 2 * l;
        let qs: Vec<f64> = (0..nq).map(|m| 2.0 * PI * m as f64 / l as f64).collect();
        let bq = qs.iter().map(|q| su2(beat_from_n(mode, &subs, [k[0] + q, k[1] + q, k[2] + q], place as f64))).collect();
        Block { mode, l, k, subs, place, qs, bq, sn: pauli_dot(n_axis), n_axis }
    }
    pub fn dim(&self) -> usize {
        2 * self.qs.len()
    }
    pub fn f(&self) -> f64 {
        1.0 / (2.0 * self.l as f64)
    }
    /// `phi(q) = f^(1/2) e^{-i q sigma}`, `sigma = sigma2 / 2`. Platform: the instrument's `C::cis(-q * sigma).scale(sf)`. Kernel:
    /// `r = (m sigma2) rem_euclid 2L` in integers, `x = -((TWO_PI f64(r)) / f64(2L))`, `(s, c) = l1_sincos(x)`, `(c sf, s sf)`.
    pub fn phi(&self, sigma2: i32) -> Vec<C> {
        let sf = self.f().sqrt();
        match self.mode {
            Mode::Platform => {
                // the instrument's unreduced phase; no argument check (the platform's cos and sin take any finite argument)
                let sigma = sigma2 as f64 / 2.0;
                let two_l = 2 * self.l as i64;
                let two_pi = f64::from_bits(TWO_PI_BITS);
                self.qs
                    .iter()
                    .enumerate()
                    .map(|(m, q)| {
                        let t = if planted("XR-P8") {
                            // plant XR-P8: platform mode reducing the phase in integers
                            let r = ((m as i64) * (sigma2 as i64)).rem_euclid(two_l);
                            -((two_pi * r as f64) / (two_l as f64))
                        } else {
                            -q * sigma
                        };
                        C::new(t.cos(), t.sin()).scale(sf)
                    })
                    .collect()
            }
            Mode::Kernel => {
                let two_l = 2 * self.l as i64;
                let two_pi = f64::from_bits(TWO_PI_BITS);
                (0..self.qs.len())
                    .map(|m| {
                        let r = ((m as i64) * (sigma2 as i64)).rem_euclid(two_l);
                        let x = -((two_pi * r as f64) / (two_l as f64));
                        let (s, c) = self.mode.sin_cos(x);
                        C::new(c, s).scale(sf)
                    })
                    .collect()
            }
        }
    }
    pub fn pure_vec(&self, psi: &[C]) -> Vec<C> {
        let n = self.dim();
        let mut rho = vec![C::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                rho[i * n + j] = psi[i] * psi[j].conj();
            }
        }
        rho
    }
    pub fn walk(&self, rho: &mut [C]) {
        let n = self.dim();
        let nq = self.qs.len();
        for i in 0..nq {
            let bi = self.bq[i];
            for j in 0..nq {
                let bj = m2_dag(&self.bq[j]);
                let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                let r = m2_mul(&m2_mul(&bi, &blk), &bj);
                rho[(2 * i) * n + 2 * j] = r[0][0];
                rho[(2 * i) * n + 2 * j + 1] = r[0][1];
                rho[(2 * i + 1) * n + 2 * j] = r[1][0];
                rho[(2 * i + 1) * n + 2 * j + 1] = r[1][1];
            }
        }
    }
    /// SPEC_S1X amendment 6: the read's axis set in place, `n_axis <- n`, `sn <- pauli_dot(n)`, in both modes; `B_q` untouched.
    pub fn set_axis(&mut self, n: [f64; 3]) {
        self.n_axis = n;
        self.sn = pauli_dot(n);
    }
    /// SPEC_S1X amendment 5, step 2: `A[2i + s][2j + t] = (PHI_i conj(PHI_j)) v_st`, `v = pauli_dot(n)`, as `one_read`'s `CMat`.
    pub fn kread_a(&self, sigma2: i32) -> holon_closure::one_read::CMat {
        let phi = self.phi(sigma2);
        let n = self.dim();
        let nq = self.qs.len();
        let v = pauli_dot(self.n_axis);
        let mut a = holon_closure::one_read::CMat::zeros(n);
        for i in 0..nq {
            for s in 0..2 {
                for j in 0..nq {
                    for t in 0..2 {
                        let p = phi[i] * phi[j].conj();
                        let x = p * v[s][t];
                        a.a[(2 * i + s) * n + 2 * j + t] = [x.re, x.im];
                    }
                }
            }
        }
        a
    }
    /// SPEC_S1X amendment 5, section 3: `one_read::apply(&one_read::kraus(&A, e)?, &RHO)`, `e = 2.0 * exp(-h) - 1.0` with the mode's
    /// `exp`. Returns `(A, [K0, K1])` (the scratch the kernel leaves at `T1`), or `kraus`'s refusal.
    #[allow(clippy::type_complexity)]
    pub fn kread(&self, rho: &mut [C], sigma2: i32, h: f64) -> Result<(holon_closure::one_read::CMat, [holon_closure::one_read::CMat; 2]), holon_closure::one_read::Refusal> {
        use holon_closure::one_read::{apply, kraus, CMat};
        let n = self.dim();
        let a = self.kread_a(sigma2);
        let e = 2.0 * exp(self.mode, -h) - 1.0;
        let k = kraus(&a, e)?;
        let r = CMat { n, a: rho.iter().map(|c| [c.re, c.im]).collect() };
        let o = apply(&k, &r);
        for (x, y) in rho.iter_mut().zip(&o.a) {
            *x = C::new(y[0], y[1]);
        }
        Ok((a, k))
    }
    pub fn read(&self, rho: &mut [C], ch: Channel, sigma2: i32, h: f64) {
        let n = self.dim();
        let nq = self.qs.len();
        let tp = two_p(self.mode, h);
        match ch {
            Channel::A => {
                let phi = self.phi(sigma2);
                let c = 1.0 - (1.0 - tp).sqrt();
                let mut a = vec![C::ZERO; 2 * n];
                let mut bm = vec![C::ZERO; n * 2];
                for i in 0..nq {
                    let pc = phi[i].conj();
                    for s in 0..2 {
                        for col in 0..n {
                            a[s * n + col] += pc * rho[(2 * i + s) * n + col];
                        }
                    }
                }
                for row in 0..n {
                    for j in 0..nq {
                        for s in 0..2 {
                            bm[row * 2 + s] += rho[row * n + 2 * j + s] * phi[j];
                        }
                    }
                }
                let mut m = [[C::ZERO; 2]; 2];
                for s in 0..2 {
                    for t in 0..2 {
                        let mut acc = C::ZERO;
                        for j in 0..nq {
                            acc += a[s * n + 2 * j + t] * phi[j];
                        }
                        m[s][t] = acc;
                    }
                }
                let sms = m2_mul(&m2_mul(&self.sn, &m), &self.sn);
                let core = m2_add(&m2_scale(&m, C::new(c * c, 0.0)), &m2_scale(&sms, C::new(tp, 0.0)));
                for i in 0..nq {
                    for s in 0..2 {
                        let r = 2 * i + s;
                        for j in 0..nq {
                            for t in 0..2 {
                                let col = 2 * j + t;
                                let pr = phi[i] * a[s * n + col];
                                let rp = bm[r * 2 + t] * phi[j].conj();
                                let ppp = phi[i] * core[s][t] * phi[j].conj();
                                rho[r * n + col] = rho[r * n + col] - (pr + rp).scale(c) + ppp;
                            }
                        }
                    }
                }
            }
            Channel::Global | Channel::Diluted => {
                let e = exp(self.mode, -h);
                let (al, be) = ((1.0 + e) / 2.0, (1.0 - e) / 2.0);
                let w = if ch == Channel::Global { 1.0 } else { self.f() };
                for i in 0..nq {
                    for j in 0..nq {
                        let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                        let ss = m2_mul(&m2_mul(&self.sn, &blk), &self.sn);
                        let g = m2_add(&m2_scale(&blk, C::new(al, 0.0)), &m2_scale(&ss, C::new(be, 0.0)));
                        let out = m2_add(&m2_scale(&blk, C::new(1.0 - w, 0.0)), &m2_scale(&g, C::new(w, 0.0)));
                        rho[(2 * i) * n + 2 * j] = out[0][0];
                        rho[(2 * i) * n + 2 * j + 1] = out[0][1];
                        rho[(2 * i + 1) * n + 2 * j] = out[1][0];
                        rho[(2 * i + 1) * n + 2 * j + 1] = out[1][1];
                    }
                }
            }
        }
    }
    pub fn read_deriv(&self, rho: &[C], ch: Channel, sigma2: i32) -> Vec<C> {
        let n = self.dim();
        let nq = self.qs.len();
        let mut out = vec![C::ZERO; n * n];
        match ch {
            Channel::A => {
                let phi = self.phi(sigma2);
                let mut p = vec![C::ZERO; n * n];
                for i in 0..nq {
                    for j in 0..nq {
                        for s in 0..2 {
                            p[(2 * i + s) * n + 2 * j + s] = phi[i] * phi[j].conj();
                        }
                    }
                }
                let mut sfull = vec![C::ZERO; n * n];
                for i in 0..nq {
                    for s in 0..2 {
                        for t in 0..2 {
                            sfull[(2 * i + s) * n + 2 * i + t] = self.sn[s][t];
                        }
                    }
                }
                let mm = |x: &[C], y: &[C]| -> Vec<C> {
                    let mut r = vec![C::ZERO; n * n];
                    for i in 0..n {
                        for kk in 0..n {
                            let xv = x[i * n + kk];
                            if xv.re == 0.0 && xv.im == 0.0 {
                                continue;
                            }
                            for j in 0..n {
                                r[i * n + j] += xv * y[kk * n + j];
                            }
                        }
                    }
                    r
                };
                let prho = mm(&p, rho);
                let rhop = mm(rho, &p);
                let ps = mm(&p, &sfull);
                let sp = mm(&sfull, &p);
                let psrsp = mm(&mm(&ps, rho), &sp);
                for i in 0..n * n {
                    out[i] = psrsp[i] - (prho[i] + rhop[i]).scale(0.5);
                }
            }
            Channel::Global | Channel::Diluted => {
                let w = if ch == Channel::Global { 1.0 } else { self.f() };
                for i in 0..nq {
                    for j in 0..nq {
                        let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                        let ss = m2_mul(&m2_mul(&self.sn, &blk), &self.sn);
                        for s in 0..2 {
                            for t in 0..2 {
                                out[(2 * i + s) * n + 2 * j + t] = (ss[s][t] - blk[s][t]).scale(0.5 * w);
                            }
                        }
                    }
                }
            }
        }
        out
    }
    pub fn fidelity_vec(&self, rho: &[C], psi: &[C]) -> f64 {
        let n = self.dim();
        let mut acc = C::ZERO;
        for i in 0..n {
            if psi[i].re == 0.0 && psi[i].im == 0.0 {
                continue;
            }
            let mut row = C::ZERO;
            for j in 0..n {
                row += rho[i * n + j] * psi[j];
            }
            acc += psi[i].conj() * row;
        }
        acc.re
    }
    pub fn kraus_period_vec(&self, v: &[C], i: usize, sigma2: i32, h: f64) -> Vec<C> {
        let nq = self.qs.len();
        let tp = two_p(self.mode, h);
        let phi = self.phi(sigma2);
        let mut a = [C::ZERO; 2];
        for j in 0..nq {
            for s in 0..2 {
                a[s] += phi[j].conj() * v[2 * j + s];
            }
        }
        let mut out = vec![C::ZERO; v.len()];
        if i == 0 {
            let c = 1.0 - (1.0 - tp).sqrt();
            for j in 0..nq {
                for s in 0..2 {
                    out[2 * j + s] = v[2 * j + s] - (phi[j] * a[s]).scale(c);
                }
            }
        } else {
            let sa = [self.sn[0][0] * a[0] + self.sn[0][1] * a[1], self.sn[1][0] * a[0] + self.sn[1][1] * a[1]];
            for j in 0..nq {
                for s in 0..2 {
                    out[2 * j + s] = (phi[j] * sa[s]).scale(tp.sqrt());
                }
            }
        }
        for j in 0..nq {
            let b = self.bq[j];
            let x = [out[2 * j], out[2 * j + 1]];
            out[2 * j] = b[0][0] * x[0] + b[0][1] * x[1];
            out[2 * j + 1] = b[1][0] * x[0] + b[1][1] * x[1];
        }
        out
    }
}

/// `block_vec`: spinor `u` at `q` index `qi`.
pub fn block_vec(n: usize, u: [C; 2], qi: usize) -> Vec<C> {
    let mut v = vec![C::ZERO; n];
    v[2 * qi] = u[0];
    v[2 * qi + 1] = u[1];
    v
}

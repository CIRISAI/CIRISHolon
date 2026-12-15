//! Lane L, the read's line open at both ends (`engine/kernel/SPEC_OPENL.md`): the referee of `f0_openl.wat`, bit for bit.
//! Every operation in the fragment's order; the transcendentals are the kernel's (`loop1::sincos` for `$l1_sincos`,
//! `atom4::exp_k` for `$a_exp`). A complex is `(re, im)`; index `2x + s` is half-cell `x`, spin `s`.
use crate::atom4::exp_k;
use crate::loop1;

/// The referee's plant (OL-BIT): `OPENL_PLANT=half cargo build ...` applies the shift's `0.5` before the sum in one entry.
pub const PLANT: Option<&str> = option_env!("OPENL_PLANT");

type M2 = [f64; 8];

#[inline]
fn cmul(ar: f64, ai: f64, br: f64, bi: f64) -> (f64, f64) {
    (ar * br - ai * bi, ar * bi + ai * br)
}
#[inline]
fn ent(xr: f64, xi: f64, yr: f64, yi: f64, zr: f64, zi: f64, wr: f64, wi: f64) -> (f64, f64) {
    let (pr, pi) = cmul(xr, xi, yr, yi);
    let (qr, qi) = cmul(zr, zi, wr, wi);
    (pr + qr, pi + qi)
}
/// `$r_m2mul`
pub fn m2mul(a: &M2, b: &M2) -> M2 {
    let e0 = ent(a[0], a[1], b[0], b[1], a[2], a[3], b[4], b[5]);
    let e1 = ent(a[0], a[1], b[2], b[3], a[2], a[3], b[6], b[7]);
    let e2 = ent(a[4], a[5], b[0], b[1], a[6], a[7], b[4], b[5]);
    let e3 = ent(a[4], a[5], b[2], b[3], a[6], a[7], b[6], b[7]);
    [e0.0, e0.1, e1.0, e1.1, e2.0, e2.1, e3.0, e3.1]
}
/// `$r_m2scale`: each entry `cmul(a, (x, 0))`
fn m2scale(a: &M2, x: f64) -> M2 {
    let mut o = [0.0; 8];
    for k in 0..4 {
        let (r, i) = cmul(a[2 * k], a[2 * k + 1], x, 0.0);
        o[2 * k] = r;
        o[2 * k + 1] = i;
    }
    o
}
fn m2add(a: &M2, b: &M2) -> M2 {
    let mut o = [0.0; 8];
    for k in 0..8 {
        o[k] = a[k] + b[k];
    }
    o
}
/// `$sx_sc`: `(sin, cos, bad)`
fn sx_sc(x: f64) -> (f64, f64, bool) {
    if !(x.abs() < 64.0) {
        return (0.0, 0.0, true);
    }
    let (s, c) = loop1::sincos(x);
    (s, c, false)
}
/// `$sx_rot`: `(w, x, y, z, bad)`
fn sx_rot(ax: i32, th: f64) -> ([f64; 4], bool) {
    let (s, c, bad) = sx_sc(th);
    ([c, if ax == 0 { s } else { 0.0 }, if ax == 1 { s } else { 0.0 }, if ax == 2 { s } else { 0.0 }], bad)
}
fn pick(k: [f64; 3], i: i32) -> f64 {
    if i == 0 {
        k[0]
    } else if i == 1 {
        k[1]
    } else {
        k[2]
    }
}
fn fin(x: f64) -> bool {
    x - x == 0.0
}

pub struct OpenLine {
    pub refusals: i32,
    pub np: usize,
    pub ring: bool,
    pub n: usize,
    pub axis: i32,
    pub nsp: [f64; 3],
    pub subs: Vec<(f64, f64)>,
    pub coins: Vec<M2>,
    pub line_ok: bool,
    pub state_ok: bool,
    pub vec: Vec<f64>,
    pub rho: Vec<f64>,
    tmp: Vec<f64>,
}

impl Default for OpenLine {
    fn default() -> Self {
        Self::new()
    }
}

impl OpenLine {
    pub fn new() -> Self {
        OpenLine { refusals: 0, np: 0, ring: false, n: 0, axis: 0, nsp: [0.0; 3], subs: vec![], coins: vec![], line_ok: false, state_ok: false, vec: vec![], rho: vec![], tmp: vec![] }
    }
    fn refuse(&mut self) -> i32 {
        self.refusals += 1;
        0
    }
    /// `ol_line`, with SUBS as the host wrote them
    #[allow(clippy::too_many_arguments)]
    pub fn line(&mut self, subs: &[(f64, f64)], np: i32, ring: i32, axis: i32, k: [f64; 3], nsp: [f64; 3]) -> i32 {
        let nsubs = subs.len() as i32;
        if !(1..=45).contains(&nsubs) {
            return self.refuse();
        }
        if !(4..=640).contains(&np) || np & 1 != 0 {
            return self.refuse();
        }
        if !(0..=1).contains(&ring) || !(0..=2).contains(&axis) {
            return self.refuse();
        }
        if !(fin(k[0]) && fin(k[1]) && fin(k[2]) && fin(nsp[0]) && fin(nsp[1]) && fin(nsp[2])) {
            return self.refuse();
        }
        let mut bad = false;
        for &(ax, sz) in subs {
            if !(ax == 0.0 || ax == 1.0 || ax == 2.0) {
                return self.refuse();
            }
            if !(fin(sz) && sz.trunc() == sz && sz >= 1.0 && sz <= 8.0) {
                return self.refuse();
            }
            let axi = ax as i32;
            let th = (pick(k, axi) * sz) / 2.0;
            bad |= sx_rot(axi, th).1;
        }
        if bad {
            return self.refuse();
        }
        self.coins = subs
            .iter()
            .map(|&(ax, sz)| {
                let axi = ax as i32;
                let ([w, x, y, z], _) = sx_rot(axi, (pick(k, axi) * sz) / 2.0);
                [w, -z, -y, -x, y, -x, w, z]
            })
            .collect();
        self.subs = subs.to_vec();
        self.np = np as usize;
        self.ring = ring == 1;
        self.n = 2 * self.np;
        self.axis = axis;
        self.nsp = nsp;
        self.rho = vec![0.0; 2 * self.n * self.n];
        self.tmp = vec![0.0; 2 * self.n * self.n];
        self.vec = vec![0.0; 2 * self.n];
        self.line_ok = true;
        self.state_ok = false;
        1
    }
    pub fn pure(&mut self) -> i32 {
        if !self.line_ok {
            return self.refuse();
        }
        let n = self.n;
        for i in 0..n {
            for j in 0..n {
                let (re, im) = cmul(self.vec[2 * i], self.vec[2 * i + 1], self.vec[2 * j], -self.vec[2 * j + 1]);
                self.rho[2 * (i * n + j)] = re;
                self.rho[2 * (i * n + j) + 1] = im;
            }
        }
        self.state_ok = true;
        1
    }
    fn blk(&self, x: usize, y: usize) -> M2 {
        let n = self.n;
        let p = 2 * ((2 * x) * n + 2 * y);
        let q = 2 * ((2 * x + 1) * n + 2 * y);
        [self.rho[p], self.rho[p + 1], self.rho[p + 2], self.rho[p + 3], self.rho[q], self.rho[q + 1], self.rho[q + 2], self.rho[q + 3]]
    }
    fn blk_store(&mut self, b: &M2, x: usize, y: usize) {
        let n = self.n;
        let p = 2 * ((2 * x) * n + 2 * y);
        let q = 2 * ((2 * x + 1) * n + 2 * y);
        self.rho[p..p + 4].copy_from_slice(&b[0..4]);
        self.rho[q..q + 4].copy_from_slice(&b[4..8]);
    }
    fn src(&self, x: i64) -> Option<usize> {
        let np = self.np as i64;
        if self.ring {
            Some(x.rem_euclid(np) as usize)
        } else if x < 0 || x >= np {
            None
        } else {
            Some(x as usize)
        }
    }
    fn prow(&self, a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
        let [a0r, a0i, a1r, a1i] = a;
        let [b0r, b0i, b1r, b1i] = b;
        match self.axis {
            1 => [
                if PLANT == Some("half") { (a0r + a1i) * 0.5 + (b0r - b1i) * 0.5 } else { ((a0r + a1i) + (b0r - b1i)) * 0.5 },
                ((a0i - a1r) + (b0i + b1r)) * 0.5,
                ((a1r - a0i) + (b1r + b0i)) * 0.5,
                ((a1i + a0r) + (b1i - b0r)) * 0.5,
            ],
            0 => [
                ((a0r + a1r) + (b0r - b1r)) * 0.5,
                ((a0i + a1i) + (b0i - b1i)) * 0.5,
                ((a0r + a1r) + (b1r - b0r)) * 0.5,
                ((a0i + a1i) + (b1i - b0i)) * 0.5,
            ],
            _ => [a0r, a0i, b1r, b1i],
        }
    }
    fn pcol(&self, v: [f64; 4], w: [f64; 4]) -> [f64; 4] {
        let [v0r, v0i, v1r, v1i] = v;
        let [w0r, w0i, w1r, w1i] = w;
        match self.axis {
            1 => [
                ((v0r - v1i) + (w0r + w1i)) * 0.5,
                ((v0i + v1r) + (w0i - w1r)) * 0.5,
                ((v1r + v0i) + (w1r - w0i)) * 0.5,
                ((v1i - v0r) + (w1i + w0r)) * 0.5,
            ],
            0 => [
                ((v0r + v1r) + (w0r - w1r)) * 0.5,
                ((v0i + v1i) + (w0i - w1i)) * 0.5,
                ((v0r + v1r) + (w1r - w0r)) * 0.5,
                ((v0i + v1i) + (w1i - w0i)) * 0.5,
            ],
            _ => [v0r, v0i, w1r, w1i],
        }
    }
    fn shift(&mut self, d: i64) {
        let (np, n) = (self.np, self.n);
        let z = [0.0; 4];
        for x in 0..np {
            let (xa, xb) = (self.src(x as i64 - d), self.src(x as i64 + d));
            for c in 0..n {
                let a = xa.map_or(z, |r| {
                    let p = 2 * ((2 * r) * n + c);
                    let q = 2 * ((2 * r + 1) * n + c);
                    [self.rho[p], self.rho[p + 1], self.rho[q], self.rho[q + 1]]
                });
                let b = xb.map_or(z, |r| {
                    let p = 2 * ((2 * r) * n + c);
                    let q = 2 * ((2 * r + 1) * n + c);
                    [self.rho[p], self.rho[p + 1], self.rho[q], self.rho[q + 1]]
                });
                let o = self.prow(a, b);
                let p = 2 * ((2 * x) * n + c);
                let q = 2 * ((2 * x + 1) * n + c);
                self.tmp[p] = o[0];
                self.tmp[p + 1] = o[1];
                self.tmp[q] = o[2];
                self.tmp[q + 1] = o[3];
            }
        }
        for y in 0..np {
            let (ya, yb) = (self.src(y as i64 - d), self.src(y as i64 + d));
            for r in 0..n {
                let v = ya.map_or(z, |cc| {
                    let p = 2 * (r * n + 2 * cc);
                    [self.tmp[p], self.tmp[p + 1], self.tmp[p + 2], self.tmp[p + 3]]
                });
                let w = yb.map_or(z, |cc| {
                    let p = 2 * (r * n + 2 * cc);
                    [self.tmp[p], self.tmp[p + 1], self.tmp[p + 2], self.tmp[p + 3]]
                });
                let o = self.pcol(v, w);
                let p = 2 * (r * n + 2 * y);
                self.rho[p..p + 4].copy_from_slice(&o);
            }
        }
    }
    pub fn walk(&mut self) -> i32 {
        if !(self.line_ok && self.state_ok) {
            return self.refuse();
        }
        for j in 0..self.subs.len() {
            let c = self.coins[j];
            let cd = [c[0], -c[1], c[4], -c[5], c[2], -c[3], c[6], -c[7]];
            for x in 0..self.np {
                for y in 0..self.np {
                    let b = m2mul(&m2mul(&c, &self.blk(x, y)), &cd);
                    self.blk_store(&b, x, y);
                }
            }
            let (ax, sz) = self.subs[j];
            if ax as i32 == self.axis {
                self.shift(sz as i64);
            }
        }
        1
    }
    fn sxs(&self, m: &M2) -> M2 {
        let [n0, n1, n2] = self.nsp;
        let sn = [n2, 0.0, n0, -n1, n0, n1, -n2, 0.0];
        m2mul(&m2mul(&sn, m), &sn)
    }
    fn upd(&mut self, p: usize, inr: bool, inc: bool, c: f64, er: f64, ei: f64) {
        let (xr, xi) = (self.rho[p], self.rho[p + 1]);
        self.rho[p] = (xr - ((if inr { xr } else { 0.0 }) + (if inc { xr } else { 0.0 })) * c) + er;
        self.rho[p + 1] = (xi - ((if inr { xi } else { 0.0 }) + (if inc { xi } else { 0.0 })) * c) + ei;
    }
    pub fn read(&mut self, sigma2: i32, h: f64) -> i32 {
        if !(self.line_ok && self.state_ok) {
            return self.refuse();
        }
        if !(fin(h) && h >= 0.0) {
            return self.refuse();
        }
        let np = self.np as i32;
        let sg = if self.ring {
            sigma2.rem_euclid(np) as usize
        } else {
            if sigma2 < 0 || sigma2 >= np {
                return self.refuse();
            }
            sigma2 as usize
        };
        let tp = 1.0 - exp_k(-h);
        let c = 1.0 - (1.0 - tp).sqrt();
        let m = self.blk(sg, sg);
        let k = m2add(&m2scale(&m, c * c), &m2scale(&self.sxs(&m), tp));
        let n = self.n;
        for si in 0..2 {
            let r = 2 * sg + si;
            for col in 0..n {
                let inc = col >> 1 == sg;
                let t = col & 1;
                let (er, ei) = if inc { (k[(si * 2 + t) * 2], k[(si * 2 + t) * 2 + 1]) } else { (0.0, 0.0) };
                self.upd(2 * (r * n + col), true, inc, c, er, ei);
            }
        }
        for r in 0..n {
            if r >> 1 != sg {
                self.upd(2 * (r * n + 2 * sg), false, true, c, 0.0, 0.0);
                self.upd(2 * (r * n + 2 * sg + 1), false, true, c, 0.0, 0.0);
            }
        }
        1
    }
    /// RHO as the kernel lays it out: n x n complex, little-endian f64
    pub fn rho_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(8 * self.rho.len());
        for x in &self.rho {
            out.extend_from_slice(&x.to_le_bytes());
        }
        out
    }
}

//! SPEC_S1X amendment 8, amendment 5: lane W3's referee, the twin of `kernel/fork_tf3/g0_tf3walk.wat` in two modes (kernel: S4's
//! `exp_k`; platform: `f64::exp`), the same operations in the same order; and the tail of TF3-WALK-1 in Rust (G-ARITH's second side).
use crate::two_sector::Mode;

/// The pair's tables and state.
pub struct T3 {
    pub mode: Mode,
    /// `H, W1, W2, W3, Q1, Q2, Q3, SV1, SV2, SV3`
    pub cols: Vec<Vec<f64>>,
    pub decays: f64,
    /// start states: lepton six, antilepton six (`n11, n22, n33, n12, n13, n23`)
    pub start: [f64; 12],
    /// end states, the same layout
    pub out: [f64; 12],
    /// plant P-SYM: the lepton's `SV1` times `1 + 2^-20`
    pub p_sym: bool,
}

fn rd(n: [f64; 6], t: [f64; 3], f: f64) -> [f64; 6] {
    let (a11, a22, a33, a12, a13, a23) = (n[0], n[1], n[2], n[3], n[4], n[5]);
    let (t1, t2, t3) = (t[0], t[1], t[2]);
    let u1 = (a11 * t1 + a12 * t2) + a13 * t3;
    let u2 = (a12 * t1 + a22 * t2) + a23 * t3;
    let u3 = (a13 * t1 + a23 * t2) + a33 * t3;
    let al = 2.0 * ((t1 * u1 + t2 * u2) + t3 * u3);
    [
        a11 + f * ((t1 * u1 + u1 * t1) - al * (t1 * t1)),
        a22 + f * ((t2 * u2 + u2 * t2) - al * (t2 * t2)),
        a33 + f * ((t3 * u3 + u3 * t3) - al * (t3 * t3)),
        a12 + f * ((t1 * u2 + u1 * t2) - al * (t1 * t2)),
        a13 + f * ((t1 * u3 + u1 * t3) - al * (t1 * t3)),
        a23 + f * ((t2 * u3 + u2 * t3) - al * (t2 * t3)),
    ]
}

fn ed(nl: f64, nb: f64, e: f64, g: f64, s: f64) -> (f64, f64) {
    let d = ((nl - nb) * 0.5) * (e * (1.0 - g));
    (((nl * e) + s) - d, ((nb * e) + s) + d)
}
fn eo(nl: f64, nb: f64, e: f64, g: f64) -> (f64, f64) {
    let d = ((nl - nb) * 0.5) * (e * (1.0 - g));
    ((nl * e) - d, (nb * e) + d)
}

impl T3 {
    pub fn new(mode: Mode) -> T3 {
        T3 { mode, cols: vec![], decays: 1.0, start: [0.0; 12], out: [0.0; 12], p_sym: false }
    }
    pub fn exp(&self, x: f64) -> f64 {
        match self.mode {
            Mode::Platform => x.exp(),
            Mode::Kernel => crate::atom4::exp_k(x),
        }
    }
    /// `tf_net`: `(Tr n_l - Tr n_b) / decays`.
    pub fn net(&mut self, p: f64, pc: f64, ps: f64, kappa: f64, read: bool) -> f64 {
        let t1 = p.sqrt();
        let sq = (1.0 - p).sqrt();
        let t = [t1, sq * pc, sq * ps];
        let mut l = [self.start[0], self.start[1], self.start[2], self.start[3], self.start[4], self.start[5]];
        let mut b = [self.start[6], self.start[7], self.start[8], self.start[9], self.start[10], self.start[11]];
        let m = self.cols[0].len();
        let c = &self.cols;
        for k in 0..m {
            let f = self.exp(-(kappa * c[0][k])) - 1.0;
            let e1 = self.exp(-0.5 * c[1][k]);
            let e2 = self.exp(-0.5 * c[2][k]);
            let e3 = self.exp(-0.5 * c[3][k]);
            let g1 = self.exp(-0.5 * c[4][k]);
            let g2 = self.exp(-0.5 * c[5][k]);
            let g3 = self.exp(-0.5 * c[6][k]);
            if read {
                b = rd(b, t, f);
            }
            let s1 = c[7][k] * 0.5;
            let s1l = if self.p_sym { s1 * (1.0 + 1.0 / 1048576.0) } else { s1 };
            let (x, y) = ed(l[0], b[0], e1 * e1, g1 * g1, s1);
            if self.p_sym {
                let (xp, _) = ed(l[0], b[0], e1 * e1, g1 * g1, s1l);
                l[0] = xp;
            } else {
                l[0] = x;
            }
            b[0] = y;
            let (x, y) = ed(l[1], b[1], e2 * e2, g2 * g2, c[8][k] * 0.5);
            l[1] = x;
            b[1] = y;
            let (x, y) = ed(l[2], b[2], e3 * e3, g3 * g3, c[9][k] * 0.5);
            l[2] = x;
            b[2] = y;
            let (x, y) = eo(l[3], b[3], e1 * e2, g1 * g2);
            l[3] = x;
            b[3] = y;
            let (x, y) = eo(l[4], b[4], e1 * e3, g1 * g3);
            l[4] = x;
            b[4] = y;
            let (x, y) = eo(l[5], b[5], e2 * e3, g2 * g3);
            l[5] = x;
            b[5] = y;
            if read {
                l = rd(l, t, f);
            }
        }
        for q in 0..6 {
            self.out[q] = l[q];
            self.out[6 + q] = b[q];
        }
        let trl = (l[0] + l[1]) + l[2];
        let trb = (b[0] + b[1]) + b[2];
        (trl - trb) / self.decays
    }
}

/// The tail's table and specification (the file written by the example `tf3 tailtab`).
pub struct TailSpec {
    pub z0: f64,
    pub dz: f64,
    pub zc: f64,
    pub s: f64,
    /// 0 physical, 1 two-copy, 2 off
    pub mode: u32,
    /// the source a sector takes: `0.5 g` (physical) or `g` (the record's normalisation)
    pub src: f64,
    pub gs: [f64; 7],
    pub gt: [f64; 7],
    pub cj: [f64; 3],
    pub rj: [f64; 3],
    /// per point: `W1..3, Q1..3, g1..3`
    pub tab: Vec<[f64; 9]>,
}

/// `m_k = 2^(2k - 1) Gamma(3 + k) Gamma(2 + k)`, `k = 0..6`, as constants.
pub const MOM: [f64; 7] = [1.0, 24.0, 1152.0, 92160.0, 11059200.0, 1857945600.0, 416179814400.0];

impl TailSpec {
    /// `(W, Q, g)` at the point `z = z0 + i dz` (on the table) or at `z` past `zc` (the series, no source, no inverse decays).
    pub fn at(&self, i: usize, z: f64) -> ([f64; 3], [f64; 3], [f64; 3]) {
        if i < self.tab.len() {
            let r = self.tab[i];
            return ([r[0], r[1], r[2]], [r[3], r[4], r[5]], [r[6], r[7], r[8]]);
        }
        let mut w = [0.0; 3];
        let mut q = [0.0; 3];
        for j in 0..3 {
            let zj = z / self.rj[j];
            let u = 1.0 / (zj * zj);
            let mut fs = 0.0;
            let mut ft = 0.0;
            let mut un = 1.0;
            for k in 0..7 {
                fs += self.gs[k] * MOM[k] * un;
                ft += self.gt[k] * MOM[k] * un;
                un *= u;
            }
            let dw = self.cj[j] / (z * z);
            let (qs, qt) = (dw * fs, dw * ft);
            match self.mode {
                0 => {
                    w[j] = self.s * qt;
                    q[j] = self.s * qs;
                }
                1 => w[j] = self.s * (qs + qt),
                _ => {}
            }
        }
        (w, q, [0.0; 3])
    }
}

fn lr(n: &[f64], t: [f64; 3], kappa: f64) -> [f64; 6] {
    let (a11, a22, a33, a12, a13, a23) = (n[0], n[1], n[2], n[3], n[4], n[5]);
    let (t1, t2, t3) = (t[0], t[1], t[2]);
    let u1 = (a11 * t1 + a12 * t2) + a13 * t3;
    let u2 = (a12 * t1 + a22 * t2) + a23 * t3;
    let u3 = (a13 * t1 + a23 * t2) + a33 * t3;
    let al = 2.0 * ((t1 * u1 + t2 * u2) + t3 * u3);
    let k = -kappa;
    [
        k * ((t1 * u1 + u1 * t1) - al * (t1 * t1)),
        k * ((t2 * u2 + u2 * t2) - al * (t2 * t2)),
        k * ((t3 * u3 + u3 * t3) - al * (t3 * t3)),
        k * ((t1 * u2 + u1 * t2) - al * (t1 * t2)),
        k * ((t1 * u3 + u1 * t3) - al * (t1 * t3)),
        k * ((t2 * u3 + u2 * t3) - al * (t2 * t3)),
    ]
}

const IDX: [(usize, usize); 6] = [(0, 0), (1, 1), (2, 2), (0, 1), (0, 2), (1, 2)];

/// `E` on the pair: the linear part, plus the source when `src` is true.
fn le(y: &[f64; 12], w: [f64; 3], q: [f64; 3], g: [f64; 3], srcs: f64, src: bool) -> [f64; 12] {
    let mut o = [0.0; 12];
    for (e, &(a, b)) in IDX.iter().enumerate() {
        let wab = (w[a] + w[b]) * 0.5;
        let qab = (q[a] + q[b]) * 0.5;
        let dd = (qab * 0.5) * (y[e] - y[6 + e]);
        let s = if src && a == b { srcs * g[a] } else { 0.0 };
        o[e] = (-(wab * y[e]) - dd) + s;
        o[6 + e] = (-(wab * y[6 + e]) + dd) + s;
    }
    o
}

/// The tail's derivative: `L0 Y + S0 + comm (C Y + C_S) / (2 nm z)`.
pub fn tail_f(sp: &TailSpec, i: usize, z: f64, y: &[f64; 12], t: [f64; 3], kappa: f64, nm: f64, comm: f64) -> [f64; 12] {
    let (w, q, g) = sp.at(i, z);
    let ea = le(y, w, q, g, sp.src, true);
    let rl = lr(&y[0..6], t, kappa);
    let rb = lr(&y[6..12], t, kappa);
    let mut yl = [0.0; 12];
    let mut yb = [0.0; 12];
    for e in 0..6 {
        yl[e] = rl[e];
        yb[6 + e] = rb[e];
    }
    let el = le(&yl, w, q, g, sp.src, false);
    let eb = le(&yb, w, q, g, sp.src, false);
    let rel = lr(&ea[0..6], t, kappa);
    let reb = lr(&ea[6..12], t, kappa);
    let fac = comm / ((2.0 * nm) * z);
    let mut o = [0.0; 12];
    for e in 0..6 {
        let cl = (rel[e] - el[e]) + eb[e];
        let cb = (-el[6 + e] + eb[6 + e]) - reb[e];
        o[e] = (ea[e] + rl[e]) + fac * cl;
        o[6 + e] = (ea[6 + e] + rb[e]) + fac * cb;
    }
    o
}

/// The tail: classical RK4 from `z0` to `z_end` at step `h` (a multiple of the table's `dz`); returns `Y` and the step count.
pub fn tail(sp: &TailSpec, y0: [f64; 12], t: [f64; 3], kappa: f64, nm: f64, h: f64, z_end: f64, comm: f64) -> ([f64; 12], usize) {
    let di = (h / sp.dz).round() as usize;
    let half = di / 2;
    let nst = ((z_end - sp.z0) / h).round() as usize;
    let mut y = y0;
    for st in 0..nst {
        let i0 = st * di;
        let z = sp.z0 + i0 as f64 * sp.dz;
        let zm = sp.z0 + (i0 + half) as f64 * sp.dz;
        let z1 = sp.z0 + (i0 + di) as f64 * sp.dz;
        let k1 = tail_f(sp, i0, z, &y, t, kappa, nm, comm);
        let mut tt = [0.0; 12];
        for e in 0..12 {
            tt[e] = y[e] + (0.5 * h) * k1[e];
        }
        let k2 = tail_f(sp, i0 + half, zm, &tt, t, kappa, nm, comm);
        for e in 0..12 {
            tt[e] = y[e] + (0.5 * h) * k2[e];
        }
        let k3 = tail_f(sp, i0 + half, zm, &tt, t, kappa, nm, comm);
        for e in 0..12 {
            tt[e] = y[e] + h * k3[e];
        }
        let k4 = tail_f(sp, i0 + di, z1, &tt, t, kappa, nm, comm);
        for e in 0..12 {
            y[e] = y[e] + (h / 6.0) * (((k1[e] + 2.0 * k2[e]) + 2.0 * k3[e]) + k4[e]);
        }
    }
    (y, nst)
}

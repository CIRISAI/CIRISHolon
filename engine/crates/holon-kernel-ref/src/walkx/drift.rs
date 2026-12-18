//! SPEC_S1X section 2's bound functions of `drift.rs` at `10559da8` (sha256 `03801532…`), moved source for source with the mode
//! switch threaded through every function that reaches a transcendental. Fault switches are kept as the instrument has them; the
//! record layer and every gate pass `Fault::NONE`.
use super::quat::*;
use super::trig::Mode;
use std::f64::consts::PI;
use std::sync::OnceLock;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Fault(pub u16);
impl Fault {
    pub const NONE: Fault = Fault(0);
    pub fn is(self, n: u16) -> bool {
        self.0 == n
    }
}

pub type C = (f64, f64);
pub type V2 = [C; 2];
pub type M2 = [[C; 2]; 2];

#[inline]
pub fn cadd(a: C, b: C) -> C {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
pub fn csub(a: C, b: C) -> C {
    (a.0 - b.0, a.1 - b.1)
}
#[inline]
pub fn cmul(a: C, b: C) -> C {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
pub fn cconj(a: C) -> C {
    (a.0, -a.1)
}
#[inline]
pub fn cnorm2(a: C) -> f64 {
    a.0 * a.0 + a.1 * a.1
}

pub const M2_ID: M2 = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]];
pub const M2_ZERO: M2 = [[(0.0, 0.0); 2]; 2];

pub fn m2mul(x: &M2, y: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let mut s = (0.0, 0.0);
            for k in 0..2 {
                s = cadd(s, cmul(x[i][k], y[k][j]));
            }
            o[i][j] = s;
        }
    }
    o
}

pub fn m2add(x: &M2, y: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cadd(x[i][j], y[i][j]);
        }
    }
    o
}

pub fn m2apply(m: &M2, v: V2) -> V2 {
    [cadd(cmul(m[0][0], v[0]), cmul(m[0][1], v[1])), cadd(cmul(m[1][0], v[0]), cmul(m[1][1], v[1]))]
}

/// `<a|b>`.
pub fn vdot(a: V2, b: V2) -> C {
    cadd(cmul(cconj(a[0]), b[0]), cmul(cconj(a[1]), b[1]))
}

pub fn mat_of_q(q: Q) -> M2 {
    [[(q[0], -q[3]), (-q[2], -q[1])], [(q[2], -q[1]), (q[0], q[3])]]
}

pub fn eig_plus(q: Q) -> V2 {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let (n1, n2, n3) = (q[1] / vn, q[2] / vn, q[3] / vn);
    if n3 >= 0.0 {
        let nrm = (2.0 * (1.0 + n3)).sqrt();
        [((1.0 + n3) / nrm, 0.0), (n1 / nrm, n2 / nrm)]
    } else {
        let nrm = (2.0 * (1.0 - n3)).sqrt();
        [(n1 / nrm, -n2 / nrm), ((1.0 - n3) / nrm, 0.0)]
    }
}

pub fn perp(v: V2) -> V2 {
    [(-v[1].0, v[1].1), (v[0].0, -v[0].1)]
}

pub fn fix_gauge(reference: V2, v: V2) -> V2 {
    let o = vdot(reference, v);
    let m = cnorm2(o).sqrt();
    if m < 1e-300 {
        return v;
    }
    let ph = (o.0 / m, -o.1 / m);
    [cmul(ph, v[0]), cmul(ph, v[1])]
}

pub fn with_minus_edge(k: [f64; 3], a: usize) -> [f64; 3] {
    let mut o = k;
    if (o[a] - PI).abs() < 1e-12 {
        o[a] = -PI;
    }
    o
}

pub fn scaled(k: [f64; 3], a: usize, lam: f64) -> [f64; 3] {
    let mut o = k;
    o[a] *= 1.0 + lam;
    o
}

fn coef(s: usize) -> f64 {
    SUBS[s].1 / 2.0
}

pub fn beat_driven(m: Mode, k: [f64; 3], a: usize, lam: f64, fault: Fault) -> Q {
    let ax = if fault.is(2) { (a + 1) % 3 } else { a };
    let f = if fault.is(11) { (1.0 + lam) * (1.0 + lam) } else { 1.0 + lam };
    let frame_d = |o: [usize; 3]| -> Q {
        let sc = |i: usize, half: bool| if o[i] == ax && !(fault.is(1) && !half) { f } else { 1.0 };
        let a_ = rot(m, o[0], sc(0, true) * (k[o[0]] / 2.0));
        let b_ = rot(m, o[1], sc(1, true) * (k[o[1]] / 2.0));
        let c_ = rot(m, o[2], sc(2, false) * k[o[2]]);
        mul(a_, mul(b_, mul(c_, mul(b_, a_))))
    };
    mul(frame_d([2, 0, 1]), mul(frame_d([1, 2, 0]), frame_d([0, 1, 2])))
}

/// The kernel mode makes one `l1_sincos(th)` per sub-step and reads `t[s]`, `d[0]` and `d[ax + 1]` from it.
pub fn beat_grad(m: Mode, k: [f64; 3]) -> (Q, [Q; 3]) {
    let mut t = [[0.0f64; 4]; 15];
    let mut dt = [[0.0f64; 4]; 15];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let th = coef(s) * k[ax];
        t[s] = rot(m, ax, th);
        let c = coef(s);
        let mut d = [0.0f64; 4];
        let (sn, cs) = match m {
            Mode::Platform => (m.sin(th), m.cos(th)),
            Mode::Kernel => m.sin_cos(th),
        };
        d[0] = -c * sn;
        d[ax + 1] = c * cs;
        dt[s] = d;
    }
    let mut prefix = [[1.0, 0.0, 0.0, 0.0]; 16];
    for s in 0..15 {
        prefix[s + 1] = mul(t[s], prefix[s]);
    }
    let mut suffix = [[1.0, 0.0, 0.0, 0.0]; 16];
    for s in (0..15).rev() {
        suffix[s] = mul(suffix[s + 1], t[s]);
    }
    let mut dq = [[0.0f64; 4]; 3];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let term = mul(suffix[s + 1], mul(dt[s], prefix[s]));
        for c in 0..4 {
            dq[ax][c] += term[c];
        }
    }
    (prefix[15], dq)
}

pub fn omega_grad(m: Mode, k: [f64; 3]) -> (f64, [f64; 3]) {
    let (q, dq) = beat_grad(m, k);
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let n2 = vn * vn + q[0] * q[0];
    let mut g = [0.0f64; 3];
    for b in 0..3 {
        let dvn = (q[1] * dq[b][1] + q[2] * dq[b][2] + q[3] * dq[b][3]) / vn;
        g[b] = (q[0] * dvn - vn * dq[b][0]) / n2;
    }
    (m.atan2p(vn, q[0]), g)
}

pub fn v_of(m: Mode, k: [f64; 3], fault: Fault) -> [f64; 3] {
    let (_, g) = omega_grad(m, k);
    let d = if fault.is(5) { 1.0 } else { 3.0 };
    [g[0] / d, g[1] / d, g[2] / d]
}

pub fn v_driven(m: Mode, k: [f64; 3], a: usize, lam: f64, fault: Fault) -> [f64; 3] {
    let mut v = v_of(m, scaled(k, a, lam), Fault::NONE);
    if !fault.is(3) {
        v[a] *= 1.0 + lam;
    }
    v
}

// ---- jets of omega to third order

pub const NMON: usize = 20;

pub struct Tab {
    pub e: [[usize; 3]; NMON],
    pub pairs: Vec<(usize, usize, usize)>,
}

pub fn tab() -> &'static Tab {
    static T: OnceLock<Tab> = OnceLock::new();
    T.get_or_init(|| {
        let mut e = [[0usize; 3]; NMON];
        let mut n = 0;
        for d in 0..=3usize {
            for i in 0..=d {
                for j in 0..=(d - i) {
                    e[n] = [i, j, d - i - j];
                    n += 1;
                }
            }
        }
        let find = |x: [usize; 3]| e.iter().position(|y| *y == x);
        let mut pairs = Vec::new();
        for p in 0..NMON {
            for q in 0..NMON {
                let s = [e[p][0] + e[q][0], e[p][1] + e[q][1], e[p][2] + e[q][2]];
                if s[0] + s[1] + s[2] <= 3 {
                    pairs.push((p, q, find(s).unwrap()));
                }
            }
        }
        Tab { e, pairs }
    })
}

pub fn mono(e: [usize; 3]) -> usize {
    tab().e.iter().position(|y| *y == e).unwrap()
}

pub type SJ = [f64; NMON];
pub type QJ = [Q; NMON];

pub fn sjmul(a: &SJ, b: &SJ) -> SJ {
    let mut o = [0.0f64; NMON];
    for &(p, q, r) in &tab().pairs {
        o[r] += a[p] * b[q];
    }
    o
}

pub fn qjmul(a: &QJ, b: &QJ) -> QJ {
    let mut o = [[0.0f64; 4]; NMON];
    for &(p, q, r) in &tab().pairs {
        let m = mul(a[p], b[q]);
        for c in 0..4 {
            o[r][c] += m[c];
        }
    }
    o
}

pub fn rot_jet(md: Mode, ax: usize, c: f64, kax: f64) -> QJ {
    let th = c * kax;
    let (s, co) = md.sin_cos(th);
    let rots = [[co, s], [-s, co], [-co, -s], [s, -co]];
    let mut j = [[0.0f64; 4]; NMON];
    let mut fact = 1.0;
    for n in 0..4usize {
        if n > 0 {
            fact *= n as f64;
        }
        let mut e = [0usize; 3];
        e[ax] = n;
        let m = mono(e);
        let (cc, ss) = (rots[n][0], rots[n][1]);
        let w = c.powi(n as i32) / fact;
        j[m][0] = w * cc;
        j[m][ax + 1] = w * ss;
    }
    j
}

#[derive(Clone, Debug)]
pub struct OmegaJets {
    pub u0: f64,
    pub omega: f64,
    pub d1: [f64; 3],
    pub d2: [[f64; 3]; 3],
    pub d3: [[[f64; 3]; 3]; 3],
    pub u1: [f64; 3],
    pub u2: [[f64; 3]; 3],
}

pub fn deriv(c: &SJ, idx: &[usize]) -> f64 {
    let mut e = [0usize; 3];
    for &i in idx {
        e[i] += 1;
    }
    let f = |n: usize| (1..=n).map(|x| x as f64).product::<f64>();
    c[mono(e)] * f(e[0]) * f(e[1]) * f(e[2])
}

pub fn omega_jets(md: Mode, k: [f64; 3]) -> OmegaJets {
    let mut acc: QJ = [[0.0; 4]; NMON];
    acc[0] = [1.0, 0.0, 0.0, 0.0];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let f = rot_jet(md, ax, coef(s), k[ax]);
        acc = qjmul(&f, &acc);
    }
    let mut u: SJ = [0.0; NMON];
    for m in 0..NMON {
        u[m] = acc[m][0];
    }
    let u0 = u[0];
    let s = (1.0 - u0 * u0).sqrt();
    let (f1, f2, f3) = (-1.0 / s, -u0 / (s * s * s), -(1.0 + 2.0 * u0 * u0) / md.powi5(s));
    let mut dl = u;
    dl[0] = 0.0;
    let d2 = sjmul(&dl, &dl);
    let d3 = sjmul(&d2, &dl);
    let mut w: SJ = [0.0; NMON];
    for m in 0..NMON {
        w[m] = f1 * dl[m] + f2 / 2.0 * d2[m] + f3 / 6.0 * d3[m];
    }
    w[0] = md.acos(u0.clamp(-1.0, 1.0));
    let mut o = OmegaJets { u0, omega: w[0], d1: [0.0; 3], d2: [[0.0; 3]; 3], d3: [[[0.0; 3]; 3]; 3], u1: [0.0; 3], u2: [[0.0; 3]; 3] };
    for a in 0..3 {
        o.d1[a] = deriv(&w, &[a]);
        o.u1[a] = deriv(&u, &[a]);
        for b in 0..3 {
            o.d2[a][b] = deriv(&w, &[a, b]);
            o.u2[a][b] = deriv(&u, &[a, b]);
            for c in 0..3 {
                o.d3[a][b][c] = deriv(&w, &[a, b, c]);
            }
        }
    }
    o
}

pub fn c1c2(m: Mode, k: [f64; 3], a: usize, fault: Fault) -> ([f64; 3], [f64; 3]) {
    let j = omega_jets(m, k);
    let mut c1 = [0.0f64; 3];
    let mut c2 = [0.0f64; 3];
    for b in 0..3 {
        let h = j.d2[a][b] / 3.0;
        let kro = if b == a && !fault.is(3) { 1.0 } else { 0.0 };
        c1[b] = kro * j.d1[a] / 3.0 + k[a] * h;
        c2[b] = k[a] * k[a] / 6.0 * j.d3[a][a][b] + kro * k[a] * j.d2[a][a] / 3.0;
    }
    (c1, c2)
}

pub fn adiabatic_disp(m: Mode, k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3] {
    let v0 = v_of(m, k, Fault::NONE);
    let mut d = [0.0f64; 3];
    for &l in lam {
        let v = v_driven(m, k, a, l, Fault::NONE);
        for b in 0..3 {
            d[b] += 3.0 * (v[b] - v0[b]);
        }
    }
    d
}

pub fn dressed_eigvec(m: Mode, k: [f64; 3], a: usize, lam: f64) -> V2 {
    eig_plus(beat_driven(m, k, a, lam, Fault::NONE))
}

#[derive(Clone, Copy, Debug)]
pub struct Exact {
    pub d_tot: [f64; 3],
    pub p_minus: f64,
}

pub fn exact_run(m: Mode, k: [f64; 3], a: usize, lam: &[f64], lam_start: f64, lam_end: f64, fault: Fault) -> Exact {
    let q0 = beat_driven(m, k, a, lam_start, Fault::NONE);
    let mut chi0 = eig_plus(q0);
    if fault.is(21) {
        chi0 = perp(chi0);
    }
    let mut u = M2_ID;
    let mut du = [M2_ZERO; 3];
    for &l in lam {
        let ks = scaled(k, a, l);
        let (q, dq) = beat_grad(m, ks);
        let b = mat_of_q(q);
        for c in 0..3 {
            let f = if c == a { 1.0 + l } else { 1.0 };
            let dm = mat_of_q(dq[c]);
            let dmf: M2 = [[(dm[0][0].0 * f, dm[0][0].1 * f), (dm[0][1].0 * f, dm[0][1].1 * f)], [(dm[1][0].0 * f, dm[1][0].1 * f), (dm[1][1].0 * f, dm[1][1].1 * f)]];
            du[c] = m2add(&m2mul(&dmf, &u), &m2mul(&b, &du[c]));
        }
        u = m2mul(&b, &u);
    }
    let psi = m2apply(&u, chi0);
    let mut d_tot = [0.0f64; 3];
    for c in 0..3 {
        let w = m2apply(&du[c], chi0);
        let o = vdot(psi, w);
        d_tot[c] = -o.1;
    }
    let qe = beat_driven(m, k, a, lam_end, Fault::NONE);
    let mut up = eig_plus(qe);
    if fault.is(21) {
        up = perp(up);
    }
    let um = perp(up);
    let p_minus = cnorm2(vdot(um, psi));
    Exact { d_tot, p_minus }
}

pub fn ramp(eps: f64, tau: usize) -> Vec<f64> {
    (0..tau).map(|t| eps * (t + 1) as f64 / tau as f64).collect()
}

pub fn r_k(m: Mode, k: [f64; 3], a: usize, eps: f64, tau: usize, fault: Fault) -> f64 {
    let chi0 = eig_plus(beat_driven(m, k, a, 0.0, Fault::NONE));
    let lam = if tau == 0 {
        if fault.is(117) {
            vec![eps * 0.5, eps]
        } else {
            vec![]
        }
    } else {
        ramp(eps, tau)
    };
    let mut psi = chi0;
    for &l in &lam {
        let b = mat_of_q(beat_driven(m, k, a, l, Fault::NONE));
        psi = m2apply(&b, psi);
    }
    let up = eig_plus(beat_driven(m, k, a, eps, Fault::NONE));
    let band = if fault.is(118) { up } else { perp(up) };
    cnorm2(vdot(band, psi))
}

pub fn band_velocity(m: Mode, k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3] {
    let ks = scaled(k, a, lam);
    let (q, dq) = beat_grad(m, ks);
    let u = mat_of_q(q);
    let up = eig_plus(q);
    let psi_in = if plus { up } else { perp(up) };
    let psi = m2apply(&u, psi_in);
    let mut v = [0.0f64; 3];
    for c in 0..3 {
        let f = if c == a { 1.0 + lam } else { 1.0 };
        let dm = mat_of_q(dq[c]);
        let w = m2apply(&dm, psi_in);
        let o = vdot(psi, w);
        v[c] = -o.1 * f / 3.0;
    }
    v
}

pub fn r_k_lowest(m: Mode, k: [f64; 3], a: usize, eps: f64) -> f64 {
    let h = 1e-5;
    let (mut kp, mut km) = (k, k);
    kp[a] += h;
    km[a] -= h;
    let u0 = eig_plus(beat_driven(m, k, a, 0.0, Fault::NONE));
    let up = fix_gauge(u0, eig_plus(beat_driven(m, kp, a, 0.0, Fault::NONE)));
    let um = fix_gauge(u0, eig_plus(beat_driven(m, km, a, 0.0, Fault::NONE)));
    let d = [((up[0].0 - um[0].0) / (2.0 * h), (up[0].1 - um[0].1) / (2.0 * h)), ((up[1].0 - um[1].0) / (2.0 * h), (up[1].1 - um[1].1) / (2.0 * h))];
    let o = vdot(perp(u0), d);
    eps * eps * k[a] * k[a] * cnorm2(o)
}

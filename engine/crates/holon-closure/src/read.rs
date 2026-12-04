//! READ-1: the instrument. Stake `conformance/omega/READ1_STAKE.md` (frozen). The reading of each section where the stake left a choice, every
//! stake item not implemented, and how to run each stage are in `conformance/omega/READ1_CODE_NOTES.md`. Every bar is the stake's and is
//! applied by the caller (`examples/read1.rs`) with the stake's number written next to it. Std only, no dependency, no randomness except
//! the deterministic generator `drift::Rng` seeded by the caller.
//!
//! What is here: the read channel and its Kraus and dilation forms (A1, own complex matrices up to `2d x 2d`); the C1 vertex (the partner,
//! the drive, the quaternion form of A4, the tilt `a(g, k, p)`, the weight variants); C2's band read at any place; C3's return width; C4's
//! coin chirality and band weight; C5b's pair sums; the third (IPF share, chain share, lock family, the record triple on 16x16, the word, the
//! orbit charges); the five numbers of a rule and the bars; the rent run with a given width. `Plant` carries the deliberate faults of
//! stake section 14 that live in library code (the example honours the rest).
use crate::drift::{self, cadd, cmul, cnorm2, eig_plus, m2apply, mat_of_q, perp, vdot, Fault, Pat, Rng, C, V2};
use crate::held_reads::*;
use std::f64::consts::PI;

/// The banked read width and its factor: the matched scale of every rule is the root of `-ln e = HREAD` (stake: `1 - e = 0.0198013`).
pub const TARGET_NLNE: f64 = HREAD;
/// `1 - exp(-0.02)`, the stake's `0.0198013` to its printed digits.
pub fn target_one_minus_e() -> f64 {
    1.0 - (-HREAD).exp()
}
/// The ramp of the persistent partner (`tau = 16` beats).
pub const RAMP_TAU: usize = 16;

// ------------------------------------------------------------------------------------------------------------------------------
// plants (stake section 14): the id is the stake's
// ------------------------------------------------------------------------------------------------------------------------------

/// One deliberate fault of stake section 14, or `Plant::NONE`. The library honours the ones whose table cell names a `read::` function.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Plant(pub u16);
impl Plant {
    pub const NONE: Plant = Plant(0);
    pub fn is(self, n: u16) -> bool {
        self.0 == n
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// dense complex matrices (4x4, 16x16, 2d x 2d)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug)]
pub struct Cm {
    pub n: usize,
    pub a: Vec<C>,
}

impl Cm {
    pub fn zeros(n: usize) -> Cm {
        Cm { n, a: vec![(0.0, 0.0); n * n] }
    }
    pub fn eye(n: usize) -> Cm {
        let mut m = Cm::zeros(n);
        for i in 0..n {
            m.a[i * n + i] = (1.0, 0.0);
        }
        m
    }
    pub fn at(&self, i: usize, j: usize) -> C {
        self.a[i * self.n + j]
    }
    pub fn set(&mut self, i: usize, j: usize, v: C) {
        self.a[i * self.n + j] = v;
    }
    pub fn mul(&self, o: &Cm) -> Cm {
        let n = self.n;
        let mut r = Cm::zeros(n);
        for i in 0..n {
            for k in 0..n {
                let x = self.a[i * n + k];
                if x.0 == 0.0 && x.1 == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let y = o.a[k * n + j];
                    let t = cmul(x, y);
                    let c = &mut r.a[i * n + j];
                    c.0 += t.0;
                    c.1 += t.1;
                }
            }
        }
        r
    }
    pub fn dag(&self) -> Cm {
        let n = self.n;
        let mut r = Cm::zeros(n);
        for i in 0..n {
            for j in 0..n {
                let x = self.a[j * n + i];
                r.a[i * n + j] = (x.0, -x.1);
            }
        }
        r
    }
    pub fn add(&self, o: &Cm) -> Cm {
        Cm { n: self.n, a: self.a.iter().zip(o.a.iter()).map(|(x, y)| cadd(*x, *y)).collect() }
    }
    pub fn scale(&self, c: C) -> Cm {
        Cm { n: self.n, a: self.a.iter().map(|x| cmul(*x, c)).collect() }
    }
    pub fn kron(&self, o: &Cm) -> Cm {
        let (n, m) = (self.n, o.n);
        let mut r = Cm::zeros(n * m);
        for i in 0..n {
            for j in 0..n {
                for k in 0..m {
                    for l in 0..m {
                        r.a[(i * m + k) * (n * m) + (j * m + l)] = cmul(self.a[i * n + j], o.a[k * m + l]);
                    }
                }
            }
        }
        r
    }
    pub fn apply(&self, v: &[C]) -> Vec<C> {
        let n = self.n;
        (0..n)
            .map(|i| {
                let mut s = (0.0, 0.0);
                for j in 0..n {
                    s = cadd(s, cmul(self.a[i * n + j], v[j]));
                }
                s
            })
            .collect()
    }
    pub fn trace(&self) -> C {
        let mut s = (0.0, 0.0);
        for i in 0..self.n {
            s = cadd(s, self.a[i * self.n + i]);
        }
        s
    }
}

/// `max |U^dagger U - 1|` over the entries.
pub fn unitary_err(u: &Cm) -> f64 {
    let p = u.dag().mul(u);
    let n = u.n;
    let mut m = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            let t = p.at(i, j);
            let d = if i == j { ((t.0 - 1.0).powi(2) + t.1 * t.1).sqrt() } else { (t.0 * t.0 + t.1 * t.1).sqrt() };
            m = m.max(d);
        }
    }
    m
}

pub fn pauli(j: usize) -> Cm {
    let mut m = Cm::zeros(2);
    match j {
        0 => {
            m.set(0, 1, (1.0, 0.0));
            m.set(1, 0, (1.0, 0.0));
        }
        1 => {
            m.set(0, 1, (0.0, -1.0));
            m.set(1, 0, (0.0, 1.0));
        }
        _ => {
            m.set(0, 0, (1.0, 0.0));
            m.set(1, 1, (-1.0, 0.0));
        }
    }
    m
}

/// `n . sigma`.
pub fn sigma_n(n: [f64; 3]) -> Cm {
    let mut m = Cm::zeros(2);
    for j in 0..3 {
        m = m.add(&pauli(j).scale((n[j], 0.0)));
    }
    m
}

/// `(1 + s n.sigma)/2`.
pub fn proj_n(n: [f64; 3], s: f64) -> Cm {
    Cm::eye(2).add(&sigma_n(n).scale((s, 0.0))).scale((0.5, 0.0))
}

pub fn max_diff3(a: &M3, b: &M3) -> f64 {
    let mut m = 0.0f64;
    for i in 0..3 {
        for j in 0..3 {
            m = m.max((a[i][j] - b[i][j]).abs());
        }
    }
    m
}

// ------------------------------------------------------------------------------------------------------------------------------
// A1: the read channel, its Kraus form, its dilation
// ------------------------------------------------------------------------------------------------------------------------------

/// `E(e, rho; n)`: a coherence factor `e`, a rotation `rho` about `n`.
#[derive(Clone, Copy, Debug)]
pub struct Read {
    pub e: f64,
    pub rho: f64,
    pub n: [f64; 3],
}

/// The right-handed rotation by `rho` about the unit axis `n` (Rodrigues).
pub fn rot_n(n: [f64; 3], rho: f64) -> M3 {
    let (c, s) = (rho.cos(), rho.sin());
    let cx = [[0.0, -n[2], n[1]], [n[2], 0.0, -n[0]], [-n[1], n[0], 0.0]];
    let mut r = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = (if i == j { c } else { 0.0 }) + s * cx[i][j] + (1.0 - c) * n[i] * n[j];
        }
    }
    r
}

/// `R_n(rho) [e I + (1 - e) n n^T]`. Plant 06: a rotation by `1e-3` about `n` in the matrix used for `E` (the plant copy of `read_matrix`).
pub fn channel(r: &Read, pl: Plant) -> M3 {
    let rho = if pl.is(6) { r.rho + 1e-3 } else { r.rho };
    let mut e = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            e[i][j] = (if i == j { r.e } else { 0.0 }) + (1.0 - r.e) * r.n[i] * r.n[j];
        }
    }
    mm(&rot_n(r.n, rho), &e)
}

/// The Kraus action on a Bloch vector: `rho' = K0 rho K0^dag + K1 rho K1^dag`, `K0 = sqrt((1+e)/2) I`, `K1 = sqrt((1-e)/2) sigma_n`, and the
/// output is `Tr(sigma_i rho')`. Plant 03: `K1 = sqrt((1+e)/2) sigma_n`.
pub fn kraus_apply(e: f64, n: [f64; 3], f: [f64; 3], pl: Plant) -> [f64; 3] {
    let k0 = Cm::eye(2).scale(((0.5 * (1.0 + e)).sqrt(), 0.0));
    let k1 = sigma_n(n).scale(((if pl.is(3) { 0.5 * (1.0 + e) } else { 0.5 * (1.0 - e) }).sqrt(), 0.0));
    let mut rho = Cm::eye(2);
    for j in 0..3 {
        rho = rho.add(&pauli(j).scale((f[j], 0.0)));
    }
    let rho = rho.scale((0.5, 0.0));
    let out = k0.mul(&rho).mul(&k0.dag()).add(&k1.mul(&rho).mul(&k1.dag()));
    let mut v = [0.0; 3];
    for i in 0..3 {
        v[i] = pauli(i).mul(&out).trace().0;
    }
    v
}

/// The Kraus action as a 3x3 matrix (columns by linearity; the image of the zero vector is subtracted so that a non-unital plant shows as a
/// matrix difference only).
pub fn kraus_matrix(e: f64, n: [f64; 3], pl: Plant) -> M3 {
    let z = kraus_apply(e, n, [0.0; 3], pl);
    let mut m = [[0.0; 3]; 3];
    for j in 0..3 {
        let mut f = [0.0; 3];
        f[j] = 1.0;
        let c = kraus_apply(e, n, f, pl);
        for i in 0..3 {
            m[i][j] = c[i] - z[i];
        }
    }
    m
}

/// A1's dilation `U = P_{+n} (x) 1 + P_{-n} (x) V`, `V` a real rotation of the reader by `beta = 2 arccos e`; index `2 s + r`.
/// Plant 04: `beta = arccos e`. Plant 05: `V` complex (phase `0.1`).
pub fn dilate(e: f64, n: [f64; 3], pl: Plant) -> Cm {
    let beta = if pl.is(4) { e.acos() } else { 2.0 * e.acos() };
    let (c, s) = ((0.5 * beta).cos(), (0.5 * beta).sin());
    let mut v = Cm::zeros(2);
    if pl.is(5) {
        let ph = 0.1f64;
        v.set(0, 0, (c * ph.cos(), c * ph.sin()));
        v.set(0, 1, (-s, 0.0));
        v.set(1, 0, (s, 0.0));
        v.set(1, 1, (c * ph.cos(), -c * ph.sin()));
    } else {
        v.set(0, 0, (c, 0.0));
        v.set(0, 1, (-s, 0.0));
        v.set(1, 0, (s, 0.0));
        v.set(1, 1, (c, 0.0));
    }
    proj_n(n, 1.0).kron(&Cm::eye(2)).add(&proj_n(n, -1.0).kron(&v))
}

/// The Bloch map of the system (dimension 2, index `d s + r`) of a unitary `u` on system (x) reader with the reader in the density matrix
/// `rho_r`: `M_ij = Tr(sigma_i Tr_R(U (sigma_j (x) rho_r) U^dag)) / 2` (real part).
pub fn reduce_dm(u: &Cm, d: usize, rho_r: &Cm) -> M3 {
    let mut m = [[0.0; 3]; 3];
    for j in 0..3 {
        let x = pauli(j).kron(rho_r);
        let y = u.mul(&x).mul(&u.dag());
        let mut z = Cm::zeros(2);
        for a in 0..2 {
            for b in 0..2 {
                let mut s = (0.0, 0.0);
                for r in 0..d {
                    s = cadd(s, y.at(a * d + r, b * d + r));
                }
                z.set(a, b, s);
            }
        }
        for i in 0..3 {
            m[i][j] = 0.5 * pauli(i).mul(&z).trace().0;
        }
    }
    m
}

/// [`reduce_dm`] for a pure reader state `r0`.
pub fn reduce_with(u: &Cm, d: usize, r0: &[C]) -> M3 {
    let mut rr = Cm::zeros(d);
    for i in 0..d {
        for j in 0..d {
            rr.set(i, j, cmul(r0[i], (r0[j].0, -r0[j].1)));
        }
    }
    reduce_dm(u, d, &rr)
}

/// The Bloch map of A1's dilation with the reader in `|0>`.
pub fn reduce(u: &Cm) -> M3 {
    reduce_with(u, 2, &[(1.0, 0.0), (0.0, 0.0)])
}

/// A unitary `V` on `C^d` with `V r_plus = r_minus` for unit vectors (identity off their span).
pub fn pair_unitary(rp: &[C], rm: &[C]) -> Cm {
    let d = rp.len();
    let z = vdot_v(rp, rm); // <r+|r->
    // e2 = (r- - z r+)/|.|
    let mut e2: Vec<C> = (0..d).map(|i| (rm[i].0 - cmul(z, rp[i]).0, rm[i].1 - cmul(z, rp[i]).1)).collect();
    let s = e2.iter().map(|x| cnorm2(*x)).sum::<f64>().sqrt();
    let mut v = Cm::eye(d);
    if s < 1e-300 {
        // r- = z r+ with |z| = 1: a phase on the span of r+
        let ph = (z.0 - 1.0, z.1);
        for i in 0..d {
            for j in 0..d {
                let t = cmul(ph, cmul(rp[i], (rp[j].0, -rp[j].1)));
                let c = v.at(i, j);
                v.set(i, j, cadd(c, t));
            }
        }
        return v;
    }
    for x in e2.iter_mut() {
        *x = (x.0 / s, x.1 / s);
    }
    // V = 1 + (z - 1)|e1><e1| + s |e2><e1| - s |e1><e2| + (conj z - 1)|e2><e2|
    let zc = (z.0, -z.1);
    for i in 0..d {
        for j in 0..d {
            let e1e1 = cmul(rp[i], (rp[j].0, -rp[j].1));
            let e2e1 = cmul(e2[i], (rp[j].0, -rp[j].1));
            let e1e2 = cmul(rp[i], (e2[j].0, -e2[j].1));
            let e2e2 = cmul(e2[i], (e2[j].0, -e2[j].1));
            let mut c = v.at(i, j);
            c = cadd(c, cmul((z.0 - 1.0, z.1), e1e1));
            c = cadd(c, (s * e2e1.0, s * e2e1.1));
            c = cadd(c, (-s * e1e2.0, -s * e1e2.1));
            c = cadd(c, cmul((zc.0 - 1.0, zc.1), e2e2));
            v.set(i, j, c);
        }
    }
    v
}

/// `<a|b>` of two vectors.
pub fn vdot_v(a: &[C], b: &[C]) -> C {
    let mut s = (0.0, 0.0);
    for i in 0..a.len() {
        s = cadd(s, cmul((a[i].0, -a[i].1), b[i]));
    }
    s
}

/// The dilation of a reader pair: `U = P_{+n} (x) 1 + P_{-n} (x) V`, `V r_plus = r_minus`. Plant 34: the reader states unnormalised.
pub fn dilate_pair(n: [f64; 3], rp: &[C], rm: &[C], pl: Plant) -> Cm {
    let mut v = pair_unitary(rp, rm);
    if pl.is(34) {
        v = v.scale((1.1, 0.0));
    }
    proj_n(n, 1.0).kron(&Cm::eye(rp.len())).add(&proj_n(n, -1.0).kron(&v))
}

/// Reader states of bias `mu`: `(sqrt((1+mu)/2), sqrt((1-mu)/2))` and the swapped pair; overlap `sqrt(1 - mu^2)`. Plant 38: overlap `1 - mu`.
pub fn reader_states(mu: f64, pl: Plant) -> ([C; 2], [C; 2]) {
    if pl.is(38) {
        // states with overlap 1 - mu: (cos t, sin t), (sin t, cos t), sin 2t = 1 - mu
        let t = 0.5 * (1.0 - mu).asin();
        return ([(t.cos(), 0.0), (t.sin(), 0.0)], [(t.sin(), 0.0), (t.cos(), 0.0)]);
    }
    let (a, b) = ((0.5 * (1.0 + mu)).sqrt(), (0.5 * (1.0 - mu)).sqrt());
    ([(a, 0.0), (b, 0.0)], [(b, 0.0), (a, 0.0)])
}

pub fn mu_of_e(e: f64) -> f64 {
    (1.0 - e * e).sqrt()
}

/// The vertex of A2 on the joint 4x4: `U = cos(theta/2) - i sin(theta/2) sigma_n (x) sigma_z^P`, the partner in the mixture of
/// polarisation `m`; the Bloch map of the system. Plant 21: the polarisation `0.3` when `0` is labelled.
pub fn vertex_joint(theta: f64, m: f64, n: [f64; 3], pl: Plant) -> M3 {
    let m = if pl.is(21) && m == 0.0 { 0.3 } else { m };
    let sz = pauli(2);
    let g = sigma_n(n).kron(&sz);
    let u = Cm::eye(4).scale(((0.5 * theta).cos(), 0.0)).add(&g.scale((0.0, -(0.5 * theta).sin())));
    let mut rp = Cm::zeros(2);
    rp.set(0, 0, (0.5 * (1.0 + m), 0.0));
    rp.set(1, 1, (0.5 * (1.0 - m), 0.0));
    reduce_dm(&u, 2, &rp)
}

/// A2's closed form `(e, rho) = (sqrt(cos^2 theta + m^2 sin^2 theta), arctan(m tan theta))`.
pub fn vertex_closed(theta: f64, m: f64) -> (f64, f64) {
    ((theta.cos().powi(2) + m * m * theta.sin().powi(2)).sqrt(), (m * theta.tan()).atan())
}

/// Cayley `e = (1 - h/2)/(1 + h/2)` (R4). Plant 07: `(1 - h)/(1 + h)`.
pub fn cayley_e(h: f64, pl: Plant) -> f64 {
    if pl.is(7) {
        (1.0 - h) / (1.0 + h)
    } else {
        (1.0 - 0.5 * h) / (1.0 + 0.5 * h)
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the partners: the 84 non-edge held patterns
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug)]
pub struct Partner {
    pub m32: [usize; 3],
    /// the symmetric lift `pi j/4`
    pub k: [f64; 3],
    /// `k . v`, `v = grad omega/3` (cells per frame)
    pub kv: f64,
    /// `omega` of the beat
    pub omega: f64,
    /// `omega` of the frame (plant 27 reads this one)
    pub omega_frame: f64,
    /// beat period (3 or 6 for the 84)
    pub period: usize,
    /// frame period (plant 40)
    pub frame_period: usize,
    pub places: Vec<usize>,
    pub orbit: usize,
}

pub fn partner_of(p: &Pat) -> Partner {
    let v = drift::v_of(p.k, Fault::NONE);
    Partner {
        m32: p.m32,
        k: p.k,
        kv: dot3(p.k, v),
        omega: phase(true, p.k).1,
        omega_frame: phase(false, p.k).1,
        period: p.period,
        frame_period: frame_period(p.m32),
        places: p.places.clone(),
        orbit: p.orbit,
    }
}

/// The 108 held patterns of lattice `l` with the 24 edge patterns dropped (plant 16 keeps them): the 84 partners, in `drift::build` order.
pub fn partners(l: usize, threads: usize, pl: Plant) -> Vec<Partner> {
    let (pats, _) = drift::build(l, threads);
    pats.iter().filter(|p| pl.is(16) || !p.edge.iter().any(|&e| e)).map(partner_of).collect()
}

/// All 108 patterns as partners (the C2 pair set takes the non-edge pairs of all 108) and the edge flag of each.
pub fn all_patterns(l: usize, threads: usize) -> Vec<(Partner, [bool; 3])> {
    let (pats, _) = drift::build(l, threads);
    pats.iter().map(|p| (partner_of(p), p.edge)).collect()
}

pub fn equal_w(n: usize) -> Vec<f64> {
    vec![1.0 / n as f64; n]
}

pub fn mean_w(x: &[f64], w: &[f64]) -> f64 {
    x.iter().zip(w.iter()).map(|(a, b)| a * b).sum()
}

pub fn var_w(x: &[f64], w: &[f64]) -> f64 {
    let m = mean_w(x, w);
    x.iter().zip(w.iter()).map(|(a, b)| b * (a - m) * (a - m)).sum()
}

// ------------------------------------------------------------------------------------------------------------------------------
// C1: the vertex
// ------------------------------------------------------------------------------------------------------------------------------

/// `N_eff = N + (tau + 1)/2` for a ramp of `tau` beats, `N` for none. Plant 25: the ramp phase not counted.
pub fn n_eff(n: usize, tau: usize, pl: Plant) -> f64 {
    if tau == 0 || pl.is(25) {
        n as f64
    } else {
        n as f64 + 0.5 * (tau as f64 + 1.0)
    }
}

/// `k` with the coupled axes scaled by `1 + lam` (the same for every coupled axis). Plant 12: `(1 + lam)^2`.
pub fn drive_k(k: [f64; 3], axes: [bool; 3], lam: f64, pl: Plant) -> [f64; 3] {
    let f = if pl.is(12) { (1.0 + lam) * (1.0 + lam) } else { 1.0 + lam };
    let mut o = k;
    for a in 0..3 {
        if axes[a] {
            o[a] *= f;
        }
    }
    o
}

pub const ALL_AXES: [bool; 3] = [true, true, true];

/// The ramp `lambda_t = g (t + 1)/tau` (`tau` beats). Plant 15: two beats, labelled `tau`.
pub fn ramp_drive(g: f64, tau: usize, pl: Plant) -> Vec<f64> {
    let t2 = if pl.is(15) { 2 } else { tau };
    (0..t2).map(|t| g * (t + 1) as f64 / t2 as f64).collect()
}

/// The drive at each beat: the ramp, then `n_beats` beats at `g`.
pub fn drive_seq(g: f64, n_beats: usize, ramp_beats: usize, pl: Plant) -> Vec<f64> {
    let mut v = if ramp_beats > 0 { ramp_drive(g, ramp_beats, pl) } else { Vec::new() };
    for _ in 0..n_beats {
        v.push(g);
    }
    v
}

/// The partner: the `+` eigenvector of the undriven beat started at `place` (the beat edge is `place = 0`). Plant 23: `u_-`. Plant 24: an
/// equal superposition of the bands.
pub fn prepare_partner(k: [f64; 3], place: f64, pl: Plant) -> V2 {
    let u = eig_plus(beat_from(k, place));
    if pl.is(23) {
        return perp(u);
    }
    if pl.is(24) {
        let p = perp(u);
        let s = std::f64::consts::FRAC_1_SQRT_2;
        return [((u[0].0 + p[0].0) * s, (u[0].1 + p[0].1) * s), ((u[1].0 + p[1].0) * s, (u[1].1 + p[1].1) * s)];
    }
    u
}

/// `Z = <psi_+|psi_->`: the partner prepared at `place`, driven by `+lambda_t` and `-lambda_t` (each beat the walk's beat started at `place`
/// at `k` scaled on the coupled axes). Plant 11: only axis 1 coupled. Plant 13: the same sign on both branches.
/// The axes the vertex couples (plant 11: only axis 1, labelled isotropic).
pub fn coupled_axes(axes: [bool; 3], pl: Plant) -> [bool; 3] {
    if pl.is(11) {
        [false, true, false]
    } else {
        axes
    }
}

pub fn imprint_z(k: [f64; 3], g: f64, axes: [bool; 3], n_beats: usize, ramp_beats: usize, place: f64, pl: Plant) -> C {
    let axes = coupled_axes(axes, pl);
    let u = prepare_partner(k, place, pl);
    let (mut pp, mut pm) = (u, u);
    for lam in drive_seq(g, n_beats, ramp_beats, pl) {
        let bp = mat_of_q(beat_from(drive_k(k, axes, lam, pl), place));
        let bm = mat_of_q(beat_from(drive_k(k, axes, if pl.is(13) { lam } else { -lam }, pl), place));
        pp = m2apply(&bp, pp);
        pm = m2apply(&bm, pm);
    }
    vdot(pp, pm)
}

fn qconj(q: Q) -> Q {
    [q[0], -q[1], -q[2], -q[3]]
}

/// A4's quaternion form, independent of the state propagation: `Q_+ = prod q(+lambda_t)`, `Q_- = prod q(-lambda_t)`, `q = Q_+^{-1} Q_-`,
/// `Z = q_0 - i q_vec . u_hat` with `u_hat` the axis of the undriven beat at `place` (the engine's `mat_of_q` is `q_0 - i q . sigma`, so the
/// convention of the stake's `+ i` is the conjugate; the overlap `<psi_+|psi_->` is the same object).
pub fn z_quat(k: [f64; 3], g: f64, axes: [bool; 3], n_beats: usize, ramp_beats: usize, place: f64) -> C {
    let (mut qp, mut qm): (Q, Q) = ([1.0, 0.0, 0.0, 0.0], [1.0, 0.0, 0.0, 0.0]);
    for lam in drive_seq(g, n_beats, ramp_beats, Plant::NONE) {
        qp = mul(beat_from(drive_k(k, axes, lam, Plant::NONE), place), qp);
        qm = mul(beat_from(drive_k(k, axes, -lam, Plant::NONE), place), qm);
    }
    let q = mul(qconj(qp), qm);
    let b = beat_from(k, place);
    let vn = (b[1] * b[1] + b[2] * b[2] + b[3] * b[3]).sqrt();
    let uh = [b[1] / vn, b[2] / vn, b[3] / vn];
    (q[0], -(q[1] * uh[0] + q[2] * uh[1] + q[3] * uh[2]))
}

/// The tilt `a(g, k, p) = 1 - |<u(+g)|u(-g)>|`, the eigenvectors `u(+-g)` of the beat started at `place` at `k` scaled by `1 +- g` (all axes).
/// This is the engine path: the quaternion axis eigenvector `eig_plus`.
pub fn branch_overlap(k: [f64; 3], g: f64, place: f64, pl: Plant) -> f64 {
    if pl.is(26) {
        return 0.0; // plant 26: a(g) dropped
    }
    let up = eig_plus(beat_from(drive_k(k, ALL_AXES, g, pl), place));
    let um = eig_plus(beat_from(drive_k(k, ALL_AXES, -g, pl), place));
    1.0 - cnorm2(vdot(up, um)).sqrt()
}

/// The eigenvector of a unitary 2x2 `M` for the eigenvalue `lam`, from its entries (not the quaternion axis).
fn eig_of_2x2(m: &drift::M2, lam: C) -> V2 {
    let c1 = [m[0][1], (lam.0 - m[0][0].0, lam.1 - m[0][0].1)];
    let c2 = [(lam.0 - m[1][1].0, lam.1 - m[1][1].1), m[1][0]];
    let (n1, n2) = (cnorm2(c1[0]) + cnorm2(c1[1]), cnorm2(c2[0]) + cnorm2(c2[1]));
    let (v, n) = if n1 >= n2 { (c1, n1) } else { (c2, n2) };
    let s = n.sqrt();
    [(v[0].0 / s, v[0].1 / s), (v[1].0 / s, v[1].1 / s)]
}

/// The same overlap from a 2x2 diagonalisation of the beat matrix (the eigenvalue of the `+` band is `q_0 - i |q_vec|`).
pub fn branch_overlap_eig(k: [f64; 3], g: f64, place: f64) -> f64 {
    let vec_of = |kk: [f64; 3]| -> V2 {
        let q = beat_from(kk, place);
        let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
        eig_of_2x2(&mat_of_q(q), (q[0], -vn))
    };
    let (up, um) = (vec_of(drive_k(k, ALL_AXES, g, Plant::NONE)), vec_of(drive_k(k, ALL_AXES, -g, Plant::NONE)));
    1.0 - cnorm2(vdot(up, um)).sqrt()
}

pub fn e_rho(z: C) -> (f64, f64) {
    ((z.0 * z.0 + z.1 * z.1).sqrt(), z.1.atan2(z.0))
}

pub fn ensemble(zs: &[C], w: &[f64]) -> C {
    let mut s = (0.0, 0.0);
    for (z, wi) in zs.iter().zip(w.iter()) {
        s = cadd(s, (z.0 * wi, z.1 * wi));
    }
    s
}

/// `Delta_k = omega(S(+g) k) - omega(S(-g) k)`, the exact eigenphase difference of the beat started at `place`.
pub fn delta_phase(k: [f64; 3], g: f64, place: f64) -> f64 {
    omega_of(beat_from(drive_k(k, ALL_AXES, g, Plant::NONE), place)) - omega_of(beat_from(drive_k(k, ALL_AXES, -g, Plant::NONE), place))
}

/// The per-partner overlaps of one run (`n_beats` beats after a ramp of `ramp_beats`) at `place`.
pub fn c1_zs(parts: &[Partner], g: f64, n_beats: usize, ramp_beats: usize, place: f64, pl: Plant, threads: usize) -> Vec<C> {
    par_map(parts, threads, |p| imprint_z(p.k, g, ALL_AXES, n_beats, ramp_beats, place, pl))
}

/// `Z = sum w_k Z_k`. Plant 26: the tilt dropped (each `Z_k` replaced by its eigenphase factor `exp(i Delta_k)`).
pub fn ensemble_z(parts: &[Partner], w: &[f64], g: f64, n_beats: usize, ramp_beats: usize, place: f64, pl: Plant, threads: usize) -> C {
    if pl.is(26) {
        let zs: Vec<C> = par_map(parts, threads, |p| {
            let d = delta_phase(p.k, g, place) * if ramp_beats > 0 || n_beats != 1 { n_eff(n_beats, ramp_beats, Plant::NONE) } else { 1.0 };
            (d.cos(), d.sin())
        });
        return ensemble(&zs, w);
    }
    ensemble(&c1_zs(parts, g, n_beats, ramp_beats, place, pl, threads), w)
}

/// C1F over `n_reads` reads: the product of the per-read factors (each a fresh partner, one beat). Plant 22: the second read has two beats.
pub fn c1f_total(parts: &[Partner], w: &[f64], g: f64, n_reads: usize, place: f64, pl: Plant, threads: usize) -> C {
    let mut tot = (1.0, 0.0);
    let z1 = ensemble_z(parts, w, g, 1, 0, place, pl, threads);
    let z2 = if pl.is(22) { ensemble_z(parts, w, g, 2, 0, place, pl, threads) } else { z1 };
    for r in 0..n_reads {
        tot = cmul(tot, if pl.is(22) && r == 1 { z2 } else { z1 });
    }
    tot
}

/// The phase-only character function `sum w exp(i 6 g N_eff k.v)` (Part A: second order in `g`, the exact function of the `k.v` values).
pub fn phase_only_z(parts: &[Partner], w: &[f64], g: f64, neff: f64) -> C {
    let mut s = (0.0, 0.0);
    for (p, wi) in parts.iter().zip(w.iter()) {
        let a = 6.0 * g * neff * p.kv;
        s = cadd(s, (wi * a.cos(), wi * a.sin()));
    }
    s
}

/// C1Fs: `w_i = 1/n + c (kv_i - m)`, `c = -m/(n Var)` (zero mean of `k.v`).
pub fn weights_zero_mean(parts: &[Partner]) -> Vec<f64> {
    let n = parts.len() as f64;
    let kv: Vec<f64> = parts.iter().map(|p| p.kv).collect();
    let w0 = equal_w(parts.len());
    let (m, var) = (mean_w(&kv, &w0), var_w(&kv, &w0));
    let c = -m / (n * var);
    kv.iter().map(|x| 1.0 / n + c * (x - m)).collect()
}

/// C1Fz: weights `w_i = 1/n + c d_i` with `d = kv - m` (plant 46: `d` the indicator of the partner of least `k.v` minus its mean) solving
/// `Im Z(g) = 0` exactly by Newton on `c`; `None` when a weight goes negative (the variant is then not a distribution). `Plant 46` returns
/// the weights even so (the plant has the gate G-WPOS see a negative weight).
pub fn weights_zero_rho(parts: &[Partner], g: f64, pl: Plant, threads: usize) -> Option<Vec<f64>> {
    let n = parts.len();
    let kv: Vec<f64> = parts.iter().map(|p| p.kv).collect();
    let w0 = equal_w(n);
    let m = mean_w(&kv, &w0);
    let d: Vec<f64> = if pl.is(46) {
        let i0 = (0..n).min_by(|&a, &b| kv[a].partial_cmp(&kv[b]).unwrap()).unwrap();
        (0..n).map(|i| if i == i0 { 1.0 - 1.0 / n as f64 } else { -1.0 / n as f64 }).collect()
    } else {
        kv.iter().map(|x| x - m).collect()
    };
    let zs = c1_zs(parts, g, 1, 0, 0.0, Plant::NONE, threads);
    let im = |c: f64| -> f64 { (0..n).map(|i| (1.0 / n as f64 + c * d[i]) * zs[i].1).sum() };
    let dim = |_c: f64| -> f64 { (0..n).map(|i| d[i] * zs[i].1).sum() };
    let mut c = 0.0f64;
    for _ in 0..8 {
        let f = im(c);
        let df = dim(c);
        if df == 0.0 {
            return None;
        }
        let step = f / df;
        c -= step;
        if step.abs() < 1e-18 {
            break;
        }
    }
    let w: Vec<f64> = (0..n).map(|i| 1.0 / n as f64 + c * d[i]).collect();
    if w.iter().any(|x| *x < 0.0) && !pl.is(46) {
        return None;
    }
    Some(w)
}

/// The smallest `x` in `[lo, hi]` at which the increasing-from-zero function `f` first reaches `target`: a geometric scan to bracket, then bisection.
pub fn first_root(f: &dyn Fn(f64) -> f64, target: f64, lo: f64, hi: f64) -> Option<f64> {
    let mut a = lo;
    if f(a) >= target {
        return None;
    }
    let mut b = a;
    let mut found = false;
    while b < hi {
        b *= 1.05;
        if f(b) >= target {
            found = true;
            break;
        }
        a = b;
    }
    if !found {
        return None;
    }
    for _ in 0..200 {
        let mid = 0.5 * (a + b);
        if f(mid) < target {
            a = mid;
        } else {
            b = mid;
        }
    }
    Some(0.5 * (a + b))
}

// ------------------------------------------------------------------------------------------------------------------------------
// the five numbers of a rule and the bars (stake section 2, 2.1)
// ------------------------------------------------------------------------------------------------------------------------------

/// `(rho, S, gamma, Q, R6)`: the banked values and the stake's bars (section 2.1 table, column "bar").
pub const NAMES: [&str; 5] = ["rho", "S", "gamma", "Q", "R6"];
pub const BANKED: [f64; 5] = [0.0, 0.0, 1.0, 1.0, 1.0];
pub const BARS: [f64; 5] = [1e-9, 1e-6, 1e-6, 1e-6, 1e-6];
/// The resolution floors of section 2.1 (`rho, S, gamma, Q, R6`): `gamma` has `1e-8` at the smallest staked width and `1e-10` at the matched scale; the larger is printed.
pub const FLOORS: [f64; 5] = [1e-12, 1e-9, 1e-8, 1e-12, 1e-10];
/// The smallest known separation from banked, `s_min`, of section 2.1.
pub const S_MIN: [f64; 5] = [1.27e-4, 1e-3, 1.005, 0.1937, 5.0];

/// The five numbers of one rule at its matched scale; `None` is "undefined" and scores FAIL. `reads` counts the reads the numbers come from.
#[derive(Clone, Debug, Default)]
pub struct Numbers {
    pub rho: Option<f64>,
    pub s: Option<f64>,
    pub gamma: Option<f64>,
    pub q: Option<f64>,
    pub r6: Option<f64>,
    pub reads: usize,
}

impl Numbers {
    pub fn get(&self, i: usize) -> Option<f64> {
        match i {
            0 => self.rho,
            1 => self.s,
            2 => self.gamma,
            3 => self.q,
            _ => self.r6,
        }
    }
}

/// Which of the five numbers pass: within the bar of banked. An undefined entry FAILS; a rule with zero reads FAILS on every number (plant 43
/// lets the numbers decide even then).
pub fn score(n: &Numbers, bars: &[f64; 5], pl: Plant) -> [bool; 5] {
    let mut out = [false; 5];
    if n.reads == 0 && !pl.is(43) {
        return out;
    }
    for i in 0..5 {
        out[i] = match n.get(i) {
            Some(x) => x.is_finite() && (x - BANKED[i]).abs() <= bars[i],
            None => false,
        };
    }
    out
}

/// `gamma = ln(W2/W1)/ln(N2/N1)` of two widths `W = -ln e` at two exposures.
pub fn gamma_between(w1: f64, n1: f64, w2: f64, n2: f64) -> f64 {
    (w2 / w1).ln() / (n2 / n1).ln()
}

/// `S = max over places 1..14 of |ln e(p)/ln e(0) - 1|` from the factors at places `0..=14`.
pub fn s_of_places(e: &[f64]) -> f64 {
    let l0 = e[0].ln();
    (1..e.len()).map(|p| (e[p].ln() / l0 - 1.0).abs()).fold(0.0, f64::max)
}

/// `Q`: the mean width of the period-3 patterns over the mean width of the period-6 patterns (ratio of means).
pub fn q_of(widths3: &[f64], widths6: &[f64]) -> f64 {
    let m = |v: &[f64]| v.iter().sum::<f64>() / v.len() as f64;
    m(widths3) / m(widths6)
}

/// `Rec6 = max over N in {0,1,2} of |e(N + window) - e(N)|`, `window = 6` (plant 33: 5), `Rec6_sg = max e(N)(1 - e(1)^6)`; `R6 = Rec6/Rec6_sg`.
pub fn r6_of(e_of: &dyn Fn(usize) -> f64, pl: Plant) -> (f64, f64, f64) {
    let win = if pl.is(33) { 5 } else { 6 };
    let rec = (0..3).map(|n| (e_of(n + win) - e_of(n)).abs()).fold(0.0, f64::max);
    let e1 = e_of(1);
    let sg = (0..3).map(|n| e_of(n) * (1.0 - e1.powi(6))).fold(0.0, f64::max);
    (rec / sg, rec, sg)
}

/// `rho` and `e` read back from a 3x3 channel matrix `M` of the axis `n`: `e` the modulus and `rho` the rotation on a vector perpendicular to `n`.
pub fn rho_e_of_matrix(m: &M3, n: [f64; 3]) -> (f64, f64) {
    let t = if n[0].abs() < 0.9 { [1.0, 0.0, 0.0] } else { [0.0, 1.0, 0.0] };
    let d = dot3(t, n);
    let u = unit3([t[0] - d * n[0], t[1] - d * n[1], t[2] - d * n[2]]);
    let nu = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    let mu = mv(m, u);
    let (c, s) = (dot3(mu, u), dot3(mu, nu));
    ((c * c + s * s).sqrt(), s.atan2(c))
}

/// C0, the banked read: widths `h N` with `h = HREAD`; plant 47: `h (1 + 0.01 N)`; plant 48: widths `x 1.2` on the period-6 partners. The numbers come
/// from the channel matrix of every read, so `reads` counts them.
pub fn c0_numbers(parts: &[Partner], pl: Plant) -> Numbers {
    let n = chi_axis();
    let width = |nn: usize, class6: bool| -> f64 {
        let mut w = HREAD * nn as f64;
        if pl.is(47) {
            w *= 1.0 + 0.01 * nn as f64;
        }
        if pl.is(48) && class6 {
            w *= 1.2;
        }
        w
    };
    let mut reads = 0usize;
    let mut e_rho_of = |nn: usize, class6: bool| -> (f64, f64) {
        reads += 1;
        let r = Read { e: (-width(nn, class6)).exp(), rho: 0.0, n };
        rho_e_of_matrix(&channel(&r, pl), n)
    };
    let (e1, rho1) = e_rho_of(1, false);
    let w1 = -e1.ln();
    let (e4, _) = e_rho_of(4, false);
    let gamma = gamma_between(w1, 1.0, -e4.ln(), 4.0);
    let w3: Vec<f64> = parts.iter().filter(|p| p.period == 3).map(|_| -e_rho_of(1, false).0.ln()).collect();
    let w6: Vec<f64> = parts.iter().filter(|p| p.period == 6).map(|_| -e_rho_of(1, true).0.ln()).collect();
    let q = q_of(&w3, &w6);
    let es: Vec<f64> = (0..=14).map(|_| e_rho_of(1, false).0).collect();
    let s = s_of_places(&es);
    let mut ev: Vec<f64> = Vec::new();
    for nn in 0..9 {
        ev.push(e_rho_of(nn, false).0);
    }
    let (r6, _, _) = r6_of(&|nn| ev[nn], pl);
    Numbers { rho: Some(rho1), s: Some(s), gamma: Some(gamma), q: Some(q), r6: Some(r6), reads }
}

// ------------------------------------------------------------------------------------------------------------------------------
// C1 numbers
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum C1Var {
    P,
    F,
    Fs,
    Fz,
}

impl C1Var {
    pub fn name(self) -> &'static str {
        match self {
            C1Var::P => "C1P",
            C1Var::F => "C1F",
            C1Var::Fs => "C1Fs",
            C1Var::Fz => "C1Fz",
        }
    }
}

/// The partner weights of a variant at the working `g` (`None`: C1Fz's weights are not a distribution).
pub fn c1_weights(parts: &[Partner], var: C1Var, g: f64, pl: Plant, threads: usize) -> Option<Vec<f64>> {
    match var {
        C1Var::P | C1Var::F => Some(equal_w(parts.len())),
        C1Var::Fs => Some(weights_zero_mean(parts)),
        C1Var::Fz => weights_zero_rho(parts, g, pl, threads),
    }
}

/// `Z` of a C1 variant: C1P at `n` beats after the `tau = 16` ramp, the F family `n` reads of one beat each (product), at `place`.
pub fn c1_z(parts: &[Partner], w: &[f64], var: C1Var, g: f64, n: usize, place: f64, pl: Plant, threads: usize) -> C {
    match var {
        C1Var::P => ensemble_z(parts, w, g, n, RAMP_TAU, place, pl, threads),
        _ => c1f_total(parts, w, g, n, place, pl, threads),
    }
}

/// `-ln e` of a C1 variant as a function of `g` (the matched scale is its root at `HREAD`). C1P at `n` beats after the ramp.
pub fn c1_width(parts: &[Partner], var: C1Var, g: f64, n: usize, pl: Plant, threads: usize) -> f64 {
    let w = match c1_weights(parts, var, g, pl, threads) {
        Some(w) => w,
        None => return f64::NAN,
    };
    -e_rho(c1_z(parts, &w, var, g, n, 0.0, pl, threads)).0.ln()
}

/// The matched scale of a C1 variant: the first `g` at which `-ln e = HREAD`.
pub fn c1_matched(parts: &[Partner], var: C1Var, n: usize, pl: Plant, threads: usize) -> Option<f64> {
    first_root(&|g| c1_width(parts, var, g, n, pl, threads), TARGET_NLNE, 1e-4, 0.3)
}

/// The five numbers of a C1 variant at `g`. F family: `rho` at one read, `S` over places 1..14 at one read, `gamma` between `N = 1` and `4` reads,
/// `Q` of the per-mode widths (the partner ensemble does not depend on the system mode, so every mode of both classes has the one width), `R6` from
/// `e(N)`, `N = 0..8` reads. C1P: at `N = 3` and `5` beats after the ramp, `N_eff = N + 8.5`.
pub fn c1_numbers(parts: &[Partner], var: C1Var, g: f64, pl: Plant, threads: usize) -> Numbers {
    let w = match c1_weights(parts, var, g, pl, threads) {
        Some(w) => w,
        None => return Numbers::default(),
    };
    let mut reads = 0usize;
    let np = parts.len();
    let (n1, n2) = if var == C1Var::P { (3usize, 5usize) } else { (1, 4) };
    let z1 = c1_z(parts, &w, var, g, n1, 0.0, pl, threads);
    let z2 = c1_z(parts, &w, var, g, n2, 0.0, pl, threads);
    reads += 2 * np;
    let (e1, rho1) = e_rho(z1);
    let (e2, _) = e_rho(z2);
    let gamma = gamma_between(-e1.ln(), n_eff(n1, if var == C1Var::P { RAMP_TAU } else { 0 }, pl), -e2.ln(), n_eff(n2, if var == C1Var::P { RAMP_TAU } else { 0 }, pl));
    let es: Vec<f64> = (0..=14)
        .map(|p| {
            reads += np;
            e_rho(c1_z(parts, &w, var, g, n1, p as f64, pl, threads)).0
        })
        .collect();
    let s = s_of_places(&es);
    let wd = -e1.ln();
    let w3: Vec<f64> = parts.iter().filter(|p| p.period == 3).map(|_| wd).collect();
    let w6: Vec<f64> = parts.iter().filter(|p| p.period == 6).map(|_| wd).collect();
    let q = q_of(&w3, &w6);
    let ev: Vec<f64> = (0..9)
        .map(|nn| {
            reads += np;
            if var == C1Var::P {
                e_rho(c1_z(parts, &w, var, g, nn, 0.0, pl, threads)).0
            } else {
                e1.powi(nn as i32)
            }
        })
        .collect();
    let (r6, _, _) = r6_of(&|nn| ev[nn], pl);
    Numbers { rho: Some(rho1), s: Some(s), gamma: Some(gamma), q: Some(q), r6: Some(r6), reads }
}

// ------------------------------------------------------------------------------------------------------------------------------
// C2: the band read at any place; the 300 non-edge pairs
// ------------------------------------------------------------------------------------------------------------------------------

/// `R_k(eps, tau)` with the switch at `place`: at place 0 `drift::r_k` (the banked function); at any other place the same construction on the beat started
/// at `place` (undriven `u_+` at `place` carried by the ramp beats, weight in the lower band of the beat at `eps`). Plant 20: always the edge.
pub fn band_read(k: [f64; 3], a: usize, eps: f64, tau: usize, place: f64, pl: Plant) -> f64 {
    let place = if pl.is(20) { 0.0 } else { place };
    if place == 0.0 {
        return drift::r_k(k, a, eps, tau, Fault::NONE);
    }
    let mut psi = eig_plus(beat_from(k, place));
    let lam = if tau == 0 { Vec::new() } else { drift::ramp(eps, tau) };
    for &l in &lam {
        psi = m2apply(&mat_of_q(beat_from(drift::scaled(k, a, l), place)), psi);
    }
    let up = eig_plus(beat_from(drift::scaled(k, a, eps), place));
    cnorm2(vdot(perp(up), psi))
}

/// A6's closed form `eps^2 |k_a <u_-(p)|d_a u_+(p)>|^2` at `place` (the derivative of the gauge-fixed `u_+` by a central difference).
pub fn band_lowest(k: [f64; 3], a: usize, eps: f64, place: f64) -> f64 {
    let h = 1e-5;
    let (mut kp, mut km) = (k, k);
    kp[a] += h;
    km[a] -= h;
    let u0 = eig_plus(beat_from(k, place));
    let up = drift::fix_gauge(u0, eig_plus(beat_from(kp, place)));
    let um = drift::fix_gauge(u0, eig_plus(beat_from(km, place)));
    let d = [((up[0].0 - um[0].0) / (2.0 * h), (up[0].1 - um[0].1) / (2.0 * h)), ((up[1].0 - um[1].0) / (2.0 * h), (up[1].1 - um[1].1) / (2.0 * h))];
    eps * eps * k[a] * k[a] * cnorm2(vdot(perp(u0), d))
}

/// One C2 pair: a held pattern and a non-edge axis.
#[derive(Clone, Debug)]
pub struct Pair {
    pub k: [f64; 3],
    pub axis: usize,
    pub period: usize,
    pub idx: usize,
}

/// The non-edge pairs `(pattern, axis)` with `j_a != 4`, in the pattern order of `drift::build` (the order of `tb_L32.txt.gz`): 300 pairs.
pub fn c2_pairs(all: &[(Partner, [bool; 3])]) -> Vec<Pair> {
    let mut v = Vec::new();
    for (i, (p, edge)) in all.iter().enumerate() {
        for a in 0..3 {
            if !edge[a] {
                v.push(Pair { k: p.k, axis: a, period: p.period, idx: i });
            }
        }
    }
    v
}

/// `gamma = d ln R/d ln tau` over `tau = 1, 2, 4, 8, 16`: the least-squares slope of the five points.
pub fn c2_gamma(pair: &Pair, eps: f64) -> f64 {
    let taus = [1usize, 2, 4, 8, 16];
    let xs: Vec<f64> = taus.iter().map(|t| (*t as f64).ln()).collect();
    let ys: Vec<f64> = taus.iter().map(|t| band_read(pair.k, pair.axis, eps, *t, 0.0, Plant::NONE).ln()).collect();
    let (mx, my) = (xs.iter().sum::<f64>() / 5.0, ys.iter().sum::<f64>() / 5.0);
    let num: f64 = xs.iter().zip(ys.iter()).map(|(x, y)| (x - mx) * (y - my)).sum();
    let den: f64 = xs.iter().map(|x| (x - mx) * (x - mx)).sum();
    num / den
}

/// `Q` of the sudden `R` per `eps`: mean over the period-3 pairs over the mean over the period-6 pairs; the median ratio beside it.
pub fn c2_q(pairs: &[Pair], eps: f64, threads: usize) -> (f64, f64) {
    let r: Vec<f64> = par_map(pairs, threads, |p| band_read(p.k, p.axis, eps, 0, 0.0, Plant::NONE));
    let (mut r3, mut r6) = (Vec::new(), Vec::new());
    for (p, x) in pairs.iter().zip(r.iter()) {
        if p.period == 3 {
            r3.push(*x);
        } else {
            r6.push(*x);
        }
    }
    (q_of(&r3, &r6), drift::median(&r3) / drift::median(&r6))
}

/// The five numbers of C2 at `eps`: `rho` and `gamma` and `R6` are undefined (the band split is not a channel; its exponent is in the ramp length), `S` the
/// largest place law of `-ln(1 - R)` over the pairs, `Q` the worst of the three `eps`.
pub fn c2_numbers(pairs: &[Pair], threads: usize) -> Numbers {
    let eps = 0.05;
    let places: Vec<f64> = (0..=14).map(|p| p as f64).collect();
    let ss: Vec<f64> = par_map(pairs, threads, |p| {
        let e: Vec<f64> = places.iter().map(|pl| 1.0 - band_read(p.k, p.axis, eps, 0, *pl, Plant::NONE)).collect();
        s_of_places(&e)
    });
    let s = ss.iter().cloned().fold(0.0, f64::max);
    let qs: Vec<f64> = [0.0125, 0.025, 0.05].iter().map(|e| c2_q(pairs, *e, threads).0).collect();
    let q = qs.iter().cloned().fold(qs[0], |m, x| if (x - 1.0).abs() > (m - 1.0).abs() { x } else { m });
    Numbers { rho: None, s: Some(s), gamma: None, q: Some(q), r6: None, reads: pairs.len() * (15 + 3) }
}

// ------------------------------------------------------------------------------------------------------------------------------
// C3: return
// ------------------------------------------------------------------------------------------------------------------------------

/// The period (in beats) by which a mode returns: the beat period; plant 17: the frame period.
pub fn return_period(m32: [usize; 3], pl: Plant) -> usize {
    if pl.is(17) {
        frame_period(m32)
    } else {
        beat_period(m32)
    }
}

/// C3's width per beat: `h0 / P_b` for a returning mode, `0` for one that never returns.
pub fn return_width(m32: [usize; 3], h0: f64, pl: Plant) -> f64 {
    let p = return_period(m32, pl);
    if p == 0 {
        0.0
    } else {
        h0 / p as f64
    }
}

/// `(returning count, modes, counts by period 1,2,3,4,6,8,16,32)` on the `l`-lattice (the integer 32-lattice for the staked count).
pub fn returning_census(l: usize, pl: Plant) -> (usize, usize, [usize; 8]) {
    let mut by = [0usize; 8];
    let mut n = 0usize;
    let scale = 32 / l;
    for idx in 0..l * l * l {
        let m = mode_m(idx, l).map(|x| x * scale);
        let p = return_period(m, pl);
        if p != 0 {
            n += 1;
            if let Some(ci) = CLASSES[..8].iter().position(|c| *c == p) {
                by[ci] += 1;
            }
        }
    }
    (n, l * l * l, by)
}

/// `returning_fraction`: the half-offset 16-lattice under beat P (`k = 2 pi (m + 1/2)/16`): the fraction whose beat returns at tolerance `PERIOD_TOL`.
pub fn returning_fraction_half16() -> (usize, usize) {
    let mut n = 0usize;
    for idx in 0..4096 {
        let k = mode_m(idx, 16).map(|x| 2.0 * PI * (x as f64 + 0.5) / 16.0);
        if period(phase(true, k).1, PERIOD_TOL) != 0 {
            n += 1;
        }
    }
    (n, 4096)
}

/// The returning set is closed under `sigma` (cyclic permutation of the three components).
pub fn returning_sigma_closed(l: usize) -> bool {
    let scale = 32 / l;
    for idx in 0..l * l * l {
        let m = mode_m(idx, l).map(|x| x * scale);
        let ms = [m[2], m[0], m[1]];
        if (beat_period(m) != 0) != (beat_period(ms) != 0) {
            return false;
        }
    }
    true
}

/// The five numbers of C3: each by definition of the rule, computed from its widths: `e(N) = exp(-N h0/P_b)`; every number is read from the widths of the 84 partners.
pub fn c3_numbers(parts: &[Partner], pl: Plant) -> Numbers {
    let h0 = HREAD;
    let w1: Vec<(usize, f64)> = parts.iter().map(|p| (p.period, return_width(p.m32, h0, pl))).collect();
    let reads = w1.iter().filter(|x| x.1 > 0.0).count();
    let w3: Vec<f64> = w1.iter().filter(|x| x.0 == 3).map(|x| x.1).collect();
    let w6: Vec<f64> = w1.iter().filter(|x| x.0 == 6).map(|x| x.1).collect();
    let q = q_of(&w3, &w6);
    let wm = w1.iter().map(|x| x.1).sum::<f64>() / w1.len() as f64;
    let e = |n: usize| (-(n as f64) * wm).exp();
    let gamma = gamma_between(-e(1).ln(), 1.0, -e(4).ln(), 4.0);
    let (r6, _, _) = r6_of(&e, pl);
    Numbers { rho: Some(0.0), s: Some(0.0), gamma: Some(gamma), q: Some(q), r6: Some(r6), reads }
}

// ------------------------------------------------------------------------------------------------------------------------------
// C4: the coin traced over position
// ------------------------------------------------------------------------------------------------------------------------------

// ---- C4, continued: the position-space coin walk (coin then travel, as `walk.rs` and the kernel; plant 18 the other order) ----

/// The cell arrays of the coin walk after `frames` frames from the single cell `state = (r, l)`; index `frames + 1 + x`. Plant 18: travel, then coin.
/// Plant 49: the non-unitary coin `[[a, b], [b, a]]`.
pub fn coin_cells(a: f64, state: [C; 2], frames: usize, pl: Plant) -> (Vec<C>, Vec<C>) {
    let mut sim = CoinSim::new(a, state, frames, pl);
    for _ in 0..frames {
        sim.step();
    }
    (sim.r, sim.l)
}

pub struct CoinSim {
    pub r: Vec<C>,
    pub l: Vec<C>,
    pub mid: usize,
    a: f64,
    b: f64,
    pl: Plant,
}

impl CoinSim {
    pub fn new(a: f64, state: [C; 2], frames: usize, pl: Plant) -> CoinSim {
        let w = 2 * frames + 3;
        let mid = frames + 1;
        let mut r = vec![(0.0, 0.0); w];
        let mut l = vec![(0.0, 0.0); w];
        r[mid] = state[0];
        l[mid] = state[1];
        CoinSim { r, l, mid, a, b: (1.0 - a * a).sqrt(), pl }
    }
    fn coin(&mut self) {
        let (a, b) = (self.a, self.b);
        for i in 0..self.r.len() {
            let (x, y) = (self.r[i], self.l[i]);
            self.r[i] = (a * x.0 + b * y.0, a * x.1 + b * y.1);
            self.l[i] = if self.pl.is(49) { (b * x.0 + a * y.0, b * x.1 + a * y.1) } else { (b * x.0 - a * y.0, b * x.1 - a * y.1) };
        }
    }
    fn shift(&mut self) {
        let n = self.r.len();
        let mut r2 = vec![(0.0, 0.0); n];
        let mut l2 = vec![(0.0, 0.0); n];
        for i in 0..n {
            if i + 1 < n {
                r2[i + 1] = self.r[i];
            }
            if i > 0 {
                l2[i - 1] = self.l[i];
            }
        }
        self.r = r2;
        self.l = l2;
    }
    pub fn step(&mut self) {
        if self.pl.is(18) {
            self.shift();
            self.coin();
        } else {
            self.coin();
            self.shift();
        }
    }
    /// `(rho00, rho01, rho11, <x^2>)` now.
    pub fn record(&self) -> (f64, C, f64, f64) {
        let (mut r00, mut r11, mut r01, mut x2) = (0.0, 0.0, (0.0, 0.0), 0.0);
        for i in 0..self.r.len() {
            let (p, q) = (cnorm2(self.r[i]), cnorm2(self.l[i]));
            r00 += p;
            r11 += q;
            r01 = cadd(r01, cmul(self.r[i], (self.l[i].0, -self.l[i].1)));
            let x = i as f64 - self.mid as f64;
            x2 += x * x * (p + q);
        }
        (r00, r01, r11, x2)
    }
}

/// `rho_chi(t)` for `t = 0..=frames` as `(rho00, rho01, rho11, <x^2>)`.
pub fn coin_chirality(a: f64, state: [C; 2], frames: usize, pl: Plant) -> Vec<(f64, C, f64, f64)> {
    let mut sim = CoinSim::new(a, state, frames, pl);
    let mut out = vec![sim.record()];
    for _ in 0..frames {
        sim.step();
        out.push(sim.record());
    }
    out
}

/// The envelope `A(t)`: the half range of `Re rho_chi,01` and of `Im rho_chi,01` over frames `[t, 2t)`, the larger of the two.
pub fn coin_a(series: &[(f64, C, f64, f64)], t: usize) -> f64 {
    let (mut lo_r, mut hi_r, mut lo_i, mut hi_i) = (f64::MAX, f64::MIN, f64::MAX, f64::MIN);
    for f in t..2 * t {
        let c = series[f].1;
        lo_r = lo_r.min(c.0);
        hi_r = hi_r.max(c.0);
        lo_i = lo_i.min(c.1);
        hi_i = hi_i.max(c.1);
    }
    (0.5 * (hi_r - lo_r)).max(0.5 * (hi_i - lo_i))
}

/// The coin's `U_k = diag(e^{-ik}, e^{ik}) C` of one frame (coin then travel; the right-mover gains `e^{-ik}`).
pub fn coin_u(a: f64, k: f64) -> drift::M2 {
    let b = (1.0 - a * a).sqrt();
    let (ck, sk) = (k.cos(), k.sin());
    [[(a * ck, -a * sk), (b * ck, -b * sk)], [(b * ck, b * sk), (-a * ck, -a * sk)]]
}

fn csqrt(z: C) -> C {
    let r = (z.0 * z.0 + z.1 * z.1).sqrt();
    let re = (0.5 * (r + z.0)).max(0.0).sqrt();
    let im = (0.5 * (r - z.0)).max(0.0).sqrt();
    (re, if z.1 < 0.0 { -im } else { im })
}

fn interband(psi: V2, v1: V2, v2: V2) -> (C, C) {
    let (c1, c2) = (vdot(v1, psi), vdot(v2, psi));
    let sc = |c: C, v: V2| -> V2 { [cmul(c, v[0]), cmul(c, v[1])] };
    let (p1, p2) = (sc(c1, v1), sc(c2, v2));
    let cj = |c: C| (c.0, -c.1);
    (cmul(p1[0], cj(p2[1])), cmul(p2[0], cj(p1[1])))
}

/// The interband weights of `rho_chi` at the engine's momentum `k`: `(m_{+-}, m_{-+})` with `m_{+-} = (P_+ chi)_r conj((P_- chi)_l)`, the band projectors
/// from the closed-form eigenvalues of `U_k` (`lambda = -i a sin k +- sqrt(1 - a^2 sin^2 k)`).
pub fn band_weight_m(a: f64, state: [C; 2], k: f64) -> (C, C) {
    let u = coin_u(a, k);
    let sn = (1.0 - a * a * k.sin() * k.sin()).sqrt();
    let lp = (sn, -a * k.sin());
    let lm = (-sn, -a * k.sin());
    let proj = |lam: C, other: C| -> V2 {
        let den = (lam.0 - other.0, lam.1 - other.1);
        let dn = cnorm2(den);
        let inv = (den.0 / dn, -den.1 / dn);
        let uc = [cadd(cmul(u[0][0], state[0]), cmul(u[0][1], state[1])), cadd(cmul(u[1][0], state[0]), cmul(u[1][1], state[1]))];
        let num = [drift::csub(uc[0], cmul(other, state[0])), drift::csub(uc[1], cmul(other, state[1]))];
        [cmul(num[0], inv), cmul(num[1], inv)]
    };
    let (pp, pm) = (proj(lp, lm), proj(lm, lp));
    let cj = |c: C| (c.0, -c.1);
    (cmul(pp[0], cj(pm[1])), cmul(pm[0], cj(pp[1])))
}

/// `U_k` as the Fourier transform of one simulated frame from the two basis chiralities (the order of coin and travel is the simulation's).
pub fn coin_u_sim(a: f64, k: f64, pl: Plant) -> drift::M2 {
    let col = |s: [C; 2]| -> [C; 2] {
        let (r, l) = coin_cells(a, s, 1, pl);
        // psi_k = sum_x psi(x) e^{-ikx}
        let (mut pr, mut pl_) = ((0.0, 0.0), (0.0, 0.0));
        for i in 0..r.len() {
            let x = i as f64 - 2.0;
            let ph = ((-k * x).cos(), (-k * x).sin());
            pr = cadd(pr, cmul(r[i], ph));
            pl_ = cadd(pl_, cmul(l[i], ph));
        }
        [pr, pl_]
    };
    let (c0, c1) = (col([(1.0, 0.0), (0.0, 0.0)]), col([(0.0, 0.0), (1.0, 0.0)]));
    [[c0[0], c1[0]], [c0[1], c1[1]]]
}

/// `m` from the simulated one-frame matrix: eigenvalues from its trace and determinant, eigenvectors from its entries, then the interband element.
pub fn band_weight_m_sim(a: f64, state: [C; 2], k: f64, pl: Plant) -> (C, C) {
    let u = coin_u_sim(a, k, pl);
    let tr = cadd(u[0][0], u[1][1]);
    let det = drift::csub(cmul(u[0][0], u[1][1]), cmul(u[0][1], u[1][0]));
    let disc = drift::csub(cmul(tr, tr), (4.0 * det.0, 4.0 * det.1));
    let sq = csqrt(disc);
    let (l1, l2) = (((tr.0 + sq.0) * 0.5, (tr.1 + sq.1) * 0.5), ((tr.0 - sq.0) * 0.5, (tr.1 - sq.1) * 0.5));
    let (v1, v2) = (eig_of_2x2(&u, l1), eig_of_2x2(&u, l2));
    interband(state, v1, v2)
}

/// The stake's stationary points `k = 0, pi` are the engine's `k = pi/2` and `3 pi/2` (the engine's dispersion is `sin omega = a sin k`; the stake's
/// `cos omega = a cos k` is the same law in the variable shifted by `pi/2`).
pub fn stake_k_to_engine(k: f64) -> f64 {
    k + 0.5 * PI
}

/// `omega(0)` and `omega''(0)` of the stake's dispersion `cos omega = a cos k`.
pub fn omega_stake(a: f64) -> (f64, f64) {
    let w = a.acos();
    (w, a / w.sin())
}

// ------------------------------------------------------------------------------------------------------------------------------
// C5b: interference with a second pattern
// ------------------------------------------------------------------------------------------------------------------------------

/// The period class (3 or 6 beats) of a partner. Plant 40: the frame period.
pub fn class_of(p: &Partner, pl: Plant) -> usize {
    if pl.is(40) {
        p.frame_period
    } else {
        p.period
    }
}

/// The `omega` the pair phases use: the beat's. Plant 27: the frame's.
pub fn omega_pair(p: &Partner, pl: Plant) -> f64 {
    if pl.is(27) {
        p.omega_frame
    } else {
        p.omega
    }
}

/// `(period-3 count, period-6 count)` by `class_of`.
pub fn omega_classes(parts: &[Partner], pl: Plant) -> (usize, usize) {
    (parts.iter().filter(|p| class_of(p, pl) == 3).count(), parts.iter().filter(|p| class_of(p, pl) == 6).count())
}

fn beat_axis(k: [f64; 3], place: f64) -> [f64; 3] {
    let q = beat_from(k, place);
    unit3([q[1], q[2], q[3]])
}

/// The closed-form spinor overlap of two `+`-band eigenvectors at the read cell: `|<u_A|u_B>| = sqrt((1 + n_A . n_B)/2)` for the beat axes.
pub fn overlap_closed(a: &Partner, b: &Partner, place: f64) -> f64 {
    (0.5 * (1.0 + dot3(beat_axis(a.k, place), beat_axis(b.k, place)))).max(0.0).sqrt()
}

/// The engine's `c_AB = |<u_A|u_B>|` from the two eigenvectors. Plant 30: `1`.
pub fn c_ab(a: &Partner, b: &Partner, place: f64, pl: Plant) -> f64 {
    if pl.is(30) {
        return 1.0;
    }
    cnorm2(vdot(eig_plus(beat_from(a.k, place)), eig_plus(beat_from(b.k, place)))).sqrt()
}

/// The ensemble over `B` for pattern `a`: every one of the partners including `a` (plant 31: the other class only), each weight `1/n`.
pub fn pair_set(a: usize, parts: &[Partner], pl: Plant) -> Vec<usize> {
    let ca = class_of(&parts[a], pl);
    (0..parts.len()).filter(|&b| !pl.is(31) || class_of(&parts[b], pl) != ca).collect()
}

pub enum Prep<'a> {
    Aligned,
    Random(&'a [f64]),
}

/// `Z_A(N) = sum_B w_B |c_AB| exp(i (phi_B + N (omega_B - omega_A)))`, `w_B = 1/n`. Plant 28: random phases while labelled aligned.
pub fn pair_z(parts: &[Partner], a: usize, n_beats: usize, place: f64, prep: &Prep, pl: Plant) -> C {
    let nn = parts.len() as f64;
    let rnd: Vec<f64> = if pl.is(28) {
        let mut r = Rng(28);
        (0..parts.len()).map(|_| 2.0 * PI * r.next()).collect()
    } else {
        Vec::new()
    };
    let mut z = (0.0, 0.0);
    for b in pair_set(a, parts, pl) {
        let phi = match prep {
            Prep::Aligned => {
                if pl.is(28) {
                    rnd[b]
                } else {
                    0.0
                }
            }
            Prep::Random(v) => v[b],
        };
        let ph = phi + n_beats as f64 * (omega_pair(&parts[b], pl) - omega_pair(&parts[a], pl));
        let c = c_ab(&parts[a], &parts[b], place, pl);
        z = cadd(z, (c / nn * ph.cos(), c / nn * ph.sin()));
    }
    z
}

/// `(z_s, z_o)`: the sums of `w_B |c_AB|` over `A`'s class (including `A`) and over the other class. Plant 29: exchanged for a period-3 `A`.
pub fn class_sums(parts: &[Partner], a: usize, place: f64, pl: Plant) -> (f64, f64) {
    let nn = parts.len() as f64;
    let ca = class_of(&parts[a], pl);
    let (mut zs, mut zo) = (0.0, 0.0);
    for b in 0..parts.len() {
        let c = c_ab(&parts[a], &parts[b], place, Plant::NONE) / nn;
        if class_of(&parts[b], pl) == ca {
            zs += c;
        } else {
            zo += c;
        }
    }
    if pl.is(29) && ca == 3 {
        (zo, zs)
    } else {
        (zs, zo)
    }
}

/// The closed form of `Z_A(N)` from the class sums (aligned): `z_s + z_o exp(i sigma N pi/3)`, `sigma = +1` for a period-6 `A`, `-1` for period 3.
pub fn z_from_sums(zs: f64, zo: f64, n: usize, class: usize) -> C {
    let sg = if class == 6 { 1.0 } else { -1.0 };
    let ph = sg * n as f64 * PI / 3.0;
    (zs + zo * ph.cos(), zo * ph.sin())
}

/// The stake's phase-only model: other-class weight `w`, `|c| = 1`: `e(N) = |(1 - w) + w exp(i N pi/3)|`.
pub fn c5b_matched_e(w: f64, n: usize) -> f64 {
    let ph = n as f64 * PI / 3.0;
    ((1.0 - w + w * ph.cos()).powi(2) + (w * ph.sin()).powi(2)).sqrt()
}

/// `w` with `1 - e(1) = 1 - exp(-HREAD)` in the phase-only model (`|Z|^2 = 1 - w(1 - w)`).
pub fn c5b_matched_w() -> f64 {
    let target = (-2.0 * HREAD).exp();
    let p = 1.0 - target; // w (1 - w) = p
    0.5 * (1.0 - (1.0 - 4.0 * p).sqrt())
}

/// The numbers of C5b: the engine's `|c_AB|` profile, aligned. `rho` the worst `|arg Z_A(1)|`, `S` the worst place law at `N = 6`, `gamma` undefined (`e(N)` is
/// 6-periodic), `Q` the ratio of the mean one-beat widths of the two classes, `R6` the worst `Rec6/Rec6_sg`.
pub fn c5b_numbers(parts: &[Partner], pl: Plant, threads: usize) -> Numbers {
    let idx: Vec<usize> = (0..parts.len()).collect();
    let rows: Vec<(f64, f64, f64, f64)> = par_map(&idx, threads, |&a| {
        let z1 = pair_z(parts, a, 1, 0.0, &Prep::Aligned, pl);
        let (e1, rho1) = e_rho(z1);
        let es: Vec<f64> = (0..=14).map(|p| e_rho(pair_z(parts, a, 6, p as f64, &Prep::Aligned, pl)).0).collect();
        let s = s_of_places(&es);
        let ev: Vec<f64> = (0..9).map(|n| e_rho(pair_z(parts, a, n, 0.0, &Prep::Aligned, pl)).0).collect();
        let (r6, _, _) = r6_of(&|n| ev[n], pl);
        (rho1, s, -e1.ln(), r6)
    });
    let worst = |f: &dyn Fn(&(f64, f64, f64, f64)) -> f64, banked: f64| rows.iter().map(|r| f(r)).fold(0.0f64, |m, x| if (x - banked).abs() > (m - banked).abs() { x } else { m });
    let w3: Vec<f64> = parts.iter().zip(rows.iter()).filter(|(p, _)| p.period == 3).map(|(_, r)| r.2).collect();
    let w6: Vec<f64> = parts.iter().zip(rows.iter()).filter(|(p, _)| p.period == 6).map(|(_, r)| r.2).collect();
    Numbers {
        rho: Some(worst(&|r| r.0, 0.0)),
        s: Some(worst(&|r| r.1, 0.0)),
        gamma: None,
        q: Some(q_of(&w3, &w6)),
        r6: Some(worst(&|r| r.3, 1.0)),
        reads: parts.len() * parts.len() * (15 + 10),
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the third: IPF share, chain share, lock family, record triples, the word, orbit charges
// ------------------------------------------------------------------------------------------------------------------------------

pub fn ent(p: &[f64]) -> f64 {
    -p.iter().map(|x| if *x > 0.0 { x * x.ln() } else { 0.0 }).sum::<f64>()
}

/// Marginal of an `a x b x c` array (index `(i b + j) c + k`) keeping the flagged slots.
pub fn marg(p: &[f64], dims: [usize; 3], keep: [bool; 3]) -> Vec<f64> {
    let d: Vec<usize> = (0..3).map(|i| if keep[i] { dims[i] } else { 1 }).collect();
    let mut out = vec![0.0; d[0] * d[1] * d[2]];
    for i in 0..dims[0] {
        for j in 0..dims[1] {
            for k in 0..dims[2] {
                let (ii, jj, kk) = (if keep[0] { i } else { 0 }, if keep[1] { j } else { 0 }, if keep[2] { k } else { 0 });
                out[(ii * d[1] + jj) * d[2] + kk] += p[(i * dims[1] + j) * dims[2] + k];
            }
        }
    }
    out
}

/// The maximum-entropy distribution `q` with the three pair marginals of `p` (IPF from the uniform distribution, to `1e-14` in the marginals), and
/// `share = H(q) - H(p)`. Plant 36: only two of the three marginals are iterated. Plant 52: started from a skewed distribution, three sweeps.
pub fn share_ipf_dims(p: &[f64], dims: [usize; 3], pl: Plant) -> (f64, Vec<f64>) {
    let n = p.len();
    let pairs: [[bool; 3]; 3] = [[true, true, false], [true, false, true], [false, true, true]];
    let targets: Vec<Vec<f64>> = pairs.iter().map(|k| marg(p, dims, *k)).collect();
    let mut q: Vec<f64> = if pl.is(52) {
        let mut v: Vec<f64> = (0..n).map(|i| 1.0 + 20.0 * (i % 3) as f64).collect();
        let s: f64 = v.iter().sum();
        for x in v.iter_mut() {
            *x /= s;
        }
        v
    } else {
        vec![1.0 / n as f64; n]
    };
    let used = if pl.is(36) { 2 } else { 3 };
    let max_sweeps = if pl.is(52) { 3 } else { 200000 };
    for _ in 0..max_sweeps {
        for (t, keep) in pairs.iter().enumerate().take(used) {
            let m = marg(&q, dims, *keep);
            let d: Vec<usize> = (0..3).map(|i| if keep[i] { dims[i] } else { 1 }).collect();
            for i in 0..dims[0] {
                for j in 0..dims[1] {
                    for k in 0..dims[2] {
                        let (ii, jj, kk) = (if keep[0] { i } else { 0 }, if keep[1] { j } else { 0 }, if keep[2] { k } else { 0 });
                        let mi = (ii * d[1] + jj) * d[2] + kk;
                        if m[mi] > 0.0 {
                            q[(i * dims[1] + j) * dims[2] + k] *= targets[t][mi] / m[mi];
                        }
                    }
                }
            }
        }
        if pl.is(52) {
            continue;
        }
        let mut err = 0.0f64;
        for (t, keep) in pairs.iter().enumerate().take(used) {
            let m = marg(&q, dims, *keep);
            for (a, b) in m.iter().zip(targets[t].iter()) {
                err = err.max((a - b).abs());
            }
        }
        if err < 1e-15 {
            break;
        }
    }
    (ent(&q) - ent(p), q)
}

pub fn share_ipf(p: &[f64; 8], pl: Plant) -> f64 {
    share_ipf_dims(&p[..], [2, 2, 2], pl).0
}

/// The largest `|marginal of q - marginal of p|` over the three pair marginals.
pub fn ipf_marginal_err(p: &[f64], q: &[f64], dims: [usize; 3]) -> f64 {
    let mut e = 0.0f64;
    for keep in [[true, true, false], [true, false, true], [false, true, true]] {
        let (a, b) = (marg(p, dims, keep), marg(q, dims, keep));
        for (x, y) in a.iter().zip(b.iter()) {
            e = e.max((x - y).abs());
        }
    }
    e
}

/// The closed-form share of a chain `b1 -> b2 -> b3`: `H(p12) + H(p23) - H(p2) - H(p)` (no IPF; valid with zero transition probabilities).
/// Plant 53 is the caller passing a non-chain.
pub fn share_chain(p: &[f64; 8]) -> f64 {
    let d = [2, 2, 2];
    ent(&marg(&p[..], d, [true, true, false])) + ent(&marg(&p[..], d, [false, true, true])) - ent(&marg(&p[..], d, [false, true, false])) - ent(&p[..])
}

/// The data's own ceiling on the share: `H(q) <= H(p_jk) + H(p_jl) - H(p_j)` for every centre `j` (a factorisation of `q`), so
/// `share <= min_j [H(p_jk) + H(p_jl) - H(p_j)] - H(p)`.
pub fn data_ceiling(p: &[f64; 8]) -> f64 {
    let d = [2, 2, 2];
    let h = |keep: [bool; 3]| ent(&marg(&p[..], d, keep));
    let c0 = h([true, true, false]) + h([true, false, true]) - h([true, false, false]);
    let c1 = h([true, true, false]) + h([false, true, true]) - h([false, true, false]);
    let c2 = h([true, false, true]) + h([false, true, true]) - h([false, false, true]);
    c0.min(c1).min(c2) - ent(&p[..])
}

/// The centred correlation matrix of the three bits (`+-1`).
pub fn corr3(p: &[f64; 8]) -> [[f64; 3]; 3] {
    let bit = |idx: usize, s: usize| if (idx >> (2 - s)) & 1 == 1 { -1.0 } else { 1.0 };
    let e1 = |s: usize| (0..8).map(|i| p[i] * bit(i, s)).sum::<f64>();
    let e2 = |s: usize, t: usize| (0..8).map(|i| p[i] * bit(i, s) * bit(i, t)).sum::<f64>();
    let mut c = [[0.0; 3]; 3];
    for s in 0..3 {
        for t in 0..3 {
            c[s][t] = e2(s, t) - e1(s) * e1(t);
        }
    }
    c
}

/// The raw second moments `E[b_s b_t]` (`+-1` bits) and the third `E[b_1 b_2 b_3]`.
pub fn moments3(p: &[f64; 8]) -> ([[f64; 3]; 3], f64) {
    let bit = |idx: usize, s: usize| if (idx >> (2 - s)) & 1 == 1 { -1.0 } else { 1.0 };
    let mut m = [[0.0; 3]; 3];
    for s in 0..3 {
        for t in 0..3 {
            m[s][t] = (0..8).map(|i| p[i] * bit(i, s) * bit(i, t)).sum();
        }
    }
    (m, (0..8).map(|i| p[i] * bit(i, 0) * bit(i, 1) * bit(i, 2)).sum())
}

/// `S_total = -ln det C` of the centred correlation matrix (`S_pairwise`).
pub fn s_total(p: &[f64; 8]) -> f64 {
    let c = corr3(p);
    -(det3(&c)).ln()
}

/// `(1 - mu) uniform + mu parity` (the parity state is uniform on the even triples). Plant 37: `(1 - mu) parity + mu uniform`.
pub fn lock_family(mu: f64, pl: Plant) -> [f64; 8] {
    let m = if pl.is(37) { 1.0 - mu } else { mu };
    let mut p = [0.0; 8];
    for i in 0..8usize {
        let even = (i.count_ones() % 2) == 0;
        p[i] = (1.0 - m) / 8.0 + if even { m / 4.0 } else { 0.0 };
    }
    p
}

pub fn lock_share_closed(mu: f64) -> f64 {
    0.5 * ((1.0 + mu) * (1.0 + mu).ln() + (1.0 - mu) * (1.0 - mu).ln())
}

/// Binary entropy in nats. Plant 51: base 2.
pub fn h_b(w: f64, pl: Plant) -> f64 {
    let h = -w * w.ln() - (1.0 - w) * (1.0 - w).ln();
    if pl.is(51) {
        h / std::f64::consts::LN_2
    } else {
        h
    }
}

/// The XOR triple `(X, Y, X xor Y)` of the class bits: `X` fair, `Y = 1` with weight `w` (the other class); at `w = 1/2` the parity triple. Plant 35: AND.
pub fn class_xor_triple(w: f64, pl: Plant) -> [f64; 8] {
    let mut p = [0.0; 8];
    for x in 0..2usize {
        for y in 0..2usize {
            let c = if pl.is(35) { x & y } else { x ^ y };
            let pr = 0.5 * if y == 1 { w } else { 1.0 - w };
            p[(x << 2) | (y << 1) | c] += pr;
        }
    }
    p
}

/// Segment of sub-steps `a..b` (cyclic mod 15) of the beat at `k`, as a quaternion (newest on the left).
pub fn seg(k: [f64; 3], a: usize, b: usize) -> Q {
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    for s in a..b {
        let (ax, sz) = SUBS[s % 15];
        acc = mul(rot(ax, k[ax] * sz / 2.0), acc);
    }
    acc
}

/// The unit axis `n_g = (0.3, 0.5, sqrt(0.66))` normalised (generic: free set empty).
pub fn n_generic(pl: Plant) -> [f64; 3] {
    if pl.is(45) {
        return read_axes()[3].1;
    }
    unit3([0.3, 0.5, 0.66f64.sqrt()])
}

/// The weak-record whole: system (the pattern's `+` spinor prepared at `s0`) and three reader qubits, `U = U_3 W_3 U_2 W_2 U_1 W_1` with
/// `U_i = P_{+n} (x) 1 + P_{-n} (x) X_i`, readers in `r_+ = (a, b)`, `W_i` the walk's sub-steps between the read times `s0 + offs[i]`. Returns the 16x16
/// unitary and the initial vector; index `8 s + 4 r1 + 2 r2 + r3`.
pub fn record_whole(k: [f64; 3], s0: usize, offs: [usize; 3], mu: f64, n: [f64; 3], pl: Plant) -> (Cm, Vec<C>) {
    let (rp, _) = reader_states(mu, pl);
    let x = {
        let mut m = Cm::zeros(2);
        m.set(0, 1, (1.0, 0.0));
        m.set(1, 0, (1.0, 0.0));
        m
    };
    let i2 = Cm::eye(2);
    let mut whole = Cm::eye(16);
    let mut t_prev = s0;
    for i in 0..3 {
        let t_i = s0 + offs[i];
        let w = mat_of_q_cm(seg(k, t_prev, t_i)).kron(&Cm::eye(8));
        let mut readers: [Cm; 3] = [i2.clone(), i2.clone(), i2.clone()];
        readers[i] = x.clone();
        let upl = proj_n(n, 1.0).kron(&i2).kron(&i2).kron(&i2);
        let umi = proj_n(n, -1.0).kron(&readers[0]).kron(&readers[1]).kron(&readers[2]);
        let u = upl.add(&umi);
        whole = u.mul(&w).mul(&whole);
        t_prev = t_i;
    }
    let psi = eig_plus(beat_from(k, s0 as f64));
    let mut init = vec![(0.0, 0.0); 16];
    for s in 0..2 {
        for r1 in 0..2 {
            for r2 in 0..2 {
                for r3 in 0..2 {
                    let amp = cmul(cmul(cmul(psi[s], rp[r1]), rp[r2]), rp[r3]);
                    init[8 * s + 4 * r1 + 2 * r2 + r3] = amp;
                }
            }
        }
    }
    (whole, init)
}

pub fn mat_of_q_cm(q: Q) -> Cm {
    let m = mat_of_q(q);
    let mut c = Cm::zeros(2);
    for i in 0..2 {
        for j in 0..2 {
            c.set(i, j, m[i][j]);
        }
    }
    c
}

/// The record distribution `p(b1, b2, b3)` of the three weak reads (index `4 b1 + 2 b2 + b3`, bit 0 = agrees with `+n`). Plant 39: projective reads
/// (the system collapsed between reads) labelled weak.
pub fn record_triple(k: [f64; 3], s0: usize, offs: [usize; 3], mu: f64, n: [f64; 3], pl: Plant) -> [f64; 8] {
    if pl.is(39) {
        return projective_triple(k, s0, offs, n);
    }
    let (u, init) = record_whole(k, s0, offs, mu, n, pl);
    let out = u.apply(&init);
    let mut p = [0.0; 8];
    for s in 0..2 {
        for r in 0..8 {
            p[r] += cnorm2(out[8 * s + r]);
        }
    }
    p
}

/// Three Lueders reads of the system along `n` with the walk between (`T-a1`): the joint distribution of the three signs (bit 0 = `+n`).
pub fn projective_triple(k: [f64; 3], s0: usize, offs: [usize; 3], n: [f64; 3]) -> [f64; 8] {
    let pp = mat_p(n, 1.0);
    let pm = mat_p(n, -1.0);
    let mut p = [0.0; 8];
    for code in 0..8usize {
        let mut psi = eig_plus(beat_from(k, s0 as f64));
        let mut t_prev = s0;
        let mut prob = 1.0;
        for i in 0..3 {
            let t_i = s0 + offs[i];
            psi = m2apply(&mat_of_q(seg(k, t_prev, t_i)), psi);
            t_prev = t_i;
            let bit = (code >> (2 - i)) & 1;
            let proj = if bit == 0 { &pp } else { &pm };
            let ph = m2apply(proj, psi);
            let w = cnorm2(ph[0]) + cnorm2(ph[1]);
            prob *= w;
            if w > 0.0 {
                let s = w.sqrt();
                psi = [(ph[0].0 / s, ph[0].1 / s), (ph[1].0 / s, ph[1].1 / s)];
            }
        }
        p[code] = prob;
    }
    p
}

fn mat_p(n: [f64; 3], s: f64) -> drift::M2 {
    let c = proj_n(n, s);
    [[c.at(0, 0), c.at(0, 1)], [c.at(1, 0), c.at(1, 1)]]
}

/// The independent theory of the pair correlations: `mu^2 Re <psi_0| A_i A_j |psi_0>` with `A_i = W_i^dag sigma_n W_i` (2x2 products only).
pub fn record_pair_theory(k: [f64; 3], s0: usize, offs: [usize; 3], mu: f64, n: [f64; 3]) -> [[f64; 3]; 3] {
    let psi0 = eig_plus(beat_from(k, s0 as f64));
    let sn = sigma_n(n);
    let mut a: Vec<Cm> = Vec::new();
    for i in 0..3 {
        let w = mat_of_q_cm(seg(k, s0, s0 + offs[i]));
        a.push(w.dag().mul(&sn).mul(&w));
    }
    let v = [psi0[0], psi0[1]];
    let mut m = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            if i == j {
                m[i][j] = 1.0;
                continue;
            }
            // Re <psi| A_i A_j |psi> with each ordering averaged (the symmetrised product)
            let aij = a[i].mul(&a[j]).apply(&v);
            let aji = a[j].mul(&a[i]).apply(&v);
            let x = 0.5 * (vdot_v(&v, &aij).0 + vdot_v(&v, &aji).0);
            m[i][j] = mu * mu * x;
        }
    }
    m
}

/// The 16 words: five signs `(w1, w2, s1, s2, s3)` (`+1` or `-1`, standing for `+-1/2`) with an even number of minus signs (plant 41: odd).
pub fn word_states(pl: Plant) -> Vec<[i8; 5]> {
    let mut v = Vec::new();
    for code in 0..32u32 {
        let minus = code.count_ones();
        let ok = if pl.is(41) { minus % 2 == 1 } else { minus % 2 == 0 };
        if ok {
            let mut w = [1i8; 5];
            for i in 0..5 {
                if (code >> i) & 1 == 1 {
                    w[i] = -1;
                }
            }
            v.push(w);
        }
    }
    v
}

/// `(T3, Y)` in sixths for a word: `Q = w1 + (s1 + s2 + s3)/3`, `T3 = (w1 - w2)/2`, `Y = Q - T3`, signs `+-1/2`.
pub fn t3_y_sixths(w: &[i8; 5]) -> (i32, i32) {
    let h = |x: i8| x as i32; // +-1 stands for +-1/2
    let q6 = 3 * h(w[0]) + (h(w[2]) + h(w[3]) + h(w[4]));
    let t3_6 = 3 * (h(w[0]) - h(w[1])) / 2;
    (t3_6, q6 - t3_6)
}

/// The multiset of `(T3, Y)` in sixths that FRAME-SIXTEEN-1 stakes (one generation's): `(+-1/2, 1/6)` x3 each, `(+-1/2, -1/2)`, `(0, -2/3)` x3, `(0, 1/3)` x3, `(0, 1)`, `(0, 0)`.
pub fn sixteen_multiset() -> Vec<(i32, i32)> {
    let mut v = Vec::new();
    for t in [3, -3] {
        for _ in 0..3 {
            v.push((t, 1));
        }
        v.push((t, -3));
    }
    for _ in 0..3 {
        v.push((0, -4));
    }
    for _ in 0..3 {
        v.push((0, 2));
    }
    v.push((0, 6));
    v.push((0, 0));
    v.sort();
    v
}

/// The distribution of three bits `(a, b, c)` of the word over the 16 words (uniform on the words), as an `a x b x c` array of the given alphabets: `groups` lists
/// for each slot the indices of the word's five bits that it holds.
pub fn word_distribution(words: &[[i8; 5]], groups: &[Vec<usize>; 3]) -> (Vec<f64>, [usize; 3]) {
    let dims = [1usize << groups[0].len(), 1usize << groups[1].len(), 1usize << groups[2].len()];
    let mut p = vec![0.0; dims[0] * dims[1] * dims[2]];
    for w in words {
        let val = |g: &Vec<usize>| -> usize { g.iter().fold(0usize, |acc, &i| (acc << 1) | if w[i] < 0 { 1 } else { 0 }) };
        let (a, b, c) = (val(&groups[0]), val(&groups[1]), val(&groups[2]));
        p[(a * dims[1] + b) * dims[2] + c] += 1.0 / words.len() as f64;
    }
    (p, dims)
}

/// Every set partition of `0..n` into exactly `k` non-empty blocks (blocks ordered by their smallest element): `S(n, k)` of them.
pub fn groupings(n: usize, k: usize) -> Vec<Vec<Vec<usize>>> {
    fn rec(i: usize, n: usize, k: usize, cur: &mut Vec<Vec<usize>>, out: &mut Vec<Vec<Vec<usize>>>) {
        if i == n {
            if cur.len() == k {
                out.push(cur.clone());
            }
            return;
        }
        for b in 0..cur.len() {
            cur[b].push(i);
            rec(i + 1, n, k, cur, out);
            cur[b].pop();
        }
        if cur.len() < k {
            cur.push(vec![i]);
            rec(i + 1, n, k, cur, out);
            cur.pop();
        }
    }
    let mut out = Vec::new();
    rec(0, n, k, &mut Vec::new(), &mut out);
    out
}

/// `F_k(place) = cum_k(place)/Phi_k` for the three members of each non-edge size-3 orbit, in the order `k, sigma k, sigma^2 k`. Plant 42: the place is 7
/// whatever the caller asks.
pub fn orbit_charges(pats: &[Pat], orbs: &[drift::Orb], place: f64, pl: Plant) -> Vec<[f64; 3]> {
    let place = if pl.is(42) { 7.0 } else { place };
    let mut out = Vec::new();
    for o in orbs {
        if o.edge || o.members.len() != 3 {
            continue;
        }
        let mut f = [0.0; 3];
        for (i, &m) in o.members.iter().enumerate() {
            let g = gvec(pats[m].k);
            let phi: f64 = g.iter().sum();
            f[i] = cum(&g, place) / phi;
        }
        out.push(f);
    }
    out
}

// ------------------------------------------------------------------------------------------------------------------------------
// the rent run with a given width (the dose line's rent and decay rows)
// ------------------------------------------------------------------------------------------------------------------------------

/// RENT-CUT-1's `run` (`held_reads::rent_run_groups` for one group) with the read width `h` a parameter instead of `HREAD`: the same beats, the same
/// pump, the same restore. Nothing else differs.
pub fn rent_run_h(lat: Lattice, reads: Reads, a: f64, h: f64) -> RentRun {
    let eps = 1.0;
    let bits: Vec<u32> = vec![1; lat.n_modes()];
    let mut w = Held::with_groups(lat, DELTA, h, reads, bits, 1, None);
    let pump = Pump::Linear(a);
    let mut rent = 0.0;
    let mut tail: Vec<f64> = Vec::new();
    for b in 0..4000 {
        w.beat(pump);
        if b >= 3900 {
            tail.push(w.rho_g(0));
        }
        if b == 3999 {
            rent = w.rent_g[0];
        }
    }
    let rho_ss = w.rho_g(0);
    w.drift = 0.0;
    w.t = 0.0;
    let held = w.clone();
    let (mut u, mut p) = (held.clone(), held.clone());
    p.push(eps);
    let mut chi = vec![p.rho_g(0) - u.rho_g(0)];
    for _ in 0..6000 {
        u.beat(pump);
        p.beat(pump);
        chi.push(p.rho_g(0) - u.rho_g(0));
    }
    drop(u);
    drop(p);
    let mut c = held.clone();
    let mut cut = vec![c.rho_g(0)];
    for _ in 0..5000 {
        c.beat(Pump::Off);
        cut.push(c.rho_g(0));
    }
    let h1 = tail.iter().fold(0.0f64, |m, x| m.max((x - tail[0]).abs()));
    RentRun { count: held.count(0), rho_ss, rent, h1, h2: 0.0, h3: 0.0, h4: 0.0, cut }
}

// ------------------------------------------------------------------------------------------------------------------------------
// A8: the Bloch length of one mode
// ------------------------------------------------------------------------------------------------------------------------------

/// The Bloch length of the `+` spinor of the beat at `k` before and after `n_beats` beats of the walk (the beat's rotation of the Bloch vector). Plant 32:
/// a read of `h = 0.02` inside each beat (a non-unitary step).
pub fn bloch_length(k: [f64; 3], n_beats: usize, pl: Plant) -> (f64, f64) {
    let u = eig_plus(beat_from(k, 0.0));
    let ab = cmul((u[0].0, -u[0].1), u[1]);
    let mut r = [2.0 * ab.0, 2.0 * ab.1, cnorm2(u[0]) - cnorm2(u[1])];
    let len = |r: &[f64; 3]| (r[0] * r[0] + r[1] * r[1] + r[2] * r[2]).sqrt();
    let l0 = len(&r);
    let m = rot_matrix_quat(beat_from(k, 0.0));
    let n = chi_axis();
    for _ in 0..n_beats {
        r = mv(&m, r);
        if pl.is(32) {
            read_vec(&mut r, &n, (-HREAD).exp());
        }
    }
    (l0, len(&r))
}

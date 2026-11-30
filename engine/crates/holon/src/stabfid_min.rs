//! STABFID-6B minimiser (`conformance/rank/STABFID6B_PREREG.md` section 4.3), the family
//! generators of 4.2, the rational rounding and the planted-hole constructor of G7. Rust, std
//! only. Floating point appears here and ONLY here: every verdict is made by the exact integer
//! certifier of `stabfid.rs` (G3) on a rounded vector.
//!
//! Layout of a state: `[re_0 .. re_{d-1}, im_0 .. im_{d-1}]` with `d = 2^n`.
//! The objective is `F(phi) = max_s |<s|phi>|^2 / |phi|^2` over a [`StabTable`] (the full
//! `36,720` set, or a planted reduction of it).

#![allow(clippy::needless_range_loop)]

use crate::stabfid::{keep_mask_below, StabTable, Zi};
use crate::stabrank::Rng;

// ---------------------------------------------------------------------------- states

/// A seeded Haar-random state: `2d` standard normals (Box-Muller from [`Rng`]), normalised.
pub fn haar_state(seed: u64, dim: usize) -> Vec<f64> {
    let mut rng = Rng::new(seed);
    let mut v = Vec::with_capacity(2 * dim);
    while v.len() < 2 * dim {
        let u1 = 1.0 - rng.f64(); // (0, 1]
        let u2 = rng.f64();
        let r = (-2.0 * u1.ln()).sqrt();
        v.push(r * (2.0 * std::f64::consts::PI * u2).cos());
        v.push(r * (2.0 * std::f64::consts::PI * u2).sin());
    }
    v.truncate(2 * dim);
    // the pairs came out as (g0, g1, g2, ...): the first dim are re, the next dim are im
    normalise(&mut v);
    v
}

pub fn normalise(v: &mut [f64]) {
    let n = v.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in v.iter_mut() {
        *x /= n;
    }
}

/// `round(phi * S)` with `S = 2^bits / max_x |phi_x|`, so every `|v_x| <= 2^bits (+1)`.
pub fn round_zi(phi: &[f64], bits: u32) -> Vec<Zi> {
    let d = phi.len() / 2;
    let m = (0..d).map(|x| (phi[x] * phi[x] + phi[d + x] * phi[d + x]).sqrt()).fold(0.0, f64::max);
    let s = (1u64 << bits) as f64 / m;
    (0..d).map(|x| ((phi[x] * s).round() as i64, (phi[d + x] * s).round() as i64)).collect()
}

/// The (unit-norm) float state of a `Z[i]` vector.
pub fn zi_to_f64(v: &[Zi]) -> Vec<f64> {
    let d = v.len();
    let mut out = vec![0.0; 2 * d];
    for x in 0..d {
        out[x] = v[x].0 as f64;
        out[d + x] = v[x].1 as f64;
    }
    normalise(&mut out);
    out
}

// ---------------------------------------------------------------------------- the objective

/// The dense overlap table of a stabilizer set: `s_x` (with the `2^{-k/2}`) as `f64`.
pub struct Obj {
    pub dim: usize,
    pub m: usize,
    tre: Vec<f64>,
    tim: Vec<f64>,
}

impl Obj {
    pub fn new(t: &StabTable) -> Obj {
        let dim = t.dim();
        let m = t.len();
        let mut tre = vec![0.0; m * dim];
        let mut tim = vec![0.0; m * dim];
        for s in 0..m {
            let sc = 2f64.powf(-(t.k[s] as f64) / 2.0);
            for (x, &e) in t.row(s).iter().enumerate() {
                let (r, i) = match e {
                    0 => (1.0, 0.0),
                    1 => (0.0, 1.0),
                    2 => (-1.0, 0.0),
                    3 => (0.0, -1.0),
                    _ => (0.0, 0.0),
                };
                tre[s * dim + x] = r * sc;
                tim[s * dim + x] = i * sc;
            }
        }
        Obj { dim, m, tre, tim }
    }

    /// `z_s = <s|phi>` (unnormalised `phi`): `zr`, `zi` per state.
    pub fn z(&self, phi: &[f64], zr: &mut [f64], zi: &mut [f64]) {
        let d = self.dim;
        let (pr, pi) = phi.split_at(d);
        for s in 0..self.m {
            let sr = &self.tre[s * d..(s + 1) * d];
            let si = &self.tim[s * d..(s + 1) * d];
            let (mut a, mut b) = (0.0, 0.0);
            for x in 0..d {
                a += sr[x] * pr[x] + si[x] * pi[x];
                b += sr[x] * pi[x] - si[x] * pr[x];
            }
            zr[s] = a;
            zi[s] = b;
        }
    }

    /// `p_s = |<s|phi>|^2 / |phi|^2` for every state.
    pub fn overlaps(&self, phi: &[f64], out: &mut [f64]) {
        let n2: f64 = phi.iter().map(|x| x * x).sum();
        let d = self.dim;
        let (pr, pi) = phi.split_at(d);
        for s in 0..self.m {
            let sr = &self.tre[s * d..(s + 1) * d];
            let si = &self.tim[s * d..(s + 1) * d];
            let (mut a, mut b) = (0.0, 0.0);
            for x in 0..d {
                a += sr[x] * pr[x] + si[x] * pi[x];
                b += sr[x] * pi[x] - si[x] * pr[x];
            }
            out[s] = (a * a + b * b) / n2;
        }
    }

    /// The TRUE maximum over the whole set.
    pub fn max_p(&self, phi: &[f64]) -> f64 {
        let mut p = vec![0.0; self.m];
        self.overlaps(phi, &mut p);
        p.iter().cloned().fold(0.0, f64::max)
    }

    /// `s_x` of state `s`, as `(re, im)` rows.
    fn row(&self, s: usize) -> (&[f64], &[f64]) {
        (&self.tre[s * self.dim..(s + 1) * self.dim], &self.tim[s * self.dim..(s + 1) * self.dim])
    }
}

// ---------------------------------------------------------------------------- parameters

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Exit {
    Converged,
    Stalled,
    StepLimit,
    Failed,
}

impl Exit {
    pub fn name(self) -> &'static str {
        match self {
            Exit::Converged => "converged",
            Exit::Stalled => "stalled",
            Exit::StepLimit => "step-limit",
            Exit::Failed => "failed",
        }
    }
}

/// The frozen parameters of section 4.3 (the ones the preregistration fixes), and the few it
/// leaves open (`lbfgs_*`, `smooth_gtol`, `smooth_ftol`: the smoothing stage's own stopping
/// rule, recorded in `STABFID6B_GATES.md`).
#[derive(Clone, Debug)]
pub struct Cfg {
    pub betas: Vec<f64>,
    pub smooth_iters: usize,
    pub mu0: f64,
    pub mu_min: f64,
    pub eps0: f64,
    pub eps_max: f64,
    pub cap: usize,
    pub max_accepted: usize,
    pub max_steps: usize,
    pub qp_iters: usize,
    pub qp_tol: f64,
    pub near_tol: f64,
    pub conv_decrease: f64,
    pub conv_run: usize,
    pub lbfgs_mem: usize,
    pub smooth_gtol: f64,
    pub smooth_ftol: f64,
}

impl Cfg {
    pub fn frozen() -> Cfg {
        Cfg {
            betas: vec![20.0, 50.0, 100.0, 200.0, 500.0],
            smooth_iters: 600,
            mu0: 1e-2,
            mu_min: 1e-12,
            eps0: 0.01,
            eps_max: 0.08,
            cap: 2048,
            max_accepted: 400,
            max_steps: 2000,
            qp_iters: 500,
            qp_tol: 1e-10,
            near_tol: 1e-3,
            conv_decrease: 1e-7,
            conv_run: 5,
            lbfgs_mem: 10,
            smooth_gtol: 1e-9,
            smooth_ftol: 1e-13,
        }
    }
}

#[derive(Clone, Debug)]
pub struct MinResult {
    pub phi: Vec<f64>,
    /// the TRUE maximum over the whole set at `phi`
    pub f: f64,
    pub exit: Exit,
    /// states within `near_tol` of the maximum at exit
    pub near_active: usize,
    /// did the active-set cap bind at the last step
    pub cap_bound: bool,
    pub accepted: usize,
    pub steps: usize,
    pub smooth_iters: usize,
}

// ---------------------------------------------------------------------------- L-BFGS

/// L-BFGS with Armijo backtracking. `f(x, g)` returns the value and fills the gradient.
/// Stops after `maxit` iterations, when `|g| < gtol`, or when the relative change of `f` over
/// `window` consecutive iterations is below `ftol`. Returns `(iterations, f, |g|)`.
pub fn lbfgs(
    x: &mut Vec<f64>,
    maxit: usize,
    mem: usize,
    gtol: f64,
    ftol: f64,
    window: usize,
    f: &mut dyn FnMut(&[f64], &mut [f64]) -> f64,
) -> (usize, f64, f64) {
    let n = x.len();
    let mut g = vec![0.0; n];
    let mut fx = f(x, &mut g);
    let mut hist: Vec<(Vec<f64>, Vec<f64>, f64)> = vec![]; // (s, y, rho)
    let mut fhist: Vec<f64> = vec![fx];
    let dot = |a: &[f64], b: &[f64]| a.iter().zip(b).map(|(p, q)| p * q).sum::<f64>();
    let mut it = 0;
    while it < maxit {
        let gn = dot(&g, &g).sqrt();
        if !(gn >= gtol) || !fx.is_finite() {
            return (it, fx, gn);
        }
        // two-loop
        let mut q = g.clone();
        let mut alpha = vec![0.0; hist.len()];
        for i in (0..hist.len()).rev() {
            alpha[i] = hist[i].2 * dot(&hist[i].0, &q);
            for j in 0..n {
                q[j] -= alpha[i] * hist[i].1[j];
            }
        }
        if let Some((s, y, _)) = hist.last() {
            let gamma = dot(s, y) / dot(y, y);
            for v in q.iter_mut() {
                *v *= gamma;
            }
        } else {
            let sc = 1.0 / gn.max(1e-300);
            for v in q.iter_mut() {
                *v *= sc.min(1.0);
            }
        }
        for i in 0..hist.len() {
            let b = hist[i].2 * dot(&hist[i].1, &q);
            for j in 0..n {
                q[j] += hist[i].0[j] * (alpha[i] - b);
            }
        }
        let mut dir: Vec<f64> = q.iter().map(|v| -v).collect();
        let mut slope = dot(&g, &dir);
        if !(slope < 0.0) {
            hist.clear();
            dir = g.iter().map(|v| -v / gn.max(1e-300)).collect();
            slope = dot(&g, &dir);
        }
        // backtracking
        let mut t = 1.0;
        let mut xn = x.clone();
        let mut gnew = vec![0.0; n];
        let mut fnew;
        let mut ok = false;
        for _ in 0..40 {
            for j in 0..n {
                xn[j] = x[j] + t * dir[j];
            }
            fnew = f(&xn, &mut gnew);
            if fnew.is_finite() && fnew <= fx + 1e-4 * t * slope {
                ok = true;
                let s: Vec<f64> = (0..n).map(|j| xn[j] - x[j]).collect();
                let y: Vec<f64> = (0..n).map(|j| gnew[j] - g[j]).collect();
                let sy = dot(&s, &y);
                if sy > 1e-12 * dot(&s, &s).sqrt() * dot(&y, &y).sqrt() {
                    hist.push((s, y, 1.0 / sy));
                    if hist.len() > mem {
                        hist.remove(0);
                    }
                }
                *x = xn.clone();
                g = gnew.clone();
                fx = fnew;
                break;
            }
            t *= 0.5;
        }
        it += 1;
        if !ok {
            if hist.is_empty() {
                return (it, fx, dot(&g, &g).sqrt());
            }
            hist.clear();
            continue;
        }
        fhist.push(fx);
        if fhist.len() > window {
            let old = fhist[fhist.len() - 1 - window];
            if (old - fx).abs() <= ftol * old.abs().max(1e-300) {
                return (it, fx, dot(&g, &g).sqrt());
            }
        }
    }
    (it, fx, dot(&g, &g).sqrt())
}

// ---------------------------------------------------------------------------- smoothing stage

/// `(1/beta) log sum_s exp(beta p_s)` and its gradient in the `2d` coordinates (unnormalised `phi`).
fn smooth_obj(obj: &Obj, beta: f64, phi: &[f64], g: &mut [f64], zr: &mut [f64], zi: &mut [f64], p: &mut [f64]) -> f64 {
    let d = obj.dim;
    let n2: f64 = phi.iter().map(|x| x * x).sum();
    obj.z(phi, zr, zi);
    let mut pmax = 0.0f64;
    for s in 0..obj.m {
        p[s] = (zr[s] * zr[s] + zi[s] * zi[s]) / n2;
        pmax = pmax.max(p[s]);
    }
    let mut sum = 0.0;
    for s in 0..obj.m {
        sum += (beta * (p[s] - pmax)).exp();
    }
    let val = pmax + sum.ln() / beta;
    let (mut ar, mut ai) = (vec![0.0; d], vec![0.0; d]);
    let mut wp = 0.0;
    for s in 0..obj.m {
        let w = (beta * (p[s] - pmax)).exp() / sum;
        if w < 1e-16 {
            continue;
        }
        wp += w * p[s];
        let (sr, si) = obj.row(s);
        let (a, b) = (zr[s] * w, zi[s] * w);
        for x in 0..d {
            ar[x] += a * sr[x] - b * si[x];
            ai[x] += a * si[x] + b * sr[x];
        }
    }
    for x in 0..d {
        g[x] = (2.0 * ar[x] - 2.0 * wp * phi[x]) / n2;
        g[d + x] = (2.0 * ai[x] - 2.0 * wp * phi[d + x]) / n2;
    }
    val
}

/// The smoothing stage: L-BFGS at each `beta`, at most `cfg.smooth_iters` iterations a stage.
pub fn smooth(obj: &Obj, phi0: &[f64], cfg: &Cfg) -> (Vec<f64>, usize) {
    let mut x = phi0.to_vec();
    normalise(&mut x);
    let mut total = 0;
    let (mut zr, mut zi, mut p) = (vec![0.0; obj.m], vec![0.0; obj.m], vec![0.0; obj.m]);
    for &beta in &cfg.betas {
        let mut f = |v: &[f64], g: &mut [f64]| smooth_obj(obj, beta, v, g, &mut zr, &mut zi, &mut p);
        let (it, _, _) = lbfgs(&mut x, cfg.smooth_iters, cfg.lbfgs_mem, cfg.smooth_gtol, cfg.smooth_ftol, 10, &mut f);
        total += it;
        normalise(&mut x);
    }
    (x, total)
}

// ---------------------------------------------------------------------------- the QP

/// Solve `A x = b` (dense, partial pivoting). `None` if singular.
fn gauss(a: &mut Vec<Vec<f64>>, b: &mut Vec<f64>) -> Option<Vec<f64>> {
    let n = b.len();
    let scale = a.iter().flat_map(|r| r.iter()).fold(0.0f64, |m, v| m.max(v.abs())).max(1e-300);
    for c in 0..n {
        let mut piv = c;
        for r in c + 1..n {
            if a[r][c].abs() > a[piv][c].abs() {
                piv = r;
            }
        }
        if a[piv][c].abs() < 1e-13 * scale {
            return None;
        }
        a.swap(c, piv);
        b.swap(c, piv);
        for r in c + 1..n {
            let f = a[r][c] / a[c][c];
            if f != 0.0 {
                for k in c..n {
                    a[r][k] -= f * a[c][k];
                }
                b[r] -= f * b[c];
            }
        }
    }
    let mut x = vec![0.0; n];
    for r in (0..n).rev() {
        let mut s = b[r];
        for k in r + 1..n {
            s -= a[r][k] * x[k];
        }
        x[r] = s / a[r][r];
    }
    Some(x)
}

/// Dense primal active-set QP (Nocedal-Wright 16.3) for
/// `min tau + |d|^2/(2 mu)  s.t.  p_s + g_s . d <= tau`. Starts at `d = 0`, `tau = max p` with the
/// maximising constraint active. Returns `(d, tau, iterations)`.
pub fn solve_qp(p: &[f64], g: &[Vec<f64>], mu: f64, iters: usize, tol: f64) -> (Vec<f64>, f64, usize) {
    let m = p.len();
    let d = g[0].len();
    let mut x = vec![0.0; d];
    let mut tau = p.iter().cloned().fold(f64::MIN, f64::max);
    let s0 = (0..m).max_by(|&a, &b| p[a].partial_cmp(&p[b]).unwrap().then(b.cmp(&a))).unwrap();
    let mut w: Vec<usize> = vec![s0];
    let mut banned = vec![false; m];
    let mut it = 0;
    while it < iters {
        it += 1;
        let k = w.len();
        let nn = d + 1 + k;
        let mut a = vec![vec![0.0; nn]; nn];
        let mut b = vec![0.0; nn];
        for j in 0..d {
            a[j][j] = 1.0 / mu;
            for (c, &s) in w.iter().enumerate() {
                a[j][d + 1 + c] = g[s][j];
                a[d + 1 + c][j] = g[s][j];
            }
            b[j] = -x[j] / mu;
        }
        for (c, _) in w.iter().enumerate() {
            a[d][d + 1 + c] = -1.0;
            a[d + 1 + c][d] = -1.0;
        }
        b[d] = -1.0;
        let sol = match gauss(&mut a, &mut b) {
            Some(s) => s,
            None => {
                // dependent working set: drop (and forbid) the constraint added last
                let last = w.pop().unwrap();
                banned[last] = true;
                if w.is_empty() {
                    break;
                }
                continue;
            }
        };
        let dx = &sol[..d];
        let dt = sol[d];
        let lam = &sol[d + 1..];
        let step = (dx.iter().map(|v| v * v).sum::<f64>() + dt * dt).sqrt();
        if step < tol {
            // multipliers
            let (mut worst, mut wi) = (-tol, None);
            for (c, &l) in lam.iter().enumerate() {
                if l < worst {
                    worst = l;
                    wi = Some(c);
                }
            }
            match wi {
                None => break,
                Some(c) => {
                    w.remove(c);
                    if w.is_empty() {
                        break;
                    }
                }
            }
            continue;
        }
        // step length to the nearest blocking constraint
        let mut alpha = 1.0;
        let mut block = None;
        for s in 0..m {
            if banned[s] || w.contains(&s) {
                continue;
            }
            let ad: f64 = (0..d).map(|j| g[s][j] * dx[j]).sum::<f64>() - dt;
            if ad > 1e-14 {
                let r: f64 = p[s] + (0..d).map(|j| g[s][j] * x[j]).sum::<f64>() - tau; // <= 0
                let al = (-r).max(0.0) / ad;
                if al < alpha {
                    alpha = al;
                    block = Some(s);
                }
            }
        }
        for j in 0..d {
            x[j] += alpha * dx[j];
        }
        tau += alpha * dt;
        if let Some(s) = block {
            w.push(s);
        }
    }
    (x, tau, it)
}

// ---------------------------------------------------------------------------- the polish

/// An orthonormal basis of the tangent space at the unit `phi` (orthogonal to `phi` and `i phi`):
/// `2d - 2` vectors of length `2d`.
fn tangent_basis(phi: &[f64]) -> Vec<Vec<f64>> {
    let d = phi.len() / 2;
    let mut basis: Vec<Vec<f64>> = vec![phi.to_vec()];
    let mut iphi = vec![0.0; 2 * d];
    for x in 0..d {
        iphi[x] = -phi[d + x];
        iphi[d + x] = phi[x];
    }
    normalise(&mut iphi);
    basis.push(iphi);
    let mut out: Vec<Vec<f64>> = vec![];
    for j in 0..2 * d {
        if out.len() == 2 * d - 2 {
            break;
        }
        let mut v = vec![0.0; 2 * d];
        v[j] = 1.0;
        for _ in 0..2 {
            for b in basis.iter() {
                let c: f64 = v.iter().zip(b).map(|(p, q)| p * q).sum();
                for k in 0..2 * d {
                    v[k] -= c * b[k];
                }
            }
        }
        let nv = v.iter().map(|x| x * x).sum::<f64>().sqrt();
        if nv > 1e-3 {
            for x in v.iter_mut() {
                *x /= nv;
            }
            basis.push(v.clone());
            out.push(v);
        }
    }
    assert_eq!(out.len(), 2 * d - 2, "tangent basis incomplete");
    out
}

/// The polish of section 4.3(ii) from the (normalised) `phi0`, initial trust parameter `mu0`.
pub fn polish(obj: &Obj, phi0: &[f64], mu0: f64, cfg: &Cfg) -> MinResult {
    let d = obj.dim;
    let mut phi = phi0.to_vec();
    normalise(&mut phi);
    let mut mu = mu0;
    let mut eps = cfg.eps0;
    let (mut zr, mut zi, mut p) = (vec![0.0; obj.m], vec![0.0; obj.m], vec![0.0; obj.m]);
    let mut fcur = obj.max_p(&phi);
    let (mut accepted, mut steps) = (0usize, 0usize);
    let mut small_run = 0usize;
    let mut cap_bound = false;
    let mut exit = Exit::StepLimit;
    if !fcur.is_finite() {
        return MinResult { phi, f: fcur, exit: Exit::Failed, near_active: 0, cap_bound: false, accepted, steps, smooth_iters: 0 };
    }
    while steps < cfg.max_steps && accepted < cfg.max_accepted {
        // overlaps at the current point
        obj.z(&phi, &mut zr, &mut zi);
        for s in 0..obj.m {
            p[s] = zr[s] * zr[s] + zi[s] * zi[s]; // |phi| = 1
        }
        // adaptive active set: p >= F - eps, ties (p desc, index asc), capped
        let mut idx: Vec<usize> = (0..obj.m).filter(|&s| p[s] >= fcur - eps).collect();
        idx.sort_by(|&a, &b| p[b].partial_cmp(&p[a]).unwrap().then(a.cmp(&b)));
        cap_bound = idx.len() > cfg.cap;
        idx.truncate(cfg.cap);
        // Riemannian gradients on the tangent space
        let basis = tangent_basis(&phi);
        let mut gs: Vec<Vec<f64>> = Vec::with_capacity(idx.len());
        let mut ps: Vec<f64> = Vec::with_capacity(idx.len());
        for &s in &idx {
            let (sr, si) = obj.row(s);
            let mut gr = vec![0.0; 2 * d];
            for x in 0..d {
                // G_x = 2 z s_x
                gr[x] = 2.0 * (zr[s] * sr[x] - zi[s] * si[x]);
                gr[d + x] = 2.0 * (zr[s] * si[x] + zi[s] * sr[x]);
            }
            let gt: Vec<f64> = basis.iter().map(|b| b.iter().zip(&gr).map(|(u, v)| u * v).sum()).collect();
            gs.push(gt);
            ps.push(p[s]);
        }
        let (delta, _tau, _it) = solve_qp(&ps, &gs, mu, cfg.qp_iters, cfg.qp_tol);
        let mut trial = phi.clone();
        for (c, b) in basis.iter().enumerate() {
            for k in 0..2 * d {
                trial[k] += delta[c] * b[k];
            }
        }
        normalise(&mut trial);
        let fnew = obj.max_p(&trial);
        steps += 1;
        if !fnew.is_finite() {
            exit = Exit::Failed;
            break;
        }
        if fnew < fcur {
            let dec = fcur - fnew;
            phi = trial;
            fcur = fnew;
            accepted += 1;
            mu *= 2.0;
            eps = cfg.eps0;
            if dec < cfg.conv_decrease {
                small_run += 1;
            } else {
                small_run = 0;
            }
            if small_run >= cfg.conv_run && !cap_bound {
                exit = Exit::Converged;
                break;
            }
        } else {
            mu *= 0.5;
            eps = (eps * 2.0).min(cfg.eps_max);
            small_run = 0;
            if mu < cfg.mu_min {
                exit = Exit::Stalled;
                break;
            }
        }
    }
    let mut pf = vec![0.0; obj.m];
    obj.overlaps(&phi, &mut pf);
    let near = pf.iter().filter(|&&v| v >= fcur - cfg.near_tol).count();
    MinResult { phi, f: fcur, exit, near_active: near, cap_bound, accepted, steps, smooth_iters: 0 }
}

/// The full pipeline of section 4.3: smoothing stage, then the polish.
pub fn minimise(obj: &Obj, phi0: &[f64], cfg: &Cfg) -> MinResult {
    let (x, it) = smooth(obj, phi0, cfg);
    let mut r = polish(obj, &x, cfg.mu0, cfg);
    r.smooth_iters = it;
    r
}

// ---------------------------------------------------------------------------- planted holes (G7)

/// Planted hole: remove the states with `p >= tn/td` against `centre`. `(keep mask, removed)`.
pub fn planted_reduction(full: &StabTable, centre: &[Zi], tn: u128, td: u128) -> (Vec<bool>, usize) {
    let keep = keep_mask_below(centre, full, tn, td);
    let removed = keep.iter().filter(|&&k| !k).count();
    (keep, removed)
}

/// A random unit tangent step of norm `size` at the unit `phi` (G5(a)), applied and renormalised.
pub fn tangent_perturb(phi: &[f64], seed: u64, size: f64) -> Vec<f64> {
    let basis = tangent_basis(phi);
    let mut rng = Rng::new(seed);
    let mut c: Vec<f64> = vec![];
    while c.len() < basis.len() + 1 {
        let u1 = 1.0 - rng.f64();
        let u2 = rng.f64();
        let r = (-2.0 * u1.ln()).sqrt();
        c.push(r * (2.0 * std::f64::consts::PI * u2).cos());
        c.push(r * (2.0 * std::f64::consts::PI * u2).sin());
    }
    c.truncate(basis.len());
    let nc = c.iter().map(|x| x * x).sum::<f64>().sqrt();
    let mut out = phi.to_vec();
    for (k, b) in basis.iter().enumerate() {
        for j in 0..out.len() {
            out[j] += size * c[k] / nc * b[j];
        }
    }
    normalise(&mut out);
    out
}

// ---------------------------------------------------------------------------- the start families (4.2)

fn gauss_vec(rng: &mut Rng, len: usize) -> Vec<f64> {
    let mut c = vec![];
    while c.len() < len {
        let u1 = 1.0 - rng.f64();
        let u2 = rng.f64();
        let r = (-2.0 * u1.ln()).sqrt();
        c.push(r * (2.0 * std::f64::consts::PI * u2).cos());
        c.push(r * (2.0 * std::f64::consts::PI * u2).sin());
    }
    c.truncate(len);
    c
}

/// `(1/2^{n/2}) sum_x omega^{e(x)} |x>`, `omega = e^{i pi/4}`.
fn omega_state(n: usize, e: &dyn Fn(usize) -> u64) -> Vec<f64> {
    let d = 1usize << n;
    let mut v = vec![0.0; 2 * d];
    for x in 0..d {
        let a = std::f64::consts::FRAC_PI_4 * (e(x) % 8) as f64;
        v[x] = a.cos();
        v[d + x] = a.sin();
    }
    normalise(&mut v);
    v
}

/// `R-B2` (4.2c): `f` a polynomial over `Z_8` in the 15 nonconstant monomials of `x_0..x_3`,
/// coefficients uniform on `Z_8` from `Rng::new(seed)`, in monomial order `1..15`.
pub fn rb2_state(seed: u64) -> Vec<f64> {
    let mut rng = Rng::new(seed);
    let coef: Vec<u64> = (1..16).map(|_| rng.below(8) as u64).collect();
    omega_state(4, &|x| (1..16usize).filter(|&m| x & m == m).map(|m| coef[m - 1]).sum())
}

fn binom(w: u64, s: u64) -> u64 {
    if s > w {
        return 0;
    }
    (0..s).fold(1u64, |a, i| a * (w - i) / (i + 1))
}

/// The nine `R-B1` states: `s in 1..=4`, `a in {1, 2, 4}`, minus the Clifford cases `(1,2), (1,4), (2,4)`.
pub fn rb1_params() -> Vec<(u64, u64)> {
    let mut v = vec![];
    for s in 1..=4u64 {
        for a in [1u64, 2, 4] {
            if matches!((s, a), (1, 2) | (1, 4) | (2, 4)) {
                continue;
            }
            v.push((s, a));
        }
    }
    v
}

/// `(1/4) sum_x omega^{a C(wt x, s)} |x>`.
pub fn rb1_state(s: u64, a: u64) -> Vec<f64> {
    omega_state(4, &|x| a * binom((x as u32).count_ones() as u64, s))
}

/// `R-B1` start `j in 0..585`: the nine states unperturbed (`j < 9`), then `64` perturbations of each
/// (seeds `20,000 + (j - 9)`): add a Gaussian vector of norm `0.02`, renormalise.
pub fn rb1_start(j: usize) -> Vec<f64> {
    let params = rb1_params();
    if j < 9 {
        let (s, a) = params[j];
        return rb1_state(s, a);
    }
    let q = j - 9;
    let (s, a) = params[q / 64];
    let mut v = rb1_state(s, a);
    let mut rng = Rng::new(20_000 + q as u64);
    let mut g = gauss_vec(&mut rng, v.len());
    let ng = g.iter().map(|x| x * x).sum::<f64>().sqrt();
    for k in 0..v.len() {
        v[k] += 0.02 * g[k] / ng;
        g[k] = 0.0;
    }
    normalise(&mut v);
    v
}

// ---------------------------------------------------------------------------- the Flat surrogate

/// `<phi|P_v|phi>` for the symplectic `v = a | (u << n)` (unnormalised `phi`: caller divides by the norm).
fn pauli_apply(phi: &[f64], n: usize, v: u32, out: &mut [f64]) {
    let d = 1usize << n;
    let m = (1u32 << n) - 1;
    let (a, u) = (v & m, v >> n);
    let ph = (a & u).count_ones() & 3;
    for x in 0..d {
        let (mut r, mut i) = (phi[x], phi[d + x]);
        if (u & x as u32).count_ones() & 1 == 1 {
            r = -r;
            i = -i;
        }
        let (r, i) = match ph {
            0 => (r, i),
            1 => (-i, r),
            2 => (-r, -i),
            _ => (i, -r),
        };
        let y = x ^ a as usize;
        out[y] = r;
        out[d + y] = i;
    }
}

/// `sum_{P != I} <P>^4` of a unit vector.
pub fn pauli_fourth(phi: &[f64], n: usize) -> f64 {
    let d = 1usize << n;
    let n2: f64 = phi.iter().map(|x| x * x).sum();
    let mut tmp = vec![0.0; 2 * d];
    let mut s = 0.0;
    for v in 1..(1u32 << (2 * n)) {
        pauli_apply(phi, n, v, &mut tmp);
        let e: f64 = (0..d).map(|x| phi[x] * tmp[x] + phi[d + x] * tmp[d + x]).sum::<f64>() / n2;
        s += e * e * e * e;
    }
    s
}

fn flat_obj(n: usize, phi: &[f64], g: &mut [f64]) -> f64 {
    let d = 1usize << n;
    let n2: f64 = phi.iter().map(|x| x * x).sum();
    let mut tmp = vec![0.0; 2 * d];
    for x in g.iter_mut() {
        *x = 0.0;
    }
    let mut f = 0.0;
    for v in 1..(1u32 << (2 * n)) {
        pauli_apply(phi, n, v, &mut tmp);
        let e: f64 = (0..d).map(|x| phi[x] * tmp[x] + phi[d + x] * tmp[d + x]).sum::<f64>() / n2;
        f += e * e * e * e;
        // d f = 4 e^3 de, de = (2 P phi - 2 e phi)/N
        let c = 4.0 * e * e * e;
        for k in 0..2 * d {
            g[k] += c * (2.0 * tmp[k] - 2.0 * e * phi[k]) / n2;
        }
    }
    f
}

/// `Flat` start (4.2b): the Haar state of `seed`, minimised on `sum_P <P>^4` by L-BFGS, at most
/// `2,000` iterations, stopping when `|grad| < 1e-8` or `f` changed by a relative `< 1e-12`
/// over `20` iterations. `(phi, iterations, f, |grad|)`.
pub fn flat_start(seed: u64, n: usize) -> (Vec<f64>, usize, f64, f64) {
    let mut x = haar_state(seed, 1 << n);
    let mut f = |v: &[f64], g: &mut [f64]| flat_obj(n, v, g);
    let (it, fv, gn) = lbfgs(&mut x, 2000, 10, 1e-8, 1e-12, 20, &mut f);
    normalise(&mut x);
    (x, it, fv, gn)
}

/// The Clifford-invariant fingerprint of a state: the sorted multiset of `|<P>|` rounded to `1e-6`
/// (as integers in units of `1e-6`).
pub fn pauli_fingerprint(phi: &[f64], n: usize) -> Vec<i64> {
    let d = 1usize << n;
    let n2: f64 = phi.iter().map(|x| x * x).sum();
    let mut tmp = vec![0.0; 2 * d];
    let mut out = vec![];
    for v in 1..(1u32 << (2 * n)) {
        pauli_apply(phi, n, v, &mut tmp);
        let e: f64 = (0..d).map(|x| phi[x] * tmp[x] + phi[d + x] * tmp[d + x]).sum::<f64>() / n2;
        out.push((e.abs() * 1e6).round() as i64);
    }
    out.sort();
    out
}

/// `max_P |<P>|` of a unit vector (the Pauli pre-filter of 4.3(iii)).
pub fn max_pauli(phi: &[f64], n: usize) -> f64 {
    let fp = pauli_fingerprint(phi, n);
    *fp.last().unwrap() as f64 / 1e6
}

// ---------------------------------------------------------------------------- Clifford images (G5(c))

/// Apply `gates` seeded random Clifford gates (`H_q`, `S_q`, `CZ_{q1 q2}`, uniformly) to `phi`.
pub fn clifford_image(phi: &[f64], n: usize, seed: u64, gates: usize) -> Vec<f64> {
    let d = 1usize << n;
    let mut v = phi.to_vec();
    let mut rng = Rng::new(seed);
    let h = std::f64::consts::FRAC_1_SQRT_2;
    for _ in 0..gates {
        match rng.below(3) {
            0 => {
                let q = rng.below(n);
                let bit = 1usize << q;
                for x in 0..d {
                    if x & bit == 0 {
                        let y = x | bit;
                        let (ar, ai, br, bi) = (v[x], v[d + x], v[y], v[d + y]);
                        v[x] = h * (ar + br);
                        v[d + x] = h * (ai + bi);
                        v[y] = h * (ar - br);
                        v[d + y] = h * (ai - bi);
                    }
                }
            }
            1 => {
                let q = rng.below(n);
                for x in 0..d {
                    if (x >> q) & 1 == 1 {
                        let (r, i) = (v[x], v[d + x]);
                        v[x] = -i;
                        v[d + x] = r;
                    }
                }
            }
            _ => {
                let q1 = rng.below(n);
                let mut q2 = rng.below(n);
                if q2 == q1 {
                    q2 = (q1 + 1) % n;
                }
                for x in 0..d {
                    if (x >> q1) & 1 == 1 && (x >> q2) & 1 == 1 {
                        v[x] = -v[x];
                        v[d + x] = -v[d + x];
                    }
                }
            }
        }
    }
    normalise(&mut v);
    v
}

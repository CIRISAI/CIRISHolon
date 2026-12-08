//! The line walker of DRIFT-2 (stake section 2, "The line reduction"): the drive axis `a` is a chain of `n` half-cells with two spin
//! components (stored in the standard basis, converted to the `sigma_a` sector basis `P`, `Q` for hops and extras), the transverse axes are
//! on-site rotations `rot(b, z kh_b)`. Hops are explicit state permutations (`Perm`), so the slab arms use the same code as the free walk
//! (outside the slab the arithmetic is the free walk's, bit for bit).
use super::modes::*;
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;
use std::sync::Arc;

pub const R2: f64 = std::f64::consts::FRAC_1_SQRT_2;
pub const DROPPED: u32 = u32::MAX;

// ------------------------------------------------------------------------------------------------------------------------------
// permutations of the states (sector, site)
// ------------------------------------------------------------------------------------------------------------------------------

/// A map of the `2n` states `(sector, site)` (index `sector n + site`, sector 0 = `P` = `+`, sector 1 = `Q` = `-`) to their images.
#[derive(Clone, Debug)]
pub struct Perm {
    pub n: usize,
    pub img: Vec<u32>,
}

impl Perm {
    /// The plain conditional shift by `z` half-cells: `P` by `+z`, `Q` by `-z`.
    pub fn plain(n: usize, z: usize) -> Perm {
        let mut img = vec![0u32; 2 * n];
        for y in 0..n {
            img[y] = ((y + z) % n) as u32;
            img[n + y] = (n + (y + n - z % n) % n) as u32;
        }
        Perm { n, img }
    }

    pub fn identity(n: usize) -> Perm {
        Perm { n, img: (0..2 * n as u32).collect() }
    }

    /// The images are exactly the states, each once.
    pub fn is_bijection(&self) -> bool {
        let mut seen = vec![0u8; 2 * self.n];
        for &t in &self.img {
            if t == DROPPED || t as usize >= 2 * self.n {
                return false;
            }
            seen[t as usize] += 1;
        }
        seen.iter().all(|&c| c == 1)
    }
}

#[inline]
fn to_pq(a: usize, u: C, d: C) -> (C, C) {
    match a {
        0 => (((u.0 + d.0) * R2, (u.1 + d.1) * R2), ((u.0 - d.0) * R2, (u.1 - d.1) * R2)),
        1 => (((u.0 + d.1) * R2, (u.1 - d.0) * R2), ((u.0 - d.1) * R2, (u.1 + d.0) * R2)),
        _ => (u, d),
    }
}

#[inline]
fn from_pq(a: usize, p: C, q: C) -> (C, C) {
    match a {
        0 => (((p.0 + q.0) * R2, (p.1 + q.1) * R2), ((p.0 - q.0) * R2, (p.1 - q.1) * R2)),
        1 => {
            let s = ((p.0 - q.0) * R2, (p.1 - q.1) * R2);
            (((p.0 + q.0) * R2, (p.1 + q.1) * R2), (-s.1, s.0))
        }
        _ => (p, q),
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// dense linear algebra for the confined generator (real symmetric Jacobi on the real embedding)
// ------------------------------------------------------------------------------------------------------------------------------

/// Cyclic Jacobi on a real symmetric `n x n` matrix (row-major). Returns the eigenvalues and `W` with row `j` the `j`-th eigenvector.
pub fn jacobi_eig(mut a: Vec<f64>, n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut w = vec![0.0f64; n * n];
    for i in 0..n {
        w[i * n + i] = 1.0;
    }
    let scale: f64 = (0..n).map(|i| a[i * n + i].abs()).fold(0.0, f64::max).max(1e-300);
    for _sweep in 0..100 {
        let mut off = 0.0f64;
        for p in 0..n {
            for q in p + 1..n {
                off += a[p * n + q] * a[p * n + q];
            }
        }
        if off.sqrt() < 1e-15 * scale * (n as f64) {
            break;
        }
        for p in 0..n - 1 {
            for q in p + 1..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-300 {
                    continue;
                }
                let theta = (a[q * n + q] - a[p * n + p]) / (2.0 * apq);
                let t = theta.signum() / (theta.abs() + (theta * theta + 1.0).sqrt());
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                let (app, aqq) = (a[p * n + p], a[q * n + q]);
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let (x, y) = (a[p * n + k], a[q * n + k]);
                    let (nx, ny) = (c * x - s * y, s * x + c * y);
                    a[p * n + k] = nx;
                    a[q * n + k] = ny;
                    a[k * n + p] = nx;
                    a[k * n + q] = ny;
                }
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for k in 0..n {
                    let (x, y) = (w[p * n + k], w[q * n + k]);
                    w[p * n + k] = c * x - s * y;
                    w[q * n + k] = s * x + c * y;
                }
            }
        }
    }
    let ev: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    (ev, w)
}

/// `exp(-i beta H)` for a Hermitian `m x m` block `H = A + i B` given as `(A, B)` row-major, applied through the eigen-decomposition of the
/// real embedding `[[A, -B], [B, A]]` (`exp(-beta J M) = cos(beta M) - J sin(beta M)`, `J` the multiplication by `i`).
pub struct Dense {
    pub m: usize,
    ev: Vec<f64>,
    w: Vec<f64>,
}

impl Dense {
    pub fn new(a: &[f64], b: &[f64], m: usize) -> Dense {
        let n = 2 * m;
        let mut e = vec![0.0f64; n * n];
        for i in 0..m {
            for j in 0..m {
                e[i * n + j] = a[i * m + j];
                e[i * n + m + j] = -b[i * m + j];
                e[(m + i) * n + j] = b[i * m + j];
                e[(m + i) * n + m + j] = a[i * m + j];
            }
        }
        // symmetrise the rounding
        for i in 0..n {
            for j in i + 1..n {
                let s = 0.5 * (e[i * n + j] + e[j * n + i]);
                e[i * n + j] = s;
                e[j * n + i] = s;
            }
        }
        let (ev, mut w) = jacobi_eig(e, n);
        // the Jacobi rotations leave the rows of `W` orthonormal only to the accumulated rounding (about 4e-12 in the norm per beat at the
        // staked 640-cell block, above G-UNI's 1e-12): two passes of modified Gram-Schmidt restore it to rounding
        for _pass in 0..2 {
            for j in 0..n {
                for i in 0..j {
                    let mut d = 0.0;
                    for k in 0..n {
                        d += w[i * n + k] * w[j * n + k];
                    }
                    for k in 0..n {
                        w[j * n + k] -= d * w[i * n + k];
                    }
                }
                let nr = (0..n).map(|k| w[j * n + k] * w[j * n + k]).sum::<f64>().sqrt();
                for k in 0..n {
                    w[j * n + k] /= nr;
                }
            }
        }
        Dense { m, ev, w }
    }

    /// `v <- exp(-i beta H) v` (`v` of length `m`).
    pub fn apply(&self, v: &mut [C], beta: f64) {
        let (m, n) = (self.m, 2 * self.m);
        let mut wv = vec![0.0f64; n];
        for i in 0..m {
            wv[i] = v[i].0;
            wv[m + i] = v[i].1;
        }
        let mut cz = vec![0.0f64; n];
        let mut sz = vec![0.0f64; n];
        for j in 0..n {
            let row = &self.w[j * n..(j + 1) * n];
            let mut y = 0.0;
            for k in 0..n {
                y += row[k] * wv[k];
            }
            let (s, c) = (beta * self.ev[j]).sin_cos();
            let (yc, ys) = (y * c, y * s);
            for k in 0..n {
                cz[k] += yc * row[k];
                sz[k] += ys * row[k];
            }
        }
        // result = cos w - J sin w = (z1_x + z2_y, z1_y - z2_x)
        for i in 0..m {
            v[i] = (cz[i] + sz[m + i], cz[m + i] - sz[i]);
        }
    }
}

/// The matrix `(A, B)` of the confined generator `sqrt(chi) G sqrt(chi)` of the band-limited derivative of kind `kind` on a ring of `l` cells,
/// restricted to `m` cells: `G_d = (1/l) sum_m lift(k_m) e^{i k_m d}` for `N`, `G = sum c_n (T_{-n} - T_n)/(2i)` for the polynomial kinds.
/// `hermitian`: false is plant 8 (the lower triangle copied without the conjugate).
pub fn generator_block(kind: Kind, r: usize, l: usize, chi_sqrt_cells: &[f64], hermitian: bool) -> (Vec<f64>, Vec<f64>) {
    let m = chi_sqrt_cells.len();
    let mut gre = vec![0.0f64; 2 * m];
    let mut gim = vec![0.0f64; 2 * m];
    // g_d for d = -(m-1) .. m-1, index d + m
    for di in 0..2 * m {
        let d = di as i64 - m as i64;
        match kind {
            Kind::N => {
                let mut s = (0.0, 0.0);
                for mm in (-(l as i64) / 2 + 1)..=(l as i64) / 2 {
                    let k = 2.0 * PI * mm as f64 / l as f64;
                    let ph = k * d as f64;
                    s = cadd(s, (k * ph.cos(), k * ph.sin()));
                }
                gre[di] = s.0 / l as f64;
                gim[di] = s.1 / l as f64;
            }
            _ => {
                // (G psi)(x) = sum_n c_n [psi(x+n) - psi(x-n)]/(2i): the matrix element G_{x,y} with d = x - y: n = -d gives +c/(2i), n = d gives -c/(2i)
                let c = coeffs(kind, r);
                let mut s = (0.0, 0.0);
                for (i, cn) in c.iter().enumerate() {
                    let n = (i + 1) as i64;
                    if d == -n {
                        s = cadd(s, (0.0, -cn / 2.0));
                    }
                    if d == n {
                        s = cadd(s, (0.0, cn / 2.0));
                    }
                }
                gre[di] = s.0;
                gim[di] = s.1;
            }
        }
    }
    let mut a = vec![0.0f64; m * m];
    let mut b = vec![0.0f64; m * m];
    for i in 0..m {
        for j in 0..m {
            let di = (i as i64 - j as i64 + m as i64) as usize;
            let f = chi_sqrt_cells[i] * chi_sqrt_cells[j];
            a[i * m + j] = f * gre[di];
            b[i * m + j] = f * gim[di];
        }
    }
    // Hermitian projection (plant 8 omits it and copies the upper triangle to the lower)
    for i in 0..m {
        for j in i + 1..m {
            if hermitian {
                let (ar, ai) = (0.5 * (a[i * m + j] + a[j * m + i]), 0.5 * (b[i * m + j] - b[j * m + i]));
                a[i * m + j] = ar;
                a[j * m + i] = ar;
                b[i * m + j] = ai;
                b[j * m + i] = -ai;
            } else {
                a[j * m + i] = a[i * m + j];
                b[j * m + i] = b[i * m + j];
            }
        }
    }
    (a, b)
}

/// `exp(-i beta H)` applied to `v` by the Taylor series of the dense block (the check path of G-DENSE).
pub fn dense_taylor(a: &[f64], b: &[f64], m: usize, v: &[C], beta: f64) -> Vec<C> {
    let mut term = v.to_vec();
    let mut sum = v.to_vec();
    for j in 1..200 {
        let mut next = vec![(0.0, 0.0); m];
        for i in 0..m {
            let mut s = (0.0, 0.0);
            for k in 0..m {
                s = cadd(s, cmul((a[i * m + k], b[i * m + k]), term[k]));
            }
            // (-i beta / j) * (H term)
            next[i] = cmul((0.0, -beta / j as f64), s);
        }
        term = next;
        let mx = term.iter().map(|c| c.0.abs().max(c.1.abs())).fold(0.0, f64::max);
        for i in 0..m {
            sum[i] = cadd(sum[i], term[i]);
        }
        if mx < 1e-22 {
            break;
        }
    }
    sum
}

// ------------------------------------------------------------------------------------------------------------------------------
// the slab mask for N and G (the confined generator)
// ------------------------------------------------------------------------------------------------------------------------------

pub struct Mask {
    /// `sqrt(chi)` per half-cell site
    pub chi_sqrt: Vec<f64>,
    /// first slab half-cell (even) and number of cells
    pub x0: usize,
    pub m: usize,
    /// N: the dense exponential of the block (None for the polynomial kinds, which use the Taylor series)
    pub dense: Option<Dense>,
}

impl Mask {
    /// `chi` is 1 on `[x0, x1)` half-cells (even bounds), rising linearly over `w` cells at each end when `w > 0`.
    pub fn build(kind: Kind, r: usize, n: usize, x0: usize, x1: usize, w: usize, hermitian: bool) -> Mask {
        let m = (x1 - x0) / 2;
        let mut cells = vec![1.0f64; m];
        if w > 0 {
            for j in 0..m {
                let d = j.min(m - 1 - j) as f64;
                cells[j] = ((d + 0.5) / w as f64).min(1.0);
            }
        }
        if plant(11) && x0 == 0 && x1 == n {
            cells[0] = 0.0;
        }
        let chi_sqrt_cells: Vec<f64> = cells.iter().map(|c| c.sqrt()).collect();
        let mut chi_sqrt = vec![0.0f64; n];
        for j in 0..m {
            chi_sqrt[x0 + 2 * j] = chi_sqrt_cells[j];
            chi_sqrt[x0 + 2 * j + 1] = chi_sqrt_cells[j];
        }
        let dense = if kind == Kind::N {
            // plant 8: the block taken without the Hermitian projection
            let (a, b) = generator_block(Kind::N, 0, n / 2, &chi_sqrt_cells, hermitian && !plant(8));
            Some(Dense::new(&a, &b, m))
        } else {
            None
        };
        Mask { chi_sqrt, x0, m, dense }
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the on-site family
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Osite {
    None,
    O1,
    O2,
    O3,
    O4,
}

// ------------------------------------------------------------------------------------------------------------------------------
// the walker
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone)]
pub struct LineCfg {
    pub n: usize,
    pub a: usize,
    pub ext: Ext,
    pub kind_g: Option<(Kind, usize)>,
    pub osite: Osite,
    /// `lambda` for the extras, `eps` for the on-site family
    pub lam: f64,
    pub maps: Option<[Arc<Perm>; 2]>,
    pub maps_slab: Option<[Arc<Perm>; 2]>,
    pub slab: Option<(usize, usize)>,
    pub mask: Option<Arc<Mask>>,
    /// K_R from the ring taps of a ring of this many cells (`R = l/2` is the whole ring)
    pub ring_taps: Option<usize>,
    /// two beats per tick (S2T)
    pub s2t: bool,
    /// on-site unitaries in the sector basis `(P, Q)` applied after the hop of a sub-step of size `z` (index `z - 1`): the wall family (ii), (iii)
    pub wall_u: [Vec<(usize, M2)>; 2],
}

impl LineCfg {
    pub fn new(n: usize, a: usize, ext: Ext, lam: f64) -> LineCfg {
        LineCfg { n, a, ext, kind_g: None, osite: Osite::None, lam, maps: None, maps_slab: None, slab: None, mask: None, ring_taps: None, s2t: false, wall_u: [Vec::new(), Vec::new()] }
    }
}

pub struct Line {
    pub cfg: LineCfg,
    pub n: usize,
    pub a: usize,
    pub kh: [f64; 3],
    pub u: Vec<C>,
    pub d: Vec<C>,
    maps: [Arc<Perm>; 2],
    wh: Arc<Perm>,
    /// K_R taps per `z` (index `z - 1`): `P` taps and `Q` taps (n = -R .. R)
    taps: [(Vec<C>, Vec<C>); 2],
    skip_first: bool,
    onsite: Vec<M2>,
    pq: Vec<C>,
    out: Vec<C>,
    pv: Vec<C>,
    qv: Vec<C>,
    tw: Vec<C>,
    gco: Vec<f64>,
    ph: Vec<C>,
}

fn osite_mats(o: Osite, a: usize, n: usize, eps: f64) -> Vec<M2> {
    let b = (a + 1) % 3;
    (0..n)
        .map(|y| {
            let xc = (y / 2) as f64;
            match o {
                Osite::None => M2_ID,
                Osite::O1 => rot_mat(a, eps),
                Osite::O2 => rot_mat(a, eps * (2.0 * PI * xc / 32.0).cos()),
                Osite::O3 => rot_mat(b, eps * if (y / 2) % 2 == 0 { 1.0 } else { -1.0 }),
                Osite::O4 => {
                    let ph = -eps * (2.0 * PI * xc / 32.0).cos();
                    let e = (ph.cos(), ph.sin());
                    [[e, (0.0, 0.0)], [(0.0, 0.0), e]]
                }
            }
        })
        .collect()
}

impl Line {
    pub fn new(cfg: LineCfg, kh: [f64; 3]) -> Line {
        let n = cfg.n;
        let a = cfg.a;
        let dm = if let Ext::D(m) = cfg.ext { m } else { 1 };
        let dm = if plant(16) && cfg.osite == Osite::O2 { 2 } else { dm };
        let maps = match &cfg.maps {
            // plant 12: a position-dependent hop applied as a naive spin-preserving shift: every state the wall rule moves into the other
            // sector is sent instead to its own sector, displaced as the inside states are (`2 z`); the map is no longer injective
            Some(m) if plant(12) => [Arc::new(naive_of(&m[0], 1)), Arc::new(naive_of(&m[1], 2))],
            Some(m) => m.clone(),
            None => [Arc::new(Perm::plain(n, dm)), Arc::new(Perm::plain(n, 2 * dm))],
        };
        let wh = Arc::new(Perm::plain(n, if plant(43) { n - 1 } else { 1 }));
        let mut taps: [(Vec<C>, Vec<C>); 2] = [(Vec::new(), Vec::new()), (Vec::new(), Vec::new())];
        let mut skip_first = false;
        if let Ext::K(r) = cfg.ext {
            for z in 1..=2usize {
                let beta = cfg.lam * z as f64 / 2.0;
                let p: Vec<C> = match cfg.ring_taps {
                    Some(l) => kernel_taps(beta, r, l),
                    None => taps_row(beta, r).into_iter().map(|w| (w, 0.0)).collect(),
                };
                let q: Vec<C> = if plant(6) { p.clone() } else { (0..p.len()).map(|i| cconj(p[p.len() - 1 - i])).collect() };
                taps[z - 1] = (p, q);
            }
            skip_first = cfg.ring_taps.map(|l| 2 * r == l).unwrap_or(false);
        }
        let onsite = if cfg.osite != Osite::None { osite_mats(cfg.osite, a, n, cfg.lam) } else { Vec::new() };
        let gco = if let Ext::G(k, r) = cfg.ext { coeffs(k, r) } else { Vec::new() };
        let tw = twiddles(n);
        let ph = Vec::new();
        Line {
            n,
            a,
            kh,
            u: vec![(0.0, 0.0); n],
            d: vec![(0.0, 0.0); n],
            maps,
            wh,
            taps,
            skip_first,
            onsite,
            pq: vec![(0.0, 0.0); 2 * n],
            out: vec![(0.0, 0.0); 2 * n],
            pv: vec![(0.0, 0.0); n],
            qv: vec![(0.0, 0.0); n],
            tw,
            gco,
            ph,
            cfg,
        }
    }

    pub fn clear(&mut self) {
        for x in self.u.iter_mut() {
            *x = (0.0, 0.0);
        }
        for x in self.d.iter_mut() {
            *x = (0.0, 0.0);
        }
    }

    /// Delta start at site `x`, spin `s` (0: `u`, 1: `d`) in the standard basis.
    pub fn set_delta(&mut self, x: usize, s: usize) {
        self.clear();
        if s == 0 {
            self.u[x] = (1.0, 0.0);
        } else {
            self.d[x] = (1.0, 0.0);
        }
    }

    pub fn norm(&self) -> f64 {
        let mut s = 0.0;
        for y in 0..self.n {
            s += ((self.u[y].0 * self.u[y].0 + self.u[y].1 * self.u[y].1) + self.d[y].0 * self.d[y].0) + self.d[y].1 * self.d[y].1;
        }
        s
    }

    pub fn weight(&self, y: usize) -> f64 {
        ((self.u[y].0 * self.u[y].0 + self.u[y].1 * self.u[y].1) + self.d[y].0 * self.d[y].0) + self.d[y].1 * self.d[y].1
    }

    fn apply_perm(&mut self, perm: &Perm) {
        let n = self.n;
        self.apply_perm_range(perm, 0, n);
    }

    /// Apply `perm` to the states of the sites `[lo, hi)` only (the images of those states lie in the same range); the other sites are not
    /// touched at all, so their amplitudes keep their bits.
    fn apply_perm_range(&mut self, perm: &Perm, lo: usize, hi: usize) {
        let (n, a) = (self.n, self.a);
        for y in lo..hi {
            let (p, q) = to_pq(a, self.u[y], self.d[y]);
            self.pq[y] = p;
            self.pq[n + y] = q;
            self.out[y] = (0.0, 0.0);
            self.out[n + y] = (0.0, 0.0);
        }
        for s in 0..2usize {
            for y in lo..hi {
                let i = s * n + y;
                let t = perm.img[i];
                if t != DROPPED {
                    self.out[t as usize] = self.pq[i];
                }
            }
        }
        for y in lo..hi {
            let (u, d) = from_pq(a, self.out[y], self.out[n + y]);
            self.u[y] = u;
            self.d[y] = d;
        }
    }

    fn apply_wall_u(&mut self, z: usize) {
        let list = std::mem::take(&mut self.cfg.wall_u[z - 1]);
        let a = self.a;
        for (site, m) in &list {
            let (p, q) = to_pq(a, self.u[*site], self.d[*site]);
            let np = cadd(cmul(m[0][0], p), cmul(m[0][1], q));
            let nq = cadd(cmul(m[1][0], p), cmul(m[1][1], q));
            let (u, d) = from_pq(a, np, nq);
            self.u[*site] = u;
            self.d[*site] = d;
        }
        self.cfg.wall_u[z - 1] = list;
    }

    fn hop(&mut self, z: usize, slab_only: bool) {
        if slab_only {
            let perm = self.cfg.maps_slab.as_ref().expect("slab maps")[z - 1].clone();
            let (x0, x1) = self.cfg.slab.expect("slab");
            self.apply_perm_range(&perm, x0, x1);
        } else {
            let perm = self.maps[z - 1].clone();
            self.apply_perm(&perm);
            if !self.cfg.wall_u[z - 1].is_empty() {
                self.apply_wall_u(z);
            }
        }
    }

    fn hop_wh(&mut self) {
        let p = self.wh.clone();
        self.apply_perm(&p);
    }

    fn rot_all(&mut self, ax: usize, phi: f64, lo: usize, hi: usize) {
        let m = rot_mat(ax, phi);
        for y in lo..hi {
            let (u, d) = (self.u[y], self.d[y]);
            self.u[y] = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
            self.d[y] = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
        }
    }

    fn apply_onsite(&mut self) {
        for y in 0..self.n {
            let m = &self.onsite[y];
            let (u, d) = (self.u[y], self.d[y]);
            self.u[y] = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
            self.d[y] = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
        }
    }

    /// The extra operator of the sub-step of size `z` on the drive axis (after the hop).
    fn extras(&mut self, z: usize) {
        let lam = self.cfg.lam;
        match self.cfg.ext {
            Ext::None | Ext::D(_) => {}
            Ext::O1 => {}
            Ext::WhA => {
                if (z == 2) != plant(42) {
                    self.hop_wh();
                }
            }
            Ext::WhB => {
                if z == 1 {
                    self.hop_wh();
                }
            }
            Ext::K(_) | Ext::G(_, _) => {
                if lam == 0.0 {
                    return;
                }
                let (n, a) = (self.n, self.a);
                // with a slab mask the operator is the identity outside the slab: only the slab sites are converted, so the outside keeps its
                // bits (G-DENSE, G-WALL0)
                let (lo, hi) = match &self.cfg.mask {
                    Some(m) => (m.x0, m.x0 + 2 * m.m),
                    None => (0, n),
                };
                for y in lo..hi {
                    let (p, q) = to_pq(a, self.u[y], self.d[y]);
                    self.pv[y] = p;
                    self.qv[y] = q;
                }
                let beta = lam * z as f64 / 2.0;
                let mut pv = std::mem::take(&mut self.pv);
                let mut qv = std::mem::take(&mut self.qv);
                self.sector(&mut pv, beta, z, true);
                self.sector(&mut qv, -beta, z, false);
                for y in lo..hi {
                    let (u, d) = from_pq(a, pv[y], qv[y]);
                    self.u[y] = u;
                    self.d[y] = d;
                }
                self.pv = pv;
                self.qv = qv;
            }
        }
    }

    /// One sector's extra operator: `+` carries `exp(-i beta g)` (`beta` signed: the `-` sector gets `-beta`), `K_R` its taps.
    fn sector(&mut self, v: &mut Vec<C>, beta: f64, z: usize, plus: bool) {
        let n = self.n;
        match self.cfg.ext {
            Ext::G(kind, r) => {
                if let Some(mask) = self.cfg.mask.clone() {
                    if let Some(dense) = &mask.dense {
                        // N: the dense exponential of the confined block, per parity sublattice
                        let m = mask.m;
                        let mut w = vec![(0.0, 0.0); m];
                        for par in 0..2usize {
                            for j in 0..m {
                                w[j] = v[mask.x0 + 2 * j + par];
                            }
                            dense.apply(&mut w, beta);
                            for j in 0..m {
                                v[mask.x0 + 2 * j + par] = w[j];
                            }
                        }
                    } else {
                        self.taylor(v, beta, Some(&mask.chi_sqrt));
                    }
                } else if kind == Kind::N {
                    // free N: the transform along the line, multiplier exp(-i beta k_a), k_a the lift of 2 kh
                    let mut re: Vec<f64> = v.iter().map(|c| c.0).collect();
                    let mut im: Vec<f64> = v.iter().map(|c| c.1).collect();
                    fft(&mut re, &mut im, &self.tw, false);
                    let inv = 1.0 / n as f64;
                    for j in 0..n {
                        let ka = ka_of_index(j, n, false, Fault::NONE);
                        let e = ((beta * ka).cos(), -(beta * ka).sin());
                        let x = cmul(e, (re[j], im[j]));
                        re[j] = x.0;
                        im[j] = x.1;
                    }
                    fft(&mut re, &mut im, &self.tw, true);
                    for j in 0..n {
                        v[j] = (re[j] * inv, im[j] * inv);
                    }
                    let _ = r;
                } else {
                    self.taylor(v, beta, None);
                }
            }
            Ext::K(r) => {
                let taps = if plus { &self.taps[z - 1].0 } else { &self.taps[z - 1].1 };
                let stride = if plant(5) { 1usize } else { 2 };
                let mut out = vec![(0.0, 0.0); n];
                for y in 0..n {
                    let s = v[y];
                    if s.0 == 0.0 && s.1 == 0.0 {
                        continue;
                    }
                    for (ni, w) in taps.iter().enumerate() {
                        if self.skip_first && ni == 0 {
                            continue;
                        }
                        let off = (ni as i64 - r as i64) * stride as i64;
                        let x = (y as i64 + off).rem_euclid(n as i64) as usize;
                        out[x] = cadd(out[x], cmul(*w, s));
                    }
                }
                *v = out;
            }
            _ => {}
        }
    }

    /// `exp(-i beta X) v` by the Taylor series, `X = sqrt(chi) G sqrt(chi)` (`chi = 1` without a mask), `G psi(x) = sum c_n (psi(x+2n) -
    /// psi(x-2n))/(2i)`, to a term bound of `1e-20` (plant 7: two terms).
    fn taylor(&mut self, v: &mut Vec<C>, beta: f64, chi: Option<&Vec<f64>>) {
        let n = self.n;
        let nt_max = if plant(7) { 2 } else { 80 };
        let mut term = v.clone();
        let mut sum = v.clone();
        let gco = self.gco.clone();
        let rr = gco.len();
        let stride = 2usize;
        for j in 1..=nt_max {
            let mut wv = term.clone();
            if let Some(c) = chi {
                for y in 0..n {
                    wv[y] = cscale(wv[y], c[y]);
                }
            }
            // window of the nonzero sites of wv (the ring is not wrapped in the fronts; the loop is correct on a full ring too)
            let (mut lo, mut hi) = (n, 0usize);
            for y in 0..n {
                if wv[y].0 != 0.0 || wv[y].1 != 0.0 {
                    lo = lo.min(y);
                    hi = hi.max(y);
                }
            }
            let mut next = vec![(0.0, 0.0); n];
            if lo <= hi {
                let margin = stride * rr;
                let (a0, a1) = (lo.saturating_sub(margin), (hi + margin + 1).min(n));
                let full = a1 - a0 >= n - 1 || lo < margin || hi + margin + 1 > n;
                let (a0, a1) = if full { (0, n) } else { (a0, a1) };
                for x in a0..a1 {
                    let mut s = (0.0, 0.0);
                    for (i, c) in gco.iter().enumerate() {
                        let off = (i + 1) * stride;
                        let xp = (x + off) % n;
                        let xm = (x + n - off % n) % n;
                        s = cadd(s, cscale(csub(wv[xp], wv[xm]), *c));
                    }
                    let f = -beta / (2.0 * j as f64);
                    let mut t = cscale(s, f);
                    if let Some(c) = chi {
                        t = cscale(t, c[x]);
                    }
                    next[x] = t;
                }
            }
            term = next;
            let mx = term.iter().map(|c| c.0.abs().max(c.1.abs())).fold(0.0, f64::max);
            for y in 0..n {
                sum[y] = cadd(sum[y], term[y]);
            }
            if mx < 1e-20 {
                break;
            }
        }
        *v = sum;
    }

    /// One frame `r` (0, 1, 2) of the beat. `slab_only`: the beat again of the two-tick slab (reflecting hops, on-site rotations on the slab
    /// sites only, identity elsewhere, no extras).
    pub fn frame(&mut self, r: usize, slab_only: bool) {
        let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
        let o = orders[r];
        let seq = [(o[0], 1usize), (o[1], 1), (o[2], 2), (o[1], 1), (o[0], 1)];
        for &(ax, z) in &seq {
            if ax == self.a {
                self.hop(z, slab_only);
                if !slab_only {
                    self.extras(z);
                    if self.cfg.osite != Osite::None {
                        self.apply_onsite();
                    }
                }
            } else {
                let mut phi = z as f64 * self.kh[ax];
                if plant(9) {
                    phi *= 2.0;
                }
                if slab_only {
                    let (x0, x1) = self.cfg.slab.expect("slab");
                    self.rot_all(ax, phi, x0, x1);
                } else {
                    let n = self.n;
                    self.rot_all(ax, phi, 0, n);
                }
            }
        }
    }

    /// One beat (three frames); for the two-tick slab one tick (the beat on the ring, then the beat again on the slab).
    pub fn beat(&mut self) {
        for r in 0..3 {
            self.frame(r, false);
        }
        if self.cfg.s2t {
            for r in 0..3 {
                self.frame(r, true);
            }
        }
    }

    pub fn profile_add(&self, acc: &mut [f64]) {
        for y in 0..self.n {
            acc[y] += self.weight(y);
        }
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// front runs
// ------------------------------------------------------------------------------------------------------------------------------

pub struct RunSpec {
    pub cfg: LineCfg,
    pub start: usize,
    /// beats (ticks) to run
    pub beats: usize,
    /// beats at which the profile is read
    pub checks: Vec<usize>,
    /// transverse half-cell grid per axis (64 on the lattice 32, 32 on 16)
    pub grid: usize,
    pub th: usize,
}

pub struct FrontRes {
    pub profiles: Vec<Vec<f64>>,
    pub norms: Vec<f64>,
    pub lines: usize,
}

const BLOCK: usize = 256;

/// The transverse-averaged delta start: the mean over the `grid^2` transverse half-cell momenta and both spin starts of the line weight at each
/// checkpoint. Blocks of 256 lines, summed in block order: the result does not depend on the thread count.
pub fn front_run(sp: &RunSpec) -> FrontRes {
    let grid = if plant(10) && sp.grid == 64 { 32 } else { sp.grid };
    let nlines = grid * grid;
    let nblocks = (nlines + BLOCK - 1) / BLOCK;
    let blocks: Vec<usize> = (0..nblocks).collect();
    let (b, c) = ((sp.cfg.a + 1) % 3, (sp.cfg.a + 2) % 3);
    let res = par_map(&blocks, sp.th, |&bi| {
        let mut acc = vec![vec![0.0f64; sp.cfg.n]; sp.checks.len()];
        let mut nrm = vec![0.0f64; sp.checks.len()];
        let mut kh = [0.0f64; 3];
        let first = bi * BLOCK;
        let last = (first + BLOCK).min(nlines);
        let mut line: Option<Line> = None;
        for li in first..last {
            kh[b] = 2.0 * PI * (li % grid) as f64 / grid as f64;
            kh[c] = 2.0 * PI * (li / grid) as f64 / grid as f64;
            for s in 0..2usize {
                if line.is_none() {
                    line = Some(Line::new(sp.cfg.clone(), kh));
                }
                let ln = line.as_mut().unwrap();
                ln.kh = kh;
                ln.set_delta(sp.start, s);
                let mut ci = 0;
                for beat in 1..=sp.beats {
                    ln.beat();
                    while ci < sp.checks.len() && sp.checks[ci] == beat {
                        ln.profile_add(&mut acc[ci]);
                        nrm[ci] += ln.norm();
                        ci += 1;
                    }
                }
            }
        }
        (acc, nrm)
    });
    let mut profiles = vec![vec![0.0f64; sp.cfg.n]; sp.checks.len()];
    let mut norms = vec![0.0f64; sp.checks.len()];
    for (acc, nrm) in res {
        for ci in 0..sp.checks.len() {
            for y in 0..sp.cfg.n {
                profiles[ci][y] += acc[ci][y];
            }
            norms[ci] += nrm[ci];
        }
    }
    let den = (2 * nlines) as f64;
    for ci in 0..sp.checks.len() {
        for y in 0..sp.cfg.n {
            profiles[ci][y] /= den;
        }
        norms[ci] /= den;
    }
    FrontRes { profiles, norms, lines: nlines }
}

/// Weight by distance from `c0` in half-cells (both sides, the minimum image).
pub fn radial(profile: &[f64], c0: usize) -> Vec<f64> {
    let n = profile.len();
    let mut r = vec![0.0f64; n / 2 + 1];
    for y in 0..n {
        let dd = (y as i64 - c0 as i64).rem_euclid(n as i64) as usize;
        let d = dd.min(n - dd);
        r[d] += profile[y];
    }
    r
}

/// The hard front in cells: the largest `|x_a|` with weight above `0.0` (plant 32: the half-cell count read as cells).
pub fn hard_front(profile: &[f64], c0: usize) -> f64 {
    let r = radial(profile, c0);
    let mut best = 0usize;
    for (d, w) in r.iter().enumerate() {
        if *w > 0.0 {
            best = d;
        }
    }
    if plant(32) {
        best as f64
    } else {
        best as f64 / 2.0
    }
}

/// `W(r)`: the weight at `|x_a| > r` cells.
pub fn tail_beyond(profile: &[f64], c0: usize, r_cells: f64) -> f64 {
    let r = radial(profile, c0);
    let mut s = 0.0;
    for d in (0..r.len()).rev() {
        if d as f64 / 2.0 > r_cells {
            s += r[d];
        } else {
            break;
        }
    }
    s
}

/// The eps-front `min{r : W(r) < eps}` in cells (half-cell steps). Plant 20: applied to the amplitude (`sqrt` of the weight), not the weight.
pub fn eps_front(profile: &[f64], c0: usize, eps: f64) -> f64 {
    let r = radial(profile, c0);
    let mut s = 0.0f64;
    // W(r) for r = d/2: weight at distance > d half-cells
    let mut best = r.len() - 1;
    for d in (0..r.len()).rev() {
        // tail beyond d (strictly) is s now
        let w = if plant(20) { s * s } else { s };
        let _ = w;
        let tail = if plant(20) { s.sqrt() } else { s };
        if tail >= eps {
            best = d + 1;
            break;
        }
        s += r[d];
        best = d;
    }
    best as f64 / 2.0
}

/// Plant 12's map (see `Line::new`): the states whose image changes sector are sent to their own sector, displaced by `2 z` half-cells in their
/// own sense (`+` forward, `-` backward); every other image is kept.
pub fn naive_of(p: &Perm, z: usize) -> Perm {
    let n = p.n;
    let mut img = p.img.clone();
    for s in 0..2usize {
        for y in 0..n {
            let t = img[s * n + y];
            if t == DROPPED || t as usize / n != s {
                img[s * n + y] = if s == 0 { ((y + 2 * z) % n) as u32 } else { (n + (y + n - (2 * z) % n) % n) as u32 };
            }
        }
    }
    Perm { n, img }
}

/// The box of the packet runs in cells (the stake's `L = 2048`); plant 14: a box of 256 cells.
pub fn box_cells(staked: usize) -> usize {
    if plant(14) {
        256
    } else {
        staked
    }
}

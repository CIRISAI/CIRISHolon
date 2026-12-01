//! SU(N) links on the walk. `q8-mps` runs the U(1) chain (the Schwinger model) with its gap, screening and mass shift. This module is the same
//! one-dimensional chain with SU(2) and SU(3) links, solved exactly (Lanczos on the constrained Hilbert space of a small open chain), std only.
//!
//! Campaign LINKS-1, stake `conformance/unify/LINKS1_STAKE.md`. The Hamiltonian is the Kogut-Susskind one with the gauge fields eliminated on the
//! open chain (Bañuls, Cichy, Cirac, Jansen, Kühn, PRX 7, 041046, their Eqs. 1-4), in dimensionless form `W = 2H/(g²a)`:
//!
//! ```text
//! W = x Σ_{n,c} (ψ†_{n,c} ψ_{n+1,c} + h.c.) + μ Σ_n (−1)^n N_n + Σ_{n=0}^{L-2} L_n^a L_n^a ,   L_n^a = Σ_{m≤n} Q_m^a ,  Q_m^a = ψ†_m T^a ψ_m
//! x = 1/(g a)²,  μ = 2 (m/g) √x,  M/g = ΔW / (2 √x),   tr(T^a T^b) = δ^{ab}/2
//! ```
//!
//! Colour algebra by the Fierz identity `Σ_a T^a_ij T^a_kl = ½(δ_il δ_jk − δ_ij δ_kl/N)`: for two orbitals `p ≠ q`
//! `Q_p·Q_q = ½[Σ_c n_pc n_qc − Σ_{i≠j} E^i_pq E^j_qp − n_p n_q/N]` with `E^i_pq = ψ†_pi ψ_qi`, and on one orbital
//! `Q_p² = (N+1) n_p (N − n_p) / (2N)` (`= C_F` for one fermion). The singlet sector is selected by adding `λ C_tot`.
//!
//! The Hilbert space is the neutral sector: every colour number `N_c = L/2`, states are one bit mask per colour (colour-major Jordan-Wigner, so the
//! nearest-neighbour hop carries no sign), indexed by the rank of each mask among masks of its popcount. Static fundamental charges are two extra
//! frozen orbitals (a quark: one fermion of free colour; an antiquark: `N−1` fermions, a hole of free colour) attributed to chain sites `s1`, `s2`.

use std::f64::consts::PI;

pub const MAX_COLOURS: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Gauge {
    /// The abelian link: one colour, generator the identity, `q_n = n_n − (1 − (−1)^n)/2`.
    U1,
    /// SU(N) for `N ≥ 2`, fundamental fermions.
    Su(usize),
}

/// Planted defects for the campaign's plants, never a physics option.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mutation {
    None,
    /// P1: only the Cartan generators in the colour-electric term (the exchange term of the Fierz form is dropped); the `λ C_tot` projector stays exact.
    Abelian,
    /// P2: the off-diagonal exchange term of the colour-electric `Q_p·Q_q` with the wrong sign.
    FlippedExchange,
}

#[derive(Clone, Debug)]
pub struct Chain {
    pub l: usize,
    pub nc: usize,
    pub gauge: Gauge,
    pub x: f64,
    pub mu: f64,
    /// The singlet penalty `λ C_tot`.
    pub lambda: f64,
    /// Static fundamental quark at site `s1`, antiquark at `s2`.
    pub statics: Option<(usize, usize)>,
    pub mutation: Mutation,
    space: Space,
}

/// Which terms `apply_with` applies and with what weight.
#[derive(Clone, Copy, Debug)]
pub struct Coef {
    pub hop: f64,
    pub mass: f64,
    pub elec: f64,
    pub lam: f64,
}

#[derive(Clone, Debug)]
struct Block {
    alpha: usize,
    beta: usize,
    dims: [usize; MAX_COLOURS],
    stride: [usize; MAX_COLOURS],
    off: usize,
    dim: usize,
}

#[derive(Clone, Debug)]
struct Space {
    l: usize,
    nc: usize,
    has_static: bool,
    blocks: Vec<Block>,
    rank: Vec<u32>,
    unrank: Vec<Vec<u32>>,
    dim: usize,
}

pub fn binom(n: usize, k: usize) -> usize {
    if k > n {
        return 0;
    }
    let k = k.min(n - k);
    let mut r: u128 = 1;
    for i in 0..k {
        r = r * (n - i) as u128 / (i + 1) as u128;
    }
    r as usize
}

impl Space {
    fn new(l: usize, nc: usize, statics: bool) -> Self {
        assert!(l >= 2 && l % 2 == 0 && l <= 20, "an even chain of 2..=20 sites, got {l}");
        assert!((1..=MAX_COLOURS).contains(&nc));
        let mut rank = vec![0u32; 1 << l];
        let mut unrank: Vec<Vec<u32>> = vec![Vec::new(); l + 1];
        for m in 0..(1u32 << l) {
            let k = m.count_ones() as usize;
            rank[m as usize] = unrank[k].len() as u32;
            unrank[k].push(m);
        }
        let mut blocks = Vec::new();
        let mut off = 0usize;
        let combos: Vec<(usize, usize)> = if statics {
            assert!(nc >= 2);
            (0..nc).flat_map(|a| (0..nc).map(move |b| (a, b))).collect()
        } else {
            vec![(0, 0)]
        };
        for (alpha, beta) in combos {
            let mut dims = [1usize; MAX_COLOURS];
            let mut stride = [0usize; MAX_COLOURS];
            let mut dim = 1usize;
            for c in 0..nc {
                let ndyn = if statics {
                    // per-colour total L/2 + 1 = dynamic + quark bit + antiquark bit
                    l / 2 + 1 - usize::from(c == alpha) - usize::from(c != beta)
                } else {
                    l / 2
                };
                dims[c] = binom(l, ndyn);
                stride[c] = dim;
                dim *= dims[c];
            }
            blocks.push(Block { alpha, beta, dims, stride, off, dim });
            off += dim;
        }
        Space { l, nc, has_static: statics, blocks, rank, unrank, dim: off }
    }

    /// Per-colour occupation of the dynamic orbitals of block `b` (the popcount the mask must have).
    fn ndyn(&self, b: &Block, c: usize) -> usize {
        if self.has_static {
            self.l / 2 + 1 - usize::from(c == b.alpha) - usize::from(c != b.beta)
        } else {
            self.l / 2
        }
    }

    /// Full orbital masks (dynamic bits `0..l`, quark bit `l`, antiquark bit `l+1`) of state `idx`.
    #[inline]
    fn decode(&self, idx: usize, bi: &mut usize, f: &mut [u32; MAX_COLOURS]) {
        let mut b = *bi;
        if idx < self.blocks[b].off || idx >= self.blocks[b].off + self.blocks[b].dim {
            b = self.blocks.iter().position(|bl| idx >= bl.off && idx < bl.off + bl.dim).unwrap();
            *bi = b;
        }
        let bl = &self.blocks[b];
        let local = idx - bl.off;
        for c in 0..self.nc {
            let r = (local / bl.stride[c]) % bl.dims[c];
            let mut m = self.unrank[self.ndyn(bl, c)][r];
            if self.has_static {
                if c == bl.alpha {
                    m |= 1 << self.l;
                }
                if c != bl.beta {
                    m |= 1 << (self.l + 1);
                }
            }
            f[c] = m;
        }
    }

    #[inline]
    fn index_of(&self, f: &[u32; MAX_COLOURS]) -> usize {
        let dynmask = (1u32 << self.l) - 1;
        let b = if self.has_static {
            let mut alpha = 0;
            let mut beta = 0;
            for c in 0..self.nc {
                if f[c] >> self.l & 1 == 1 {
                    alpha = c;
                }
                if f[c] >> (self.l + 1) & 1 == 0 {
                    beta = c;
                }
            }
            alpha * self.nc + beta
        } else {
            0
        };
        let bl = &self.blocks[b];
        let mut idx = bl.off;
        for c in 0..self.nc {
            idx += self.rank[(f[c] & dynmask) as usize] as usize * bl.stride[c];
        }
        idx
    }
}

impl Chain {
    pub fn u1(l: usize, x: f64, mu: f64) -> Self {
        Chain { l, nc: 1, gauge: Gauge::U1, x, mu, lambda: 0.0, statics: None, mutation: Mutation::None, space: Space::new(l, 1, false) }
    }

    pub fn su(n: usize, l: usize, x: f64, mu: f64) -> Self {
        assert!(n >= 2 && n <= MAX_COLOURS);
        Chain { l, nc: n, gauge: Gauge::Su(n), x, mu, lambda: 10.0, statics: None, mutation: Mutation::None, space: Space::new(l, n, false) }
    }

    pub fn with_lambda(mut self, lambda: f64) -> Self {
        self.lambda = lambda;
        self
    }

    pub fn with_mutation(mut self, m: Mutation) -> Self {
        self.mutation = m;
        self
    }

    /// Static fundamental quark at `s1`, antiquark at `s2` (SU(N) only).
    pub fn with_statics(mut self, s1: usize, s2: usize) -> Self {
        assert!(matches!(self.gauge, Gauge::Su(_)), "static colour charges need SU(N)");
        assert!(s1 < self.l && s2 < self.l);
        self.statics = Some((s1, s2));
        self.space = Space::new(self.l, self.nc, true);
        self
    }

    pub fn dim(&self) -> usize {
        self.space.dim
    }

    /// `C_F` of the fundamental: `(N²−1)/(2N)`.
    pub fn c_f(&self) -> f64 {
        let n = self.nc as f64;
        (n * n - 1.0) / (2.0 * n)
    }

    pub fn coef_w(&self) -> Coef {
        Coef { hop: self.x, mass: self.mu, elec: 1.0, lam: self.lambda }
    }

    /// `W` without the penalty.
    pub fn coef_w0(&self) -> Coef {
        Coef { hop: self.x, mass: self.mu, elec: 1.0, lam: 0.0 }
    }

    /// `C_tot` alone.
    pub fn coef_casimir(&self) -> Coef {
        Coef { hop: 0.0, mass: 0.0, elec: 0.0, lam: 1.0 }
    }

    /// `out = (W + λ C_tot) v`.
    pub fn apply(&self, v: &[f64], out: &mut [f64]) {
        self.apply_with(&self.coef_w(), v, out)
    }

    /// The site an orbital belongs to, for the prefix sums `L_n`.
    #[inline]
    fn site_of(&self, p: usize) -> usize {
        if p < self.l {
            p
        } else {
            let (s1, s2) = self.statics.unwrap();
            if p == self.l { s1 } else { s2 }
        }
    }

    pub fn apply_with(&self, co: &Coef, v: &[f64], out: &mut [f64]) {
        let sp = &self.space;
        assert_eq!(v.len(), sp.dim);
        assert_eq!(out.len(), sp.dim);
        let l = self.l;
        let nc = self.nc;
        let norb = if sp.has_static { l + 2 } else { l };
        let dynmask = (1u32 << l) - 1;
        let nf = nc as f64;
        // pair coefficients: a (diagonal part of Q_p·Q_q), b (exchange part), on-site b
        let mut a = vec![0.0f64; norb * norb];
        let mut b = vec![0.0f64; norb * norb];
        if matches!(self.gauge, Gauge::Su(_)) {
            for p in 0..norb {
                for q in 0..norb {
                    let c = (l as f64 - 1.0) - self.site_of(p).max(self.site_of(q)) as f64;
                    a[p * norb + q] = co.elec * c + co.lam;
                    let ex = match self.mutation {
                        Mutation::None => 1.0,
                        Mutation::Abelian => 0.0,
                        Mutation::FlippedExchange => if p == q { 1.0 } else { -1.0 },
                    };
                    b[p * norb + q] = co.elec * c * ex + co.lam;
                }
            }
        }
        let mut f = [0u32; MAX_COLOURS];
        let mut bi = 0usize;
        let mut bg = vec![0.0f64; l];
        for (n, g) in bg.iter_mut().enumerate() {
            *g = if n % 2 == 0 { 0.0 } else { 1.0 };
        }
        for idx in 0..sp.dim {
            sp.decode(idx, &mut bi, &mut f);
            let vi = v[idx];
            // ---- diagonal
            let mut diag = 0.0;
            if co.mass != 0.0 {
                let mut s = 0.0;
                for c in 0..nc {
                    let m = f[c] & dynmask;
                    s += (m & 0x5555_5555).count_ones() as f64 - (m & 0xAAAA_AAAA).count_ones() as f64;
                }
                diag += co.mass * s;
            }
            match self.gauge {
                Gauge::U1 => {
                    if co.elec != 0.0 {
                        let mut run = 0.0;
                        let mut e = 0.0;
                        for n in 0..l - 1 {
                            run += ((f[0] >> n) & 1) as f64 - bg[n];
                            e += run * run;
                        }
                        diag += co.elec * e;
                    }
                }
                Gauge::Su(_) => {
                    if co.elec != 0.0 || co.lam != 0.0 {
                        let mut np = [0.0f64; 24];
                        for p in 0..norb {
                            let mut s = 0.0;
                            for c in 0..nc {
                                s += ((f[c] >> p) & 1) as f64;
                            }
                            np[p] = s;
                        }
                        let mut e = 0.0;
                        for p in 0..norb {
                            let n = np[p];
                            e += a[p * norb + p] * 0.5 * (n - n * n / nf) + b[p * norb + p] * 0.5 * (nf * n - n * n);
                            for q in p + 1..norb {
                                let mut same = 0.0;
                                for c in 0..nc {
                                    same += (((f[c] >> p) & (f[c] >> q)) & 1) as f64;
                                }
                                e += a[p * norb + q] * (same - n * np[q] / nf);
                            }
                        }
                        diag += e;
                    }
                }
            }
            out[idx] += diag * vi;
            if vi == 0.0 {
                continue;
            }
            // ---- hopping: x Σ (ψ†_n ψ_{n+1} + h.c.), no sign in the colour-major ordering
            if co.hop != 0.0 {
                let bl = &sp.blocks[bi];
                for c in 0..nc {
                    let m = f[c] & dynmask;
                    let r0 = sp.rank[m as usize] as isize;
                    for n in 0..l - 1 {
                        let t = (m >> n) & 3;
                        if t == 1 || t == 2 {
                            let m2 = m ^ (3 << n);
                            let r1 = sp.rank[m2 as usize] as isize;
                            let j = (idx as isize + (r1 - r0) * bl.stride[c] as isize) as usize;
                            out[j] += co.hop * vi;
                        }
                    }
                }
            }
            // ---- colour exchange: -b_pq s_i s_j, i at q (not p) moves to p, j at p (not q) moves to q
            if matches!(self.gauge, Gauge::Su(_)) && (co.elec != 0.0 || co.lam != 0.0) {
                for p in 0..norb {
                    for q in p + 1..norb {
                        let bpq = b[p * norb + q];
                        if bpq == 0.0 {
                            continue;
                        }
                        let between = if q > p + 1 { ((1u32 << q) - 1) & !((1u32 << (p + 1)) - 1) } else { 0 };
                        for i in 0..nc {
                            if (f[i] >> q) & 1 == 0 || (f[i] >> p) & 1 == 1 {
                                continue;
                            }
                            for j in 0..nc {
                                if (f[j] >> p) & 1 == 0 || (f[j] >> q) & 1 == 1 {
                                    continue;
                                }
                                let si = if (f[i] & between).count_ones() & 1 == 1 { -1.0 } else { 1.0 };
                                let sj = if (f[j] & between).count_ones() & 1 == 1 { -1.0 } else { 1.0 };
                                let mut g = f;
                                g[i] = (g[i] & !(1 << q)) | (1 << p);
                                g[j] = (g[j] & !(1 << p)) | (1 << q);
                                out[sp.index_of(&g)] -= bpq * si * sj * vi;
                            }
                        }
                    }
                }
            }
        }
    }

    /// The dense matrix of an operator, for small dimensions (tests).
    pub fn dense(&self, co: &Coef) -> Vec<Vec<f64>> {
        let d = self.dim();
        let mut m = vec![vec![0.0; d]; d];
        let mut v = vec![0.0; d];
        let mut o = vec![0.0; d];
        for j in 0..d {
            v[j] = 1.0;
            o.iter_mut().for_each(|e| *e = 0.0);
            self.apply_with(co, &v, &mut o);
            for i in 0..d {
                m[i][j] = o[i];
            }
            v[j] = 0.0;
        }
        m
    }

    fn start_vector(&self) -> Vec<f64> {
        let mut s = 0x9E37_79B9_7F4A_7C15u64;
        let mut v: Vec<f64> = (0..self.dim())
            .map(|_| {
                s ^= s << 13;
                s ^= s >> 7;
                s ^= s << 17;
                (s >> 11) as f64 / (1u64 << 53) as f64 - 0.5
            })
            .collect();
        let n = norm(&v);
        v.iter_mut().for_each(|e| *e /= n);
        v
    }

    /// The lowest `nvals` distinct eigenvalues of `W + λ C_tot` (ghost copies of converged values removed), by Lanczos from a fixed start vector with
    /// three working vectors; with `want_vectors` a second identical pass accumulates the Ritz vectors.
    pub fn spectrum(&self, nvals: usize, tol: f64, max_iter: usize, want_vectors: bool) -> Spectrum {
        let co = self.coef_w();
        let d = self.dim();
        let max_iter = max_iter.min(d);
        // small spaces keep the whole Krylov basis and reorthogonalise fully (no ghosts); large ones keep three vectors and merge ghost copies
        let store = d <= 30000;
        let mut basis: Vec<Vec<f64>> = Vec::new();
        let (alphas, betas, values, converged) = {
            let mut v_prev = vec![0.0; d];
            let mut v = self.start_vector();
            let mut w = vec![0.0; d];
            let mut alphas: Vec<f64> = Vec::new();
            let mut betas: Vec<f64> = Vec::new(); // betas[k] couples k and k+1
            let mut last: Vec<f64> = Vec::new();
            let mut stable = 0;
            let mut converged = false;
            let mut values = Vec::new();
            for it in 0..max_iter {
                if store {
                    basis.push(v.clone());
                }
                w.iter_mut().for_each(|e| *e = 0.0);
                self.apply_with(&co, &v, &mut w);
                let al = dot(&v, &w);
                let bprev = if it == 0 { 0.0 } else { betas[it - 1] };
                for i in 0..d {
                    w[i] -= al * v[i] + bprev * v_prev[i];
                }
                if store {
                    for _ in 0..2 {
                        for u in &basis {
                            let c = dot(u, &w);
                            for i in 0..d {
                                w[i] -= c * u[i];
                            }
                        }
                    }
                }
                let be = norm(&w);
                alphas.push(al);
                betas.push(be);
                let m = alphas.len();
                let check = (m >= 12 && m % 8 == 0) || be < 1e-12 || it + 1 == max_iter;
                if check {
                    let (mut dd, mut ee) = (alphas.clone(), betas.clone());
                    // sub-diagonal convention: e[i] = T[i][i-1]
                    let mut sub = vec![0.0; m];
                    for i in 1..m {
                        sub[i] = ee[i - 1];
                    }
                    ee.clear();
                    tridiag_eigen(&mut dd, &mut sub, None);
                    let mut ev = dd.clone();
                    ev.sort_by(|a, b| a.partial_cmp(b).unwrap());
                    let dist = distinct(&ev, nvals);
                    let ok = dist.len() >= nvals && last.len() == dist.len() && dist.iter().zip(&last).all(|(a, b)| (a - b).abs() < tol);
                    stable = if ok { stable + 1 } else { 0 };
                    last = dist.clone();
                    values = dist;
                    if (stable >= 2 && m >= 24) || be < 1e-12 {
                        converged = true;
                        break;
                    }
                }
                if be < 1e-12 {
                    converged = true;
                    break;
                }
                for i in 0..d {
                    let t = w[i] / be;
                    v_prev[i] = v[i];
                    v[i] = t;
                }
            }
            (alphas, betas, values, converged)
        };
        let m = alphas.len();
        let mut vectors = Vec::new();
        if want_vectors {
            let mut dd = alphas.clone();
            let mut sub = vec![0.0; m];
            for i in 1..m {
                sub[i] = betas[i - 1];
            }
            let mut z: Vec<Vec<f64>> = (0..m).map(|i| (0..m).map(|j| if i == j { 1.0 } else { 0.0 }).collect()).collect();
            tridiag_eigen(&mut dd, &mut sub, Some(&mut z));
            let mut order: Vec<usize> = (0..m).collect();
            order.sort_by(|&a, &b| dd[a].partial_cmp(&dd[b]).unwrap());
            // first member of each distinct value
            let mut picks: Vec<usize> = Vec::new();
            for &k in &order {
                if picks.len() >= values.len() {
                    break;
                }
                if picks.is_empty() || (dd[k] - dd[*picks.last().unwrap()]).abs() > 1e-7 * (1.0 + dd[k].abs()) {
                    picks.push(k);
                }
            }
            let mut acc: Vec<Vec<f64>> = vec![vec![0.0; d]; picks.len()];
            if store {
                for (a, &k) in acc.iter_mut().zip(&picks) {
                    for it in 0..m {
                        let y = z[it][k];
                        for i in 0..d {
                            a[i] += y * basis[it][i];
                        }
                    }
                }
            }
            let mut v_prev = vec![0.0; d];
            let mut v = self.start_vector();
            let mut w = vec![0.0; d];
            for it in 0..(if store { 0 } else { m }) {
                for (a, &k) in acc.iter_mut().zip(&picks) {
                    let y = z[it][k];
                    for i in 0..d {
                        a[i] += y * v[i];
                    }
                }
                if it + 1 == m {
                    break;
                }
                w.iter_mut().for_each(|e| *e = 0.0);
                self.apply_with(&co, &v, &mut w);
                let bprev = if it == 0 { 0.0 } else { betas[it - 1] };
                for i in 0..d {
                    w[i] -= alphas[it] * v[i] + bprev * v_prev[i];
                }
                let be = betas[it];
                for i in 0..d {
                    let t = w[i] / be;
                    v_prev[i] = v[i];
                    v[i] = t;
                }
            }
            for a in acc.iter_mut() {
                let n = norm(a);
                a.iter_mut().for_each(|e| *e /= n);
            }
            vectors = acc;
        }
        Spectrum { values, iterations: m, converged, vectors }
    }

    /// The same Lanczos, resumable: after `budget_secs` of wall time the state (iteration count, `α`, `β`, the two live vectors) is written to `path`
    /// and `None` is returned; the next call with the same path continues from it. Values only (three vectors in memory, ghost copies merged).
    pub fn spectrum_resumable(&self, nvals: usize, tol: f64, max_iter: usize, path: &str, budget_secs: f64) -> Option<Spectrum> {
        use std::io::{Read, Write};
        let t0 = std::time::Instant::now();
        let co = self.coef_w();
        let d = self.dim();
        let mut alphas: Vec<f64> = Vec::new();
        let mut betas: Vec<f64> = Vec::new();
        let mut v_prev = vec![0.0; d];
        let mut v = self.start_vector();
        if let Ok(mut f) = std::fs::File::open(path) {
            let mut buf = Vec::new();
            f.read_to_end(&mut buf).unwrap();
            let rd = |o: usize| f64::from_le_bytes(buf[o..o + 8].try_into().unwrap());
            let m = u64::from_le_bytes(buf[0..8].try_into().unwrap()) as usize;
            let dd = u64::from_le_bytes(buf[8..16].try_into().unwrap()) as usize;
            assert_eq!(dd, d, "checkpoint is for another space");
            let mut o = 16;
            for _ in 0..m {
                alphas.push(rd(o));
                o += 8;
            }
            for _ in 0..m {
                betas.push(rd(o));
                o += 8;
            }
            for i in 0..d {
                v_prev[i] = rd(o + 8 * i);
            }
            o += 8 * d;
            for i in 0..d {
                v[i] = rd(o + 8 * i);
            }
        }
        let save = |alphas: &Vec<f64>, betas: &Vec<f64>, v_prev: &Vec<f64>, v: &Vec<f64>| {
            let mut buf: Vec<u8> = Vec::with_capacity(16 + 8 * (2 * alphas.len() + 2 * d));
            buf.extend_from_slice(&(alphas.len() as u64).to_le_bytes());
            buf.extend_from_slice(&(d as u64).to_le_bytes());
            for a in alphas.iter().chain(betas.iter()).chain(v_prev.iter()).chain(v.iter()) {
                buf.extend_from_slice(&a.to_le_bytes());
            }
            let tmp = format!("{path}.tmp");
            std::fs::File::create(&tmp).unwrap().write_all(&buf).unwrap();
            std::fs::rename(&tmp, path).unwrap();
        };
        let mut w = vec![0.0; d];
        let mut last: Vec<f64> = Vec::new();
        let mut stable = 0;
        let max_iter = max_iter.min(d);
        while alphas.len() < max_iter {
            let it = alphas.len();
            w.iter_mut().for_each(|e| *e = 0.0);
            self.apply_with(&co, &v, &mut w);
            let al = dot(&v, &w);
            let bprev = if it == 0 { 0.0 } else { betas[it - 1] };
            for i in 0..d {
                w[i] -= al * v[i] + bprev * v_prev[i];
            }
            let be = norm(&w);
            alphas.push(al);
            betas.push(be);
            let m = alphas.len();
            let finished = be < 1e-12 || m == max_iter;
            if (m >= 12 && m % 8 == 0) || finished {
                let mut dd = alphas.clone();
                let mut sub = vec![0.0; m];
                for i in 1..m {
                    sub[i] = betas[i - 1];
                }
                tridiag_eigen(&mut dd, &mut sub, None);
                dd.sort_by(|a, b| a.partial_cmp(b).unwrap());
                let dist = distinct(&dd, nvals);
                let ok = dist.len() >= nvals && last.len() == dist.len() && dist.iter().zip(&last).all(|(a, b)| (a - b).abs() < tol);
                stable = if ok { stable + 1 } else { 0 };
                last = dist.clone();
                if (stable >= 2 && m >= 24) || finished {
                    return Some(Spectrum { values: dist, iterations: m, converged: !(m == max_iter && be >= 1e-12 && stable < 2), vectors: Vec::new() });
                }
            }
            for i in 0..d {
                let t = w[i] / be;
                v_prev[i] = v[i];
                v[i] = t;
            }
            if t0.elapsed().as_secs_f64() > budget_secs {
                save(&alphas, &betas, &v_prev, &v);
                println!("CHECKPOINT m={} saved to {path}", alphas.len());
                return None;
            }
        }
        None
    }

    /// `⟨ψ|C_tot|ψ⟩` for a normalised `ψ`.
    pub fn casimir_expectation(&self, psi: &[f64]) -> f64 {
        let mut o = vec![0.0; psi.len()];
        self.apply_with(&self.coef_casimir(), psi, &mut o);
        dot(psi, &o)
    }

    /// `‖(W₀ C − C W₀) ψ‖ / ‖ψ‖` with `W₀` the unpenalised Hamiltonian.
    pub fn commutator_norm(&self, psi: &[f64]) -> f64 {
        let d = psi.len();
        let (w0, c) = (self.coef_w0(), self.coef_casimir());
        let mut cp = vec![0.0; d];
        self.apply_with(&c, psi, &mut cp);
        let mut a = vec![0.0; d];
        self.apply_with(&w0, &cp, &mut a);
        let mut wp = vec![0.0; d];
        self.apply_with(&w0, psi, &mut wp);
        let mut b = vec![0.0; d];
        self.apply_with(&c, &wp, &mut b);
        let diff: Vec<f64> = a.iter().zip(&b).map(|(x, y)| x - y).collect();
        norm(&diff) / norm(psi)
    }

    /// A fixed pseudo-random normalised vector of the sector (for the commutator test).
    pub fn random_state(&self, seed: u64) -> Vec<f64> {
        let mut s = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        let mut v: Vec<f64> = (0..self.dim())
            .map(|_| {
                s ^= s << 13;
                s ^= s >> 7;
                s ^= s << 17;
                (s >> 11) as f64 / (1u64 << 53) as f64 - 0.5
            })
            .collect();
        let n = norm(&v);
        v.iter_mut().for_each(|e| *e /= n);
        v
    }

    /// `‖(W+λC) ψ − E ψ‖` for a normalised Ritz vector.
    pub fn residual(&self, psi: &[f64], e: f64) -> f64 {
        let mut o = vec![0.0; psi.len()];
        self.apply(psi, &mut o);
        let mut s = 0.0;
        for i in 0..psi.len() {
            let r = o[i] - e * psi[i];
            s += r * r;
        }
        s.sqrt()
    }
}

#[derive(Clone, Debug)]
pub struct Spectrum {
    pub values: Vec<f64>,
    pub iterations: usize,
    pub converged: bool,
    pub vectors: Vec<Vec<f64>>,
}

fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

fn norm(a: &[f64]) -> f64 {
    dot(a, a).sqrt()
}

/// The lowest `n` values of a sorted list with ghost copies (within `1e-7` relative) merged.
fn distinct(sorted: &[f64], n: usize) -> Vec<f64> {
    let mut out: Vec<f64> = Vec::new();
    for &e in sorted {
        if out.last().map_or(true, |&l| (e - l).abs() > 1e-7 * (1.0 + e.abs())) {
            out.push(e);
            if out.len() == n {
                break;
            }
        }
    }
    out
}

/// Implicit QL for a symmetric tridiagonal matrix: diagonal `d`, `e[i] = T[i][i-1]` (`e[0]` unused). Eigenvalues come back in `d`; with `z` (start from
/// the identity) its columns become the eigenvectors.
pub fn tridiag_eigen(d: &mut [f64], e: &mut [f64], mut z: Option<&mut Vec<Vec<f64>>>) {
    let n = d.len();
    if n == 0 {
        return;
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;
    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= f64::EPSILON * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter < 200, "tridiag_eigen: no convergence");
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + r.copysign(g));
            let (mut s, mut c, mut p) = (1.0, 1.0, 0.0);
            let mut i = m;
            let mut underflow = false;
            while i > l {
                i -= 1;
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    underflow = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                r = (d[i] - g) * s + 2.0 * c * b;
                p = s * r;
                d[i + 1] = g + p;
                g = c * r - b;
                if let Some(z) = z.as_deref_mut() {
                    for row in z.iter_mut() {
                        let f = row[i + 1];
                        row[i + 1] = s * row[i] + c * f;
                        row[i] = c * row[i] - s * f;
                    }
                }
            }
            if underflow {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

/// Eigenvalues of a dense symmetric matrix by cyclic Jacobi, ascending.
pub fn jacobi_eigenvalues(mut a: Vec<Vec<f64>>) -> Vec<f64> {
    let n = a.len();
    for _sweep in 0..100 {
        let mut off = 0.0;
        for i in 0..n {
            for j in i + 1..n {
                off += a[i][j] * a[i][j];
            }
        }
        if off < 1e-26 {
            break;
        }
        for p in 0..n {
            for q in p + 1..n {
                if a[p][q].abs() < 1e-300 {
                    continue;
                }
                let theta = (a[q][q] - a[p][p]) / (2.0 * a[p][q]);
                let t = theta.signum() / (theta.abs() + (theta * theta + 1.0).sqrt());
                let t = if theta == 0.0 { 1.0 } else { t };
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                for k in 0..n {
                    let (akp, akq) = (a[k][p], a[k][q]);
                    a[k][p] = c * akp - s * akq;
                    a[k][q] = s * akp + c * akq;
                }
                for k in 0..n {
                    let (apk, aqk) = (a[p][k], a[q][k]);
                    a[p][k] = c * apk - s * aqk;
                    a[q][k] = s * apk + c * aqk;
                }
            }
        }
    }
    let mut ev: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    ev.sort_by(|x, y| x.partial_cmp(y).unwrap());
    ev
}

/// The U(1) referee, written from the spin formula and not from `q8-mps`:
/// `W = x Σ (σ⁺_n σ⁻_{n+1} + h.c.) + (μ/2) Σ (−1)^n σᶻ_n + Σ_{n<L−1} (Σ_{k≤n} ½(σᶻ_k + (−1)^k))²`, the `Q = 0` block (`L/2` up spins), dense Jacobi.
/// Returns all eigenvalues of the block ascending.
pub fn u1_spin_reference(l: usize, x: f64, mu: f64) -> Vec<f64> {
    assert!(l % 2 == 0 && l <= 14);
    let states: Vec<u32> = (0..(1u32 << l)).filter(|s| s.count_ones() as usize == l / 2).collect();
    let pos = |s: u32| states.iter().position(|&t| t == s).unwrap();
    let d = states.len();
    let mut h = vec![vec![0.0; d]; d];
    for (i, &s) in states.iter().enumerate() {
        let sz = |k: usize| if (s >> k) & 1 == 1 { 1.0 } else { -1.0 };
        let mut diag = 0.0;
        for k in 0..l {
            let stag = if k % 2 == 0 { 1.0 } else { -1.0 };
            diag += 0.5 * mu * stag * sz(k);
        }
        let mut run = 0.0;
        for n in 0..l - 1 {
            let stag = if n % 2 == 0 { 1.0 } else { -1.0 };
            run += 0.5 * (sz(n) + stag);
            diag += run * run;
        }
        h[i][i] += diag;
        for n in 0..l - 1 {
            let t = (s >> n) & 3;
            if t == 1 || t == 2 {
                h[pos(s ^ (3 << n))][i] += x;
            }
        }
    }
    jacobi_eigenvalues(h)
}

/// The nonrelativistic string-potential estimate with Casimir scaling, as stated in the stake: relative motion on the whole line in `V = σ|r|`
/// (the quarks may pass through each other in 1+1D), reduced mass `m/2`, lowest even state at the first zero of `Ai'` (`1.0188`):
/// `M/g = 2 m/g + 1.0188 (σ²/m)^{1/3}`, `σ = C_F/2` in units of `g`.
pub fn nonrelativistic_meson(c_f: f64, m_over_g: f64) -> f64 {
    let sigma = 0.5 * c_f;
    2.0 * m_over_g + 1.0188 * (sigma * sigma / m_over_g).cbrt()
}

/// `M/g` from a gap in `W`.
pub fn mass_in_g(dw: f64, x: f64) -> f64 {
    dw / (2.0 * x.sqrt())
}

/// `μ` from `m/g`.
pub fn mu_from(m_over_g: f64, x: f64) -> f64 {
    2.0 * m_over_g * x.sqrt()
}

/// The quadratic through three points `(a_i, y_i)` evaluated at `a = 0`.
pub fn extrapolate_quadratic(a: [f64; 3], y: [f64; 3]) -> f64 {
    // Lagrange at 0
    let mut s = 0.0;
    for i in 0..3 {
        let mut t = y[i];
        for j in 0..3 {
            if j != i {
                t *= (0.0 - a[j]) / (a[i] - a[j]);
            }
        }
        s += t;
    }
    s
}

pub fn pi() -> f64 {
    PI
}

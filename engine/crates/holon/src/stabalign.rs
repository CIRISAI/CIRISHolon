//! STAB-ALIGN's instrument of record: the exact-integer stabilizer-alignment check for a real
//! state on `n` qubits (`conformance/rank/STAB_ALIGN_AMENDMENT_2.md`). Std only; every verdict is
//! an exact integer comparison, no floating point enters any verdict.
//!
//! # The definition of "aligned" (reproduced word for word from `STAB_ALIGN_PREREG.md` §1)
//!
//! For any pure `n`-qubit state `|ψ⟩`, let `F(ψ) = max_{φ ∈ Stab_n} |⟨φ|ψ⟩|²` be its exact
//! stabilizer fidelity (evaluated over all pure stabilizer states, i.e., generator count `r = n`,
//! projector rank `2^0 = 1`). By BBCCGH (2019, `arXiv:1808.00128`), `|ψ⟩` is
//! **stabilizer-aligned** iff for **every** stabilizer projector `Π_{G,s}` of rank `2^k`
//! (`k = n − r ∈ {0, 1, …, n}`, corresponding to an abelian isotropic subgroup `G ⊂ 𝒫_n` of `r`
//! independent Hermitian Pauli generators with sign vector `s ∈ F_2^r`):
//!
//! `⟨ψ|Π_{G,s}|ψ⟩ ≤ 2^{k/2} F(ψ)`.
//!
//! # The exact integer form used here
//!
//! For a real integer vector `v` (unnormalised, `N = Σ v_x²`), `e(P) = ⟨v|P|v⟩ ∈ ℤ` for the
//! Hermitian Pauli `P(x,z) = i^{|x∧z|} X^x Z^z` (zero if `|x∧z|` is odd, `v` being real), and
//! `A(G,s) := 2^r N ⟨Π_{G,s}⟩ = Σ_{y∈F_2^r} (−1)^{s·y} φ_G(y) e(P_G(y)) ∈ ℤ_{≥0}`. For a Boolean
//! phase state `N = 2^n` and this is the prereg's `A = 2^{n+r}⟨Π⟩`. With `F = p/q` in lowest
//! terms (`A_n / (2^n N)`), the alignment inequality at rank `r` is, squared and cleared of
//! denominators, `(A_r q)² ≤ 2^{n+r} (N p)²` (for a phase state `q² A² ≤ 2^{3n+r} p²`, the
//! prereg's form). The reported margin at rank `r` is the exact fraction
//! `ρ_r² = (A_r q)² / (2^{n+r} (N p)²)`; the state is ALIGNED iff `ρ_r² ≤ 1` for every
//! `r = 0..n` (`r = 0` is `Π = I`, `A_0 = N`; `r = n` holds with equality by definition).
//!
//! # The enumeration, and the justification of each reduction
//!
//! 1. *Real states only need the real-valued Pauli table.* `e(P) = 0` when `|x∧z|` is odd, but
//!    those Paulis still occur as generators of projectors; they are enumerated like any other.
//!    No reduction by realness of the projector is used.
//! 2. *Each isotropic subspace once.* `G ⊂ F_2^{2n}` (low `n` bits `x`, high `n` bits `z`) is
//!    enumerated by its unique reduced row echelon basis (pivot = lowest set bit), built from the
//!    LARGEST pivot down: the suffix `span(R_j..R_{r-1})` of the basis of `G` is itself in reduced
//!    echelon form for its own pivots, so every subspace is the end of exactly one chain
//!    `{} ⊂ S_{r-1} ⊂ … ⊂ S_0 = G`, adding at each step a row whose pivot is below every present
//!    pivot, with zeros at the present pivot columns, free above its pivot, isotropic to the
//!    present rows. The exhaustive mode counts the nodes at every depth and the test checks the
//!    count against the symplectic Gaussian binomial `∏_{j<r}(4^{n−j}−1)/(2^{j+1}−1)`.
//! 3. *All signs at once.* The `2^r` sign choices of `G` are the exact integer Walsh–Hadamard
//!    transform of `y ↦ φ_G(y) e(P_G(y))`, and a child's transform is the parent's transform
//!    `a` combined with the transform `b` of the new half: `[a+b, a−b]`.
//! 4. *Monotone pruning (the only reduction that skips subspaces).* If `G' ⊂ G` and `s|_{G'} = s'`
//!    then `Π_{G,s} ≤ Π_{G',s'}` as operators (the first is the second times commuting
//!    projectors), so `⟨Π_{G,s}⟩ ≤ ⟨Π_{G',s'}⟩`. A node `W` of dimension `c`, whose best sign has
//!    overlap `u/(2^c N)` (`u = max_s A(W,s)`), is not descended into when for every rank `r > c`
//!    the incumbent `A_r^*` (an attained value, hence ≤ the true maximum) satisfies
//!    `u · 2^{r−c} ≤ A_r^*`: every descendant of rank `r` then has overlap no larger than the
//!    incumbent. The maxima are therefore exact; ties are not descended. The exhaustive mode
//!    (`prune = false`) never skips and the tests assert the two modes return identical maxima.
//!
//! Faults ([`Fault`]) are deliberate defects of the instrument for the plants of
//! `STAB_ALIGN_AMENDMENT_2.md`; they must change a reported maximum or a verdict.

#![allow(clippy::needless_range_loop)]

use crate::stabfid::apply_pauli;
use crate::stabrank::Gi;

// ------------------------------------------------------------------ Pauli bookkeeping

#[inline]
fn symp(a: u32, b: u32, n: usize) -> u32 {
    let mask = (1u32 << n) - 1;
    (((a & mask) & (b >> n)).count_ones() ^ ((a >> n) & (b & mask)).count_ones()) & 1
}

/// The exact sign `±1` in `P(a)·P(b) = sgn · P(a⊕b)` for commuting Hermitian Paulis
/// `P(x,z) = i^{|x∧z|} X^x Z^z`.
#[inline]
pub fn pauli_mul_sign(a: u32, b: u32, n: usize) -> i64 {
    let mask = (1u32 << n) - 1;
    let (ax, az, bx, bz) = (a & mask, a >> n, b & mask, b >> n);
    let (cx, cz) = (ax ^ bx, az ^ bz);
    let e = (ax & az).count_ones() as i32 + (bx & bz).count_ones() as i32 - (cx & cz).count_ones() as i32
        + 2 * (az & bx).count_ones() as i32;
    debug_assert!(e % 2 == 0, "non-commuting pair has no real sign");
    if e.rem_euclid(4) == 0 {
        1
    } else {
        -1
    }
}

fn fwht(a: &mut [i64]) {
    let n = a.len();
    let mut h = 1;
    while h < n {
        let mut i = 0;
        while i < n {
            for j in i..i + h {
                let (x, y) = (a[j], a[j + h]);
                a[j] = x + y;
                a[j + h] = x - y;
            }
            i += h << 1;
        }
        h <<= 1;
    }
}

/// `e[(z<<n)|x] = ⟨v|P(x,z)|v⟩` for a real integer vector `v` (zero where `|x∧z|` is odd).
pub fn pauli_table(n: usize, v: &[i64]) -> Vec<i64> {
    let dim = 1usize << n;
    assert_eq!(v.len(), dim);
    let mut table = vec![0i64; 1usize << (2 * n)];
    let mut buf = vec![0i64; dim];
    for x in 0..dim {
        for u in 0..dim {
            buf[u] = v[u] * v[u ^ x];
        }
        fwht(&mut buf);
        for z in 0..dim {
            let w = (x & z).count_ones();
            if w & 1 == 0 {
                let sgn = if (w >> 1) & 1 == 1 { -1 } else { 1 };
                table[(z << n) | x] = sgn * buf[z];
            }
        }
    }
    table
}

/// `v[x] = (−1)^{tt[x]}`.
pub fn phase_vector(tt: &[u8]) -> Vec<i64> {
    tt.iter().map(|&t| 1 - 2 * (t as i64 & 1)).collect()
}

/// Truth table of the Boolean function whose ANF is the XOR of the given monomials (bitmasks).
pub fn tt_from_monomials(n: usize, monos: &[u32]) -> Vec<u8> {
    (0..1u32 << n)
        .map(|x| {
            let mut v = 0u8;
            for &m in monos {
                if x & m == m {
                    v ^= 1;
                }
            }
            v
        })
        .collect()
}

/// The exact number of `r`-dimensional isotropic subspaces of `F_2^{2n}`.
pub fn exact_iso_count(n: usize, r: usize) -> u128 {
    let (mut num, mut den) = (1u128, 1u128);
    for j in 0..r {
        num *= (1u128 << (2 * (n - j))) - 1;
        den *= (1u128 << (j + 1)) - 1;
    }
    num / den
}

// ------------------------------------------------------------------ the check

/// A deliberate defect of the instrument (the instrument plants).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Fault {
    None,
    /// the maximum at this rank is never evaluated (reported as 0)
    SkipRank(usize),
    /// only the all-plus sign vector `s = 0` is considered at every rank
    PlusSignOnly,
    /// only the first `L` children of every node are considered (a truncated projector list)
    Truncate(usize),
}

#[derive(Clone, Debug)]
pub struct Opts {
    /// monotone pruning (rule 4); `false` enumerates every subspace
    pub prune: bool,
    pub fault: Fault,
    /// incumbents `A_r^*` (index = rank, length `n+1`) carried from other shards; used for
    /// pruning, and a rank is only recorded when it strictly exceeds its seed
    pub seed: Option<Vec<i64>>,
    /// `(i, k)`: only the depth-2 nodes `{g1, g2}` (first and second row of the chain) with
    /// `shard_of(g1, g2, k) == i`; the depth-1 nodes are evaluated by every shard
    pub shard: Option<(usize, usize)>,
}

impl Default for Opts {
    fn default() -> Opts {
        Opts { prune: true, fault: Fault::None, seed: None, shard: None }
    }
}

#[derive(Clone, Debug, Default)]
pub struct RankMax {
    pub r: usize,
    /// `A_r = max_{G,s} A(G,s)`, `2^r N ⟨Π⟩`
    pub a: i64,
    /// generators of the witnessing `G` (2n-bit `x | z<<n`), in the order the sign bits refer to
    pub gens: Vec<u32>,
    /// bit `j` = 1 means generator `j` is taken with sign `−1`
    pub s: u32,
}

#[derive(Clone, Debug)]
pub struct Raw {
    pub n: usize,
    pub norm: i64,
    pub ranks: Vec<RankMax>,
    /// nodes evaluated, per depth (the number of `r`-subspaces visited)
    pub nodes: Vec<u64>,
}

struct Search<'a> {
    n: usize,
    e: &'a [i64],
    opts: &'a Opts,
    best: Vec<i64>,
    wit: Vec<Option<(Vec<u32>, u32)>>,
    nodes: Vec<u64>,
}

/// The shard of the depth-2 node reached by rows `g1` then `g2` (a fixed integer hash).
pub fn shard_of(g1: u32, g2: u32, k: usize) -> usize {
    let h = (g1 as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15) ^ (g2 as u64).wrapping_mul(0xC2B2_AE3D_27D4_EB4F);
    let h = (h ^ (h >> 29)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    ((h >> 32) as usize) % k
}

fn lowbit(x: u32) -> usize {
    x.trailing_zeros() as usize
}

impl<'a> Search<'a> {
    fn considered_max(&self, vals: &[i64]) -> (i64, usize) {
        if self.opts.fault == Fault::PlusSignOnly {
            return (vals[0], 0);
        }
        let mut best = (vals[0], 0usize);
        for (s, &x) in vals.iter().enumerate() {
            if x > best.0 {
                best = (x, s);
            }
        }
        best
    }

    /// `b = FWHT_m( y ↦ sgn(y) e(pv[y]⊕g) )` for the half added by generator `g`.
    fn new_half(&self, pv: &[u32], phi: &[i8], g: u32, out: &mut [i64]) {
        for y in 0..pv.len() {
            let sgn = phi[y] as i64 * pauli_mul_sign(pv[y], g, self.n);
            out[y] = sgn * self.e[(pv[y] ^ g) as usize];
        }
        fwht(&mut out[..pv.len()]);
    }

    fn children(&self, gens: &[u32]) -> Vec<u32> {
        let n = self.n;
        let p0 = gens.last().map_or(2 * n, |&g| lowbit(g));
        let pivmask: u32 = gens.iter().map(|&g| 1u32 << lowbit(g)).sum();
        let mut out = vec![];
        for p in 0..p0 {
            let cols: Vec<usize> = (p + 1..2 * n).filter(|&c| (pivmask >> c) & 1 == 0).collect();
            let nc = cols.len();
            let m = gens.len();
            let base = 1u32 << p;
            let mut mat = vec![0u32; m];
            let mut rhs = vec![0u32; m];
            for (k, &w) in gens.iter().enumerate() {
                rhs[k] = symp(base, w, n);
                for (c, &col) in cols.iter().enumerate() {
                    if symp(1u32 << col, w, n) == 1 {
                        mat[k] |= 1 << c;
                    }
                }
            }
            let mut lead: Vec<usize> = vec![];
            let mut is_lead = 0u32;
            let mut np = 0usize;
            for c in 0..nc {
                if np >= m {
                    break;
                }
                let sel = (np..m).find(|&k| (mat[k] >> c) & 1 == 1);
                let Some(sel) = sel else { continue };
                mat.swap(np, sel);
                rhs.swap(np, sel);
                for k in 0..m {
                    if k != np && (mat[k] >> c) & 1 == 1 {
                        mat[k] ^= mat[np];
                        rhs[k] ^= rhs[np];
                    }
                }
                lead.push(c);
                is_lead |= 1 << c;
                np += 1;
            }
            if (np..m).any(|k| rhs[k] == 1) {
                continue;
            }
            let mut part = base;
            for k in 0..np {
                if rhs[k] == 1 {
                    part |= 1 << cols[lead[k]];
                }
            }
            let mut nulls = vec![];
            for c in 0..nc {
                if (is_lead >> c) & 1 == 1 {
                    continue;
                }
                let mut nv = 1u32 << cols[c];
                for k in 0..np {
                    if (mat[k] >> c) & 1 == 1 {
                        nv |= 1 << cols[lead[k]];
                    }
                }
                nulls.push(nv);
            }
            for mask in 0u32..(1 << nulls.len()) {
                let mut v = part;
                for (b, &nv) in nulls.iter().enumerate() {
                    if (mask >> b) & 1 == 1 {
                        v ^= nv;
                    }
                }
                out.push(v);
            }
        }
        if let Fault::Truncate(l) = self.opts.fault {
            out.truncate(l);
        }
        out
    }

    fn prunable(&self, c: usize, u: i64) -> bool {
        if !self.opts.prune {
            return false;
        }
        if c >= self.n {
            return true;
        }
        (c + 1..=self.n).all(|r| (u as i128) << (r - c) <= self.best[r] as i128)
    }

    fn record(&mut self, c: usize, gens: &[u32], g: u32, vals: &[i64]) {
        self.nodes[c] += 1;
        if self.opts.fault == Fault::SkipRank(c) {
            return;
        }
        let (u, s) = self.considered_max(vals);
        if u > self.best[c] {
            self.best[c] = u;
            let mut gg = gens.to_vec();
            gg.push(g);
            self.wit[c] = Some((gg, s as u32));
        }
    }

    fn dfs(&mut self, gens: &mut Vec<u32>, pv: &[u32], phi: &[i8], aval: &[i64], root_shard: Option<(usize, usize)>) {
        let m = gens.len();
        let half = pv.len();
        let mut kids = self.children(gens);
        if let (Some((i, k)), 1) = (root_shard, m) {
            let g1 = gens[0];
            kids.retain(|&g| shard_of(g1, g, k) == i);
        }
        // evaluate every child once: record its rank, keep (u, g) for the descent order
        let mut b = vec![0i64; half];
        let mut vals = vec![0i64; half * 2];
        let mut order: Vec<(i64, u32)> = Vec::with_capacity(kids.len());
        for &g in &kids {
            self.new_half(pv, phi, g, &mut b);
            for s in 0..half {
                vals[s] = aval[s] + b[s];
                vals[s + half] = aval[s] - b[s];
            }
            self.record(m + 1, gens, g, &vals);
            let (u, _) = self.considered_max(&vals);
            order.push((u, g));
        }
        if m + 1 >= self.n {
            return;
        }
        order.sort_unstable_by(|a, b| b.0.cmp(&a.0).then(a.1.cmp(&b.1)));
        for (u, g) in order {
            if self.prunable(m + 1, u) {
                continue;
            }
            // rebuild the child's arrays
            let mut npv = Vec::with_capacity(half * 2);
            let mut nphi = Vec::with_capacity(half * 2);
            npv.extend_from_slice(pv);
            nphi.extend_from_slice(phi);
            for y in 0..half {
                nphi.push(phi[y] * pauli_mul_sign(pv[y], g, self.n) as i8);
                npv.push(pv[y] ^ g);
            }
            self.new_half(pv, phi, g, &mut b);
            let mut nval = vec![0i64; half * 2];
            for s in 0..half {
                nval[s] = aval[s] + b[s];
                nval[s + half] = aval[s] - b[s];
            }
            gens.push(g);
            self.dfs(gens, &npv, &nphi, &nval, root_shard);
            gens.pop();
        }
    }
}

/// The per-rank maxima `A_r` (with witnesses) of a real integer vector.
pub fn max_overlaps(n: usize, v: &[i64], opts: &Opts) -> Raw {
    let e = pauli_table(n, v);
    let norm: i64 = v.iter().map(|x| x * x).sum();
    let mut best = vec![0i64; n + 1];
    if let Some(sd) = &opts.seed {
        assert_eq!(sd.len(), n + 1);
        best = sd.clone();
    }
    best[0] = best[0].max(norm);
    let mut s = Search { n, e: &e, opts, best, wit: vec![None; n + 1], nodes: vec![0; n + 1] };
    s.nodes[0] = 1;
    let mut gens = vec![];
    s.dfs(&mut gens, &[0u32], &[1i8], &[norm], opts.shard);
    let ranks = (0..=n)
        .map(|r| {
            let (g, sg) = s.wit[r].clone().unwrap_or((vec![], 0));
            RankMax { r, a: s.best[r], gens: g, s: sg }
        })
        .collect();
    Raw { n, norm, ranks, nodes: s.nodes }
}

#[derive(Clone, Debug)]
pub struct Alignment {
    pub n: usize,
    pub norm: i64,
    /// `F = p/q`, lowest terms
    pub p: u128,
    pub q: u128,
    pub ranks: Vec<RankMax>,
    /// `ρ_r²` as a reduced fraction, per rank 0..=n
    pub margin2: Vec<(u128, u128)>,
    /// ranks `r` whose inequality fails (`ρ_r² > 1`)
    pub violated: Vec<usize>,
    pub aligned: bool,
    pub nodes: Vec<u64>,
}

fn gcd(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn red(a: u128, b: u128) -> (u128, u128) {
    if a == 0 {
        return (0, 1);
    }
    let g = gcd(a, b);
    (a / g, b / g)
}

/// Decide alignment from per-rank maxima (exact integers throughout).
pub fn verdict(raw: &Raw) -> Alignment {
    let n = raw.n;
    let norm = raw.norm as u128;
    let (p, q) = red(raw.ranks[n].a as u128, (1u128 << n) * norm);
    let mut margin2 = vec![];
    let mut violated = vec![];
    for r in 0..=n {
        let a = raw.ranks[r].a as u128;
        let lhs = (a * q).checked_mul(a * q).expect("margin envelope");
        let rhs = ((1u128 << (n + r)) * (norm * p)).checked_mul(norm * p).expect("margin envelope");
        if lhs > rhs {
            violated.push(r);
        }
        margin2.push(red(lhs, rhs));
    }
    Alignment {
        n,
        norm: raw.norm,
        p,
        q,
        ranks: raw.ranks.clone(),
        margin2,
        aligned: violated.is_empty(),
        violated,
        nodes: raw.nodes.clone(),
    }
}

/// Which inequality is applied (the plants mutate it; `Frozen` is the prereg's).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Bound {
    /// `⟨Π⟩ ≤ 2^{k/2} F`
    Frozen,
    /// `⟨Π⟩ ≤ F` (the rank factor removed: the C++ SA-NEG)
    NoRankFactor,
    /// the frozen bound with `ρ_r² ≤ a/b` required instead of `ρ_r² ≤ 1`, for `r < n` (a moved margin)
    Scaled(u128, u128),
}

/// Decide with a chosen (possibly mutated) bound. `Frozen` is [`verdict`].
pub fn verdict_with(raw: &Raw, bound: Bound) -> Alignment {
    let mut a = verdict(raw);
    let n = raw.n;
    let norm = raw.norm as u128;
    let (p, q) = (a.p, a.q);
    match bound {
        Bound::Frozen => return a,
        Bound::NoRankFactor => {
            a.violated.clear();
            for r in 0..=n {
                let x = raw.ranks[r].a as u128;
                let lhs = (x * q).checked_mul(x * q).expect("envelope");
                let rhs = ((1u128 << (2 * r)) * (norm * p)).checked_mul(norm * p).expect("envelope");
                if lhs > rhs {
                    a.violated.push(r);
                }
                a.margin2[r] = red(lhs, rhs);
            }
        }
        Bound::Scaled(sa, sb) => {
            a.violated = (0..n).filter(|&r| a.margin2[r].0 * sb > sa * a.margin2[r].1).collect();
        }
    }
    a.aligned = a.violated.is_empty();
    a
}

pub fn check_vector(n: usize, v: &[i64], opts: &Opts) -> Alignment {
    verdict(&max_overlaps(n, v, opts))
}

pub fn check_phase(n: usize, tt: &[u8], opts: &Opts) -> Alignment {
    check_vector(n, &phase_vector(tt), opts)
}

// ------------------------------------------------------------------ independent evaluation

/// `⟨v|(∏_j (I + σ_j P_j))|v⟩ = 2^r N ⟨Π_{G,s}⟩`, by APPLYING each Hermitian Pauli to the explicit
/// vector in `ℤ[i]` (`stabfid::apply_pauli`), sharing no code with the table or the transform.
/// Returns `(re, im)`; `im` is zero for a genuine isotropic `G`.
pub fn explicit_a(n: usize, v: &[i64], gens: &[u32], s: u32) -> (i128, i128) {
    let mut w: Vec<Gi> = v.iter().map(|&x| Gi::new(x as i128, 0)).collect();
    let mask = (1u32 << n) - 1;
    for (j, &g) in gens.iter().enumerate() {
        let (x, z) = (g & mask, g >> n);
        let eps = Gi::unit(((x & z).count_ones() & 3) as u8);
        let pw = apply_pauli(&w, x, z, eps);
        let sg: i128 = if (s >> j) & 1 == 1 { -1 } else { 1 };
        w = w.iter().zip(pw.iter()).map(|(a, b)| a.add(b.scale(sg))).collect();
    }
    let (mut re, mut im) = (0i128, 0i128);
    for (x, g) in w.iter().enumerate() {
        re += g.re * v[x] as i128;
        im += g.im * v[x] as i128;
    }
    (re, im)
}

/// Do the given generators commute pairwise and are they independent?
pub fn is_isotropic_independent(n: usize, gens: &[u32]) -> bool {
    for i in 0..gens.len() {
        for j in i + 1..gens.len() {
            if symp(gens[i], gens[j], n) == 1 {
                return false;
            }
        }
    }
    let mut rows: Vec<u32> = vec![];
    for &g in gens {
        let mut x = g;
        for &r in &rows {
            if x ^ r < x {
                x ^= r;
            }
        }
        if x == 0 {
            return false;
        }
        rows.push(x);
        rows.sort_unstable_by(|a, b| b.cmp(a));
    }
    true
}

/// Exact stabilizer fidelity of a real integer vector by the module's own exhaustive enumeration of
/// every stabilizer state (`stabfid::brute_fidelity`), for small `n` (`|v_x| ≤ 127`).
pub fn brute_fidelity_vector(n: usize, v: &[i64]) -> (u128, u128) {
    let signs: Vec<i8> = v.iter().map(|&x| i8::try_from(x).expect("amplitude fits i8")).collect();
    let b = crate::stabfid::brute_fidelity(n, &signs, true, 0, n);
    let norm: u128 = v.iter().map(|x| (x * x) as u128).sum();
    // best = |Σ|² / 2^{n+k} reduced; F = |Σ|² / (2^k N) = best · 2^n / N
    red(b.best.0 * (1u128 << n), b.best.1 * norm)
}

// ------------------------------------------------------------------ orbits of cubic phase states

/// Monomials (bitmasks) of degree `lo..=hi` on `n` variables, ordered by (degree, value).
pub fn monomials(n: usize, lo: u32, hi: u32) -> Vec<u32> {
    let mut m: Vec<u32> = (1u32..1 << n).filter(|x| x.count_ones() >= lo && x.count_ones() <= hi).collect();
    m.sort_by_key(|&x| (x.count_ones(), x));
    m
}

/// Möbius transform: truth table to ANF coefficients (in place).
pub fn anf(a: &mut [u8]) {
    let n = a.len();
    let mut h = 1;
    while h < n {
        let mut i = 0;
        while i < n {
            for j in i..i + h {
                a[j + h] ^= a[j];
            }
            i += h << 1;
        }
        h <<= 1;
    }
}

/// One affine substitution `x ↦ T(x)` of `F_2^n`, as a table.
#[derive(Clone, Debug)]
pub struct Aff(pub Vec<u32>);

/// Generators of `AGL(n,2)`: transvections `x_i += x_j`, swaps, and the translation `x_0 += 1`.
pub fn agl_generators(n: usize, affine: bool) -> Vec<Aff> {
    let mut g = vec![];
    for i in 0..n {
        for j in 0..n {
            if i != j {
                g.push(Aff((0..1u32 << n).map(|x| x ^ (((x >> j) & 1) << i)).collect()));
            }
        }
    }
    for i in 0..n {
        for j in i + 1..n {
            g.push(Aff(
                (0..1u32 << n)
                    .map(|x| {
                        let (a, b) = ((x >> i) & 1, (x >> j) & 1);
                        (x & !(1 << i) & !(1 << j)) | (b << i) | (a << j)
                    })
                    .collect(),
            ));
        }
    }
    if affine {
        g.push(Aff((0..1u32 << n).map(|x| x ^ 1).collect()));
    }
    g
}

/// An orbit of `AGL(n,2)` on `RM(maxdeg,n)/RM(2,n)`.
#[derive(Clone, Debug)]
pub struct Orbit {
    /// packed class vector of the least element: bit `i` = coefficient of `basis[i]`
    pub rep: u64,
    pub size: u64,
    pub monos: Vec<u32>,
}

/// All orbits of `AGL(n,2)` (`GL` only when `affine` is false) on the classes of Boolean functions
/// of degree `3..=maxdeg` modulo degree `≤ 2`. Orbits are ordered by their least packed vector
/// (bit order: monomials of degree 3, then 4, …, each by value), and the representative is that
/// least vector, so the list is canonical. Requires `|basis| ≤ 26`.
pub fn cubic_orbits(n: usize, maxdeg: u32, affine: bool) -> Vec<Orbit> {
    let basis = monomials(n, 3, maxdeg);
    let d = basis.len();
    assert!(d <= 26);
    let gens = agl_generators(n, affine);
    // image of each basis monomial under each generator
    let imgs: Vec<Vec<u64>> = gens
        .iter()
        .map(|t| {
            basis
                .iter()
                .map(|&m| {
                    let mut tt: Vec<u8> = (0..1u32 << n).map(|x| (((t.0[x as usize]) & m) == m) as u8).collect();
                    anf(&mut tt);
                    let mut w = 0u64;
                    for (i, &b) in basis.iter().enumerate() {
                        if tt[b as usize] == 1 {
                            w |= 1 << i;
                        }
                    }
                    w
                })
                .collect()
        })
        .collect();
    let apply = |im: &[u64], v: u64| -> u64 {
        let mut o = 0u64;
        let mut x = v;
        while x != 0 {
            let b = x.trailing_zeros() as usize;
            o ^= im[b];
            x &= x - 1;
        }
        o
    };
    let mut seen = vec![0u64; ((1usize << d) + 63) / 64];
    let mut out = vec![];
    let mut stack: Vec<u64> = vec![];
    for v0 in 0..(1u64 << d) {
        if (seen[(v0 >> 6) as usize] >> (v0 & 63)) & 1 == 1 {
            continue;
        }
        seen[(v0 >> 6) as usize] |= 1 << (v0 & 63);
        stack.push(v0);
        let mut size = 0u64;
        while let Some(v) = stack.pop() {
            size += 1;
            for im in &imgs {
                let w = apply(im, v);
                if (seen[(w >> 6) as usize] >> (w & 63)) & 1 == 0 {
                    seen[(w >> 6) as usize] |= 1 << (w & 63);
                    stack.push(w);
                }
            }
        }
        let monos = (0..d).filter(|&i| (v0 >> i) & 1 == 1).map(|i| basis[i]).collect();
        out.push(Orbit { rep: v0, size, monos });
    }
    out
}

// ------------------------------------------------------------------ Burnside count of orbits on trivectors

fn poly_mul(a: u64, b: u64) -> u64 {
    let mut r = 0u64;
    let mut b = b;
    let mut s = 0;
    while b != 0 {
        if b & 1 == 1 {
            r ^= a << s;
        }
        b >>= 1;
        s += 1;
    }
    r
}

fn poly_deg(a: u64) -> usize {
    63 - a.leading_zeros() as usize
}

fn poly_rem(mut a: u64, b: u64) -> u64 {
    let db = poly_deg(b);
    while a != 0 && poly_deg(a) >= db {
        a ^= b << (poly_deg(a) - db);
    }
    a
}

/// Irreducible polynomials over `F_2` of degree `1..=n`, excluding `x`.
pub fn irreducibles(n: usize) -> Vec<u64> {
    let mut out = vec![];
    for p in 3u64..(1 << (n + 1)) {
        if p & 1 == 0 {
            continue;
        }
        let d = poly_deg(p);
        if d == 0 {
            continue;
        }
        let mut irr = true;
        for q in 2u64..(1 << (d / 2 + 1)) {
            if poly_deg(q) >= 1 && poly_deg(q) <= d / 2 && poly_rem(p, q) == 0 {
                irr = false;
                break;
            }
        }
        if irr {
            out.push(p);
        }
    }
    out
}

fn partitions(t: usize, maxpart: usize, cur: &mut Vec<usize>, out: &mut Vec<Vec<usize>>) {
    if t == 0 {
        out.push(cur.clone());
        return;
    }
    for p in (1..=maxpart.min(t)).rev() {
        cur.push(p);
        partitions(t - p, p, cur, out);
        cur.pop();
    }
}

fn companion(p: u64) -> Vec<Vec<u8>> {
    let d = poly_deg(p);
    let mut m = vec![vec![0u8; d]; d];
    for i in 1..d {
        m[i][i - 1] = 1;
    }
    for i in 0..d {
        m[i][d - 1] = ((p >> i) & 1) as u8;
    }
    m
}

fn triples(n: usize) -> Vec<(usize, usize, usize)> {
    let mut t = vec![];
    for a in 0..n {
        for b in a + 1..n {
            for c in b + 1..n {
                t.push((a, b, c));
            }
        }
    }
    t
}

fn det3(m: &[Vec<u8>], r: (usize, usize, usize), c: (usize, usize, usize)) -> u8 {
    let rows = [r.0, r.1, r.2];
    let cols = [c.0, c.1, c.2];
    let a = |i: usize, j: usize| m[rows[i]][cols[j]] & 1;
    // permanent = determinant mod 2
    (a(0, 0) & ((a(1, 1) & a(2, 2)) ^ (a(1, 2) & a(2, 1))))
        ^ (a(0, 1) & ((a(1, 0) & a(2, 2)) ^ (a(1, 2) & a(2, 0))))
        ^ (a(0, 2) & ((a(1, 0) & a(2, 1)) ^ (a(1, 1) & a(2, 0))))
}

/// `dim ker(Λ³g − I)` over `F_2`.
fn fixed_dim_wedge3(g: &[Vec<u8>], n: usize) -> usize {
    let tr = triples(n);
    let k = tr.len();
    let mut rows: Vec<u64> = vec![];
    for (ci, &c) in tr.iter().enumerate() {
        let mut row = 0u64;
        for (ri, &r) in tr.iter().enumerate() {
            let mut b = det3(g, r, c);
            if ri == ci {
                b ^= 1;
            }
            if b == 1 {
                row |= 1 << ri;
            }
        }
        rows.push(row);
    }
    let mut rank = 0;
    for bit in 0..k {
        let sel = (rank..k).find(|&i| (rows[i] >> bit) & 1 == 1);
        if let Some(s) = sel {
            rows.swap(rank, s);
            for i in 0..k {
                if i != rank && (rows[i] >> bit) & 1 == 1 {
                    rows[i] ^= rows[rank];
                }
            }
            rank += 1;
        }
    }
    k - rank
}

/// `(class count, orbit count, class-equation check)` for `GL(n,2)` on `∧³F_2^n`, by Burnside over
/// the conjugacy classes (rational canonical form: a partition per irreducible polynomial).
/// `orbits = Σ_classes 2^{dim fix}/|C(g)|`, returned exactly as a reduced fraction (it is an integer).
pub fn burnside_wedge3(n: usize) -> (u64, u128, bool) {
    let irr = irreducibles(n);
    let mut gl: u128 = 1;
    for i in 0..n {
        gl *= (1u128 << n) - (1u128 << i);
    }
    let mut classes = 0u64;
    let mut total_fix_weighted: u128 = 0;
    let mut class_eq: u128 = 0;
    // choose a partition for each irreducible, total degree n
    fn rec(
        idx: usize,
        rem: usize,
        irr: &[u64],
        chosen: &mut Vec<(u64, Vec<usize>)>,
        n: usize,
        gl: u128,
        classes: &mut u64,
        acc: &mut u128,
        ceq: &mut u128,
    ) {
        if rem == 0 {
            *classes += 1;
            // matrix
            let mut blocks: Vec<Vec<Vec<u8>>> = vec![];
            let mut cent: u128 = 1;
            for (p, lam) in chosen.iter() {
                let d = poly_deg(*p);
                let q = 1u128 << d;
                for &part in lam {
                    let mut pk = 1u64;
                    for _ in 0..part {
                        pk = poly_mul(pk, *p);
                    }
                    blocks.push(companion(pk));
                }
                // centralizer factor
                let conj: Vec<usize> = (1..=lam[0]).map(|i| lam.iter().filter(|&&x| x >= i).count()).collect();
                let mut e: i64 = conj.iter().map(|&c| (c * c) as i64).sum();
                let mut prod: u128 = 1;
                for size in 1..=lam[0] {
                    let m = lam.iter().filter(|&&x| x == size).count();
                    e -= (m * (m + 1) / 2) as i64;
                    for j in 1..=m {
                        prod *= q.pow(j as u32) - 1;
                    }
                }
                cent *= q.pow(e as u32) * prod;
            }
            let mut g = vec![vec![0u8; n]; n];
            let mut off = 0;
            for b in &blocks {
                for i in 0..b.len() {
                    for j in 0..b.len() {
                        g[off + i][off + j] = b[i][j];
                    }
                }
                off += b.len();
            }
            let fd = fixed_dim_wedge3(&g, n);
            assert_eq!(gl % cent, 0);
            let csize = gl / cent;
            *acc += csize << fd;
            *ceq += csize;
            return;
        }
        if idx == irr.len() {
            return;
        }
        let d = poly_deg(irr[idx]);
        for t in 0..=rem / d {
            if t == 0 {
                rec(idx + 1, rem, irr, chosen, n, gl, classes, acc, ceq);
            } else {
                let mut ps = vec![];
                partitions(t, t, &mut vec![], &mut ps);
                for lam in ps {
                    chosen.push((irr[idx], lam));
                    rec(idx + 1, rem - d * t, irr, chosen, n, gl, classes, acc, ceq);
                    chosen.pop();
                }
            }
        }
    }
    rec(0, n, &irr, &mut vec![], n, gl, &mut classes, &mut total_fix_weighted, &mut class_eq);
    assert_eq!(total_fix_weighted % gl, 0, "Burnside sum must be divisible by |G|");
    (classes, total_fix_weighted / gl, class_eq == gl)
}

// ------------------------------------------------------------------ n = 7 trivector invariants

/// The 35 (for `n = 7`) squarefree cubic monomials, bit `i` of a packed trivector = `triples(n)[i]`.
pub fn trivector_monos(n: usize) -> Vec<u32> {
    triples(n).into_iter().map(|(a, b, c)| (1u32 << a) | (1 << b) | (1 << c)).collect()
}

/// Orbit invariant of a trivector under `GL(n,2)`: the histogram of the ranks of the alternating
/// forms `B_a = T(a,·,·)`, together with the number of pairs `(a,b)` with `T(a,b,·) = 0` and the
/// dimension of the span of `{B_a}`. All three are `GL`-invariant.
pub fn trivector_invariant(n: usize, t: u64) -> Vec<u32> {
    let tr = triples(n);
    // t_{ijk} symmetric table
    let mut tt = vec![vec![vec![0u8; n]; n]; n];
    for (i, &(a, b, c)) in tr.iter().enumerate() {
        if (t >> i) & 1 == 1 {
            for &(x, y, z) in &[(a, b, c), (a, c, b), (b, a, c), (b, c, a), (c, a, b), (c, b, a)] {
                tt[x][y][z] = 1;
            }
        }
    }
    let rank_of = |rows: &mut Vec<u32>| -> usize {
        let mut rank = 0;
        let len = rows.len();
        for bit in 0..n {
            if let Some(s) = (rank..len).find(|&i| (rows[i] >> bit) & 1 == 1) {
                rows.swap(rank, s);
                for i in 0..len {
                    if i != rank && (rows[i] >> bit) & 1 == 1 {
                        rows[i] ^= rows[rank];
                    }
                }
                rank += 1;
            }
        }
        rank
    };
    let mut hist = vec![0u32; n / 2 + 1];
    let mut zero_pairs = 0u32;
    let mut forms: Vec<u64> = vec![];
    for a in 1u32..(1 << n) {
        let mut rows: Vec<u32> = (0..n)
            .map(|j| {
                let mut r = 0u32;
                for k in 0..n {
                    let mut s = 0u8;
                    for i in 0..n {
                        if (a >> i) & 1 == 1 {
                            s ^= tt[i][j][k];
                        }
                    }
                    r |= (s as u32) << k;
                }
                r
            })
            .collect();
        let flat: u64 = rows.iter().enumerate().fold(0u64, |acc, (j, &r)| acc | ((r as u64) << (j * n)));
        forms.push(flat);
        // pairs (a,b): row b of B_a is T(a,b,.)
        for b in 1u32..(1 << n) {
            if b == a {
                continue;
            }
            let mut row = 0u32;
            for j in 0..n {
                if (b >> j) & 1 == 1 {
                    row ^= rows[j];
                }
            }
            if row == 0 {
                zero_pairs += 1;
            }
        }
        let rk = rank_of(&mut rows);
        hist[rk / 2] += 1;
    }
    // span dimension of the forms (as 49-bit vectors for n = 7)
    let mut basis: Vec<u64> = vec![];
    for f in forms {
        let mut x = f;
        for &b in &basis {
            if x ^ b < x {
                x ^= b;
            }
        }
        if x != 0 {
            basis.push(x);
            basis.sort_unstable_by(|a, b| b.cmp(a));
        }
    }
    let mut out = hist;
    out.push(zero_pairs);
    out.push(basis.len() as u32);
    out
}

// ------------------------------------------------------------------ STABFID-6B: complex Z[i] targets
//
// STABFID-6B (`conformance/rank/STABFID6B_PREREG.md` G1) needs the same exact alignment test for
// complex targets. The search above uses the target only through the table `e(P) = <v|P|v>`, an
// integer for every Hermitian Pauli whether or not `v` is real, so the same `Search` and
// `verdict` apply unchanged; only the table is new. Appended, nothing above is touched.

/// A Gaussian-integer amplitude `(re, im)`.
pub type Zi = (i64, i64);

/// `e[(z<<n)|x] = <v|P(x,z)|v>` for `v` in `Z[i]^{2^n}`, `P = i^{|x&z|} X^x Z^z`, with
/// `X^x Z^z |u> = (-1)^{z.u} |u ^ x>`. Every entry is an exact integer (panics if an imaginary
/// part survives: `P` is Hermitian).
pub fn pauli_table_complex(n: usize, v: &[Zi]) -> Vec<i64> {
    let dim = 1usize << n;
    assert_eq!(v.len(), dim);
    let mut table = vec![0i64; 1usize << (2 * n)];
    for z in 0..dim {
        for x in 0..dim {
            let ph = ((x & z).count_ones() & 3) as u8;
            let (mut sre, mut sim) = (0i128, 0i128);
            for u in 0..dim {
                let (r, i) = (v[u].0 as i128, v[u].1 as i128);
                let (r, i) = if (z & u).count_ones() & 1 == 1 { (-r, -i) } else { (r, i) };
                let (pr, pi) = match ph {
                    0 => (r, i),
                    1 => (-i, r),
                    2 => (-r, -i),
                    _ => (i, -r),
                };
                let w = u ^ x;
                let (qr, qi) = (v[w].0 as i128, -(v[w].1 as i128));
                sre += qr * pr - qi * pi;
                sim += qr * pi + qi * pr;
            }
            assert_eq!(sim, 0, "expectation of a Hermitian Pauli must be real");
            table[(z << n) | x] = i64::try_from(sre).expect("Pauli expectation fits i64");
        }
    }
    table
}

/// The per-rank maxima `A_r` of a `Z[i]` vector (as [`max_overlaps`] for real ones).
pub fn max_overlaps_complex(n: usize, v: &[Zi], opts: &Opts) -> Raw {
    let e = pauli_table_complex(n, v);
    let norm: i64 = v.iter().map(|&(r, i)| r * r + i * i).sum();
    let mut best = vec![0i64; n + 1];
    if let Some(sd) = &opts.seed {
        assert_eq!(sd.len(), n + 1);
        best = sd.clone();
    }
    best[0] = best[0].max(norm);
    let mut s = Search { n, e: &e, opts, best, wit: vec![None; n + 1], nodes: vec![0; n + 1] };
    s.nodes[0] = 1;
    let mut gens = vec![];
    s.dfs(&mut gens, &[0u32], &[1i8], &[norm], opts.shard);
    let ranks = (0..=n)
        .map(|r| {
            let (g, sg) = s.wit[r].clone().unwrap_or((vec![], 0));
            RankMax { r, a: s.best[r], gens: g, s: sg }
        })
        .collect();
    Raw { n, norm, ranks, nodes: s.nodes }
}

/// The exact alignment verdict of a `Z[i]` vector.
pub fn check_complex(n: usize, v: &[Zi], opts: &Opts) -> Alignment {
    verdict(&max_overlaps_complex(n, v, opts))
}

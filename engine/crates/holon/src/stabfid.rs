//! STABFID-45's verifier of record: exact stabilizer fidelity, witness certification, and the
//! independent checks of the `.cu` instruments (`conformance/rank/STABFID45_PREREG.md`,
//! `STABFID45_AMENDMENT_2.md`). Std only; every verdict is an exact integer or reduced fraction.
//!
//! The stabilizer fidelity of `ψ` is `max_s |⟨s|ψ⟩|²` over stabilizer states `s`. Here:
//!
//! * [`target`] builds the hypergraph / CCZ-type states from their definition (sign
//!   `(−1)^{# triples of ones}`), not from any program's table;
//! * [`stab_vector`] expands a witness (flat, `Q`, `b`, `c`) into an explicit `ℤ[i]` vector;
//! * [`certify`] decides that a vector IS a stabilizer state by deriving `n` Pauli operators
//!   `ε X^a Z^u` from it and APPLYING each to the vector (exact equality), checking they are
//!   independent and commute, and cross-checking the canonical flat-and-phase form
//!   ([`Stab::recognize_gi`]);
//! * [`overlap`] is the exact squared overlap as a reduced fraction;
//! * [`brute_fidelity`] enumerates every stabilizer state (flat × `c` × `Q` × `b`) for small `n`.
//!
//! Nothing here shares code with the CUDA programs.

#![allow(clippy::needless_range_loop)]

use crate::stabrank::{Gi, Stab};

// ------------------------------------------------------------------ small helpers

fn par(x: u32) -> u32 {
    x.count_ones() & 1
}

fn gcd(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// `num/den` in lowest terms (`0/1` for zero).
pub fn reduce(num: u128, den: u128) -> (u128, u128) {
    if num == 0 {
        return (0, 1);
    }
    let g = gcd(num, den);
    (num / g, den / g)
}

/// `a/b > c/d` exactly.
pub fn frac_gt(a: (u128, u128), c: (u128, u128)) -> bool {
    a.0 * c.1 > c.0 * a.1
}

// ------------------------------------------------------------------ targets

/// All triples within `[lo, hi)`.
pub fn triples_of(lo: usize, hi: usize) -> Vec<(usize, usize, usize)> {
    let mut t = vec![];
    for a in lo..hi {
        for b in a + 1..hi {
            for c in b + 1..hi {
                t.push((a, b, c));
            }
        }
    }
    t
}

/// `ψ(x) = (−1)^{# triples inside x}` (literal count), as signs.
pub fn hypergraph_signs(n: usize, triples: &[(usize, usize, usize)]) -> Vec<i8> {
    (0..1usize << n)
        .map(|x| {
            let cnt = triples.iter().filter(|&&(a, b, c)| (x >> a) & 1 == 1 && (x >> b) & 1 == 1 && (x >> c) & 1 == 1).count();
            if cnt & 1 == 1 {
                -1
            } else {
                1
            }
        })
        .collect()
}

/// The campaign's named targets: `(n, signs)`.
pub fn target(name: &str) -> Option<(usize, Vec<i8>)> {
    let (n, tr): (usize, Vec<(usize, usize, usize)>) = match name {
        "ccz" => (3, vec![(0, 1, 2)]),
        "k4" => (4, triples_of(0, 4)),
        "k5" => (5, triples_of(0, 5)),
        "ccz2" => (6, vec![(0, 1, 2), (3, 4, 5)]),
        "ccz_k4" => (7, [vec![(0, 1, 2)], triples_of(3, 7)].concat()),
        "k4x2" => (8, [triples_of(0, 4), triples_of(4, 8)].concat()),
        "ccz3" => (9, vec![(0, 1, 2), (3, 4, 5), (6, 7, 8)]),
        "k5x2" => (10, [triples_of(0, 5), triples_of(5, 10)].concat()),
        _ => return None,
    };
    Some((n, hypergraph_signs(n, &tr)))
}

// ------------------------------------------------------------------ witnesses

/// A stabilizer state on a flat: amplitude `i^{c·y} (−1)^{Q(y)+b·y}` at `x0 ⊕ Σ y_j basis[j]`.
#[derive(Clone, Debug, Default)]
pub struct Witness {
    pub name: String,
    pub target: String,
    pub n: usize,
    pub x0: u32,
    pub basis: Vec<u32>,
    /// pairs `(a, b)`, `a < b`, of flat coordinates with `Q_ab = 1`
    pub q_pairs: Vec<(u32, u32)>,
    pub b: u32,
    pub c: u32,
    pub claimed: Option<(u128, u128)>,
    /// a half-split hint: only `Q_lo` is known (`q_pairs` empty, `qlo_pairs` set), `tot` the program's `m0 + m1`
    pub qlo_pairs: Option<Vec<(u32, u32)>>,
    pub tot: Option<u64>,
}

/// The explicit amplitude vector of a witness.
pub fn stab_vector(w: &Witness) -> Vec<Gi> {
    let k = w.basis.len();
    let mut v = vec![Gi::ZERO; 1 << w.n];
    for y in 0..(1u32 << k) {
        let mut x = w.x0;
        for j in 0..k {
            if (y >> j) & 1 == 1 {
                x ^= w.basis[j];
            }
        }
        let mut s = par(w.b & y);
        for &(a, b) in &w.q_pairs {
            s ^= (y >> a) & (y >> b) & 1;
        }
        let e = ((w.c & y).count_ones() + 2 * s) & 3;
        v[x as usize] = Gi::unit(e as u8);
    }
    v
}

fn fwht(a: &mut [i64]) {
    let mut h = 1;
    while h < a.len() {
        let mut i = 0;
        while i < a.len() {
            for j in i..i + h {
                let (u, v) = (a[j], a[j + h]);
                a[j] = u + v;
                a[j + h] = u - v;
            }
            i += 2 * h;
        }
        h <<= 1;
    }
}

/// The flat's points `x0 ⊕ Σ y_j basis[j]`, indexed by `y`.
pub fn flat_points(x0: u32, basis: &[u32]) -> Vec<u32> {
    let mut p = vec![x0; 1 << basis.len()];
    for y in 1..p.len() {
        let j = y.trailing_zeros() as usize;
        p[y] = p[y & (y - 1)] ^ basis[j];
    }
    p
}

/// Complete a half-split hint (flat + `Q_lo` over the first `K−1` coordinates) to a full witness
/// by FWHT of the two halves; `tot = max|H0| + max|H1|`.
pub fn complete_halfsplit(signs: &[i8], n: usize, x0: u32, basis: &[u32], qlo: &[(u32, u32)]) -> Witness {
    let kk = basis.len();
    let m = 1usize << (kk - 1);
    let xs = flat_points(x0, basis);
    let mut f0 = vec![0i64; m];
    let mut f1 = vec![0i64; m];
    for ylo in 0..m {
        let mut s = 0u32;
        for &(a, b) in qlo {
            s ^= ((ylo >> a) & (ylo >> b) & 1) as u32;
        }
        let sg = if s == 1 { -1 } else { 1 };
        f0[ylo] = signs[xs[ylo] as usize] as i64 * sg;
        f1[ylo] = signs[xs[ylo | m] as usize] as i64 * sg;
    }
    fwht(&mut f0);
    fwht(&mut f1);
    let argmax = |h: &[i64]| h.iter().enumerate().fold((0usize, 0i64), |acc, (i, &v)| if v.abs() > acc.1.abs() { (i, v) } else { acc });
    let (b0, h0) = argmax(&f0);
    let (b1, h1) = argmax(&f1);
    let btop = if (h0 > 0) == (h1 > 0) { 0 } else { 1 };
    let q = (b0 ^ b1) as u32;
    let mut qp: Vec<(u32, u32)> = qlo.to_vec();
    for a in 0..(kk as u32 - 1) {
        if (q >> a) & 1 == 1 {
            qp.push((a, kk as u32 - 1));
        }
    }
    Witness {
        n,
        x0,
        basis: basis.to_vec(),
        q_pairs: qp,
        b: b0 as u32 | (btop << (kk - 1)),
        tot: Some((h0.abs() + h1.abs()) as u64),
        ..Default::default()
    }
}

// ------------------------------------------------------------------ certification

/// echelon XOR basis (descending leading bit)
fn xor_basis(vs: impl IntoIterator<Item = u32>) -> Vec<u32> {
    let mut b: Vec<u32> = vec![];
    for mut v in vs {
        for &x in &b {
            v = v.min(v ^ x);
        }
        if v != 0 {
            b.push(v);
            b.sort_by(|p, q| q.cmp(p));
        }
    }
    b
}

/// `u` with `u·w_i = t_i` (the `w_i` independent).
fn solve_dot(ws: &[u32], ts: &[u32], n: usize) -> u32 {
    let mut rows: Vec<(u32, u32)> = ws.iter().cloned().zip(ts.iter().cloned()).collect();
    let mut piv = vec![];
    let mut r = 0;
    for col in 0..n {
        let Some(p) = (r..rows.len()).find(|&i| (rows[i].0 >> col) & 1 == 1) else { continue };
        rows.swap(r, p);
        for i in 0..rows.len() {
            if i != r && (rows[i].0 >> col) & 1 == 1 {
                let (a, t) = rows[r];
                rows[i].0 ^= a;
                rows[i].1 ^= t;
            }
        }
        piv.push(col);
        r += 1;
    }
    assert_eq!(r, rows.len(), "dependent directions");
    let mut u = 0;
    for (i, &col) in piv.iter().enumerate() {
        if rows[i].1 & 1 == 1 {
            u |= 1 << col;
        }
    }
    u
}

/// basis of `{c : c·w = 0 ∀ w}`
fn nullspace(ws: &[u32], n: usize) -> Vec<u32> {
    let mut rows: Vec<u32> = ws.to_vec();
    let mut piv = vec![];
    let mut r = 0;
    for col in 0..n {
        let Some(p) = (r..rows.len()).find(|&i| (rows[i] >> col) & 1 == 1) else { continue };
        rows.swap(r, p);
        for i in 0..rows.len() {
            if i != r && (rows[i] >> col) & 1 == 1 {
                let a = rows[r];
                rows[i] ^= a;
            }
        }
        piv.push(col);
        r += 1;
    }
    let mut out = vec![];
    for f in (0..n).filter(|c| !piv.contains(c)) {
        let mut c = 1u32 << f;
        for (i, &p) in piv.iter().enumerate() {
            if (rows[i] >> f) & 1 == 1 {
                c |= 1 << p;
            }
        }
        out.push(c);
    }
    out
}

/// `(ε X^a Z^u v)[x] = ε (−1)^{u·(x⊕a)} v[x⊕a]`
pub fn apply_pauli(v: &[Gi], a: u32, u: u32, eps: Gi) -> Vec<Gi> {
    (0..v.len() as u32)
        .map(|x| {
            let y = x ^ a;
            let t = if par(u & y) == 1 { v[y as usize].neg() } else { v[y as usize] };
            eps.mul(t)
        })
        .collect()
}

#[derive(Clone, Debug)]
pub struct Cert {
    pub k: usize,
    pub x0: u32,
    pub basis: Vec<u32>,
    /// `(a, u, ε exponent)`: the operator `i^e X^a Z^u` fixes the vector
    pub gens: Vec<(u32, u32, u8)>,
}

fn is_unit(g: Gi) -> Option<u8> {
    (0..4u8).find(|&e| g == Gi::unit(e))
}

/// Is `v` (unnormalised, entries `0` or units of `ℤ[i]`) a stabilizer state? `Err` carries the reason.
pub fn certify(v: &[Gi], n: usize) -> Result<Cert, String> {
    if v.len() != 1 << n {
        return Err("wrong length".into());
    }
    let supp: Vec<u32> = (0..v.len() as u32).filter(|&x| !v[x as usize].is_zero()).collect();
    if supp.is_empty() {
        return Err("zero vector".into());
    }
    for &x in &supp {
        if is_unit(v[x as usize]).is_none() {
            return Err(format!("amplitude at {x} is not a unit of Z[i]"));
        }
    }
    if !supp.len().is_power_of_two() {
        return Err("support size is not a power of two".into());
    }
    let k = supp.len().trailing_zeros() as usize;
    let x0 = supp[0];
    let b = xor_basis(supp.iter().map(|&x| x ^ x0));
    if b.len() != k {
        return Err("support is not an affine subspace".into());
    }
    let rho = |x: u32, w: u32| v[(x ^ w) as usize].mul(v[x as usize].conj());
    let mut gens = vec![];
    for &w in &b {
        let r0 = rho(x0, w);
        let mut bits = vec![];
        for &d in &b {
            let q = rho(x0 ^ d, w).mul(r0.conj());
            if q == Gi::ONE {
                bits.push(0);
            } else if q == Gi::new(-1, 0) {
                bits.push(1);
            } else {
                return Err("phase ratio along a shift is not +-1 (not a Pauli action)".into());
            }
        }
        let u = solve_dot(&b, &bits, n);
        let mut t = v[(x0 ^ w) as usize];
        if par(u & (x0 ^ w)) == 1 {
            t = t.neg();
        }
        let eps = v[x0 as usize].mul(t.conj());
        let Some(e) = is_unit(eps) else { return Err("no unit eps".into()) };
        if apply_pauli(v, w, u, eps) != v {
            return Err("X-type generator does not fix the vector (not a stabilizer state)".into());
        }
        gens.push((w, u, e));
    }
    for c in nullspace(&b, n) {
        let e = if par(c & x0) == 1 { 2u8 } else { 0 };
        if apply_pauli(v, 0, c, Gi::unit(e)) != v {
            return Err("Z-type generator does not fix the vector".into());
        }
        gens.push((0, c, e));
    }
    if gens.len() != n {
        return Err(format!("generator count {} != n", gens.len()));
    }
    // independence in F_2^{2n}: pack (a, u) into a u64
    let packed: Vec<u64> = gens.iter().map(|&(a, u, _)| a as u64 | ((u as u64) << n)).collect();
    let mut bs: Vec<u64> = vec![];
    for mut p in packed {
        for &x in &bs {
            p = p.min(p ^ x);
        }
        if p != 0 {
            bs.push(p);
            bs.sort_by(|a, b| b.cmp(a));
        }
    }
    if bs.len() != n {
        return Err("generators not independent".into());
    }
    for i in 0..n {
        for j in i + 1..n {
            if par(gens[i].0 & gens[j].1) ^ par(gens[j].0 & gens[i].1) == 1 {
                return Err(format!("generators {i},{j} anticommute"));
            }
        }
    }
    // the engine's own canonical flat-and-phase recognizer must agree
    if Stab::recognize_gi(n, v).is_none() {
        return Err("flat-and-phase recognizer refuses the vector".into());
    }
    Ok(Cert { k, x0, basis: b, gens })
}

/// Exact `|⟨v|ψ⟩|²` for the normalised `v` (support `2^k`, unit amplitudes) and `ψ = signs/2^{n/2}`.
pub fn overlap(v: &[Gi], signs: &[i8], n: usize) -> (u128, u128) {
    let (mut a, mut b, mut cnt) = (0i128, 0i128, 0u32);
    for (x, g) in v.iter().enumerate() {
        if !g.is_zero() {
            cnt += 1;
            a += g.re * signs[x] as i128;
            b -= g.im * signs[x] as i128;
        }
    }
    let k = cnt.trailing_zeros();
    reduce((a * a + b * b) as u128, 1u128 << (n as u32 + k))
}

#[derive(Clone, Debug)]
pub struct Report {
    pub k: usize,
    pub overlap: (u128, u128),
    pub claim_matches: Option<bool>,
    pub tot_matches: Option<bool>,
    pub vector: Vec<Gi>,
}

/// Certify one witness against its named target.
pub fn verify_witness(w: &Witness) -> Result<Report, String> {
    let (n, signs) = target(&w.target).ok_or("unknown target")?;
    let mut w = w.clone();
    w.n = n;
    if let Some(qlo) = w.qlo_pairs.clone() {
        let c = complete_halfsplit(&signs, n, w.x0, &w.basis, &qlo);
        w.q_pairs = c.q_pairs;
        w.b = c.b;
        w.tot = w.tot.or(c.tot);
        let _ = c.tot;
    }
    let v = stab_vector(&w);
    let cert = certify(&v, n)?;
    let ov = overlap(&v, &signs, n);
    let tot_matches = w.tot.map(|t| ov == reduce((t * t) as u128, 1u128 << (n + cert.k)));
    Ok(Report { k: cert.k, overlap: ov, claim_matches: w.claimed.map(|c| c == ov), tot_matches, vector: v })
}

// ------------------------------------------------------------------ exhaustive enumeration

#[derive(Clone, Debug)]
pub struct Brute {
    /// best `F` as a reduced fraction
    pub best: (u128, u128),
    /// number of stabilizer states enumerated
    pub count: u128,
    pub witness: Option<Witness>,
    /// per-sector `k`: reduced `F_k`
    pub per_k: Vec<(usize, (u128, u128))>,
}

/// Every flat of dimension `k` in `F_2^n` (RREF, pivot = lowest set bit) with every coset representative.
fn flats(n: usize, k: usize) -> Vec<(u32, Vec<u32>)> {
    let mut out = vec![];
    let mut piv: Vec<usize> = vec![];
    fn rec(n: usize, k: usize, start: usize, piv: &mut Vec<usize>, out: &mut Vec<(u32, Vec<u32>)>) {
        if piv.len() == k {
            let pm: u32 = piv.iter().map(|&p| 1u32 << p).sum();
            let free: Vec<Vec<usize>> = piv.iter().map(|&p| (p + 1..n).filter(|&c| (pm >> c) & 1 == 0).collect()).collect();
            let tf: usize = free.iter().map(|f| f.len()).sum();
            for mask in 0..(1u32 << tf) {
                let mut bi = 0;
                let rows: Vec<u32> = piv
                    .iter()
                    .enumerate()
                    .map(|(i, &p)| {
                        let mut row = 1u32 << p;
                        for &c in &free[i] {
                            if (mask >> bi) & 1 == 1 {
                                row |= 1 << c;
                            }
                            bi += 1;
                        }
                        row
                    })
                    .collect();
                for x0 in 0..(1u32 << n) {
                    if x0 & pm == 0 {
                        out.push((x0, rows.clone()));
                    }
                }
            }
            return;
        }
        for p in start..=n - (k - piv.len()) {
            piv.push(p);
            rec(n, k, p + 1, piv, out);
            piv.pop();
        }
    }
    rec(n, k, 0, &mut piv, &mut out);
    out
}

/// Exhaustive stabilizer fidelity for small `n`: all flats `k ∈ [kmin, kmax]`, all `Q`, all `b`, and (if
/// `with_c`) all `c`; amplitudes are exact integers (`i64` sums of at most `2^n` units).
pub fn brute_fidelity(n: usize, signs: &[i8], with_c: bool, kmin: usize, kmax: usize) -> Brute {
    let mut best = (0u128, 1u128);
    let mut count = 0u128;
    let mut witness = None;
    let mut per_k = vec![];
    for k in kmin..=kmax {
        let pairs: Vec<(u32, u32)> = (0..k as u32).flat_map(|a| (a + 1..k as u32).map(move |b| (a, b))).collect();
        let nq = 1u64 << pairs.len();
        // sign table of (-1)^{Q(y)} per Q
        let mut best_sq = 0i64;
        let mut best_w: Option<(u32, Vec<u32>, u32, u64, usize)> = None; // x0, rows, c, qi, b
        for (x0, rows) in flats(n, k) {
            let xs = flat_points(x0, &rows);
            let f: Vec<i64> = xs.iter().map(|&x| signs[x as usize] as i64).collect();
            let ncs = if with_c { 1u32 << k } else { 1 };
            for c in 0..ncs {
                for qi in 0..nq {
                    let mut re = vec![0i64; 1 << k];
                    let mut im = vec![0i64; 1 << k];
                    for y in 0..1u32 << k {
                        let mut s = 0u32;
                        for (pi, &(a, b)) in pairs.iter().enumerate() {
                            if (qi >> pi) & 1 == 1 {
                                s ^= (y >> a) & (y >> b) & 1;
                            }
                        }
                        let e = ((c & y).count_ones() + 2 * s) & 3;
                        let fy = f[y as usize];
                        match e {
                            0 => re[y as usize] = fy,
                            1 => im[y as usize] = fy,
                            2 => re[y as usize] = -fy,
                            _ => im[y as usize] = -fy,
                        }
                    }
                    fwht(&mut re);
                    fwht(&mut im);
                    count += 1u128 << k;
                    for bb in 0..1usize << k {
                        let sq = re[bb] * re[bb] + im[bb] * im[bb];
                        if sq > best_sq {
                            best_sq = sq;
                            best_w = Some((x0, rows.clone(), c, qi, bb));
                        }
                    }
                }
            }
        }
        let fk = reduce(best_sq as u128, 1u128 << (n + k));
        per_k.push((k, fk));
        if frac_gt(fk, best) {
            best = fk;
            if let Some((x0, rows, c, qi, bb)) = best_w {
                witness = Some(Witness {
                    n,
                    x0,
                    basis: rows,
                    q_pairs: pairs.iter().enumerate().filter(|(pi, _)| (qi >> pi) & 1 == 1).map(|(_, &p)| p).collect(),
                    b: bb as u32,
                    c,
                    ..Default::default()
                });
            }
        }
    }
    Brute { best, count, witness, per_k }
}

// ------------------------------------------------------------------ the counting identities

/// Gaussian binomial `[n,k]_2`.
pub fn gauss_binom(n: u32, k: u32) -> u128 {
    let (mut num, mut den) = (1u128, 1u128);
    for i in 0..k {
        num *= (1u128 << (n - i)) - 1;
        den *= (1u128 << (i + 1)) - 1;
    }
    num / den
}

/// `|S_n|` by the product formula and by the sector sum `Σ_k [n,k]_2 2^{n−k} 2^{k(k+3)/2}`, and `R_n` (`c = 0`).
pub fn count_identity(n: u32) -> (u128, u128, u128) {
    let mut s = 1u128 << n;
    for j in 1..=n {
        s *= (1u128 << j) + 1;
    }
    let s2: u128 = (0..=n).map(|k| gauss_binom(n, k) << (n - k) << (k * (k + 3) / 2)).sum();
    let r: u128 = (0..=n).map(|k| gauss_binom(n, k) << (n - k) << (k * (k + 1) / 2)).sum();
    (s, s2, r)
}

/// Orbits of labelled graphs on `nv` vertices under `S_nv`, bit order = a-major pair order.
/// Returns `(smallest labelled graph in the orbit, orbit size)`.
pub fn graph_orbits(nv: usize) -> Vec<(u32, u32)> {
    let pairs: Vec<(usize, usize)> = (0..nv).flat_map(|a| (a + 1..nv).map(move |b| (a, b))).collect();
    let idx = |a: usize, b: usize| pairs.iter().position(|&p| p == (a.min(b), a.max(b))).unwrap();
    let mut perms: Vec<Vec<usize>> = vec![];
    fn gen(cur: &mut Vec<usize>, used: &mut Vec<bool>, nv: usize, out: &mut Vec<Vec<usize>>) {
        if cur.len() == nv {
            out.push(cur.clone());
            return;
        }
        for i in 0..nv {
            if !used[i] {
                used[i] = true;
                cur.push(i);
                gen(cur, used, nv, out);
                cur.pop();
                used[i] = false;
            }
        }
    }
    gen(&mut vec![], &mut vec![false; nv], nv, &mut perms);
    let mut seen = vec![false; 1 << pairs.len()];
    let mut out = vec![];
    for g in 0..1u32 << pairs.len() {
        if seen[g as usize] {
            continue;
        }
        let mut orb = std::collections::BTreeSet::new();
        for p in &perms {
            let mut ng = 0u32;
            for (bi, &(a, b)) in pairs.iter().enumerate() {
                if (g >> bi) & 1 == 1 {
                    ng |= 1 << idx(p[a], p[b]);
                }
            }
            orb.insert(ng);
        }
        for &o in &orb {
            seen[o as usize] = true;
        }
        out.push((g, orb.len() as u32));
    }
    out
}

// ------------------------------------------------------------------ a minimal JSON reader (std only)

#[derive(Clone, Debug, PartialEq)]
pub enum J {
    Null,
    Bool(bool),
    Num(i128),
    Str(String),
    Arr(Vec<J>),
    Obj(Vec<(String, J)>),
}

impl J {
    pub fn get(&self, k: &str) -> Option<&J> {
        if let J::Obj(m) = self {
            m.iter().find(|(a, _)| a == k).map(|(_, v)| v)
        } else {
            None
        }
    }
    pub fn num(&self) -> Option<i128> {
        if let J::Num(n) = self {
            Some(*n)
        } else {
            None
        }
    }
    pub fn str(&self) -> Option<&str> {
        if let J::Str(s) = self {
            Some(s)
        } else {
            None
        }
    }
    pub fn arr(&self) -> Option<&Vec<J>> {
        if let J::Arr(a) = self {
            Some(a)
        } else {
            None
        }
    }
}

pub fn parse_json(s: &str) -> Result<J, String> {
    let b = s.as_bytes();
    let mut i = 0;
    let v = pj(b, &mut i)?;
    Ok(v)
}

fn ws(b: &[u8], i: &mut usize) {
    while *i < b.len() && (b[*i] as char).is_whitespace() {
        *i += 1;
    }
}

fn pj(b: &[u8], i: &mut usize) -> Result<J, String> {
    ws(b, i);
    match b.get(*i).copied() {
        Some(b'{') => {
            *i += 1;
            let mut m = vec![];
            loop {
                ws(b, i);
                if b.get(*i) == Some(&b'}') {
                    *i += 1;
                    return Ok(J::Obj(m));
                }
                let k = match pj(b, i)? {
                    J::Str(s) => s,
                    _ => return Err("key".into()),
                };
                ws(b, i);
                if b.get(*i) != Some(&b':') {
                    return Err("colon".into());
                }
                *i += 1;
                m.push((k, pj(b, i)?));
                ws(b, i);
                if b.get(*i) == Some(&b',') {
                    *i += 1;
                }
            }
        }
        Some(b'[') => {
            *i += 1;
            let mut a = vec![];
            loop {
                ws(b, i);
                if b.get(*i) == Some(&b']') {
                    *i += 1;
                    return Ok(J::Arr(a));
                }
                a.push(pj(b, i)?);
                ws(b, i);
                if b.get(*i) == Some(&b',') {
                    *i += 1;
                }
            }
        }
        Some(b'"') => {
            *i += 1;
            let st = *i;
            while *i < b.len() && b[*i] != b'"' {
                *i += 1;
            }
            let s = String::from_utf8_lossy(&b[st..*i]).to_string();
            *i += 1;
            Ok(J::Str(s))
        }
        Some(b't') => {
            *i += 4;
            Ok(J::Bool(true))
        }
        Some(b'f') => {
            *i += 5;
            Ok(J::Bool(false))
        }
        Some(b'n') => {
            *i += 4;
            Ok(J::Null)
        }
        Some(c) if c == b'-' || c.is_ascii_digit() => {
            let st = *i;
            *i += 1;
            while *i < b.len() && b[*i].is_ascii_digit() {
                *i += 1;
            }
            std::str::from_utf8(&b[st..*i]).unwrap().parse::<i128>().map(J::Num).map_err(|e| e.to_string())
        }
        _ => Err(format!("bad json at {}", *i)),
    }
}

fn pairs_of(j: &J) -> Vec<(u32, u32)> {
    j.arr().map(|a| a.iter().filter_map(|p| p.arr().map(|q| (q[0].num().unwrap() as u32, q[1].num().unwrap() as u32))).collect()).unwrap_or_default()
}

fn ints_of(j: &J) -> Vec<u32> {
    j.arr().map(|a| a.iter().map(|x| x.num().unwrap() as u32).collect()).unwrap_or_default()
}

/// Read a witness object in the format the `.cu` programs and `stabfid45_witnesses.jsonl` use.
pub fn witness_from_json(j: &J) -> Result<Witness, String> {
    let g = |k: &str| j.get(k).ok_or(format!("missing {k}"));
    let claimed = j.get("claimed").and_then(|c| c.arr()).map(|c| (c[0].num().unwrap() as u128, c[1].num().unwrap() as u128));
    Ok(Witness {
        name: g("name")?.str().unwrap_or("").to_string(),
        target: g("target")?.str().unwrap_or("").to_string(),
        n: g("n")?.num().unwrap_or(0) as usize,
        x0: g("x0")?.num().unwrap_or(0) as u32,
        basis: ints_of(g("basis")?),
        q_pairs: j.get("q_pairs").map(pairs_of).unwrap_or_default(),
        b: j.get("b").and_then(|x| x.num()).unwrap_or(0) as u32,
        c: j.get("c").and_then(|x| x.num()).unwrap_or(0) as u32,
        claimed,
        qlo_pairs: j.get("qlo_pairs").map(pairs_of),
        tot: j.get("tot").and_then(|x| x.num()).map(|t| t as u64),
    })
}

/// Per-task check of the half-split: `tot` must equal the maximum, over EVERY last column and EVERY shift, of the
/// full FWHT of the `K`-coordinate sign vector.
pub fn brute_task_tot(signs: &[i8], x0: u32, basis: &[u32], qlo: &[(u32, u32)]) -> u64 {
    let kk = basis.len();
    let m = 1usize << (kk - 1);
    let xs = flat_points(x0, basis);
    let mut base = vec![0i64; 1 << kk];
    for y in 0..1usize << kk {
        let mut s = 0u32;
        for &(a, b) in qlo {
            s ^= ((y >> a) & (y >> b) & 1) as u32;
        }
        base[y] = signs[xs[y] as usize] as i64 * if s == 1 { -1 } else { 1 };
    }
    let mut best = 0i64;
    for q in 0..m {
        let mut g = base.clone();
        for ylo in 0..m {
            if par((q & ylo) as u32) == 1 {
                g[ylo | m] = -g[ylo | m];
            }
        }
        fwht(&mut g);
        best = best.max(g.iter().map(|x| x.abs()).max().unwrap());
    }
    best as u64
}

// ------------------------------------------------------------------ tests

#[cfg(test)]
mod tests {
    use super::*;

    fn unit_vec(es: &[u8]) -> Vec<Gi> {
        es.iter().map(|&e| Gi::unit(e)).collect()
    }

    #[test]
    fn targets_from_definition() {
        let (n, s) = target("ccz").unwrap();
        assert_eq!(n, 3);
        assert_eq!(s.iter().filter(|&&x| x == -1).count(), 1);
        assert_eq!(s[7], -1);
        let (_, k5) = target("k5").unwrap();
        // ten triples; x = 0b111 has exactly one triple of ones, 0b1111 has four, 0b11111 has ten
        assert_eq!((k5[0b111], k5[0b1111], k5[0b11111]), (-1, 1, 1));
        let (_, k5x2) = target("k5x2").unwrap();
        assert_eq!(k5x2[0b111], -1);
        assert_eq!(k5x2[0b111 | (0b111 << 5)], 1);
    }

    #[test]
    fn certify_accepts_stabilizer_states_and_rejects_ccz() {
        assert!(certify(&[Gi::ONE, Gi::ZERO, Gi::ZERO, Gi::ZERO, Gi::ZERO, Gi::ZERO, Gi::ZERO, Gi::ZERO], 3).is_ok());
        let mut ghz = vec![Gi::ZERO; 8];
        ghz[0] = Gi::ONE;
        ghz[7] = Gi::ONE;
        let c = certify(&ghz, 3).unwrap();
        assert_eq!((c.k, c.gens.len()), (1, 3));
        let ccz = unit_vec(&[0, 0, 0, 0, 0, 0, 0, 2]);
        assert!(certify(&ccz, 3).is_err());
    }

    #[test]
    fn certify_rejects_mutations_of_a_stabilizer_vector() {
        let w = Witness { n: 4, basis: vec![1, 2, 4, 8], q_pairs: vec![(0, 1), (2, 3)], b: 5, ..Default::default() };
        let v = stab_vector(&w);
        assert!(certify(&v, 4).is_ok());
        let mut m = v.clone();
        m[3] = m[3].neg();
        assert!(certify(&m, 4).is_err());
        let mut m = v.clone();
        m[3] = m[3].mul(Gi::new(0, 1));
        assert!(certify(&m, 4).is_err());
        let mut m = v.clone();
        m[3] = m[3].scale(2);
        assert!(certify(&m, 4).is_err());
    }

    #[test]
    fn accept_set_equals_enumerated_family_at_n3() {
        // unit full-support vectors with v[0] = 1: exactly the 512 stabilizer states with x0 = 0, k = 3
        let mut acc = 0;
        for code in 0..4u32.pow(7) {
            let mut es = vec![0u8];
            let mut t = code;
            for _ in 0..7 {
                es.push((t & 3) as u8);
                t >>= 2;
            }
            if certify(&unit_vec(&es), 3).is_ok() {
                acc += 1;
            }
        }
        assert_eq!(acc, 512);
    }

    #[test]
    fn brute_force_n3_ccz_is_9_over_16_over_1080_states() {
        let (n, s) = target("ccz").unwrap();
        let b = brute_fidelity(n, &s, true, 0, n);
        assert_eq!(b.count, 1080);
        assert_eq!(b.best, (9, 16));
        let r = brute_fidelity(n, &s, false, 0, n);
        assert_eq!((r.count, r.best), (240, (9, 16)));
        let w = b.witness.unwrap();
        let v = stab_vector(&w);
        assert!(certify(&v, n).is_ok());
        assert_eq!(overlap(&v, &s, n), (9, 16));
    }

    #[test]
    fn brute_force_stabilizer_state_target_is_one() {
        let s = vec![1i8; 8];
        assert_eq!(brute_fidelity(3, &s, true, 0, 3).best, (1, 1));
    }

    #[test]
    fn count_identity_holds_to_n10() {
        for n in 1..=10 {
            let (a, b, _) = count_identity(n);
            assert_eq!(a, b, "n={n}");
        }
        assert_eq!(count_identity(9).0, 42_866_709_330_931_200);
        assert_eq!(count_identity(10).0, 87_876_754_128_408_960_000);
    }

    #[test]
    fn graph_orbit_tables() {
        let o5 = graph_orbits(5);
        let o4 = graph_orbits(4);
        assert_eq!((o5.len(), o5.iter().map(|x| x.1).sum::<u32>()), (34, 1024));
        assert_eq!((o4.len(), o4.iter().map(|x| x.1).sum::<u32>()), (11, 64));
    }

    #[test]
    fn json_reader_and_halfsplit_completion() {
        let j = parse_json(r#"{"name":"w","target":"ccz","n":3,"x0":0,"basis":[1,2,4],"qlo_pairs":[],"claimed":[9,16],"tot":null}"#).unwrap();
        let w = witness_from_json(&j).unwrap();
        let r = verify_witness(&w).unwrap();
        assert_eq!((r.k, r.overlap, r.claim_matches), (3, (9, 16), Some(true)));
        assert_eq!(r.tot_matches, Some(true));
    }

    #[test]
    fn brute_task_tot_matches_halfsplit_on_ccz2() {
        let (n, s) = target("ccz2").unwrap();
        let basis: Vec<u32> = (0..n as u32).map(|i| 1 << i).collect();
        let w = complete_halfsplit(&s, n, 0, &basis, &[(0, 1), (3, 4)]);
        assert_eq!(brute_task_tot(&s, 0, &basis, &[(0, 1), (3, 4)]), w.tot.unwrap());
    }

    /// n = 5 exhaustive: 2,423,520 states, F(K_5^(3)) = 1/2, and the full-support sector alone is 25/64.
    #[test]
    #[ignore = "2.4M states; run in release: cargo test --release -p holon stabfid -- --ignored"]
    fn brute_force_n5_k5_is_one_half_and_sector_25_over_64() {
        let (n, s) = target("k5").unwrap();
        let b = brute_fidelity(n, &s, true, 0, n);
        assert_eq!(b.count, 2_423_520);
        assert_eq!(b.best, (1, 2));
        assert_eq!(b.per_k.iter().find(|x| x.0 == 5).unwrap().1, (25, 64));
        let v = stab_vector(&b.witness.unwrap());
        assert!(certify(&v, n).is_ok());
        let r = brute_fidelity(n, &s, false, 0, n);
        assert_eq!((r.count, r.best), (146_880, (1, 2)));
    }

    #[test]
    #[ignore = "315M states; run in release"]
    fn brute_force_n6_ccz2_is_81_over_256() {
        let (n, s) = target("ccz2").unwrap();
        let b = brute_fidelity(n, &s, true, 0, n);
        assert_eq!((b.count, b.best), (315_057_600, (81, 256)));
    }
}

// ================================================================== STABFID-6B extension ====
//
// `conformance/rank/STABFID6B_PREREG.md` G2, G3: the exact `Z[i]`-vector certifier, the two
// independent enumerations of the `n`-qubit stabilizer states, and the canonicalisation modulo
// global phase. Integer arithmetic only; nothing here is floating point.

pub use crate::stabalign::Zi;


/// The stabilizer states of `n` qubits as canonical phase vectors: state `s` has amplitude
/// `2^{-k_s/2} i^{ph[s*dim + x]}` at `x` where `ph != 4`, and `0` where `ph == 4`; the first
/// present amplitude has exponent `0` (canonical modulo global phase, by the unit of `Z[i]`
/// that makes it `+1`).
#[derive(Clone, Debug)]
pub struct StabTable {
    pub n: usize,
    pub k: Vec<u8>,
    pub ph: Vec<u8>,
}

impl StabTable {
    pub fn dim(&self) -> usize {
        1usize << self.n
    }
    pub fn len(&self) -> usize {
        self.k.len()
    }
    pub fn is_empty(&self) -> bool {
        self.k.is_empty()
    }
    pub fn row(&self, s: usize) -> &[u8] {
        let d = self.dim();
        &self.ph[s * d..(s + 1) * d]
    }
    pub fn from_rows(n: usize, rows: Vec<Vec<u8>>) -> StabTable {
        let dim = 1usize << n;
        let mut k = Vec::with_capacity(rows.len());
        let mut ph = Vec::with_capacity(rows.len() * dim);
        for r in rows {
            assert_eq!(r.len(), dim);
            let cnt = r.iter().filter(|&&e| e != 4).count();
            assert!(cnt.is_power_of_two(), "support of a stabilizer state is a power of two");
            k.push(cnt.trailing_zeros() as u8);
            ph.extend_from_slice(&r);
        }
        StabTable { n, k, ph }
    }
    pub fn sorted_keys(&self) -> Vec<Vec<u8>> {
        let mut v: Vec<Vec<u8>> = (0..self.len()).map(|s| self.row(s).to_vec()).collect();
        v.sort();
        v
    }
    /// The sub-table of the states with `keep[s]`.
    pub fn filter(&self, keep: &[bool]) -> StabTable {
        assert_eq!(keep.len(), self.len());
        let dim = self.dim();
        let mut k = vec![];
        let mut ph = vec![];
        for s in 0..self.len() {
            if keep[s] {
                k.push(self.k[s]);
                ph.extend_from_slice(&self.ph[s * dim..(s + 1) * dim]);
            }
        }
        StabTable { n: self.n, k, ph }
    }
}

/// Multiply a phase vector by the unit that makes its first present amplitude `+1`.
pub fn canonical_phases(ph: &[u8]) -> Vec<u8> {
    let e0 = ph.iter().copied().find(|&e| e != 4).expect("a state has a nonzero amplitude");
    ph.iter().map(|&e| if e == 4 { 4 } else { (e + 4 - e0) & 3 }).collect()
}

/// Enumeration A of G2: the engine's own enumeration (flat `x` `(l, Q)`), `stabrank::enumerate_all`.
pub fn enumerate_a(n: usize) -> StabTable {
    let rows: Vec<Vec<u8>> = crate::stabrank::enumerate_all(n).iter().map(|s| canonical_phases(&s.phases())).collect();
    StabTable::from_rows(n, rows)
}

/// Apply `ε P_v` to a `Z[i]` vector: `P_v = i^{|a&u|} X^a Z^u`, `X^a Z^u |x> = (-1)^{u·x} |x ⊕ a>`.
fn apply_pauli_signed(vec: &[Gi], n: usize, v: u32, eps: i32) -> Vec<Gi> {
    let m = (1u32 << n) - 1;
    let (a, u) = (v & m, v >> n);
    let ph = ((a & u).count_ones() & 3) as u8;
    let mut out = vec![Gi::ZERO; vec.len()];
    for x in 0..vec.len() as u32 {
        let mut g = vec[x as usize];
        if g.is_zero() {
            continue;
        }
        if (u & x).count_ones() & 1 == 1 {
            g = g.neg();
        }
        g = g.mul_unit(ph);
        if eps < 0 {
            g = g.neg();
        }
        out[(x ^ a) as usize] = g;
    }
    out
}

/// Enumeration B of G2, independent of A: every Lagrangian subspace of `F_2^{2n}` (isotropic of
/// dimension `n`) times every sign choice `ε ∈ {±1}^n` on its basis; the state is
/// `∏_j (1 + ε_j P_{g_j}) |x>` for the first computational `x` it does not annihilate, divided
/// by its first nonzero entry (an exact unit of `Z[i]`).
pub fn enumerate_b(n: usize) -> StabTable {
    let mut rows: Vec<Vec<u8>> = vec![];
    let dim = 1usize << n;
    for basis in isotropic_subspaces(n, n) {
        for eps in 0..(1u32 << n) {
            let mut found = None;
            for x in 0..dim {
                let mut v = vec![Gi::ZERO; dim];
                v[x] = Gi::ONE;
                for (j, &g) in basis.iter().enumerate() {
                    let e = if (eps >> j) & 1 == 1 { -1 } else { 1 };
                    let pv = apply_pauli_signed(&v, n, g, e);
                    v = v.iter().zip(&pv).map(|(a, b)| a.add(*b)).collect();
                }
                if v.iter().any(|g| !g.is_zero()) {
                    found = Some(v);
                    break;
                }
            }
            let v = found.expect("a rank-one stabilizer projector does not annihilate every basis vector");
            let first = *v.iter().find(|g| !g.is_zero()).unwrap();
            let row: Vec<u8> = v
                .iter()
                .map(|&g| {
                    if g.is_zero() {
                        return 4u8;
                    }
                    let r = g.div_exact(first).expect("entries of a stabilizer state differ by units of Z[i]");
                    match (r.re, r.im) {
                        (1, 0) => 0,
                        (0, 1) => 1,
                        (-1, 0) => 2,
                        (0, -1) => 3,
                        other => panic!("not a unit: {other:?}"),
                    }
                })
                .collect();
            rows.push(row);
        }
    }
    StabTable::from_rows(n, rows)
}

/// The two tables hold the same set of canonical states (equal as multisets of canonical rows).
pub fn tables_equal_mod_phase(a: &StabTable, b: &StabTable) -> bool {
    a.n == b.n && a.len() == b.len() && a.sorted_keys() == b.sorted_keys()
}

/// `Σ |v_x|²`.
pub fn zi_norm(v: &[Zi]) -> i128 {
    v.iter().map(|&(r, i)| (r as i128) * (r as i128) + (i as i128) * (i as i128)).sum()
}

/// `z_s = Σ_x conj(u_x) v_x` for state `s` of the table, `u_x = i^{ph}` (exact).
pub fn overlap_z(v: &[Zi], t: &StabTable, s: usize) -> (i64, i64) {
    let row = t.row(s);
    let (mut zr, mut zi) = (0i64, 0i64);
    for (x, &e) in row.iter().enumerate() {
        let (r, i) = v[x];
        match e {
            0 => {
                zr += r;
                zi += i;
            }
            1 => {
                // conj(i) = -i : (r + i i)(-i) = i - r i ... = (i, -r)
                zr += i;
                zi -= r;
            }
            2 => {
                zr -= r;
                zi -= i;
            }
            3 => {
                zr -= i;
                zi += r;
            }
            _ => {}
        }
    }
    (zr, zi)
}

#[inline]
fn zsq(z: (i64, i64)) -> u128 {
    ((z.0 as i128) * (z.0 as i128) + (z.1 as i128) * (z.1 as i128)) as u128
}

/// `(F, argmax)`: `F = max_s |z_s|² / (2^{k_s} V)` as a reduced fraction. Exact.
pub fn max_fidelity(v: &[Zi], t: &StabTable) -> ((u128, u128), usize) {
    let norm = zi_norm(v) as u128;
    let mut best: (u128, u128) = (0, 1); // |z|^2 / 2^k
    let mut arg = 0usize;
    for s in 0..t.len() {
        let num = zsq(overlap_z(v, t, s));
        let den = 1u128 << t.k[s];
        if num * best.1 > best.0 * den {
            best = (num, den);
            arg = s;
        }
    }
    (reduce(best.0, best.1 * norm), arg)
}

/// Every state has `p_s < tn/td`, exactly: `td |z_s|² < tn 2^{k_s} V` for all `s`.
pub fn certified_below(v: &[Zi], t: &StabTable, tn: u128, td: u128) -> bool {
    let norm = zi_norm(v) as u128;
    (0..t.len()).all(|s| td * zsq(overlap_z(v, t, s)) < tn * (1u128 << t.k[s]) * norm)
}

/// G3: certified below `1/4`.
pub fn certified_below_quarter(v: &[Zi], t: &StabTable) -> bool {
    certified_below(v, t, 1, 4)
}

/// The keep-mask of the planted reduction (G7): `false` for the states with `p_s >= tn/td`.
pub fn keep_mask_below(v: &[Zi], t: &StabTable, tn: u128, td: u128) -> Vec<bool> {
    let norm = zi_norm(v) as u128;
    (0..t.len()).map(|s| td * zsq(overlap_z(v, t, s)) < tn * (1u128 << t.k[s]) * norm).collect()
}

// ---- enumeration B's own isotropic-subspace generator (independent of stabalign.rs and stabrank.rs)

fn sp_form(n: usize, v1: u32, v2: u32) -> u32 {
    let m = (1u32 << n) - 1;
    (((v1 & m) & (v2 >> n)).count_ones() + ((v1 >> n) & (v2 & m)).count_ones()) & 1
}

/// Reduced row echelon form over `F_2` (pivot = highest set bit), rows sorted descending.
pub fn rref_hi(basis: &[u32]) -> Vec<u32> {
    let mut rows: Vec<u32> = vec![];
    for &b in basis {
        let mut v = b;
        for &r in &rows {
            if v & (1 << (31 - r.leading_zeros())) != 0 {
                v ^= r;
            }
        }
        if v == 0 {
            continue;
        }
        let p = 31 - v.leading_zeros();
        for r in rows.iter_mut() {
            if *r & (1 << p) != 0 {
                *r ^= v;
            }
        }
        rows.push(v);
    }
    rows.sort_by(|a, b| b.cmp(a));
    rows
}

/// Every isotropic subspace of dimension `r` of the symplectic space `F_2^{2n}` (vector `a | u << n`),
/// each as its canonical RREF basis, sorted.
pub fn isotropic_subspaces(n: usize, r: usize) -> Vec<Vec<u32>> {
    let top = 1u32 << (2 * n);
    let mut cur: Vec<Vec<u32>> = vec![vec![]];
    for _ in 0..r {
        let mut seen: std::collections::HashSet<Vec<u32>> = Default::default();
        let mut next: Vec<Vec<u32>> = vec![];
        for b in &cur {
            let mut span = vec![0u32];
            for &g in b {
                let l = span.len();
                for i in 0..l {
                    span.push(span[i] ^ g);
                }
            }
            let inspan: std::collections::HashSet<u32> = span.into_iter().collect();
            for v in 1..top {
                if inspan.contains(&v) || b.iter().any(|&g| sp_form(n, g, v) == 1) {
                    continue;
                }
                let mut nb = b.clone();
                nb.push(v);
                let key = rref_hi(&nb);
                if seen.insert(key.clone()) {
                    next.push(key);
                }
            }
        }
        next.sort();
        cur = next;
    }
    cur
}

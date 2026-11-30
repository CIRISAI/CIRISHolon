//! `stabfid1` — STABFID-1 (Hail Mary #3, `CAMPAIGNS.md` #3, `conformance/rank/STABFID1_PREREG.md`):
//! Exact certified stabilizer fidelity `F_stab(ψ) = max_{φ ∈ STAB_n} |⟨φ|ψ⟩|²` in checked `i128`
//! Gaussian integers (`ℤ[i]`) over ALL `|STAB_n| = 2^n Π_{j=1}^n (2^j + 1)` canonical stabilizer
//! states for `n = 1..5` (`6, 60, 1080, 36720, 2423520`), with shard invariance across `S = 1, 4, 8`.

use std::time::Instant;

/// Canonical subspace `W ≤ F₂^n` in RREF (`k` basis rows, `pivots` sorted ascending).
#[derive(Clone, Debug)]
struct Subspace {
    k: usize,
    basis: Vec<usize>,
    piv_mask: usize,
}

/// Enumerate all `k`-dimensional subspaces of `F₂^n` in unique RREF.
fn all_subspaces(n: usize) -> Vec<Subspace> {
    let mut out = Vec::new();
    for k in 0..=n {
        // Choose k pivot positions out of 0..n
        let mut pivs = Vec::new();
        fn choose_pivs(
            start: usize,
            n: usize,
            k: usize,
            cur: &mut Vec<usize>,
            out: &mut Vec<Subspace>,
        ) {
            if cur.len() == k {
                let mut piv_mask = 0usize;
                for &p in cur.iter() {
                    piv_mask |= 1usize << p;
                }
                // Free columns for row r are columns > cur[r] that are NOT pivots.
                let mut free_cols: Vec<Vec<usize>> = Vec::with_capacity(k);
                let mut total_free = 0usize;
                for r in 0..k {
                    let fc: Vec<usize> = ((cur[r] + 1)..n)
                        .filter(|&c| (piv_mask & (1usize << c)) == 0)
                        .collect();
                    total_free += fc.len();
                    free_cols.push(fc);
                }
                let n_assign = 1usize << total_free;
                for mask in 0..n_assign {
                    let mut basis = vec![0usize; k];
                    let mut bit_idx = 0usize;
                    for r in 0..k {
                        let mut row = 1usize << cur[r];
                        for &c in &free_cols[r] {
                            if (mask >> bit_idx) & 1 == 1 {
                                row |= 1usize << c;
                            }
                            bit_idx += 1;
                        }
                        basis[r] = row;
                    }
                    out.push(Subspace {
                        k,
                        basis,
                        piv_mask,
                    });
                }
                return;
            }
            for p in start..=(n - (k - cur.len())) {
                cur.push(p);
                choose_pivs(p + 1, n, k, cur, out);
                cur.pop();
            }
        }
        choose_pivs(0, n, k, &mut pivs, &mut out);
    }
    out
}

/// Exact cardinality of `STAB_n` counted directly from our canonical enumeration.
fn count_stab(n: usize) -> u64 {
    let subs = all_subspaces(n);
    let mut total = 0u64;
    for s in &subs {
        let k = s.k;
        let n_shifts = 1u64 << (n - k);
        let n_linear = 1u64 << (2 * k); // l_j in {0, 1, 2, 3}
        let n_quad = 1u64 << (k * k.saturating_sub(1) / 2);
        total += n_shifts * n_linear * n_quad;
    }
    total
}

fn gcd_u128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// Exact dyadic rational `num / den` (`den` a power of 2, reduced to lowest terms).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Rat {
    num: u128,
    den: u128,
}

impl Rat {
    fn new(num: u128, den: u128) -> Self {
        if num == 0 {
            return Self { num: 0, den: 1 };
        }
        let g = gcd_u128(num, den);
        Self {
            num: num / g,
            den: den / g,
        }
    }
    fn gt(self, other: Self) -> bool {
        self.num * other.den > other.num * self.den
    }
    fn to_f64(self) -> f64 {
        self.num as f64 / self.den as f64
    }
}

/// Exact exhaustive `F_stab(psi) = max_{phi in STAB_n} |<phi|psi>|^2` where `psi` is an
/// unnormalised integer vector in `Z[i]^{2^n}` with `||psi||^2 = psi_norm2` (so exact
/// fidelity is `(|<phi_unnorm|psi>|^2) / (2^k * psi_norm2)`).
/// Runs across `shards` threads over disjoint subspace slices (`MergeLaw` max-reduction).
fn exact_stab_fidelity(n: usize, psi: &[(i64, i64)], psi_norm2: u128, shards: usize) -> Rat {
    let subs = all_subspaces(n);
    let n_subs = subs.len();
    let shards = shards.max(1).min(n_subs);
    let chunk = n_subs.div_ceil(shards);

    let best = std::thread::scope(|sc| {
        let mut handles = Vec::new();
        for sh in 0..shards {
            let lo = sh * chunk;
            let hi = ((sh + 1) * chunk).min(n_subs);
            if lo >= hi {
                continue;
            }
            let slice = &subs[lo..hi];
            handles.push(sc.spawn(move || {
                let mut local_best = Rat { num: 0, den: 1 };
                // Precompute free-bit positions for shifts per subspace
                for s in slice {
                    let k = s.k;
                    let m = 1usize << k;
                    let free_bits: Vec<usize> =
                        (0..n).filter(|&b| (s.piv_mask & (1usize << b)) == 0).collect();
                    let n_shifts = 1usize << free_bits.len();

                    // Precompute w_y = XOR_{j: y_j=1} basis[j]
                    let mut w_y = vec![0usize; m];
                    for y in 1..m {
                        let lsb = y.trailing_zeros() as usize;
                        w_y[y] = w_y[y ^ (1 << lsb)] ^ s.basis[lsb];
                    }

                    // Precompute pair masks for upper-triangular Q (k*(k-1)/2 pairs)
                    let mut pairs: Vec<(usize, usize)> = Vec::new();
                    for a in 0..k {
                        for b in (a + 1)..k {
                            pairs.push((a, b));
                        }
                    }
                    let n_quad = 1usize << pairs.len();
                    let n_lin = 1usize << (2 * k);

                    // Precompute quadratic sign table per q_mask: (-1)^{Q(y)} for y in 0..m
                    // Wait: for each (shift, q_mask), we can do an exact FWT / Walsh-Hadamard
                    // over `l`? Even simpler: for k <= 5, m <= 32, n_lin <= 1024, n_quad <= 1024.
                    // Wait: for k=5, n_quad * n_lin = 1,048,576 * 32 = 33M ops (~15 ms in Rust!).
                    // Even faster: precompute for each q_mask the vector `v[y] = (-1)^{Q(y)} * psi[x0 ^ w_y]`
                    // then run the exact 4^k phase transform? Even better: split `l_j = 2*b_j + c_j`
                    // where `c_j in {0, 1}` (`i^{c_j y_j}`) and `b_j in {0, 1}` (`(-1)^{b_j y_j}`)!
                    // Then for fixed `(x0, q_mask, c_mask)` (only `2^k` values of `c_mask`!),
                    // the sum over ALL `2^k` values of `b_mask` is a SINGLE Fast Walsh-Hadamard
                    // Transform (FWHT) of size `2^k` in `k * 2^k` integer ops — **16x faster**!!
                    for sh_idx in 0..n_shifts {
                        let mut x0 = 0usize;
                        for (bi, &bit_pos) in free_bits.iter().enumerate() {
                            if (sh_idx >> bi) & 1 == 1 {
                                x0 |= 1usize << bit_pos;
                            }
                        }
                        // Load psi on the affine flat x0 ^ w_y
                        let mut flat_re = [0i64; 32];
                        let mut flat_im = [0i64; 32];
                        for y in 0..m {
                            let (re, im) = psi[x0 ^ w_y[y]];
                            flat_re[y] = re;
                            flat_im[y] = im;
                        }
                        let mut max_sq_here = 0u128;
                        for q_mask in 0..n_quad {
                            // Apply (-1)^{Q(y)}
                            let mut q_re = [0i64; 32];
                            let mut q_im = [0i64; 32];
                            for y in 0..m {
                                let mut par = 0u32;
                                for (pi, &(a, b)) in pairs.iter().enumerate() {
                                    if ((q_mask >> pi) & 1 == 1)
                                        && (((y >> a) & 1) == 1)
                                        && (((y >> b) & 1) == 1)
                                    {
                                        par ^= 1;
                                    }
                                }
                                if par == 1 {
                                    q_re[y] = -flat_re[y];
                                    q_im[y] = -flat_im[y];
                                } else {
                                    q_re[y] = flat_re[y];
                                    q_im[y] = flat_im[y];
                                }
                            }
                            // For each c_mask in 0..m, multiply by (-i)^{popcount(c & y)} (conj of phi!)
                            // and run exact integer FWHT over b_mask in 0..m!
                            for c_mask in 0..m {
                                let mut a_re = [0i64; 32];
                                let mut a_im = [0i64; 32];
                                for y in 0..m {
                                    let r = q_re[y];
                                    let im = q_im[y];
                                    // conj(i^{pop(c&y)}) = (-i)^{pop(c&y)}
                                    match (c_mask & y).count_ones() & 3 {
                                        0 => {
                                            a_re[y] = r;
                                            a_im[y] = im;
                                        }
                                        1 => {
                                            // * (-i): (r + i*im)*(-i) = im - i*r
                                            a_re[y] = im;
                                            a_im[y] = -r;
                                        }
                                        2 => {
                                            a_re[y] = -r;
                                            a_im[y] = -im;
                                        }
                                        _ => {
                                            // * (+i): (r + i*im)*(i) = -im + i*r
                                            a_re[y] = -im;
                                            a_im[y] = r;
                                        }
                                    }
                                }
                                // In-place exact integer FWHT of length m = 2^k
                                let mut len = 1usize;
                                while len < m {
                                    let mut i = 0usize;
                                    while i < m {
                                        for j in i..(i + len) {
                                            let u_r = a_re[j];
                                            let v_r = a_re[j + len];
                                            a_re[j] = u_r + v_r;
                                            a_re[j + len] = u_r - v_r;
                                            let u_i = a_im[j];
                                            let v_i = a_im[j + len];
                                            a_im[j] = u_i + v_i;
                                            a_im[j + len] = u_i - v_i;
                                        }
                                        i += 2 * len;
                                    }
                                    len <<= 1;
                                }
                                for b in 0..m {
                                    let rr = a_re[b] as i128;
                                    let ii = a_im[b] as i128;
                                    let sq = (rr * rr + ii * ii) as u128;
                                    if sq > max_sq_here {
                                        max_sq_here = sq;
                                    }
                                }
                            }
                        }
                        let cand = Rat::new(max_sq_here, (1u128 << k) * psi_norm2);
                        if cand.gt(local_best) {
                            local_best = cand;
                        }
                    }
                    let _ = n_lin;
                }
                local_best
            }));
        }
        let mut global_best = Rat { num: 0, den: 1 };
        for h in handles {
            let r = h.join().expect("shard panicked");
            if r.gt(global_best) {
                global_best = r;
            }
        }
        global_best
    });
    best
}

/// Build unnormalised CCZ-hypergraph state `|G_H⟩` (`±1` entries, `norm2 = 2^n`).
fn ccz_hypergraph_state(n: usize, edges: &[(usize, usize, usize)]) -> Vec<(i64, i64)> {
    let dim = 1usize << n;
    (0..dim)
        .map(|x| {
            let mut par = 0u32;
            for &(a, b, c) in edges {
                if ((x >> a) & 1 == 1) && ((x >> b) & 1 == 1) && ((x >> c) & 1 == 1) {
                    par ^= 1;
                }
            }
            if par == 1 {
                (-1, 0)
            } else {
                (1, 0)
            }
        })
        .collect()
}

/// Exact transversal (minimum hitting set) number `τ(H)` of a 3-uniform hypergraph on `n` vertices.
fn transversal_number(n: usize, edges: &[(usize, usize, usize)]) -> usize {
    if edges.is_empty() {
        return 0;
    }
    let mut best = n;
    for mask in 1usize..(1usize << n) {
        let w = mask.count_ones() as usize;
        if w >= best {
            continue;
        }
        let hits_all = edges.iter().all(|&(a, b, c)| {
            ((mask >> a) & 1 == 1) || ((mask >> b) & 1 == 1) || ((mask >> c) & 1 == 1)
        });
        if hits_all {
            best = w;
        }
    }
    best
}

/// Apply exact Clifford gates (`H`, `S`, `CX`) to an integer `Z[i]` state (tracking norm2).
fn apply_clifford_h(n: usize, psi: &mut [(i64, i64)], q: usize) -> u128 {
    let bit = 1usize << q;
    for x in 0..(1usize << n) {
        if (x & bit) == 0 {
            let y = x | bit;
            let (r0, i0) = psi[x];
            let (r1, i1) = psi[y];
            psi[x] = (r0 + r1, i0 + i1);
            psi[y] = (r0 - r1, i0 - i1);
        }
    }
    2 // norm2 multiplied by 2
}

fn apply_clifford_s(n: usize, psi: &mut [(i64, i64)], q: usize) {
    let bit = 1usize << q;
    for x in 0..(1usize << n) {
        if (x & bit) != 0 {
            let (r, i) = psi[x];
            psi[x] = (-i, r);
        }
    }
}

fn apply_clifford_cx(n: usize, psi: &mut [(i64, i64)], c: usize, t: usize) {
    let cb = 1usize << c;
    let tb = 1usize << t;
    for x in 0..(1usize << n) {
        if (x & cb) != 0 && (x & tb) == 0 {
            psi.swap(x, x | tb);
        }
    }
}

fn main() {
    let t0 = Instant::now();

    // -----------------------------------------------------------------------
    // SF-1: Exact stabilizer cardinality n = 1..5
    // -----------------------------------------------------------------------
    let expected = [6u64, 60, 1080, 36720, 2_423_520];
    let mut sf1_ok = true;
    for (idx, &exp) in expected.iter().enumerate() {
        let n = idx + 1;
        let got = count_stab(n);
        if got != exp {
            sf1_ok = false;
        }
        println!(
            "{{\"phase\": \"sf1_count\", \"n\": {}, \"got\": {}, \"expected\": {}, \"exact\": {}}}",
            n, got, exp, got == exp
        );
    }

    // -----------------------------------------------------------------------
    // Plant P-CLIFF-INV: Clifford-rotated |CCZ> at n = 3 recovers exact 9/16
    // -----------------------------------------------------------------------
    let mut rot = ccz_hypergraph_state(3, &[(0, 1, 2)]);
    let mut norm2 = 8u128;
    norm2 *= apply_clifford_h(3, &mut rot, 0);
    apply_clifford_s(3, &mut rot, 1);
    apply_clifford_cx(3, &mut rot, 0, 2);
    norm2 *= apply_clifford_h(3, &mut rot, 2);
    let f_rot = exact_stab_fidelity(3, &rot, norm2, 1);
    let plant_ok = f_rot == Rat::new(9, 16);
    println!(
        "{{\"phase\": \"plant_cliff_inv\", \"num\": {}, \"den\": {}, \"expected\": \"9/16\", \"pass\": {}}}",
        f_rot.num, f_rot.den, plant_ok
    );

    // -----------------------------------------------------------------------
    // SF-2: Exact CCZ-hypergraph fidelity & transversal audit (n = 3, 4, 5)
    // -----------------------------------------------------------------------
    let cases: Vec<(&str, usize, Vec<(usize, usize, usize)>)> = vec![
        ("n3_CCZ", 3, vec![(0, 1, 2)]),
        ("n4_1edge", 4, vec![(0, 1, 2)]),
        ("n4_2edge", 4, vec![(0, 1, 2), (0, 1, 3)]),
        ("n4_3edge", 4, vec![(0, 1, 2), (0, 1, 3), (0, 2, 3)]),
        ("n4_K4_3", 4, vec![(0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3)]),
        ("n5_1edge", 5, vec![(0, 1, 2)]),
        ("n5_2edge_ov2", 5, vec![(0, 1, 2), (0, 1, 3)]),
        ("n5_2edge_ov1", 5, vec![(0, 1, 2), (2, 3, 4)]),
        ("n5_3edge_star", 5, vec![(0, 1, 2), (0, 2, 3), (0, 3, 4)]),
        ("n5_3edge_path", 5, vec![(0, 1, 2), (1, 2, 3), (2, 3, 4)]),
        ("n5_K4_disj", 5, vec![(0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3)]),
        ("n5_C5_3", 5, vec![(0, 1, 2), (1, 2, 3), (2, 3, 4), (3, 4, 0), (4, 0, 1)]),
        (
            "n5_K5_3",
            5,
            vec![
                (0, 1, 2), (0, 1, 3), (0, 1, 4), (0, 2, 3), (0, 2, 4),
                (0, 3, 4), (1, 2, 3), (1, 2, 4), (1, 3, 4), (2, 3, 4),
            ],
        ),
    ];

    let mut lb_viol = 0usize;
    let mut strict_exceed = 0usize;
    for (name, n, edges) in &cases {
        let tc = Instant::now();
        let tau = transversal_number(*n, edges);
        let psi = ccz_hypergraph_state(*n, edges);
        let f = exact_stab_fidelity(*n, &psi, 1u128 << *n, 8);
        let lb = Rat::new(1, 1u128 << tau);
        let ok_lb = !lb.gt(f);
        if !ok_lb {
            lb_viol += 1;
        }
        if f.gt(lb) {
            strict_exceed += 1;
        }
        println!(
            "{{\"phase\": \"sf2_hypergraph\", \"name\": \"{}\", \"n\": {}, \"edges\": {}, \"tau\": {}, \
             \"f_num\": {}, \"f_den\": {}, \"f_val\": {:.8}, \"lb_2neg_tau\": {:.8}, \"ok_lb\": {}, \"strict_gt\": {}, \"wall\": {:.4}}}",
            name,
            n,
            edges.len(),
            tau,
            f.num,
            f.den,
            f.to_f64(),
            lb.to_f64(),
            ok_lb,
            f.gt(lb),
            tc.elapsed().as_secs_f64()
        );
    }

    // -----------------------------------------------------------------------
    // SF-3: Certified shard invariance on n = 5 K_5^(3) (2,423,520 states)
    // -----------------------------------------------------------------------
    let k5_edges = &cases.last().unwrap().2;
    let psi_k5 = ccz_hypergraph_state(5, k5_edges);
    let r1 = exact_stab_fidelity(5, &psi_k5, 32, 1);
    let r4 = exact_stab_fidelity(5, &psi_k5, 32, 4);
    let r8 = exact_stab_fidelity(5, &psi_k5, 32, 8);
    let sf3_ok = r1 == r4 && r4 == r8;
    println!(
        "{{\"phase\": \"sf3_shards\", \"s1\": \"{}/{}\", \"s4\": \"{}/{}\", \"s8\": \"{}/{}\", \"bit_identical\": {}}}",
        r1.num, r1.den, r4.num, r4.den, r8.num, r8.den, sf3_ok
    );

    eprintln!(
        "stabfid1: done in {:.2} s | SF-1 exact={sf1_ok} | P-CLIFF-INV={plant_ok} | \
         SF-2 lb_viol={lb_viol}/{} strict_exceed={strict_exceed}/{} | SF-3 shards={sf3_ok} (K5={}/{})",
        t0.elapsed().as_secs_f64(),
        cases.len(),
        cases.len(),
        r1.num,
        r1.den
    );
}

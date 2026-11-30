//! Tests of `holon::stabalign`, written and committed BEFORE the module they judge
//! (`conformance/rank/STAB_ALIGN_AMENDMENT_2.md`). Release mode is expected for the n = 6 cases:
//! `cargo test --release -p holon --test stabalign`.

use holon::stabalign::*;
use holon::stabfid::apply_pauli;
use holon::stabrank::Gi;

fn referee() -> Vec<(usize, String, (u128, u128), Vec<String>, bool)> {
    let txt = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../../conformance/rank/stab_align_referee_cpp.txt"))
        .expect("referee fixture");
    let body = txt.split("\n---\n").nth(1).expect("fixture has a '---' line");
    let mut out = vec![];
    for line in body.lines() {
        if !line.starts_with("n=") || line.contains("SA-NEG") {
            continue;
        }
        let f: Vec<&str> = line.split(" | ").collect();
        let n: usize = f[0][2..].trim().parse().unwrap();
        let fr = f[2].trim().trim_start_matches("F=").trim();
        let (p, q) = fr.split_once('/').unwrap();
        let ratios_part = f[3].split('[').nth(1).unwrap().split(']').next().unwrap();
        let ratios: Vec<String> = ratios_part.split(", ").map(|s| s.trim().to_string()).collect();
        out.push((n, f[1].trim().to_string(), (p.trim().parse().unwrap(), q.trim().parse().unwrap()), ratios, f[5].trim() == "ALIGNED"));
    }
    out
}

/// the states of the referee's `main`, in its order (SA-NEG excluded), as ANF monomial lists
fn referee_states() -> Vec<(usize, Vec<u32>)> {
    vec![
        (3, vec![7]),
        (4, vec![]),
        (4, vec![0b0111]),
        (4, vec![0b1111]),
        (5, vec![]),
        (5, vec![7]),
        (5, vec![19, 13]),
        (5, vec![31]),
        (6, vec![]),
        (6, vec![7]),
        (6, vec![19, 13]),
        (6, vec![21, 37, 41, 38, 26]),
        (6, vec![49, 14]),
        (6, vec![35, 21, 14]),
    ]
}

fn ratio_str(a: &Alignment, r: usize) -> String {
    // display only: ⟨Π_r⟩ / (2^{k/2} F), k = n - r
    let n = a.n;
    let ov = a.ranks[r].a as f64 / ((1u128 << r) as f64 * a.norm as f64);
    let f = a.p as f64 / a.q as f64;
    format!("{:.4}", ov / (2f64.powf(0.5 * (n - r) as f64) * f))
}

// ---------------------------------------------------------------- (ii) agreement with the C++ referee

fn compare_with_referee(max_n: usize) {
    let refs = referee();
    let states = referee_states();
    assert_eq!(refs.len(), states.len());
    for ((n, name, fr, ratios, aligned), (n2, monos)) in refs.iter().zip(states.iter()) {
        assert_eq!(n, n2, "fixture order");
        if *n > max_n {
            continue;
        }
        let a = check_phase(*n, &tt_from_monomials(*n, monos), &Opts::default());
        assert_eq!((a.p, a.q), *fr, "F of {name} (n={n})");
        for r in 0..*n {
            assert_eq!(&ratio_str(&a, r), &ratios[r], "ratio at r={r} of {name} (n={n})");
        }
        assert_eq!(a.aligned, *aligned, "verdict of {name}");
    }
}

#[test]
fn matches_cpp_referee_n4_n5() {
    compare_with_referee(5);
}

#[test]
fn matches_cpp_referee_n6() {
    compare_with_referee(6);
}

// ---------------------------------------------------------------- the Pauli table is the explicit expectation

#[test]
fn pauli_table_is_the_explicit_expectation() {
    // pseudo-random real vectors on 3 qubits; every Pauli of the 64
    let mut seed = 12345u64;
    let mut rnd = || {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((seed >> 33) % 7) as i64 - 3
    };
    for _ in 0..20 {
        let n = 3;
        let v: Vec<i64> = (0..8).map(|_| rnd()).collect();
        let e = pauli_table(n, &v);
        for x in 0..8u32 {
            for z in 0..8u32 {
                let eps = Gi::unit(((x & z).count_ones() & 3) as u8);
                let gv: Vec<Gi> = v.iter().map(|&t| Gi::new(t as i128, 0)).collect();
                let pv = apply_pauli(&gv, x, z, eps);
                let (mut re, mut im) = (0i128, 0i128);
                for k in 0..8 {
                    re += pv[k].re * v[k] as i128;
                    im += pv[k].im * v[k] as i128;
                }
                assert_eq!(im, 0);
                assert_eq!(e[((z << n) | x) as usize] as i128, re, "x={x} z={z}");
            }
        }
    }
}

#[test]
fn product_sign_is_the_explicit_product() {
    let n = 3;
    for a in 0..64u32 {
        for b in 0..64u32 {
            // commute?
            let sp = (((a & 7) & (b >> 3)).count_ones() ^ ((a >> 3) & (b & 7)).count_ones()) & 1;
            if sp == 1 {
                continue;
            }
            // apply P(a) then P(b) to a generic vector, compare with sgn * P(a^b)
            let v: Vec<Gi> = (0..8).map(|k| Gi::new(k as i128 + 1, (k * k % 5) as i128)).collect();
            let ea = Gi::unit(((a & 7 & (a >> 3)).count_ones() & 3) as u8);
            let eb = Gi::unit(((b & 7 & (b >> 3)).count_ones() & 3) as u8);
            let c = a ^ b;
            let ec = Gi::unit(((c & 7 & (c >> 3)).count_ones() & 3) as u8);
            let lhs = apply_pauli(&apply_pauli(&v, b & 7, b >> 3, eb), a & 7, a >> 3, ea);
            let rhs = apply_pauli(&v, c & 7, c >> 3, ec);
            let s = pauli_mul_sign(a, b, n);
            let rhs: Vec<Gi> = rhs.iter().map(|g| g.scale(s as i128)).collect();
            assert_eq!(lhs, rhs, "a={a} b={b}");
        }
    }
}

// ---------------------------------------------------------------- the enumeration is exact

#[test]
fn exhaustive_mode_counts_every_isotropic_subspace() {
    for n in 2..=4usize {
        let a = check_phase(n, &tt_from_monomials(n, &[]), &Opts { prune: false, ..Opts::default() });
        for r in 1..=n {
            assert_eq!(a.nodes[r] as u128, exact_iso_count(n, r), "n={n} r={r}");
        }
    }
    // n = 5 with a nonzero state
    let n = 5;
    let a = check_phase(n, &tt_from_monomials(n, &[19, 13]), &Opts { prune: false, ..Opts::default() });
    for r in 1..=n {
        assert_eq!(a.nodes[r] as u128, exact_iso_count(n, r), "n={n} r={r}");
    }
}

#[test]
fn pruned_search_equals_exhaustive_search() {
    let cases: Vec<(usize, Vec<u32>)> = vec![(3, vec![7]), (4, vec![0b1111]), (4, vec![0b0111]), (5, vec![19, 13]), (5, vec![31]), (5, vec![7])];
    for (n, monos) in cases {
        let tt = tt_from_monomials(n, &monos);
        let full = check_phase(n, &tt, &Opts { prune: false, ..Opts::default() });
        let fast = check_phase(n, &tt, &Opts::default());
        for r in 0..=n {
            assert_eq!(full.ranks[r].a, fast.ranks[r].a, "n={n} {monos:?} r={r}");
        }
        assert_eq!((full.p, full.q), (fast.p, fast.q));
        assert!(fast.nodes.iter().sum::<u64>() <= full.nodes.iter().sum::<u64>());
    }
    // a non-phase real state with unequal amplitudes, n = 4
    let v: Vec<i64> = vec![2, -1, 0, 1, 1, 3, -2, 0, 1, 1, -1, 2, 0, -1, 1, 2];
    let full = check_vector(4, &v, &Opts { prune: false, ..Opts::default() });
    let fast = check_vector(4, &v, &Opts::default());
    for r in 0..=4 {
        assert_eq!(full.ranks[r].a, fast.ranks[r].a);
    }
}

#[test]
fn every_reported_witness_is_isotropic_and_evaluates_to_the_reported_maximum() {
    let n = 4;
    let v: Vec<i64> = vec![2, -1, 0, 1, 1, 3, -2, 0, 1, 1, -1, 2, 0, -1, 1, 2];
    let a = check_vector(n, &v, &Opts::default());
    for rm in a.ranks.iter().skip(1) {
        assert_eq!(rm.gens.len(), rm.r);
        assert!(is_isotropic_independent(n, &rm.gens));
        let (re, im) = explicit_a(n, &v, &rm.gens, rm.s);
        assert_eq!((re, im), (rm.a as i128, 0), "r={}", rm.r);
    }
}

// ---------------------------------------------------------------- (i) agreement with brute force over all stabilizer states

#[test]
fn pure_state_level_agrees_with_brute_force_over_all_stabilizer_states() {
    // "r = 0" of the task is the pure-state level (k = 0, F): the module's exhaustive enumeration of every stabilizer state
    for n in 2..=5usize {
        let states: Vec<Vec<u32>> = match n {
            2 => vec![vec![], vec![3]],
            3 => vec![vec![7], vec![]],
            4 => vec![vec![0b1111], vec![0b0111], vec![]],
            _ => vec![vec![19, 13], vec![7], vec![31], vec![]],
        };
        for monos in states {
            let v = phase_vector(&tt_from_monomials(n, &monos));
            let a = check_vector(n, &v, &Opts::default());
            let brute = brute_fidelity_vector(n, &v);
            assert_eq!((a.p, a.q), brute, "n={n} {monos:?}");
        }
    }
    // and a non-phase real state
    let v: Vec<i64> = vec![2, -1, 0, 1, 1, 3, -2, 0, 1, 1, -1, 2, 0, -1, 1, 2];
    let a = check_vector(4, &v, &Opts::default());
    assert_eq!((a.p, a.q), brute_fidelity_vector(4, &v));
}

// ---------------------------------------------------------------- (iii) known cases

#[test]
fn a_stabilizer_state_is_aligned_with_the_trivial_margins() {
    for n in 2..=5usize {
        let a = check_phase(n, &tt_from_monomials(n, &[]), &Opts::default());
        assert!(a.aligned);
        assert_eq!((a.p, a.q), (1, 1));
        for r in 0..=n {
            // |+>^n: every stabilizer projector has overlap 1, so rho_r^2 = 1 / 2^{n-r}
            assert_eq!(a.ranks[r].a as u128, 1u128 << (n + r), "A_r at n={n} r={r}");
            assert_eq!(a.margin2[r], (1, 1u128 << (n - r)), "margin n={n} r={r}");
        }
    }
    // a GHZ state (real, entangled stabilizer state)
    let mut v = vec![0i64; 8];
    v[0] = 1;
    v[7] = 1;
    let a = check_vector(3, &v, &Opts::default());
    assert!(a.aligned);
    assert_eq!((a.p, a.q), (1, 1));
}

#[test]
fn ccz_is_aligned_with_the_prereg_maxima() {
    let a = check_phase(3, &tt_from_monomials(3, &[7]), &Opts::default());
    assert!(a.aligned);
    assert_eq!((a.p, a.q), (9, 16));
    // prereg section 2: max <Pi> = 3/4 (r=1), 5/8 (r=2), 9/16 (r=3); A = 2^{n+r} <Pi>
    assert_eq!(a.ranks[1].a, 16 * 3 / 4 * 1);
    assert_eq!(a.ranks[2].a, 32 * 5 / 8);
    assert_eq!(a.ranks[3].a, 64 * 9 / 16);
    assert_eq!(a.margin2[3], (1, 1));
}

#[test]
fn every_real_state_on_three_qubits_sampled_is_aligned() {
    // BBCCGH: every state on at most three qubits is stabilizer-aligned
    let mut seed = 987654321u64;
    let mut rnd = || {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((seed >> 33) % 9) as i64 - 4
    };
    let mut done = 0;
    while done < 150 {
        let v: Vec<i64> = (0..8).map(|_| rnd()).collect();
        if v.iter().all(|&x| x == 0) {
            continue;
        }
        let a = check_vector(3, &v, &Opts::default());
        assert!(a.aligned, "{v:?} violated at {:?}", a.violated);
        done += 1;
    }
}

// ---------------------------------------------------------------- orbits

#[test]
fn orbit_sizes_match_the_frozen_counts() {
    let o4 = cubic_orbits(4, 4, true);
    assert_eq!(o4.iter().map(|o| o.size).collect::<Vec<_>>(), vec![1, 15, 16]);
    let o5 = cubic_orbits(5, 3, false);
    assert_eq!(o5.iter().map(|o| o.size).collect::<Vec<_>>(), vec![1, 155, 868]);
    let o6 = cubic_orbits(6, 3, false);
    let mut s: Vec<u64> = o6.iter().map(|o| o.size).collect();
    s.sort();
    assert_eq!(s, vec![1, 1395, 54684, 166656, 357120, 468720]);
    assert_eq!(s.iter().sum::<u64>(), 1 << 20);
}

#[test]
fn burnside_orbit_counts_agree_with_enumerated_orbits() {
    // GL(n,2) on the trivectors, by conjugacy classes; the class equation is checked inside
    for (n, expect) in [(3usize, 2u128), (4, 2), (5, 3), (6, 6)] {
        let (classes, orbits, ceq) = burnside_wedge3(n);
        assert!(ceq, "class equation at n={n}");
        assert_eq!(orbits, expect, "n={n}");
        assert!(classes > 0);
    }
    // number of conjugacy classes of GL(n,2): 1, 3, 6, 14, 27, 60
    for (n, c) in [(1usize, 1u64), (2, 3), (3, 6), (4, 14), (5, 27), (6, 60)] {
        assert_eq!(burnside_wedge3(n).0, c, "classes of GL({n},2)");
    }
}

// ---------------------------------------------------------------- corrupted target changes the maxima

#[test]
fn a_corrupted_target_changes_the_per_rank_maxima() {
    let cases: Vec<(usize, Vec<u32>, usize)> = vec![(4, vec![0b1111], 5), (5, vec![19, 13], 17), (5, vec![7], 31)];
    for (n, monos, flip) in cases {
        let tt = tt_from_monomials(n, &monos);
        let good = check_phase(n, &tt, &Opts::default());
        let mut bad = tt.clone();
        bad[flip] ^= 1;
        let bad = check_phase(n, &bad, &Opts::default());
        let changed = (0..=n).any(|r| good.ranks[r].a != bad.ranks[r].a) || (good.p, good.q) != (bad.p, bad.q);
        assert!(changed, "flipping x={flip} of {monos:?} at n={n} left every per-rank maximum unchanged");
    }
}

// ---------------------------------------------------------------- shards compose to the whole

#[test]
fn shards_compose_to_the_unsharded_maxima() {
    for (n, monos) in [(4usize, vec![0b1111u32]), (5, vec![19, 13]), (5, vec![7])] {
        let tt = tt_from_monomials(n, &monos);
        let whole = check_phase(n, &tt, &Opts::default());
        let k = 5;
        let mut best = vec![0i64; n + 1];
        for i in 0..k {
            let part = max_overlaps(n, &phase_vector(&tt), &Opts { shard: Some((i, k)), ..Opts::default() });
            for r in 0..=n {
                best[r] = best[r].max(part.ranks[r].a);
            }
        }
        for r in 0..=n {
            assert_eq!(best[r], whole.ranks[r].a, "n={n} {monos:?} r={r}");
        }
        // and with the shards seeded by the earlier ones (the ledger's resumable form)
        let mut seed = vec![0i64; n + 1];
        for i in 0..k {
            let part = max_overlaps(n, &phase_vector(&tt), &Opts { shard: Some((i, k)), seed: Some(seed.clone()), ..Opts::default() });
            for r in 0..=n {
                seed[r] = seed[r].max(part.ranks[r].a);
            }
        }
        for r in 0..=n {
            assert_eq!(seed[r], whole.ranks[r].a, "seeded n={n} {monos:?} r={r}");
        }
    }
}

// ---------------------------------------------------------------- the plants (STAB_ALIGN_AMENDMENT_2)
//
// A bounded search found no real state that is NOT aligned at n = 4, 5 or 6 (the record is in the
// amendment and the results file). The violation sector is therefore carried by INSTRUMENT plants:
//   P-NEG    the frozen bound with its 2^{k/2} rank factor removed (the C++ SA-NEG, here at every n);
//   P-MOVED  the frozen bound with its margin moved to 999/1000 of the largest true margin^2 over r < n;
//   P-SKIP   a rank class never evaluated (Fault::SkipRank);
//   P-PLUS   only the all-plus sign vector (Fault::PlusSignOnly);
//   P-TRUNC  a truncated projector list (Fault::Truncate);
//   P-CORR   a corrupted target (one sign of an orbit representative flipped).
// FAILING outcome of each: the assert message of its test; in every case a silent pass of the
// faulted instrument means the detector is blind at that n and the n-qubit verdicts are void.

fn plant_states() -> Vec<(usize, Vec<u32>, &'static str)> {
    vec![
        (4, vec![0b1111], "n4 CCCCZ"),
        (4, vec![0b0111], "n4 CCZ x +"),
        (5, vec![19, 13], "n5 C5-2"),
        (5, vec![31], "n5 CCCCCZ"),
        (6, vec![19, 13], "n6 C6-2"),
        (6, vec![21, 37, 41, 38, 26], "n6 C6-3"),
        (6, vec![35, 21, 14], "n6 C6-5"),
    ]
}

/// largest margin^2 over r < n, as an exact fraction, and its rank
fn top_margin(a: &Alignment) -> ((u128, u128), usize) {
    let mut best = (a.margin2[0], 0);
    for r in 1..a.n {
        let (x, y) = a.margin2[r];
        if x * best.0 .1 > best.0 .0 * y {
            best = ((x, y), r);
        }
    }
    best
}

#[test]
fn p_neg_fires_at_every_n() {
    for (n, monos, name) in plant_states() {
        let raw = max_overlaps(n, &phase_vector(&tt_from_monomials(n, &monos)), &Opts::default());
        let frozen = verdict(&raw);
        assert!(frozen.aligned, "{name}: the frozen bound must pass");
        let neg = verdict_with(&raw, Bound::NoRankFactor);
        assert!(!neg.aligned, "P-NEG blind at {name}: removing the rank factor did not flag");
        assert!(neg.violated.contains(&0), "{name}: r = 0 (1 <= F is false for F < 1) must be among the flags");
    }
}

#[test]
fn p_moved_fires_exactly_where_the_margin_exceeds() {
    for (n, monos, name) in plant_states() {
        let raw = max_overlaps(n, &phase_vector(&tt_from_monomials(n, &monos)), &Opts::default());
        let a = verdict(&raw);
        let (m, rstar) = top_margin(&a);
        // the moved threshold: 999/1000 of the top margin, as an exact fraction
        let th = (m.0 * 999, m.1 * 1000);
        let moved = verdict_with(&raw, Bound::Scaled(th.0, th.1));
        let expect: Vec<usize> = (0..n).filter(|&r| a.margin2[r].0 * th.1 > th.0 * a.margin2[r].1).collect();
        assert_eq!(moved.violated, expect, "{name}: P-MOVED flagged the wrong ranks");
        assert!(moved.violated.contains(&rstar) && !moved.aligned, "P-MOVED blind at {name}");
        // on the cell edge itself (threshold = the top margin) nothing at r < n may flag
        let edge = verdict_with(&raw, Bound::Scaled(m.0, m.1));
        assert!(edge.violated.is_empty(), "{name}: edge flagged {:?}", edge.violated);
    }
}

#[test]
fn p_skip_removes_the_rank_and_flips_the_moved_verdict() {
    for (n, monos, name) in plant_states() {
        let v = phase_vector(&tt_from_monomials(n, &monos));
        let raw = max_overlaps(n, &v, &Opts::default());
        let a = verdict(&raw);
        let (m, rstar) = top_margin(&a);
        let th = (m.0 * 999, m.1 * 1000);
        let skipped = max_overlaps(n, &v, &Opts { fault: Fault::SkipRank(rstar), ..Opts::default() });
        assert_eq!(skipped.ranks[rstar].a, 0, "P-SKIP did not skip at {name}");
        assert_ne!(skipped.ranks[rstar].a, raw.ranks[rstar].a);
        let moved_true = verdict_with(&raw, Bound::Scaled(th.0, th.1));
        let moved_skip = verdict_with(&skipped, Bound::Scaled(th.0, th.1));
        assert!(moved_true.violated.contains(&rstar), "{name}: the true instrument must flag r*={rstar}");
        assert!(!moved_skip.violated.contains(&rstar), "P-SKIP blind at {name}: r*={rstar} still flagged");
    }
}

#[test]
fn p_plus_and_p_trunc_change_a_reported_maximum() {
    // REVISED after the first run (recorded in the amendment): |CCCCZ> at n = 4 has every maximum carried by the
    // all-plus sign vector, so P-PLUS cannot move it; the plant is judged per n, over the states of that n plus
    // one non-phase real vector, and must move at least one maximum at every n it is run at.
    let nonphase: Vec<i64> = vec![2, -1, 0, 1, 1, 3, -2, 0, 1, 1, -1, 2, 0, -1, 1, 2];
    for n in [4usize, 5, 6] {
        let mut vecs: Vec<(String, Vec<i64>)> = plant_states().into_iter().filter(|s| s.0 == n).map(|(n, m, name)| (name.to_string(), phase_vector(&tt_from_monomials(n, &m)))).collect();
        if n == 4 {
            vecs.push(("non-phase".into(), nonphase.clone()));
        } else {
            // REVISED a second time: at n = 5 no phase state has a maximum off the plus sign, so a fixed
            // pseudo-random real vector with amplitudes in -2..=2 is added at every n above 4
            let mut seed = 0x5EED_0000u64 + n as u64;
            let v: Vec<i64> = (0..1usize << n).map(|_| { seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); ((seed >> 33) % 5) as i64 - 2 }).collect();
            vecs.push(("random real".into(), v));
        }
        let (mut plus_moved, mut trunc_moved) = (false, false);
        for (_name, v) in &vecs {
            let raw = max_overlaps(n, v, &Opts::default());
            let plus = max_overlaps(n, v, &Opts { fault: Fault::PlusSignOnly, ..Opts::default() });
            plus_moved |= (1..=n).any(|r| plus.ranks[r].a != raw.ranks[r].a);
            if n <= 5 {
                let tr = max_overlaps(n, v, &Opts { fault: Fault::Truncate(40), ..Opts::default() });
                trunc_moved |= (1..=n).any(|r| tr.ranks[r].a != raw.ranks[r].a);
            }
        }
        assert!(plus_moved, "P-PLUS blind at n = {n}: every maximum of every state unchanged");
        if n <= 5 {
            assert!(trunc_moved, "P-TRUNC blind at n = {n}");
        }
    }
}

#[test]
fn p_corr_changes_the_maxima_at_n6_too() {
    let n = 6;
    let tt = tt_from_monomials(n, &[21, 37, 41, 38, 26]);
    let good = check_phase(n, &tt, &Opts::default());
    for flip in [9usize, 40] {
        let mut bad = tt.clone();
        bad[flip] ^= 1;
        let bad = check_phase(n, &bad, &Opts::default());
        assert!((0..=n).any(|r| good.ranks[r].a != bad.ranks[r].a) || (good.p, good.q) != (bad.p, bad.q), "P-CORR blind: flip {flip} changed nothing");
    }
}

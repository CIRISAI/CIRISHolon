//! GROUP1: which compact simple group holds one generation in one irreducible representation.
//! Stakes, plants and the search space: `conformance/unify/GROUP1_STAKE.md`; the numbers printed here
//! (run with `-- --nocapture`) are in `GROUP1_RESULTS.md`.

use holon_unify::group::*;
use std::collections::HashMap;
use std::sync::OnceLock;

fn alg(k: char, n: usize) -> Algebra {
    Algebra::simple(k, n).unwrap()
}

fn dims(a: &Algebra, hws: &[&[i64]]) -> Vec<i128> {
    hws.iter().map(|h| a.weyl_dim(h)).collect()
}

fn wl(a: &Algebra, hw: &[i64]) -> WtList {
    to_list(&a.weights(hw))
}

// ---------------------------------------------------------------- the algebras

#[test]
fn cartan_determinants_and_root_counts() {
    // det C: A_n n+1, B_n 2, C_n 2, D_n 4, E6 3, E7 2, E8 1, F4 1, G2 1; positive roots by the usual formulas
    for n in 1..=8usize {
        assert_eq!(alg('A', n).det, n as i128 + 1);
        assert_eq!(alg('A', n).pos.len(), n * (n + 1) / 2);
    }
    for n in 2..=8usize {
        assert_eq!(alg('B', n).det, 2);
        assert_eq!(alg('B', n).pos.len(), n * n);
        assert_eq!(alg('C', n).det, 2);
        assert_eq!(alg('C', n).pos.len(), n * n);
    }
    for n in 4..=8usize {
        assert_eq!(alg('D', n).det, 4);
        assert_eq!(alg('D', n).pos.len(), n * (n - 1));
    }
    assert_eq!((alg('E', 6).det, alg('E', 6).pos.len()), (3, 36));
    assert_eq!((alg('E', 7).det, alg('E', 7).pos.len()), (2, 63));
    assert_eq!((alg('E', 8).det, alg('E', 8).pos.len()), (1, 120));
    assert_eq!((alg('F', 4).det, alg('F', 4).pos.len()), (1, 24));
    assert_eq!((alg('G', 2).det, alg('G', 2).pos.len()), (1, 6));
}

#[test]
fn weyl_dimensions_match_the_tables() {
    let a4 = alg('A', 4);
    assert_eq!(dims(&a4, &[&[1, 0, 0, 0], &[0, 1, 0, 0], &[2, 0, 0, 0], &[1, 0, 0, 1], &[0, 1, 1, 0]]), vec![5, 10, 15, 24, 75]);
    let d5 = alg('D', 5);
    assert_eq!(dims(&d5, &[&[1, 0, 0, 0, 0], &[0, 0, 0, 0, 1], &[0, 0, 0, 1, 0], &[0, 1, 0, 0, 0], &[2, 0, 0, 0, 0]]), vec![10, 16, 16, 45, 54]);
    let e6 = alg('E', 6);
    assert_eq!(dims(&e6, &[&[1, 0, 0, 0, 0, 0], &[0, 0, 0, 0, 0, 1], &[0, 1, 0, 0, 0, 0]]), vec![27, 27, 78]);
    let e7 = alg('E', 7);
    assert_eq!(dims(&e7, &[&[0, 0, 0, 0, 0, 0, 1], &[1, 0, 0, 0, 0, 0, 0]]), vec![56, 133]);
    assert_eq!(dims(&alg('F', 4), &[&[0, 0, 0, 1], &[1, 0, 0, 0]]), vec![26, 52]);
    assert_eq!(dims(&alg('G', 2), &[&[1, 0], &[0, 1]]), vec![7, 14]);
}

#[test]
fn freudenthal_agrees_with_weyl_and_the_weight_systems_are_closed() {
    // every irreducible representation of dimension <= 32 of every group: weight count = Weyl dimension,
    // and the weights are invariant under the simple reflections with multiplicities preserved
    let mut total = 0;
    for a in groups() {
        for hw in a.irreps_up_to(32.0) {
            let ws = a.weights(&hw);
            let dim: i128 = ws.iter().map(|w| w.mult).sum();
            assert_eq!(dim, a.weyl_dim(&hw), "{} {:?}", a.name, hw);
            assert!(dim <= 32);
            let m: HashMap<Labels, i128> = ws.iter().map(|w| (w.labels.clone(), w.mult)).collect();
            for w in &ws {
                for i in 0..a.rank {
                    // s_i mu = mu - mu_i alpha_i
                    let l: Labels = (0..a.rank).map(|j| w.labels[j] - w.labels[i] * a.c[i][j]).collect();
                    assert_eq!(m.get(&l), Some(&w.mult), "{} {:?} reflection", a.name, hw);
                }
            }
            total += 1;
        }
    }
    println!("weight systems checked: {total}");
}

#[test]
fn adjoint_weight_system_is_the_roots_and_the_cartan() {
    for a in groups() {
        let ad = a.adjoint();
        let ws = a.weights(&ad);
        let dim: i128 = ws.iter().map(|w| w.mult).sum();
        assert_eq!(dim as usize, 2 * a.pos.len() + a.rank, "{}", a.name);
        let zero = ws.iter().find(|w| w.labels.iter().all(|&x| x == 0)).unwrap();
        assert_eq!(zero.mult as usize, a.rank);
    }
}

// ---------------------------------------------------------------- chirality and anomaly

#[test]
fn chirality_classes() {
    let k = |a: &Algebra, hw: &[i64]| a.kind(hw, &wl(a, hw));
    let a4 = alg('A', 4);
    assert_eq!(k(&a4, &[1, 0, 0, 0]), Kind::Complex);
    assert_eq!(k(&a4, &[0, 0, 0, 1]), Kind::Complex);
    assert_eq!(k(&a4, &[0, 1, 0, 0]), Kind::Complex);
    assert_eq!(k(&a4, &[1, 0, 0, 1]), Kind::Real);
    assert_eq!(k(&alg('A', 1), &[1]), Kind::Pseudoreal);
    assert_eq!(k(&alg('A', 1), &[2]), Kind::Real);
    let d5 = alg('D', 5);
    assert_eq!(k(&d5, &[1, 0, 0, 0, 0]), Kind::Real);
    assert_eq!(k(&d5, &[0, 0, 0, 0, 1]), Kind::Complex);
    assert_eq!(k(&d5, &[0, 0, 0, 1, 0]), Kind::Complex);
    assert_eq!(k(&d5, &[0, 1, 0, 0, 0]), Kind::Real);
    assert_eq!(k(&alg('D', 4), &[0, 0, 0, 1]), Kind::Real);
    assert_eq!(k(&alg('D', 6), &[0, 0, 0, 0, 0, 1]), Kind::Pseudoreal);
    assert_eq!(k(&alg('D', 7), &[0, 0, 0, 0, 0, 0, 1]), Kind::Complex);
    assert_eq!(k(&alg('E', 6), &[1, 0, 0, 0, 0, 0]), Kind::Complex);
    assert_eq!(k(&alg('E', 6), &[0, 1, 0, 0, 0, 0]), Kind::Real);
    assert_eq!(k(&alg('E', 7), &[0, 0, 0, 0, 0, 0, 1]), Kind::Pseudoreal);
    assert_eq!(k(&alg('C', 3), &[1, 0, 0]), Kind::Pseudoreal);
    assert_eq!(k(&alg('G', 2), &[1, 0]), Kind::Real);
    assert_eq!(k(&alg('F', 4), &[0, 0, 0, 1]), Kind::Real);
    // B_n spinors: real for n = 0, 3 mod 8, pseudoreal for n = 1, 2 mod 8
    assert_eq!(k(&alg('B', 3), &[0, 0, 1]), Kind::Real);
    assert_eq!(k(&alg('B', 4), &[0, 0, 0, 1]), Kind::Real);
    assert_eq!(k(&alg('B', 5), &[0, 0, 0, 0, 1]), Kind::Pseudoreal);
    assert_eq!(k(&alg('B', 2), &[0, 1]), Kind::Pseudoreal);
}

#[test]
fn su5_anomaly_indices() {
    let a4 = alg('A', 4);
    let r = AnomalyRef::new(&a4);
    let ix = |hw: &[i64]| r.index(&wl(&a4, hw));
    assert_eq!(ix(&[1, 0, 0, 0]), Some(1));
    assert_eq!(ix(&[0, 0, 0, 1]), Some(-1));
    assert_eq!(ix(&[0, 1, 0, 0]), Some(1)); // 10: N - 4
    assert_eq!(ix(&[0, 0, 1, 0]), Some(-1)); // 10bar
    assert_eq!(ix(&[2, 0, 0, 0]), Some(9)); // 15: N + 4
    assert_eq!(ix(&[1, 0, 0, 1]), Some(0)); // 24
    // 5bar + 10 cancels
    let mut w = wl(&a4, &[0, 0, 0, 1]);
    w.extend(wl(&a4, &[0, 1, 0, 0]));
    assert_eq!(r.index(&w), Some(0));
    // SU(N): the antisymmetric two-index representation has index N - 4
    for n in 2..=8usize {
        let a = alg('A', n);
        let r = AnomalyRef::new(&a);
        let mut hw = vec![0i64; n];
        hw[1] = 1;
        assert_eq!(r.index(&wl(&a, &hw)), Some(n as i128 - 3), "SU({}) antisym", n + 1);
    }
}

#[test]
fn groups_without_a_cubic_invariant_have_every_index_zero() {
    for (k, n) in [('D', 5), ('E', 6), ('B', 4), ('C', 4), ('F', 4), ('G', 2), ('A', 1)] {
        let a = alg(k, n);
        let r = AnomalyRef::new(&a);
        for hw in a.irreps_up_to(32.0) {
            assert_eq!(r.index(&wl(&a, &hw)), Some(0), "{} {:?}", a.name, hw);
        }
    }
}

// ---------------------------------------------------------------- node deletion against Slansky

fn sub_dims(a: &Algebra, hw: &[i64], node: usize) -> Vec<i128> {
    let sub = a.delete_node(node);
    let mut v: Vec<i128> = a
        .branch_node(hw, node)
        .iter()
        .flat_map(|(_, reps)| reps.iter().map(|(h, m)| (sub.weyl_dim(h), *m)).collect::<Vec<_>>())
        .flat_map(|(d, m)| std::iter::repeat_n(d, m as usize))
        .collect();
    v.sort();
    v
}

#[test]
fn slansky_so10_to_su5() {
    let d5 = alg('D', 5);
    assert_eq!(sub_dims(&d5, &[0, 0, 0, 0, 1], 4), vec![1, 5, 10]); // 16 = 1 + 5bar + 10
    assert_eq!(sub_dims(&d5, &[1, 0, 0, 0, 0], 4), vec![5, 5]); // 10 = 5 + 5bar
    assert_eq!(sub_dims(&d5, &[0, 1, 0, 0, 0], 4), vec![1, 10, 10, 24]); // 45 = 24 + 1 + 10 + 10bar
    assert_eq!(sub_dims(&d5, &[2, 0, 0, 0, 0], 4), vec![15, 15, 24]); // 54 = 24 + 15 + 15bar
    // the SU(5) pieces of the 16 carry cubic anomalies +1 (10) and -1 (5bar), the singlet 0
    let a4 = alg('A', 4);
    let r = AnomalyRef::new(&a4);
    let mut tot = 0;
    let mut seen = vec![];
    for (_, reps) in d5.branch_node(&[0, 0, 0, 0, 1], 4) {
        for (h, _) in reps {
            let ix = r.index(&wl(&a4, &h)).unwrap();
            seen.push((a4.weyl_dim(&h), ix));
            tot += ix;
        }
    }
    seen.sort();
    // the sign is the choice of spinor: 5bar + 10 (index -1, +1) or 5 + 10bar (+1, -1); the sum is zero either way
    assert!(seen == vec![(1, 0), (5, -1), (10, 1)] || seen == vec![(1, 0), (5, 1), (10, -1)], "{:?}", seen);
    assert_eq!(tot, 0);
}

#[test]
fn slansky_e6_to_so10() {
    let e6 = alg('E', 6);
    assert_eq!(sub_dims(&e6, &[1, 0, 0, 0, 0, 0], 5), vec![1, 10, 16]); // 27 = 16 + 10 + 1
    assert_eq!(sub_dims(&e6, &[0, 0, 0, 0, 0, 1], 5), vec![1, 10, 16]); // 27bar
    assert_eq!(sub_dims(&e6, &[0, 1, 0, 0, 0, 0], 5), vec![1, 16, 16, 45]); // 78 = 45 + 1 + 16 + 16bar
}

#[test]
fn slansky_su6_and_e7_chains() {
    // SU(6) 15 = 5 + 10 under SU(5); E7 56 = 27 + 27bar + 1 + 1 under E6; E7 133 = 78 + 1 + 27 + 27bar
    assert_eq!(sub_dims(&alg('A', 5), &[0, 1, 0, 0, 0], 4), vec![5, 10]);
    let e7 = alg('E', 7);
    assert_eq!(sub_dims(&e7, &[0, 0, 0, 0, 0, 0, 1], 6), vec![1, 1, 27, 27]);
    assert_eq!(sub_dims(&e7, &[1, 0, 0, 0, 0, 0, 0], 6), vec![1, 27, 27, 78]);
}

// ---------------------------------------------------------------- the Standard Model embeddings

#[test]
fn su5_has_ten_regular_su3_su2_embeddings() {
    assert_eq!(alg('A', 4).sm_embeddings().len(), 10);
}

fn one(a: &Algebra, hw: &[i64]) -> Option<GenResult> {
    let embs = a.sm_embeddings();
    let prod = Algebra::su3su2();
    generation_in(a, &embs, &wl(a, hw), &prod, &mut HashMap::new())
}

#[test]
fn so10_sixteen_is_one_generation_and_a_neutrino() {
    let d5 = alg('D', 5);
    for hw in [[0, 0, 0, 0, 1], [0, 0, 0, 1, 0]] {
        let g = one(&d5, &hw).expect("the 16 holds a generation");
        assert_eq!(g.best.class, Class::ExactNu);
        assert_eq!(g.best.gens, 1);
        assert!(g.best.unique && g.best.quantised);
        assert_eq!(g.best.sin2, Some(Q::new(3, 8)));
        println!("SO(10) {:?}: {} embeddings, {} match; best class {:?}; sin2 {}", hw, g.n_emb, g.n_match, g.best.class, g.best.sin2.unwrap());
    }
}

#[test]
fn e6_twentyseven_is_a_generation_plus_extras() {
    let e6 = alg('E', 6);
    let g = one(&e6, &[1, 0, 0, 0, 0, 0]).expect("the 27 holds a generation");
    assert_eq!(g.best.class, Class::Superset);
    assert_eq!(g.best.gens, 1);
    assert!(g.best.quantised);
    assert_eq!(g.best.sin2, Some(Q::new(3, 8)));
    let mut ex = g.best.extras.clone();
    ex.sort();
    println!("E6 27 extras: {:?}; unique {}", ex, g.best.unique);
    // 27 = 16 + 10 + 1: the extras are the 10 = (3,1,-2) + (3b,1,+2) + (1,2,+3) + (1,2,-3), one singlet
    // and the neutrino singlet
    let dim: i128 = 15 + ex.iter().map(|s| {
        let tok: Vec<&str> = s.split_whitespace().collect();
        let (a, b) = tok[0].trim_matches(|c| c == '(' || c == ')').split_once(',').unwrap();
        let da: i128 = match a { "1" => 1, "3" | "3b" => 3, _ => panic!() };
        let mult: i128 = tok[2].trim_start_matches('x').parse().unwrap();
        da * b.parse::<i128>().unwrap() * mult
    }).sum::<i128>();
    assert_eq!(dim, 27);
}

#[test]
fn su5_five_bar_plus_ten_is_a_generation() {
    let a4 = alg('A', 4);
    let mut w = wl(&a4, &[0, 0, 0, 1]);
    w.extend(wl(&a4, &[0, 1, 0, 0]));
    let g = generation_in(&a4, &a4.sm_embeddings(), &w, &Algebra::su3su2(), &mut HashMap::new()).unwrap();
    assert_eq!((g.best.class, g.best.gens), (Class::Exact, 1));
    assert_eq!(g.best.sin2, Some(Q::new(3, 8)));
    assert!(g.best.unique && g.best.quantised);
}

// ---------------------------------------------------------------- the census (stake G1)

fn census() -> &'static Vec<Row> {
    static C: OnceLock<Vec<Row>> = OnceLock::new();
    C.get_or_init(|| groups().iter().flat_map(|a| analyse_group(a, 32.0, false, &[])).collect())
}

#[test]
fn g1_the_hits_are_so10_sixteen_and_e6_twentyseven_and_their_conjugates() {
    let rows = census();
    println!("irreducible representations of dimension 2..32 examined: {}", rows.len());
    let complex: Vec<&Row> = rows.iter().filter(|r| r.kind == Kind::Complex).collect();
    let chiral_free: Vec<&Row> = complex.iter().copied().filter(|r| r.anomaly == Some(0)).collect();
    println!("complex: {}; complex and anomaly-free: {}", complex.len(), chiral_free.len());
    for r in &chiral_free {
        println!("  complex, anomaly-free: {} {:?} dim {}", common_name(&r.group), r.hw, r.dim);
    }
    for r in &complex {
        println!("COMPLEX {} {:?} dim {} rank {} anomaly {:?} generation {}", common_name(&r.group), r.hw, r.dim, r.rank, r.anomaly, r.gen.as_ref().map_or("none".to_string(), |g| format!("{:?} gens {} ({} of {} embeddings)", g.best.class, g.best.gens, g.n_match, g.n_emb)));
    }
    println!("by kind: complex {} real {} pseudoreal {}", complex.len(), rows.iter().filter(|r| r.kind == Kind::Real).count(), rows.iter().filter(|r| r.kind == Kind::Pseudoreal).count());
    println!("complex, rank >= 4, holding a generation by content (before the anomaly gate): {}", complex.iter().filter(|r| r.gen.is_some()).count());
    let mut hits: Vec<(String, Labels, i128, Class)> = rows
        .iter()
        .filter(|r| r.is_hit())
        .map(|r| (common_name(&r.group), r.hw.clone(), r.dim, r.gen.as_ref().unwrap().best.class))
        .collect();
    hits.sort();
    for h in &hits {
        println!("HIT {} {:?} dim {} {:?}", h.0, h.1, h.2, h.3);
    }
    let expect = vec![
        ("E6".to_string(), vec![0, 0, 0, 0, 0, 1], 27, Class::Superset),
        ("E6".to_string(), vec![1, 0, 0, 0, 0, 0], 27, Class::Superset),
        ("SO(10)".to_string(), vec![0, 0, 0, 0, 1], 16, Class::ExactNu),
        ("SO(10)".to_string(), vec![0, 0, 0, 1, 0], 16, Class::ExactNu),
    ];
    assert_eq!(hits, expect);
    // no hit at dimension 15; no Exact hit anywhere
    assert!(!hits.iter().any(|h| h.2 == 15 || h.3 == Class::Exact));
}

#[test]
fn g1_every_group_below_rank_four_is_excluded_by_rank() {
    for r in census().iter().filter(|r| r.rank < 4) {
        assert!(r.gen.is_none());
    }
}

#[test]
fn smallest_group_is_so10() {
    let hit_dims: Vec<usize> = census().iter().filter(|r| r.is_hit()).map(|r| r.gdim).collect();
    assert_eq!(hit_dims.iter().min(), Some(&45));
    println!("group dimensions among the hits: {:?}", { let mut v = hit_dims.clone(); v.sort(); v.dedup(); v });
}

// ---------------------------------------------------------------- SU(5) (stake G2)

#[test]
fn g2_su5_holds_a_generation_only_as_five_bar_plus_ten() {
    let a4 = alg('A', 4);
    let ms = multisets(&a4, 16);
    println!("SU(5) multisets of total dimension <= 16: {}", ms.len());
    let mut with_gen: Vec<(Vec<i128>, Option<i128>, Class)> = ms
        .iter()
        .filter_map(|m| m.gen.as_ref().filter(|g| g.best.gens == 1 && g.best.class != Class::Superset).map(|g| {
            let mut d: Vec<i128> = m.reps.iter().map(|h| a4.weyl_dim(h)).collect();
            d.sort();
            (d, m.anomaly, g.best.class)
        }))
        .collect();
    with_gen.sort();
    for w in &with_gen {
        println!("SU(5) generation set: dims {:?} anomaly {:?} {:?}", w.0, w.1, w.2);
    }
    // 5bar + 10 and its conjugate 5 + 10bar, with and without one singlet; all with anomaly zero
    assert_eq!(with_gen.len(), 4);
    assert!(with_gen.iter().all(|w| w.1 == Some(0)));
    assert!(with_gen.iter().any(|w| w.0 == vec![5, 10] && w.2 == Class::Exact));
    assert!(with_gen.iter().any(|w| w.0 == vec![1, 5, 10] && w.2 == Class::ExactNu));
    // no single irreducible representation of SU(5) is among them
    assert!(with_gen.iter().all(|w| w.0.len() >= 2));
    // and none of dimension at most 16 holds a generation (as Superset or otherwise) in one irreducible representation
    assert!(ms.iter().filter(|m| m.reps.len() == 1).all(|m| m.gen.as_ref().map_or(true, |g| g.best.gens != 1)));
}

// ---------------------------------------------------------------- the plants (stake P1 to P4)

#[test]
fn plant_real_and_pseudoreal_are_rejected_by_the_chirality_gate() {
    let rows = census();
    let find = |g: &str, hw: &[i64]| rows.iter().find(|r| r.group == g && r.hw == hw).unwrap();
    assert_eq!(find("D5", &[1, 0, 0, 0, 0]).kind, Kind::Real); // SO(10) 10
    assert_eq!(find("A1", &[1]).kind, Kind::Pseudoreal); // SU(2) doublet
    assert!(!find("D5", &[1, 0, 0, 0, 0]).is_hit());
    assert!(!find("A1", &[1]).is_hit());
    // the SU(5) adjoint 24 is real
    assert_eq!(find("A4", &[1, 0, 0, 1]).kind, Kind::Real);
}

#[test]
fn plant_nonzero_anomaly_is_rejected_by_the_anomaly_gate() {
    let rows = census();
    let find = |hw: &[i64]| rows.iter().find(|r| r.group == "A4" && r.hw == hw).unwrap();
    for (hw, idx) in [(vec![0, 1, 0, 0], 1), (vec![0, 0, 0, 1], -1), (vec![2, 0, 0, 0], 9)] {
        let r = find(&hw);
        assert_eq!(r.anomaly, Some(idx));
        assert!(!r.is_hit());
    }
}

#[test]
fn plant_the_adjoint_never_branches_to_a_generation_in_su5_and_so10() {
    for (k, n) in [('A', 4), ('D', 5)] {
        let a = alg(k, n);
        let ad = a.adjoint();
        let rows = analyse_group(&a, 0.0, true, &[ad]);
        let r = rows.iter().find(|r| r.dim as usize == 2 * a.pos.len() + a.rank).unwrap();
        assert!(r.gen.is_none(), "{} adjoint holds a generation", a.name);
        println!("adjoint of {}: dim {}, kind {:?}, no generation", common_name(&a.name), r.dim, r.kind);
    }
}

// CORRECTION to the stake (P3): the E6 adjoint 78 = 45 + 1 + 16 + 16bar holds the SO(10) 16 and so a generation
// by content. It is rejected by the chirality gate (it is real), not by the content test.
#[test]
fn plant_the_e6_adjoint_holds_a_generation_by_content_and_is_rejected_by_chirality() {
    let a = alg('E', 6);
    let rows = analyse_group(&a, 0.0, true, &[a.adjoint()]);
    let r = rows.iter().find(|r| r.dim == 78).unwrap();
    let g = r.gen.as_ref().expect("78 contains the 16");
    assert_eq!(r.kind, Kind::Real);
    assert!(!r.is_hit());
    println!("E6 78: real; {} generation(s) by content ({} of {} embeddings): extras {}", g.best.gens, g.n_match, g.n_emb, g.best.extras.len());
}

#[test]
fn plant_a_pseudoreal_representation_that_holds_a_generation_is_rejected_by_chirality() {
    let e7 = alg('E', 7);
    let rows = analyse_group(&e7, 0.0, true, &[vec![0, 0, 0, 0, 0, 0, 1]]);
    let r = rows.iter().find(|r| r.dim == 56).unwrap();
    assert_eq!(r.kind, Kind::Pseudoreal);
    let g = r.gen.as_ref().expect("the 56 holds a generation by content (27 under E6)");
    assert_eq!(g.best.class, Class::Superset);
    assert!(!r.is_hit());
    println!("E7 56: pseudoreal, holds {} generation(s) by content ({} of {} embeddings), rejected by the chirality gate", g.best.gens, g.n_match, g.n_emb);
}

// ---------------------------------------------------------------- G3

#[test]
fn g3_sin2_theta_w_is_three_eighths() {
    let d5 = alg('D', 5);
    let g = one(&d5, &[0, 0, 0, 0, 1]).unwrap();
    assert_eq!(g.best.sin2, Some(Q::new(3, 8)));
    let a4 = alg('A', 4);
    let mut w = wl(&a4, &[0, 0, 0, 1]);
    w.extend(wl(&a4, &[0, 1, 0, 0]));
    let s = generation_in(&a4, &a4.sm_embeddings(), &w, &Algebra::su3su2(), &mut HashMap::new()).unwrap();
    assert_eq!(s.best.sin2, Some(Q::new(3, 8)));
}

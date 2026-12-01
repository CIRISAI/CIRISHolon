//! GENERATIONS1: stakes N1, N2, N3 and the plants of `conformance/unify/GENERATIONS1_STAKE.md`.
//! Run with `-- --nocapture` to see the tables.

use holon_unify::generations::*;

const WALK: Step = Step::Split([0, 1, 2]);

fn label(n: usize) -> String {
    let b = corner_bits(n);
    b.iter().map(|&x| if x { "pi" } else { "0" }).collect::<Vec<_>>().join(",")
}

// ------------------------------------------------------------------ exact arithmetic sanity

#[test]
fn rationals_are_exact_and_the_circle_points_are_unit() {
    assert_eq!(Rat::new(2, 4), Rat::new(1, 2));
    assert_eq!(Rat::new(1, -2), Rat::new(-1, 2));
    assert_eq!(Rat::new(1, 3) + Rat::new(1, 6), Rat::new(1, 2));
    assert_eq!(Rat::new(1, 3) / Rat::new(2, 3), Rat::new(1, 2));
    // the walk is unitary: s^2 + |v|^2 = 1 exactly, at rational points, for every order and the Cayley step
    let t = [Rat::new(1, 2), Rat::new(2, 3), Rat::new(-3, 4)];
    let one = Rat::int(1);
    let mut c = [one; 3];
    let mut s = [one; 3];
    for j in 0..3 {
        let den = one + t[j] * t[j];
        c[j] = (one - t[j] * t[j]) / den;
        s[j] = Rat::int(2) * t[j] / den;
    }
    let mut steps: Vec<Step> = all_orders().into_iter().map(Step::Split).collect();
    steps.push(Step::Cayley);
    for st in steps {
        let (sc, v) = eval_rat(st, c, s);
        assert_eq!(sc * sc + v[0] * v[0] + v[1] * v[1] + v[2] * v[2], one, "{st:?}");
    }
}

#[test]
fn the_dispersion_cos_omega_is_c1c2c3_for_every_order() {
    let c = [Rat::new(3, 5), Rat::new(-5, 13), Rat::new(8, 17)];
    let s = [Rat::new(4, 5), Rat::new(12, 13), Rat::new(15, 17)];
    for o in all_orders() {
        let (sc, _) = eval_rat(Step::Split(o), c, s);
        assert_eq!(sc, c[0] * c[1] * c[2], "order {o:?}");
    }
}

// ------------------------------------------------------------------ N1

#[test]
fn n1_eight_weyl_nodes_four_of_each_chirality() {
    let ns = nodes(WALK);
    println!("\nN1: the nodes of the walk of the record (order 1,2,3)");
    println!("  corner (q1,q2,q3)    eps   chi (effective)   raw sign det J   speed 1");
    for n in &ns {
        println!(
            "  ({:<9})        {:>3}   {:>3}               {:>3}              {}",
            label(super_index(n.corner)),
            if n.eps_pi { "pi" } else { "0" },
            n.chi,
            n.raw_det_sign,
            n.speed_one
        );
    }
    assert_eq!(ns.len(), 8);
    assert_eq!(ns.iter().filter(|n| n.chi == 1).count(), 4);
    assert_eq!(ns.iter().filter(|n| n.chi == -1).count(), 4);
    assert_eq!(ns.iter().map(|n| n.chi).sum::<i64>(), 0, "Nielsen-Ninomiya");
    for e in [false, true] {
        let at: Vec<_> = ns.iter().filter(|n| n.eps_pi == e).collect();
        assert_eq!(at.len(), 4);
        assert_eq!(at.iter().filter(|n| n.chi == 1).count(), 2);
        assert_eq!(at.iter().filter(|n| n.chi == -1).count(), 2);
    }
    assert!(ns.iter().all(|n| n.speed_one), "speed one cell per frame at every node");
}

fn super_index(b: [bool; 3]) -> usize {
    corner_index(b)
}

#[test]
fn n1_chirality_is_the_sign_of_cos_of_the_second_axis_for_every_order() {
    for o in all_orders() {
        let ns = nodes(Step::Split(o));
        assert_eq!(ns.len(), 8);
        for n in &ns {
            let want = if n.corner[o[1]] { -1 } else { 1 };
            assert_eq!(n.chi, want, "order {o:?} corner {:?}", n.corner);
        }
    }
}

#[test]
fn n1_raw_det_sign_agrees_with_loop_md_on_the_eps_zero_corners() {
    // LOOP.md: (0,0,0) +, (pi,pi,0) -, (pi,0,pi) +, (0,pi,pi) -  (det J of v, where s = +1)
    let ns = nodes(WALK);
    for (b, want) in [([false, false, false], 1), ([true, true, false], -1), ([true, false, true], 1), ([false, true, true], -1)] {
        let n = ns.iter().find(|n| n.corner == b).unwrap();
        assert!(!n.eps_pi);
        assert_eq!(n.raw_det_sign, want);
        assert_eq!(n.chi, want);
    }
    // on the eps = pi corners the effective chirality is minus the raw sign
    for n in ns.iter().filter(|n| n.eps_pi) {
        assert_eq!(n.chi, -n.raw_det_sign);
    }
}

#[test]
fn n1_there_are_no_nodes_off_the_corners() {
    // exact rational scan: v = 0 only when every axis is at cos = +-1
    let pts: Vec<(Rat, Rat)> = {
        let mut p = vec![(Rat::int(1), Rat::int(0)), (Rat::int(-1), Rat::int(0))];
        for t in [Rat::new(1, 2), Rat::new(1, 5), Rat::new(3, 2), Rat::new(-2, 7)] {
            let den = Rat::int(1) + t * t;
            p.push(((Rat::int(1) - t * t) / den, Rat::int(2) * t / den));
        }
        p
    };
    for o in all_orders() {
        for &(c0, s0) in &pts {
            for &(c1, s1) in &pts {
                for &(c2, s2) in &pts {
                    let (_, v) = eval_rat(Step::Split(o), [c0, c1, c2], [s0, s1, s2]);
                    let at_corner = s0.is_zero() && s1.is_zero() && s2.is_zero();
                    let v_zero = v.iter().all(|x| x.is_zero());
                    assert_eq!(v_zero, at_corner, "order {o:?}");
                }
            }
        }
    }
}

// ------------------------------------------------------------------ the plants: the naive fermion

#[test]
fn plant_the_naive_fermion_has_8_doublers_in_3d_and_16_in_4d() {
    for (dim, total) in [(1usize, 2usize), (2, 4), (3, 8), (4, 16)] {
        let ns = naive_nodes(dim);
        assert_eq!(ns.len(), total);
        assert_eq!(ns.iter().map(|n| n.1).sum::<i64>(), 0);
        assert_eq!(ns.iter().filter(|n| n.1 == 1).count(), total / 2);
    }
    // by weight (number of pi's): the binomial structure 1, 4, 6, 4, 1 in 4D
    let ns = naive_nodes(4);
    let mut by_w = [0usize; 5];
    for (b, _) in &ns {
        by_w[b.iter().filter(|&&x| x).count()] += 1;
    }
    assert_eq!(by_w, [1, 4, 6, 4, 1]);
    println!("\nPlant: naive fermion doublers 3D = 8, 4D = 16 by weight {by_w:?}");
}

#[test]
fn plant_the_cayley_step_has_8_nodes_all_at_eps_zero() {
    let ns = nodes(Step::Cayley);
    assert_eq!(ns.len(), 8);
    assert!(ns.iter().all(|n| !n.eps_pi && n.speed_one));
    // chirality = prod cos = (-1)^weight
    for n in &ns {
        let w = n.corner.iter().filter(|&&x| x).count();
        assert_eq!(n.chi, if w % 2 == 0 { 1 } else { -1 });
    }
}

// ------------------------------------------------------------------ N2 and N3

#[test]
fn the_walks_exact_group_is_signs_and_shifts_only_order_64() {
    let g = exact_group(WALK);
    println!("\nexact elements of the walk of the record: {}", g.len());
    assert_eq!(g.len(), 64);
    assert!(is_two_group(&g), "no non-trivial permutation is exact");
    // every (sign, shift) combination exists exactly once
    for e in &g {
        assert!(g.iter().filter(|f| f.sign == e.sign && f.shift == e.shift).count() == 1);
    }
}

#[test]
fn the_documented_shift_relations_hold() {
    let g = exact_group(WALK);
    let find = |shift: [bool; 3]| {
        g.iter().find(|e| e.sign == [1, 1, 1] && e.shift == shift).copied().unwrap()
    };
    // U(q + pi e1) = - s1 U s1 : eta -1, tau +1, rotation (proper)
    let e1 = find([true, false, false]);
    assert_eq!((e1.eta, e1.tau), (-1, 1));
    // U(q + pi e3) = - U
    let e3 = find([false, false, true]);
    assert_eq!((e3.eta, e3.tau), (-1, 1));
    // U(q + pi e2) = - s3 U^-1 s3
    let e2 = find([false, true, false]);
    assert_eq!((e2.eta, e2.tau), (-1, -1));
}

#[test]
fn n2_the_orbit_counts_of_the_walk_of_the_record() {
    let g = exact_group(WALK);
    let g0 = orbit_sizes(&g, Group::G0);
    let ce = orbit_sizes(&g, Group::ChiEps);
    let ch = orbit_sizes(&g, Group::Chi);
    let full = orbit_sizes(&g, Group::Full);
    println!("\nN2: orbit sizes of the 8 corners, walk of the record");
    println!("  G0      (fix the walk)            : {} orbits {:?}", g0.len(), g0);
    println!("  G_chi,eps (same chi and eps)      : {} orbits {:?}", ce.len(), ce);
    println!("  G_chi   (same chirality)          : {} orbits {:?}", ch.len(), ch);
    println!("  G_full  (every exact element)     : {} orbits {:?}", full.len(), full);
    for (name, grp) in [("G_chi,eps", Group::ChiEps), ("G_chi", Group::Chi)] {
        for o in orbits(&g, grp) {
            println!("    {name}: {}", o.iter().map(|&n| format!("({})", label(n))).collect::<Vec<_>>().join(" "));
        }
    }
    assert_eq!(g0, vec![1; 8]);
    assert_eq!(ce, vec![2, 2, 2, 2]);
    assert_eq!(ch, vec![4, 4]);
    assert_eq!(full, vec![8]);
    // the chirality-preserving group's orbits are the chirality classes
    let ns = nodes(WALK);
    for o in orbits(&g, Group::Chi) {
        let chis: Vec<i64> = o.iter().map(|&n| ns.iter().find(|x| corner_index(x.corner) == n).unwrap().chi).collect();
        assert!(chis.iter().all(|&c| c == chis[0]));
    }
    // no exact group has 3 orbits
    for grp in [Group::G0, Group::ChiEps, Group::Chi, Group::Full] {
        assert_ne!(orbits(&g, grp).len(), 3);
    }
    // every element's action on the chirality is chi' = chi tau det P
    for e in &g {
        for n in &ns {
            let m = ns.iter().find(|x| corner_index(x.corner) == e.act(corner_index(n.corner))).unwrap();
            assert_eq!(m.chi, n.chi * e.chi_factor());
            assert_eq!(m.eps_pi, n.eps_pi ^ (e.eta == -1));
        }
    }
}

#[test]
fn n3_the_walk_has_no_family_of_size_three_and_the_symmetric_step_has_two_triples() {
    let g = exact_group(WALK);
    let sizes = orbit_sizes(&g, Group::G0);
    assert!(!sizes.contains(&3));
    for grp in [Group::ChiEps, Group::Chi, Group::Full] {
        assert!(!orbit_sizes(&g, grp).contains(&3));
    }
    // the symmetric step: all 48 signed permutations are exact, with the 3-cycles and transpositions among them
    let gc = exact_group(Step::Cayley);
    println!("\nsymmetric (Cayley) step: {} exact elements", gc.len());
    assert!(!is_two_group(&gc));
    let c0 = orbit_sizes(&gc, Group::G0);
    println!("  G0 orbit sizes {:?}", c0);
    assert_eq!(c0, vec![1, 1, 3, 3]);
    // the triples are the weight-1 and weight-2 corners, and chirality is constant on each
    let ns = nodes(Step::Cayley);
    for o in orbits(&gc, Group::G0) {
        let chis: Vec<i64> = o.iter().map(|&n| ns.iter().find(|x| corner_index(x.corner) == n).unwrap().chi).collect();
        assert!(chis.iter().all(|&c| c == chis[0]), "chirality constant on an orbit");
        if o.len() == 3 {
            let w: Vec<usize> = o.iter().map(|&n| corner_bits(n).iter().filter(|&&x| x).count()).collect();
            assert!(w.iter().all(|&x| x == w[0]));
        }
    }
    // N2 does not separate the two walks: the Cayley step also has 2 orbits under G_chi
    assert_eq!(orbit_sizes(&gc, Group::Chi), vec![4, 4]);
    // the walk of the record, by contrast: the weight-1 triple has chiralities (+,-,+) and eps = pi
    let ns = nodes(WALK);
    let t: Vec<(i64, bool)> = [[true, false, false], [false, true, false], [false, false, true]]
        .iter()
        .map(|b| {
            let n = ns.iter().find(|n| n.corner == *b).unwrap();
            (n.chi, n.eps_pi)
        })
        .collect();
    assert_eq!(t, vec![(1, true), (-1, true), (1, true)]);
    let t2: Vec<(i64, bool)> = [[true, true, false], [true, false, true], [false, true, true]]
        .iter()
        .map(|b| {
            let n = ns.iter().find(|n| n.corner == *b).unwrap();
            (n.chi, n.eps_pi)
        })
        .collect();
    assert_eq!(t2, vec![(-1, false), (1, false), (-1, false)]);
}

#[test]
fn plant_all_six_orders_of_the_split_walk_have_only_signs_and_shifts_exact() {
    for o in all_orders() {
        let g = exact_group(Step::Split(o));
        assert_eq!(g.len(), 64, "order {o:?}");
        assert!(is_two_group(&g));
        assert_eq!(orbit_sizes(&g, Group::G0), vec![1; 8]);
        assert_eq!(orbit_sizes(&g, Group::Chi), vec![4, 4]);
        assert_eq!(orbit_sizes(&g, Group::Full), vec![8]);
        // the chirality classes are the two halves cut by the second axis of the order
        let ns = nodes(Step::Split(o));
        for orb in orbits(&g, Group::Chi) {
            let q: Vec<bool> = orb.iter().map(|&n| corner_bits(n)[o[1]]).collect();
            assert!(q.iter().all(|&x| x == q[0]));
            let _ = &ns;
        }
    }
}

#[test]
fn a_wrong_symmetry_is_refused() {
    // plants for the instrument: swapping axes 1 and 2 is NOT exact for the walk of the record, and a
    // reflection of one axis without the time relation is not exact either
    let swap = Elem { perm: [1, 0, 2], sign: [1, 1, 1], shift: [false; 3], eta: 1, tau: 1 };
    assert!(!is_exact(WALK, &swap));
    let swap_t = Elem { tau: -1, ..swap };
    assert!(!is_exact(WALK, &swap_t));
    let refl = Elem { perm: [0, 1, 2], sign: [-1, 1, 1], shift: [false; 3], eta: 1, tau: 1 };
    assert!(!is_exact(WALK, &refl));
    let refl_t = Elem { tau: -1, ..refl };
    assert!(is_exact(WALK, &refl_t));
    let id = Elem { perm: [0, 1, 2], sign: [1, 1, 1], shift: [false; 3], eta: 1, tau: 1 };
    assert!(is_exact(WALK, &id));
}

// ------------------------------------------------------------------ the other routes to three

#[test]
fn anomaly_cancellation_does_not_force_three() {
    for k in 1..=8 {
        assert!(k_generations_anomaly_free(k), "{k} generations");
    }
}

#[test]
fn kobayashi_maskawa_needs_three() {
    let rows: Vec<(u64, u64, u64)> = (1..=6).map(|n| (n, mixing_angles(n), mixing_phases(n))).collect();
    println!("\nKM: n, angles, phases = {rows:?}");
    assert_eq!(rows, vec![(1, 0, 0), (2, 1, 0), (3, 3, 1), (4, 6, 3), (5, 10, 6), (6, 15, 10)]);
    assert_eq!(smallest_n_with_cp_phase(), 3);
    for n in 1..=10u64 {
        assert_eq!(mixing_phases(n), (n - 1) * n.saturating_sub(2) / 2);
    }
}

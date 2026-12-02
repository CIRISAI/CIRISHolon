use holon_unify::lorentz::{self, M2};
use holon_unify::lorentz3::*;

fn mn(a: M2, b: M2) -> f64 {
    let r = a.sub(b);
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

fn frac(x: f64) -> f64 {
    x - x.floor()
}

fn moms(c: [f64; 3], scale: f64) -> Vec<[f64; 3]> {
    (0..20).map(|i| {
        let x = (i + 1) as f64;
        [0, 1, 2].map(|j| scale * (std::f64::consts::TAU * frac(c[j] * x + 0.1234 * j as f64) - std::f64::consts::PI))
    }).collect()
}

fn ks() -> Vec<[f64; 3]> {
    moms([0.6180339887, 0.4142135623, 0.7320508075], 1.0)
}
fn qs() -> Vec<[f64; 3]> {
    moms([0.2360679775, 0.3166247903, 0.5811388300], 0.37)
}

#[test]
fn t1_walk_matrix_is_frame() {
    for k in ks() {
        assert!(mn(walk_matrix(&frame_list(), k), lorentz::frame(k)) < 1e-14);
    }
}

#[test]
fn t2_vertices_match_lorentz() {
    let fl = frame_list();
    for (k, q) in ks().into_iter().zip(qs()) {
        for a in 0..3 {
            assert!(mn(vertex_spatial_l(&fl, a, q, k), lorentz::vertex_spatial(a, q, k)) < 1e-13);
        }
        assert!(mn(vertex_phi_l(&fl, k), lorentz::vertex_phi(k)) < 1e-13);
        assert!(mn(vertex_phi_frame(&fl, 0, q, k), lorentz::vertex_phi(k)) < 1e-13);
    }
}

/// `contact_spatial_pair` is private. At `q = 0` the pair term is `(sum_s d_s)^2 U = d^2 U / d k_a^2` (same-slot second derivatives plus
/// both orderings of every cross pair), checked against a central finite difference of the walk matrix; and the pair term is even in `q`.
#[test]
fn t3_contact_is_second_derivative_and_even() {
    for list in [frame_list(), beat_list()] {
        for k in ks().into_iter().take(8) {
            for a in 0..3 {
                let h = 1e-4;
                let (mut kp, mut km) = (k, k);
                kp[a] += h;
                km[a] -= h;
                let u0 = walk_matrix(&list, k);
                let fd = walk_matrix(&list, kp).add(walk_matrix(&list, km)).sub(u0.add(u0)).sc(lorentz::C::new(1.0 / (h * h), 0.0));
                assert!(mn(contact_pair_l(&list, a, [0.0; 3], k), fd) < 1e-5);
            }
        }
        for (k, q) in ks().into_iter().zip(qs()) {
            for a in 0..3 {
                let nq = [-q[0], -q[1], -q[2]];
                assert!(mn(contact_pair_l(&list, a, q, k), contact_pair_l(&list, a, nq, k)) < 1e-12);
            }
        }
    }
}

#[test]
fn t4_ward_per_substep() {
    for list in [frame_list(), beat_list()] {
        for (k, q) in ks().into_iter().zip(qs()) {
            assert!(ward_residual_l(&list, q, k) < 1e-12);
        }
    }
}

#[test]
fn t5_ward_per_axis() {
    for (k, q) in ks().into_iter().zip(qs()) {
        assert!(ward_residual_axis_l(&frame_list(), q, k) < 1e-12);
    }
    let k = [0.83, -1.27, 0.41];
    let d = [0.8, -0.6, 0.7];
    let mut prev = None;
    for eps in [0.1, 0.2, 0.4] {
        let r = ward_residual_axis_l(&beat_list(), [eps * d[0], eps * d[1], eps * d[2]], k);
        match prev {
            Some(p) => println!("beat axis-Ward residual at |q|~{eps}: {r:.6e}  ratio to previous {:.4}", r / p),
            None => println!("beat axis-Ward residual at |q|~{eps}: {r:.6e}"),
        }
        prev = Some(r);
    }
}

#[test]
fn t6_screw() {
    let mut ctrl: f64 = 0.0;
    let cl = control_list();
    for k in ks() {
        assert!(screw_residual(k) < 1e-13, "screw residual {}", screw_residual(k));
        ctrl = ctrl.max(screw_residual_list(&cl, k));
    }
    println!("control screw residual, largest over test momenta: {ctrl:.4}");
    assert!(ctrl > 0.1);
}

#[test]
fn t7_beat_at_zero_and_speed() {
    let b = beat_list();
    assert!(mn(walk_matrix(&b, [0.0; 3]), M2::id()) < 1e-15); // +identity (every rotation is the identity)
    let k = 1e-3;
    let mut sp = [0.0; 3];
    for a in 0..3 {
        let mut kv = [0.0; 3];
        kv[a] = k;
        sp[a] = omega_of(walk_matrix(&b, kv)) / k;
        assert!((sp[a] - 3.0).abs() < 1e-6, "axis {a}: {}", sp[a]);
    }
    assert!((sp[0] - sp[1]).abs() < 1e-6 && (sp[1] - sp[2]).abs() < 1e-6);
}

#[test]
fn t8_plant_dropped_insertion() {
    for list in [frame_list(), beat_list()] {
        let mut worst: f64 = 0.0;
        for (k, q) in ks().into_iter().zip(qs()) {
            worst = worst.max(ward_residual_l_opt(&list, q, k, Some(2)));
        }
        assert!(worst > 1e-3, "plant not seen: {worst}");
    }
}

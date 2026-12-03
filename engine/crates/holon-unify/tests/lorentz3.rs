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

// ---------------------------------------------------------------------------------------------------------------------
// Arm F pointwise gates (T9 to T15)
// ---------------------------------------------------------------------------------------------------------------------

use holon_unify::lorentz::Closing;

/// Private pointwise functions of `lorentz.rs` (single frame, Walk::Split), copied verbatim.
mod reference {
    use holon_unify::lorentz::{self, Closing, C, M2};

    const AX: [usize; 5] = [0, 1, 2, 1, 0];
    const AL: [f64; 5] = [0.5, 0.5, 1.0, 0.5, 0.5];

    fn xs(s: usize, c: f64, order: u8) -> M2 {
        let a = AL[s];
        let (cs, sn) = ((a * c).cos(), (a * c).sin());
        let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(AX[s]).sc(C::new(0.0, -sn)));
        match order {
            0 => x,
            1 => M2::sigma(AX[s]).mul(x).sc(C::new(0.0, -a)),
            _ => x.sc(C::new(-a * a, 0.0)),
        }
    }

    fn prod(c: [f64; 5], ord: [u8; 5]) -> M2 {
        let mut r = xs(0, c[0], ord[0]);
        for s in 1..5 {
            r = r.mul(xs(s, c[s], ord[s]));
        }
        r
    }

    fn vs(k: [f64; 3]) -> ([f64; 3], f64) {
        let (c, sn) = ([k[0].cos(), k[1].cos(), k[2].cos()], [k[0].sin(), k[1].sin(), k[2].sin()]);
        ([sn[0] * c[1] * c[2], sn[1] * c[2], sn[2]], c[0] * c[1] * c[2])
    }

    struct Band {
        pu: M2,
        pl: M2,
        lu: C,
        ll: C,
    }

    fn band(k: [f64; 3]) -> Band {
        let (v, s) = vs(k);
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let mut ns = M2::ZERO;
        for a in 0..3 {
            ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
        }
        let h = C::new(0.5, 0.0);
        let w = vn.atan2(s);
        Band { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-w), ll: C::exp_i(w) }
    }

    pub fn sigma_loop(z: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3]) -> M2 {
        let w = lorentz::photon_omega(rho, l);
        let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
        let bk = band(k);
        let sh = (w / 2.0).sin();
        let eiw = C::exp_i(w);
        let emw = C::exp_i(-w);
        let zc = C::new(z, 0.0);
        let (cu, cl) = match closing {
            Closing::Inside => ((zc * eiw - bk.lu).inv().scale(0.25 / sh), (zc * emw - bk.ll).inv().scale(0.25 / sh)),
            Closing::Outside => {
                let g = (w / 2.0).cos();
                let cu = (zc * eiw - bk.lu).inv().scale(0.25 / sh);
                let a = zc * eiw;
                let b = zc * emw;
                let t = (a - bk.ll).inv().scale(1.0 / (2.0 * w.sin())) + (C::I * zc) * ((bk.ll - a) * (bk.ll - b)).inv();
                (cu, t.scale(g))
            }
        };
        let tm = bk.pu.sc(cu).add(bk.pl.sc(cl));
        let mut tot = M2::ZERO;
        let vin0 = lorentz::vertex_phi(p);
        let vout0 = lorentz::vertex_phi(k);
        tot = tot.sub(vout0.mul(tm).mul(vin0));
        for a in 0..3 {
            let vin = lorentz::vertex_spatial(a, [-l[0], -l[1], -l[2]], p);
            let vout = lorentz::vertex_spatial(a, l, k);
            tot = tot.add(vout.mul(tm).mul(vin));
        }
        tot
    }

    pub fn sigma_contact(p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
        let w = lorentz::photon_omega(rho, l);
        let d0 = 0.25 / (w / 2.0).sin();
        let mut tot = lorentz::frame(p).sc(C::new(-0.5, 0.0));
        for a in 0..2 {
            let slots: Vec<usize> = (0..5).filter(|&s| AX[s] == a).collect();
            let (s, sp) = (slots[0], slots[1]);
            let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
            let mut c = [0.0; 5];
            let mut ord = [0u8; 5];
            for t in 0..5 {
                c[t] = if t < s || t > sp { p[AX[t]] } else { pl[AX[t]] };
            }
            c[s] = p[a] + 0.5 * l[a];
            c[sp] = p[a] + 0.5 * l[a];
            ord[s] = 1;
            ord[sp] = 1;
            tot = tot.add(prod(c, ord));
        }
        tot.sc(C::new(d0, 0.0))
    }
}

fn half(v: [f64; 3]) -> [f64; 3] {
    [0.5 * v[0], 0.5 * v[1], 0.5 * v[2]]
}

fn nrm(a: M2) -> f64 {
    mn(a, M2::ZERO)
}

#[test]
fn t9_loop_matches_lorentz_pointwise() {
    let fl = frame_list();
    let z = (-0.3f64).exp();
    let mut worst: f64 = 0.0;
    for (l, q) in ks().into_iter().zip(qs()).take(10) {
        let p = half(q);
        for cl in [Closing::Inside, Closing::Outside] {
            let mine = sigma_loop_l(&fl, z, p, 1.0, cl, l).add(sigma_contact_l(&fl, p, 1.0, l));
            let refv = reference::sigma_loop(z, p, 1.0, cl, l).add(reference::sigma_contact(p, 1.0, l));
            let d = mn(mine, refv);
            worst = worst.max(d);
            assert!(d < 1e-12, "{cl:?} differs by {d} (size {})", nrm(refv));
        }
    }
    println!("T9 max |sigma_l - lorentz| over 10 points, both closings: {worst:.3e}");
}

#[test]
fn t10_ward_frame_resolved() {
    let c = [0.3, -1.1, 0.7, 2.0];
    for list in [frame_list(), beat_list()] {
        let (mut ok, mut bad): (f64, f64) = (0.0, f64::INFINITY);
        for (k, q) in ks().into_iter().zip(qs()) {
            ok = ok.max(ward_residual_frames(&list, q, k, c));
            bad = bad.min(ward_residual_frames_opt(&list, q, k, c, true));
        }
        println!("T10 blocks {}: residual {ok:.3e}, opposite time-link sign (smallest over points) {bad:.3e}", list.len() / 5);
        assert!(ok <= 1e-12);
        assert!(bad > 1e-2);
    }
}

#[test]
fn t11_closings_agree() {
    let z = (-3.0f64 * 0.07).exp();
    for (name, list) in [("frame", frame_list()), ("beat", beat_list()), ("beat_rev", beat_rev_list())] {
        let mut worst: f64 = 0.0;
        for (l, q) in ks().into_iter().zip(qs()).take(10) {
            let p = half(q);
            let i = sigma_loop_l(&list, z, p, 1.0, Closing::Inside, l);
            let o = sigma_loop_l(&list, z, p, 1.0, Closing::Outside, l);
            let d = mn(i, o);
            worst = worst.max(d / (1.0 + nrm(i)));
        }
        println!("T11 {name}: max relative |inside - outside| = {worst:.3e}");
        assert!(worst < 1e-10);
    }
}

#[test]
fn t12_reversal_identity() {
    let (f, r) = (beat_list(), beat_rev_list());
    let mut worst: f64 = 0.0;
    for k in ks() {
        let nk = [-k[0], -k[1], -k[2]];
        let d = mn(walk_matrix(&r, k), walk_matrix(&f, nk).adj());
        worst = worst.max(d);
        assert!((omega_of(walk_matrix(&r, k)) - omega_of(walk_matrix(&f, nk))).abs() < 1e-13);
    }
    println!("T12 max |Rv(k) - P(-k)^-1| over 20 k: {worst:.3e}");
    assert!(worst < 1e-13);
}

#[test]
fn t13_reversal_covariance_printed() {
    let z = (-3.0f64 * 0.07).exp();
    let broken = broken_reversal_list();
    let mut finite = true;
    for (i, (l, q)) in ks().into_iter().zip(qs()).enumerate() {
        let p = half(q);
        let (a, b, m) = reversal_covariance_candidates(z, p, 1.0, l);
        let res = reversal_covariance_residual(z, p, 1.0, l);
        let p6 = reversal_covariance_residual_for(&broken, z, p, 1.0, l);
        println!("T13 point {i:2}: A {a:.3e}  B {b:.3e}  mirror {m:.3e}  G8 (min A,B) {res:.3e}  P6 {p6:.3e}");
        finite &= res.is_finite() && p6.is_finite() && m.is_finite();
    }
    assert!(finite);
}

#[test]
fn t14_plants_change_the_integrand() {
    let z = (-3.0f64 * 0.07).exp();
    let b = beat_list();
    let (mut m1, mut m4, mut m5) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    for (l, q) in ks().into_iter().zip(qs()).take(10) {
        let p = half(q);
        let base = sigma_total_l_opt(&b, z, p, 1.0, Closing::Inside, l, &PlantOpts::default());
        let d1 = nrm(base.sub(sigma_total_l_opt(&b, z, p, 1.0, Closing::Inside, l, &PlantOpts { no_contact: true, ..PlantOpts::default() })));
        let d4 = nrm(base.sub(sigma_total_l_opt(&b, z, p, 1.0, Closing::Inside, l, &PlantOpts { swap_closing: true, ..PlantOpts::default() })));
        let d5 = nrm(base.sub(sigma_total_l_opt(&b, z, p, 1.0, Closing::Inside, l, &PlantOpts { drop_dn: true, ..PlantOpts::default() })));
        println!("T14 P1 {d1:.3e}  P4 {d4:.3e}  P5 {d5:.3e}");
        m1 = m1.min(d1);
        m4 = m4.min(d4);
        m5 = m5.min(d5);
    }
    println!("T14 smallest change: P1 {m1:.3e}  P4 {m4:.3e}  P5 {m5:.3e}");
    assert!(m1 > 1e-6 && m4 > 1e-6 && m5 > 1e-6);
}

#[test]
fn t15_aliased_surface() {
    let b = beat_list();
    let s3 = 1.0 / 3.0f64.sqrt();
    let z = (-3.0f64 * 0.05).exp();
    for dir in [[1.0, 0.0, 0.0], [s3, s3, s3]] {
        let at = |r: f64| [r * dir[0], r * dir[1], r * dir[2]];
        let sig = |r: f64| nrm(sigma_loop_l(&b, z, [0.0; 3], 1.0, Closing::Inside, at(r)));
        let mut prev: Option<(f64, f64)> = None;
        for i in 0..=40 {
            let r = std::f64::consts::PI * i as f64 / 40.0;
            let ph = aliased_phase(&b, at(r));
            println!("T15 dir {dir:?} |l| {r:.4} phase {ph:+.5}");
            if let Some((r0, p0)) = prev {
                if p0 * ph < 0.0 && p0.abs() < 1.0 && ph.abs() < 1.0 {
                    let (mut lo, mut hi, mut flo) = (r0, r, p0);
                    for _ in 0..40 {
                        let mid = 0.5 * (lo + hi);
                        let fm = aliased_phase(&b, at(mid));
                        if fm * flo > 0.0 {
                            lo = mid;
                            flo = fm;
                        } else {
                            hi = mid;
                        }
                    }
                    let rc = 0.5 * (lo + hi);
                    println!("T15 dir {dir:?} sign change at |l| = {rc:.6}: |sigma_loop_l| there {:.4e}, at |l|+0.05 {:.4e}", sig(rc), sig(rc + 0.05));
                }
            }
            prev = Some((r, ph));
        }
    }
}

#[test]
fn t16_fast_integrand_matches_slow() {
    use holon_unify::lorentz::Closing;
    let lists = [frame_list(), beat_list(), beat_rev_list(), control_list()];
    let names = ["frame", "beat", "rev", "control"];
    let plants = [Plant::None, Plant::NoContact, Plant::DropDn];
    let (kk, qq) = (ks(), qs());
    let mut worst = 0.0f64;
    for i in 0..12 {
        let list = &lists[i % 4];
        let closing = if (i / 4) % 2 == 0 { Closing::Inside } else { Closing::Outside };
        let plant = plants[i % 3];
        let p = if i == 0 { [0.0; 3] } else { qq[i] };
        let l = kk[i];
        let nb = frame_blocks(list).len() as f64;
        let z = (-nb * 0.1).exp();
        let slow = sigma_total_l_opt(list, z, p, 1.0, closing, l, &plant.opts());
        let fast = sigma_point_fast(list, z, p, 1.0, closing, l, plant);
        let rel = mn(slow, fast) / mn(slow, M2::ZERO).max(1e-300);
        println!("T16 point {i} list {} closing {:?} plant {} |slow| {:.4e} rel diff {:.3e}", names[i % 4], closing, plant.name(), mn(slow, M2::ZERO), rel);
        worst = worst.max(rel);
    }
    println!("T16 max relative difference {worst:.3e}");
    assert!(worst <= 1e-12);
}

#[test]
fn t17_parallel_cubature_matches_sequential() {
    let f = |l: [f64; 3]| -> [f64; 2] {
        [(l[0] + 0.3).sin() * l[1].cos() + 1.0 + 0.1 * l[2] * l[2], (-(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]) / 2.0).exp() + 0.2 * (l[0] * l[2]).cos()]
    };
    let centres = [[0.0, 0.0, 0.0], [1.0, 0.5, 0.0]];
    let seq = lorentz::integrate_with_balls(&f, &centres, 0.4, 1e-4, 20);
    let mut bits: Option<[u64; 2]> = None;
    for th in [1usize, 4, 16] {
        let par = integrate_with_balls_par_n(&f, &centres, 0.4, 1e-4, 20, th);
        let rel: Vec<f64> = (0..2).map(|n| (par.value[n] - seq.value[n]).abs() / seq.value[n].abs().max(1e-300)).collect();
        println!("T17 threads {th}: seq {:?} par {:?} rel {:?} boxes seq {} par {} capped seq {} par {}", seq.value, par.value, rel, seq.boxes, par.boxes, seq.capped, par.capped);
        assert!(rel.iter().all(|&r| r <= 1e-13));
        assert_eq!(seq.boxes, par.boxes);
        assert_eq!(seq.capped, par.capped);
        let b = [par.value[0].to_bits(), par.value[1].to_bits()];
        match bits {
            None => bits = Some(b),
            Some(b0) => assert_eq!(b0, b, "parallel value must be bitwise identical across thread counts"),
        }
    }
}

#[test]
#[ignore]
fn t18_big_a_fast_frame_mu_0p2() {
    let (re, im) = big_a_l_fast(&frame_list(), 0.2, 1.0, &lorentz::Opts::default(), 1e-5, Plant::None);
    println!("T18 big_a_l_fast frame mu 0.2 tol 1e-5: {re:.13e} imag {im:.3e} (reference 0.1585553311486)");
    assert!((re - 0.1585553311486).abs() < 1e-10);
}

/// Diagnostic (reported only): the integrand's trace along a fixed line in `l`, for the single frame, three equal frames and the beat,
/// at two `mu`. A feature whose height grows as `mu` falls is a near-pole; the three-equal-frames list must show none the frame lacks.
#[test]
fn t19_line_scan_frame_triple_beat() {
    let dir = [0.62, 0.55, 0.56];
    for (name, list) in [("frame", frame_list()), ("triple", triple_list()), ("beat", beat_list())] {
        let nf = (list.len() / 5) as f64;
        for mu in [0.2, 0.05, 0.0125] {
            let z = (-nf * mu).exp();
            let (mut big, mut at, mut sum, mut im) = (0.0f64, 0.0, 0.0, 0.0f64);
            let n = 4000;
            for i in 1..n {
                let t = 0.05 + (5.3 - 0.05) * i as f64 / n as f64;
                let l = [dir[0] * t, dir[1] * t, dir[2] * t];
                let m = sigma_point_fast(&list, z, [0.0; 3], 1.0, Closing::Inside, l, Plant::None);
                let tr = m.m[0][0] + m.m[1][1];
                let a = (tr.re * tr.re + tr.im * tr.im).sqrt();
                sum += a;
                if tr.im.abs() > im { im = tr.im.abs(); }
                if a > big { big = a; at = t; }
            }
            println!("T19 {name:6} mu {mu:<7} max |tr| {big:.4e} at t = {at:.4}  mean |tr| {:.4e}  max |Im tr| {im:.3e}", sum / n as f64);
        }
    }
}

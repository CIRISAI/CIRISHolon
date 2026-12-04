//! LORENTZ-3D pointwise gates of `LORENTZ3D_STAKE.md` section 2.0 (and the pointwise gates of 2.1, 2.2), with the plants asserted to fail by the stake's margins.
//! Written without being run. No integral over any region is taken here. The fixed points are drawn from the repository's LCG with the stake's recipe
//! (uniform in the cube, `0.25 < |l| < 0.95`, `s(l/2) > 0.1`); the stake's numpy stream (seed 20261203) is not reproduced, the bars are the stake's.

use holon_unify::lorentz::{Closing, C, M2};
use holon_unify::lorentz2::{self, comps4, half_tr, inv2, su2_angle, YOpts};
use holon_unify::lorentz3::*;
use holon_unify::lorentz3d::*;
use std::f64::consts::PI;

fn mx(m: M2) -> f64 {
    let mut r = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            r = r.max(m.m[i][j].norm2().sqrt());
        }
    }
    r
}

fn neg(l: [f64; 3]) -> [f64; 3] {
    [-l[0], -l[1], -l[2]]
}

fn half(l: [f64; 3]) -> [f64; 3] {
    [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]
}

fn pts_f(n: usize, seed: u64) -> Vec<[f64; 3]> {
    sample_f(&beat_list(), n, &mut Lcg3(seed))
}

fn arm_p() -> YOpts3 {
    YOpts3::default()
}

fn pp0() -> YOpts3 {
    YOpts3 { photino_def: PhDef::UniformRoot, ..YOpts3::default() }
}

fn pp0b_pairs() -> YOpts3 {
    YOpts3 { photino_sign: Label::Reflected, ..YOpts3::default() }
}

fn pp0b_uniform() -> YOpts3 {
    YOpts3 { photino_sign: Label::Reflected, photino_def: PhDef::UniformRoot, ..YOpts3::default() }
}

fn pp0c() -> YOpts3 {
    YOpts3 { photino_def: PhDef::Squares, ..YOpts3::default() }
}

fn pp10() -> YOpts3 {
    YOpts3 { sites: Sites::BeatOnly { block: 0 }, ..YOpts3::default() }
}

fn worst_shift(o: &YOpts3, n: usize) -> f64 {
    let list = beat_list();
    sample_gate1(&list, n, 20261204).into_iter().map(|(z, p, l)| shift_lemma_residual_y(&list, z, p, l, o)).fold(0.0, f64::max)
}

fn worst_cycle(o: &YOpts3) -> f64 {
    let list = beat_list();
    pts_f(8, 20261203).into_iter().map(|l| cycle_summed_y(&list, l, o, 1e-3).0).fold(0.0, f64::max)
}

// ---------------------------------------------------------------------------------------------------------------------
// GY-S1, GY-S2, GY-S3
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn gy_s1_the_selectron_unfolds_the_beat_resolvent() {
    let mut r = Lcg3(0x51);
    for list in [beat_list(), triple_list(), frame_list(), control_list()] {
        for _ in 0..500 {
            let k = [r.s(PI), r.s(PI), r.s(PI)];
            let z = 0.2 + 0.79 * r.u();
            let (a, b) = selectron_s1_residual(&list, k, z);
            let scale = 1.0f64.max(z + 1.0 / z);
            assert!(a <= 1e-11 * scale, "S1 product: {a:e} at {k:?}");
            assert!(b <= 1e-11 * scale * scale, "S1 determinant: {b:e} at {k:?}");
        }
    }
}

#[test]
fn gy_s2_the_photino_band_is_the_photons() {
    let list = beat_list();
    let mut worst = [0.0f64; 5];
    for l in pts_f(60, 0x52) {
        let r = photino_s2_residuals(&list, l, &arm_p());
        for i in 0..5 {
            worst[i] = worst[i].max(r[i]);
        }
    }
    for i in 0..5 {
        assert!(worst[i] <= 1e-12, "S2 clause {i} for arm P: {:e}", worst[i]);
    }
    // PP0c: the per-frame squares are not conjugate to W^-1 and their band phase differs from w_B (stake: up to 4.9e-3 inside F)
    let mut sq = 0.0f64;
    let mut pp1 = 0.0f64;
    let mut pp8 = 0.0f64;
    for l in pts_f(60, 0x53) {
        sq = sq.max(photino_s2_residuals(&list, l, &pp0c())[3]);
        pp1 = pp1.max(photino_s2_residuals(&list, l, &YOpts3 { photino_electron: true, ..YOpts3::default() })[3]);
        pp8 = pp8.max(photino_s2_residuals(&list, l, &YOpts3 { photino_clock: PhClock::Beat, ..YOpts3::default() })[4]);
    }
    assert!(sq > 1e-5, "PP0c must fail the band clause: {sq:e}");
    assert!(pp1 > 1e-3, "PP1 (photino with the electron's dispersion) must fail the band clause: {pp1:e}");
    assert!(pp8 > 1e-3, "PP8 (photino on the beat clock) must fail the band clause: {pp8:e}");
}

fn block_of(list: &[Sub], i: usize, k: [f64; 3]) -> M2 {
    let (s, e) = frame_blocks(list)[i];
    walk_matrix(&list[s..e], k)
}

#[test]
fn gy_s3_the_free_vector_multiplet_arm_a() {
    let list = beat_list();
    let nb = 3usize;
    let mut r = Lcg3(0x53);
    for l in pts_f(100, 0x54) {
        let o = YOpts3::arm_a();
        let steps = photino_steps(&list, l, &o);
        assert_eq!(steps.len(), nb);
        for c in 0..nb {
            // M_c = a_{2c+5} ... a_{2c}, a_i = B_{i mod 3}(l/2)^-1, later on the left
            let mut m = M2::id();
            for i in 0..2 * nb {
                m = block_of(&list, (2 * c + i) % nb, half(l)).adj().mul(m);
            }
            let w = steps[c][0];
            let w3 = w.mul(w).mul(w);
            assert!(mx(w3.sub(m)) <= 1e-12, "W_c^3 = M_c: {:e}", mx(w3.sub(m)));
            let (_, wb) = photino_beat(&list, l);
            assert!((su2_angle(w) * nb as f64 - wb).abs() <= 1e-12, "angle of W_c is w_B/3");
            // Z_ph (zeta - W)^-1 = (1 - W^-1/zeta) Z_ph/(zeta + 1/zeta - 2 cos w)
            let zeta = C::new(0.3 + 1.7 * r.u(), r.s(1.0));
            let lhs = inv2(M2::id().sc(zeta).sub(w));
            let cw = (su2_angle(w)).cos();
            let rhs = M2::id().sub(w.adj().sc(zeta.inv())).sc((zeta + zeta.inv() - C::new(2.0 * cw, 0.0)).inv());
            assert!(mx(lhs.sub(rhs)) <= 1e-11 * (1.0 + mx(lhs)), "S3 identity");
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// Section 2.0
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn gate1_shift_lemma_arm_p_arm_a_and_the_plants() {
    assert!(worst_shift(&arm_p(), 20) <= 1e-12, "arm P: {:e}", worst_shift(&arm_p(), 20));
    assert!(worst_shift(&YOpts3::arm_a(), 20) <= 1e-12, "arm A");
    assert!(worst_shift(&pp0c(), 20) <= 1e-12, "PP0c (per-frame squares) is covariant and passes gate 1");
    for off in 1..6 {
        let o = YOpts3 { photino_def: PhDef::Pairs { offset: off }, ..YOpts3::default() };
        assert!(worst_shift(&o, 6) <= 1e-12, "arm P offset {off}");
    }
    // the plants: above 1e-6 (REPORT: 5.3e-2, 6.6e-2 / 1.0e-2, 0.2 to 0.9)
    let a = worst_shift(&pp0(), 20);
    let b1 = worst_shift(&pp0b_pairs(), 20);
    let b2 = worst_shift(&pp0b_uniform(), 20);
    let c = worst_shift(&pp10(), 20);
    assert!(a > 1e-6, "PP0 must fail gate 1: {a:e}");
    assert!(b1 > 1e-6, "PP0b (pair factorisation of W_P(-l)) must fail gate 1: {b1:e}");
    assert!(b2 > 1e-6, "PP0b (uniform root of W_P(-l)) must fail gate 1: {b2:e}");
    assert!(c > 1e-6, "PP10 must fail gate 1: {c:e}");
    // without the Z^-1, Z factors 0.26, with plain conjugation 1.9 (the stake's sample); here only that both are large
    let list = beat_list();
    let mut v = [0.0f64; 2];
    for (z, p, l) in sample_gate1(&list, 6, 20261204) {
        let r = shift_lemma_variants_y(&list, z, p, l, &arm_p());
        v[0] = v[0].max(r[1]);
        v[1] = v[1].max(r[2]);
    }
    assert!(v[0] > 1e-2 && v[1] > 1e-2, "the lemma needs the factors and the conjugation: {v:?}");
}

#[test]
fn gate2_cycle_summed_axes() {
    let p = worst_cycle(&arm_p());
    assert!(p <= 1e-10, "arm P spread {p:e}");
    assert!(worst_cycle(&YOpts3::arm_a()) <= 1e-10, "arm A spread");
    let a = worst_cycle(&pp0());
    let c = worst_cycle(&pp10());
    assert!(a > 1e-6, "PP0 must fail gate 2: {a:e}");
    assert!(c > 1e-6, "PP10 must fail gate 2: {c:e}");
}

#[test]
fn gate3_node_condition_t2_and_the_plants_pp3_pp6() {
    let list = beat_list();
    let pts = pts_f(1000, 0x7272);
    for o in [arm_p(), YOpts3::arm_a(), pp0(), pp0c(), pp0b_pairs(), YOpts3 { sel_sign: -1.0, ..YOpts3::default() }] {
        for l in &pts {
            let r = node_residual_y(&list, *l, &o);
            assert!(r <= 1e-13, "T2 at {l:?}: {r:e}");
        }
    }
    // PP6 (contact dropped) fails T2 by nb Z_ph/(2 sin Omega~) divided by the scale
    let o6 = YOpts3 { contact: 0.0, ..YOpts3::default() };
    let worst = pts.iter().map(|l| node_residual_y(&list, *l, &o6)).fold(0.0, f64::max);
    assert!(worst > 1e-2, "PP6 must fail T2: {worst:e}");
    // the loop alone has the scalar part nb Z_ph/(2 sin Omega~) (D4: three vertices per beat)
    for l in pts.iter().take(50) {
        let want = 3.0 * photino_zph(&list, *l, &arm_p()) * selectron_amp(&list, neg(*l), &arm_p());
        let c = half_tr(sigma_y_loop_l(&list, 1.0, [0.0; 3], *l, Closing::Inside, &o6));
        assert!((c.re - want).abs() + c.im.abs() <= 1e-9 * 1.0f64.max(want.abs()), "loop scalar part {c:?} vs {want}");
    }
}

fn y2(o: &YOpts3) -> YOpts {
    YOpts {
        e: o.e,
        after: o.after,
        z_one: o.z_one,
        eps: o.eps,
        contact: o.contact,
        photino_electron: o.photino_electron,
        swap_pole: o.swap_pole,
        sel_sign: o.sel_sign,
        coupling2: o.coupling2,
    }
}

#[test]
fn gate4_nb1_reproduces_lorentz2_sigma_y_pointwise() {
    let list = frame_list();
    let mut r = Lcg3(0x4444);
    let opts = [
        YOpts3::default(),
        YOpts3 { swap_pole: true, ..YOpts3::default() },
        YOpts3 { photino_electron: true, ..YOpts3::default() },
        YOpts3 { sel_sign: -1.0, coupling2: 1.0, ..YOpts3::default() },
        YOpts3 { z_one: true, contact: 0.0, ..YOpts3::default() },
        YOpts3::arm_a(),
        pp0c(),
    ];
    for o in &opts {
        for _ in 0..200 {
            let z = 0.4 + 0.55 * r.u();
            let p = [r.s(0.5), r.s(0.5), r.s(0.5)];
            let l = [r.s(PI), r.s(PI), r.s(PI)];
            if (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() < 0.05 {
                continue;
            }
            for cl in [Closing::Inside, Closing::Outside] {
                // swap_pole acts in the inside form only, as lorentz2's `swap`
                let a = sigma_y_loop_l(&list, z, p, l, cl, o);
                let b = lorentz2::sigma_y_loop(z, p, l, cl, &y2(o));
                let scale = 1.0f64.max(mx(b));
                assert!(mx(a.sub(b)) <= 1e-13 * scale, "loop, {cl:?}, {o:?}: {:e}", mx(a.sub(b)));
            }
            let ca = sigma_y_contact_l(&list, p, l, o);
            let cb = lorentz2::sigma_y_contact(p, l, &y2(o));
            assert!(mx(ca.sub(cb)) <= 1e-13 * 1.0f64.max(mx(cb)), "contact: {:e}", mx(ca.sub(cb)));
            let ta = sigma_y_total_l(&list, z, p, l, o);
            let tb = lorentz2::sigma_y(z, p, l, Closing::Inside, &y2(o));
            assert!(mx(ta.sub(tb)) <= 1e-13 * 1.0f64.max(mx(tb)), "total");
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// GY-R2: the aliasing tie on triple_list() with the weight Z^-J
// ---------------------------------------------------------------------------------------------------------------------

fn mat_c(u: M2, w: C) -> M2 {
    M2::id().sc(w).sub(u)
}

/// `max | G1_b(Z) - (1/3) z^-2 sum_{r^3 = 1} r G1_f(z r) |` at one `(z, p, l)`, `G1 = G0 Sigma G0`.
fn r2_residual(z: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> f64 {
    let tl = triple_list();
    let zb = z * z * z;
    let ub = walk_matrix(&tl, p);
    let g0b = inv2(mat_c(ub, C::new(zb, 0.0)));
    let sb = sigma_y_total_l(&tl, zb, p, l, o);
    let g1b = g0b.mul(sb).mul(g0b);
    let fl = frame_list();
    let uf = walk_matrix(&fl, p);
    let mut acc = M2::ZERO;
    for r in 0..3 {
        let rr = C::exp_i(2.0 * PI * r as f64 / 3.0);
        let w = C::new(z, 0.0) * rr;
        let g0f = inv2(mat_c(uf, w));
        let sf = lorentz2::sigma_y_c(w, p, l, Closing::Inside, &lorentz2::YOpts::default());
        acc = acc.add(g0f.mul(sf).mul(g0f).sc(rr));
    }
    let rhs = acc.sc(C::new(1.0 / (3.0 * z * z), 0.0));
    mx(g1b.sub(rhs))
}

fn r2_points() -> Vec<(f64, [f64; 3], [f64; 3])> {
    vec![
        (0.6, [0.10, -0.05, 0.12], [0.40, -0.30, 0.50]),
        (0.85, [0.10, -0.05, 0.12], [0.40, -0.30, 0.50]),
        (0.6, [-0.20, 0.15, 0.05], [-0.45, 0.20, 0.35]),
        (0.85, [-0.20, 0.15, 0.05], [-0.45, 0.20, 0.35]),
        (0.6, [0.0, 0.0, 0.0], [0.30, 0.45, -0.40]),
        (0.85, [0.0, 0.0, 0.0], [0.30, 0.45, -0.40]),
    ]
}

#[test]
fn gy_r2_aliasing_tie_with_the_weight_z_to_the_minus_j() {
    for (z, p, l) in r2_points() {
        // validity: Omega_f(k) < pi/3 and 3 omega(l/2) < pi/2
        let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
        assert!(omega_of(walk_matrix(&frame_list(), k)) < PI / 3.0);
        assert!(3.0 * omega_of(walk_matrix(&frame_list(), half(l))) < PI / 2.0);
        for o in [arm_p(), YOpts3::arm_a(), pp0(), pp0c()] {
            let r = r2_residual(z, p, l, &o);
            assert!(r <= 1e-10, "R2 residual {r:e} for {o:?}");
        }
    }
}

#[test]
fn gy_r2_plants_fail() {
    let plants = [
        ("PP0d z^-tau", YOpts3 { weight: Weight::ZTau, ..YOpts3::default() }),
        ("PP1 photino_electron", YOpts3 { photino_electron: true, ..YOpts3::default() }),
        ("PP5 eps dropped", YOpts3 { eps: false, ..YOpts3::default() }),
        ("PP6 contact dropped", YOpts3 { contact: 0.0, ..YOpts3::default() }),
        ("PP7 Z_ph = 1", YOpts3 { z_one: true, ..YOpts3::default() }),
        ("PP8 photino beat clock", YOpts3 { photino_clock: PhClock::Beat, ..YOpts3::default() }),
        ("PP9 selectron beat clock", YOpts3 { sel_clock: SelClock::Beat, ..YOpts3::default() }),
    ];
    for (name, o) in plants {
        let worst = r2_points().into_iter().map(|(z, p, l)| r2_residual(z, p, l, &o)).fold(0.0, f64::max);
        assert!(worst > 1e-6, "{name} must fail GY-R2: {worst:e}");
    }
}

#[test]
fn the_wrap_relation_n_delta_minus_3_is_z_inverse_n_delta() {
    let list = beat_list();
    let z = C::new(0.8, 0.0);
    let zbeat = z * z * z;
    for l in pts_f(10, 0x77) {
        let k = [-l[0], -l[1], -l[2]];
        for d in -2i64..=2 {
            let (a, b) = pair_coeffs(&list, z, k, l, d, Closing::Inside, &arm_p());
            let (a3, b3) = pair_coeffs(&list, z, k, l, d - 3, Closing::Inside, &arm_p());
            assert!((a3 - a * zbeat.inv()).norm2().sqrt() <= 1e-10 * (1.0 + a.norm2().sqrt() / zbeat.norm2().sqrt()));
            assert!((b3 - b * zbeat.inv()).norm2().sqrt() <= 1e-10 * (1.0 + b.norm2().sqrt() / zbeat.norm2().sqrt()));
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// G3Y: the closings and the time-domain reference
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn g3y_the_two_closings_agree_and_the_wrong_pole_does_not() {
    let mut r = Lcg3(0x3331);
    for list in [beat_list(), triple_list(), frame_list()] {
        let ls = sample_f(&list, 20, &mut r);
        for l in ls {
            let z = 0.3 + 0.6 * r.u();
            let p = [r.s(0.4), r.s(0.4), r.s(0.4)];
            let a = sigma_y_loop_l(&list, z, p, l, Closing::Inside, &arm_p());
            let b = sigma_y_loop_l(&list, z, p, l, Closing::Outside, &arm_p());
            assert!(mx(a.sub(b)) <= 1e-12 * 1.0f64.max(mx(a)), "inside vs outside {:e}", mx(a.sub(b)));
            let sw = sigma_y_loop_l(&list, z, p, l, Closing::Inside, &YOpts3 { swap_pole: true, ..YOpts3::default() });
            assert!(mx(a.sub(sw)) > 1e-3, "PP4 must differ pointwise: {:e}", mx(a.sub(sw)));
        }
    }
}

#[test]
fn g3y_the_closed_form_equals_the_time_domain_reference() {
    let mut r = Lcg3(0x3332);
    for list in [beat_list(), triple_list(), frame_list()] {
        let nb = frame_blocks(&list).len();
        for l in sample_f(&list, 20, &mut r) {
            let zbeat = 0.3 + 0.3 * r.u();
            let zf = zbeat.powf(1.0 / nb as f64);
            let p = [r.s(0.4), r.s(0.4), r.s(0.4)];
            for o in [arm_p(), YOpts3::arm_a()] {
                let a = sigma_y_total_l(&list, zbeat, p, l, &o);
                let b = sigma_y_ref(&list, C::new(zf, 0.0), p, l, 200, &o);
                assert!(mx(a.sub(b)) <= 1e-10 * 1.0f64.max(mx(a)), "closed vs time domain {:e} on {nb} blocks", mx(a.sub(b)));
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// Section 2.0 gates 6 and 7: the origin, the fold points and the scan
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn gate6_the_origin_degree_minus_three_part() {
    let list = beat_list();
    let r = 1e-4;
    let dirs: [[f64; 3]; 5] = [[0.3006, -0.5010, 0.8116], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.5773502692, 0.5773502692, 0.5773502692], [-0.6, 0.0, 0.8]];
    for d in dirs {
        let nn = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
        let n = [d[0] / nn, d[1] / nn, d[2] / nn];
        let l = [r * n[0], r * n[1], r * n[2]];
        let (a, b) = ab_y(&list, l, &arm_p());
        let r3 = r * r * r;
        assert!((r3 * a + 0.25).abs() <= 1e-6, "r^3 a = {} at {n:?}", r3 * a);
        for j in 0..3 {
            let want = -0.25 * (1.0 - 3.0 * n[j] * n[j]);
            assert!((r3 * (a + b[j]) - want).abs() <= 1e-6, "r^3 g_{j} = {} want {want}", r3 * (a + b[j]));
        }
    }
}

fn fold_points() -> Vec<([f64; 3], [f64; 3])> {
    let mut v = Vec::new();
    for a in 0..3 {
        for s in [1.0, -1.0] {
            let mut c = [0.0; 3];
            c[a] = s * PI / 3.0;
            let mut e_in = [0.0; 3];
            e_in[a] = -s;
            v.push((c, e_in));
        }
    }
    v
}

#[test]
fn gate7_the_six_fold_points_are_not_singular() {
    let list = beat_list();
    let rho = 1e-3;
    for (c, e_in) in fold_points() {
        let a = if c[0] != 0.0 { 0 } else if c[1] != 0.0 { 1 } else { 2 };
        let mut b1 = [0.0; 3];
        b1[(a + 1) % 3] = 1.0;
        let mut b2 = [0.0; 3];
        b2[(a + 2) % 3] = 1.0;
        let s2 = 0.5f64.sqrt();
        for w in [e_in, [s2 * (e_in[0] + b1[0]), s2 * (e_in[1] + b1[1]), s2 * (e_in[2] + b1[2])], [s2 * (e_in[0] + b2[0]), s2 * (e_in[1] + b2[1]), s2 * (e_in[2] + b2[2])]] {
            let l = [c[0] + rho * w[0], c[1] + rho * w[1], c[2] + rho * w[2]];
            assert!(s_band(&list, l) > 0.0, "the ray point is in F");
            let (hz, hp) = y_steps(&list, l, 1.0);
            let h = (rho / 10.0).min(hz).min(hp);
            let g = g_y_h(&list, l, &arm_p(), h, h);
            for j in 0..3 {
                assert!(g[j].abs() <= 1.0, "|g_{j}| = {:e} at {c:?} + rho {w:?}", g[j].abs());
            }
        }
    }
}

#[test]
fn gate7_the_scan_ratio_is_at_least_0_1() {
    let list = beat_list();
    let mut lo = f64::MAX;
    for l in pts_f(2000, 20261205) {
        lo = lo.min(scan_ratio(&list, l));
    }
    assert!(lo >= 0.1, "scan ratio minimum {lo}");
}

// ---------------------------------------------------------------------------------------------------------------------
// Plants that scale or are exact, the free walk, C_Y
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn plants_pp2_and_pp3_scale_the_outputs_exactly() {
    let list = beat_list();
    let mut r = Lcg3(0x2323);
    let base = arm_p();
    let half_c = YOpts3 { coupling2: 1.0, ..base };
    let flip = YOpts3 { sel_sign: -1.0, ..base };
    for l in sample_f(&list, 30, &mut r) {
        let z = 0.5 + 0.45 * r.u();
        let p = [r.s(0.3), r.s(0.3), r.s(0.3)];
        let s0 = sigma_y_total_l(&list, z, p, l, &base);
        let scale = 1.0f64.max(mx(s0));
        assert!(mx(sigma_y_total_l(&list, z, p, l, &half_c).sub(s0.sc(C::new(0.5, 0.0)))) <= 1e-13 * scale);
        assert!(mx(sigma_y_total_l(&list, z, p, l, &flip).add(s0)) <= 1e-13 * scale);
    }
}

#[test]
fn free_walk_gives_exactly_zero() {
    let o = YOpts3 { e: 0.0, ..YOpts3::default() };
    assert_eq!(big_a_zone_y(&frame_list(), 0.2, Closing::Inside, &o, 1e-4), (0.0, 0.0));
    for j in 0..3 {
        assert_eq!(big_b_zone_y(&frame_list(), j, 0.2, Closing::Inside, &o, 1e-4), (0.0, 0.0));
    }
    let pts = vec![([0.3, 0.2, 0.1], 1.0)];
    assert_eq!(big_a_piece_y(&beat_list(), 0.1, &o, &pts).re, 0.0);
    assert_eq!(big_b_piece_y(&beat_list(), 0, 0.1, &o, &pts).re, 0.0);
}

#[test]
fn the_origin_constant_and_its_plants() {
    let c = origin_constant_y(&arm_p());
    assert!((c + 1.0 / (24.0 * PI * PI)).abs() <= 1e-18);
    assert!((origin_constant_y_at(3.0, 1.8, 0.8) - c).abs() <= 1e-15);
    assert!((origin_integral_y(&arm_p()) + PI / 3.0).abs() <= 1e-14);
    // the stake's misses on I_0^Y: sign 2.09, zero 1.05, doubled 1.05, halved 0.52 (raw)
    let i0 = origin_integral_y(&arm_p());
    let miss = |cp: CyPlant| (origin_integral_y(&YOpts3 { c_y: cp, ..YOpts3::default() }) - i0).abs();
    assert!((miss(CyPlant::GaugeSign) - 2.0 * PI / 3.0).abs() <= 1e-12);
    assert!((miss(CyPlant::Zero) - PI / 3.0).abs() <= 1e-12);
    assert!((miss(CyPlant::Doubled) - PI / 3.0).abs() <= 1e-12);
    assert!((miss(CyPlant::Halved) - PI / 6.0).abs() <= 1e-12);
}

#[test]
fn the_components_helper_of_lorentz2_is_the_half_trace_set() {
    // a smoke check that `comps4` and `half_tr` agree on the identity (guards the imports used by the example)
    let c = comps4(M2::id());
    assert!((c[0] - C::ONE).norm2().sqrt() <= 1e-15);
    assert!(half_tr(M2::id()).re == 1.0);
}

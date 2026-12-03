//! Certificates of the time-domain reference `lorentz3_ref` (see its header for the definition).
//! R1 reference == LORENTZ1 on one frame; R2 aliasing identity on three equal frames; R3 the ratio to three times the frame;
//! R4 the reference against `sigma_point_fast` (prints only on the multi-frame lists: this locates the fault).

use holon_unify::lorentz::{self, photon_omega, Closing, C, M2};
use holon_unify::lorentz3::*;
use holon_unify::lorentz3_ref::*;

const T_MAX: usize = 400;

fn mx(m: M2) -> f64 {
    (0..2).flat_map(|i| (0..2).map(move |j| m.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

fn inv2(a: M2) -> M2 {
    let det = a.m[0][0] * a.m[1][1] - a.m[0][1] * a.m[1][0];
    let di = det.inv();
    M2 { m: [[a.m[1][1] * di, -(a.m[0][1] * di)], [-(a.m[1][0] * di), a.m[0][0] * di]] }
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

/// Eight fixed (p, l) pairs; `l` away from the photon node.
fn pts() -> Vec<([f64; 3], [f64; 3])> {
    vec![
        ([0.0, 0.0, 0.0], [0.9, -0.6, 1.3]),
        ([0.0, 0.0, 0.0], [-1.7, 0.8, 0.4]),
        ([0.3, -0.2, 0.5], [0.5, 1.1, -0.7]),
        ([0.3, -0.2, 0.5], [-2.1, -1.4, 2.6]),
        ([-0.4, 0.6, 0.1], [1.9, -2.2, 0.3]),
        ([-0.4, 0.6, 0.1], [0.2, 0.3, -0.5]),
        ([0.7, 0.2, -0.9], [-0.8, -1.5, 1.8]),
        ([0.1, 0.1, 0.1], [2.8, 1.2, -1.9]),
    ]
}

/// LORENTZ1's pointwise self-energy (`sigma_loop` Inside and `sigma_contact`, Walk::Split), copied from `lorentz.rs`, which keeps them private.
mod reference {
    use super::*;
    use std::f64::consts::PI;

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

    struct Band {
        pu: M2,
        pl: M2,
        lu: C,
        ll: C,
    }

    fn band(k: [f64; 3]) -> Band {
        let (c, sn) = ([k[0].cos(), k[1].cos(), k[2].cos()], [k[0].sin(), k[1].sin(), k[2].sin()]);
        let v = [sn[0] * c[1] * c[2], sn[1] * c[2], sn[2]];
        let s = c[0] * c[1] * c[2];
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

    pub fn sigma_loop(z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
        let w = photon_omega(rho, l);
        let k = sub3(p, l);
        let bk = band(k);
        let sh = (w / 2.0).sin();
        let zc = C::new(z, 0.0);
        let cu = (zc * C::exp_i(w) - bk.lu).inv().scale(0.25 / sh);
        let cl = (zc * C::exp_i(-w) - bk.ll).inv().scale(0.25 / sh);
        let tm = bk.pu.sc(cu).add(bk.pl.sc(cl));
        let nl = [-l[0], -l[1], -l[2]];
        let mut tot = M2::ZERO.sub(lorentz::vertex_phi(k).mul(tm).mul(lorentz::vertex_phi(p)));
        for a in 0..3 {
            tot = tot.add(lorentz::vertex_spatial(a, l, k).mul(tm).mul(lorentz::vertex_spatial(a, nl, p)));
        }
        tot
    }

    pub fn sigma_contact(p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
        let w = photon_omega(rho, l);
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
        let _ = PI;
        tot.sc(C::new(d0, 0.0))
    }
}

#[test]
fn r1_reference_equals_lorentz1_on_one_frame() {
    let fl = frame_list();
    let mut worst: f64 = 0.0;
    for mu in [0.3f64, 0.15] {
        let z = (-mu).exp();
        for (p, l) in pts() {
            let want = reference::sigma_loop(z, p, 1.0, l).add(reference::sigma_contact(p, 1.0, l));
            let parts = sigma_ref_parts(&fl, C::new(z, 0.0), p, 1.0, l, T_MAX);
            let got = parts.total();
            let d = mx(got.sub(want));
            println!("R1 mu={mu} p={p:?} l={l:?} |ref - lorentz1| = {d:.3e}  |sigma| = {:.4}  last hole term {:.2e}  particle remainder {:.2e}", mx(want), parts.last_hole, parts.tail_particle);
            worst = worst.max(d);
            assert!(d < 1e-10, "R1 failed: {d:e} at mu={mu} p={p:?} l={l:?}");
        }
    }
    println!("R1 worst {worst:.3e}");
}

/// R2. For three equal frames (`U_triple = U_f^3`), the beat is the frame sampled every third time. With the resolvent
/// `G_f(w) = sum_T w^{-T-1} g(T)`: `(1/3) sum_{r^3=1} (z r) G_f(z r) = sum_n z^{-3n} g(3n)`, and the beat resolvent is
/// `G_b(Z) = sum_n Z^{-n-1} g(3n)`, so, with `Z = z^3`,
///     `G1_b(Z) = (1/3) z^{-2} sum_r r G1_f(z r)`,   `G1 = G0 Sigma G0`, `G0 = (w - U(p))^{-1}`,
/// `Sigma_b = sigma_ref(triple_list, z)` (beat fugacity `z^3`), `Sigma_f = sigma_ref(frame_list, z r)` at complex fugacity.
/// This holds where the beat's bands are the frame's, i.e. `Om_f(k) < pi/3` at the internal momentum `k = p - l`
/// (elsewhere the beat's lower band is the frame's upper band and the two Feynman assignments differ); the points are chosen there
/// and asserted. A point with `Om_f(k) ~ 1.5` is printed, not asserted, to show the swap.
#[test]
fn r2_aliasing_identity_three_equal_frames() {
    let fl = frame_list();
    let tl = triple_list();
    let third = C::new(1.0 / 3.0, 0.0);
    let ks_ps: Vec<([f64; 3], [f64; 3])> = vec![
        ([0.2, -0.1, 0.3], [0.3, 0.4, -0.2]),
        ([0.0, 0.3, -0.2], [-0.5, 0.2, 0.4]),
        ([0.4, 0.1, 0.0], [0.7, -0.3, 0.2]),
    ];
    let zs = [C::new((-0.3f64).exp(), 0.0), C::exp_i(0.35).scale((-0.25f64).exp())];
    let eval = |z: C, p: [f64; 3], l: [f64; 3]| -> (M2, M2) {
        let zb = z * z * z;
        let ub = walk_matrix(&tl, p);
        let g0b = inv2(M2::id().sc(zb).sub(ub));
        let g1b = g0b.mul(sigma_ref(&tl, z, p, 1.0, l, T_MAX)).mul(g0b);
        let mut acc = M2::ZERO;
        for n in 0..3 {
            let r = C::exp_i(2.0 * std::f64::consts::PI * n as f64 / 3.0);
            let zr = z * r;
            let g0f = inv2(M2::id().sc(zr).sub(walk_matrix(&fl, p)));
            let g1f = g0f.mul(sigma_ref(&fl, zr, p, 1.0, l, T_MAX)).mul(g0f);
            acc = acc.add(g1f.sc(r));
        }
        (g1b, acc.sc(third * (z * z).inv()))
    };
    for (p, k) in ks_ps {
        let l = sub3(p, k);
        let om = lorentz::omega(k);
        assert!(om < 0.95, "test point has Om_f(k) = {om}, outside the unswapped region");
        for z in zs {
            let (a, b) = eval(z, p, l);
            let d = mx(a.sub(b));
            println!("R2 z=({:.4},{:.4}) p={p:?} k={k:?} Om_f(k)={om:.3}: |G1_beat - (1/3) z^-2 sum r G1_f| = {d:.3e}  (|G1| = {:.4e})", z.re, z.im, mx(a));
            assert!(d < 1e-9, "R2 failed: {d:e}");
        }
    }
    // not asserted: a point whose internal momentum is where the beat's bands are swapped
    let (p, k) = ([0.1, 0.2, 0.3], [0.0, 0.0, 1.5]);
    let l = sub3(p, k);
    let (a, b) = eval(zs[0], p, l);
    println!("R2 (swapped region, not asserted) Om_f(k)={:.3}: |G1_beat - rhs| = {:.3e}  (|G1| = {:.4e})", lorentz::omega(k), mx(a.sub(b)), mx(a));
}

#[test]
fn r3_triple_against_three_frames_at_p_zero() {
    let fl = frame_list();
    let tl = triple_list();
    let p = [0.0; 3];
    for mu in [0.3f64, 0.15] {
        let z = C::new((-mu).exp(), 0.0);
        for (_, l) in pts().into_iter().take(4) {
            let b = sigma_ref(&tl, z, p, 1.0, l, T_MAX).tr();
            let f = sigma_ref(&fl, z, p, 1.0, l, T_MAX).tr().scale(3.0);
            let ratio = b * f.inv();
            println!(
                "R3 mu={mu} l={l:?} Om_f(k)={:.3}: tr triple = ({:.5e},{:.5e})  3 tr frame = ({:.5e},{:.5e})  ratio = ({:.5},{:.5})",
                lorentz::omega(sub3(p, l)), b.re, b.im, f.re, f.im, ratio.re, ratio.im
            );
            assert!(b.re.is_finite() && b.im.is_finite() && f.re.is_finite() && f.im.is_finite());
        }
    }
}

#[test]
fn r4_reference_against_the_fast_path() {
    let mu = 0.3f64;
    let z = C::new((-mu).exp(), 0.0);
    let lists: Vec<(&str, Vec<Sub>)> = vec![
        ("frame_list", frame_list()),
        ("triple_list", triple_list()),
        ("beat_list", beat_list()),
        ("beat_rev_list", beat_rev_list()),
    ];
    for (name, list) in &lists {
        let nb = frame_blocks(list).len();
        let zb = (-mu * nb as f64).exp();
        for (p, l) in pts() {
            let fast = sigma_point_fast(list, zb, p, 1.0, Closing::Inside, l, Plant::None);
            let r = sigma_ref_parts(list, z, p, 1.0, l, T_MAX);
            let (u, h, c) = (r.particle, r.hole, r.contact);
            let d_tot = mx(fast.sub(u.add(h).add(c)));
            let d_hc = mx(fast.sub(h.add(c)));
            let d_uc = mx(fast.sub(u.add(c)));
            let d_uh = mx(fast.sub(u.add(h)));
            println!(
                "R4 {name} p={p:?} l={l:?}: |fast - ref| = {d_tot:.3e}  [fast - (hole+contact) = {d_hc:.3e}, fast - (particle+contact) = {d_uc:.3e}, fast - (particle+hole) = {d_uh:.3e}]  |ref| = {:.3e}  parts |u|={:.3e} |h|={:.3e} |c|={:.3e}  tr(fast) = ({:.4e},{:.4e}) tr(ref) = ({:.4e},{:.4e})  last hole {:.1e}",
                mx(u.add(h).add(c)), mx(u), mx(h), mx(c), fast.tr().re, fast.tr().im, u.add(h).add(c).tr().re, u.add(h).add(c).tr().im, r.last_hole
            );
            if *name == "frame_list" {
                assert!(d_tot < 1e-10, "fast path and reference differ on the single frame: {d_tot:e}");
            }
        }
    }
}

/// R5. The corrected fast path against the time-domain reference, on every list, at the eight R4 points and three fugacities.
#[test]
fn r5_fast_path_equals_reference() {
    let lists: Vec<(&str, Vec<Sub>)> = vec![
        ("frame_list", frame_list()),
        ("triple_list", triple_list()),
        ("beat_list", beat_list()),
        ("beat_rev_list", beat_rev_list()),
        ("control_list", control_list()),
    ];
    let t_max = 2500usize;
    let mut worst: f64 = 0.0;
    for mu in [0.3f64, 0.15, 0.05] {
        let z = C::new((-mu).exp(), 0.0);
        for (name, list) in &lists {
            let nb = frame_blocks(list).len();
            let zb = (-mu * nb as f64).exp();
            for (p, l) in pts() {
                let fast = sigma_point_fast(list, zb, p, 1.0, Closing::Inside, l, Plant::None);
                let r = sigma_ref_parts(list, z, p, 1.0, l, t_max);
                let d = mx(fast.sub(r.total()));
                println!(
                    "R5 {name} mu={mu} p={p:?} l={l:?}: |fast - ref| = {d:.3e}  |ref| = {:.3e}  convergence: last hole term {:.2e}, particle remainder {:.2e}",
                    mx(r.total()), r.last_hole, r.tail_particle
                );
                worst = worst.max(d);
                assert!(d < 1e-10, "R5 failed on {name}: {d:e} at mu={mu} p={p:?} l={l:?}");
            }
        }
    }
    println!("R5 worst {worst:.3e}");
}

/// R6. Imaginary part of the trace along a line through the photon-momentum space, p = 0, real z below 1.
#[test]
fn r6_imaginary_part_along_a_line() {
    let lists: Vec<(&str, Vec<Sub>)> = vec![("triple_list", triple_list()), ("beat_list", beat_list())];
    let dir = [0.62, 0.55, 0.56];
    let p = [0.0; 3];
    for (name, list) in &lists {
        let nb = frame_blocks(list).len();
        for mu in [0.2f64, 0.05] {
            let zb = (-mu * nb as f64).exp();
            let mut worst = 0.0f64;
            let mut at = 0.0f64;
            let m = 2000usize;
            for i in 0..m {
                let t = 0.05 + (5.3 - 0.05) * (i as f64) / ((m - 1) as f64);
                let l = [dir[0] * t, dir[1] * t, dir[2] * t];
                let tr = sigma_point_fast(list, zb, p, 1.0, Closing::Inside, l, Plant::None).tr();
                if tr.im.abs() > worst {
                    worst = tr.im.abs();
                    at = t;
                }
            }
            println!("R6 {name} mu={mu}: max |Im tr| = {worst:.3e} at t = {at:.4} (l = t * {dir:?})");
        }
    }
}

/// R7. Inside against Outside on `beat_list` at the eight points. Outside returns the Inside value (no independent outside-closing form
/// of the corrected sum is derived), so the printed difference is the identity check of that statement.
#[test]
fn r7_inside_against_outside() {
    let list = beat_list();
    let nb = frame_blocks(&list).len();
    let zb = (-0.3 * nb as f64).exp();
    for (p, l) in pts() {
        let a = sigma_point_fast(&list, zb, p, 1.0, Closing::Inside, l, Plant::None);
        let b = sigma_point_fast(&list, zb, p, 1.0, Closing::Outside, l, Plant::None);
        println!("R7 p={p:?} l={l:?}: |Inside - Outside| = {:.3e}  |Inside| = {:.3e}", mx(a.sub(b)), mx(a));
    }
}

//! LORENTZ2: do the superpartners cancel the electron's one-loop slowing on the walk? Stake: `conformance/unify/LORENTZ2_STAKE.md`.
//! Written before `src/lorentz2.rs`. The fast tests run in the default `cargo test`; the production pieces are `#[ignore]`d and write
//! `conformance/unify/lorentz2_runs/<piece>.txt` (skipped when the file exists), each under 600 s. Summariser: `analyse_lorentz2`.
//!
//! Run one piece:   `L2_PIECE=Y_A_split_mu0.2 cargo test --release -p holon-unify --test lorentz2 -- --ignored production_piece --nocapture`
//! Run all pieces:  `L2_PIECE=all cargo test ...` (stops starting pieces after `L2_BUDGET` seconds, default 420; the rest resume)
//! List the pieces: `cargo test --release -p holon-unify --test lorentz2 -- --ignored list_pieces --nocapture`
//! Summarise:       `cargo test --release -p holon-unify --test lorentz2 -- --ignored analyse_lorentz2 --nocapture`

use holon_unify::lorentz::*;
use holon_unify::lorentz2::*;
use std::collections::HashMap;
use std::f64::consts::PI;
use std::path::{Path, PathBuf};

const FOUR_PI2: f64 = 4.0 * PI * PI;
/// LORENTZ1's gauge numbers (LORENTZ1_RESULTS.md).
const DF_GAUGE_SPLIT: f64 = 0.0775832;
const DF_GAUGE_CAY: f64 = 0.1184977;
/// `1/(8 pi^2)`, the continuum coefficient of `ln(1/mu)` in `A`.
const LOG_CONT: f64 = 1.0 / (8.0 * PI * PI);

// ---------------------------------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------------------------------

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn sym(&mut self, a: f64) -> f64 {
        (2.0 * self.next() - 1.0) * a
    }
    fn zone(&mut self) -> [f64; 3] {
        [self.sym(PI), self.sym(PI), self.sym(PI)]
    }
    fn far(&mut self) -> [f64; 3] {
        loop {
            let l = self.zone();
            if (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() > 0.05 {
                return l;
            }
        }
    }
}

/// Selects a walk for the calling thread and restores the split walk on drop (also on panic).
struct Walking;
impl Walking {
    fn new(w: Walk) -> Walking {
        set_walk(w);
        Walking
    }
}
impl Drop for Walking {
    fn drop(&mut self) {
        set_walk(Walk::Split);
    }
}

fn max_abs(m: M2) -> f64 {
    (0..2).flat_map(|i| (0..2).map(move |j| m.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

fn det2(m: M2) -> C {
    m.m[0][0] * m.m[1][1] - m.m[0][1] * m.m[1][0]
}

fn half3(l: [f64; 3]) -> [f64; 3] {
    [l[0] / 2.0, l[1] / 2.0, l[2] / 2.0]
}

fn neg(l: [f64; 3]) -> [f64; 3] {
    [-l[0], -l[1], -l[2]]
}

fn rand_zeta(r: &mut Rng) -> C {
    C::new(0.3 + r.next(), r.next() - 0.5)
}

// ---------------------------------------------------------------------------------------------------------------------
// S1: the free chiral multiplet (both walks)
// ---------------------------------------------------------------------------------------------------------------------

fn s1_on(walk: Walk) {
    let _g = Walking::new(walk);
    let mut r = Rng(0x5151);
    let (mut res, mut resdet) = (0.0f64, 0.0f64);
    for _ in 0..2000 {
        let k = r.zone();
        let zeta = rand_zeta(&mut r);
        let u = frame(k);
        let om = omega(k);
        let twocos = C::new(2.0 * om.cos(), 0.0);
        // (zeta - U)^-1 = (1 - U^-1/zeta) Dhat,  Dhat = 1/(zeta + 1/zeta - 2 cos omega)
        let lhs = inv2(M2::id().sc(zeta).sub(u));
        let dh = (zeta + zeta.inv() - twocos).inv();
        let rhs = M2::id().sub(u.adj().sc(zeta.inv())).sc(dh);
        res = res.max(max_abs(lhs.sub(rhs)));
        // det(zeta - U) = zeta (zeta + 1/zeta - 2 cos omega)
        let det = det2(M2::id().sc(zeta).sub(u));
        let want = zeta * (zeta + zeta.inv() - twocos);
        resdet = resdet.max((det - want).norm2().sqrt());
    }
    assert!(res <= 1e-12, "S1 resolvent residual {res:e} on {walk:?}");
    assert!(resdet <= 1e-12, "S1 determinant residual {resdet:e} on {walk:?}");
}

#[test]
fn s1_free_chiral_multiplet_split() {
    s1_on(Walk::Split);
}

#[test]
fn s1_free_chiral_multiplet_cayley() {
    s1_on(Walk::Cayley);
}

#[test]
fn the_split_frame_of_the_module_is_the_walk() {
    for k in [[0.3, -1.1, 2.0], [-2.7, 0.4, 0.9], [1.5, 1.5, -0.2], [3.0, -3.0, 1.0]] {
        assert!(max_abs(split_frame(k).sub(frame(k))) < 1e-13);
    }
}

#[test]
fn the_selectron_pair_omega_plus_omega_shifted_by_pi_e3_is_pi() {
    // T1' algebraic premise on the split walk: cos omega(k + pi e3) = -cos omega(k), so arccos(kappa/2) + arccos(-kappa/2) = pi
    let mut r = Rng(77);
    for _ in 0..500 {
        let k = r.zone();
        let k2 = [k[0], k[1], k[2] + PI];
        assert!((omega(k) + omega(k2) - PI).abs() < 1e-12, "{k:?}");
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// S2: the free vector multiplet
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn s2_free_vector_multiplet() {
    let mut r = Rng(0x5252);
    let (mut e_disp, mut e_phase, mut e_inv, mut e_res, mut e_z) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
    for _ in 0..2000 {
        let l = r.zone();
        let wg = photon_omega(1.0, l);
        // omega_g(l) = 2 omega(l/2); the eigenphase of W(l) = U(l/2)^2 is omega_g(l)
        e_disp = e_disp.max((wg - 2.0 * omega(half3(l))).abs());
        let w = photino_w(l);
        e_phase = e_phase.max((su2_angle(w) - wg).abs());
        // W(-l) = W(l)^-1
        e_inv = e_inv.max(max_abs(photino_w(neg(l)).mul(w).sub(M2::id())));
        e_z = e_z.max((photon_z(l) - (wg / 2.0).cos()).abs());
        // Z (zeta - W)^-1 = (1 - W^-1/zeta) Z/(zeta + 1/zeta - 2 cos omega_g)
        let zeta = rand_zeta(&mut r);
        let z = photon_z(l);
        let lhs = inv2(M2::id().sc(zeta).sub(w)).sc(C::new(z, 0.0));
        let dh = (zeta + zeta.inv() - C::new(2.0 * wg.cos(), 0.0)).inv();
        let rhs = M2::id().sub(w.adj().sc(zeta.inv())).sc(dh).sc(C::new(z, 0.0));
        e_res = e_res.max(max_abs(lhs.sub(rhs)));
    }
    assert!(e_disp <= 1e-8, "omega_g = 2 omega(l/2): {e_disp:e}");
    assert!(e_phase <= 1e-8, "eigenphase of W: {e_phase:e}");
    assert!(e_z <= 1e-8, "Z = cos(omega_g/2): {e_z:e}");
    assert!(e_inv <= 1e-12, "W(-l) W(l) = 1: {e_inv:e}");
    assert!(e_res <= 1e-12, "Z resolvent identity: {e_res:e}");
}

#[test]
fn s2_the_photino_is_not_periodic_in_l_as_the_stake_states() {
    let l = [0.7, -1.1, 0.4];
    let w = photino_w(l);
    let s1 = M2::sigma(0);
    let two_pi = 2.0 * PI;
    assert!(max_abs(photino_w([l[0], l[1], l[2] + two_pi]).sub(w)) < 1e-12);
    assert!(max_abs(photino_w([l[0] + two_pi, l[1], l[2]]).sub(s1.mul(w).mul(s1))) < 1e-12);
    assert!(max_abs(photino_w([l[0], l[1] + two_pi, l[2]]).sub(photino_w([l[0], l[1], -l[2]]))) < 1e-12);
    // and it is not 2 pi periodic on axis 0
    assert!(max_abs(photino_w([l[0] + two_pi, l[1], l[2]]).sub(w)) > 1e-3);
}

#[test]
fn plant_p1_photino_with_the_electrons_dispersion_fails_s2() {
    let mut r = Rng(0x1111);
    let mut worst = 0.0f64;
    let mut ok_worst = 0.0f64;
    for _ in 0..20000 {
        let l = r.zone();
        let wg = photon_omega(1.0, l);
        worst = worst.max((su2_angle(split_frame(l)) - wg).abs());
        ok_worst = ok_worst.max((su2_angle(photino_w(l)) - wg).abs());
    }
    assert!(worst > 1.0, "plant P1 must fail S2 by order one (stake: up to 3.1), got {worst}");
    assert!(ok_worst <= 1e-8, "the real photino passes: {ok_worst:e}");
}

// ---------------------------------------------------------------------------------------------------------------------
// T2: the node does not move (after-frame), and the pointwise plants P4, P6, P8
// ---------------------------------------------------------------------------------------------------------------------

/// `(|(1/2) tr Sigma_Y(1, 0; l)|, max(1, 1/sin omega(-l)))`.
fn t2_resid(l: [f64; 3], o: &YOpts) -> (f64, f64) {
    let c = half_tr(sigma_y(1.0, [0.0; 3], l, Closing::Inside, o));
    let om = omega(neg(l));
    (c.norm2().sqrt(), (1.0f64).max(1.0 / om.sin()))
}

fn t2_on(walk: Walk) {
    let _g = Walking::new(walk);
    let o = YOpts::default();
    let mut r = Rng(0x7272);
    for _ in 0..1000 {
        let l = r.far();
        let (res, scale) = t2_resid(l, &o);
        assert!(res <= 1e-13 * scale, "T2 on {walk:?} at {l:?}: {res:e} vs {:e}", 1e-13 * scale);
        // the sigma part is odd under l -> -l (so it integrates to zero)
        let (a, b) = (comps4(sigma_y(1.0, [0.0; 3], l, Closing::Inside, &o)), comps4(sigma_y(1.0, [0.0; 3], neg(l), Closing::Inside, &o)));
        for i in 1..4 {
            let s = (a[i] + b[i]).norm2().sqrt();
            assert!(s <= 1e-9 * scale, "sigma part odd at {l:?}: {s:e}");
        }
    }
}

#[test]
fn t2_the_node_does_not_move_split() {
    t2_on(Walk::Split);
}

#[test]
fn t2_the_node_does_not_move_cayley() {
    t2_on(Walk::Cayley);
}

#[test]
fn the_loop_alone_has_the_scalar_part_z_over_two_sin_omega_and_the_contact_cancels_it() {
    // plant P6 (contact dropped) fails T2 pointwise by exactly Z/(2 sin omega); the contact alone is -Z/(2 sin omega) U(0)
    let o6 = YOpts { contact: 0.0, ..YOpts::default() };
    let mut r = Rng(0x6666);
    let mut worst = 0.0f64;
    let mut big = 0.0f64;
    for _ in 0..1000 {
        let l = r.far();
        let want = photon_z(l) / (2.0 * omega(neg(l)).sin());
        let c = half_tr(sigma_y(1.0, [0.0; 3], l, Closing::Inside, &o6));
        worst = worst.max(((c.re - want).abs() + c.im.abs()) / (1.0f64).max(want.abs()));
        big = big.max(c.norm2().sqrt());
        let k = half_tr(sigma_y_contact([0.0; 3], l, &YOpts::default()));
        assert!((k.re + want).abs() <= 1e-13 * (1.0f64).max(want.abs()));
    }
    assert!(worst <= 1e-9, "loop scalar part is Z/(2 sin omega): {worst:e}");
    assert!(big > 1e-2, "plant P6 must fail T2: {big}");
}

#[test]
fn plant_p8_before_frame_loop_with_the_after_frame_contact_fails_t2() {
    let o = YOpts { after: false, ..YOpts::default() };
    let mut r = Rng(0x8888);
    let (mut worst, mut above) = (0.0f64, 0);
    for _ in 0..1000 {
        let l = r.far();
        let (res, _) = t2_resid(l, &o);
        worst = worst.max(res);
        if res > 1e-6 {
            above += 1;
        }
    }
    assert!(worst > 1e-2, "P8 must fail T2, worst {worst}");
    assert!(above >= 900, "P8 fails T2 at almost every point: {above}/1000");
}

#[test]
fn g3y_the_inside_and_outside_closings_agree_pointwise_and_the_wrong_pole_does_not() {
    // the pole coefficients, as the stake's scratch (z = e^{-0.05 - u}, omega in [0.01, 3.11], w in [0, pi])
    let mut r = Rng(0x4444);
    let (mut agree, mut swapped) = (0.0f64, 0.0f64);
    for _ in 0..1000 {
        let z = (-0.05 - r.next()).exp();
        let om = 0.01 + r.next() * 3.1;
        let w = r.next() * 3.14;
        let (lu, ll) = (C::exp_i(-w), C::exp_i(w));
        let (cu_in, cl_in) = pole_coeffs(z, om, lu, ll, 1.0, Closing::Inside, false);
        let (cu_out, cl_out) = pole_coeffs(z, om, lu, ll, 1.0, Closing::Outside, false);
        let (cu_sw, _) = pole_coeffs(z, om, lu, ll, 1.0, Closing::Inside, true);
        agree = agree.max((cu_in - cu_out).norm2().sqrt()).max((cl_in - cl_out).norm2().sqrt());
        swapped = swapped.max((cu_in - cu_sw).norm2().sqrt());
    }
    assert!(agree <= 1e-12, "inside vs outside: {agree:e}");
    assert!(swapped > 1.0, "plant P4 (wrong contour) must differ (stake: up to 54), got {swapped}");
    // and in the loop itself
    let o = YOpts::default();
    let o4 = YOpts { swap_pole: true, ..YOpts::default() };
    let (mut a2, mut s2) = (0.0f64, 0.0f64);
    for _ in 0..1000 {
        let z = 0.4 + 0.55 * r.next();
        let p = [r.sym(0.5), r.sym(0.5), r.sym(0.5)];
        let l = r.zone();
        let i = sigma_y_loop(z, p, l, Closing::Inside, &o);
        let out = sigma_y_loop(z, p, l, Closing::Outside, &o);
        let sw = sigma_y_loop(z, p, l, Closing::Inside, &o4);
        let scale = (1.0f64).max(max_abs(i));
        a2 = a2.max(max_abs(i.sub(out)) / scale);
        s2 = s2.max(max_abs(i.sub(sw)));
    }
    assert!(a2 <= 1e-12, "loop inside vs outside (relative): {a2:e}");
    assert!(s2 > 1.0, "loop with the wrong pole differs: {s2}");
}

#[test]
fn plants_p2_and_p3_scale_the_outputs_exactly() {
    let base = YOpts::default();
    let half = YOpts { coupling2: 1.0, ..base };
    let flip = YOpts { sel_sign: -1.0, ..base };
    let mut r = Rng(0x2323);
    for _ in 0..200 {
        let (z, p, l) = (0.5 + 0.45 * r.next(), [r.sym(0.4), r.sym(0.4), r.sym(0.4)], r.zone());
        let s0 = sigma_y(z, p, l, Closing::Inside, &base);
        let scale = (1.0f64).max(max_abs(s0));
        assert!(max_abs(sigma_y(z, p, l, Closing::Inside, &half).sub(s0.sc(C::new(0.5, 0.0)))) <= 1e-13 * scale);
        assert!(max_abs(sigma_y(z, p, l, Closing::Inside, &flip).add(s0)) <= 1e-13 * scale);
    }
}

#[test]
fn plant_free_walk_gives_exactly_zero() {
    let o = YOpts { e: 0.0, ..YOpts::default() };
    assert_eq!(big_a_y(0.2, Closing::Inside, &o, 1e-4), (0.0, 0.0));
    for j in 0..3 {
        assert_eq!(big_b_y(j, 0.2, Closing::Inside, &o, 1e-4), (0.0, 0.0));
    }
    let s = sigma_y_int(0.9, [0.0; 3], Closing::Inside, &o, 1e-4);
    assert!(s.comps.iter().all(|c| c.re == 0.0 && c.im == 0.0));
    // delta_f^Y = A - B_j = 0.0 exactly
    assert_eq!(big_a_y(0.2, Closing::Inside, &o, 1e-4).0 - big_b_y(1, 0.2, Closing::Inside, &o, 1e-4).0, 0.0);
}

// ---------------------------------------------------------------------------------------------------------------------
// T1' (premise): the lattice, S = (-1)^{x3}
// ---------------------------------------------------------------------------------------------------------------------

fn mm(a: &[C], b: &[C], n: usize) -> Vec<C> {
    let mut r = vec![C::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik == C::ZERO {
                continue;
            }
            for j in 0..n {
                r[i * n + j] = r[i * n + j] + aik * b[k * n + j];
            }
        }
    }
    r
}

fn mat_max(a: &[C]) -> f64 {
    a.iter().map(|c| c.norm2().sqrt()).fold(0.0, f64::max)
}

#[test]
fn t1_prime_premise_on_a_periodic_4x4x4_lattice_with_random_links_and_a0() {
    // sites (x0, x1, x2) in Z_4^3, index (x0*4 + x1)*4 + x2; spin 2; state index 2*site + spin. A sub-step on axis a is the spin-conditioned
    // hop of one site along a (phase of the link on every hop, the same link variable for the two sub-steps of an axis), S = (-1)^{x2}.
    let (ns, n) = (64usize, 128usize);
    let mut r = Rng(0xA0A0);
    let shift = |x: usize, a: usize, d: i32| -> usize {
        let mut c = [x / 16, (x / 4) % 4, x % 4];
        c[a] = ((c[a] as i32 + d).rem_euclid(4)) as usize;
        (c[0] * 4 + c[1]) * 4 + c[2]
    };
    let phase: Vec<Vec<f64>> = (0..3).map(|_| (0..ns).map(|_| r.next() * 2.0 * PI).collect()).collect();
    let a0: Vec<f64> = (0..ns).map(|_| r.next() * 2.0 * PI).collect();
    let id = M2::id();
    let hop = |a: usize| -> Vec<C> {
        let sg = M2::sigma(a);
        let mut m = vec![C::ZERO; n * n];
        for x in 0..ns {
            let (xp, xm) = (shift(x, a, 1), shift(x, a, -1));
            for so in 0..2 {
                for si in 0..2 {
                    let pp = (id.m[so][si] + sg.m[so][si]).scale(0.5);
                    let pm = (id.m[so][si] - sg.m[so][si]).scale(0.5);
                    m[(xp * 2 + so) * n + x * 2 + si] = m[(xp * 2 + so) * n + x * 2 + si] + C::exp_i(phase[a][x]) * pp;
                    m[(xm * 2 + so) * n + x * 2 + si] = m[(xm * 2 + so) * n + x * 2 + si] + C::exp_i(-phase[a][xm]) * pm;
                }
            }
        }
        m
    };
    let (x0, x1, x2) = (hop(0), hop(1), hop(2));
    // U = A B C B A: axes 0, 1, 2, 1, 0
    let u = mm(&mm(&mm(&mm(&x0, &x1, n), &x2, n), &x1, n), &x0, n);
    let sgn = |i: usize| if ((i / 2) % 4) % 2 == 0 { 1.0 } else { -1.0 };
    // unitarity
    let mut udag = vec![C::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            udag[i * n + j] = u[j * n + i].conj();
        }
    }
    let uu = mm(&udag, &u, n);
    let mut dev = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            let want = if i == j { C::ONE } else { C::ZERO };
            dev = dev.max((uu[i * n + j] - want).norm2().sqrt());
        }
    }
    assert!(dev <= 1e-13, "gauged frame unitary: {dev:e}");
    // ||S U S^-1 + U||
    let mut su = vec![C::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            su[i * n + j] = u[i * n + j].scale(sgn(i) * sgn(j)) + u[i * n + j];
        }
    }
    assert!(mat_max(&su) <= 1e-13, "S U S^-1 + U: {:e}", mat_max(&su));
    // M = Phi U with Phi = exp(-i A0(x)); S M S^-1 = -M
    let mut sm = vec![C::ZERO; n * n];
    for i in 0..n {
        let ph = C::exp_i(-a0[i / 2]);
        for j in 0..n {
            let m_ij = ph * u[i * n + j];
            let m_sij = ph * u[i * n + j].scale(sgn(i) * sgn(j));
            sm[i * n + j] = m_sij + m_ij;
        }
    }
    assert!(mat_max(&sm) <= 1e-13);
    // the selectron's operator K = (T + T^dagger)/2, T = tr_spin U; and [Phi, S] = 0 exactly
    let mut t = vec![C::ZERO; ns * ns];
    for x in 0..ns {
        for y in 0..ns {
            t[x * ns + y] = u[(2 * x) * n + 2 * y] + u[(2 * x + 1) * n + 2 * y + 1];
        }
    }
    let mut k = vec![C::ZERO; ns * ns];
    for x in 0..ns {
        for y in 0..ns {
            k[x * ns + y] = (t[x * ns + y] + t[y * ns + x].conj()).scale(0.5);
        }
    }
    let ssite = |x: usize| if (x % 4) % 2 == 0 { 1.0 } else { -1.0 };
    let mut sk = vec![C::ZERO; ns * ns];
    for x in 0..ns {
        for y in 0..ns {
            sk[x * ns + y] = k[x * ns + y].scale(ssite(x) * ssite(y)) + k[x * ns + y];
        }
    }
    assert!(mat_max(&sk) <= 1e-13, "S K S^-1 + K: {:e}", mat_max(&sk));
    let (mut phi, mut sd) = (vec![C::ZERO; ns * ns], vec![C::ZERO; ns * ns]);
    for x in 0..ns {
        phi[x * ns + x] = C::exp_i(-a0[x]);
        sd[x * ns + x] = C::new(ssite(x), 0.0);
    }
    let (ps, sp) = (mm(&phi, &sd, ns), mm(&sd, &phi, ns));
    assert!(ps.iter().zip(&sp).all(|(a, b)| a == b), "[Phi, S] = 0 exactly");
    // the mode pencil: S L(zeta) S^-1 = -L(-zeta), L(zeta) = Phi zeta + Phi^*/zeta - K
    let zeta = C::new(0.7, 0.4);
    let pencil = |zz: C| -> Vec<C> {
        let mut l = vec![C::ZERO; ns * ns];
        for x in 0..ns {
            for y in 0..ns {
                let mut v = C::ZERO - k[x * ns + y];
                if x == y {
                    v = v + phi[x * ns + x] * zz + phi[x * ns + x].conj() * zz.inv();
                }
                l[x * ns + y] = v;
            }
        }
        l
    };
    let (lp, lm) = (pencil(zeta), pencil(-zeta));
    let mut resid = 0.0f64;
    for x in 0..ns {
        for y in 0..ns {
            let sl = lp[x * ns + y].scale(ssite(x) * ssite(y));
            resid = resid.max((sl + lm[x * ns + y]).norm2().sqrt());
        }
    }
    assert!(resid <= 1e-13, "S L(zeta) S^-1 + L(-zeta): {resid:e}");
}

// ---------------------------------------------------------------------------------------------------------------------
// Scratch reproduction: the integrated loop alone, and A_Y at mu = 0.3 (stake section 5 table and the scratch outputs)
// ---------------------------------------------------------------------------------------------------------------------

#[test]
fn the_contact_integral_reproduces_the_scratch_value_0_140481() {
    // loop alone at (1, 0) integrates to int Z(l)/(2 sin omega(-l)) d^3l/(2 pi)^3 (stake T2: 0.140481)
    let f = |l: [f64; 3]| [photon_z(l) / (2.0 * omega(neg(l)).sin())];
    let c = integrate_with_balls(&f, &[[0.0; 3]], 0.3, 1e-5 * (2.0 * PI).powi(3), 20);
    let v = c.value[0] / (8.0 * PI * PI * PI);
    assert!((v - 0.140481).abs() < 2e-4, "{v}");
}

#[test]
fn a_y_at_mu_0_3_reproduces_the_scratch_estimates() {
    // split after-frame 0.132781 (stake table), Cayley 0.120461 (stake section 5), split before-frame -0.029760 (scratch variants run)
    let a = big_a_y(0.3, Closing::Inside, &YOpts::default(), 1e-4);
    assert!((a.0 - 0.132781).abs() < 5e-4 && a.1.abs() < 1e-8, "split after: {a:?}");
    let b = big_a_y(0.3, Closing::Inside, &YOpts { after: false, ..YOpts::default() }, 1e-4);
    assert!((b.0 + 0.029760).abs() < 5e-4 && b.1.abs() < 1e-8, "split before: {b:?}");
    let _g = Walking::new(Walk::Cayley);
    let c = big_a_y(0.3, Closing::Inside, &YOpts::default(), 1e-4);
    assert!((c.0 - 0.120461).abs() < 5e-4 && c.1.abs() < 1e-8, "cayley after: {c:?}");
}

// ---------------------------------------------------------------------------------------------------------------------
// Production pieces (ignored in the default run). Each writes its own file and is skipped when the file exists.
// ---------------------------------------------------------------------------------------------------------------------

fn conf_dir() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../conformance/unify")
}

fn runs_dir() -> PathBuf {
    let d = conf_dir().join("lorentz2_runs");
    std::fs::create_dir_all(&d).unwrap();
    d
}

#[derive(Clone, Copy, Debug, PartialEq)]
enum Kind {
    A,
    B(usize),
    T2,
}

#[derive(Clone, Debug)]
struct Spec {
    name: String,
    kind: Kind,
    walk: Walk,
    o: YOpts,
    closing: Closing,
    mu: f64,
    tol: f64,
}

const MUS_DESC: [f64; 4] = [0.2, 0.1, 0.05, 0.025];

fn spec(name: String, kind: Kind, walk: Walk, o: YOpts, closing: Closing, mu: f64, tol: f64) -> Spec {
    Spec { name, kind, walk, o, closing, mu, tol }
}

/// Every piece of the stake's section 9 in the order it should be run: stake pieces, then plant pieces.
fn catalogue() -> Vec<Spec> {
    let after = YOpts::default();
    let before = YOpts { after: false, ..YOpts::default() };
    let inside = Closing::Inside;
    let t5 = 1e-5;
    let mut v = vec![
        spec("Y_T2_split".into(), Kind::T2, Walk::Split, after, inside, 0.0, t5),
        spec("Y_T2_cay".into(), Kind::T2, Walk::Cayley, after, inside, 0.0, t5),
        spec("Yb_T2_split".into(), Kind::T2, Walk::Split, before, inside, 0.0, t5),
    ];
    for (tag, walk) in [("split", Walk::Split), ("cay", Walk::Cayley)] {
        for mu in MUS_DESC {
            v.push(spec(format!("Y_A_{tag}_mu{mu}"), Kind::A, walk, after, inside, mu, t5));
            for j in 0..3 {
                v.push(spec(format!("Y_B{j}_{tag}_mu{mu}"), Kind::B(j), walk, after, inside, mu, t5));
            }
        }
    }
    for mu in MUS_DESC {
        v.push(spec(format!("Yb_A_split_mu{mu}"), Kind::A, Walk::Split, before, inside, mu, t5));
        for j in 0..3 {
            v.push(spec(format!("Yb_B{j}_split_mu{mu}"), Kind::B(j), Walk::Split, before, inside, mu, t5));
        }
    }
    v.push(spec("Y_out_A_split_mu0.2".into(), Kind::A, Walk::Split, after, Closing::Outside, 0.2, t5));
    v.push(spec("Y_out_B0_split_mu0.2".into(), Kind::B(0), Walk::Split, after, Closing::Outside, 0.2, t5));
    v.push(spec("Y_A_split_mu0.2_t3e-6".into(), Kind::A, Walk::Split, after, inside, 0.2, 3e-6));
    v.push(spec("Y_B0_split_mu0.2_t3e-6".into(), Kind::B(0), Walk::Split, after, inside, 0.2, 3e-6));
    // plants (split, after-frame, tolerance 1e-4)
    let p5 = YOpts { eps: false, ..YOpts::default() };
    let p7 = YOpts { z_one: true, ..YOpts::default() };
    for mu in MUS_DESC {
        for j in 0..3 {
            v.push(spec(format!("P5_B{j}_mu{mu}"), Kind::B(j), Walk::Split, p5, inside, mu, 1e-4));
        }
    }
    for mu in MUS_DESC {
        v.push(spec(format!("P7_A_mu{mu}"), Kind::A, Walk::Split, p7, inside, mu, 1e-4));
        for j in 0..3 {
            v.push(spec(format!("P7_B{j}_mu{mu}"), Kind::B(j), Walk::Split, p7, inside, mu, 1e-4));
        }
    }
    v
}

fn comps_line(tag: &str, c: &[C; 4]) -> String {
    format!("{tag} {}", c.iter().map(|x| format!("{:.12e} {:.12e}", x.re, x.im)).collect::<Vec<_>>().join(" "))
}

fn run_spec(s: &Spec) {
    let p = runs_dir().join(format!("{}.txt", s.name));
    if p.exists() {
        eprintln!("skip {}: file exists", s.name);
        return;
    }
    let t = std::time::Instant::now();
    let body = {
        let _g = Walking::new(s.walk);
        match s.kind {
            Kind::A => {
                let r = big_a_y(s.mu, s.closing, &s.o, s.tol);
                format!("A mu={} tol={:e} value={:.12e} imag={:.3e}", s.mu, s.tol, r.0, r.1)
            }
            Kind::B(j) => {
                let r = big_b_y(j, s.mu, s.closing, &s.o, s.tol);
                format!("B j={j} mu={} tol={:e} value={:.12e} imag={:.3e}", s.mu, s.tol, r.0, r.1)
            }
            Kind::T2 => {
                let (tot, lp, ct) = sigma_y_parts(1.0, [0.0; 3], 0.3, s.closing, &s.o, s.tol);
                format!("T2 piece={} tol={:e}\n{}\n{}\n{}", s.name, s.tol, comps_line("total", &tot), comps_line("loop", &lp), comps_line("contact", &ct))
            }
        }
    };
    std::fs::write(&p, format!("{body}\nseconds {:.1}\n", t.elapsed().as_secs_f64())).unwrap();
}

/// Env `L2_PIECE` selects pieces by name (comma separated) or `all`; `L2_BUDGET` seconds (default 420) after which no new piece is started.
#[test]
#[ignore]
fn production_piece() {
    let Ok(names) = std::env::var("L2_PIECE") else { return };
    let budget: f64 = std::env::var("L2_BUDGET").ok().and_then(|v| v.parse().ok()).unwrap_or(420.0);
    let cat = catalogue();
    let list: Vec<&Spec> = if names == "all" {
        cat.iter().collect()
    } else {
        names.split(',').map(|n| cat.iter().find(|s| s.name == n.trim()).unwrap_or_else(|| panic!("unknown piece {n}"))).collect()
    };
    let t0 = std::time::Instant::now();
    for s in list {
        if t0.elapsed().as_secs_f64() > budget {
            break;
        }
        run_spec(s);
    }
}

/// Prints every piece name, one per line, in the order they should be run (stake pieces, then plant pieces).
#[test]
#[ignore]
fn list_pieces() {
    for s in catalogue() {
        println!("{}", s.name);
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// The summariser
// ---------------------------------------------------------------------------------------------------------------------

const MUS: [f64; 4] = [0.025, 0.05, 0.1, 0.2];

fn one(_x: f64) -> f64 {
    1.0
}
fn lin(x: f64) -> f64 {
    x
}
fn xlnx(x: f64) -> f64 {
    x * x.ln()
}
fn sq(x: f64) -> f64 {
    x * x
}
fn lnx(x: f64) -> f64 {
    x.ln()
}

/// Intercept of `{1, mu, mu ln mu, mu^2}` on the four points.
fn ext4(ys: &[f64]) -> f64 {
    let b: [fn(f64) -> f64; 4] = [one, lin, xlnx, sq];
    fit(&MUS, ys, &b)[0]
}
/// Intercept of `{1, mu, mu ln mu}` on the smallest three.
fn ext3(ys: &[f64]) -> f64 {
    let b: [fn(f64) -> f64; 3] = [one, lin, xlnx];
    fit(&MUS[..3], &ys[..3], &b)[0]
}
/// Coefficient of `ln(1/mu)` in the fit `{1, ln mu, mu, mu ln mu}` on the four points.
fn logc(ys: &[f64]) -> f64 {
    let b: [fn(f64) -> f64; 4] = [one, lnx, lin, xlnx];
    -fit(&MUS, ys, &b)[1]
}

fn kv(path: &Path) -> Option<HashMap<String, String>> {
    let t = std::fs::read_to_string(path).ok()?;
    let l = t.lines().next()?;
    Some(l.split_whitespace().filter_map(|w| w.split_once('=')).map(|(a, b)| (a.to_string(), b.to_string())).collect())
}

fn pval(path: &Path) -> Option<f64> {
    kv(path)?.get("value")?.parse().ok()
}

type T2Vals = ([f64; 8], [f64; 8], [f64; 8]);

fn read_t2(path: &Path) -> Option<T2Vals> {
    let t = std::fs::read_to_string(path).ok()?;
    let mut out = [[0.0; 8]; 3];
    let mut seen = 0;
    for l in t.lines() {
        let f: Vec<&str> = l.split_whitespace().collect();
        let idx = match f.first() {
            Some(&"total") => 0,
            Some(&"loop") => 1,
            Some(&"contact") => 2,
            _ => continue,
        };
        for i in 0..8 {
            out[idx][i] = f.get(1 + i)?.parse().ok()?;
        }
        seen += 1;
    }
    if seen == 3 { Some((out[0], out[1], out[2])) } else { None }
}

struct Series {
    a: Vec<f64>,
    b: [Vec<f64>; 3],
}

impl Series {
    fn deltas(&self) -> [Vec<f64>; 3] {
        let d = |j: usize| self.a.iter().zip(&self.b[j]).map(|(a, b)| a - b).collect::<Vec<f64>>();
        [d(0), d(1), d(2)]
    }
}

fn load(dir: &Path, fa: &dyn Fn(f64) -> String, fb: &dyn Fn(usize, f64) -> String, missing: &mut Vec<String>) -> Option<Series> {
    let mut a = vec![];
    let mut b: [Vec<f64>; 3] = [vec![], vec![], vec![]];
    for &mu in MUS.iter() {
        match pval(&dir.join(format!("{}.txt", fa(mu)))) {
            Some(v) => a.push(v),
            None => missing.push(fa(mu)),
        }
        for j in 0..3 {
            match pval(&dir.join(format!("{}.txt", fb(j, mu)))) {
                Some(v) => b[j].push(v),
                None => missing.push(fb(j, mu)),
            }
        }
    }
    if a.len() == 4 && b.iter().all(|v| v.len() == 4) { Some(Series { a, b }) } else { None }
}

fn plus(a: &[Vec<f64>; 3], b: &[Vec<f64>; 3]) -> [Vec<f64>; 3] {
    let f = |j: usize| a[j].iter().zip(&b[j]).map(|(x, y)| x + y).collect::<Vec<f64>>();
    [f(0), f(1), f(2)]
}

struct Ext {
    per4: [f64; 3],
    avg4: f64,
    accepted: bool,
}

macro_rules! ln {
    ($s:expr, $($arg:tt)*) => {{
        $s.push_str(&format!($($arg)*));
        $s.push('\n');
    }};
}

fn extrap_arm(s: &mut String, label: &str, d: &[Vec<f64>; 3]) -> Ext {
    let mut per4 = [0.0; 3];
    let mut accepted = true;
    for j in 0..3 {
        let e4 = ext4(&d[j]);
        let e3 = ext3(&d[j]);
        per4[j] = e4;
        let ok = (e4 - e3).abs() <= 1e-3;
        accepted &= ok;
        ln!(s, "  {label} delta_f,{j}(mu) at 0.025 0.05 0.1 0.2: {:.7} {:.7} {:.7} {:.7}   mu->0: 4-term {e4:.7}  3-term {e3:.7}  ({})", d[j][0], d[j][1], d[j][2], d[j][3], if ok { "accepted" } else { "NOT accepted: fits differ by more than 1e-3" });
    }
    let avg4 = (per4[0] + per4[1] + per4[2]) / 3.0;
    let mean = avg4;
    let spread = (per4.iter().cloned().fold(f64::MIN, f64::max) - per4.iter().cloned().fold(f64::MAX, f64::min)) / mean;
    ln!(s, "  {label} axis average dbar(0) = {avg4:.7}; per axis {:.7} {:.7} {:.7}; spread (max-min)/mean = {spread:.4}", per4[0], per4[1], per4[2]);
    Ext { per4, avg4, accepted }
}

fn table(s: &mut String, label: &str, y: &Series) {
    ln!(s, "{label}");
    ln!(s, "  mu       A_Y        B_Y,0      B_Y,1      B_Y,2      dbar_Y");
    for i in 0..4 {
        let d: Vec<f64> = (0..3).map(|j| y.a[i] - y.b[j][i]).collect();
        ln!(s, "  {:<7} {:.6}   {:.6}   {:.6}   {:.6}   {:.6}", MUS[i], y.a[i], y.b[0][i], y.b[1][i], y.b[2][i], (d[0] + d[1] + d[2]) / 3.0);
    }
}

fn verdict(ok: bool) -> &'static str {
    if ok { "PASS" } else { "FAIL" }
}

fn in_band(x: f64, lo: f64, hi: f64) -> bool {
    x >= lo && x <= hi
}

/// Reads LORENTZ1's gauge pieces and LORENTZ2's pieces; writes `lorentz2_runs/SUMMARY.txt`: the table, the fits, the gates, the plants, K1 to K3.
#[test]
#[ignore]
fn analyse_lorentz2() {
    let (l1, l2) = (conf_dir().join("lorentz1_runs"), runs_dir());
    let mut s = String::from("LORENTZ2 summary (stake: conformance/unify/LORENTZ2_STAKE.md)\n\n");
    let mut missing: Vec<String> = vec![];
    let g_split = load(&l1, &|mu| format!("A_mu{mu}_rho1_t5"), &|j, mu| format!("B{j}_mu{mu}_rho1_t5"), &mut missing);
    let g_cay = load(&l1, &|mu| format!("cay_A_mu{mu}_rho1_t5"), &|j, mu| format!("cay_B{j}_mu{mu}_rho1_t5"), &mut missing);
    let y_split = load(&l2, &|mu| format!("Y_A_split_mu{mu}"), &|j, mu| format!("Y_B{j}_split_mu{mu}"), &mut missing);
    let y_cay = load(&l2, &|mu| format!("Y_A_cay_mu{mu}"), &|j, mu| format!("Y_B{j}_cay_mu{mu}"), &mut missing);
    let y_before = load(&l2, &|mu| format!("Yb_A_split_mu{mu}"), &|j, mu| format!("Yb_B{j}_split_mu{mu}"), &mut missing);

    // ---- section 1: tables and extrapolations
    ln!(s, "== Tables at the campaign's points (per e^2) ==");
    if let Some(y) = &y_split { table(&mut s, "split walk, after-frame (the primary arm)", y); }
    if let Some(y) = &y_before { table(&mut s, "split walk, before-frame (K2b)", y); }
    if let Some(y) = &y_cay { table(&mut s, "Cayley walk, after-frame (K3)", y); }
    if let Some(g) = &g_split { table(&mut s, "LORENTZ1 gauge pieces, split (A, B_j as A_Y, B_Y,j columns)", g); }
    if let Some(g) = &g_cay { table(&mut s, "LORENTZ1 gauge pieces, Cayley", g); }

    ln!(s, "\n== Extrapolations mu -> 0 (fit {{1, mu, mu ln mu, mu^2}}; accepted when the 3-term fit on the smallest three agrees to 1e-3) ==");
    let ext_gs = g_split.as_ref().map(|g| extrap_arm(&mut s, "gauge split", &g.deltas()));
    let ext_ys = y_split.as_ref().map(|y| extrap_arm(&mut s, "Yukawa split after", &y.deltas()));
    let ext_yb = y_before.as_ref().map(|y| extrap_arm(&mut s, "Yukawa split before", &y.deltas()));
    let ext_gc = g_cay.as_ref().map(|g| extrap_arm(&mut s, "gauge Cayley", &g.deltas()));
    let ext_yc = y_cay.as_ref().map(|y| extrap_arm(&mut s, "Yukawa Cayley after", &y.deltas()));
    let ext_ts = match (&g_split, &y_split) {
        (Some(g), Some(y)) => Some(extrap_arm(&mut s, "total split (gauge + Yukawa, summed point by point)", &plus(&g.deltas(), &y.deltas()))),
        _ => None,
    };
    if let Some(e) = &ext_gs {
        ln!(s, "  gauge split dbar(0) = {:.7} against LORENTZ1's {DF_GAUGE_SPLIT}: {}", e.avg4, verdict((e.avg4 - DF_GAUGE_SPLIT).abs() < 1e-6));
    }
    if let Some(e) = &ext_gc {
        ln!(s, "  gauge Cayley dbar(0) = {:.7} against LORENTZ1's {DF_GAUGE_CAY}: {}", e.avg4, verdict((e.avg4 - DF_GAUGE_CAY).abs() < 1e-6));
    }

    // ---- section 2: gates
    ln!(s, "\n== Gates ==");
    // T2 and G3Y(ii)
    for (name, expect) in [("Y_T2_split", "after-frame: 0"), ("Y_T2_cay", "after-frame: 0"), ("Yb_T2_split", "before-frame: -0.181 (loop -0.0406, contact -0.1405)")] {
        match read_t2(&l2.join(format!("{name}.txt"))) {
            Some((tot, lp, ct)) => {
                let sig_part = (2..8).map(|i| tot[i].abs()).fold(0.0, f64::max);
                ln!(s, "  {name}: Sigma_Y(1,0): scalar part total {:.3e} + {:.3e} i; loop {:.6}; contact {:.6}; max sigma-part {:.3e}; scratch {expect}", tot[0], tot[1], lp[0], ct[0], sig_part);
                if name != "Yb_T2_split" {
                    ln!(s, "    T2 integrated below the production tolerance 1e-5: {}   G3Y(ii) no sigma part (<= 1e-5): {}", verdict(tot[0].abs() <= 1e-5 && tot[1].abs() <= 1e-5), verdict(sig_part <= 1e-5));
                } else {
                    ln!(s, "    node displacement of the before-frame placement (reported, K2b): {:.6}", tot[0]);
                }
            }
            None => ln!(s, "  {name}: NOT RUN"),
        }
    }
    // G3Y(i) integrated and convergence
    let get = |n: &str| pval(&l2.join(format!("{n}.txt")));
    for (a, b, what, tol) in [
        ("Y_A_split_mu0.2", "Y_out_A_split_mu0.2", "G3Y(i) A_Y inside vs outside at mu = 0.2", 1e-7),
        ("Y_B0_split_mu0.2", "Y_out_B0_split_mu0.2", "G3Y(i) B_Y,0 inside vs outside at mu = 0.2", 1e-7),
        ("Y_A_split_mu0.2", "Y_A_split_mu0.2_t3e-6", "convergence A_Y(0.2): 3e-6 vs 1e-5", 1e-6),
        ("Y_B0_split_mu0.2", "Y_B0_split_mu0.2_t3e-6", "convergence B_Y,0(0.2): 3e-6 vs 1e-5", 1e-6),
    ] {
        match (get(a), get(b)) {
            (Some(x), Some(y)) => ln!(s, "  {what}: |difference| {:.3e} (bound {tol:e}): {}", (x - y).abs(), verdict((x - y).abs() <= tol)),
            _ => ln!(s, "  {what}: NOT RUN ({a} or {b} missing)"),
        }
    }
    // G-IR
    let lg_s = g_split.as_ref().map(|g| logc(&g.a));
    let bound = 0.1 * LOG_CONT;
    ln!(s, "  G-IR(i) (the coupling is sqrt 2 e): ln(1/mu) coefficient of A_Y over that of LORENTZ1's A in [0.80, 1.25], and A_Y's within 15% of 1/(8 pi^2) = {LOG_CONT:.6}");
    let mut cy_after = None;
    for (label, y, gate) in [("split after", &y_split, true), ("split before", &y_before, true), ("Cayley after (reported)", &y_cay, false)] {
        if let Some(y) = y {
            let c = logc(&y.a);
            if label == "split after" { cy_after = Some(c); }
            let ratio = lg_s.map(|g| c / g);
            let g1 = ratio.map(|r| in_band(r, 0.80, 1.25)).unwrap_or(false);
            let g2 = (c / LOG_CONT - 1.0).abs() <= 0.15;
            ln!(s, "    {label}: coefficient {c:.5}; ratio to LORENTZ1's A {}; to continuum {:.3}: {}{}", ratio.map(|r| format!("{r:.3}")).unwrap_or("-".into()), c / LOG_CONT, verdict(g1 && g2), if gate { "" } else { " (not a gate)" });
        }
    }
    ln!(s, "  G-IR(ii) (the logs cancel): |ln(1/mu) coefficient of delta_f,j^Y| <= 0.1/(8 pi^2) = {bound:.3e} for each j");
    for (label, y) in [("split after", &y_split), ("split before", &y_before), ("Cayley after", &y_cay)] {
        if let Some(y) = y {
            let d = y.deltas();
            let c: Vec<f64> = (0..3).map(|j| logc(&d[j])).collect();
            ln!(s, "    {label}: {:.3e} {:.3e} {:.3e}: {}", c[0], c[1], c[2], verdict(c.iter().all(|x| x.abs() <= bound)));
        }
    }
    ln!(s, "  Free (e = 0 gives zero exactly): tested in the fast suite (plant_free_walk_gives_exactly_zero)");

    // ---- section 3: plants
    ln!(s, "\n== Plants (each must fail for the stated reason) ==");
    if let (Some(y), Some(lg)) = (&y_split, lg_s) {
        for (label, f, expect) in [("P2 coupling e instead of sqrt 2 e (pieces scaled by 1/2)", 0.5, "ratio 0.46"), ("P3 selectron sign flipped (pieces scaled by -1)", -1.0, "ratio -0.92")] {
            let scaled: Vec<f64> = y.a.iter().map(|x| x * f).collect();
            let c = logc(&scaled);
            let r = c / lg;
            let fails = !in_band(r, 0.80, 1.25);
            ln!(s, "  {label}: ratio {r:.3} (stake {expect}); G-IR(i) fails: {}", if fails { "YES (plant detected)" } else { "NO (plant NOT detected)" });
        }
    } else {
        ln!(s, "  P2, P3: NOT RUN (Y_A_split or LORENTZ1 A pieces missing)");
    }
    ln!(s, "  P1, P4, P6, P8: pointwise tests in the fast suite (plant_p1_..., g3y_..., the_loop_alone_..., plant_p8_...)");
    if let Some(y) = &y_split {
        let p5 = load(&l2, &|mu| format!("Y_A_split_mu{mu}"), &|j, mu| format!("P5_B{j}_mu{mu}"), &mut missing);
        match p5 {
            Some(p) => {
                let d = p.deltas();
                let c: Vec<f64> = (0..3).map(|j| logc(&d[j])).collect();
                let fails = c.iter().any(|x| x.abs() > bound);
                ln!(s, "  P5 eps dropped: ln(1/mu) coefficients of delta_f,j {:.3e} {:.3e} {:.3e} against bound {bound:.3e} (stake: about 0.025 to 0.03); G-IR(ii) fails: {}", c[0], c[1], c[2], if fails { "YES (plant detected)" } else { "NO (plant NOT detected)" });
                ln!(s, "    P5 dbar at the four mu: {:?} (stake at 0.3, 0.15, 0.075: 0.1406, 0.1633, 0.1835); A_Y unchanged: {}", (0..4).map(|i| format!("{:.4}", (d[0][i] + d[1][i] + d[2][i]) / 3.0)).collect::<Vec<_>>(), verdict(p.a == y.a));
            }
            None => ln!(s, "  P5: NOT RUN"),
        }
    }
    match load(&l2, &|mu| format!("P7_A_mu{mu}"), &|j, mu| format!("P7_B{j}_mu{mu}"), &mut missing) {
        Some(p) => {
            let d = p.deltas();
            let c: Vec<f64> = (0..3).map(|j| logc(&d[j])).collect();
            let fails = c.iter().any(|x| x.abs() > bound);
            ln!(s, "  P7 photino at Z = 1: ln(1/mu) coefficients of delta_f,j {:.3e} {:.3e} {:.3e} against bound {bound:.3e} (stake: about 0.10); G-IR(ii) fails: {}", c[0], c[1], c[2], if fails { "YES (plant detected)" } else { "NO (plant NOT detected)" });
        }
        None => ln!(s, "  P7: NOT RUN"),
    }
    let _ = cy_after;

    // ---- section 4: stakes
    ln!(s, "\n== Stakes ==");
    if let (Some(t), Some(y)) = (&ext_ts, &ext_ys) {
        let kappa = -FOUR_PI2 * t.avg4;
        let hit = in_band(kappa, -6.75, -6.38);
        let branch = if hit {
            "HIT".to_string()
        } else if kappa.abs() < 0.3 {
            "MISS: |kappa| < 0.3 is the cancellation itself".to_string()
        } else if kappa < -6.75 {
            format!("MISS: below -6.75 (kappa = {kappa:.4})")
        } else {
            format!("MISS: above -6.38 (kappa = {kappa:.4})")
        };
        ln!(s, "  K1 (the partners do not cancel it): dbar_f^tot(0) = {:.7} (gauge {:.7} + Yukawa {:.7}); kappa = kappa_gamma - 4 pi^2 dbar_f^tot = {kappa:.4} with kappa_gamma = 0 (T1, T1'); band [-6.75, -6.38], estimate -6.56: {branch}", t.avg4, ext_gs.as_ref().map(|e| e.avg4).unwrap_or(f64::NAN), y.avg4);
        ln!(s, "    cross-check through LORENTZ1's constant: -4 pi^2 ({DF_GAUGE_SPLIT} + {:.7}) = {:.4}; fits accepted (total): {}", y.avg4, -FOUR_PI2 * (DF_GAUGE_SPLIT + y.avg4), t.accepted);
        ln!(s, "    per axis dbar_j^tot: {:.4} {:.4} {:.4} (stake estimate 0.158 0.178 0.162)", t.per4[0], t.per4[1], t.per4[2]);
        ln!(s, "    c_e - c_gamma at alpha = 1/105: {:.3e}", kappa / 105.0 / PI);
    } else {
        ln!(s, "  K1: NOT RUN (needs the split gauge pieces and Y_A/Y_B split)");
    }
    if let Some(y) = &ext_ys {
        let d = y.avg4;
        let hit = in_band(d, 0.084, 0.093);
        let note = if hit {
            "HIT".to_string()
        } else if d < 0.0 {
            format!("MISS: negative, the cancelling direction; it removes {:.4} of {DF_GAUGE_SPLIT}", -d / DF_GAUGE_SPLIT)
        } else {
            format!("MISS: outside [0.084, 0.093] ({d:.5})")
        };
        ln!(s, "  K2 (the Yukawa part alone, after-frame): dbar_f^Y(0) = {d:.7}; kappa_f^Y = {:.4} (band [3.32, 3.67]); ratio to the gauge part {:.3}; positive: {}; {note}", FOUR_PI2 * d, d / DF_GAUGE_SPLIT, d > 0.0);
        ln!(s, "    fits accepted: {}; per axis {:.4} {:.4} {:.4} (stake 0.0874 0.0887 0.0897)", y.accepted, y.per4[0], y.per4[1], y.per4[2]);
    } else {
        ln!(s, "  K2: NOT RUN");
    }
    if let (Some(b), Some(a)) = (&ext_yb, &ext_ys) {
        let (d, diff) = (b.avg4, b.avg4 - a.avg4);
        let hit = in_band(d, 0.090, 0.100) && in_band(diff, 0.003, 0.010);
        ln!(s, "  K2b (the placement): before-frame dbar_f^Y(0) = {d:.7} (band [0.090, 0.100]: {}); before minus after = {diff:.7} (band [0.003, 0.010]: {}): {}", verdict(in_band(d, 0.090, 0.100)), verdict(in_band(diff, 0.003, 0.010)), if hit { "HIT" } else { "MISS (either outside; reported)" });
        let node = |n: &str| read_t2(&l2.join(format!("{n}.txt"))).map(|t| t.0[0]);
        ln!(s, "    node displacement Sigma_Y(1,0): after {:?}, before {:?} (scratch 0 and -0.181)", node("Y_T2_split"), node("Yb_T2_split"));
    } else {
        ln!(s, "  K2b: NOT RUN");
    }
    if let Some(c) = &ext_yc {
        let d = c.avg4;
        let kf = FOUR_PI2 * (DF_GAUGE_CAY + d);
        let hit = in_band(d, 0.081, 0.090) && in_band(kf, 7.88, 8.23);
        ln!(s, "  K3 (Cayley arm, after-frame, fermion side): dbar_f^Y(0) = {d:.7} (band [0.081, 0.090]); kappa_f^tot = 4 pi^2 ({DF_GAUGE_CAY} + dbar) = {kf:.4} (band [7.88, 8.23]): {}", if hit { "HIT" } else { "MISS (outside; reported)" });
        ln!(s, "    fits accepted: {}; per axis {:.5} {:.5} {:.5}; the Cayley selectron's photon polarisation is not covered by T1' and is not computed (the named open piece of the Cayley total kappa)", c.accepted, c.per4[0], c.per4[1], c.per4[2]);
    } else {
        ln!(s, "  K3: NOT RUN");
    }
    ln!(s, "  Reported, not staked: the selectron-side SUSY mass relation (the selectron's self-energy at its node), named as the follow-up.");

    if !missing.is_empty() {
        missing.sort();
        missing.dedup();
        ln!(s, "\nMissing pieces ({}): {}", missing.len(), missing.join(" "));
    }
    std::fs::write(l2.join("SUMMARY.txt"), &s).unwrap();
    println!("{s}");
}

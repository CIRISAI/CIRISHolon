//! BARRINGTON-4 twin T (`conformance/omega/BARRINGTON4_AMEND1.md`).
//!
//! Every function of the referee R (`holon_closure::barrington4_ref`) that calls a transcendental is written a
//! second time here, operation for operation in R's order, with no `mul_add`, and its transcendentals routed through
//! [`Trig`]. Functions of R without a transcendental are called from R itself. With `Trig::Platform`, T is R written a
//! second time (gate K1); with `Trig::Kernel`, T is the referee of tier B4 (gate K3).

use std::f64::consts::PI;

use holon_closure::barrington2_ref::{check_su2_density_exact, Mx4};
use holon_closure::barrington4_ref::{
    self as r, aaronson_gadget, choi_matrix, choi_metrics, mat2_add, mat2_dag, mat2_det,
    mat2_id, mat2_max_diff, mat2_mul, mat2_scale, mat2_sub, mat2_trace, mat4_dag, mat4_kron, mat4_max_diff,
    mat4_mul, n_dot_sigma, n_s1r, pauli, trace_distance_2x2, apply_read_channel, GateC0Result, GateC1Result,
    GateC2Result, GateC3Result, GateC4Result, GateC5Result, LineR1Result, LineR2Result, LineR3Result,
    LineR4Result, LineR5Result, LineR6Result, Mat2, Mat4, R3GadgetRow, C64, TOL_SHORT,
};
use holon_closure::frames_exact::{frame, Cyc, Mx, Sc};
use holon_closure::walk3::Walk3;

use crate::bk_trig::{fnv_bytes, Rec, Trig};

// ============================================================================
// Transcendental-bearing helpers of R, written a second time
// ============================================================================

fn exp_i(t: Trig, theta: f64) -> C64 {
    C64 { re: t.cos(theta), im: t.sin(theta) }
}

/// `g_S1R(16, 0) = arctan(sqrt(3/32))`.
pub fn g_s1r_16(t: Trig) -> f64 {
    t.atan((3.0_f64 / 32.0).sqrt())
}

/// `Cyc::to_f64`.
fn cyc_to_f64<const N: usize>(t: Trig, x: &Cyc<N>) -> (f64, f64) {
    let (mut re, mut im) = (0.0f64, 0.0f64);
    for j in 0..N {
        let th = PI * j as f64 / N as f64;
        re += x.c[j] as f64 * t.cos(th);
        im += x.c[j] as f64 * t.sin(th);
    }
    (re, im)
}

/// `Mx::to_f64` then R's `mx32_to_mat2`.
fn mx32_to_mat2(t: Trig, m: &Mx<32>) -> Mat2 {
    let s = 0.5f64.powi(m.e as i32);
    let mut o = [(0.0, 0.0); 4];
    for (i, x) in m.m.iter().enumerate() {
        let (re, im) = cyc_to_f64(t, x);
        o[i] = (re * s, im * s);
    }
    [
        [C64::new(o[0].0, o[0].1), C64::new(o[1].0, o[1].1)],
        [C64::new(o[2].0, o[2].1), C64::new(o[3].0, o[3].1)],
    ]
}

/// R's private `apply_2q_4q`.
fn apply_2q_4q(psi: &mut [C64; 16], qa: usize, qb: usize, u: &Mat4) {
    let ba = 1usize << (3 - qa);
    let bb = 1usize << (3 - qb);
    for base in 0..16 {
        if (base & ba) != 0 || (base & bb) != 0 {
            continue;
        }
        let idx = [base, base | bb, base | ba, base | ba | bb];
        let v = [psi[idx[0]], psi[idx[1]], psi[idx[2]], psi[idx[3]]];
        for rr in 0..4 {
            let mut s = C64::ZERO;
            for c in 0..4 {
                s = s.add(u[rr][c].mul(v[c]));
            }
            psi[idx[rr]] = s;
        }
    }
}

/// R's private `apply_1q_4q`.
fn apply_1q_4q(psi: &mut [C64; 16], q: usize, u: &Mat2) {
    let bit = 1usize << (3 - q);
    for base in 0..16 {
        if (base & bit) != 0 {
            continue;
        }
        let v0 = psi[base];
        let v1 = psi[base | bit];
        psi[base] = u[0][0].mul(v0).add(u[0][1].mul(v1));
        psi[base | bit] = u[1][0].mul(v0).add(u[1][1].mul(v1));
    }
}

pub fn u_read_mat4(t: Trig, n: [f64; 3], g: f64) -> Mat4 {
    let ii = mat4_kron(&mat2_id(), &mat2_id());
    let ns_x = mat4_kron(&n_dot_sigma(n), &pauli(1));
    let cg = C64::new(t.cos(g), 0.0);
    let m_isg = C64::new(0.0, -t.sin(g));
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = ii[i][j].mul(cg).add(ns_x[i][j].mul(m_isg));
        }
    }
    out
}

pub fn k_pi4_mat4(t: Trig) -> Mat4 {
    let em = exp_i(t, -PI / 4.0);
    let ep = exp_i(t, PI / 4.0);
    [
        [em, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, ep, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, ep, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ZERO, em],
    ]
}

fn bloch_pure(t: Trig, theta: f64, phi: f64) -> Mat2 {
    let r = [t.sin(theta) * t.cos(phi), t.sin(theta) * t.sin(phi), t.cos(theta)];
    let mut rho = mat2_id();
    for a in 0..3 {
        let sa = pauli(a + 1);
        rho = mat2_add(&rho, &mat2_scale(&sa, C64::new(r[a], 0.0)));
    }
    mat2_scale(&rho, C64::new(0.5, 0.0))
}

pub fn bath_kraus(t: Trig, n: [f64; 3], g: f64) -> (Mat2, Mat2, Mat2, Mat2) {
    let ns = n_dot_sigma(n);
    let id = mat2_id();
    let k0 = mat2_scale(&id, C64::new(t.cos(g), 0.0));
    let k1 = mat2_scale(&ns, C64::new(0.0, -t.sin(g)));
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let mp = mat2_sub(
        &mat2_scale(&id, C64::new(t.cos(g) * inv_s2, 0.0)),
        &mat2_scale(&ns, C64::new(t.sin(g) * inv_s2, 0.0)),
    );
    let mm = mat2_add(
        &mat2_scale(&id, C64::new(t.cos(g) * inv_s2, 0.0)),
        &mat2_scale(&ns, C64::new(t.sin(g) * inv_s2, 0.0)),
    );
    (k0, k1, mp, mm)
}

fn rot_su2(t: Trig, axis: usize, theta: f64) -> Mat2 {
    let (c, s) = (t.cos(theta), t.sin(theta));
    match axis {
        0 => [[C64::new(c, 0.0), C64::new(0.0, -s)], [C64::new(0.0, -s), C64::new(c, 0.0)]],
        1 => [[C64::new(c, 0.0), C64::new(-s, 0.0)], [C64::new(s, 0.0), C64::new(c, 0.0)]],
        _ => [[C64::new(c, -s), C64::ZERO], [C64::ZERO, C64::new(c, s)]],
    }
}

fn f0_factors(t: Trig, k: [f64; 3]) -> [Mat2; 5] {
    let a = rot_su2(t, 0, k[0] / 2.0);
    let b = rot_su2(t, 1, k[1] / 2.0);
    let c = rot_su2(t, 2, k[2]);
    [a, b, c, b, a]
}

fn cyclic_start_u_and_v(t: Trig, k: [f64; 3], s: usize) -> (Mat2, Mat2) {
    let m = f0_factors(t, k);
    let mut u = mat2_id();
    for j in 0..5 {
        u = mat2_mul(&m[(s + j) % 5], &u);
    }
    let mut v = mat2_id();
    for j in 0..s {
        v = mat2_mul(&m[j], &v);
    }
    (u, v)
}

fn midpoint_grid_64() -> Vec<[f64; 3]> {
    let mut pts = Vec::with_capacity(64);
    for j1 in 0..4 {
        let k1 = 2.0 * PI * (j1 as f64 + 0.5) / 4.0;
        for j2 in 0..4 {
            let k2 = 2.0 * PI * (j2 as f64 + 0.5) / 4.0;
            for j3 in 0..4 {
                let k3 = 2.0 * PI * (j3 as f64 + 0.5) / 4.0;
                pts.push([k1, k2, k3]);
            }
        }
    }
    pts
}

// ============================================================================
// Gates and lines with a transcendental
// ============================================================================

pub fn run_gate_c2(t: Trig, plant_double_k1: bool, plant_drop_zero_proj: bool) -> GateC2Result {
    let n = n_s1r();
    let g = g_s1r_16(t);
    let (k0, mut k1, mp, mm) = bath_kraus(t, n, g);
    if plant_double_k1 {
        k1 = mat2_scale(&k1, C64::new(2.0, 0.0));
    }
    let z_sum = mat2_add(&mat2_mul(&mat2_dag(&k0), &k0), &mat2_mul(&mat2_dag(&k1), &k1));
    let z_complete_err = mat2_max_diff(&z_sum, &mat2_id());

    let ep = mat2_mul(&mat2_dag(&mp), &mp);
    let em = mat2_mul(&mat2_dag(&mm), &mm);
    let y_complete_err = mat2_max_diff(&mat2_add(&ep, &em), &mat2_id());

    let probes = [
        bloch_pure(t, 0.0, 0.0),
        bloch_pure(t, PI, 0.0),
        bloch_pure(t, PI / 2.0, 0.0),
        bloch_pure(t, PI / 2.0, PI / 2.0),
    ];
    let cos2 = t.cos(g) * t.cos(g);
    let mut pz_max_err = 0.0f64;
    let k0dk0 = mat2_mul(&mat2_dag(&k0), &k0);
    for rho in &probes {
        let p0 = mat2_trace(&mat2_mul(&k0dk0, rho)).re;
        pz_max_err = pz_max_err.max((p0 - cos2).abs());
    }

    let (p_post_no, _) = aaronson_gadget(4, 8, !plant_drop_zero_proj);
    let (p_post_yes, _) = aaronson_gadget(4, 9, !plant_drop_zero_proj);

    let green = z_complete_err <= TOL_SHORT
        && y_complete_err <= TOL_SHORT
        && pz_max_err <= TOL_SHORT
        && p_post_no.abs() <= TOL_SHORT
        && (p_post_yes - 0.5).abs() <= TOL_SHORT;
    GateC2Result { green, z_complete_err, y_complete_err, pz_max_err, p_post_no, p_post_yes }
}

pub fn run_gate_c3(t: Trig, plant_drop_s1: bool) -> GateC3Result {
    let pts = midpoint_grid_64();
    let mut max_unitary_err = 0.0f64;
    let mut max_det_err = 0.0f64;
    let mut max_trace_err = 0.0f64;
    for &k in &pts {
        let m = f0_factors(t, k);
        let expected_tr = 2.0 * t.cos(k[0]) * t.cos(k[1]) * t.cos(k[2]);
        for s in 0..5 {
            let u = if plant_drop_s1 && s == 0 {
                let mut p = mat2_id();
                for j in 0..4 {
                    p = mat2_mul(&m[j], &p);
                }
                p
            } else {
                cyclic_start_u_and_v(t, k, s).0
            };
            let uu = mat2_mul(&u, &mat2_dag(&u));
            max_unitary_err = max_unitary_err.max(mat2_max_diff(&uu, &mat2_id()));
            max_det_err = max_det_err.max(mat2_det(&u).sub(C64::ONE).abs());
            if s == 0 {
                let tr = mat2_trace(&u);
                max_trace_err = max_trace_err.max(tr.sub(C64::new(expected_tr, 0.0)).abs());
            }
        }
    }
    let green = max_unitary_err <= TOL_SHORT && max_det_err <= TOL_SHORT && max_trace_err <= TOL_SHORT;
    GateC3Result { green, max_unitary_err, max_det_err, max_trace_err }
}

pub fn run_line_r2(t: Trig) -> LineR2Result {
    let n = n_s1r();
    let es = [0.0, 0.5, 29.0 / 35.0, 1.0];
    let mut choi_max_eig_err = 0.0f64;
    let mut choi_min_eig = f64::INFINITY;
    let mut choi_ok = true;
    for &e in &es {
        let j = choi_matrix(|rho| apply_read_channel(n, e, rho));
        let (tr_err, tp_err, herm_err, eigs) = choi_metrics(&j);
        let expected = [0.0, 0.0, 0.5 * (1.0 - e), 0.5 * (1.0 + e)];
        for k in 0..4 {
            choi_max_eig_err = choi_max_eig_err.max((eigs[k] - expected[k]).abs());
        }
        choi_min_eig = choi_min_eig.min(eigs[0]);
        if tr_err > TOL_SHORT || tp_err > TOL_SHORT || herm_err > TOL_SHORT || eigs[0] < -TOL_SHORT {
            choi_ok = false;
        }
    }

    let e1: f64 = 29.0 / 35.0;
    let e2: f64 = 0.5;
    let g1 = t.acos(e1) * 0.5;
    let g2 = t.acos(e2) * 0.5;
    let y_m = mx32_to_mat2(t, &frame::<32>(32, [0, 4, 0]));
    let x_m = mx32_to_mat2(t, &frame::<32>(32, [0, 0, 2]));
    let k_mat = k_pi4_mat4(t);
    let yx = mat4_kron(&y_m, &x_m);

    let mut rho = [[C64::new(0.25, 0.0); 4]; 4];
    rho = mat4_mul(&mat4_mul(&k_mat, &rho), &mat4_dag(&k_mat));
    let ns1_i = mat4_kron(&n_dot_sigma(n), &mat2_id());
    let flip0 = mat4_mul(&mat4_mul(&ns1_i, &rho), &mat4_dag(&ns1_i));
    let mut rho1 = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            rho1[i][j] = rho[i][j].scale(0.5 * (1.0 + e1)).add(flip0[i][j].scale(0.5 * (1.0 - e1)));
        }
    }
    let rho2 = mat4_mul(&mat4_mul(&yx, &rho1), &mat4_dag(&yx));
    let i_s3 = mat4_kron(&mat2_id(), &pauli(3));
    let flip1 = mat4_mul(&mat4_mul(&i_s3, &rho2), &mat4_dag(&i_s3));
    let mut rho_mixed = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            rho_mixed[i][j] = rho2[i][j].scale(0.5 * (1.0 + e2)).add(flip1[i][j].scale(0.5 * (1.0 - e2)));
        }
    }

    let mut psi = [C64::ZERO; 16];
    for s in 0..4 {
        psi[s << 2] = C64::new(0.5, 0.0);
    }
    apply_2q_4q(&mut psi, 0, 1, &k_mat);
    apply_2q_4q(&mut psi, 0, 2, &u_read_mat4(t, n, g1));
    apply_1q_4q(&mut psi, 0, &y_m);
    apply_1q_4q(&mut psi, 1, &x_m);
    apply_2q_4q(&mut psi, 1, 3, &u_read_mat4(t, [0.0, 0.0, 1.0], g2));

    let mut rho_stine = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for b in 0..4 {
                s = s.add(psi[(i << 2) | b].mul(psi[(j << 2) | b].conj()));
            }
            rho_stine[i][j] = s;
        }
    }
    let stinespring_max_err = mat4_max_diff(&rho_mixed, &rho_stine);

    let mut td_contracted_all = 0usize;
    let mut td_strictly_contracted = 0usize;
    let mut max_td_violation = 0.0f64;
    for idx in 0..16 {
        let th1 = PI * ((idx as f64 + 0.5) / 16.0);
        let ph1 = 2.0 * PI * ((idx as f64) / 7.0);
        let th2 = PI * (((idx * 5 + 3) % 16) as f64 + 0.5) / 16.0;
        let ph2 = 2.0 * PI * (((idx * 3 + 1) % 11) as f64 / 11.0);
        let r1 = bloch_pure(t, th1, ph1);
        let r2 = bloch_pure(t, th2, ph2);
        let d_in = trace_distance_2x2(&r1, &r2);
        let d_out = trace_distance_2x2(&apply_read_channel(n, e1, &r1), &apply_read_channel(n, e1, &r2));
        let viol = (d_out - d_in).max(0.0);
        max_td_violation = max_td_violation.max(viol);
        if d_out <= d_in + TOL_SHORT {
            td_contracted_all += 1;
        }
        if d_out < d_in - TOL_SHORT {
            td_strictly_contracted += 1;
        }
    }

    let ok = choi_ok
        && choi_max_eig_err <= TOL_SHORT
        && stinespring_max_err <= TOL_SHORT
        && td_contracted_all == 16
        && td_strictly_contracted > 0;
    let branch = if ok { "R2-BQP-EXACT" } else { "R2-MISMATCH" };
    LineR2Result {
        choi_max_eig_err,
        choi_min_eig,
        stinespring_max_err,
        td_contracted_all,
        td_strictly_contracted,
        max_td_violation,
        branch,
    }
}

pub fn run_line_r3(t: Trig) -> LineR3Result {
    let n = n_s1r();
    let ns = n_dot_sigma(n);
    let id = mat2_id();
    let probes = [
        bloch_pure(t, 0.0, 0.0),
        bloch_pure(t, PI, 0.0),
        bloch_pure(t, PI / 2.0, 0.0),
        bloch_pure(t, PI / 2.0, PI / 2.0),
    ];
    let mut z_indep_max_err = 0.0f64;
    let mut y_povm_max_err = 0.0f64;

    for &g in &[g_s1r_16(t), PI / 4.0] {
        let u = u_read_mat4(t, n, g);
        let u_dag = mat4_dag(&u);
        let (_, _, mp, mm) = bath_kraus(t, n, g);
        let ep_formula = mat2_scale(
            &mat2_sub(&id, &mat2_scale(&ns, C64::new(t.sin(2.0 * g), 0.0))),
            C64::new(0.5, 0.0),
        );
        let em_formula = mat2_scale(
            &mat2_add(&id, &mat2_scale(&ns, C64::new(t.sin(2.0 * g), 0.0))),
            C64::new(0.5, 0.0),
        );
        y_povm_max_err = y_povm_max_err.max(mat2_max_diff(&mat2_mul(&mat2_dag(&mp), &mp), &ep_formula));
        y_povm_max_err = y_povm_max_err.max(mat2_max_diff(&mat2_mul(&mat2_dag(&mm), &mm), &em_formula));

        let bath0 = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ZERO]];
        let cos2 = t.cos(g) * t.cos(g);
        let sin2 = t.sin(g) * t.sin(g);
        let y_plus = [[C64::new(0.5, 0.0), C64::new(0.0, -0.5)], [C64::new(0.0, 0.5), C64::new(0.5, 0.0)]];
        let y_minus = [[C64::new(0.5, 0.0), C64::new(0.0, 0.5)], [C64::new(0.0, -0.5), C64::new(0.5, 0.0)]];

        for rho in &probes {
            let full_in = mat4_kron(rho, &bath0);
            let full_out = mat4_mul(&mat4_mul(&u, &full_in), &u_dag);
            let pz0 = full_out[0][0].re + full_out[2][2].re;
            let pz1 = full_out[1][1].re + full_out[3][3].re;
            z_indep_max_err = z_indep_max_err.max((pz0 - cos2).abs()).max((pz1 - sin2).abs());
            let proj_p = mat4_kron(&id, &y_plus);
            let proj_m = mat4_kron(&id, &y_minus);
            let mut py_p = 0.0;
            let mut py_m = 0.0;
            let prod_p = mat4_mul(&proj_p, &full_out);
            let prod_m = mat4_mul(&proj_m, &full_out);
            for i in 0..4 {
                py_p += prod_p[i][i].re;
                py_m += prod_m[i][i].re;
            }
            let exp_p = mat2_trace(&mat2_mul(&ep_formula, rho)).re;
            let exp_m = mat2_trace(&mat2_mul(&em_formula, rho)).re;
            y_povm_max_err = y_povm_max_err.max((py_p - exp_p).abs()).max((py_m - exp_m).abs());
        }
    }

    let mut rows = Vec::new();
    let mut gadget_ok = true;
    for &nq in &[4usize, 6, 8] {
        let half = 1usize << (nq - 1);
        let (p_post_no, p_born_no) = aaronson_gadget(nq, half, true);
        let (p_post_yes, p_born_yes) = aaronson_gadget(nq, half + 1, true);
        let exact_born_yes = 2.0_f64.powi(-((2 * nq - 2) as i32));
        let exact_born_no = 2.0_f64.powi(-((2 * nq - 1) as i32));
        if p_post_no.abs() > TOL_SHORT
            || (p_post_yes - 0.5).abs() > TOL_SHORT
            || (p_born_yes - exact_born_yes).abs() > TOL_SHORT
            || (p_born_no - exact_born_no).abs() > TOL_SHORT
        {
            gadget_ok = false;
        }
        rows.push(R3GadgetRow { n: nq, p_post_no, p_born_no, p_post_yes, p_born_yes, exact_born_yes });
    }
    let ok = z_indep_max_err <= TOL_SHORT && y_povm_max_err <= TOL_SHORT && gadget_ok;
    let branch = if ok { "R3-MEASUREMENT-ONLY-BQP" } else { "R3-MISMATCH" };
    LineR3Result { z_indep_max_err, y_povm_max_err, rows, branch }
}

pub fn run_line_r4(t: Trig) -> LineR4Result {
    let pts = midpoint_grid_64();
    let mut max_conj_err = 0.0f64;
    let mut max_trace_err = 0.0f64;
    let mut max_f6_err = 0.0f64;
    let mut max_f7_err = 0.0f64;
    for &k in &pts {
        let (u0, _) = cyclic_start_u_and_v(t, k, 0);
        let expected_tr = 2.0 * t.cos(k[0]) * t.cos(k[1]) * t.cos(k[2]);
        for s in 0..5 {
            let (us, vs) = cyclic_start_u_and_v(t, k, s);
            let conj = mat2_mul(&mat2_mul(&vs, &u0), &mat2_dag(&vs));
            max_conj_err = max_conj_err.max(mat2_max_diff(&us, &conj));
            max_trace_err = max_trace_err.max(mat2_trace(&us).sub(C64::new(expected_tr, 0.0)).abs());
        }
        let a = rot_su2(t, 0, k[0] / 2.0);
        let a_half = rot_su2(t, 0, k[0] / 4.0);
        let b = rot_su2(t, 1, k[1] / 2.0);
        let c_half = rot_su2(t, 2, k[2] / 2.0);
        let f6_seq = [a, b, c_half, c_half, b, a];
        let mut uf6 = mat2_id();
        for g in &f6_seq {
            uf6 = mat2_mul(g, &uf6);
        }
        max_f6_err = max_f6_err.max(mat2_max_diff(&uf6, &u0));
        let f7_seq = [a, b, c_half, c_half, b, a_half, a_half];
        let mut uf7 = mat2_id();
        for g in &f7_seq {
            uf7 = mat2_mul(g, &uf7);
        }
        max_f7_err = max_f7_err.max(mat2_max_diff(&uf7, &u0));
    }
    let ok = max_conj_err <= TOL_SHORT && max_trace_err <= TOL_SHORT && max_f6_err <= TOL_SHORT && max_f7_err <= TOL_SHORT;
    let branch = if ok { "R4-BQP-CONSTANT-CUTS" } else { "R4-MISMATCH" };
    LineR4Result { max_conj_err, max_trace_err, max_f6_err, max_f7_err, branch }
}

pub fn run_line_r5(t: Trig) -> LineR5Result {
    let c4 = r::run_gate_c4(false);
    let j3_exact_ok = c4.green;

    let u1 = [C64::ONE, C64::new(-1.0, 0.0), C64::ONE];
    let u2 = [exp_i(t, 0.37), exp_i(t, 1.19), exp_i(t, -0.83)];
    let mut u1_3_comm_err = 0.0f64;
    for i in 0..3 {
        let c = u1[i].mul(u2[i]).sub(u2[i].mul(u1[i])).abs();
        u1_3_comm_err = u1_3_comm_err.max(c);
    }

    let w = [C64::ONE, exp_i(t, 2.0 * PI / 3.0), exp_i(t, 4.0 * PI / 3.0)];
    let mut z3_order_3_err = 0.0f64;
    let mut z3_not_trivial = true;
    for i in 0..3 {
        let w2 = w[i].mul(w[i]);
        let w3 = w2.mul(w[i]);
        z3_order_3_err = z3_order_3_err.max(w3.sub(C64::ONE).abs());
    }
    if w[1].sub(C64::ONE).abs() < 0.5 || w[1].mul(w[1]).sub(C64::ONE).abs() < 0.5 {
        z3_not_trivial = false;
    }

    let q_tot_9: [f64; 9] = [
        0.0 / 3.0, 1.0 / 3.0, 2.0 / 3.0,
        1.0 / 3.0, 2.0 / 3.0, 3.0 / 3.0,
        2.0 / 3.0, 3.0 / 3.0, 4.0 / 3.0,
    ];
    let embed_9 = |u2x2: &Mat2| -> [[C64; 9]; 9] {
        let mut m = [[C64::ZERO; 9]; 9];
        for i in 0..9 {
            m[i][i] = C64::ONE;
        }
        let map = [3usize, 1usize];
        for rr in 0..2 {
            for c in 0..2 {
                m[map[rr]][map[c]] = u2x2[rr][c];
            }
        }
        m
    };
    let comm_with_q9 = |u: &[[C64; 9]; 9]| -> f64 {
        let mut mx = 0.0f64;
        for i in 0..9 {
            for j in 0..9 {
                let v = u[i][j].scale(q_tot_9[j] - q_tot_9[i]).abs();
                mx = mx.max(v);
            }
        }
        mx
    };
    let y_m = mx32_to_mat2(t, &frame::<32>(32, [0, 4, 0]));
    let x_m = mx32_to_mat2(t, &frame::<32>(32, [0, 0, 2]));
    let u_exch = embed_9(&y_m);
    let u_ph = embed_9(&x_m);
    let u_exch_comm_err = comm_with_q9(&u_exch);
    let u_ph_comm_err = comm_with_q9(&u_ph);

    let log4 = [3 * 9 + 3, 3 * 9 + 1, 9 + 3, 9 + 1];
    let mut u_ent_comm_err = 0.0f64;
    for &idx in &log4 {
        let a = idx / 9;
        let b = idx % 9;
        let q4 = q_tot_9[a] + q_tot_9[b];
        u_ent_comm_err = u_ent_comm_err.max((q4 - 2.0 / 3.0).abs());
    }
    // R also forms k_diag = exp_i(-+pi/4) for its (unread) diagonal U_ent; the same values as K(pi/4)'s.
    let _ = [exp_i(t, -PI / 4.0), exp_i(t, PI / 4.0)];

    let (logical_w_tr, comm, dense) = check_su2_density_exact();
    let logical_noncomm = comm != Mx::<32>::id();
    let (g1, g2, _det) = Mx4::<8>::k_pi4().makhlin(false);
    let makhlin_g1_zero = g1.v == Cyc::<8>::ZERO;
    let makhlin_g2_one = g2.e == 0 && g2.v == Cyc::<8>::one();

    let ok = j3_exact_ok
        && u1_3_comm_err <= TOL_SHORT
        && z3_order_3_err <= TOL_SHORT
        && z3_not_trivial
        && c4.q_tot_third_mult == 2
        && u_exch_comm_err <= TOL_SHORT
        && u_ph_comm_err <= TOL_SHORT
        && u_ent_comm_err <= TOL_SHORT
        && logical_w_tr.e == 1
        && logical_noncomm
        && dense
        && makhlin_g1_zero
        && makhlin_g2_one;
    let branch = if ok { "R5-RANK1-TC0-THIRDS-ENCODED-BQP" } else { "R5-MISMATCH" };
    LineR5Result {
        j3_exact_ok,
        u1_3_comm_err,
        z3_order_3_err,
        z3_not_trivial,
        q_tot_third_mult: c4.q_tot_third_mult,
        u_exch_comm_err,
        u_ph_comm_err,
        u_ent_comm_err,
        logical_w_tr,
        logical_noncomm,
        makhlin_g1_zero,
        makhlin_g2_one,
        branch,
    }
}

// ============================================================================
// Records (BARRINGTON4_AMEND1.md, "Records and digests")
// ============================================================================

fn sc32(r: &mut Rec, s: &Sc<32>) {
    r.i(s.e as i64);
    for c in s.v.c {
        r.i(c);
    }
}

pub fn rec_c0(x: &GateC0Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).opt(x.q8_order).opt(x.o2_order);
    r.b(x.q8_valid.0).b(x.q8_valid.1).b(x.q8_valid.2);
    r.b(x.o2_valid.0).b(x.o2_valid.1).b(x.o2_valid.2);
    r
}
pub fn rec_c1(x: &GateC1Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).f(x.tr_err).f(x.tp_err).f(x.herm_err).f(x.min_eig);
    for v in x.eigs {
        r.f(v);
    }
    r
}
pub fn rec_c2(x: &GateC2Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).f(x.z_complete_err).f(x.y_complete_err).f(x.pz_max_err).f(x.p_post_no).f(x.p_post_yes);
    r
}
pub fn rec_c3(x: &GateC3Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).f(x.max_unitary_err).f(x.max_det_err).f(x.max_trace_err);
    r
}
pub fn rec_c4(x: &GateC4Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).b(x.j_sq_eq_3j).i(x.trace_val);
    for v in x.v1_out {
        r.i(v);
    }
    for v in x.v2_out {
        r.i(v);
    }
    r.i(x.q_tot_third_mult as i64);
    r
}
pub fn rec_c5(x: &GateC5Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.green).f(x.norm_err).i(x.reach as i64);
    r
}
pub fn rec_r1(x: &LineR1Result) -> Rec {
    let mut r = Rec::default();
    r.i(x.q8_series.len() as i64);
    for &v in &x.q8_series {
        r.i(v as i64);
    }
    r.i(x.o2_series.len() as i64);
    for &v in &x.o2_series {
        r.i(v as i64);
    }
    sc32(&mut r, &x.u444_tr);
    r.b(x.u444_inf);
    sc32(&mut r, &x.w32_tr);
    r.b(x.w32_noncomm).b(x.branch == "R1-NC1-AND-ACC0");
    r
}
pub fn rec_r2(x: &LineR2Result) -> Rec {
    let mut r = Rec::default();
    r.f(x.choi_max_eig_err).f(x.choi_min_eig).f(x.stinespring_max_err);
    r.i(x.td_contracted_all as i64).i(x.td_strictly_contracted as i64).f(x.max_td_violation);
    r.b(x.branch == "R2-BQP-EXACT");
    r
}
pub fn rec_r3(x: &LineR3Result) -> Rec {
    let mut r = Rec::default();
    r.f(x.z_indep_max_err).f(x.y_povm_max_err).i(x.rows.len() as i64);
    for w in &x.rows {
        r.i(w.n as i64).f(w.p_post_no).f(w.p_born_no).f(w.p_post_yes).f(w.p_born_yes).f(w.exact_born_yes);
    }
    r.b(x.branch == "R3-MEASUREMENT-ONLY-BQP");
    r
}
pub fn rec_r4(x: &LineR4Result) -> Rec {
    let mut r = Rec::default();
    r.f(x.max_conj_err).f(x.max_trace_err).f(x.max_f6_err).f(x.max_f7_err).b(x.branch == "R4-BQP-CONSTANT-CUTS");
    r
}
pub fn rec_r5(x: &LineR5Result) -> Rec {
    let mut r = Rec::default();
    r.b(x.j3_exact_ok).f(x.u1_3_comm_err).f(x.z3_order_3_err).b(x.z3_not_trivial);
    r.i(x.q_tot_third_mult as i64).f(x.u_exch_comm_err).f(x.u_ph_comm_err).f(x.u_ent_comm_err);
    sc32(&mut r, &x.logical_w_tr);
    r.b(x.logical_noncomm).b(x.makhlin_g1_zero).b(x.makhlin_g2_one);
    r.b(x.branch == "R5-RANK1-TC0-THIRDS-ENCODED-BQP");
    r
}
pub fn rec_r6(x: &LineR6Result, cells_digest: u64) -> Rec {
    let mut r = Rec::default();
    r.f(x.norm_err).i(x.reach as i64);
    for v in x.amps_d1_to_d6 {
        r.f(v);
    }
    r.b(x.branch == "R6-LIGHTCONE-POLY-BOUND");
    r.0.push(cells_digest);
    r
}

/// FNV-1a 64 of the `Walk3` cells after 4 frames (`cycle = false`).
pub fn r6_cells_digest() -> u64 {
    let mut w = Walk3::new();
    w.cycle = false;
    for _ in 0..4 {
        w.step();
    }
    fnv_bytes(&w.cells_bytes())
}

/// The 19 record names, in the pins' order.
pub const NAMES: [&str; 19] = [
    "C0", "C1", "C2", "C3", "C4", "C5", "P-C0", "P-C1", "P-C2a", "P-C2b", "P-C3", "P-C4", "P-C5", "R1", "R2", "R3",
    "R4", "R5", "R6",
];

/// The 19 records of R itself (the referee as it stands).
pub fn records_referee(cells: u64) -> Vec<Rec> {
    vec![
        rec_c0(&r::run_gate_c0(false)),
        rec_c1(&r::run_gate_c1(false)),
        rec_c2(&r::run_gate_c2(false, false)),
        rec_c3(&r::run_gate_c3(false)),
        rec_c4(&r::run_gate_c4(false)),
        rec_c5(&r::run_gate_c5(false)),
        rec_c0(&r::run_gate_c0(true)),
        rec_c1(&r::run_gate_c1(true)),
        rec_c2(&r::run_gate_c2(true, false)),
        rec_c2(&r::run_gate_c2(false, true)),
        rec_c3(&r::run_gate_c3(true)),
        rec_c4(&r::run_gate_c4(true)),
        rec_c5(&r::run_gate_c5(true)),
        rec_r1(&r::run_line_r1()),
        rec_r2(&r::run_line_r2()),
        rec_r3(&r::run_line_r3()),
        rec_r4(&r::run_line_r4()),
        rec_r5(&r::run_line_r5()),
        rec_r6(&r::run_line_r6(), cells),
    ]
}

/// The 19 records of T in mode `t` (transcendental-free records are R's own).
pub fn records_twin(t: Trig, cells: u64) -> Vec<Rec> {
    vec![
        rec_c0(&r::run_gate_c0(false)),
        rec_c1(&r::run_gate_c1(false)),
        rec_c2(&run_gate_c2(t, false, false)),
        rec_c3(&run_gate_c3(t, false)),
        rec_c4(&r::run_gate_c4(false)),
        rec_c5(&r::run_gate_c5(false)),
        rec_c0(&r::run_gate_c0(true)),
        rec_c1(&r::run_gate_c1(true)),
        rec_c2(&run_gate_c2(t, true, false)),
        rec_c2(&run_gate_c2(t, false, true)),
        rec_c3(&run_gate_c3(t, true)),
        rec_c4(&r::run_gate_c4(true)),
        rec_c5(&r::run_gate_c5(true)),
        rec_r1(&r::run_line_r1()),
        rec_r2(&run_line_r2(t)),
        rec_r3(&run_line_r3(t)),
        rec_r4(&run_line_r4(t)),
        rec_r5(&run_line_r5(t)),
        rec_r6(&r::run_line_r6(), cells),
    ]
}

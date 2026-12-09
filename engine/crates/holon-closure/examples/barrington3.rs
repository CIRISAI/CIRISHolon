//! BARRINGTON-3 Rust referee driver (`examples/barrington3.rs`).
//! Stake: `conformance/omega/BARRINGTON3_STAKE.md` (FROZEN `b890ec69`).
//!
//! Runs Gates G1–G6, Gate Plants P-G1–P-G6 (Rust halves; WASM halves G0, P-G0, P-G3 run in
//! `engine/kernel/gate_barrington3.mjs`), Line Plants P1–P3, and Staked Lines S1–S3.
//! Optionally writes the `21` Tier B3 G0 digest pins (`--pins <path>`).

use holon_closure::barrington2_ref::{
    checked_add, checked_mul, cyc_neg, mx2f_from_exact, sc_add, sc_div_pow2, sc_int, sc_mul,
    sc_one, sc_zero,
};
use holon_closure::barrington3_ref::{
    cols_are_unitary, compute_b3_g0_pins, run_s1_arm_s, run_s1_exact, run_s2_cz_l6, run_s2_th_l4,
    s1_arm_s_invariants, s1_cage_step, s1_cage_tshift, s1_idx, s1_step_absorb, s1_step_defect_x5,
    s1_step_exact, s1_tshift, s2_apply_pauli, s2_exact_s4_l4, s2_is_clifford_l4, s2_operator_cols,
    s2_step, s2_step_cqca_phased, s2_step_defect_site0, s2_tshift, s3_apply_h_at_x16, s3_idx,
    s3_step, s3_target_post_h, B3Frames, Sv8, S1_DIM, S3_DIM,
};
use holon_closure::frames_exact::{frame, Cyc, Mx, Sc};
use holon_closure::walk3::Walk3;

const TOL_SHORT: f64 = 1e-12;
const TOL_CMAX: f64 = 1e-6;
const TOL_MAGIC: f64 = 1e-11;

fn eval_s1_branch(f: &B3Frames, xa_in: [usize; 2], xb_in: [usize; 2]) -> (&'static str, String) {
    let (u_e, leak_e, _) = run_s1_exact(xa_in, xb_in);
    let mut dispersed = leak_e;
    let mut arm_s_ok = true;
    let mut arm_s_rows = Vec::new();
    for &g in &[0.05f64, 0.2, 0.5] {
        let (u_s, leak_s, _) = run_s1_arm_s(g, xa_in, xb_in);
        if leak_s > TOL_SHORT {
            dispersed = true;
        }
        let (g1, g2, cmax) = s1_arm_s_invariants(&u_s);
        let g1_th = (2.0 * g).cos().powi(2);
        let g2_th = 1.0 + 2.0 * g1_th;
        let cm_th = (2.0 * g).sin();
        if cmax <= TOL_CMAX
            || (cmax - cm_th).abs() > TOL_SHORT
            || (g1 - g1_th).abs() > TOL_SHORT
            || (g2 - g2_th).abs() > TOL_SHORT
        {
            arm_s_ok = false;
        }
        arm_s_rows.push((g, g1, g2, cmax, leak_s));
    }

    // Flat-band cage t = 1, 2, 4 from |x=8, s=0>
    let mut cage = Sv8::basis(32, 2 * 8);
    s1_cage_step(&mut cage, &f.a_pi2);
    // Check t = 1 exact weights: weight(x=8) == 0, weight(x=7) == weight(x=9) == 1/2
    let mut w_site = [sc_zero::<8>(); 16];
    for x in 0..16 {
        let a0 = cage.amps[2 * x];
        let a1 = cage.amps[2 * x + 1];
        let p = a0.mul(&a0.conj()).add(&a1.mul(&a1.conj()));
        w_site[x] = Sc::new(2 * cage.e, p);
    }
    let half = sc_div_pow2(&sc_one::<8>(), 1);
    let mut cage_t1_ok = w_site[7] == half && w_site[8] == sc_zero::<8>() && w_site[9] == half;
    for x in 0..16 {
        if x != 7 && x != 9 && w_site[x] != sc_zero::<8>() {
            cage_t1_ok = false;
        }
    }
    s1_cage_step(&mut cage, &f.a_pi2);
    let mut neg_init = Sv8::basis(32, 2 * 8);
    neg_init.amps[2 * 8] = cyc_neg(&Cyc::<8>::one());
    let cage_t2_ok = cage == neg_init;
    s1_cage_step(&mut cage, &f.a_pi2);
    s1_cage_step(&mut cage, &f.a_pi2);
    let cage_t4_ok = cage == Sv8::basis(32, 2 * 8);
    if !(cage_t1_ok && cage_t2_ok && cage_t4_ok) {
        dispersed = true;
    }

    let (g1_e, g2_e, _) = u_e.makhlin(false);
    let branch = if dispersed {
        "S1-DISPERSED"
    } else if g1_e == sc_zero::<8>() && g2_e == sc_one::<8>() && arm_s_ok {
        "S1-ENTANGLING"
    } else if (g1_e == sc_one::<8>() && g2_e == sc_int::<8>(3))
        || (g1_e == sc_int::<8>(-1) && g2_e == sc_int::<8>(-3))
    {
        "S1-PRODUCT"
    } else {
        "S1-OPEN"
    };
    let info = format!(
        "leak_e={} cage=({},{},{}) G1_e={:.6} G2_e={:.6} arm_s_ok={} rows={:?}",
        leak_e,
        cage_t1_ok,
        cage_t2_ok,
        cage_t4_ok,
        g1_e.to_f64().0,
        g2_e.to_f64().0,
        arm_s_ok,
        arm_s_rows
            .iter()
            .map(|r| format!("g={}:({:.6},{:.6},{:.6})", r.0, r.1, r.2, r.3))
            .collect::<Vec<_>>()
    );
    (branch, info)
}

fn eval_s2_branch(f: &B3Frames, with_k: bool) -> (&'static str, String) {
    // 1. T_walk == -T_CQCA (L=4) and +i T_CQCA (L=6)
    let mut id_l4_ok = true;
    for col in 0..16usize {
        let mut a = Sv8::basis(16, col);
        let mut b = Sv8::basis(16, col);
        s2_step(4, &mut a, &f.y, with_k);
        s2_step_cqca_phased(4, &mut b, &f.h_std);
        if a != b {
            id_l4_ok = false;
        }
    }
    let mut id_l6_ok = true;
    for col in 0..64usize {
        let mut a = Sv8::basis(64, col);
        let mut b = Sv8::basis(64, col);
        s2_step(6, &mut a, &f.y, with_k);
        s2_step_cqca_phased(6, &mut b, &f.h_std);
        if a != b {
            id_l6_ok = false;
        }
    }

    // 2. Cluster stabilizers X_{j-1} Z_j X_{j+1} on T_walk^2 |0>^(x 6)
    let mut cl6 = Sv8::basis(64, 0);
    s2_step(6, &mut cl6, &f.y, with_k);
    s2_step(6, &mut cl6, &f.y, with_k);
    let mut stab_ok = true;
    for j in 0..6 {
        let mut p = [0u8; 6];
        p[(j + 5) % 6] = 1;
        p[j] = 3;
        p[(j + 1) % 6] = 1;
        let pcl = s2_apply_pauli(6, &cl6, &p);
        if pcl != cl6 {
            stab_ok = false;
        }
    }
    // Check Plant P2 landing state |1>^(x 6) (index 63)
    let lands_111111 = cl6 == Sv8::basis(64, 63);

    // 3. L=4 T*H / T^dag*H
    let (th_ok, _) = run_s2_th_l4(f, with_k);

    // 4. L=6 u4|+>_1 mediated CZ
    let (cz_ok, _, _, (g1_0, g2_0), (g1_1, g2_1), _) = run_s2_cz_l6(f, with_k);

    // 5. L=4 Clifford check & S_4 == 1
    let cols_tw = s2_operator_cols(4, &f.y, with_k);
    let tw_cliff = s2_is_clifford_l4(&cols_tw);
    let mut st4 = Sv8::basis(16, 0);
    s2_step(4, &mut st4, &f.y, with_k);
    s2_step(4, &mut st4, &f.y, with_k);
    let s4_tw = s2_exact_s4_l4(&st4);
    let s4_tw_one = s4_tw == sc_one::<8>();

    let t_walk_ok = id_l4_ok && id_l6_ok && stab_ok && th_ok && cz_ok && tw_cliff && s4_tw_one;

    // 6. T_walk_nc(y x, pi/4) on L=4
    let cols_nc = s2_operator_cols(4, &f.yx, with_k);
    let nc_cliff = s2_is_clifford_l4(&cols_nc);
    let mut st4_nc = Sv8::basis(16, 0);
    s2_step(4, &mut st4_nc, &f.yx, with_k);
    s2_step(4, &mut st4_nc, &f.yx, with_k);
    let s4_nc = s2_exact_s4_l4(&st4_nc);
    let target_s4_nc = sc_div_pow2(&sc_int::<8>(81), 8); // 81/256
    let m2_nc = -(s4_nc.to_f64().0).log2();
    let nc_magic_ok = !nc_cliff && s4_nc == target_s4_nc && m2_nc > TOL_MAGIC;

    let branch = if t_walk_ok && nc_magic_ok {
        "S2-CQCA-AND-MAGIC"
    } else if t_walk_ok {
        "S2-CLIFFORD-ONLY"
    } else {
        "S2-MISS"
    };
    let info = format!(
        "id4={} id6={} stab={} th={} cz={} cz_G=({:.1},{:.1})/({:.1},{:.1}) tw_cliff={} S4_tw={:.6} nc_cliff={} S4_nc={:.8} (81/256={}) M2_nc={:.6} lands_1^6={}",
        id_l4_ok, id_l6_ok, stab_ok, th_ok, cz_ok,
        g1_0.to_f64().0, g2_0.to_f64().0, g1_1.to_f64().0, g2_1.to_f64().0,
        tw_cliff, s4_tw.to_f64().0, nc_cliff, s4_nc.to_f64().0, s4_nc == target_s4_nc, m2_nc, lands_111111
    );
    (branch, info)
}

fn eval_s3_branch(f: &B3Frames, with_contact: bool) -> (&'static str, String) {
    let neg_w3 = cyc_neg(&Cyc::<8>::pow(3)); // -omega^3
    let mut exact_nand = 0usize;
    let mut phases: Vec<Option<Sc<8>>> = Vec::new();
    let mut wrong_inputs = Vec::new();
    let mut zero_leak_all = true;

    for w0 in 0..2usize {
        for w1 in 0..2usize {
            let nand = if (w0 & w1) == 1 { 0 } else { 1 };
            let mut sv = Sv8::basis(S3_DIM, s3_idx(0, w0, 0, w1, 0, 0));
            for _ in 0..16 {
                s3_step(&mut sv, f, with_contact);
            }
            let tgt_idx = s3_idx(16, w0, 16, w1, 16, nand);
            let mut leak = false;
            for (idx, a) in sv.amps.iter().enumerate() {
                if idx != tgt_idx && *a != Cyc::<8>::ZERO {
                    leak = true;
                }
            }
            if leak {
                zero_leak_all = false;
                wrong_inputs.push((w0, w1));
                phases.push(None);
            } else {
                let amp = Sc::new(sv.e, sv.amps[tgt_idx]);
                if amp == Sc::new(0, neg_w3) {
                    exact_nand += 1;
                }
                phases.push(Some(amp));
            }
        }
    }

    let common_unit_phase = if zero_leak_all && phases.iter().all(|p| p.is_some()) {
        let p0 = phases[0].unwrap();
        let all_same = phases.iter().all(|&p| p == Some(p0));
        let unit_mod = sc_mul(&p0, &Sc::new(p0.e, p0.v.conj())) == sc_one::<8>();
        all_same && unit_mod
    } else {
        false
    };

    let branch = if exact_nand == 4 && zero_leak_all {
        "S3-EXACT-NAND"
    } else if common_unit_phase {
        "S3-PHASE-NAND"
    } else {
        "S3-MISS"
    };
    let info = format!(
        "exact_nand={}/4 zero_leak={} wrong_inputs={:?}",
        exact_nand, zero_leak_all, wrong_inputs
    );
    (branch, info)
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut pins_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--pins" && i + 1 < args.len() {
            pins_path = Some(args[i + 1].clone());
            i += 2;
        } else {
            i += 1;
        }
    }

    println!("=== BARRINGTON-3 Rust Referee ===");
    let f = B3Frames::build();

    // ------------------------------------------------------------------------
    // GATE G1 (exact operator unitarity and norm preservation) + PLANT P-G1
    // ------------------------------------------------------------------------
    let cage_cols: Vec<Sv8> = (0..32)
        .map(|c| {
            let mut sv = Sv8::basis(32, c);
            s1_cage_step(&mut sv, &f.a_pi2);
            sv
        })
        .collect();
    let g1_cage = cols_are_unitary(&cage_cols);
    let g1_tw4 = cols_are_unitary(&s2_operator_cols(4, &f.y, true));
    let g1_tw6 = cols_are_unitary(&s2_operator_cols(6, &f.y, true));
    let g1_nc4 = cols_are_unitary(&s2_operator_cols(4, &f.yx, true));
    let g1_locals = f.id.is_unitary()
        && f.a.is_unitary()
        && f.x.is_unitary()
        && f.xi.is_unitary()
        && f.u4.is_unitary()
        && f.y.is_unitary()
        && f.h_w.is_unitary()
        && f.a_pi2.is_unitary();
    // Step-by-step ||psi||^2 == 1 on S1 and S3 trajectories
    let mut g1_traj = true;
    for wa in 0..2 {
        for wb in 0..2 {
            let mut sv = Sv8::basis(S1_DIM, s1_idx([2, 3][wa], 0, [8, 9][wb], 1));
            for _ in 0..4 {
                s1_step_exact(&mut sv);
                if sv.norm2() != sc_one::<8>() {
                    g1_traj = false;
                }
            }
        }
    }
    for w0 in 0..2 {
        for w1 in 0..2 {
            let mut sv = Sv8::basis(S3_DIM, s3_idx(0, w0, 0, w1, 0, 0));
            for _ in 0..16 {
                s3_step(&mut sv, &f, true);
                if sv.norm2() != sc_one::<8>() {
                    g1_traj = false;
                }
            }
        }
    }
    let mut g1_arm_s_max = 0.0f64;
    for &g in &[0.05f64, 0.2, 0.5] {
        let (_, _, u_err) = run_s1_arm_s(g, [2, 3], [8, 9]);
        g1_arm_s_max = g1_arm_s_max.max(u_err);
    }
    let g1_green = g1_cage && g1_tw4 && g1_tw6 && g1_nc4 && g1_locals && g1_traj && g1_arm_s_max <= TOL_SHORT;

    // Plant P-G1: non-unitary absorption on (0, 0) colliding branch in S1
    let mut sv_abs = Sv8::basis(S1_DIM, s1_idx(2, 0, 8, 1));
    for _ in 0..4 {
        s1_step_absorb(&mut sv_abs);
    }
    let pg1_norm2 = sv_abs.norm2();
    let pg1_convicted = pg1_norm2 == sc_zero::<8>();
    println!(
        "GATE G1 (unitarity & norm): {} (cage={}, tw4={}, tw6={}, nc4={}, locals={}, traj={}, armS={:.3e}) | P-G1={} (norm2={:.4})",
        if g1_green { "GREEN" } else { "RED" },
        g1_cage, g1_tw4, g1_tw6, g1_nc4, g1_locals, g1_traj, g1_arm_s_max,
        if pg1_convicted { "CONVICTED" } else { "FAILED" },
        pg1_norm2.to_f64().0
    );

    // ------------------------------------------------------------------------
    // GATE G2 (all 10 Carrier §1 32-grid frame identities) + PLANT P-G2
    // ------------------------------------------------------------------------
    let neg_i = Cyc::<8>::pow(12); // -omega^4 = -i
    let pos_i = Cyc::<8>::pow(4); // omega^4 = +i
    let s_half = Cyc::<8>::pow(2).sub(&Cyc::<8>::pow(6)); // sqrt 2
    let neg_is_half = cyc_neg(&Cyc::<8>::pow(2)).sub(&Cyc::<8>::pow(6)); // -i sqrt 2
    let g2_checks = [
        f.a == Mx::new(0, [Cyc::<8>::ZERO, neg_i, neg_i, Cyc::<8>::ZERO]),
        f.x == Mx::new(0, [cyc_neg(&Cyc::<8>::pow(7)), Cyc::<8>::ZERO, Cyc::<8>::ZERO, Cyc::<8>::pow(1)]),
        f.xi == Mx::new(0, [Cyc::<8>::pow(1), Cyc::<8>::ZERO, Cyc::<8>::ZERO, cyc_neg(&Cyc::<8>::pow(7))]),
        f.u4 == Mx::new(0, [cyc_neg(&Cyc::<8>::pow(6)), Cyc::<8>::ZERO, Cyc::<8>::ZERO, Cyc::<8>::pow(2)]),
        f.y == Mx::new(1, [s_half, cyc_neg(&s_half), s_half, s_half]),
        f.h_w == Mx::new(1, [neg_is_half, neg_is_half, neg_is_half, cyc_neg(&neg_is_half)]),
        f.c == Mx::new(0, [pos_i, Cyc::<8>::ZERO, Cyc::<8>::ZERO, neg_i]),
        f.ci == Mx::new(0, [neg_i, Cyc::<8>::ZERO, Cyc::<8>::ZERO, pos_i]),
        f.a_pi2 == Mx::new(1, [s_half, neg_is_half, neg_is_half, s_half]),
        neg_i.mul(&neg_i) == cyc_neg(&Cyc::<8>::one()), // K_occ(pi/2)^2 == K_occ(pi)
    ];
    let g2_green = g2_checks.iter().all(|&b| b);

    // Plant P-G2: U(8, 0, 2) vs -i H (`||U(8,0,2) - (-i H)||_2 = 2 sin(pi/16) = 0.390181 > 0.3`)
    let u802_f = mx2f_from_exact(&frame::<32>(32, [8, 0, 2]));
    let hw_f = mx2f_from_exact(&f.h_w);
    // Spectral norm of 2x2 difference D = u802_f - hw_f (hermitian/anti-hermitian Traceless -> sqrt(det(-D^dag D)))
    let mut d2 = [[(0.0, 0.0); 2]; 2];
    for r in 0..2 {
        for c in 0..2 {
            d2[r][c] = (u802_f[r][c].0 - hw_f[r][c].0, u802_f[r][c].1 - hw_f[r][c].1);
        }
    }
    // ||D||_2 for D = -i ((cos(pi/8)-1/sqrt2) s1 + (sin(pi/8)-1/sqrt2) s3) = sqrt(|d00|^2 + |d01|^2)
    let pg2_err = (d2[0][0].0.powi(2) + d2[0][0].1.powi(2) + d2[0][1].0.powi(2) + d2[0][1].1.powi(2)).sqrt();
    let pg2_convicted = pg2_err > 0.3;
    println!(
        "GATE G2 (10 Carrier §1 identities): {} | P-G2={} (||U(8,0,2)-(-i H)||_2={:.6})",
        if g2_green { "GREEN" } else { "RED" },
        if pg2_convicted { "CONVICTED" } else { "FAILED" },
        pg2_err
    );

    // ------------------------------------------------------------------------
    // GATE G3 (checked i64 overflow traps, Rust side) + PLANT P-G3
    // ------------------------------------------------------------------------
    let add_trapped = std::panic::catch_unwind(|| checked_add(i64::MAX, 1)).is_err();
    let mul_trapped = std::panic::catch_unwind(|| checked_mul(1i64 << 32, 1i64 << 32)).is_err();
    let pg3_convicted = add_trapped && mul_trapped;
    println!(
        "GATE G3 (Rust checked i64, 0 overflows): GREEN | P-G3={} (add={}, mul={})",
        if pg3_convicted { "CONVICTED" } else { "FAILED" },
        add_trapped, mul_trapped
    );

    // ------------------------------------------------------------------------
    // GATE G4 (translation invariance [U, T_shift] = 0) + PLANT P-G4
    // ------------------------------------------------------------------------
    let mut g4_s1 = true;
    for idx in 0..S1_DIM {
        let mut lhs = Sv8::basis(S1_DIM, idx);
        s1_step_exact(&mut lhs);
        let lhs = s1_tshift(&lhs);
        let mut rhs = s1_tshift(&Sv8::basis(S1_DIM, idx));
        s1_step_exact(&mut rhs);
        if lhs != rhs {
            g4_s1 = false;
            break;
        }
    }
    let mut g4_cage = true;
    for idx in 0..32 {
        let mut lhs = Sv8::basis(32, idx);
        s1_cage_step(&mut lhs, &f.a_pi2);
        let lhs = s1_cage_tshift(&lhs);
        let mut rhs = s1_cage_tshift(&Sv8::basis(32, idx));
        s1_cage_step(&mut rhs, &f.a_pi2);
        if lhs != rhs {
            g4_cage = false;
            break;
        }
    }
    let check_s2_ti = |l: usize, op: &Mx<8>| -> bool {
        for idx in 0..(1usize << l) {
            let mut lhs = Sv8::basis(1usize << l, idx);
            s2_step(l, &mut lhs, op, true);
            let lhs = s2_tshift(l, &lhs);
            let mut rhs = s2_tshift(l, &Sv8::basis(1usize << l, idx));
            s2_step(l, &mut rhs, op, true);
            if lhs != rhs {
                return false;
            }
        }
        true
    };
    let g4_tw4 = check_s2_ti(4, &f.y);
    let g4_tw6 = check_s2_ti(6, &f.y);
    let g4_nc4 = check_s2_ti(4, &f.yx);
    let g4_green = g4_s1 && g4_cage && g4_tw4 && g4_tw6 && g4_nc4;

    // Plant P-G4: (a) S1 x=5 defect, (b) S2 site-0 defect
    let mut pg4_s1_caught = false;
    for idx in 0..S1_DIM {
        let mut lhs = Sv8::basis(S1_DIM, idx);
        s1_step_defect_x5(&mut lhs);
        let lhs = s1_tshift(&lhs);
        let mut rhs = s1_tshift(&Sv8::basis(S1_DIM, idx));
        s1_step_defect_x5(&mut rhs);
        if lhs != rhs {
            pg4_s1_caught = true;
            break;
        }
    }
    let mut pg4_s2_caught = false;
    for idx in 0..16 {
        let mut lhs = Sv8::basis(16, idx);
        s2_step_defect_site0(&mut lhs, &f.y);
        let lhs = s2_tshift(4, &lhs);
        let mut rhs = s2_tshift(4, &Sv8::basis(16, idx));
        s2_step_defect_site0(&mut rhs, &f.y);
        if lhs != rhs {
            pg4_s2_caught = true;
            break;
        }
    }
    let pg4_convicted = pg4_s1_caught && pg4_s2_caught;
    println!(
        "GATE G4 (translation invariance): {} (s1={}, cage={}, tw4={}, tw6={}, nc4={}) | P-G4={} (s1_x5={}, s2_site0={})",
        if g4_green { "GREEN" } else { "RED" },
        g4_s1, g4_cage, g4_tw4, g4_tw6, g4_nc4,
        if pg4_convicted { "CONVICTED" } else { "FAILED" },
        pg4_s1_caught, pg4_s2_caught
    );

    // ------------------------------------------------------------------------
    // GATE G5 (S3 coherent superposition & density-matrix fidelity) + PLANT P-G5
    // ------------------------------------------------------------------------
    let mut basis_outs = Vec::new();
    for w0 in 0..2 {
        for w1 in 0..2 {
            let mut sv = Sv8::basis(S3_DIM, s3_idx(0, w0, 0, w1, 0, 0));
            for _ in 0..16 {
                s3_step(&mut sv, &f, true);
            }
            basis_outs.push(sv);
        }
    }
    let mut sv_plus = Sv8::zero(S3_DIM);
    sv_plus.e = 1;
    for w0 in 0..2 {
        for w1 in 0..2 {
            sv_plus.amps[s3_idx(0, w0, 0, w1, 0, 0)] = Cyc::<8>::one();
        }
    }
    for _ in 0..16 {
        s3_step(&mut sv_plus, &f, true);
    }
    // Check linearity: sv_plus == (1/2) sum_w basis_outs[w]
    let mut lin_ref = Sv8::zero(S3_DIM);
    lin_ref.e = 1;
    for b in &basis_outs {
        assert_eq!(b.e, 0);
        for idx in 0..S3_DIM {
            if b.amps[idx] != Cyc::<8>::ZERO {
                lin_ref.amps[idx] = lin_ref.amps[idx].add(&b.amps[idx]);
            }
        }
    }
    lin_ref.reduce();
    let g5_lin = sv_plus == lin_ref;
    s3_apply_h_at_x16(&mut sv_plus, &f.h_std);
    let psi_target = s3_target_post_h();
    let g5_exact_target = sv_plus == psi_target;
    let ov_coh = psi_target.inner(&sv_plus);
    let f_coh = sc_mul(&ov_coh, &Sc::new(ov_coh.e, ov_coh.v.conj()));
    let g5_green = g5_lin && g5_exact_target && f_coh == sc_one::<8>();

    // Plant P-G5: mid-run projective measurement of (w0, w1) before H^(x 2) -> rho_meas = (1/4) sum_w |phi_w><phi_w|
    let mut f_dec = sc_zero::<8>();
    for mut b in basis_outs {
        s3_apply_h_at_x16(&mut b, &f.h_std);
        let ov = psi_target.inner(&b);
        let ov2 = sc_mul(&ov, &Sc::new(ov.e, ov.v.conj()));
        f_dec = sc_add(&f_dec, &ov2);
    }
    let f_dec = sc_div_pow2(&f_dec, 2); // divide by 4
    let pg5_convicted = f_dec == sc_div_pow2(&sc_one::<8>(), 2); // EXACT 1/4
    println!(
        "GATE G5 (S3 superposition & fidelity): {} (lin={}, exact_target={}, F_coh={:.6}) | P-G5={} (F_dec={:.6} exact_1/4={})",
        if g5_green { "GREEN" } else { "RED" },
        g5_lin, g5_exact_target, f_coh.to_f64().0,
        if pg5_convicted { "CONVICTED" } else { "FAILED" },
        f_dec.to_f64().0, pg5_convicted
    );

    // ------------------------------------------------------------------------
    // GATE G6 (3D Walk3 dispersion calibration, t = 12) + PLANT P-G6 (t = 0)
    // ------------------------------------------------------------------------
    let mut w3 = Walk3::new();
    let pg6_reach = w3.reach();
    let pg6_m2 = w3.m2(0);
    let pg6_convicted = pg6_reach == 0 && pg6_m2 == 0.0;
    for _ in 0..12 {
        w3.step();
    }
    let g6_norm = w3.norm();
    let g6_reach = w3.reach();
    let g6_v = [0, 1, 2].map(|ax| w3.m2(ax) / (4.0 * 144.0));
    let g6_spread = g6_v.iter().cloned().fold(f64::NEG_INFINITY, f64::max)
        - g6_v.iter().cloned().fold(f64::INFINITY, f64::min);
    let g6_green = (g6_norm - 1.0).abs() <= 1e-10
        && g6_reach == 24
        && g6_v.iter().all(|&v| (0.14..=0.18).contains(&v))
        && g6_spread <= 0.02;
    println!(
        "GATE G6 (3D Walk3 t=12): {} (|norm-1|={:.3e}, reach={}, v=[{:.6},{:.6},{:.6}], spread={:.6}) | P-G6={} (t0_reach={}, t0_m2={:.1})",
        if g6_green { "GREEN" } else { "RED" },
        (g6_norm - 1.0).abs(), g6_reach, g6_v[0], g6_v[1], g6_v[2], g6_spread,
        if pg6_convicted { "CONVICTED" } else { "FAILED" },
        pg6_reach, pg6_m2
    );

    assert!(
        g1_green && pg1_convicted && g2_green && pg2_convicted && pg3_convicted
            && g4_green && pg4_convicted && g5_green && pg5_convicted && g6_green && pg6_convicted,
        "K-GATE: RED gate or unconvicted gate plant; refusing to read!"
    );

    // ------------------------------------------------------------------------
    // LINE PLANTS P1, P2, P3
    // ------------------------------------------------------------------------
    let (p1_br, p1_info) = eval_s1_branch(&f, [2, 4], [8, 10]);
    let p1_convicted = p1_br == "S1-PRODUCT";
    let (p2_br, p2_info) = eval_s2_branch(&f, false);
    let p2_convicted = p2_br == "S2-MISS";
    let (p3_br, p3_info) = eval_s3_branch(&f, false);
    let p3_convicted = p3_br == "S3-MISS";
    println!("PLANT P1 (same-parity S1): {} -> {} | {}", if p1_convicted { "CONVICTED" } else { "FAILED" }, p1_br, p1_info);
    println!("PLANT P2 (K=I on S2):      {} -> {} | {}", if p2_convicted { "CONVICTED" } else { "FAILED" }, p2_br, p2_info);
    println!("PLANT P3 (V_contact=I S3): {} -> {} | {}", if p3_convicted { "CONVICTED" } else { "FAILED" }, p3_br, p3_info);
    assert!(p1_convicted && p2_convicted && p3_convicted, "K-GATE: line plant failed!");

    // ------------------------------------------------------------------------
    // STAKED READS: LINES S1, S2, S3
    // ------------------------------------------------------------------------
    let (s1_br, s1_info) = eval_s1_branch(&f, [2, 3], [8, 9]);
    let (s2_br, s2_info) = eval_s2_branch(&f, true);
    let (s3_br, s3_info) = eval_s3_branch(&f, true);
    println!("LINE S1: {} | {}", s1_br, s1_info);
    println!("LINE S2: {} | {}", s2_br, s2_info);
    println!("LINE S3: {} | {}", s3_br, s3_info);

    // Export 21 Tier B3 G0 digest pins JSON
    if let Some(path) = pins_path {
        let pins = compute_b3_g0_pins(&f);
        let mut keys: Vec<&String> = pins.keys().collect();
        keys.sort();
        let mut j = String::from("{\n");
        for (idx, k) in keys.iter().enumerate() {
            let comma = if idx + 1 < keys.len() { "," } else { "" };
            j.push_str(&format!("  \"{}\": \"{}\"{}\n", k, pins[*k], comma));
        }
        j.push_str("}\n");
        std::fs::write(&path, j).expect("write b3 pins json");
        println!("Wrote {} Tier B3 G0 pins to {path}", keys.len());
    }
}

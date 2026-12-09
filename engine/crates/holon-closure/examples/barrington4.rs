//! BARRINGTON-4 campaign driver: runs Gates C0–C5 and Plants P-C0–P-C5 BEFORE any staked read.
//! Aborts with `K-GATE -> NOT READ` if any gate is RED or any plant fails to convict.

use holon_closure::barrington4_ref::{
    run_gate_c0, run_gate_c1, run_gate_c2, run_gate_c3, run_gate_c4, run_gate_c5, run_line_r1,
    run_line_r2, run_line_r3, run_line_r4, run_line_r5, run_line_r6,
};

fn main() {
    println!("=== BARRINGTON-4: EXACT COMPLEXITY PLACEMENT ACROSS SIX RESOURCE REGIMES ===");
    println!("Instrument of record: Rust exact referee (holon_closure::barrington4_ref)");
    println!();

    // ------------------------------------------------------------------------
    // PHASE 1: GATES C0–C5 AND PLANTS P-C0–P-C5 (MANDATORY BEFORE ANY READ)
    // ------------------------------------------------------------------------
    println!("--- PHASE 1: GATES C0-C5 AND PLANTED FAULTS P-C0-P-C5 ---");

    let c0 = run_gate_c0(false);
    let p_c0 = run_gate_c0(true);
    let p_c0_conv = !p_c0.green;
    println!(
        "Gate C0 (R1 finite-group BFS & unitarity): {} (|Q_8|={:?}, |2O|={:?}, valid=({:?},{:?}))",
        if c0.green { "GREEN" } else { "RED" },
        c0.q8_order,
        c0.o2_order,
        c0.q8_valid,
        c0.o2_valid
    );
    println!(
        "  Plant P-C0 (add x=U(0,0,2) to cap-60 BFS): {} (o2_order={:?})",
        if p_c0_conv { "CONVICTED" } else { "FAILED" },
        p_c0.o2_order
    );

    let c1 = run_gate_c1(false);
    let p_c1 = run_gate_c1(true);
    let p_c1_conv = !p_c1.green;
    println!(
        "Gate C1 (R2 Choi CP & TP at e=29/35): {} (tr_err={:.3e}, tp_err={:.3e}, herm_err={:.3e}, min_eig={:.6e})",
        if c1.green { "GREEN" } else { "RED" },
        c1.tr_err,
        c1.tp_err,
        c1.herm_err,
        c1.min_eig
    );
    println!(
        "  Plant P-C1 (non-CP diag(0.5, 1, 1)): {} (tr_err={:.3e}, tp_err={:.3e}, min_eig={:.6})",
        if p_c1_conv { "CONVICTED" } else { "FAILED" },
        p_c1.tr_err,
        p_c1.tp_err,
        p_c1.min_eig
    );

    let c2 = run_gate_c2(false, false);
    let p_c2a = run_gate_c2(true, false);
    let p_c2b = run_gate_c2(false, true);
    let p_c2a_conv = !p_c2a.green;
    let p_c2b_conv = !p_c2b.green;
    println!(
        "Gate C2 (R3 bath POVM & Aaronson n=4): {} (z_err={:.3e}, y_err={:.3e}, pz_err={:.3e}, P_post_no={:.6e}, P_post_yes={:.6})",
        if c2.green { "GREEN" } else { "RED" },
        c2.z_complete_err,
        c2.y_complete_err,
        c2.pz_max_err,
        c2.p_post_no,
        c2.p_post_yes
    );
    println!(
        "  Plant P-C2a (K_1 -> 2 K_1 at g_S1R(16,0)): {} (z_complete_err={:.6})",
        if p_c2a_conv { "CONVICTED" } else { "FAILED" },
        p_c2a.z_complete_err
    );
    println!(
        "  Plant P-C2b (drop |0^n> projection at n=4): {} (P_post_no={:.6}, P_post_yes={:.6})",
        if p_c2b_conv { "CONVICTED" } else { "FAILED" },
        p_c2b.p_post_no,
        p_c2b.p_post_yes
    );

    let c3 = run_gate_c3(false);
    let p_c3 = run_gate_c3(true);
    let p_c3_conv = !p_c3.green;
    println!(
        "Gate C3 (R4 SU(2) unitarity, det & dispersion trace): {} (u_err={:.3e}, det_err={:.3e}, tr_err={:.3e})",
        if c3.green { "GREEN" } else { "RED" },
        c3.max_unitary_err,
        c3.max_det_err,
        c3.max_trace_err
    );
    println!(
        "  Plant P-C3 (drop second S_1(1)): {} (u_err={:.3e}, det_err={:.3e}, tr_err={:.6})",
        if p_c3_conv { "CONVICTED" } else { "FAILED" },
        p_c3.max_unitary_err,
        p_c3.max_det_err,
        p_c3.max_trace_err
    );

    let c4 = run_gate_c4(false);
    let p_c4 = run_gate_c4(true);
    let p_c4_conv = !p_c4.green;
    println!(
        "Gate C4 (R5 exact i64 J_3 & additive Q_tot=1/3 mult): {} (J^2==3J: {}, tr={}, v1={:?}, v2={:?}, mult={})",
        if c4.green { "GREEN" } else { "RED" },
        c4.j_sq_eq_3j,
        c4.trace_val,
        c4.v1_out,
        c4.v2_out,
        c4.q_tot_third_mult
    );
    println!(
        "  Plant P-C4 (replace J_3 by 3 I_3): {} (tr={}, v1={:?}, v2={:?})",
        if p_c4_conv { "CONVICTED" } else { "FAILED" },
        p_c4.trace_val,
        p_c4.v1_out,
        p_c4.v2_out
    );

    let c5 = run_gate_c5(false);
    let p_c5 = run_gate_c5(true);
    let p_c5_conv = !p_c5.green;
    println!(
        "Gate C5 (R6 Walk3 norm & reach at T=4): {} (norm_err={:.3e}, reach={} half-cells)",
        if c5.green { "GREEN" } else { "RED" },
        c5.norm_err,
        c5.reach
    );
    println!(
        "  Plant P-C5 (freeze Walk3 at T=0): {} (reach={} half-cells)",
        if p_c5_conv { "CONVICTED" } else { "FAILED" },
        p_c5.reach
    );

    let all_gates_green = c0.green && c1.green && c2.green && c3.green && c4.green && c5.green;
    let all_plants_conv =
        p_c0_conv && p_c1_conv && p_c2a_conv && p_c2b_conv && p_c3_conv && p_c4_conv && p_c5_conv;

    println!();
    if !all_gates_green || !all_plants_conv {
        println!("K-GATE TRIGGERED: gates_green={}, plants_convicted={} -> NOT READ", all_gates_green, all_plants_conv);
        std::process::exit(1);
    }
    println!("ALL 6 GATES GREEN AND 7/7 PLANTED SUB-FAULTS CONVICTED -> PROCEEDING TO STAKED READS");
    println!();

    // ------------------------------------------------------------------------
    // PHASE 2: STAKED READS R1–R6
    // ------------------------------------------------------------------------
    println!("--- PHASE 2: STAKED READS R1-R6 ---");

    let r1 = run_line_r1();
    println!("LINE R1 (external 1-thing frames):");
    println!("  full 4-grid derived series (Q_8, ACC^0[2]): {:?}", r1.q8_series);
    println!("  axis-only 8-grid <a,y,u4> derived series (2O, ACC^0[6]): {:?}", r1.o2_series);
    println!("  full 8-grid U(4,4,4): tr.e={}, inf_cap60={}", r1.u444_tr.e, r1.u444_inf);
    println!("  32-grid w=y x y^-1 x: tr.e={}, [w, c w c^-1]!=I: {}", r1.w32_tr.e, r1.w32_noncomm);
    println!("  BRANCH: {}", r1.branch);

    let r2 = run_line_r2();
    println!("LINE R2 (walk + read CPTP channel -> BQP):");
    println!("  Choi max eig err over e in {{0,0.5,29/35,1}}: {:.3e}, min_eig={:.6e}", r2.choi_max_eig_err, r2.choi_min_eig);
    println!("  Stinespring 4q partial trace vs 2q mixed max diff: {:.3e}", r2.stinespring_max_err);
    println!(
        "  Trace-distance contraction: {}/16 contracted ({} strictly), max_violation={:.3e}",
        r2.td_contracted_all, r2.td_strictly_contracted, r2.max_td_violation
    );
    println!("  BRANCH: {}", r2.branch);

    let r3 = run_line_r3();
    println!("LINE R3 (read outcomes vs postselection: Born BQP vs PostBQP=PP):");
    println!("  Z-basis state-independence max err: {:.3e}", r3.z_indep_max_err);
    println!("  Y-basis POVM exact formula max err: {:.3e}", r3.y_povm_max_err);
    for row in &r3.rows {
        println!(
            "  Aaronson gadget n={}: NO(s=N/2) P_post={:.3e} P_Born={:.8e} | YES(s=N/2+1) P_post={:.12} P_Born={:.8e} (exact={:.8e}, err={:.3e})",
            row.n,
            row.p_post_no,
            row.p_born_no,
            row.p_post_yes,
            row.p_born_yes,
            row.exact_born_yes,
            (row.p_born_yes - row.exact_born_yes).abs()
        );
    }
    println!("  BRANCH: {}", r3.branch);

    let r4 = run_line_r4();
    println!("LINE R4 (2,048 cuts & coarsest cut -> BQP / <= BQP/poly):");
    println!("  64/64 midpoint momenta 5 cyclic starts max conjugacy err: {:.3e}", r4.max_conj_err);
    println!("  64/64 midpoint momenta 5 cyclic starts max trace err: {:.3e}", r4.max_trace_err);
    println!("  64/64 genuine cuts: F_6 max err={:.3e}, F_7 max err={:.3e}", r4.max_f6_err, r4.max_f7_err);
    println!("  BRANCH: {}", r4.branch);

    let r5 = run_line_r5();
    println!("LINE R5 (rank-1 J_3 & exact thirds -> TC^0 / U(1)^3 / ACC^0[3] / encoded BQP):");
    println!("  J_3 exact i64 checks: {}", r5.j3_exact_ok);
    println!(
        "  Single-particle U(1)^3 comm err={:.3e}, Z_3 order-3 err={:.3e}, nontrivial={}",
        r5.u1_3_comm_err, r5.z3_order_3_err, r5.z3_not_trivial
    );
    println!(
        "  Additive Q_tot=1/3 mult={}, [U_exch,Q]={:.3e}, [U_ph,Q]={:.3e}, Q_tot,4(logical)-2/3={:.3e}",
        r5.q_tot_third_mult, r5.u_exch_comm_err, r5.u_ph_comm_err, r5.u_ent_comm_err
    );
    println!(
        "  Logical SU(2) density: tr(w_L).e={}, noncomm={}, Makhlin (G1=0:{}, G2=1:{})",
        r5.logical_w_tr.e, r5.logical_noncomm, r5.makhlin_g1_zero, r5.makhlin_g2_one
    );
    println!("  BRANCH: {}", r5.branch);

    let r6 = run_line_r6();
    println!("LINE R6 (speed-limit light cone vs NC/AC -> Omega(n^(1/D)), QNC^0 at const T):");
    println!("  Walk3 (cycle=false, T=4): norm_err={:.3e}, reach={} half-cells (4 cells)", r6.norm_err, r6.reach);
    for d in 1..=6 {
        let a = r6.amps_d1_to_d6[d - 1];
        println!("  d={} cells (2d={} half-cells): ||psi(32,32,32)||_2 = {:.12e}", d, 2 * d, a);
    }
    println!("  BRANCH: {}", r6.branch);

    println!();
    println!("=== SUMMARY OF BRANCHES ===");
    println!("R1: {}", r1.branch);
    println!("R2: {}", r2.branch);
    println!("R3: {}", r3.branch);
    println!("R4: {}", r4.branch);
    println!("R5: {}", r5.branch);
    println!("R6: {}", r6.branch);
}

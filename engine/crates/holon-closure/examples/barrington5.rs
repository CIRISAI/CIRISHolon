//! BARRINGTON-5 driver: P against NP, using the frame's own structure maximally.
//! Stake: `conformance/omega/BARRINGTON5_STAKE.md` (FROZEN commit `9d2e5a8b`).
//!
//! Runs Phase 1 (Gates D0-D3 + Plants P-D0a, P-D0b, P-D1a, P-D1b, P-D2a, P-D2b, P-D3) first.
//! Enforces `K-GATE`: any RED gate or non-convicted plant aborts with `NOT READ`.

use holon_closure::barrington5_ref::*;

fn main() {
    println!("========================================================================");
    println!("BARRINGTON-5: P AGAINST NP, USING THE FRAME'S OWN STRUCTURE MAXIMALLY");
    println!("Stake: conformance/omega/BARRINGTON5_STAKE.md (FROZEN 9d2e5a8b)");
    println!("Instrument of record: holon_closure::barrington5_ref (Rust exact)");
    println!("========================================================================");

    // ------------------------------------------------------------------------
    // Phase 1: Gates (D0-D3) and Planted Faults (7 plants)
    // ------------------------------------------------------------------------
    println!("\n--- PHASE 1: GATES (D0-D3) AND PLANTS (P-D0a..P-D3) ---");

    // Gate D0 + P-D0a + P-D0b
    let d0 = run_gate_d0(false, false);
    let pd0a = run_gate_d0(true, false);
    let pd0b = run_gate_d0(false, true);
    let pd0a_conv = !pd0a.green;
    let pd0b_conv = !pd0b.green;
    println!(
        "D0   [{}]: rho_ss={:.12} (err={:.3e}), r={:.6}% (err={:.3e}), loss_err={:.3e}, U_err={:.3e}, truth={}/8, S_vN={:.3e}",
        if d0.green { "GREEN" } else { "RED" },
        d0.rent.rho_ss,
        (d0.rent.rho_ss - TARGET_RHO_SS).abs(),
        d0.rent.upkeep_frac * 100.0,
        (d0.rent.upkeep_frac - TARGET_UPKEEP_FRAC).abs(),
        d0.rent.first_beat_loss_err,
        d0.bennett.unitary_err,
        d0.bennett.truth_ok,
        d0.bennett.s_vn_bits,
    );
    println!(
        "  P-D0a [{}]: omit uncomputation -> S_vN={:.12} bits, eigs={:?}",
        if pd0a_conv { "CONVICTED" } else { "MISSED" },
        pd0a.bennett.s_vn_bits,
        pd0a.bennett.rho34_eigs,
    );
    println!(
        "  P-D0b [{}]: pump a=0.0 -> rho_ss={:.3e} (err={:.3e})",
        if pd0b_conv { "CONVICTED" } else { "MISSED" },
        pd0b.rent.rho_ss,
        (pd0b.rent.rho_ss - TARGET_RHO_SS).abs(),
    );

    // Gate D1 + P-D1a + P-D1b
    let d1 = run_gate_d1(false, false);
    let pd1a = run_gate_d1(true, false);
    let pd1b = run_gate_d1(false, true);
    let pd1a_conv = !pd1a.green;
    let pd1b_conv = !pd1b.green;
    println!(
        "D1   [{}]: counts_ok={}, disagree={}, Tr_sum(F_0^2)={:.6} (err={:.3e})",
        if d1.green { "GREEN" } else { "RED" },
        d1.counts_ok,
        d1.disagree,
        d1.tr2_sum,
        d1.tr2_err,
    );
    println!(
        "  P-D1a [{}]: flip P=3 cosine (-4 -> +4) -> disagree={}, counts_ok={}",
        if pd1a_conv { "CONVICTED" } else { "MISSED" },
        pd1a.disagree,
        pd1a.counts_ok,
    );
    println!(
        "  P-D1b [{}]: evaluate Tr_sum(F_0^1) -> {:.6} (err={:.3e})",
        if pd1b_conv { "CONVICTED" } else { "MISSED" },
        pd1b.tr2_sum,
        pd1b.tr2_err,
    );

    // Gate D2 + P-D2a + P-D2b
    let d2 = run_gate_d2(false, false);
    let pd2a = run_gate_d2(true, false);
    let pd2b = run_gate_d2(false, true);
    let pd2a_conv = !pd2a.green;
    let pd2b_conv = !pd2b.green;
    println!(
        "D2   [{}]: |Q_8|={:?}, |2O|={:?}, nand2_len={}, nand2_ok={}/16, S_4(a,y,x,c)==0: {}",
        if d2.green { "GREEN" } else { "RED" },
        d2.q8_order,
        d2.o2_order,
        d2.nand2_len,
        d2.nand2_ok,
        d2.s4_is_zero,
    );
    println!(
        "  P-D2a [{}]: shared eval_s4 on 3x3 (E_12,E_22,E_23,E_33) -> S_4==0: {}, E_13={}",
        if pd2a_conv { "CONVICTED" } else { "MISSED" },
        pd2a.s4_is_zero,
        pd2a.s4_3x3_e13,
    );
    println!(
        "  P-D2b [{}]: replace a->id in nand_tree(2,0) -> nand2_ok={}/16",
        if pd2b_conv { "CONVICTED" } else { "MISSED" },
        pd2b.nand2_ok,
    );

    // Gate D3 + P-D3
    let d3 = run_gate_d3(false);
    let pd3 = run_gate_d3(true);
    let pd3_conv = !pd3.green;
    println!(
        "D3   [{}]: U_err={:.3e}, amp(s=0)={:.12} (err={:.3e}), amp(s=1)={:.12} (err={:.3e})",
        if d3.green { "GREEN" } else { "RED" },
        d3.unitary_err,
        d3.amp_s0,
        d3.err_s0,
        d3.amp_s1,
        d3.err_s1,
    );
    println!(
        "  P-D3  [{}]: drop second H^(x 4) -> amp(s=0)={:.12} (err={:.3e}), amp(s=1)={:.12} (err={:.3e})",
        if pd3_conv { "CONVICTED" } else { "MISSED" },
        pd3.amp_s0,
        pd3.err_s0,
        pd3.amp_s1,
        pd3.err_s1,
    );

    let all_gates = d0.green && d1.green && d2.green && d3.green;
    let all_plants =
        pd0a_conv && pd0b_conv && pd1a_conv && pd1b_conv && pd2a_conv && pd2b_conv && pd3_conv;
    if !(all_gates && all_plants) {
        println!("\nK-GATE: NOT READ (all_gates={}, all_plants={})", all_gates, all_plants);
        std::process::exit(1);
    }
    println!("\nK-GATE: PASSED (4/4 gates GREEN, 7/7 plants CONVICTED). Proceeding to staked reads.");

    // ------------------------------------------------------------------------
    // Phase 2: Staked Reads (Lines N1-N3)
    // ------------------------------------------------------------------------
    println!("\n--- PHASE 2: STAKED READS (LINES N1-N3) ---");

    // Line N1
    let n1 = run_line_n1();
    println!("\n[Line N1] Branch: {}", n1.branch);
    println!(
        "  RENT-CUT-1 (4,000 held beats): rho_ss={:.12}, rent={:.12e}, r={:.6}%",
        n1.rent.rho_ss,
        n1.rent.rent,
        n1.rent.upkeep_frac * 100.0
    );
    println!(
        "  First-beat cut: rho_cut1={:.12}, |(1 - rho_cut1/rho_ss) - r|={:.3e}",
        n1.rent.rho_cut1, n1.rent.first_beat_loss_err
    );
    println!(
        "  Steady-state cumulative upkeep U(T): U(10)={:.12e}, U(100)={:.12e}, U(1000)={:.12e}",
        n1.rent.u10, n1.rent.u100, n1.rent.u1000
    );
    println!(
        "  Linearity ratios: U(100)/U(10)={:.15} (err={:.3e}), U(1000)/U(100)={:.15} (err={:.3e})",
        n1.rent.ratio_100_10,
        (n1.rent.ratio_100_10 - 10.0).abs(),
        n1.rent.ratio_1000_100,
        (n1.rent.ratio_1000_100 - 10.0).abs()
    );
    println!(
        "  Bennett 6-qubit 2-CNF SAT verifier (uncompute=true): U_err={:.3e}, truth={}/8 (sat={}), max_norm_err={:.3e}, ||rho34-|00><00|||_max={:.3e}, S_vN={:.3e} bits",
        n1.bennett_rev.unitary_err,
        n1.bennett_rev.truth_ok,
        n1.bennett_rev.sat_count,
        n1.bennett_rev.max_norm_err,
        n1.bennett_rev.rho34_zero_err,
        n1.bennett_rev.s_vn_bits
    );
    println!(
        "  Bennett 6-qubit contrast (uncompute=false): S_vN={:.15} bits (err vs 1.5 = {:.3e}), eigs={:?}",
        n1.bennett_no_uncomp.s_vn_bits,
        (n1.bennett_no_uncomp.s_vn_bits - 1.5).abs(),
        n1.bennett_no_uncomp.rho34_eigs
    );

    // Line N2
    let n2 = run_line_n2();
    println!("\n[Line N2] Branch: {}", n2.branch);
    println!(
        "  PERIODS-32 exact Z[zeta_32] census (disagree={}): {:?}",
        n2.census_disagree, n2.census_counts
    );
    println!(
        "  Returning modes ({}/6208): max ||U^P - I||_max={:.3e}, min_{{1<=q<P, P>=2}} ||U^q - I||_max={:.6}, max ||U^96 - I||_max={:.3e}",
        n2.returning_count, n2.max_up_err, n2.min_uq_lt_p, n2.max_u96_err
    );
    println!("  1D Chebyshev factored trace vs Kahan 32,768-mode sum:");
    for row in &n2.traces {
        println!(
            "    T={:2}: Tr_1D={:14.6}, Tr_sum={:14.6}, |diff|={:.3e}",
            row.t, row.tr_1d, row.tr_sum, row.err
        );
    }
    println!("  Multi-particle #SAT phase-oracle return amplitude (s in {{0,1,3,7,8}}):");
    for row in &n2.oracles {
        println!(
            "    n={:2} (N={:3}): max_amp_err={:.3e}, Born_gap(s=0 vs 1)={:.14} (exact={:.14}, err={:.3e})",
            row.n,
            1usize << row.n,
            row.s_max_amp_err,
            row.born_gap,
            row.born_gap_exact,
            row.born_gap_err
        );
    }

    // Line N3
    let n3 = run_line_n3();
    println!("\n[Line N3] Branch: {}", n3.branch);
    println!(
        "  Q_8 (|G|={}): depth-1 (-I)={}/64, (+I)={}/64; depth-2 (+I)={}/4096; order-3 elements={}/8",
        n3.q8_order, n3.q8_depth1_neg_id, n3.q8_depth1_pos_id, n3.q8_depth2_id, n3.q8_order3_count
    );
    println!(
        "  2O derived series: {:?}; G^(3) commutators == I_2: {}/{}",
        n3.o2_series, n3.o2_g3_comm_id, n3.o2_g3_comm_total
    );
    for &(d, len, ok, total) in &n3.nand_rows {
        println!(
            "  BARRINGTON-1 nand_tree(d={}, 0): len={} (6*4^d-5={}), truth={}/{}",
            d,
            len,
            6 * 4usize.pow(d) - 5,
            ok,
            total
        );
    }
    println!("  Amitsur-Levitzki S_4(a, y, x, c) == 0 in Cyc<32>: {}", n3.s4_walk_is_zero);

    println!("\n========================================================================");
    println!(
        "SUMMARY: N1={} | N2={} | N3={}",
        n1.branch, n2.branch, n3.branch
    );
    println!("========================================================================");
}

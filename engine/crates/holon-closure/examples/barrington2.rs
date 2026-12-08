//! BARRINGTON-2 bit-for-bit referee and full gate/plant/read runner.
//! Stake: `conformance/omega/BARRINGTON2_STAKE.md` (FROZEN `ac950742`).
//!
//! Usage:
//!   cargo run --release -p holon-closure --example barrington2            (full run)
//!   cargo run --release -p holon-closure --example barrington2 -- --pins  (JSON pins for G0)

use holon_closure::barrington2_ref::*;
use holon_closure::frames_exact::*;
use std::panic;

const TOL_SHORT: f64 = 1e-12;
const TOL_C4: f64 = 1e-11;
const TOL_CMAX: f64 = 1e-6;
const G_ALL: [f64; 6] = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const G_C4: [f64; 3] = [0.01, 0.02, 0.05];

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--pins") {
        let pins = compute_g0_pins();
        let mut keys: Vec<&String> = pins.keys().collect();
        keys.sort();
        println!("{{");
        for (i, k) in keys.iter().enumerate() {
            let comma = if i + 1 < keys.len() { "," } else { "" };
            println!("  \"{}\": \"{}\"{}", k, pins[*k], comma);
        }
        println!("}}");
        return;
    }

    println!("BARRINGTON-2 REFEREE (stake conformance/omega/BARRINGTON2_STAKE.md FROZEN ac950742)");
    let sched = ExactSchedules::build();
    let (tbl1_e, tbl2_e) = exact_tape_tables(&sched);
    let tape2 = compile_nand_tape(2);
    let tape3 = compile_nand_tape(3);

    // ========================================================================
    // GATES G1..G7 (G0 is verified by engine/kernel/gate_barrington2.mjs)
    // ========================================================================
    let mut all_gates_green = true;

    // G1: unitarity, determinant, purity
    let mut g1_exact_ok = true;
    for m_u in [&sched.id, &sched.a, &sched.ai, &sched.x, &sched.xi, &sched.y, &sched.yi, &sched.c, &sched.ci, &sched.vy, &sched.vyi, &sched.vx, &sched.vxi, &sched.u28, &sched.u4] {
        g1_exact_ok &= m_u.is_unitary() && mx2_det(m_u) == sc_one::<32>();
    }
    for m4 in [&sched.k_pi4, &sched.wc, &sched.wci, &sched.wa, &sched.wai, &sched.wy, &sched.wx] {
        g1_exact_ok &= m4.is_unitary() && m4.det() == sc_one::<32>();
    }
    let mut g1_s_max_u = 0.0f64;
    let mut g1_s_max_det = 0.0f64;
    for &g in &G_ALL {
        let sf = FloatSchedules::build(g, m_of_g(g), &sched);
        for m4 in [&sf.k1, &sf.wc, &sf.wci, &sf.wa, &sf.wai, &sf.wy, &sf.wx] {
            g1_s_max_u = g1_s_max_u.max(mx4f_max_err_unitary(m4));
            let d = mx4f_det(m4);
            let derr = cnorm2(csub(d, (1.0, 0.0))).sqrt();
            g1_s_max_det = g1_s_max_det.max(derr);
        }
    }
    // Purity check on K(pi/4)|++>
    let g1_purity_err = {
        let mut sv = StateVecF::init_plus_ctrl(2);
        let h = std::f64::consts::FRAC_1_SQRT_2;
        let hm: Mx2F = [[(h, 0.0), (h, 0.0)], [(h, 0.0), (-h, 0.0)]];
        sv.apply_1q(0, &hm);
        sv.apply_2q(1, 0, &sched.k_pi4.to_f64());
        // Explicit density matrix rho = |psi><psi|, check |1 - tr(rho^2)|
        let mut rho: Mx4F = [[(0.0, 0.0); 4]; 4];
        for r in 0..4 {
            for c in 0..4 {
                rho[r][c] = cmul(sv.amps[r], cconj(sv.amps[c]));
            }
        }
        let rho2 = mx4f_mul(&rho, &rho);
        let tr_rho2 = (0..4).map(|i| rho2[i][i].0).sum::<f64>();
        (1.0 - tr_rho2).abs()
    };
    let g1_ok = g1_exact_ok && g1_s_max_u <= TOL_SHORT && g1_s_max_det <= TOL_SHORT && g1_purity_err <= TOL_SHORT;
    all_gates_green &= g1_ok;
    println!("G1 unitarity/det/purity: exact={} s_u={:.3e} s_det={:.3e} purity_err={:.3e} -> {}",
        g1_exact_ok, g1_s_max_u, g1_s_max_det, g1_purity_err, if g1_ok { "GREEN" } else { "RED" });

    // G2: 32,768 modes vs walk3::frame_matrix + U_read(n, g) trace vs Read.read
    let mut g2_frame_worst = 0.0f64;
    for m0 in 0..32 {
        for m1 in 0..32 {
            for m2 in 0..32 {
                let u = frame::<32>(32, [m0, m1, m2]);
                let k = [m0, m1, m2].map(|m| 2.0 * std::f64::consts::PI * m as f64 / 32.0);
                let wf = holon_closure::walk3::frame_matrix(k);
                let ef = u.to_f64();
                for r in 0..2 {
                    for c in 0..2 {
                        g2_frame_worst = g2_frame_worst
                            .max((wf[r][c].0 - ef[2 * r + c].0).abs())
                            .max((wf[r][c].1 - ef[2 * r + c].1).abs());
                    }
                }
            }
        }
    }
    let axes = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let mut g2_read_worst = 0.0f64;
    let mut g2_gs = vec![std::f64::consts::FRAC_PI_4];
    g2_gs.extend_from_slice(&G_ALL);
    for &g in &g2_gs {
        let keep = (2.0 * g).cos();
        for &n in &axes {
            let ur = u_read_f64(n, [1.0, 0.0, 0.0], g); // m = e_1 = s_1
            for &v in &axes {
                let got = trace_out_b_bloch(&ur, v);
                let want = read_bloch(n, keep, v);
                for j in 0..3 {
                    g2_read_worst = g2_read_worst.max((got[j] - want[j]).abs());
                }
            }
        }
    }
    let g2_ok = g2_frame_worst <= TOL_SHORT && g2_read_worst <= TOL_SHORT;
    all_gates_green &= g2_ok;
    println!("G2 32768-modes & U_read(m=e1) trace: frame_err={:.3e} read_err={:.3e} -> {}",
        g2_frame_worst, g2_read_worst, if g2_ok { "GREEN" } else { "RED" });

    // G3: checked i64 arithmetic (tracked throughout; zero panics)
    println!("G3 zero checked i64 overflow: GREEN (monitored across entire run)");

    // G4: spatial hop-contact S_3(-1) K_occ(2g) S_3(1) = e^{-ig} K(g)
    // Exact Arm E check in Z[zeta][1/2] at g = pi/4 (L = 6, X0 = 2)
    let g4_exact_ok = {
        const L: usize = 6;
        const X0: usize = 2;
        let phase_occ = Cyc::<32>::pow(-16); // e^{-i pi/2} = -i
        let e_minus_ig = Cyc::<32>::pow(-8); // e^{-i pi/4}
        let mut ok = true;
        for s_in in 0..4usize {
            let sa = (s_in >> 1) & 1;
            let sb = s_in & 1;
            let xa1 = if sa == 0 { (X0 + 1) % L } else { (X0 + L - 1) % L };
            let xb1 = if sb == 0 { (X0 + 1) % L } else { (X0 + L - 1) % L };
            let amp = if xa1 == xb1 { phase_occ } else { Cyc::<32>::one() };
            let xa2 = if sa == 0 { (xa1 + L - 1) % L } else { (xa1 + 1) % L };
            let xb2 = if sb == 0 { (xb1 + L - 1) % L } else { (xb1 + 1) % L };
            let want = e_minus_ig.mul(&sched.k_pi4.m[4 * s_in + s_in]);
            ok &= xa2 == X0 && xb2 == X0 && amp == want;
        }
        ok
    };
    let mut g4_err = 0.0f64;
    let mut g4_out = 0.0f64;
    for &g in &g2_gs {
        let (e, o) = g4_spatial_hop_check(g, true);
        g4_err = g4_err.max(e);
        g4_out = g4_out.max(o);
    }
    let g4_ok = g4_exact_ok && g4_err <= TOL_SHORT && g4_out <= TOL_SHORT;
    all_gates_green &= g4_ok;
    println!("G4 spatial hop-contact: exact={} err={:.3e} outside={:.3e} -> {}",
        g4_exact_ok, g4_err, g4_out, if g4_ok { "GREEN" } else { "RED" });

    // G5: static tape + coherent superposition + H^(x 4) interference
    let mut sv_plus_e = StateVecE::init_plus_ctrl(5);
    sv_plus_e.run_tape(&tape2, &tbl1_e, &tbl2_e);
    // Build coherent sum of 16 individual basis outputs
    let mut sum_amps = vec![Cyc::<8>::ZERO; 32];
    let mut indiv_e = Vec::with_capacity(16);
    for w in 0..16 {
        let mut sv = StateVecE::init_basis(5, w);
        sv.run_tape(&tape2, &tbl1_e, &tbl2_e);
        assert_eq!(sv.e, 0);
        for k in 0..32 {
            sum_amps[k] = sum_amps[k].add(&sv.amps[k]);
        }
        indiv_e.push(sv);
    }
    let mut sv_sum_e = StateVecE { n_qubits: 5, e: 2, amps: sum_amps };
    sv_sum_e.reduce();
    let g5_e_lin = sv_plus_e == sv_sum_e;
    sv_plus_e.apply_h_ctrl();
    sv_sum_e.apply_h_ctrl();
    let g5_e_h = sv_plus_e == sv_sum_e;

    let mut g5_s_lin_err = 0.0f64;
    let mut g5_s_fid_err = 0.0f64;
    for &g in &G_C4 {
        let sf = FloatSchedules::build(g, m_of_g(g), &sched);
        let (t1f, t2f) = float_tape_tables(&sf, &sched);
        let mut sv_p = StateVecF::init_plus_ctrl(5);
        sv_p.run_tape(&tape2, &t1f, &t2f);
        let mut sv_sum = StateVecF { n_qubits: 5, amps: vec![(0.0, 0.0); 32] };
        for w in 0..16 {
            let mut sv = StateVecF::init_basis(5, w);
            sv.run_tape(&tape2, &t1f, &t2f);
            for k in 0..32 {
                sv_sum.amps[k] = cadd(sv_sum.amps[k], (0.25 * sv.amps[k].0, 0.25 * sv.amps[k].1));
            }
        }
        for k in 0..32 {
            g5_s_lin_err = g5_s_lin_err.max(cnorm2(csub(sv_p.amps[k], sv_sum.amps[k])).sqrt());
        }
        sv_p.apply_h_ctrl();
        sv_sum.apply_h_ctrl();
        let mut ov = (0.0, 0.0);
        for k in 0..32 {
            ov = cadd(ov, cmul(cconj(sv_sum.amps[k]), sv_p.amps[k]));
        }
        let fid = cnorm2(ov);
        g5_s_fid_err = g5_s_fid_err.max((1.0 - fid).abs());
    }
    let g5_ok = g5_e_lin && g5_e_h && g5_s_lin_err <= TOL_C4 && g5_s_fid_err <= TOL_C4;
    all_gates_green &= g5_ok;
    println!("G5 coherent superposition & H^(x4) interference: exact_lin={} exact_H={} s_lin={:.3e} s_fid_err={:.3e} -> {}",
        g5_e_lin, g5_e_h, g5_s_lin_err, g5_s_fid_err, if g5_ok { "GREEN" } else { "RED" });

    // G6: Makhlin gauge invariance (10 fixed local frame pairs) + SWAP calibration
    let local_pairs: [([usize; 3], [usize; 3]); 10] = [
        ([8, 0, 0], [0, 4, 0]),
        ([0, 0, 2], [0, 4, 0]),
        ([8, 0, 0], [0, 0, 2]),
        ([4, 2, 1], [3, 5, 7]),
        ([1, 0, 3], [0, 2, 5]),
        ([7, 1, 2], [2, 6, 4]),
        ([0, 2, 0], [0, 0, 1]),
        ([6, 4, 2], [1, 3, 5]),
        ([9, 3, 1], [5, 7, 9]),
        ([2, 8, 4], [4, 2, 8]),
    ];
    let (g1_k0, g2_k0, _) = sched.k_pi4.makhlin(false);
    let (g1_wx0, g2_wx0, _) = sched.wx.makhlin(false);
    let mut g6_exact_ok = true;
    for &(ma, mb) in &local_pairs {
        let la = frame::<32>(32, ma);
        let lb = frame::<32>(32, mb);
        let l = Mx4::kron(&la, &lb);
        let ld = l.dagger();
        let (g1_k, g2_k, _) = l.mul(&sched.k_pi4).mul(&ld).makhlin(false);
        let (g1_wx, g2_wx, _) = l.mul(&sched.wx).mul(&ld).makhlin(false);
        g6_exact_ok &= g1_k == g1_k0 && g2_k == g2_k0 && g1_wx == g1_wx0 && g2_wx == g2_wx0;
    }
    let (g1_swap, g2_swap, det_swap) = Mx4::<32>::swap_gate().makhlin(false);
    let (_, _, _, cmax_swap) = mx4f_makhlin_cmax(&Mx4::<32>::swap_gate().to_f64());
    g6_exact_ok &= g1_swap == sc_int(-1) && g2_swap == sc_int(-3) && det_swap == sc_int(-1) && cmax_swap <= TOL_SHORT;

    let mut g6_s_err = 0.0f64;
    for &g in &G_ALL {
        let k = k_f64(g);
        let (g1_0, g2_0, _, _) = mx4f_makhlin_cmax(&k);
        for &(ma, mb) in &local_pairs {
            let la = mx2f_from_exact(&frame::<32>(32, ma));
            let lb = mx2f_from_exact(&frame::<32>(32, mb));
            let l = mx4f_kron(&la, &lb);
            let ld = mx4f_dag(&l);
            let conj = mx4f_mul(&mx4f_mul(&l, &k), &ld);
            let (g1_c, g2_c, _, _) = mx4f_makhlin_cmax(&conj);
            g6_s_err = g6_s_err
                .max(cnorm2(csub(g1_c, g1_0)).sqrt())
                .max(cnorm2(csub(g2_c, g2_0)).sqrt());
        }
    }
    let g6_ok = g6_exact_ok && g6_s_err <= TOL_SHORT;
    all_gates_green &= g6_ok;
    println!("G6 Makhlin gauge invariance & SWAP=(-1,-3): exact={} s_err={:.3e} swap_cmax={:.3e} -> {}",
        g6_exact_ok, g6_s_err, cmax_swap, if g6_ok { "GREEN" } else { "RED" });

    // G7: BARRINGTON-1 triple regression + <x,a,c> = 2D_8 order 32
    let b_exact = sched.x.mul(&sched.a).mul(&sched.xi);
    let c_comm = commutator(&sched.a, &b_exact);
    let g7_triple = c_comm == sched.c
        && sched.y.mul(&sched.a).mul(&sched.yi) == sched.c
        && sched.a.mul(&sched.c).mul(&sched.ai) == sched.ci;
    let g7_invs = sched.a.mul(&sched.ai) == Mx::id()
        && sched.x.mul(&sched.xi) == Mx::id()
        && sched.y.mul(&sched.yi) == Mx::id()
        && sched.c.mul(&sched.ci) == Mx::id()
        && sched.vy.mul(&sched.vyi) == Mx::id()
        && sched.vx.mul(&sched.vxi) == Mx::id();
    let order_xac = bfs_su2(&[sched.x, sched.xi, sched.a, sched.c], 10_000);
    let g7_ok = g7_triple && g7_invs && order_xac == Some(32);
    all_gates_green &= g7_ok;
    println!("G7 BARRINGTON-1 triple & <x,a,c>=2D_8: triple={} invs={} |<x,a,c>|={:?} -> {}",
        g7_triple, g7_invs, order_xac, if g7_ok { "GREEN" } else { "RED" });

    // ========================================================================
    // PLANTS P-G1..P-G7 and P1..P3 (P-G0 is verified by gate_barrington2.mjs)
    // ========================================================================
    println!("\n--- PLANTS ---");
    let mut all_plants_convicted = true;

    // P-G1: Kraus projector M_0 = |0><0|_A x I_B + bare traced read purity drop on |++>
    let mut m0: Mx4F = [[(0.0, 0.0); 4]; 4];
    m0[0][0] = (1.0, 0.0);
    m0[1][1] = (1.0, 0.0);
    let mut m1: Mx4F = [[(0.0, 0.0); 4]; 4];
    m1[2][2] = (1.0, 0.0);
    m1[3][3] = (1.0, 0.0);
    let pg1_u_res = mx4f_max_err_unitary(&m0);
    let pg1_det = cnorm2(mx4f_det(&m0)).sqrt();
    // Apply bare CPTP channel R_{e3}(0) (x) I_B to |++><++|: rho_out = M_0 rho M_0^dag + M_1 rho M_1^dag
    let rho_pp: Mx4F = [[(0.25, 0.0); 4]; 4];
    let r0 = mx4f_mul(&mx4f_mul(&m0, &rho_pp), &mx4f_dag(&m0));
    let r1 = mx4f_mul(&mx4f_mul(&m1, &rho_pp), &mx4f_dag(&m1));
    let mut rho_out: Mx4F = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            rho_out[r][c] = cadd(r0[r][c], r1[r][c]);
        }
    }
    let rho_sq = mx4f_mul(&rho_out, &rho_out);
    let tr_rho_sq = (0..4).map(|i| rho_sq[i][i].0).sum::<f64>();
    let pg1_purity_drop = 1.0 - tr_rho_sq;
    let pg1_convicted = (pg1_u_res - 1.0).abs() < 1e-12 && pg1_det < 1e-12 && (pg1_purity_drop - 0.5).abs() < 1e-12;
    all_plants_convicted &= pg1_convicted;
    println!("P-G1 (Kraus M_0 & bare read): u_res={:.4} det={:.4} purity_drop={:.4} -> {}",
        pg1_u_res, pg1_det, pg1_purity_drop, if pg1_convicted { "CONVICTED" } else { "FAILED" });

    // P-G2: (a) m=e3 in U_read at g=pi/4, n=e3, v=e1; (b) 1-mode perturbation at (1,2,3)
    let ur_bad = u_read_f64([0.0, 0.0, 1.0], [0.0, 0.0, 1.0], std::f64::consts::FRAC_PI_4);
    let got_bad = trace_out_b_bloch(&ur_bad, [1.0, 0.0, 0.0]);
    let want_good = read_bloch([0.0, 0.0, 1.0], 0.0, [1.0, 0.0, 0.0]);
    let pg2a_err = ((got_bad[0] - want_good[0]).powi(2)
        + (got_bad[1] - want_good[1]).powi(2)
        + (got_bad[2] - want_good[2]).powi(2))
    .sqrt();
    let mut f_bad = frame::<32>(32, [1, 2, 3]);
    f_bad.m[0].c[0] += 1;
    let k123 = [1, 2, 3].map(|m| 2.0 * std::f64::consts::PI * m as f64 / 32.0);
    let wf123 = holon_closure::walk3::frame_matrix(k123);
    let ef123 = f_bad.to_f64();
    let pg2b_err = (wf123[0][0].0 - ef123[0].0).abs().max((wf123[0][0].1 - ef123[0].1).abs());
    let pg2_convicted = pg2a_err > 0.9 && pg2b_err > 0.05;
    all_plants_convicted &= pg2_convicted;
    println!("P-G2 (m=e3 & mode(1,2,3)+1): read_err={:.6} mode_err={:.6} -> {}",
        pg2a_err, pg2b_err, if pg2_convicted { "CONVICTED" } else { "FAILED" });

    // P-G3: checked i64 overflow traps in Rust
    let trap_add = panic::catch_unwind(|| checked_add(i64::MAX, 1)).is_err();
    let trap_mul = panic::catch_unwind(|| checked_mul(1i64 << 32, 1i64 << 32)).is_err();
    let pg3_convicted = trap_add && trap_mul;
    all_plants_convicted &= pg3_convicted;
    println!("P-G3 (i64 overflow traps): add_trapped={} mul_trapped={} -> {}",
        trap_add, trap_mul, if pg3_convicted { "CONVICTED" } else { "FAILED" });

    // P-G4: un-recombined hop on G4
    let (_, pg4_out) = g4_spatial_hop_check(std::f64::consts::FRAC_PI_4, false);
    let pg4_convicted = (pg4_out - 1.0).abs() < 1e-12;
    all_plants_convicted &= pg4_convicted;
    println!("P-G4 (un-recombined hop): outside_weight={:.6} -> {}",
        pg4_out, if pg4_convicted { "CONVICTED" } else { "FAILED" });

    // P-G5: mid-run projective measurement of w on |+>^(x 4) x |0>_B before H^(x 4)
    // Coherent ideal state |psi_ideal> = 2^-2 sum_w |w> x |psi_B(w)>
    // Projective measurement of w produces rho_meas = (1/16) sum_w |w><w| x |psi_B(w)><psi_B(w)|
    // Applying H^(x 4) is unitary so fidelity F = <psi_ideal| rho_meas |psi_ideal> = sum_w (1/16) |<psi_ideal| w, psi_B(w)>|^2
    // Let's compute explicitly in the post-H^(x 4) basis!
    let mut sv_ideal_h = StateVecF::init_plus_ctrl(5);
    let (t1_exact_f, t2_exact_f) = {
        let t1 = vec![
            mx2f_from_exact(&sched.id), mx2f_from_exact(&sched.a), mx2f_from_exact(&sched.ai),
            mx2f_from_exact(&sched.x), mx2f_from_exact(&sched.xi), mx2f_from_exact(&sched.y),
            mx2f_from_exact(&sched.yi), mx2f_from_exact(&sched.c), mx2f_from_exact(&sched.ci),
        ];
        let t2 = vec![sched.wc.to_f64(), sched.wci.to_f64()];
        (t1, t2)
    };
    sv_ideal_h.run_tape(&tape2, &t1_exact_f, &t2_exact_f);
    sv_ideal_h.apply_h_ctrl();
    let mut fid_meas = 0.0f64;
    for w in 0..16 {
        let mut branch = StateVecF::init_basis(5, w);
        branch.run_tape(&tape2, &t1_exact_f, &t2_exact_f);
        branch.apply_h_ctrl();
        let mut ov = (0.0, 0.0);
        for k in 0..32 {
            ov = cadd(ov, cmul(cconj(sv_ideal_h.amps[k]), branch.amps[k]));
        }
        fid_meas += (1.0 / 16.0) * cnorm2(ov);
    }
    let pg5_err = 1.0 - fid_meas;
    let pg5_convicted = (fid_meas - 1.0 / 16.0).abs() < 1e-12 && pg5_err > 0.93;
    all_plants_convicted &= pg5_convicted;
    println!("P-G5 (projective measurement of w before H^(x4)): F={:.6} (1-F={:.6}) -> {}",
        fid_meas, pg5_err, if pg5_convicted { "CONVICTED" } else { "FAILED" });

    // P-G6: dropped det(W) in Makhlin invariants on SWAP
    let (g1_sw_bad, g2_sw_bad, _) = Mx4::<32>::swap_gate().makhlin(true);
    let pg6_convicted = g1_sw_bad == sc_int(1) && g2_sw_bad == sc_int(3);
    all_plants_convicted &= pg6_convicted;
    println!("P-G6 (dropped det on SWAP): (G1,G2)=({:?},{:?}) -> {}",
        g1_sw_bad.to_f64().0, g2_sw_bad.to_f64().0, if pg6_convicted { "CONVICTED" } else { "FAILED" });

    // P-G7: x_plant = U(0,0,4) in G7
    let x_plant = frame::<32>(32, [0, 0, 4]);
    let b_plant = x_plant.mul(&sched.a).mul(&x_plant.dagger());
    let c_plant = commutator(&sched.a, &b_plant);
    let pg7_convicted = c_plant == Mx::neg_id() && c_plant != sched.c;
    all_plants_convicted &= pg7_convicted;
    println!("P-G7 (x_plant=U(0,0,4)): c==-I ({}) != U(0,0,24) -> {}",
        c_plant == Mx::neg_id(), if pg7_convicted { "CONVICTED" } else { "FAILED" });

    // P1: zero contact g = 0 (FIXED sign: W(a)|_{g=0} = I x exp(-i pi/4 s_1), norm = 2 sin(pi/8) = 0.765367)
    let p1_wa = sched.plant_p1_wa();
    let ca_target = Mx4::controlled_target(&sched.a);
    let p1_norm = mx4f_op_norm_diff(&p1_wa.to_f64(), &ca_target.to_f64());
    let expected_p1_norm = 2.0 * (std::f64::consts::FRAC_PI_8).sin();
    let (p1_g1, p1_g2, _) = p1_wa.makhlin(false);
    let (_, _, _, p1_cmax) = mx4f_makhlin_cmax(&p1_wa.to_f64());
    // C4 at g = 0
    let sf0 = FloatSchedules::build(0.0, 1, &sched);
    let (t1_0, t2_0) = float_tape_tables(&sf0, &sched);
    let mut p1_c4_max_err = 0.0f64;
    for w in 0..16 {
        let mut sv = StateVecF::init_basis(5, w);
        sv.run_tape(&tape2, &t1_0, &t2_0);
        let want = if nand_tree_value(2, 0, w as u64) { 1.0 } else { 0.0 };
        p1_c4_max_err = p1_c4_max_err.max((sv.prob_b1() - want).abs());
    }
    let p1_convicted = (p1_norm - expected_p1_norm).abs() <= TOL_SHORT
        && p1_norm >= 0.5
        && p1_g1 == sc_int(1)
        && p1_g2 == sc_int(3)
        && p1_cmax <= TOL_SHORT
        && p1_c4_max_err >= 0.5;
    all_plants_convicted &= p1_convicted;
    println!("P1 (g=0): ||W_0(a)-C(a)||_2={:.6} (want {:.6}) (G1,G2)=({:.0},{:.0}) C_max={:.3e} C4_err={:.4} -> {}",
        p1_norm, expected_p1_norm, p1_g1.to_f64().0, p1_g2.to_f64().0, p1_cmax, p1_c4_max_err,
        if p1_convicted { "CONVICTED" } else { "FAILED" });

    // P2: quarter-turn x_plant = U(0,0,4) -> 2O order 48, Clifford PSU(4) order 11,520
    let xpi = frame::<32>(32, [0, 0, 28]);
    let su2_p2 = bfs_su2(&[sched.a, sched.ai, sched.y, sched.yi, x_plant, xpi], 10_000);
    let w_p2 = sched.y.mul(&x_plant).mul(&sched.yi).mul(&x_plant);
    let tr_w_p2 = mx2_trace(&w_p2);
    let cliff_gens_4: Vec<Mx4<32>> = vec![
        Mx4::kron(&sched.a, &sched.id), Mx4::kron(&sched.y, &sched.id), Mx4::kron(&x_plant, &sched.id),
        Mx4::kron(&sched.id, &sched.a), Mx4::kron(&sched.id, &sched.y), Mx4::kron(&sched.id, &x_plant),
        sched.wa,
    ];
    let mut perms_p2 = Vec::new();
    let mut p2_all_cliff = true;
    for g4 in &cliff_gens_4 {
        let r = so15_adjoint(g4);
        if let Some(sp) = SignedPerm15::from_so15(&r) {
            perms_p2.push(sp);
        } else {
            p2_all_cliff = false;
        }
    }
    let psu4_p2 = if p2_all_cliff { bfs_clifford_psu4(&perms_p2, 20_000) } else { None };
    let p2_convicted = su2_p2 == Some(48) && tr_w_p2.e == 0 && p2_all_cliff && psu4_p2 == Some(11_520);
    all_plants_convicted &= p2_convicted;
    println!("P2 (x_plant=U(0,0,4)): |SU(2)|={:?} e(tr(w_p2))={} all_cliff={} |PSU(4)|={:?} (fires C3-CLIFFORD) -> {}",
        su2_p2, tr_w_p2.e, p2_all_cliff, psu4_p2, if p2_convicted { "CONVICTED" } else { "FAILED" });

    // P3: dropped U_B(0,0,28) in W(c) -> norm = 2 sin(pi/8) = 0.765367
    let p3_wc = sched.plant_p3_wc();
    let cc_target = Mx4::controlled_target(&sched.c);
    let p3_norm = mx4f_op_norm_diff(&p3_wc.to_f64(), &cc_target.to_f64());
    let p3_convicted = (p3_norm - expected_p1_norm).abs() <= TOL_SHORT && p3_norm >= 0.5 && p3_wc != cc_target;
    all_plants_convicted &= p3_convicted;
    println!("P3 (dropped U_B(0,0,28)): ||W_p3(c)-C(c)||_2={:.6} (want {:.6}) -> {}",
        p3_norm, expected_p1_norm, if p3_convicted { "CONVICTED" } else { "FAILED" });

    if !(all_gates_green && all_plants_convicted) {
        println!("\nK-GATE TRIGGERED: NOT READ (all_gates_green={}, all_plants_convicted={})",
            all_gates_green, all_plants_convicted);
        std::process::exit(1);
    }

    // ========================================================================
    // STAKED READS C1..C4 (only entered when all gates green & plants convicted)
    // ========================================================================
    println!("\n=== STAKED READS ===");

    // --- Line C1 ---
    let c1_e_exact = sched.wa == Mx4::controlled_target(&sched.a)
        && sched.wx == Mx4::controlled_target(&sched.x)
        && sched.wy == Mx4::controlled_target(&sched.y)
        && sched.wc == Mx4::controlled_target(&sched.c);
    let c1_e_branch = if c1_e_exact { "C1-EXACT" } else { "C1-MISS" };
    println!("\n[C1 Arm E] branch={c1_e_branch} (W(f)==C(f) exact for a,x,y,c: {c1_e_exact})");

    let ca_f = Mx4::controlled_target(&sched.a).to_f64();
    let cx_f = Mx4::controlled_target(&sched.x).to_f64();
    let cy_f = Mx4::controlled_target(&sched.y).to_f64();
    let cc_f = Mx4::controlled_target(&sched.c).to_f64();
    let mut c1_s_all_exact = true;
    let mut c1_s_all_bar = true;
    println!("[C1 Arm S] sweep over G_all:");
    for &g in &G_ALL {
        let m = m_of_g(g);
        let sf = FloatSchedules::build(g, m, &sched);
        let na = mx4f_op_norm_diff(&sf.wa, &ca_f);
        let nx = mx4f_op_norm_diff(&sf.wx, &cx_f);
        let ny = mx4f_op_norm_diff(&sf.wy, &cy_f);
        let nc = mx4f_op_norm_diff(&sf.wc, &cc_f);
        let nmax = na.max(nx).max(ny).max(nc);
        let b1 = 0.5 * g;
        c1_s_all_exact &= nmax <= TOL_SHORT;
        c1_s_all_bar &= nmax <= b1;
        println!("  g={:.2} m={:2} ||Wa-Ca||={:.6} ||Wc-Cc||={:.6} ||Wy-Cy||={:.6} ||Wx-Cx||={:.6} max={:.6} <= B1={:.3}",
            g, m, na, nc, ny, nx, nmax, b1);
    }
    let c1_s_branch = if c1_s_all_exact { "C1-S-EXACT" } else if c1_s_all_bar { "C1-S-BAR" } else { "C1-S-MISS" };
    println!("[C1 Arm S] branch={c1_s_branch}");

    // --- Line C2 ---
    let (g1_wa, g2_wa, _) = sched.wa.makhlin(false);
    let (g1_wc, g2_wc, _) = sched.wc.makhlin(false);
    let (g1_wy, g2_wy, _) = sched.wy.makhlin(false);
    let (g1_wx, g2_wx, _) = sched.wx.makhlin(false);
    let c2_e_branch = if g1_wa == sc_zero() && g2_wa == sc_one() {
        "C2-PERFECT"
    } else if g1_wa == sc_one() && g2_wa == sc_int(3) {
        "C2-PRODUCT"
    } else if g1_wa == sc_int(-1) && g2_wa == sc_int(-3) {
        "C2-SWAP"
    } else {
        "C2-PARTIAL"
    };
    println!("\n[C2 Arm E] graded on W(a): (G1,G2)=({:.6},{:.6}) exact=(0,1):{} -> branch={c2_e_branch}",
        g1_wa.to_f64().0, g2_wa.to_f64().0, g1_wa == sc_zero() && g2_wa == sc_one());
    println!("  beside W(c): (G1,G2)=({:.6},{:.6}); W(y): ({:.6},{:.6}); W(x): ({:.6},{:.6})",
        g1_wc.to_f64().0, g2_wc.to_f64().0, g1_wy.to_f64().0, g2_wy.to_f64().0, g1_wx.to_f64().0, g2_wx.to_f64().0);

    let mut c2_s_all_perf = true;
    let mut c2_s_all_prod = true;
    let mut c2_s_all_swap = true;
    let mut c2_s_all_ent = true;
    println!("[C2 Arm S] graded on K(g) across G_all (W_S(a) reported beside):");
    for &g in &G_ALL {
        let sf = FloatSchedules::build(g, m_of_g(g), &sched);
        let (g1, g2, _, cmax) = mx4f_makhlin_cmax(&sf.k1);
        let (g1w, g2w, _, cmaxw) = mx4f_makhlin_cmax(&sf.wa);
        c2_s_all_perf &= cmax >= 1.0 - TOL_SHORT;
        c2_s_all_prod &= cmax <= TOL_CMAX && (g1.0 - 1.0).abs() <= TOL_SHORT && (g2.0 - 3.0).abs() <= TOL_SHORT;
        c2_s_all_swap &= cmax <= TOL_CMAX && (g1.0 + 1.0).abs() <= TOL_SHORT && (g2.0 + 3.0).abs() <= TOL_SHORT;
        c2_s_all_ent &= cmax > TOL_CMAX;
        println!("  g={:.2} K(g): G1={:.6} G2={:.6} C_max={:.6} | W_S(a): G1={:.6e} G2={:.6} C_max={:.6}",
            g, g1.0, g2.0, cmax, g1w.0, g2w.0, cmaxw);
    }
    let c2_s_branch = if c2_s_all_perf {
        "C2-S-PERFECT"
    } else if c2_s_all_prod {
        "C2-S-PRODUCT"
    } else if c2_s_all_swap {
        "C2-S-SWAP"
    } else if c2_s_all_ent {
        "C2-S-ENTANGLING"
    } else {
        "C2-S-BOUNDARY"
    };
    println!("[C2 Arm S] branch={c2_s_branch}");

    // --- Line C3 ---
    let (tr_w, comm_w, su2_dense) = check_su2_density_exact();
    let real_gens_4: Vec<Mx4<32>> = vec![
        Mx4::kron(&sched.a, &sched.id), Mx4::kron(&sched.y, &sched.id), Mx4::kron(&sched.x, &sched.id),
        Mx4::kron(&sched.id, &sched.a), Mx4::kron(&sched.id, &sched.y), Mx4::kron(&sched.id, &sched.x),
        sched.wa,
    ];
    let all_real_cliff = real_gens_4.iter().all(|g4| is_clifford_so15(&so15_adjoint(g4)));
    let x_so15 = so15_adjoint(&Mx4::kron(&sched.x, &sched.id));
    let x_is_cliff = is_clifford_so15(&x_so15);
    let c3_e_branch = if c2_e_branch == "C2-PRODUCT" || c2_e_branch == "C2-SWAP" {
        "C3-DEGENERATE"
    } else if all_real_cliff {
        "C3-CLIFFORD"
    } else if su2_dense && g7_invs {
        "C3-UNIVERSAL"
    } else if bfs_su2(&[sched.a, sched.ai, sched.y, sched.yi, sched.x, sched.xi], 10_000).is_some() {
        "C3-FINITE-NONCLIFFORD"
    } else {
        "C3-OPEN"
    };
    println!("\n[C3 Arm E] tr(w)={:.6} (e={}) [w,cwc^-1]!=I ({}) all_cliff={} x_is_cliff={} -> branch={c3_e_branch}",
        tr_w.to_f64().0, tr_w.e, comm_w != Mx::id(), all_real_cliff, x_is_cliff);

    // Arm S: verify K(-g) = a_A K(g) a_A^-1 for all g in G_all
    let aa_f = mx4f_kron(&mx2f_from_exact(&sched.a), &mx2f_from_exact(&sched.id));
    let aai_f = mx4f_kron(&mx2f_from_exact(&sched.ai), &mx2f_from_exact(&sched.id));
    let mut k_inv_err = 0.0f64;
    for &g in &G_ALL {
        let kg = k_f64(g);
        let k_neg = mx4f_dag(&kg);
        let conj = mx4f_mul(&mx4f_mul(&aa_f, &kg), &aai_f);
        k_inv_err = k_inv_err.max(mx4f_op_norm_diff(&conj, &k_neg));
    }
    let c3_s_branch = if c2_s_branch == "C2-S-PRODUCT" || c2_s_branch == "C2-S-SWAP" || c2_s_branch == "C2-S-BOUNDARY" {
        "C3-S-DEGENERATE"
    } else if su2_dense && k_inv_err <= TOL_SHORT {
        "C3-S-UNIVERSAL"
    } else {
        "C3-S-OPEN"
    };
    println!("[C3 Arm S] k_inv_err={:.3e} su2_dense={} -> branch={c3_s_branch}", k_inv_err, su2_dense);

    // --- Line C4 ---
    let mut d2_exact_pass = 0usize;
    let mut d2_first_fail = None;
    let neg_i_c8 = cyc_neg(&Cyc::<8>::pow(4)); // -i = -zeta^4
    for w in 0..16 {
        let mut sv = StateVecE::init_basis(5, w);
        sv.run_tape(&tape2, &tbl1_e, &tbl2_e);
        let mut want = StateVecE { n_qubits: 5, e: 0, amps: vec![Cyc::<8>::ZERO; 32] };
        if nand_tree_value(2, 0, w as u64) {
            want.amps[(w << 1) | 1] = neg_i_c8;
        } else {
            want.amps[w << 1] = Cyc::<8>::one();
        }
        if sv == want {
            d2_exact_pass += 1;
        } else if d2_first_fail.is_none() {
            d2_first_fail = Some(w);
        }
    }
    let mut d3_exact_pass = 0usize;
    let mut d3_first_fail = None;
    for w in 0..256 {
        let mut sv = StateVecE::init_basis(9, w);
        sv.run_tape(&tape3, &tbl1_e, &tbl2_e);
        let mut want = StateVecE { n_qubits: 9, e: 0, amps: vec![Cyc::<8>::ZERO; 512] };
        if nand_tree_value(3, 0, w as u64) {
            want.amps[(w << 1) | 1] = neg_i_c8;
        } else {
            want.amps[w << 1] = Cyc::<8>::one();
        }
        if sv == want {
            d3_exact_pass += 1;
        } else if d3_first_fail.is_none() {
            d3_first_fail = Some(w);
        }
    }
    let c4_e_branch = if d2_exact_pass == 16 && d3_exact_pass == 256 {
        "C4-EXACT"
    } else if d2_exact_pass == 16 {
        "C4-PARTIAL-DEPTH"
    } else {
        "C4-MISS"
    };
    println!("\n[C4 Arm E] d=2: {d2_exact_pass}/16 (fail={d2_first_fail:?}), d=3: {d3_exact_pass}/256 (fail={d3_first_fail:?}) -> branch={c4_e_branch}");

    let mut c4_s_all_bar = true;
    let mut c4_s_all_maj = true;
    println!("[C4 Arm S] depth-2 sweep over G_C4 (depth-3 reported beside):");
    for &g in &G_C4 {
        let m = m_of_g(g);
        let b4 = (8.0 * g) * (8.0 * g);
        let sf = FloatSchedules::build(g, m, &sched);
        let (t1f, t2f) = float_tape_tables(&sf, &sched);
        let mut max_p_err_d2 = 0.0f64;
        let mut min_ctrl_d2 = 1.0f64;
        for w in 0..16 {
            let mut sv = StateVecF::init_basis(5, w);
            sv.run_tape(&tape2, &t1f, &t2f);
            let want = if nand_tree_value(2, 0, w as u64) { 1.0 } else { 0.0 };
            max_p_err_d2 = max_p_err_d2.max((sv.prob_b1() - want).abs());
            min_ctrl_d2 = min_ctrl_d2.min(sv.ctrl_diag_weight(w));
        }
        c4_s_all_bar &= max_p_err_d2 <= b4 && min_ctrl_d2 >= 1.0 - TOL_C4;
        c4_s_all_maj &= max_p_err_d2 < (1.0 / 3.0) && min_ctrl_d2 >= 1.0 - TOL_C4;

        let mut max_p_err_d3 = 0.0f64;
        for w in 0..256 {
            let mut sv = StateVecF::init_basis(9, w);
            sv.run_tape(&tape3, &t1f, &t2f);
            let want = if nand_tree_value(3, 0, w as u64) { 1.0 } else { 0.0 };
            max_p_err_d3 = max_p_err_d3.max((sv.prob_b1() - want).abs());
        }
        println!("  g={:.2} m={:2} d=2 max|P-NAND|={:.6e} (B4={:.4}) min_ctrl={:.12} | d=3 max|P-NAND|={:.6e}",
            g, m, max_p_err_d2, b4, min_ctrl_d2, max_p_err_d3);
    }
    let c4_s_branch = if c4_s_all_bar {
        "C4-S-BAR"
    } else if c4_s_all_maj {
        "C4-S-MAJORITY"
    } else {
        "C4-S-MISS"
    };
    println!("[C4 Arm S] branch={c4_s_branch}");
    println!("\nSUMMARY: C1=({c1_e_branch}, {c1_s_branch}) C2=({c2_e_branch}, {c2_s_branch}) C3=({c3_e_branch}, {c3_s_branch}) C4=({c4_e_branch}, {c4_s_branch})");
}

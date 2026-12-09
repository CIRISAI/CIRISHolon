//! B2-BRIDGE Rust referee & QVM driver (`examples/b2_bridge.rs`).
//! Stake: `conformance/omega/B2_BRIDGE_STAKE.md` (FROZEN `33794853`).
//!
//! Runs the Rust correspondence referee (`holon_closure::b2_bridge_ref`) and the independent QVM
//! (`holon-qasm` Tableau / Magic / Statevector + `holon::stabrank::Stab`), checks Gates B1–B6 and
//! Plants P-B1, P-B4, P-B5, P-B6, PL1, PL2, PL3, and optionally writes JSON pins (`--pins <path>`)
//! for `engine/kernel/gate_b2_bridge.mjs` to cross-check unmodified `kernel.wasm` and `b2.wasm`.

use holon::ledger::Cyc as LedgerCyc;
use holon::stabrank::Stab;
use holon_closure::b2_bridge_ref::{
    bloch_and_probs_1q, eval_arm_s_at_derived_g, g1_frames_exact, g_s1r_analytic, gate_b6_check,
    probe_states_1q, probe_states_2q, probs_2q_in_basis, s1_box_f64_digest, s1_box_i32_digest,
    s1_fourier_mx2f, s1_impulse_exact_col0, s1_impulse_f64, s1r_axis, s1r_beat0,
    s1r_channel_max_err, s1r_measure_e_and_g, u_read_e3_pi4_exact, verify_all_32768_s1_exact,
    G1_MODES, S1R_HORIZONS,
};
use holon_closure::barrington2_ref::{
    compile_nand_tape, compute_g0_pins, exact_tape_tables, ExactSchedules, StateVecE, TapeOp,
};
use holon_closure::frames_exact::{Cyc as FeCyc, Sc as FeSc};
use holon_qasm::magic::{Affine, Cyc as MagicCyc};
use holon_qasm::{parse, run, Circuit, Gate, Mutation, Tier};
use std::collections::BTreeMap;

const TOL_SHORT: f64 = 1e-12;
const TOL_NAND2: f64 = 1e-11;
const TOL_COUP: f64 = 1e-11;
const TOL_CMAX: f64 = 1e-6;

/// Exact branch-sum statevector over `holon_qasm::magic::Cyc` (`Z[e^{i pi/4}] * 2^{-m/2}`) using
/// `Affine::amplitude` prior to `to_complex()` (`B2_BRIDGE_STAKE.md` SHOULD FIX #2).
fn magic_exact_statevector(c: &Circuit, drop_s_cross: bool, wrong_gauss: bool) -> Vec<MagicCyc> {
    let t_count = holon_qasm::t_count(c);
    let n_branches = 1usize << t_count;
    let dim = 1usize << c.n_qubits;
    let mut acc = vec![MagicCyc::ZERO; dim];
    for branch in 0..n_branches {
        let mut st = Affine::with_mutation(c.n_qubits, drop_s_cross, wrong_gauss);
        let mut coeff = MagicCyc::ONE;
        let mut ti = 0usize;
        for g in &c.gates {
            match *g {
                Gate::T(q) | Gate::Tdg(q) => {
                    let dag = matches!(g, Gate::Tdg(_));
                    let z_branch = (branch >> ti) & 1 == 1;
                    ti += 1;
                    let (ci, cz) = if !dag {
                        (MagicCyc { c: [1, 1, 0, 0], m: 2 }, MagicCyc { c: [1, -1, 0, 0], m: 2 })
                    } else {
                        (MagicCyc { c: [1, 0, 0, -1], m: 2 }, MagicCyc { c: [1, 0, 0, 1], m: 2 })
                    };
                    if z_branch {
                        coeff = coeff.mul(cz);
                        st.apply(Gate::Z(q));
                    } else {
                        coeff = coeff.mul(ci);
                    }
                }
                g => st.apply(g),
            }
        }
        let mut y = vec![false; c.n_qubits];
        for idx in 0..dim {
            for q in 0..c.n_qubits {
                y[q] = (idx >> q) & 1 == 1;
            }
            let a = st.amplitude(&y);
            if a != MagicCyc::ZERO {
                acc[idx] = acc[idx].add_fixed(coeff.mul(a));
            }
        }
    }
    acc
}

/// Complex conjugate of `MagicCyc` (`w = e^{i pi/4}`: `conj(w) = -w^3`, `conj(w^2) = -w^2`, `conj(w^3) = -w`).
fn magic_conj(z: MagicCyc) -> MagicCyc {
    MagicCyc { c: [z.c[0], -z.c[3], -z.c[2], -z.c[1]], m: z.m }
}

/// Exact squared norm `|z|^2` of `MagicCyc` in `Z[e^{i pi/4}][1/2]`, converted to canonical `FeSc<4>`.
fn magic_norm2_sc4(z: MagicCyc) -> FeSc<4> {
    let p = z.mul(magic_conj(z));
    // `p` is real: `(c0 + c1 w + c2 w^2 + c3 w^3) * 2^{-m/2}` with `m` even (`p.m = 2 * z.m` normalized).
    assert!(p.m % 2 == 0, "real norm2 must have even m, got {}", p.m);
    assert!(p.m >= 0, "unexpected negative m {}", p.m);
    let mut c = [0i64; 4];
    for j in 0..4 {
        c[j] = i64::try_from(p.c[j]).expect("magic_norm2_sc4 fits i64");
    }
    FeSc::new((p.m / 2) as u32, FeCyc { c })
}

/// Exact squared norm `|z|^2` of `FeSc<8>` narrowed to `FeSc<4>` (global phases cancel).
fn fe_sc8_norm2_sc4(e: u32, v: &FeCyc<8>) -> FeSc<4> {
    let p = v.mul(&v.conj());
    let mut c4 = [0i64; 4];
    for j in 0..8 {
        if j % 2 == 0 {
            c4[j / 2] = p.c[j];
        } else {
            assert_eq!(p.c[j], 0, "norm2 in Cyc<8> must narrow to Cyc<4>");
        }
    }
    FeSc::new(2 * e, FeCyc { c: c4 })
}

fn to_ledger_cyc(z: MagicCyc) -> LedgerCyc {
    LedgerCyc { c: z.c, m: z.m }
}

/// Prep QASM snippet for 1-qubit probe state `name in {"0", "1", "+", "+i"}` on `q[0]`.
fn prep_1q(name: &str) -> &'static str {
    match name {
        "0" => "",
        "1" => "x q[0];",
        "+" => "h q[0];",
        "+i" => "h q[0]; s q[0];",
        _ => panic!("unknown 1q state {name}"),
    }
}

/// QASM gate body for staked `G_1` single-qubit generator `name` on `q[0]`.
fn qasm_1q_gen(name: &str) -> &'static str {
    match name {
        "a" => "x q[0];",
        "x" => "t q[0];",
        "xi" => "tdg q[0];",
        "y" => "z q[0]; h q[0];",
        "c" => "z q[0];",
        "h_w" => "h q[0];",
        "u4" => "s q[0];",
        _ => panic!("unknown 1q gen {name}"),
    }
}

/// Prep QASM snippet for 2-qubit probe state `name` on `(q[0]=A, q[1]=B)`.
fn prep_2q(name: &str) -> &'static str {
    match name {
        "00" => "",
        "01" => "x q[1];",
        "10" => "x q[0];",
        "11" => "x q[0]; x q[1];",
        "++" => "h q[0]; h q[1];",
        "+0" => "h q[0];",
        _ => panic!("unknown 2q state {name}"),
    }
}

/// Exact QASM gate body for 2-qubit generator `name` on `(q[0]=A, q[1]=B)`.
fn qasm_2q_gen(name: &str) -> &'static str {
    match name {
        "K_pi4" => "s q[0]; s q[1]; h q[1]; cx q[0], q[1]; h q[1];",
        "U_read" => "h q[1]; z q[1]; s q[0]; s q[1]; h q[1]; cx q[0], q[1]; h q[1]; z q[1]; h q[1];",
        "W_a" => "sdg q[0]; cx q[0], q[1];",
        "W_c" => "s q[0]; h q[1]; cx q[0], q[1]; h q[1];",
        "W_ci" => "sdg q[0]; h q[1]; cx q[0], q[1]; h q[1];",
        "W_y" => "sdg q[1]; h q[1]; cx q[0], q[1]; tdg q[1]; cx q[0], q[1]; t q[1]; h q[1]; s q[1];",
        _ => panic!("unknown 2q gen {name}"),
    }
}

fn basis_rot_1q(basis: u8) -> &'static str {
    match basis {
        0 => "",
        1 => "h q[0];",
        _ => "sdg q[0]; h q[0];",
    }
}

fn basis_rot_2q(basis: u8) -> &'static str {
    match basis {
        0 => "",
        1 => "h q[0]; h q[1];",
        _ => "sdg q[0]; h q[0]; sdg q[1]; h q[1];",
    }
}

fn dist_max_diff(a: &BTreeMap<String, f64>, b: &BTreeMap<String, f64>) -> f64 {
    let mut m = 0.0f64;
    for (k, &va) in a {
        let vb = *b.get(k).unwrap_or(&0.0);
        m = m.max((va - vb).abs());
    }
    for (k, &vb) in b {
        let va = *a.get(k).unwrap_or(&0.0);
        m = m.max((va - vb).abs());
    }
    m
}

fn dist_1q_to_p0p1(d: &BTreeMap<String, f64>) -> [f64; 2] {
    [*d.get("0").unwrap_or(&0.0), *d.get("1").unwrap_or(&0.0)]
}

fn dist_2q_to_arr(d: &BTreeMap<String, f64>) -> [f64; 4] {
    [
        *d.get("00").unwrap_or(&0.0),
        *d.get("01").unwrap_or(&0.0),
        *d.get("10").unwrap_or(&0.0),
        *d.get("11").unwrap_or(&0.0),
    ]
}

/// Convert BARRINGTON-2 static tape `TapeOp` slice (`q[0] = B`, `q[i+1] = A_i`) into OpenQASM 2.0.
fn nand_tape_to_qasm(n_qubits: usize, prep: &str, tape: &[TapeOp], post_h_ctrl: bool) -> String {
    let mut s = format!("OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[{n_qubits}];\ncreg c[{n_qubits}];\n");
    s.push_str(prep);
    s.push('\n');
    for op in tape {
        if op.op == 0 {
            let q = op.q0;
            match op.param {
                0 => {}
                1 | 2 => s.push_str(&format!("x q[{q}];\n")),
                3 => s.push_str(&format!("t q[{q}];\n")),
                4 => s.push_str(&format!("tdg q[{q}];\n")),
                5 => s.push_str(&format!("z q[{q}]; h q[{q}];\n")),
                6 => s.push_str(&format!("h q[{q}]; z q[{q}];\n")),
                7 | 8 => s.push_str(&format!("z q[{q}];\n")),
                _ => panic!("unexpected 1q tape param {}", op.param),
            }
        } else {
            let ctrl = op.q0;
            let tgt = op.q1;
            match op.param {
                0 => s.push_str(&format!("s q[{ctrl}]; h q[{tgt}]; cx q[{ctrl}], q[{tgt}]; h q[{tgt}];\n")),
                1 => s.push_str(&format!("sdg q[{ctrl}]; h q[{tgt}]; cx q[{ctrl}], q[{tgt}]; h q[{tgt}];\n")),
                _ => panic!("unexpected 2q tape param {}", op.param),
            }
        }
    }
    if post_h_ctrl {
        for q in 1..n_qubits {
            s.push_str(&format!("h q[{q}];\n"));
        }
    }
    for q in 0..n_qubits {
        s.push_str(&format!("measure q[{q}] -> c[{q}];\n"));
    }
    s
}

/// Exact `StateVecE` squared-probability array (in `f64`) indexed by `idx = 0..(1 << n_qubits)`.
fn statevece_probs_f64(sv: &StateVecE) -> Vec<f64> {
    let scale = 0.5f64.powi(sv.e as i32);
    sv.amps
        .iter()
        .map(|a| {
            let (re, im) = a.to_f64();
            (re * scale).powi(2) + (im * scale).powi(2)
        })
        .collect()
}

fn statevece_key(n_qubits: usize, idx: usize) -> String {
    (0..n_qubits)
        .rev()
        .map(|bit| if (idx >> bit) & 1 == 1 { '1' } else { '0' })
        .collect()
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

    println!("=== B2-BRIDGE Rust Referee & QVM Driver ===");
    let sched = ExactSchedules::build();
    let g1_exact = g1_frames_exact();

    // ------------------------------------------------------------------------
    // GATE B1 (S1 Walk3 vs 80_exact3 exact dyadic tie) + PLANT P-B1
    // ------------------------------------------------------------------------
    let box0_i32 = s1_impulse_exact_col0();
    let box0_f64 = s1_impulse_f64(0);
    let box1_f64 = s1_impulse_f64(1);
    let mut b1_exact_tie = true;
    for k in 0..125 {
        for c in 0..4 {
            if box0_f64[k][c] * 16.0 != box0_i32[k][c] as f64 {
                b1_exact_tie = false;
            }
        }
    }
    let box0_f64_dig = s1_box_f64_digest(&box0_f64);
    let box1_f64_dig = s1_box_f64_digest(&box1_f64);
    let box0_i32_dig = s1_box_i32_digest(&box0_i32);

    // Plant P-B1: flip 1 LSB in box0_f64 at (dx=0, dy=0, dz=+2).u_re
    let mut box0_planted = box0_f64;
    let k_z2 = (((2 + 2) * 5 + (0 + 2)) * 5 + (0 + 2)) as usize;
    box0_planted[k_z2][0] = f64::from_bits(box0_planted[k_z2][0].to_bits() ^ 1);
    let p_b1_convicted = s1_box_f64_digest(&box0_planted) != box0_f64_dig;
    println!(
        "GATE B1 (Rust S1 dyadic tie): {} | box0_f64={:016x} box1_f64={:016x} box0_i32={:016x} | P-B1={}",
        if b1_exact_tie { "GREEN" } else { "RED" },
        box0_f64_dig,
        box1_f64_dig,
        box0_i32_dig,
        if p_b1_convicted { "CONVICTED" } else { "FAILED" }
    );

    // ------------------------------------------------------------------------
    // GATE B2 (S1R beat-0 pins for kernel.wasm bit-tie) + PLANT P-B2 pin
    // ------------------------------------------------------------------------
    let mut s1r_runs = Vec::new();
    for &t_h in &S1R_HORIZONS {
        let (fu, du) = s1r_beat0(t_h, 15, 2);
        let (fr, dr) = s1r_beat0(t_h, 15, 0);
        s1r_runs.push((t_h, fu, du, fr, dr));
    }
    let (_, dig_place0) = s1r_beat0(16, 0, 0);
    let p_b2_ref_convicted = dig_place0 != s1r_runs[0].4;
    println!(
        "GATE B2 (Rust S1R pins computed for T=16,128,512,4096): GREEN | P-B2(place=0!=place=15)={}",
        if p_b2_ref_convicted { "CONVICTED" } else { "FAILED" }
    );

    // ------------------------------------------------------------------------
    // GATE B3 (B2 G0 digest pins computed for b2.wasm verification)
    // ------------------------------------------------------------------------
    let b2_pins = compute_g0_pins();
    println!("GATE B3 (B2 G0 pins computed: {} digests): READY FOR WASM", b2_pins.len());

    // ------------------------------------------------------------------------
    // GATE B4 (QVM holon-qasm self-consistency & holon::stabrank) + PLANT P-B4
    // ------------------------------------------------------------------------
    let mut b4_max_cliff = 0.0f64;
    for gen in ["K_pi4", "U_read", "W_a", "W_c", "W_ci"] {
        for &(st_name, _) in &probe_states_2q() {
            for basis in 0..3u8 {
                let src = format!(
                    "OPENQASM 2.0;\nqreg q[2];\ncreg c[2];\n{}\n{}\n{}\nmeasure q[0] -> c[1];\nmeasure q[1] -> c[0];\n",
                    prep_2q(st_name),
                    qasm_2q_gen(gen),
                    basis_rot_2q(basis)
                );
                let circ = parse(&src).expect("parse clifford");
                let dt = run(&circ, Tier::Tableau, Mutation::None);
                let ds = run(&circ, Tier::Statevector, Mutation::None);
                b4_max_cliff = b4_max_cliff.max(dist_max_diff(&dt, &ds));
            }
        }
    }

    let mut b4_max_magic = 0.0f64;
    let mut b4_magic_exact_ok = true;
    // Check Magic == Statevector on x, W_y, NAND_1
    for &(st_name, _) in &probe_states_1q() {
        for basis in 0..3u8 {
            let src = format!(
                "OPENQASM 2.0;\nqreg q[1];\ncreg c[1];\n{}\n{}\n{}\nmeasure q[0] -> c[0];\n",
                prep_1q(st_name),
                qasm_1q_gen("x"),
                basis_rot_1q(basis)
            );
            let circ = parse(&src).unwrap();
            let dm = run(&circ, Tier::Magic, Mutation::None);
            let ds = run(&circ, Tier::Statevector, Mutation::None);
            b4_max_magic = b4_max_magic.max(dist_max_diff(&dm, &ds));
        }
    }
    for &(st_name, _) in &probe_states_2q() {
        for basis in 0..3u8 {
            let src = format!(
                "OPENQASM 2.0;\nqreg q[2];\ncreg c[2];\n{}\n{}\n{}\nmeasure q[0] -> c[1];\nmeasure q[1] -> c[0];\n",
                prep_2q(st_name),
                qasm_2q_gen("W_y"),
                basis_rot_2q(basis)
            );
            let circ = parse(&src).unwrap();
            let dm = run(&circ, Tier::Magic, Mutation::None);
            let ds = run(&circ, Tier::Statevector, Mutation::None);
            b4_max_magic = b4_max_magic.max(dist_max_diff(&dm, &ds));
        }
    }
    // Check NAND_1 Magic == Statevector
    let tape1 = compile_nand_tape(1);
    for w in 0..4usize {
        let mut prep = String::new();
        if w & 1 != 0 { prep.push_str("x q[1]; "); }
        if w & 2 != 0 { prep.push_str("x q[2]; "); }
        let src = nand_tape_to_qasm(3, &prep, &tape1, false);
        let circ = parse(&src).unwrap();
        let dm = run(&circ, Tier::Magic, Mutation::None);
        let ds = run(&circ, Tier::Statevector, Mutation::None);
        b4_max_magic = b4_max_magic.max(dist_max_diff(&dm, &ds));
    }
    // Exact Cyc check on Magic Affine::amplitude for x|+> and W(y)|+0>
    let sv_x_plus_qvm = magic_exact_statevector(
        &parse("OPENQASM 2.0; qreg q[1]; creg c[1]; h q[0]; t q[0]; measure q[0] -> c[0];").unwrap(),
        false,
        false,
    );
    let sv_wy_p0_qvm = magic_exact_statevector(
        &parse(&format!(
            "OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; {} measure q[0] -> c[1]; measure q[1] -> c[0];",
            qasm_2q_gen("W_y")
        ))
        .unwrap(),
        false,
        false,
    );
    // Exact |amp|^2 sum == 1 in Cyc<4>
    let sum_x_n2 = sv_x_plus_qvm.iter().fold(FeSc::<4>::new(0, FeCyc::ZERO), |acc, &z| {
        holon_closure::barrington2_ref::sc_add(&acc, &magic_norm2_sc4(z))
    });
    let sum_wy_n2 = sv_wy_p0_qvm.iter().fold(FeSc::<4>::new(0, FeCyc::ZERO), |acc, &z| {
        holon_closure::barrington2_ref::sc_add(&acc, &magic_norm2_sc4(z))
    });
    if sum_x_n2 != FeSc::<4>::new(0, FeCyc::one()) || sum_wy_n2 != FeSc::<4>::new(0, FeCyc::one()) {
        b4_magic_exact_ok = false;
    }

    // holon::stabrank exactness in B4
    let is_stab_qasm = |n: usize, body: &str| -> bool {
        let src = format!("OPENQASM 2.0; qreg q[{n}]; creg c[{n}]; {body} measure q[0] -> c[0];");
        let circ = parse(&src).unwrap();
        let sv = magic_exact_statevector(&circ, false, false);
        let v: Vec<LedgerCyc> = sv.into_iter().map(to_ledger_cyc).collect();
        Stab::recognize_cyc(n, &v).is_some()
    };
    let b4_stab_ok = is_stab_qasm(2, &format!("h q[0]; h q[1]; {}", qasm_2q_gen("W_a")))
        && is_stab_qasm(2, &format!("h q[0]; h q[1]; {}", qasm_2q_gen("W_c")))
        && is_stab_qasm(2, &format!("h q[0]; h q[1]; {}", qasm_2q_gen("K_pi4")))
        && is_stab_qasm(2, &format!("h q[0]; {}", qasm_2q_gen("U_read")))
        && !is_stab_qasm(1, "h q[0]; t q[0];")
        && !is_stab_qasm(2, &format!("h q[0]; {}", qasm_2q_gen("W_y")));

    let b4_green = b4_max_cliff <= TOL_SHORT && b4_max_magic <= TOL_SHORT && b4_magic_exact_ok && b4_stab_ok;

    // Plant P-B4 (all 5 active faults from FROZEN B2_BRIDGE_STAKE.md)
    let c_cxp = parse(&format!(
        "OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; cx q[0], q[1]; {} h q[0]; h q[1]; measure q[0] -> c[1]; measure q[1] -> c[0];",
        qasm_2q_gen("K_pi4")
    )).unwrap();
    let d_cxp_err = dist_max_diff(
        &run(&c_cxp, Tier::Tableau, Mutation::TableauCxPhase),
        &run(&c_cxp, Tier::Statevector, Mutation::None),
    );
    let c_sp = parse(
        "OPENQASM 2.0; qreg q[1]; creg c[1]; h q[0]; s q[0]; s q[0]; h q[0]; measure q[0] -> c[0];",
    ).unwrap();
    let d_sp_err = dist_max_diff(
        &run(&c_sp, Tier::Tableau, Mutation::TableauSPhase),
        &run(&c_sp, Tier::Statevector, Mutation::None),
    );
    let c_msc = parse(
        "OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; h q[1]; cx q[0], q[1]; t q[0]; s q[1]; h q[0]; measure q[0] -> c[1]; measure q[1] -> c[0];",
    ).unwrap();
    let d_msc_err = dist_max_diff(
        &run(&c_msc, Tier::Magic, Mutation::MagicSCross),
        &run(&c_msc, Tier::Statevector, Mutation::None),
    );
    let c_mg = parse(
        "OPENQASM 2.0; qreg q[1]; creg c[1]; h q[0]; s q[0]; t q[0]; h q[0]; measure q[0] -> c[0];",
    ).unwrap();
    let d_mg_err = dist_max_diff(
        &run(&c_mg, Tier::Magic, Mutation::MagicGauss),
        &run(&c_mg, Tier::Statevector, Mutation::None),
    );
    let stab_false_assert_caught = !is_stab_qasm(1, "h q[0]; t q[0];");
    let p_b4_convicted = d_cxp_err > 0.1
        && d_sp_err > 0.1
        && d_msc_err > 0.1
        && d_mg_err > 0.1
        && stab_false_assert_caught;
    println!(
        "GATE B4 (QVM self-consistency & stabrank): {} (cliff={:.3e}, magic={:.3e}, exact_cyc={}, stab={}) | P-B4={} (CxP={:.4}, SP={:.4}, MSC={:.4}, MG={:.4}, stab_rej={})",
        if b4_green { "GREEN" } else { "RED" },
        b4_max_cliff, b4_max_magic, b4_magic_exact_ok, b4_stab_ok,
        if p_b4_convicted { "CONVICTED" } else { "FAILED" },
        d_cxp_err, d_sp_err, d_msc_err, d_mg_err, stab_false_assert_caught
    );

    // ------------------------------------------------------------------------
    // GATE B5 (Fourier sign & unitarity calibration) + PLANT P-B5
    // ------------------------------------------------------------------------
    let mut b5_unitary = true;
    for &(_, _, ref u, _) in &g1_exact {
        if !u.is_unitary() {
            b5_unitary = false;
        }
    }
    let u000_s1 = s1_fourier_mx2f(&box0_f64, &box1_f64, [0, 0, 0], -1.0);
    let u800_s1 = s1_fourier_mx2f(&box0_f64, &box1_f64, [8, 0, 0], -1.0);
    let b5_id_err = ((u000_s1[0][0].0 - 1.0).powi(2) + u000_s1[0][0].1.powi(2)
        + u000_s1[1][0].0.powi(2) + u000_s1[1][0].1.powi(2)).sqrt();
    let b5_a_err = (u800_s1[0][0].0.powi(2) + u800_s1[0][0].1.powi(2)
        + u800_s1[1][0].0.powi(2) + (u800_s1[1][0].1 + 1.0).powi(2)).sqrt();
    let b5_green = b5_unitary && b5_id_err <= TOL_SHORT && b5_a_err <= TOL_SHORT;

    // Plant P-B5: reversed Fourier sign +1.0 on x = U(0,0,2)
    let ux_rev = s1_fourier_mx2f(&box0_f64, &box1_f64, [0, 0, 2], 1.0);
    let ux_ref = g1_exact[1].3;
    let mut pb5_err = 0.0f64;
    for r in 0..2 {
        for c in 0..2 {
            let d = ((ux_rev[r][c].0 - ux_ref[r][c].0).powi(2)
                + (ux_rev[r][c].1 - ux_ref[r][c].1).powi(2)).sqrt();
            pb5_err = pb5_err.max(d);
        }
    }
    let p_b5_convicted = pb5_err > 0.5; // exact 2 sin(pi/8) = 0.765367
    println!(
        "GATE B5 (Fourier sign & unitarity): {} (unitary={}, id_err={:.3e}, a_err={:.3e}) | P-B5={} (rev_x_err={:.6})",
        if b5_green { "GREEN" } else { "RED" },
        b5_unitary, b5_id_err, b5_a_err,
        if p_b5_convicted { "CONVICTED" } else { "FAILED" },
        pb5_err
    );

    // ------------------------------------------------------------------------
    // GATE B6 (S1R axis alignment & Kraus dilation sanity) + PLANT P-B6
    // ------------------------------------------------------------------------
    let (b6_norm_err, b6_rot_err, b6_kraus_err) = gate_b6_check(s1r_axis());
    let b6_green = b6_norm_err <= 1e-15 && b6_rot_err <= 1e-15 && b6_kraus_err <= TOL_SHORT;
    let (_, _, pb6_kraus_err) = gate_b6_check([0.0, 0.0, 1.0]);
    let p_b6_convicted = pb6_kraus_err > 0.01;
    println!(
        "GATE B6 (S1R axis & Kraus sanity): {} (norm={:.3e}, rot={:.3e}, kraus={:.3e}) | P-B6={} (e3_err={:.6})",
        if b6_green { "GREEN" } else { "RED" },
        b6_norm_err, b6_rot_err, b6_kraus_err,
        if p_b6_convicted { "CONVICTED" } else { "FAILED" },
        pb6_kraus_err
    );

    assert!(
        b1_exact_tie && p_b1_convicted && p_b2_ref_convicted && b4_green && p_b4_convicted
            && b5_green && p_b5_convicted && b6_green && p_b6_convicted,
        "K-GATE: a Rust-side gate or plant failed; refusing to read!"
    );

    // ------------------------------------------------------------------------
    // LINE PLANTS PL1, PL2, PL3
    // ------------------------------------------------------------------------
    // PL1: replace `t q[0]` by `s q[0]` for x on |+>
    let (bx_ref, _) = bloch_and_probs_1q(&g1_exact[1].3, probe_states_1q()[2].1);
    let qvm_s_plus = |basis: u8| -> f64 {
        let src = format!(
            "OPENQASM 2.0; qreg q[1]; creg c[1]; h q[0]; s q[0]; {} measure q[0] -> c[0];",
            basis_rot_1q(basis)
        );
        let d = run(&parse(&src).unwrap(), Tier::Statevector, Mutation::None);
        let p = dist_1q_to_p0p1(&d);
        p[0] - p[1]
    };
    let bx_pl1 = [qvm_s_plus(1), qvm_s_plus(2), qvm_s_plus(0)];
    let pl1_bloch_err = ((bx_ref[0] - bx_pl1[0]).powi(2)
        + (bx_ref[1] - bx_pl1[1]).powi(2)
        + (bx_ref[2] - bx_pl1[2]).powi(2)).sqrt();
    let pl1_stab_flip = is_stab_qasm(1, "h q[0]; s q[0];");
    let pl1_convicted = pl1_bloch_err > 0.5 && pl1_stab_flip;

    // PL2: g = 0 in U_read(n_S1R, 0) against S1R T=16
    let pl2_chan_err = s1r_channel_max_err(&s1r_runs[0].1, &s1r_runs[0].3, s1r_axis(), 0.0);
    let (_, _, _, pl2_cmax) = holon_closure::barrington2_ref::mx4f_makhlin_cmax(
        &holon_closure::barrington2_ref::k_f64(0.0),
    );
    let pl2_convicted = pl2_chan_err > 0.01 && pl2_cmax <= TOL_CMAX;

    // PL3: drop `s q[0]` from W(c) (bare CZ) on |+0> X-basis and |++> Y-basis
    let wc_f64 = sched.wc.to_f64();
    let p_wc_p0_x = probs_2q_in_basis(&wc_f64, probe_states_2q()[5].1, 1);
    let p_wc_pp_y = probs_2q_in_basis(&wc_f64, probe_states_2q()[4].1, 2);
    let d_cz_p0_x = dist_2q_to_arr(&run(
        &parse("OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; h q[1]; cx q[0], q[1]; h q[1]; h q[0]; h q[1]; measure q[0] -> c[1]; measure q[1] -> c[0];").unwrap(),
        Tier::Tableau,
        Mutation::None,
    ));
    let d_cz_pp_y = dist_2q_to_arr(&run(
        &parse("OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; h q[1]; h q[1]; cx q[0], q[1]; h q[1]; sdg q[0]; h q[0]; sdg q[1]; h q[1]; measure q[0] -> c[1]; measure q[1] -> c[0];").unwrap(),
        Tier::Tableau,
        Mutation::None,
    ));
    let pl3_p0_x_max = (0..4).fold(0.0f64, |m, k| m.max((p_wc_p0_x[k] - d_cz_p0_x[k]).abs()));
    let pl3_pp_y_max = (0..4).fold(0.0f64, |m, k| m.max((p_wc_pp_y[k] - d_cz_pp_y[k]).abs()));
    let pl3_convicted = (pl3_p0_x_max - 0.25).abs() < 1e-12 && (pl3_pp_y_max - 0.25).abs() < 1e-12;
    println!(
        "LINE PLANTS: PL1={} (err={:.6}, stab_flip={}) | PL2={} (chan_err={:.6}, cmax={:.3e}) | PL3={} (|+0>_X={:.4}, |++>_Y={:.4})",
        if pl1_convicted { "CONVICTED" } else { "FAILED" }, pl1_bloch_err, pl1_stab_flip,
        if pl2_convicted { "CONVICTED" } else { "FAILED" }, pl2_chan_err, pl2_cmax,
        if pl3_convicted { "CONVICTED" } else { "FAILED" }, pl3_p0_x_max, pl3_pp_y_max
    );
    assert!(pl1_convicted && pl2_convicted && pl3_convicted, "K-GATE: line plant failed!");

    // ------------------------------------------------------------------------
    // LINE L1: Single-thing frame U(k) — S1 vs B2 vs QVM (all 32,768 + 28 pairs)
    // ------------------------------------------------------------------------
    let (l1_matched_32768, l1_total_32768) = verify_all_32768_s1_exact(&box0_i32);
    let mut l1_s1_b2_max = 0.0f64;
    let mut l1_b2_qvm_max = 0.0f64;
    let mut l1_magic_exact_ok = true;
    let mut l1_stab_match = 0usize;
    let mut l1_json_entries = Vec::new();

    for &(name, mode, ref u_cyc32, ref u_b2_f64) in &g1_exact {
        let u_s1_f64 = s1_fourier_mx2f(&box0_f64, &box1_f64, mode, -1.0);
        for &(st_name, psi) in &probe_states_1q() {
            let (bl_s1, pr_s1) = bloch_and_probs_1q(&u_s1_f64, psi);
            let (bl_b2, pr_b2) = bloch_and_probs_1q(u_b2_f64, psi);
            for k in 0..3 {
                l1_s1_b2_max = l1_s1_b2_max.max((bl_s1[k] - bl_b2[k]).abs());
            }
            for k in 0..2 {
                l1_s1_b2_max = l1_s1_b2_max.max((pr_s1[k] - pr_b2[k]).abs());
            }

            // QVM Bloch vector & Z-probs
            let mut bl_qvm = [0.0f64; 3];
            let mut pr_qvm = [0.0f64; 2];
            for basis in 0..3u8 {
                let src = format!(
                    "OPENQASM 2.0; qreg q[1]; creg c[1]; {} {} {} measure q[0] -> c[0];",
                    prep_1q(st_name),
                    qasm_1q_gen(name),
                    basis_rot_1q(basis)
                );
                let circ = parse(&src).unwrap();
                let tier = if name == "x" || name == "xi" { Tier::Magic } else { Tier::Tableau };
                let d_q = run(&circ, tier, Mutation::None);
                let p = dist_1q_to_p0p1(&d_q);
                match basis {
                    0 => {
                        pr_qvm = p;
                        bl_qvm[2] = p[0] - p[1];
                    }
                    1 => bl_qvm[0] = p[0] - p[1],
                    _ => bl_qvm[1] = p[0] - p[1],
                }
            }
            for k in 0..3 {
                l1_b2_qvm_max = l1_b2_qvm_max.max((bl_b2[k] - bl_qvm[k]).abs());
            }
            for k in 0..2 {
                l1_b2_qvm_max = l1_b2_qvm_max.max((pr_b2[k] - pr_qvm[k]).abs());
            }

            // Exact Z[e^{i pi/4}] check via Affine::amplitude for Z-basis on |0>, |1>, |+>, |+i>
            if let Some(u8) = u_cyc32.narrow::<8>() {
                let src_z = format!(
                    "OPENQASM 2.0; qreg q[1]; creg c[1]; {} {} measure q[0] -> c[0];",
                    prep_1q(st_name),
                    qasm_1q_gen(name)
                );
                let circ_z = parse(&src_z).unwrap();
                let qvm_amps = magic_exact_statevector(&circ_z, false, false);
                let mut sv_b2 = StateVecE::init_basis(1, 0);
                // Prepare |0>, |1>, |+>, |+i> in Cyc<8>
                let h_cyc = holon_closure::frames_exact::frame::<32>(32, [8, 0, 4]).narrow::<8>().unwrap(); // -i H
                let a_cyc = holon_closure::frames_exact::frame::<32>(32, [8, 0, 0]).narrow::<8>().unwrap(); // -i X
                let u4_cyc = holon_closure::frames_exact::frame::<32>(32, [0, 0, 4]).narrow::<8>().unwrap(); // e^{-i pi/4} S
                match st_name {
                    "0" => {}
                    "1" => sv_b2.apply_1q(0, &a_cyc),
                    "+" => sv_b2.apply_1q(0, &h_cyc),
                    "+i" => {
                        sv_b2.apply_1q(0, &h_cyc);
                        sv_b2.apply_1q(0, &u4_cyc);
                    }
                    _ => unreachable!(),
                }
                sv_b2.apply_1q(0, &u8);
                for bit in 0..2 {
                    let n2_qvm = magic_norm2_sc4(qvm_amps[bit]);
                    let n2_b2 = fe_sc8_norm2_sc4(sv_b2.e, &sv_b2.amps[bit]);
                    if n2_qvm != n2_b2 {
                        l1_magic_exact_ok = false;
                    }
                }
            }
            l1_json_entries.push((name, mode, st_name, bl_b2, pr_b2));
        }
        // holon::stabrank check on f |+>
        let want_stab = name != "x" && name != "xi";
        let got_stab = is_stab_qasm(1, &format!("h q[0]; {}", qasm_1q_gen(name)));
        if got_stab == want_stab {
            l1_stab_match += 1;
        }
    }
    let l1_branch = if l1_matched_32768 == l1_total_32768
        && l1_s1_b2_max <= TOL_SHORT
        && l1_b2_qvm_max <= TOL_SHORT
        && l1_magic_exact_ok
        && l1_stab_match == 7
    {
        "L1-THREEWAY-EXACT"
    } else {
        "L1-MISMATCH"
    };
    println!(
        "LINE L1: {} | exact_32768={}/{} | max_S1_B2={:.3e} | max_B2_QVM={:.3e} | magic_exact_cyc={} | stabrank={}/7",
        l1_branch, l1_matched_32768, l1_total_32768, l1_s1_b2_max, l1_b2_qvm_max, l1_magic_exact_ok, l1_stab_match
    );

    // ------------------------------------------------------------------------
    // LINE L2: S1R derived coupling g_S1R & channel correspondence
    // ------------------------------------------------------------------------
    let mut l2_ok = true;
    let mut l2_rows = Vec::new();
    for &(t_h, ref fu, du, ref fr, dr) in &s1r_runs {
        let (e_meas, g_meas) = s1r_measure_e_and_g(fu, fr);
        let g_th = g_s1r_analytic(t_h);
        let g_err = (g_meas - g_th).abs();
        let chan_err = s1r_channel_max_err(fu, fr, s1r_axis(), g_meas);
        let (m_g, cmax_k, max_w_err) = eval_arm_s_at_derived_g(g_meas, &sched);
        let b1_bar = 0.5 * g_meas;
        if g_err > TOL_COUP || chan_err > TOL_SHORT || cmax_k <= TOL_CMAX || max_w_err > b1_bar {
            l2_ok = false;
        }
        println!(
            "  L2 T={:4}: e={:.8} g_meas={:.8} g_th={:.8} |dg|={:.3e} chan_err={:.3e} m={} C_max={:.6} max_W_err={:.6} (bar={:.6})",
            t_h, e_meas, g_meas, g_th, g_err, chan_err, m_g, cmax_k, max_w_err, b1_bar
        );
        l2_rows.push((t_h, du, dr, e_meas, g_meas, g_th, chan_err, m_g, cmax_k, max_w_err));
    }
    let g_max = g_s1r_analytic(16);
    let delta_g = std::f64::consts::FRAC_PI_4 - g_max;
    let l2_branch = if l2_ok && g_max < std::f64::consts::FRAC_PI_4 - TOL_COUP {
        "L2-DERIVED-AND-GAP"
    } else if l2_ok && (g_max - std::f64::consts::FRAC_PI_4).abs() <= TOL_COUP {
        "L2-DERIVED-REACHES-PI4"
    } else {
        "L2-MISMATCH"
    };
    println!(
        "LINE L2: {} | g_max(T=16)={:.6} rad | Delta_g(pi/4 - g_max)={:.6} rad (h_max=3/16 vs h_pi4=2.0)",
        l2_branch, g_max, delta_g
    );

    // ------------------------------------------------------------------------
    // LINE L3: Two-thing generators, W(x) QVM ring boundary, NAND_1, NAND_2
    // ------------------------------------------------------------------------
    let u_read_ex = u_read_e3_pi4_exact(&sched);
    let two_q_gens: [(&str, holon_closure::barrington2_ref::Mx4F, Tier); 6] = [
        ("K_pi4", sched.k_pi4.to_f64(), Tier::Tableau),
        ("U_read", u_read_ex.to_f64(), Tier::Tableau),
        ("W_a", sched.wa.to_f64(), Tier::Tableau),
        ("W_c", sched.wc.to_f64(), Tier::Tableau),
        ("W_ci", sched.wci.to_f64(), Tier::Tableau),
        ("W_y", sched.wy.to_f64(), Tier::Magic),
    ];
    let mut l3_2q_max = 0.0f64;
    let mut l3_wy_exact_ok = true;
    for &(name, ref mat_b2, tier) in &two_q_gens {
        for &(st_name, psi) in &probe_states_2q() {
            for basis in 0..3u8 {
                let p_b2 = probs_2q_in_basis(mat_b2, psi, basis);
                let src = format!(
                    "OPENQASM 2.0; qreg q[2]; creg c[2]; {} {} {} measure q[0] -> c[1]; measure q[1] -> c[0];",
                    prep_2q(st_name),
                    qasm_2q_gen(name),
                    basis_rot_2q(basis)
                );
                let circ = parse(&src).unwrap();
                let p_qvm = dist_2q_to_arr(&run(&circ, tier, Mutation::None));
                for k in 0..4 {
                    l3_2q_max = l3_2q_max.max((p_b2[k] - p_qvm[k]).abs());
                }
            }
        }
    }
    // Exact Cyc check on W(y)|+0> Z-basis (`Affine::amplitude` vs B2 `Cyc<8>`!)
    {
        let wy8 = sched.wy.narrow::<8>().unwrap();
        let h8 = holon_closure::frames_exact::frame::<32>(32, [8, 0, 4]).narrow::<8>().unwrap();
        // Prepare |+0> in StateVecE with qubit 1 = A (MSB) and qubit 0 = B (LSB) -> idx = 2*A + B
        let mut sv = StateVecE::init_basis(2, 0);
        sv.apply_1q(1, &h8); // A = |+>, B = |0>
        sv.apply_2q(1, 0, &wy8);
        let qvm_amps = magic_exact_statevector(
            &parse(&format!(
                "OPENQASM 2.0; qreg q[2]; creg c[2]; h q[0]; {} measure q[0] -> c[1]; measure q[1] -> c[0];",
                qasm_2q_gen("W_y")
            )).unwrap(),
            false,
            false,
        );
        // Note magic_exact_statevector indexes bit 0 = q[0] (A), bit 1 = q[1] (B)
        for a in 0..2 {
            for b in 0..2 {
                let idx_b2 = (a << 1) | b;
                let idx_qvm = a | (b << 1);
                let n2_b2 = fe_sc8_norm2_sc4(sv.e, &sv.amps[idx_b2]);
                let n2_qvm = magic_norm2_sc4(qvm_amps[idx_qvm]);
                if n2_b2 != n2_qvm {
                    l3_wy_exact_ok = false;
                }
            }
        }
    }

    // holon::stabrank 6/6 stabilizer + 1/1 non-stabilizer
    let l3_stab_checks = [
        ("K(pi/4)|++>", format!("h q[0]; h q[1]; {}", qasm_2q_gen("K_pi4")), true),
        ("U_read|++>", format!("h q[0]; h q[1]; {}", qasm_2q_gen("U_read")), true),
        ("U_read|+0>", format!("h q[0]; {}", qasm_2q_gen("U_read")), true),
        ("W(a)|++>", format!("h q[0]; h q[1]; {}", qasm_2q_gen("W_a")), true),
        ("W(c)|++>", format!("h q[0]; h q[1]; {}", qasm_2q_gen("W_c")), true),
        ("W(c^-1)|++>", format!("h q[0]; h q[1]; {}", qasm_2q_gen("W_ci")), true),
        ("W(y)|+0>", format!("h q[0]; {}", qasm_2q_gen("W_y")), false),
    ];
    let mut l3_stab_ok = 0usize;
    for (_, body, want) in &l3_stab_checks {
        if is_stab_qasm(2, body) == *want {
            l3_stab_ok += 1;
        }
    }

    // W(x) QVM Clifford+T ring boundary: holon_qasm::parse refuses crz(pi/4) and u1(pi/8)
    let wx_crz_refused = parse("OPENQASM 2.0; qreg q[2]; crz(pi/4) q[0], q[1];").is_err();
    let wx_u1_refused = parse("OPENQASM 2.0; qreg q[1]; u1(pi/8) q[0];").is_err();

    // Static-tape NAND_1 (21 ops, 4 T-gates, n=3): B2 vs QVM Magic (exact Cyc + run) vs QVM Statevector
    let (tbl1, tbl2) = exact_tape_tables(&sched);
    let mut l3_nand1_max = 0.0f64;
    let mut l3_nand1_exact_ok = true;
    for case in 0..6usize {
        // 0..4: basis inputs; 4: |+>|+>|0>; 5: |+>|+>|0> + post H^(x 2)
        let mut sv = if case < 4 {
            StateVecE::init_basis(3, case)
        } else {
            StateVecE::init_plus_ctrl(3)
        };
        sv.run_tape(&tape1, &tbl1, &tbl2);
        if case == 5 {
            sv.apply_h_ctrl();
        }
        let prep = if case < 4 {
            let mut s = String::new();
            if case & 1 != 0 { s.push_str("x q[1]; "); }
            if case & 2 != 0 { s.push_str("x q[2]; "); }
            s
        } else {
            "h q[1]; h q[2];".to_string()
        };
        let src = nand_tape_to_qasm(3, &prep, &tape1, case == 5);
        let circ = parse(&src).unwrap();
        let dm = run(&circ, Tier::Magic, Mutation::None);
        let ds = run(&circ, Tier::Statevector, Mutation::None);
        let qvm_amps = magic_exact_statevector(&circ, false, false);
        let p_b2 = statevece_probs_f64(&sv);
        for idx in 0..8 {
            let key = statevece_key(3, idx);
            let pm = *dm.get(&key).unwrap_or(&0.0);
            let ps = *ds.get(&key).unwrap_or(&0.0);
            l3_nand1_max = l3_nand1_max.max((p_b2[idx] - pm).abs()).max((p_b2[idx] - ps).abs());
            let n2_b2 = fe_sc8_norm2_sc4(sv.e, &sv.amps[idx]);
            let n2_qvm = magic_norm2_sc4(qvm_amps[idx]);
            if n2_b2 != n2_qvm {
                l3_nand1_exact_ok = false;
            }
        }
    }

    // Static-tape NAND_2 (93 ops, n=5): B2 vs QVM Statevector (16/16 + superposition + post H^(x 4))
    let tape2 = compile_nand_tape(2);
    let mut l3_nand2_max = 0.0f64;
    for case in 0..18usize {
        let mut sv = if case < 16 {
            StateVecE::init_basis(5, case)
        } else {
            StateVecE::init_plus_ctrl(5)
        };
        sv.run_tape(&tape2, &tbl1, &tbl2);
        if case == 17 {
            sv.apply_h_ctrl();
        }
        let prep = if case < 16 {
            let mut s = String::new();
            for bit in 0..4 {
                if (case >> bit) & 1 != 0 {
                    s.push_str(&format!("x q[{}]; ", bit + 1));
                }
            }
            s
        } else {
            "h q[1]; h q[2]; h q[3]; h q[4];".to_string()
        };
        let src = nand_tape_to_qasm(5, &prep, &tape2, case == 17);
        let circ = parse(&src).unwrap();
        let ds = run(&circ, Tier::Statevector, Mutation::None);
        let p_b2 = statevece_probs_f64(&sv);
        for idx in 0..32 {
            let key = statevece_key(5, idx);
            let ps = *ds.get(&key).unwrap_or(&0.0);
            l3_nand2_max = l3_nand2_max.max((p_b2[idx] - ps).abs());
        }
    }

    let l3_branch = if l3_2q_max <= TOL_SHORT
        && l3_wy_exact_ok
        && l3_stab_ok == 7
        && wx_crz_refused
        && wx_u1_refused
        && l3_nand1_max <= TOL_SHORT
        && l3_nand1_exact_ok
        && l3_nand2_max <= TOL_NAND2
    {
        "L3-EXTENSION-NAMED-AND-QVM-MATCH"
    } else {
        "L3-QVM-MISMATCH"
    };
    println!(
        "LINE L3: {} | 108_2q_max={:.3e} | wy_exact_cyc={} | stabrank={}/7 | wx_refused=({},{}) | nand1_max={:.3e} (exact_cyc={}) | nand2_max={:.3e}",
        l3_branch, l3_2q_max, l3_wy_exact_ok, l3_stab_ok, wx_crz_refused, wx_u1_refused, l3_nand1_max, l3_nand1_exact_ok, l3_nand2_max
    );

    // Optional JSON pin export for engine/kernel/gate_b2_bridge.mjs
    if let Some(path) = pins_path {
        let mut j = String::new();
        j.push_str("{\n");
        j.push_str(&format!("  \"s1_box0_f64_digest\": \"{:016x}\",\n", box0_f64_dig));
        j.push_str(&format!("  \"s1_box1_f64_digest\": \"{:016x}\",\n", box1_f64_dig));
        j.push_str(&format!("  \"s1_box0_i32_digest\": \"{:016x}\",\n", box0_i32_dig));
        j.push_str(&format!("  \"s1r_place0_t16_digest\": \"{:016x}\",\n", dig_place0));
        j.push_str("  \"s1r\": [\n");
        for (idx, row) in l2_rows.iter().enumerate() {
            let comma = if idx + 1 < l2_rows.len() { "," } else { "" };
            j.push_str(&format!(
                "    {{\"T\": {}, \"digest_unread\": \"{:016x}\", \"digest_read\": \"{:016x}\", \"e_meas\": {:.17e}, \"g_meas\": {:.17e}, \"g_th\": {:.17e}}}{}\n",
                row.0, row.1, row.2, row.3, row.4, row.5, comma
            ));
        }
        j.push_str("  ],\n");
        j.push_str("  \"g1_targets\": [\n");
        for (idx, &(name, mode, st_name, bl, pr)) in l1_json_entries.iter().enumerate() {
            let comma = if idx + 1 < l1_json_entries.len() { "," } else { "" };
            j.push_str(&format!(
                "    {{\"gen\": \"{}\", \"mode\": [{},{},{}], \"state\": \"{}\", \"bloch\": [{:.17e},{:.17e},{:.17e}], \"probs\": [{:.17e},{:.17e}]}}{}\n",
                name, mode[0], mode[1], mode[2], st_name, bl[0], bl[1], bl[2], pr[0], pr[1], comma
            ));
        }
        j.push_str("  ],\n");
        j.push_str("  \"b2_pins\": {\n");
        let mut keys: Vec<&String> = b2_pins.keys().collect();
        keys.sort();
        for (idx, k) in keys.iter().enumerate() {
            let comma = if idx + 1 < keys.len() { "," } else { "" };
            j.push_str(&format!("    \"{}\": \"{}\"{}\n", k, b2_pins[*k], comma));
        }
        j.push_str("  },\n");
        j.push_str(&format!(
            "  \"rust_summary\": {{\"l1\": \"{}\", \"l2\": \"{}\", \"l3\": \"{}\", \"exact_32768\": {}, \"g1_modes\": {}}}\n",
            l1_branch, l2_branch, l3_branch, l1_matched_32768, G1_MODES.len()
        ));
        j.push_str("}\n");
        std::fs::write(&path, j).expect("write b2_bridge pins json");
        println!("Wrote B2-BRIDGE pins to {path}");
    }
}

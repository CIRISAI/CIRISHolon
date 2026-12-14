//! Writes `engine/kernel/src_wc/c1_table_wc.wat` (first run only; otherwise compares and exits non-zero on any
//! difference) and `engine/kernel/pinswc.json`: the scripts of `kernel/SPEC_WC.md` section 8 on the referee in
//! kernel mode (`words_pins::pins_json`). `pinwc [--plant N] [--out path]`.
//!
//! SPEC_WC amendment 1 (section 6):
//! - `pinwc --stage a1 [--plant N] [--out path] [--rows-out path]` forms the rows the host writes in platform mode (the
//!   script axes' bits, NODES45 and HELD108 with their `k` digests, the imitation rows), refuses to write rows whose `k`
//!   digest differs from section 2's, records `ldd --version` and `rustc --version` beside them in `kernel/wca_rows.json`,
//!   and writes `kernel/pinswca.json` (`words_pins_a1::pins_a1_json` on the referee in kernel mode). With `--plant 9`
//!   (WA-P9) the planted rows are written only to `--rows-out`, never to the committed file, and the digest refusal is
//!   reported, not enforced.
//! - SPEC_WC amendment 2 (section 4): `pinwc --stage a2 [--plant N] [--out path] [--bmats-out path]` reads `kernel/wca_rows.json`,
//!   forms every matrix the host writes (`one_read::bloch(n, e)`, `e` in each mode) into `kernel/bmats_a2.json`, and writes
//!   `kernel/pinswcb.json` (`words_pins_a2::pins_a2_json` on the referee in kernel mode). The host plants 4, 5, 11 and 13 change
//!   only the matrices and write them only to `--bmats-out`; the referee plant 202 (WB-P2) writes its pins only to `--out`.
//! - SPEC_WC amendment 3 (sections 1, 2): `pinwc --stage a3 [--plant N] [--out path] [--bmats-out path]` forms the matrices of
//!   "full" (platform mode) into `kernel/bmats_a3.json` and writes `kernel/pinswcc.json` (`words_pins_a3::pins_a3_json`, kernel mode).
//! - `pinwc --stage record --out path` writes the frozen scripts' pins with `wc_axis(N0, N2)` and `wc_wscale(1.0)` inserted
//!   after every `wc_init` (WA3).

#[path = "words_nodes.rs"]
mod words_nodes;

use holon_closure::held_charge::{held_list, Plant};
use holon_closure::held_reads::gvec;
use holon_kernel_ref::words_pins::{pins_json, referee, table_wat};
use holon_kernel_ref::words_pins_a1::{axes_rows, imitation_rows, k_digest, pins_a1_json, AxisAfterInit, Rows, HELD108_DIGEST, NODES45_DIGEST};

fn tool_line(cmd: &str) -> String {
    std::process::Command::new(cmd)
        .arg("--version")
        .output()
        .map(|o| String::from_utf8_lossy(&o.stdout).lines().next().unwrap_or("").trim().to_string())
        .unwrap_or_else(|_| "unavailable".into())
}

fn arg(args: &[String], name: &str) -> Option<String> {
    args.iter().position(|a| a == name).map(|k| args[k + 1].clone())
}

fn kernel_dir(file: &str) -> String {
    format!("{}/../../kernel/{}", env!("CARGO_MANIFEST_DIR"), file)
}

/// The rows of amendment 1, formed in platform mode.
pub fn form_rows(plant_q01: bool) -> Rows {
    let (axes, record) = axes_rows();
    let nodes_k = words_nodes::nodes45(plant_q01);
    let nodes_g = nodes_k.iter().map(|k| gvec(*k)).collect();
    let held_k: Vec<[f64; 3]> = held_list(32, Plant::None, 4).into_iter().map(|m| m.k).collect();
    let held_g = held_k.iter().map(|k| gvec(*k)).collect();
    let (corners_g, axis32_g, half_g) = imitation_rows();
    Rows { ldd: tool_line("ldd"), rustc: tool_line("rustc"), axes, record, nodes_k, nodes_g, held_k, held_g, corners_g, axis32_g, half_g }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let plant: u32 = arg(&args, "--plant").map(|p| p.parse().unwrap()).unwrap_or(0);
    let stage = arg(&args, "--stage").unwrap_or_default();
    if stage == "a1" {
        let rows = form_rows(plant == 9);
        let (dn, dh) = (k_digest(&rows.nodes_k), k_digest(&rows.held_k));
        eprintln!("pinwc a1: NODES45 k digest {:016x} (bound {:016x}), HELD108 {:016x} (bound {:016x}); {} | {}", dn, NODES45_DIGEST, dh, HELD108_DIGEST, rows.ldd, rows.rustc);
        let digests_ok = dn == NODES45_DIGEST && dh == HELD108_DIGEST && rows.nodes_k.len() == 45 && rows.held_k.len() == 108;
        let rows_out = arg(&args, "--rows-out");
        if plant == 9 {
            eprintln!("pinwc a1: plant 9: k digests {}", if digests_ok { "equal (plant not applied?)" } else { "DIFFER, as planted" });
            let p = rows_out.expect("plant 9 writes its rows only to --rows-out");
            std::fs::write(&p, rows.to_json()).expect("write rows");
        } else {
            if !digests_ok {
                eprintln!("pinwc a1: REFUSED: a k digest differs from SPEC_WC_AMEND1 section 2; no rows written");
                std::process::exit(2);
            }
            std::fs::write(rows_out.unwrap_or_else(|| kernel_dir("wca_rows.json")), rows.to_json()).expect("write rows");
        }
        let out = arg(&args, "--out").unwrap_or_else(|| kernel_dir("pinswca.json"));
        let js = pins_a1_json(&|| referee(plant), &rows);
        std::fs::write(&out, js).expect("write pins");
        eprintln!("pinwc a1: wrote {} (plant {})", out, plant);
        return;
    }
    if stage == "a3" {
        // SPEC_WC amendment 3 (section 1, 2): the matrices of "full" into kernel/bmats_a3.json and its pins into kernel/pinswcc.json.
        // Host plants 31 (WB-P3b) and 33 (WB-P13 on full) change only the matrices and write them only to --bmats-out; the referee
        // plant 203 (WB-P3) writes its pins only to --out; plant 38 (WB-P8c) writes the pins into kernel/pinswcb.json.
        use holon_kernel_ref::words_pins_a3::{pins_a3_json, Bmats3, PLANT_C13_LATE, PLANT_C3B_AXES, PLANT_C8C_OVERWRITE};
        let rows = Rows::from_json(&std::fs::read_to_string(kernel_dir("wca_rows.json")).expect("wca_rows.json"));
        let host_plant = plant == PLANT_C3B_AXES || plant == PLANT_C13_LATE;
        let bm = Bmats3::form(&rows, if host_plant { plant } else { 0 });
        let bmats_out = arg(&args, "--bmats-out");
        if host_plant && bmats_out.is_none() {
            eprintln!("pinwc a3: a host plant writes its matrices only to --bmats-out");
            std::process::exit(2);
        }
        std::fs::write(bmats_out.unwrap_or_else(|| kernel_dir("bmats_a3.json")), bm.to_json()).expect("write bmats3");
        let out = arg(&args, "--out");
        if plant != 0 && plant != PLANT_C8C_OVERWRITE && out.is_none() {
            eprintln!("pinwc a3: a planted run writes its pins only to --out");
            std::process::exit(2);
        }
        let out = if plant == PLANT_C8C_OVERWRITE { kernel_dir("pinswcb.json") } else { out.unwrap_or_else(|| kernel_dir("pinswcc.json")) };
        let rp = if plant == 203 { 203 } else { 0 };
        let js = pins_a3_json(&|| referee(rp), &rows, &bm);
        std::fs::write(&out, js).expect("write pins");
        eprintln!("pinwc a3: wrote {} (plant {})", out, plant);
        return;
    }
    if stage == "a2" {
        use holon_kernel_ref::words_pins_a2::{pins_a2_json, Bmats};
        let rows = Rows::from_json(&std::fs::read_to_string(kernel_dir("wca_rows.json")).expect("wca_rows.json"));
        assert!(k_digest(&rows.nodes_k) == NODES45_DIGEST && k_digest(&rows.held_k) == HELD108_DIGEST, "pinwc a2: a k digest differs");
        let host_plant = [4u32, 5, 11, 13].contains(&plant);
        let bm = Bmats::form(&rows, if host_plant { plant } else { 0 });
        let bmats_out = arg(&args, "--bmats-out");
        if plant != 0 && bmats_out.is_none() && host_plant {
            eprintln!("pinwc a2: a host plant writes its matrices only to --bmats-out");
            std::process::exit(2);
        }
        std::fs::write(bmats_out.unwrap_or_else(|| kernel_dir("bmats_a2.json")), bm.to_json()).expect("write bmats");
        let out = arg(&args, "--out");
        if plant != 0 && out.is_none() {
            eprintln!("pinwc a2: a planted run writes its pins only to --out");
            std::process::exit(2);
        }
        let out = out.unwrap_or_else(|| kernel_dir("pinswcb.json"));
        let js = pins_a2_json(&|| referee(if host_plant { 0 } else { plant }), &rows, &bm, true);
        std::fs::write(&out, js).expect("write pins");
        eprintln!("pinwc a2: wrote {} (plant {})", out, plant);
        return;
    }
    if stage == "record" {
        let out = arg(&args, "--out").expect("--stage record needs --out");
        let js = pins_json(&|| AxisAfterInit(referee(plant)));
        std::fs::write(&out, js).expect("write pins");
        eprintln!("pinwc record: wrote {} (wc_axis(N0, N2), wc_wscale(1.0) after every wc_init)", out);
        return;
    }
    let out = arg(&args, "--out").unwrap_or_else(|| kernel_dir("pinswc.json"));
    if plant == 0 {
        let wat = table_wat();
        let wat_path = kernel_dir("src_wc/c1_table_wc.wat");
        match std::fs::read_to_string(&wat_path) {
            Ok(old) => {
                if old != wat {
                    eprintln!("pinwc: src_wc/c1_table_wc.wat differs from the generated table");
                    std::process::exit(1);
                }
            }
            Err(_) => std::fs::write(&wat_path, &wat).expect("write c1_table_wc.wat"),
        }
    }
    let js = pins_json(&|| referee(plant));
    std::fs::write(&out, js).expect("write pins");
    eprintln!("pinwc: wrote {} (plant {})", out, plant);
}

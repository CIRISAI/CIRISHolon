//! Writes `engine/kernel/src/c1_table_wc.wat` (first run only; otherwise compares and exits non-zero on any
//! difference) and `engine/kernel/pinswc.json`: the scripts of `kernel/SPEC_WC.md` section 8 on the referee in
//! kernel mode (`words_pins::pins_json`). `pinwc [--plant N] [--out path]`.

use holon_kernel_ref::words_pins::{pins_json, referee, table_wat};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let plant: u32 = args.iter().position(|a| a == "--plant").map(|k| args[k + 1].parse().unwrap()).unwrap_or(0);
    let out = args
        .iter()
        .position(|a| a == "--out")
        .map(|k| args[k + 1].clone())
        .unwrap_or_else(|| concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinswc.json").to_string());
    if plant == 0 {
        let wat = table_wat();
        let wat_path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src/c1_table_wc.wat");
        match std::fs::read_to_string(wat_path) {
            Ok(old) => {
                if old != wat {
                    eprintln!("pinwc: src/c1_table_wc.wat differs from the generated table");
                    std::process::exit(1);
                }
            }
            Err(_) => std::fs::write(wat_path, &wat).expect("write c1_table_wc.wat"),
        }
    }
    let js = pins_json(&|| referee(plant));
    std::fs::write(&out, js).expect("write pins");
    eprintln!("pinwc: wrote {} (plant {})", out, plant);
}

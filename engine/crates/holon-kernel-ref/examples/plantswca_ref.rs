//! SPEC_WC amendment 1's referee plants (section 8): the referee carries the plant (`Words::plant`) and `gatewca_ref` must
//! read the named item red. WA-P1 (axis stores exchanged) and WA-P4 (the dot keeping the record's `n2`) name WA2 (i);
//! WA-P5 (carrier 3's `g` transposed) names WA2 (ii); WA-P6 (the width scale on `delta(t)`) names WA2 (iii), read since
//! `p_modes_scaled` was bound (SPEC_WC_AMEND1_BIND.md). WA-P9 is read through the kernel (`plantswca.mjs`). Runs the
//! sibling `gatewca_ref` binary with `--only WA2`.
use std::process::Command;

fn main() {
    let me = std::env::current_exe().expect("exe");
    let gate = me.with_file_name("gatewca_ref");
    let plants: [(&str, u32, &str); 4] = [("WA-P1", 101, "WA2i"), ("WA-P4", 104, "WA2i"), ("WA-P5", 105, "WA2ii"), ("WA-P6", 106, "WA2iii")];
    let mut caught = 0;
    for (name, n, g) in plants {
        let out = Command::new(&gate).args(["--plant", &n.to_string(), "--only", "WA2"]).output().expect("run gatewca_ref");
        let s = String::from_utf8_lossy(&out.stdout);
        let last = s.lines().last().unwrap_or("");
        let red = last.contains(&format!("\"{}\":false", g));
        let reds: Vec<&str> = ["WA2i", "WA2ii", "WA2iii", "WA2iv", "WA2k"].into_iter().filter(|x| last.contains(&format!("\"{}\":false", x))).collect();
        if red {
            caught += 1;
        }
        println!("{}: named {}; {}; red: {}", name, g, if red { "RED (caught)" } else { "NOT CAUGHT" }, if reds.is_empty() { "none".into() } else { reds.join(",") });
        for l in s.lines().filter(|l| l.starts_with("WA2")) {
            println!("    {}", l);
        }
    }
    println!("WC amendment 1 referee plants: {} of 4 caught", caught);
    std::process::exit(if caught == 4 { 0 } else { 1 });
}

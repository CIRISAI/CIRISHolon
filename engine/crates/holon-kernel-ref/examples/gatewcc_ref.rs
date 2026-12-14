//! SPEC_WC amendment 3's referee gates (`engine/kernel/SPEC_WC_AMEND3.md` sections 3 and 4): WB2 (full) (i), (ii), (iii) on a
//! matrices file, and the landing of WB-P3 rerun on this referee (section 7, step 1), compared line for line with the landing
//! taken before the freeze.
//! usage: gatewcc_ref [--bmats path] [--only WB2|LANDING] [--landing-record path]
use holon_kernel_ref::words_pins_a1::Rows;
use holon_kernel_ref::words_pins_a3::{landing, wb2_full, Bmats3};

fn arg(args: &[String], name: &str) -> Option<String> {
    args.iter().position(|a| a == name).map(|k| args[k + 1].clone())
}
fn kernel_dir(file: &str) -> String {
    format!("{}/../../kernel/{}", env!("CARGO_MANIFEST_DIR"), file)
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let only = arg(&args, "--only");
    let bmats = arg(&args, "--bmats").unwrap_or_else(|| kernel_dir("bmats_a3.json"));
    let bm = Bmats3::from_json(&std::fs::read_to_string(&bmats).expect("bmats_a3.json"));
    let mut verdict: Vec<(String, bool)> = Vec::new();
    if only.as_deref().map_or(true, |o| o == "WB2") {
        let r = wb2_full(&bm);
        for (name, (ok, msg)) in ["WB2full_i", "WB2full_ii", "WB2full_iii"].iter().zip(r.iter()) {
            println!("{}: {}  {}", name, if *ok { "PASS" } else { "FAIL" }, msg);
            verdict.push((name.to_string(), *ok));
        }
    }
    if only.as_deref().map_or(true, |o| o == "LANDING") {
        let rec_path = arg(&args, "--landing-record").unwrap_or_else(|| kernel_dir("wcc_landing.txt"));
        let rec = std::fs::read_to_string(&rec_path).expect("the landing's record");
        let want: Vec<&str> = rec.lines().filter(|l| l.starts_with("B. held") || l.starts_with("B. moving A") || l.starts_with("B. moving total") || l.starts_with("B. moving on BM1")).collect();
        let rows = Rows::from_json(&std::fs::read_to_string(kernel_dir("wca_rows.json")).expect("wca_rows.json"));
        let t0 = std::time::Instant::now();
        let got = landing(&rows, &bm);
        for l in got.iter() {
            println!("    {}", l);
        }
        let same = got.len() == want.len() && got.iter().zip(want.iter()).all(|(a, b)| a == b);
        let first = got.iter().zip(want.iter()).position(|(a, b)| a != b);
        let zero = got.iter().any(|l| l.contains(": 0 applications") || l.contains(", 0 differ"));
        println!(
            "LANDING: {}  {} lines against the landing taken before the freeze ({}); equal line for line: {}{}{} ({:.1} s)",
            if same { "PASS" } else { "FAIL" },
            got.len(),
            rec_path.rsplit('/').next().unwrap_or(""),
            same,
            first.map(|p| format!("; first difference at line {}: got `{}` want `{}`", p, got[p], want[p])).unwrap_or_default(),
            if zero { "; a count reads 0" } else { "" },
            t0.elapsed().as_secs_f64()
        );
        verdict.push(("LANDING".into(), same));
    }
    let js: Vec<String> = verdict.iter().map(|(k, v)| format!("\"{}\":{}", k, v)).collect();
    println!("{{{}}}", js.join(","));
    std::process::exit(if verdict.iter().all(|(_, v)| *v) { 0 } else { 1 });
}

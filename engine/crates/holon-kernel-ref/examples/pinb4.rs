//! BARRINGTON-4 amendment 1 pins (`conformance/omega/BARRINGTON4_AMEND1.md`): R's 19 records, the twin T's in
//! platform and kernel mode, gates K1 and K2 with plants P-K1 and P-K2, and the kernel-minus-platform field differences.
//! Usage: `cargo run --release -p holon-kernel-ref --example pinb4 > b4_pins.json`

use holon_closure::barrington4_ref as r;
use holon_kernel_ref::barrington4k::{self as t4, NAMES};
use holon_kernel_ref::bk_trig::{self, Rec, Trig};

fn hex(v: u64) -> String {
    format!("{v:016x}")
}

fn digests(recs: &[Rec]) -> String {
    let parts: Vec<String> = NAMES.iter().zip(recs).map(|(n, r)| format!("\"{n}\": \"{}\"", hex(r.digest()))).collect();
    format!("{{{}}}", parts.join(", "))
}

fn main() {
    let cells = t4::r6_cells_digest();
    let rr = t4::records_referee(cells);
    let tp = t4::records_twin(Trig::Platform, cells);
    bk_trig::record_start();
    let tk = t4::records_twin(Trig::Kernel, cells);
    let list = bk_trig::record_take();

    // K1: T platform == R on all 19 records
    let k1_diff: Vec<&str> = NAMES.iter().zip(rr.iter().zip(&tp)).filter(|(_, (a, b))| a.0 != b.0).map(|(n, _)| *n).collect();
    let k1_green = k1_diff.is_empty();
    // P-K1: T's R2 record with bit 0 of its first f64 word flipped
    let i_r2 = NAMES.iter().position(|n| *n == "R2").unwrap();
    let mut planted = tp[i_r2].clone();
    planted.0[0] ^= 1;
    let pk1_convicted = planted.digest() != rr[i_r2].digest();

    // K2 and P-K2
    let (k2_green, k2_abs, k2_ulp, k2_wide, k2_n) = bk_trig::k2_check(&list);
    let (pk2_green, pk2_abs, _, _, _) = bk_trig::k2_check(&bk_trig::k2_plant(&list));
    let pk2_convicted = !pk2_green;
    let mut per_fun = std::collections::BTreeMap::new();
    for e in &list {
        *per_fun.entry(format!("{:?}", e.0)).or_insert(0usize) += 1;
    }

    // recorded branches on R
    let branches = [
        r::run_line_r1().branch,
        r::run_line_r2().branch,
        r::run_line_r3().branch,
        r::run_line_r4().branch,
        r::run_line_r5().branch,
        r::run_line_r6().branch,
    ];

    // per-field differences, kernel minus platform
    let mut diffs = Vec::new();
    for (k, n) in NAMES.iter().enumerate() {
        for (w, (&a, &b)) in tp[k].0.iter().zip(&tk[k].0).enumerate() {
            if a != b {
                let (fa, fb) = (f64::from_bits(a), f64::from_bits(b));
                diffs.push(format!(
                    "{{\"rec\": \"{n}\", \"word\": {w}, \"platform\": {fa:e}, \"kernel\": {fb:e}, \"diff\": {:e}}}",
                    fb - fa
                ));
            }
        }
    }

    println!("{{");
    println!("  \"names\": [{}],", NAMES.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(", "));
    println!("  \"r6_cells\": \"{}\",", hex(cells));
    println!("  \"referee\": {},", digests(&rr));
    println!("  \"twin_platform\": {},", digests(&tp));
    println!("  \"twin_kernel\": {},", digests(&tk));
    println!(
        "  \"recorded_branches\": {{\"R1\": \"{}\", \"R2\": \"{}\", \"R3\": \"{}\", \"R4\": \"{}\", \"R5\": \"{}\", \"R6\": \"{}\"}},",
        branches[0], branches[1], branches[2], branches[3], branches[4], branches[5]
    );
    println!(
        "  \"K1\": {{\"green\": {k1_green}, \"differing\": [{}], \"P-K1_convicted\": {pk1_convicted}}},",
        k1_diff.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(", ")
    );
    println!(
        "  \"K2\": {{\"green\": {k2_green}, \"entries\": {k2_n}, \"per_function\": {{{}}}, \"worst_sincos_abs\": {k2_abs:e}, \"worst_other_ulp\": {k2_ulp}, \"sincos_wider_than_20\": {k2_wide}, \"P-K2_convicted\": {pk2_convicted}, \"P-K2_worst_sincos_abs\": {pk2_abs:e}}},",
        per_fun.iter().map(|(k, v)| format!("\"{k}\": {v}")).collect::<Vec<_>>().join(", ")
    );
    println!("  \"kernel_minus_platform\": [{}],", diffs.join(", "));
    let words: Vec<String> = NAMES
        .iter()
        .zip(&tk)
        .map(|(n, r)| format!("\"{n}\": [{}]", r.0.iter().map(|w| format!("\"{}\"", hex(*w))).collect::<Vec<_>>().join(", ")))
        .collect();
    println!("  \"twin_kernel_words\": {{{}}}", words.join(", "));
    println!("}}");
}

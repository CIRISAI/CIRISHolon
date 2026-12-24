//! D1's walk: `d1walk --source PATH --sha256 HEX --out PATH`.
//!
//! Reads the source, refuses it unless `HEX` is D1's source digest and the source is D1's source by length and
//! sha256 (`d1::walk_source`), writes the walk of `holon_reason_train::d1` to `--out`,
//! and prints the walk's entries, bytes, characters and sha256, what each rule removed or left out, the walk in steps
//! of ORIGIN-1's recipe, and the expected share of the walk ORIGIN-1's sampler reads at least once in the
//! 3,072,000-byte budget. Std only.

use holon_reason_train::{d1, sha256};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let get = |k: &str| {
        args.iter()
            .position(|a| a == k)
            .and_then(|i| args.get(i + 1))
            .cloned()
            .unwrap_or_else(|| {
                eprintln!("refused: usage: d1walk --source PATH --sha256 HEX --out PATH (missing {k})");
                std::process::exit(2);
            })
    };
    let (src_path, sha, out_path) = (get("--source"), get("--sha256"), get("--out"));
    let src = std::fs::read(&src_path).unwrap_or_else(|e| {
        eprintln!("refused: {src_path}: {e}");
        std::process::exit(2);
    });
    let (walk, c) = match d1::walk_source(&src, &sha) {
        Ok(w) => w,
        Err(e) => {
            eprintln!("refused: {e}");
            std::process::exit(2);
        }
    };
    std::fs::write(&out_path, &walk).unwrap_or_else(|e| panic!("{out_path}: {e}"));
    let digest = sha256::hex(&walk);
    println!("source {src_path}: {} bytes, sha256 {sha}", src.len());
    println!("walk {out_path}: {} entries, {} bytes, {} characters, sha256 {digest}", c.entries_kept, c.out_bytes, c.out_chars);
    println!("rule 1 byte-order mark removed: {}", c.bom_removed);
    println!("rule 2 lines: {}; carriage returns removed: {}", c.lines, c.crs_removed);
    println!("rule 4 headword lines: {} ({} with no blank line before)", c.headword_lines, c.headwords_without_blank_before);
    println!("rule 5 headword continuations: {}", c.headword_continuations);
    println!("rule 6 header left out: {} lines, {} bytes", c.header_lines, c.header_bytes);
    println!("rule 10 kept: {} definition blocks, {} sense blocks", c.definition_blocks, c.sense_blocks);
    println!(
        "rule 10 left out: form {} blocks {} bytes; run-on {} blocks {} bytes; note {} blocks {} bytes; synonym {} blocks {} bytes; other {} blocks {} bytes",
        c.form_blocks, c.form_bytes, c.runon_blocks, c.runon_bytes, c.note_blocks, c.note_bytes, c.synonym_blocks, c.synonym_bytes, c.other_blocks, c.other_bytes
    );
    println!("rule 12 Webster's marks deleted: {} runs, {} characters", c.marks_runs_deleted, c.marks_chars_deleted);
    println!("rule 13 entries left out with no definition: {}", c.entries_no_definition);
    let steps = c.out_bytes as f64 / d1::STEP_BYTES as f64;
    println!("one walk = {:.3} steps of 16 windows of 128 bytes ({} whole steps to hold it)", steps, c.out_bytes.div_ceil(d1::STEP_BYTES));
    println!("budget {} bytes = {:.6} of the walk's bytes", d1::BUDGET_BYTES, d1::BUDGET_BYTES as f64 / c.out_bytes as f64);
    if c.out_bytes > 4 * d1::WINDOW {
        let cover = d1::expected_cover(c.out_bytes, d1::WINDOW, d1::BUDGET_WINDOWS);
        println!(
            "ORIGIN-1's sampler, {} windows of {} bytes: expected bytes read at least once {:.1}, share {:.6}",
            d1::BUDGET_WINDOWS, d1::WINDOW, cover, cover / c.out_bytes as f64
        );
    }
}

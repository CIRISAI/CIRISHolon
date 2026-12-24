//! U1's text (`src/u1.rs`): the seven files checked by digest, the rule, the three files written.
//!
//! ```text
//! u1text --dir DIR_OF_THE_SEVEN_XML --out DIR
//! ```
//! Writes `u1_train.txt`, `u1_held.txt` and `u1_blocks.tsv` in `--out` and prints their digests, each script's
//! verses, characters, UTF-8 bytes and bytes a character, the ids kept and held, the highest code point and what the
//! files hold that the rule meets.

use holon_reason_train::sha256;
use holon_reason_train::u1::{self, blocks_tsv, build_from_dir};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).map(|i| a[i + 1].clone())
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let dir = PathBuf::from(arg(&a, "--dir").expect("--dir"));
    let out = PathBuf::from(arg(&a, "--out").expect("--out"));
    let b = build_from_dir(&dir).unwrap_or_else(|e| {
        eprintln!("refused: {e}");
        std::process::exit(1)
    });
    for s in &u1::SCRIPTS {
        println!("{} sha256 {} checked", s.file, s.sha256);
    }
    for n in &b.notes {
        println!("note: {n}");
    }
    println!(
        "ids kept in all seven: {} (the scout's prototype, with NFC: 31,025); John held out: {} (prototype: 877); training list: {}",
        b.kept, b.held_ids, b.train_list
    );
    println!("{:<8} {:>5} {:>7} {:>10} {:>10} {:>7} {:<12} | {:>6} {:>8} {:>8} {:>6}", "script", "file", "verses", "chars", "utf8", "b/char", "last", "held v", "chars", "utf8", "b/char");
    let n = u1::SCRIPTS.len();
    for k in 0..n {
        let t = &b.blocks[k];
        let h = &b.blocks[n + k];
        println!(
            "{:<8} {:>5} {:>7} {:>10} {:>10} {:>7.4} {:<12} | {:>6} {:>8} {:>8} {:>6.4}",
            t.script,
            "train",
            t.verses,
            t.chars,
            t.bytes,
            t.bytes as f64 / t.chars as f64,
            t.last,
            h.verses,
            h.chars,
            h.bytes,
            h.bytes as f64 / h.chars as f64
        );
    }
    let top = b.train.chars().chain(b.held.chars()).map(|c| c as u32).max().unwrap_or(0);
    println!("highest code point: U+{top:04X}");
    std::fs::create_dir_all(&out).unwrap();
    let tsv = blocks_tsv(&b.blocks);
    for (name, bytes) in [("u1_train.txt", b.train.as_bytes()), ("u1_held.txt", b.held.as_bytes()), ("u1_blocks.tsv", tsv.as_bytes())] {
        std::fs::write(out.join(name), bytes).unwrap();
        println!("{name}: {} bytes, sha256 {}", bytes.len(), sha256::hex(bytes));
    }
}

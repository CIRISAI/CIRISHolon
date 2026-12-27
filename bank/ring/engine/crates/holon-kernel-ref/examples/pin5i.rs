//! Writes S5i's pins (`engine/kernel/briefs/RING.md`, B11): `engine/kernel/pins5i.json`, the script of
//! `ring5i::script` run on the referee's ring, each call with the bits of what it gives. The kernel's gate repeats
//! the calls on `kernel_s5i.wasm`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5i            # the file, and what the script reads
//! cargo run --release -p holon-kernel-ref --example pin5i -- --print # the readings printed, nothing written
//! ```
//!
//! It refuses to run without `--release`.

use holon_kernel_ref::ring5i::{pins, play, script, Ret};

const PINS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5i.json");

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5i: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&word.as_str()) {
        eprintln!("pin5i: unknown argument {word:?} (none or `--print`)");
        std::process::exit(2);
    }
    let calls = script();
    let rets = play();
    let mut refused = 0;
    for (c, r) in calls.iter().zip(&rets) {
        if let Ret::I(-1) = r {
            refused += 1;
        }
        if word == "--print" {
            println!("  {} {:?} -> {:?}", c.0, c.1, r);
        }
    }
    println!("pin5i: {} calls, {refused} of them refused", calls.len());
    if word.is_empty() {
        let text = pins();
        std::fs::write(PINS, &text).unwrap_or_else(|e| panic!("{PINS}: {e}"));
        println!("pin5i: wrote {PINS}, {} bytes", text.len());
    }
}

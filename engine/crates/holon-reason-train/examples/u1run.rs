//! U1's command: one of the row's four arms trained on U1's text and scored on John, a script at a time.
//!
//! ```text
//! u1run train --code utf8|code3 --arm a|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv
//!             [--steps M] --out DIR
//! ```
//! The flags are read and run by `holon_reason_train::u1run`, whose documentation states each.

use holon_reason_train::u1run::{command, Spec};

const USAGE: &str = "usage: u1run train --code utf8|code3 --arm a|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv [--steps M] --out DIR";

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.get(1).map(|s| s.as_str()) != Some("train") {
        eprintln!("{USAGE}");
        std::process::exit(2);
    }
    let spec = Spec::parse(&a[2..]).unwrap_or_else(|e| {
        eprintln!("u1run train: {e}\n{USAGE}");
        std::process::exit(2);
    });
    if let Err(e) = command(&spec, &mut |l| println!("{l}")) {
        eprintln!("u1run train: {e}");
        std::process::exit(2);
    }
}

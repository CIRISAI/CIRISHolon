//! U1's command: one of the row's four arms trained on U1's text and scored on John, a script at a time.
//!
//! ```text
//! u1run train --code utf8|code3 --arm a|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv
//!             [--steps M] --out DIR [--john yes|no] [--win DIR]
//! u1run score --code utf8|code3 --arm a|f --seed S --steps M --weights W --held u1_held.txt --blocks u1_blocks.tsv
//!             [--script NAME] [--win DIR]
//! u1run join  --code utf8|code3 --arm a|f --seed S --steps M --win DIR
//! ```
//! The flags are read and run by `holon_reason_train::u1run`, whose documentation states each.

use holon_reason_train::u1run::{command, join_command, score_command, Spec};

const USAGE: &str = "usage: u1run train --code utf8|code3 --arm a|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv [--steps M] --out DIR [--john yes|no] [--win DIR] | u1run score --code C --arm A --seed S --steps M --weights W --held H --blocks B [--script NAME] [--win DIR] | u1run join --code C --arm A --seed S --steps M --win DIR";

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let mut say = |l: String| println!("{l}");
    let r = match a.get(1).map(|s| s.as_str()) {
        Some("train") => Spec::parse(&a[2..]).and_then(|spec| command(&spec, &mut say).map(|_| ())),
        Some("score") => score_command(&a[2..], &mut say),
        Some("join") => join_command(&a[2..], &mut say),
        _ => Err("no subcommand".to_string()),
    };
    if let Err(e) = r {
        eprintln!("u1run: {e}\n{USAGE}");
        std::process::exit(2);
    }
}

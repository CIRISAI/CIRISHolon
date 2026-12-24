//! F2: one arm of REASON.md parts 6.1 and 6.2 (`src/beat.rs`) on F1's recipe. One thread.
//!
//! ```text
//! f2 count                      the six arms' and v6's counts of numbers
//! f2 train --arm a|b|c|d|e|f --seed S (--valid TinyStories-valid.txt | --train PATH --train-sha256 HEX)
//!          [--score SCORE_RANGE] [--out DIR]
//!          [--steps M | --recipe-steps N] [--score-at S1,S2,...] [--save-start] [--align N]
//! ```
//! The flags are read and run by `holon_reason_train::run`, whose documentation states each.

use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::data::Text;
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::run::{run, Plan};

const USAGE: &str = "usage: f2 count | f2 train --arm a|b|c|d|e|f --seed S (--valid PATH | --train PATH --train-sha256 HEX) [--score PATH] [--out DIR] [--steps M | --recipe-steps N] [--score-at S1,S2,...] [--save-start] [--align N]";

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("count") => {
            for arm in [Arm::Beat, Arm::Plain, Arm::Paper, Arm::BeatRamp, Arm::Shared, Arm::Frame, Arm::V6] {
                let n = Net::new(arm, &mut SplitMix64(1));
                println!("arm {:>2}: {:>9} numbers, {:>9} in the writes' weight sets", arm.tag(), n.count(), n.write_weights());
            }
        }
        Some("train") => {
            let plan = Plan::parse(&a[2..]).unwrap_or_else(|e| {
                eprintln!("f2 train: {e}\n{USAGE}");
                std::process::exit(2);
            });
            let text = plan.train.load().unwrap_or_else(|e| {
                eprintln!("f2 train: {e}");
                std::process::exit(2);
            });
            let score = plan.score.as_ref().map(|p| Text::score(p));
            run(&plan, &text, score.as_ref(), &mut |l| println!("{l}"));
        }
        _ => eprintln!("{USAGE}"),
    }
}

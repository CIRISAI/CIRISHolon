//! F2: one arm of REASON.md parts 6.1 and 6.2 (`src/beat.rs`) on F1's recipe. One thread.
//!
//! ```text
//! f2 count                      the five arms' and v6's counts of numbers
//! f2 train --arm a|b|c|d|e --seed S --valid TinyStories-valid.txt [--score SCORE_RANGE] [--out DIR] [--steps N]
//! ```
//! A seed's arms see the same windows: the start is drawn from one SplitMix64 stream (`seed`, key "init") and
//! the windows from another (`seed`, key "windows"), so the start's count of draws does not move the windows.

use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::data::Text;
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{self, draw_full, Adam, Model, RECIPE};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).map(|i| a[i + 1].clone())
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("count") => {
            for arm in [Arm::Beat, Arm::Plain, Arm::Paper, Arm::BeatRamp, Arm::Shared, Arm::V6] {
                let n = Net::new(arm, &mut SplitMix64(1));
                println!("arm {:>2}: {:>9} numbers, {:>9} in the writes' weight sets", arm.tag(), n.count(), n.write_weights());
            }
        }
        Some("train") => {
            let arm = Arm::parse(&arg(&a, "--arm").expect("--arm"));
            let seed: u64 = arg(&a, "--seed").expect("--seed").parse().unwrap();
            let valid = Text::valid(&PathBuf::from(arg(&a, "--valid").expect("--valid")));
            let steps: usize = arg(&a, "--steps").map(|s| s.parse().unwrap()).unwrap_or(RECIPE.steps);
            let mut m = Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")));
            let mut wr = SplitMix64(stream_seed(seed, "windows"));
            println!("F2 arm {} s{seed}: {} numbers, {} steps of {}", arm.tag(), m.count(), steps, RECIPE.steps);
            let mut adam = Adam::new(&mut m);
            let t0 = std::time::Instant::now();
            let tag = arm.tag();
            train::train(&mut m, &RECIPE, &mut adam, 0, steps, || draw_full(&valid, &mut wr), |(s, bits, norm, secs)| {
                println!("arm {tag} s{seed} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s");
            });
            let secs = t0.elapsed().as_secs_f64();
            println!("trained {steps} steps in {secs:.1} s: {:.3} s a step", secs / steps as f64);
            if let Some(i) = m.lay.scales {
                println!("group scales {:?}", m.w[i]);
            }
            if let Some(i) = m.lay.theta {
                println!("angles {:?}", m.w[i]);
            }
            if let Some(dir) = arg(&a, "--out").map(PathBuf::from) {
                std::fs::create_dir_all(&dir).unwrap();
                let f = dir.join(format!("arm_{tag}.s{seed}.{steps}.bin"));
                train::save(&f, m.params());
                println!("weights: {}", f.display());
            }
            if let Some(sp) = arg(&a, "--score") {
                let text = Text::score(&PathBuf::from(sp));
                println!("F2 arm {tag} s{seed} step {steps}: {:.4} bits a character on ORIGIN-1's scoring text", train::score(&mut m, &text));
            }
        }
        _ => eprintln!("usage: f2 count | f2 train --arm a|b|c|d|e --seed S --valid PATH [--score PATH] [--out DIR] [--steps N]"),
    }
}

//! F1: ORIGIN-1's recipe, condition `full`, on RATCHET's engine (`src/train.rs`). One thread.
//!
//! ```text
//! f1 train --seed S --valid TinyStories-valid.txt --score SCORE_RANGE --out DIR [--steps N]
//!     trains, prints the script's log line every 25 steps, writes DIR/full.sS.bin and prints the score
//! f1 score --weights FILE --score SCORE_RANGE
//! ```
//! `SCORE_RANGE` is bytes 80,000,000 to 81,999,999 of `TinyStories-train.txt` as one file; both texts are checked by
//! sha256 at load. With `--steps N` under 1,500 the schedule is still the 1,500-step one (a timing run).

use holon_reason_train::data::Text;
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{self, draw_full, Adam, Model, Plain, RECIPE};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).map(|i| a[i + 1].clone())
}

/// F1's bar (REASON.md part 6.1): within 0.030 of 1.6539.
const BAR: (f64, f64) = (1.6539, 0.030);

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("train") => {
            let seed: u64 = arg(&a, "--seed").expect("--seed").parse().unwrap();
            let valid = Text::valid(&PathBuf::from(arg(&a, "--valid").expect("--valid")));
            let score_path = arg(&a, "--score");
            let out = arg(&a, "--out").map(PathBuf::from);
            let steps: usize = arg(&a, "--steps").map(|s| s.parse().unwrap()).unwrap_or(RECIPE.steps);
            let mut rng = SplitMix64(stream_seed(seed, "full"));
            let mut m = Plain::new();
            m.init(&mut rng, RECIPE.std);
            println!("F1 full s{seed}: {} trainable numbers (head tied), {} steps of {}", train::count(&mut m), steps, RECIPE.steps);
            let mut adam = Adam::new(&mut m);
            let t0 = std::time::Instant::now();
            train::train(&mut m, &RECIPE, &mut adam, 0, steps, || draw_full(&valid, &mut rng), |(s, bits, norm, secs)| {
                println!("full s{seed} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s");
            });
            let secs = t0.elapsed().as_secs_f64();
            println!("trained {steps} steps in {secs:.1} s: {:.3} s a step", secs / steps as f64);
            if let Some(dir) = out {
                std::fs::create_dir_all(&dir).unwrap();
                let f = dir.join(format!("full.s{seed}.{steps}.bin"));
                train::save(&f, m.params());
                println!("weights: {}", f.display());
            }
            if let Some(sp) = score_path {
                let text = Text::score(&PathBuf::from(sp));
                let b = train::score(&mut m, &text);
                let ok = (b - BAR.0).abs() <= BAR.1;
                println!(
                    "F1 s{seed} step {steps}: {b:.4} bits a character on ORIGIN-1's scoring text; bar {} +- {}: {}",
                    BAR.0,
                    BAR.1,
                    if ok { "met" } else { "missed" }
                );
            }
        }
        Some("score") => {
            let w = train::load(&PathBuf::from(arg(&a, "--weights").expect("--weights")));
            let mut m = Plain::new();
            for (dst, src) in m.params().iter_mut().zip(w) {
                dst.copy_from_slice(&src);
            }
            m.sync();
            let text = Text::score(&PathBuf::from(arg(&a, "--score").expect("--score")));
            println!("{:.4} bits a character", train::score(&mut m, &text));
        }
        _ => eprintln!("usage: f1 train --seed S --valid PATH [--score PATH] [--out DIR] [--steps N] | f1 score --weights FILE --score PATH"),
    }
}

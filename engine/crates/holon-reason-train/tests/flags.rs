//! F2's flags (`src/run.rs`): the recipe at any length, and the refusals.

use holon_reason_train::run::{Length, Plan};
use holon_reason_train::train::{rate, recipe_at, RECIPE};

fn args(s: &str) -> Vec<String> {
    s.split_whitespace().map(String::from).collect()
}

/// The script's rate formed again here in f64: `3e-3 · min(1, (s + 1) / 100) · (1 + cos(pi s / n)) / 2`.
fn rate_again(n: usize, s: usize) -> f64 {
    let warm = ((s + 1) as f64 / 100.0).min(1.0);
    3e-3 * warm * 0.5 * (1.0 + (std::f64::consts::PI * s as f64 / n as f64).cos())
}

#[test]
fn the_recipe_at_any_length() {
    // at 1,500 steps it is the recipe itself, bit for bit, at every step
    let r = recipe_at(1500);
    for s in 0..1500 {
        assert_eq!(rate(&r, s).to_bits(), rate(&RECIPE, s).to_bits(), "step {s}");
    }
    for n in [101usize, 375, 500, 6000, 24000] {
        let r = recipe_at(n);
        assert_eq!((r.batch, r.warmup, r.lr, r.wd, r.beta1, r.beta2, r.clip, r.std), (16, 100, 3e-3, 0.1, 0.9, 0.95, 1.0, 0.02));
        assert_eq!(r.steps, n);
        // the zero of the cosine is at step n, and its middle at n / 2 is half the peak (n even, past the warm-up)
        assert_eq!(rate(&r, n), 0.0, "n {n}");
        if n % 2 == 0 && n / 2 >= 99 {
            assert_eq!(rate(&r, n / 2), 1.5e-3, "n {n}");
        }
        // inside the warm-up and on the cosine, against the rate formed again; the two orders of five f64 operations
        // differ by at most a few roundings of 2^-53 each, so 1e-15 of the peak bounds them
        for s in [0usize, 49, 98, 99, n / 3, n - 1] {
            let (got, want) = (rate(&r, s), rate_again(n, s));
            assert!((got - want).abs() <= 1e-15 * 3e-3, "n {n} step {s}: {got} against {want}");
        }
    }
    assert!(std::panic::catch_unwind(|| recipe_at(100)).is_err());
}

#[test]
fn the_flags_and_their_refusals() {
    let base = "--arm e --seed 3 --valid v.txt";
    let p = Plan::parse(&args(base)).unwrap();
    assert_eq!(p.length, Length::Cut(1500));
    assert_eq!(p.length.file_name("e", 3), "arm_e.s3.1500.bin");
    let p = Plan::parse(&args(&format!("{base} --steps 25"))).unwrap();
    assert_eq!((p.length, p.length.recipe().steps), (Length::Cut(25), 1500));
    assert_eq!(p.length.file_name("e", 3), "arm_e.s3.25.bin");
    let p = Plan::parse(&args(&format!("{base} --recipe-steps 375"))).unwrap();
    assert_eq!((p.length, p.length.recipe().steps, p.length.steps()), (Length::Recipe(375), 375, 375));
    assert_eq!(p.length.file_name("e", 3), "arm_e.s3.r375.bin");
    assert!(Plan::parse(&args(&format!("{base} --recipe-steps 101"))).is_ok());
    for bad in [
        format!("{base} --recipe-steps 100"),
        format!("{base} --recipe-steps 375 --steps 25"),
        format!("{base} --steps 25 --recipe-steps 375"),
        format!("{base} --recipe-step 375"),
        format!("{base} --steps"),
        format!("{base} --seed 4"),
        "--arm v6 --seed 1 --valid v.txt".to_string(),
        "--arm a --seed 1".to_string(),
    ] {
        assert!(Plan::parse(&args(&bad)).is_err(), "{bad}");
    }
}

//! F2's flags (`src/run.rs`): the recipe at any length, the refusals, and that the scores at named steps leave every
//! weight bit where a run without them leaves it. Runs are a few steps on the made text (`tests/common`).

mod common;

use common::{made_text, saved_digest, scratch};
use holon_reason_train::beat::Arm;
use holon_reason_train::data::{Source, Text, MIN_TRAIN_LEN};
use holon_reason_train::run::{run, Length, Plan, TrainText};
use holon_reason_train::sha256;
use holon_reason_train::beat::Net;
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{self, draw_full, rate, recipe_at, Adam, Model, RECIPE};
use std::path::PathBuf;

fn made() -> Text {
    Text { bytes: made_text(), source: Source::Named, offset: 0 }
}

fn plan(arm: Arm, length: Length, score_at: &[usize]) -> Plan {
    Plan {
        arm,
        seed: 7,
        length,
        train: TrainText::Valid(PathBuf::from("unused")),
        score: None,
        out: None,
        score_at: score_at.to_vec(),
        save_start: false,
        align: 1,
    }
}

/// A run's printed lines and its weights' digest.
fn run_it(p: &Plan, text: &Text, score: Option<&Text>) -> (Vec<String>, String) {
    let mut lines = Vec::new();
    let mut m = run(p, text, score, &mut |l| lines.push(l));
    let d = saved_digest(m.params(), "run");
    (lines, d)
}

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
    let p = Plan::parse(&args(&format!("{base} --score s.bin --steps 25 --score-at 25,0,10,10"))).unwrap();
    assert_eq!(p.score_at, vec![0, 10, 25]);
    assert_eq!((p.train.clone(), p.save_start), (TrainText::Valid(PathBuf::from("v.txt")), false));
    let p = Plan::parse(&args(&format!("{base} --save-start --out d"))).unwrap();
    assert_eq!((p.save_start, p.out), (true, Some(PathBuf::from("d"))));
    let p = Plan::parse(&args(&format!("--arm b --seed 2 --train t.txt --train-sha256 {}", "AB".repeat(32)))).unwrap();
    assert_eq!(p.train, TrainText::Named { path: PathBuf::from("t.txt"), sha256: "ab".repeat(32) });
    for bad in [
        format!("{base} --recipe-steps 100"),
        format!("{base} --recipe-steps 375 --steps 25"),
        format!("{base} --steps 25 --recipe-steps 375"),
        format!("{base} --recipe-step 375"),
        format!("{base} --steps"),
        format!("{base} --seed 4"),
        "--arm v6 --seed 1 --valid v.txt".to_string(),
        "--arm a --seed 1".to_string(),
        format!("{base} --score-at 2"),
        format!("{base} --score s.bin --steps 25 --score-at 10,26"),
        format!("{base} --score s.bin --score-at 1,x"),
        format!("{base} --save-start"),
        format!("{base} --out d --save-start --save-start"),
        format!("{base} --out --save-start"),
        format!("{base} --train t.txt --train-sha256 {}", "ab".repeat(32)),
        "--arm a --seed 1 --train t.txt".to_string(),
        format!("--arm a --seed 1 --train-sha256 {}", "ab".repeat(32)),
        "--arm a --seed 1 --train t.txt --train-sha256 abcd".to_string(),
        format!("--arm a --seed 1 --train t.txt --train-sha256 {}", "g".repeat(64)),
    ] {
        assert!(Plan::parse(&args(&bad)).is_err(), "{bad}");
    }
}

/// `--score-at` leaves the weights' bits as a run without it leaves them (cut after step 1 and carried on), and its
/// score at the last step is the run's final score. A score is 400 forward passes, so one run holds the three.
#[test]
fn scores_at_named_steps_move_no_weight() {
    let (text, sc) = (made(), made());
    let (_, plain) = run_it(&plan(Arm::Shared, Length::Cut(3), &[]), &text, None);
    let (lines, scored) = run_it(&plan(Arm::Shared, Length::Cut(3), &[1, 3]), &text, Some(&sc));
    assert_eq!(scored, plain, "--score-at moved a weight");
    let at = |s: usize| lines.iter().filter(|l| l.starts_with(&format!("score at step {s}: "))).count();
    assert_eq!((at(0), at(1), at(2), at(3)), (0, 1, 0, 1), "{lines:?}");
    let fin = lines.iter().find(|l| l.contains("bits a character on ORIGIN-1's scoring text")).unwrap();
    let x = fin.rsplit(": ").next().unwrap().split(' ').next().unwrap();
    let line = lines.iter().find(|l| l.starts_with("score at step 3: ")).unwrap();
    assert_eq!(line, &format!("score at step 3: {x} bits a character"));
    println!("{line}; {fin}");
}

/// A training text by its digest: taken when the digest is its own and it holds 4 * 129 + 1 bytes; refused when the
/// digest differs by one digit or it is a byte shorter; and its windows are `draw_full`'s.
#[test]
fn a_training_text_by_its_digest() {
    assert_eq!(MIN_TRAIN_LEN, 517);
    let dir = scratch("texts");
    let bytes = made_text();
    let f = dir.join("made.txt");
    std::fs::write(&f, &bytes).unwrap();
    let sha = sha256::hex(&bytes);
    let t = Text::named(&f, &sha).unwrap();
    assert_eq!((t.bytes.as_slice(), t.source, t.offset), (bytes.as_slice(), Source::Named, 0));
    assert_eq!(Text::named(&f, &sha.to_ascii_uppercase()).unwrap().bytes, bytes);
    let mut other = sha.clone().into_bytes();
    other[63] = if other[63] == b'0' { b'1' } else { b'0' };
    let other = String::from_utf8(other).unwrap();
    assert!(Text::named(&f, &other).is_err(), "a text with another digest was taken");
    assert!(Text::named(&dir.join("absent.txt"), &sha).is_err());
    for (n, ok) in [(516usize, false), (517, true)] {
        let g = dir.join(format!("short{n}.txt"));
        std::fs::write(&g, &bytes[..n]).unwrap();
        assert_eq!(Text::named(&g, &sha256::hex(&bytes[..n])).is_ok(), ok, "{n} bytes");
    }
    // through the plan, as f2 loads it
    let p = Plan::parse(&args(&format!("--arm a --seed 1 --train {} --train-sha256 {sha}", f.display()))).unwrap();
    assert_eq!(p.train.load().unwrap().bytes, bytes);
    let p = Plan::parse(&args(&format!("--arm a --seed 1 --train {} --train-sha256 {other}", f.display()))).unwrap();
    assert!(p.train.load().is_err());
    // the 517-byte text has one start, 0
    let g = Text::named(&dir.join("short517.txt"), &sha256::hex(&bytes[..517])).unwrap();
    let mut r = holon_reason_train::rng::SplitMix64(3);
    for _ in 0..10 {
        assert_eq!(holon_reason_train::train::draw_full(&g, &mut r), bytes[..129].to_vec());
    }
}

/// `--save-start` writes the start, (a)'s draw from (7, "init"), before step 0, and leaves the run's weights the
/// bits of a run without it; and the command's two-step run is the pins' two steps (`tests/pins.rs`), so the pins
/// hold for what f2 runs.
#[test]
fn the_start_saved() {
    let text = made();
    let dir = scratch("start");
    let mut p = plan(Arm::Beat, Length::Cut(2), &[]);
    p.out = Some(dir.clone());
    p.save_start = true;
    let (lines, with) = run_it(&p, &text, None);
    let start = sha256::hex(&std::fs::read(dir.join("arm_a.s7.0.bin")).unwrap());
    let mut fresh = Net::new(Arm::Beat, &mut SplitMix64(stream_seed(7, "init")));
    assert_eq!(start, saved_digest(fresh.params(), "fresh"), "the start file is not the start");
    assert_eq!(sha256::hex(&std::fs::read(dir.join("arm_a.s7.2.bin")).unwrap()), with);
    assert!(lines.iter().any(|l| l.starts_with("start weights: ")));
    let (_, without) = run_it(&plan(Arm::Beat, Length::Cut(2), &[]), &text, None);
    assert_eq!(with, without, "--save-start moved a weight");
    let mut wr = SplitMix64(stream_seed(7, "windows"));
    let mut adam = Adam::new(&mut fresh);
    train::train(&mut fresh, &RECIPE, &mut adam, 0, 2, || draw_full(&text, &mut wr), |_| {});
    assert_eq!(saved_digest(fresh.params(), "direct"), without, "f2's run is not the pins' two steps");
}

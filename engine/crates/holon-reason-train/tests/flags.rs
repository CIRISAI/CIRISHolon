//! F2's flags (`src/run.rs`): the recipe at any length, the refusals, and that the scores at named steps leave every
//! weight bit where a run without them leaves it. Runs of the arms are a few steps on the made text (`tests/common`);
//! a whole run of a recipe at its least length, its scores on another text and its file are run on a model of one
//! table of 256 byte logits (`Unigram`), through the same `run_model` the arms run through.

mod common;

use common::{made_text, saved_digest, scratch};
use holon_reason_train::beat::Arm;
use holon_reason_train::data::{Source, Text, MIN_TRAIN_LEN};
use holon_reason_train::run::{run, run_model, Length, Plan, TrainText};
use holon_reason_train::sha256;
use holon_reason_train::beat::Net;
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::data::SCORE_SHA256;
use holon_reason_train::train::{self, draw_full, rate, recipe_at, Adam, Model, Recipe, RECIPE, T};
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

/// A model of one table: the next byte's probability is the softmax of 256 logits, whatever came before. Its loss is
/// the mean nats of a window's 128 predictions and its gradient that mean's, `(p - onehot(next)) / 128` summed.
struct Unigram {
    w: Vec<Vec<f32>>,
}

impl Unigram {
    fn new() -> Unigram {
        Unigram { w: vec![vec![0.0; 256]] }
    }
    fn probs(&self) -> Vec<f64> {
        let mx = self.w[0].iter().fold(f32::MIN, |a, &b| a.max(b)) as f64;
        let e: Vec<f64> = self.w[0].iter().map(|&x| (x as f64 - mx).exp()).collect();
        let z: f64 = e.iter().sum();
        e.iter().map(|x| x / z).collect()
    }
}

impl Model for Unigram {
    fn params(&mut self) -> &mut [Vec<f32>] {
        &mut self.w
    }
    fn names(&self) -> Vec<String> {
        vec!["u.weight".into()]
    }
    fn decay(&self) -> Vec<bool> {
        vec![true]
    }
    fn loss_grad(&mut self, win: &[u8], grads: &mut [Vec<f32>]) -> f64 {
        let p = self.probs();
        let mut nats = 0.0;
        for &b in &win[1..=T] {
            nats -= p[b as usize].ln();
            for (j, g) in grads[0].iter_mut().enumerate() {
                *g += ((p[j] - if j == b as usize { 1.0 } else { 0.0 }) / T as f64) as f32;
            }
        }
        nats / T as f64
    }
    fn nats(&mut self, win: &[u8]) -> f64 {
        let p = self.probs();
        win[1..=T].iter().map(|&b| -p[b as usize].ln()).sum::<f64>() / T as f64
    }
    fn sync(&mut self) {}
}

/// The unigram trained the first `upto` steps of `r` on `text`, windows from (7, "windows"), as a direct loop.
fn unigram_direct(r: &Recipe, upto: usize, text: &Text) -> Unigram {
    let mut u = Unigram::new();
    let mut wr = SplitMix64(stream_seed(7, "windows"));
    let mut adam = Adam::new(&mut u);
    train::train(&mut u, r, &mut adam, 0, upto, || draw_full(text, &mut wr), |_| {});
    u
}

/// A run of `--recipe-steps 101` as `run_model` makes it: its bits are the direct loop's on `recipe_at(101)` and not
/// on the 1,500-step recipe, its one file is `arm_u.s7.r101.bin`, and its score at step 50 and its final score are
/// taken on the scoring text, which is not the training text (bytes 0 to 31, which the training text never holds).
#[test]
fn a_recipe_run_whole_its_file_and_its_scores() {
    let text = made();
    let mut r = SplitMix64(stream_seed(7, "other text"));
    let sc = Text { bytes: (0..65_536).map(|_| r.below(32) as u8).collect(), source: Source::Named, offset: 0 };
    let dir = scratch("recipe");
    let mut p = plan(Arm::Beat, Length::Recipe(101), &[50]);
    p.out = Some(dir.clone());
    let mut lines = Vec::new();
    let report = |_: &Unigram| vec!["report line".to_string()];
    let mut m = run_model(&p, "u", Unigram::new(), &text, Some(&sc), &report, &mut |l| lines.push(l));
    let mut whole = unigram_direct(&recipe_at(101), 101, &text);
    let want = saved_digest(whole.params(), "whole");
    assert_eq!(saved_digest(m.params(), "ran"), want, "the run is not 101 steps of recipe_at(101)");
    let mut cut = unigram_direct(&RECIPE, 101, &text);
    assert_ne!(saved_digest(cut.params(), "cut"), want, "the recipe's length does not show in the bits");
    let files: Vec<String> =
        std::fs::read_dir(&dir).unwrap().map(|e| e.unwrap().file_name().to_string_lossy().into_owned()).collect();
    assert_eq!(files, vec!["arm_u.s7.r101.bin".to_string()]);
    assert_eq!(sha256::hex(&std::fs::read(dir.join("arm_u.s7.r101.bin")).unwrap()), want);
    // the scores: on the scoring text, at step 50 and at the end; on the training text they would read otherwise
    let mut at50 = unigram_direct(&recipe_at(101), 50, &text);
    let (s50, t50) = (train::score(&mut at50, &sc), train::score(&mut at50, &text));
    assert_ne!(format!("{s50:.4}"), format!("{t50:.4}"), "the two texts do not tell the scores apart");
    assert!(lines.contains(&format!("score at step 50: {s50:.4} bits a character")), "{lines:?}");
    let fin = format!("F2 arm u s7 step 101: {:.4} bits a character on ORIGIN-1's scoring text", train::score(&mut whole, &sc));
    assert_eq!(lines.last(), Some(&fin), "{lines:?}");
    let at = |s: &str| lines.iter().position(|l| l.starts_with(s)).unwrap_or_else(|| panic!("no line {s}: {lines:?}"));
    assert!(at("trained 101 steps") < at("report line") && at("report line") < at("weights: "), "{lines:?}");
    println!("score at step 50: {s50:.4} on the scoring text, {t50:.4} on the training text");
}

/// ORIGIN-1's scoring text is refused as a training text under its own digest (when it is on this machine).
#[test]
fn the_scoring_text_is_no_training_text() {
    let f = PathBuf::from("/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin");
    if !f.exists() {
        println!("no scoring text at {}: skipped", f.display());
        return;
    }
    assert_eq!(Text::score(&f).bytes.len(), 2_000_000);
    let e = Text::named(&f, SCORE_SHA256).err().expect("the scoring text was taken as a training text");
    assert!(e.contains("scoring text"), "{e}");
}

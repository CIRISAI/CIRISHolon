//! KD: the kernel's process trained by descent on its own tables (`src/kproc.rs`; REASON.md part 6.3, row KD).
//! One thread.
//!
//! ```text
//! kd count --mode M --k K --P P --n N
//! kd train --mode M --k K --P P --n N --seed S --steps N --rate R --train PATH --train-sha256 HEX --out DIR [--until S] [--score PATH]
//! kd score --tables FILE --score PATH [--windows OUT] [--train PATH --train-sha256 HEX]
//! kd pair  --train PATH --train-sha256 HEX --score PATH
//! kd sweep --mode M --k K --P P --n N --seed S --steps N --rates R1,R2,... --train PATH --train-sha256 HEX
//! ```
//!
//! - `train` draws the start from the SplitMix64 stream (`seed`, key "kd init") and the windows by the trainer's
//!   sampler (`train::draw_full`) from the stream (`seed`, key "kd windows"); it prints a line every 25 steps as f2
//!   does, and writes the tables in the sheet's layout to `DIR/kd_<shape>.s<seed>.<steps>.tables`.
//! - `score` reads a tables file and gives its bits a character on ORIGIN-1's scoring text by this Rust twin, on the
//!   trainer's 400 scoring windows (`train::score_starts`), and writes those windows as `N x 129` bytes for the
//!   kernel's host. Given the training text, it prints K0's two tables on the same windows and the paired read of
//!   part 6.3: the pair table's bits less the process's, window by window, its mean and standard error.
//! - `pair` gives K0's byte table and byte-pair table (part 6.2: counted on the training text, each count plus one
//!   half) on the same windows, over the same 128 bytes a window.
//! - `sweep` trains at each rate and reads the bits on 400 windows of the training text held out from that training:
//!   drawn by the trainer's window rule from the stream (`seed`, key "kd held out"), each kept only when it shares no
//!   byte with any window the training stream (`seed`, key "kd windows") draws in `steps` steps, until 400 are kept.
//!   The scoring text is never read by it. The rate with the least bits is named.
//!
//! The four rates KD sweeps, named here before its sweep (REASON.md part 6.3, row KD): 3e-3 (ORIGIN-1's), 1e-2, 3e-2
//! and 1e-1, at 300 steps with the cosine over 300, on seed 9, for each of the four shapes.

use holon_reason_train::data::{Text, VALID_SHA256};
use holon_reason_train::kproc::{self, Adam, Counts, Shape, State, Tables, WIN};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{self, draw_full};
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).map(|i| a[i + 1].clone())
}

fn need(a: &[String], name: &str) -> String {
    arg(a, name).unwrap_or_else(|| panic!("{name} is needed"))
}

fn shape(a: &[String]) -> Shape {
    let p = |n: &str| need(a, n).parse::<usize>().unwrap();
    Shape::new(p("--mode") as u32, p("--k"), p("--P"), p("--n")).unwrap_or_else(|e| panic!("refused: {e}"))
}

/// The training text by its digest: TinyStories-valid alone, the one training text whose sealed range is none.
fn training_text(a: &[String]) -> Text {
    let sha = need(a, "--train-sha256").to_ascii_lowercase();
    assert_eq!(sha, VALID_SHA256, "the training text is TinyStories-valid, sha256 {VALID_SHA256}");
    Text::valid(&PathBuf::from(need(a, "--train")))
}

/// The trainer's window start (`draw_full`'s rule) from `rng`.
fn draw_start(len: usize, rng: &mut SplitMix64) -> usize {
    rng.below((len - 4 * WIN) as u64) as usize
}

fn scoring_windows(text: &Text) -> Vec<&[u8]> {
    train::score_starts(text.bytes.len(), 400).iter().map(|&s| text.window(s as usize, WIN)).collect()
}

fn train_run(sh: Shape, seed: u64, steps: usize, rate: f64, text: &Text, quiet: bool) -> (Tables, f64) {
    let st = fresh_state(sh, seed);
    let (st, secs) = train_span(st, steps, steps, rate, text, quiet, seed);
    (st.tables, secs)
}

fn fresh_state(sh: Shape, seed: u64) -> State {
    let t = Tables::init(sh, &mut SplitMix64(stream_seed(seed, "kd init")));
    let adam = Adam::new(&t);
    State { step: 0, rng: stream_seed(seed, "kd windows"), tables: t, adam }
}

/// Steps from the state's step to `until` of a run of `steps`.
fn train_span(mut st: State, steps: usize, until: usize, rate: f64, text: &Text, quiet: bool, seed: u64) -> (State, f64) {
    let mut wr = SplitMix64(st.rng);
    let r = kproc::recipe(steps, rate);
    let tag = st.tables.shape.tag();
    let t0 = std::time::Instant::now();
    let until = until.min(steps);
    kproc::train_span(&mut st.tables, &mut st.adam, &r, st.step, until, || draw_full(text, &mut wr), |(s, bits, norm, secs)| {
        if !quiet {
            println!("kd {tag} s{seed} rate {rate:e} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s");
        }
    });
    st.step = st.step.max(until);
    st.rng = wr.0;
    (st, t0.elapsed().as_secs_f64())
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("count") => {
            let sh = shape(&a);
            println!("kd {}: {} numbers, {} multiply-adds a byte", sh.tag(), sh.numbers(), sh.madds());
        }
        Some("train") => {
            let sh = shape(&a);
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let rate: f64 = need(&a, "--rate").parse().unwrap();
            let text = training_text(&a);
            println!(
                "KD {} s{seed}: {} numbers, {} multiply-adds a byte, {steps} steps at rate {rate:e}",
                sh.tag(),
                sh.numbers(),
                sh.madds()
            );
            let dir = PathBuf::from(need(&a, "--out"));
            std::fs::create_dir_all(&dir).unwrap();
            let f = dir.join(format!("kd_{}.s{seed}.{steps}.tables", sh.tag()));
            // a run cut into spans: --until S stops at step S and writes the state beside the tables' name; the next
            // call with the same arguments starts from it
            let sf = dir.join(format!("kd_{}.s{seed}.{steps}.state", sh.tag()));
            let until: usize = arg(&a, "--until").map(|v| v.parse().unwrap()).unwrap_or(steps);
            let st = match std::fs::read(&sf) {
                Ok(b) => {
                    let st = State::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", sf.display()));
                    assert_eq!(st.tables.shape, sh, "the state is of another shape");
                    println!("from the state at step {}: {}", st.step, sf.display());
                    st
                }
                Err(_) => fresh_state(sh, seed),
            };
            let s0 = st.step;
            let (st, secs) = train_span(st, steps, until, rate, &text, false, seed);
            println!("trained steps {s0} to {} in {secs:.1} s: {:.4} s a step", st.step, secs / (st.step - s0).max(1) as f64);
            if st.step < steps {
                std::fs::write(&sf, st.to_bytes()).unwrap();
                println!("state: {} (step {} of {steps})", sf.display(), st.step);
                return;
            }
            let _ = std::fs::remove_file(&sf);
            let t = st.tables;
            t.save(&f);
            println!("tables: {} sha256 {}", f.display(), sha256::hex(&std::fs::read(&f).unwrap()));
            if let Some(sp) = arg(&a, "--score") {
                let st = Text::score(&PathBuf::from(sp));
                let b = kproc::score(&t, &scoring_windows(&st));
                println!("KD {} s{seed} step {steps}: {b:.4} bits a character on ORIGIN-1's scoring text, by the twin", sh.tag());
            }
        }
        Some("score") => {
            let f = PathBuf::from(need(&a, "--tables"));
            let t = Tables::load(&f);
            let st = Text::score(&PathBuf::from(need(&a, "--score")));
            let wins = scoring_windows(&st);
            let t0 = std::time::Instant::now();
            let per: Vec<f64> = wins.iter().map(|w| t.nats(w) / std::f64::consts::LN_2).collect();
            let b = per.iter().sum::<f64>() / per.len() as f64;
            println!(
                "{} ({}, sha256 {}): {b:.4} bits a character on ORIGIN-1's scoring text, 400 windows, by the twin ({:.1} s); {} numbers, {} multiply-adds a byte",
                f.display(),
                t.shape.tag(),
                sha256::hex(&std::fs::read(&f).unwrap()),
                t0.elapsed().as_secs_f64(),
                t.shape.numbers(),
                t.shape.madds()
            );
            if arg(&a, "--train").is_some() {
                let c = Counts::count(&training_text(&a).bytes);
                let pw: Vec<(f64, f64)> = wins.iter().map(|w| c.window_bits(w)).collect();
                let one = pw.iter().map(|x| x.0).sum::<f64>() / pw.len() as f64;
                let pairs: Vec<f64> = pw.iter().map(|x| x.1).collect();
                let pair = pairs.iter().sum::<f64>() / pairs.len() as f64;
                let (d, se, met) = kproc::paired(&pairs, &per);
                println!(
                    "same windows: byte table {one:.4}, pair table {pair:.4}; pair less process {d:+.4} bits, standard error {se:.4} a window: {} three standard errors, by the twin",
                    if met { "over" } else { "not over" }
                );
            }
            if let Some(out) = arg(&a, "--windows").map(PathBuf::from) {
                let bytes: Vec<u8> = wins.concat();
                std::fs::write(&out, &bytes).unwrap();
                println!("windows: {} ({} x {WIN} bytes) sha256 {}", out.display(), wins.len(), sha256::hex(&bytes));
            }
        }
        Some("pair") => {
            let text = training_text(&a);
            let st = Text::score(&PathBuf::from(need(&a, "--score")));
            let c = Counts::count(&text.bytes);
            let (one, pair) = c.score(&scoring_windows(&st));
            println!("K0 on ORIGIN-1's scoring text, 400 windows, 128 bytes a window: byte table {one:.4}, byte-pair table {pair:.4} bits a character (counted on TinyStories-valid, each count plus one half)");
        }
        Some("sweep") => {
            let sh = shape(&a);
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let rates: Vec<f64> = need(&a, "--rates").split(',').map(|x| x.parse().unwrap()).collect();
            let text = training_text(&a);
            let len = text.bytes.len();
            // the training stream's windows, replayed: the trainer's rule draws one start a window
            let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
            let mut used: Vec<usize> = (0..steps * train::RECIPE.batch).map(|_| draw_start(len, &mut wr)).collect();
            {
                let mut check = SplitMix64(stream_seed(seed, "kd windows"));
                assert_eq!(draw_full(&text, &mut check), text.window(used[0], WIN), "the replay is the trainer's rule");
            }
            used.sort_unstable();
            let meets = |s: usize| {
                let i = used.partition_point(|&u| u + WIN <= s);
                i < used.len() && used[i] < s + WIN
            };
            let mut hr = SplitMix64(stream_seed(seed, "kd held out"));
            let mut held = Vec::new();
            let mut drawn = 0;
            while held.len() < 400 {
                let s = draw_start(len, &mut hr);
                drawn += 1;
                if !meets(s) {
                    held.push(s);
                }
            }
            let wins: Vec<&[u8]> = held.iter().map(|&s| text.window(s, WIN)).collect();
            println!(
                "KD sweep {} s{seed}, {steps} steps: 400 held-out windows of the training text, {drawn} drawn, none sharing a byte with the {} training windows",
                sh.tag(),
                steps * train::RECIPE.batch
            );
            let mut best = (f64::INFINITY, 0.0);
            for &rate in &rates {
                let (t, secs) = train_run(sh, seed, steps, rate, &text, true);
                let b = kproc::score(&t, &wins);
                println!("KD sweep {} s{seed} rate {rate:e}: {b:.4} bits a character on the held-out windows ({secs:.1} s)", sh.tag());
                if b < best.0 {
                    best = (b, rate);
                }
            }
            println!("KD sweep {} s{seed}: rate {:e} has the least bits, {:.4}", sh.tag(), best.1, best.0);
        }
        _ => eprintln!("usage: kd count|train|score|pair|sweep (see the head of examples/kd.rs)"),
    }
}

//! KG: the kernel's process with its map chosen by the byte (`src/kg.rs`; REASON.md part 6.3, row KG). One thread.
//!
//! ```text
//! kg count
//! kg sweep  (--rank R | --whole) [--freeze-g] --seed S --steps N [--rates R1,R2,...] --train PATH --train-sha256 HEX
//! kg train  (--rank R | --whole) [--freeze-g] --seed S --steps N --rate R --train PATH --train-sha256 HEX --out DIR
//! kg score  --tables FILE --score PATH [--bits OUT] [--train PATH --train-sha256 HEX]
//! kg bar    --budget B --train PATH --train-sha256 HEX --score PATH [--bits OUT]
//! kg paired --a FILE --b FILE
//! kg kd-heldout --tables FILE --seed S --steps N --train PATH --train-sha256 HEX
//! ```
//!
//! - Every cell is at `k` = 32 (`--k` changes it). The start is drawn from the SplitMix64 stream (`seed`, "kd init"),
//!   the windows by the trainer's sampler (`train::draw_full`) from (`seed`, "kd windows"): KD's streams.
//! - `sweep` is KD's sweep rule (`examples/kd.rs`, `sweep`): 400 windows of the training text held out of the run's
//!   training windows ([`kg::heldout_starts`], stream (`seed`, "kd held out")), each rate trained `steps` steps from
//!   the same start and read on them; the rate with the least bits is named. Rates default to KG's five:
//!   3e-3, 1e-2, 3e-2, 1e-1, 2e-1.
//! - `train` writes `DIR/kg_<tag>[_frozen].s<seed>.<steps>.tables` (`engine/kernel/reason/KG_SHEET.md`) and a line
//!   every 25 steps; a step whose batch loss is not finite stops it with "not finite at step S" and no file.
//! - `score` reads a KG tables file ("KGT1") or a KD tables file (kproc's sheet) and gives its bits on ORIGIN-1's 400
//!   scoring windows (`train::score_starts`) by the twin, each window's bits written one a line to `--bits`. Bytes
//!   held are the numbers times 8 (f64, the width the twin and the kernel hold). Given the training text, it prints
//!   K0's pair table on the same windows and the pair table's bits less the predictor's, as `kd score` does.
//! - `sweep` names its rate and `bar` its table by [`kg::least`].
//! - `bar` counts KN's tables (`ntable`) on the first 3,072,000 bytes of the training text at contexts 0 to 8, cuts each
//!   whose packed size is over `B` bytes to at most `B` (`ntable::cut`), scores each packed table on the same 400
//!   windows and names the one with the least bits: the counted table KN packs into at most `B` bytes.
//! - `paired`: two per-window files, `a - b`: the mean, the standard error (sample deviation, `n - 1`, over
//!   `sqrt n`), the ratio, and whether the mean is over three standard errors.
//! - `kd-heldout`: a KD tables file on the 400 windows KD's sweep rule holds out of `steps` steps of the seed's
//!   training stream (BEATQ-3's request), read in the sweep's own order (`kproc::score`).

use holon_reason_train::data::{Text, VALID_SHA256};
use holon_reason_train::kg::{self, Form, KShape, Kg};
use holon_reason_train::kproc::{self, Tables, WIN};
use holon_reason_train::ntable::{self, Mode, Packed};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{self, draw_full};
use std::path::PathBuf;

const LN2: f64 = std::f64::consts::LN_2;
/// The bar's counted bytes: the training budget of a 1,500-step run, 24,000 windows of 128 predictions.
const FIRST: usize = 3_072_000;
const RATES: &str = "3e-3,1e-2,3e-2,1e-1,2e-1";

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn need(a: &[String], name: &str) -> String {
    arg(a, name).unwrap_or_else(|| panic!("{name} is needed"))
}

fn shape(a: &[String]) -> KShape {
    let k: usize = arg(a, "--k").map(|v| v.parse().unwrap()).unwrap_or(32);
    let form = if a.iter().any(|x| x == "--whole") {
        Form::Whole
    } else {
        Form::Factored(need(a, "--rank").parse().unwrap())
    };
    KShape::new(k, form).unwrap_or_else(|e| panic!("refused: {e}"))
}

fn training_text(a: &[String]) -> Text {
    let sha = need(a, "--train-sha256").to_ascii_lowercase();
    assert_eq!(sha, VALID_SHA256, "the training text is TinyStories-valid, sha256 {VALID_SHA256}");
    Text::valid(&PathBuf::from(need(a, "--train")))
}

fn scoring_windows(text: &Text) -> Vec<&[u8]> {
    train::score_starts(text.bytes.len(), 400).iter().map(|&s| text.window(s as usize, WIN)).collect()
}

fn write_bits(path: &PathBuf, bits: &[f64]) {
    let s: String = bits.iter().map(|b| format!("{b:?}\n")).collect();
    std::fs::write(path, s).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
}

fn read_bits(path: &str) -> Vec<f64> {
    std::fs::read_to_string(path)
        .unwrap_or_else(|e| panic!("{path}: {e}"))
        .lines()
        .map(|l| l.trim().parse::<f64>().unwrap_or_else(|e| panic!("{path}: {l}: {e}")))
        .collect()
}

fn mean(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

/// A run from KD's start and streams; the tables, or the step at which the loss was not finite.
fn run(sh: KShape, frozen: bool, seed: u64, steps: usize, rate: f64, text: &Text, mut log: impl FnMut(kproc::Line)) -> Result<Kg, kg::NotFinite> {
    let mut t = Kg::init(sh, &mut SplitMix64(stream_seed(seed, "kd init")));
    t.frozen = frozen;
    let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
    kg::train(&mut t, &kproc::recipe(steps, rate), || draw_full(text, &mut wr), &mut log)?;
    Ok(t)
}

/// KD's sweep order: the windows' nats summed, over the count, over ln 2 (`kproc::score`).
fn sweep_bits(t: &Kg, wins: &[&[u8]]) -> f64 {
    let mut nats = 0.0;
    for w in wins {
        nats += t.nats(w);
    }
    nats / wins.len() as f64 / LN2
}

fn name(sh: KShape, frozen: bool) -> String {
    format!("{}{}", sh.tag(), if frozen { "_frozen" } else { "" })
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let frozen = a.iter().any(|x| x == "--freeze-g");
    match a.get(1).map(|s| s.as_str()) {
        Some("count") => {
            let k: usize = arg(&a, "--k").map(|v| v.parse().unwrap()).unwrap_or(32);
            for form in [Form::Factored(8), Form::Factored(16), Form::Factored(32), Form::Whole] {
                let sh = KShape::new(k, form).unwrap();
                println!("kg {}: {} multiply-adds a byte, {} numbers, {} bytes held", sh.tag(), sh.madds(), sh.numbers(), sh.bytes_held());
            }
        }
        Some("sweep") => {
            let sh = shape(&a);
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let rates: Vec<f64> = arg(&a, "--rates").unwrap_or(RATES.into()).split(',').map(|x| x.parse().unwrap()).collect();
            let text = training_text(&a);
            {
                // the replay of the training stream is the trainer's rule
                let mut check = SplitMix64(stream_seed(seed, "kd windows"));
                let s0 = SplitMix64(stream_seed(seed, "kd windows")).below((text.bytes.len() - 4 * WIN) as u64) as usize;
                assert_eq!(draw_full(&text, &mut check), text.window(s0, WIN), "the replay is the trainer's rule");
            }
            let (held, drawn) = kg::heldout_starts(text.bytes.len(), seed, steps);
            let wins: Vec<&[u8]> = held.iter().map(|&s| text.window(s, WIN)).collect();
            let tag = name(sh, frozen);
            println!(
                "KG sweep {tag} s{seed}, {steps} steps: 400 held-out windows of the training text, {drawn} drawn, none sharing a byte with the {} training windows",
                steps * train::RECIPE.batch
            );
            // the rates whose runs stayed finite, with their bits; the choice is kg::least's
            let mut read: Vec<(f64, f64)> = Vec::new();
            for &rate in &rates {
                let t0 = std::time::Instant::now();
                match run(sh, frozen, seed, steps, rate, &text, |_| {}) {
                    Ok(t) => {
                        let b = sweep_bits(&t, &wins);
                        println!("KG sweep {tag} s{seed} rate {rate:e}: {b:.4} bits a character on the held-out windows ({:.1} s)", t0.elapsed().as_secs_f64());
                        read.push((rate, b));
                    }
                    Err(e) => println!("KG sweep {tag} s{seed} rate {rate:e}: {e}: no cell"),
                }
            }
            let bits: Vec<f64> = read.iter().map(|x| x.1).collect();
            match kg::least(&bits) {
                Some(i) => println!("KG sweep {tag} s{seed}: rate {:e} has the least bits, {:.4}", read[i].0, read[i].1),
                None => println!("KG sweep {tag} s{seed}: no rate gave a finite read: no cell"),
            }
        }
        Some("train") => {
            let sh = shape(&a);
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let rate: f64 = need(&a, "--rate").parse().unwrap();
            let text = training_text(&a);
            let tag = name(sh, frozen);
            println!(
                "KG {tag} s{seed}: {} numbers, {} multiply-adds a byte, {} bytes held, {steps} steps at rate {rate:e}",
                sh.numbers(),
                sh.madds(),
                sh.bytes_held()
            );
            let dir = PathBuf::from(need(&a, "--out"));
            std::fs::create_dir_all(&dir).unwrap();
            let t0 = std::time::Instant::now();
            let res = run(sh, frozen, seed, steps, rate, &text, |(s, bits, norm, secs)| {
                println!("kg {tag} s{seed} rate {rate:e} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s");
            });
            let t = match res {
                Ok(t) => t,
                Err(e) => {
                    println!("{e}");
                    std::process::exit(4);
                }
            };
            let secs = t0.elapsed().as_secs_f64();
            println!("trained {steps} steps in {secs:.1} s: {:.4} s a step", secs / steps as f64);
            let f = dir.join(format!("kg_{tag}.s{seed}.{steps}.tables"));
            t.save(&f);
            println!("tables: {} sha256 {}", f.display(), sha256::hex(&std::fs::read(&f).unwrap()));
        }
        Some("score") => {
            let f = PathBuf::from(need(&a, "--tables"));
            let b = std::fs::read(&f).unwrap_or_else(|e| panic!("{}: {e}", f.display()));
            let st = Text::score(&PathBuf::from(need(&a, "--score")));
            let wins = scoring_windows(&st);
            let t0 = std::time::Instant::now();
            let (per, tag, numbers, madds) = if b.starts_with(kg::MAGIC) {
                let t = Kg::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", f.display()));
                (kg::window_bits(&t, &wins), t.shape.tag(), t.shape.numbers(), t.shape.madds())
            } else {
                let t = Tables::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", f.display()));
                let per: Vec<f64> = wins.iter().map(|w| t.nats(w) / LN2).collect();
                (per, format!("KD {}", t.shape.tag()), t.shape.numbers(), t.shape.madds())
            };
            let m = mean(&per);
            println!(
                "{} ({tag}, sha256 {}): {m:.4} bits a character ({m:.9}) on ORIGIN-1's scoring text, 400 windows, by the twin ({:.1} s); {numbers} numbers, {madds} multiply-adds a byte, {} bytes held",
                f.display(),
                sha256::hex(&b),
                t0.elapsed().as_secs_f64(),
                8 * numbers
            );
            if let Some(out) = arg(&a, "--bits").map(PathBuf::from) {
                write_bits(&out, &per);
                println!("per-window bits: {}", out.display());
            }
            if arg(&a, "--train").is_some() {
                // K0's pair table on the same windows, as `kd score` reads it: the pursuit row "the process alone"
                let c = kproc::Counts::count(&training_text(&a).bytes);
                let pairs: Vec<f64> = wins.iter().map(|w| c.window_bits(w).1).collect();
                let (d, se, r, over) = kg::paired(&pairs, &per);
                println!(
                    "same windows: pair table {:.4}; pair less this predictor {d:+.4} bits, standard error {se:.4} a window, ratio {r:.2}: {} three standard errors, by the twin",
                    mean(&pairs),
                    if over { "over" } else { "not over" }
                );
            }
        }
        Some("bar") => {
            let budget: usize = need(&a, "--budget").parse().unwrap();
            let text = training_text(&a);
            let st = Text::score(&PathBuf::from(need(&a, "--score")));
            let starts: Vec<usize> = train::score_starts(st.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let full = ntable::count_mode(&text, Mode::First(FIRST), ntable::CMAX);
            println!("KG bar at {budget} bytes: KN's tables counted on the first {FIRST} bytes of TinyStories-valid, contexts 0 to {}, each over the budget cut by count to at most it, scored on ORIGIN-1's 400 windows", ntable::CMAX);
            println!("context\tcut\tentries\tbytes_held\tbits");
            let mut read: Vec<(f64, usize, String, usize, Vec<f64>)> = Vec::new();
            for c in 0..=ntable::CMAX {
                let tc = full.upto(c);
                let size = ntable::packed_size(&tc, c);
                let (t, how) = if size > budget {
                    let (t, m) = ntable::cut(&tc, c, budget);
                    (t, format!("cut ({m} entries removed)"))
                } else {
                    (tc, "whole".to_string())
                };
                let pk = Packed::open(ntable::pack(&t, c)).unwrap();
                assert!(pk.buf.len() <= budget, "context {c}: {} bytes over the budget {budget}", pk.buf.len());
                let bits: Vec<f64> = starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&pk, &st.bytes, s, c))).collect();
                let m = mean(&bits);
                println!("{c}\t{how}\t{}\t{}\t{m:.4}", t.entries(c), pk.buf.len());
                read.push((m, c, how.split(' ').next().unwrap().to_string(), pk.buf.len(), bits));
            }
            // the bar table is kg::least's choice of the contexts' bits
            let means: Vec<f64> = read.iter().map(|x| x.0).collect();
            let (m, c, how, held, bits) = read.swap_remove(kg::least(&means).expect("a context with finite bits"));
            println!("KG bar at {budget} bytes: the counted table KN packs into at most {budget} bytes is context {c}, {how}, {held} bytes: {m:.4} bits ({m:.9})");
            if let Some(out) = arg(&a, "--bits").map(PathBuf::from) {
                write_bits(&out, &bits);
                println!("per-window bits: {}", out.display());
            }
        }
        Some("paired") => {
            let (fa, fb) = (need(&a, "--a"), need(&a, "--b"));
            let (xa, xb) = (read_bits(&fa), read_bits(&fb));
            assert_eq!(xa.len(), 400, "{fa}: {} windows", xa.len());
            assert_eq!(xb.len(), 400, "{fb}: {} windows", xb.len());
            let (m, se, r, over) = kg::paired(&xa, &xb);
            println!(
                "paired {fa} less {fb}: {m:+.4} +- {se:.4} a window, ratio {r:.2}: {} three standard errors",
                if over { "over" } else { "not over" }
            );
        }
        Some("kd-heldout") => {
            let f = PathBuf::from(need(&a, "--tables"));
            let seed: u64 = need(&a, "--seed").parse().unwrap();
            let steps: usize = need(&a, "--steps").parse().unwrap();
            let text = training_text(&a);
            let b = std::fs::read(&f).unwrap_or_else(|e| panic!("{}: {e}", f.display()));
            let t = Tables::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", f.display()));
            let (held, drawn) = kg::heldout_starts(text.bytes.len(), seed, steps);
            let wins: Vec<&[u8]> = held.iter().map(|&s| text.window(s, WIN)).collect();
            let bits = kproc::score(&t, &wins);
            println!(
                "kd-heldout {} sha256 {} shape {}: {bits:.4} bits a character ({bits:.9}) on 400 held-out windows of the training text (seed {seed}, {steps} steps, {drawn} drawn); {} multiply-adds a byte, {} numbers",
                f.display(),
                sha256::hex(&b),
                t.shape.tag(),
                t.shape.madds(),
                t.shape.numbers()
            );
        }
        _ => eprintln!("usage: kg count|sweep|train|score|bar|paired|kd-heldout (see the head of examples/kg.rs)"),
    }
}

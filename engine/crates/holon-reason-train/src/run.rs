//! F2's command line (`examples/f2.rs`) as a library, so that its tests run what the command runs.
//!
//! ```text
//! f2 train --arm a|b|c|d|e|f --seed S (--valid TinyStories-valid.txt | --train PATH --train-sha256 HEX)
//!          [--score SCORE_RANGE] [--out DIR]
//!          [--steps M | --recipe-steps N] [--score-at S1,S2,...] [--save-start] [--align N]
//! ```
//!
//! - `--arm f`: arm (f), a read at each frame's close ([`crate::beat`]). Its training window is 385 symbols, 128
//!   positions and 384 predictions, from the start of (a)'s window of the same draw ([`train::draw_window`]); it is
//!   scored on the same 400 windows of 129 bytes as every arm, 43 positions and 128 predictions, bytes 1 to 128.
//!   Its run prints how many windows were moved back from the text's end (none for 385 symbols).
//! - `--align N`: every window's start a multiple of `N` symbols (U1's unit streams use 3). With 1, the default,
//!   the windows are `draw_full`'s, byte for byte.
//!
//! - `--valid PATH`: ORIGIN-1's training text, checked by its digest and length. `--train PATH --train-sha256 HEX`
//!   in its place: any training text named by its digest ([`Text::named`]). Exactly one of the two is given; the
//!   window rule is `draw_full`'s for either.
//! - `--steps M`: the first `M` steps of the 1,500-step recipe (the cosine over 1,500); the weights are written to
//!   `arm_<tag>.s<seed>.<M>.bin`. With neither flag `M` is 1,500.
//! - `--recipe-steps N`: ORIGIN-1's recipe at `N` steps ([`train::recipe_at`]: warm-up 100 steps, the cosine over
//!   `N`), all `N` steps; the weights are written to `arm_<tag>.s<seed>.r<N>.bin`. Refused with `--steps`, and for
//!   `N` under 101.
//! - `--score-at S1,S2,...`: prints `score at step S: X bits a character`, the same 400-window score as the final
//!   one, on the weights after `S` steps (0 is the start). The run is cut at each `S` and carried on with the same
//!   Adam state and the same window stream, so every weight bit is the bit of a run without the flag. Needs
//!   `--score`; a step past the run's end is refused.
//! - `--save-start` (no value): writes the start weights to `arm_<tag>.s<seed>.0.bin` before step 0. Needs `--out`.
//!   The run's weights are the bits of a run without it.
//!
//! The start is drawn from the stream (`seed`, "init") and the windows from (`seed`, "windows") by `draw_full`, so a
//! seed's arms see the same windows whatever the arm draws at its start.

use crate::beat::{Arm, Net};
use crate::data::Text;
use crate::rng::{stream_seed, SplitMix64};
use crate::train::{self, draw_window, Adam, Model, Recipe, MIN_RECIPE_STEPS, RECIPE};
use std::path::PathBuf;

/// How long a run is.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Length {
    /// The first `M` steps of the 1,500-step recipe.
    Cut(usize),
    /// ORIGIN-1's recipe at `N` steps, whole.
    Recipe(usize),
}

impl Length {
    pub fn recipe(self) -> Recipe {
        match self {
            Length::Cut(_) => RECIPE,
            Length::Recipe(n) => train::recipe_at(n),
        }
    }
    /// The steps the run makes.
    pub fn steps(self) -> usize {
        match self {
            Length::Cut(m) | Length::Recipe(m) => m,
        }
    }
    /// The weights' file name at the run's end.
    pub fn file_name(self, tag: &str, seed: u64) -> String {
        match self {
            Length::Cut(m) => format!("arm_{tag}.s{seed}.{m}.bin"),
            Length::Recipe(n) => format!("arm_{tag}.s{seed}.r{n}.bin"),
        }
    }
}

/// Which training text a run reads.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum TrainText {
    /// `--valid`: ORIGIN-1's, `TinyStories-valid.txt`.
    Valid(PathBuf),
    /// `--train` with `--train-sha256`.
    Named { path: PathBuf, sha256: String },
}

impl TrainText {
    /// Reads the text and checks it.
    pub fn load(&self) -> Result<Text, String> {
        match self {
            TrainText::Valid(p) => Ok(Text::valid(p)),
            TrainText::Named { path, sha256 } => Text::named(path, sha256),
        }
    }
}

/// A training run as the command line states it.
#[derive(Clone, Debug)]
pub struct Plan {
    pub arm: Arm,
    pub seed: u64,
    pub length: Length,
    /// The training text.
    pub train: TrainText,
    /// `--score`: ORIGIN-1's scoring text.
    pub score: Option<PathBuf>,
    pub out: Option<PathBuf>,
    /// `--score-at`: the steps after which the run is scored, rising.
    pub score_at: Vec<usize>,
    /// `--save-start`: the start weights written before step 0.
    pub save_start: bool,
    /// `--align`: every window's start a multiple of this many symbols.
    pub align: usize,
}

const FLAGS: [&str; 12] = [
    "--arm",
    "--seed",
    "--valid",
    "--train",
    "--train-sha256",
    "--score",
    "--out",
    "--steps",
    "--recipe-steps",
    "--score-at",
    "--save-start",
    "--align",
];

/// The flags that take no value.
const SWITCHES: [&str; 1] = ["--save-start"];

fn number(name: &str, v: &str) -> Result<usize, String> {
    v.parse().map_err(|_| format!("{name} {v}: not a whole number"))
}

impl Plan {
    /// Reads the flags after `f2 train`. Every flag takes one value; an unknown flag or a repeated one is refused.
    pub fn parse(a: &[String]) -> Result<Plan, String> {
        let mut got: Vec<(&str, &str)> = Vec::new();
        let mut i = 0;
        while i < a.len() {
            let f = a[i].as_str();
            if !FLAGS.contains(&f) {
                return Err(format!("unknown flag {f}"));
            }
            if got.iter().any(|(g, _)| *g == f) {
                return Err(format!("{f} given twice"));
            }
            if SWITCHES.contains(&f) {
                got.push((f, ""));
                i += 1;
                continue;
            }
            let v = a.get(i + 1).filter(|v| !FLAGS.contains(&v.as_str())).ok_or_else(|| format!("{f} takes a value"))?;
            got.push((f, v.as_str()));
            i += 2;
        }
        let get = |f: &str| got.iter().find(|(g, _)| *g == f).map(|(_, v)| v.to_string());
        let arm = match get("--arm").ok_or("--arm is needed")?.as_str() {
            s @ ("a" | "b" | "c" | "d" | "e" | "f") => Arm::parse(s),
            s => return Err(format!("unknown arm {s}: a, b, c, d, e or f")),
        };
        let seed = get("--seed").ok_or("--seed is needed")?.parse().map_err(|_| "--seed: not a whole number")?;
        let length = match (get("--steps"), get("--recipe-steps")) {
            (Some(_), Some(_)) => return Err("--steps and --recipe-steps together are refused".into()),
            (Some(m), None) => Length::Cut(number("--steps", &m)?),
            (None, Some(n)) => {
                let n = number("--recipe-steps", &n)?;
                if n < MIN_RECIPE_STEPS {
                    return Err(format!("--recipe-steps {n}: the least is {MIN_RECIPE_STEPS}"));
                }
                Length::Recipe(n)
            }
            (None, None) => Length::Cut(RECIPE.steps),
        };
        let mut score_at = Vec::new();
        if let Some(v) = get("--score-at") {
            for x in v.split(',') {
                score_at.push(number("--score-at", x)?);
            }
            score_at.sort_unstable();
            score_at.dedup();
            if get("--score").is_none() {
                return Err("--score-at needs --score".into());
            }
            if let Some(&last) = score_at.last().filter(|&&l| l > length.steps()) {
                return Err(format!("--score-at {last}: the run makes {} steps", length.steps()));
            }
        }
        let save_start = get("--save-start").is_some();
        if save_start && get("--out").is_none() {
            return Err("--save-start needs --out".into());
        }
        let align = match get("--align") {
            None => 1,
            Some(v) => match number("--align", &v)? {
                0 => return Err("--align 0: the least is 1".into()),
                n => n,
            },
        };
        Ok(Plan {
            align,
            save_start,
            score_at,
            arm,
            seed,
            length,
            train: match (get("--valid"), get("--train"), get("--train-sha256")) {
                (Some(v), None, None) => TrainText::Valid(PathBuf::from(v)),
                (None, Some(p), Some(h)) => {
                    if h.len() != 64 || !h.bytes().all(|b| b.is_ascii_hexdigit()) {
                        return Err(format!("--train-sha256 {h}: not 64 hexadecimal digits"));
                    }
                    TrainText::Named { path: PathBuf::from(p), sha256: h.to_ascii_lowercase() }
                }
                (None, Some(_), None) => return Err("--train needs --train-sha256".into()),
                (None, None, Some(_)) => return Err("--train-sha256 needs --train".into()),
                (None, None, None) => return Err("--valid or --train is needed".into()),
                _ => return Err("--valid and --train together are refused".into()),
            },
            score: get("--score").map(PathBuf::from),
            out: get("--out").map(PathBuf::from),
        })
    }
}

/// Runs a plan on the training text `text`, scoring on `score` if given; every line it prints goes to `say`.
/// Returns the trained net. The net is the arm's, drawn from the stream (`seed`, "init"); the run is [`run_model`]'s.
pub fn run(plan: &Plan, text: &Text, score: Option<&Text>, say: &mut dyn FnMut(String)) -> Net {
    let (arm, seed) = (plan.arm, plan.seed);
    let tag = arm.tag();
    let m = Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")));
    say(format!("F2 arm {tag} s{seed}: {} numbers, {} steps of {}", m.count(), plan.length.steps(), plan.length.recipe().steps));
    let report = |m: &Net| {
        let mut l = Vec::new();
        if let Some(i) = m.lay.scales {
            l.push(format!("group scales {:?}", m.w[i]));
        }
        if let Some(i) = m.lay.theta {
            l.push(format!("angles {:?}", m.w[i]));
        }
        l
    };
    run_model(plan, tag, m, text, score, &report, say)
}

/// The run of a plan on any model `m` already drawn, under the tag `tag` in the file names: the start saved if asked,
/// `plan.length.steps()` steps of `plan.length.recipe()` with the windows from (`seed`, "windows"), the scores at
/// the named steps on `score`, the lines of `report` after the training, the weights written to
/// `plan.length.file_name`, and the final score on `score`. Returns the trained model.
pub fn run_model<M: Model>(
    plan: &Plan,
    tag: &str,
    mut m: M,
    text: &Text,
    score: Option<&Text>,
    report: &dyn Fn(&M) -> Vec<String>,
    say: &mut dyn FnMut(String),
) -> M {
    let seed = plan.seed;
    let r = plan.length.recipe();
    let steps = plan.length.steps();
    let mut wr = SplitMix64(stream_seed(seed, "windows"));
    if plan.save_start {
        let dir = plan.out.as_ref().expect("--save-start needs --out");
        std::fs::create_dir_all(dir).unwrap();
        let f = dir.join(format!("arm_{tag}.s{seed}.0.bin"));
        train::save(&f, m.params());
        say(format!("start weights: {}", f.display()));
    }
    let mut adam = Adam::new(&mut m);
    let t0 = std::time::Instant::now();
    // the run cut at each step to be scored: train carries the step count, Adam's state and the window stream on;
    // the seconds printed are the training's, the scores' taken out
    let mut done = 0;
    let mut scoring = 0.0f64;
    let (wlen, align) = (m.window_len(), plan.align);
    let (mut drawn, mut moved) = (0usize, 0usize);
    for (j, &cut) in plan.score_at.iter().chain(std::iter::once(&steps)).enumerate() {
        let draw = || {
            let (w, mv) = draw_window(text, &mut wr, wlen, align);
            drawn += 1;
            moved += mv as usize;
            w
        };
        train::train(&mut m, &r, &mut adam, done, cut, draw, |(s, bits, norm, _)| {
            say(format!("arm {tag} s{seed} step {s} {bits:.3} bits/byte |g| {norm:.3} {:.0}s", t0.elapsed().as_secs_f64() - scoring));
        });
        done = cut;
        if j < plan.score_at.len() {
            let text = score.expect("--score-at needs a scoring text");
            let ts = std::time::Instant::now();
            say(format!("score at step {cut}: {:.4} bits a character", train::score(&mut m, text)));
            scoring += ts.elapsed().as_secs_f64();
        }
    }
    let secs = t0.elapsed().as_secs_f64() - scoring;
    if m.on_read_path() || align > 1 {
        say(format!("windows of {wlen} symbols, starts a multiple of {align}: {moved} of {drawn} moved back from the text's end"));
    }
    say(format!("trained {steps} steps in {secs:.1} s: {:.3} s a step", secs / steps as f64));
    for l in report(&m) {
        say(l);
    }
    if let Some(dir) = &plan.out {
        std::fs::create_dir_all(dir).unwrap();
        let f = dir.join(plan.length.file_name(tag, seed));
        train::save(&f, m.params());
        say(format!("weights: {}", f.display()));
    }
    if let Some(text) = score {
        say(format!("F2 arm {tag} s{seed} step {steps}: {:.4} bits a character on ORIGIN-1's scoring text", train::score(&mut m, text)));
    }
    m
}

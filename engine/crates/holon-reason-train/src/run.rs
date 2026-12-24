//! F2's command line (`examples/f2.rs`) as a library, so that its tests run what the command runs.
//!
//! ```text
//! f2 train --arm a|b|c|d|e --seed S --valid TinyStories-valid.txt [--score SCORE_RANGE] [--out DIR]
//!          [--steps M | --recipe-steps N]
//! ```
//!
//! - `--steps M`: the first `M` steps of the 1,500-step recipe (the cosine over 1,500); the weights are written to
//!   `arm_<tag>.s<seed>.<M>.bin`. With neither flag `M` is 1,500.
//! - `--recipe-steps N`: ORIGIN-1's recipe at `N` steps ([`train::recipe_at`]: warm-up 100 steps, the cosine over
//!   `N`), all `N` steps; the weights are written to `arm_<tag>.s<seed>.r<N>.bin`. Refused with `--steps`, and for
//!   `N` under 101.
//!
//! The start is drawn from the stream (`seed`, "init") and the windows from (`seed`, "windows") by `draw_full`, so a
//! seed's arms see the same windows whatever the arm draws at its start.

use crate::beat::{Arm, Net};
use crate::data::Text;
use crate::rng::{stream_seed, SplitMix64};
use crate::train::{self, draw_full, Adam, Model, Recipe, MIN_RECIPE_STEPS, RECIPE};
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

/// A training run as the command line states it.
#[derive(Clone, Debug)]
pub struct Plan {
    pub arm: Arm,
    pub seed: u64,
    pub length: Length,
    /// `--valid`: ORIGIN-1's training text.
    pub valid: PathBuf,
    /// `--score`: ORIGIN-1's scoring text.
    pub score: Option<PathBuf>,
    pub out: Option<PathBuf>,
}

const FLAGS: [&str; 7] = ["--arm", "--seed", "--valid", "--score", "--out", "--steps", "--recipe-steps"];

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
            let v = a.get(i + 1).ok_or_else(|| format!("{f} takes a value"))?;
            if got.iter().any(|(g, _)| *g == f) {
                return Err(format!("{f} given twice"));
            }
            got.push((f, v.as_str()));
            i += 2;
        }
        let get = |f: &str| got.iter().find(|(g, _)| *g == f).map(|(_, v)| v.to_string());
        let arm = match get("--arm").ok_or("--arm is needed")?.as_str() {
            s @ ("a" | "b" | "c" | "d" | "e") => Arm::parse(s),
            s => return Err(format!("unknown arm {s}: a, b, c, d or e")),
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
        Ok(Plan {
            arm,
            seed,
            length,
            valid: PathBuf::from(get("--valid").ok_or("--valid is needed")?),
            score: get("--score").map(PathBuf::from),
            out: get("--out").map(PathBuf::from),
        })
    }
}

/// Runs a plan on the training text `text`, scoring on `score` if given; every line it prints goes to `say`.
/// Returns the trained net.
pub fn run(plan: &Plan, text: &Text, score: Option<&Text>, say: &mut dyn FnMut(String)) -> Net {
    let (arm, seed) = (plan.arm, plan.seed);
    let r = plan.length.recipe();
    let steps = plan.length.steps();
    let tag = arm.tag();
    let mut m = Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")));
    let mut wr = SplitMix64(stream_seed(seed, "windows"));
    say(format!("F2 arm {tag} s{seed}: {} numbers, {steps} steps of {}", m.count(), r.steps));
    let mut adam = Adam::new(&mut m);
    let t0 = std::time::Instant::now();
    train::train(&mut m, &r, &mut adam, 0, steps, || draw_full(text, &mut wr), |(s, bits, norm, _)| {
        say(format!("arm {tag} s{seed} step {s} {bits:.3} bits/byte |g| {norm:.3} {:.0}s", t0.elapsed().as_secs_f64()));
    });
    let secs = t0.elapsed().as_secs_f64();
    say(format!("trained {steps} steps in {secs:.1} s: {:.3} s a step", secs / steps as f64));
    if let Some(i) = m.lay.scales {
        say(format!("group scales {:?}", m.w[i]));
    }
    if let Some(i) = m.lay.theta {
        say(format!("angles {:?}", m.w[i]));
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

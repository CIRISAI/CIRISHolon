//! READ-1: which rule, traced, yields the banked read. Stake `conformance/omega/READ1_STAKE.md` (frozen). The reading of each section where the stake left
//! a choice, every stake item not implemented and how to run each stage: `conformance/omega/READ1_CODE_NOTES.md`. The instrument is
//! `holon_closure::read` (with `held_reads`, `held_charge` and `drift`); this file and its modules are the gates (section 13), the plants (section 14),
//! the parts and the lines (sections 7 to 11).
//!
//! Usage:  read1 gates  [NAME]   [--lattice N] [--ruling1]   every gate (or one)
//!         read1 plants [N|all]  [--lattice N] [--ruling1]   each plant its own run of the gates that must convict it: CONVICTED or NOT CAUGHT
//!         read1 parta | cal | c1 | c2 | c3 | c4 | c5 | third  [--lattice N] [--ruling1] [--no-gates]   one stage of the cheap run
//!         read1 cheap  [--lattice N] [--ruling1] [--no-gates]   gates, Part A, CAL-1, C1 to C5, the third (no ladder)
//!         read1 full   [--lattice N] [--ruling1] [--no-gates]   the C1P windows, the dose line, the lines DEC-RULE, DEC-DOSE, DIL
//! `--lattice` is the held-set lattice: 32 is the staked one; 8 and 16 are development and smoke runs, whose numbers are not reads (the counts of the
//! stake, 84, 42 + 42, 28, are then the counts of that lattice and the run says so). `--ruling1` applies the derived replacements of RULING1
//! (`conformance/omega/READ1_CODE_NOTES.md`): off by default, the stake's own bars and formulas. Threads: env HELD_THREADS (default 4). Deterministic:
//! no clock in the output except the final seconds line; results are identical for any thread count.
use holon_closure::drift::{self, Orb, Pat};
use holon_closure::read::*;
use std::path::PathBuf;
use std::time::Instant;

#[path = "read1/gates.rs"]
mod gates;
#[path = "read1/plants.rs"]
mod plants;
#[path = "read1/stages.rs"]
mod stages;

pub struct Ctx {
    pub l: usize,
    pub th: usize,
    /// the non-edge partners (84 at the staked lattice)
    pub parts: Vec<Partner>,
    /// all patterns (108) with their edge flags
    pub all: Vec<(Partner, [bool; 3])>,
    pub pats: Vec<Pat>,
    pub orbs: Vec<Orb>,
    pub ruling1: bool,
    pub root: PathBuf,
}

impl Ctx {
    pub fn staked(&self) -> bool {
        self.l == 32
    }
}

/// One gate's result. `reads` is the number of quantities actually read; a gate with zero reads FAILS.
pub struct Out {
    pub name: &'static str,
    pub ok: bool,
    pub reads: usize,
    pub detail: String,
    pub bar: &'static str,
}

/// A gate under construction.
pub struct G {
    name: &'static str,
    bar: &'static str,
    ok: bool,
    reads: usize,
    notes: Vec<String>,
}

impl G {
    pub fn new(name: &'static str, bar: &'static str) -> G {
        G { name, bar, ok: true, reads: 0, notes: Vec::new() }
    }
    /// Count `n` reads.
    pub fn read(&mut self, n: usize) {
        self.reads += n;
    }
    /// Require `cond`.
    pub fn chk(&mut self, cond: bool) {
        self.ok &= cond;
    }
    /// Require `x <= bar` (a non-finite `x` fails).
    pub fn le(&mut self, x: f64, bar: f64) -> f64 {
        self.ok &= x.is_finite() && x <= bar;
        x
    }
    pub fn note(&mut self, s: String) {
        self.notes.push(s);
    }
    pub fn done(self) -> Out {
        let ok = self.ok && self.reads > 0;
        let mut d = self.notes.join("; ");
        if self.reads == 0 {
            d = format!("ZERO READS {}", d);
        }
        Out { name: self.name, ok, reads: self.reads, detail: d, bar: self.bar }
    }
}

pub fn print_gate(o: &Out) {
    println!("GATE {} {} {} (bar {}; reads {})", o.name, if o.ok { "PASS" } else { "FAIL" }, o.detail, o.bar, o.reads);
}

pub fn threads() -> usize {
    std::env::var("HELD_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(4)
}

fn build_ctx(l: usize, ruling1: bool) -> Ctx {
    let th = threads();
    let (pats, orbs) = drift::build(l, th);
    let parts = partners(l, th, Plant::NONE);
    let all = all_patterns(l, th);
    let mut root = std::env::current_dir().unwrap();
    // the repository root: the directory holding `tools/read1_inventory.mjs`
    for _ in 0..6 {
        if root.join("tools/read1_inventory.mjs").exists() {
            break;
        }
        if !root.pop() {
            break;
        }
    }
    Ctx { l, th, parts, all, pats, orbs, ruling1, root }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut l = 32usize;
    let mut ruling1 = false;
    let mut no_gates = false;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--lattice" => {
                l = args[i + 1].parse().expect("--lattice N");
                i += 1;
            }
            "--ruling1" => ruling1 = true,
            "--no-gates" => no_gates = true,
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    if !(l == 8 || l == 16 || l == 32) {
        eprintln!("--lattice must be 8, 16 or 32");
        std::process::exit(2);
    }
    let cmd = pos.first().cloned().unwrap_or_default();
    if !matches!(cmd.as_str(), "gates" | "plants" | "parta" | "cal" | "c1" | "c2" | "c3" | "c4" | "c5" | "third" | "cheap" | "full") {
        eprintln!("usage: read1 gates|plants|parta|cal|c1|c2|c3|c4|c5|third|cheap|full [--lattice N] [--ruling1] [--no-gates]");
        std::process::exit(2);
    }
    let ctx = build_ctx(l, ruling1);
    println!("READ1 {} lattice {}{} partners {} patterns {} threads {}{}", cmd, l, if ctx.staked() { " (staked)" } else { " (NOT the staked 32: nothing printed here is a read)" }, ctx.parts.len(), ctx.all.len(), ctx.th, if ruling1 { " RULING1 replacements ON" } else { "" });
    let mut code = 0;
    match cmd.as_str() {
        "gates" => code = gates::run(&ctx, pos.get(1).map(|s| s.as_str())),
        "plants" => code = plants::run(&ctx, pos.get(1).map(|s| s.as_str()).unwrap_or("all")),
        _ => {
            if !no_gates {
                if gates::run(&ctx, None) != 0 {
                    println!("BRANCH B0: a gate is red; nothing is read");
                    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
                    std::process::exit(1);
                }
            } else {
                println!("(gates skipped: --no-gates; a staked run does not use this flag)");
            }
            code = stages::run(&ctx, &cmd);
        }
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
    std::process::exit(code);
}

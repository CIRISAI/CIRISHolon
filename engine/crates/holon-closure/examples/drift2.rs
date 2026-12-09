//! DRIFT-2: the instrument of `conformance/omega/DRIFT2_STAKE.md` (frozen). Readings and what is not implemented:
//! `conformance/omega/DRIFT2_CODE_NOTES.md`. The library is `holon_closure::drift2` (with `drift`, `held_reads` unchanged).
//!
//! Usage:  drift2 gates [--set modes|line|slab|ramp|all] [--only G-NAME] [dev options]
//!         drift2 table                        the mode-level tables B1 to B10 (reads, lines X Z-G CUT WH SUP)
//!         drift2 fronts [--only NAME]         line FRONT: delta fronts of every candidate (and the slab arms)
//!         drift2 sup                          line SUP: the zone sup of |v_a|
//!         drift2 slab                         slab fronts, flux table (B11), slab wall runs (lines S-FRONT, SM, WR)
//!         drift2 wall                         lines W, R, RT, M, E: the packets on the walls of N and G (gate set line)
//!         drift2 search                       line WALL: the wall-family search (reduced ring)
//!         drift2 ramp                         lines COLLAPSE SHAPE SPEED HAND BENCH (sections 13 to 17)
//!         drift2 bench                        the bench table (section 17)
//!         drift2 echo | frozen | entry        amendment 1: the echo (E2, PE1, PE3), the frozen region (E3, PE4), the entry (PE2)
//!         drift2 sym                          amendment 1 section 10: the symmetry table (SYM-CHECK, SYM-A, SYM-C, SYM-RV, T-CHECK)
//!         drift2 plants [n|name|all]          each plant its own run of the check that must convict it
//! Development options (never for a staked run; each prints that the run is off the staked points): `--ring CELLS` (ring cells, default
//! 2048), `--grid G` (transverse half-cell grid, default 64), `--frames N` (default 63), `--lattice L` (32), `--lam X`, `--seeds S`,
//! `--evals E`. Threads: env HELD_THREADS (default 4); the results do not depend on it. Deterministic: no clock in the output except the
//! final seconds line.
use holon_closure::drift::*;
use holon_closure::drift2;
#[allow(unused_imports)]
use holon_closure::held_reads::*;
use std::time::Instant;

#[path = "drift2/gl.rs"]
mod gl;
#[path = "drift2/gm.rs"]
mod gm;
#[path = "drift2/gr.rs"]
mod gr;
#[path = "drift2/gs.rs"]
mod gs;
#[path = "drift2/reads.rs"]
mod reads;
#[path = "drift2/ga.rs"]
mod ga;
#[path = "drift2/rm.rs"]
mod rm;
#[path = "drift2/rr.rs"]
mod rr;
#[path = "drift2/rl.rs"]
mod rl;
#[path = "drift2/ra.rs"]
mod ra;
#[path = "drift2/rs.rs"]
mod rs;

pub const LADDER: [f64; 3] = [0.0125, 0.025, 0.05];

/// Sizes of the runs. The staked values are the defaults.
#[derive(Clone, Debug)]
pub struct Sz {
    pub ring: usize,
    pub grid: usize,
    pub frames: usize,
    pub lattice: usize,
    pub seeds: usize,
    pub evals: usize,
    pub dev: bool,
}

impl Sz {
    pub fn staked() -> Sz {
        Sz { ring: 2048, grid: 64, frames: 63, lattice: 32, seeds: 64, evals: 2000, dev: false }
    }
}

pub struct Ctx {
    pub pats: Vec<Pat>,
    pub th: usize,
    pub sz: Sz,
    pub lam: Option<f64>,
}

pub struct Out {
    pub name: &'static str,
    pub ok: bool,
    pub detail: String,
    pub bar: String,
}

/// A gate with nothing to read fails: `read` counts the items compared.
pub fn mk(name: &'static str, read: usize, bad: usize, detail: String, bar: &str) -> Out {
    Out { name, ok: read > 0 && bad == 0, detail: format!("read {} bad {}: {}", read, bad, detail), bar: bar.to_string() }
}

pub fn print_gate(o: &Out) {
    println!("GATE {} {} {} (bar {})", o.name, if o.ok { "PASS" } else { "FAIL" }, o.detail, o.bar);
}

/// One entry of the gate registry: name, set, runner.
pub struct G {
    pub name: &'static str,
    pub set: &'static str,
    pub run: fn(&Ctx) -> Out,
}

pub fn registry() -> Vec<G> {
    let mut v = Vec::new();
    v.extend(gm::gates());
    v.extend(gl::gates());
    v.extend(gs::gates());
    v.extend(gr::gates());
    v.extend(ga::gates());
    v
}

/// The three packet patterns of the stake (DRIFT-1's selection): the first in `m32` order of each of the period-3, period-6 and three-place
/// classes among the patterns with no component at `+-pi`. `(class, index into ctx.pats)`.
pub fn packet_patterns(c: &Ctx) -> Vec<(&'static str, usize)> {
    let mut out = Vec::new();
    let classes: [(&str, Box<dyn Fn(&Pat) -> bool>); 3] = [("period3", Box::new(|p: &Pat| p.period == 3)), ("period6", Box::new(|p: &Pat| p.period == 6)), ("three-place", Box::new(|p: &Pat| p.places.len() == 3))];
    for (name, f) in classes.iter() {
        if let Some(i) = c.pats.iter().position(|p| !p.edge.iter().any(|&e| e) && f(p)) {
            out.push((*name, i));
        }
    }
    out
}

/// The plant table: number, name, what it does, the gates that convict it (any one failing convicts).
pub struct P {
    pub n: u16,
    pub name: &'static str,
    pub gates: &'static [&'static str],
}

pub fn plant_table() -> Vec<P> {
    let t: &[(u16, &str, &[&str])] = &[
        (1, "flat-sign-dropped", &["G-GP"]),
        (2, "gamma-2R", &["G-GP"]),
        (3, "extra-on-axis-a+1", &["G-REP"]),
        (4, "extra-only-z2", &["G-REP"]),
        (5, "taps-in-half-cells", &["G-CONE"]),
        (6, "kernel-same-sign", &["G-RK"]),
        (7, "taylor-2-terms", &["G-UNI"]),
        (8, "no-hermitian-projection", &["G-DENSE"]),
        (9, "transverse-kb", &["G-RED"]),
        (10, "grid-32", &["G-RED"]),
        (11, "mask-off-by-one", &["G-K-LINE"]),
        (12, "naive-shift-flux", &["G-FLUX"]),
        (13, "packet-from-u-minus", &["G-PKT0-LINE"]),
        (14, "box-256", &["G-WRAP-LINE"]),
        (15, "d2-hops-doubled-angle-not", &["G-DBL"]),
        (16, "o2-position-hop", &["G-CONE"]),
        (17, "o1-about-b", &["G-O1"]),
        (18, "cut-drops-substep", &["G-CUT"]),
        (19, "edge-same-lift", &["G-EDGE"]),
        (20, "eps-front-amplitude", &["G-EPS"]),
        (21, "rho-abs-not-square", &["G-RAMP1"]),
        (22, "continuum-law-per-beat", &["G-RAMP1"]),
        (23, "lin-tau-10-90", &["G-SHAPE"]),
        (24, "textbook-E-B-continuous", &["G-TEXT"]),
        (25, "reflected-band-u-plus", &["G-HAND"]),
        (26, "r0-with-v-not-va", &["G-WEYL"]),
        (27, "ramp-one-beat-late", &["G-RAMP1"]),
        (75, "band-shift-textbook", &["G-SHIFT"]),
        (28, "textbook-index-inverted", &["G-SHIFT"]), // amendment 2: moved from G-TEXT by ruling
        (29, "s2-not-bijection", &["G-SLAB-BIJ", "G-SLAB-UNI"]),
        (30, "flux-miscounted", &["G-SLAB-FLUX"]),
        (31, "slab-tick-outside", &["G-SLAB-OUT", "G-SLAB-IN"]),
        (32, "front-off-by-one", &["G-FRONT-READ"]),
        (33, "wall-move-no-flip", &["G-SLAB-BIJ"]),
        (34, "s2t-absorbing", &["G-SLAB-UNI"]),
        (35, "s2t-reflect-no-mirror", &["G-SLAB-BIJ", "G-SLAB-IN"]),
        (36, "wall-family-not-unitary", &["G-WALLFAM", "G-SLAB-UNI"]),
        (37, "reflected-window-includes-tail", &["G-WR-WINDOW"]),
        (38, "comb-partner-ignored", &["G-COMB"]),
        (39, "k-from-infinite-row-taps", &["G-RK"]),
        (40, "fold-sign-of-E", &["G-AX"]),
        (41, "edge-threshold-0.5", &["G-EDGE"]),
        (42, "wh-a-after-z1", &["G-WH"]),
        (43, "wh-b-against-sense", &["G-WH"]),
    ];
    let mut v: Vec<P> = t.iter().map(|&(n, name, gates)| P { n, name, gates }).collect();
    v.extend(ga::plants());
    v
}

fn run_plants(ctx: &Ctx, which: &str) -> Vec<String> {
    let reg = registry();
    let mut not = Vec::new();
    for p in plant_table() {
        if !(which == "all" || which == p.n.to_string() || which == p.name) {
            continue;
        }
        drift2::set_plant(p.n);
        let mut convicted_by = Vec::new();
        for gname in p.gates {
            let g = reg.iter().find(|g| g.name == *gname).unwrap_or_else(|| panic!("no gate {}", gname));
            let o = (g.run)(ctx);
            if !o.ok {
                convicted_by.push(format!("{} ({})", o.name, o.detail));
            }
        }
        drift2::set_plant(0);
        if convicted_by.is_empty() {
            println!("PLANT {} {} NOT CAUGHT by {}", p.n, p.name, p.gates.join(", "));
            not.push(format!("{} {}", p.n, p.name));
        } else {
            println!("PLANT {} {} CONVICTED by {}", p.n, p.name, convicted_by.join("; "));
        }
    }
    not
}

fn run_gates(ctx: &Ctx, set: &str, only: Option<&str>) -> Vec<&'static str> {
    let mut red = Vec::new();
    let mut n = 0;
    for g in registry() {
        if let Some(o) = only {
            if g.name != o {
                continue;
            }
        } else if !(set == "all" || g.set == set) {
            continue;
        }
        let o = (g.run)(ctx);
        print_gate(&o);
        n += 1;
        if !o.ok {
            red.push(g.name);
        }
    }
    if n == 0 {
        println!("GATE (none) FAIL read 0 (a gate set with nothing to read is red) (bar read > 0)");
        red.push("(none)");
    }
    if red.is_empty() {
        println!("GATES set {} green: {} gates", set, n);
    } else {
        println!("GATES set {} RED: {} (branch B0, nothing is read)", set, red.join(" "));
    }
    red
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().skip(1).collect();
    let th = drift2::threads();
    let mut sz = Sz::staked();
    let mut set = "all".to_string();
    let mut only: Option<String> = None;
    let mut lam: Option<f64> = None;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        let val = |i: &mut usize| -> String {
            *i += 1;
            args.get(*i).cloned().unwrap_or_else(|| {
                eprintln!("missing value for {}", args[*i - 1]);
                std::process::exit(2)
            })
        };
        match args[i].as_str() {
            "--set" => set = val(&mut i),
            "--only" => only = Some(val(&mut i)),
            "--ring" => sz.ring = val(&mut i).parse().expect("--ring CELLS"),
            "--grid" => sz.grid = val(&mut i).parse().expect("--grid G"),
            "--frames" => sz.frames = val(&mut i).parse().expect("--frames N"),
            "--lattice" => sz.lattice = val(&mut i).parse().expect("--lattice L"),
            "--seeds" => sz.seeds = val(&mut i).parse().expect("--seeds S"),
            "--evals" => sz.evals = val(&mut i).parse().expect("--evals E"),
            "--lam" => lam = Some(val(&mut i).parse().expect("--lam X")),
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    let st = Sz::staked();
    sz.dev = sz.ring != st.ring || sz.grid != st.grid || sz.frames != st.frames || sz.lattice != st.lattice || lam.is_some();
    let cmd = pos.get(0).map(|s| s.as_str()).unwrap_or("");
    let (pats, _) = build(sz.lattice, th);
    let ctx = Ctx { pats, th, sz: sz.clone(), lam };
    println!("DRIFT-2 {} threads {} ring {} cells grid {} frames {} lattice {} seeds {} evals {}{}", cmd, th, sz.ring, sz.grid, sz.frames, sz.lattice, sz.seeds, sz.evals, if sz.dev { "  OFF THE STAKED POINTS (development size)" } else { "" });
    match cmd {
        "timefront" => {
            // development only: the time of one candidate's front run at the given sizes (no read, no table)
            gl::time_front(&ctx, pos.get(1).map(|s| s.as_str()).unwrap_or("N"));
        }
        "gates" => {
            run_gates(&ctx, &set, only.as_deref());
        }
        "plants" => {
            let which = pos.get(1).map(|s| s.as_str()).unwrap_or("all");
            let nc = run_plants(&ctx, which);
            if nc.is_empty() {
                println!("BRANCH plants: every plant convicted by its named check");
            } else {
                println!("BRANCH plants: B0, instrument fault, not convicted: {}", nc.join(", "));
            }
        }
        "table" | "fronts" | "sup" | "slab" | "wall" | "search" | "ramp" | "bench" | "echo" | "frozen" | "entry" | "sym" => {
            let (s, no_gates) = match cmd {
                "table" | "sup" => ("modes", false),
                "fronts" | "wall" => ("line", false),
                "slab" | "search" => ("slab", false),
                "echo" | "frozen" | "entry" => ("amend", false),
                "sym" => ("sym", false),
                _ => ("ramp", false),
            };
            let _ = no_gates;
            let red = run_gates(&ctx, s, None);
            if !red.is_empty() {
                if std::env::var("DRIFT2_DIAG").ok().as_deref() == Some("1") {
                    println!("DIAGNOSTIC: gate set {} is RED ({}); everything below is NOT A READ (branch B0), printed only so a ruling has numbers", s, red.join(" "));
                } else {
                    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
                    return;
                }
            }
            match cmd {
                "table" => reads::table(&ctx),
                "fronts" => reads::fronts(&ctx, only.as_deref()),
                "sup" => reads::sup(&ctx),
                "slab" => reads::slab(&ctx),
                "wall" => reads::wall(&ctx),
                "search" => reads::search(&ctx),
                "ramp" => reads::ramp(&ctx),
                "echo" => reads::echo(&ctx),
                "frozen" => reads::frozen(&ctx),
                "entry" => reads::entry(&ctx),
                "sym" => reads::sym(&ctx),
                _ => reads::bench(&ctx),
            }
        }
        _ => {
            eprintln!("usage: drift2 gates|table|fronts|sup|slab|wall|search|ramp|bench|echo|frozen|entry|sym|plants [n|name|all] [--set S] [--only G] [--ring C] [--grid G] [--frames N] [--lattice L] [--lam X] [--seeds S] [--evals E]");
            std::process::exit(2);
        }
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
    if let Ok(s) = std::fs::read_to_string("/proc/self/status") {
        if let Some(l) = s.lines().find(|l| l.starts_with("VmHWM")) {
            println!("PEAK resident memory of this run: {}", l.trim_start_matches("VmHWM:").trim());
        }
    }
}

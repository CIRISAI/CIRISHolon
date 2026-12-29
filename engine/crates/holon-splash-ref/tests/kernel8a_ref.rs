//! The referee's own checks of S8a's pins (`engine/kernel/briefs/SPLASH.md`), read before the kernel's gate.
//!
//! (a) `pins8a.json` is what this referee computes from `scripts8a.txt`, to the byte; (b) after every step of every
//! script no heat is owed, every parcel is in the books, and no number that the step leaves is NaN or without end;
//! (c) the scripts reach every bound of the kernel's memory and every line of the books. Each of the three finds a
//! fault that is planted in it. The scripts are played once for all three.
//!
//! ```text
//! cargo test --release -p holon-splash-ref --test kernel8a_ref -- --nocapture --test-threads=1
//! ```

#[path = "../examples/pin8a.rs"]
mod pin8a;

use holon_splash_ref::{Splash, BMAX, HMAX, ICE0, JMAX, NCMAX, NMOV, NPMAX, QMAX, STEPS, WMAX};
use pin8a::{arrays, pins_json, play, record, scripts, text, Run, KERNEL};
use std::sync::OnceLock;

/// The arrays that hold no f32.
const WHOLE: &str = " books rl rr al ar ul ur hl hr rows blocks ji ph pk pl wn ty lc ln nm hq ex hs cn up un ";
/// The bounds of the kernel's memory, by name.
const BOUNDS: [(&str, i64); 8] = [
    ("parcels", NPMAX as i64),
    ("covered faces", JMAX as i64),
    ("meetings", HMAX as i64),
    ("meetings of pieces of ice", QMAX as i64),
    ("blows", BMAX as i64),
    ("solids of the world", WMAX as i64),
    ("things", ICE0 as i64 - 1),
    ("pieces of ice", (NMOV - ICE0) as i64),
];
/// What a script can do beside, by name: steam, and the lines of the books.
const LINES: [&str; 9] = [
    "steam", "heat that left", "heat to the air", "heat of the tools", "heat given", "parcels lost",
    "parcels to the sky", "parcels drained", "cracks",
];

/// What a step leaves wrong in a world, if anything.
fn wrong(s: &Splash) -> Option<String> {
    let b = &s.books;
    let (owed, away) = (s.owed(), s.n as i64 - (b.n_put - b.n_lost - b.n_sky - b.n_drain));
    if owed != 0 || away != 0 {
        return Some(format!("{owed} of heat and {away} parcels are not in the books"));
    }
    for (name, bytes) in arrays(s) {
        if WHOLE.contains(&format!(" {name} ")) {
            continue;
        }
        let finite = |k: usize| f32::from_le_bytes(bytes[4 * k..4 * k + 4].try_into().unwrap()).is_finite();
        // a mover and a tool have whole numbers that are not small: only their words of f32 are read
        let bad = match name {
            "mv" => (0..bytes.len() / 4).find(|k| !matches!(k % 96, 52..=61 | 72..=75) && !finite(*k)),
            "tools" => (0..bytes.len() / 4).find(|k| k % 8 < 5 && !finite(*k)),
            _ if bytes.chunks_exact(4).all(|v| f32::from_le_bytes(v.try_into().unwrap()).is_finite()) => None,
            _ => (0..bytes.len() / 4).find(|k| !finite(*k)),
        };
        if let Some(k) = bad {
            return Some(format!("word {k} of {name} is no number"));
        }
    }
    None
}

/// The bounds and the lines of the books that a world is at.
fn at(s: &Splash) -> ([i64; 8], [i64; 9]) {
    let on = |from: usize, to: usize| s.mv[from..to].iter().filter(|m| m.on != 0).count();
    let (hits, pairs, blows) = (s.hits.len(), s.pairs.len(), s.blows.len());
    let bounds = [s.n, s.jv.len(), hits, pairs, blows, s.world.len(), on(1, ICE0), on(ICE0, NMOV)];
    let b = &s.books;
    let lines = [s.nsteam as i64, b.out, b.air, b.tool, b.given, b.n_lost, b.n_sky, b.n_drain, b.n_crack];
    (bounds.map(|k| k as i64), lines)
}

struct Played {
    runs: Vec<Run>,
    wrong: Vec<String>,
    /// Each script's most at each bound, the lines that it used, and its largest grid.
    reach: Vec<([i64; 8], [bool; 9], usize)>,
}

fn played() -> &'static Played {
    static P: OnceLock<Played> = OnceLock::new();
    P.get_or_init(|| {
        let mut p = Played { runs: vec![], wrong: vec![], reach: vec![] };
        for (name, lines) in scripts(&text()) {
            let (mut most, mut used, mut grid, mut told) = ([0i64; 8], [false; 9], 0, None);
            let run = play(&name, &lines, |s, call| {
                let (bounds, books) = at(s);
                (0..8).for_each(|k| most[k] = most[k].max(bounds[k]));
                (0..9).for_each(|k| used[k] |= books[k] != 0);
                grid = grid.max(s.nc);
                if told.is_none() && call == STEPS - 1 {
                    told = wrong(s).map(|w| format!("{name}, step {}: {w}", s.frame));
                }
            });
            p.runs.push(run);
            p.wrong.extend(told);
            p.reach.push((most, used, grid));
        }
        p
    })
}

/// What the scripts whose names `take` accepts do not reach.
fn unreached(p: &Played, take: impl Fn(&str) -> bool) -> Vec<String> {
    let (mut most, mut used, mut grid) = ([0i64; 8], [false; 9], 0);
    for (run, r) in p.runs.iter().zip(&p.reach).filter(|(run, _)| take(&run.name)) {
        assert!(!run.records.is_empty(), "{} takes no record", run.name);
        (0..8).for_each(|k| most[k] = most[k].max(r.0[k]));
        (0..9).for_each(|k| used[k] |= r.1[k]);
        grid = grid.max(r.2);
    }
    let mut left = vec![];
    for (k, (name, bound)) in BOUNDS.iter().enumerate() {
        assert!(most[k] <= *bound, "{} {name}, and there is room for {bound}", most[k]);
        if most[k] < *bound {
            left.push(format!("{bound} {name}"));
        }
    }
    left.extend((0..9).filter(|k| !used[*k]).map(|k| LINES[k].to_string()));
    if grid < NCMAX {
        left.push(format!("a grid of {NCMAX} cells"));
    }
    left
}

#[test]
fn a_the_pins() {
    let (p, text) = (played(), text());
    let file = std::fs::read_to_string(format!("{KERNEL}/pins8a.json")).expect("pins8a.json is there");
    assert!(pins_json(&text, &p.runs) == file, "pins8a.json is not what this referee computes");
    println!("S8a (a): pins8a.json, {} bytes, {} scripts, is this referee's", file.len(), p.runs.len());
    // teeth: a script with one number moved in its last digit parts from its pin, in its records and in its calls
    let still = &p.runs[0];
    let moved = still.text.replacen("0.300000012", "0.300000042", 1);
    assert!(moved != still.text, "the first script has no such number");
    let (other, same) = (play(&still.name, &moved, |_, _| {}), play(&still.name, &still.text, |_, _| {}));
    assert!(other.records[0] != still.records[0], "a moved number is not found in the records");
    assert!(other.called[0] != still.called[0], "a moved number is not found in the calls");
    assert!(same.records == still.records && same.called == still.called, "the same script gives other pins");
    println!("S8a (a): one number of {} moved in its last digit parts from the pin", still.name);
}

#[test]
fn b_every_step() {
    let p = played();
    assert!(p.wrong.is_empty(), "{}", p.wrong.join("; "));
    let steps: usize = p.runs.iter().map(|r| r.steps).sum();
    println!("S8a (b): after {steps} steps no heat is owed, every parcel is in the books and every number is one");
    // teeth: each fault is found where nothing else is wrong
    let world = || {
        let mut s = Splash::new(16, 12, 12, 63, 8).expect("a small world");
        s.lay();
        for k in 0..40 {
            s.put(1, 0, [4.0 + 0.2 * k as f32, 6., 5.], [0.; 3], 300.);
        }
        s
    };
    let mut good = world();
    let clean = record(&good);
    assert!(wrong(&good).is_none() && record(&world()) == clean, "a fresh world is wrong");
    good.step(1. / 60.);
    assert!(wrong(&good).is_none(), "a good world is wrong after a step");
    let faults: [(&str, fn(&mut Splash)); 6] = [
        ("heat in the last cell", |s| *s.hq.last_mut().unwrap() += 1),
        ("heat in the last parcel", |s| *s.ph.last_mut().unwrap() += 1),
        ("a parcel that nobody put in", |s| s.books.n_put -= 1),
        ("a last place that is no number", |s| s.px.last_mut().unwrap()[2] = f32::NAN),
        ("a last pressure without end", |s| *s.p.last_mut().unwrap() = f32::INFINITY),
        ("a last mover that turns by no number", |s| s.mv.last_mut().unwrap().h[0] = f32::NAN),
    ];
    for (what, fault) in faults {
        let mut s = world();
        fault(&mut s);
        assert!(wrong(&s).is_some(), "{what} is not found");
    }
    println!("S8a (b): planted in a small world, each of {} faults is found", faults.len());
}

#[test]
fn c_the_reach() {
    let p = played();
    let left = unreached(p, |_| true);
    assert!(left.is_empty(), "no script reaches {}", left.join(", "));
    println!("S8a (c): the scripts reach {} bounds, the largest grid and {} lines", BOUNDS.len(), LINES.len());
    // teeth: without the script that is there for it a bound is not reached
    for (out, due) in [("pile", "512 meetings"), ("full", "98304 parcels")] {
        let left = unreached(p, |name| !name.starts_with(out));
        assert!(left.iter().any(|l| l == due), "without {out} the others still reach {due}");
        println!("S8a (c): without {out} no script reaches {}", left.join(", "));
    }
}

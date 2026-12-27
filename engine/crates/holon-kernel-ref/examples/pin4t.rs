//! Writes `engine/kernel/pins4t.json`, the scripts of `kernel/briefs/THIRD.md` (B8) for the module that solves three
//! molecules together, run on the referee.
//!
//! `pins4t.json` is an object. A script's name gives its records, one after every call. `"calls"` gives an object of
//! the same names, each the list of its calls: `[export, argument, ...]`, a whole number as it is, an f64 as `0x` and
//! the 16 hex digits of its bits. A script starts on a fresh module, and each of its scenes at `t_init`. A record:
//!
//! ```text
//! [return, atoms, electrons, orbitals, sweeps, turns, refusals, why,                    eight whole numbers
//!  the mean field's energies of A, B, C, AB, AC, BC, ABC,                               nineteen f64 by their bits
//!  the energies of the same seven, the third, alpha x, alpha y, alpha z, resid,
//!  stage 0, stage 1, ... stage 12]                                                      13 digests, 16 hex digits
//! ```
//!
//! `return` is 0 after `t_init`, which returns nothing. `triple4.rs` lays out the bytes of each stage.
//!
//! `--solve in.json out.json` solves a list of triples of waters, each an object whose `"W"` holds nine places in
//! bohr, three a water, its oxygen first. It writes a list of `[E_A, E_B, E_C, E_AB, E_AC, E_BC, E_ABC, third]`,
//! hartree. A third argument `k/n` takes triple `k`, `k + n` and so on alone, and writes `null` for the others.
//!
//! `--cost` times the scripts' three waters by the thread's own clock and writes nothing.

use holon_kernel_ref::triple4::{pins_json, run, scenes, scripts, At, Call, Triple4};

/// The processor's time this thread has had, in seconds: other work on the machine does not count in it.
fn worked() -> f64 {
    let text = std::fs::read_to_string("/proc/thread-self/schedstat").expect("the thread's own clock");
    text.split(' ').next().and_then(|w| w.parse::<f64>().ok()).expect("a count of nanoseconds") * 1e-9
}

/// A solver with these nuclei set.
fn set(list: &[At]) -> Triple4 {
    let mut t = Triple4::new();
    for &(s, z, a, r) in list {
        assert!(t.atom(s, z, a, r[0], r[1], r[2]) >= 0);
    }
    t
}

fn cost() {
    for (name, list) in scenes().into_iter().find(|s| s.0 == "waters").expect("a script").1 {
        let mut t = set(&list);
        let mut s: Vec<f64> = (0..9)
            .map(|_| {
                let start = worked();
                assert_eq!(t.solve(), 1);
                worked() - start
            })
            .collect();
        s.sort_by(|a, b| a.partial_cmp(b).expect("a time"));
        let (sweeps, turns) = (t.head.sweeps, t.head.turns);
        println!("{name:5} least {:.4} s, median {:.4} s, {sweeps} sweeps, {turns} turns", s[0], s[4]);
    }
}

/// The 27 numbers of every `"W"` of a list of triples.
fn triples(text: &str) -> Vec<Vec<f64>> {
    let mut out = Vec::new();
    for part in text.split("\"W\"").skip(1) {
        let mut v = Vec::new();
        for w in part.split([',', '[', ']', ':', ' ', '\n', '}']).filter(|w| !w.is_empty()) {
            v.push(w.parse().expect("a number"));
            if v.len() == 27 {
                break;
            }
        }
        out.push(v);
    }
    out
}

fn solve(from: &str, to: &str, share: Option<&str>) {
    let all = triples(&std::fs::read_to_string(from).expect("read the triples"));
    let (k, n) = match share {
        Some(s) => {
            let (k, n) = s.split_once('/').expect("k/n");
            (k.parse::<usize>().expect("k"), n.parse::<usize>().expect("n"))
        }
        None => (0, 1),
    };
    let mut lines = Vec::new();
    for (i, w) in all.iter().enumerate() {
        if (i % n) != k {
            lines.push("null".to_string());
            continue;
        }
        let list: Vec<At> = (0..9)
            .map(|p| {
                let (z, a) = if (p % 3) == 0 { (8, 16) } else { (1, 1) };
                ((p / 3) as i32, z, a, [w[3 * p], w[(3 * p) + 1], w[(3 * p) + 2]])
            })
            .collect();
        let mut t = set(&list);
        if t.solve() == 0 {
            println!("triple {i} is refused, {}", t.head.why);
            lines.push("null".to_string());
            continue;
        }
        let mut e = t.head.energy.to_vec();
        e.push(t.head.third);
        lines.push(format!("{e:?}"));
    }
    std::fs::write(to, format!("[\n{}\n]\n", lines.join(",\n"))).expect("write the energies");
    println!("wrote {to}, {} triples", lines.iter().filter(|l| *l != "null").count());
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.first().is_some_and(|a| a == "--cost") {
        return cost();
    }
    if args.first().is_some_and(|a| a == "--solve") {
        return solve(&args[1], &args[2], args.get(3).map(|s| s.as_str()));
    }
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4t.json");
    let pins = pins_json();
    std::fs::write(path, &pins).expect("write pins4t.json");
    println!("wrote {path}, {} bytes", pins.len());
    for (name, calls) in scripts() {
        let mut t = Triple4::new();
        let (mut said, mut codes) = (Vec::new(), Vec::new());
        for &c in &calls {
            let before = t.head.refusals;
            let stood = run(&mut t, c) == 1;
            let h = &t.head;
            if h.refusals > before {
                codes.push(h.why);
            } else if stood && matches!(c, Call::Solve) {
                let (third, left) = (h.third, h.resid);
                let work = format!("{} sweeps, {} turns", h.sweeps, h.turns);
                said.push(format!("third {third:.9} hartree, {work}, left {left:.1e}"));
            } else if stood && matches!(c, Call::Bend) {
                said.push(format!("bending {:.4?} bohr3, {} sweeps, {} turns", h.alpha, h.sweeps, h.turns));
            }
        }
        println!("{name}: {} calls, refused {codes:?}", calls.len());
        for s in said {
            println!("  {s}");
        }
    }
}

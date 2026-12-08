//! WORLDS-CENSUS-1 driver. Subcommands: `count`, `gates`, `stage0`, `stage1 <level>`, `families`, `plants`.
//! Stake: conformance/unify/WORLDS_CENSUS1_STAKE.md (frozen). Notes: conformance/unify/WORLDS_CENSUS1_CODE_NOTES.md.

#[path = "../lorentz3c_formula.rs"]
#[allow(dead_code, unused_imports, unused_variables)]
mod formula;
mod families;
mod faults;
mod gates;
mod plants;
mod stage0;
mod stage1;
mod util;

use holon_unify::lorentz3::*;

/// `count`: the census table of the stake (G-COUNT), cumulative in `N` (all cuts with `m <= N`).
fn count() {
    println!("N    cuts   kind C worlds   kind R new   raw (3m per cut)");
    for n in 5..=12usize {
        let cuts = enumerate_cuts(n);
        let c = enumerate_worlds(n, Kind::C).len();
        let r = enumerate_worlds(n, Kind::R).len();
        let raw: usize = cuts.iter().map(|c| 3 * c.m()).sum();
        println!("{n:<4} {:<6} {c:<15} {r:<12} {raw}", cuts.len());
    }
    let e = refinement_edges(9);
    println!("refinement edges (m <= 9): {}; (edge, common position) pairs: {}", e.len(), e.iter().map(|(c, _, _)| c.m()).sum::<usize>());
    let pal = |n: usize| enumerate_cuts(n).into_iter().filter(|c| c.is_palindromic()).count();
    println!("palindromic cuts: {} (m <= 12), {} (m <= 9), {} (m <= 8)", pal(12), pal(9), pal(8));
    println!("per-frame different lists: 2^21 = {}", 1usize << 21);
}

fn main() {
    if std::env::var("LORENTZ3C_THREADS").is_err() {
        std::env::set_var("LORENTZ3C_THREADS", "4");
    }
    let args: Vec<String> = std::env::args().collect();
    match args.get(1).map(|s| s.as_str()) {
        Some("count") => count(),
        Some("diag-e1") => gates::diag_e1(),
        Some("gates") => gates::run(&args[2..]),
        Some("stage0") => stage0::run(&args[2..]),
        Some("stage1") => stage1::run(&args[2..]),
        Some("shared-extra") => stage0::shared_extra(&crate::faults::Faults::default(), 4),
        Some("families") => families::run(&args[2..]),
        Some("plants") => plants::run(&args[2..]),
        Some(other) => {
            eprintln!("subcommand `{other}` not available");
            std::process::exit(2);
        }
        None => {
            eprintln!("usage: worlds_census1 count | gates | stage0 | stage1 <level> | families | plants");
            std::process::exit(2);
        }
    }
}

#[cfg(test)]
mod census1_tests {
    use crate::faults::*;
    use crate::gates::*;
    use holon_unify::lorentz3::*;

    fn red(tag: &str, f: &Faults) -> bool {
        run_tag(tag, f, &Opt { cheap: true, max_m: 12 }).st == St::Fail
    }
    fn green(tag: &str) -> bool {
        let r = run_tag(tag, &Faults::default(), &Opt { cheap: true, max_m: 12 });
        assert!(r.st == St::Pass, "{tag}: {}", r.detail);
        true
    }

    #[test]
    fn census1_clean_cheap_gates_are_green() {
        for t in ["G-COUNT", "G-LIST", "G-U", "G-SLOTS", "G-W3", "G-REM", "G-SCAN", "G-b2"] {
            assert!(green(t));
        }
    }

    #[test]
    fn census1_constructor_plants_are_convicted() {
        for (n, tags) in [("cut_noop", vec!["G-LIST", "G-V"]), ("cut_weight", vec!["G-U"]), ("offset_noop", vec!["G-OFF"]), ("offset_plus1", vec!["G-OFF"]), ("noncov_cut", vec!["G-OFF"]), ("C_with_R_slots", vec!["G-SLOTS"]), ("R_slots_follow", vec!["G-SLOTS"]), ("slots_four", vec!["G-SLOTS", "G-W3"]), ("R_end_slot", vec!["G-WRAP"])] {
            let (f, row) = faults_named(n).unwrap();
            assert_eq!(row.convicted_by, &tags[..], "{n}");
            for t in tags {
                assert!(red(t, &f), "plant {n} not convicted by {t}");
            }
        }
    }

    #[test]
    fn census1_counting_and_flag_plants_are_convicted() {
        for (n, t) in [("enum_dup", "G-COUNT"), ("enum_raw", "G-COUNT"), ("w3a_from_m", "G-W3"), ("remainder_leak", "G-REM"), ("column_plant", "G-SCAN"), ("scan_div0", "G-SCAN"), ("scan_inputs", "G-SCAN"), ("e1_blind", "G-b2")] {
            let (f, _) = faults_named(n).unwrap();
            assert!(red(t, &f), "plant {n} not convicted by {t}");
        }
    }

    #[test]
    fn census1_thirty_plants_are_listed_once() {
        assert_eq!(PLANTS.len(), 30);
        for (i, p) in PLANTS.iter().enumerate() {
            assert_eq!(p.n, i + 1);
            assert!(!p.convicted_by.is_empty());
        }
    }

    #[test]
    fn census1_names_round_trip_and_p_is_p() {
        let w = World { kind: Kind::R, cut: Cut(0x55), o: 7 };
        assert_eq!(World::parse(&w.name()), Some(w));
        assert_eq!(beat_cut_list(Cut(0), 0, Kind::C).list, beat_list());
    }
}

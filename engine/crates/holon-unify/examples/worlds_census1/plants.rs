//! The thirty plants of the stake: each is installed as a fault switch, and every check that must convict it is run. A plant is CAUGHT when each named
//! check is red. The clean instrument's gates are `gates`'s business; `plants` runs only the convicting checks (and reads Family 9 for plant 20).

use crate::families;
use crate::faults::*;
use crate::gates::{self, Opt, St};
use crate::util::*;

pub struct Verdict {
    pub n: usize,
    pub name: &'static str,
    pub caught: bool,
    pub lines: Vec<String>,
}

pub fn run_plant(row: &PlantRow, opt: &Opt) -> Verdict {
    let mut f = Faults::default();
    (row.set)(&mut f);
    let mut caught = true;
    let mut lines = Vec::new();
    for tag in row.convicted_by {
        let t0 = std::time::Instant::now();
        let r = gates::run_tag(tag, &f, opt);
        let red = r.st == St::Fail;
        caught &= red;
        lines.push(format!("  {tag}: {} ({:.0} s) {}", match r.st { St::Fail => "RED, as it must be", St::Pass => "GREEN: the plant is not convicted", St::Skip => "SKIPPED (no record)" }, t0.elapsed().as_secs_f64(), r.detail));
    }
    if row.name == "column_plant" {
        // Scan A flags it and Family 9 reads UNLISTED in the plant run
        let d = families::Data::load();
        let mut fam = families::Fam { lines: Vec::new() };
        families::family_scan(&d, &f, &mut fam);
        let unlisted = fam.lines.iter().any(|l| l.starts_with("FAM 9 UNLISTED"));
        let unread = fam.lines.iter().any(|l| l.starts_with("FAM 9 UNREAD"));
        lines.push(format!("  Family 9 in the plant run: {}", if unlisted { "UNLISTED, as it must be" } else if unread { "UNREAD (no level-3 record yet; the synthetic check G-SCAN stands)" } else { "NONE-UNLISTED: the plant is not convicted" }));
        if !unlisted && !unread {
            caught = false;
        }
    }
    Verdict { n: row.n, name: row.name, caught, lines }
}

pub fn run(args: &[String]) {
    let cheap = args.iter().any(|a| a == "--cheap");
    let only: Option<&String> = args.iter().find(|a| !a.starts_with("--"));
    let opt = Opt { cheap, max_m: 12 };
    let mut out = String::new();
    let mut missed = 0usize;
    for row in PLANTS.iter().filter(|p| only.map_or(true, |o| p.name == o.as_str() || p.n.to_string() == *o)) {
        let v = run_plant(row, &opt);
        let head = format!("PLANT {} {} {} (convicted by {})", v.n, v.name, if v.caught { "CAUGHT" } else { "MISSED" }, row.convicted_by.join(", "));
        println!("{head}");
        out += &head;
        out += "\n";
        for l in &v.lines {
            println!("{l}");
            out += l;
            out += "\n";
        }
        if !v.caught {
            missed += 1;
        }
    }
    if only.is_none() {
        std::fs::write(out_dir().join("plants.txt"), out).unwrap();
    }
    println!("{}", if missed == 0 { "every plant run is caught by the check the stake names".to_string() } else { format!("{missed} plant(s) MISSED") });
}

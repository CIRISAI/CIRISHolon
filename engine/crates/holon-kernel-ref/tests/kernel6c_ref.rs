//! X0 of S6c (`engine/kernel/briefs/OPEN.md`, brief 49, O1 and O3): the referee's own checks of the two clauses in
//! the read, read before any other S6c test.
//!
//! (a) `pins6c.json` is what this referee computes; (b) S6a's scripts under the rule are S6a's pins by bits, and
//! neither clause acts in them; (c) in each pressed script the bar opens composites, the state parts from S6a's in
//! the beat of the first, and the five ledgers are 0 after every beat; (d) in `coldp.3` reads are lost while the
//! medium rises, the second clause moves those pushes on, and without it the numbers break.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel6c_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::beat5::Cells;
use holon_kernel_ref::water5f::{sheet_bytes, ATM};
use holon_kernel_ref::water5h::Run;
use holon_kernel_ref::water6a;
use holon_kernel_ref::water6c::*;
use std::sync::OnceLock;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn sheet() -> &'static [u8] {
    static S: OnceLock<Vec<u8>> = OnceLock::new();
    S.get_or_init(|| sheet_bytes(&format!("{KERNEL}/sheet5.bin")))
}

fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// Whether two runs of a script hold the same state at every record.
fn alike(a: &Run, b: &Run) -> bool {
    let states = |r: &Run| r.recs.iter().map(|r| (r.state, r.digest, r.chain)).collect::<Vec<_>>();
    states(a) == states(b)
}

/// The pressed scripts' names.
fn pressed() -> Vec<String> {
    names().split_off(water6a::names().len())
}

#[test]
fn a_the_pins() {
    let runs: Vec<Run> = names().iter().map(|n| script(n, sheet())).collect();
    let text = pins_json(sheet(), &runs);
    assert!(text == file("pins6c.json"), "pins6c.json is not what this referee computes");
    println!("X0 (a): pins6c.json, {} bytes, is this referee's", text.len());
    // teeth: with no rule every pressed script parts from its pins, and each of four other rules is found by some
    let pressed = &runs[water6a::names().len()..];
    let rules = [
        (NONE, "no rule"),
        (Rule { lack: 0.0, ..RULE }, "a lack of 0"),
        (Rule { lack: 100.0 * LACK, ..RULE }, "a lack a hundred times too high"),
        (Rule { part: 1.0, ..RULE }, "the fiftieth left out"),
        (Rule { follows: false, ..RULE }, "a lost composite that keeps its push"),
    ];
    for (rule, what) in rules {
        let apart = pressed.iter().filter(|pinned| {
            let mut r = ruled(&pinned.name, sheet(), rule);
            go(&mut r);
            !alike(&r, pinned)
        });
        let apart: Vec<&str> = apart.map(|r| r.name.as_str()).collect();
        println!("X0 (a): planted, {what}: {} of {} part from their pins", apart.len(), pressed.len());
        println!("X0 (a):   {}", apart.join(", "));
        assert!(apart.len() >= if rule.lack.is_infinite() { pressed.len() } else { 1 }, "{what} is not found");
    }
}

#[test]
fn b_the_older_scripts() {
    let runs: Vec<Run> = water6a::names().iter().map(|n| script(n, sheet())).collect();
    let same = water6a::pins_json(sheet(), &runs) == file("pins6a.json");
    assert!(same, "under the rule S6a's scripts part from its pins");
    println!("X0 (b): under the rule {} scripts are pins6a.json by bits", runs.len());
    for r in runs.iter().filter(|r| most_air(r) > LACK) {
        println!("X0 (b): the air of {} goes to {:.0} atm", r.name, most_air(r) / ATM);
    }
    for r in &runs {
        assert_eq!(r.cells.flow.opened, 0, "{}: the bar opens a composite", r.name);
        assert_eq!(r.cells.flow.followed, 0, "{}: a lost composite's push is moved", r.name);
    }
}

/// A pressed script beat by beat with this rule: the state after each beat, and the run.
fn beat_by_beat(name: &str, rule: Rule, mut see: impl FnMut(&Cells)) -> i64 {
    let mut beats = 0;
    let mut watch = |c: &Cells| {
        if c.head.beats != beats {
            beats = c.head.beats;
            see(c);
        }
    };
    let mut r = ruled(name, sheet(), rule);
    r.per_call = 1;
    r.watch = Some(&mut watch);
    go(&mut r);
    r.cells.flow.opened
}

#[test]
fn c_the_clause() {
    for name in pressed() {
        let mut older = Vec::new();
        beat_by_beat(&name, NONE, |c| older.push(c.state_hash()));
        // the beats in which the clause opens a composite, the first of them, the first that parts from S6a's, and
        // the beats after which a ledger is open or a kept double is a NaN
        let (mut at, mut opened, mut acts, mut first, mut apart, mut open) = (0, 0, 0, None, None, 0);
        let all = beat_by_beat(&name, RULE, |c| {
            if c.flow.opened != opened {
                (opened, acts) = (c.flow.opened, acts + 1);
                first = first.or(Some(at + 1));
            }
            if c.state_hash() != older[at] {
                apart = apart.or(Some(at + 1));
            }
            open += (c.books() != [0; 5] || !c.nans().is_empty()) as u32;
            at += 1;
        });
        assert!(all > 0 && first.is_some(), "{name}: the bar opens nothing");
        assert_eq!(first, apart, "{name}: the state parts from S6a's in another beat than the bar's first act");
        assert_eq!(open, 0, "{name}: a ledger is open, or a kept double is a NaN");
        let from = apart.expect("a beat");
        println!("X0 (c): {name}: the bar opens {all} composites in {acts} of {at} beats, first in beat {from}");
    }
}

#[test]
fn d_the_lost() {
    // the beat, and the pushes that the second clause has moved, the first of them, and the counts at the end
    let (mut at, mut first, mut moved, mut off, mut bad) = (0, None, 0, 0, 0);
    beat_by_beat("coldp.3", RULE, |c| {
        at += 1;
        (moved, off, bad) = (c.flow.followed, c.flow.off, c.flow.bad);
        first = first.or((moved > 0).then_some(at));
    });
    let mut broken = (0, 0);
    beat_by_beat("coldp.3", Rule { follows: false, ..RULE }, |c| broken = (c.flow.off, c.flow.bad));
    let from = first.expect("a beat");
    println!("X0 (d): coldp.3: {off} reads are lost, {moved} pushes move on with the medium, first in beat {from}");
    println!("X0 (d):   {bad} amounts are refused; without the clause {} reads and {}", broken.0, broken.1);
    assert!(moved > 0 && bad == 0 && broken.1 > 0, "the second clause does not mend coldp.3");
}

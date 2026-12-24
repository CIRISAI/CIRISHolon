//! F0 of S5f (`engine/kernel/briefs/FLOW.md`, brief 4): the referee's own checks of the flow, read before any
//! other S5f test.
//!
//! (a) `pins5f.json` is what this flow computes, and `pins5p.json`, written again by the referee that holds the
//! flow, is byte-unchanged (the pin files from `pins5.json` to `pins5t.json`, written again by this referee, are
//! `kernel5w_ref`'s W0 (a) and W0 and `kernel5t_ref`'s C0 (a)); (b) each of the five ledgers is 0 after every call
//! of every script, scene and `refuse`, summed here in 128 bits; (c) at every record of every script and scene but
//! `off5` and `clip5` the digest and the ticks are `ref5f.json`'s, the reference's that held its integers in
//! doubles; (d) no kept number is a NaN after any call of any script but `off5` and `clip5`. Beside them:
//! `refuse` is the brief's list and no refused call moves a kept number, and the referee's four planted faults
//! are caught.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5f_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::flow::Flow;
use holon_kernel_ref::water5::phase::Phases;
use holon_kernel_ref::water5f::*;
use std::sync::OnceLock;

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

fn sheet() -> &'static Vec<u8> {
    static SHEET: OnceLock<Vec<u8>> = OnceLock::new();
    SHEET.get_or_init(|| sheet_bytes(&kernel_file("sheet5.bin")))
}

/// What one run of a script showed.
struct Played {
    rec: Record,
    /// Calls after which a ledger was not 0, and the first of them: the call's number and the five ledgers.
    open: u64,
    first_open: Option<(u64, [i128; 5])>,
    /// Calls after which a kept number was a NaN, and the first: the call's number, the array and the index.
    nan_calls: u64,
    first_nan: Option<(u64, &'static str, usize)>,
}

fn play(name: &'static str, plant: u32) -> Played {
    let (mut call, mut open, mut first_open, mut nan_calls, mut first_nan) = (0u64, 0u64, None, 0u64, None);
    let rec = {
        let mut watch = |f: &Flow| {
            call += 1;
            let b = f.books();
            if b != [0; 5] {
                open += 1;
                first_open.get_or_insert((call, b));
            }
            let n = f.nans();
            if let Some(&(array, i)) = n.first() {
                nan_calls += 1;
                first_nan.get_or_insert((call, array, i));
            }
        };
        script_with(name, sheet(), plant, Some(&mut watch))
    };
    Played { rec, open, first_open, nan_calls, first_nan }
}

/// The scripts played: every one under `--release`. A debug build leaves out the two long ones, the bench
/// column's 12.2 million ticks and the wave at 15 a side, and says so.
fn names() -> Vec<&'static str> {
    all().into_iter().filter(|n| release() || !["pump", "wave15"].contains(n)).collect()
}

/// Every script, played once.
fn played() -> &'static Vec<Played> {
    static ALL: OnceLock<Vec<Played>> = OnceLock::new();
    ALL.get_or_init(|| {
        if !release() {
            println!("a debug build: pump and wave15 are not played");
        }
        names().into_iter().map(|name| play(name, 0)).collect()
    })
}

/// `ref5f.json`: a script's records as (label, digest, ticks).
fn reference() -> Vec<(String, Vec<(String, u64, i64)>)> {
    let text = std::fs::read_to_string(kernel_file("ref5f.json")).expect("ref5f.json");
    let mut out: Vec<(String, Vec<(String, u64, i64)>)> = Vec::new();
    let mut in_scripts = false;
    for line in text.lines() {
        if line == "\"scripts\":{" {
            in_scripts = true;
        } else if !in_scripts {
            continue;
        } else if let Some(name) = line.strip_suffix("\":[").and_then(|l| l.strip_prefix('"')) {
            out.push((name.to_string(), Vec::new()));
        } else if let Some(row) = line.strip_prefix("[\"") {
            let row = row.trim_end_matches(',').trim_end_matches(']');
            let parts: Vec<&str> = row.split(',').collect();
            assert_eq!(parts.len(), 3, "a record of ref5f.json: {line}");
            let label = parts[0].trim_end_matches('"').to_string();
            let digest = u64::from_str_radix(parts[1].trim_matches('"'), 16).expect("a digest");
            let ticks: i64 = parts[2].parse().expect("ticks");
            out.last_mut().expect("a script before its records").1.push((label, digest, ticks));
        }
    }
    out
}

/// The records of `p` that differ from the reference's: how many, and the first.
fn against(p: &Played, want: &[(String, u64, i64)]) -> (usize, Option<String>) {
    let mut n = 0;
    let mut first = None;
    if want.len() != p.rec.recs.len() {
        return (want.len().max(p.rec.recs.len()), Some(format!("{} records against the reference's {}", p.rec.recs.len(), want.len())));
    }
    for (r, w) in p.rec.recs.iter().zip(want) {
        if r.label != w.0 || r.digest != w.1 || r.counts[0] != w.2 {
            n += 1;
            first.get_or_insert(format!("{}: 0x{:016x} at tick {} against {} 0x{:016x} at tick {}", r.label, r.digest, r.counts[0], w.0, w.1, w.2));
        }
    }
    (n, first)
}

// ---------------------------------------------------------------------------------------------- (a)

/// The examples run through cargo; the files named are byte-unchanged afterwards.
fn written_again(names: &[&str], examples: &[&str]) -> usize {
    let read = || names.iter().map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}"))).collect::<Vec<_>>();
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    for example in examples {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    after.iter().map(|b| b.len()).sum()
}

#[test]
fn f0a_the_pins_are_what_this_referee_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let bytes = written_again(&["pins5f.json", "pins5p.json"], &["pin5f", "pin5p"]);
    println!("F0 (a): pins5f.json and pins5p.json, written again, are byte-unchanged ({bytes} bytes)");
}

// ---------------------------------------------------------------------------------------------- (b)

#[test]
fn f0b_the_ledgers_are_0_after_every_call() {
    let (mut calls, mut ticks) = (0u64, 0i64);
    for p in played() {
        assert!(p.open == 0, "{}: a ledger is open after {} calls; the first, call {:?}", p.rec.name, p.open, p.first_open);
        for r in &p.rec.recs {
            assert!(r.books == [0; 5], "{}: a ledger is open at the record {}", p.rec.name, r.label);
        }
        calls += p.rec.calls;
        ticks += p.rec.recs.last().expect("a record").counts[0];
    }
    println!(
        "F0 (b): the five ledgers are 0 after each of {calls} calls of {} scripts ({ticks} ticks at their ends), off5 and clip5 with them",
        played().len()
    );
}

// ---------------------------------------------------------------------------------------------- (c)

#[test]
fn f0c_every_record_is_the_references() {
    let reference = reference();
    let (mut scripts, mut records) = (0, 0);
    for p in played() {
        if PAST_DOUBLES.contains(&p.rec.name) {
            assert!(!reference.iter().any(|(n, _)| n == p.rec.name), "the reference does not stand for {}", p.rec.name);
            continue;
        }
        let want = &reference.iter().find(|(n, _)| n == p.rec.name).unwrap_or_else(|| panic!("{} is not in ref5f.json", p.rec.name)).1;
        let (n, first) = against(p, want);
        assert!(n == 0, "{}: {n} records are not the reference's; the first, {}", p.rec.name, first.unwrap_or_default());
        scripts += 1;
        records += want.len();
    }
    assert!(scripts == reference.len() || !release(), "every script of ref5f.json is played");
    println!("F0 (c): the digest and the ticks at each of {records} records of {scripts} scripts are ref5f.json's");
}

// ---------------------------------------------------------------------------------------------- (d)

#[test]
fn f0d_no_kept_number_is_a_nan() {
    let mut calls = 0u64;
    for p in played() {
        if PAST_DOUBLES.contains(&p.rec.name) {
            continue;
        }
        assert!(p.nan_calls == 0, "{}: a kept number is a NaN after {} calls; the first, {:?}", p.rec.name, p.nan_calls, p.first_nan);
        calls += p.rec.calls;
    }
    println!("F0 (d): no kept number is a NaN after any of {calls} calls");
}

// ---------------------------------------------------------------------------------------------- beside them

fn same(a: Ret, b: Ret) -> bool {
    match (a, b) {
        (Ret::F(x), Ret::F(y)) => x.to_bits() == y.to_bits(),
        _ => a == b,
    }
}

#[test]
fn refuse_is_the_briefs_list() {
    let mut f = Flow::new(Phases::new());
    let (mut calls, mut refused, mut held) = (0, 0, 0);
    for step in refuse_list() {
        match step {
            Refuse::Boot => assert!(f.ph.p_boot(sheet()) > 0, "the sheet boots"),
            Refuse::Rec(_) => {}
            Refuse::Call(c, want, why) => {
                let before = (f.f_digest(), if f.laid { f.state_hash() } else { 0 }, f.counts(), f.books(), f.f_refusals());
                let ret = c.on(&mut f);
                calls += 1;
                assert!(same(ret, want), "{}: {ret:?} and not {want:?}", c.text());
                assert_eq!(f.f_why(), why, "{}: fwhy", c.text());
                if want == Ret::I(-2) {
                    refused += 1;
                    assert_eq!(f.f_refusals(), before.4 + 1, "{}: frefusals", c.text());
                    let after = (f.f_digest(), if f.laid { f.state_hash() } else { 0 }, f.counts(), f.books());
                    assert!(after == (before.0, before.1, before.2, before.3), "{}: a refused call moved the state", c.text());
                    if f.laid {
                        held += 1;
                    }
                } else {
                    assert_eq!(f.f_refusals(), before.4, "{}: frefusals", c.text());
                }
            }
        }
    }
    assert_eq!((calls, refused, f.f_refusals()), (71, 54, 54), "refuse's calls and refusals");
    assert_eq!(held, 31, "thirty calls refused with a state held, and the tall box's pool");
    let p = played().iter().find(|p| p.rec.name == "refuse").expect("refuse is played");
    let labels: Vec<&str> = p.rec.recs.iter().map(|r| r.label.as_str()).collect();
    assert_eq!(labels, ["boot", "held", "refused", "tall", "tall refused", "end"]);
    let at = |l: &str| p.rec.recs.iter().find(|r| r.label == l).expect("a record");
    assert_eq!(at("boot").digest, 0, "no box laid: the digest reads 0");
    assert!(at("held").digest == at("refused").digest && at("held").state == at("refused").state, "the thirty refused calls leave the state");
    assert!(at("tall").digest == at("tall refused").digest && at("tall").state == at("tall refused").state, "the tall box's refused pool leaves the state");
    assert_eq!(p.rec.answers.len(), 71);
    println!(
        "refuse: 71 calls, 54 refused, each with the brief's return and code; the 31 refused with a box laid leave the digest, the state hash, the counts and the ledgers as they were"
    );
}

#[test]
fn the_scripts_end_where_the_brief_says() {
    // The brief's part 5 and part 6: the ticks a scene takes to its last record.
    let want: [(&str, i64); 10] = [
        ("rest9", 2_000),
        ("wave9", 12_395),
        ("wave15", 20_729),
        ("freeze9", 13_532),
        ("boil9", 5_396),
        ("triple9", 5_822),
        ("ice6_9", 18_152),
        ("ice7_9", 15_905),
        ("sc9", 3_809),
        ("pump", 12_204_565),
    ];
    for (name, ticks) in want {
        let Some(p) = played().iter().find(|p| p.rec.name == name) else {
            assert!(!release(), "{name} is played");
            continue;
        };
        let last = p.rec.recs.last().expect("a record");
        assert_eq!(last.counts[0], ticks, "{name}: ticks");
        assert!(last.counts[1] == 0 && last.counts[3] == 0 && last.counts[4] == 0, "{name}: off, isoFail and bad are 0, read {:?}", last.counts);
        assert!(last.chain.is_none(), "{name}: a scene has no chain");
    }
    for p in played().iter().filter(|p| is_short(p.rec.name) || p.rec.name == "refuse") {
        assert!(p.rec.recs.iter().all(|r| r.chain.is_some()), "{}: a chain at every record", p.rec.name);
    }
    println!("the ten scenes end at the brief's ticks with off, isoFail and bad at 0; every short script and refuse carries its chain");
}

// ---------------------------------------------------------------------------------------------- the referee's planted faults

#[test]
fn the_referees_planted_faults_are_caught() {
    let reference = reference();
    let want = |name: &str| reference.iter().find(|(n, _)| n == name).expect("in ref5f.json").1.clone();
    // 1: a full composite found empty books nothing. The ledger of energy opens (F0 (b)).
    let p1 = play("big5", 1);
    let (c1, b1) = p1.first_open.expect("plant 1 is not caught");
    assert!(b1[1] != 0 && b1[0] == 0 && b1[2] == 0 && b1[3] == 0 && b1[4] == 0, "plant 1 opens the ledger of energy alone: {b1:?}");
    // 2: the sideways carry of z momentum rounds its fourth part on its own. The ledger of z momentum opens.
    let p2 = play("slosh5", 2);
    let (c2, b2) = p2.first_open.expect("plant 2 is not caught");
    assert!(b2[4] != 0 && b2[0] == 0 && b2[1] == 0, "plant 2 opens the ledger of z momentum: {b2:?}");
    // 3: the velocity of a face between two empty composites is formed all the same. A kept number is a NaN (F0 (d)).
    let p3 = play("rest5", 3);
    let (c3, a3, _) = p3.first_nan.expect("plant 3 is not caught");
    // 4: the heavy phase sinks with a slip of 0.5. Every ledger stays 0, and the digest leaves the reference's (F0 (c)).
    let p4 = play("boil5", 4);
    assert!(p4.open == 0, "plant 4 keeps the ledgers: {:?}", p4.first_open);
    let (n4, first4) = against(&p4, &want("boil5"));
    assert!(n4 > 0, "plant 4 is not caught");
    println!(
        "the referee's four planted faults are caught: a full composite found empty and not booked (big5: the ledger of energy reads {} after call {c1}, {} calls open); the fourth part of a sideways carry rounded on its own (slosh5: the ledger of z momentum reads {} after call {c2}, {} calls open); a velocity formed on a face with no mass (rest5: {a3} is a NaN after call {c3}, {} calls with one); a slip of 0.5 (boil5: every ledger 0, {n4} of {} records leave the reference; the first, {})",
        b1[1],
        p1.open,
        b2[4],
        p2.open,
        p3.nan_calls,
        p4.rec.recs.len(),
        first4.unwrap_or_default()
    );
}

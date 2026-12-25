//! Q0 of S5q (`engine/kernel/briefs/PRICE.md`): the referee's own checks of the price, read before any other
//! S5q test.
//!
//! (a) every pin file from `pins5.json` to `pins5f.json`, written again by the referee that holds the price, is
//! byte-unchanged, and `pins5q.json` is what this layer computes; (b) König: for every candidate of every call
//! of `price5`, `rows5` and `book5`, the whole energy `ke` is the translation's part `kt` and the rest `kr`,
//! `kr` formed here on its own, within `(18 work + 16) 2^-52 ke`; (c) B6's comparison is a total order on every
//! call's rows, in whole numbers formed here, and the library sort's sequence is the selection's. Beside them
//! the referee's two planted faults are caught.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5q_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::price::QRow;
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5q::*;
use holon_render::tip3p::ACCEL;
use std::sync::OnceLock;

const U: f64 = 1.0 / 9_007_199_254_740_992.0; // 2^-53

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

fn table() -> &'static Table5 {
    static T: OnceLock<Table5> = OnceLock::new();
    T.get_or_init(|| {
        let text = std::fs::read_to_string(kernel_file("src_s5/9a_table5.wat")).expect("src_s5/9a_table5.wat");
        parse_table_wat(&text).expect("9a_table5.wat parses")
    })
}

// ---------------------------------------------------------------------------------------------- (a)

/// The examples run through cargo; the files named are byte-unchanged afterwards.
fn written_again(names: &[&str], examples: &[(&str, &[&str])]) -> usize {
    let read = || names.iter().map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}"))).collect::<Vec<_>>();
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    for (example, args) in examples {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .args(*args)
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} {args:?} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    after.iter().map(|b| b.len()).sum()
}

#[test]
fn q0a_the_earlier_pins_are_byte_unchanged_when_written_again() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = [
        "pins5.json",
        "pins5b.json",
        "pins5b_h.json",
        "pins5r.json",
        "pins5m.json",
        "pins5w.json",
        "pins5t.json",
        "pins5p.json",
        "pins5f.json",
        "sheet5.bin",
        "src_s5/9a_table5.wat",
        "src_s5/9b_table5b.wat",
    ];
    let bytes = written_again(
        &names,
        &[
            ("pin5", &[]),
            ("pin5b", &[]),
            ("pin5b", &["--", "--horizon"]),
            ("pin5r", &[]),
            ("pin5m", &[]),
            ("pin5w", &[]),
            ("pin5t", &[]),
            ("pin5p", &[]),
            ("pin5f", &[]),
        ],
    );
    println!(
        "Q0 (a): the nine pin files from pins5.json to pins5f.json, the sheet and the two tables, written again by the referee that holds the price, are byte-unchanged ({bytes} bytes)"
    );
}

#[test]
fn q0a_pins5q_is_what_this_referee_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let bytes = written_again(&["pins5q.json"], &[("pin5q", &[])]);
    println!("Q0 (a): pins5q.json, written again, is byte-unchanged ({bytes} bytes)");
}

// ---------------------------------------------------------------------------------------------- (b)

/// The energy of each site's `u` about its member's `U`, formed here: `u` is the velocity the carriage does
/// not carry, by B5's four cases; `U` the member's mean of `u` by mass.
fn rest_energy(m: &Mirror, row: &QRow) -> f64 {
    let members = m.members_of(row.first as usize);
    let ground = m.m_rule() == 3;
    let coarse = row.coarse != 0;
    let (v, b) = (m.v5(), m.q_relv5());
    let mut vc = [0.0f64; 3];
    if !coarse && !ground {
        let mut p = [0.0f64; 3];
        let mut mt = 0.0f64;
        for &q in &members {
            for k in 0..m.nsites_of(q) {
                let w = m.mass_of(q, k);
                for c in 0..3 {
                    p[c] += w * v[3 * q + k][c];
                }
                mt += w;
            }
        }
        vc = [p[0] / mt, p[1] / mt, p[2] / mt];
    }
    let mut kr = 0.0f64;
    for &q in &members {
        let ns = m.nsites_of(q);
        let mut us = Vec::with_capacity(ns);
        let mut sum = [0.0f64; 3];
        let mut mq = 0.0f64;
        for k in 0..ns {
            let s = 3 * q + k;
            let u = match (coarse, ground) {
                (false, false) => [v[s][0] - vc[0], v[s][1] - vc[1], v[s][2] - vc[2]],
                (false, true) => v[s],
                (true, false) => b[s],
                (true, true) => [v[s][0] + b[s][0], v[s][1] + b[s][1], v[s][2] + b[s][2]],
            };
            let w = m.mass_of(q, k);
            for c in 0..3 {
                sum[c] += w * u[c];
            }
            mq += w;
            us.push(u);
        }
        let mean = [sum[0] / mq, sum[1] / mq, sum[2] / mq];
        for k in 0..ns {
            let d = [us[k][0] - mean[0], us[k][1] - mean[1], us[k][2] - mean[2]];
            kr += 0.5 * m.mass_of(q, k) * (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) / ACCEL;
        }
    }
    kr
}

/// Over a script's calls of `q_alloc`: the candidates read, those over the bound, and the largest difference
/// as a part of its bound.
fn konig(name: &str, plant: u32) -> (usize, usize, f64, f64) {
    let (mut cands, mut over, mut worst, mut share) = (0usize, 0usize, 0.0f64, 0.0f64);
    run_with(name, table(), plant, &mut |_, op, ret, m| {
        if !matches!(op, Op::QAlloc(..)) || ret < 0 {
            return;
        }
        for row in m.q_rows() {
            let kr = rest_energy(m, row);
            let diff = (row.ke - (row.kt + kr)).abs();
            let bound = (18.0 * row.work as f64 + 16.0) * 2.0 * U * row.ke;
            cands += 1;
            if !(diff <= bound) {
                over += 1;
            }
            if diff > worst {
                worst = diff;
            }
            if bound > 0.0 && diff / bound > share {
                share = diff / bound;
            }
        }
    });
    (cands, over, worst, share)
}

#[test]
fn q0b_the_energy_is_the_translation_and_the_rest() {
    let mut all = 0;
    for name in ["price5", "rows5", "book5"] {
        let (cands, over, worst, share) = konig(name, 0);
        println!(
            "Q0 (b) {name}: {cands} candidates; over the bound {over}; largest |ke - (kt + kr)| {worst:.3e} kJ/mol; largest part of its bound {share:.4}"
        );
        assert!(cands > 0, "{name}: candidates are read");
        assert_eq!(over, 0, "{name}: ke is kt and kr within the bound at every candidate");
        all += cands;
    }
    // the planted fault: a member's translation formed with its first site's mass
    let mut caught = 0;
    for name in ["price5", "rows5", "book5"] {
        let (cands, over, _, share) = konig(name, 1);
        println!("Q0 (b) {name}, planted (the first site's mass for a member's): over the bound {over} of {cands}; largest part of its bound {share:.3e}");
        if over > 0 {
            caught += 1;
        }
    }
    assert_eq!(caught, 3, "the planted mass is caught in each of the three scripts");
    println!("Q0 (b): {all} candidates within the bound; the planted fault is over it in each script");
}

// ---------------------------------------------------------------------------------------------- (c)

/// B6 in this test's whole numbers: the held first, then the read a mark by cross products, then the nearer,
/// then the lower index.
fn before(rows: &[QRow], a: usize, b: usize) -> bool {
    let (x, y) = (&rows[a], &rows[b]);
    if (x.held == 1) != (y.held == 1) {
        return x.held == 1;
    }
    let l = x.read as u128 * y.work as u128;
    let r = y.read as u128 * x.work as u128;
    if l != r {
        return l > r;
    }
    if x.dist != y.dist {
        return x.dist < y.dist;
    }
    a < b
}

/// B6's selection: place i takes the best of places i and above.
fn selection(rows: &[QRow]) -> Vec<i32> {
    let mut order: Vec<usize> = (0..rows.len()).collect();
    for i in 0..order.len() {
        let mut best = i;
        for j in i + 1..order.len() {
            if before(rows, order[j], order[best]) {
                best = j;
            }
        }
        order.swap(i, best);
    }
    order.iter().map(|&c| c as i32).collect()
}

/// Over a script's calls of `q_alloc` that are taken: the calls, the pairs not ordered one way, the triples
/// not transitive, and the calls whose order is not the selection's.
fn orders(name: &str, plant: u32) -> (usize, usize, usize, usize) {
    let (mut calls, mut pairs, mut triples, mut moved) = (0usize, 0usize, 0usize, 0usize);
    run_with(name, table(), plant, &mut |_, op, ret, m| {
        if !matches!(op, Op::QAlloc(..)) || ret < 0 {
            return;
        }
        let rows = m.q_rows();
        let n = rows.len();
        calls += 1;
        let mut lt = vec![false; n * n];
        for a in 0..n {
            for b in 0..n {
                lt[a * n + b] = a != b && before(rows, a, b);
            }
        }
        for a in 0..n {
            for b in a + 1..n {
                if lt[a * n + b] == lt[b * n + a] {
                    pairs += 1;
                }
            }
        }
        for a in 0..n {
            for b in 0..n {
                if !lt[a * n + b] {
                    continue;
                }
                for c in 0..n {
                    if lt[b * n + c] && !lt[a * n + c] {
                        triples += 1;
                    }
                }
            }
        }
        if selection(rows) != m.q_order() {
            moved += 1;
        }
    });
    (calls, pairs, triples, moved)
}

#[test]
fn q0c_the_order_is_total_and_the_sort_is_the_selection() {
    let mut all = 0;
    for name in NAMES {
        if name == "ends5u" {
            continue;
        }
        let (calls, pairs, triples, moved) = orders(name, 0);
        println!("Q0 (c) {name}: {calls} calls; pairs not one way {pairs}; triples not transitive {triples}; orders not the selection's {moved}");
        assert!(calls > 0, "{name}: a call is taken");
        assert_eq!((pairs, triples, moved), (0, 0, 0), "{name}");
        all += calls;
    }
    // the planted fault: the held clause left out of the referee's order
    let (calls, _, _, moved) = orders("price5", 2);
    println!("Q0 (c) price5, planted (the held clause left out): orders not the selection's {moved} of {calls}");
    assert!(moved > 0, "the planted order is caught");
    println!("Q0 (c): {all} calls, each a total order sorted as the selection sorts it; the planted fault is caught");
}

// ------------------------------------------------------------------------------------- the scripts' shape

#[test]
fn q0_the_scripts_are_the_briefs() {
    // `refuse`: the returns and codes B10 lists, by the referee
    let mut seen = Vec::new();
    let run = run_with("refuse", table(), 0, &mut |k, op, ret, m| {
        if matches!(op, Op::QAlloc(..)) {
            seen.push((k, ret, m.q_why(), m.q_refusals()));
        }
    });
    assert_eq!(seen.len(), REFUSE_CODES.len());
    let mut refusals = 0;
    for (i, &(k, ret, why, count)) in seen.iter().enumerate() {
        let (want_ret, want_why) = REFUSE_CODES[i];
        if want_ret < 0 {
            refusals += 1;
            assert_eq!(ret, -1, "refuse call {k} is refused");
            assert_eq!(run.calls[k].qdig, run.calls[k - 1].qdig, "a refused call moves no digest (call {k})");
            assert_eq!(run.calls[k].state, run.calls[k - 1].state, "a refused call moves no state (call {k})");
            assert_eq!(run.calls[k].afine, run.calls[k - 1].afine, "a refused call moves no mark (call {k})");
        } else {
            assert!(ret > 0, "refuse call {k} is taken");
        }
        assert_eq!(why, want_why, "q_why after refuse call {k}");
        assert_eq!(count, refusals, "q_refusals after refuse call {k}");
    }
    assert_eq!(refusals, 7);
    // an arm's allocations: 32 a start in worth5's shape, 8 in arms5's
    let arms = arms5(table());
    for wr in &arms.rules {
        for cells in &wr.cells {
            for c in cells {
                assert_eq!(c.allocs, 8);
                assert_eq!(c.reads.len(), 4);
            }
        }
    }
    println!("Q0: refuse is the brief's list ({refusals} refusals, no refused call moves a digest); arms5 makes 8 allocations an arm and start");
}

/// Every mirror the scripts run on is the walk's size, and a script leaves the price's first words as the
/// kernel's: this reads the words' bytes against the fields once.
#[test]
fn q0_the_words_are_the_fields() {
    let mut m = Mirror::new_walk(table());
    let mut ctx = Ctx::default();
    for op in script("price5") {
        op.run(&mut m, table(), &mut ctx);
    }
    let w = m.price.words();
    assert_eq!(i32::from_le_bytes(w[0..4].try_into().unwrap()), m.q_refusals());
    assert_eq!(i64::from_le_bytes(w[8..16].try_into().unwrap()), m.price.qcalls);
    assert_eq!(i32::from_le_bytes(w[16..20].try_into().unwrap()), m.q_count());
    assert_eq!(i64::from_le_bytes(w[32..40].try_into().unwrap()), m.q_spent());
    assert_eq!(m.price.qcalls, 36);
    assert_eq!(m.q_rows().len(), m.q_count() as usize);
    assert_eq!(m.q_order().len(), m.q_count() as usize);
    println!("Q0: the words' bytes are the fields; price5 makes {} calls that are taken", m.price.qcalls);
}

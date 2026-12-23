//! W0 of S5w (`engine/SCAFFOLD.md` section 15.8, `engine/kernel/SPEC_S5.md` Amendments 26, 27 and 28): the
//! referee's own checks, read before any other S5w gate.
//!
//! (a) `pins5.json`, `pins5b.json`, `pins5b_h.json`, `pins5r.json` and `pins5m.json`, written again by this
//! referee, are byte-unchanged; (b) the fold is the unfolded cube within the floor: `cross(A0)`,
//! `hop(A0, A0 + (3, 0, 0))` and the first 64 frames of `edge(E0)` against the plain referee on scene 6 at the
//! fold's own looks (Amendment 28 item 1), at frames 16, 32, 48 and 64; (c) with the rows of each arriving
//! generated stack moved 0.01 Å in x the `hop` of (b) is above the floor at frame 32; (d) for `L` = 2, 3 and 4
//! the generated count equals the record's rows counted over every stack of the composite; (e) in every S5w
//! script every site coarse before and after a step is unmoved and, inside a leg, every returned pair has
//! `u_in = u_out` by bits. And `pins5w.json` is what this `Mirror` computes.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5w_ref -- --nocapture --test-threads=1
//! ```
//!
//! (a) runs the five pin examples through cargo, as `ci-gates.sh` does. The scripts read the table
//! `examples/pin5.rs` forms, which is the release build's, so every test runs under `--release` only.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5w::*;

fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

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
fn w0a_the_earlier_pins_are_byte_unchanged_when_written_again() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = ["pins5.json", "pins5b.json", "pins5b_h.json", "pins5r.json", "pins5m.json", "src_s5/9a_table5.wat", "src_s5/9b_table5b.wat"];
    let bytes = written_again(&names, &[("pin5", &[]), ("pin5b", &[]), ("pin5b", &["--", "--horizon"]), ("pin5r", &[]), ("pin5m", &[])]);
    println!("W0 (a): pins5.json, pins5b.json, pins5b_h.json, pins5r.json, pins5m.json and the two tables, written again by the referee that holds the walk, are byte-unchanged ({bytes} bytes)");
}

#[test]
fn w0_pins5w_is_what_this_mirror_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let bytes = written_again(&["pins5w.json"], &[("pin5w", &[])]);
    println!("W0: pins5w.json, written again, is byte-unchanged ({bytes} bytes)");
}

fn print_unfolded(u: &Unfolded) {
    for row in &u.rows {
        println!(
            "    {} frame {}: {} molecules; the fold {:.3e} Å, the floor {:.3e} Å, the fold over the floor {:.4}",
            u.script.name(),
            row.frame,
            row.set,
            row.fold,
            row.floor,
            row.fold / row.floor
        );
    }
}

#[test]
fn w0b_the_fold_is_the_unfolded_cube_within_the_floor() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let (us, tr, e, r_mol) = big(|| {
        let t = table();
        let hop = Script::Hop(A0, [A0[0] + 3, A0[1], A0[2]]);
        let us: Vec<Unfolded> = [Script::Cross(A0), hop, Script::Edge(E0)].iter().map(|s| unfolded(&t, s, 0, 0.0)).collect();
        let tr = translated(&t, &Script::Edge(E0), 3);
        let (m, ret) = begin(&t, A0);
        assert_eq!(ret, 1);
        (us, tr, m.m_side() / 9.0, m.walk_r_mol())
    });
    // Amendment 27 item 1: the bank of `cross(A0)` holds nothing throughout; the hop's `r` is under 3.5·E
    assert_eq!(us[0].bank_most, 0, "cross(A0): a stack that left was not its generated form");
    assert!(us[1].r_fold < 3.5 * e, "the hop by three: r = {} Å is not under 3.5·E = {} Å: the second run is not the unfolded cube (a fault of the comparator, Amendment 27 item 1)", us[1].r_fold, 3.5 * e);
    // Amendment 28 item 1: the plain referee at the fold's own looks is the unfolded cube while 2r + R_MOL < 9E
    assert!((2.0 * us[2].r_fold) + r_mol < 9.0 * e, "edge(E0): 2r + R_MOL = {} Å is not under 9E = {} Å", (2.0 * us[2].r_fold) + r_mol, 9.0 * e);
    println!("W0 (b): the fold against the plain referee on scene 6 at the fold's own looks; E = {e:.6} Å, R_MOL = {r_mol:.4} Å");
    for u in &us {
        println!("  {}: r {:.3} Å over the fold's script; at most {} stacks outside the window, {} of them banked", u.script.name(), u.r_fold, u.outside_most, u.bank_most);
        print_unfolded(u);
        assert_eq!(u.rows.len(), COMPARED.len(), "{}: a compared frame was not read", u.script.name());
        for row in &u.rows {
            assert!(row.set > 0, "{} frame {}: no molecule wholly inside the box", u.script.name(), row.frame);
            assert!(row.fold <= row.floor, "{} frame {}: the fold stands {:e} Å from the unfolded cube, over the floor {:e} Å", u.script.name(), row.frame, row.fold, row.floor);
        }
    }
    println!("  REPORTED (Amendment 28 item 1), edge(E0) three stacks back, no gate reads it:");
    for row in &tr {
        println!(
            "    frame {}: {} molecules; the fold {:.3e} Å, the plain referee's own translate {:.3e} Å, the floor {:.3e} Å",
            row.frame, row.set, row.fold, row.plain, row.floor
        );
    }
}

#[test]
fn w0c_a_generated_stack_moved_a_hundredth_of_an_angstrom_is_above_the_floor() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let u = big(|| {
        let t = table();
        unfolded(&t, &Script::Hop(A0, [A0[0] + 3, A0[1], A0[2]]), 0, PLANT_MOVE)
    });
    println!("W0 (c): the hop by three with every site of every arriving generated row moved {PLANT_MOVE} Å in x:");
    print_unfolded(&u);
    let row = u.rows.iter().find(|r| r.frame == 32).expect("frame 32 is compared");
    assert!(row.fold > row.floor, "the moved rows read {:e} Å at frame 32, not above the floor {:e} Å: (b) has no teeth", row.fold, row.floor);
}

#[test]
fn w0d_the_generated_counts_are_the_records_rows_counted_stack_by_stack() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let (stacks, composites) = big(|| {
        let t = table();
        let (mut stacks, mut composites) = (0u64, 0u64);
        for a in [A0, A2, A3, E0, E2] {
            let (mut m, ret) = begin(&t, a);
            assert_eq!(ret, 1);
            // the record's columns are the window's, counted here from each molecule's own column
            let n = m.m_n() as usize;
            let mut cols = [0usize; 81];
            for i in 0..n {
                cols[m.walk_col(i)] += 1;
            }
            assert_eq!(cols.iter().sum::<usize>(), N_MESH);
            for c in 0..81 {
                assert_eq!(cols[c], m.walk_gen_count(c), "column {c}: the record's count is not the window's");
            }
            for l in 2..=4u32 {
                let (p, pz) = (3i64.pow(l), 3i64.pow(l - 1));
                let (w, wz) = (p / 3, pz / 3);
                for j in 0..27i64 {
                    let c = [3 * (a[0] / p) + (j % 3), 3 * (a[1] / p) + ((j / 3) % 3), 3 * (a[2] / pz) + (j / 9)];
                    let mut rows = 0u128;
                    for z in c[2] * wz..(c[2] + 1) * wz {
                        for y in c[1] * w..(c[1] + 1) * w {
                            for x in c[0] * w..(c[0] + 1) * w {
                                let _ = z;
                                rows += cols[((y % 9) * 9 + (x % 9)) as usize] as u128;
                                stacks += 1;
                            }
                        }
                    }
                    let lo = m.m_walk_count(l as i32, j as i32, 0) as u64;
                    let hi = m.m_walk_count(l as i32, j as i32, 1) as u64;
                    assert_eq!(hi, 0);
                    assert_eq!(lo as u128, rows, "level {l}, child {j} at {a:?}: the count is not the record's rows over its stacks");
                    if l >= 3 {
                        assert_eq!(rows, m.walk_g(l as usize), "G_{l}");
                    }
                    composites += 1;
                }
            }
            assert_eq!(m.walk_g(3), 3888);
            assert_eq!(m.walk_g(4), 104_976);
            assert_eq!(m.walk_g(27), 16 * 3u128.pow(77));
        }
        (stacks, composites)
    });
    println!("W0 (d): at A0, A2, A3, E0 and E2 the counts of {composites} composites of levels 2, 3 and 4 are the record's rows counted over their {stacks} stacks; G_3 = 3,888, G_4 = 104,976, G_27 = 16·3^77");
}

/// A read's count of composite `(L, j)`.
fn count_of(words: &[u64], l: usize, j: usize) -> u128 {
    let at = if l == 1 { 2 * j } else { 72 + (l - 2) * 54 + 2 * j };
    (words[at] as u128) | ((words[at + 1] as u128) << 64)
}

/// The focus's ancestor at level `m` (2 to 27) as a child of its ancestor at level `m + 1`.
fn child_of(focus: [i64; 3], m: u32) -> usize {
    if m == 27 {
        return 0;
    }
    let (p, pz) = (3i64.pow(m - 1), 3i64.pow(m - 2));
    let i = [focus[0] / p, focus[1] / p, focus[2] / pz];
    (((i[2] % 3) * 3 + (i[1] % 3)) * 3 + (i[0] % 3)) as usize
}

#[test]
fn w0e_nothing_at_rest_moves_and_every_returned_pair_is_equal() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let (runs, calls, read, e, r_mol) = big(|| {
        let t = table();
        let (runs, calls, read) = run_all(&t);
        let (m, ret) = begin(&t, A0);
        assert_eq!(ret, 1);
        (runs, calls, read, m.m_side() / 9.0, m.walk_r_mol())
    });
    let (mut passes, mut reads) = (0u64, 0usize);
    for r in &runs {
        let name = r.script.name();
        assert_eq!(r.refe.rest_moved, 0, "{name}: a site coarse before and after a step moved");
        assert_eq!(r.refe.ret_neq, 0, "{name}: a returned pair has u_in != u_out inside a leg");
        // the referee's own, beside (e): the walk visits every pair that is not a Skip, and the seam's bar
        assert_eq!(r.refe.walk_miss, 0, "{name}: a pair that is not a Skip has no molecule fine now or at the last pass");
        assert!((2.0 * r.refe.r) + r_mol < 9.0 * e, "{name}: 2r + R_MOL = {} Å is not under 9E", (2.0 * r.refe.r) + r_mol);
        passes += r.refe.passes;
        // the referee's own, beside W5: the counts close at every read
        for c in &r.counts {
            for l in 1..=26usize {
                let nj = if l == 1 { 36 } else { 27 };
                let sum: u128 = (0..nj).map(|j| count_of(&c.words, l, j)).sum();
                let parent = count_of(&c.words, l + 1, child_of(c.addr, l as u32 + 1));
                assert_eq!(sum, parent, "{name} after {} frames: the children of level {l} do not add to their parent", c.after);
            }
            assert_eq!(count_of(&c.words, 27, 0), 16 * 3u128.pow(77), "{name}: the cube");
            reads += 1;
        }
    }
    for (k, &(moved, neq)) in read.iter().enumerate() {
        assert_eq!(moved, 0, "refuse, walk {}: a site coarse before and after a step moved", k + 1);
        assert_eq!(neq, 0, "refuse, walk {}: a returned pair has u_in != u_out", k + 1);
    }
    println!(
        "W0 (e): in the {} scripts and in refuse ({} calls) no site coarse before and after a step moved and no returned pair has u_in != u_out, over {passes} framed passes; and the referee's own: no pair missed by the walk, 2r + R_MOL < 9E in every script, the counts close at {reads} reads",
        runs.len(),
        calls.len()
    );
    for r in &runs {
        println!("    {}: r {:.3} Å, {:.3} Å under the seam's bar", r.script.name(), r.refe.r, (((9.0 * e) - r_mol) / 2.0) - r.refe.r);
    }
}

#[test]
fn the_refusals_are_item_11s_by_hand_on_the_referee() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let calls = big(|| run_refuse(&table()).0);
    let hand = refuse_by_hand();
    assert_eq!(calls.len(), hand.len(), "refuse makes {} calls; item 11 lists {}", calls.len(), hand.len());
    let mut refused = 0;
    for (k, (c, h)) in calls.iter().zip(hand.iter()).enumerate() {
        if let Some(ret) = h.0 {
            assert_eq!(c.ret, ret, "call {k}: the return");
        }
        assert_eq!(c.why, h.1, "call {k}: m_walk_why");
        assert_eq!(c.refusals, h.2, "call {k}: m_walk_refusals");
        if k > 0 && c.refusals > calls[k - 1].refusals {
            assert_eq!(c.walk, calls[k - 1].walk, "call {k}: a refused call changed the window");
            refused += 1;
        }
    }
    assert_eq!(calls.last().unwrap().refusals, 29);
    println!("W7 on the referee: refuse's {} calls return, and read m_walk_why and m_walk_refusals, as Amendment 26 item 11 counts them by hand; {refused} refused calls, each leaving the window's digest as it was; 28 before the second beginning and 29 at the end", calls.len());
}

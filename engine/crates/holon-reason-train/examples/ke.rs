//! R38, line KE of REASON.md part 6.3: the counted tables of KN read four ways ([`nescape`]) on ORIGIN-1's 400
//! scoring windows, KN's protocol (128 predictions a window, the context cut at the window's first byte).
//!
//! ```text
//! ke reproduce [--out DIR]   KN's nine values at 0 to 8 bytes on the first 3,072,000 bytes, through (W)
//! ke score     [--out DIR]   every cell: the four readings, per-window bits written to DIR/win/
//! ke paired    [--out DIR]   KN's reading less each reading, window by window, from DIR/win/; the bar's lines
//! ke pursuit   [--reading K] the pursuit of a met bar: the whole file at 5 to 8 bytes, uncut and cut to 4.4 MB and
//!                            12.8 MB by entries and by contexts, the reading beside KN's
//! ke ablate                  (K) on the tables cut by contexts with the uncut table's continuation counts
//! ```
//! Texts: `--train PATH` (TinyStories-valid, checked by digest), `--score PATH` (ORIGIN-1's scoring text, checked by
//! digest). DIR defaults to /home/user/runs/ke. Nothing is counted on the scoring text.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::{DiscForm, Escape, Reading};
use holon_reason_train::ntable::{self, Level, LevelShape, Mode, NTable, CMAX};
use holon_reason_train::sha256;
use holon_reason_train::train::score_starts;
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/ke";
const ARM_A: &str = "/home/user/runs/explore/arm_a.s9.1500.bin";
const ARM_B: &str = "/home/user/runs/explore/arm_b.s9.1500.bin";
const FIRST: usize = 3_072_000;
/// KN's printed values at 0 to 8 bytes on the first 3,072,000 bytes (/home/user/runs/kn/score.txt, lane/kn 90236eef).
const KN_FIRST: [&str; 9] = ["4.4619", "3.3107", "2.4482", "1.8838", "1.6231", "1.5121", "1.4735", "1.4842", "1.5253"];

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("ke: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

/// The cells: (way of counting, its file tag, the contexts read).
fn cells() -> Vec<(Mode, &'static str, Vec<usize>)> {
    vec![(Mode::First(FIRST), "first3072000", vec![3, 4, 5, 6]), (Mode::Whole, "whole", vec![5, 6, 7, 8])]
}

fn win_path(out: &Path, tag: &str, c: usize, r: Reading) -> PathBuf {
    out.join("win").join(format!("{tag}_c{c}_{}.txt", r.tag()))
}

fn write_win(path: &Path, starts: &[usize], bits: &[f64]) {
    let mut s = String::new();
    for (st, b) in starts.iter().zip(bits) {
        s.push_str(&format!("{st}\t{b:?}\n"));
    }
    std::fs::write(path, s).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
}

fn read_win(path: &Path) -> Vec<f64> {
    let s = std::fs::read_to_string(path).unwrap_or_else(|e| die(&format!("{}: {e} (run ke score first)", path.display())));
    s.lines().map(|l| l.split('\t').nth(1).and_then(|v| v.parse().ok()).unwrap_or_else(|| die("bad line"))).collect()
}

fn forms(e: &Escape, c: usize) -> String {
    let f = |d: DiscForm| match d {
        DiscForm::Modified => "m",
        DiscForm::Plain => "plain",
        DiscForm::Half => "half",
        DiscForm::OutOfRange => "plain-out-of-range",
    };
    let raw = f(e.disc_raw[c].form);
    let cont: Vec<&str> = e.disc_cont[..c].iter().map(|d| f(d.form)).collect();
    format!("raw{c}:{raw} cont0..{}:{}", c.saturating_sub(1), cont.join(","))
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let out = PathBuf::from(arg(&a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    let score_path = PathBuf::from(arg(&a, "--score").unwrap_or(SCORE.into()));
    let train_path = PathBuf::from(arg(&a, "--train").unwrap_or(TRAIN.into()));
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let score = Text::score(&score_path);
            let train = Text::valid(&train_path);
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let tab = ntable::count_mode(&train, Mode::First(FIRST), 8);
            let esc = Escape::new(&tab);
            let mut all = true;
            let mut vals = Vec::new();
            for c in 0..=8 {
                let (mut same, mut bits) = (0usize, Vec::new());
                for &s in &starts {
                    let w = esc.window_bits(Reading::W, &score.bytes, s, c);
                    let k = ntable::window_bits(&tab, &score.bytes, s, c);
                    same += w.iter().zip(&k).filter(|(x, y)| x.to_bits() == y.to_bits()).count();
                    bits.push(ntable::mean(&w));
                }
                let v = format!("{:.4}", avg(&bits));
                let ok = v == KN_FIRST[c] && same == 400 * 128;
                all &= ok;
                println!(
                    "c={c}: (W) {v} ({:.9}); KN printed {}; {same} of 51200 predictions equal to ntable's own bit for bit",
                    avg(&bits),
                    KN_FIRST[c]
                );
                vals.push(v);
            }
            if all {
                println!("KN reproduced: yes: {}", vals.join(", "));
            } else {
                println!("KN reproduced: NO: {}; STOP", vals.join(", "));
                std::process::exit(3);
            }
        }
        Some("score") => {
            let score = Text::score(&score_path);
            let train = Text::valid(&train_path);
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            println!(
                "counted_on\tcontext\treading\tbits\tkn_less_reading\tse\tratio\tentries\tbytes_held\tadded_entries\tadded_bytes\tdist_seconds\tdiscounts"
            );
            for (mode, tag, cs) in cells() {
                let cmax = *cs.iter().max().unwrap();
                let t0 = Instant::now();
                let tab: NTable = ntable::count_mode(&train, mode, cmax);
                let esc = Escape::new(&tab);
                println!(
                    "# counted {} to {cmax} bytes with continuation counts in {:.1} s; continuation entries at lengths 0 to {}: {}",
                    mode.name(),
                    t0.elapsed().as_secs_f64(),
                    cmax - 1,
                    esc.cont_entries()
                );
                for &c in &cs {
                    let mut wbits: Vec<f64> = Vec::new();
                    for r in Reading::ALL {
                        let t1 = Instant::now();
                        let bits: Vec<f64> =
                            starts.iter().map(|&s| ntable::mean(&esc.window_bits(r, &score.bytes, s, c))).collect();
                        let secs = t1.elapsed().as_secs_f64();
                        write_win(&win_path(&out, tag, c, r), &starts, &bits);
                        if r == Reading::W {
                            wbits = bits.clone();
                        }
                        let (m, se, q) = if r == Reading::W { (0.0, 0.0, 0.0) } else { ntable::paired(&wbits, &bits) };
                        let (ae, ab) = if r == Reading::K && c > 0 {
                            let ct = esc.cont_table(c);
                            (ct.entries(c - 1), ntable::packed_size(&ct, c - 1))
                        } else {
                            (0, 0)
                        };
                        let disc = if r == Reading::K { forms(&esc, c) } else { "-".into() };
                        println!(
                            "{}\t{c}\t{}\t{:.4}\t{m:.4}\t{se:.4}\t{q:.2}\t{}\t{}\t{ae}\t{ab}\t{secs:.2}\t{disc}",
                            mode.name(),
                            r.tag(),
                            avg(&bits),
                            tab.entries(c),
                            ntable::packed_size(&tab, c)
                        );
                    }
                }
                for (l, d) in esc.disc_raw.iter().enumerate() {
                    println!("# {} raw length {l}: n1..n4 {:?}, D {:?}, {:?}", mode.name(), d.n, d.d, d.form);
                }
                for (l, d) in esc.disc_cont.iter().enumerate() {
                    println!("# {} continuation length {l}: n1..n4 {:?}, D {:?}, {:?}", mode.name(), d.n, d.d, d.form);
                }
            }
            println!("# per-window bits in {}/win/<counted>_c<c>_<reading>.txt: start, bits (f64, round trip)", out.display());
        }
        Some("paired") => {
            println!("counted_on\tcontext\treading\tbits\tkn_less_reading\tse\tratio\tover_three_se\tfile_sha256");
            let mut bar = Vec::new();
            for (mode, tag, cs) in cells() {
                for &c in &cs {
                    let w = read_win(&win_path(&out, tag, c, Reading::W));
                    assert_eq!(w.len(), 400);
                    for r in [Reading::C, Reading::D, Reading::K] {
                        let p = win_path(&out, tag, c, r);
                        let b = read_win(&p);
                        let (m, se, q) = ntable::paired(&w, &b);
                        let over = m > 0.0 && q > 3.0;
                        let sha = sha256::hex(&std::fs::read(&p).unwrap());
                        println!(
                            "{}\t{c}\t{}\t{:.4}\t{m:.4}\t{se:.4}\t{q:.2}\t{}\t{sha}",
                            mode.name(),
                            r.tag(),
                            avg(&b),
                            if over { "over three standard errors" } else { "not over three standard errors" }
                        );
                        if tag == "first3072000" && c == 5 {
                            bar.push((r, avg(&b), avg(&w), m, se, q, over));
                        }
                    }
                }
            }
            let mut met = Vec::new();
            for (r, b, w, m, se, q, over) in bar {
                println!(
                    "KE bar: reading {} at c=5 on the first 3,072,000 bytes: {b:.4} bits; KN's reading {w:.4}; KN's less the reading {m:.4} +- {se:.4}; ratio {q:.2}; bar (ratio over 3): {}",
                    r.tag(),
                    if over { "MET" } else { "MISSED" }
                );
                if over {
                    met.push(r.tag());
                }
            }
            if met.is_empty() {
                println!("KE bar: MISSED by all three");
            } else {
                println!("KE bar: MET by {}", met.join(", "));
            }
        }
        Some("pursuit") => {
            let score = Text::score(&score_path);
            let train = Text::valid(&train_path);
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let r = match arg(&a, "--reading").as_deref().unwrap_or("K") {
                "C" => Reading::C,
                "D" => Reading::D,
                "K" => Reading::K,
                _ => die("--reading C | D | K"),
            };
            let budgets = [
                ("4.4 MB", std::fs::metadata(ARM_A).map(|m| m.len() as usize).unwrap_or(4_400_248)),
                ("12.8 MB", std::fs::metadata(ARM_B).map(|m| m.len() as usize).unwrap_or(12_804_360)),
            ];
            let t0 = Instant::now();
            let whole = ntable::count_mode(&train, Mode::Whole, 8);
            println!("# counted the whole file to 8 bytes in {:.1} s; reading {} ({}) beside KN's (W)", t0.elapsed().as_secs_f64(), r.tag(), r.name());
            println!("context\tcut\tentries\tbytes_held\tadded_bytes\tbytes_with_added\tkn_bits\treading_bits\tkn_less_reading\tse\tratio");
            let bits_of = |e: &Escape, rd: Reading, c: usize| -> Vec<f64> {
                starts.iter().map(|&s| ntable::mean(&e.window_bits(rd, &score.bytes, s, c))).collect()
            };
            for c in 5..=8usize {
                let full = whole.upto(c);
                let mut rows: Vec<(String, NTable)> = vec![("uncut".into(), full.clone())];
                for (name, b) in budgets {
                    let (t, m) = ntable::cut(&full, c, b);
                    rows.push((format!("by entries to {name} ({b} bytes), {m} entries removed"), t));
                }
                for (name, b) in budgets {
                    let (t, m) = cut_contexts(&full, c, b);
                    rows.push((format!("by contexts to {name} ({b} bytes), {m} contexts removed"), t));
                }
                let row = |name: &str, t: &NTable| {
                    let e = Escape::new(t);
                    let w = bits_of(&e, Reading::W, c);
                    let k = bits_of(&e, r, c);
                    let (m, se, q) = ntable::paired(&w, &k);
                    let held = ntable::packed_size(t, c);
                    let added = if r == Reading::K { ntable::packed_size(&e.cont_table(c), c - 1) } else { 0 };
                    println!(
                        "{c}\t{name}\t{}\t{held}\t{added}\t{}\t{:.4}\t{:.4}\t{m:.4}\t{se:.4}\t{q:.2}",
                        t.entries(c),
                        held + added,
                        avg(&w),
                        avg(&k)
                    );
                };
                for (name, t) in &rows {
                    row(name, t);
                }
                drop(rows);
                // (K) holds its continuation counts too: the cut by contexts whose table and continuation counts
                // together fit the budget, the table's own budget found by bisection on whole bytes.
                if r == Reading::K {
                    for (name, b) in budgets {
                        let fits = |bt: usize| -> (bool, NTable) {
                            let (t, _) = cut_contexts(&full, c, bt);
                            let e = Escape::new(&t);
                            let all = ntable::packed_size(&t, c) + ntable::packed_size(&e.cont_table(c), c - 1);
                            drop(e);
                            (all <= b, t)
                        };
                        let (ok, t) = fits(b);
                        let t = if ok {
                            t
                        } else {
                            let (mut lo, mut hi) = (b / 8, b);
                            for _ in 0..14 {
                                let mid = (lo + hi) / 2;
                                if fits(mid).0 {
                                    lo = mid;
                                } else {
                                    hi = mid;
                                }
                            }
                            fits(lo).1
                        };
                        row(&format!("by contexts, table and continuation counts together within {name} ({b} bytes)"), &t);
                    }
                }
            }
        }
        Some("ablate") => {
            // The cause of (K)'s loss on tables cut by contexts: (K) on the cut table with its continuation counts and
            // their discounts taken from the uncut table instead of formed from the cut levels, one thing changed.
            let score = Text::score(&score_path);
            let train = Text::valid(&train_path);
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let budgets = [
                ("4.4 MB", std::fs::metadata(ARM_A).map(|m| m.len() as usize).unwrap_or(4_400_248)),
                ("12.8 MB", std::fs::metadata(ARM_B).map(|m| m.len() as usize).unwrap_or(12_804_360)),
            ];
            let whole = ntable::count_mode(&train, Mode::Whole, 8);
            println!("context\tcut\tkn_bits\tk_cont_of_cut\tk_cont_of_uncut\tuncut_cont_bytes\tkn_less_k_uncut_cont\tse\tratio");
            for c in 5..=8usize {
                let full = whole.upto(c);
                let fe = Escape::new(&full);
                for (name, b) in budgets {
                    let (t, _) = cut_contexts(&full, c, b);
                    let own = Escape::new(&t);
                    let mixed = Escape {
                        table: &t,
                        cont: fe.cont.clone(),
                        disc_raw: own.disc_raw.clone(),
                        disc_cont: fe.disc_cont.clone(),
                    };
                    let bits = |e: &Escape, r: Reading| -> Vec<f64> {
                        starts.iter().map(|&s| ntable::mean(&e.window_bits(r, &score.bytes, s, c))).collect()
                    };
                    let w = bits(&own, Reading::W);
                    let k_own = bits(&own, Reading::K);
                    let k_mix = bits(&mixed, Reading::K);
                    let (m, se, q) = ntable::paired(&w, &k_mix);
                    println!(
                        "{c}\tby contexts to {name} ({b} bytes)\t{:.4}\t{:.4}\t{:.4}\t{}\t{m:.4}\t{se:.4}\t{q:.2}",
                        avg(&w),
                        avg(&k_own),
                        avg(&k_mix),
                        ntable::packed_size(&fe.cont_table(c), c - 1)
                    );
                }
            }
        }
        _ => die("subcommand: reproduce | score | paired | pursuit [--reading C|D|K] | ablate"),
    }
}

/// The cut by whole contexts of lane/kn at 52676540 (`ntable::cut_contexts`, which this lane's tree does not hold),
/// copied unchanged but for the paths: contexts of length 1 to `c` are removed smallest `n(s)` first, then longest
/// first, then by place, the shortest prefix of that order that brings the packed file to `budget` bytes or under.
fn cut_contexts(t: &NTable, c: usize, budget: usize) -> (NTable, usize) {
    let mut order: Vec<(u64, u8, u32, u32)> = Vec::new();
    for l in 1..=c {
        for (i, &n) in t.levels[l].total.iter().enumerate() {
            order.push((n, (CMAX - l) as u8, l as u32, i as u32));
        }
    }
    order.sort_unstable();
    let mut gone_at: Vec<Vec<u32>> = t.levels[..=c].iter().map(|lev| vec![u32::MAX; lev.ctx.len()]).collect();
    for (r, &(_, _, l, i)) in order.iter().enumerate() {
        gone_at[l as usize][i as usize] = r as u32;
    }
    let keeps = |l: usize, i: usize, m: usize| gone_at[l][i] == u32::MAX || gone_at[l][i] as usize >= m;
    let shapes_at = |m: usize| -> Vec<LevelShape> {
        (0..=c)
            .map(|l| {
                let lev = &t.levels[l];
                let mut s = LevelShape::default();
                for i in 0..lev.ctx.len() {
                    if keeps(l, i, m) {
                        let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                        s.nctx += 1;
                        s.npairs += b - a;
                        s.max_total = s.max_total.max(lev.total[i]);
                        s.max_count = s.max_count.max(lev.count[a..b].iter().copied().max().unwrap_or(0) as u64);
                    }
                }
                s
            })
            .collect()
    };
    let (mut lo, mut hi) = (0usize, order.len());
    while lo < hi {
        let mid = (lo + hi) / 2;
        if ntable::layout(&shapes_at(mid)).1 <= budget {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let m = lo;
    let levels = (0..=c)
        .map(|l| {
            let lev = &t.levels[l];
            let mut kept = Level::default();
            for i in 0..lev.ctx.len() {
                if keeps(l, i, m) {
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[a..b]);
                    kept.count.extend_from_slice(&lev.count[a..b]);
                }
            }
            kept.start.push(kept.byte.len() as u32);
            kept
        })
        .collect();
    (NTable { levels }, m)
}

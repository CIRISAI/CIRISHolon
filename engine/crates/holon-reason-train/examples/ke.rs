//! R38, line KE of REASON.md part 6.3: the counted tables of KN read four ways ([`nescape`]) on ORIGIN-1's 400
//! scoring windows, KN's protocol (128 predictions a window, the context cut at the window's first byte).
//!
//! ```text
//! ke reproduce [--out DIR]   KN's nine values at 0 to 8 bytes on the first 3,072,000 bytes, through (W)
//! ke score     [--out DIR]   every cell: the four readings, per-window bits written to DIR/win/
//! ke paired    [--out DIR]   KN's reading less each reading, window by window, from DIR/win/; the bar's lines
//! ```
//! Texts: `--train PATH` (TinyStories-valid, checked by digest), `--score PATH` (ORIGIN-1's scoring text, checked by
//! digest). DIR defaults to /home/user/runs/ke. Nothing is counted on the scoring text.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::{DiscForm, Escape, Reading};
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::sha256;
use holon_reason_train::train::score_starts;
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/ke";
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
        _ => die("subcommand: reproduce | score | paired"),
    }
}

//! R51, line KL of REASON.md part 6.3: the counted table on seven scripts ([`kl`]). U1's training text counted as its
//! UTF-8 bytes at 8 bytes of context, cut by cost within 4,400,248 bytes ([`ncost::build`]), read by reading K with
//! KQ's place rule on John, a script at a time, on the windows of U1's layout ([`kl::windows`]).
//!
//! ```text
//! kl reproduce            KR's cell (TinyStories, C = 8, 4,400,248 bytes) to its ten digits and its per-window
//!                         file's sha256; "reproduced: yes" or STOP
//! kl cells                the row's cell: the seven lines "KL cut8 <script>: ..." and the all-script line, the two
//!                         files written and read back bit for bit, the contexts and entries kept by length
//! kl nobar uncut          no bar: the table uncut (nothing removed), read the same way      (table name uncut8)
//! kl nobar first          no bar: counted on the first 438,857 bytes of each script's block, cut the same way (first8)
//! kl nobar alone          no bar: a table for each script alone within 4,400,248 bytes (alone8)
//! kl nobar seventh        no bar: a table for each script alone within 628,606 bytes (seventh8)
//! kl nobar stream         no bar: the cut table read on John as a stream a script (stream8)
//! ```
//! Texts by digest: `--train`, `--held`, `--blocks` (defaults under /home/user/data/u1). Outputs under `--out DIR`
//! (default /home/user/runs/kl). The held text is never counted.

use holon_reason_train::data::Text;
use holon_reason_train::kl::{self, Reader, Row, Sum};
use holon_reason_train::ncost;
use holon_reason_train::nprune::{self, Kq, KqFiles};
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::sha256;
use holon_reason_train::train::score_starts;
use holon_reason_train::u1;
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/u1/u1_train.txt";
const HELD: &str = "/home/user/data/u1/u1_held.txt";
const BLOCKS: &str = "/home/user/data/u1/u1_blocks.tsv";
const OUT: &str = "/home/user/runs/kl";
const STORIES: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const KR8_SHA: &str = "132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661";
const B44: usize = 4_400_248;
const B7: usize = 628_606;
const FIRST: usize = 438_857;
const C: usize = 8;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kl: {msg}");
    std::process::exit(2)
}

fn read_by_digest(path: &str, want: &str) -> Vec<u8> {
    let b = std::fs::read(path).unwrap_or_else(|e| die(&format!("{path}: {e}")));
    let got = sha256::hex(&b);
    if got != want {
        die(&format!("{path}: sha256 {got}, expected {want}"));
    }
    b
}

fn peak_kb() -> String {
    std::fs::read_to_string("/proc/self/status")
        .ok()
        .and_then(|s| s.lines().find(|l| l.starts_with("VmHWM:")).map(|l| l.split_whitespace().nth(1).unwrap_or("?").to_string()))
        .unwrap_or_else(|| "?".into())
}

struct U1 {
    train: Vec<u8>,
    held: Vec<u8>,
    train_rows: Vec<Row>,
    held_rows: Vec<Row>,
    out: PathBuf,
}

fn u1_texts(a: &[String]) -> U1 {
    let train = read_by_digest(&arg(a, "--train").unwrap_or(TRAIN.into()), u1::TRAIN_SHA256);
    let held = read_by_digest(&arg(a, "--held").unwrap_or(HELD.into()), u1::HELD_SHA256);
    let tsv = read_by_digest(&arg(a, "--blocks").unwrap_or(BLOCKS.into()), u1::BLOCKS_SHA256);
    let tsv = String::from_utf8(tsv).unwrap_or_else(|e| die(&e.to_string()));
    let train_rows = kl::blocks(&tsv, "train", &train).unwrap_or_else(|e| die(&format!("train blocks: {e}")));
    let held_rows = kl::blocks(&tsv, "held", &held).unwrap_or_else(|e| die(&format!("held blocks: {e}")));
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    println!(
        "# texts: {} ({} bytes, sha256 {}), {} ({} bytes, sha256 {}), {} (sha256 {}); blocks checked against the files: 7 + 7",
        arg(a, "--train").unwrap_or(TRAIN.into()),
        train.len(),
        u1::TRAIN_SHA256,
        arg(a, "--held").unwrap_or(HELD.into()),
        held.len(),
        u1::HELD_SHA256,
        arg(a, "--blocks").unwrap_or(BLOCKS.into()),
        u1::BLOCKS_SHA256
    );
    U1 { train, held, train_rows, held_rows, out }
}

fn block<'a>(text: &'a [u8], r: &Row) -> &'a [u8] {
    &text[r.offset..r.offset + r.bytes]
}

/// The per-script sums of one reader on John.
fn read_script<R: Reader>(r: &R, u: &U1, k: usize, stream: bool) -> Vec<Sum> {
    let b = block(&u.held, &u.held_rows[k]);
    let s = std::str::from_utf8(b).expect("a block is UTF-8 (checked)");
    kl::window_sums(r, b, &kl::windows(s), stream)
}

/// Prints a table's seven lines and its all-script line, writes the per-window files; returns the lines.
fn print_lines(u: &U1, table: &str, per: &[Vec<Sum>]) -> Vec<String> {
    let mut lines = Vec::new();
    let mut all = Vec::new();
    for (k, sums) in per.iter().enumerate() {
        let script = &u.held_rows[k].script;
        let l = kl::line(table, script, sums);
        let txt = kl::win_text(sums);
        let path = u.out.join("win").join(format!("{table}_{script}.txt"));
        std::fs::write(&path, &txt).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
        println!("{l}");
        println!("#   per-window file {} sha256 {}", path.display(), sha256::hex(txt.as_bytes()));
        lines.push(l);
        all.extend_from_slice(sums);
    }
    let l = kl::line(table, "all", &all);
    println!("{l}");
    lines.push(l);
    lines
}

fn kept(name: &str, kq: &Kq) {
    let f: Vec<String> = kq.first.levels.iter().enumerate().map(|(l, v)| format!("{l}: {} / {}", v.ctx.len(), v.entries())).collect();
    let p: Vec<String> = kq.plain.levels.iter().enumerate().map(|(l, v)| format!("{l}: {} / {}", v.ctx.len(), v.entries())).collect();
    println!("# {name}: first file, contexts / entries kept by length: {}", f.join("; "));
    println!("# {name}: second file, contexts / entries by length: {}", p.join("; "));
}

/// KR's cut of `t` within `budget`: the reading and the two files' bytes.
fn cut(t: &NTable, budget: usize) -> (Kq, usize, usize, usize) {
    let k = ncost::build(t, budget).unwrap_or_else(|e| die(&e));
    (k.built.kq, k.built.first_bytes, k.built.plain_bytes, k.built.m)
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let t0 = Instant::now();
    println!("# command: {}", a.join(" "));
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let score = Text::score(Path::new(SCORE));
            let train = Text::valid(Path::new(STORIES));
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let t = ntable::count_mode(&train, Mode::Whole, C);
            let (kq, fb, pb, _) = cut(&t, B44);
            let win: Vec<f64> = starts.iter().map(|&s| ntable::mean(&kq.window_bits(&score.bytes, s))).collect();
            let mut txt = String::new();
            for (st, b) in starts.iter().zip(&win) {
                txt.push_str(&format!("{st}\t{b:?}\n"));
            }
            let bits = win.iter().sum::<f64>() / win.len() as f64;
            let sha = sha256::hex(txt.as_bytes());
            let checks = [
                ("bits", format!("{bits:.10}"), "1.2563829097".to_string()),
                ("per-window sha256", sha, KR8_SHA.to_string()),
            ];
            let mut ok = true;
            for (what, got, want) in &checks {
                ok &= got == want;
                println!("KR C=8 within 4,400,248 bytes, {what}: {got}; KR's {want}; {}", if got == want { "equal" } else { "DIFFERENT" });
            }
            println!("# files {fb} + {pb} bytes; {:.1} s; peak {} kB", t0.elapsed().as_secs_f64(), peak_kb());
            if ok {
                println!("reproduced: yes");
            } else {
                println!("reproduced: NO; STOP");
                std::process::exit(3);
            }
        }
        Some("cells") => {
            let u = u1_texts(&a);
            let t = kl::count_train(&u.train, &u.held, C).unwrap_or_else(|e| die(&e));
            println!("# counted u1_train.txt to {C} bytes: {} bytes at length 0 ({:.1} s)", t.levels[0].total.iter().sum::<u64>(), t0.elapsed().as_secs_f64());
            let (kq, fb, pb, m) = cut(&t, B44);
            println!("# cut by cost within {B44} bytes: {m} contexts removed ({:.1} s)", t0.elapsed().as_secs_f64());
            let first = ntable::pack(&kq.first, kq.c);
            let plain = ntable::pack(&kq.plain, kq.plain.order());
            if first.len() != fb || plain.len() != pb {
                die(&format!("the packed files hold {} + {} bytes, the cut formed {fb} + {pb}", first.len(), plain.len()));
            }
            let (pf, pp) = (u.out.join("kl_cut8_first.knt"), u.out.join("kl_cut8_plain.knt"));
            std::fs::write(&pf, &first).unwrap_or_else(|e| die(&e.to_string()));
            std::fs::write(&pp, &plain).unwrap_or_else(|e| die(&e.to_string()));
            println!("# file {} {} bytes sha256 {}", pf.display(), first.len(), sha256::hex(&first));
            println!("# file {} {} bytes sha256 {}", pp.display(), plain.len(), sha256::hex(&plain));
            println!("# the two files together: {} bytes (budget {B44})", first.len() + plain.len());
            kept("cut8", &kq);
            let per: Vec<Vec<Sum>> = (0..7).map(|k| read_script(&kq, &u, k, false)).collect();
            // the check: the same bits again from the two files read back, by the reader in place
            let back = KqFiles::open(std::fs::read(&pf).unwrap(), std::fs::read(&pp).unwrap()).unwrap_or_else(|e| die(&e));
            let mut same = true;
            for k in 0..7 {
                let again = read_script(&back, &u, k, false);
                let eq = again.len() == per[k].len() && again.iter().zip(&per[k]).all(|(x, y)| x.chars == y.chars && x.start == y.start && x.bits.to_bits() == y.bits.to_bits());
                println!("# {}: the two files read back give the bits of the table in memory bit for bit: {}", u.held_rows[k].script, if eq { "yes" } else { "NO" });
                same &= eq;
            }
            print_lines(&u, "cut8", &per);
            println!("# read back: {}; {:.1} s; peak {} kB", if same { "equal" } else { "DIFFERENT" }, t0.elapsed().as_secs_f64(), peak_kb());
            if !same {
                std::process::exit(3);
            }
        }
        Some("nobar") => {
            let u = u1_texts(&a);
            let which = a.get(2).map(|s| s.as_str()).unwrap_or("");
            match which {
                "uncut" => {
                    let t = kl::count_train(&u.train, &u.held, C).unwrap_or_else(|e| die(&e));
                    let kc = nprune::k_counts(&t);
                    let none: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
                    let kq = nprune::cut_with(&t, &kc, &none);
                    let (fb, pb) = (ntable::packed_size(&kq.first, kq.c), ntable::packed_size(&kq.plain, kq.plain.order()));
                    println!("# uncut8: nothing removed; files {fb} + {pb} = {} bytes", fb + pb);
                    kept("uncut8", &kq);
                    let per: Vec<Vec<Sum>> = (0..7).map(|k| read_script(&kq, &u, k, false)).collect();
                    print_lines(&u, "uncut8", &per);
                }
                "first" => {
                    let segs: Vec<&[u8]> = u.train_rows.iter().map(|r| &block(&u.train, r)[..FIRST]).collect();
                    let total: usize = segs.iter().map(|s| s.len()).sum();
                    let t = ntable::count(&segs, 0, C);
                    println!("# first8: counted the first {FIRST} bytes of each of the 7 training blocks, each a segment of its own: {total} bytes");
                    let (kq, fb, pb, m) = cut(&t, B44);
                    println!("# first8: cut by cost within {B44} bytes: {m} contexts removed; files {fb} + {pb} = {} bytes", fb + pb);
                    kept("first8", &kq);
                    let per: Vec<Vec<Sum>> = (0..7).map(|k| read_script(&kq, &u, k, false)).collect();
                    print_lines(&u, "first8", &per);
                }
                "alone" | "seventh" => {
                    let (name, budget) = if which == "alone" { ("alone8", B44) } else { ("seventh8", B7) };
                    let mut per = Vec::new();
                    for k in 0..7 {
                        let b = block(&u.train, &u.train_rows[k]);
                        let t = ntable::count(&[b], 0, C);
                        match ncost::build(&t, budget) {
                            Ok(kb) => {
                                let (fb, pb, m) = (kb.built.first_bytes, kb.built.plain_bytes, kb.built.m);
                                println!("# {name} {}: counted its training block alone ({} bytes), cut by cost within {budget} bytes: {m} contexts removed; files {fb} + {pb} = {} bytes", u.train_rows[k].script, b.len(), fb + pb);
                                per.push(Some(read_script(&kb.built.kq, &u, k, false)));
                            }
                            Err(e) => {
                                let pb = ntable::packed_size(&t.upto(nprune::PLAIN_MAX), nprune::PLAIN_MAX);
                                println!("# {name} {}: counted its training block alone ({} bytes); no cut within {budget} bytes: {e} (the second file, plain counts at 0 to 3 bytes, never cut, holds {pb} bytes alone); left out, and no all-script line", u.train_rows[k].script, b.len());
                                per.push(None);
                            }
                        }
                    }
                    if per.iter().all(|p| p.is_some()) {
                        let per: Vec<Vec<Sum>> = per.into_iter().map(|p| p.unwrap()).collect();
                        print_lines(&u, name, &per);
                    } else {
                        for (k, p) in per.iter().enumerate() {
                            if let Some(sums) = p {
                                let script = &u.held_rows[k].script;
                                let txt = kl::win_text(sums);
                                let path = u.out.join("win").join(format!("{name}_{script}.txt"));
                                std::fs::write(&path, &txt).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
                                println!("{}", kl::line(name, script, sums));
                                println!("#   per-window file {} sha256 {}", path.display(), sha256::hex(txt.as_bytes()));
                            }
                        }
                    }
                }
                "stream" => {
                    let t = kl::count_train(&u.train, &u.held, C).unwrap_or_else(|e| die(&e));
                    let (kq, fb, pb, _) = cut(&t, B44);
                    println!("# stream8: the cut8 table (files {fb} + {pb} bytes) read on John as a stream a script, the history from the block's first byte");
                    let per: Vec<Vec<Sum>> = (0..7).map(|k| read_script(&kq, &u, k, true)).collect();
                    print_lines(&u, "stream8", &per);
                }
                _ => die("nobar uncut | first | alone | seventh | stream"),
            }
            println!("# {:.1} s; peak {} kB", t0.elapsed().as_secs_f64(), peak_kb());
        }
        _ => die("subcommand: reproduce | cells | nobar uncut|first|alone|seventh|stream"),
    }
}

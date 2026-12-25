//! R45, line KR of REASON.md part 6.3: the counted table cut by cost ([`ncost`]): contexts removed in the order of
//! `cost(s) / bytes(s)`, formed once on the uncut table, with KQ's returns, discounts, second file and place rule
//! ([`nprune::build_with_order`]); scored on ORIGIN-1's 400 windows, KN's protocol (128 predictions a window, the
//! context cut at the window's first byte).
//!
//! ```text
//! kr reproduce                    KQ's C = 8 cell within 4,400,248 bytes to its ten digits, its files, its entries and
//!                                 its per-window file; "reproduced: yes" or STOP
//! kr cost --c C                   the cost's summary by length
//! kr read --c C --budget B        one cell of KR beside KQ's on the whole file
//! kr bar                          the cells C = 6, 7, 8 within 4,400,248 bytes against KQ's C = 8 cell
//! kr nobar128                     no bar: C = 6, 7, 8 within 12,804,360 bytes beside KQ's cells there
//! kr share                        no bar: the contexts both orders keep at each length, and the bits by place band
//! kr reform                       no bar: the cost formed again after each tenth of the removals, C = 8, 4,400,248 bytes
//! kr held --c C --budget B        R48, KU's ablation (`held/held.rs`): KR's cell on the counted text with the second
//!   [--alone-win F --alone-sha256 H]  file held to TinyStories-valid's, the first file cut by cost within B less the
//!   [--full-win F --full-sha256 H]    held file's bytes; with --alone-win the bar's line against the file-alone cell,
//!                                 with --full-win the no-bar line against the counted text's own cell, each also over
//!                                 the windows not found whole in the counted text
//! ```
//! Texts: `--train PATH`, `--score PATH`, checked by digest; `--train PATH --train-sha256 HEX` counts any text named by its
//! digest (R48, KU; `text_arg/text_arg.rs`), refused before anything is counted when its sha256 differs. Outputs under `--out DIR` (default /home/user/runs/kr).
//! Nothing is counted on the scoring text.

use holon_reason_train::data::Text;
use holon_reason_train::ncost;
use holon_reason_train::nescape::{Disc, DiscForm};
use holon_reason_train::nprune::{self, Built};
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::sha256;
use holon_reason_train::train::score_starts;
use std::path::{Path, PathBuf};

#[path = "text_arg/text_arg.rs"]
mod text_arg;
#[path = "held/held.rs"]
mod held;
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/kr";
const KQWIN: &str = "/home/user/runs/kq/win";
const KQ8_SHA: &str = "fbf078879a95f2eb60eefa8aa998bc453c1785f9632b70d546e187fb328c402b";
const B44: usize = 4_400_248;
const B128: usize = 12_804_360;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kr: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

struct Cx {
    train: Text,
    /// `None` for TinyStories-valid; the file name of a text named by its digest (`--train PATH --train-sha256 HEX`).
    named: Option<String>,
    score: Text,
    starts: Vec<usize>,
    out: PathBuf,
}

fn cx(a: &[String]) -> Cx {
    let (train, named) = text_arg::train_text(arg(a, "--train"), arg(a, "--train-sha256"), TRAIN).unwrap_or_else(|e| die(&e));
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    let score = Text::score(Path::new(&arg(a, "--score").unwrap_or(SCORE.into())));
    let starts = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    Cx { train, named, score, starts, out }
}

impl Cx {
    /// What the table is counted on, as a line names it: "whole file" for TinyStories-valid, as before.
    fn label(&self) -> String {
        match &self.named {
            None => "whole file".to_string(),
            Some(n) => format!("{n} ({} bytes)", self.train.bytes.len()),
        }
    }
    /// A cell name as a per-window file's tag: spaces dropped, as before; a named text by its file name.
    fn tag_for(&self, name: &str) -> String {
        match &self.named {
            Some(n) if name == self.label() => text_arg::tag_of(n),
            _ => name.replace(' ', ""),
        }
    }
}

fn win_text(starts: &[usize], vals: &[f64]) -> String {
    let mut s = String::new();
    for (st, b) in starts.iter().zip(vals) {
        s.push_str(&format!("{st}\t{b:?}\n"));
    }
    s
}

/// Writes one line a window (start, value as f64 round trip) and returns the file's sha256.
fn write_win(path: &Path, starts: &[usize], vals: &[f64]) -> String {
    let s = win_text(starts, vals);
    std::fs::write(path, &s).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
    sha256::hex(s.as_bytes())
}

/// A per-window file of KQ's, checked by its digest when one is given.
fn read_win(path: &str, sha: Option<&str>) -> Vec<f64> {
    let s = std::fs::read_to_string(path).unwrap_or_else(|e| die(&format!("{path}: {e}")));
    if let Some(want) = sha {
        let got = sha256::hex(s.as_bytes());
        if got != want {
            die(&format!("{path}: sha256 {got}, not {want}"));
        }
    }
    s.lines().map(|l| l.split('\t').nth(1).unwrap().parse::<f64>().unwrap()).collect()
}

fn form(d: &Disc) -> &'static str {
    match d.form {
        DiscForm::Modified => "modified",
        DiscForm::Plain => "plain",
        DiscForm::Half => "half",
        DiscForm::OutOfRange => "plain (out of range)",
    }
}

fn discs(ds: &[Disc]) -> String {
    ds.iter()
        .enumerate()
        .map(|(l, d)| format!("{l}: {} n1..n4 {:?} D [{:.6}, {:.6}, {:.6}]", form(d), d.n, d.d[0], d.d[1], d.d[2]))
        .collect::<Vec<_>>()
        .join("; ")
}

/// A cell: what was cut, each window's 128 bits, the removed set.
struct Cell {
    who: &'static str,
    c: usize,
    budget: usize,
    place: Vec<Vec<f64>>,
    first_bytes: usize,
    plain_bytes: usize,
    entries: (usize, usize),
    m: usize,
    removed_at: Vec<usize>,
    disc: String,
    disc_plain: String,
    mask: Vec<Vec<bool>>,
}

impl Cell {
    fn win(&self) -> Vec<f64> {
        self.place.iter().map(|w| ntable::mean(w)).collect()
    }
    fn bits(&self) -> f64 {
        avg(&self.win())
    }
    fn total(&self) -> usize {
        self.first_bytes + self.plain_bytes
    }
}

fn cell_of(cx: &Cx, t: &NTable, who: &'static str, budget: usize, b: Built, order: &[(u64, u8, u32, u32)]) -> Cell {
    let c = t.order();
    let place = cx.starts.iter().map(|&s| b.kq.window_bits(&cx.score.bytes, s)).collect();
    let mask = nprune::removed_mask(t, c, &nprune::ranks(t, c, order), b.m);
    Cell {
        who,
        c,
        budget,
        place,
        first_bytes: b.first_bytes,
        plain_bytes: b.plain_bytes,
        entries: (b.kq.entries(), b.kq.plain.entries(b.kq.plain.order())),
        m: b.m,
        removed_at: b.removed_at,
        disc: discs(&b.kq.disc),
        disc_plain: discs(&b.kq.disc_plain),
        mask,
    }
}

fn kr_cell(cx: &Cx, t: &NTable, budget: usize) -> Cell {
    let k = ncost::build(t, budget).unwrap_or_else(|e| die(&e));
    let order = k.order;
    cell_of(cx, t, "KR", budget, k.built, &order)
}

fn kq_cell(cx: &Cx, t: &NTable, budget: usize) -> Cell {
    let order = nprune::context_order(t, t.order());
    let b = nprune::build_with_order(t, budget, &order).unwrap_or_else(|e| die(&e));
    cell_of(cx, t, "KQ", budget, b, &order)
}

fn print_cell(cx: &Cx, c: &Cell, beside: Option<&[usize]>) {
    let tag = format!("{}_{}_c{}_b{}", c.who.to_lowercase(), cx.tag_for(&cx.label()), c.c, c.budget);
    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &c.win());
    println!(
        "{} cell: counted on {}, C={}, within {} bytes: {:.4} bits ({:.10}); files {} + {} = {} bytes; entries {} (first file) + {} (second); contexts removed {} (lengths 1..{}: {:?})",
        c.who,
        cx.label(),
        c.c,
        c.budget,
        c.bits(),
        c.bits(),
        c.first_bytes,
        c.plain_bytes,
        c.total(),
        c.entries.0,
        c.entries.1,
        c.m,
        c.c,
        &c.removed_at[1..]
    );
    if let Some(kq) = beside {
        println!("  KQ's contexts removed at the same C and budget (lengths 1..{}): {:?}", c.c, &kq[1..]);
    }
    println!("  first file's discounts by length: {}", c.disc);
    println!("  second file's discounts by length: {}", c.disc_plain);
    println!("  per-window bits: {}/win/{tag}.txt sha256 {sha}", cx.out.display());
}

fn band(w: &[f64], lo: usize, hi: usize) -> f64 {
    w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64
}

fn bands(name: &str, p: &[Vec<f64>]) {
    let bs = [(1usize, 8usize), (9, 32), (33, 64), (65, 128)];
    let ms: Vec<String> =
        bs.iter().map(|&(lo, hi)| format!("{:.4}", avg(&p.iter().map(|w| band(w, lo, hi)).collect::<Vec<_>>()))).collect();
    let g: Vec<f64> = p.iter().map(|w| band(w, 9, 32) - band(w, 65, 128)).collect();
    println!("{name}\t{}\t{:.4}", ms.join("\t"), avg(&g));
}

fn quantile(sorted: &[f64], q: f64) -> f64 {
    if sorted.is_empty() {
        return f64::NAN;
    }
    sorted[((sorted.len() - 1) as f64 * q).round() as usize]
}

fn whole(cx: &Cx, c: usize) -> NTable {
    let t0 = Instant::now();
    let t = ntable::count_mode(&cx.train, Mode::Whole, c);
    println!("# counted the {} to {c} bytes in {:.1} s", cx.label(), t0.elapsed().as_secs_f64());
    t
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let b = nprune::build(&t, B44).unwrap_or_else(|e| die(&e));
            let win: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&b.kq.window_bits(&cx.score.bytes, s))).collect();
            let txt = win_text(&cx.starts, &win);
            let path = format!("{KQWIN}/kq_wholefile_c8_b4400248.txt");
            let want = std::fs::read_to_string(&path).unwrap_or_else(|e| die(&format!("{path}: {e}")));
            let bits = avg(&win);
            let checks = [
                ("bits", format!("{bits:.10}"), "1.3211056221".to_string()),
                ("first file bytes", b.first_bytes.to_string(), "3895896".into()),
                ("second file bytes", b.plain_bytes.to_string(), "504352".into()),
                ("first file entries", b.kq.entries().to_string(), "785386".into()),
                ("second file entries", b.kq.plain.entries(b.kq.plain.order()).to_string(), "67115".into()),
                ("per-window file sha256", sha256::hex(txt.as_bytes()), sha256::hex(want.as_bytes())),
            ];
            let mut ok = true;
            for (what, got, want) in &checks {
                let good = got == want;
                ok &= good;
                println!("KQ C=8 within 4,400,248 bytes, {what}: {got}; KQ's {want}; {}", if good { "equal" } else { "DIFFERENT" });
            }
            if ok {
                println!("reproduced: yes");
            } else {
                println!("reproduced: NO; STOP");
                std::process::exit(3);
            }
        }
        Some("cost") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let t = whole(&cx, c);
            let t0 = Instant::now();
            let (_, cost, bytes, widths) = ncost::order_of(&t);
            println!("# the cost, the bytes and the whole order formed in {:.1} s", t0.elapsed().as_secs_f64());
            println!("# widths of the uncut table's first file by length (key, sum, count): {widths:?}");
            let ratio = ncost::ratio_of(&cost, &bytes);
            println!("length\tcontexts\tcost<0\tbytes=0\tsum of cost (bits)\tcost/bytes quantiles 0, .01, .1, .25, .5, .75, .9, .99, 1");
            for l in 1..=c {
                let n = cost[l].len();
                let neg = cost[l].iter().filter(|&&x| x < 0.0).count();
                let zb = bytes[l].iter().filter(|&&b| b == 0).count();
                let mut r: Vec<f64> = ratio[l].clone();
                r.sort_by(|x, y| x.total_cmp(y));
                let qs: Vec<String> = [0.0, 0.01, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 1.0].iter().map(|&q| format!("{:.6}", quantile(&r, q))).collect();
                println!("{l}\t{n}\t{neg}\t{zb}\t{:.3}\t{}", cost[l].iter().sum::<f64>(), qs.join(" "));
            }
        }
        Some("read") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            let t = whole(&cx, c);
            let kq = kq_cell(&cx, &t, b);
            let kr = kr_cell(&cx, &t, b);
            print_cell(&cx, &kr, Some(&kq.removed_at));
            let (m, se, r) = ntable::paired(&kq.win(), &kr.win());
            println!("  beside KQ at the same C and budget: KQ {:.4} ({:.10}); KQ's less KR {m:.4} +- {se:.4}; ratio {r:.2}", kq.bits(), kq.bits());
        }
        Some("bar") => {
            let cx = cx(&a);
            let kq8 = read_win(&format!("{KQWIN}/kq_wholefile_c8_b4400248.txt"), Some(KQ8_SHA));
            println!("# KQ's least cell, C=8 within 4,400,248 bytes, from its per-window file (sha256 {KQ8_SHA}): {:.10}", avg(&kq8));
            let t8 = whole(&cx, 8);
            let mut met = Vec::new();
            for c in [6usize, 7, 8] {
                let t = t8.upto(c);
                let kq = kq_cell(&cx, &t, B44);
                let kq_at = kq.removed_at.clone();
                drop(kq);
                let cl = kr_cell(&cx, &t, B44);
                print_cell(&cx, &cl, Some(&kq_at));
                let (m, se, r) = ntable::paired(&kq8, &cl.win());
                let ok = m > 0.0 && r > 3.0;
                println!(
                    "KR bar: C={} within 4,400,248 bytes: {:.4} bits (files {} + {} = {} bytes); KQ's least cell 1.3211; KQ's less KR {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
                    c,
                    cl.bits(),
                    cl.first_bytes,
                    cl.plain_bytes,
                    cl.total(),
                    if ok { "MET" } else { "MISSED" }
                );
                if ok {
                    met.push(c.to_string());
                }
            }
            if met.is_empty() {
                println!("KR bar: MISSED");
            } else {
                println!("KR bar: MET by C={}", met.join(", "));
            }
        }
        Some("nobar128") => {
            let cx = cx(&a);
            let t8 = whole(&cx, 8);
            for c in [6usize, 7, 8] {
                let path = format!("{KQWIN}/kq_wholefile_c{c}_b12804360.txt");
                let kqw = read_win(&path, None);
                let t = t8.upto(c);
                let kq_at = {
                    let order = nprune::context_order(&t, c);
                    nprune::build_with_order(&t, B128, &order).unwrap_or_else(|e| die(&e)).removed_at
                };
                let cl = kr_cell(&cx, &t, B128);
                print_cell(&cx, &cl, Some(&kq_at));
                let (m, se, r) = ntable::paired(&kqw, &cl.win());
                println!(
                    "KR no bar: C={c} within 12,804,360 bytes: {:.4} bits (files {} + {} = {} bytes); KQ's cell there {:.4} ({path}, sha256 {}); KQ's less KR {m:.4} +- {se:.4}; ratio {r:.2}",
                    cl.bits(),
                    cl.first_bytes,
                    cl.plain_bytes,
                    cl.total(),
                    avg(&kqw),
                    sha256::hex(&std::fs::read(&path).unwrap())
                );
            }
        }
        Some("share") => {
            let cx = cx(&a);
            let t8 = whole(&cx, 8);
            for c in [6usize, 7, 8] {
                let t = t8.upto(c);
                let kq = kq_cell(&cx, &t, B44);
                let kr = kr_cell(&cx, &t, B44);
                println!("# no bar: C={c} within 4,400,248 bytes: KR {:.10} ({} removed), KQ {:.10} ({} removed); contexts kept at each length", kr.bits(), kr.m, kq.bits(), kq.m);
                println!("length\tcontexts\tkept by KR\tkept by KQ\tkept by both\tboth / KR's\tboth / KQ's");
                for l in 1..=c {
                    let n = t.levels[l].ctx.len();
                    let (mut a1, mut a2, mut both) = (0usize, 0usize, 0usize);
                    for i in 0..n {
                        let (r, q) = (!kr.mask[l][i], !kq.mask[l][i]);
                        a1 += r as usize;
                        a2 += q as usize;
                        both += (r && q) as usize;
                    }
                    let sh = |x: usize, y: usize| if y == 0 { f64::NAN } else { x as f64 / y as f64 };
                    println!("{l}\t{n}\t{a1}\t{a2}\t{both}\t{:.4}\t{:.4}", sh(both, a1), sh(both, a2));
                }
                println!("# no bar: bits by place band, C={c} within 4,400,248 bytes");
                println!("predictor\tm(1..8)\tm(9..32)\tm(33..64)\tm(65..128)\tG");
                bands(&format!("kr_c{c}"), &kr.place);
                bands(&format!("kq_c{c}"), &kq.place);
            }
        }
        Some("reform") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let once = ncost::build(&t, B44).unwrap_or_else(|e| die(&e));
            let m = once.built.m;
            let once_bits = avg(&cx.starts.iter().map(|&s| ntable::mean(&once.built.kq.window_bits(&cx.score.bytes, s))).collect::<Vec<_>>());
            drop(once);
            let t0 = Instant::now();
            let (order, at) = ncost::reformed_order(&t, m, 10);
            println!("# the cost formed again after removals {at:?} (tenths of the {m} the cost formed once removes), in {:.1} s", t0.elapsed().as_secs_f64());
            let b = nprune::build_with_order(&t, B44, &order).unwrap_or_else(|e| die(&e));
            let cl = cell_of(&cx, &t, "KRreform", B44, b, &order);
            print_cell(&cx, &cl, None);
            println!(
                "KR no bar: the cost formed again after each tenth, C=8 within 4,400,248 bytes: {:.4} bits ({:.10}; files {} + {} = {} bytes, {} removed); the cost formed once {:.10} ({m} removed)",
                cl.bits(),
                cl.bits(),
                cl.first_bytes,
                cl.plain_bytes,
                cl.total(),
                cl.m,
                once_bits
            );
            let kq8 = read_win(&format!("{KQWIN}/kq_wholefile_c8_b4400248.txt"), Some(KQ8_SHA));
            let (m2, se, r) = ntable::paired(&kq8, &cl.win());
            println!("  KQ's least cell less it {m2:.4} +- {se:.4}; ratio {r:.2}");
        }
        Some("held") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            // the per-window files to pair with: each named with its digest, read before anything is counted
            let pair_with = |win: &str, sha: &str| -> Option<(String, String, Vec<f64>)> {
                match (arg(&a, win), arg(&a, sha)) {
                    (None, None) => None,
                    (Some(p), Some(h)) => {
                        let s = std::fs::read_to_string(&p).unwrap_or_else(|e| die(&format!("{p}: {e}")));
                        let got = sha256::hex(s.as_bytes());
                        if got != h {
                            die(&format!("{p}: sha256 {got}, not {h}"));
                        }
                        let starts: Vec<usize> = s.lines().map(|l| l.split('\t').next().unwrap().parse().unwrap()).collect();
                        if starts != cx.starts {
                            die(&format!("{p}: its windows are not ORIGIN-1's 400 starts in the reader's order"));
                        }
                        Some((p, h, s.lines().map(|l| l.split('\t').nth(1).unwrap().parse::<f64>().unwrap()).collect()))
                    }
                    _ => die(&format!("{win} PATH and {sha} HEX go together")),
                }
            };
            let alone = pair_with("--alone-win", "--alone-sha256");
            let full = pair_with("--full-win", "--full-sha256");
            let valid = Text::valid(Path::new(TRAIN));
            let pc = c.min(nprune::PLAIN_MAX);
            let hd = held::second_file(&valid, c);
            drop(valid);
            let hpack = ntable::pack(&hd, pc);
            let (hbytes, hsha, hent) = (hpack.len(), sha256::hex(&hpack), hd.entries(pc));
            drop(hpack);
            let t = whole(&cx, c);
            let own = ntable::pack(&t.upto(pc), pc);
            println!(
                "# the second file held: TinyStories-valid's plain counts at lengths 0..{pc}, {hbytes} bytes, entries {hent}, sha256 {hsha}; the {}'s own second file {} bytes, sha256 {}",
                cx.label(),
                own.len(),
                sha256::hex(&own)
            );
            drop(own);
            let k = ncost::order_of(&t).0;
            let built = held::build_held(&t, b, &k, hd).unwrap_or_else(|e| die(&e));
            let cl = cell_of(&cx, &t, "KRheld", b, built, &k);
            drop(t);
            let name = cx.label();
            let tag = format!("krheld_{}_c{}_b{}", cx.tag_for(&name), c, b);
            let path = cx.out.join("win").join(format!("{tag}.txt"));
            let win = cl.win();
            let sha = write_win(&path, &cx.starts, &win);
            println!(
                "KU ablation cell: counted on {}, C={}, cut by cost, the second file held to TinyStories-valid's, within {} bytes: {:.4} bits ({:.10}); files {} + {} = {} bytes (the first file's part {}); entries {} + {}; contexts removed {} (lengths 1..{}: {:?})",
                cx.label(),
                c,
                b,
                cl.bits(),
                cl.bits(),
                cl.first_bytes,
                cl.plain_bytes,
                cl.total(),
                b - hbytes,
                cl.entries.0,
                cl.entries.1,
                cl.m,
                c,
                &cl.removed_at[1..]
            );
            println!("  first file's discounts by length: {}", cl.disc);
            println!("  second file's discounts by length: {}", cl.disc_plain);
            println!("  per-window bits: {} sha256 {sha}", path.display());
            let found = held::found_whole(&cx.train.bytes, &cx.score.bytes, &cx.starts, holon_reason_train::train::T + 1);
            let left: Vec<usize> = (0..win.len()).filter(|&i| !found[i]).collect();
            let idx: Vec<String> = (0..win.len()).filter(|&i| found[i]).map(|i| i.to_string()).collect();
            println!("# windows found whole in {}: {} of {} (0-based: {})", cx.label(), idx.len(), win.len(), idx.join(", "));
            let sub = |v: &[f64]| left.iter().map(|&i| v[i]).collect::<Vec<f64>>();
            if let Some((p, h, aw)) = &alone {
                let (m, se, r) = ntable::paired(aw, &win);
                let met = r > 3.0 && m > 0.0;
                println!("# the file-alone cell: {p} (sha256 {h}), {:.10}", avg(aw));
                println!(
                    "KU ablation bar: C={c} within {b} bytes, cut by cost, the second file held: counted on the file alone {:.4} bits; on {} with the file alone's second file {:.4} bits; alone less ablated {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
                    avg(aw),
                    cx.label(),
                    cl.bits(),
                    if met { "MET" } else { "MISSED" }
                );
                let (m, se, r) = ntable::paired(&sub(aw), &sub(&win));
                println!(
                    "KU ablation no bar, the {} windows not found whole in {}: the file alone {:.4} ({:.10}); ablated {:.4} ({:.10}); alone less ablated {m:.4} +- {se:.4}; ratio {r:.2}",
                    left.len(),
                    cx.label(),
                    avg(&sub(aw)),
                    avg(&sub(aw)),
                    avg(&sub(&win)),
                    avg(&sub(&win))
                );
            }
            if let Some((p, h, fw)) = &full {
                println!("# the counted text's own cell: {p} (sha256 {h}), {:.10}", avg(fw));
                let (m, se, r) = ntable::paired(&win, fw);
                println!(
                    "KU ablation no bar: ablated {:.4} less the cell with its own second file {:.4}: {m:.4} +- {se:.4}; ratio {r:.2}",
                    cl.bits(),
                    avg(fw)
                );
                let (m, se, r) = ntable::paired(&sub(&win), &sub(fw));
                println!(
                    "KU ablation no bar, the {} windows not found whole in {}: ablated {:.4} ({:.10}) less the cell with its own second file {:.4} ({:.10}): {m:.4} +- {se:.4}; ratio {r:.2}",
                    left.len(),
                    cx.label(),
                    avg(&sub(&win)),
                    avg(&sub(&win)),
                    avg(&sub(fw)),
                    avg(&sub(fw))
                );
            }
        }
        _ => die("subcommand: reproduce | cost --c C | read --c C --budget B | bar | nobar128 | share | reform | held --c C --budget B"),
    }
}

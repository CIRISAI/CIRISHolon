//! R43, line KQ of REASON.md part 6.3: the counted table cut by whole contexts for reading K, each removed entry's
//! count returned to the shorter context and the discounts set again ([`nprune`]); scored on ORIGIN-1's 400 windows,
//! KN's protocol (128 predictions a window, the context cut at the window's first byte).
//!
//! ```text
//! kq reproduce                         KN's cuts (W) and K's reads to their printed digits; "reproduced: yes" or STOP
//! kq read --c C --budget B [--first N] one cell: the whole file (or its first N bytes) at C, the two files within B
//! kq bar                               the cells C = 6, 7, 8 within 4,400,248 bytes against KN's cut at 7 bytes
//! kq nobar                             the reads printed with no bar
//! kq ablate                            the bar's cells with the returns off, the discounts not set again, and both
//! kq pack                              the bar's cells written as two KNT1 files, read back from the files alone
//! kq speed --c C                       native speed of the cell at C (written by pack) beside KN's 5-byte table
//! ```
//! Texts: `--train PATH`, `--score PATH`, checked by digest. Outputs under `--out DIR` (default /home/user/runs/kq).
//! Nothing is counted on the scoring text.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::{Disc, DiscForm, Escape, Reading};
use holon_reason_train::nprune::{self, Built, KqFiles};
use holon_reason_train::ntable::{self, Mode, NTable, Packed, Predict};
use holon_reason_train::sha256;
use holon_reason_train::train::{score_starts, T};
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/kq";
const FIRST: usize = 3_072_000;
const B44: usize = 4_400_248;
const B128: usize = 12_804_360;
const B5: usize = 3_056_704;
const KN5: &str = "/home/user/runs/kn/table_first3072000_c5.knt";
const KN5_SHA: &str = "1710218bd8620cb6aa22c07d9b9f12eb885cd4b8f658bf101d3b5a72316e88d3";

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kq: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

struct Cx {
    train: Text,
    score: Text,
    starts: Vec<usize>,
    out: PathBuf,
}

fn cx(a: &[String]) -> Cx {
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    let score = Text::score(Path::new(&arg(a, "--score").unwrap_or(SCORE.into())));
    let train = Text::valid(Path::new(&arg(a, "--train").unwrap_or(TRAIN.into())));
    let starts = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    Cx { train, score, starts, out }
}

/// Writes one line a window (start, value as f64 round trip) and returns the file's sha256.
fn write_win(path: &Path, starts: &[usize], vals: &[f64]) -> String {
    let mut s = String::new();
    for (st, b) in starts.iter().zip(vals) {
        s.push_str(&format!("{st}\t{b:?}\n"));
    }
    std::fs::write(path, &s).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
    sha256::hex(s.as_bytes())
}

fn form(d: &Disc) -> &'static str {
    match d.form {
        DiscForm::Modified => "modified",
        DiscForm::Plain => "plain",
        DiscForm::Half => "half",
        DiscForm::OutOfRange => "modified (out of range, kept)",
        DiscForm::OutOfRangePlain => "plain (out of range, gamma at zero or under)",
    }
}

fn discs(ds: &[Disc]) -> String {
    ds.iter()
        .enumerate()
        .map(|(l, d)| format!("{l}: {} n1..n4 {:?} D [{:.6}, {:.6}, {:.6}]", form(d), d.n, d.d[0], d.d[1], d.d[2]))
        .collect::<Vec<_>>()
        .join("; ")
}

/// KN's reading (W) on KN's cut by whole contexts of `t` (order `c`) to `budget`, read from its packed file: the 128
/// bits of each window.
fn kn_cut(cx: &Cx, t: &NTable, budget: usize) -> (Vec<Vec<f64>>, usize, usize) {
    let c = t.order();
    let (cut, m) = nprune::cut_contexts(t, c, budget);
    let buf = ntable::pack(&cut, c);
    let n = buf.len();
    let pk = Packed::open(buf).unwrap();
    (cx.starts.iter().map(|&s| ntable::window_bits(&pk, &cx.score.bytes, s, c)).collect(), n, m)
}

/// A cell: the cut and each window's 128 bits.
struct Cell {
    name: String,
    budget: usize,
    built: Built,
    place: Vec<Vec<f64>>,
}

impl Cell {
    fn win(&self) -> Vec<f64> {
        self.place.iter().map(|w| ntable::mean(w)).collect()
    }
    fn bits(&self) -> f64 {
        avg(&self.win())
    }
    fn total(&self) -> usize {
        self.built.first_bytes + self.built.plain_bytes
    }
}

fn cell(cx: &Cx, t: &NTable, name: &str, budget: usize) -> Cell {
    let built = nprune::build(t, budget).unwrap_or_else(|e| die(&e));
    let place = cx.starts.iter().map(|&s| built.kq.window_bits(&cx.score.bytes, s)).collect();
    Cell { name: name.into(), budget, built, place }
}

fn print_cell(cx: &Cx, c: &Cell) {
    let k = &c.built.kq;
    let tag = format!("kq_{}_c{}_b{}", c.name.replace(' ', ""), k.c, c.budget);
    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &c.win());
    println!(
        "KQ cell: counted on {}, C={}, within {} bytes: {:.4} bits ({:.10}); files {} + {} = {} bytes; entries {} (first file) + {} (second); contexts removed {} (lengths 1..{}: {:?})",
        c.name,
        k.c,
        c.budget,
        c.bits(),
        c.bits(),
        c.built.first_bytes,
        c.built.plain_bytes,
        c.total(),
        k.entries(),
        k.plain.entries(k.plain.order()),
        c.built.m,
        k.c,
        &c.built.removed_at[1..]
    );
    println!("  first file's discounts by length: {}", discs(&k.disc));
    println!("  second file's discounts by length: {}", discs(&k.disc_plain));
    println!("  per-window bits: {}/win/{tag}.txt sha256 {sha}", cx.out.display());
}

fn bar_line(c: &Cell, kn: &[f64]) -> (bool, f64) {
    let (m, se, r) = ntable::paired(kn, &c.win());
    let met = m > 0.0 && r > 3.0;
    println!(
        "KQ bar: C={} within 4,400,248 bytes: {:.4} bits (files {} + {} = {} bytes); KN's cut at 7 bytes {:.4}; KN's less KQ {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
        c.built.kq.c,
        c.bits(),
        c.built.first_bytes,
        c.built.plain_bytes,
        c.total(),
        avg(kn),
        if met { "MET" } else { "MISSED" }
    );
    (met, c.bits())
}

fn band(w: &[f64], lo: usize, hi: usize) -> f64 {
    w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64
}

fn bands(name: &str, p: &[Vec<f64>]) {
    let bs = [(1usize, 8usize), (9, 32), (33, 64), (65, 128)];
    let ms: Vec<String> = bs.iter().map(|&(lo, hi)| format!("{:.4}", avg(&p.iter().map(|w| band(w, lo, hi)).collect::<Vec<_>>()))).collect();
    let g: Vec<f64> = p.iter().map(|w| band(w, 9, 32) - band(w, 65, 128)).collect();
    println!("{name}\t{}\t{:.4}", ms.join("\t"), avg(&g));
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let cx = cx(&a);
            let t0 = Instant::now();
            let whole = ntable::count_mode(&cx.train, Mode::Whole, 8);
            println!("# counted the whole file to 8 bytes in {:.1} s", t0.elapsed().as_secs_f64());
            let mut ok = true;
            let mut check = |what: &str, got: f64, want: &str| {
                let s = format!("{got:.4}");
                let good = s == want;
                ok &= good;
                println!("{what}: {got:.10}; printed {want}; {}", if good { "equal" } else { "DIFFERENT" });
            };
            let (kn7, n7, m7) = kn_cut(&cx, &whole.upto(7), B44);
            let w7: Vec<f64> = kn7.iter().map(|w| ntable::mean(w)).collect();
            let sha = write_win(&cx.out.join("win").join("kn_cut_c7_b4400248.txt"), &cx.starts, &w7);
            check(&format!("KN's reading (W), whole file, 7 bytes, cut by whole contexts to {n7} bytes ({m7} contexts removed); per-window file sha256 {sha}"), avg(&w7), "1.3723");
            let (kn8, n8, m8) = kn_cut(&cx, &whole, B128);
            let w8: Vec<f64> = kn8.iter().map(|w| ntable::mean(w)).collect();
            let sha = write_win(&cx.out.join("win").join("kn_cut_c8_b12804360.txt"), &cx.starts, &w8);
            check(&format!("KN's reading (W), whole file, 8 bytes, cut by whole contexts to {n8} bytes ({m8} contexts removed); per-window file sha256 {sha}"), avg(&w8), "1.3096");
            let e = Escape::new(&whole);
            // K's printed digits at lane/ke 94726a7dd (/home/user/runs/ke/pursuit.txt; KE's mend moved 1.3217 to 1.3218 and 1.4140 to 1.4142)
            for (c, want) in [(6usize, "1.3218"), (7, "1.2582"), (8, "1.2167")] {
                let b: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&e.window_bits(Reading::K, &cx.score.bytes, s, c))).collect();
                check(&format!("reading K uncut, whole file, {c} bytes"), avg(&b), want);
            }
            drop(e);
            let (cut6, m6) = nprune::cut_contexts(&whole.upto(6), 6, B44);
            let e = Escape::new(&cut6);
            let b: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&e.window_bits(Reading::K, &cx.score.bytes, s, 6))).collect();
            check(&format!("reading K on KN's plain cut by whole contexts, whole file, 6 bytes, to 4,400,248 bytes ({m6} contexts removed)"), avg(&b), "1.4142");
            drop(e);
            let f5 = ntable::count_mode(&cx.train, Mode::First(FIRST), 5);
            let e = Escape::new(&f5);
            let b: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&e.window_bits(Reading::K, &cx.score.bytes, s, 5))).collect();
            check("reading K uncut, first 3,072,000 bytes, 5 bytes", avg(&b), "1.4651");
            if ok {
                println!("reproduced: yes");
            } else {
                println!("reproduced: NO; STOP");
                std::process::exit(3);
            }
        }
        Some("read") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            let (mode, name) = match arg(&a, "--first").and_then(|s| s.parse::<usize>().ok()) {
                Some(n) => (Mode::First(n), format!("first {n} bytes")),
                None => (Mode::Whole, "whole file".to_string()),
            };
            let t = ntable::count_mode(&cx.train, mode, c);
            let cl = cell(&cx, &t, &name, b);
            print_cell(&cx, &cl);
        }
        Some("bar") => {
            let cx = cx(&a);
            let whole = ntable::count_mode(&cx.train, Mode::Whole, 8);
            let (kn7, n7, _) = kn_cut(&cx, &whole.upto(7), B44);
            let kn: Vec<f64> = kn7.iter().map(|w| ntable::mean(w)).collect();
            println!("# KN's reading on its cut by whole contexts at 7 bytes ({n7} bytes): {:.10}", avg(&kn));
            let mut met = Vec::new();
            for c in [6usize, 7, 8] {
                let t = whole.upto(c);
                let cl = cell(&cx, &t, "whole file", B44);
                print_cell(&cx, &cl);
                let (m, _) = bar_line(&cl, &kn);
                if m {
                    met.push(c.to_string());
                }
            }
            if met.is_empty() {
                println!("KQ bar: MISSED");
            } else {
                println!("KQ bar: MET by C={}", met.join(", "));
            }
        }
        Some("nobar") => {
            let cx = cx(&a);
            let whole = ntable::count_mode(&cx.train, Mode::Whole, 8);
            // within 12,804,360 bytes against KN's 1.3096
            let (kn8, n8, _) = kn_cut(&cx, &whole, B128);
            let k8: Vec<f64> = kn8.iter().map(|w| ntable::mean(w)).collect();
            println!("# no bar: within 12,804,360 bytes, against KN's cut by whole contexts at 8 bytes ({n8} bytes) {:.4}", avg(&k8));
            for c in [6usize, 7, 8] {
                let cl = cell(&cx, &whole.upto(c), "whole file", B128);
                print_cell(&cx, &cl);
                let (m, se, r) = ntable::paired(&k8, &cl.win());
                println!("KQ no bar: C={c} within 12,804,360 bytes: {:.4} bits (files {} + {} = {} bytes); KN's cut at 8 bytes {:.4}; KN's less KQ {m:.4} +- {se:.4}; ratio {r:.2}", cl.bits(), cl.built.first_bytes, cl.built.plain_bytes, cl.total(), avg(&k8));
            }
            drop(kn8);
            // the arms' own training bytes
            let f6 = ntable::count_mode(&cx.train, Mode::First(FIRST), 6);
            let cl = cell(&cx, &f6, "first 3072000 bytes", B5);
            print_cell(&cx, &cl);
            let f5 = f6.upto(5);
            let e = Escape::new(&f5);
            let k5: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&e.window_bits(Reading::K, &cx.score.bytes, s, 5))).collect();
            let held5 = ntable::packed_size(&f5, 5) + ntable::packed_size(&e.cont_table(5), 4);
            let (m, se, r) = ntable::paired(&k5, &cl.win());
            println!("KQ no bar: first 3,072,000 bytes, C=6 within 3,056,704 bytes: {:.4} bits (files {} + {} = {} bytes); K at 5 bytes uncut {:.4} ({held5} bytes with its second table); K less KQ {m:.4} +- {se:.4}; ratio {r:.2}", cl.bits(), cl.built.first_bytes, cl.built.plain_bytes, cl.total(), avg(&k5));
            drop(e);
            drop((f5, f6, cl));
            // places 1 to 8 left out, and the bands
            let (kn7, _, _) = kn_cut(&cx, &whole.upto(7), B44);
            let late = |p: &[Vec<f64>]| -> Vec<f64> { p.iter().map(|w| band(w, 9, T)).collect() };
            let kn_late = late(&kn7);
            println!("# no bar: places 9 to 128 of each window (places 1 to 8 left out); KN's cut at 7 bytes within 4,400,248 bytes {:.4}", avg(&kn_late));
            let mut best: Option<Cell> = None;
            for c in [6usize, 7, 8] {
                let cl = cell(&cx, &whole.upto(c), "whole file", B44);
                let q = late(&cl.place);
                let (m, se, r) = ntable::paired(&kn_late, &q);
                println!("KQ no bar: C={c} within 4,400,248 bytes, places 9 to 128: {:.4} bits (all places {:.4}); KN's cut the same way {:.4}; KN's less KQ {m:.4} +- {se:.4}; ratio {r:.2}", avg(&q), cl.bits(), avg(&kn_late));
                if best.as_ref().map_or(true, |b| cl.bits() < b.bits()) {
                    best = Some(cl);
                }
            }
            let best = best.unwrap();
            println!("# no bar: bits by place band, the bar's best cell (C={}) and KN's cut at 7 bytes", best.built.kq.c);
            println!("predictor\tm(1..8)\tm(9..32)\tm(33..64)\tm(65..128)\tG");
            bands(&format!("kq_c{}", best.built.kq.c), &best.place);
            bands("kn_cut_c7", &kn7);
        }
        Some("ablate") => {
            // one thing removed at a time on each bar cell's own removed set: the returns, the discounts set again
            let cx = cx(&a);
            let whole = ntable::count_mode(&cx.train, Mode::Whole, 8);
            let (kn7, n7, _) = kn_cut(&cx, &whole.upto(7), B44);
            let kn: Vec<f64> = kn7.iter().map(|w| ntable::mean(w)).collect();
            println!("# ablation on the bar's cells, each on its own removed set within 4,400,248 bytes; KN's cut at 7 bytes ({n7} bytes) {:.10}", avg(&kn));
            for c in [6usize, 7, 8] {
                let t = whole.upto(c);
                let built = nprune::build(&t, B44).unwrap_or_else(|e| die(&e));
                let kc = nprune::k_counts(&t);
                let order = nprune::context_order(&t, c);
                let rank = nprune::ranks(&t, c, &order);
                let mask = nprune::removed_mask(&t, c, &rank, built.m);
                let mut full: Vec<f64> = Vec::new();
                for (returns, again) in [(true, true), (false, true), (true, false), (false, false)] {
                    let kq = nprune::cut_ablated(&t, &kc, &mask, returns, again);
                    let w: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&kq.window_bits(&cx.score.bytes, s))).collect();
                    let first = ntable::packed_size(&kq.first, c);
                    let tag = format!("kq_ablate_c{c}_r{}_d{}", returns as u8, again as u8);
                    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &w);
                    let (m, se, r) = ntable::paired(&kn, &w);
                    let vs_full = if full.is_empty() {
                        full = w.clone();
                        String::new()
                    } else {
                        let (d, dse, dr) = ntable::paired(&w, &full);
                        format!("; this less the full cut {d:.4} +- {dse:.4} (ratio {dr:.2})")
                    };
                    println!(
                        "KQ ablate: C={c}, {} contexts removed, returns {}, discounts {}: {:.4} bits ({:.10}); files {first} + {} = {} bytes; KN's less this {m:.4} +- {se:.4} (ratio {r:.2}){vs_full}; per-window sha256 {sha}",
                        built.m,
                        if returns { "on" } else { "off" },
                        if again { "set again" } else { "from the uncut K counts" },
                        avg(&w),
                        avg(&w),
                        built.plain_bytes,
                        first + built.plain_bytes
                    );
                }
            }
        }
        Some("pack") => {
            let cx = cx(&a);
            let whole = ntable::count_mode(&cx.train, Mode::Whole, 8);
            for c in [6usize, 7, 8] {
                let cl = cell(&cx, &whole.upto(c), "whole file", B44);
                let k = &cl.built.kq;
                let f1 = ntable::pack(&k.first, c);
                let f2 = ntable::pack(&k.plain, k.plain.order());
                let (p1, p2) = (cx.out.join(format!("kq_c{c}_first.knt")), cx.out.join(format!("kq_c{c}_plain.knt")));
                std::fs::write(&p1, &f1).unwrap();
                std::fs::write(&p2, &f2).unwrap();
                println!(
                    "pack C={c}: first {} bytes sha256 {} ({}); second {} bytes sha256 {} ({}); together {}",
                    f1.len(),
                    sha256::hex(&f1),
                    p1.display(),
                    f2.len(),
                    sha256::hex(&f2),
                    p2.display(),
                    f1.len() + f2.len()
                );
                assert_eq!(f1.len(), cl.built.first_bytes);
                assert_eq!(f2.len(), cl.built.plain_bytes);
                let back = KqFiles::open(std::fs::read(&p1).unwrap(), std::fs::read(&p2).unwrap()).unwrap_or_else(|e| die(&e));
                let mem = cl.win();
                let (mut same, mut bp) = (0usize, 0.0f64);
                for (w, &s) in cx.starts.iter().enumerate() {
                    let p = ntable::mean(&back.window_bits(&cx.score.bytes, s));
                    same += (p.to_bits() == mem[w].to_bits()) as usize;
                    bp += p;
                }
                let dsame = back.disc == k.disc && back.disc_plain == k.disc_plain;
                println!(
                    "  read back from the files alone: {:.10} bits; in memory {:.10}; {same} of 400 window means equal bit for bit; discounts from the files {}",
                    bp / 400.0,
                    cl.bits(),
                    if dsame { "equal" } else { "DIFFERENT" }
                );
                if same != 400 || !dsame {
                    std::process::exit(3);
                }
            }
        }
        Some("speed") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let (p1, p2) = (cx.out.join(format!("kq_c{c}_first.knt")), cx.out.join(format!("kq_c{c}_plain.knt")));
            let (f1, f2) = (std::fs::read(&p1).unwrap_or_else(|e| die(&format!("{}: {e} (run pack)", p1.display()))), std::fs::read(&p2).unwrap());
            println!("speed, native (this machine, one core), KQ C={c}: {} sha256 {}, {} sha256 {}", p1.display(), sha256::hex(&f1), p2.display(), sha256::hex(&f2));
            let kq = KqFiles::open(f1, f2).unwrap_or_else(|e| die(&e));
            let kb = std::fs::read(KN5).unwrap_or_else(|e| die(&format!("{KN5}: {e}")));
            let ksha = sha256::hex(&kb);
            if ksha != KN5_SHA {
                die("KN's 5-byte table's digest moved");
            }
            println!("beside: KN's table at 5 bytes counted on the first 3,072,000 bytes, {KN5} sha256 {ksha}, read the same way now");
            let kn = Packed::open(kb).unwrap();
            let text = &cx.score.bytes;
            let (warm, n) = (200_000usize, text.len());
            let mut dist = [0f64; 256];
            for (who, cc) in [("KQ", c), ("KN", 5usize)] {
                for (name, which) in [("one byte's probability", 0), ("the whole 256-way distribution", 1)] {
                    let mut run = |lo: usize, hi: usize| -> f64 {
                        let mut s = 0.0;
                        for i in lo..hi {
                            let h = &text[i.saturating_sub(cc)..i];
                            let x = text[i];
                            let p = match (who, which) {
                                ("KQ", 0) => kq.prob(h, x),
                                ("KQ", _) => {
                                    kq.dist(h, &mut dist);
                                    dist[x as usize]
                                }
                                (_, 0) => kn.prob(h, x, cc),
                                _ => {
                                    kn.dist(h, cc, &mut dist);
                                    dist[x as usize]
                                }
                            };
                            s -= p.log2();
                        }
                        s
                    };
                    let w = run(0, warm);
                    let mut rates = Vec::new();
                    let mut bits = 0.0;
                    for _ in 0..5 {
                        let t0 = Instant::now();
                        bits = run(warm, n);
                        rates.push((n - warm) as f64 / t0.elapsed().as_secs_f64());
                    }
                    let shown: Vec<String> = rates.iter().map(|r| format!("{r:.0}")).collect();
                    rates.sort_by(|x, y| x.partial_cmp(y).unwrap());
                    println!(
                        "{who} c={cc} {name}: {warm} bytes thrown away (bits {:.4}), five readings of {} bytes: {} bytes a second; median {:.0}, range {:.0} to {:.0}; stream bits {:.4} a byte",
                        w / warm as f64,
                        n - warm,
                        shown.join(", "),
                        rates[2],
                        rates[0],
                        rates[4],
                        bits / (n - warm) as f64
                    );
                }
            }
        }
        _ => die("subcommand: reproduce | read --c C --budget B [--first N] | bar | nobar | ablate | pack | speed --c C"),
    }
}

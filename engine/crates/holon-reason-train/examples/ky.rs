//! R49, line KY of REASON.md part 6.3: the cut by cost on the tree ([`nky`]): KR's order with a context's bytes taken
//! from KZ's tree, the cut made to the budget in bytes of KZ's two trees, read from the trees and equal by bits to the
//! reading in memory; scored on ORIGIN-1's 400 windows, KN's protocol (128 predictions a window, the context cut at the
//! window's first byte).
//!
//! ```text
//! ky reproduce                    KR's cell and KZ's cell at C = 8 within 4,400,248 bytes, with their per-window files
//! ky read --c C --budget B        one cell of KY on the whole file
//! ky bar                          KY at C = 8 within 4,400,248 bytes of the tree against KR's cell, window by window
//! ky nobar [--part P]             P: c67 | b128 | small | kept | krtree (all when no part is named)
//! ```
//! Texts: `--train PATH`, `--score PATH`, checked by digest. KR's and KZ's per-window files: `--kr-win DIR`, `--kz-win DIR`
//! (default their run folders; each file is checked to hold ORIGIN-1's 400 starts in order, and KR's and KZ's C = 8 cells
//! by their printed sha256). Outputs under `--out DIR` (default /home/user/runs/ky).
//! Nothing is counted on the scoring text. Each command ends with its seconds and the process's peak resident memory.

use holon_reason_train::data::Text;
use holon_reason_train::ncost;
use holon_reason_train::nky;
use holon_reason_train::nprune;
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::ntree::{self, TreeKq};
use holon_reason_train::sha256;
use holon_reason_train::train::{score_starts, T};
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/ky";
const KRWIN: &str = "/home/user/runs/kr/win";
const KZWIN: &str = "/home/user/runs/kz/win";
const KR8_SHA: &str = "132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661";
const KZ8_SHA: &str = "e0387a6aec3efaa3907d0e96750a4fdf900d16a73b4bddfaebbf592a0b960eb5";
const KQ_LEAST: f64 = 1.3211056221;
const B44: usize = 4_400_248;
const B128: usize = 12_804_360;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("ky: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn cm(n: usize) -> String {
    let s = n.to_string();
    let mut o = String::new();
    for (i, ch) in s.chars().enumerate() {
        if i > 0 && (s.len() - i) % 3 == 0 {
            o.push(',');
        }
        o.push(ch);
    }
    o
}

fn peak() -> String {
    std::fs::read_to_string("/proc/self/status")
        .unwrap_or_default()
        .lines()
        .find(|l| l.starts_with("VmHWM"))
        .map(|l| l.split_whitespace().nth(1).unwrap_or("?").to_string() + " kB")
        .unwrap_or("?".into())
}

struct Cx {
    train: Text,
    score: Text,
    starts: Vec<usize>,
    out: PathBuf,
    krwin: String,
    kzwin: String,
}

fn cx(a: &[String]) -> Cx {
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    let score = Text::score(Path::new(&arg(a, "--score").unwrap_or(SCORE.into())));
    let train = Text::valid(Path::new(&arg(a, "--train").unwrap_or(TRAIN.into())));
    let starts = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let krwin = arg(a, "--kr-win").unwrap_or(KRWIN.into());
    let kzwin = arg(a, "--kz-win").unwrap_or(KZWIN.into());
    Cx { train, score, starts, out, krwin, kzwin }
}

fn whole(cx: &Cx, c: usize) -> NTable {
    let t0 = Instant::now();
    let t = ntable::count_mode(&cx.train, Mode::Whole, c);
    println!("# counted the whole file to {c} bytes in {:.1} s", t0.elapsed().as_secs_f64());
    t
}

fn win_text(starts: &[usize], vals: &[f64]) -> String {
    let mut s = String::new();
    for (st, b) in starts.iter().zip(vals) {
        s.push_str(&format!("{st}\t{b:?}\n"));
    }
    s
}

fn write_win(path: &Path, starts: &[usize], vals: &[f64]) -> String {
    let s = win_text(starts, vals);
    std::fs::write(path, &s).unwrap_or_else(|e| die(&format!("{}: {e}", path.display())));
    sha256::hex(s.as_bytes())
}

/// A per-window file, checked to hold the 400 starts in order (and its digest when one is given).
fn read_win(cx: &Cx, path: &str, sha: Option<&str>) -> (Vec<f64>, String) {
    let s = std::fs::read_to_string(path).unwrap_or_else(|e| die(&format!("{path}: {e}")));
    let got = sha256::hex(s.as_bytes());
    if let Some(want) = sha {
        if got != want {
            die(&format!("{path}: sha256 {got}, not {want}"));
        }
    }
    let mut v = Vec::new();
    for (k, line) in s.lines().enumerate() {
        let mut f = line.split('\t');
        let st: usize = f.next().and_then(|x| x.parse().ok()).unwrap_or_else(|| die("bad line"));
        if k >= cx.starts.len() || st != cx.starts[k] {
            die(&format!("{path}: window {k} starts at {st}, not at ORIGIN-1's start"));
        }
        v.push(f.next().and_then(|x| x.parse::<f64>().ok()).unwrap_or_else(|| die("bad value")));
    }
    if v.len() != 400 {
        die(&format!("{path}: {} windows", v.len()));
    }
    (v, got)
}

/// A cut written as the two trees and read from them, checked equal by bits to the reading in memory.
struct Cell {
    who: String,
    c: usize,
    budget: usize,
    built: ntree::Built,
    t1: usize,
    t2: usize,
    win: Vec<f64>,
    equal: usize,
}

fn tree_cell(cx: &Cx, who: &str, c: usize, budget: usize, built: ntree::Built) -> Cell {
    let (f1, f2) = (ntree::pack(&built.kq.first).unwrap_or_else(|e| die(&e)), ntree::pack(&built.kq.plain).unwrap_or_else(|e| die(&e)));
    let (t1, t2) = (f1.len(), f2.len());
    if t1 != built.first_bytes || t2 != built.plain_bytes {
        die(&format!("the trees are {t1} + {t2} bytes, the scan formed {} + {}", built.first_bytes, built.plain_bytes));
    }
    let trees = TreeKq::open(f1, f2).unwrap_or_else(|e| die(&e.to_string()));
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    let mut equal = 0usize;
    let mut win = Vec::with_capacity(400);
    for &s in &cx.starts {
        let mut b = Vec::with_capacity(T);
        for p in 0..T {
            let hist = &cx.score.bytes[s..s + p + 1];
            trees.dist(hist, &mut d1);
            built.kq.dist(hist, &mut d2);
            equal += d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()) as usize;
            b.push(-d1[cx.score.bytes[s + p + 1] as usize].log2());
        }
        win.push(ntable::mean(&b));
    }
    Cell { who: who.into(), c, budget, built, t1, t2, win, equal }
}

impl Cell {
    fn bits(&self) -> f64 {
        avg(&self.win)
    }
    fn ctx(&self) -> (usize, usize) {
        let k = &self.built.kq;
        (k.first.levels.iter().map(|l| l.ctx.len()).sum(), k.plain.levels.iter().map(|l| l.ctx.len()).sum())
    }
    fn ent(&self) -> (usize, usize) {
        let k = &self.built.kq;
        (k.entries(), k.plain.entries(k.plain.order()))
    }
}

fn print_cell(cx: &Cx, cl: &Cell, widths: &[usize]) -> String {
    let tag = format!("{}_wholefile_c{}_b{}", cl.who.to_lowercase(), cl.c, cl.budget);
    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &cl.win);
    let ((k1, k2), (e1, e2)) = (cl.ctx(), cl.ent());
    let order = if cl.who == "KY" { "cut by cost" } else { "KR's order (bytes from KNT1) on the tree" };
    println!(
        "{} cell: whole file, C={}, within {} bytes of the tree, {order}: {:.10} bits; trees {} + {} = {} bytes; contexts kept {} + {}; entries {} + {}; contexts removed {} (lengths 1..{}: {:?}); widths {:?}; the trees' reading equal by bits to the reading in memory at {} of 51,200 places",
        cl.who,
        cl.c,
        cm(cl.budget),
        cl.bits(),
        cm(cl.t1),
        cm(cl.t2),
        cm(cl.t1 + cl.t2),
        cm(k1),
        cm(k2),
        cm(e1),
        cm(e2),
        cm(cl.built.m),
        cl.c,
        &cl.built.removed_at[1..],
        widths,
        cm(cl.equal)
    );
    println!("  per-window bits: {}/win/{tag}.txt sha256 {sha}", cx.out.display());
    if cl.equal != 400 * T {
        die("the trees' reading differs from the reading in memory: no cell");
    }
    sha
}

fn ky_cell(cx: &Cx, t: &NTable, budget: usize) -> (Cell, Vec<usize>) {
    let t0 = Instant::now();
    let (b, ko, _) = nky::build(t, budget).unwrap_or_else(|e| die(&e));
    println!("# KY's order, scan and cut at C={} within {budget} in {:.1} s", t.order(), t0.elapsed().as_secs_f64());
    let w = ko.widths.clone();
    drop(ko);
    (tree_cell(cx, "KY", t.order(), budget, b), w)
}

fn pair(what: &str, a: &[f64], b: &[f64]) -> (f64, f64, f64) {
    let (m, se, r) = ntable::paired(a, b);
    println!("  {what}: {m:.4} +- {se:.4}; ratio {r:.2}");
    (m, se, r)
}

fn done(t0: Instant, what: &str) {
    println!("# {what}: {:.1} s; peak resident memory (VmHWM) {}", t0.elapsed().as_secs_f64(), peak());
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let t0 = Instant::now();
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let mut ok = true;
            let mut check = |what: &str, got: String, want: String| {
                let good = got == want;
                ok &= good;
                println!("{what}: {got}; recorded {want}; {}", if good { "equal" } else { "DIFFERENT" });
            };
            {
                let k = ncost::build(&t, B44).unwrap_or_else(|e| die(&e));
                let b = &k.built;
                let win: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&b.kq.window_bits(&cx.score.bytes, s))).collect();
                let txt = win_text(&cx.starts, &win);
                let (_, file_sha) = read_win(&cx, &format!("{}/kr_wholefile_c8_b4400248.txt", cx.krwin), None);
                check("KR C=8 within 4,400,248 bytes, bits", format!("{:.10}", avg(&win)), "1.2563829097".into());
                check("KR files", format!("{} + {}", b.first_bytes, b.plain_bytes), "3895864 + 504352".into());
                check("KR entries", format!("{} + {}", b.kq.entries(), b.kq.plain.entries(b.kq.plain.order())), "698492 + 67115".into());
                check("KR per-window sha256", sha256::hex(txt.as_bytes()), file_sha.clone());
                check("KR per-window file sha256 against KR's printed", file_sha, KR8_SHA.into());
            }
            {
                let b = ntree::build(&t, B44).unwrap_or_else(|e| die(&e));
                let cl = tree_cell(&cx, "KZ", 8, B44, b);
                let txt = win_text(&cx.starts, &cl.win);
                let (_, file_sha) = read_win(&cx, &format!("{}/kz_wholefile_c8_b4400248.txt", cx.kzwin), None);
                check("KZ C=8 within 4,400,248 bytes of the tree, bits", format!("{:.10}", cl.bits()), "1.2706577472".into());
                check("KZ trees", format!("{} + {}", cl.t1, cl.t2), "4141143 + 259104".into());
                check("KZ trees' reading equal by bits to memory, places", cl.equal.to_string(), "51200".into());
                check("KZ per-window sha256", sha256::hex(txt.as_bytes()), file_sha.clone());
                check("KZ per-window file sha256 against KZ's printed", file_sha, KZ8_SHA.into());
            }
            done(t0, "reproduce");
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
            let t = whole(&cx, c);
            let (cl, w) = ky_cell(&cx, &t, b);
            print_cell(&cx, &cl, &w);
            done(t0, "read");
        }
        Some("bar") => {
            let cx = cx(&a);
            let (kr, sha) = read_win(&cx, &format!("{}/kr_wholefile_c8_b4400248.txt", cx.krwin), Some(KR8_SHA));
            println!("# KR's cell, C=8 within 4,400,248 bytes: {}/kr_wholefile_c8_b4400248.txt sha256 {sha}: {:.10}; its 400 starts are ORIGIN-1's, in order", cx.krwin, avg(&kr));
            let t = whole(&cx, 8);
            let (cl, w) = ky_cell(&cx, &t, B44);
            let win_sha = print_cell(&cx, &cl, &w);
            let (m, se, r) = ntable::paired(&kr, &cl.win);
            let met = m > 0.0 && r > 3.0;
            let ((k1, _), (e1, _)) = (cl.ctx(), cl.ent());
            println!(
                "KY bar: C=8 within 4,400,248 bytes of the tree, cut by cost: {:.10} bits (trees {} + {} = {} bytes; contexts kept {}, entries kept {}); KR's cell 1.2564; KR's less KY {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
                cl.bits(),
                cm(cl.t1),
                cm(cl.t2),
                cm(cl.t1 + cl.t2),
                cm(k1),
                cm(e1),
                if met { "MET" } else { "MISSED" }
            );
            println!("# per-window: {}/win/ky_wholefile_c8_b4400248.txt sha256 {win_sha}; contexts and entries kept are the first tree's", cx.out.display());
            done(t0, "bar");
        }
        Some("nobar") => {
            let cx = cx(&a);
            let part = arg(&a, "--part").unwrap_or("all".into());
            let all = part == "all";
            let t8 = whole(&cx, 8);
            if all || part == "c67" {
                let t1 = Instant::now();
                println!("# no bar: C = 6 and 7 within 4,400,248 bytes of the tree");
                for c in [6usize, 7] {
                    let (cl, w) = ky_cell(&cx, &t8.upto(c), B44);
                    print_cell(&cx, &cl, &w);
                    for (who, dir) in [("KR", cx.krwin.as_str()), ("KZ", cx.kzwin.as_str())] {
                        let p = format!("{dir}/{}_wholefile_c{c}_b4400248.txt", who.to_lowercase());
                        let (v, sha) = read_win(&cx, &p, None);
                        pair(&format!("{who}'s cell at C={c} within 4,400,248 {:.10} ({p}, sha256 {sha}); {who}'s less KY", avg(&v)), &v, &cl.win);
                    }
                }
                done(t1, "part c67");
            }
            if all || part == "b128" {
                let t1 = Instant::now();
                println!("# no bar: C = 6, 7, 8 within 12,804,360 bytes of the tree");
                for c in [6usize, 7, 8] {
                    let (cl, w) = ky_cell(&cx, &t8.upto(c), B128);
                    print_cell(&cx, &cl, &w);
                    for (who, dir) in [("KR", cx.krwin.as_str()), ("KZ", cx.kzwin.as_str())] {
                        let p = format!("{dir}/{}_wholefile_c{c}_b12804360.txt", who.to_lowercase());
                        let (v, sha) = read_win(&cx, &p, None);
                        pair(&format!("{who}'s cell at C={c} within 12,804,360 {:.10} ({p}, sha256 {sha}); {who}'s less KY", avg(&v)), &v, &cl.win);
                    }
                }
                done(t1, "part b128");
            }
            if all || part == "small" {
                let t1 = Instant::now();
                let kc = nprune::k_counts(&t8);
                let ko = nky::order_of(&t8, &kc);
                let ot = nky::on_tree(&t8, &kc, &ko.order).unwrap_or_else(|e| die(&e));
                drop(ko);
                let n = ot.sc.sizes.len() - 1;
                let bits_at = |m: usize| -> (f64, usize) {
                    let b = nky::cut(&t8, &kc, &ot, m).unwrap_or_else(|e| die(&e));
                    let w: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&b.kq.window_bits(&cx.score.bytes, s))).collect();
                    (avg(&w), b.first_bytes + b.plain_bytes)
                };
                let m44 = nky::stop(&ot, B44).unwrap_or_else(|e| die(&e));
                let (b44, s44) = bits_at(m44);
                println!("# no bar: the smallest trees at C=8 by bisection on the number of contexts removed in KY's order (at 4,400,248 bytes: {} removed, {b44:.10} bits, {} bytes; the whole order {})", cm(m44), cm(s44), cm(n));
                for (name, target) in [("KR's cell (1.2563829097)", 1.2563829097f64), ("KQ's least cell (1.3211056221)", KQ_LEAST)] {
                    let (mut lo, mut hi) = if b44 <= target { (m44, n) } else { (0usize, m44) };
                    let (bl0, _) = bits_at(lo);
                    let (bh0, _) = bits_at(hi);
                    println!("  target {name}: m {} : {bl0:.10} bits; m {} : {bh0:.10} bits", cm(lo), cm(hi));
                    if bl0 > target || bh0 <= target {
                        println!("  the ends do not bracket the target: no bisection");
                        continue;
                    }
                    while hi - lo > 1 {
                        let mid = (lo + hi) / 2;
                        let (bm, sm) = bits_at(mid);
                        println!("  m {} : {bm:.10} bits, {} bytes", cm(mid), cm(sm));
                        if bm <= target {
                            lo = mid;
                        } else {
                            hi = mid;
                        }
                    }
                    let b = nky::cut(&t8, &kc, &ot, lo).unwrap_or_else(|e| die(&e));
                    let cl = tree_cell(&cx, "KYsmall", 8, 0, b);
                    if cl.equal != 400 * T {
                        die("the smallest trees' reading differs from the reading in memory");
                    }
                    println!(
                        "KY no bar: the smallest trees at C=8 with bits at or under {name}: {} bytes (trees {} + {}; {} contexts removed), {:.10} bits; share {:.4} of 4,400,248; equal by bits to the reading in memory at {} of 51,200 places",
                        cm(cl.t1 + cl.t2),
                        cm(cl.t1),
                        cm(cl.t2),
                        cm(lo),
                        cl.bits(),
                        (cl.t1 + cl.t2) as f64 / B44 as f64,
                        cm(cl.equal)
                    );
                }
                done(t1, "part small");
            }
            if all || part == "kept" {
                let t1 = Instant::now();
                let (ky, _) = ky_cell(&cx, &t8, B44);
                let kr = ncost::build(&t8, B44).unwrap_or_else(|e| die(&e)).built.kq;
                let kz = ntree::build(&t8, B44).unwrap_or_else(|e| die(&e)).kq;
                let kyq = &ky.built.kq;
                println!("# no bar: C=8 within 4,400,248 bytes (KY and KZ: bytes of the tree; KR: bytes of KNT1): contexts and entries kept in the first file at each length, and the share of KY's kept contexts that KR keeps and that KZ keeps");
                println!("length\tKY contexts\tKR contexts\tKZ contexts\tKY entries\tKR entries\tKZ entries\tKY's kept by KR\tKY's kept by KZ");
                let (mut a, mut b1, mut b2) = (0usize, 0usize, 0usize);
                for l in 0..=8 {
                    let (y, r, z) = (&kyq.first.levels[l], &kr.first.levels[l], &kz.first.levels[l]);
                    let in_r = y.ctx.iter().filter(|&&k| r.find(k).is_some()).count();
                    let in_z = y.ctx.iter().filter(|&&k| z.find(k).is_some()).count();
                    a += y.ctx.len();
                    b1 += in_r;
                    b2 += in_z;
                    println!(
                        "{l}\t{}\t{}\t{}\t{}\t{}\t{}\t{:.4}\t{:.4}",
                        y.ctx.len(),
                        r.ctx.len(),
                        z.ctx.len(),
                        y.entries(),
                        r.entries(),
                        z.entries(),
                        in_r as f64 / y.ctx.len() as f64,
                        in_z as f64 / y.ctx.len() as f64
                    );
                }
                println!("all\t{a}\t\t\t{}\t{}\t{}\t{:.4}\t{:.4}", kyq.entries(), kr.entries(), kz.entries(), b1 as f64 / a as f64, b2 as f64 / a as f64);
                done(t1, "part kept");
            }
            if all || part == "krtree" {
                let t1 = Instant::now();
                let (ky, w) = ky_cell(&cx, &t8, B44);
                print_cell(&cx, &ky, &w);
                let kc = nprune::k_counts(&t8);
                let (kr_order, _, _, _) = ncost::order_of(&t8);
                let (b, _) = nky::build_with_order(&t8, &kc, &kr_order, B44).unwrap_or_else(|e| die(&e));
                drop(kr_order);
                drop(kc);
                let krt = tree_cell(&cx, "KRtree", 8, B44, b);
                print_cell(&cx, &krt, &w);
                let (m, se, r) = ntable::paired(&krt.win, &ky.win);
                println!(
                    "KY no bar: KR's order (bytes from KNT1) on the tree, C=8 within 4,400,248 bytes of the tree: {:.10} bits; KY {:.10}; KR's order less KY {m:.4} +- {se:.4}; ratio {r:.2} (what the cost's bytes add beyond the tree)",
                    krt.bits(),
                    ky.bits()
                );
                let p = format!("{}/kz_wholefile_c8_b4400248.txt", cx.kzwin);
                let (kz, _) = read_win(&cx, &p, Some(KZ8_SHA));
                let (m, se, r) = ntable::paired(&kz, &ky.win);
                println!("KY no bar: KZ's cell {:.10} ({p}); KY {:.10}; KZ's less KY {m:.4} +- {se:.4}; ratio {r:.2}", avg(&kz), ky.bits());
                done(t1, "part krtree");
            }
            done(t0, "nobar");
        }
        _ => die("subcommand: reproduce | read --c C --budget B | bar | nobar [--part c67|b128|small|kept|krtree]"),
    }
}

//! R46, line KZ of REASON.md part 6.3: KQ's kept contexts written as a flat tree with no keys ([`ntree`]), read back
//! bit for bit, and KQ's cut continued to the same budget in the tree's bytes; scored on ORIGIN-1's 400 windows, KN's
//! protocol (128 predictions a window, the context cut at the window's first byte).
//!
//! ```text
//! kz reproduce                    KQ's cell at C = 8 within 4,400,248 KNT1 bytes on lane/kq's mend (73222c33b):
//!                                 1.3211086454, 3,895,896 + 504,352 (1.3211056221 before the mend, at 27d875870)
//! kz bytes                        the first bar: KQ's cut at 8 bytes written as the two trees, read back bit for bit
//! kz read --c C --budget B        KZ's cell: KQ's order cut to B bytes of the two trees together
//! kz bar                          the second bar: KZ at C = 8 within 4,400,248 bytes against KQ's least cell
//! kz nobar                        C = 6, 7 within 4,400,248; C = 6, 7, 8 within 12,804,360; the smallest tree at KQ's bits
//! kz pack --c C --budget B        KZ's cell written as two KNT2 files and read back from the files alone
//! kz speed                        native, one core, the scoring text as one stream: the tree beside the KNT1 reader
//! ```
//! Texts: `--train PATH`, `--score PATH`, checked by digest. Outputs under `--out DIR` (default /home/user/runs/kz).
//! KQ's per-window files are read from `--kq DIR` (default /home/user/runs/kq/win). Nothing is counted on the scoring
//! text.

use holon_reason_train::data::Text;
use holon_reason_train::nprune::{self, KqFiles};
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::ntree::{self, TreeKq};
use holon_reason_train::sha256;
use holon_reason_train::train::{score_starts, T};
use std::path::{Path, PathBuf};
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/kz";
const KQWIN: &str = "/home/user/runs/kq/mend/win";
/// KQ's per-window files as its builder printed them before the mend (27d875870).
const KQWIN_FIRST: &str = "/home/user/runs/kq/win";
const B44: usize = 4_400_248;
const B128: usize = 12_804_360;
/// KQ's least cell's per-window file and its digest as KQ's builder printed it.
const KQ_LEAST: &str = "kq_wholefile_c8_b4400248.txt";
/// On lane/kq's mend (73222c33b, `kq bar --out /home/user/runs/kq/mend`): 1.3211086454.
const KQ_LEAST_SHA: &str = "1a45ac8cc1cbccb1d0c13025f6fe4cd1392147e470470504039e7fbb3757d1e8";
/// Before the mend (27d875870): 1.3211056221.
const KQ_LEAST_FIRST_SHA: &str = "fbf078879a95f2eb60eefa8aa998bc453c1785f9632b70d546e187fb328c402b";

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kz: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

/// A number with commas every three digits.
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

fn load() -> String {
    std::fs::read_to_string("/proc/loadavg").unwrap_or_default().trim().to_string()
}

struct Cx {
    train: Text,
    score: Text,
    starts: Vec<usize>,
    out: PathBuf,
    kq: PathBuf,
}

fn cx(a: &[String]) -> Cx {
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap_or_else(|e| die(&e.to_string()));
    let score = Text::score(Path::new(&arg(a, "--score").unwrap_or(SCORE.into())));
    let train = Text::valid(Path::new(&arg(a, "--train").unwrap_or(TRAIN.into())));
    let starts = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let kq = PathBuf::from(arg(a, "--kq").unwrap_or(KQWIN.into()));
    Cx { train, score, starts, out, kq }
}

fn whole(cx: &Cx, c: usize) -> NTable {
    let t0 = Instant::now();
    let t = ntable::count_mode(&cx.train, Mode::Whole, c);
    println!("# counted the whole file to {c} bytes in {:.1} s", t0.elapsed().as_secs_f64());
    t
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

/// A per-window file of KQ's, checked to hold the 400 starts in order; returns the values and the file's sha256.
fn read_win(cx: &Cx, name: &str) -> (Vec<f64>, String) {
    let p = cx.kq.join(name);
    let s = std::fs::read_to_string(&p).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
    let mut v = Vec::new();
    for (k, line) in s.lines().enumerate() {
        let mut f = line.split('\t');
        let st: usize = f.next().and_then(|x| x.parse().ok()).unwrap_or_else(|| die("bad line"));
        if st != cx.starts[k] {
            die(&format!("{}: window {k} starts at {st}, not {}", p.display(), cx.starts[k]));
        }
        v.push(f.next().and_then(|x| x.parse::<f64>().ok()).unwrap_or_else(|| die("bad value")));
    }
    if v.len() != 400 {
        die(&format!("{}: {} windows", p.display(), v.len()));
    }
    (v, sha256::hex(s.as_bytes()))
}

/// The two trees of a cut and their reading, with the in-memory reading checked equal at every place.
struct Cell {
    c: usize,
    budget: usize,
    built: ntree::Built,
    t1: usize,
    t2: usize,
    win: Vec<f64>,
    equal: usize,
}

fn cell(cx: &Cx, t: &NTable, budget: usize) -> Cell {
    let built = ntree::build(t, budget).unwrap_or_else(|e| die(&e));
    let (f1, f2) = (ntree::pack(&built.kq.first).unwrap_or_else(|e| die(&e)), ntree::pack(&built.kq.plain).unwrap_or_else(|e| die(&e)));
    let (t1, t2) = (f1.len(), f2.len());
    if t1 != built.first_bytes || t2 != built.plain_bytes {
        die(&format!("the trees are {t1} + {t2} bytes, size() said {} + {}", built.first_bytes, built.plain_bytes));
    }
    let trees = TreeKq::open(f1, f2).unwrap_or_else(|e| die(&e.to_string()));
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    let mut equal = 0usize;
    let mut win = Vec::with_capacity(400);
    for &s in &cx.starts {
        let mut b = 0.0;
        for p in 0..T {
            let hist = &cx.score.bytes[s..s + p + 1];
            trees.dist(hist, &mut d1);
            built.kq.dist(hist, &mut d2);
            equal += d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()) as usize;
            b += -d1[cx.score.bytes[s + p + 1] as usize].log2();
        }
        win.push(b / T as f64);
    }
    Cell { c: t.order(), budget, built, t1, t2, win, equal }
}

fn print_cell(cx: &Cx, cl: &Cell) -> String {
    let tag = format!("kz_wholefile_c{}_b{}", cl.c, cl.budget);
    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &cl.win);
    let k = &cl.built.kq;
    let ctx1: usize = k.first.levels.iter().map(|l| l.ctx.len()).sum();
    let ctx2: usize = k.plain.levels.iter().map(|l| l.ctx.len()).sum();
    println!(
        "KZ cell: whole file, C={}, within {} bytes of the tree: {:.4} bits ({:.10}); trees {} + {} = {} bytes; contexts kept {} + {}; entries {} + {}; contexts removed {} (lengths 1..{}: {:?}); the trees' reading equal by bits to nprune's in-memory reading at {} of 51,200 places",
        cl.c,
        cm(cl.budget),
        avg(&cl.win),
        avg(&cl.win),
        cm(cl.t1),
        cm(cl.t2),
        cm(cl.t1 + cl.t2),
        cm(ctx1),
        cm(ctx2),
        cm(k.entries()),
        cm(k.plain.entries(k.plain.order())),
        cm(cl.built.m),
        cl.c,
        &cl.built.removed_at[1..],
        cm(cl.equal)
    );
    println!("  per-window bits: {}/win/{tag}.txt sha256 {sha}", cx.out.display());
    if cl.equal != 400 * T {
        die("the trees' reading differs from the in-memory reading");
    }
    sha
}

fn pair_line(what: &str, kq: &[f64], kz: &[f64]) -> (f64, f64, f64) {
    let (m, se, r) = ntable::paired(kq, kz);
    println!("  {what}: KQ {:.4} ({:.10}); KQ's less KZ {m:.4} +- {se:.4}; ratio {r:.2}", avg(kq), avg(kq));
    (m, se, r)
}

/// The bytes a context and an entry of each length in KNT1 (from its layout, the padding counted with the array it
/// follows) and in the tree.
fn bytes_table(first: &NTable, c: usize) {
    let (dir, size) = ntable::layout(&ntable::shapes(first, c));
    let td = ntree::dirs(first);
    println!("length\tcontexts\tentries\tKNT1 bytes a context\tKNT1 bytes an entry\ttree bytes a context\ttree bytes an entry\tKNT1 bytes\ttree bytes\tside list numbers (children, entries, counts)\tW");
    for l in 0..=c {
        let e = dir[l];
        let next = if l < c { dir[l + 1][5] as usize } else { size };
        let (kc, ke) = ((e[8] - e[5]) as usize, next - e[8] as usize);
        let (n, ne) = (e[0] as usize, e[1] as usize);
        let (tc, te) = td[l].split();
        let per = |x: usize, d: usize| if d == 0 { "-".to_string() } else { format!("{:.3}", x as f64 / d as f64) };
        println!(
            "{l}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}, {}, {}\t{}",
            cm(n),
            cm(ne),
            per(kc, n),
            per(ke, ne),
            per(tc, n),
            per(te, ne),
            cm(kc + ke),
            cm(tc + te),
            td[l].sc,
            td[l].se,
            td[l].sn,
            td[l].w
        );
    }
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("reproduce") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let b = nprune::build(&t, B44).unwrap_or_else(|e| die(&e));
            let win: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&b.kq.window_bits(&cx.score.bytes, s))).collect();
            let bits = avg(&win);
            let (e1, e2) = (b.kq.entries(), b.kq.plain.entries(b.kq.plain.order()));
            println!(
                "KQ's cell, C=8 within 4,400,248 bytes: {bits:.10} bits; files {} + {} bytes; entries {} + {}",
                cm(b.first_bytes),
                cm(b.plain_bytes),
                cm(e1),
                cm(e2)
            );
            let ok = format!("{bits:.10}") == "1.3211086454"
                && (b.first_bytes, b.plain_bytes, e1, e2) == (3_895_896, 504_352, 785_386, 67_115);
            if ok {
                println!("reproduced: yes");
            } else {
                println!("reproduced: NO; STOP");
                std::process::exit(3);
            }
        }
        Some("bytes") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let b = nprune::build(&t, B44).unwrap_or_else(|e| die(&e));
            drop(t);
            let k = &b.kq;
            let (k1, k2) = (ntable::pack(&k.first, 8), ntable::pack(&k.plain, k.plain.order()));
            let (f1, f2) = (k1.len(), k2.len());
            let (t1b, t2b) = (ntree::pack(&k.first).unwrap_or_else(|e| die(&e)), ntree::pack(&k.plain).unwrap_or_else(|e| die(&e)));
            let (t1, t2) = (t1b.len(), t2b.len());
            if t1 != ntree::size(&k.first) || t2 != ntree::size(&k.plain) {
                die("size() differs from the bytes written");
            }
            std::fs::write(cx.out.join("kq_c8_first.knt2"), &t1b).unwrap();
            std::fs::write(cx.out.join("kq_c8_plain.knt2"), &t2b).unwrap();
            println!(
                "# the trees: {}/kq_c8_first.knt2 sha256 {}; {}/kq_c8_plain.knt2 sha256 {}",
                cx.out.display(),
                sha256::hex(&t1b),
                cx.out.display(),
                sha256::hex(&t2b)
            );
            println!("# the KNT1 files: first sha256 {}; second sha256 {}", sha256::hex(&k1), sha256::hex(&k2));
            let trees = TreeKq::open(t1b, t2b).unwrap_or_else(|e| die(&e.to_string()));
            let same1 = trees.first.to_table() == k.first;
            let same2 = trees.plain.to_table() == k.plain;
            println!(
                "# context for context and entry for entry: first tree {}, second tree {}; discounts from the trees {}",
                if same1 { "equal" } else { "DIFFERENT" },
                if same2 { "equal" } else { "DIFFERENT" },
                if trees.disc == k.disc && trees.disc_plain == k.disc_plain { "equal" } else { "DIFFERENT" }
            );
            let files = KqFiles::open(k1, k2).unwrap_or_else(|e| die(&e));
            let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
            let (mut equal, mut bt, mut bf) = (0usize, 0.0f64, 0.0f64);
            for &s in &cx.starts {
                for p in 0..T {
                    let hist = &cx.score.bytes[s..s + p + 1];
                    let x = cx.score.bytes[s + p + 1] as usize;
                    trees.dist(hist, &mut d1);
                    files.dist(hist, &mut d2);
                    equal += d1.iter().zip(&d2).all(|(u, v)| u.to_bits() == v.to_bits()) as usize;
                    bt -= d1[x].log2();
                    bf -= d2[x].log2();
                }
            }
            let n = (400 * T) as f64;
            println!("# bits: the trees {:.10}; the KNT1 files {:.10} (equal by bits: a place counts when its whole 256-way distribution is equal bit for bit)", bt / n, bf / n);
            let share = (t1 + t2) as f64 / B44 as f64;
            let met = 3 * (t1 + t2) <= 2 * B44 && equal == 400 * T && same1 && same2;
            println!(
                "KZ bytes bar: KQ's cut at 8 bytes: KNT1 {} bytes ({} + {}); the tree {} bytes ({} + {}); share {:.4} of 4,400,248; read back: equal by bits at {} of 51,200 places; bar (at most two thirds and equal by bits): {}",
                cm(f1 + f2),
                cm(f1),
                cm(f2),
                cm(t1 + t2),
                cm(t1),
                cm(t2),
                share,
                cm(equal),
                if met { "MET" } else { "MISSED" }
            );
            println!("# the first file (K's counts, 0 to 8 bytes) by length:");
            bytes_table(&k.first, 8);
            println!("# the second file (plain counts, 0 to 3 bytes) by length:");
            bytes_table(&k.plain, k.plain.order());
            let side = |t: &NTable| ntree::dirs(t).iter().map(|d| d.sc + d.se + d.sn).sum::<usize>();
            println!("# numbers in side lists: first tree {}, second tree {}", side(&k.first), side(&k.plain));
        }
        Some("read") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            let t = whole(&cx, c);
            let cl = cell(&cx, &t, b);
            print_cell(&cx, &cl);
            if let Some(f) = arg(&a, "--against") {
                let (kq, sha) = read_win(&cx, &f);
                pair_line(&format!("against {f} (sha256 {sha})"), &kq, &cl.win);
            }
        }
        Some("bar") => {
            let cx = cx(&a);
            let (kq, sha) = read_win(&cx, KQ_LEAST);
            if sha != KQ_LEAST_SHA {
                die("KQ's least cell's per-window file moved");
            }
            println!("# KQ's least cell: {}/{KQ_LEAST} sha256 {sha}: {:.10}", cx.kq.display(), avg(&kq));
            let first_cx = Cx { kq: PathBuf::from(KQWIN_FIRST), ..cx };
            let (kq0, sha0) = read_win(&first_cx, KQ_LEAST);
            if sha0 != KQ_LEAST_FIRST_SHA {
                die("KQ's first per-window file moved");
            }
            let cx = Cx { kq: PathBuf::from(KQWIN), ..first_cx };
            let t = whole(&cx, 8);
            let cl = cell(&cx, &t, B44);
            let win_sha = print_cell(&cx, &cl);
            let (m, se, r) = ntable::paired(&kq, &cl.win);
            let k = &cl.built.kq;
            let ctx1: usize = k.first.levels.iter().map(|l| l.ctx.len()).sum();
            let met = m > 0.0 && r > 3.0;
            println!(
                "KZ bits bar: C=8 within 4,400,248 bytes of the tree: {:.4} bits (files {} + {} = {} bytes; contexts kept {}, entries kept {}); KQ's least cell {:.4}; KQ's less KZ {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {}",
                avg(&cl.win),
                cm(cl.t1),
                cm(cl.t2),
                cm(cl.t1 + cl.t2),
                cm(ctx1),
                cm(k.entries()),
                avg(&kq),
                if met { "MET" } else { "MISSED" }
            );
            pair_line(&format!("beside it, against KQ's least cell as printed before its mend, {KQWIN_FIRST}/{KQ_LEAST} (sha256 {sha0})"), &kq0, &cl.win);
            println!("# per-window: {}/win/kz_wholefile_c8_b4400248.txt sha256 {win_sha}; contexts kept and entries kept are the first tree's (the second tree's are on the cell line)", cx.out.display());
        }
        Some("nobar") => {
            let cx = cx(&a);
            let (least, _) = read_win(&cx, KQ_LEAST);
            let t8 = whole(&cx, 8);
            println!("# no bar: C = 6 and 7 within 4,400,248 bytes of the tree");
            for c in [6usize, 7] {
                let cl = cell(&cx, &t8.upto(c), B44);
                print_cell(&cx, &cl);
                pair_line("against KQ's least cell (C=8, 4,400,248)", &least, &cl.win);
                let (own, sha) = read_win(&cx, &format!("kq_wholefile_c{c}_b4400248.txt"));
                pair_line(&format!("against KQ's cell at C={c}, 4,400,248 (sha256 {sha})"), &own, &cl.win);
            }
            println!("# no bar: C = 6, 7, 8 within 12,804,360 bytes of the tree, beside KQ's cells within 12,804,360 KNT1 bytes");
            for c in [6usize, 7, 8] {
                let cl = cell(&cx, &t8.upto(c), B128);
                print_cell(&cx, &cl);
                let (own, sha) = read_win(&cx, &format!("kq_wholefile_c{c}_b12804360.txt"));
                pair_line(&format!("against KQ's cell at C={c}, 12,804,360 (sha256 {sha})"), &own, &cl.win);
            }
            // the smallest tree at C = 8 whose bits are at or under KQ's least cell. The bisection reads the bits on
            // ORIGIN-1's 400 scoring windows (cx.starts), so the tree it lands on is chosen on the scoring windows: it is
            // printed as such and is not a result (the attacker's finding of 2026-12-25).
            let target = avg(&least);
            let (kc, order, rank) = ntree::prepare(&t8).unwrap_or_else(|e| die(&e));
            let sc = ntree::scan(&t8, &kc, &order);
            drop(order);
            let bits_at = |m: usize| -> (f64, usize) {
                let b = ntree::cut_at(&t8, &kc, &rank, &sc, m).unwrap_or_else(|e| die(&e));
                let w: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&b.kq.window_bits(&cx.score.bytes, s))).collect();
                (avg(&w), b.first_bytes + b.plain_bytes)
            };
            let m44 = ntree::prefix_for(&sc, B44).unwrap();
            let (b44, s44) = bits_at(m44);
            println!("# no bar, chosen on the scoring windows: not a result: the smallest tree at C=8 whose bits are at or under KQ's least cell {target:.10}, by bisection on the number of contexts removed in KQ's order (from {} at 4,400,248 bytes: {b44:.10} bits, {} bytes)", cm(m44), cm(s44));
            let (mut lo, mut hi) = (m44, sc.sizes.len() - 1); // bits(lo) <= target; hi: the whole order
            let (bh, sh) = bits_at(hi);
            println!("  m {} : {bh:.10} bits, {} bytes", cm(hi), cm(sh));
            if b44 > target {
                println!("  the cell at 4,400,248 bytes is over KQ's least cell: no smaller tree read");
            } else {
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
                let (bl, sl) = bits_at(lo);
                println!(
                    "KZ no bar, chosen on the scoring windows (not a result): the smallest tree at C=8 with bits at or under KQ's least cell (1.3211): {} bytes ({} contexts removed), {bl:.10} bits; share {:.4} of 4,400,248",
                    cm(sl),
                    cm(lo),
                    sl as f64 / B44 as f64
                );
            }
        }
        Some("pack") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            let t = whole(&cx, c);
            let built = ntree::build(&t, b).unwrap_or_else(|e| die(&e));
            drop(t);
            let (f1, f2) = (ntree::pack(&built.kq.first).unwrap(), ntree::pack(&built.kq.plain).unwrap());
            let (p1, p2) = (cx.out.join(format!("kz_c{c}_b{b}_first.knt2")), cx.out.join(format!("kz_c{c}_b{b}_plain.knt2")));
            std::fs::write(&p1, &f1).unwrap();
            std::fs::write(&p2, &f2).unwrap();
            println!("pack C={c} within {b}: first {} bytes sha256 {} ({}); second {} bytes sha256 {} ({})", f1.len(), sha256::hex(&f1), p1.display(), f2.len(), sha256::hex(&f2), p2.display());
            let back = TreeKq::open(std::fs::read(&p1).unwrap(), std::fs::read(&p2).unwrap()).unwrap_or_else(|e| die(&e.to_string()));
            let same = back.first.to_table() == built.kq.first && back.plain.to_table() == built.kq.plain;
            let mut d = [0f64; 256];
            let mut e = [0f64; 256];
            let mut equal = 0usize;
            for &s in &cx.starts {
                for p in 0..T {
                    let hist = &cx.score.bytes[s..s + p + 1];
                    back.dist(hist, &mut d);
                    built.kq.dist(hist, &mut e);
                    equal += d.iter().zip(&e).all(|(u, v)| u.to_bits() == v.to_bits()) as usize;
                }
            }
            println!("  read back from the files alone: tables {}; equal by bits at {} of 51,200 places", if same { "equal" } else { "DIFFERENT" }, cm(equal));
            if !same || equal != 400 * T {
                std::process::exit(3);
            }
        }
        Some("speed") => {
            let cx = cx(&a);
            let t = whole(&cx, 8);
            let built = ntree::build(&t, B44).unwrap_or_else(|e| die(&e));
            drop(t);
            let k = &built.kq;
            let tree = TreeKq::open(ntree::pack(&k.first).unwrap(), ntree::pack(&k.plain).unwrap()).unwrap_or_else(|e| die(&e.to_string()));
            let k1 = ntable::pack(&k.first, 8);
            let k2 = ntable::pack(&k.plain, k.plain.order());
            println!(
                "speed, native (this machine, one core), KZ's cut at C=8 within 4,400,248 bytes of the tree: trees {} + {} bytes; the same kept contexts as KNT1 files read by nprune's reader (KqFiles, as kq speed reads them) {} + {} bytes; load at start {}",
                cm(built.first_bytes),
                cm(built.plain_bytes),
                cm(k1.len()),
                cm(k2.len()),
                load()
            );
            let files = KqFiles::open(k1, k2).unwrap_or_else(|e| die(&e));
            let text = &cx.score.bytes;
            let (warm, n, cc) = (200_000usize, text.len(), 8usize);
            let mut dist = [0f64; 256];
            for (name, which) in [("one byte's probability", 0), ("the whole 256-way distribution", 1)] {
                let mut run = |who: usize, lo: usize, hi: usize| -> f64 {
                    let mut s = 0.0;
                    for i in lo..hi {
                        let h = &text[i.saturating_sub(cc)..i];
                        let x = text[i];
                        let p = match (who, which) {
                            (0, 0) => tree.prob(h, x),
                            (0, _) => {
                                tree.dist(h, &mut dist);
                                dist[x as usize]
                            }
                            (_, 0) => files.prob(h, x),
                            _ => {
                                files.dist(h, &mut dist);
                                dist[x as usize]
                            }
                        };
                        s -= p.log2();
                    }
                    s
                };
                let w = [run(0, 0, warm), run(1, 0, warm)];
                let mut rates = [Vec::new(), Vec::new()];
                let mut bits = [0.0, 0.0];
                for _ in 0..5 {
                    for who in 0..2 {
                        let t0 = Instant::now();
                        bits[who] = run(who, warm, n);
                        rates[who].push((n - warm) as f64 / t0.elapsed().as_secs_f64());
                    }
                }
                for who in 0..2 {
                    let shown: Vec<String> = rates[who].iter().map(|r| format!("{r:.0}")).collect();
                    let mut r = rates[who].clone();
                    r.sort_by(|x, y| x.partial_cmp(y).unwrap());
                    println!(
                        "{} {name}: {warm} bytes thrown away (bits {:.4}), five readings of {} bytes, the tree's and the KNT1 reader's taken in turn: {} bytes a second; median {:.0}, range {:.0} to {:.0}; stream bits {:.10} a byte",
                        ["tree (KNT2, the walk)", "KNT1 (nprune's reader)"][who],
                        w[who] / warm as f64,
                        n - warm,
                        shown.join(", "),
                        r[2],
                        r[0],
                        r[4],
                        bits[who] / (n - warm) as f64
                    );
                }
            }
            println!("# load at end {}", load());
        }
        _ => die("subcommand: reproduce | bytes | read --c C --budget B [--against FILE] | bar | nobar | pack --c C --budget B | speed"),
    }
}


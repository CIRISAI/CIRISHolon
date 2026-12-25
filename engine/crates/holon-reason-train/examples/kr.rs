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
//! kr pack --c C --budget B        (R50) the cell's two KNT1 files, their sizes and sha256, and the files read back
//!                                 alone at the 400 windows
//! ```
//! Texts: `--train PATH`, `--score PATH`, checked by digest. Outputs under `--out DIR` (default /home/user/runs/kr).
//! Nothing is counted on the scoring text.

use holon_reason_train::data::Text;
use holon_reason_train::ncost;
use holon_reason_train::nescape::{Disc, DiscForm};
use holon_reason_train::nprune::{self, Built, KqFiles};
use holon_reason_train::ntable::{self, Mode, NTable};
use holon_reason_train::sha256;
use holon_reason_train::train::score_starts;
use std::path::{Path, PathBuf};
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
    let tag = format!("{}_wholefile_c{}_b{}", c.who.to_lowercase(), c.c, c.budget);
    let sha = write_win(&cx.out.join("win").join(format!("{tag}.txt")), &cx.starts, &c.win());
    println!(
        "{} cell: counted on whole file, C={}, within {} bytes: {:.4} bits ({:.10}); files {} + {} = {} bytes; entries {} (first file) + {} (second); contexts removed {} (lengths 1..{}: {:?})",
        c.who,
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
    println!("# counted the whole file to {c} bytes in {:.1} s", t0.elapsed().as_secs_f64());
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
        Some("pack") => {
            let cx = cx(&a);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C"));
            let b: usize = arg(&a, "--budget").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--budget B"));
            let t = whole(&cx, c);
            let built = ncost::build(&t, b).unwrap_or_else(|e| die(&e)).built;
            let k = &built.kq;
            let (f1, f2) = (ntable::pack(&k.first, c), ntable::pack(&k.plain, k.plain.order()));
            assert_eq!((f1.len(), f2.len()), (built.first_bytes, built.plain_bytes));
            let (p1, p2) = (cx.out.join(format!("kr_c{c}_first.knt")), cx.out.join(format!("kr_c{c}_plain.knt")));
            for (p, f) in [(&p1, &f1), (&p2, &f2)] {
                std::fs::write(p, f).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
            }
            println!(
                "pack C={c} within {b} bytes: first {} bytes sha256 {} ({}); second {} bytes sha256 {} ({}); together {}; entries {} and {}",
                f1.len(),
                sha256::hex(&f1),
                p1.display(),
                f2.len(),
                sha256::hex(&f2),
                p2.display(),
                f1.len() + f2.len(),
                k.entries(),
                k.plain.entries(k.plain.order())
            );
            let mem: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&k.window_bits(&cx.score.bytes, s))).collect();
            let read = |p: &Path| std::fs::read(p).unwrap_or_else(|e| die(&format!("{}: {e}", p.display())));
            let back = KqFiles::open(read(&p1), read(&p2)).unwrap_or_else(|e| die(&e));
            let win: Vec<f64> = cx.starts.iter().map(|&s| ntable::mean(&back.window_bits(&cx.score.bytes, s))).collect();
            let same = win.iter().zip(&mem).filter(|(x, y)| x.to_bits() == y.to_bits()).count();
            let tag = cx.out.join("win").join(format!("kr_files_c{c}_b{b}.txt"));
            let sha = write_win(&tag, &cx.starts, &win);
            println!(
                "  read back from the files alone by KQ's reader: {:.10} bits; in memory {:.10}; {same} of 400 window means equal bit for bit; per-window values {} sha256 {sha}",
                avg(&win),
                avg(&mem),
                tag.display()
            );
            if same != 400 || back.disc != k.disc || back.disc_plain != k.disc_plain {
                println!("the files do not read as the cut in memory: STOP");
                std::process::exit(3);
            }
        }
        _ => die("subcommand: reproduce | cost --c C | read --c C --budget B | bar | nobar128 | share | reform | pack --c C --budget B"),
    }
}

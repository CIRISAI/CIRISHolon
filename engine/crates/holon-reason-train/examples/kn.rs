//! R36, lines KN and KP of REASON.md part 6.3: counted tables with back-off on ORIGIN-1's 400 scoring windows beside
//! arm (a) at seed 9, window by window; the bits by place; the packed layout; its native speed; the pursuit's cuts.
//!
//! ```text
//! kn windows [--out DIR]
//! kn score   [--out DIR]
//! kn place   [--out DIR]
//! kn pack    --c C [--out DIR]
//! kn speed   --c C [--out DIR]
//! kn pursuit [--out DIR]
//! kn second  [--out DIR]
//! ```
//! Texts: `--train PATH` (TinyStories-valid, checked by digest), `--score PATH` (ORIGIN-1's scoring text, checked by
//! digest); weights `--arm-a PATH`, `--arm-b PATH` (the exploring pair at seed 9). DIR defaults to /home/user/runs/kn.

use holon_reason_train::armio;
use holon_reason_train::beat::{Arm, V};
use holon_reason_train::data::Text;
use holon_reason_train::ntable::{self, Mode, NTable, Packed, Predict, CMAX, FIRST};
use holon_reason_train::train::{score_starts, T};
use holon_reason_train::{logp, sha256};
use std::path::PathBuf;
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const ARM_A: &str = "/home/user/runs/explore/arm_a.s9.1500.bin";
const ARM_B: &str = "/home/user/runs/explore/arm_b.s9.1500.bin";
const OUT: &str = "/home/user/runs/kn";
const SEED: u64 = 9;
const STEPS: usize = 1_500;
const LN2: f64 = std::f64::consts::LN_2;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kn: {msg}");
    std::process::exit(2)
}

struct Ctx {
    train: Text,
    score: Text,
    starts: Vec<usize>,
    out: PathBuf,
    arm_a: PathBuf,
    arm_b: PathBuf,
}

fn ctx(a: &[String], need_train: bool) -> Ctx {
    let score = Text::score(&PathBuf::from(arg(a, "--score").unwrap_or(SCORE.into())));
    let train = if need_train {
        Text::valid(&PathBuf::from(arg(a, "--train").unwrap_or(TRAIN.into())))
    } else {
        Text { bytes: vec![], source: holon_reason_train::data::Source::Valid, offset: 0 }
    };
    let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(&out).unwrap_or_else(|e| die(&e.to_string()));
    Ctx {
        train,
        score,
        starts,
        out,
        arm_a: PathBuf::from(arg(a, "--arm-a").unwrap_or(ARM_A.into())),
        arm_b: PathBuf::from(arg(a, "--arm-b").unwrap_or(ARM_B.into())),
    }
}

/// An arm on the 400 windows: each window's bits by the log-probability path (`logp::rows`, the stored f32 `ln p`
/// at the target), the bits at each of its 128 places, and the trainer's own mean (`forward`'s nats summed in
/// `train::score`'s order).
struct ArmRead {
    sha: String,
    win: Vec<f64>,
    place: Vec<[f64; T]>,
    forward: f64,
}

fn arm_read(arm: Arm, path: &PathBuf, cx: &Ctx) -> ArmRead {
    let (mut net, sha) = armio::load_net(arm, path).unwrap_or_else(|e| die(&e));
    let mut lp = vec![0f32; T * V];
    let mut nats = 0.0f64;
    let (mut win, mut place) = (Vec::new(), Vec::new());
    for &s in &cx.starts {
        let w = cx.score.window(s, T + 1);
        nats += net.forward(w);
        logp::rows(&net, &mut lp);
        let mut pl = [0f64; T];
        for t in 0..T {
            pl[t] = -(lp[t * V + logp::target(w, t)] as f64) / LN2;
        }
        win.push(logp::window_nats(w, &lp) / LN2);
        place.push(pl);
    }
    ArmRead { sha, win, place, forward: nats / cx.starts.len() as f64 / LN2 }
}

fn table_place(t: &NTable, cx: &Ctx, c: usize) -> Vec<[f64; T]> {
    cx.starts
        .iter()
        .map(|&s| {
            let b = ntable::window_bits(t, &cx.score.bytes, s, c);
            let mut pl = [0f64; T];
            pl.copy_from_slice(&b);
            pl
        })
        .collect()
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn arm_a_checked(cx: &Ctx) -> ArmRead {
    let a = arm_read(Arm::Beat, &cx.arm_a, cx);
    let m = avg(&a.win);
    println!(
        "arm (a) s9 weights {} sha256 {}: log-probability path {:.4} ({:.9}); the trainer's forward mean {:.4} ({:.9}); 400 windows",
        cx.arm_a.display(),
        a.sha,
        m,
        m,
        a.forward,
        a.forward
    );
    if format!("{m:.4}") != "1.6379" || format!("{:.4}", a.forward) != "1.6379" {
        println!("STOP: arm (a) s9 does not print the trainer's 1.6379: the windows or the scoring are not the trainer's");
        std::process::exit(3);
    }
    a
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("windows") => {
            let cx = ctx(&a, false);
            let mut bytes = Vec::with_capacity(400 * (T + 1));
            let mut st = String::new();
            for &s in &cx.starts {
                bytes.extend_from_slice(cx.score.window(s, T + 1));
                st.push_str(&format!("{s}\n"));
            }
            std::fs::write(cx.out.join("windows.u8"), &bytes).unwrap();
            std::fs::write(cx.out.join("starts.txt"), &st).unwrap();
            println!(
                "windows: 400 windows of 129 bytes from train::score_starts on the scoring text, {} bytes, sha256 {}; starts.txt sha256 {}",
                bytes.len(),
                sha256::hex(&bytes),
                sha256::hex(st.as_bytes())
            );
        }
        Some("score") => {
            let cx = ctx(&a, true);
            let arm = arm_a_checked(&cx);
            println!("counted_on\tcontext\tentries\tbytes_held\tbits\tdiff_arm_a_less_table\tse\tratio");
            let mut bar = None;
            for mode in [Mode::First(FIRST), Mode::Windows { seed: SEED, steps: STEPS }, Mode::Whole] {
                let t0 = Instant::now();
                let tab = ntable::count_mode(&cx.train, mode, CMAX);
                let secs = t0.elapsed().as_secs_f64();
                for c in 0..=CMAX {
                    let bits: Vec<f64> =
                        cx.starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&tab, &cx.score.bytes, s, c))).collect();
                    let (m, se, r, v) = ntable::kn_bar(&arm.win, &bits);
                    let b = avg(&bits);
                    println!(
                        "{}\t{c}\t{}\t{}\t{b:.4}\t{m:.4}\t{se:.4}\t{r:.2}",
                        mode.name(),
                        tab.entries(c),
                        ntable::packed_size(&tab, c)
                    );
                    if ntable::is_kn_bar_cell(mode, c) {
                        bar = Some((b, m, se, r, v));
                    }
                }
                println!("# counted {} in {secs:.1} s", mode.name());
            }
            let (b, m, se, r, v) = bar.unwrap();
            println!(
                "KN bar: table c=5 on the first 3,072,000 bytes: {b:.4}; arm (a) s9: {:.4}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {v}",
                avg(&arm.win)
            );
        }
        Some("place") => {
            let cx = ctx(&a, true);
            let pa = arm_a_checked(&cx);
            let pb = arm_read(Arm::Plain, &cx.arm_b, &cx);
            println!("arm (b) s9 sha256 {}: log-probability path {:.4}; forward {:.4}", pb.sha, avg(&pb.win), pb.forward);
            let tab = ntable::count_mode(&cx.train, Mode::First(FIRST), 5);
            let t3 = table_place(&tab, &cx, 3);
            let t5 = table_place(&tab, &cx, 5);
            let preds: [(&str, &Vec<[f64; T]>); 4] =
                [("arm_a", &pa.place), ("arm_b", &pb.place), ("table_c3", &t3), ("table_c5", &t5)];
            let mut tsv = String::from("place\tarm_a\tarm_b\ttable_c3\ttable_c5\n");
            for t in 0..T {
                tsv.push_str(&format!("{}", t + 1));
                for (_, p) in &preds {
                    tsv.push_str(&format!("\t{:.6}", p.iter().map(|w| w[t]).sum::<f64>() / p.len() as f64));
                }
                tsv.push('\n');
            }
            std::fs::write(cx.out.join("place.tsv"), &tsv).unwrap();
            println!("place.tsv: 128 rows, sha256 {}", sha256::hex(tsv.as_bytes()));
            let bands = [(1usize, 8usize), (9, 32), (33, 64), (65, 128)];
            let band = ntable::band;
            let g = |p: &Vec<[f64; T]>| -> Vec<f64> { p.iter().map(ntable::gain).collect() };
            println!("predictor\tm(1..8)\tm(9..32)\tm(33..64)\tm(65..128)\tG");
            for (name, p) in &preds {
                let ms: Vec<f64> = bands.iter().map(|&(lo, hi)| avg(&p.iter().map(|w| band(w, lo, hi)).collect::<Vec<_>>())).collect();
                println!("{name}\t{:.4}\t{:.4}\t{:.4}\t{:.4}\t{:.4}", ms[0], ms[1], ms[2], ms[3], avg(&g(p)));
            }
            let far5: Vec<f64> = t5.iter().map(|w| band(w, 65, 128)).collect();
            for (tag, p) in [("a", &pa.place), ("b", &pb.place)] {
                let (m, se, r, v) = ntable::kp_bar(p, &t5);
                let far: Vec<f64> = p.iter().map(|w| band(w, 65, 128)).collect();
                let (fm, fse, fr) = ntable::paired(&far, &far5);
                if tag == "a" {
                    println!("KP bar: G(a) - G(table 5) = {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {v}");
                } else {
                    println!("KP beside, no bar: G(b) - G(table 5) = {m:.4} +- {se:.4}; ratio {r:.2}");
                }
                println!("KP beside, no bar: arm ({tag}) less table 5 in places 65 to 128 = {fm:.4} +- {fse:.4}; ratio {fr:.2}");
            }
        }
        Some("pack") => {
            let cx = ctx(&a, true);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C is needed"));
            let tab = ntable::count_mode(&cx.train, Mode::First(FIRST), c);
            let buf = ntable::pack(&tab, c);
            let path = cx.out.join(format!("table_first{FIRST}_c{c}.knt"));
            std::fs::write(&path, &buf).unwrap();
            println!("pack c={c} first {FIRST} bytes: {} bytes, {} entries, sha256 {}, {}", buf.len(), tab.entries(c), sha256::hex(&buf), path.display());
            for (l, lev) in tab.levels.iter().enumerate() {
                println!(
                    "  length {l}: {} contexts, {} entries, key {} bytes, n(s) {} bytes, count {} bytes",
                    lev.ctx.len(),
                    lev.entries(),
                    ntable::key_width(l),
                    ntable::width(lev.total.iter().copied().max().unwrap_or(0)),
                    ntable::width(lev.count.iter().copied().max().unwrap_or(0) as u64)
                );
            }
            let back = Packed::open(std::fs::read(&path).unwrap()).unwrap_or_else(|e| die(&e));
            let (mut same, mut bm, mut bp) = (0usize, 0.0f64, 0.0f64);
            for &s in &cx.starts {
                let m = ntable::mean(&ntable::window_bits(&tab, &cx.score.bytes, s, c));
                let p = ntable::mean(&ntable::window_bits(&back, &cx.score.bytes, s, c));
                same += (m.to_bits() == p.to_bits()) as usize;
                bm += m;
                bp += p;
            }
            println!(
                "read back from the file alone: {:.9} bits; in memory {:.9}; {same} of 400 window means equal bit for bit",
                bp / 400.0,
                bm / 400.0
            );
        }
        Some("speed") => {
            let cx = ctx(&a, false);
            let c: usize = arg(&a, "--c").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--c C is needed"));
            let path = cx.out.join(format!("table_first{FIRST}_c{c}.knt"));
            let buf = std::fs::read(&path).unwrap_or_else(|e| die(&format!("{}: {e} (run pack first)", path.display())));
            let sha = sha256::hex(&buf);
            let pk = Packed::open(buf).unwrap_or_else(|e| die(&e));
            let text = &cx.score.bytes;
            let (warm, n) = (200_000usize, text.len());
            let one = |lo: usize, hi: usize| -> f64 {
                let mut s = 0.0;
                for i in lo..hi {
                    s -= pk.prob(&text[i.saturating_sub(c)..i], text[i], c).log2();
                }
                s
            };
            let mut dist = [0f64; 256];
            let mut all = |lo: usize, hi: usize| -> f64 {
                let mut s = 0.0;
                for i in lo..hi {
                    pk.dist(&text[i.saturating_sub(c)..i], c, &mut dist);
                    s -= dist[text[i] as usize].log2();
                }
                s
            };
            println!("speed, native (this machine, one core, beside three training runs), packed table {} sha256 {sha}", path.display());
            for (name, which) in [("one byte's probability", 0), ("the whole 256-way distribution", 1)] {
                let w = if which == 0 { one(0, warm) } else { all(0, warm) };
                let mut rates = Vec::new();
                let mut bits = 0.0;
                for _ in 0..5 {
                    let t0 = Instant::now();
                    bits = if which == 0 { one(warm, n) } else { all(warm, n) };
                    rates.push((n - warm) as f64 / t0.elapsed().as_secs_f64());
                }
                let shown: Vec<String> = rates.iter().map(|r| format!("{r:.0}")).collect();
                rates.sort_by(|x, y| x.partial_cmp(y).unwrap());
                println!(
                    "c={c} {name}: {} bytes thrown away (bits {:.4}), five readings of {} bytes: {} bytes a second; median {:.0}, range {:.0} to {:.0}; stream bits {:.4} a byte",
                    warm,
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
        Some("pursuit") => {
            let cx = ctx(&a, true);
            let arm = arm_a_checked(&cx);
            let budgets = [
                ("4.4 MB", std::fs::metadata(&cx.arm_a).map(|m| m.len() as usize).unwrap_or(4_400_248)),
                ("12.8 MB", std::fs::metadata(&cx.arm_b).map(|m| m.len() as usize).unwrap_or(12_804_360)),
            ];
            let t0 = Instant::now();
            let whole = ntable::count_mode(&cx.train, Mode::Whole, CMAX);
            println!("# counted the whole file to {CMAX} bytes in {:.1} s", t0.elapsed().as_secs_f64());
            println!("context\tcounted_on\tcut\tentries\tbytes_held\tbits\tdiff_arm_a_less_table\tse\tratio");
            for c in [5usize, 6, 7, 8] {
                let full = whole.upto(c);
                let mut rows: Vec<(String, NTable, usize)> = vec![("uncut".into(), full.clone(), 0)];
                for (name, b) in budgets {
                    let (t, m) = ntable::cut(&full, c, b);
                    rows.push((format!("by entries to {name} ({b} bytes), {m} entries removed"), t, m));
                }
                for (name, b) in budgets {
                    let (t, m) = ntable::cut_contexts(&full, c, b);
                    rows.push((format!("by contexts to {name} ({b} bytes), {m} contexts removed"), t, m));
                }
                for (name, t, _) in rows {
                    let buf = ntable::pack(&t, c);
                    let pk = Packed::open(buf).unwrap();
                    let bits: Vec<f64> =
                        cx.starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&pk, &cx.score.bytes, s, c))).collect();
                    let (m, se, r) = ntable::paired(&arm.win, &bits);
                    println!(
                        "{c}\twhole file\t{name}\t{}\t{}\t{:.4}\t{m:.4}\t{se:.4}\t{r:.2}",
                        t.entries(c),
                        pk.buf.len(),
                        avg(&bits)
                    );
                }
            }
        }
        Some("second") => {
            // The pursuit's rows and KN's bar cell on a second draw of 400 windows of the scoring text, none meeting
            // ORIGIN-1's 400 (ntable::second_draw): a check of the pick made on ORIGIN-1's windows.
            let mut cx = ctx(&a, true);
            let first = cx.starts.clone();
            cx.starts = ntable::second_draw(cx.score.bytes.len(), &first, 400, SEED);
            let mut st = String::new();
            for &s in &cx.starts {
                st.push_str(&format!("{s}\n"));
            }
            std::fs::write(cx.out.join("second_starts.txt"), &st).unwrap();
            println!("second draw: 400 windows of 129 bytes, none meeting ORIGIN-1's 400; second_starts.txt sha256 {}", sha256::hex(st.as_bytes()));
            let arm = arm_read(Arm::Beat, &cx.arm_a, &cx);
            println!("arm (a) s9 sha256 {} on the second draw: log-probability path {:.4} ({:.9}); forward {:.4}", arm.sha, avg(&arm.win), avg(&arm.win), arm.forward);
            let tab = ntable::count_mode(&cx.train, Mode::First(FIRST), ntable::BAR_CONTEXT);
            let bits: Vec<f64> = cx
                .starts
                .iter()
                .map(|&s| ntable::mean(&ntable::window_bits(&tab, &cx.score.bytes, s, ntable::BAR_CONTEXT)))
                .collect();
            let (m, se, r, v) = ntable::kn_bar(&arm.win, &bits);
            println!(
                "KN beside, second draw, no bar: table c=5 on the first 3,072,000 bytes: {:.4}; arm (a) s9: {:.4}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}; over 3: {v}",
                avg(&bits),
                avg(&arm.win)
            );
            let budgets = [
                ("4.4 MB", std::fs::metadata(&cx.arm_a).map(|m| m.len() as usize).unwrap_or(4_400_248)),
                ("12.8 MB", std::fs::metadata(&cx.arm_b).map(|m| m.len() as usize).unwrap_or(12_804_360)),
            ];
            let whole = ntable::count_mode(&cx.train, Mode::Whole, CMAX);
            println!("context\tcounted_on\tcut\tentries\tbytes_held\tbits\tdiff_arm_a_less_table\tse\tratio");
            // best[b]: (bits, name) of the lowest cut row at budget b
            let mut best: [(f64, String); 2] = [(f64::INFINITY, String::new()), (f64::INFINITY, String::new())];
            let mut picked: Vec<String> = Vec::new();
            for c in [5usize, 6, 7, 8] {
                let full = whole.upto(c);
                let mut rows: Vec<(String, Option<usize>, NTable)> = vec![("uncut".into(), None, full.clone())];
                for (bi, (name, b)) in budgets.iter().enumerate() {
                    let (t, m) = ntable::cut(&full, c, *b);
                    rows.push((format!("by entries to {name} ({b} bytes), {m} entries removed"), Some(bi), t));
                }
                for (bi, (name, b)) in budgets.iter().enumerate() {
                    let (t, m) = ntable::cut_contexts(&full, c, *b);
                    rows.push((format!("by contexts to {name} ({b} bytes), {m} contexts removed"), Some(bi), t));
                }
                for (name, bi, t) in rows {
                    let pk = Packed::open(ntable::pack(&t, c)).unwrap();
                    let bits: Vec<f64> =
                        cx.starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&pk, &cx.score.bytes, s, c))).collect();
                    let (m, se, r, v) = ntable::kn_bar(&arm.win, &bits);
                    let b = avg(&bits);
                    let line = format!("{c}\twhole file\t{name}\t{}\t{}\t{b:.4}\t{m:.4}\t{se:.4}\t{r:.2}", t.entries(c), pk.buf.len());
                    println!("{line}");
                    if let Some(bi) = bi {
                        let key = format!("{c} bytes {}", name.split(" (").next().unwrap());
                        if b < best[bi].0 {
                            best[bi] = (b, key.clone());
                        }
                        if (c == 7 && bi == 0 || c == 8 && bi == 1) && name.starts_with("by contexts") {
                            picked.push(format!("{key}: {b:.4}, arm (a) less it {m:.4} +- {se:.4}, ratio {r:.2}, over 3: {v}"));
                        }
                    }
                }
            }
            for p in &picked {
                println!("second draw, the pick of ORIGIN-1's windows: {p}");
            }
            for (bi, (name, _)) in budgets.iter().enumerate() {
                println!("second draw, lowest cut row at {name}: {} ({:.4})", best[bi].1, best[bi].0);
            }
        }
        _ => die("subcommand: windows | score | place | pack --c C | speed --c C | pursuit | second"),
    }
}

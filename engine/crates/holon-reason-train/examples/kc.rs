//! R42, line KC of REASON.md part 6.3: a match on the window's own bytes beside KN's 5-byte table (`src/nmatch.rs`).
//!
//! ```text
//! kc dev    [--out DIR]   the 400 held-out windows, the weights by bin of m fitted there (lambdas.txt, held_starts.txt)
//! kc read   [--out DIR]   ORIGIN-1's 400 windows: T and KC window by window, KP's bands, the two bars, arm (a) beside
//! kc stream [--no-speed]  the scoring text as one stream, the match reaching back 1,024 and 65,536 bytes, the entries
//!                         held; speed (skipped with --no-speed)
//! ```
//! Texts: `--train PATH` (TinyStories-valid, by digest), `--score PATH` (ORIGIN-1's scoring text, by digest); weights
//! `--arm-a PATH`; the packed table `--knt PATH` for `stream`. DIR defaults to /home/user/runs/kc.

use holon_reason_train::armio;
use holon_reason_train::beat::{Arm, V};
use holon_reason_train::data::Text;
use holon_reason_train::nmatch::{self, Matcher, Place, BIN_NAMES, FIRST, KDEN, NBH, NBM};
use holon_reason_train::ntable::{self, Mode, Packed, Predict};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{score_starts, T};
use holon_reason_train::{logp, sha256};
use std::path::PathBuf;
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const ARM_A: &str = "/home/user/runs/explore/arm_a.s9.1500.bin";
const KNT: &str = "/home/user/runs/kn/table_first3072000_c5.knt";
const KNT_SHA: &str = "1710218bd8620cb6aa22c07d9b9f12eb885cd4b8f658bf101d3b5a72316e88d3";
const OUT: &str = "/home/user/runs/kc";
const SEED: u64 = 9;
const C: usize = 5;
const LN2: f64 = std::f64::consts::LN_2;
/// A cell of (bin of m, bin of H) with fewer held-out places takes its m-bin's weight.
const CELL_MIN: usize = 50;
/// The stream protocol of `kn speed`: bytes 0 .. 200,000 history only, the next 1,800,000 predicted.
const WARM: usize = 200_000;
const SPAN: usize = 1_800_000;
const REACHES: [usize; 2] = [1_024, 65_536];

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("kc: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn out_dir(a: &[String]) -> PathBuf {
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(&out).unwrap_or_else(|e| die(&e.to_string()));
    out
}

fn train_text(a: &[String]) -> Text {
    Text::valid(&PathBuf::from(arg(a, "--train").unwrap_or(TRAIN.into())))
}

fn score_text(a: &[String]) -> Text {
    Text::score(&PathBuf::from(arg(a, "--score").unwrap_or(SCORE.into())))
}

/// The held-out draw, checked: no window touches the first 3,072,000 bytes.
fn held(train: &Text) -> nmatch::Draw {
    let d = nmatch::draw_heldout(train.bytes.len(), FIRST, &mut SplitMix64(stream_seed(SEED, "kc dev")), 400);
    if d.starts.iter().any(|&s| s < FIRST) {
        die("a held-out window touches the counted bytes");
    }
    d
}

fn fit_print(hp: &[Place]) -> [usize; NBM] {
    let (ks, empty) = nmatch::fit(hp);
    for b in empty {
        println!("bin m {}: no held-out place; lambda 0", BIN_NAMES[b]);
    }
    ks
}

fn hit_table(name: &str, sets: &[(&str, &[Place])], ks: &[usize; NBM]) {
    println!("{name}: bin of m\tlambda\t{}", sets.iter().map(|(n, _)| format!("{n} places\t{n} hit rate")).collect::<Vec<_>>().join("\t"));
    for b in 0..NBM {
        let mut row = format!("{}\t{:.2}", BIN_NAMES[b], nmatch::lam_of(ks[b]));
        for (_, ps) in sets {
            let cell: Vec<&Place> = ps.iter().filter(|q| q.bm == b).collect();
            let hits = cell.iter().filter(|q| q.hit).count();
            let rate = if cell.is_empty() { f64::NAN } else { hits as f64 / cell.len() as f64 };
            row.push_str(&format!("\t{}\t{:.4}", cell.len(), rate));
        }
        println!("{row}");
    }
}

/// Window means and the per-place bits of a set of windows under one weight a bin (or a weight a cell).
fn kc_bits(wins: &[Vec<Place>], lam: impl Fn(&Place) -> f64) -> Vec<[f64; T]> {
    wins.iter()
        .map(|w| {
            let mut pl = [0f64; T];
            for (t, q) in w.iter().enumerate() {
                pl[t] = nmatch::bits(lam(q), q.hit, q.p);
            }
            pl
        })
        .collect()
}

fn band(w: &[f64; T], lo: usize, hi: usize) -> f64 {
    w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64
}

fn gs(p: &[[f64; T]]) -> Vec<f64> {
    p.iter().map(|w| band(w, 9, 32) - band(w, 65, 128)).collect()
}

fn bands(p: &[[f64; T]]) -> [f64; 5] {
    let b = |lo, hi| avg(&p.iter().map(|w| band(w, lo, hi)).collect::<Vec<_>>());
    [b(1, 8), b(9, 32), b(33, 64), b(65, 128), avg(&gs(p))]
}

fn means(p: &[[f64; T]]) -> Vec<f64> {
    p.iter().map(|w| w.iter().sum::<f64>() / T as f64).collect()
}

/// Arm (a) on the 400 windows, as `examples/kn.rs` `arm_read`: each window's bits by the log-probability path, its
/// bits at each place, and the trainer's own forward mean.
fn arm_read(path: &PathBuf, score: &Text, starts: &[usize]) -> (String, Vec<f64>, Vec<[f64; T]>, f64) {
    let (mut net, sha) = armio::load_net(Arm::Beat, path).unwrap_or_else(|e| die(&e));
    let mut lp = vec![0f32; T * V];
    let mut nats = 0.0f64;
    let (mut win, mut place) = (Vec::new(), Vec::new());
    for &s in starts {
        let w = score.window(s, T + 1);
        nats += net.forward(w);
        logp::rows(&net, &mut lp);
        let mut pl = [0f64; T];
        for t in 0..T {
            pl[t] = -(lp[t * V + logp::target(w, t)] as f64) / LN2;
        }
        win.push(logp::window_nats(w, &lp) / LN2);
        place.push(pl);
    }
    (sha, win, place, nats / starts.len() as f64 / LN2)
}

/// The stream's bits a byte and, for speed, the same pass with nothing stored: bytes `lo .. hi` of `text`, history
/// from `hist_lo`, the match of `reach` (or none) with one weight a bin.
fn stream_pass<P: Predict>(tab: &P, text: &[u8], hist_lo: usize, lo: usize, hi: usize, reach: Option<usize>, ks: &[usize; NBM]) -> f64 {
    let mut mt = reach.map(Matcher::new);
    let mut s = 0.0;
    for i in hist_lo + 1..hi {
        let t = i - 1;
        let mm = mt.as_mut().map(|m| m.step(text, hist_lo, t));
        if i < lo {
            continue;
        }
        let x = text[i];
        let p = tab.prob(&text[i.saturating_sub(C).max(hist_lo)..i], x, C);
        s += match mm {
            Some(mm) => nmatch::bits(nmatch::lam_of(ks[nmatch::bin_m(mm.m)]), mm.bstar(text) == Some(x), p),
            None => -p.log2(),
        };
    }
    s / (hi - lo.max(hist_lo + 1)) as f64
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("dev") => {
            let out = out_dir(&a);
            let train = train_text(&a);
            let d = held(&train);
            let least = *d.starts.iter().min().unwrap();
            let st: String = d.starts.iter().map(|s| format!("{s}\n")).collect();
            std::fs::write(out.join("held_starts.txt"), &st).unwrap();
            println!(
                "held-out (stream \"kc dev\", seed {SEED}): {} drawn, {} refused under byte {FIRST}, {} kept; least start {least}, so no held-out byte is in the counted bytes; held_starts.txt sha256 {}",
                d.drawn,
                d.refused,
                d.starts.len(),
                sha256::hex(st.as_bytes())
            );
            let tab = ntable::count_mode(&train, Mode::First(FIRST), C);
            let hp: Vec<Place> = nmatch::places_of(&tab, C, &train.bytes, &d.starts).concat();
            let ks = fit_print(&hp);
            hit_table("held-out", &[("held-out", &hp)], &ks);
            let tb = avg(&hp.iter().map(|q| -q.p.log2()).collect::<Vec<_>>());
            println!("held-out bits: table alone {tb:.6}; with the match {:.6}", nmatch::mean_bits(&hp, &ks));
            let line: Vec<String> = ks.iter().map(|k| k.to_string()).collect();
            std::fs::write(out.join("lambdas.txt"), format!("{}\n", line.join(" "))).unwrap();
            println!("lambdas.txt (k of lambda = k / {KDEN}, bins {}): {}", BIN_NAMES.join(" "), line.join(" "));
        }
        Some("read") => {
            let out = out_dir(&a);
            let train = train_text(&a);
            let score = score_text(&a);
            let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
            let tab = ntable::count_mode(&train, Mode::First(FIRST), C);
            let d = held(&train);
            // the weights on the held-out windows alone (nmatch::kc_read), checked against kc dev's lambdas.txt
            let kr = nmatch::kc_read(&tab, C, &train.bytes, &d.starts, &score.bytes, &starts);
            for b in &kr.empty {
                println!("bin m {}: no held-out place; lambda 0", BIN_NAMES[*b]);
            }
            let ks = kr.ks;
            let lpath = out.join("lambdas.txt");
            let lbuf = std::fs::read(&lpath).unwrap_or_else(|e| die(&format!("{}: {e} (run kc dev first)", lpath.display())));
            let want = format!("{}\n", ks.iter().map(|k| k.to_string()).collect::<Vec<_>>().join(" "));
            if lbuf != want.as_bytes() {
                die(&format!("the refit on the held-out windows ({}) is not kc dev's lambdas.txt", want.trim()));
            }
            println!("lambdas.txt sha256 {}: equal to the refit on the held-out windows", sha256::hex(&lbuf));
            let sp = kr.score;
            let hp = kr.held;
            let tpl = kc_bits(&sp, |_| 0.0);
            // T through KN's own path, window by window, for the reproduction
            let kn_win: Vec<f64> = starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&tab, &score.bytes, s, C))).collect();
            let t_win = means(&tpl);
            let same = kn_win.iter().zip(&t_win).filter(|(x, y)| x.to_bits() == y.to_bits()).count();
            let tb = bands(&tpl);
            let tmean = avg(&kn_win);
            println!(
                "table 5 alone: {tmean:.9} bits by ntable::window_bits; KC's path at lambda 0 equal bit for bit in {same} of 400 window means; bands {:.4} {:.4} {:.4} {:.4} G = {:.4}",
                tb[0], tb[1], tb[2], tb[3], tb[4]
            );
            let arm_path = PathBuf::from(arg(&a, "--arm-a").unwrap_or(ARM_A.into()));
            let (sha, awin, apl, afwd) = arm_read(&arm_path, &score, &starts);
            println!("arm (a) s9 sha256 {sha}: log-probability path {:.9}; forward {:.9}", avg(&awin), afwd);
            let shown = format!("{:.4} {:.4} {:.4} {:.4} {:.4}", tb[0], tb[1], tb[2], tb[3], tb[4]);
            let ok = format!("{tmean:.9}") == "1.512135718"
                && same == 400
                && shown == "1.8962 1.4753 1.5040 1.4820 -0.0066"
                && format!("{:.9}", avg(&awin)) == "1.637913350";
            if !ok {
                println!("reproduced: no ({tmean:.9}, {same} of 400, bands {shown}, arm {:.9}): STOP", avg(&awin));
                std::process::exit(3);
            }
            println!("reproduced: yes");
            let kpl = kc_bits(&sp, |q| nmatch::lam_of(ks[q.bm]));
            let k_win = means(&kpl);
            let kb = bands(&kpl);
            let ab = bands(&apl);
            println!("predictor\tm(1..8)\tm(9..32)\tm(33..64)\tm(65..128)\tG\tbits");
            for (n, b, w) in [("table_c5", tb, &t_win), ("kc", kb, &k_win), ("arm_a", ab, &awin)] {
                println!("{n}\t{:.4}\t{:.4}\t{:.4}\t{:.4}\t{:.4}\t{:.4}", b[0], b[1], b[2], b[3], b[4], avg(w));
            }
            let (dm, dse, dr) = ntable::paired(&kn_win, &k_win);
            println!(
                "KC bits bar: table 5 alone {:.6} bits; with the match {:.6} bits; table less KC {dm:.6} +- {dse:.6}; ratio {dr:.2}; bar (ratio over 3): {}",
                tmean,
                avg(&k_win),
                nmatch::verdict(dr, dm)
            );
            let (gk, gt, ga) = (gs(&kpl), gs(&tpl), gs(&apl));
            let (fm, fse, fr) = ntable::paired(&gk, &gt);
            println!(
                "KC far bar: G(KC) - G(table) = {fm:.6} +- {fse:.6}; ratio {fr:.2}; bar (ratio over 3): {}; G(table) = {:.6}, G(KC) = {:.6}, G(arm a) = {:.6}",
                nmatch::verdict(fr, fm),
                avg(&gt),
                avg(&gk),
                avg(&ga)
            );
            let show = |name: &str, x: &nmatch::Spread| {
                println!(
                    "beside, no bar: {name} window by window: over zero in {} of 400, under in {}; median {:.6}; quantiles 5% {:.6}, 25% {:.6}, 75% {:.6}, 95% {:.6}; largest {:.6}; the largest tenth (40 windows) carry {:.3} of the sum",
                    x.over, x.under, x.median, x.q05, x.q25, x.q75, x.q95, x.max, x.top_tenth_share
                )
            };
            let dbits: Vec<f64> = kn_win.iter().zip(&k_win).map(|(t, k)| t - k).collect();
            show("table less KC", &nmatch::spread(&dbits));
            let dg: Vec<f64> = gk.iter().zip(&gt).map(|(k, t)| k - t).collect();
            show("G(KC) - G(table)", &nmatch::spread(&dg));
            let (am, ase, ar) = ntable::paired(&ga, &gk);
            println!("beside, no bar: G(arm a) - G(KC) = {am:.6} +- {ase:.6}; ratio {ar:.2}");
            let (bm, bse, br) = ntable::paired(&awin, &k_win);
            println!("beside, no bar: arm (a) less KC = {bm:.6} +- {bse:.6}; ratio {br:.2}");
            let far = |p: &[[f64; T]]| p.iter().map(|w| band(w, 65, 128)).collect::<Vec<_>>();
            let (cm, cse, cr) = ntable::paired(&far(&tpl), &far(&kpl));
            println!("beside, no bar: table less KC in places 65 to 128 = {cm:.6} +- {cse:.6}; ratio {cr:.2}");
            let spf: Vec<Place> = sp.concat();
            hit_table("weights and hit rates", &[("held-out", &hp), ("scoring", &spf)], &ks);
            // lambda by bin of m and bin of the table's entropy
            let g2 = nmatch::fit2(&hp, &ks, CELL_MIN);
            println!("lambda by (bin of m, bin of H), edges {:?}; a cell under {CELL_MIN} held-out places takes its m-bin's lambda (marked *)", nmatch::EDGES);
            println!("bin m\\H\t{}", (0..NBH).map(|h| h.to_string()).collect::<Vec<_>>().join("\t"));
            for b in 1..NBM {
                let row: Vec<String> = (0..NBH)
                    .map(|hb| {
                        let n = hp.iter().filter(|q| q.bm == b && nmatch::bin_h(q.h) == hb).count();
                        format!("{:.2}{} ({n})", nmatch::lam_of(g2[b][hb]), if n < CELL_MIN { "*" } else { "" })
                    })
                    .collect();
                println!("{}\t{}", BIN_NAMES[b], row.join("\t"));
            }
            let k2 = kc_bits(&sp, |q| if q.bm == 0 { 0.0 } else { nmatch::lam_of(g2[q.bm][nmatch::bin_h(q.h)]) });
            let k2w = means(&k2);
            let (m2, s2, r2) = ntable::paired(&kn_win, &k2w);
            let b2 = bands(&k2);
            println!(
                "beside, no bar: KC with lambda by (m, H): {:.6} bits; table less it {m2:.6} +- {s2:.6}, ratio {r2:.2}; G = {:.6}",
                avg(&k2w),
                b2[4]
            );
            let mut tsv = String::from("window\tstart\ttable_c5\tkc\tarm_a\tG_table\tG_kc\tG_arm_a\n");
            for i in 0..400 {
                tsv.push_str(&format!("{i}\t{}\t{:.9}\t{:.9}\t{:.9}\t{:.9}\t{:.9}\t{:.9}\n", starts[i], kn_win[i], k_win[i], awin[i], gt[i], gk[i], ga[i]));
            }
            std::fs::write(out.join("windows.tsv"), &tsv).unwrap();
            println!("windows.tsv sha256 {}", sha256::hex(tsv.as_bytes()));
        }
        Some("stream") => {
            let train = train_text(&a);
            let score = score_text(&a);
            let kp = PathBuf::from(arg(&a, "--knt").unwrap_or(KNT.into()));
            let buf = std::fs::read(&kp).unwrap_or_else(|e| die(&format!("{}: {e}", kp.display())));
            let sha = sha256::hex(&buf);
            if sha != KNT_SHA {
                die(&format!("{} sha256 {sha}, not KN's {KNT_SHA}", kp.display()));
            }
            let pk = Packed::open(buf).unwrap_or_else(|e| die(&e));
            let text = &score.bytes;
            let (lo, hi) = (WARM, WARM + SPAN);
            let zero = [0usize; NBM];
            let alone = stream_pass(&pk, text, 0, lo, hi, None, &zero);
            println!("stream protocol: the scoring text as one stream, bytes {lo} .. {hi} predicted, history from byte 0; packed table {} sha256 {sha}", kp.display());
            println!("table alone: {alone:.6} bits a byte (kn speed: 1.4657)");
            if format!("{alone:.4}") != "1.4657" {
                println!("reproduced: no: STOP");
                std::process::exit(3);
            }
            println!("reproduced: yes");
            let (hlo, hhi) = (FIRST, FIRST + SPAN);
            println!("held-out stream: TinyStories-valid bytes {hlo} .. {hhi}, history from byte {hlo} (no counted byte read even as context)");
            let mut fitted = Vec::new();
            for r in REACHES {
                let (hp, hc, hh) = nmatch::stream_places(&pk, C, &train.bytes, hlo, hlo, hhi, Some(r));
                let ks = fit_print(&hp);
                let (sp, sc, sh) = nmatch::stream_places(&pk, C, text, 0, lo, hi, Some(r));
                println!(
                    "reach {r}: entries held at the end (distinct runs over the 16 lengths, one 64-bit key and one 32-bit place each): held-out stream {hh} ({} bytes of history), scoring stream {sh} ({hi} bytes of history); keys and places alone {} bytes on the scoring stream",
                    hhi - hlo,
                    sh * 12
                );
                hit_table(&format!("reach {r}"), &[("held-out stream", &hp), ("scoring stream", &sp)], &ks);
                let held_alone = avg(&hp.iter().map(|q| -q.p.log2()).collect::<Vec<_>>());
                let sbits = nmatch::mean_bits(&sp, &ks);
                let direct = stream_pass(&pk, text, 0, lo, hi, Some(r), &ks);
                println!(
                    "reach {r}: held-out stream table alone {held_alone:.6}, with the match {:.6}; scoring stream table alone {alone:.6}, with the match {sbits:.6} ({direct:.6} by the pass that stores nothing); table less match {:.6} bits a byte; hash collisions {hc} and {sc}",
                    nmatch::mean_bits(&hp, &ks),
                    alone - sbits
                );
                if sbits.to_bits() != direct.to_bits() && (sbits - direct).abs() > 1e-9 {
                    die("the two stream paths disagree");
                }
                fitted.push((r, ks));
            }
            if a.iter().any(|x| x == "--no-speed") {
                return;
            }
            println!("speed, native build as named in the record, one core, the pass that stores nothing over the {SPAN} predicted bytes (history from byte 0), five readings, the median");
            let reading = |reach: Option<usize>, ks: &[usize; NBM]| -> (f64, Vec<f64>) {
                let mut rates = Vec::new();
                let mut b = 0.0;
                for _ in 0..5 {
                    let t0 = Instant::now();
                    b = stream_pass(&pk, text, 0, lo, hi, reach, ks);
                    rates.push(SPAN as f64 / t0.elapsed().as_secs_f64());
                }
                (b, rates)
            };
            let mut rows = vec![("table alone".to_string(), None, zero)];
            for (r, ks) in &fitted {
                rows.push((format!("table with the match, reach {r}"), Some(*r), *ks));
            }
            for (name, reach, ks) in rows {
                let (b, mut rates) = reading(reach, &ks);
                let shown: Vec<String> = rates.iter().map(|r| format!("{r:.0}")).collect();
                rates.sort_by(|x, y| x.partial_cmp(y).unwrap());
                println!("{name}: {} bytes a second; median {:.0}, range {:.0} to {:.0}; {b:.6} bits a byte", shown.join(", "), rates[2], rates[0], rates[4]);
            }
        }
        _ => die("subcommand: dev | read | stream"),
    }
}

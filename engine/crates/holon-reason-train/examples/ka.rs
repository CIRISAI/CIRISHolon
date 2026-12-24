//! R41, line KA of REASON.md part 6.3: arm (f) at a narrow width on KN's 5-byte table (`src/ka.rs`). One thread.
//! The width is the build's: `--features d24`, `d36`, `d48` or `d96` (192 with none).
//!
//! ```text
//! ka count                                  numbers held, multiply-adds a byte by the row's formula and by the code
//! ka table [--out DIR]                      the table alone on ORIGIN-1's 400 windows, and the arm's logits at zero on it
//! ka train --seed S [--table] (--steps M | --recipe-steps N) [--out DIR]
//!                                           a cell: windows from byte 3,072,000 on; the score at step 0 and at the end
//! ka read --a PLACES --b PLACES --name-a A --name-b B [--bar D]
//!                                           the paired bits and the paired far statistic of two places files
//! ```
//! Texts: `--train PATH` (TinyStories-valid, by digest), `--score PATH` (ORIGIN-1's scoring text, by digest). DIR
//! defaults to /home/user/runs/ka.

use holon_reason_train::beat::{Arm, Net, D};
use holon_reason_train::data::Text;
use holon_reason_train::ka::{self, OnTable, Scoring, FIRST};
use holon_reason_train::ntable;
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{self, Adam, Model, RECIPE, T};
use std::path::PathBuf;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/ka";
const LN2: f64 = std::f64::consts::LN_2;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("ka: {msg}");
    std::process::exit(2)
}

fn avg(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn out_dir(a: &[String]) -> PathBuf {
    let o = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(&o).unwrap_or_else(|e| die(&e.to_string()));
    o
}

fn texts(a: &[String]) -> (Text, Text) {
    (
        Text::valid(&PathBuf::from(arg(a, "--train").unwrap_or(TRAIN.into()))),
        Text::score(&PathBuf::from(arg(a, "--score").unwrap_or(SCORE.into()))),
    )
}

fn bands(name: &str, p: &[[f64; T]]) {
    let m = |lo, hi| avg(&p.iter().map(|w| ka::band(w, lo, hi)).collect::<Vec<_>>());
    println!(
        "bands {name}: m(1..8) {:.4} m(9..32) {:.4} m(33..64) {:.4} m(65..128) {:.4} G {:.4}",
        m(1, 8),
        m(9, 32),
        m(33, 64),
        m(65, 128),
        avg(&ka::far_g(p))
    );
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("count") => {
            let n = Net::new(Arm::Frame, &mut SplitMix64(1));
            println!("width D = {D}: numbers held {}", n.count());
            for t in [43usize, 128] {
                println!("multiply-adds a byte at position {t}: 28 D^2 + 6 T D + 256 D = {}", ka::madds_per_byte(D, t));
            }
            #[cfg(feature = "narrow")]
            {
                use holon_reason_train::beat::madds_take;
                let mut net = Net::new(Arm::Frame, &mut SplitMix64(1));
                for n in [T + 1, 3 * T + 1] {
                    let win: Vec<u8> = (0..n).map(|i| b'a' + (i % 26) as u8).collect();
                    madds_take();
                    net.forward_reads(&win);
                    let got = madds_take();
                    let (t, _) = net.positions();
                    let want = ka::madds_forward(D, t);
                    println!(
                        "code's count, forward over {n} symbols ({t} positions built): {got}; t (84 D^2 + 768 D) + 18 t^2 D = {want}: {}",
                        if got as usize == want { "equal" } else { "DIFFERENT" }
                    );
                }
            }
        }
        Some("table") => {
            let out = out_dir(&a);
            let (tr, sc) = texts(&a);
            let tab = ka::table(&tr);
            let s = Scoring::new(&sc, Some(&tab));
            let tp = ka::table_places(&tab, &sc, &s.starts);
            println!("table c=5 on the first {FIRST} bytes, KN's path: {:.9} bits a character", avg(&ka::window_means(&tp)));
            ka::write_places(&out.join("table_c5.places"), &tp);
            let mut net = Net::new(Arm::Frame, &mut SplitMix64(1));
            net.w[0].iter_mut().for_each(|x| *x = 0.0);
            net.sync();
            let zp = s.places(&mut net);
            println!("arm (f) with its logits at zero (wte = 0) on the table: {:.9} bits a character", avg(&ka::window_means(&zp)));
        }
        Some("train") => {
            let out = out_dir(&a);
            let seed: u64 = arg(&a, "--seed").and_then(|s| s.parse().ok()).unwrap_or_else(|| die("--seed S"));
            let on = a.iter().any(|x| x == "--table");
            let (r, steps, name) = match (arg(&a, "--steps"), arg(&a, "--recipe-steps")) {
                (Some(m), None) => (RECIPE, m.parse::<usize>().unwrap(), m),
                (None, Some(n)) => {
                    let n: usize = n.parse().unwrap();
                    (train::recipe_at(n), n, format!("r{n}"))
                }
                _ => die("--steps M or --recipe-steps N"),
            };
            let tag = format!("f{D}{}", if on { "t" } else { "" });
            let (tr, sc) = texts(&a);
            let tab = if on { Some(ka::table(&tr)) } else { None };
            let scoring = Scoring::new(&sc, tab.as_ref());
            let mut m = OnTable::new(seed, tab);
            println!("KA {tag} s{seed}: width {D}, {} numbers, table {}, {steps} steps of {}", m.net.count(), if on { "on" } else { "off" }, r.steps);
            println!("multiply-adds a byte: {} at position 43, {} at position 128", ka::madds_per_byte(D, 43), ka::madds_per_byte(D, 128));
            let p0 = scoring.places(&mut m.net);
            println!("score at step 0: {:.9} bits a character", avg(&ka::window_means(&p0)));
            let mut adam = Adam::new(&mut m);
            let mut wr = SplitMix64(stream_seed(seed, "windows"));
            let n = m.net.window_len();
            let len = tr.bytes.len();
            let (mut drawn, mut refused, mut least) = (0usize, 0usize, usize::MAX);
            let t0 = std::time::Instant::now();
            train::train(
                &mut m,
                &r,
                &mut adam,
                0,
                steps,
                || {
                    let (s, f) = ka::draw_after(len, &mut wr, n, FIRST);
                    drawn += 1;
                    refused += f;
                    least = least.min(s);
                    tr.window(s, n).to_vec()
                },
                |(s, bits, norm, _)| println!("KA {tag} s{seed} step {s} {bits:.3} bits/byte |g| {norm:.3} {:.0}s", t0.elapsed().as_secs_f64()),
            );
            let secs = t0.elapsed().as_secs_f64();
            println!("windows of {n} symbols: {drawn} drawn, {refused} starts under {FIRST} refused, least start {least}");
            println!("trained {steps} steps in {secs:.1} s: {:.4} s a step", secs / steps as f64);
            let wf = out.join(format!("arm_{tag}.s{seed}.{name}.bin"));
            train::save(&wf, m.params());
            println!("weights: {} sha256 {}", wf.display(), sha256::hex(&std::fs::read(&wf).unwrap()));
            let ts = std::time::Instant::now();
            let p = scoring.places(&mut m.net);
            let means = ka::window_means(&p);
            println!("scored 400 windows in {:.1} s", ts.elapsed().as_secs_f64());
            if !on {
                let tot: f64 = scoring.wins.iter().map(|w| m.net.nats(w)).sum::<f64>();
                println!("the trainer's own score (forward's nats): {:.4}", tot / 400.0 / LN2);
            }
            let pf = out.join(format!("arm_{tag}.s{seed}.{name}.places"));
            ka::write_places(&pf, &p);
            let g = ka::far_g(&p);
            let mut tsv = String::from("window\tstart\tbits\tG\n");
            for i in 0..400 {
                tsv.push_str(&format!("{i}\t{}\t{:.9}\t{:.9}\n", scoring.starts[i], means[i], g[i]));
            }
            std::fs::write(out.join(format!("arm_{tag}.s{seed}.{name}.windows.tsv")), &tsv).unwrap();
            bands(&tag, &p);
            println!("places: {}", pf.display());
            println!("KA {tag} s{seed} step {steps}: {:.9} bits a character on ORIGIN-1's scoring text", avg(&means));
        }
        Some("read") => {
            let pa = ka::read_places(&PathBuf::from(arg(&a, "--a").unwrap_or_else(|| die("--a PLACES"))));
            let pb = ka::read_places(&PathBuf::from(arg(&a, "--b").unwrap_or_else(|| die("--b PLACES"))));
            let (na, nb) = (arg(&a, "--name-a").unwrap_or("a".into()), arg(&a, "--name-b").unwrap_or("b".into()));
            let (ma, mb) = (ka::window_means(&pa), ka::window_means(&pb));
            // the bits: b less a, so over zero when a is under b
            let (m, se, q) = ntable::paired(&mb, &ma);
            let (gm, gse, gq) = ntable::paired(&ka::far_g(&pa), &ka::far_g(&pb));
            bands(&na, &pa);
            bands(&nb, &pb);
            match arg(&a, "--bar") {
                Some(d) => {
                    println!(
                        "KA bits bar: D={d} on table 5: {:.4} bits; table alone {:.4}; table less KA {m:.4} +- {se:.4}; ratio {q:.2}; bar (ratio over 3): {}",
                        avg(&ma),
                        avg(&mb),
                        ka::verdict(m, q)
                    );
                    println!("KA far bar: D={d}: G(KA) - G(table) = {gm:.4} +- {gse:.4}; ratio {gq:.2}; bar (ratio over 3): {}", ka::verdict(gm, gq));
                    let (b1, b2) = (ka::verdict(m, q) == "MET", ka::verdict(gm, gq) == "MET");
                    match (b1, b2) {
                        (true, true) => println!("KA: both bars MET at D={d}"),
                        (true, false) => println!("KA: at D={d} the bits bar MET, the far bar MISSED"),
                        (false, true) => println!("KA: at D={d} the bits bar MISSED, the far bar MET"),
                        (false, false) => println!("KA: at D={d} both bars MISSED"),
                    }
                }
                None => {
                    println!("no bar: {na} {:.4} bits, {nb} {:.4}; {nb} less {na} {m:.4} +- {se:.4}; ratio {q:.2}", avg(&ma), avg(&mb));
                    println!("no bar: G({na}) - G({nb}) = {gm:.4} +- {gse:.4}; ratio {gq:.2}");
                }
            }
        }
        _ => eprintln!("usage: ka count | ka table | ka train --seed S [--table] (--steps M | --recipe-steps N) | ka read --a P --b P [--bar D]"),
    }
}

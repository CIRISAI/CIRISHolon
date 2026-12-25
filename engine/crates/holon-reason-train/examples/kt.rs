//! R36, line KT of REASON.md part 6.3: the kernel's process trained with its read-out added to the logarithm of a
//! fixed counted table's probability (`src/kt.rs`). One thread.
//!
//! ```text
//! kt train --c C [--k K] [--seed S] [--steps N] [--rate R] [--until U] [--zero] [--out DIR]
//! kt score --c C --tables FILE [--zero-w] [--out DIR]
//! ```
//!
//! - The table: counted on the first 3,072,000 bytes of TinyStories-valid at lengths 0 to `C` (`ntable::count_mode`,
//!   `Mode::First`, `kt::counted`), KN's reading.
//! - `train`: KD's process (mode 0, `k` = K, `P` = 5, `n` = 1; default `k` 30) from KD's start (stream (`seed`,
//!   "kd init")), the windows by the trainer's sampler on bytes 3,072,000 on of TinyStories-valid (`kt::rest`, stream
//!   (`seed`, "kd windows")), each window's offsets the table's `ln p` with the context cut at the window's first byte;
//!   KD's recipe (`kproc::recipe(steps, rate)`). A run cut into spans (`--until U`) writes its state (kproc's KDS1
//!   layout) beside the tables' name and the next call with the same arguments goes on from it. Writes
//!   `DIR/kt_c<C>_<shape>.s<seed>.<steps>.tables`. With `--zero` every offset is zero: the ablation, KD's process alone on the same windows,
//!   written as `DIR/kt_zero_<shape>.s<seed>.<steps>.tables`.
//! - `score`: on ORIGIN-1's 400 scoring windows (`train::score_starts`), window by window: KT's bits, the table alone
//!   by KN's reader, and the table of the same context counted on the first 6,144,000 bytes; the paired differences,
//!   the bar's line, the cost, and the size of the read-out against the table's `ln p`. Per-window bits go to
//!   `DIR/win/` (one number a line, 17 significant digits). With `--zero-w` it also reads the ablation of the
//!   trained tables (`kt::zero_w`: every number of `W` set to zero after the descent, `w0` and the chart as trained;
//!   not a descent with `W` held at zero): its bits, the table less it and it less KT, window by window, to
//!   `DIR/win/<tables>.zero_w.kt.txt`.
//! - The wiring of `train` (the table counted, the range of the windows, the context of the offsets) is
//!   `kt::Wiring`, and the scoring starts and table of `score` are `kt::scoring_starts` and `kt::counted`, so that
//!   tests/kt.rs (test (g)) reads what this example runs.
//!
//! Texts: `--train PATH` (TinyStories-valid, by digest), `--score PATH` (ORIGIN-1's scoring text, by digest). DIR
//! defaults to /home/user/runs/kt.

use holon_reason_train::data::Text;
use holon_reason_train::kproc::{self, Adam, Shape, State, Tables, WIN};
use holon_reason_train::kt;
use holon_reason_train::ntable::{self, Mode, NTable, FIRST};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use std::path::{Path, PathBuf};

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const OUT: &str = "/home/user/runs/kt";

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn num<T: std::str::FromStr>(a: &[String], name: &str, dflt: T) -> T {
    arg(a, name).map(|v| v.parse().unwrap_or_else(|_| panic!("{name}: {v}"))).unwrap_or(dflt)
}

fn table(valid: &Text, n: usize, c: usize) -> NTable {
    ntable::count_mode(valid, Mode::First(n), c)
}

fn write_bits(path: &Path, bits: &[f64]) {
    let s: String = bits.iter().map(|b| format!("{b:.17e}\n")).collect();
    std::fs::write(path, s).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let out = PathBuf::from(arg(&a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(out.join("win")).unwrap();
    let c: usize = num(&a, "--c", 0);
    assert!((1..=8).contains(&c), "--c is 1 to 8");
    let valid = Text::valid(&PathBuf::from(arg(&a, "--train").unwrap_or(TRAIN.into())));
    match a.get(1).map(|s| s.as_str()) {
        Some("train") => {
            let k: usize = num(&a, "--k", 30);
            let seed: u64 = num(&a, "--seed", 9);
            let steps: usize = num(&a, "--steps", 1_500);
            let rate: f64 = num(&a, "--rate", 1e-1);
            let until: usize = num(&a, "--until", steps);
            // the ablation: every offset zero, so the run is KD's process alone on the same windows (named apart)
            let zero = a.iter().any(|x| x == "--zero");
            let sh = Shape::new(0, k, 5, 1).unwrap_or_else(|e| panic!("refused: {e}"));
            let t0 = std::time::Instant::now();
            let wiring = kt::Wiring::new(&valid, c, zero);
            let tb = &wiring.table;
            println!(
                "KT train c={c} {} s{seed}: {steps} steps at rate {rate:e}; table counted on the first {FIRST} bytes of TinyStories-valid, {} entries, {} bytes packed ({:.1} s); windows from byte {FIRST} on",
                sh.tag(),
                tb.entries(c),
                ntable::packed_size(&tb, c),
                t0.elapsed().as_secs_f64()
            );
            let pre = if zero { "kt_zero".to_string() } else { format!("kt_c{c}") };
            let f = out.join(format!("{pre}_{}.s{seed}.{steps}.tables", sh.tag()));
            let sf = out.join(format!("{pre}_{}.s{seed}.{steps}.state", sh.tag()));
            let mut st = match std::fs::read(&sf) {
                Ok(b) => {
                    let st = State::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", sf.display()));
                    assert_eq!(st.tables.shape, sh, "the state is of another shape");
                    println!("from the state at step {}: {}", st.step, sf.display());
                    st
                }
                Err(_) => {
                    let t = Tables::init(sh, &mut SplitMix64(stream_seed(seed, "kd init")));
                    let adam = Adam::new(&t);
                    State { step: 0, rng: stream_seed(seed, "kd windows"), tables: t, adam }
                }
            };
            let r = kproc::recipe(steps, rate);
            let mut wr = SplitMix64(st.rng);
            let mut least = u64::MAX;
            let s0 = st.step;
            let until = until.min(steps);
            let t1 = std::time::Instant::now();
            let mut finite = true;
            kt::train_span(
                &mut st.tables,
                &mut st.adam,
                &r,
                s0,
                until,
                || {
                    let (at, w, off) = wiring.item(&mut wr);
                    least = least.min(at);
                    (w, off)
                },
                |(s, bits, norm, secs)| {
                    if !bits.is_finite() {
                        finite = false;
                    }
                    println!("kt c={c} {} s{seed} rate {rate:e} step {s} {bits:.3} bits/byte |g| {norm:.3} {secs:.0}s", sh.tag());
                },
            );
            assert!(finite, "the loss is not finite: the run is stopped and is no cell");
            assert!(st.tables.x.iter().all(|x| x.is_finite()), "a table number is not finite: no cell");
            st.step = until;
            st.rng = wr.0;
            let secs = t1.elapsed().as_secs_f64();
            println!(
                "trained steps {s0} to {until} in {secs:.1} s: {:.4} s a step; least window start this span {least} (at or over {FIRST}: {})",
                secs / (until - s0).max(1) as f64,
                if least >= FIRST as u64 { "yes" } else { "NO" }
            );
            assert!(least >= FIRST as u64);
            if st.step < steps {
                std::fs::write(&sf, st.to_bytes()).unwrap();
                println!("state: {} (step {} of {steps})", sf.display(), st.step);
                return;
            }
            let _ = std::fs::remove_file(&sf);
            st.tables.save(&f);
            println!("tables: {} sha256 {}", f.display(), sha256::hex(&std::fs::read(&f).unwrap()));
        }
        Some("score") => {
            let f = PathBuf::from(arg(&a, "--tables").expect("--tables"));
            let t = Tables::load(&f);
            let fsha = sha256::hex(&std::fs::read(&f).unwrap());
            let score = Text::score(&PathBuf::from(arg(&a, "--score").unwrap_or(SCORE.into())));
            let starts: Vec<usize> = kt::scoring_starts(&score);
            let wins: Vec<u8> = starts.iter().flat_map(|&s| score.bytes[s..s + WIN].iter().copied()).collect();
            let name = f.file_stem().unwrap().to_string_lossy().to_string();
            let t0 = std::time::Instant::now();
            let tb = kt::counted(&valid, c);
            let tb2 = table(&valid, 2 * FIRST, c);
            let ktb = kt::window_bits(&t, &tb, c, &score.bytes, &starts);
            let alone = kt::table_bits(&tb, c, &score.bytes, &starts);
            let two = kt::table_bits(&tb2, c, &score.bytes, &starts);
            let (m, se, r, v) = kt::kt_bar(&alone, &ktb);
            let (m2, se2, r2) = ntable::paired(&two, &ktb);
            let (sl, sp, ay, sd) = kt::readout_size(&t, &tb, c, &score.bytes, &starts);
            write_bits(&out.join("win").join(format!("{name}.kt.txt")), &ktb);
            write_bits(&out.join("win").join(format!("table_first{FIRST}_c{c}.txt")), &alone);
            write_bits(&out.join("win").join(format!("table_first{}_c{c}.txt", 2 * FIRST)), &two);
            let (bk, ba, b2) = (ntable::mean(&ktb), ntable::mean(&alone), ntable::mean(&two));
            println!("# regime: training text TinyStories-valid (sha256 94e43181...cb38b4); scoring: ORIGIN-1's 400 windows of 129 bytes (sha256 {}), 128 predictions a window, the table's context cut at the window's first byte; bits = mean over 400 windows of the window's mean; se = sample sd (n-1) of the 400 paired differences over 20", sha256::hex(&wins));
            println!(
                "tables {} ({}, sha256 {fsha}): {} numbers, {} multiply-adds a byte ({:.1} s)",
                f.display(),
                t.shape.tag(),
                t.shape.numbers(),
                t.shape.madds(),
                t0.elapsed().as_secs_f64()
            );
            println!("KT c={c}: {bk:.10} bits a character (process on the table counted on the first {FIRST} bytes)");
            println!("table alone c={c} (first {FIRST} bytes, KN's reader): {ba:.10}");
            println!("table c={c} counted on the first {} bytes: {b2:.10} ({} entries, {} bytes packed)", 2 * FIRST, tb2.entries(c), ntable::packed_size(&tb2, c));
            println!("paired difference, table alone less KT: {m:.10} +- {se:.10}; ratio {r:.4}");
            println!(
                "KT bar: process on table c={c}: {bk:.4}; table alone: {ba:.4}; paired difference {m:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3 at one cell): {v}"
            );
            println!(
                "no bar: table c={c} counted on the first {} bytes less KT: {m2:.4} +- {se2:.4} (ratio {r2:.2}); KT {bk:.4}, that table {b2:.4}",
                2 * FIRST
            );
            println!(
                "cost: the process's {} multiply-adds a byte and {} numbers held ({} bytes at eight a number); the table's {} lookups a byte (one a length of context, 0 to {c}), its whole distribution 256 multiplies and 256 divides a length found, {} entries, {} bytes packed (KNT1); the sum q = p e^(W c + w0) / Z adds 256 multiplies to the soft-max's 256 exponentials",
                t.shape.madds(),
                t.shape.numbers(),
                8 * t.shape.numbers(),
                c + 1,
                tb.entries(c),
                ntable::packed_size(&tb, c)
            );
            if a.iter().any(|x| x == "--zero-w") {
                let mut tz = t.clone();
                kt::zero_w(&mut tz);
                let zb = kt::window_bits(&tz, &tb, c, &score.bytes, &starts);
                write_bits(&out.join("win").join(format!("{name}.zero_w.kt.txt")), &zb);
                let (ma, sa, ra) = ntable::paired(&alone, &zb);
                let (mk, sk, rk) = ntable::paired(&zb, &ktb);
                println!("ablation of the trained tables (kt::zero_w: W set to zero after the descent, w0 and the chart as trained; not a descent with W held at zero): c={c}: {:.10} bits a character", ntable::mean(&zb));
                println!("no bar (ablation): table alone less W-zero: {ma:.10} +- {sa:.10}; ratio {ra:.4}");
                println!("no bar (ablation): W-zero less KT: {mk:.10} +- {sk:.10}; ratio {rk:.4}");
            }
            println!(
                "read-out against the table, mean over the 51,200 places, nats: spread (largest less least over 256 bytes) of w0 + W c {sl:.4}, of ln p {sp:.4}; standard deviation of w0 + W c over the 256 bytes {sd:.4}; |(w0 + W c) at the byte that came less its mean over the 256| {ay:.4}"
            );
        }
        _ => eprintln!("usage: kt train|score (see the head of examples/kt.rs)"),
    }
}

//! REASON R50, KF: the native side of `engine/kernel/reason/table_time.mjs` for a table of two files read by Kneser and
//! Ney's reading (`holon_count_wasm::two`): the native build's bits on ORIGIN-1's 400 windows and the native rates by
//! the host's own procedure. A table is named `<first file>,<second file>`: two KNT1 files (KQ's reader), or, built
//! with the feature `tree`, two KNT2 trees (KZ's).
//!
//! ```text
//! native_two bits <first>,<second> <windows.u8> <out.knw> [per-window file]
//! native_two time <first>,<second> <scoring text> prob|dist [warm 100000] [n 300000] [readings 7]
//! native_two trees <training text> <first out> <second out>        (feature tree) KZ's cut at 8 bytes, its two trees
//! ```
//! `bits` writes `KNW2`, u32 windows, then for each window 258 f64, little-endian: the mean bits with the crate's
//! `log2`, with the build's own over the whole distribution (the trainer's `window_bits`), the bits of each of the 128
//! predictions with the crate's, and the 128 probabilities. Against a per-window file (a start, a tab, the mean bits)
//! it forms the file again from its own means and the starts and compares the two by sha256.
//! `time` prints one JSON line a reading: the bytes, the seconds, the processor's seconds of this thread
//! (`/proc/thread-self/schedstat`), the sum of the bits as the f64's hex, the load.

use holon_count_wasm::bits;
use holon_count_wasm::two::{Held, Two};
use holon_reason_train::data::Text;
use holon_reason_train::nprune::KqFiles;
use holon_reason_train::sha256;
use holon_reason_train::train::T;
use std::path::Path;
use std::time::Instant;

fn die(msg: &str) -> ! {
    eprintln!("native_two: {msg}");
    std::process::exit(2)
}

fn read(path: &str) -> Vec<u8> {
    std::fs::read(path).unwrap_or_else(|e| die(&format!("{path}: {e}")))
}

/// This thread's time on a processor, seconds.
fn cpu() -> f64 {
    let s = std::fs::read_to_string("/proc/thread-self/schedstat").unwrap_or_else(|e| die(&format!("schedstat: {e}")));
    s.split(' ').next().and_then(|x| x.parse::<f64>().ok()).unwrap_or_else(|| die("schedstat")) / 1e9
}

fn on<R: Two>(first: Vec<u8>, second: Vec<u8>, a: &[String]) {
    let arg = |i: usize| -> &str { a.get(i).map(|s| s.as_str()).unwrap_or_else(|| die("an argument is missing; see the head of this file")) };
    let mut t = Held::<R>::open(first, second).unwrap_or_else(|r| die(&format!("{}: refused, {r}", arg(2))));
    match arg(1) {
        "bits" => {
            let win = read(arg(3));
            assert_eq!(win.len() % (T + 1), 0);
            let n = win.len() / (T + 1);
            let mut out = b"KNW2".to_vec();
            out.extend((n as u32).to_le_bytes());
            let mut std = Vec::with_capacity(n);
            let (mut s, mut same) = (0.0, 0);
            for w in win.chunks(T + 1) {
                let (x, y, p) = (t.window_bits(w), t.window_bits_std(w), t.window_probs(w));
                s += x;
                std.push(y);
                same += (x.to_bits() == y.to_bits()) as usize;
                for v in [x, y].into_iter().chain(p.iter().map(|&p| bits(p))).chain(p) {
                    out.extend(v.to_le_bytes());
                }
            }
            std::fs::write(arg(4), &out).unwrap();
            println!(
                "native bits {}: {n} windows (sha256 {}), mean {:.10} with the crate's log2, {:.10} with the build's own (the trainer's window_bits); {same} of {n} window means equal bit for bit between the two logarithms",
                arg(2), sha256::hex(&win), s / n as f64, std.iter().sum::<f64>() / n as f64
            );
            if let Some(path) = a.get(5) {
                let want = String::from_utf8(read(path)).unwrap();
                let again: String = want.lines().zip(&std).map(|(l, b)| format!("{}\t{b:?}\n", l.split('\t').next().unwrap())).collect();
                let (g, w) = (sha256::hex(again.as_bytes()), sha256::hex(want.as_bytes()));
                println!("  the per-window file formed again from these means: sha256 {g}; {path}: sha256 {w}; {}", if g == w { "equal" } else { "DIFFERENT" });
                if g != w {
                    std::process::exit(3);
                }
            }
        }
        "time" => {
            let text = Text::score(Path::new(arg(3)));
            let num = |i: usize, d: usize| a.get(i).map_or(d, |s| s.parse().unwrap_or_else(|_| die("a count is not a number")));
            let (warm, n, readings) = (num(5, 100_000), num(6, 300_000), num(7, 7));
            let whole = arg(4) == "dist";
            if !whole && arg(4) != "prob" {
                die("the rate is prob or dist");
            }
            // One stream: the scoring text, and after its last byte its first again.
            let stream: Vec<u8> = text.bytes.iter().cycle().take(warm + n * readings).copied().collect();
            let mut run = |b: &[u8]| if whole { t.stream_dist(b) } else { t.stream_prob(b) };
            std::hint::black_box(run(&stream[..warm]));
            for r in 0..readings {
                let b = &stream[warm + r * n..warm + (r + 1) * n];
                let (c0, t0) = (cpu(), Instant::now());
                let s = run(b);
                let (sec, c) = (t0.elapsed().as_secs_f64(), cpu() - c0);
                let load = std::fs::read_to_string("/proc/loadavg").unwrap_or_default();
                println!(
                    "{{\"rate\":\"{}\",\"reading\":{},\"bytes\":{},\"seconds\":{sec},\"cpu\":{c},\"bits\":\"{:016x}\",\"load\":{}}}",
                    arg(4), r + 1, b.len(), s.to_bits(), load.split(' ').next().unwrap_or("null")
                );
            }
            assert_eq!(t.seen as usize, warm + n * readings);
        }
        x => die(&format!("no command {x}")),
    }
}

#[cfg(feature = "tree")]
fn trees(a: &[String]) {
    use holon_reason_train::{ntable, ntree};
    let t = ntable::count_mode(&Text::valid(Path::new(&a[2])), ntable::Mode::Whole, 8);
    let b = ntree::build(&t, 4_400_248).unwrap_or_else(|e| die(&e));
    for (tab, path) in [(&b.kq.first, &a[3]), (&b.kq.plain, &a[4])] {
        let f = ntree::pack(tab).unwrap_or_else(|e| die(&e));
        std::fs::write(path, &f).unwrap();
        println!("trees C=8 whole file, KZ's cut within 4400248 bytes: {path}, {} bytes, sha256 {}", f.len(), sha256::hex(&f));
    }
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    #[cfg(feature = "tree")]
    if a.get(1).is_some_and(|c| c == "trees") && a.len() == 5 {
        return trees(&a);
    }
    let Some((p, q)) = a.get(2).and_then(|s| s.split_once(',')) else { die("a table is <first>,<second>; see the head of this file") };
    let (first, second) = (read(p), read(q));
    #[cfg(feature = "tree")]
    if first.starts_with(b"KNT2") {
        return on::<holon_reason_train::ntree::TreeKq>(first, second, &a);
    }
    on::<KqFiles>(first, second, &a)
}

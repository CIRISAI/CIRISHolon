//! kjoin: KD's bar read by the kernel's own calls (`engine/kernel/briefs/REASON.md` part 6.3, row KD).
//!
//! ```text
//! kjoin read --tables FILE --windows FILE --per FILE --score PATH --train PATH --train-sha256 HEX
//! ```
//!
//! - `--windows` is KD's `N x 129` bytes (`kd score --windows`); it is checked byte for byte against the trainer's
//!   400 scoring windows (`train::score_starts`) of ORIGIN-1's scoring text at `--score`.
//! - `--per` is the kernel's bits of each window, `N` f64 little-endian, written by
//!   `host_rsn.mjs score --protocol arm --per` from `kernel_rsn.wasm`'s own calls.
//! - The twin (`kproc::Tables::nats`) reads the same windows; K0's pair table (`kproc::Counts`, counted on the
//!   training text, each count plus one half) reads the same 128 bytes a window.
//!
//! It prints the kernel's mean, the twin's mean, their difference, the largest difference of a window, each beside
//! the bound derived below, the pair table's mean, and the bar's read by `kproc::paired` on the kernel's numbers (and
//! on the twin's, beside it). Every real is printed in decimal and as the 16 hex digits of its f64.
//!
//! **The bound.** The kernel and the twin run the same process: the same f64 operations in the same order, with no
//! fused multiply-add, so the chart and the logits are the same bits. They differ in three places, each counted with
//! `e = 2^-53`, and a correctly rounded or one-ulp library function off by at most one ulp on each side:
//! 1. `exp` (V8's and the Rust library's): two ulps a term, `4 e` of the term; the 256 terms summed in the same order,
//!    each addition's rounding off by at most one ulp of the sum, `2 e se`: `se` off by `516 e` of itself. Then `ln`
//!    adds `516 e` and two ulps of `ln se`, `4 e ln se <= 4 e x` with `x` the byte's nats, and the subtraction one ulp,
//!    `2 e x`: a byte's nats off by `e (516 + 6 x)`, its bits by `e (516 / ln 2 + 6 b)`, `b` its bits.
//! 2. The twin sums 128 nats and divides by `ln 2` once; the kernel divides each byte's nats by `ln 2` and sums the
//!    bits. Each sum of 128 is off by at most 127 roundings of at most `2 e` of the sum; each division one: the
//!    window's mean bits `m` off by `e (2 * 254 + 4) m = 512 e m`.
//! 3. Together a window's bound is `B(m) = e (745 + 518 m)` (`516 / ln 2 < 745`). Over `N` windows the twin sums the
//!    window means and divides by `N` and `ln 2`, the kernel sums the window sums and divides by `128 N`: two sums of
//!    `N` add `4 N e M` to the mean `M`'s bound, `B_mean = e (745 + 518 M + 4 N M)`.

use holon_reason_train::data::{Text, VALID_SHA256};
use holon_reason_train::kproc::{self, Counts, Tables, WIN};
use holon_reason_train::sha256;
use holon_reason_train::train;
use std::path::PathBuf;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).map(|i| a[i + 1].clone())
}

fn need(a: &[String], name: &str) -> String {
    arg(a, name).unwrap_or_else(|| panic!("{name} is needed"))
}

fn r(x: f64) -> String {
    format!("{{\"d\":{x:e},\"x\":\"{:016x}\"}}", x.to_bits())
}

const E: f64 = 1.0 / 9_007_199_254_740_992.0; // 2^-53

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.get(1).map(|s| s.as_str()) != Some("read") {
        panic!("usage: kjoin read --tables FILE --windows FILE --per FILE --score PATH --train PATH --train-sha256 HEX");
    }
    let tf = PathBuf::from(need(&a, "--tables"));
    let tbytes = std::fs::read(&tf).unwrap();
    let t = Tables::load(&tf);
    let wbytes = std::fs::read(need(&a, "--windows")).unwrap();
    assert!(!wbytes.is_empty() && wbytes.len() % WIN == 0, "the windows file is N x {WIN} bytes");
    let n = wbytes.len() / WIN;
    let st = Text::score(&PathBuf::from(need(&a, "--score")));
    let starts = train::score_starts(st.bytes.len(), n);
    let want: Vec<u8> = starts.iter().flat_map(|&s| st.window(s as usize, WIN).to_vec()).collect();
    assert!(want == wbytes, "the windows file is not the trainer's {n} scoring windows");
    let wins: Vec<&[u8]> = wbytes.chunks(WIN).collect();
    let pb = std::fs::read(need(&a, "--per")).unwrap();
    assert_eq!(pb.len(), 8 * n, "the kernel's file holds one f64 a window");
    let kern: Vec<f64> = pb.chunks(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect();
    let sha = need(&a, "--train-sha256").to_ascii_lowercase();
    assert_eq!(sha, VALID_SHA256, "the training text is TinyStories-valid");
    let text = Text::valid(&PathBuf::from(need(&a, "--train")));
    let c = Counts::count(&text.bytes);

    let twin: Vec<f64> = wins.iter().map(|w| t.nats(w) / std::f64::consts::LN_2).collect();
    let pair: Vec<f64> = wins.iter().map(|w| c.window_bits(w).1).collect();
    let mean = |v: &[f64]| v.iter().sum::<f64>() / v.len() as f64;
    let (km, tm, pm) = (mean(&kern), mean(&twin), mean(&pair));
    let mut worst = 0.0f64;
    let mut worst_ratio = 0.0f64;
    let mut over = 0usize;
    for w in 0..n {
        let d = (kern[w] - twin[w]).abs();
        let b = E * (745.0 + 518.0 * kern[w].abs());
        worst = worst.max(d);
        worst_ratio = worst_ratio.max(d / b);
        if !(d <= b) {
            over += 1;
        }
    }
    let bmean = E * (745.0 + 518.0 * km + 4.0 * n as f64 * km);
    let (dk, sek, metk) = kproc::paired(&pair, &kern);
    let (dt, set, mett) = kproc::paired(&pair, &twin);
    println!(
        "{{\"cmd\":\"kjoin\",\"tables\":\"{}\",\"tables_sha256\":\"{}\",\"shape\":\"{}\",\"numbers\":{},\"madds\":{},\"N\":{n},\"windows_sha256\":\"{}\",\
\"kernel\":{},\"twin\":{},\"kernel_less_twin\":{},\"bound_mean\":{},\"worst_window\":{},\"worst_over_bound\":{},\"windows_over_bound\":{over},\
\"pair\":{},\"paired_kernel\":{{\"d\":{},\"se\":{},\"d_over_se\":{},\"met\":{metk}}},\"paired_twin\":{{\"d\":{},\"se\":{},\"met\":{mett}}}}}",
        tf.display(),
        sha256::hex(&tbytes),
        t.shape.tag(),
        t.shape.numbers(),
        t.shape.madds(),
        sha256::hex(&wbytes),
        r(km),
        r(tm),
        r(km - tm),
        r(bmean),
        r(worst),
        r(worst_ratio),
        r(pm),
        r(dk),
        r(sek),
        r(dk / sek),
        r(dt),
        r(set),
    );
    if over > 0 || !((km - tm).abs() <= bmean) {
        std::process::exit(1);
    }
}

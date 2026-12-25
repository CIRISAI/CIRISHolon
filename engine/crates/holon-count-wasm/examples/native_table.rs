//! REASON R44, KW: the native side of `engine/kernel/reason/table_time.mjs`: the tables packed, the native build's bits
//! on ORIGIN-1's 400 windows, and the native rates read by the host's own procedure.
//!
//! ```text
//! native_table pack  c3|c5|c7cut <training text> <out.knt>
//! native_table bits  <table.knt> <windows.u8> <out.knw>
//! native_table time  <table.knt> <scoring text> prob|dist [warm 100000] [n 300000] [readings 7]
//! ```
//! `bits` writes `KNW1`, u32 windows, then for each window 130 f64, little-endian: the mean bits with the crate's
//! `log2` (`cw_window_bits`), with the build's own (`cw_window_bits_std`, which is `ntable::window_bits`), and the bits
//! of each of the 128 predictions with the crate's. It prints at how many windows and predictions the two logarithms part.
//! `time` prints one JSON line a reading: the bytes, the seconds, the milliseconds of a bracket outside the clock and of
//! one inside it (the host holds the seconds between them), the sum of the bits as the f64's hex, the load.

use holon_count_wasm::{bits, Counted, Stream};
use holon_reason_train::data::Text;
use holon_reason_train::ntable::{self, Level, LevelShape, Mode, NTable, CMAX};
use holon_reason_train::sha256;
use holon_reason_train::train::T;
use std::path::Path;
use std::time::Instant;

/// The first bytes of the training text KN counted for a 1,500-step run's predictions.
const FIRST: usize = 3_072_000;
/// Arm (a)'s download: the budget of the cut.
const BUDGET: usize = 4_400_248;

fn die(msg: &str) -> ! {
    eprintln!("native_table: {msg}");
    std::process::exit(2)
}

fn open(path: &str) -> Counted {
    let b = std::fs::read(path).unwrap_or_else(|e| die(&format!("{path}: {e}")));
    Counted::open(b).unwrap_or_else(|r| die(&format!("{path}: refused, {r:?}")))
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let arg = |i: usize| -> &str { a.get(i).map(|s| s.as_str()).unwrap_or_else(|| die("an argument is missing; see the head of this file")) };
    match arg(1) {
        "pack" => {
            let train = Text::valid(Path::new(arg(3)));
            let (t, c, said) = match arg(2) {
                "c3" => (ntable::count_mode(&train, Mode::First(FIRST), 3), 3, "first 3072000 bytes".to_string()),
                "c5" => (ntable::count_mode(&train, Mode::First(FIRST), 5), 5, "first 3072000 bytes".to_string()),
                "c7cut" => {
                    let (t, m) = cut_contexts(&ntable::count_mode(&train, Mode::Whole, 7), 7, BUDGET);
                    (t, 7, format!("whole file, cut by whole contexts within {BUDGET} bytes, {m} contexts removed"))
                }
                x => die(&format!("no table {x}")),
            };
            let buf = ntable::pack(&t, c);
            std::fs::write(arg(4), &buf).unwrap();
            println!("pack c={c} {said}: {} bytes, {} entries, sha256 {}, {}", buf.len(), t.entries(c), sha256::hex(&buf), arg(4));
        }
        "bits" => {
            let mut t = open(arg(2));
            let win = std::fs::read(arg(3)).unwrap();
            assert_eq!(win.len() % (T + 1), 0);
            let n = win.len() / (T + 1);
            let mut out = b"KNW1".to_vec();
            out.extend((n as u32).to_le_bytes());
            let (mut s, mut s_std, mut same, mut part) = (0.0, 0.0, 0, 0);
            for w in win.chunks(T + 1) {
                let (x, y) = (t.window_bits(w), t.window_bits_std(w));
                s += x;
                s_std += y;
                same += (x.to_bits() == y.to_bits()) as usize;
                out.extend(x.to_le_bytes());
                out.extend(y.to_le_bytes());
                t.st = Stream::new();
                t.push(w[0]);
                for &b in &w[1..] {
                    let p = t.prob(b);
                    part += (bits(p).to_bits() != (-p.log2()).to_bits()) as usize;
                    out.extend(bits(p).to_le_bytes());
                }
            }
            std::fs::write(arg(4), &out).unwrap();
            println!(
                "native bits {}: {n} windows (sha256 {}), mean {:.9} with the crate's log2, {:.9} with the build's own (ntable::window_bits); {same} of {n} window means equal bit for bit between the two logarithms, which part at {part} of {} predictions",
                arg(2), sha256::hex(&win), s / n as f64, s_std / n as f64, n * T
            );
        }
        "time" => {
            let mut t = open(arg(2));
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
                let (o0, t0, i0) = (Instant::now(), Instant::now(), Instant::now());
                let s = run(b);
                let (i1, sec, o1) = (Instant::now(), t0.elapsed().as_secs_f64(), Instant::now());
                let ms = |a: Instant, b: Instant| b.duration_since(a).as_nanos() as f64 / 1e6;
                let load = std::fs::read_to_string("/proc/loadavg").unwrap_or_default();
                println!(
                    "{{\"rate\":\"{}\",\"reading\":{},\"bytes\":{},\"seconds\":{sec},\"outer\":{},\"inner\":{},\"bits\":\"{:016x}\",\"load\":{}}}",
                    arg(4), r + 1, b.len(), ms(o0, o1), ms(i0, i1), s.to_bits(), load.split(' ').next().unwrap_or("null")
                );
            }
            assert_eq!(t.seen as usize, warm + n * readings);
        }
        x => die(&format!("no command {x}")),
    }
}

/// The cut by whole contexts of lane/kn at 52676540 (`ntable::cut_contexts`, which this lane's tree does not hold),
/// copied unchanged but for the paths: contexts of length 1 to `c` are removed smallest `n(s)` first, then longest
/// first, then by place, the shortest prefix of that order that brings the packed file to `budget` bytes or under.
fn cut_contexts(t: &NTable, c: usize, budget: usize) -> (NTable, usize) {
    let mut order: Vec<(u64, u8, u32, u32)> = Vec::new();
    for l in 1..=c {
        for (i, &n) in t.levels[l].total.iter().enumerate() {
            order.push((n, (CMAX - l) as u8, l as u32, i as u32));
        }
    }
    order.sort_unstable();
    let mut gone_at: Vec<Vec<u32>> = t.levels[..=c].iter().map(|lev| vec![u32::MAX; lev.ctx.len()]).collect();
    for (r, &(_, _, l, i)) in order.iter().enumerate() {
        gone_at[l as usize][i as usize] = r as u32;
    }
    let keeps = |l: usize, i: usize, m: usize| gone_at[l][i] == u32::MAX || gone_at[l][i] as usize >= m;
    let shapes_at = |m: usize| -> Vec<LevelShape> {
        (0..=c)
            .map(|l| {
                let lev = &t.levels[l];
                let mut s = LevelShape::default();
                for i in 0..lev.ctx.len() {
                    if keeps(l, i, m) {
                        let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                        s.nctx += 1;
                        s.npairs += b - a;
                        s.max_total = s.max_total.max(lev.total[i]);
                        s.max_count = s.max_count.max(lev.count[a..b].iter().copied().max().unwrap_or(0) as u64);
                    }
                }
                s
            })
            .collect()
    };
    let (mut lo, mut hi) = (0usize, order.len());
    while lo < hi {
        let mid = (lo + hi) / 2;
        if ntable::layout(&shapes_at(mid)).1 <= budget {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let m = lo;
    let levels = (0..=c)
        .map(|l| {
            let lev = &t.levels[l];
            let mut kept = Level::default();
            for i in 0..lev.ctx.len() {
                if keeps(l, i, m) {
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[a..b]);
                    kept.count.extend_from_slice(&lev.count[a..b]);
                }
            }
            kept.start.push(kept.byte.len() as u32);
            kept
        })
        .collect();
    (NTable { levels }, m)
}

//! R36, KT: the kernel's process on a counted table (`src/kt.rs`). Tests (a) and (c) run on made texts and on
//! TinyStories-valid; tests (b) and (d) read TinyStories-valid and ORIGIN-1's scoring text by digest. Each test has a
//! planted fault in `plants_kt.sh`.

use holon_reason_train::data::Text;
use holon_reason_train::kproc::{self, Adam, Shape, Tables, WIN};
use holon_reason_train::kt;
use holon_reason_train::ntable::{self, Mode, FIRST};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{draw_full, score_starts, RECIPE};
use std::path::Path;

const EPS: f64 = f64::EPSILON / 2.0; // 2^-53
const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";

/// A made text of words, so that contexts recur and the table's `ln p` differs from byte to byte by several nats.
fn made_text(seed: u64, len: usize) -> Vec<u8> {
    const WORDS: [&str; 12] = ["the ", "cat ", "sat ", "on ", "a ", "mat. ", "Tom ", "ran ", "to ", "big ", "dog, ", "and "];
    let mut r = SplitMix64(seed);
    let mut v = Vec::with_capacity(len + 16);
    while v.len() < len {
        v.extend_from_slice(WORDS[r.below(WORDS.len() as u64) as usize].as_bytes());
    }
    v.truncate(len);
    v
}

/// Tables moved off the start, as tests/kproc.rs moves them: every offset, row and read-out drawn, each
/// `A_j = a I + N` with `a = 0.7^(1/n)`.
fn shaken(sh: Shape, seed: u64) -> Tables {
    let mut r = SplitMix64(seed);
    let mut t = Tables::zero(sh);
    let o = sh.offsets();
    let k = sh.k;
    for q in 0..o[3] {
        t.x[q] = 0.3 * r.normal();
    }
    for q in o[4]..o[6] {
        t.x[q] = 0.3 * r.normal();
    }
    let a = 0.7f64.powf(1.0 / sh.n as f64);
    let s = 0.1 * (1.0 - a) / (k as f64).sqrt();
    for j in 0..sh.p {
        for i in 0..k {
            for m in 0..k {
                t.x[o[3] + (j * k + i) * k + m] = s * r.normal() + if i == m { a } else { 0.0 };
            }
        }
    }
    t
}

/// (a) The whole gradient under a nonzero offset against central differences along a random direction.
///
/// The offset is a counted table's `ln p` at 3 bytes of context on a made text: it differs from byte to byte (the
/// test asserts a spread over 5 nats at every place), so a reverse pass that forms the soft-max without it is off.
/// The bound is tests/kproc.rs's: `|fd(h) - g . u| <= (4/3) |fd(h) - fd(h/2)| + 2 N EPS |L| / h`, with
/// `N = 128 (n k^2 + 256 k + 4 * 256)` rounded operations (the offset's add is one more a byte a place), and the
/// bound under 1e-3 of `|g . u|`.
#[test]
fn a_gradient_under_an_offset() {
    let text = made_text(11, 40_000);
    let table = ntable::count(&[&text[..]], 0, 3);
    for (q, sh) in [Shape::new(0, 6, 5, 1).unwrap(), Shape::new(0, 6, 5, 5).unwrap()].iter().enumerate() {
        let t = shaken(*sh, 700 + q as u64);
        for d in 0..2usize {
            let s0 = 1_000 + 5_000 * (2 * q + d);
            let win = &made_text(99 + (2 * q + d) as u64, 4_000)[s0 % 3_000..s0 % 3_000 + WIN];
            let off = kt::offsets(&table, win, 3);
            for p in 0..128 {
                let row = &off[p * 256..(p + 1) * 256];
                let (mx, mn) = row.iter().fold((f64::MIN, f64::MAX), |a, &v| (a.0.max(v), a.1.min(v)));
                assert!(mx - mn > 5.0, "the offset at place {p} spreads {:.3} nats: not a test of the offset", mx - mn);
            }
            let mut g = vec![0.0; t.x.len()];
            let l = kt::loss_grad(&t, win, &off, &mut g);
            assert_eq!(l.to_bits(), kt::nats(&t, win, &off).to_bits(), "the forward of the reverse pass is the forward");
            let mut r = SplitMix64(900 + 10 * q as u64 + d as u64);
            let u: Vec<f64> = (0..t.x.len()).map(|_| 0.1 * r.normal()).collect();
            let gu: f64 = g.iter().zip(&u).map(|(a, b)| a * b).sum();
            let fd = |h: f64| {
                let mut p = t.clone();
                let mut m = t.clone();
                for i in 0..t.x.len() {
                    p.x[i] = t.x[i] + h * u[i];
                    m.x[i] = t.x[i] - h * u[i];
                }
                (kt::nats(&p, win, &off) - kt::nats(&m, win, &off)) / (2.0 * h)
            };
            let h = 1e-4;
            let (f1, f2) = (fd(h), fd(h / 2.0));
            let nops = (128 * (sh.n * sh.k * sh.k + 256 * sh.k + 4 * 256)) as f64;
            let bound = 4.0 / 3.0 * (f1 - f2).abs() + 2.0 * nops * EPS * l.abs() / h;
            let err = (f1 - gu).abs();
            println!(
                "{} window {d}: g.u {gu:+.12e}, fd(h) {f1:+.12e}, error {err:.2e}, bound {bound:.2e} ({:.2e} of g.u)",
                sh.tag(),
                bound / gu.abs()
            );
            assert!(err <= bound, "{}: error {err:.3e} over the bound {bound:.3e}", sh.tag());
            assert!(bound < 1e-3 * gu.abs(), "{}: the bound {bound:.3e} is not sharp against {gu:.3e}", sh.tag());
        }
    }
}

/// (b) No training window starts before byte 3,072,000: the 24,000 windows of a 1,500-step run on seed 9 (stream
/// "kd windows" on `kt::rest`), each the file's own bytes at its place, each start at or over `FIRST`, and the draw
/// `draw_full`'s own.
#[test]
fn b_no_window_before_the_table() {
    let valid = Text::valid(Path::new(TRAIN));
    let rest = kt::rest(&valid);
    let mut rng = SplitMix64(stream_seed(9, "kd windows"));
    let mut twin = SplitMix64(stream_seed(9, "kd windows"));
    let mut least = u64::MAX;
    for _ in 0..1_500 * RECIPE.batch {
        let (a, w) = kt::draw(&rest, &mut rng);
        assert_eq!(w, draw_full(&rest, &mut twin), "the window is the trainer's sampler's");
        assert_eq!(&valid.bytes[a as usize..a as usize + WIN], &w[..], "the window is the file's bytes at {a}");
        least = least.min(a);
    }
    println!("least start of 24,000 windows: {least}");
    assert!(least >= FIRST as u64, "a training window starts at byte {least}, under {FIRST}");
}

/// (c) With every offset zero the sum is the process alone: the trainer here gives `kproc::train_span`'s tables bit
/// for bit over 6 steps of a 1,500-step run at the shape of row KT (mode 0, k 30, n 1, seed 9, rate 1e-1) on the same
/// windows, and each window's nats equal `Tables::nats` and `Tables::loss_grad` bit for bit.
#[test]
fn c_zero_offset_is_kd() {
    let valid = Text::valid(Path::new(TRAIN));
    let rest = kt::rest(&valid);
    let sh = Shape::new(0, 30, 5, 1).unwrap();
    let r = kproc::recipe(1_500, 1e-1);
    let start = Tables::init(sh, &mut SplitMix64(stream_seed(9, "kd init")));
    let (mut a, mut b) = (start.clone(), start.clone());
    let (mut ma, mut mb) = (Adam::new(&a), Adam::new(&b));
    let mut ra = SplitMix64(stream_seed(9, "kd windows"));
    let mut rb = SplitMix64(stream_seed(9, "kd windows"));
    let zero = vec![0.0; 128 * 256];
    let mut la = vec![];
    let mut lb = vec![];
    kproc::train_span(&mut a, &mut ma, &r, 0, 6, || draw_full(&rest, &mut ra), |l| la.push(l.1));
    kt::train_span(&mut b, &mut mb, &r, 0, 6, || (draw_full(&rest, &mut rb), zero.clone()), |l| lb.push(l.1));
    assert!(a.x.iter().zip(&b.x).all(|(x, y)| x.to_bits() == y.to_bits()), "the tables after 6 steps differ");
    assert!(ma.v.iter().zip(&mb.v).all(|(x, y)| x.to_bits() == y.to_bits()), "the moments after 6 steps differ");
    assert_eq!(la.iter().map(|x| x.to_bits()).collect::<Vec<_>>(), lb.iter().map(|x| x.to_bits()).collect::<Vec<_>>());
    assert!(a.x != start.x, "the steps moved the tables");
    let score = Text::score(Path::new(SCORE));
    for &s in score_starts(score.bytes.len(), 400).iter().take(20) {
        let w = score.window(s as usize, WIN);
        assert_eq!(kt::nats(&a, w, &zero).to_bits(), a.nats(w).to_bits(), "window at {s}");
        let (mut g1, mut g2) = (vec![0.0; a.x.len()], vec![0.0; a.x.len()]);
        let l1 = a.loss_grad(w, &mut g1);
        let l2 = kt::loss_grad(&a, w, &zero, &mut g2);
        assert_eq!(l1.to_bits(), l2.to_bits());
        assert!(g1.iter().zip(&g2).all(|(x, y)| x.to_bits() == y.to_bits()), "the gradient at window {s} differs");
    }
}

/// (d) With the process zeroed (W, w0 and the chart all zero) the sum is the table alone: KT's bits on 40 scoring
/// windows equal KN's reader's (`ntable::window_bits`) at 5 and at 3 bytes of context, counted on the first 3,072,000
/// bytes.
///
/// The bound, per prediction, in bits: KN's reader forms `p_y` and `kt::offsets` forms all 256 `p` through at most
/// `c + 1` steps of four roundings each, relative error under `4 (c + 1) EPS` apiece; the soft-max of zero logits sums
/// `exp(ln p_x - mx)` over 256 bytes, each `ln` and `exp` off by one rounding of a number of size at most
/// `L = max_x |ln p_x|`, so the sum is off by under `(2 L + 4 (c + 1) + 256) EPS` relative, and the read byte's term by
/// `(2 L + 4 (c + 1)) EPS`: under `(4 L + 8 (c + 1) + 258) EPS / ln 2` per prediction. The two window means add 128
/// terms each under `L / ln 2` bits in two orders (nats then over `ln 2`, bits summed), off by under
/// `2 (L + 1) EPS / ln 2` more. So `|KT - KN| <= (6 L + 8 (c + 1) + 260) EPS / ln 2` per window mean.
#[test]
fn d_zero_process_is_the_table() {
    let valid = Text::valid(Path::new(TRAIN));
    let score = Text::score(Path::new(SCORE));
    let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().take(40).map(|s| s as usize).collect();
    let z = Tables::zero(Shape::new(0, 30, 5, 1).unwrap());
    for c in [5usize, 3] {
        let table = ntable::count_mode(&valid, Mode::First(FIRST), c);
        let kt_bits = kt::window_bits(&z, &table, c, &score.bytes, &starts);
        let kn_bits = kt::table_bits(&table, c, &score.bytes, &starts);
        let mut worst: f64 = 0.0;
        for (q, &s) in starts.iter().enumerate() {
            let off = kt::offsets(&table, &score.bytes[s..s + WIN], c);
            let l = off.iter().fold(0.0f64, |a, v| a.max(v.abs()));
            let bound = (6.0 * l + 8.0 * (c + 1) as f64 + 260.0) * EPS / std::f64::consts::LN_2;
            let e = (kt_bits[q] - kn_bits[q]).abs();
            worst = worst.max(e / bound);
            assert!(e <= bound, "c {c} window {s}: KT {} KN {} differ by {e:.3e}, bound {bound:.3e}", kt_bits[q], kn_bits[q]);
        }
        println!("c {c}: 40 windows, the largest difference {worst:.3} of its bound; mean KT {:.10} KN {:.10}", ntable::mean(&kt_bits), ntable::mean(&kn_bits));
    }
}

/// (e) The bar's order and verdict: the table's bits less the sum's, window by window. A sum under the table by
/// 0.1 bits with a spread of 0.05 a window over 400 windows is MET (ratio near 40); the same numbers with the two
/// swapped are MISSED.
#[test]
fn e_bar_order() {
    let mut r = SplitMix64(5);
    let table: Vec<f64> = (0..400).map(|_| 1.5 + 0.2 * r.normal()).collect();
    let sum: Vec<f64> = table.iter().map(|t| t - 0.1 + 0.05 * r.normal()).collect();
    let (m, se, ratio, v) = kt::kt_bar(&table, &sum);
    println!("table less sum {m:.4} +- {se:.4}, ratio {ratio:.2}: {v}");
    assert!(m > 0.09 && m < 0.11 && v == "MET", "the table less the sum is about +0.1 and met");
    let (m2, _, _, v2) = kt::kt_bar(&sum, &table);
    assert!(m2 < 0.0 && v2 == "MISSED");
}

/// (f) `kt::zero_w`, the ablation `kt score --zero-w` reads: every number of `W` is zero after it and every other
/// number is the trained one bit for bit; on a window under a counted table's offset the sum's nats with `W` zero equal
/// the mean cross-entropy of `ln p + w0`, formed here with no chart, bit for bit (`Tables::logits` starts from `w0` and
/// adds `0 * c`, which leaves `w0` unchanged for a finite chart); and the tables with `W` differ from that.
#[test]
fn f_zero_w_removes_w_alone() {
    let sh = Shape::new(0, 6, 5, 1).unwrap();
    let t = shaken(sh, 31);
    let mut z = t.clone();
    kt::zero_w(&mut z);
    let o = sh.offsets();
    for q in 0..t.x.len() {
        if (o[4]..o[5]).contains(&q) {
            assert_eq!(z.x[q].to_bits(), 0.0f64.to_bits(), "W's number {} is not zero", q - o[4]);
            assert!(t.x[q] != 0.0, "the shaken W is not zero at {q}: not a test");
        } else {
            assert_eq!(z.x[q].to_bits(), t.x[q].to_bits(), "number {q}, outside W, moved");
        }
    }
    let text = made_text(11, 40_000);
    let table = ntable::count(&[&text[..]], 0, 3);
    let win = &made_text(77, 4_000)[500..500 + WIN];
    let off = kt::offsets(&table, win, 3);
    let w0 = &t.x[o[5]..o[6]];
    let mut tot = 0.0;
    let mut zrow = vec![0.0; 256];
    for p in 1..WIN {
        for v in 0..256 {
            zrow[v] = off[(p - 1) * 256 + v] + w0[v];
        }
        tot += kproc::cross_entropy(&zrow, win[p]);
    }
    let want = tot / (WIN - 1) as f64;
    let got = kt::nats(&z, win, &off);
    let full = kt::nats(&t, win, &off);
    println!("W zero {got:.12} nats, ln p + w0 alone {want:.12}, with W {full:.12}");
    assert_eq!(got.to_bits(), want.to_bits(), "with W zero the sum is not ln p + w0");
    assert!((full - want).abs() > 1e-3, "W moves the sum by {:.3e} only: not a test", (full - want).abs());
}

/// (g) The example's wiring (`kt::Wiring`, `kt::counted`, `kt::scoring_starts`, which `examples/kt.rs` calls): the
/// table is counted on TinyStories-valid's first 3,072,000 bytes at lengths 0 to C (KN's entries and packed bytes:
/// 381,747 and 3,056,704 at 5 bytes, 44,162 and 239,576 at 3); the windows come from bytes 3,072,000 on; each window's
/// offset at the byte that came is the logarithm of KN's reader's probability at context C; `--zero` gives the same
/// window with every offset zero; and the scoring windows are KD's and KN's file (sha256 de937a05...9d29).
///
/// The bound at one place, in nats: `dist` and `prob` each form `p` through at most `C + 1` steps of four roundings
/// (relative error under `4 (C + 1) EPS` apiece, test (d)); `ln` adds one rounding of a number of size `L = |ln p|`,
/// and KN's `-log2` times `ln 2` adds two more of size `L` and one of size `L / ln 2`: under `(8 (C + 1) + 5 L) EPS`.
#[test]
fn g_the_examples_wiring() {
    let valid = Text::valid(Path::new(TRAIN));
    for (c, entries, bytes) in [(5usize, 381_747usize, 3_056_704usize), (3, 44_162, 239_576)] {
        let w = kt::Wiring::new(&valid, c, false);
        assert_eq!(w.table.order(), c, "the table's lengths are 0 to C");
        assert_eq!(w.table.entries(c), entries, "c {c}: the table's entries");
        assert_eq!(ntable::packed_size(&w.table, c), bytes, "c {c}: the table's packed bytes");
        assert_eq!(w.rest.offset, FIRST as u64);
        assert_eq!(&w.rest.bytes[..], &valid.bytes[FIRST..], "the windows' range is bytes {FIRST} to the end");
        let wz = kt::Wiring::new(&valid, c, true);
        let mut rng = SplitMix64(stream_seed(9, "kd windows"));
        let mut rz = SplitMix64(stream_seed(9, "kd windows"));
        let mut worst: f64 = 0.0;
        for _ in 0..64 {
            let (at, win, off) = w.item(&mut rng);
            let (az, winz, offz) = wz.item(&mut rz);
            assert!(at >= FIRST as u64, "a window starts at {at}");
            assert_eq!(&valid.bytes[at as usize..at as usize + WIN], &win[..]);
            assert_eq!((az, &winz), (at, &win), "--zero draws the same window");
            assert!(offz.iter().all(|v| v.to_bits() == 0.0f64.to_bits()), "--zero leaves an offset over zero");
            let kn = ntable::window_bits(&w.table, &valid.bytes, at as usize, c);
            for p in 1..WIN {
                let a = off[(p - 1) * 256 + win[p] as usize];
                let b = -kn[p - 1] * std::f64::consts::LN_2;
                let bound = (8.0 * (c + 1) as f64 + 5.0 * a.abs()) * EPS;
                worst = worst.max((a - b).abs() / bound);
                assert!((a - b).abs() <= bound, "c {c} window at {at} place {p}: offset {a} against KN's {b}");
            }
        }
        println!("c {c}: {entries} entries, {bytes} bytes; 64 windows, the largest offset difference {worst:.3} of its bound");
    }
    let score = Text::score(Path::new(SCORE));
    let starts = kt::scoring_starts(&score);
    assert_eq!(starts.len(), 400);
    let wins: Vec<u8> = starts.iter().flat_map(|&s| score.bytes[s..s + WIN].iter().copied()).collect();
    assert_eq!(
        holon_reason_train::sha256::hex(&wins),
        "de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29",
        "the scoring windows are KD's and KN's"
    );
}

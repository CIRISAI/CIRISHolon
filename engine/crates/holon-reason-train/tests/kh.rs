//! KH's tests (`src/kh.rs`): the gradient of the sum against central differences under a nonzero offset; with every
//! offset zero, KG's loss, gradient and descent bit for bit; a silent process gives the table alone; the offset at
//! place `t` reads only the window's bytes before `t`; the sampler on a range; the held-out windows of a range; the
//! bar's arithmetic; KR's cell is the record's; the by-place path (`kh place`) is the window's; the bands by hand;
//! the tables file read back at `k` = 32 and 48. Each has a planted fault in `plants_kh.sh`.

use holon_reason_train::data::{Source, Text};
use holon_reason_train::kg::{self, Form, KShape, Kg};
use holon_reason_train::kh::{self, Range, OFF_LEN, POS};
use holon_reason_train::kproc::{self, WIN};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::draw_full;

const EPS: f64 = f64::EPSILON / 2.0; // 2^-53, the unit rounding of f64

fn window(seed: u64) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..WIN).map(|_| b" abcdefghijklmnopqrstuvwxyz.,"[r.below(29) as usize]).collect()
}

/// Offsets that are logarithms of a normalised random distribution at each place: `p = e / sum e`, `e = exp(2
/// normal())`, summed in byte order.
fn random_offsets(seed: u64) -> Vec<f64> {
    let mut r = SplitMix64(seed);
    let mut off = vec![0.0; OFF_LEN];
    for p in 0..POS {
        let e: Vec<f64> = (0..256).map(|_| (2.0 * r.normal()).exp()).collect();
        let s: f64 = e.iter().sum();
        for x in 0..256 {
            off[p * 256 + x] = (e[x] / s).ln();
        }
    }
    off
}

/// Every table drawn off the start (KG's tests' `shaken`): `c0`, `b`, `E`, `W`, `w0` `0.3 normal()`; the map `0.7 I`
/// plus `0.03 / sqrt(k)` spread; `U`, `V` `0.1 normal()`; `g` `0.5 normal()`.
fn shaken(sh: KShape, seed: u64) -> Kg {
    let mut r = SplitMix64(seed);
    let mut t = Kg::zero(sh);
    let o = sh.offsets();
    let k = sh.k;
    for q in (o[0]..o[3]).chain(o[4]..o[6]) {
        t.x[q] = 0.3 * r.normal();
    }
    let s = 0.03 / (k as f64).sqrt();
    for q in o[3]..o[4] {
        let ij = (q - o[3]) % (k * k);
        t.x[q] = s * r.normal() + if ij / k == ij % k { 0.7 } else { 0.0 };
    }
    for q in o[6]..o[8] {
        t.x[q] = 0.1 * r.normal();
    }
    for q in o[8]..o[9] {
        t.x[q] = 0.5 * r.normal();
    }
    t
}

/// 1. The gradient of the sum against central differences, offsets nonzero, along a random direction confined to
/// each table in turn (every table sampled).
///
/// The tolerance, derived: the central difference at `h` is `g . u + C h^2 + rho`. Halving `h` divides the truncation
/// by four, so `C h^2 = (4/3) (fd(h) - fd(h/2))` to the next order. The loss is a chain of at most `N = 128 (madds +
/// 4 * 256)` rounded operations (the byte's multiply-adds, the read-out's included, and per place 256 additions of the
/// offset and `3 * 256` in the soft-max), each off by at most `EPS` relative, so each loss is off by at most
/// `N EPS |L|` and `rho <= N EPS |L| / h`. Check: `|fd(h) - g . u| <= (4/3) |fd(h) - fd(h/2)| + 2 N EPS |L| / h`, the
/// `h` among 1e-2 .. 1e-5 with the least bound taken (chosen by the bound, never by the error), and that bound under
/// 1e-3 of `|g . u|`, so it cannot pass a gradient off by a thousandth.
fn gradient_check(sh: KShape, seed: u64) {
    let t = shaken(sh, seed);
    let win = window(seed + 1);
    let off = random_offsets(seed + 2);
    let mut g = vec![0.0; t.x.len()];
    let l = kh::loss_grad_off(&t, &win, &off, &mut g);
    assert_eq!(l.to_bits(), kh::nats_off(&t, &win, &off).to_bits(), "the forward of the reverse pass is the forward");
    let o = sh.offsets();
    let names = ["c0", "b", "E", "A", "W", "w0", "U", "V", "g"];
    let nops = (128 * (sh.madds() + 4 * 256)) as f64;
    let mut checked = 0;
    for tb in 0..9 {
        if o[tb] == o[tb + 1] {
            continue;
        }
        let mut r = SplitMix64(seed + 100 + tb as u64);
        let mut u = vec![0.0; t.x.len()];
        for q in o[tb]..o[tb + 1] {
            u[q] = r.normal();
        }
        let gu: f64 = g.iter().zip(&u).map(|(a, b)| a * b).sum();
        let fd = |h: f64| {
            let (mut p, mut m) = (t.clone(), t.clone());
            for q in o[tb]..o[tb + 1] {
                p.x[q] = t.x[q] + h * u[q];
                m.x[q] = t.x[q] - h * u[q];
            }
            (kh::nats_off(&p, &win, &off) - kh::nats_off(&m, &win, &off)) / (2.0 * h)
        };
        let mut best: Option<(f64, f64, f64)> = None;
        for h in [1e-2, 1e-3, 1e-4, 1e-5] {
            let (f1, f2) = (fd(h), fd(h / 2.0));
            let bound = 4.0 / 3.0 * (f1 - f2).abs() + 2.0 * nops * EPS * l.abs() / h;
            if best.map_or(true, |b| bound < b.0) {
                best = Some((bound, f1, h));
            }
        }
        let (bound, f1, h) = best.unwrap();
        let err = (f1 - gu).abs();
        println!("{} {}: g.u {gu:+.12e}, fd {f1:+.12e} at h {h:e}, error {err:.2e}, bound {bound:.2e}", sh.tag(), names[tb]);
        assert!(err <= bound, "{} {}: error {err:.3e} over the bound {bound:.3e}", sh.tag(), names[tb]);
        assert!(bound < 1e-3 * gu.abs(), "{} {}: the bound {bound:.3e} is not sharp against {gu:.3e}", sh.tag(), names[tb]);
        checked += 1;
    }
    let want = if sh.form == Form::Whole { 6 } else { 9 };
    assert_eq!(checked, want, "every table sampled");
}

#[test]
fn gradient_nonzero_offset_factored_r8() {
    gradient_check(KShape::new(6, Form::Factored(8)).unwrap(), 1000);
}

#[test]
fn gradient_nonzero_offset_whole() {
    gradient_check(KShape::new(6, Form::Whole).unwrap(), 2000);
}

/// The trainer's made text of KG's pins: 65,536 bytes `0x20 + below(95)` of the stream (seed, "text").
fn made_text(seed: u64) -> Text {
    let mut r = SplitMix64(stream_seed(seed, "text"));
    Text { bytes: (0..65_536).map(|_| 0x20 + r.below(95) as u8).collect(), source: Source::Valid, offset: 0 }
}

/// 2. With every offset zero the loss and the gradient are `Kg::loss_grad`'s bit for bit (factored and whole, on the
/// start and on shaken tables), and two descent steps give `kg::train`'s tables file bit for bit (sha256).
#[test]
fn zero_offset_is_kg() {
    let zero = vec![0.0; OFF_LEN];
    for sh in [KShape::new(32, Form::Factored(32)).unwrap(), KShape::new(32, Form::Whole).unwrap(), KShape::new(6, Form::Factored(8)).unwrap()] {
        for t in [Kg::init(sh, &mut SplitMix64(stream_seed(9, "kd init"))), shaken(sh, 77)] {
            let win = window(5);
            let (mut g1, mut g2) = (vec![0.0; t.x.len()], vec![0.0; t.x.len()]);
            let l1 = t.loss_grad(&win, &mut g1);
            let l2 = kh::loss_grad_off(&t, &win, &zero, &mut g2);
            assert_eq!(l1.to_bits(), l2.to_bits(), "{}: the loss", sh.tag());
            let diff = g1.iter().zip(&g2).filter(|(a, b)| a.to_bits() != b.to_bits()).count();
            assert_eq!(diff, 0, "{}: {diff} gradient numbers differ from KG's", sh.tag());
            assert_eq!(t.nats(&win).to_bits(), kh::nats_off(&t, &win, &zero).to_bits(), "{}: the forward", sh.tag());
        }
        let text = made_text(7);
        let r = kproc::recipe(2, 3e-3);
        let mut a = Kg::init(sh, &mut SplitMix64(stream_seed(7, "kd init")));
        let mut b = a.clone();
        let mut wa = SplitMix64(stream_seed(7, "kd windows"));
        kg::train(&mut a, &r, || draw_full(&text, &mut wa), |_| {}).unwrap();
        let mut wb = SplitMix64(stream_seed(7, "kd windows"));
        kh::train_off(
            &mut b,
            &r,
            |off| {
                off.iter_mut().for_each(|x| *x = 0.0);
                draw_full(&text, &mut wb)
            },
            |_| {},
        )
        .unwrap();
        let (da, db) = (sha256::hex(&a.to_bytes()), sha256::hex(&b.to_bytes()));
        println!("{}: kg::train {da}, kh::train_off {db}", sh.tag());
        assert_eq!(da, db, "{}: two steps", sh.tag());
    }
}

/// 3. A silent process (`W` and `w0` zero): the sum's bits equal the table's alone within the bound derived from the
/// soft-max of normalised logarithms.
///
/// With `lg = 0`, `z = off + 0 = off` exactly, and the cross-entropy is `ln S - (z_y - mx)` with `S = sum exp(z_v -
/// mx)`. Exactly, `S = exp(-mx) sum p_v` and `sum p_v = 1 + d`, `|d| <= 256 * 2 EPS` (each `p_v` is the table's ratio
/// rounded once and its logarithm rounded once; the exponential returns it within one more rounding). The rounded
/// path: each of the 256 `z_v - mx` off by `EPS |z_v - mx|` and each exponential by `EPS`, the sum of 256 terms by
/// `256 EPS S`, the logarithm by `EPS |ln S|`, the final subtraction by `EPS (|ln S| + |z_y - mx|)`. So each place's
/// nats are off the table's `- z_y` by at most `E = EPS (3 * 256 + 256 Z + 3 Z)` with `Z = max |off|` over the
/// window, and the window's mean bits by `E / ln 2` plus the two means' own roundings `2 * 128 EPS Z / ln 2`.
#[test]
fn silent_process_is_the_table() {
    for (sh, seed) in [(KShape::new(8, Form::Factored(4)).unwrap(), 31u64), (KShape::new(8, Form::Whole).unwrap(), 32)] {
        let mut t = shaken(sh, seed);
        let o = sh.offsets();
        for q in o[4]..o[6] {
            t.x[q] = 0.0;
        }
        let wins: Vec<Vec<u8>> = (0..4).map(|i| window(seed * 10 + i)).collect();
        let refs: Vec<&[u8]> = wins.iter().map(|w| w.as_slice()).collect();
        let mut offs = Vec::new();
        for i in 0..4 {
            offs.extend(random_offsets(seed * 100 + i));
        }
        let sum = kh::window_bits_off(&t, &refs, &offs);
        let tab = kh::table_bits(&offs, &refs);
        for i in 0..4 {
            let z = offs[i * OFF_LEN..(i + 1) * OFF_LEN].iter().fold(0.0f64, |m, x| m.max(x.abs()));
            let bound = (EPS * (3.0 * 256.0 + 259.0 * z) + 2.0 * 128.0 * EPS * z) / std::f64::consts::LN_2;
            let err = (sum[i] - tab[i]).abs();
            println!("{} window {i}: sum {:.17e}, table {:.17e}, |difference| {err:.2e}, bound {bound:.2e}", sh.tag(), sum[i], tab[i]);
            assert!(err <= bound, "{} window {i}: {err:.3e} over {bound:.3e}", sh.tag());
        }
    }
}

/// A hand-made table at `C = 2` over the history `h` it is given: `p(x | h) = (1 + 4 * (count of x in h)) / (256 + 4
/// |h|)`.
fn hand(h: &[u8], out: &mut [f64; 256]) {
    let den = (256 + 4 * h.len()) as f64;
    for x in 0..256 {
        let n = h.iter().filter(|&&b| b as usize == x).count();
        out[x] = (1 + 4 * n) as f64 / den;
    }
}

/// 4. The offset at place `t` reads only the window's bytes before `t`, at most `C` of them, cut at the window's
/// first byte. A made text `"zyab" + 'q' * ...`, the window at byte 2 (so bytes 0 and 1, "zy", stand before it):
/// window bytes 0, 1, 2, 3 are "a", "b", "q", "q". By hand, with `C = 2`:
/// - place 1: history "a": `off[1]['a'] = ln(5/260)`, `off[1]['y'] = ln(1/260)`;
/// - place 2: history "ab": `off[2]['a'] = ln(5/264)`, `off[2]['q'] = ln(1/264)`;
/// - place 4: history "qq": `off[4]['q'] = ln(9/264)`, `off[4]['b'] = ln(1/264)`.
#[test]
fn offset_reads_the_history() {
    let mut text = b"zyab".to_vec();
    text.extend(std::iter::repeat(b'q').take(200));
    let mut off = vec![0.0; OFF_LEN];
    let mut d = |h: &[u8], o: &mut [f64; 256]| hand(h, o);
    kh::fill_offsets(&text, 2, 2, &mut d, &mut off).unwrap();
    let at = |p: usize, x: u8| off[(p - 1) * 256 + x as usize];
    let want = [
        (1, b'a', 5u32, 260u32),
        (1, b'y', 1, 260),
        (1, b'b', 1, 260),
        (2, b'a', 5, 264),
        (2, b'b', 5, 264),
        (2, b'q', 1, 264),
        (4, b'q', 9, 264),
        (4, b'b', 1, 264),
    ];
    for (p, x, n, den) in want {
        let w = (n as f64 / den as f64).ln();
        assert_eq!(at(p, x).to_bits(), w.to_bits(), "place {p}, byte {}: {} against ln({n}/{den}) = {w}", x as char, at(p, x));
    }
    // a zero probability is refused with the place named
    let mut z = |_h: &[u8], o: &mut [f64; 256]| {
        o.fill(1.0 / 255.0);
        o[7] = 0.0;
    };
    let e = kh::fill_offsets(&text, 2, 2, &mut z, &mut off).unwrap_err();
    assert!(e.contains("place 1") && e.contains("byte 7"), "{e}");
}

/// The valid file's length, made bytes.
fn made_long(len: usize) -> Text {
    let mut r = SplitMix64(42);
    Text { bytes: (0..len).map(|_| 0x20 + r.below(95) as u8).collect(), source: Source::Named, offset: 0 }
}

/// 5. The sampler on a range: 10,000 draws on [3,072,000, len) of a made text of the valid file's length hold no
/// byte under 3,072,000, and their starts are the trainer's rule on the sub-slice; on TinyStories-train's
/// 80,000,000-byte range no start of 10,000 draws is over 79,999,871 (no byte at or over 80,000,000).
#[test]
fn sampler_on_a_range() {
    let text = made_long(holon_reason_train::data::VALID_LEN);
    let rg = Range::new(kh::KT_RANGE.0, kh::KT_RANGE.1, text.bytes.len());
    assert_eq!(kh::KT_RANGE, (3_072_000, 19_447_282));
    let sub = Text { bytes: text.bytes[rg.lo..rg.hi].to_vec(), source: Source::Named, offset: 0 };
    let (mut r1, mut r2) = (SplitMix64(stream_seed(9, "kd windows")), SplitMix64(stream_seed(9, "kd windows")));
    let mut least = usize::MAX;
    for _ in 0..10_000 {
        let s = rg.draw(&mut r1);
        least = least.min(s);
        assert!(s >= 3_072_000, "start {s} under 3,072,000");
        assert_eq!(text.window(s, WIN), draw_full(&sub, &mut r2).as_slice(), "the trainer's rule on the sub-slice");
    }
    println!("least start of 10,000 on [3,072,000, {}): {least}", text.bytes.len());
    let rg80 = Range { lo: kh::TRAIN80.0, hi: kh::TRAIN80.1 };
    let mut r = SplitMix64(stream_seed(9, "kd windows"));
    let mut most = 0;
    for _ in 0..10_000 {
        most = most.max(rg80.draw(&mut r));
    }
    println!("largest start of 10,000 on the 80,000,000-byte range: {most}");
    assert!(most <= 79_999_871, "start {most} over 79,999,871");
    // the range's end is what the bar is drawn under: a start near the end of a longer range would pass the test
    // above by chance only if the range were short of 80,000,000 by more than the draws reach
    assert!(most > 79_000_000, "10,000 draws reach the range's last percent: largest {most}");
}

/// 6. The held-out windows of a range share no byte with that run's training windows: both start lists formed again
/// here (the training starts replayed from the run's stream), as intervals `[s, s + 129)`.
#[test]
fn heldout_of_a_range_is_clear() {
    let len = 2_000_000;
    let rg = Range { lo: 500_000, hi: len };
    let steps = 300;
    let (held, _) = rg.heldout(9, steps);
    assert_eq!(held.len(), 400);
    let mut wr = SplitMix64(stream_seed(9, "kd windows"));
    let mut train: Vec<usize> = (0..steps * 16).map(|_| kh::range_start(rg.lo, rg.hi, &mut wr)).collect();
    train.sort_unstable();
    for &h in &held {
        assert!(h >= rg.lo && h + WIN <= rg.hi, "held-out start {h} outside the range");
        for &s in &train {
            assert!(!(s < h + WIN && h < s + WIN), "held-out window at {h} meets the training window at {s}");
        }
    }
    assert_eq!(rg.train_starts(9, steps).len(), steps * 16);
}

/// 7. The bar's arithmetic on two made per-window files: the paired mean, the standard error and the ratio equal the
/// hand values; a ratio of exactly 3 is not over 3.
#[test]
fn bar_arithmetic() {
    // table less sum: 0.5, 1.5, 2.5, 3.5: mean 2, sample variance (2.25 + 0.25 + 0.25 + 2.25) / 3 = 5/3, se sqrt(5/3) / 2
    let table = kh::read_win_file(&kh::win_file(&[1.5, 2.5, 3.5, 4.5])).unwrap();
    let sum = kh::read_win_file("1.0\n1.0\n1.0\n1.0\n").unwrap();
    let (m, se, r, met) = kh::bar(&table, &sum);
    assert_eq!(m, 2.0);
    assert_eq!(se, (5.0f64 / 3.0).sqrt() / 2.0);
    assert_eq!(r, 2.0 / ((5.0f64 / 3.0).sqrt() / 2.0));
    assert!(met, "ratio {r} over 3");
    // differences 2 and 4: mean 3, sample sd sqrt(2), se sqrt(2) / sqrt(2) = 1, ratio exactly 3: not over 3
    let (m, se, r, met) = kh::bar(&[2.0, 4.0], &[0.0, 0.0]);
    assert_eq!((m, se, r), (3.0, 1.0, 3.0));
    assert!(!met, "a ratio of exactly 3 is not over 3");
    // a negative mean is never met
    let (_, _, _, met) = kh::bar(&[0.0, 0.0, 0.0], &[1.0, 1.1, 1.2]);
    assert!(!met);
}

/// 8. KR's cell is the record's, in two parts (the context file's rule for a reproduction): (i) KR's own reader on
/// the table KH makes (`kh::kr_cell`, `kh::kr_record_text`) gives KR's pinned per-window file byte for byte (sha256
/// `132ca4bf…4661`); (ii) the table alone formed from KH's offset array (`kh::fill_offsets`, `kh::table_bits`) is
/// within 1e-9 of that file at each of the 400 windows and in the mean. The 1e-9 is the context's; the two paths
/// differ by the order of a window's sum and `ln p / ln 2` against `log2 p`, a few units of 2^-53 of 1.3, 4.4e-16 seen.
/// An offset moved by 1e-6 at one place of every window moves each window by 1e-6 / (128 ln 2) = 1.1e-8, over 1e-9.
#[test]
fn kr_cell_is_the_record() {
    use holon_reason_train::train::score_starts;
    use std::path::Path;
    const KR_WIN: &str = "/home/user/runs/kr/win/kr_wholefile_c8_b4400248.txt";
    const KR_WIN_SHA: &str = "132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661";
    let pinned = std::fs::read(KR_WIN).expect("KR's per-window file");
    assert_eq!(sha256::hex(&pinned), KR_WIN_SHA, "KR's pinned file is its digest");
    let valid = Text::valid(Path::new("/home/user/data/tinystories-valid/TinyStories-valid.txt"));
    let score = Text::score(Path::new("/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin"));
    let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let kr = kh::kr_cell(&valid).expect("KR's cell");
    drop(valid);
    let kq = &kr.built.kq;
    // (i)
    let text = kh::kr_record_text(kq, &score.bytes, &starts);
    println!("(i) KR's reader on KH's table: sha256 {}; KR's file {KR_WIN_SHA}", sha256::hex(text.as_bytes()));
    assert!(text.as_bytes() == pinned.as_slice(), "(i) KR's reader on KH's table is not KR's file byte for byte");
    // (ii)
    let (st, rec) = kh::read_kr_text(std::str::from_utf8(&pinned).unwrap()).unwrap();
    assert_eq!(st, starts);
    let mut offs = vec![0.0; 400 * OFF_LEN];
    let mut d = |h: &[u8], o: &mut [f64; 256]| kq.dist(h, o);
    for (i, &s) in starts.iter().enumerate() {
        kh::fill_offsets(&score.bytes, s, kq.c, &mut d, &mut offs[i * OFF_LEN..(i + 1) * OFF_LEN]).unwrap();
    }
    let wins: Vec<&[u8]> = starts.iter().map(|&s| score.window(s, WIN)).collect();
    let own = kh::table_bits(&offs, &wins);
    let (wi, w, dm, ok) = kh::within(&own, &rec, kh::REPRO_TOL);
    println!("(ii) the offsets' table alone against KR's file: largest difference {w:.2e} at window {wi}, means differ by {dm:.2e}");
    assert!(ok, "(ii) window {wi} off by {w:.3e}, means by {dm:.3e}, over {:e}", kh::REPRO_TOL);
    // the check itself: one window moved by 2e-9 fails it
    let mut moved = own.clone();
    moved[7] += 2e-9;
    assert!(!kh::within(&moved, &rec, kh::REPRO_TOL).3, "(ii) passes a window moved by 2e-9");
}

/// 9. The by-place path (`kh place`: KP's `G` of each cell less its table's, the bands): on shaken tables with
/// random offsets, the 128 place cross-entropies of `place_nats_off`, summed in `t` ascending and divided by 128,
/// equal `nats_off` bit for bit; each place equals the cross-entropy of `off_t + (w0 + W c_t)` formed here from
/// `readouts` bit for bit (so place `t` reads the offsets of place `t` and the chart after byte `t - 1`); and the
/// table's place bits of `table_place_bits`, summed the same way, equal `table_bits` bit for bit. Each comparison is
/// the same operations in the same order, so the tolerance is zero.
#[test]
fn place_path_is_the_window() {
    for (sh, seed) in [(KShape::new(6, Form::Factored(8)).unwrap(), 41u64), (KShape::new(6, Form::Whole).unwrap(), 42)] {
        let t = shaken(sh, seed);
        let win = window(seed + 1);
        let off = random_offsets(seed + 2);
        let pl = kh::place_nats_off(&t, &win, &off);
        assert_eq!(pl.len(), POS);
        let mut s = 0.0;
        for x in &pl {
            s += x;
        }
        assert_eq!((s / POS as f64).to_bits(), kh::nats_off(&t, &win, &off).to_bits(), "{}: the places' mean is not the window's", sh.tag());
        let ro = kh::readouts(&t, &win);
        assert_eq!(ro.len(), OFF_LEN);
        for p in 0..POS {
            let z: Vec<f64> = (0..256).map(|v| off[p * 256 + v] + ro[p * 256 + v]).collect();
            assert_eq!(kproc::cross_entropy(&z, win[p + 1]).to_bits(), pl[p].to_bits(), "{}: place {}", sh.tag(), p + 1);
        }
        let tp = kh::table_place_bits(&off, &win);
        assert_eq!(tp.len(), POS);
        let mut s = 0.0;
        for x in &tp {
            s += x;
        }
        assert_eq!((s / POS as f64).to_bits(), kh::table_bits(&off, &[&win[..]])[0].to_bits(), "{}: the table's places", sh.tag());
    }
}

/// 10. `by_place` and `bands` on a hand-made array: two windows with place bits `p` and `3 p` at place `p` (1 to 128)
/// have place means `2 p`; the bands are `2 * 4.5 = 9`, `2 * 20.5 = 41`, `2 * 48.5 = 97`, `2 * 96.5 = 193`, and
/// KP's `G = m(9..32) - m(65..128) = -152`. Every sum is of integers under 2^53 and every division is by a power of
/// two or gives an integer, so each value is exact.
#[test]
fn bands_by_hand() {
    let places: Vec<Vec<f64>> = (1..=3).step_by(2).map(|a| (1..=POS).map(|p| (a * p) as f64).collect::<Vec<f64>>()).collect();
    let (m, g) = kh::by_place(&places);
    assert_eq!(m.len(), POS);
    for p in 0..POS {
        assert_eq!(m[p], 2.0 * (p + 1) as f64, "place {}", p + 1);
    }
    assert_eq!(kh::bands(&m), [9.0, 41.0, 97.0, 193.0]);
    assert_eq!(g, -152.0);
}

/// 11. `kh::kg_from_bytes` (every `kh score`, `kh place` and `kh readout` loads the tables through it) gives back
/// what `Kg::to_bytes` wrote: the shape and every number bit for bit, and so `nats_off` bit for bit, at `k` = 32 (the
/// factored map at rank 32 and the whole map) and at `k` = 48 (the whole map, over `Kg::from_bytes`'s 32). At `k`
/// up to 32 it equals `Kg::from_bytes`. A wrong magic, a file one number short and a header whose count is not the
/// shape's are refused.
#[test]
fn tables_file_read_back() {
    let shapes = [KShape::new(32, Form::Factored(32)).unwrap(), KShape::new(32, Form::Whole).unwrap(), KShape { k: 48, form: Form::Whole }];
    for (i, &sh) in shapes.iter().enumerate() {
        let t = shaken(sh, 300 + i as u64);
        let b = t.to_bytes();
        let u = kh::kg_from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", sh.tag()));
        assert_eq!(u.shape, sh, "{}: the shape", sh.tag());
        assert_eq!(u.x.len(), t.x.len());
        let diff = t.x.iter().zip(&u.x).filter(|(a, b)| a.to_bits() != b.to_bits()).count();
        assert_eq!(diff, 0, "{}: {diff} numbers differ", sh.tag());
        let win = window(400 + i as u64);
        let off = random_offsets(500 + i as u64);
        assert_eq!(kh::nats_off(&t, &win, &off).to_bits(), kh::nats_off(&u, &win, &off).to_bits(), "{}: the sum", sh.tag());
        if sh.k <= 32 {
            assert_eq!(Kg::from_bytes(&b).unwrap(), u, "{}: Kg::from_bytes", sh.tag());
        }
        let mut bad = b.clone();
        bad[0] = b'X';
        assert!(kh::kg_from_bytes(&bad).is_err(), "{}: a wrong magic read", sh.tag());
        assert!(kh::kg_from_bytes(&b[..b.len() - 8]).is_err(), "{}: a file one number short read", sh.tag());
        let mut bad = b.clone();
        let n = i32::from_le_bytes(bad[16..20].try_into().unwrap()) + 1;
        bad[16..20].copy_from_slice(&n.to_le_bytes());
        assert!(kh::kg_from_bytes(&bad).is_err(), "{}: a header count off by one read", sh.tag());
    }
}

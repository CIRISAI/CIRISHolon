//! R38, KE: the four readings of a counted table (`src/nescape.rs`). Each test has a planted fault in `plants_ke.sh`.
//! The tests on real text read TinyStories-valid and ORIGIN-1's scoring text by digest and are skipped, with a printed
//! line, when they are absent.
//!
//! The bound on a sum of 256 values, `SUM_TOL = 400 * 2^-53 = 4.4e-14`, from the readings' own operations. Every value
//! is formed in f64 through at most nine lengths. (W) and (K) take at each length `(a + g p) / n` with `a` one
//! subtraction from an integer and `g` three products and two sums (at most nine roundings, each of relative size
//! `2^-53`, so the value's relative error grows by at most `9 * 2^-53` a length); (C) and (D) take `esc * num / den`
//! (two roundings) with `esc` a product of at most nine quotients (two roundings each), and the integer sums `n'` are
//! exact in f64. So every value is within `(9 * 9 + 1) * 2^-53` of its exact value relatively, the 256 exact values
//! sum to 1, and the sum in byte order adds at most `255 * 2^-53`: in all under `(82 + 255) * 2^-53 < 400 * 2^-53`.
//! The hand values are checked to 1e-12, far over the same bound on one value.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::{Disc, DiscForm, Escape, Reading};
use holon_reason_train::ntable::{self, Mode, CMAX};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::score_starts;
use std::path::Path;

const SUM_TOL: f64 = 400.0 / 9_007_199_254_740_992.0;
const HAND_TOL: f64 = 1e-12;
const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";

fn texts() -> Option<(Text, Text)> {
    if !Path::new(TRAIN).exists() || !Path::new(SCORE).exists() {
        println!("skipped: {TRAIN} or {SCORE} is absent");
        return None;
    }
    Some((Text::valid(Path::new(TRAIN)), Text::score(Path::new(SCORE))))
}

/// Sums every reading's distribution at `hist`, read at `c`, and checks each value positive and finite.
fn check_dist(e: &Escape, hist: &[u8], c: usize) -> usize {
    let mut d = [0f64; 256];
    for r in Reading::ALL {
        e.dist(r, hist, c, &mut d);
        let mut s = 0.0;
        for x in 0..256 {
            assert!(d[x].is_finite() && d[x] > 0.0, "{r:?} c {c} hist {hist:?}: p({x}) = {}", d[x]);
            s += d[x];
        }
        assert!((s - 1.0).abs() <= SUM_TOL, "{r:?} c {c} hist {hist:?}: the 256 values sum to {s:e} off 1 by {:e}", s - 1.0);
        let x = hist.len() as u8 ^ 0x5a;
        assert_eq!(e.prob(r, hist, x, c).to_bits(), d[x as usize].to_bits(), "prob is the distribution's entry");
    }
    4
}

/// (1) every reading sums to one at many places of real text: every context length 0 to 8, contexts seen and
/// unseen, the first places of a window.
#[test]
fn one_each_reading_sums_to_one_on_real_text() {
    let Some((train, score)) = texts() else { return };
    let tab = ntable::count_mode(&train, Mode::First(300_000), CMAX);
    let e = Escape::new(&tab);
    let mut n = 0;
    // places of the training text past the counted bytes, of the scoring text, and of drawn bytes (unseen contexts)
    let mut r = SplitMix64(38);
    let mut hists: Vec<Vec<u8>> = Vec::new();
    for _ in 0..150 {
        let j = 1_000_000 + r.below(10_000_000) as usize;
        hists.push(train.bytes[j - 12..j].to_vec());
        let s = r.below((score.bytes.len() - 20) as u64) as usize + 12;
        hists.push(score.bytes[s - 12..s].to_vec());
        let mut h: Vec<u8> = (0..12).map(|_| r.below(256) as u8).collect();
        h[11] = b' ';
        hists.push(h);
    }
    let (mut seen, mut unseen) = (0, 0);
    for h in &hists {
        for c in 0..=CMAX {
            n += check_dist(&e, h, c);
        }
        if tab.levels[6].find(ntable::ctx_key(&h[h.len() - 6..])).is_some() {
            seen += 1;
        } else {
            unseen += 1;
        }
    }
    // the first places of windows: histories of 1 to 8 bytes read at c = 3 to 8
    let starts = score_starts(score.bytes.len(), 400);
    for &s in starts.iter().take(40) {
        for t in 0..8 {
            for c in 3..=CMAX {
                n += check_dist(&e, &score.bytes[s as usize..s as usize + t + 1], c);
            }
        }
    }
    assert!(seen > 50 && unseen > 50, "seen {seen}, unseen {unseen} contexts of 6 bytes");
    println!("one: {n} distributions sum to 1 within {SUM_TOL:e}; contexts of 6 bytes seen {seen}, unseen {unseen}");
}

/// (2) (W) through this module equals ntable's own reading bit for bit on ORIGIN-1's 400 windows at c = 5.
#[test]
fn two_w_is_kn_bit_for_bit() {
    let Some((train, score)) = texts() else { return };
    let tab = ntable::count_mode(&train, Mode::First(3_072_000), 5);
    let e = Escape::new(&tab);
    let mut sum = 0.0;
    for &s in &score_starts(score.bytes.len(), 400) {
        let a = e.window_bits(Reading::W, &score.bytes, s as usize, 5);
        let b = ntable::window_bits(&tab, &score.bytes, s as usize, 5);
        assert!(a.iter().zip(&b).all(|(x, y)| x.to_bits() == y.to_bits()), "window at {s}");
        sum += ntable::mean(&a);
    }
    let m = sum / 400.0;
    println!("two: (W) at c = 5 on the first 3,072,000 bytes: {m:.9}, 51,200 predictions equal to ntable's");
    assert_eq!(format!("{m:.4}"), "1.5121");
}

/// "abracadabra" counted at c = 2, contiguous from place 0.
///
/// Counts. Length 0: a 5, b 2, r 2, c 1, d 1 (n 11, u 5). Length 1: after a: b 2, c 1, d 1 (n 4, u 3); after b: r 2;
/// after r: a 2; after c: a 1; after d: a 1. Length 2: ab: r 2; br: a 2; ra: c 1; ac: a 1; ca: d 1; ad: a 1; da: b 1.
/// Continuation counts. Length 0 (different y before x): a 3 (r, c, d), b 1, c 1, d 1, r 1 (sum 7); the plain count of
/// a is 5. Length 1 (from the length-2 entries, the oldest byte dropped): after a: b 1, c 1, d 1; after b: r 1; after
/// r: a 1; after c: a 1; after d: a 1; the plain count of b after a is 2.
///
/// (W) at "ab", x = r: L0 (2 + 5/256) / 16 = 517/4096; L1 "b" (2 + 517/4096) / 3 = 8709/12288; L2 "ab" (2 +
/// 8709/12288) / 3 = 33285/36864 = 11095/12288. At "ab", x = a: 1285/4096, then / 3, / 3: 1285/36864.
/// At "a" (one byte, the first place of a window, read as the table of length 1), x = b: L0 517/4096; L1 "a" (2 + 3 *
/// 517/4096) / 7 = 9743/28672.
///
/// (C) at "ab": L2: r 2/3, escape 1/3, r taken out. L1 "b": its one byte r is taken out, u' = 0, passed. L0 without r:
/// a 5, b 2, c 1, d 1, n' 9, u' 4: a (1/3)(5/13) = 5/39, escape (1/3)(4/13) = 4/39; the 251 bytes left share it, z
/// 4/9789. Without exclusion L0 would give a 5/16 of the escape: here exclusion changes the answer.
/// At "a", x = r: L1 "a": b 2/7, c 1/7, d 1/7, escape 3/7; L0 without b, c, d: a 5, r 2, n' 7, u' 2: r (3/7)(2/9) = 2/21.
///
/// (D) at "ab": L2: r (2*2 - 1)/(2*2) = 3/4, escape 1/(2*2) = 1/4. L0: a (2*5 - 1)/18 * 1/4 = 1/8, escape 4/18 * 1/4
/// = 1/18, z 1/(18 * 251) = 1/4518. At "a", x = r: L1: b 3/8, c 1/8, d 1/8, escape 3/8; L0: r (2*2 - 1)/14 * 3/8 =
/// 9/112.
///
/// (K) discounts (see the test below): raw L2 plain 5/9, raw L1 plain 2/5, continuation L0 and L1 1/2. At "ab":
/// L0 on continuation counts: gamma = 1/2 * 4 + 1/2 * 1 = 5/2; a (3 - 1/2 + 5/2 * 1/256) / 7 = 1285/3584; r (1 - 1/2
/// + 5/512) / 7 = 261/3584. L1 "b" on continuation counts: r 1, gamma 1/2: r 1/2 + 1/2 * 261/3584 = 3845/7168; a
/// 1285/7168. L2 "ab" on its own counts: r 2, n 2, gamma 5/9: r (2 - 5/9 + 5/9 * 3845/7168) / 2 = 112409/129024; a
/// (5/9 * 1285/7168) / 2 = 6425/129024; z (5/9 * (5/512)/7 /2 ...) = 25/129024. At "a" (length 1 on its own counts:
/// b 2, c 1, d 1, n 4, gamma 2/5 * 3 = 6/5): b (2 - 2/5 + 6/5 * 261/3584) / 4 = 15119/35840; r (6/5 * 261/3584) / 4
/// = 783/35840. On plain counts at L0 a would be read from 5, not 3, and the values above move.
/// Every value was also formed in exact rationals by a scratch script outside the repository.
#[test]
fn three_by_hand_on_abracadabra() {
    let tab = ntable::count(&[b"abracadabra"], 0, 2);
    let e = Escape::new(&tab);
    let q = |a: f64, b: f64| a / b;
    let cases: [(&[u8], u8, Reading, f64); 19] = [
        (b"ab", b'r', Reading::W, q(11095.0, 12288.0)),
        (b"ab", b'a', Reading::W, q(1285.0, 36864.0)),
        (b"a", b'b', Reading::W, q(9743.0, 28672.0)),
        (b"ab", b'r', Reading::C, q(2.0, 3.0)),
        (b"ab", b'a', Reading::C, q(5.0, 39.0)),
        (b"ab", b'z', Reading::C, q(4.0, 9789.0)),
        (b"a", b'r', Reading::C, q(2.0, 21.0)),
        (b"a", b'b', Reading::C, q(2.0, 7.0)),
        (b"ab", b'r', Reading::D, q(3.0, 4.0)),
        (b"ab", b'a', Reading::D, q(1.0, 8.0)),
        (b"ab", b'z', Reading::D, q(1.0, 4518.0)),
        (b"a", b'r', Reading::D, q(9.0, 112.0)),
        (b"a", b'b', Reading::D, q(3.0, 8.0)),
        (b"ab", b'r', Reading::K, q(112409.0, 129024.0)),
        (b"ab", b'a', Reading::K, q(6425.0, 129024.0)),
        (b"ab", b'z', Reading::K, q(25.0, 129024.0)),
        (b"a", b'b', Reading::K, q(15119.0, 35840.0)),
        (b"a", b'r', Reading::K, q(783.0, 35840.0)),
        (b"xab", b'r', Reading::K, q(112409.0, 129024.0)),
    ];
    for (h, x, r, want) in cases {
        let got = e.prob(r, h, x, 2);
        assert!((got - want).abs() <= HAND_TOL, "{r:?} p({}) after {:?} = {got}, by hand {want}", x as char, h);
    }
    // the continuation counts themselves
    let c0 = &e.cont[0];
    let i = c0.find(0).unwrap();
    assert_eq!(c0.get(i, b'a'), (3, 7, 5), "continuation of a: three different bytes before it");
    assert_eq!(tab.levels[0].get(0, b'a'), (5, 11, 5), "the plain count of a");
    let c1 = &e.cont[1];
    assert_eq!(c1.get(c1.find(b'a' as u64).unwrap(), b'b'), (1, 3, 3));
    assert_eq!(tab.levels[1].get(tab.levels[1].find(b'a' as u64).unwrap(), b'b'), (2, 4, 3));
    for h in [&b"ab"[..], b"a", b"zz", b"ra", b"q"] {
        for c in 0..=2 {
            check_dist(&e, h, c);
        }
    }
}

/// (4) the discounts from counts of counts, by hand. On "abracadabra": raw L0 counts 5, 2, 2, 1, 1: n1 2, n2 2,
/// n3 0: plain 2/(2 + 4) = 1/3. Raw L1 counts 2, 1, 1, 2, 2, 1, 1: n1 4, n2 3, n3 0: plain 4/10 = 2/5. Raw L2 counts
/// 2, 2, 1, 1, 1, 1, 1: n1 5, n2 2: plain 5/9. Continuation L0 counts 3, 1, 1, 1, 1: n2 0: 1/2. Continuation L1 all 1:
/// n2 0: 1/2. On "abcdeeffggghhhh", L0 counts 1, 1, 1, 1, 2, 2, 3, 4: n1 4, n2 2, n3 1, n4 1: Y = 4/8 = 1/2,
/// D1 = 1 - 2 (1/2) 2/4 = 1/2, D2 = 2 - 3 (1/2) 1/2 = 5/4, D3+ = 3 - 4 (1/2) 1/1 = 1.
#[test]
fn four_discounts_by_hand() {
    let tab = ntable::count(&[b"abracadabra"], 0, 2);
    let e = Escape::new(&tab);
    let want_raw = [(1.0 / 3.0, [2, 2, 0, 0]), (2.0 / 5.0, [4, 3, 0, 0]), (5.0 / 9.0, [5, 2, 0, 0])];
    for (l, (d, n)) in want_raw.iter().enumerate() {
        let got = e.disc_raw[l];
        assert_eq!(got.n, *n, "raw length {l}");
        assert_eq!(got.form, DiscForm::Plain, "raw length {l}");
        assert!(got.d.iter().all(|&v| (v - d).abs() <= HAND_TOL), "raw length {l}: {:?}, by hand {d}", got.d);
    }
    for l in 0..2 {
        assert_eq!(e.disc_cont[l].form, DiscForm::Half, "continuation length {l}");
        assert_eq!(e.disc_cont[l].d, [0.5; 3]);
    }
    assert_eq!(e.disc_cont[0].n, [4, 0, 1, 0]);
    assert_eq!(e.disc_cont[1].n, [7, 0, 0, 0]);
    let t2 = ntable::count(&[b"abcdeeffggghhhh"], 0, 1);
    let d = Disc::of(&t2.levels[0]);
    assert_eq!(d.n, [4, 2, 1, 1]);
    assert_eq!(d.form, DiscForm::Modified);
    for (got, want) in d.d.iter().zip([0.5, 1.25, 1.0]) {
        assert!((got - want).abs() <= HAND_TOL, "{:?}", d.d);
    }
    assert_eq!(Disc::from_counts([0, 3, 1, 1]).form, DiscForm::Half);
    // n1 4, n2 1, n3 4, n4 1: Y = 4/6 = 2/3, D2 = 2 - 3 (2/3) 4/1 = -6, outside (0, 2]: the plain form, 2/3.
    let o = Disc::from_counts([4, 1, 4, 1]);
    assert_eq!(o.form, DiscForm::OutOfRange);
    assert!(o.d.iter().all(|&v| (v - 2.0 / 3.0).abs() <= HAND_TOL), "{:?}", o.d);
}

/// (5) a reading never gives zero or a number that is not finite, for any byte: every byte after every history of a
/// made text with rare bytes, at every length, on a table with contexts seen once.
#[test]
fn five_never_zero_or_not_finite() {
    let mut r = SplitMix64(5);
    let words = ["the ", "cat ", "sat ", "on ", "a ", "mat. ", "Tom ", "ran ", "big ", "dog, ", "and ", "was happy.\n"];
    let mut tr = Vec::new();
    while tr.len() < 20_000 {
        tr.extend_from_slice(words[r.below(words.len() as u64) as usize].as_bytes());
        if r.below(30) == 0 {
            tr.push(r.below(256) as u8);
        }
    }
    let tab = ntable::count(&[&tr], 0, CMAX);
    let e = Escape::new(&tab);
    let mut n = 0;
    for j in (12..tr.len()).step_by(97) {
        for c in 0..=CMAX {
            n += check_dist(&e, &tr[j - 12..j], c);
        }
    }
    for h in [&[0xffu8][..], &[0u8, 0xff, 0x80], b"the cat sa", b"zzzzzzzzz"] {
        for c in 0..=CMAX {
            n += check_dist(&e, h, c);
        }
    }
    println!("five: {n} distributions, every value positive and finite");
}

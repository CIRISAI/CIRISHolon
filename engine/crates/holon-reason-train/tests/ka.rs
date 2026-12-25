//! KA (REASON.md part 6.3, row KA; `src/ka.rs`): arm (f) at the build's width on a counted table.
//!
//! - the width's shapes: every tensor's length formed again from `D` in the test's own integers, and the count;
//! - the cost: the row's printed multiply-adds a byte, and (narrow builds) the code's own count of a forward;
//! - the table's row at the right byte: with the arm's logits at zero each prediction's nats are the table's own
//!   `-ln p_5(win[j] | win[..j])`, prediction by prediction;
//! - the gradient with the table on (the soft-max of the sum less the one-hot) against central differences;
//! - no training window inside the counted bytes, by the draw the cells' command makes;
//! - the scorer behind every bar line (`Scoring::places`), on the table and with none;
//! - the table counts the first 3,072,000 bytes alone;
//! - the far statistic on made data by hand.

mod common;

use common::made_text;
use holon_reason_train::beat::{tensors, Arm, Net, CTX, D, FF, G, HD, NH, V};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::ka::{self, OnTable, Scoring};
use holon_reason_train::ntable::{self, Predict};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{Model, T};

/// The made text's table: 5 bytes of context counted on its first half.
fn made_table() -> (ntable::NTable, Vec<u8>) {
    let text = made_text();
    let t = ntable::count(&[&text[..32_768]], 0, 5);
    (t, text)
}

#[test]
fn ka_width_shapes() {
    assert_eq!(HD * NH, D);
    assert_eq!(3 * G, D);
    assert_eq!(FF, 4 * D);
    let spec = tensors(Arm::Frame);
    let mut want = vec![V * D, CTX * (D / 3)];
    for s in 0..5 {
        if s % 2 == 0 {
            want.extend([D, D, 3 * D * D, D * D]);
        } else {
            want.extend([D, D, 4 * D * D, 4 * D * D]);
        }
    }
    want.extend([D, D, 3]);
    let got: Vec<usize> = spec.iter().map(|s| s.1).collect();
    assert_eq!(got, want);
    let n = Net::new(Arm::Frame, &mut SplitMix64(1));
    // 256 D + 256 D / 3 + 3 (4 D^2 + 2 D) + 2 (8 D^2 + 2 D) + 2 D + 3
    assert_eq!(n.count(), 256 * D + 256 * D / 3 + 3 * (4 * D * D + 2 * D) + 2 * (8 * D * D + 2 * D) + 2 * D + 3);
    println!("width {D}: {} numbers", n.count());
}

/// The row's printed values (REASON.md part 6.3, row KA), formed by the formula.
#[test]
fn ka_cost_formula() {
    for (d, want) in [(24usize, 28_464usize), (36, 54_792), (48, 89_184), (96, 307_392), (192, 1_130_880)] {
        assert_eq!(ka::madds_per_byte(d, 43), want, "D = {d}");
    }
    // the forward's count less the causal sum of the incremental formula is the upper triangle of the scores
    for d in [24usize, 36, 48, 96] {
        let t = 48;
        let causal: usize = (1..=t).map(|p| 3 * ka::madds_per_byte(d, p)).sum();
        assert_eq!(ka::madds_forward(d, t) - causal, 18 * d * (t * t - t * (t + 1) / 2));
    }
}

#[cfg(feature = "narrow")]
#[test]
fn ka_code_count_is_the_formula() {
    use holon_reason_train::beat::madds_take;
    let mut net = Net::new(Arm::Frame, &mut SplitMix64(1));
    for n in [T + 1, 3 * T + 1] {
        let win: Vec<u8> = (0..n).map(|i| b'a' + (i % 26) as u8).collect();
        madds_take();
        net.forward_reads(&win);
        let got = madds_take() as usize;
        let (t, _) = net.positions();
        assert_eq!(got, ka::madds_forward(D, t), "{n} symbols, {t} positions");
    }
}

/// With `wte` at zero the arm's logits are zero and the model is the table: each prediction's nats against the
/// table's own `-ln p` by KN's path (`Predict::prob`). The two sum the same back-off in different orders and the
/// model forms a soft-max of 256 terms in f64: the bound is (256 + 6 levels x 4 operations) roundings of 2^-53,
/// times the largest nats a prediction can hold here (ln 2^32, the table's smallest probability over 2^-32).
#[test]
fn ka_zero_logits_are_the_table() {
    let (tab, text) = made_table();
    let mut net = Net::new(Arm::Frame, &mut SplitMix64(3));
    net.w[0].iter_mut().for_each(|x| *x = 0.0);
    net.sync();
    let bound = (256.0 + 24.0) * 2f64.powi(-53) * 32.0 * std::f64::consts::LN_2;
    let mut worst = 0f64;
    for (start, n) in [(40_000usize, T + 1), (50_000, 3 * T + 1), (60_000, T + 1)] {
        let win = &text[start..start + n];
        net.bias = ka::rows(&tab, win, ka::C);
        let mean = net.forward_reads(win);
        let mut tot = 0.0;
        for j in 1..n {
            let want = -tab.prob(&win[..j], win[j], ka::C).ln();
            let got = net.pred_nats[j - 1];
            worst = worst.max((got - want).abs());
            assert!((got - want).abs() < bound, "window at {start}, prediction {j}: {got} against the table's {want}");
            tot += want;
        }
        assert!((mean - tot / (n - 1) as f64).abs() < bound);
    }
    println!("zero logits: worst |nats - table's| {worst:.2e} under the bound {bound:.2e}");
}

// ---------------------------------------------------------------- the gradient with the table on

fn shake<M: Model>(m: &mut M, r: &mut SplitMix64) {
    for w in m.params().iter_mut() {
        if w.len() <= 192 {
            for x in w.iter_mut() {
                *x += (0.1 * r.normal()) as f32;
            }
        }
    }
    m.sync();
}

/// `tests/gradient.rs`'s directional check: the gradient along `u` against central differences at `h`.
fn directional<M: Model>(m: &mut M, win: &[u8], seed: u64, hs: &[f64]) -> (f64, Vec<f64>) {
    let shapes: Vec<usize> = m.params().iter().map(|w| w.len()).collect();
    let mut g: Vec<Vec<f32>> = shapes.iter().map(|&n| vec![0f32; n]).collect();
    m.loss_grad(win, &mut g);
    let mut r = SplitMix64(seed);
    let u: Vec<Vec<f32>> =
        shapes.iter().map(|&n| { let s = if n > 192 { 0.02 } else { 0.1 }; (0..n).map(|_| (s * r.normal()) as f32).collect() }).collect();
    let gu: f64 = g.iter().zip(u.iter()).map(|(a, b)| a.iter().zip(b).map(|(x, y)| *x as f64 * *y as f64).sum::<f64>()).sum();
    let w0: Vec<Vec<f32>> = m.params().to_vec();
    let mut fds = Vec::new();
    for &h in hs {
        let mut at = |sign: f64| {
            for ((w, base), du) in m.params().iter_mut().zip(w0.iter()).zip(u.iter()) {
                for j in 0..w.len() {
                    w[j] = (base[j] as f64 + sign * h * du[j] as f64) as f32;
                }
            }
            m.sync();
            m.nats(win)
        };
        let lp = at(1.0);
        let lm = at(-1.0);
        fds.push((lp - lm) / (2.0 * h));
    }
    for (w, base) in m.params().iter_mut().zip(w0.iter()) {
        w.copy_from_slice(base);
    }
    m.sync();
    (gu, fds)
}

/// ORIGIN-1's G1 bar, 0.01 relative at `h` = 0.004, as `tests/gradient.rs` reads it, with the table's rows under the
/// logits, on arm (f)'s training window (385) and on a scoring window (129).
#[test]
fn ka_gradient_with_the_table() {
    let (tab, text) = made_table();
    let mut m = OnTable { net: Net::new(Arm::Frame, &mut SplitMix64(71)), table: Some(tab) };
    shake(&mut m, &mut SplitMix64(72));
    const HS: [f64; 4] = [0.016, 0.008, 0.004, 0.002];
    let mut worst = 0f64;
    for (d, n) in [(0u64, 3 * T + 1), (1, 3 * T + 1), (2, T + 1)] {
        let s = 33_000 + 9_000 * d as usize;
        let win = text[s..s + n].to_vec();
        let (gu, fds) = directional(&mut m, &win, 300 + d, &HS);
        let rel: Vec<f64> = fds.iter().map(|fd| (fd - gu).abs() / gu.abs().max(1e-12)).collect();
        println!("KA width {D}, table on, {n} symbols: gradient . u {gu:+.6e}; relative errors {rel:?}");
        worst = worst.max(rel[2]);
    }
    println!("KA width {D}, table on: worst relative error at h = 0.004: {worst:.2e}");
    assert!(worst < 1e-2, "{worst}");
}

// ---------------------------------------------------------------- the draw

/// Every training window of the seed-9 cells, at 1,500 and at 6,000 steps, starts at or after byte 3,072,000 of
/// TinyStories-valid (19,447,282 bytes): no training byte is one the table counted. The draw is the one the cells'
/// command makes (`ka::TrainWindows`, arm (f)'s window of 385 symbols); at 1,500 steps its counts are the five cell
/// logs' own (24,000 drawn, 4,545 refused, least start 3,072,232), and at 6,000 steps the attacker's replay in Node
/// of the same stream (18,196 refused, least start 3,072,200).
#[test]
fn ka_no_training_window_in_the_counted_bytes() {
    let len = 19_447_282usize;
    let n = Net::new(Arm::Frame, &mut SplitMix64(1)).window_len();
    assert_eq!(n, 3 * T + 1);
    for (steps, want_refused, want_least) in [(1_500usize, 4_545usize, 3_072_232usize), (6_000, 18_196, 3_072_200)] {
        let mut tw = ka::TrainWindows::new(9, len, n);
        for _ in 0..steps * 16 {
            let s = tw.next_start();
            assert!(s >= ka::FIRST && s + n <= len, "start {s}");
        }
        println!("{steps} steps: {} drawn, least start {}, {} refused", tw.drawn, tw.least, tw.refused);
        assert_eq!((tw.drawn, tw.refused, tw.least), (steps * 16, want_refused, want_least));
    }
    // draw_after itself, on a small text: every start at or after `from`, and refusals happen
    let mut r = SplitMix64(stream_seed(9, "windows"));
    let mut refused = 0;
    for _ in 0..1_000 {
        let (s, f) = ka::draw_after(20_000, &mut r, 3 * T + 1, 10_000);
        assert!(s >= 10_000);
        refused += f;
    }
    assert!(refused > 0);
}

// ---------------------------------------------------------------- the scorer behind every bar line

/// The made text as a `Text` (its source is a name; nothing is sealed in it).
fn made_score() -> (ntable::NTable, Text, Vec<usize>) {
    let (tab, text) = made_table();
    let starts = vec![33_000usize, 40_001, 47_777, 52_000, 60_000, 65_536 - (T + 1)];
    (tab, Text { bytes: text, source: Source::Named, offset: 0 }, starts)
}

/// `Scoring::places` with the table, the arm's logits at zero (`wte` = 0): each place's bits equal the table's own
/// by KN's path (`ka::table_places`, `ntable::window_bits`), place by place. The bound is the zero-logit test's in
/// nats over ln 2, plus two roundings of a value under 32 bits (the division by ln 2 and `log2` against `ln`):
/// `(256 + 24 + 2) x 2^-53 x 32` bits.
#[test]
fn ka_scoring_on_the_table_is_the_table() {
    let (tab, txt, starts) = made_score();
    let sc = Scoring::from_starts(&txt, starts.clone(), Some(&tab));
    let mut net = Net::new(Arm::Frame, &mut SplitMix64(5));
    net.w[0].iter_mut().for_each(|x| *x = 0.0);
    net.sync();
    let got = sc.places(&mut net);
    let want = ka::table_places(&tab, &txt, &starts);
    let bound = (256.0 + 24.0 + 2.0) * 2f64.powi(-53) * 32.0;
    let mut worst = 0f64;
    for (i, (g, w)) in got.iter().zip(want.iter()).enumerate() {
        for t in 0..T {
            worst = worst.max((g[t] - w[t]).abs());
            assert!((g[t] - w[t]).abs() < bound, "window {i} place {t}: {} against the table's {}", g[t], w[t]);
        }
    }
    assert!(net.bias.is_empty(), "the scorer leaves no rows behind");
    println!("scoring on the table, logits at zero: worst |bits - table's| {worst:.2e} under {bound:.2e}");
}

/// `Scoring::places` with no table: each window's mean bits times ln 2 equals the trainer's own nats of the window
/// (`Model::nats`, the read path's f32 soft-max). Both read the same f32 `d = l_y - mx` and the same f32 sum `s` in
/// [1, 256]; the places take `ln(exp(d) / s)` (`expf` within 1 ulp, 2^-23, and the division, 2^-24), the nats
/// `d - ln s` (`logf` within 1 ulp of `ln s` <= ln 256, and the subtraction, 2^-24 of the prediction's nats).
/// A window's bound, with `e` its mean nats: `(2^-23 + 2^-24 + 2^-23 ln 256) + 2^-24 e`, plus the f64 sums of
/// 128 terms (`2 x 128 x 2^-53 x 128 e`) and the conversion by ln 2 (`2^-52 e`).
#[test]
fn ka_scoring_with_no_table_is_the_trainers_nats() {
    let (_, txt, starts) = made_score();
    let sc = Scoring::from_starts(&txt, starts, None);
    let mut net = Net::new(Arm::Frame, &mut SplitMix64(6));
    shake(&mut net, &mut SplitMix64(8));
    let got = ka::window_means(&sc.places(&mut net));
    let mut worst = 0f64;
    for (i, w) in sc.wins.iter().enumerate() {
        let e = net.nats(w);
        let bound = 2f64.powi(-23) * (1.5 + 256f64.ln()) + 2f64.powi(-24) * e
            + 2.0 * 128.0 * 2f64.powi(-53) * 128.0 * e + 2f64.powi(-52) * e;
        let d = (got[i] * std::f64::consts::LN_2 - e).abs();
        worst = worst.max(d / bound);
        assert!(d < bound, "window {i}: places {} bits, the trainer's {} nats ({d:.3e} over {bound:.3e})", got[i], e);
    }
    println!("scoring with no table: worst difference {worst:.3} of the bound");
}

// ---------------------------------------------------------------- the counted bytes

/// `ka::table` counts the first 3,072,000 bytes and no more: on a text of 3,272,000 bytes whose last 200,000 hold
/// bytes the first part never holds, it equals `ntable::count` of the first 3,072,000 bytes level for level and
/// field for field, and its count at length 0 is 3,072,000.
#[test]
fn ka_table_counts_the_first_bytes_alone() {
    let mut r = SplitMix64(stream_seed(7, "ka table"));
    let mut bytes: Vec<u8> = (0..ka::FIRST).map(|_| b'a' + r.below(4) as u8).collect();
    bytes.extend((0..200_000).map(|_| b'w' + r.below(4) as u8));
    let txt = Text { bytes, source: Source::Named, offset: 0 };
    let got = ka::table(&txt);
    let want = ntable::count(&[&txt.bytes[..ka::FIRST]], 0, ka::C);
    assert_eq!(got.levels.len(), ka::C + 1);
    assert_eq!(got.levels[0].total, vec![ka::FIRST as u64]);
    for (l, (g, w)) in got.levels.iter().zip(want.levels.iter()).enumerate() {
        assert!(
            g.ctx == w.ctx && g.start == w.start && g.total == w.total && g.byte == w.byte && g.count == w.count,
            "level {l} differs from the count of the first {} bytes",
            ka::FIRST
        );
    }
    println!("ka::table: {} entries at lengths 0 to 5, count at length 0 {}", got.entries(ka::C), got.levels[0].total[0]);
}

/// The far statistic by hand: places 9 to 32 at 2, places 65 to 128 at 1, place 8 and place 64 at 9 (so a band cut
/// one place off reads a different value), the rest at 5: `G` = 1, `m(1..8)` = (7 x 5 + 9) / 8.
#[test]
fn ka_far_statistic_by_hand() {
    let mut w = [5f64; T];
    for t in 9..=32 {
        w[t - 1] = 2.0;
    }
    for t in 65..=128 {
        w[t - 1] = 1.0;
    }
    w[7] = 9.0;
    w[63] = 9.0;
    assert_eq!(ka::band(&w, 1, 8), 44.0 / 8.0);
    assert_eq!(ka::far_g(&[w]), vec![1.0]);
    // a second predictor 0.5 lower at every far place: its G is 1.5; the paired difference of G over three windows
    let mut v = w;
    for t in 65..=128 {
        v[t - 1] -= 0.5;
    }
    let ga = ka::far_g(&[v, v, v]);
    let gb = ka::far_g(&[w, w, w]);
    let (m, se, _) = ntable::paired(&ga, &gb);
    assert_eq!(m, 0.5);
    assert_eq!(se, 0.0);
    assert_eq!(ka::window_means(&[w])[0], w.iter().sum::<f64>() / 128.0);
    assert_eq!(ka::verdict(0.5, 3.5), "MET");
    assert_eq!(ka::verdict(0.5, 3.0), "MISSED");
    assert_eq!(ka::verdict(-0.5, 9.0), "MISSED");
}

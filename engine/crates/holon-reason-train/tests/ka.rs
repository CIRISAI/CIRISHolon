//! KA (REASON.md part 6.3, row KA; `src/ka.rs`): arm (f) at the build's width on a counted table.
//!
//! - the width's shapes: every tensor's length formed again from `D` in the test's own integers, and the count;
//! - the cost: the row's printed multiply-adds a byte, and (narrow builds) the code's own count of a forward;
//! - the table's row at the right byte: with the arm's logits at zero each prediction's nats are the table's own
//!   `-ln p_5(win[j] | win[..j])`, prediction by prediction;
//! - the gradient with the table on (the soft-max of the sum less the one-hot) against central differences;
//! - no training window inside the counted bytes;
//! - the far statistic on made data by hand.

mod common;

use common::made_text;
use holon_reason_train::beat::{tensors, Arm, Net, CTX, D, FF, G, HD, NH, V};
use holon_reason_train::ka::{self, OnTable};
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
/// TinyStories-valid (19,447,282 bytes): no training byte is one the table counted. And refusals happen: the rule
/// is not idle.
#[test]
fn ka_no_training_window_in_the_counted_bytes() {
    let len = 19_447_282usize;
    let n = 3 * T + 1;
    for steps in [1_500usize, 6_000] {
        let mut wr = SplitMix64(stream_seed(9, "windows"));
        let (mut least, mut refused) = (usize::MAX, 0);
        for _ in 0..steps * 16 {
            let (s, f) = ka::draw_after(len, &mut wr, n, ka::FIRST);
            assert!(s >= ka::FIRST && s + n <= len, "start {s}");
            least = least.min(s);
            refused += f;
        }
        println!("{steps} steps: least start {least}, {refused} refused");
        assert!(refused > 0);
    }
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

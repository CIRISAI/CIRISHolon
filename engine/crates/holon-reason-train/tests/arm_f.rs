//! Arm (f), a read at each frame's close (REASON.md part 6.2), on the read path of `src/beat.rs`:
//!
//! - the table `[14]` is arm (a): the same loss and gradient, bit for bit, on the same window and weights;
//! - no prediction reads its own symbol or a later one: a symbol changed leaves every probability of every
//!   prediction of it and of the symbols before it unchanged, bit for bit, and moves the predictions after it;
//! - the count of numbers and the start are (a)'s; the scoring window of 129 bytes gives 128 predictions, of bytes
//!   1 to 128, (a)'s targets; the training window of 385 bytes starts where (a)'s draw starts; `--align`.
//!
//! Its gradient check is `tests/gradient.rs`'s `armf_gradient` and its pin is in `tests/pins.rs`.

mod common;

use common::made_text;
use holon_reason_train::beat::{tensors, Arm, Net};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::run::Plan;
use holon_reason_train::train::{draw_full, draw_window, window_start, Model, T};

fn window(seed: u64, n: usize) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..n).map(|_| b" abcdefghijklmnopqrstuvwxyz.,"[r.below(29) as usize]).collect()
}

/// Moves the vectors (layer norms, scales) off their start, as `tests/gradient.rs` does.
fn shake(m: &mut Net, seed: u64) {
    let mut r = SplitMix64(seed);
    for w in m.params().iter_mut() {
        if w.len() <= 192 {
            for x in w.iter_mut() {
                *x += (0.1 * r.normal()) as f32;
            }
        }
    }
    m.sync();
}

fn bits(v: &[f32]) -> Vec<u32> {
    v.iter().map(|x| x.to_bits()).collect()
}

fn grads(m: &mut Net, win: &[u8]) -> (f64, Vec<Vec<f32>>) {
    let mut g: Vec<Vec<f32>> = m.w.iter().map(|w| vec![0f32; w.len()]).collect();
    let l = m.loss_grad(win, &mut g);
    (l, g)
}

/// The table `[14]` on (a)'s weights is (a): one read a beat, a start on one symbol. The read path and (a)'s own
/// pass make the same operations in the same order on the same numbers, so the bound is zero: every bit of the
/// loss, of every gradient and of every probability.
#[test]
fn armf_table_14_is_arm_a() {
    for (seed, shook) in [(61u64, false), (62, true)] {
        let mut a = Net::new(Arm::Beat, &mut SplitMix64(seed));
        let mut r = Net::with_reads(Arm::Beat, &mut SplitMix64(seed), vec![14]);
        assert!(!a.on_read_path() && r.on_read_path());
        if shook {
            shake(&mut a, seed + 100);
            shake(&mut r, seed + 100);
        }
        let win = window(seed + 200, T + 1);
        let (la, ga) = grads(&mut a, &win);
        let (lr, gr) = grads(&mut r, &win);
        assert_eq!(la.to_bits(), lr.to_bits(), "loss: (a) {la}, the table [14] {lr}");
        for (i, (x, y)) in ga.iter().zip(gr.iter()).enumerate() {
            assert_eq!(bits(x), bits(y), "seed {seed}: the gradient of tensor {i} differs");
        }
        let pa = a.probs();
        for j in 1..=T {
            assert_eq!(bits(&pa[(j - 1) * 256..j * 256]), bits(r.pred_probs(j)), "probabilities of byte {j}");
        }
        assert_eq!(r.positions(), (T, T));
        println!("seed {seed}: the table [14] equals (a) bit for bit: loss {la:.9} nats, {} tensors", ga.len());
    }
}

/// Every probability of every prediction, keyed by the symbol it predicts.
fn all_probs(m: &Net) -> Vec<(usize, Vec<u32>)> {
    m.pred_targets().into_iter().map(|j| (j, bits(m.pred_probs(j)))).collect()
}

/// Changing `u[j]` leaves every prediction of `u[t]`, `t <= j`, unchanged bit for bit, and changes the predictions
/// of `u[j + 1]`, `u[j + 2]`, `u[j + 3]` and of a symbol 60 places on, on the training window (385) and on the
/// scoring window (129), at every place in a position (`j mod 3` = 0, 1, 2), at the window's start and its end.
#[test]
fn armf_no_prediction_reads_its_own_or_a_later_symbol() {
    let mut m = Net::new(Arm::Frame, &mut SplitMix64(71));
    shake(&mut m, 72);
    let mut checked = (0usize, 0usize);
    for (n, js) in [(3 * T + 1, vec![0usize, 1, 2, 3, 4, 5, 97, 98, 99, 200, 322, 380, 383, 384]), (T + 1, vec![0, 1, 2, 64, 65, 66, 125, 127, 128])] {
        let base = window(73, n);
        m.forward(&base);
        let p0 = all_probs(&m);
        assert_eq!(p0.len(), n - 1);
        for &j in &js {
            let mut w = base.clone();
            w[j] = if w[j] == b'q' { b'z' } else { b'q' };
            m.forward(&w);
            let p1 = all_probs(&m);
            for ((t0, a), (t1, b)) in p0.iter().zip(p1.iter()) {
                assert_eq!(t0, t1);
                if *t0 <= j {
                    assert_eq!(a, b, "window {n}: u[{j}] changed and the prediction of u[{t0}] moved");
                    checked.0 += 1;
                }
            }
            let mut later: Vec<usize> = (j + 1..=j + 3).collect();
            later.push(j + 60);
            for t in later.into_iter().filter(|&t| t < n) {
                assert_ne!(p0[t - 1].1, p1[t - 1].1, "window {n}: u[{j}] changed and the prediction of u[{t}] did not");
                checked.1 += 1;
            }
        }
    }
    println!("{} predictions unchanged bit for bit, {} predictions after the change moved", checked.0, checked.1);
}

/// The count, the start, the scoring window's targets, the training window's start and `--align`.
#[test]
fn armf_count_targets_windows_align() {
    // (a)'s count and tensors, and for one seed (a)'s start, tensor for tensor
    assert_eq!(tensors(Arm::Frame), tensors(Arm::Beat));
    let f = Net::new(Arm::Frame, &mut SplitMix64(stream_seed(7, "init")));
    let a = Net::new(Arm::Beat, &mut SplitMix64(stream_seed(7, "init")));
    assert_eq!(f.count(), 1_100_035);
    for (x, y) in f.w.iter().zip(a.w.iter()) {
        assert_eq!(bits(x), bits(y));
    }
    assert_eq!(f.shape.reads, vec![4, 9, 14]);
    assert_eq!(f.window_len(), 385);
    // the scoring window: 43 positions (48 built), 128 predictions, of bytes 1 to 128, which are (a)'s targets
    let mut f = f;
    let mut a = a;
    let win = window(81, T + 1);
    let lf = f.forward(&win);
    a.forward(&win);
    assert_eq!(f.positions(), (48, 43));
    let tf = f.pred_targets();
    let ta: Vec<usize> = (0..T).map(|p| p + 1).collect(); // (a)'s row p predicts win[p + 1]
    assert_eq!(tf, ta);
    // the loss is the mean over those 128 of -ln p(byte), formed again here in f64 from the probabilities. A term of
    // the forward pass is f32 `l[y] - mx - ln s` and a probability is f32 `exp(l[y] - mx) / s`: four f32 roundings
    // (the subtraction, `ln s`, `exp`, the division), each under 2^-24 of a value under 8 here (logits of a started
    // net, `ln s` under `ln 256`), so a term and its mean differ by under 4 x 8 x 2^-24 = 2^-19 nats
    let again: f64 = tf.iter().map(|&j| -(f.pred_probs(j)[win[j] as usize] as f64).ln()).sum::<f64>() / tf.len() as f64;
    assert!((again - lf).abs() < 1.0 / (1u64 << 19) as f64, "loss {lf}, again {again}");
    // the training window: 385 bytes from the start of (a)'s window of the same draw of the same stream
    let text = Text { bytes: made_text(), source: Source::Named, offset: 0 };
    let (mut r1, mut r2) = (SplitMix64(stream_seed(7, "windows")), SplitMix64(stream_seed(7, "windows")));
    for _ in 0..2000 {
        let wa = draw_full(&text, &mut r1);
        let (wf, moved) = draw_window(&text, &mut r2, 385, 1);
        assert!(!moved);
        assert_eq!(wf.len(), 385);
        assert_eq!(&wf[..129], &wa[..]);
        let (w129, _) = draw_window(&text, &mut r2.clone(), 129, 1);
        assert_eq!(w129.len(), 129);
    }
    assert_eq!(r1.0, r2.0, "the two streams end in one state");
    // --align: starts a multiple of N, from the same draw taken down; at the text's end moved back to the last
    // multiple of N with n symbols after it
    let (mut r1, mut r2) = (SplitMix64(5), SplitMix64(5));
    for _ in 0..2000 {
        let (a1, _) = window_start(65_536, &mut r1, 385, 1);
        let (a3, m3) = window_start(65_536, &mut r2, 385, 3);
        assert!(!m3 && a3 % 3 == 0 && a3 <= a1 && a1 - a3 < 3);
    }
    // a text of 600: starts drawn in [0, 84); 520 symbols fit only from 80 down, so later draws move back to 78
    let mut r = SplitMix64(9);
    let (mut moved, mut kept) = (0, 0);
    for _ in 0..4000 {
        let (s, mv) = window_start(600, &mut r, 520, 3);
        assert_eq!(s % 3, 0);
        assert!(s + 520 <= 600);
        if mv {
            assert_eq!(s, 78);
            moved += 1;
        } else {
            kept += 1;
        }
    }
    assert!(moved > 0 && kept > 0);
    // the flags
    let args = |s: &str| s.split_whitespace().map(String::from).collect::<Vec<_>>();
    let p = Plan::parse(&args("--arm f --seed 9 --valid x --align 3")).unwrap();
    assert_eq!((p.arm, p.align), (Arm::Frame, 3));
    assert_eq!(Plan::parse(&args("--arm a --seed 9 --valid x")).unwrap().align, 1);
    assert!(Plan::parse(&args("--arm f --seed 9 --valid x --align 0")).is_err());
    assert!(Plan::parse(&args("--arm f --seed 9 --valid x --align")).is_err());
    println!("count 1,100,035; 129 bytes: 43 positions, 128 predictions of bytes 1 to 128; 2,000 windows of 385 start at (a)'s; align 3 moved {moved} of 4,000 on a text of 600");
}

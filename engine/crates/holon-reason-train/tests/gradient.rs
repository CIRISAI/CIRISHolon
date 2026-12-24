//! The gradients: each model's whole gradient against central differences of its loss along random directions
//! (`ORIGIN1_RESULTS.md`: single weights fail in f32 because rounding of the loss swamps a small gradient's quotient;
//! along a direction every weight moves at once), and the beat's engine in v6's shape against RATCHET's engine.
//!
//! The point is not the start: every layer norm's weight and bias, the scales and the angles are moved off their
//! starting values, so that their gradients are not those of a symmetric point. A direction `u` has each number
//! drawn normal and multiplied by the tensor's own spread (0.02 for the tables, 0.1 for the rest), so `h u` moves
//! every weight by `h` of its spread. The bar is ORIGIN-1's G1, 0.01 relative, read at `h = 0.004`: the error falls
//! fourfold as `h` halves from 0.016 (truncation, printed beside it) while the loss's f32 rounding, about 1e-6 nats,
//! stays under 1e-3 of the difference at that step.

use holon_reason_train::beat::{tensors, Arm, Net};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::{Model, Plain, RECIPE, T};

/// A window of 129 bytes of letters and spaces, from its own stream.
fn window(seed: u64) -> Vec<u8> {
    window_n(seed, T + 1)
}

/// A window of `n` bytes of letters and spaces, from its own stream (arm (f) trains on 385).
fn window_n(seed: u64, n: usize) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..n).map(|_| b" abcdefghijklmnopqrstuvwxyz.,"[r.below(29) as usize]).collect()
}

fn mean_nats<M: Model>(m: &mut M, win: &[u8]) -> f64 {
    m.nats(win)
}

/// Moves the vectors (layer norms, scales, angles) off their start.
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

/// (the gradient along `u`, the central difference at each `h`)
fn directional<M: Model>(m: &mut M, win: &[u8], seed: u64, hs: &[f64], only: Option<&[usize]>) -> (f64, Vec<f64>) {
    let shapes: Vec<usize> = m.params().iter().map(|w| w.len()).collect();
    let mut g: Vec<Vec<f32>> = shapes.iter().map(|&n| vec![0f32; n]).collect();
    m.loss_grad(win, &mut g);
    let mut r = SplitMix64(seed);
    let u: Vec<Vec<f32>> = shapes
        .iter()
        .enumerate()
        .map(|(i, &n)| {
            let s = if n > 192 { 0.02 } else { 0.1 };
            let on = only.is_none_or(|o| o.contains(&i));
            (0..n).map(|_| if on { (s * r.normal()) as f32 } else { 0.0 }).collect()
        })
        .collect();
    let gu: f64 = g.iter().zip(u.iter()).map(|(a, b)| a.iter().zip(b).map(|(x, y)| *x as f64 * *y as f64).sum::<f64>()).sum();
    let w0: Vec<Vec<f32>> = m.params().to_vec();
    let mut fds = Vec::new();
    for &h in hs {
        let at = |sign: f64, m: &mut M| {
            for ((w, base), du) in m.params().iter_mut().zip(w0.iter()).zip(u.iter()) {
                for j in 0..w.len() {
                    w[j] = (base[j] as f64 + sign * h * du[j] as f64) as f32;
                }
            }
            m.sync();
            mean_nats(m, win)
        };
        let lp = at(1.0, m);
        let lm = at(-1.0, m);
        fds.push((lp - lm) / (2.0 * h));
    }
    for (w, base) in m.params().iter_mut().zip(w0.iter()) {
        w.copy_from_slice(base);
    }
    m.sync();
    (gu, fds)
}

const HS: [f64; 4] = [0.016, 0.008, 0.004, 0.002];

fn check<M: Model>(name: &str, m: &mut M, only: Option<&[usize]>) {
    check_n(name, m, only, T + 1)
}

fn check_n<M: Model>(name: &str, m: &mut M, only: Option<&[usize]>, n: usize) {
    let mut worst = 0.0f64;
    for d in 0..3u64 {
        let win = window_n(100 + d, n);
        let (gu, fds) = directional(m, &win, 200 + d, &HS, only);
        let rel: Vec<f64> = fds.iter().map(|fd| (fd - gu).abs() / gu.abs().max(1e-12)).collect();
        println!(
            "{name} direction {d}: gradient . u = {gu:+.6e}; central differences {}; relative error {}",
            fds.iter().map(|x| format!("{x:+.6e}")).collect::<Vec<_>>().join(" "),
            rel.iter().zip(HS.iter()).map(|(e, h)| format!("{e:.2e} (h {h})")).collect::<Vec<_>>().join(", ")
        );
        worst = worst.max(rel[2]);
    }
    println!("{name}: worst relative error at h = 0.004 over three directions: {worst:.2e}");
    assert!(worst < 1e-2, "{name}: {worst}");
}

#[test]
fn f1_engine_gradient() {
    let mut m = Plain::new();
    m.init(&mut SplitMix64(11), RECIPE.std);
    shake(&mut m, &mut SplitMix64(12));
    check("F1 engine", &mut m, None);
}

#[test]
fn arm_gradients() {
    for arm in [Arm::Beat, Arm::Plain, Arm::Paper, Arm::BeatRamp, Arm::Shared] {
        let mut m = Net::new(arm, &mut SplitMix64(21));
        shake(&mut m, &mut SplitMix64(22));
        check(&format!("arm {}", arm.tag()), &mut m, None);
    }
}

/// The turn's scales, the angles and the common position table alone: the direction moves only them, so their
/// gradients are read apart from the tables'.
#[test]
#[cfg_attr(feature = "narrow", ignore = "KA's width switch: at a narrow width arm (c)'s third direction has gradient . u of 2.8e-4 and the loss's f32 rounding swamps the quotient (the error grows as h falls); arm (f) is read by armf_gradient and tests/ka.rs")]
fn turn_scale_angle_and_common_position() {
    for arm in [Arm::Beat, Arm::Paper, Arm::BeatRamp, Arm::Shared] {
        let mut m = Net::new(arm, &mut SplitMix64(41));
        shake(&mut m, &mut SplitMix64(42));
        let mut only = vec![];
        if let Some(i) = m.lay.scales {
            only.push(i);
        }
        if let Some(i) = m.lay.theta {
            only.push(i);
        }
        if arm != Arm::Paper {
            only.push(1);
        }
        check(&format!("arm {} scales, angles, common positions", arm.tag()), &mut m, Some(&only));
    }
}

/// The beat's engine in v6's shape, on RATCHET's engine's weights, gives its loss and its gradient. The two sum in
/// different orders in f32; the bound is 2^-12 relative, a few f32 roundings (2^-24 each) times the 4,096-fold depth
/// of the longest sum chain (12 writes, sums of up to 768 terms) taken whole, never reached by an order of sums.
#[test]
#[cfg_attr(feature = "narrow", ignore = "KA's width switch: RATCHET's engine is width 192")]
fn v6_shape_equals_ratchet_engine() {
    let mut e = Plain::new();
    e.init(&mut SplitMix64(31), RECIPE.std);
    shake(&mut e, &mut SplitMix64(32));
    let mut n = Net::new(Arm::V6, &mut SplitMix64(0));
    let names = tensors(Arm::V6);
    assert_eq!(n.w.len(), e.params().len());
    for (i, w) in e.params().iter().enumerate() {
        assert_eq!(n.w[i].len(), w.len(), "{}", names[i].0);
        n.w[i].copy_from_slice(w);
    }
    n.sync();
    let win = window(33);
    let mk = |m: &mut dyn FnMut(&[u8], &mut [Vec<f32>]) -> f64, lens: &[usize]| {
        let mut g: Vec<Vec<f32>> = lens.iter().map(|&l| vec![0f32; l]).collect();
        let l = m(&win, &mut g);
        (l, g)
    };
    let lens: Vec<usize> = n.w.iter().map(|w| w.len()).collect();
    let (le, ge) = mk(&mut |w, g| e.loss_grad(w, g), &lens);
    let (ln, gn) = mk(&mut |w, g| n.loss_grad(w, g), &lens);
    let dl = (le - ln).abs() / le.abs();
    println!("loss: RATCHET's engine {le:.9}, the beat's engine {ln:.9}, relative difference {dl:.2e}");
    assert!(dl < 1.0 / 4096.0);
    let mut worst = (0.0f64, String::new());
    for i in 0..lens.len() {
        let scale = ge[i].iter().fold(0f32, |a, x| a.max(x.abs())) as f64;
        let diff = ge[i].iter().zip(gn[i].iter()).fold(0f32, |a, (x, y)| a.max((x - y).abs())) as f64;
        let rel = diff / scale.max(1e-30);
        if rel > worst.0 {
            worst = (rel, names[i].0.clone());
        }
    }
    println!("gradient: largest difference over a tensor's largest entry {:.2e} ({})", worst.0, worst.1);
    assert!(worst.0 < 1.0 / 4096.0);
}

/// Arm (f), a read at each frame's close, on its training window of 385 symbols (128 positions, 384 predictions),
/// and on a scoring window of 129 (43 positions, 128 predictions), with the bound and the steps above: the whole
/// gradient, then `wte` alone (the start's turned rows, the rows added after reads 0 and 1 and the read-out used
/// three times a position all reach it), then the scales and the common position table alone.
#[test]
fn armf_gradient() {
    let mut m = Net::new(Arm::Frame, &mut SplitMix64(51));
    shake(&mut m, &mut SplitMix64(52));
    check_n("arm f, 385 symbols", &mut m, None, 3 * T + 1);
    check_n("arm f, 385 symbols, wte alone", &mut m, Some(&[0]), 3 * T + 1);
    let only = [m.lay.scales.unwrap(), 1];
    check_n("arm f, 385 symbols, scales and common positions", &mut m, Some(&only), 3 * T + 1);
    check_n("arm f, 129 symbols", &mut m, None, T + 1);
}

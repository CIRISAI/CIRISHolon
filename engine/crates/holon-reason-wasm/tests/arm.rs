//! The arm's forward as this crate serves it: the probabilities sum to one, and a wrong arm tag is refused.
//! The agreement of the WebAssembly build with the native build is the host's check (`engine/kernel/reason/arm_time.mjs
//! --check`). Planted faults: `engine/kernel/reason/arm_time_plants.sh`.

use holon_reason_train::beat::{tensors, Arm, V};
use holon_reason_train::train::T;
use holon_reason_wasm::{Loaded, Refusal};

/// An HRT1 buffer of `w`, as `train.rs` `save` writes it.
fn hrt1(w: &[Vec<f32>]) -> Vec<u8> {
    let mut b = b"HRT1".to_vec();
    b.extend((w.len() as u32).to_le_bytes());
    for t in w {
        b.extend((t.len() as u32).to_le_bytes());
        for x in t {
            b.extend(x.to_le_bytes());
        }
    }
    b
}

fn window(seed: u64) -> Vec<u8> {
    let mut r = holon_reason_train::rng::SplitMix64(seed);
    (0..T + 1).map(|_| (b'a' as u64 + r.below(26)) as u8).collect()
}

/// Each row of probabilities sums to one within `256 u`, `u = 2^-24`: the row is `fl(e_v / s)`, `s` the f32 sum of
/// the same 256 values `e_v` taken in order (relative error at most `255 u`), and each division adds `u`; the row is
/// summed here in f64, exactly enough.
#[test]
fn probabilities_sum_to_one() {
    let bound = 256.0 / (1u64 << 24) as f64;
    for arm in [Arm::Beat, Arm::Plain] {
        let mut l = Loaded::drawn(arm, 9);
        // a trained arm's distribution is sharper than a drawn one's: scale the read-out table to sharpen it
        l.net.w[0].iter_mut().for_each(|x| *x *= 40.0);
        l.net.sync();
        for s in 0..2 {
            l.forward(&window(s));
            let p = l.probs();
            assert_eq!(p.len(), T * V);
            let mut worst = 0f64;
            for row in p.chunks(V) {
                assert!(row.iter().all(|x| x.is_finite() && *x >= 0.0));
                worst = worst.max((row.iter().map(|&x| x as f64).sum::<f64>() - 1.0).abs());
            }
            assert!(worst <= bound, "arm {arm:?}: a row's sum is off one by {worst:e}, over {bound:e}");
        }
    }
}

/// A wrong tag is refused: a tag that names no arm, and arm (a)'s file loaded as arm (b). The right tag loads.
#[test]
fn wrong_arm_tag_refused() {
    let a = Loaded::drawn(Arm::Beat, 1);
    let buf = hrt1(&a.net.w);
    assert_eq!(Loaded::load("z", &buf).err(), Some(Refusal::Tag));
    assert_eq!(Loaded::load("", &buf).err(), Some(Refusal::Tag));
    assert_eq!(Loaded::load("b", &buf).err(), Some(Refusal::Count));
    assert_eq!(Loaded::load("d", &buf).err(), Some(Refusal::Count));
    let l = Loaded::load("a", &buf).expect("arm (a)'s own tag loads");
    assert_eq!(l.net.w, a.net.w);
    assert_eq!(l.count(), tensors(Arm::Beat).iter().map(|t| t.1).sum::<usize>());
    // a truncated buffer and a bad magic
    assert_eq!(Loaded::load("a", &buf[..buf.len() - 1]).err(), Some(Refusal::Size));
    let mut bad = buf.clone();
    bad[0] = b'X';
    assert_eq!(Loaded::load("a", &bad).err(), Some(Refusal::Magic));
}

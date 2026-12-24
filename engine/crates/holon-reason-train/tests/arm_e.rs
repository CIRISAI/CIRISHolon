//! Arm (e), the sharing without the turn (REASON.md part 6.2): (a)'s numbers and (a)'s start, tensor for tensor, and
//! at each frame's close every group multiplied by its own scale in place, where (a) turns the groups.

use holon_reason_train::beat::{tensors, Arm, Net, D, G};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{Model, T};

#[test]
#[cfg_attr(feature = "narrow", ignore = "KA's width switch: the count 1,100,035 is the default width's")]
fn same_start_as_a() {
    let ta = tensors(Arm::Beat);
    let te = tensors(Arm::Shared);
    assert_eq!(ta, te, "(e)'s tensors are (a)'s: names, lengths, decay and spreads");
    for seed in [1u64, 7] {
        let a = Net::new(Arm::Beat, &mut SplitMix64(stream_seed(seed, "init")));
        let e = Net::new(Arm::Shared, &mut SplitMix64(stream_seed(seed, "init")));
        assert_eq!(a.w.len(), e.w.len());
        for (i, (x, y)) in a.w.iter().zip(e.w.iter()).enumerate() {
            assert!(x.iter().map(|v| v.to_bits()).eq(y.iter().map(|v| v.to_bits())), "seed {seed}: tensor {} differs", ta[i].0);
        }
    }
    let e = Net::new(Arm::Shared, &mut SplitMix64(1));
    assert_eq!(e.count(), 1_100_035);
    assert_eq!(e.names(), Net::new(Arm::Beat, &mut SplitMix64(1)).names());
}

/// The close after writes 4, 9 and 14, read bit for bit on one forward pass with three different scales: (e) keeps
/// each group in place times its own scale; (a) moves group g to g + 1 times the scale of the place it lands in. On
/// one set of weights the two arms' streams agree up to write 4's close.
#[test]
fn the_close_in_place_and_turned() {
    let mut r = SplitMix64(5);
    let win: Vec<u8> = (0..T + 1).map(|_| b" abcdefghijklmnopqrstuvwxyz"[r.below(27) as usize]).collect();
    let mut a = Net::new(Arm::Beat, &mut SplitMix64(9));
    let mut e = Net::new(Arm::Shared, &mut SplitMix64(9));
    for m in [&mut a, &mut e] {
        let si = m.lay.scales.unwrap();
        m.w[si] = vec![0.75, 1.25, 1.5];
        m.sync();
        m.forward(&win);
    }
    for k in 0..=4 {
        assert_eq!(a.stream(k), e.stream(k), "stream before write {k}");
    }
    let s = [0.75f32, 1.25, 1.5];
    for k in [4usize, 9, 14] {
        let (ma, xa, me, xe) = (a.mid(k), a.stream(k + 1), e.mid(k), e.stream(k + 1));
        for p in 0..T {
            for g in 0..3 {
                let g2 = (g + 1) % 3;
                for i in 0..G {
                    assert_eq!(xe[p * D + g * G + i].to_bits(), (s[g] * me[p * D + g * G + i]).to_bits(), "(e) write {k}");
                    assert_eq!(xa[p * D + g2 * G + i].to_bits(), (s[g2] * ma[p * D + g * G + i]).to_bits(), "(a) write {k}");
                }
            }
        }
    }
    // every other write of (e) closes with the identity
    for k in (0..15).filter(|k| k % 5 != 4) {
        assert_eq!(e.mid(k), e.stream(k + 1), "(e) write {k}");
    }
    assert!(e.shape.turn_after.iter().all(|t| !t));
    assert_ne!(a.stream(5), e.stream(5));
}

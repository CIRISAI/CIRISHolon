//! The pins of the trainer: two steps of every arm on a made text, so that a change that moves a bit of an arm is red.
//!
//! For each arm (a, b, c, d, e, f and the v6 shape) the net is built as `examples/f2.rs` builds it from seed 7 (start stream (7, "init")), trained two
//! steps of the unchanged `RECIPE` (batch 16) on a made text (65,536 bytes of a SplitMix64 stream, each byte
//! `0x20 + below(95)`, printable ASCII), its windows drawn by `draw_window` (`draw_full`'s windows for every arm but (f), whose windows of 385 bytes start
//! where `draw_full`'s do) from the stream (7, "windows"), and the
//! weights are written by `train::save` and their sha256 taken.
//!
//! The bits depend on the system's libm (f32 `exp`, `ln`, `tanh`, `sin_cos`; f64 `ln`, `cos`, `powf`), so the pins are
//! keyed by a platform fingerprint: the sha256 of the bits of those functions at a fixed table of inputs. On a
//! platform whose fingerprint is not in the table the test prints the fingerprint and the digests and reports
//! "no pin for this libm"; on a known platform every arm must have its pin and a digest that differs is red.

mod common;

use common::{made_text, saved_digest};
use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{self, draw_window, Adam, Model, RECIPE};
use std::hint::black_box;

/// The arms pinned, in order.
const ARMS: [Arm; 7] = [Arm::Beat, Arm::Plain, Arm::Paper, Arm::BeatRamp, Arm::Shared, Arm::Frame, Arm::V6];

/// (platform fingerprint, [(arm tag, sha256 of the weights after two steps)])
const PINS: &[(&str, &[(&str, &str)])] = &[(
    // x86_64 Linux, glibc 2.39, toolchain 1.95.0: recorded from the code at 2b5ac797
    "95a9a8e323149bbcc797bb823751285e4ed72245c5ecbcbca381afea374c0cee",
    &[
        ("a", "a46cce29382a2c74118c7adc98d2ca4014840d53e86a9aabca7079a80aee5a73"),
        ("b", "e437684860faf26f3806842bcf91fd91c409f701261408adb40d21c4682c7c35"),
        ("c", "fb3f355686a664b82d928e6537afb485a39a69cdacc8f1dfe39b9a8ff9290bd2"),
        ("d", "f664973ccbcd29656529c98a0cf34ba6e4ca8701ee1d09934ab0eb1847e1d18a"),
        // recorded when arm (e) first passed its gradient checks (1.22e-3 whole, 9.96e-4 its scales and positions)
        ("e", "e60d0a6900c7bc3286913c34924ff86cb08639d33c78382f3a8ee6456acc76b5"),
        // recorded when arm (f) first passed its gradient checks (1.86e-4 whole, 3.99e-3 wte alone, 6.24e-4 its
        // scales and positions, 1.00e-3 on a scoring window) and its tests of the table [14] and of what it reads
        ("f", "e780168fba87fc085640782e43d1c3a647e453e886b95c9000a84e4fdfbc513d"),
        ("v6", "79be604ad567a987e9c8e147853540ee91a0adc0bd0a1aa4977fe635398d1396"),
    ],
)];

/// The sha256 of the bits of f32 exp, ln, tanh, sin, cos and f64 ln, cos, powf at 64 fixed inputs each.
fn fingerprint() -> String {
    let mut b = Vec::new();
    for j in 0..64u32 {
        let x32 = black_box(-9.0f32 + 0.290_317_f32 * j as f32);
        let p32 = black_box(0.013_7f32 + 0.731_9f32 * j as f32);
        let x64 = black_box(-9.0f64 + 0.290_317_f64 * j as f64);
        let p64 = black_box(0.013_7f64 + 0.731_9f64 * j as f64);
        for v in [x32.exp(), p32.ln(), x32.tanh(), x32.sin(), x32.cos()] {
            b.extend_from_slice(&v.to_bits().to_le_bytes());
        }
        for v in [p64.ln(), x64.cos(), black_box(0.95f64).powf(p64), black_box(0.9f64).powf(j as f64 + 1.0)] {
            b.extend_from_slice(&v.to_bits().to_le_bytes());
        }
    }
    sha256::hex(&b)
}

/// An arm's net after two steps of the recipe on the made text, seed 7.
fn two_steps(arm: Arm, text: &Text) -> Net {
    let mut m = Net::new(arm, &mut SplitMix64(stream_seed(7, "init")));
    let mut wr = SplitMix64(stream_seed(7, "windows"));
    let mut adam = Adam::new(&mut m);
    let n = m.window_len();
    train::train(&mut m, &RECIPE, &mut adam, 0, 2, || draw_window(text, &mut wr, n, 1).0, |_| {});
    m
}

/// The lines that are red: an arm with no pin, or a digest other than its pin.
fn red_lines(got: &[(String, String)], pins: &[(&str, &str)]) -> Vec<String> {
    let mut red = Vec::new();
    for (tag, d) in got {
        match pins.iter().find(|(t, _)| t == tag).map(|(_, p)| *p) {
            None => red.push(format!("arm {tag}: no pin")),
            Some(p) if p != d.as_str() => red.push(format!("arm {tag}: {d}, pinned {p}")),
            Some(_) => {}
        }
    }
    red
}

/// The red lines of `got` against the table's pins for the platform `fp`; `None` when the table has none for it.
fn pin_check(got: &[(String, String)], fp: &str) -> Option<Vec<String>> {
    let (_, pins) = PINS.iter().find(|(f, _)| *f == fp)?;
    Some(red_lines(got, pins))
}

#[test]
fn two_steps_of_every_arm() {
    let fp = fingerprint();
    let text = Text { bytes: made_text(), source: Source::Valid, offset: 0 };
    let mut got = Vec::new();
    let mut flipped = String::new();
    for arm in ARMS {
        let mut m = two_steps(arm, &text);
        let d = saved_digest(m.params(), arm.tag());
        println!("arm {:>2}: {d}", arm.tag());
        if arm == Arm::Beat {
            // one bit of one weight moved: the comparison must see it
            let mut w = m.params().to_vec();
            w[0][0] = f32::from_bits(w[0][0].to_bits() ^ 1);
            flipped = saved_digest(&w, "flipped");
        }
        got.push((arm.tag().to_string(), d));
    }
    println!("platform fingerprint {fp}");
    // the comparison itself: a digest against itself is green, one moved bit is red, on any platform
    let own: Vec<(&str, &str)> = got.iter().map(|(t, d)| (t.as_str(), d.as_str())).collect();
    assert!(red_lines(&got, &own).is_empty());
    assert_eq!(red_lines(&[("a".to_string(), flipped)], &own).len(), 1, "a moved bit is not seen");
    // the table itself: for every platform in it, its own pins as digests are green, one digest moved is red, and a
    // platform not in it has no pins
    for (f, pins) in PINS {
        let mut as_got: Vec<(String, String)> = pins.iter().map(|(t, d)| (t.to_string(), d.to_string())).collect();
        assert_eq!(pin_check(&as_got, f), Some(Vec::new()));
        let last = as_got[0].1.pop().unwrap();
        as_got[0].1.push(if last == '0' { '1' } else { '0' });
        assert_eq!(pin_check(&as_got, f).map(|r| r.len()), Some(1), "a moved digest is not seen against the table");
    }
    assert_eq!(pin_check(&got, "not a fingerprint"), None);
    let Some(red) = pin_check(&got, &fp) else {
        println!("no pin for this libm: fingerprint {fp}");
        return;
    };
    assert!(red.is_empty(), "pins moved:\n{}", red.join("\n"));
    println!("{} of {} arms equal their pins", got.len(), got.len());
}

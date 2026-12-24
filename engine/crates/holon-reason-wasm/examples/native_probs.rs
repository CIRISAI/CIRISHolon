//! The native build's probabilities on three windows of the scoring text, and the tolerance the WebAssembly build's
//! are held to.
//!
//! `cargo run --release -p holon-reason-wasm --example native_probs -- <tag> <weights.bin> <scoring text> <out>`
//!
//! The windows are the first three of ORIGIN-1's 400 scoring starts (`train::score_starts`), 129 bytes each.
//!
//! **The tolerance.** The native build and the WebAssembly build run the same Rust on the same f32 operations, in
//! the same order, with no fused multiply-add on either; IEEE add, multiply, divide and square root are correctly
//! rounded on both, so those agree bit for bit. They differ where `std` calls a library function: `f32::exp` (the
//! attention softmax and the read-out's softmax), `f32::tanh` (gelu) and `f32::ln` (the nats only, not the
//! probabilities), and `sin_cos` in arms (c) and (d). Natively these are glibc's; in `wasm32-unknown-unknown` they
//! are the `libm` port of musl inside Rust's compiler builtins. Each library is within one or two ulps of the true
//! value, so one call's two results differ by at most a relative `2^-21` (four ulps of f32 at the top of a binade,
//! eight at the bottom). That is a relative perturbation, of that size at most, of each value entering the next
//! operations. The tolerance is the native forward's own response to a perturbation of that size at least as wide:
//! every weight `w` moved to `w (1 + 2^-21 r)`, `r = +-1` drawn, so every product that feeds an exp or a tanh moves
//! by a relative amount of the same order, and the input of every exp, not only its output, is moved. The tolerance
//! is the largest `|p' - p|` over four drawn directions and the three windows, read once, before the WebAssembly
//! build is compared, and written into the output file. No factor is put on it.
//!
//! Output (`HRP1`, little-endian): `HRP1`, u32 windows, f64 the tolerance, then for each window u64 its start,
//! f64 its mean nats and the 128 x 256 f32 probabilities.

use holon_reason_train::data::Text;
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::{score_starts, T};
use holon_reason_wasm::Loaded;
use std::io::Write;
use std::path::Path;

/// The relative difference of one library call between the two builds, bounded (see the module's text).
const DELTA: f64 = 1.0 / (1u64 << 21) as f64;
const DIRECTIONS: u64 = 4;
const WINDOWS: usize = 3;

fn main() {
    let a: Vec<String> = std::env::args().collect();
    assert_eq!(a.len(), 5, "usage: native_probs <tag> <weights.bin> <scoring text> <out>");
    let bytes = std::fs::read(&a[2]).expect("read weights");
    let mut arm = Loaded::load(&a[1], &bytes).unwrap_or_else(|r| panic!("load refused: {r:?}"));
    let text = Text::score(Path::new(&a[3]));
    let starts: Vec<u64> = score_starts(text.bytes.len(), 400)[..WINDOWS].to_vec();
    let wins: Vec<Vec<u8>> = starts.iter().map(|&s| text.window(s as usize, T + 1).to_vec()).collect();
    let mut probs = Vec::new();
    let mut nats = Vec::new();
    for w in &wins {
        nats.push(arm.forward(w));
        probs.push(arm.probs().to_vec());
    }
    let base = arm.net.w.clone();
    let mut tau = 0f64;
    for d in 0..DIRECTIONS {
        let mut rng = SplitMix64(0x5eed_0000 + d);
        for (t, b) in arm.net.w.iter_mut().zip(base.iter()) {
            for (x, y) in t.iter_mut().zip(b.iter()) {
                let r = if rng.next() >> 63 == 0 { 1.0 } else { -1.0 };
                *x = (*y as f64 * (1.0 + DELTA * r)) as f32;
            }
        }
        arm.net.sync();
        for (w, p) in wins.iter().zip(probs.iter()) {
            arm.forward(w);
            for (x, y) in arm.probs().iter().zip(p.iter()) {
                tau = tau.max((*x as f64 - *y as f64).abs());
            }
        }
    }
    let mut f = std::io::BufWriter::new(std::fs::File::create(&a[4]).expect("create out"));
    f.write_all(b"HRP1").unwrap();
    f.write_all(&(WINDOWS as u32).to_le_bytes()).unwrap();
    f.write_all(&tau.to_le_bytes()).unwrap();
    for i in 0..WINDOWS {
        f.write_all(&starts[i].to_le_bytes()).unwrap();
        f.write_all(&nats[i].to_le_bytes()).unwrap();
        for x in &probs[i] {
            f.write_all(&x.to_le_bytes()).unwrap();
        }
    }
    println!("arm {} windows {:?} nats {:?} tolerance {:.3e}", a[1], starts, nats, tau);
}

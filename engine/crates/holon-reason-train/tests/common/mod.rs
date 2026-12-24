//! What the tests share: the made text and the digest of weights as `train::save` writes them.
#![allow(dead_code)]

use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::{sha256, train};
use std::path::PathBuf;

/// The made text: 65,536 printable bytes (`0x20 + below(95)`) from the stream (7, "text").
pub fn made_text() -> Vec<u8> {
    let mut r = SplitMix64(stream_seed(7, "text"));
    (0..65_536).map(|_| 0x20 + r.below(95) as u8).collect()
}

/// A scratch directory of this test binary's own, empty.
pub fn scratch(name: &str) -> PathBuf {
    let d = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(name);
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

/// The weights' digest as `train::save` writes them.
pub fn saved_digest(params: &[Vec<f32>], name: &str) -> String {
    let f = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(format!("digest_{name}.bin"));
    train::save(&f, params);
    let d = sha256::hex(&std::fs::read(&f).unwrap());
    std::fs::remove_file(&f).unwrap();
    d
}

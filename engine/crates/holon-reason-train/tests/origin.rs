//! The copy of RATCHET's engine by digest, the scoring windows against NumPy's, the sealed range, and the texts.
//!
//! The texts are read from the paths in `HRT_VALID` (`TinyStories-valid.txt`) and `HRT_SCORE` (bytes 80,000,000 to
//! 81,999,999 of `TinyStories-train.txt`); a test that needs one prints that it was not given and returns.

use holon_reason_train::data::{touches_sealed, Source, Text, SEALED};
use holon_reason_train::rng::{Pcg64, SplitMix64};
use holon_reason_train::{sha256, train};
use std::path::PathBuf;

fn crate_file(name: &str) -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(name)
}

#[test]
fn engine_copy_has_its_digest() {
    let rec = std::fs::read_to_string(crate_file("ORIGIN.sha256")).unwrap();
    let first = rec.lines().next().unwrap();
    let (digest, path) = first.split_once("  ").unwrap();
    assert_eq!(path, "experiments/kindscope/wasm/src/lib.rs");
    let commit = rec.lines().find_map(|l| l.strip_prefix("ratchet_commit ")).unwrap();
    assert_eq!(commit.len(), 40);
    let got = sha256::hex(&std::fs::read(crate_file("src/origin_engine.rs")).unwrap());
    assert_eq!(got, digest, "src/origin_engine.rs is not RATCHET's engine at {commit}");
    println!("origin_engine.rs sha256 {got} = RATCHET {commit}:{path}");
}

#[test]
fn sha256_known_answers() {
    assert_eq!(sha256::hex(b""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert_eq!(sha256::hex(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    let m = b"abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq";
    assert_eq!(sha256::hex(m), "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
}

/// NumPy 2.5.3: `default_rng(20261208).choice(1999870, 400, replace=False)`, its first six and last three starts,
/// their sum and `sum((i + 1) s_i) mod (2^61 - 1)`, and the generator's next raw output after the draw.
#[test]
fn scoring_windows() {
    let s = train::score_starts(2_000_000, 400);
    assert_eq!(&s[..6], &[522517, 250546, 207923, 1826578, 970669, 1026923]);
    assert_eq!(&s[397..], &[1685653, 284862, 503011]);
    assert_eq!(s.iter().sum::<u64>(), 400483292);
    let w = s.iter().enumerate().map(|(i, &x)| (i as u128 + 1) * x as u128).sum::<u128>() % ((1u128 << 61) - 1);
    assert_eq!(w, 79335091183);
    let mut g = Pcg64::from_entropy(&[20_261_208]);
    let _ = holon_reason_train::rng::choice_floyd(&mut g, 1_999_870, 400);
    assert_eq!(g.next_u64(), 8504007895840996638);
    let mut u = s.clone();
    u.sort();
    u.dedup();
    assert_eq!(u.len(), 400);
}

#[test]
fn sealed_range() {
    assert!(!touches_sealed(Source::Train, SEALED.0 - 129, 129));
    assert!(touches_sealed(Source::Train, SEALED.0 - 128, 129));
    assert!(touches_sealed(Source::Train, SEALED.1 - 1, 129));
    assert!(!touches_sealed(Source::Train, SEALED.1, 129));
    assert!(!touches_sealed(Source::Valid, SEALED.0, 129));
    // a text that sits on the sealed bytes: its every window is refused
    let t = Text { bytes: vec![b'a'; 1000], source: Source::Train, offset: SEALED.0 - 500 };
    assert!(std::panic::catch_unwind(|| t.window(400, 129).to_vec()).is_err());
    assert_eq!(t.window(0, 129).len(), 129);
}

#[test]
fn windows_and_scoring_text() {
    let (Some(v), Some(s)) = (std::env::var_os("HRT_VALID"), std::env::var_os("HRT_SCORE")) else {
        println!("HRT_VALID and HRT_SCORE not given: the texts were not read");
        return;
    };
    let valid = Text::valid(&PathBuf::from(v));
    let score = Text::score(&PathBuf::from(s));
    // every window of a run of the recipe stays inside the training text, the script's own rule
    let mut rng = SplitMix64(holon_reason_train::rng::stream_seed(1, "full"));
    for _ in 0..24_000 {
        let w = train::draw_full(&valid, &mut rng);
        assert_eq!(w.len(), 129);
    }
    for st in train::score_starts(score.bytes.len(), 400) {
        assert_eq!(score.window(st as usize, 129).len(), 129);
    }
    println!("TinyStories-valid.txt and the scoring range read with their digests");
}

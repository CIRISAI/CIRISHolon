//! R48, KU: the counted text by its digest (`examples/text_arg/text_arg.rs`, used by `examples/kr.rs` and
//! `examples/kq.rs`). Each test has a planted fault in `plants_ku.sh`.
//!
//! Tests 1 to 4 call the function the two examples call (the same file, included by `#[path]`). Test 5 runs the two
//! built examples themselves (`target/<profile>/examples/kr` and `kq`, next to this test's own `deps` directory); it
//! refuses a binary older than its sources, so `cargo build --release -p holon-reason-train --example kr --example kq`
//! comes before it (as `plants_ku.sh` does for every fault).

#[path = "../examples/text_arg/text_arg.rs"]
mod text_arg;

use holon_reason_train::data::{VALID_LEN, VALID_SHA256};
use holon_reason_train::sha256;
use std::path::{Path, PathBuf};
use std::process::Command;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const CRATE: &str = env!("CARGO_MANIFEST_DIR");

/// A fresh scratch directory under the target directory (never under the data).
fn scratch(name: &str) -> PathBuf {
    let exe = std::env::current_exe().unwrap();
    let d = exe.parent().unwrap().parent().unwrap().join("ku_tests").join(name);
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

/// The first `n` bytes of TinyStories-valid written to `dir/name`, with their sha256.
fn small_text(dir: &Path, name: &str, n: usize) -> (PathBuf, String) {
    let v = std::fs::read(TRAIN).unwrap();
    let p = dir.join(name);
    std::fs::write(&p, &v[..n]).unwrap();
    (p, sha256::hex(&v[..n]))
}

fn other_digest(h: &str) -> String {
    let mut b: Vec<u8> = h.bytes().collect();
    b[0] = if b[0] == b'0' { b'1' } else { b'0' };
    String::from_utf8(b).unwrap()
}

#[test]
fn one_a_wrong_digest_is_refused() {
    let d = scratch("one");
    let (p, h) = small_text(&d, "t.txt", 5_000);
    let r = text_arg::train_text(Some(p.display().to_string()), Some(other_digest(&h)), TRAIN);
    match r {
        Err(e) => assert!(e.contains("sha256") && e.contains(&h), "refusal names the digest read: {e}"),
        Ok(_) => panic!("a text whose sha256 differs from the one given was read"),
    }
}

#[test]
fn two_the_right_digest_is_read_whole() {
    let d = scratch("two");
    let (p, h) = small_text(&d, "valid_x9.txt", 5_000);
    let (t, name) = text_arg::train_text(Some(p.display().to_string()), Some(h.clone()), TRAIN).unwrap();
    assert_eq!(t.bytes, std::fs::read(&p).unwrap());
    assert_eq!(sha256::hex(&t.bytes), h);
    assert_eq!(name.as_deref(), Some("valid_x9.txt"));
    assert_eq!(text_arg::tag_of("valid_x9.txt"), "valid_x9");
}

#[test]
fn three_the_default_path_asserts_valid_digest() {
    let (t, name) = text_arg::train_text(None, None, TRAIN).unwrap();
    assert_eq!(t.bytes.len(), VALID_LEN);
    assert_eq!(sha256::hex(&t.bytes), VALID_SHA256);
    assert!(name.is_none(), "TinyStories-valid prints as before: no name");
    // `--train PATH` alone is read as TinyStories-valid and its digest asserted, as before.
    let d = scratch("three");
    let (p, _) = small_text(&d, "not_valid.txt", 5_000);
    let r = std::panic::catch_unwind(|| text_arg::train_text(Some(p.display().to_string()), None, TRAIN));
    assert!(r.is_err(), "--train PATH alone read a file that is not TinyStories-valid");
    // with neither option the default path's digest is asserted: a default path holding another file is refused
    let ps = p.display().to_string();
    let r = std::panic::catch_unwind(|| text_arg::train_text(None, None, &ps));
    assert!(r.is_err(), "the default path was read without TinyStories-valid's digest");
}

#[test]
fn four_a_digest_without_its_path_is_refused() {
    let r = text_arg::train_text(None, Some(VALID_SHA256.to_string()), TRAIN);
    assert!(r.is_err(), "--train-sha256 alone was taken");
}

fn example(name: &str) -> PathBuf {
    let exe = std::env::current_exe().unwrap();
    let bin = exe.parent().unwrap().parent().unwrap().join("examples").join(name);
    let built = std::fs::metadata(&bin).unwrap_or_else(|e| panic!("{}: {e}; build the examples first", bin.display())).modified().unwrap();
    for src in [format!("examples/{name}.rs"), "examples/text_arg/text_arg.rs".into(), "src/data.rs".into()] {
        let m = std::fs::metadata(Path::new(CRATE).join(&src)).unwrap().modified().unwrap();
        assert!(built >= m, "{} is older than {src}: build the examples first", bin.display());
    }
    bin
}

#[test]
fn five_the_examples_refuse_and_read() {
    let d = scratch("five");
    let (p, h) = small_text(&d, "small_text.txt", 100_000);
    let (q, _) = small_text(&d, "not_valid.txt", 5_000);
    for (bin, who) in [("kr", "KR"), ("kq", "KQ")] {
        let exe = example(bin);
        let out = d.join(bin);
        let run = |extra: &[&str]| {
            let mut c = Command::new(&exe);
            c.args(["read", "--c", "2", "--budget", "1000000000", "--out"]).arg(&out).args(extra);
            c.output().unwrap()
        };
        // a wrong digest: refused, exit 2, nothing counted
        let o = run(&["--train", &p.display().to_string(), "--train-sha256", &other_digest(&h)]);
        let (so, se) = (String::from_utf8_lossy(&o.stdout), String::from_utf8_lossy(&o.stderr));
        assert_eq!(o.status.code(), Some(2), "{bin}: a wrong digest was not refused with exit 2: {se}");
        assert!(se.contains("sha256") && !so.contains("cell:") && !so.contains("counted"), "{bin}: counted on a refused text: {so}");
        // the digest without its path: refused
        let o = run(&["--train-sha256", &h]);
        assert_eq!(o.status.code(), Some(2), "{bin}: --train-sha256 alone was not refused");
        // --train alone: TinyStories-valid's digest asserted, as before
        let o = run(&["--train", &q.display().to_string()]);
        let se = String::from_utf8_lossy(&o.stderr);
        assert!(!o.status.success() && se.contains(VALID_SHA256), "{bin}: --train alone did not assert TinyStories-valid's digest: {se}");
        // the right digest: read and counted, named by its file
        let o = run(&["--train", &p.display().to_string(), "--train-sha256", &h]);
        let so = String::from_utf8_lossy(&o.stdout);
        assert!(o.status.success(), "{bin}: the right digest failed: {}", String::from_utf8_lossy(&o.stderr));
        let want = format!("{who} cell: counted on small_text.txt (100000 bytes), C=2, within 1000000000 bytes:");
        assert!(so.contains(&want), "{bin}: no line \"{want}\" in {so}");
        let tag = format!("{}_small_text_c2_b1000000000.txt", who.to_lowercase());
        assert!(out.join("win").join(&tag).exists(), "{bin}: no per-window file {tag}");
    }
}

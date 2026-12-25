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

// ---------------------------------------------------------------------------------------------------------------
// R48, KU's ablation: the second file held (`examples/held/held.rs`, `kr held`). Tests 6 to 11.

#[path = "../examples/held/held.rs"]
mod held;

use holon_reason_train::data::Text;
use holon_reason_train::ncost;
use holon_reason_train::nprune;
use holon_reason_train::ntable::{self, Mode, NTable};

const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";

fn text_of(bytes: &[u8]) -> Text {
    Text { bytes: bytes.to_vec(), source: holon_reason_train::data::Source::Valid, offset: 0 }
}

fn count(bytes: &[u8], c: usize) -> NTable {
    ntable::count_mode(&text_of(bytes), Mode::Whole, c)
}

/// The file alone (the first 200,000 bytes of TinyStories-valid), a longer text (the first 800,000), C = 4, and a budget
/// that cuts the longer text's first file: the held second file's bytes and sha256 are the file alone's (the second file
/// KR's own cut of the file alone holds), the first file is at or under its part, the two at or under the budget, and
/// the prefix is the shortest whose first file fits its part.
#[test]
fn six_held_sizes() {
    let v = std::fs::read(TRAIN).unwrap();
    let (alone, longer, c) = (&v[..200_000], &v[..800_000], 4usize);
    let ta = count(alone, c);
    let tb = count(longer, c);
    let hd = held::second_file(&text_of(alone), c);
    assert_eq!(hd.order(), 3, "the second file holds lengths 0 to 3");
    assert!(hd == ta.upto(3), "the held second file is the file alone's count taken to 3");
    let hpack = ntable::pack(&hd, 3);
    let own_b = ntable::packed_size(&tb.upto(3), 3);
    assert!(own_b > hpack.len(), "the longer text's own second file is the larger");
    let budget = hpack.len() + ntable::packed_size(&tb, c) / 3;
    // the file alone's second file as KR's own cut of the file alone holds it
    let kr_alone = ncost::build(&ta, budget).unwrap().built;
    let alone_pack = ntable::pack(&kr_alone.kq.plain, 3);
    let order = ncost::order_of(&tb).0;
    let b = held::build_held(&tb, budget, &order, hd).unwrap();
    let got = ntable::pack(&b.kq.plain, 3);
    assert_eq!(got.len(), alone_pack.len(), "the held second file's bytes");
    assert_eq!(sha256::hex(&got), sha256::hex(&alone_pack), "the held second file's sha256");
    assert_eq!(b.plain_bytes, alone_pack.len(), "the second file's bytes as the cell states them");
    let part = budget - alone_pack.len();
    assert_eq!(ntable::packed_size(&b.kq.first, c), b.first_bytes, "the first file packs to the bytes stated");
    assert!(b.first_bytes <= part, "the first file {} is over its part {part}", b.first_bytes);
    assert!(b.first_bytes + b.plain_bytes <= budget, "the two files are over the budget");
    assert!(b.m > 0, "the budget cuts the longer text");
    // the shortest prefix: one context fewer removed and the first file is over its part
    let kc = nprune::k_counts(&tb);
    let mask = nprune::removed_mask(&tb, c, &nprune::ranks(&tb, c, &order), b.m - 1);
    let fewer = nprune::cut_with(&tb, &kc, &mask);
    assert!(ntable::packed_size(&fewer.first, c) > part, "a shorter prefix fits the part: the prefix is not the shortest");
}

/// A made text worked by hand. The file alone "abcab": length 0 holds a 2, b 2, c 1 (n1 1, n2 2, n3 0: the plain form,
/// D = 1/5); length 1 holds a {b 2}, b {c 1}, c {a 1} (n1 2, n2 1: D = 1/2). The counted text "aaaab", C = 2, nothing
/// cut: its first file at length 0 holds the continuation counts a 1, b 1 (n1 2, n2 0: D = 1/2).
#[test]
fn seven_held_by_hand() {
    let hd = held::second_file(&text_of(b"abcab"), 2);
    assert_eq!(hd.order(), 2);
    let l0 = &hd.levels[0];
    assert_eq!((l0.byte.clone(), l0.count.clone(), l0.total.clone()), (b"abc".to_vec(), vec![2, 2, 1], vec![5]));
    let l1 = &hd.levels[1];
    assert_eq!((l1.byte.clone(), l1.count.clone(), l1.total.clone()), (b"bca".to_vec(), vec![2, 1, 1], vec![2, 1, 1]));
    let tb = count(b"aaaab", 2);
    let order = ncost::order_of(&tb).0;
    let b = held::build_held(&tb, 1_000_000, &order, hd).unwrap();
    assert_eq!(b.m, 0, "nothing is cut within 1,000,000 bytes");
    // h = 0: length 0 on the held plain counts. y = 1/(1 + 2 * 2); gamma = y * 1 + y * 2 + y * 0.
    let y = 1.0 / 5.0;
    let g = y * 1.0 + y * 2.0 + y * 0.0;
    assert_eq!(b.kq.prob(&[], b'a'), ((2.0 - y) + g * (1.0 / 256.0)) / 5.0);
    assert_eq!(b.kq.prob(&[], b'c'), ((1.0 - y) + g * (1.0 / 256.0)) / 5.0);
    assert_eq!(b.kq.prob(&[], b'z'), (0.0 + g * (1.0 / 256.0)) / 5.0);
    // h = 1 after "a": length 0 on the first file (a 1, b 1, D 1/2, gamma 1/2 * 2), length 1 on the held plain counts
    // (a {b 2}, D 1/2, gamma 1/2 * 1).
    let p0 = ((1.0 - 0.5) + (0.5 * 2.0 + 0.5 * 0.0 + 0.5 * 0.0) * (1.0 / 256.0)) / 2.0;
    let want = ((2.0 - 0.5) + (0.5 * 0.0 + 0.5 * 1.0 + 0.5 * 0.0) * p0) / 2.0;
    assert_eq!(b.kq.prob(b"a", b'b'), want);
    // the counted text's own second file reads otherwise: a 4, b 1 (n1 1, n2 0: D = 1/2)
    let own = ncost::build(&tb, 1_000_000).unwrap().built;
    assert_eq!(own.kq.prob(&[], b'a'), ((4.0 - 0.5) + (0.5 * 1.0 + 0.5 * 0.0 + 0.5 * 1.0) * (1.0 / 256.0)) / 5.0);
    assert_ne!(own.kq.prob(&[], b'a'), b.kq.prob(&[], b'a'));
}

/// The file alone's own second file held on the file alone gives KR's cut of it bit for bit: the same removals, the
/// same files, the same bits at every place of 40 of ORIGIN-1's windows.
#[test]
fn eight_held_on_itself_is_kr() {
    let v = std::fs::read(TRAIN).unwrap();
    let (alone, c) = (&v[..300_000], 5usize);
    let t = count(alone, c);
    let budget = ntable::packed_size(&t, c) / 3;
    let kr = ncost::build(&t, budget).unwrap();
    let hb = held::build_held(&t, budget, &kr.order, held::second_file(&text_of(alone), c)).unwrap();
    let k = &kr.built;
    assert!(k.m > 0);
    assert_eq!((hb.m, hb.first_bytes, hb.plain_bytes), (k.m, k.first_bytes, k.plain_bytes));
    assert!(hb.kq.first == k.kq.first && hb.kq.plain == k.kq.plain);
    let score = Text::score(Path::new(SCORE));
    let starts = holon_reason_train::train::score_starts(score.bytes.len(), 400);
    for &s in starts.iter().step_by(10) {
        let (x, y) = (hb.kq.window_bits(&score.bytes, s as usize), k.kq.window_bits(&score.bytes, s as usize));
        assert!(x.iter().zip(&y).all(|(p, q)| p.to_bits() == q.to_bits()), "window {s}");
    }
}

/// The refusals: a held table of another order; a held file over the budget.
#[test]
fn nine_held_refusals() {
    let v = std::fs::read(TRAIN).unwrap();
    let t = count(&v[..50_000], 4);
    let order = ncost::order_of(&t).0;
    let short = count(&v[..50_000], 2);
    let r = held::build_held(&t, 1_000_000_000, &order, short);
    assert!(matches!(&r, Err(e) if e.contains("lengths 0 to 2")), "a held file of lengths 0 to 2 was taken for 0 to 3");
    let hd = held::second_file(&text_of(&v[..50_000]), 4);
    let hb = ntable::packed_size(&hd, 3);
    let r = held::build_held(&t, hb - 1, &order, hd);
    assert!(matches!(&r, Err(e) if e.contains("over the budget")), "a held file over the budget was taken");
}

/// The windows found whole: a window copied into a text is found; one whose first eight bytes match and whose last
/// byte differs is not; nothing is found in a text shorter than a window.
#[test]
fn ten_found_whole() {
    let score: Vec<u8> = (0..2_000u32).map(|i| (i * 7 % 251) as u8).collect();
    let starts = vec![10usize, 500, 900];
    let mut text = b"xyz".to_vec();
    text.extend_from_slice(&score[500..629]);
    text.extend_from_slice(&score[900..1028]);
    text.push(score[1028] ^ 1);
    assert_eq!(held::found_whole(&text, &score, &starts, 129), vec![false, true, false]);
    assert_eq!(held::found_whole(&score[..100], &score, &starts, 129), vec![false, false, false]);
}

fn win_file(p: &Path) -> (Vec<String>, Vec<f64>) {
    let s = std::fs::read_to_string(p).unwrap();
    s.lines().map(|l| (l.split('\t').next().unwrap().to_string(), l.split('\t').nth(1).unwrap().parse::<f64>().unwrap())).unzip()
}

/// `kr held` itself, on a text of 100,000 bytes of TinyStories-valid followed by ORIGIN-1's window 3 (129 bytes): the
/// cell line, the bar's line against `kr read`'s cell on the same text (its sign, its numbers and its verdict formed
/// here from the two per-window files), the window found whole, and the refusals of a per-window file.
#[test]
fn eleven_kr_held_reads_and_refuses() {
    let exe = example("kr");
    let m = std::fs::metadata(Path::new(CRATE).join("examples/held/held.rs")).unwrap().modified().unwrap();
    assert!(std::fs::metadata(&exe).unwrap().modified().unwrap() >= m, "kr is older than examples/held/held.rs");
    let d = scratch("eleven");
    let v = std::fs::read(TRAIN).unwrap();
    let score = Text::score(Path::new(SCORE));
    let starts = holon_reason_train::train::score_starts(score.bytes.len(), 400);
    let s3 = starts[3] as usize;
    let mut tb = v[..100_000].to_vec();
    tb.extend_from_slice(&score.bytes[s3..s3 + 129]);
    let p = d.join("copy_text.txt");
    std::fs::write(&p, &tb).unwrap();
    let h = sha256::hex(&tb);
    let out = d.join("out");
    let base = |cmd: &str| {
        let mut c = Command::new(&exe);
        c.args([cmd, "--c", "2", "--budget", "1000000000", "--out"]).arg(&out);
        c.args(["--train", &p.display().to_string(), "--train-sha256", &h]);
        c
    };
    let o = base("read").output().unwrap();
    assert!(o.status.success(), "kr read: {}", String::from_utf8_lossy(&o.stderr));
    let own = out.join("win/kr_copy_text_c2_b1000000000.txt");
    let own_s = own.display().to_string();
    let own_h = sha256::hex(&std::fs::read(&own).unwrap());
    let o = base("held").args(["--alone-win", &own_s, "--alone-sha256", &own_h, "--full-win", &own_s, "--full-sha256", &own_h]).output().unwrap();
    let so = String::from_utf8_lossy(&o.stdout).to_string();
    assert!(o.status.success(), "kr held: {}", String::from_utf8_lossy(&o.stderr));
    assert!(so.contains("KU ablation cell: counted on copy_text.txt (100129 bytes), C=2, cut by cost, the second file held to TinyStories-valid's, within 1000000000 bytes:"), "{so}");
    let heldw = out.join("win/krheld_copy_text_c2_b1000000000.txt");
    let (hs, hv) = win_file(&heldw);
    let (os, ov) = win_file(&own);
    assert_eq!(hs, os, "the ablated cell's windows are the lane's starts in the lane's order");
    let (dm, se, r) = ntable::paired(&ov, &hv);
    assert!(dm != 0.0, "TinyStories-valid's second file reads otherwise than the text's own");
    let verdict = if r > 3.0 && dm > 0.0 { "MET" } else { "MISSED" };
    let want = format!("alone less ablated {dm:.4} +- {se:.4}; ratio {r:.2}; bar (ratio over 3): {verdict}");
    let bar = so.lines().find(|l| l.starts_with("KU ablation bar:")).unwrap_or_else(|| panic!("no bar line: {so}"));
    assert!(bar.ends_with(&want), "bar line {bar}\nwanted the end {want}");
    let (dm2, se2, _) = ntable::paired(&hv, &ov);
    assert!(so.contains(&format!("less the cell with its own second file {:.4}: {dm2:.4} +- {se2:.4}", ntable::mean(&ov))), "{so}");
    assert!(so.contains("found whole in copy_text.txt (100129 bytes): 1 of 400 (0-based: 3)"), "{so}");
    let left: Vec<usize> = (0..400).filter(|&i| i != 3).collect();
    let (a3, b3): (Vec<f64>, Vec<f64>) = left.iter().map(|&i| (ov[i], hv[i])).unzip();
    let (dm3, se3, _) = ntable::paired(&a3, &b3);
    assert!(so.contains(&format!("the 399 windows not found whole in copy_text.txt (100129 bytes): the file alone")), "{so}");
    assert!(so.contains(&format!("alone less ablated {dm3:.4} +- {se3:.4}")), "{so}");
    // refusals: a wrong digest, a path without its digest, a file of other starts
    let o = base("held").args(["--alone-win", &own_s, "--alone-sha256", &other_digest(&own_h)]).output().unwrap();
    assert_eq!(o.status.code(), Some(2), "a per-window file of another digest was taken");
    assert!(!String::from_utf8_lossy(&o.stdout).contains("cell:"), "counted before the refusal");
    let o = base("held").args(["--alone-win", &own_s]).output().unwrap();
    assert_eq!(o.status.code(), Some(2), "a per-window file without its digest was taken");
    let shifted: String = std::fs::read_to_string(&own).unwrap().lines().map(|l| {
        let (s, b) = l.split_once('\t').unwrap();
        format!("{}\t{b}\n", s.parse::<usize>().unwrap() + 1)
    }).collect();
    let sp = d.join("shifted.txt");
    std::fs::write(&sp, &shifted).unwrap();
    let o = base("held").args(["--alone-win", &sp.display().to_string(), "--alone-sha256", &sha256::hex(shifted.as_bytes())]).output().unwrap();
    assert_eq!(o.status.code(), Some(2), "a per-window file of other starts was taken");
}

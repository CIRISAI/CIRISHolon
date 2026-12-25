//! R51, KL: the table on seven scripts (`src/kl.rs`). Each test has a planted fault in `plants_kl.sh`.
//!
//! The made texts: words of three scripts (Latin, one byte a character; Greek, two; Chinese, three) drawn by
//! SplitMix64, a block a script, each verse ended by a line feed, as U1's files are written. Comparisons of bits are
//! exact (`f64::to_bits`): the same operations in the same order give the same bits, so no tolerance enters.

use holon_reason_train::kl::{self, Reader, Sum};
use holon_reason_train::ncost;
use holon_reason_train::nprune::KqFiles;
use holon_reason_train::ntable;
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::sha256;
use holon_reason_train::u1;
use std::cell::RefCell;

const LATIN: [&str; 10] = ["the", "word", "was", "with", "light", "and", "life", "in", "him", "darkness"];
const GREEK: [&str; 10] = ["ὁ", "λόγος", "ἦν", "πρὸς", "τὸν", "θεόν", "καὶ", "φῶς", "ζωὴ", "σκοτία"];
const CHINESE: [&str; 10] = ["太初", "有道", "道與", "神同", "在", "光", "生命", "黑暗", "人", "裡"];

fn verses(words: &[&str], seed: u64, n: usize, sep: &str) -> String {
    let mut r = SplitMix64(seed);
    let mut s = String::new();
    for _ in 0..n {
        let k = 4 + (r.next() % 9) as usize;
        for i in 0..k {
            if i > 0 {
                s.push_str(sep);
            }
            s.push_str(words[(r.next() % words.len() as u64) as usize]);
        }
        s.push('\n');
    }
    s
}

/// Three blocks and the blocks table of one file.
fn made(seed: u64, n: usize) -> (Vec<String>, String) {
    let b = vec![verses(&LATIN, seed, n, " "), verses(&GREEK, seed + 1, n, " "), verses(&CHINESE, seed + 2, n, "")];
    (b, String::new())
}

fn tsv_of(file: &str, names: &[&str], blocks: &[String]) -> String {
    let mut t = String::from("file\tscript\toffset\tbytes\tchars\tverses\tlast\n");
    let mut off = 0;
    for (n, b) in names.iter().zip(blocks) {
        t.push_str(&format!("{file}\t{n}\t{off}\t{}\t{}\t1\tx\n", b.len(), b.chars().count()));
        off += b.len();
    }
    t
}

/// The uniform reader: 1/256 for every byte.
struct Flat;
impl Reader for Flat {
    fn dist(&self, _hist: &[u8], out: &mut [f64; 256]) {
        out.fill(1.0 / 256.0);
    }
}

/// A reader that records every history it is shown.
struct Rec(RefCell<Vec<Vec<u8>>>);
impl Reader for Rec {
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        self.0.borrow_mut().push(hist.to_vec());
        out.fill(1.0 / 256.0);
    }
}

// Test 1. The windows are u1::layout's with each character's UTF-8 bytes and 128 predictions.
#[test]
fn windows_are_u1_layout() {
    let (blocks, _) = made(11, 60);
    for b in &blocks {
        let want = u1::layout(&u1::utf8_lens(b), 128, b.len());
        assert!(want.len() > 3, "a block of several windows");
        assert_eq!(kl::windows(b), want);
        for w in &want {
            assert!(w.len <= 129);
        }
    }
}

// Test 2. A place's history is the window's own earlier bytes and no more.
#[test]
fn history_stays_in_window() {
    let (blocks, _) = made(21, 40);
    // (a) every history shown is block[start ..= p] for the prediction's p
    for b in &blocks {
        let wins = kl::windows(b);
        let rec = Rec(RefCell::new(Vec::new()));
        kl::window_sums(&rec, b.as_bytes(), &wins, false);
        let mut want = Vec::new();
        for w in &wins {
            for (_, r) in &w.chars {
                for j in r.clone() {
                    want.push(b.as_bytes()[w.start..=w.start + j].to_vec());
                }
            }
        }
        assert_eq!(*rec.0.borrow(), want);
    }
    // (b) on a counted table the bits are the test's own sums with that history, and the stream's differ
    let train: String = made(5, 300).0.concat();
    let t = kl::count_train(train.as_bytes(), b"held", 8).unwrap();
    let kq = ncost::build(&t, usize::MAX).unwrap().built.kq;
    let mut d = [0f64; 256];
    for b in &blocks {
        let bb = b.as_bytes();
        let wins = kl::windows(b);
        let got = kl::window_sums(&kq, bb, &wins, false);
        let stream = kl::window_sums(&kq, bb, &wins, true);
        let mut differ = false;
        for (w, (g, s)) in wins.iter().zip(got.iter().zip(&stream)) {
            let mut own = 0f64;
            for (_, r) in &w.chars {
                for j in r.clone() {
                    kq.dist(&bb[w.start..=w.start + j], &mut d);
                    own += -d[bb[w.start + j + 1] as usize].log2();
                }
            }
            assert_eq!(g.bits.to_bits(), own.to_bits(), "window at {}", w.start);
            differ |= g.bits.to_bits() != s.bits.to_bits();
        }
        assert!(differ, "the made text tells a window's history from the stream's");
    }
}

// Test 3. Every character of a block but its first is counted once, every one of its bytes predicted once, and no
// byte of another block is read.
#[test]
fn every_char_but_first_once() {
    let (blocks, _) = made(31, 50);
    let held: String = blocks.concat();
    let tsv = tsv_of("held", &["Latin", "Greek", "Chinese"], &blocks);
    let rows = kl::blocks(&tsv, "held", held.as_bytes()).unwrap();
    for (row, b) in rows.iter().zip(&blocks) {
        let bb = &held.as_bytes()[row.offset..row.offset + row.bytes];
        let s = std::str::from_utf8(bb).unwrap();
        let lens = u1::utf8_lens(s);
        let n = lens.len();
        let wins = kl::windows(s);
        let mut seen = vec![0usize; n];
        let mut byte_seen = vec![0usize; bb.len()];
        for w in &wins {
            for (i, r) in &w.chars {
                seen[*i] += 1;
                for j in r.clone() {
                    byte_seen[w.start + j + 1] += 1;
                }
            }
        }
        assert_eq!(seen[0], 0, "the block's first character is given, not counted");
        assert!(seen[1..].iter().all(|&c| c == 1), "every other character once");
        assert_eq!(byte_seen[..lens[0]].iter().sum::<usize>(), 0);
        assert!(byte_seen[lens[0]..].iter().all(|&c| c == 1), "every byte of a counted character predicted once");
        let sums = kl::window_sums(&Flat, bb, &wins, false);
        let chars: usize = sums.iter().map(|x| x.chars).sum();
        let bits: f64 = sums.iter().map(|x| x.bits).sum();
        assert_eq!(chars, n - 1);
        assert_eq!(bits, 8.0 * (b.len() - lens[0]) as f64, "8 bits a byte under the flat reader, the block's bytes alone");
    }
}

// Test 4. The blocks are u1_blocks.tsv's, checked against the files.
#[test]
fn blocks_are_the_tsv() {
    let rd = |p: &str, sha: &str| {
        let b = std::fs::read(p).unwrap();
        assert_eq!(sha256::hex(&b), sha);
        b
    };
    let train = rd("/home/user/data/u1/u1_train.txt", u1::TRAIN_SHA256);
    let held = rd("/home/user/data/u1/u1_held.txt", u1::HELD_SHA256);
    let tsv = String::from_utf8(rd("/home/user/data/u1/u1_blocks.tsv", u1::BLOCKS_SHA256)).unwrap();
    for (file, text) in [("train", &train), ("held", &held)] {
        let rows = kl::blocks(&tsv, file, text).unwrap();
        let want: Vec<(String, usize, usize, usize)> = tsv
            .lines()
            .skip(1)
            .map(|l| l.split('\t').collect::<Vec<_>>())
            .filter(|f| f[0] == file)
            .map(|f| (f[1].to_string(), f[2].parse().unwrap(), f[3].parse().unwrap(), f[4].parse().unwrap()))
            .collect();
        let got: Vec<(String, usize, usize, usize)> = rows.iter().map(|r| (r.script.clone(), r.offset, r.bytes, r.chars)).collect();
        assert_eq!(got, want);
        assert_eq!(rows.len(), 7);
        for (r, s) in rows.iter().zip(&u1::SCRIPTS) {
            assert_eq!(r.script, s.name);
        }
    }
}

// Test 5. A block one byte late, a block whose characters are not the row's count, or blocks that stop short of the
// file, are refused.
#[test]
fn blocks_refuse_late_and_miscounted() {
    let (blocks, _) = made(41, 10);
    let text: String = blocks.concat();
    let names = ["Latin", "Greek", "Chinese"];
    let good = tsv_of("held", &names, &blocks);
    assert!(kl::blocks(&good, "held", text.as_bytes()).is_ok());
    // one byte late: the Latin block takes the Greek block's first byte
    let (a, g, c) = (blocks[0].len(), blocks[1].len(), blocks[2].len());
    let late = format!(
        "file\tscript\toffset\tbytes\tchars\nheld\tLatin\t0\t{}\t{}\nheld\tGreek\t{}\t{}\t{}\nheld\tChinese\t{}\t{c}\t{}\n",
        a + 1,
        blocks[0].chars().count() + 1,
        a + 1,
        g - 1,
        blocks[1].chars().count(),
        a + g,
        blocks[2].chars().count()
    );
    assert!(kl::blocks(&late, "held", text.as_bytes()).is_err(), "a block that ends inside a character is refused");
    // a count off by one, on boundaries that are characters
    let off = good.replacen(&format!("\t{}\t1\tx", blocks[1].chars().count()), &format!("\t{}\t1\tx", blocks[1].chars().count() + 1), 1);
    assert_ne!(off, good);
    assert!(kl::blocks(&off, "held", text.as_bytes()).is_err(), "a block whose characters are not the row's is refused");
    // a table that stops short of the file: its last row removed, every row left whole and right
    let short = tsv_of("held", &names[..2], &blocks[..2]);
    assert!(kl::blocks(&short, "held", blocks[..2].concat().as_bytes()).is_ok(), "the two rows fit their own two blocks");
    assert!(kl::blocks(&short, "held", text.as_bytes()).is_err(), "blocks that end before the file are refused");
}

// Test 6. The table's counts never include a byte of the held text.
#[test]
fn held_never_counted() {
    let (blocks, _) = made(51, 30);
    let train: String = blocks.concat();
    let held = verses(&GREEK, 99, 20, " ");
    assert!(kl::count_train(held.as_bytes(), held.as_bytes(), 8).is_err(), "the held text is refused");
    let t = kl::count_train(train.as_bytes(), held.as_bytes(), 8).unwrap();
    for (l, lev) in t.levels.iter().enumerate() {
        assert_eq!(lev.total.iter().sum::<u64>(), (train.len() - l) as u64, "the counts at length {l} are the training text's");
    }
}

// Test 7. The line's bits and standard error are the row's formulas, formed here in the test's own arithmetic.
#[test]
fn line_formulas() {
    let sums = [
        Sum { start: 0, chars: 30, bits: 61.5 },
        Sum { start: 40, chars: 25, bits: 70.25 },
        Sum { start: 70, chars: 41, bits: 66.0 },
        Sum { start: 120, chars: 12, bits: 40.125 },
    ];
    let c: f64 = 30.0 + 25.0 + 41.0 + 12.0;
    let b = (61.5 + 70.25 + 66.0 + 40.125) / c;
    let dev = [61.5 - b * 30.0, 70.25 - b * 25.0, 66.0 - b * 41.0, 40.125 - b * 12.0];
    let ss: f64 = dev.iter().map(|x| x * x).sum();
    let se = (4.0 / 3.0 * ss).sqrt() / c;
    assert_eq!(kl::line("cut8", "Greek", &sums), format!("KL cut8 Greek: chars 108 windows 4 bits {b:.6} se {se:.6}"));
    let (cc, n, bb, s) = kl::stats(&sums);
    assert_eq!((cc, n), (108, 4));
    assert!((bb - b).abs() <= 4.0 * f64::EPSILON * b, "B {bb} against {b}");
    assert!((s - se).abs() <= 64.0 * f64::EPSILON * se, "se {s} against {se}");
}

// Test 8. The two files read back give the bits of the table in memory, bit for bit.
#[test]
fn files_read_back() {
    let train: String = made(61, 400).0.concat();
    let t = kl::count_train(train.as_bytes(), b"held", 8).unwrap();
    let whole = ncost::build(&t, usize::MAX).unwrap().built;
    let budget = whole.plain_bytes + whole.first_bytes / 2;
    let built = ncost::build(&t, budget).unwrap().built;
    assert!(built.m > 0, "the cut removes contexts");
    let first = ntable::pack(&built.kq.first, built.kq.c);
    let plain = ntable::pack(&built.kq.plain, built.kq.plain.order());
    assert_eq!(first.len() + plain.len(), built.first_bytes + built.plain_bytes);
    assert!(first.len() + plain.len() <= budget);
    let back = KqFiles::open(first, plain).unwrap();
    let (blocks, _) = made(71, 40);
    for b in &blocks {
        let wins = kl::windows(b);
        let mem = kl::window_sums(&built.kq, b.as_bytes(), &wins, false);
        let files = kl::window_sums(&back, b.as_bytes(), &wins, false);
        assert_eq!(mem.len(), files.len());
        for (x, y) in mem.iter().zip(&files) {
            assert_eq!((x.start, x.chars, x.bits.to_bits()), (y.start, y.chars, y.bits.to_bits()));
        }
    }
}

// Test 9. The per-window file holds each window's start, counted characters and bits, the bits as the f64 itself: each
// line read back gives the Sum bit for bit. The bits are chosen so that no f32 holds them (each differs from its f32
// rounding), and a start and a count past 2^24.
#[test]
fn win_text_round_trip() {
    let sums = [
        Sum { start: 0, chars: 30, bits: 0.1 },
        Sum { start: 129, chars: 41, bits: 61.5 + f64::EPSILON * 64.0 },
        Sum { start: 16_777_217, chars: 16_777_219, bits: std::f64::consts::PI * 100.0 },
        Sum { start: 300, chars: 1, bits: 1.0 / 3.0 },
    ];
    for s in &sums {
        assert_ne!((s.bits as f32) as f64, s.bits, "the test's bits are not an f32's");
    }
    let text = kl::win_text(&sums);
    assert!(text.ends_with('\n'));
    let back: Vec<Sum> = text
        .lines()
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            assert_eq!(f.len(), 3, "three fields: {l:?}");
            Sum { start: f[0].parse().unwrap(), chars: f[1].parse().unwrap(), bits: f[2].parse().unwrap() }
        })
        .collect();
    assert_eq!(back.len(), sums.len());
    for (x, y) in sums.iter().zip(&back) {
        assert_eq!((x.start, x.chars, x.bits.to_bits()), (y.start, y.chars, y.bits.to_bits()));
    }
}

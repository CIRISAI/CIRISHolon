//! D1's walk (`src/d1.rs`): a made excerpt walked to exact bytes and counts; every entry once, formed again by this
//! file's own pass over the source; UTF-8 with no carriage return and no byte-order mark; one digest for two runs;
//! the source's digest checked; the sampler's expected cover against a count made here.
//!
//! The real source is read from the path in `D1_SOURCE`; the test that needs it prints that it was not given and
//! returns.

use holon_reason_train::d1::{self, Counts};
use holon_reason_train::sha256;

/// The excerpt's lines, joined with CR LF, a byte-order mark before them and no line feed after the last.
const LINES: &[&str] = &[
    "The Project Gutenberg EBook of Webster's Unabridged Dictionary, by Various",
    "",
    "Title: Webster's Unabridged Dictionary",
    "",
    "*** START OF THIS PROJECT GUTENBERG EBOOK WEBSTER'S UNABRIDGED DICTIONARY ***",
    "",
    "Produced by Graham Lawrence",
    "",
    // 8: a form block over two lines; Webster's marks and a tab inside a definition.
    "AARD-VARK",
    "Aard\"-vark`, n. Etym: [D., earth-pig.]",
    "(Zo\u{f6}l.)",
    "",
    "Defn: An edentate mammal,\tof the genus Orycteropus, related to the Ab\"a*cus",
    "of nothing.",
    "",
    // 15: a headword line of two forms; a citation in its own paragraph; a note.
    "AARONIC; AARONICAL",
    "Aa*ron\"ic, Aa*ron\"ic*al, a.",
    "",
    "Defn: Pertaining to Aaron, the first high priest of the Jews.",
    "",
    "The Aaronic priesthood. Milman.",
    "",
    "Note: A note that is left out.",
    "",
    // 24: numbered senses, a sense heading and its Defn, a run-on line, a lettered sense after it.
    "ABACK",
    "A*back\", adv. Etym: [Pref. a- + back.]",
    "",
    "1. Toward the back or rear; backward.",
    "",
    "2. (Naut.)",
    "",
    "Defn: Backward against the mast.",
    " -- A*back\"ward, adv. Backward.",
    "(b) To be suddenly checked.",
    "",
    // 35: a homograph; then a letter's divider, which is no headword.
    "ABACK",
    "Ab\"ack, n.",
    "",
    "Defn: An abacus. [Obs.]",
    "",
    // 40: two Defn: paragraphs; marks with no letter on one side, which stay; a line of three digits and a full
    // stop, which is no sense mark; a capital line with two spaces in a row, which is no headword; a Syn: block.
    "ABACUS",
    "Ab\"a*cus, n.; pl. E. Abacuses; L. Abaci. Etym: [L. abacus.]",
    "123. Not a sense: three digits, in the form paragraph.",
    "",
    "Defn: A table for \"counting\" with beads* and a `slate`.",
    "",
    "Defn: (Arch.) The uppermost member of a capital.",
    "",
    "ROMAN  NUMERALS",
    "I, V, X, L, C, D, M.",
    "",
    "Syn: -- Counter.",
    "",
    "B",
    "",
    // 55: a headword continued on a second line; a synonym block with a numbered line inside it.
    "BRAHMANIC; BRAHMANICAL;",
    "BRAHMIN-ICAL",
    "Brah*man\"ic, -ic*al, a.",
    "",
    "Defn: Of or pertaining to the Brahmans.",
    "",
    "Syn. -- Priestly.",
    "1. Not a sense, inside the synonyms.",
    "",
    // 64: a definition with a citation on its lines; the next headword with no blank line before it.
    "CANARY",
    "Ca*na\"ry, n.",
    "",
    "Defn: A wine made in the Canary Islands. With his",
    "feet. Shak.",
    "CANARY BIRD",
    "Ca*na\"ry bird`. (Zo\u{f6}l.)",
    "",
    "Defn: A small singing bird.",
    "",
    // 74: an entry with no definition.
    "GROUNDSILL",
    "Ground\"sill`",
    "",
    "Defn:",
    "",
    // 79: lettered senses inside the form paragraph, one indented.
    "ZYMOSIS",
    "Zy*mo\"sis, n. Etym: [NL.] (Med.)",
    "(a) A fermentation.",
    " (b) A zymotic disease. [R.]",
    "",
    // 84: the last entry, cut at the file's end with no line feed.
    "ZYTHUM",
    "Zy\"thum, n.",
    "",
    "Defn: A kind of ancient malt beverage. [Written also zythem.]",
];

const EXPECTED: &str = "aard-vark: An edentate mammal, of the genus Orycteropus, related to the Abacus of nothing.\n\
aaronic; aaronical: Pertaining to Aaron, the first high priest of the Jews.\n\
aback: 1. Toward the back or rear; backward. 2. (Naut.) Backward against the mast. (b) To be suddenly checked.\n\
aback: An abacus. [Obs.]\n\
abacus: A table for \"counting\" with beads* and a `slate`. (Arch.) The uppermost member of a capital.\n\
brahmanic; brahmanical; brahmin-ical: Of or pertaining to the Brahmans.\n\
canary: A wine made in the Canary Islands. With his feet. Shak.\n\
canary bird: A small singing bird.\n\
zymosis: (a) A fermentation. (b) A zymotic disease. [R.]\n\
zythum: A kind of ancient malt beverage. [Written also zythem.]\n";

fn excerpt() -> Vec<u8> {
    let mut v = vec![0xEF, 0xBB, 0xBF];
    v.extend_from_slice(LINES.join("\r\n").as_bytes());
    v
}

fn len_of(idx: &[usize]) -> usize {
    idx.iter().map(|&i| LINES[i].len()).sum()
}

#[test]
fn excerpt_walk_is_exact() {
    let (out, c) = d1::walk(&excerpt()).unwrap();
    assert_eq!(String::from_utf8(out.clone()).unwrap(), EXPECTED);
    let want = Counts {
        bom_removed: 1,
        crs_removed: LINES.len() - 1,
        lines: LINES.len(),
        header_lines: 8,
        header_bytes: len_of(&[0, 1, 2, 3, 4, 5, 6, 7]),
        headword_lines: 11,
        headwords_without_blank_before: 1,
        headword_continuations: 1,
        entries_no_definition: 1,
        entries_kept: 10,
        definition_blocks: 11,
        sense_blocks: 5,
        form_blocks: 11,
        runon_blocks: 1,
        note_blocks: 1,
        synonym_blocks: 2,
        other_blocks: 3,
        form_bytes: len_of(&[9, 10, 16, 25, 36, 41, 42, 57, 65, 70, 75, 80, 85]),
        runon_bytes: len_of(&[32]),
        note_bytes: len_of(&[22]),
        synonym_bytes: len_of(&[51, 61, 62]),
        other_bytes: len_of(&[20, 48, 49, 53]),
        marks_runs_deleted: 2,
        marks_chars_deleted: 2,
        out_bytes: EXPECTED.len(),
        out_chars: EXPECTED.chars().count(),
    };
    assert_eq!(c, want);
}

/// This file's own pass: the headword lines of `src` by the module's stated rule, written again here over bytes,
/// each with the lower-cased headword and whether its body holds a `Defn:` line with text after the marker.
fn second_pass(src: &[u8]) -> Vec<(String, bool)> {
    let src = src.strip_prefix(&[0xEFu8, 0xBB, 0xBF][..]).unwrap_or(src);
    let text = std::str::from_utf8(src).unwrap();
    let lines: Vec<&str> = text.split("\r\n").collect();
    let blank = |i: usize| lines[i].bytes().all(|b| b == b' ' || b == b'\t');
    let caps = |s: &str| {
        let mut up = false;
        for ch in s.chars() {
            if ch.is_lowercase() {
                return false;
            }
            up |= ch.is_uppercase();
        }
        up
    };
    let mut found: Vec<(usize, usize)> = Vec::new(); // (headword line, first body line)
    let mut i = 0;
    while i + 1 < lines.len() {
        let l = lines[i];
        let mut head = caps(l) && !l.contains("  ") && !blank(i + 1);
        if head && i > 0 && !blank(i - 1) {
            let first = l.split(';').next().unwrap().trim_matches([' ', '\t']);
            let next: String = lines[i + 1].replace(['"', '*', '`'], "").to_uppercase();
            head = next.starts_with(first);
        }
        if head {
            let cont = i + 2 < lines.len() && caps(lines[i + 1]) && !blank(i + 2);
            found.push((i, i + 1 + cont as usize));
            i += 1 + cont as usize;
        } else {
            i += 1;
        }
    }
    let mut out = Vec::new();
    for (k, &(h, b)) in found.iter().enumerate() {
        let end = found.get(k + 1).map_or(lines.len(), |f| f.0);
        let mut word = lines[h..b].join(" ").to_lowercase();
        word = word.split([' ', '\t']).filter(|w| !w.is_empty()).collect::<Vec<_>>().join(" ");
        let has_defn = lines[b..end].iter().any(|l| l.strip_prefix("Defn:").is_some_and(|r| !r.trim().is_empty()));
        out.push((word, has_defn));
    }
    out
}

/// Every line of the walk is one entry of the source, in order, each once; the entries not walked hold no `Defn:`
/// with text; the count of lines is the count of entries kept.
fn each_once(src: &[u8], walk: &[u8], c: &Counts) {
    let heads = second_pass(src);
    assert_eq!(heads.len(), c.headword_lines, "headword lines formed again");
    let text = std::str::from_utf8(walk).unwrap();
    let lines: Vec<&str> = text.split_terminator('\n').collect();
    assert_eq!(lines.len(), c.entries_kept, "one line an entry kept");
    let mut j = 0;
    let mut missing = 0;
    for (word, has_defn) in &heads {
        if j < lines.len() && lines[j].starts_with(&format!("{word}: ")) {
            j += 1;
        } else {
            assert!(!has_defn, "entry {word} holds a Defn: and is not walked at line {}", j + 1);
            missing += 1;
        }
    }
    assert_eq!(j, lines.len(), "walk line {} matches no entry in order", j + 1);
    assert_eq!(missing, c.entries_no_definition);
    assert_eq!(heads.len() - missing, lines.len());
}

fn clean(walk: &[u8]) {
    assert!(std::str::from_utf8(walk).is_ok(), "the walk is UTF-8");
    assert!(!walk.contains(&b'\r'), "no carriage return");
    assert!(!walk.windows(3).any(|w| w == [0xEF, 0xBB, 0xBF]), "no byte-order mark");
    assert_eq!(walk.last(), Some(&b'\n'));
}

#[test]
fn excerpt_each_entry_once() {
    let src = excerpt();
    let (out, c) = d1::walk(&src).unwrap();
    each_once(&src, &out, &c);
    clean(&out);
}

#[test]
fn two_runs_one_digest() {
    let src = excerpt();
    let a = sha256::hex(&d1::walk(&src).unwrap().0);
    let b = sha256::hex(&d1::walk(&src).unwrap().0);
    assert_eq!(a, b);
}

#[test]
fn source_digest_is_checked() {
    let src = excerpt();
    let right = sha256::hex(&src);
    assert!(d1::walk_checked(&src, &right).is_ok());
    let wrong = sha256::hex(b"not the source");
    let e = d1::walk_checked(&src, &wrong).unwrap_err();
    assert!(e.contains("sha256"), "{e}");
    let mut one_off = src.clone();
    *one_off.last_mut().unwrap() ^= 1;
    assert!(d1::walk_checked(&one_off, &right).is_err());
}

/// D1's converter walks D1's source alone: a digest given other than D1's is refused before any byte is read, and a
/// source of another length is refused under D1's digest.
#[test]
fn only_d1_source_is_walked() {
    let src = excerpt();
    let e = d1::walk_source(&src, &sha256::hex(&src)).unwrap_err();
    assert!(e.contains("is not D1's source"), "{e}");
    let e = d1::walk_source(&src, &d1::SOURCE_SHA256.to_uppercase()).unwrap_err();
    assert!(e.contains("is not D1's source"), "{e}");
    let e = d1::walk_source(&src, d1::SOURCE_SHA256).unwrap_err();
    assert!(e.contains("bytes, D1's source is"), "{e}");
}

#[test]
fn lone_carriage_return_and_controls_refused() {
    assert!(d1::walk(b"A\r\nA, n.\r\n\r\nDefn: a\rb").is_err());
    assert!(d1::walk(b"A\r\nA, n.\r\n\r\nDefn: a\x07b").is_err());
    assert!(d1::walk(b"A\r\nA, n.\r\n\r\nDefn: a\tb").is_ok());
}

/// The expected cover against a count made here: one window reads exactly `n` bytes; for two windows the expected
/// count is summed over every pair of starts.
#[test]
fn expected_cover_counts() {
    let (len, n) = (60usize, 5usize);
    let m = len - 4 * n;
    // Each of the 60 terms is under 1 and formed by exp_m1 and ln_1p within a few units of 2^-52 (four allowed),
    // and the sum adds one rounding a term: the bound is 60 x 5 units of 2^-52.
    let tol = 60.0 * 5.0 * f64::EPSILON;
    assert!((d1::expected_cover(len, n, 1) - n as f64).abs() < tol);
    let mut total = 0u64;
    for a in 0..m {
        for b in 0..m {
            let mut seen = vec![false; len];
            for p in a..a + n {
                seen[p] = true;
            }
            for p in b..b + n {
                seen[p] = true;
            }
            total += seen.iter().filter(|&&s| s).count() as u64;
        }
    }
    let want = total as f64 / (m * m) as f64;
    assert!((d1::expected_cover(len, n, 2) - want).abs() < tol, "{} {}", d1::expected_cover(len, n, 2), want);
}

#[test]
fn real_source_walk() {
    let Ok(path) = std::env::var("D1_SOURCE") else {
        println!("D1_SOURCE not given: the real source's walk is not checked in this run");
        return;
    };
    let src = std::fs::read(&path).unwrap();
    assert_eq!(src.len(), d1::SOURCE_LEN);
    let (out, c) = d1::walk_source(&src, d1::SOURCE_SHA256).unwrap();
    // Every rule's count on the source, as the module's doc comment states them.
    let want = Counts {
        bom_removed: 1,
        crs_removed: 973_897,
        lines: 973_898,
        header_lines: 27,
        header_bytes: 537,
        headword_lines: 113_505,
        headwords_without_blank_before: 2,
        headword_continuations: 3,
        entries_no_definition: 4,
        entries_kept: 113_501,
        definition_blocks: 102_760,
        sense_blocks: 69_864,
        form_blocks: 113_505,
        runon_blocks: 16_230,
        note_blocks: 3_557,
        synonym_blocks: 3_261,
        other_blocks: 526,
        form_bytes: 5_438_403,
        runon_bytes: 1_574_639,
        note_bytes: 1_353_499,
        synonym_bytes: 600_320,
        other_bytes: 65_726,
        marks_runs_deleted: 1_603,
        marks_chars_deleted: 1_607,
        out_bytes: d1::WALK_LEN,
        out_chars: d1::WALK_CHARS,
    };
    assert_eq!(c, want);
    assert_eq!(out.len(), d1::WALK_LEN);
    assert_eq!(c.out_chars, d1::WALK_CHARS);
    assert_eq!(c.entries_kept, d1::WALK_ENTRIES);
    assert_eq!(sha256::hex(&out), d1::WALK_SHA256);
    assert_eq!(sha256::hex(&d1::walk(&src).unwrap().0), d1::WALK_SHA256, "a second run");
    clean(&out);
    each_once(&src, &out, &c);
    println!("D1 walk: {} entries, {} bytes, sha256 {}", c.entries_kept, out.len(), d1::WALK_SHA256);
}

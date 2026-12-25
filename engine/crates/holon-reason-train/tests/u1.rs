//! U1's text, its windows and its count (`src/u1.rs`), on made files and on the real source when it is on the
//! machine (`/home/user/data/bible`, or `U1_BIBLE_DIR`).

use holon_reason_train::code3;
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::sha256;
use holon_reason_train::u1::*;
use std::path::PathBuf;

const NAMES: [&str; 7] = ["English", "Greek", "Russian", "Hebrew", "Arabic", "Hindi", "Chinese"];

fn seg(id: &str, t: &str) -> Seg {
    Seg { id: id.to_string(), text: Some(t.to_string()) }
}

fn closed(id: &str) -> Seg {
    Seg { id: id.to_string(), text: None }
}

// ---------------------------------------------------------------- the reader

#[test]
fn reader_takes_segs_and_resolves_entities() {
    let x = "<?xml version=\"1.0\" ?>\n<cesDoc>\n<segmentation>\nby verse\n</segmentation>\n<body>\n\
             <seg id=\"b.GEN.1.1\" type=\"verse\">\n\t\tsaid &quot;go&quot; &amp; &lt;went&gt; &apos;x&apos; &#65;&#x42;\n\t</seg>\n\
             <seg id=\"b.GEN.1.2\" type=\"verse\"/>\n<seg id=\"b.1JN.10.22\" type=\"verse\">two</seg>\n</body></cesDoc>\n";
    let s = read_segs(x.as_bytes()).unwrap();
    assert_eq!(
        s,
        vec![
            seg("b.GEN.1.1", "\n\t\tsaid \"go\" & <went> 'x' AB\n\t"),
            closed("b.GEN.1.2"),
            seg("b.1JN.10.22", "two"),
        ]
    );
}

#[test]
fn reader_refuses() {
    let ok = |body: &str| format!("<?xml version=\"1.0\" ?>\n<cesDoc>{body}</cesDoc>");
    for (what, body) in [
        ("doctype", "<!DOCTYPE cesDoc><seg id=\"b.GEN.1.1\" type=\"verse\">a</seg>"),
        ("entity", "<!ENTITY x \"y\"><seg id=\"b.GEN.1.1\" type=\"verse\">a</seg>"),
        ("nested", "<seg id=\"b.GEN.1.1\" type=\"verse\">a <i>b</i></seg>"),
        ("unknown entity", "<seg id=\"b.GEN.1.1\" type=\"verse\">a &nbsp; b</seg>"),
        ("bare amp", "<seg id=\"b.GEN.1.1\" type=\"verse\">a & b</seg>"),
        ("twice", "<seg id=\"b.GEN.1.1\" type=\"verse\">a</seg><seg id=\"b.GEN.1.1\" type=\"verse\">b</seg>"),
        ("id form", "<seg id=\"b.GEN.1\" type=\"verse\">a</seg>"),
        ("no id", "<seg type=\"verse\">a</seg>"),
        ("id of another first part", "<seg id=\"x.GEN.1.1\" type=\"verse\">a</seg>"),
        ("bare seg", "<seg>a</seg>"),
        ("bare self-closing seg", "<seg/>"),
        ("seg in capitals", "<SEG id=\"b.GEN.1.1\" type=\"verse\">a</SEG>"),
        ("seg in capitals, self-closing", "<SEG id=\"b.GEN.1.1\"/>"),
        ("seg in mixed case", "<Seg id=\"b.GEN.1.1\" type=\"verse\">a</Seg>"),
        ("an attribute that ends in id", "<seg xid=\"b.GEN.1.1\" type=\"verse\">a</seg>"),
    ] {
        assert!(read_segs(ok(body).as_bytes()).is_err(), "{what} was not refused");
    }
    assert!(read_segs(&[0xff, 0xfe]).is_err(), "not UTF-8 was not refused");
    // the attribute named exactly id is taken, after another that ends in id; a tag that only starts with seg is not a seg
    let segs = read_segs(ok("<segment/><seg xid=\"b.EXO.1.1\" id=\"b.GEN.1.1\" type=\"verse\">a</seg>").as_bytes()).unwrap();
    assert_eq!(segs.len(), 1);
    assert_eq!(segs[0].id, "b.GEN.1.1");
}

#[test]
fn cleaning() {
    assert_eq!(clean("\n\t\tIn the  beginning,\tGod \n", false), "In the beginning, God");
    assert_eq!(clean("a 〔b〕 c\u{3000}d", false), "a 〔b〕 c d");
    assert_eq!(clean("起 初 〔注 释〕神\u{3000}创 造", true), "起初神创造");
    assert_eq!(clean("起初〔未 完", true), "起初");
    assert_eq!(clean("مرحبا\u{200F} \u{200E} عالم\u{200E}", false), "مرحبا عالم");
    assert_eq!(clean(" \u{200F}\t\n", false), "");
    assert_eq!(clean("〔注〕", true), "");
}

// ---------------------------------------------------------------- the rule

/// Seven made files. Greek lacks b.GEN.1.3, Russian's b.GEN.1.4 is self-closing, Hebrew's b.GEN.1.5 holds U+FFFD,
/// Hindi's b.GEN.1.6 is white space alone, so b.GEN.1.3 to 1.6 are dropped; b.JOH.1.1 and 1.2 are John.
fn made() -> Vec<(&'static str, Vec<Seg>)> {
    let ids = ["b.GEN.1.1", "b.GEN.1.2", "b.GEN.1.3", "b.GEN.1.4", "b.GEN.1.5", "b.GEN.1.6", "b.JOH.1.1", "b.JOH.1.2", "b.REV.1.1"];
    let mut out = Vec::new();
    for name in NAMES {
        let mut v = Vec::new();
        for id in ids {
            let t = match (name, id) {
                ("Greek", "b.GEN.1.3") => continue,
                ("Russian", "b.GEN.1.4") => {
                    v.push(closed(id));
                    continue;
                }
                ("Hebrew", "b.GEN.1.5") => "bad \u{FFFD} char".to_string(),
                ("Hindi", "b.GEN.1.6") => " \n\t ".to_string(),
                ("English", _) => format!("\n\t {id}  says 〔note〕\u{200E} x \n"),
                ("Chinese", _) => format!("中 文 〔注〕{id}\u{3000}字"),
                ("Greek", _) => format!("ἐν ἀρχῇ {id}"),
                _ => format!("{name} {id}"),
            };
            v.push(seg(id, &t));
        }
        out.push((name, v));
    }
    out
}

fn verse(name: &str, id: &str) -> String {
    match name {
        "English" => format!("{id} says 〔note〕 x"),
        "Chinese" => format!("中文{id}字"),
        "Greek" => format!("ἐν ἀρχῇ {id}"),
        _ => format!("{name} {id}"),
    }
}

#[test]
fn rule_on_made_files() {
    let b = build(&made(), 1_000_000);
    let train_ids = ["b.GEN.1.1", "b.GEN.1.2", "b.REV.1.1"];
    let held_ids = ["b.JOH.1.1", "b.JOH.1.2"];
    let mut train = String::new();
    let mut held = String::new();
    for name in NAMES {
        for id in train_ids {
            train += &verse(name, id);
            train.push('\n');
        }
    }
    for name in NAMES {
        for id in held_ids {
            held += &verse(name, id);
            held.push('\n');
        }
    }
    assert_eq!(b.train, train);
    assert_eq!(b.held, held);
    assert_eq!((b.kept, b.held_ids, b.train_list), (5, 2, 3));
    assert!(!b.train.contains("JOH"), "John in the training text");
    // the blocks, formed again here from the expected verses
    let mut off = 0;
    for (k, name) in NAMES.iter().enumerate() {
        let text: String = train_ids.iter().map(|id| verse(name, id) + "\n").collect();
        let blk = &b.blocks[k];
        assert_eq!((blk.file, blk.script.as_str(), blk.offset), ("train", *name, off));
        assert_eq!((blk.bytes, blk.chars, blk.verses, blk.last.as_str()), (text.len(), text.chars().count(), 3, "b.REV.1.1"));
        assert_eq!(&b.train[off..off + blk.bytes], text);
        off += text.len();
    }
    let mut off = 0;
    for (k, name) in NAMES.iter().enumerate() {
        let text: String = held_ids.iter().map(|id| verse(name, id) + "\n").collect();
        let blk = &b.blocks[7 + k];
        assert_eq!((blk.file, blk.offset, blk.bytes, blk.chars, blk.verses), ("held", off, text.len(), text.chars().count(), 2));
        off += text.len();
    }
    let tsv = blocks_tsv(&b.blocks);
    assert_eq!(tsv.lines().count(), 15);
    assert_eq!(tsv.lines().nth(1).unwrap(), format!("train\tEnglish\t0\t{}\t{}\t3\tb.REV.1.1", b.blocks[0].bytes, b.blocks[0].chars));
}

#[test]
fn balance_counts_characters() {
    // every script: five verses of five two-byte characters; a verse with its line feed is 6 characters, 11 bytes
    let ids = ["b.GEN.1.1", "b.GEN.1.2", "b.GEN.1.3", "b.GEN.1.4", "b.GEN.1.5"];
    let files: Vec<(&str, Vec<Seg>)> = NAMES.iter().map(|&n| (n, ids.iter().map(|id| seg(id, "αβγδε")).collect())).collect();
    for (budget, want) in [(18, 3), (17, 2), (30, 5), (5, 0)] {
        let b = build(&files, budget);
        for blk in &b.blocks[..7] {
            assert_eq!((blk.verses, blk.chars, blk.bytes), (want, 6 * want, 11 * want), "budget {budget}, {}", blk.script);
            assert!(blk.chars <= budget);
        }
    }
}

#[test]
fn balance_takes_verses_from_the_start_and_stops() {
    // a long verse (11 characters with its line feed) ahead of short ones (3): at a budget of 10 the script stops at
    // the long verse and takes the two before it; a balance that skips it and goes on would take the later ones too
    let ids = ["b.GEN.1.1", "b.GEN.1.2", "b.GEN.1.3", "b.GEN.1.4", "b.GEN.1.5"];
    let texts = ["ab", "cd", "0123456789", "ef", "gh"];
    let files: Vec<(&str, Vec<Seg>)> =
        NAMES.iter().map(|&n| (n, ids.iter().zip(texts).map(|(id, t)| seg(id, t)).collect())).collect();
    let b = build(&files, 10);
    for blk in &b.blocks[..7] {
        assert_eq!((blk.verses, blk.chars, blk.last.as_str()), (2, 6, "b.GEN.1.2"), "{}", blk.script);
    }
    assert_eq!(b.train, "ab\ncd\n".repeat(7));
}

#[test]
#[should_panic(expected = "too short")]
fn the_code_sampler_refuses_a_short_stream() {
    code_start(4 * 129 - 1, 129, &mut SplitMix64(1));
}

#[test]
fn the_code_sampler_at_the_shortest_stream() {
    for len in [4 * 129, 4 * 129 + 1, 4 * 129 + 2] {
        assert_eq!(code_start(len, 129, &mut SplitMix64(7)), 0);
    }
    assert_eq!(code_start(4 * 129 + 3, 129, &mut SplitMix64(9)), 0);
}

#[test]
fn a_digest_is_checked() {
    let dir = std::env::temp_dir().join(format!("u1_digest_{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    for s in &SCRIPTS {
        std::fs::write(dir.join(s.file), "<cesDoc><seg id=\"b.GEN.1.1\" type=\"verse\">a</seg></cesDoc>").unwrap();
    }
    let r = read_sources(&dir);
    let r2 = build_from_dir(&dir);
    std::fs::remove_dir_all(&dir).unwrap();
    let e = r.err().expect("files of another digest were read");
    assert!(e.contains("sha256"), "{e}");
    assert!(r2.is_err());
}

// ---------------------------------------------------------------- the windows and the count

/// Checks a layout by its own count: every character but the first counted once, each counted character's
/// predictions exactly the predictions of its symbols, no symbol predicted for two counted characters, every
/// window starting on a character, inside the stream, and at the last character counted in the window before.
fn check_layout(lens: &[usize], w: usize, avail: usize) -> Vec<Window> {
    let wins = layout(lens, w, avail);
    let mut offs = vec![0usize];
    for &l in lens {
        offs.push(offs.last().unwrap() + l);
    }
    let mut counted = vec![0usize; lens.len()];
    let mut used = vec![0usize; avail];
    let mut prev_last: Option<usize> = None;
    for win in &wins {
        let k = offs.iter().position(|&o| o == win.start).expect("a window off a character");
        assert!(k < lens.len());
        if let Some(p) = prev_last {
            assert_eq!(k, p, "the window does not start at the last character counted before it");
        }
        assert_eq!(win.len, (w + 1).min(avail - win.start));
        for (i, r) in &win.chars {
            assert!(*i > k, "the window's own first character is counted");
            counted[*i] += 1;
            assert_eq!(r.len(), lens[*i]);
            for j in r.clone() {
                assert!(j < win.len - 1, "prediction {j} outside the window's {} predictions", win.len - 1);
                let sym = win.start + j + 1;
                assert!(sym >= offs[*i] && sym < offs[*i + 1], "prediction {j} is not of character {i}");
                used[sym] += 1;
            }
        }
        prev_last = win.chars.last().map(|c| c.0);
    }
    if !lens.is_empty() {
        assert_eq!(counted[0], 0);
    }
    for (i, &c) in counted.iter().enumerate().skip(1) {
        assert_eq!(c, 1, "character {i} counted {c} times");
    }
    assert!(used.iter().all(|&u| u <= 1), "a prediction used twice");
    wins
}

fn made_lens(n: usize, seed: u64) -> Vec<usize> {
    let mut r = SplitMix64(seed);
    (0..n).map(|_| 1 + r.below(4) as usize).collect()
}

#[test]
fn every_character_counted_once() {
    let w = 128;
    let mut cases: Vec<Vec<usize>> = vec![
        vec![4; 200],                 // a run of 4-byte characters
        vec![1; 129],                 // exactly one window
        vec![3; 43],                  // the code: exactly one window of 129 symbols
        vec![2; 20],                  // shorter than a window
        vec![1, 4],                   // two characters
        vec![4, 4, 4, 1, 1, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 1, 2, 3],
        vec![3; 1000],
        vec![1; 1000],
    ];
    for s in 0..20 {
        cases.push(made_lens(50 + 97 * s as usize, s));
    }
    let mut runs = vec![1usize; 300];
    runs.extend(vec![4usize; 300]);
    runs.extend(vec![1usize; 3]);
    cases.push(runs);
    for lens in &cases {
        let total: usize = lens.iter().sum();
        // the block alone, and the block followed by more of the stream
        let a = check_layout(lens, w, total);
        let b = check_layout(lens, w, total + 1000);
        assert!(!a.is_empty() && !b.is_empty());
    }
    // a block of exactly one window gives one window, counting all but the first character
    let one = layout(&vec![1; 129], 128, 129);
    assert_eq!(one.len(), 1);
    assert_eq!(one[0].chars.len(), 128);
    assert!(layout(&[3], 128, 3).is_empty());
    // a short window
    check_layout(&made_lens(400, 99), 8, 2000);
}

#[test]
fn one_nat_a_symbol_gives_the_mean_symbols_a_character() {
    for (seed, lens) in [(0u64, made_lens(5000, 7)), (1, vec![3; 777]), (2, vec![4; 300]), (3, vec![2; 20])] {
        let total: usize = lens.iter().sum();
        let wins = check_layout(&lens, 128, total + 500);
        let nats: Vec<Vec<f64>> = wins.iter().map(|w| vec![1.0; w.len - 1]).collect();
        let got = bits_per_char(&wins, &nats);
        let want = (total - lens[0]) as f64 / (lens.len() - 1) as f64 / std::f64::consts::LN_2;
        // the two sums add the same whole numbers in f64, exactly; the one rounding is each side's two divisions
        assert!((got - want).abs() <= 4.0 * f64::EPSILON * want, "case {seed}: {got} against {want}");
    }
}

#[test]
fn bits_read_the_counted_predictions() {
    // a predictor that charges symbol position p of the stream (p + 1) nats: the sum over the counted characters
    // is the sum of p + 1 over every symbol of characters 1 .. n, formed here
    let lens = made_lens(3000, 11);
    let total: usize = lens.iter().sum();
    let wins = check_layout(&lens, 128, total);
    let nats: Vec<Vec<f64>> = wins.iter().map(|w| (0..w.len - 1).map(|j| (w.start + j + 1 + 1) as f64).collect()).collect();
    let got = bits_per_char(&wins, &nats);
    let s: u64 = (lens[0]..total).map(|p| p as u64 + 1).sum();
    let want = s as f64 / std::f64::consts::LN_2 / (lens.len() - 1) as f64;
    assert!((got - want).abs() <= 4.0 * f64::EPSILON * want, "{got} against {want}");
}

#[test]
fn the_code_sampler_starts_on_a_character() {
    for len in [3 * 1000, 3 * 1000 + 1, 3 * 5000 + 2, 3 * 777] {
        let mut r = SplitMix64(42 + len as u64);
        let mut r2 = SplitMix64(42 + len as u64);
        let stream: Vec<u8> = (0..len).map(|i| (i % 3) as u8).collect();
        for _ in 0..2000 {
            let n = 129;
            let a = code_start(len, n, &mut r);
            assert_eq!(a % 3, 0);
            assert!(a + n <= len && a < len - 4 * n, "start {a} of {len}");
            let w = draw_code(&stream, n, &mut r2);
            assert_eq!(w[0], 0, "a window off a character");
        }
    }
}

#[test]
fn layout_counts_the_code_and_utf8_of_one_text() {
    let s = "In ἀρχῇ 中文 𝄞 end";
    let u = utf8_lens(s);
    let c = code_lens(s);
    assert_eq!(u.iter().sum::<usize>(), s.len());
    assert_eq!(c.iter().sum::<usize>(), code3::encode_str(s).len());
    check_layout(&u, 8, s.len());
    check_layout(&c, 8, 3 * s.chars().count());
}

// ---------------------------------------------------------------- the real source

#[test]
fn real_source_gives_the_pins() {
    let dir = PathBuf::from(std::env::var("U1_BIBLE_DIR").unwrap_or_else(|_| "/home/user/data/bible".into()));
    if !dir.join("English.xml").exists() {
        println!("U1: the source is not in {}: the pins are not read", dir.display());
        return;
    }
    let b = build_from_dir(&dir).unwrap();
    let tsv = blocks_tsv(&b.blocks);
    assert_eq!((b.kept, b.held_ids), (KEPT_IDS, HELD_IDS));
    assert_eq!((b.train.len(), sha256::hex(b.train.as_bytes()).as_str()), (TRAIN_LEN, TRAIN_SHA256));
    assert_eq!((b.held.len(), sha256::hex(b.held.as_bytes()).as_str()), (HELD_LEN, HELD_SHA256));
    assert_eq!((tsv.len(), sha256::hex(tsv.as_bytes()).as_str()), (BLOCKS_LEN, BLOCKS_SHA256));
    for blk in &b.blocks[..7] {
        assert!(blk.chars <= BUDGET && blk.chars > BUDGET - 1000, "{} {}", blk.script, blk.chars);
    }
    assert!(!b.train.lines().any(|l| l.is_empty()));
    // every held-out block's characters are counted once on the code and on UTF-8
    for blk in &b.blocks[7..] {
        let text = &b.held[blk.offset..blk.offset + blk.bytes];
        check_layout(&utf8_lens(text), 128, b.held.len() - blk.offset);
        check_layout(&code_lens(text), 128, 3 * b.held[blk.offset..].chars().count());
    }
}

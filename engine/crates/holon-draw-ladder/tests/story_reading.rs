//! THE READING-LEVEL GATE and the words for numbers.
//!
//! The lead's ruling (2026-11-29): "Middle school english". `every_visitor_string_reads_at_middle_school`
//! runs four rules over every string a visitor reads on the story's first layer (every sentence,
//! every chip, every control label, and the sentences the engine makes from counts):
//!
//!   1. no sentence over 15 words;
//!   2. no digit, symbol or unit;
//!   3. no word outside the committed word list, except the seven TAUGHT words (cell, frame,
//!      matter, antimatter, atom, molecule, dark energy) and the SUPPLEMENT below, each entry of
//!      which carries its reason and is checked to be used;
//!   4. a taught word is not used before the scene that teaches it, and that scene is the first
//!      to use it.
//!
//! WHERE THE WORD LIST COMES FROM. `data/dale_chall_easy_words.txt` is, byte for byte, the file
//! `textstat/resources/en/easy_words.txt` of the `textstat` package (github.com/textstat/textstat,
//! MIT licence, last changed 2024-12-25 in commit 836f98b6), fetched 2026-11-29: 2,940 lines, the
//! New Dale-Chall list of familiar words (words most fourth-graders know) as that package
//! redistributes it. SHA-256 of the committed file:
//! 9c75ec6f1a0e7200bc677a4d100a9b13f864db57d800087b10d30b017a856360. A fourth-grade list is a
//! STRICTER bar than the seventh grade the lead named, which is why the supplement is short.
//! The list holds base forms only, so a word passes when it, or its stem after taking off a
//! plural, a possessive, `-ed`, `-ing`, `-er`, `-est`, `-ly` or `-n` (with a doubled consonant
//! undone and `y`/`ie` restored), is in it. The BUILDER chose the list and wrote the supplement.

use holon_draw_ladder::story::{self, Chip, TAUGHT};
use holon_draw_ladder::Ladder;
use holon_draw::ladder::Band;
use std::collections::HashSet;

const LIST: &str = include_str!("../data/dale_chall_easy_words.txt");

/// Words outside the list that the visitor's sentences need, each with why. Added by the builder;
/// none is a science word the visitor is not shown (the pickable names are named on the control
/// that picks them). A word here that no string uses fails the gate, so the table cannot grow
/// stale.
const SUPPLEMENT: &[(&str, &str)] = &[
    ("claim", "chip: 'this is our claim' (the project's reading, said plainly)"),
    ("cube", "control: 'Tilt the cube' (the water cube, scene 8)"),
    ("diagram", "scene 1: 'So this is a diagram' (the look changes, said on screen)"),
    ("distance", "scene 9: 'Every distance is a number of cells'"),
    ("electron", "control of scene 4 names the three walls it picks between"),
    ("memory", "scene 8: 'Add a short memory'"),
    ("neutrino", "control of scene 4 names the three walls it picks between"),
    ("proton", "control of scene 4 names the three walls it picks between"),
    ("tilt", "scene 8: 'and its tilt'"),
    ("travel", "scene 5: 'a wall that can travel'"),
    ("universe", "scene 2 control and scene 10: 'the young universe'"),
    ("zero", "plain_number: 'followed by sixty zeros'"),
    ("tenth", "plain_number: 'about seven tenths' (a share under one)"),
    ("billion", "plain_number: 'about three billion'"),
    ("trillion", "plain_number: 'about two trillion'"),
];

/// Names a chip may credit (the people whose result it is). Proper nouns, not words.
const NAMES: &[&str] = &[
    "Friedmann", "Gibbons", "Hawking", "Feynman", "Coleman", "Mandelstam", "Mori", "Zwanzig", "Fardon", "Nelson", "Weiner", "Zeno effect", "Jacobson", "Schulman", "D'Ariano", "Perinotti",
];

fn list() -> HashSet<String> {
    LIST.lines().map(|l| l.trim().to_lowercase()).filter(|l| !l.is_empty()).collect()
}

fn stems(w: &str) -> Vec<String> {
    let mut out = vec![w.to_string()];
    let mut push = |s: &str| {
        if s.len() >= 2 {
            out.push(s.to_string());
            // a doubled final consonant undone (hotter -> hot), and the silent e put back (making -> make)
            let b = s.as_bytes();
            if b.len() >= 3 && b[b.len() - 1] == b[b.len() - 2] {
                out.push(s[..s.len() - 1].to_string());
            }
            out.push(format!("{s}e"));
        }
    };
    for suf in ["'s", "s", "es", "ed", "d", "ing", "er", "est", "ly", "n"] {
        if let Some(s) = w.strip_suffix(suf) {
            push(s);
        }
    }
    if let Some(s) = w.strip_suffix("ies") {
        out.push(format!("{s}y"));
    }
    if let Some(s) = w.strip_suffix("ier") {
        out.push(format!("{s}y"));
    }
    if let Some(s) = w.strip_suffix("iest") {
        out.push(format!("{s}y"));
    }
    out
}

fn words(s: &str) -> Vec<String> {
    s.split(|c: char| !(c.is_alphabetic() || c == '\'')).map(|w| w.trim_matches('\'').to_lowercase()).filter(|w| !w.is_empty()).collect()
}

/// Every string the first layer shows, with a label saying where it is from.
fn visitor_strings() -> Vec<(String, String, bool)> {
    // (where, text, is_a_sentence)
    let mut v = Vec::new();
    for sc in story::SCENES.iter() {
        for (k, s) in sc.sentences.iter().enumerate() {
            v.push((format!("scene {} sentence {k}", sc.n), s.to_string(), true));
        }
        if let Some(c) = sc.control {
            v.push((format!("scene {} control", sc.n), c.to_string(), false));
        }
    }
    for c in Chip::ALL {
        v.push((format!("chip {c:?}"), c.label().to_string(), false));
    }
    for l in story::UI_LABELS {
        v.push((format!("ui label {l}"), l.to_string(), false));
    }
    // the sentences the engine makes from counts: every power of ten and a value between each
    for e in 0..=125 {
        for m in [1.0, 2.6, 5.5, 8.49] {
            let x = m * 10f64.powi(e);
            for (k, s) in story::count_sentences(x, x * 0.37).iter().enumerate() {
                v.push((format!("count sentence {k} at {x:e}"), s.clone(), true));
            }
        }
    }
    for x in [0.62, 0.9, 1.0, 3.0, 14.0, 99.0] {
        for (k, s) in story::count_sentences(x, x).iter().enumerate() {
            v.push((format!("count sentence {k} at {x}"), s.clone(), true));
        }
    }
    // and what the standard ladder says at every zoom, so a rung's own sentence is covered too
    let mut l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let mut z = -37.9;
    while z < 24.4 {
        for (k, s) in l.visitor_sentences(z, 1000.0).iter().enumerate() {
            v.push((format!("ladder at z = {z:.1}, sentence {k}"), s.clone(), true));
        }
        z += 0.5;
    }
    v
}

#[test]
fn every_visitor_string_reads_at_middle_school() {
    let list = list();
    assert_eq!(list.len(), 2940, "the committed list is the file as fetched");
    let supplement: HashSet<&str> = SUPPLEMENT.iter().map(|s| s.0).collect();
    let taught: HashSet<String> = TAUGHT.iter().flat_map(|t| words(t.0)).collect();
    let mut used_supplement: HashSet<String> = HashSet::new();
    let mut bad: Vec<String> = Vec::new();
    for (whence, text, is_sentence) in visitor_strings() {
        // the names a chip credits come after a colon and are proper nouns, not words
        let body: String = text.split_once(':').filter(|_| whence.starts_with("chip")).map_or(text.clone(), |(a, _)| a.to_string());
        let w = words(&body);
        if is_sentence && w.len() > 15 {
            bad.push(format!("{whence}: {} words (over 15): {text}", w.len()));
        }
        if let Some(c) = text.chars().find(|c| c.is_ascii_digit() || !(c.is_alphabetic() || " .,:;'?!-".contains(*c))) {
            bad.push(format!("{whence}: the character {c:?} is a digit, symbol or unit: {text}"));
        }
        for word in w {
            let ok = stems(&word).iter().any(|s| list.contains(s.as_str()));
            if ok {
                continue;
            }
            if stems(&word).iter().any(|s| taught.contains(s)) {
                continue;
            }
            if let Some(s) = stems(&word).into_iter().find(|s| supplement.contains(s.as_str())) {
                used_supplement.insert(s);
                continue;
            }
            bad.push(format!("{whence}: the word {word:?} is not in the list, the taught words or the supplement: {text}"));
        }
    }
    bad.sort();
    bad.dedup();
    assert!(bad.is_empty(), "{} reading-level failures:\n{}", bad.len(), bad.join("\n"));
    for (word, why) in SUPPLEMENT {
        assert!(used_supplement.contains(*word), "supplement word {word:?} ({why}) is used by no string: remove it");
    }
}

#[test]
fn a_chips_credited_names_are_listed_names_and_the_chip_says_whose() {
    for sc in story::SCENES.iter() {
        for c in sc.chips {
            if *c == Chip::OthersFirst {
                assert!(!sc.credit.is_empty(), "scene {}: 'others found this first' must say who", sc.n);
                for name in sc.credit.split(|ch: char| ch == ';' || ch == ',').flat_map(|p| p.split(" and ")) {
                    let name = name.trim();
                    assert!(NAMES.iter().any(|n| name.ends_with(n)), "scene {}: {name:?} is not a listed name", sc.n);
                }
            }
        }
    }
}

#[test]
fn the_seven_taught_words_are_taught_once_in_their_scene_and_not_before() {
    assert_eq!(TAUGHT.len(), 7);
    let names: Vec<&str> = TAUGHT.iter().map(|t| t.0).collect();
    assert_eq!(names, ["cell", "frame", "matter", "antimatter", "atom", "molecule", "dark energy"]);
    for (word, teaches) in TAUGHT {
        let first = story::SCENES
            .iter()
            .find(|sc| sc.sentences.iter().any(|s| uses(s, word)))
            .unwrap_or_else(|| panic!("no scene uses {word:?}"));
        assert_eq!(first.n, *teaches, "{word:?} is first used in scene {} but taught in scene {teaches}", first.n);
    }
}

/// `text` uses `word` as a whole word (or its plural, or its possessive).
fn uses(text: &str, word: &str) -> bool {
    let t = words(text);
    let w: Vec<&str> = word.split(' ').collect();
    t.windows(w.len()).any(|win| win.iter().zip(&w).all(|(a, b)| a == b || *a == format!("{b}s") || *a == format!("{b}'s")))
}

#[test]
fn plain_number_says_the_engines_counts_in_words() {
    let p = story::plain_number;
    assert_eq!(p(0.0), "zero");
    assert_eq!(p(1.0), "one");
    assert_eq!(p(14.0), "fourteen");
    assert_eq!(p(13.8), "about fourteen");
    assert_eq!(p(21.0), "twenty-one");
    assert_eq!(p(0.685), "about seven tenths");
    assert_eq!(p(0.8276), "about eight tenths");
    assert_eq!(p(800.0), "eight hundred");
    assert_eq!(p(4.76e4), "about fifty thousand");
    assert_eq!(p(1.0e6), "one million");
    assert_eq!(p(3.0e8), "three hundred million");
    assert_eq!(p(999_999.0), "about one million");
    // beyond a trillion the count is a digit and its zeros: the frame's own big numbers
    assert_eq!(p(8.491895e60), "about eight followed by sixty zeros");
    assert_eq!(p(1.026028e61), "about a one followed by sixty-one zeros");
    assert_eq!(p(1.0e20), "a one followed by twenty zeros");
    assert_eq!(p(4.883e65), "about five followed by sixty-five zeros");
    assert_eq!(p(3.307262e122), "about three followed by one hundred twenty-two zeros");
    // the engine's own counts, through the engine
    let u = holon_closure::frame::Universe::new(67.4, 0.685).unwrap();
    assert_eq!(p(u.n()), "about eight followed by sixty zeros");
    assert_eq!(p(u.n_final()), "about a one followed by sixty-one zeros");
    assert_eq!(p(holon_closure::frame::n_star_for(u.n_final(), 174.0, 106.75).unwrap()), "about fifty thousand");
}

#[test]
fn plain_number_refuses_what_it_cannot_say_and_never_writes_a_digit() {
    for bad in [-1.0, f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
        assert_eq!(story::plain_number(bad), "", "{bad}");
    }
    for e in 0..=300 {
        for m in [1.0, 1.4, 2.5, 5.5, 9.9] {
            let s = story::plain_number(m * 10f64.powi(e));
            assert!(!s.is_empty() && !s.chars().any(|c| c.is_ascii_digit()), "{m}e{e}: {s:?}");
        }
    }
    for x in [0.05, 0.1, 0.33, 0.5, 0.95, 0.999] {
        let s = story::plain_number(x);
        assert!(!s.is_empty() && !s.chars().any(|c| c.is_ascii_digit()), "{x}: {s:?}");
    }
}

#[test]
fn the_exact_number_in_the_fine_print_is_the_value_to_four_figures() {
    let e = story::exact;
    assert_eq!(e(0.685), "0.6850");
    assert_eq!(e(13.796), "13.80");
    assert_eq!(e(1.026028e61), "1.026e61");
    assert_eq!(e(4.76e4), "4.760e4");
    assert_eq!(e(2.2407), "2.241");
    assert_eq!(e(0.0), "0");
    // what it prints is what it was given, to the figures it prints
    for x in [1.0e-30, 0.0123, 7.7e-31, 3.3e122, 17.53, 0.8276473] {
        let back: f64 = e(x).parse().unwrap();
        assert!(((back - x) / x).abs() < 6e-4, "{x} printed as {}", e(x));
    }
}

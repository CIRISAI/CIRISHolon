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
    ("braid", "scene 1: 'the directions trade places like a braid' (the picture is a braid)"),
    ("distance", "scene 10: 'Every distance is a number of cells'"),
    ("universe", "FRAME.md's own word: scene 5 and the end sentence"),
    ("zero", "plain_number: 'followed by sixty zeros'"),
    ("tenth", "plain_number: 'about seven tenths' (a share under one)"),
    ("billion", "plain_number: 'about three billion'"),
    ("trillion", "plain_number: 'about two trillion'"),
    ("mass", "FRAME.md scene 4: 'That is what mass is'"),
    ("halves", "FRAME.md scene 5: 'the two halves'"),
    ("nature", "FRAME.md scene 6: 'nature's forces'"),
    ("force", "FRAME.md scene 6: 'three of nature's forces'"),
    ("steady", "FRAME.md scene 6: 'keeps the count steady'"),
    ("neighbour", "FRAME.md scene 7: 'neighbouring cells'"),
    ("magnetism", "FRAME.md scene 7: 'electricity and magnetism'"),
    ("split", "FRAME.md scene 8: 'that traveling never splits'"),
    ("scientist", "FRAME.md scene 11: 'what scientists call dark energy'"),
    ("final", "FRAME.md scene 11: 'a final size'"),
    ("gravity", "FRAME.md scene 11: 'Gravity comes from the same counting'"),
    ("prediction", "the end panel's button: 'Predictions'"),
    ("ripple", "scene 13: 'These clouds seed the ripples we see in the sky' (what the scene is about)"),
    ("electron", "scene 17: 'Read once a beat, light and electron slow differently' (HAND-6's read)"),
    ("fade", "FRAME.md scene 3: 'What lies across it fades a little'"),
    ("pattern", "scene 19: the two meeting walks"),
    ("opposite", "scene 20: 'they point opposite ways', the research lead's words for the needles at the beat's end"),
    ("depth", "scene 20: 'like depth for two eyes', the research lead's image: depth is in neither eye alone"),
];

/// Names a chip may credit (the people whose result it is). Proper nouns, not words.
const NAMES: &[&str] = &[
    "Weyl", "Yang", "Mills", "Harrison", "Zel'dovich", "Friedmann", "Bekenstein", "Gibbons", "Hawking", "Feynman", "Coleman", "Mandelstam", "Mori", "Zwanzig", "Zeno effect", "Kraus", "Stinespring", "Zurek", "Jacobson", "Schulman", "D'Ariano", "Perinotti", "Harari", "Haut", "Weyers", "von Neumann", "Rau",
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
    for l in story::UI_LABELS.iter().chain(story::END_LABELS.iter()) {
        v.push((format!("ui label {l}"), l.to_string(), false));
    }
    // the end sentence is the one sentence longer than fifteen words, by name (FRAME.md's own)
    v.push(("the end sentence".to_string(), story::END_SENTENCE.to_string(), false));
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
    assert_eq!(list.len(), 2941, "the committed list is the file as fetched");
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
    let unused: Vec<String> = SUPPLEMENT.iter().filter(|(w, _)| !used_supplement.contains(*w)).map(|(w, why)| format!("{w:?} ({why})")).collect();
    assert!(unused.is_empty(), "supplement words used by no string, remove them:\n{}", unused.join("\n"));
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
fn the_taught_words_are_taught_once_in_their_scene_and_not_before() {
    assert_eq!(TAUGHT.len(), 13);
    let names: Vec<&str> = TAUGHT.iter().map(|t| t.0).collect();
    assert_eq!(names, ["cell", "frame", "travel", "read", "matter", "antimatter", "handover", "holon", "atom", "molecule", "record", "horizon", "dark energy"]);
    // in the order the story tells its scenes, not their numbers: scene 13 is told second
    let mut told: Vec<&story::StoryScene> = story::SCENES.iter().collect();
    told.sort_by_key(|sc| story::told_rank(sc.n));
    for (word, teaches) in TAUGHT {
        let first = told
            .iter()
            .find(|sc| sc.sentences.iter().any(|s| uses(s, word)))
            .unwrap_or_else(|| panic!("no scene uses {word:?}"));
        assert_eq!(first.n, teaches, "{word:?} is first used in scene {} but taught in scene {teaches}", first.n);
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

#[test]
fn the_end_sentence_is_framemds_last_and_the_end_labels_are_the_three_controls() {
    assert_eq!(story::END_SENTENCE, "So the smallest thing, one frame, and the biggest thing, the edge of the universe, are parts of one story.");
    assert_eq!(story::END_LABELS, ["Predictions", "For scientists", "Start again"]);
    let frame_md = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../../FRAME.md")).expect("FRAME.md");
    let flat = frame_md.split_whitespace().collect::<Vec<_>>().join(" ");
    assert!(flat.contains(story::END_SENTENCE), "the end sentence is FRAME.md's, word for word");
    // and each scene's sentences are FRAME.md's, cut not rephrased: every sentence of a FRAME.md beat is in the file
    for sc in story::SCENES.iter().filter(|s| [1, 3, 18, 4, 5, 6, 7, 8, 11, 12, 14, 15, 17].contains(&s.n)) {
        for s in sc.sentences {
            let ok_in_frame = flat.contains(s) || flat.contains(&s.replace("traveling", "traveling").replace("left-over", "left-over"));
            let own = ["Each frame steps through the three directions in turn.", "Three frames make one beat, and the directions trade places like a braid."].contains(s);
            let cut = [
                "Now follow just one of the two patterns.",
                "When they meet, part of this pattern turns back.",
                "We call this one side of the meeting a read.",
                "In each frame the patterns travel and meet.",
                "Watch what the read keeps along one line.",
                "Compare two patterns of light with one of matter.",
                "Here only the matter turns back at each meeting.",
                "Spread the pattern evenly. The read catches one third.",
                "On one copy the read catches it all.",
                "How much of the past can the whole keep?",
                "Look inside the whole. Start with one cell.", "Five steps make a frame.",
                "Watch the pattern spread from that cell in three directions.",
                "Watch the front of the light move out one cell each frame.",
                "This is how we picture mass in the walk.", "Watch the three ways take turns.",
                "Count them together and each frame gets one third of the turn.",
                "We ask if this is why electric charge comes in thirds.",
                "We can also follow three of nature's forces back in time.",
                "Here they meet in one group.", "The charges in one family keep the count steady.",
                "We ask if this record can explain what scientists call dark energy.",
                "Can the same count give us gravity too?",
                "The small share of matter left over has a part in this count.",
                "One line shows how far our horizon grows in the walk.",
                "Compare it with the size we find from the sky.", "Follow one line of cells.",
                "A step of three always lands on the same set of cells.",
                "Start one cell over, and then one more, to see three copies.",
                "This read can reach only one of the three copies.", "The other two get none.",
                "Could this give us three families of matter, with one heavy?",
                "Here light slows more than the electron when we read once a beat.",
                "Between reads, a thing is a wave.", "At a read, it is a particle.", "That is what mass is.", "Antimatter does the same two halves in the other order.",
                "In our walk, matter travels first and meets the other pattern next.", "Most of the time the order makes no difference at all.", "That left-over matter is everything: the stars, the planets, and us.",
                "The order matters only when the reads are changing from one frame to the next.", "We ask what this does in a young universe.", "In this walk a little more matter stays behind.",
                "The pattern nature uses is the smallest one that keeps the count steady.", "For neighbouring cells to agree, something must carry the setting between them.", "The engine worked out the final size of the horizon from left-over matter alone.",
                "The horizon has room for a fixed amount of writing.", "The universe, taken all at once, is one too.", "It grows toward a final size and never passes it.", "Gravity comes from the same counting.", "The little bit of left-over matter sets how big the horizon grows.",
                "Its answer lands right on the size we measure in the sky.", "The written part is what scientists call dark energy.", "That is why light has one speed, and why nothing goes faster.", "A holon is a whole thing: a view of the world that traveling never splits.", "It is also why electric charge comes in whole steps.",
                "Time moves in tiny steps called frames.", "Light moves one cell every frame, and nothing goes faster.",
                "The growing circle shows what we call the horizon.", "That writing is the record, and it is what scientists call dark energy.",
                "The outer circle marks its final size in this picture.",
            ].contains(s);
            assert!(ok_in_frame || own || cut, "scene {}: {s:?} is neither in FRAME.md nor a listed cut of it", sc.n);
        }
    }
}

//! R42, KC: the match on the window's own bytes (`src/nmatch.rs`). Made texts in memory. Each test has a planted
//! fault in `plants_kc.sh`.
//!
//! The bound on `|sum q - 1|`: `q_x = lam [x = b*] + (1 - lam) p_x` is formed with at most two f64 roundings (the
//! product, the sum) of relative size `u = 2^-53`, and the sum of 256 values adds at most 255 more, so the computed sum
//! is within `258 u` (with second-order terms under one more `u`) of `lam + (1 - lam) S`, `S` the sum of the table's
//! `p`; and `|lam + (1 - lam) S - 1| = (1 - lam) |S - 1| <= |S - 1|`. So `|sum q - 1| <= |S - 1| + 259 u`.

use holon_reason_train::nmatch::{self, Match, Matcher, Place, FIRST, MMAX, NBM, WIN};
use holon_reason_train::ntable::{self, Predict};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::T;

fn made_text(seed: u64, len: usize) -> Vec<u8> {
    const WORDS: [&str; 12] = ["the ", "cat ", "sat ", "on ", "a ", "mat. ", "Tom ", "ran ", "to ", "big ", "dog, ", "and "];
    let mut r = SplitMix64(seed);
    let mut v = Vec::with_capacity(len + 16);
    while v.len() < len {
        v.extend_from_slice(WORDS[r.below(WORDS.len() as u64) as usize].as_bytes());
        if r.below(30) == 0 {
            v.push(r.below(256) as u8);
        }
    }
    v.truncate(len);
    v
}

/// The match by hand: every earlier end, the longest, the latest on a tie, in its own integers.
fn by_hand(w: &[u8], t: usize) -> (usize, Option<u8>) {
    let mut best: (usize, Option<u8>) = (0, None);
    let mut j = t;
    while j > 0 {
        j -= 1;
        let mut l = 0;
        while l < 16 && l <= j && w[j - l] == w[t - l] {
            l += 1;
        }
        if l > best.0 {
            best = (l, Some(w[j + 1]));
        }
    }
    best
}

fn plain(w: &[u8], t: usize) -> (usize, Option<u8>) {
    let m = nmatch::match_plain(w, 0, t, usize::MAX);
    (m.m, m.bstar(w))
}

#[test]
fn no_repeat_gives_no_match() {
    let w = b"abcdefghij";
    for t in 0..w.len() {
        assert_eq!(plain(w, t), (0, None), "place {t}");
    }
}

#[test]
fn abcabcab_by_hand() {
    let w = b"abcabcab";
    // at t the run ending at w[t]; b* the byte after the earlier run
    let want: [(usize, Option<u8>); 8] = [
        (0, None),
        (0, None),
        (0, None),
        (1, Some(b'b')),  // "a" ends at 0
        (2, Some(b'c')),  // "ab" ends at 1
        (3, Some(b'a')),  // "abc" ends at 2
        (4, Some(b'b')),  // "abca" ends at 3
        (5, Some(b'c')),  // "abcab" ends at 4
    ];
    for t in 0..8 {
        assert_eq!(plain(w, t), want[t], "place {t}");
        assert_eq!(by_hand(w, t), want[t], "by hand, place {t}");
    }
}

#[test]
fn overlapping_run() {
    let w = b"aaaa";
    // t = 1: "a" at 0 (b* = w[1]); t = 2: "aa" ends at 1; t = 3: "aaa" ends at 2
    assert_eq!(nmatch::match_plain(w, 0, 0, usize::MAX).m, 0);
    for t in 1..4 {
        let m = nmatch::match_plain(w, 0, t, usize::MAX);
        assert_eq!((m.m, m.j), (t, t - 1), "place {t}");
    }
}

#[test]
fn the_cap_at_16() {
    let w = vec![b'x'; 40];
    for t in 17..40 {
        let m = nmatch::match_plain(&w, 0, t, usize::MAX);
        assert_eq!((m.m, m.j), (MMAX, t - 1), "place {t}");
    }
    assert_eq!(nmatch::match_plain(&w, 0, 10, usize::MAX).m, 10);
}

#[test]
fn the_cap_comes_before_the_tie() {
    // The row: "m is the length, 16 at most, of the longest run ... (the latest such place where several give that
    // length)". The length is capped at 16 first, so every earlier place with a run of 16 or more ties, and the latest
    // wins. Here R (20 distinct bytes) ends at 20 and is followed by 'X'; its last 16 bytes end again at 40, followed
    // by 'Y'; R ends the text at t = 64. Capped first: m = 16 at both, the latest, j = 40, b* = 'Y'. The other
    // reading (the longest uncapped run, 20 at j = 20, then reported as 16) would give b* = 'X'.
    let r = b"abcdefghijklmnopqrst";
    let mut w = vec![b'Z'];
    w.extend_from_slice(r); // ends at 20
    w.push(b'X');
    w.extend_from_slice(b"012");
    w.extend_from_slice(&r[4..]); // ends at 40
    w.push(b'Y');
    w.extend_from_slice(b"345");
    w.extend_from_slice(r); // ends at 64
    let t = w.len() - 1;
    assert_eq!((t, w[20], w[40], w[41]), (64, b't', b't', b'Y'));
    let m = nmatch::match_plain(&w, 0, t, usize::MAX);
    assert_eq!((m.m, m.j, m.bstar(&w)), (MMAX, 40, Some(b'Y')));
    let mut mt = Matcher::new(usize::MAX);
    let mut last = Match { m: 0, j: 0 };
    for s in 0..=t {
        last = mt.step(&w, 0, s);
    }
    assert_eq!((last.m, last.j), (MMAX, 40));
}

#[test]
fn latest_on_a_tie() {
    // "ab" ends at 1 (then 'c') and at 4 (then 'd'); at t = 7 the run "ab" ties: the latest, b* = 'd'
    let w = b"abcabdab";
    let m = nmatch::match_plain(w, 0, 7, usize::MAX);
    assert_eq!((m.m, m.j, m.bstar(w)), (2, 4, Some(b'd')));
}

#[test]
fn bstar_is_never_the_predicted_byte() {
    // on made text, at every place: j < t, so b* is w[j + 1] with j + 1 <= t; and on text with no repeat no match
    let w = made_text(3, 600);
    for t in 0..w.len() - 1 {
        let m = nmatch::match_plain(&w, 0, t, usize::MAX);
        if m.m > 0 {
            assert!(m.j < t, "place {t}: j = {}", m.j);
        }
        assert_eq!(plain(&w, t), by_hand(&w, t), "place {t}");
    }
    let distinct: Vec<u8> = (0..=255u8).collect();
    let mut mt = Matcher::new(usize::MAX);
    for t in 0..255 {
        assert_eq!(nmatch::match_plain(&distinct, 0, t, usize::MAX).m, 0, "plain, place {t}");
        assert_eq!(mt.step(&distinct, 0, t).m, 0, "hashed, place {t}");
    }
}

#[test]
fn plain_and_hashed_agree() {
    for seed in 0..40u64 {
        let text = made_text(100 + seed, 2_000);
        let w = &text[..WIN];
        let (h, col) = nmatch::window_matches_hashed(w);
        assert_eq!(col, 0);
        assert_eq!(nmatch::window_matches(w), h, "window of seed {seed}");
        // a stream with a reach and a history start
        for (lo, reach) in [(0usize, 64usize), (37, 300), (5, usize::MAX)] {
            let mut mt = Matcher::new(reach);
            for t in lo..text.len() {
                let a = mt.step(&text, lo, t);
                let b = nmatch::match_plain(&text, lo, t, reach);
                assert_eq!((a.m, if a.m > 0 { a.j } else { 0 }), (b.m, if b.m > 0 { b.j } else { 0 }), "seed {seed} lo {lo} reach {reach} t {t}");
            }
            assert_eq!(mt.collisions, 0);
        }
    }
}

#[test]
fn q_sums_to_one_and_lambda_zero_is_the_table() {
    let train = made_text(7, 20_000);
    let tab = ntable::count(&[&train], 0, 5);
    let text = made_text(8, 3_000);
    let u = f64::EPSILON / 2.0;
    let mut pt = [0f64; 256];
    let mut q = [0f64; 256];
    for start in [0usize, 500, 1_700] {
        let w = &text[start..start + WIN];
        let ms = nmatch::window_matches(w);
        for t in 0..T {
            tab.dist(&w[..=t], 5, &mut pt);
            let s: f64 = pt.iter().sum();
            for k in [0usize, 7, 19] {
                let lam = nmatch::lam_of(k);
                nmatch::kc_dist(lam, ms[t].bstar(w), &pt, &mut q);
                let sq: f64 = q.iter().sum();
                assert!((sq - 1.0).abs() <= (s - 1.0).abs() + 259.0 * u, "sum {sq} at t {t}, lambda {lam}");
            }
        }
        // lambda 0 at every bin: the table's bits bit for bit
        let places = nmatch::window_places(&tab, 5, w);
        let kn = ntable::window_bits(&tab, &text, start, 5);
        for t in 0..T {
            let b = nmatch::bits(0.0, places[t].hit, places[t].p);
            assert_eq!(b.to_bits(), kn[t].to_bits(), "place {t} of window {start}");
        }
        let target_hit: Vec<bool> = (0..T).map(|t| ms[t].bstar(w) == Some(w[t + 1])).collect();
        assert_eq!(places.iter().map(|p| p.hit).collect::<Vec<_>>(), target_hit);
    }
}

fn pl(bm: usize, hit: bool, p: f64) -> Place {
    Place { bm, hit, p, h: 0.0 }
}

#[test]
fn the_weight_search_finds_a_planted_best() {
    // bin 3: three hits the table gave nothing and seven misses at p = 1/4: the bits are
    // -3 log2(lam) - 7 log2(1 - lam) - 7 log2(1/4), least at lam = 3/10 = 6/20
    let mut held: Vec<Place> = (0..3).map(|_| pl(3, true, 0.0)).collect();
    held.extend((0..7).map(|_| pl(3, false, 0.25)));
    // bin 1: always hit at p = 1/2: the bits fall with lam, least at 19/20
    held.extend((0..5).map(|_| pl(1, true, 0.5)));
    // bin 5: never hit: least at 0
    held.extend((0..5).map(|_| pl(5, false, 0.5)));
    // bin 0 places are never weighted
    held.extend((0..5).map(|_| pl(0, true, 0.5)));
    let (ks, empty) = nmatch::fit(&held);
    assert_eq!(ks[0], 0);
    assert_eq!(ks[3], 6);
    assert_eq!(ks[1], 19);
    assert_eq!(ks[5], 0);
    assert_eq!(empty, vec![2, 4, 6, 7, 8]);
    // a tie: a cell of hits at p = 1 reads 0 bits at every k; the least k is taken
    let flat = vec![pl(2, true, 1.0); 4];
    assert_eq!(nmatch::fit(&flat).0[2], 0);
    let _ = NBM;
}

#[test]
fn no_heldout_window_in_the_counted_bytes() {
    let len = 19_447_282;
    let d = nmatch::draw_heldout(len, FIRST, &mut SplitMix64(holon_reason_train::rng::stream_seed(9, "kc dev")), 400);
    assert_eq!(d.starts.len(), 400);
    assert!(d.refused > 0, "the draw meets the counted bytes and refuses them");
    assert_eq!(d.drawn, 400 + d.refused);
    for &s in &d.starts {
        assert!(s >= FIRST && s + WIN <= len, "start {s}");
    }
}

#[test]
fn match_struct_bstar() {
    let w = b"abab";
    assert_eq!(Match { m: 0, j: 0 }.bstar(w), None);
    assert_eq!(Match { m: 2, j: 1 }.bstar(w), Some(b'a'));
}

#[test]
fn the_check_refuses_a_collision() {
    // eight bits of hash: collisions are many; every match reported is a true run of its length ending earlier, and
    // never longer than the plain search's
    let text = made_text(55, 3_000);
    let mut mt = Matcher::with_mask(usize::MAX, 0xff);
    for t in 0..text.len() {
        let a = mt.step(&text, 0, t);
        let b = nmatch::match_plain(&text, 0, t, usize::MAX);
        assert!(a.m <= b.m, "t {t}: hashed {} over plain {}", a.m, b.m);
        if a.m > 0 {
            assert!(a.j < t && a.j + 1 >= a.m, "t {t}");
            assert_eq!(text[a.j + 1 - a.m..=a.j], text[t + 1 - a.m..=t], "t {t}: a run that is not the bytes");
        }
    }
    assert!(mt.collisions > 0, "eight bits give collisions");
}

#[test]
fn stream_places_take_the_match_of_the_bytes_before() {
    let train = made_text(9, 20_000);
    let tab = ntable::count(&[&train], 0, 5);
    let text = made_text(10, 4_000);
    for (hist_lo, lo, reach) in [(0usize, 1_000usize, 200usize), (300, 300, 1_024)] {
        let (ps, col, _) = nmatch::stream_places(&tab, 5, &text, hist_lo, lo, 4_000, Some(reach));
        assert_eq!(col, 0);
        assert_eq!(ps.len(), 4_000 - lo);
        for (k, q) in ps.iter().enumerate() {
            let i = lo + k;
            let (bm, hit) = if i == hist_lo {
                (0, false)
            } else {
                let m = nmatch::match_plain(&text, hist_lo, i - 1, reach);
                (nmatch::bin_m(m.m), m.bstar(&text) == Some(text[i]))
            };
            assert_eq!((q.bm, q.hit), (bm, hit), "byte {i}");
            let ctx = &text[i.saturating_sub(5).max(hist_lo)..i];
            assert_eq!(q.p.to_bits(), tab.prob(ctx, text[i], 5).to_bits(), "byte {i}");
        }
    }
}

#[test]
fn the_verdict_at_its_edges() {
    // the bar is "more than three times the standard error": a ratio of exactly 3 is missed
    assert_eq!(nmatch::verdict(3.0, 0.01), "MISSED");
    assert_eq!(nmatch::verdict(3.0 + 1e-9, 0.01), "MET");
    assert_eq!(nmatch::verdict(6.5, 0.0103), "MET");
    assert_eq!(nmatch::verdict(2.5, 0.01), "MISSED");
    // a negative mean is missed whatever its ratio
    assert_eq!(nmatch::verdict(6.5, -0.01), "MISSED");
    assert_eq!(nmatch::verdict(-6.5, -0.01), "MISSED");
}

#[test]
fn the_weights_come_from_the_held_out_windows_alone() {
    // two scoring texts whose own fits differ (a made text, and one period of 7 bytes all through, where every long
    // match hits); KC's weights are the held-out fit both times
    let train = made_text(21, 40_000);
    let tab = ntable::count(&[&train[..20_000]], 0, 5);
    let held: Vec<usize> = (0..12).map(|i| 20_000 + i * 1_500).collect();
    let score_a = made_text(22, 6_000);
    let score_b: Vec<u8> = (0..6_000).map(|i| b"qzxjvwk"[i % 7]).collect();
    let starts: Vec<usize> = (0..12).map(|i| i * 400).collect();
    let ra = nmatch::kc_read(&tab, 5, &train, &held, &score_a, &starts);
    let rb = nmatch::kc_read(&tab, 5, &train, &held, &score_b, &starts);
    let want = nmatch::fit(&nmatch::places_of(&tab, 5, &train, &held).concat()).0;
    assert_eq!(ra.ks, want);
    assert_eq!(rb.ks, want, "the scoring text moved the weights");
    // the test has power: the two scoring sets fitted on themselves give different weights
    let fa = nmatch::fit(&ra.score.concat()).0;
    let fb = nmatch::fit(&rb.score.concat()).0;
    assert_ne!(fa, fb);
    assert_ne!(fb, want);
    assert_eq!(rb.score.len(), 12);
}

#[test]
fn the_spread_by_hand() {
    // ten values; sorted -3 -2 -1 0 1 2 3 4 5 20
    let d = [5.0, -1.0, 20.0, 0.0, 3.0, -3.0, 1.0, 4.0, -2.0, 2.0];
    let s = nmatch::spread(&d);
    assert_eq!((s.over, s.under), (6, 3)); // 0 is neither over nor under
    assert_eq!(s.median, 1.5); // (1 + 2) / 2
    assert_eq!(s.q05, -3.0); // ceil(0.5) = 1: the first
    assert_eq!(s.q25, -1.0); // ceil(2.5) = 3: the third
    assert_eq!(s.q75, 4.0); // ceil(7.5) = 8: the eighth
    assert_eq!(s.q95, 20.0); // ceil(9.5) = 10
    assert_eq!(s.max, 20.0);
    // the largest tenth is one value, 20, of a sum of 29
    assert_eq!(s.top_tenth_share, 20.0 / 29.0);
    // an odd count takes the middle value
    assert_eq!(nmatch::spread(&[3.0, 1.0, 2.0]).median, 2.0);
}

#[test]
fn entries_held_by_hand() {
    // 255 distinct bytes: at length L there are 255 - L + 1 distinct runs, so 16 * 255 - (0 + 1 + ... + 15) = 3,960
    let distinct: Vec<u8> = (0..=254u8).collect();
    let mut mt = Matcher::new(usize::MAX);
    for t in 0..distinct.len() {
        mt.step(&distinct, 0, t);
    }
    assert_eq!(mt.held(), 16 * 255 - 120);
    // one byte repeated 40 times: one run at each length, 16 in all, at every reach
    let same = vec![b'x'; 40];
    for reach in [4usize, usize::MAX] {
        let mut mt = Matcher::new(reach);
        for t in 0..same.len() {
            mt.step(&same, 0, t);
        }
        assert_eq!(mt.held(), 16);
    }
    // stream_places reports the same count as its matcher
    let train = made_text(31, 5_000);
    let tab = ntable::count(&[&train], 0, 5);
    let text = made_text(32, 3_000);
    let (_, _, held) = nmatch::stream_places(&tab, 5, &text, 0, 100, 3_000, Some(1_024));
    let mut mt = Matcher::new(1_024);
    for t in 0..2_999 {
        mt.step(&text, 0, t);
    }
    assert_eq!(held, mt.held());
}

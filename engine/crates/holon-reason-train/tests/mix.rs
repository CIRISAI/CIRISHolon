//! R39, KM: the table and the arm read together (`src/mix.rs`). Made data in memory; each test has a planted fault
//! in `plants_km.sh`.
//!
//! Tolerances. A mix of two distributions that each sum to 1 within `256 u` (`u = 2^-53`, the sum of 256 f64 values)
//! is formed with three roundings a value (`w p`, `(1 - w) q`, their sum) and summed with 255 more: within
//! `(2 * 256 + 3 + 256) u = 771 u` of 1. The normalised product subtracts one `ln` sum from each value and is summed
//! after `exp`: each value within a few `u` relative, and the sum of 256 within `(256 + 8) u`; the bound used is
//! `1024 u`, which holds both.

use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::mix::{self, Fit, Paired, Place, Set, GATES, KMAX};
use holon_reason_train::ntable::{self, Mode, Predict};
use holon_reason_train::rng::stream_seed;
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::T;

const U: f64 = f64::EPSILON / 2.0;

fn dist(seed: u64) -> [f64; 256] {
    let mut r = SplitMix64(seed);
    let mut d: [f64; 256] = core::array::from_fn(|_| (r.below(1000) + 1) as f64);
    let s: f64 = d.iter().sum();
    d.iter_mut().for_each(|x| *x /= s);
    d
}

#[test]
fn mix_sums_to_one() {
    let (pt, pa) = (dist(1), dist(2));
    for k in 0..=KMAX {
        let q = mix::mix_dist(k, &pt, &pa);
        let s: f64 = q.iter().sum();
        assert!((s - 1.0).abs() <= 771.0 * U, "k {k}: sum {s}");
        // the target probability the bits use is the same mix
        let p = Place { h: 1.0, t_p: pt[7], a_ln: pa[7].ln() };
        if k > 0 && k < KMAX {
            let want = -q[7].log2();
            assert!((p.mix_bits(k) - want).abs() < 1e-12, "k {k}: {} {want}", p.mix_bits(k));
        }
    }
}

#[test]
fn product_sums_to_one() {
    let (pt, pa) = (dist(3), dist(4));
    let lt: Vec<f64> = pt.iter().map(|x| x.ln()).collect();
    let la: Vec<f32> = pa.iter().map(|x| x.ln() as f32).collect();
    let mut out = [0f64; 256];
    for ia in 0..=mix::PMAX {
        for ib in 0..=mix::PMAX {
            mix::product_ln(ia, ib, &lt, &la, &mut out);
            let s: f64 = out.iter().map(|z| z.exp()).sum();
            assert!((s - 1.0).abs() <= 1024.0 * U, "a {ia}/4 b {ib}/4: sum {s}");
        }
    }
    // a = 1, b = 0 gives T back; a = b = 0 gives the uniform 8 bits
    mix::product_ln(4, 0, &lt, &la, &mut out);
    assert!((out[9] - lt[9]).abs() < 1e-12);
    mix::product_ln(0, 0, &lt, &la, &mut out);
    assert!((-out[9] / std::f64::consts::LN_2 - 8.0).abs() < 1e-12);
}

#[test]
fn weight_one_is_t_and_zero_is_a() {
    let mut r = SplitMix64(5);
    for _ in 0..1000 {
        let t_p = (r.below(1_000_000) + 1) as f64 / 1_000_001.0;
        let a_ln = (((r.below(1_000_000) + 1) as f64 / 1_000_001.0).ln() as f32) as f64;
        let p = Place { h: 2.0, t_p, a_ln };
        assert_eq!(p.mix_bits(KMAX).to_bits(), (-t_p.log2()).to_bits());
        assert_eq!(p.mix_bits(0).to_bits(), (-a_ln / std::f64::consts::LN_2).to_bits());
    }
}

#[test]
fn bins_edges() {
    // a value equal to an edge goes to the upper bin
    let cases = [
        (0.0, 0),
        (0.2499, 0),
        (0.25, 1),
        (0.5, 2),
        (0.99, 2),
        (1.0, 3),
        (1.5, 4),
        (2.0, 5),
        (2.99, 5),
        (3.0, 6),
        (3.99, 6),
        (4.0, 7),
        (8.0, 7),
    ];
    for (h, b) in cases {
        assert_eq!(mix::bin(h), b, "H = {h}");
    }
}

#[test]
fn quantile_by_hand() {
    // sorted: 1 1 2 3 4 5 6 9 (N = 8); index ceil((1 - f) 8) - 1
    let hs = [3.0, 1.0, 4.0, 1.0, 5.0, 9.0, 2.0, 6.0];
    assert_eq!(mix::quantile(&hs, 1000), None); // f = 1: every place
    assert_eq!(mix::quantile(&hs, 500), Some(3.0)); // ceil(4) - 1 = 3
    assert_eq!(mix::quantile(&hs, 250), Some(5.0)); // ceil(6) - 1 = 5
    assert_eq!(mix::quantile(&hs, 100), Some(9.0)); // ceil(7.2) - 1 = 7
    assert_eq!(mix::quantile(&hs, 50), Some(9.0)); // ceil(7.6) - 1 = 7
    // ten values 0..9: f = 0.25 gives ceil(7.5) - 1 = 7, so the places over 7 are 8 and 9
    let ten: Vec<f64> = (0..10).map(|x| x as f64).collect();
    assert_eq!(mix::quantile(&ten, 250), Some(7.0));
}

#[test]
fn search_finds_planted_weight() {
    // 38 places where T is right (p_T 0.9, p_A 0.1) and 62 where A is (p_T 0.1, p_A 0.9): the sum of
    // -ln(w p_T + (1 - w) p_A) is least where 0.8 n_T / (0.1 + 0.8 w) = 0.8 n_A / (0.9 - 0.8 w), that is
    // w = (0.9 n_T - 0.1 n_A) / (0.8 (n_T + n_A)) = (34.2 - 6.2) / 80 = 0.35, k = 7; the sum is strictly convex in w.
    let mut ps = Vec::new();
    for i in 0..100 {
        let (t, a) = if i < 38 { (0.9, 0.1f64) } else { (0.1, 0.9f64) };
        ps.push(Place { h: 1.2, t_p: t, a_ln: a.ln() });
    }
    assert_eq!(mix::search_k(ps.iter()), Some(7));
    // ties go to the least weight: every place equal gives k = 0
    let eq = vec![Place { h: 1.2, t_p: 0.5, a_ln: 0.5f64.ln() }; 10];
    assert_eq!(mix::search_k(eq.iter()), Some(0));
    assert_eq!(mix::search_k([].iter()), None);
}

#[test]
fn paired_by_hand() {
    // differences 1, 2, 3, 6: mean 3, squares about it 4 + 1 + 0 + 9 = 14, over n - 1 = 3, sd sqrt(14/3)
    let a = [1.0, 2.0, 3.0, 6.0];
    let b = [0.0; 4];
    let p = mix::paired(&a, &b);
    assert!((p.mean - 3.0).abs() < 1e-15);
    assert!((p.sd - (14.0f64 / 3.0).sqrt()).abs() < 1e-14);
    assert!((p.se - (14.0f64 / 3.0).sqrt() / 2.0).abs() < 1e-14);
    assert!((p.ratio - 3.0 / ((14.0f64 / 3.0).sqrt() / 2.0)).abs() < 1e-12);
}

/// Made windows: `n` windows of 128 places, `T` at probability 1/4 at every target (2 bits). `H` is 0.1 at three
/// places of four and 4.5 at the fourth (`t % 4 == 3`), so the high places are a quarter exactly. `A` gives the
/// target `pa(w)` = 1/2 in even windows and 2/5 in odd ones at the places `high(t)` chooses, and 1/4 (T's own) at
/// the others.
fn made(n: usize, all_places: bool) -> Vec<Place> {
    let mut v = Vec::with_capacity(n * T);
    for w in 0..n {
        let pa = if w % 2 == 0 { 0.5f64 } else { 0.4 };
        for t in 0..T {
            let high = t % 4 == 3;
            let h = if high { 4.5 } else { 0.1 };
            let a = if high || all_places { pa } else { 0.25 };
            v.push(Place { h, t_p: 0.25, a_ln: a.ln() });
        }
    }
    v
}

fn set(places: Vec<Place>) -> Set<'static> {
    Set { places, full: None }
}

fn gate_stat(fit: &Fit, r: &mix::Reads) -> (mix::Paired, Vec<f64>, Vec<f64>) {
    // the program's own statistic (mix::gate_stat), and the two gains it is formed from
    let _ = fit;
    (mix::gate_stat(r), mix::gains(r, mix::GATE_ALL), mix::gains(r, mix::GATE_BAR))
}

#[test]
fn gate_concentrated_gain_is_positive() {
    // A is right exactly at the high-entropy quarter. In the bin of H = 4.5 A beats T at every place, so the weight
    // is 0 (A alone); in the bin of 0.1 every weight gives 2 bits up to rounding. Per window the gain is at the 32
    // high places: g(1) = 32 (2 - log2(1/pa)) / 128, that is 0.25 in even windows (pa 1/2) and
    // 0.25 (2 - log2 2.5) = 0.169518 in odd ones. The gate at 0.25 keeps exactly the 32 high places (h_f = 0.1, the
    // value at index ceil(0.75 N) - 1), so g(0.25) = g(1), and g(0.25) - 0.5 g(1) = 0.5 g(1): mean
    // 0.5 (0.25 + 0.169518) / 2 = 0.104880 over the windows, positive.
    let held = set(made(40, false));
    let score = set(made(40, false));
    let (fit, r) = mix::km(&held, &score);
    assert_eq!(fit.bin_k[7], 0);
    assert_eq!(fit.h[2], Some(0.1));
    assert_eq!(r.kept[2], 40 * 32);
    let (p, g1, g25) = gate_stat(&fit, &r);
    for w in 0..40 {
        assert!((g25[w] - g1[w]).abs() < 1e-12, "the gate at 0.25 keeps the gain: window {w}");
    }
    let want = 0.5 * (0.25 + 0.25 * (2.0 - 2.5f64.log2())) / 2.0;
    assert!((p.mean - want).abs() < 1e-9, "{} against {want}", p.mean);
    assert!(p.mean > 0.0 && p.ratio > 3.0, "{p:?}");
    assert_eq!(mix::verdict(&p), "MET");
}

#[test]
fn gate_spread_gain_is_negative() {
    // A's gain spread evenly: pa at every place. Every bin's weight is 0. g(1) = 2 - log2(1/pa): 1 bit in even
    // windows, 2 - log2 2.5 = 0.678072 in odd ones. The gate at 0.25 keeps 32 of 128 places, so g(0.25) = g(1) / 4
    // and g(0.25) - 0.5 g(1) = -g(1) / 4: mean -(1 + 0.678072) / 8 = -0.209759, negative.
    let held = set(made(40, true));
    let score = set(made(40, true));
    let (fit, r) = mix::km(&held, &score);
    assert_eq!(fit.bin_k, [0, KMAX, KMAX, KMAX, KMAX, KMAX, KMAX, 0]);
    let (p, _, _) = gate_stat(&fit, &r);
    let want = -(1.0 + (2.0 - 2.5f64.log2())) / 8.0;
    assert!((p.mean - want).abs() < 1e-9, "{} against {want}", p.mean);
    assert_eq!(mix::verdict(&p), "MISSED");
    // the mix bar on the same data: the mix is under T at every window
    let pm = mix::mix_stat(&r);
    assert!((pm.mean - (1.0 + (2.0 - 2.5f64.log2())) / 2.0).abs() < 1e-9);
}

#[test]
fn weights_never_see_the_scoring_windows() {
    // held-out windows where A helps at the high places; two different scoring sets. The weights and thresholds km
    // returns are fit(held) whatever the scoring set, and differ from what the scoring sets would give.
    let held = set(made(20, false));
    let mut one = made(20, true);
    for p in one.iter_mut() {
        if p.h > 4.0 {
            p.h = 2.5; // the high places in another bin
        }
    }
    let s1 = set(one);
    let mut other = made(20, false);
    for p in other.iter_mut() {
        p.h = 5.0 - p.h; // the high places become low and the low high
        p.a_ln = 0.2f64.ln(); // A worse than T everywhere
    }
    let s2 = set(other);
    let (f1, _) = mix::km(&held, &s1);
    let (f2, _) = mix::km(&held, &s2);
    let f0 = mix::fit(&held);
    assert_eq!(f1, f0);
    assert_eq!(f2, f0);
    assert_ne!(mix::fit(&s1), f0);
    assert_ne!(mix::fit(&s2), f0);
}

#[test]
fn gate_over_threshold_not_under() {
    let held = set(made(4, false));
    let fit = mix::fit(&held);
    let low = Place { h: 0.1, t_p: 0.25, a_ln: 0.5f64.ln() };
    let high = Place { h: 4.5, t_p: 0.25, a_ln: 0.5f64.ln() };
    // at f = 0.25, h_f = 0.1: the place at 0.1 is not over it and takes T; the place at 4.5 takes the mix (A)
    assert_eq!(mix::gate_bits(&low, &fit, 2), 2.0);
    assert!((mix::gate_bits(&high, &fit, 2) - 1.0).abs() < 1e-15);
    assert!(!mix::gate_keeps(&low, &fit, 2) && mix::gate_keeps(&high, &fit, 2));
    assert_eq!(GATES[2], 250);
}

#[test]
fn heldout_refuses_overlap_and_counted_bytes() {
    let len = 1_000_000;
    // the first draws of this stream, by the trainer's rule
    let mut probe = SplitMix64(77);
    let firsts: Vec<usize> = (0..6).map(|_| probe.below((len - 4 * mix::WIN) as u64) as usize).collect();
    // a training window that ends one byte inside the first draw's window, and one that starts at its last byte
    let used = vec![firsts[0] + 128 - 2 * 128 + 1 - 1, firsts[1] + 128];
    assert!(mix::meets(&{ let mut u = used.clone(); u.sort(); u }, firsts[0]));
    let d = mix::draw_heldout(len, 0, &used, &mut SplitMix64(77), 4);
    assert!(!d.starts.contains(&firsts[0]));
    assert!(!d.starts.contains(&firsts[1]));
    assert_eq!(d.refused_trained, 2);
    assert_eq!(d.starts, firsts[2..6].to_vec());
    // touching but not sharing: a training window that ends the byte before
    assert!(!mix::meets(&[1000 - 129], 1000));
    assert!(mix::meets(&[1000 - 128], 1000));
    assert!(mix::meets(&[1000 + 128], 1000));
    assert!(!mix::meets(&[1000 + 129], 1000));
    // starts under `first` are refused
    let first = len / 2;
    let d = mix::draw_heldout(len, first, &[], &mut SplitMix64(78), 50);
    assert!(d.starts.iter().all(|&s| s >= first));
    assert!(d.refused_first > 0);
}

#[test]
fn entropy_of_uniform_and_point() {
    let u = [1.0 / 256.0; 256];
    assert!((mix::entropy_bits(&u) - 8.0).abs() < 1e-12);
    let mut p = [0.0; 256];
    p[3] = 0.5;
    p[4] = 0.5;
    assert!((mix::entropy_bits(&p) - 1.0).abs() < 1e-15);
}

#[test]
fn verdict_at_three_standard_errors() {
    // the row's bar: the mean over zero and over three times its standard error, strictly
    let p = |mean: f64, ratio: f64| Paired { mean, sd: 1.0, se: mean / ratio, ratio };
    assert_eq!(mix::verdict(&p(0.1, 2.9)), "MISSED");
    assert_eq!(mix::verdict(&p(0.1, 3.0)), "MISSED");
    assert_eq!(mix::verdict(&p(0.1, 3.1)), "MET");
    assert_eq!(mix::verdict(&p(0.1, 40.0)), "MET");
    assert_eq!(mix::verdict(&p(-0.1, -10.0)), "MISSED");
}

#[test]
fn gate_bar_reads_the_quarter_not_the_half() {
    // H = t at place t of every window (0 to 127), A's gain at every place: pa = 1/2 in even windows and 2/5 in odd
    // ones against T's 1/4, so g(1) is 1 and 2 - log2 2.5 = 0.678072. Places 4 to 127 are bin 7 and every bin's
    // weight is 0 (A alone). With n windows each value of H appears n times: h_0.5 is sorted index 64 n - 1, the
    // value 63, and the gate keeps t = 64..127 (64 places); h_0.25 is index 96 n - 1, the value 95, and the gate keeps
    // t = 96..127 (32 places). So g(0.5) = g(1) / 2, g(0.25) = g(1) / 4, and the bar's statistic is -g(1) / 4:
    // mean -(1 + 0.678072) / 8 = -0.209759. Read at f = 0.5 it would be 0.
    let made = |n: usize| -> Vec<Place> {
        let mut v = Vec::new();
        for w in 0..n {
            let pa = if w % 2 == 0 { 0.5f64 } else { 0.4 };
            for t in 0..T {
                v.push(Place { h: t as f64, t_p: 0.25, a_ln: pa.ln() });
            }
        }
        v
    };
    let (held, score) = (set(made(10)), set(made(10)));
    let (fit, r) = mix::km(&held, &score);
    assert_eq!(fit.h[1], Some(63.0));
    assert_eq!(fit.h[2], Some(95.0));
    assert_eq!(r.kept[1], 10 * 64);
    assert_eq!(r.kept[2], 10 * 32);
    let (g1, g50, g25) = (mix::gains(&r, 0), mix::gains(&r, 1), mix::gains(&r, 2));
    for w in 0..10 {
        assert!((g50[w] - g1[w] / 2.0).abs() < 1e-12 && (g25[w] - g1[w] / 4.0).abs() < 1e-12, "window {w}");
    }
    let want = -(1.0 + (2.0 - 2.5f64.log2())) / 8.0;
    let p = mix::gate_stat(&r);
    assert!((p.mean - want).abs() < 1e-9, "{} against {want}", p.mean);
}

fn made_text(len: usize, seed: u64) -> Text {
    // words of a small vocabulary with spaces, so a 5-byte table has structure
    let words: [&[u8]; 8] = [b"the ", b"cat ", b"sat ", b"on ", b"a ", b"mat. ", b"Tom ", b"ran "];
    let mut r = SplitMix64(seed);
    let mut b = Vec::with_capacity(len + 8);
    while b.len() < len {
        b.extend_from_slice(words[r.below(8) as usize]);
    }
    b.truncate(len);
    Text { bytes: b, source: Source::Named, offset: 0 }
}

#[test]
fn training_starts_are_the_trainers_windows() {
    // mix::training_starts must give the windows ntable::drawn_windows (the stream run::run draws) gives
    let text = made_text(50_000, 11);
    let starts = mix::training_starts(text.bytes.len(), 9, 3);
    let drawn = ntable::drawn_windows(&text, 9, 3);
    assert_eq!(starts.len(), drawn.len());
    for (s, w) in starts.iter().zip(&drawn) {
        assert_eq!(&text.bytes[*s..*s + mix::WIN], w.as_slice(), "start {s}");
    }
    // and a different seed draws different windows (the check is not empty)
    assert_ne!(mix::training_starts(text.bytes.len(), 10, 3), starts);
}

#[test]
fn real_path_places_are_the_predictors_own() {
    // a table counted on a made text and an arm at its start, both on two windows: each place's A is the arm's ln p
    // at the window's next byte (its window bits equal logp::window_nats / ln 2 bit for bit), and each place's T is
    // KN's window_bits bit for bit
    let text = made_text(20_000, 12);
    let tab = ntable::count_mode(&text, Mode::First(10_000), 5);
    let starts = [12_000usize, 15_321];
    let wins: Vec<&[u8]> = starts.iter().map(|&s| &text.bytes[s..s + mix::WIN]).collect();
    let tp = mix::table_part(&tab, 5, &wins);
    let mut net = Net::new(Arm::Beat, &mut SplitMix64(stream_seed(9, "init")));
    let ap = mix::arm_part(&mut net, &wins);
    let set = mix::combine(&tp, &ap, &wins);
    assert_eq!(set.places.len(), 2 * T);
    assert_eq!(mix::arm_windows_equal(&set, &ap), 2);
    assert_eq!(mix::table_places_equal(&set, &tab, 5, &text.bytes, &starts), 2 * T);
    for (i, p) in set.places.iter().enumerate() {
        let (w, t) = (i / T, i % T);
        assert_eq!(p.a_ln.to_bits(), (ap.rows[i * 256 + wins[w][t + 1] as usize] as f64).to_bits(), "place {i}");
        assert_eq!(p.t_p.to_bits(), tab.prob(&wins[w][..=t], wins[w][t + 1], 5).to_bits(), "place {i}");
    }
    // the checks see a fault: one place's A or T moved
    let mut bad = mix::combine(&tp, &ap, &wins);
    bad.places[200].a_ln -= 1e-3;
    bad.places[7].t_p *= 0.999;
    assert_eq!(mix::arm_windows_equal(&bad, &ap), 1);
    assert_eq!(mix::table_places_equal(&bad, &tab, 5, &text.bytes, &starts), 2 * T - 1);
}

#[test]
fn covered_and_ties_by_hand() {
    // [0, 10) with windows of 129 at 5 and 500: [0, 134) and [500, 629), 134 + 129 = 263 bytes, 253 at or after 10
    assert_eq!(mix::covered(1000, 10, &[5, 500]), (263, 253));
    // two overlapping windows at 100 and 150: [100, 279), 179 bytes
    assert_eq!(mix::covered(1000, 0, &[100, 150]), (179, 179));
    let ps: Vec<Place> = [1.0, 2.0, 2.0, 3.0].iter().map(|&h| Place { h, t_p: 0.5, a_ln: -1.0 }).collect();
    assert_eq!(mix::ties(&ps, 2.0), 2);
    assert_eq!(mix::ties(&ps, 2.5), 0);
}

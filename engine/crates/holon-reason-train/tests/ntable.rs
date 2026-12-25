//! R36, KN: the counted tables (`src/ntable.rs`). Made texts in memory; one test reads the exploring weights and the
//! scoring text and is skipped, with a printed line, when they are absent. Each test has a planted fault in
//! `plants_kn.sh`.
//!
//! The bound 1e-12 on a probability: the table forms `p` in f64 through at most nine steps `(a + u p) / (n + u)`, each
//! with three roundings of relative size `2^-53`, so its relative error is under `27 * 2^-53 = 3.0e-15`; the exact
//! value is turned to f64 with one more. A sum of 256 such values is off 1 by under `256 * 30 * 2^-53 = 8.5e-13`.

use holon_reason_train::armio;
use holon_reason_train::beat::{Arm, V};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::ntable::{self, Mode, Packed, Predict, CMAX};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::{score_starts, RECIPE, T};
use holon_reason_train::logp;
use std::path::Path;

const TOL: f64 = 1e-12;

/// A made text of words drawn from a short list, so that long contexts recur.
fn made_text(seed: u64, len: usize) -> Vec<u8> {
    const WORDS: [&str; 14] = [
        "the ", "cat ", "sat ", "on ", "a ", "mat. ", "Tom ", "ran ", "to ", "big ", "dog, ", "and ", "she ", "was happy.\n",
    ];
    let mut r = SplitMix64(seed);
    let mut v = Vec::with_capacity(len + 16);
    while v.len() < len {
        v.extend_from_slice(WORDS[r.below(WORDS.len() as u64) as usize].as_bytes());
        if r.below(40) == 0 {
            v.push(r.below(256) as u8);
        }
    }
    v.truncate(len);
    v
}

fn text(bytes: Vec<u8>) -> Text {
    Text { bytes, source: Source::Valid, offset: 0 }
}

/// `p_c(. | hist)` for all 256 bytes as exact fractions over one denominator, straight from the definition by
/// scanning `train` (contiguous, from place 0).
fn exact(train: &[u8], hist: &[u8], c: usize) -> (Vec<u128>, u128) {
    let mut num = vec![1u128; 256];
    let mut den = 256u128;
    for l in 0..=c.min(hist.len()) {
        let s = &hist[hist.len() - l..];
        let mut nx = [0u128; 256];
        for j in l..train.len() {
            if &train[j - l..j] == s {
                nx[train[j] as usize] += 1;
            }
        }
        let n: u128 = nx.iter().sum();
        if n == 0 {
            continue;
        }
        let u = nx.iter().filter(|&&k| k > 0).count() as u128;
        for x in 0..256 {
            num[x] = nx[x] * den + u * num[x];
        }
        den *= n + u;
    }
    (num, den)
}

/// (a) the table's `p_c` against the definition in exact integers, and the 256 values sum to 1.
#[test]
fn a_exact_against_the_definition() {
    let tr = made_text(1, 2_000);
    let tab = ntable::count(&[&tr], 0, CMAX);
    let probe = made_text(2, 400);
    let mut checked = 0;
    for h in (0..probe.len()).step_by(7) {
        let hist = &probe[h.saturating_sub(10)..h];
        for c in 0..=CMAX {
            let (num, den) = exact(&tr, hist, c);
            assert_eq!(num.iter().sum::<u128>(), den, "the exact values sum to 1");
            let mut d = [0f64; 256];
            tab.dist(hist, c, &mut d);
            let mut s = 0.0;
            for x in 0..256 {
                let e = num[x] as f64 / den as f64;
                let p = tab.prob(hist, x as u8, c);
                assert!((p - e).abs() <= TOL, "p_{c}({x} | {hist:?}) = {p}, exact {e}");
                assert!((d[x] - e).abs() <= TOL, "dist_{c}({x} | {hist:?}) = {}, exact {e}", d[x]);
                s += d[x];
                checked += 1;
            }
            assert!((s - 1.0).abs() <= TOL, "the 256 values sum to {s}");
        }
    }
    println!("a: {checked} probabilities against the exact definition, within {TOL:e}");
}

/// (b) a window's bits read nothing outside the window.
#[test]
fn b_context_cut_at_the_window() {
    let tab = ntable::count(&[&made_text(3, 50_000)], 0, CMAX);
    let score = made_text(4, 20_000);
    let mut r = SplitMix64(5);
    for _ in 0..20 {
        let s0 = 9 + r.below((score.len() - 140) as u64) as usize;
        let mut other: Vec<u8> = (0..score.len()).map(|_| r.below(256) as u8).collect();
        other[s0..s0 + T + 1].copy_from_slice(&score[s0..s0 + T + 1]);
        for c in 0..=CMAX {
            let a = ntable::window_bits(&tab, &score, s0, c);
            let b = ntable::window_bits(&tab, &other, s0, c);
            assert!(a.iter().zip(&b).all(|(x, y)| x.to_bits() == y.to_bits()), "window at {s0}, c {c}: bits moved");
        }
    }
}

/// (c) nothing is counted on the scoring text, and the counts at length `l` on `N` contiguous bytes sum to `N - l`.
#[test]
fn c_nothing_counted_on_the_scoring_text() {
    let tr = text(made_text(6, 30_000));
    let s1 = made_text(7, 10_000);
    let s2: Vec<u8> = made_text(8, 10_000).iter().map(|b| b.wrapping_add(1)).collect();
    let starts: Vec<usize> = (0..40).map(|i| 13 + 200 * i).collect();
    for mode in [Mode::First(20_000), Mode::Whole] {
        let (t1, _) = ntable::read(&tr, mode, &s1, &starts, CMAX);
        let (t2, _) = ntable::read(&tr, mode, &s2, &starts, CMAX);
        assert_eq!(t1.entries(CMAX), t2.entries(CMAX));
        assert!(t1 == t2, "{mode:?}: the table moved with the scoring text");
        let n = if let Mode::First(n) = mode { n } else { 30_000 };
        for (l, lev) in t1.levels.iter().enumerate() {
            assert_eq!(lev.total.iter().sum::<u64>(), (n - l) as u64, "{mode:?}: length {l}");
            assert_eq!(lev.count.iter().map(|&k| k as u64).sum::<u64>(), (n - l) as u64);
        }
    }
    // the windows' rule: 128 predictions a window, each with contexts inside it
    let segs: Vec<Vec<u8>> = (0..50).map(|i| made_text(100 + i, T + 1)).collect();
    let refs: Vec<&[u8]> = segs.iter().map(|w| w.as_slice()).collect();
    let tw = ntable::count(&refs, 1, CMAX);
    for (l, lev) in tw.levels.iter().enumerate() {
        assert_eq!(lev.total.iter().sum::<u64>(), 50 * (T + 1 - l.max(1)) as u64, "windows: length {l}");
    }
}

/// (d) arm (a) at seed 9 recomputed on ORIGIN-1's 400 windows prints the trainer's 1.6379.
#[test]
fn d_arm_a_prints_the_trainers_mean() {
    let w = Path::new("/home/user/runs/explore/arm_a.s9.1500.bin");
    let sp = Path::new("/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin");
    if !w.exists() || !sp.exists() {
        println!("d: skipped, {} or {} is absent", w.display(), sp.display());
        return;
    }
    let score = Text::score(sp);
    let (mut net, _) = armio::load_net(Arm::Beat, w).unwrap();
    let mut lp = vec![0f32; T * V];
    let (mut fw, mut lg) = (0.0f64, 0.0f64);
    let starts = score_starts(score.bytes.len(), 400);
    for &s in &starts {
        let win = score.window(s as usize, T + 1);
        fw += net.forward(win);
        logp::rows(&net, &mut lp);
        lg += logp::window_nats(win, &lp);
    }
    let ln2 = std::f64::consts::LN_2;
    let (fw, lg) = (fw / 400.0 / ln2, lg / 400.0 / ln2);
    println!("d: forward {fw:.9}, log-probability path {lg:.9}");
    assert_eq!(format!("{fw:.4}"), "1.6379");
    assert_eq!(format!("{lg:.4}"), "1.6379");
}

/// (e) the packed file read back gives the same bits and the same distributions, bit for bit.
#[test]
fn e_pack_and_read_back() {
    // a long text gives counts of 4 bytes, a short one counts of 1
    let big = ntable::count(&[&made_text(9, 400_000)], 0, CMAX);
    let small = ntable::count(&[&made_text(14, 3_000)], 0, CMAX);
    let widths = |t: &ntable::NTable| -> Vec<usize> {
        t.levels.iter().map(|l| ntable::width(l.total.iter().copied().max().unwrap())).collect()
    };
    let (wb, ws) = (widths(&big), widths(&small));
    assert!(wb.contains(&4) && wb.contains(&2) && ws.contains(&1), "every width is exercised: {wb:?} {ws:?}");
    let score = made_text(10, 30_000);
    for (tab, c) in [(&big, 3usize), (&big, 5), (&big, 8), (&small, 8)] {
        let buf = ntable::pack(&tab, c);
        assert_eq!(buf.len(), ntable::packed_size(&tab, c));
        let pk = Packed::open(buf).unwrap();
        for s in (0..score.len() - T - 1).step_by(997) {
            let a = ntable::window_bits(tab, &score, s, c);
            let b = ntable::window_bits(&pk, &score, s, c);
            assert!(a.iter().zip(&b).all(|(x, y)| x.to_bits() == y.to_bits()), "c {c} window {s}");
            let (mut da, mut db) = ([0f64; 256], [0f64; 256]);
            tab.dist(&score[s..s + 9], c, &mut da);
            pk.dist(&score[s..s + 9], c, &mut db);
            assert!(da.iter().zip(&db).all(|(x, y)| x.to_bits() == y.to_bits()), "c {c} dist at {s}");
        }
    }
}

/// (f) the paired standard error formed again from the differences in the test's own loop.
#[test]
fn f_paired_standard_error() {
    let mut r = SplitMix64(11);
    let a: Vec<f64> = (0..400).map(|_| 1.6 + 0.3 * r.normal()).collect();
    let b: Vec<f64> = a.iter().map(|x| x - 0.1 + 0.05 * r.normal()).collect();
    let (m, se, ratio) = ntable::paired(&a, &b);
    let mut sum = 0.0;
    for i in 0..400 {
        sum += a[i] - b[i];
    }
    let mean = sum / 400.0;
    let mut ss = 0.0;
    for i in 0..400 {
        let d = a[i] - b[i] - mean;
        ss += d * d;
    }
    let se2 = (ss / 399.0).sqrt() / 20.0;
    assert!((m - mean).abs() <= TOL * mean.abs(), "{m} {mean}");
    assert!((se - se2).abs() <= TOL * se2, "{se} {se2}");
    assert!((ratio - mean / se2).abs() <= 1e-9 * ratio.abs());
}

/// (g) the cut: under its budget, entries removed smallest count first and longest context first, `n(s)` formed
/// again from what is kept, and every distribution sums to 1.
#[test]
fn g_cut_keeps_a_probability() {
    let tr = made_text(12, 60_000);
    let tab = ntable::count(&[&tr], 0, CMAX);
    let full = ntable::packed_size(&tab, CMAX);
    let budget = full / 2;
    let (cut, m) = ntable::cut(&tab, CMAX, budget);
    assert!(ntable::packed_size(&cut, CMAX) <= budget);
    assert_eq!(cut.entries(CMAX) + m, tab.entries(CMAX));
    // the order: every entry removed is at or before every entry kept in (count, longest first)
    let mut kept_min = (u32::MAX, 0usize);
    let mut gone_max = (0u32, usize::MAX);
    for l in 0..=CMAX {
        let (a, b) = (&tab.levels[l], &cut.levels[l]);
        for i in 0..a.ctx.len() {
            let j = b.find(a.ctx[i]);
            for k in a.start[i] as usize..a.start[i + 1] as usize {
                let key = (a.count[k], CMAX - l);
                let kept = j.map_or(false, |j| b.byte[b.start[j] as usize..b.start[j + 1] as usize].contains(&a.byte[k]));
                if kept {
                    kept_min = kept_min.min(key);
                } else {
                    gone_max = gone_max.max(key);
                }
            }
        }
        for j in 0..b.ctx.len() {
            let (s, e) = (b.start[j] as usize, b.start[j + 1] as usize);
            assert!(e > s, "a kept context has an entry");
            assert_eq!(b.total[j], b.count[s..e].iter().map(|&k| k as u64).sum::<u64>(), "n(s) formed again");
        }
    }
    assert!(gone_max <= kept_min, "removed {gone_max:?} after kept {kept_min:?}");
    let probe = made_text(13, 2_000);
    for h in (10..probe.len()).step_by(13) {
        let mut d = [0f64; 256];
        cut.dist(&probe[h - 10..h], CMAX, &mut d);
        let s: f64 = d.iter().sum();
        assert!((s - 1.0).abs() <= TOL, "{s}");
    }
}

/// (h) the cut by whole contexts: under its budget, contexts removed smallest `n(s)` first and longest first, every
/// context kept exactly as it was, length 0 whole, and every distribution sums to 1.
#[test]
fn h_cut_by_contexts() {
    let tab = ntable::count(&[&made_text(15, 60_000)], 0, CMAX);
    let budget = ntable::packed_size(&tab, CMAX) / 3;
    let (cut, m) = ntable::cut_contexts(&tab, CMAX, budget);
    assert!(ntable::packed_size(&cut, CMAX) <= budget);
    assert!(tab.levels[0] == cut.levels[0], "length 0 is whole");
    let all: usize = (1..=CMAX).map(|l| tab.levels[l].ctx.len()).sum();
    let kept: usize = (1..=CMAX).map(|l| cut.levels[l].ctx.len()).sum();
    assert_eq!(all, kept + m);
    let mut kept_min = (u64::MAX, 0usize);
    let mut gone_max = (0u64, 0usize);
    for l in 1..=CMAX {
        let (a, b) = (&tab.levels[l], &cut.levels[l]);
        for i in 0..a.ctx.len() {
            let key = (a.total[i], CMAX - l);
            match b.find(a.ctx[i]) {
                Some(j) => {
                    kept_min = kept_min.min(key);
                    let (s, e) = (a.start[i] as usize, a.start[i + 1] as usize);
                    let (s2, e2) = (b.start[j] as usize, b.start[j + 1] as usize);
                    assert_eq!(&a.byte[s..e], &b.byte[s2..e2]);
                    assert_eq!(&a.count[s..e], &b.count[s2..e2]);
                    assert_eq!(a.total[i], b.total[j], "a kept context keeps n(s)");
                }
                None => gone_max = gone_max.max(key),
            }
        }
    }
    assert!(m > 0 && gone_max <= kept_min, "removed {gone_max:?} after kept {kept_min:?}");
    let probe = made_text(16, 2_000);
    for h in (10..probe.len()).step_by(13) {
        let mut d = [0f64; 256];
        cut.dist(&probe[h - 10..h], CMAX, &mut d);
        let s: f64 = d.iter().sum();
        assert!((s - 1.0).abs() <= TOL, "{s}");
    }
}

/// (i) the windows counted as "arm (a)'s own" are the trainer's draws: at lengths 0 and 1 the table of
/// `Mode::Windows` equals K0's byte and pair counts of the same stream (`table::count_windows`, a second writer of
/// `f2 train`'s sampler `draw_full` on `(seed, "windows")`), count for count, on a made text.
#[test]
fn i_drawn_windows_are_the_trainers() {
    let tr = text(made_text(17, 40_000));
    let (seed, steps) = (9u64, 20usize);
    let tab = ntable::count_mode(&tr, Mode::Windows { seed, steps }, 1);
    let k0 = holon_reason_train::table::count_windows(&tr, seed, steps);
    let mut uni = [0u64; 256];
    let l0 = &tab.levels[0];
    for k in 0..l0.byte.len() {
        uni[l0.byte[k] as usize] = l0.count[k] as u64;
    }
    assert_eq!(&uni[..], &k0.uni[..], "length 0 against K0's byte counts");
    let l1 = &tab.levels[1];
    let mut pair = vec![0u64; 256 * 256];
    for i in 0..l1.ctx.len() {
        for k in l1.start[i] as usize..l1.start[i + 1] as usize {
            pair[256 * l1.ctx[i] as usize + l1.byte[k] as usize] = l1.count[k] as u64;
        }
    }
    assert!(pair == k0.pair, "length 1 against K0's pair counts");
}

/// Made differences `m + s, m - s, ...` (400 of them): mean `m` and standard error `s sqrt(400 / 399) / 20`.
fn made_pair(m: f64, s: f64) -> (Vec<f64>, Vec<f64>) {
    let table: Vec<f64> = (0..400).map(|i| 1.5 + 0.001 * (i % 7) as f64).collect();
    let arm: Vec<f64> = table.iter().enumerate().map(|(i, t)| t + m + if i % 2 == 0 { s } else { -s }).collect();
    (arm, table)
}

/// (j) the bars of KN and KP: the threshold is three standard errors (2.99 misses, 3.01 is met), the difference is
/// the arm's bits less the table's (an arm over the table by 3.01 standard errors is met, the reverse missed), KN's
/// cell is the table of 5 bytes on the first 3,072,000 bytes, and that budget is a 1,500-step run's predictions.
#[test]
fn j_the_bars() {
    let s = 0.05;
    let se = s * (400.0f64 / 399.0).sqrt() / 20.0;
    for (ratio, want) in [(2.99, "MISSED"), (3.01, "MET")] {
        let (arm, table) = made_pair(ratio * se, s);
        let (m, se2, r, v) = ntable::kn_bar(&arm, &table);
        assert!((m - ratio * se).abs() < 1e-9 && (se2 - se).abs() < 1e-9, "{m} {se2}");
        assert!((r - ratio).abs() < 1e-6, "ratio {r} against {ratio}");
        assert_eq!(v, want, "ratio {ratio}");
        let (m, _, _, v) = ntable::kn_bar(&table, &arm);
        assert!(m < 0.0);
        assert_eq!(v, "MISSED", "the table over the arm by {ratio} standard errors");
    }
    assert_eq!(ntable::verdict(-0.1, 4.0), "MISSED");
    assert_eq!(ntable::FIRST, RECIPE.steps * RECIPE.batch * T);
    assert!(ntable::is_kn_bar_cell(Mode::First(3_072_000), 5));
    for (mode, c) in [(Mode::First(3_072_000), 4), (Mode::First(3_072_000), 6), (Mode::Whole, 5), (Mode::First(3_071_999), 5)] {
        assert!(!ntable::is_kn_bar_cell(mode, c), "{mode:?} {c}");
    }
    assert!(!ntable::is_kn_bar_cell(Mode::Windows { seed: 9, steps: 1500 }, 5));
    // KP: G(arm) - G(table) on made places; the arm's gain 0.2 over a level table's, the bar met, the reverse missed
    let mut r = SplitMix64(5);
    let mk = |g: f64, r: &mut SplitMix64| -> Vec<[f64; T]> {
        (0..400)
            .map(|_| {
                let mut w = [0f64; T];
                let e = 0.02 * r.normal();
                for (t, v) in w.iter_mut().enumerate() {
                    let place = t + 1;
                    *v = 1.5 + if (9..=32).contains(&place) { g + e } else { 0.0 } + if place <= 8 { 9.0 } else { 0.0 } + if (33..=64).contains(&place) { 7.0 } else { 0.0 };
                }
                w
            })
            .collect()
    };
    let arm = mk(0.2, &mut r);
    let tab = mk(0.0, &mut r);
    for w in &arm {
        let mut a = 0.0;
        for t in 8..32 {
            a += w[t];
        }
        let mut b = 0.0;
        for t in 64..128 {
            b += w[t];
        }
        assert!((ntable::gain(w) - (a / 24.0 - b / 64.0)).abs() < 1e-12);
    }
    let (m, _, _, v) = ntable::kp_bar(&arm, &tab);
    assert!((m - 0.2).abs() < 0.01, "{m}");
    assert_eq!(v, "MET");
    assert_eq!(ntable::kp_bar(&tab, &arm).3, "MISSED");
}

/// (k) the second draw: 400 windows inside the scoring range, none meeting another of its own or one of the first
/// draw's, the same on a second call.
#[test]
fn k_second_draw_disjoint() {
    let len = 2_000_000;
    let first: Vec<usize> = score_starts(len, 400).into_iter().map(|s| s as usize).collect();
    let second = ntable::second_draw(len, &first, 400, 9);
    assert_eq!(second.len(), 400);
    assert_eq!(second, ntable::second_draw(len, &first, 400, 9));
    // ORIGIN-1's own windows meet one another (score_starts draws starts, not spans); the second draw's meet none.
    for (i, &s) in second.iter().enumerate() {
        for (j, &h) in first.iter().chain(second.iter()).enumerate() {
            if j != 400 + i {
                assert!(s + T + 1 <= h || h + T + 1 <= s, "windows at {s} and {h} meet");
            }
        }
    }
    assert!(second.iter().all(|&s| s < len - T - 2));
}

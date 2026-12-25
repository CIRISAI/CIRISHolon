//! R45, KR: the cut by cost (`src/ncost.rs`). Each test has a planted fault in `plants_kr.sh`.
//!
//! Made texts: stories of a small vocabulary drawn by SplitMix64 (KQ's generator, `tests/nprune.rs`), and for the sum
//! identity on real text the first 400,000 bytes of TinyStories-valid (checked by digest as the whole file).
//!
//! **Bounds.** `u = 2^-53`, `gamma_m = m u / (1 - m u)`. A sum in floating point of `m` terms `t_i`, each formed with at
//! most two roundings (a difference and a product), is within `gamma_{m+2} sum |t_i|` of the exact sum of the exact
//! terms (Higham, Accuracy and Stability of Numerical Algorithms, 2nd ed., section 4.2 and lemma 3.1). Both routes read
//! the same logarithms of the same probabilities (test 1 checks the probabilities equal bit for bit first), so the two
//! routes differ only by their sums: the bound is the sum of the two routes' bounds, each with
//! `S = sum over places of |log2 K_l| + |log2 K_{l-1}|`, which is at least `sum |t_i|` for every grouping of the terms.

use holon_reason_train::data::Text;
use holon_reason_train::ncost;
use holon_reason_train::nescape::{Escape, Reading};
use holon_reason_train::nprune;
use holon_reason_train::ntable::{self, NTable, CMAX};
use holon_reason_train::rng::SplitMix64;
use std::collections::HashMap;
use std::path::Path;

const U: f64 = 1.0 / 9_007_199_254_740_992.0;
const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";

fn gam(m: usize) -> f64 {
    let mu = m as f64 * U;
    mu / (1.0 - mu)
}

fn made(seed: u64, n: usize, opening: &str) -> Vec<u8> {
    const W: [&str; 24] = [
        "the", "cat", "sat", "on", "mat", "dog", "ran", "to", "a", "big", "red", "sun", "and", "her", "mom", "said", "hi",
        "play", "Lily", "Tom", "saw", "tree", "happy", "box",
    ];
    let mut r = SplitMix64(seed);
    let mut t: Vec<u8> = opening.as_bytes().to_vec();
    while t.len() < n {
        let k = 3 + (r.next() % 6) as usize;
        for i in 0..k {
            let w = if i == 0 && r.next() % 3 == 0 { "the cat" } else { W[(r.next() % W.len() as u64) as usize] };
            t.extend_from_slice(w.as_bytes());
            t.push(if i + 1 == k { b'.' } else { b' ' });
        }
        t.push(b' ');
    }
    t.truncate(n);
    t
}

fn packed(kq: &nprune::Kq) -> usize {
    ntable::pack(&kq.first, kq.c).len() + ntable::pack(&kq.plain, kq.plain.order()).len()
}

fn full_size(t: &NTable) -> usize {
    let none: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    packed(&nprune::cut_with(t, &nprune::k_counts(t), &none))
}

/// (1) The cost by a second route. `K_l(x | s)` of `k_plain` equals nescape's probability bit for bit at every entry of
/// every length; and `cost(s)`, formed on the table, equals the walk over the text's places: at every place `j >= l`
/// whose last `l` bytes are `s`, `log2 K_l(x_j | s) - log2 K_{l-1}(x_j | s')` by nescape with `s'` = the last `l - 1`
/// bytes, summed; within the bound of the module's head.
#[test]
fn one_cost_by_a_second_route() {
    const C: usize = 5;
    let text = made(45, 4_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let e = Escape::new(&t);
    let kp = ncost::k_plain(&t);
    let mut checked = 0usize;
    for l in 0..=C {
        let lev = &t.levels[l];
        for i in 0..lev.ctx.len() {
            let s: Vec<u8> = (0..l).rev().map(|b| (lev.ctx[i] >> (8 * b)) as u8).collect();
            for k in lev.start[i] as usize..lev.start[i + 1] as usize {
                let want = e.prob(Reading::K, &s, lev.byte[k], l);
                assert_eq!(kp[l][k].to_bits(), want.to_bits(), "K_{l} at {s:?}, {}", lev.byte[k]);
                checked += 1;
            }
        }
    }
    let cost = ncost::cost_from(&t, &kp);
    let (mut worst, mut n_neg, mut n_ctx) = (0f64, 0usize, 0usize);
    for l in 1..=C {
        // the walk: per context, the sum and the sum of magnitudes, and the count of places
        let mut walk: HashMap<u64, (f64, f64, usize)> = HashMap::new();
        for j in l..text.len() {
            let a = e.prob(Reading::K, &text[j - l..j], text[j], l).log2();
            let b = e.prob(Reading::K, &text[j - l + 1..j], text[j], l - 1).log2();
            let w = walk.entry(ntable::ctx_key(&text[j - l..j])).or_insert((0.0, 0.0, 0));
            w.0 += a - b;
            w.1 += a.abs() + b.abs();
            w.2 += 1;
        }
        let lev = &t.levels[l];
        assert_eq!(walk.len(), lev.ctx.len());
        for i in 0..lev.ctx.len() {
            let (sum, mag, n) = walk[&lev.ctx[i]];
            let u = (lev.start[i + 1] - lev.start[i]) as usize;
            let bound = (gam(u + 2) + gam(n + 2)) * mag;
            let d = (cost[l][i] - sum).abs();
            assert!(d <= bound, "length {l}, context {i}: table {} walk {sum} differ by {d:e} over {bound:e}", cost[l][i]);
            worst = worst.max(d / bound.max(f64::MIN_POSITIVE));
            n_neg += (cost[l][i] < 0.0) as usize;
            n_ctx += 1;
        }
    }
    println!("{checked} entries equal to nescape bit for bit; {n_ctx} costs equal to the walk, worst at {worst:.3} of the bound; {n_neg} costs under zero");
    assert!(n_neg > 0, "the made text must give costs under zero");
}

/// The sum identity at length `l` on `text` with table `t`: `sum_s cost(s)` against `B_{l-1} - B_l`, the text's bits
/// under K at `l - 1` less its bits under K at `l` over the places `j >= l`, each walked by nescape. Returns the
/// difference over its bound.
fn identity(text: &[u8], t: &NTable, cost: &[Vec<f64>], e: &Escape, l: usize) -> f64 {
    let (mut b_lo, mut b_hi, mut mag) = (0f64, 0f64, 0f64);
    let mut d = [0f64; 256];
    for j in l..text.len() {
        e.dist(Reading::K, &text[j - l..j], l, &mut d);
        let a = d[text[j] as usize].log2();
        e.dist(Reading::K, &text[j - l + 1..j], l - 1, &mut d);
        let b = d[text[j] as usize].log2();
        b_hi -= a;
        b_lo -= b;
        mag += a.abs() + b.abs();
    }
    let n = text.len() - l;
    let tab: f64 = cost[l].iter().sum();
    let umax = (0..t.levels[l].ctx.len()).map(|i| (t.levels[l].start[i + 1] - t.levels[l].start[i]) as usize).max().unwrap();
    // the table route: u terms in a context, then one sum over the contexts; the walk: two sums of n terms and their
    // difference
    let bound = (gam(umax + 2 + t.levels[l].ctx.len()) + 2.0 * gam(n + 2)) * mag;
    let diff = (tab - (b_lo - b_hi)).abs();
    println!("length {l}: sum of cost {tab:.6} bits; B_(l-1) - B_l = {:.6} ({b_lo:.3} - {b_hi:.3}); difference {diff:e}, bound {bound:e}", b_lo - b_hi);
    assert!(diff <= bound, "length {l}: the sum of the costs {tab} is not B_(l-1) - B_l {}", b_lo - b_hi);
    diff / bound
}

/// (2) The sum identity. Every place `j >= l` of the text has exactly one context of length `l` (its last `l` bytes)
/// and is counted once in `n(s, x_j)`, so `sum_s sum_x n(s, x) (log2 K_l(x | s) - log2 K_{l-1}(x | s')) = sum_{j >= l}
/// (log2 K_l(x_j | s_j) - log2 K_{l-1}(x_j | s'_j)) = B_{l-1} - B_l`. On the made text at every length; on real text
/// (the first 400,000 bytes of TinyStories-valid) at `l = 3`.
#[test]
fn two_sum_identity() {
    const C: usize = 5;
    let text = made(46, 5_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let e = Escape::new(&t);
    let cost = ncost::cost_from(&t, &ncost::k_plain(&t));
    for l in 1..=C {
        identity(&text, &t, &cost, &e, l);
    }
    let real = Text::valid(Path::new(TRAIN));
    let text = &real.bytes[..400_000];
    let t = ntable::count(&[text], 0, 3);
    let e = Escape::new(&t);
    let cost = ncost::cost_from(&t, &ncost::k_plain(&t));
    identity(text, &t, &cost, &e, 3);
}

/// The test's own `bytes(s)`: the record and the entries in the uncut first file, widths by the KNT1 rule formed here.
fn own_bytes(t: &NTable) -> Vec<Vec<usize>> {
    let kc = nprune::k_counts(t);
    let wd = |m: u64| if m < 256 { 1 } else if m < 65536 { 2 } else { 4 };
    (0..=t.order())
        .map(|l| {
            let kw = if l <= 4 { 4 } else { 8 };
            let tw = wd(kc[l].total.iter().copied().max().unwrap_or(0));
            let cw = wd(kc[l].count.iter().copied().max().unwrap_or(0) as u64);
            t.levels[l]
                .ctx
                .iter()
                .map(|&key| match kc[l].ctx.binary_search(&key) {
                    Ok(i) => kw + 4 + tw + (kc[l].start[i + 1] - kc[l].start[i]) as usize * (1 + cw),
                    Err(_) => 0,
                })
                .collect()
        })
        .collect()
}

/// The brute force: at each step every context not removed whose children (contexts one byte longer ending in it) are
/// all removed is a candidate; the least `(ratio, n(s), longest, key)` must be the order's next. Returns the steps.
fn brute(t: &NTable, ratio: &[Vec<f64>], order: &[(u64, u8, u32, u32)]) -> usize {
    let none: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    brute_from(t, ratio, &none, order)
}

/// [`brute`] from a state with the contexts `gone0` already removed: `order` holds every other context once.
fn brute_from(t: &NTable, ratio: &[Vec<f64>], gone0: &[Vec<bool>], order: &[(u64, u8, u32, u32)]) -> usize {
    let c = t.order();
    let mut gone: Vec<Vec<bool>> = gone0.to_vec();
    // children by the test's own suffix rule
    let mut kids: Vec<Vec<Vec<usize>>> = t.levels.iter().map(|l| vec![Vec::new(); l.ctx.len()]).collect();
    for l in 2..=c {
        for (i, &key) in t.levels[l].ctx.iter().enumerate() {
            let sk = key & ((1u64 << (8 * (l - 1))) - 1);
            let j = t.levels[l - 1].ctx.binary_search(&sk).unwrap();
            kids[l - 1][j].push(i);
        }
    }
    let left: usize = (1..=c).map(|l| gone[l].iter().filter(|&&g| !g).count()).sum();
    assert_eq!(order.len(), left, "the order holds every context not yet removed once");
    for (step, &(_, _, l, i)) in order.iter().enumerate() {
        let mut best: Option<(f64, u64, usize, u64, usize, usize)> = None;
        for ll in 1..=c {
            for ii in 0..t.levels[ll].ctx.len() {
                if gone[ll][ii] || (ll < c && kids[ll][ii].iter().any(|&k| !gone[ll + 1][k])) {
                    continue;
                }
                let cand = (ratio[ll][ii], t.levels[ll].total[ii], CMAX - ll, t.levels[ll].ctx[ii], ll, ii);
                let better = match best {
                    None => true,
                    Some(b) => cand.0.total_cmp(&b.0).then(cand.1.cmp(&b.1)).then(cand.2.cmp(&b.2)).then(cand.3.cmp(&b.3)).is_lt(),
                };
                if better {
                    best = Some(cand);
                }
            }
        }
        let b = best.unwrap();
        assert_eq!((l as usize, i as usize), (b.4, b.5), "step {step}: the order removes ({l}, {i}), the least removable is ({}, {})", b.4, b.5);
        gone[l as usize][i as usize] = true;
    }
    order.len()
}

/// (3) The order: the removed set closed at every prefix (no kept context ends in a removed one), and, on a made text
/// by brute force, each removal the least `(cost / bytes, n(s), longest, key)` among the contexts removable at that
/// moment, with the costs as formed and with every cost zero (every ratio a tie).
#[test]
fn three_order_closed_and_least() {
    const C: usize = 4;
    let text = made(47, 2_500, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let (order, cost, bytes, _) = ncost::order_of(&t);
    let rank = nprune::ranks(&t, C, &order);
    assert_eq!(nprune::order_breaks(&t, C, &rank), 0, "a context is removed before a longer one that ends in it");
    for m in (0..=order.len()).step_by(97) {
        assert_eq!(nprune::mask_breaks(&t, C, &nprune::removed_mask(&t, C, &rank, m)), 0);
    }
    let own = own_bytes(&t);
    assert_eq!(bytes, own, "bytes(s)");
    let ratio: Vec<Vec<f64>> = cost.iter().zip(&own).map(|(c, b)| c.iter().zip(b).map(|(&c, &b)| if b == 0 { f64::NEG_INFINITY } else { c / b as f64 }).collect()).collect();
    let n = brute(&t, &ratio, &order);
    let zero: Vec<Vec<f64>> = t.levels.iter().map(|l| vec![0.0; l.ctx.len()]).collect();
    let tie_order = ncost::removal_order(&t, zero.clone());
    brute(&t, &zero, &tie_order);
    assert_ne!(order, tie_order, "the cost changes the order");
    println!("{n} removals checked by brute force with the costs and with every cost zero");
}

/// KQ's cell formed by the test alone: KN's order by its own sort, the least `m` whose two files pack within `budget`
/// (every `m` tried, as KQ's scan does).
fn kq_by_hand(t: &NTable, budget: usize) -> (usize, nprune::Kq) {
    let c = t.order();
    let mut order: Vec<(u64, usize, usize, u64, usize)> = Vec::new();
    for l in 1..=c {
        for (i, &key) in t.levels[l].ctx.iter().enumerate() {
            order.push((t.levels[l].total[i], CMAX - l, l, key, i));
        }
    }
    order.sort();
    let kc = nprune::k_counts(t);
    let mut removed: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    for m in 0..=order.len() {
        let kq = nprune::cut_with(t, &kc, &removed);
        if packed(&kq) <= budget {
            return (m, kq);
        }
        if m < order.len() {
            removed[order[m].2][order[m].4] = true;
        }
    }
    panic!("no prefix fits");
}

/// (4) With the order replaced by KN's order the code gives KQ's cell bit for bit: the same contexts removed, the same
/// first file, the same discounts and every distribution equal at the places of a second text.
#[test]
fn four_kn_order_gives_kq() {
    const C: usize = 4;
    let text = made(48, 3_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let budget = full_size(&t) * 55 / 100;
    let b = nprune::build_with_order(&t, budget, &nprune::context_order(&t, C)).unwrap();
    let (m, kq) = kq_by_hand(&t, budget);
    assert_eq!(b.m, m, "contexts removed");
    assert_eq!(b.kq.first, kq.first, "the first file's counts");
    assert_eq!(b.kq.disc, kq.disc, "the discounts");
    let s = made(4848, 3_000, "");
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    for p in 8..s.len() {
        let hist = &s[p - p % 9..p];
        b.kq.dist(hist, &mut d1);
        kq.dist(hist, &mut d2);
        assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "at {p}");
    }
    println!("KN's order through build_with_order: {m} contexts removed, equal to KQ's cell formed by hand");
}

/// (5) The budget: KR's two files within it, and one removal fewer in KR's order over it, at six budgets.
#[test]
fn five_budget() {
    const C: usize = 5;
    let text = made(49, 12_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let kc = nprune::k_counts(&t);
    let full = full_size(&t);
    for pct in [95usize, 80, 65, 50, 40, 30] {
        let budget = full * pct / 100;
        let k = ncost::build(&t, budget).unwrap();
        let both = packed(&k.built.kq);
        assert_eq!(both, k.built.first_bytes + k.built.plain_bytes);
        assert!(both <= budget, "{pct}%: {both} over {budget}");
        assert!(k.built.m > 0);
        let rank = nprune::ranks(&t, C, &k.order);
        let less = nprune::removed_mask(&t, C, &rank, k.built.m - 1);
        let over = packed(&nprune::cut_with(&t, &kc, &less));
        assert!(over > budget, "{pct}%: one removal fewer gives {over}, within {budget}");
        println!("{pct}% of {full}: {} removed, {both} within {budget}; one fewer {over}", k.built.m);
    }
}

/// (6) KR's cut read: every distribution sums to one within KQ's derived bound (`tests/nprune.rs`, `SUM_TOL` at the
/// longest length C: `(8 (C + 1) + 256) 2^-53`) at 2,000 places, and the two files written in KNT1 and read back in
/// place give every distribution bit for bit.
#[test]
fn six_sums_and_files() {
    const C: usize = 5;
    let sum_tol = (8.0 * (C as f64 + 1.0) + 256.0) * U;
    let text = made(50, 12_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let k = ncost::build(&t, full_size(&t) / 2).unwrap();
    let kq = &k.built.kq;
    let back = nprune::KqFiles::open(ntable::pack(&kq.first, C), ntable::pack(&kq.plain, kq.plain.order())).unwrap();
    let s = made(5050, 6_000, "");
    let (mut d, mut d2) = ([0f64; 256], [0f64; 256]);
    let mut worst = 0f64;
    for i in 0..2000 {
        let p = 8 + i * 2;
        let hist = &s[p - i % 9..p];
        kq.dist(hist, &mut d);
        let sum: f64 = d.iter().sum();
        assert!(d.iter().all(|v| v.is_finite() && *v > 0.0));
        worst = worst.max((sum - 1.0).abs());
        assert!((sum - 1.0).abs() <= sum_tol, "at {p}: sum {sum:e}");
        back.dist(hist, &mut d2);
        assert!(d.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "at {p}: the files read back differ");
    }
    println!("2,000 places: worst |sum - 1| {worst:e} against {sum_tol:e}; files read back equal");
}

/// The cut `kq` with the context of length `l` as the top: its first file, second file and discounts taken to `l`.
/// At a history of `l` bytes or more KQ's place rule reads lengths 0 to `l` on the first file, a context not in the
/// file passing the shorter reading on.
fn cut_to(kq: &nprune::Kq, l: usize) -> nprune::Kq {
    let pl = l.min(kq.plain.order());
    nprune::Kq {
        c: l,
        first: kq.first.upto(l),
        plain: kq.plain.upto(pl),
        disc: kq.disc[..=l].to_vec(),
        disc_plain: kq.disc_plain[..=pl].to_vec(),
    }
}

fn key_bytes(key: u64, l: usize) -> Vec<u8> {
    (0..l).rev().map(|b| (key >> (8 * b)) as u8).collect()
}

/// (7) The cost formed again (`kr reform`, no bar). At two prefixes of KR's order (none removed, and two fifths), for
/// every kept context `s` of length `l`, `costs_on_cut` equals the sum over `s`'s plain entries of
/// `n(s, x) (log2 Kq_l(x | s) - log2 Kq_{l-1}(x | s'))` read by KQ's own reader on the cut taken to `l` and to `l - 1`
/// ([`cut_to`]), within `2 gamma_{u+2} sum |terms|` (the module head's bound; the two routes read the same
/// probabilities, so they part only in their sums); a removed context holds NaN. The text opens on bytes seen once
/// ("Zq "), so kept contexts with no entry in the cut's first file are read (the pass-on), and contexts of `bytes(s)`
/// zero go first (`ratio_of` gives minus infinity, checked against the test's own ratio). Then the repricing: from
/// two fifths on, with the costs formed again, every removal is the least `(ratio, n(s), longest, key)` among the
/// contexts removable then, by brute force, every context is removed once, and the order stays closed.
#[test]
fn seven_cost_formed_again() {
    const C: usize = 4;
    let text = made(51, 3_000, "Zq the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let kc = nprune::k_counts(&t);
    let (_, cost, bytes, _) = ncost::order_of(&t);
    let own = own_bytes(&t);
    let zero = (1..=C).map(|l| own[l].iter().filter(|&&b| b == 0).count()).sum::<usize>();
    assert!(zero > 0, "the text's opening must give contexts of zero bytes");
    let own_ratio: Vec<Vec<f64>> = cost.iter().zip(&own).map(|(c, b)| c.iter().zip(b).map(|(&c, &b)| if b == 0 { f64::NEG_INFINITY } else { c / b as f64 }).collect()).collect();
    let lib = ncost::ratio_of(&cost, &bytes);
    for l in 1..=C {
        for i in 0..lib[l].len() {
            assert_eq!(lib[l][i].to_bits(), own_ratio[l][i].to_bits(), "ratio at ({l}, {i}), bytes {}", own[l][i]);
        }
    }
    let all: usize = (1..=C).map(|l| t.levels[l].ctx.len()).sum();
    let mut rem = ncost::Remover::new(&t, lib);
    let mut seq: Vec<(u64, u8, u32, u32)> = Vec::new();
    let (mut worst, mut n_kept, mut n_pass) = (0f64, 0usize, 0usize);
    let mut last = Vec::new();
    for target in [0usize, all * 2 / 5] {
        while seq.len() < target {
            let (l, i) = rem.next().unwrap();
            seq.push(rem.tuple(l, i));
        }
        let removed = rem.done.clone();
        let kq = nprune::cut_with(&t, &kc, &removed);
        let again = ncost::costs_on_cut(&t, &kq, &removed);
        for l in 1..=C {
            let (top, low) = (cut_to(&kq, l), cut_to(&kq, l - 1));
            let lev = &t.levels[l];
            for i in 0..lev.ctx.len() {
                if removed[l][i] {
                    assert!(again[l][i].is_nan(), "a removed context's cost formed again is NaN");
                    continue;
                }
                let s = key_bytes(lev.ctx[i], l);
                n_pass += kq.first.levels[l].find(lev.ctx[i]).is_none() as usize;
                let (mut sum, mut mag) = (0f64, 0f64);
                for k in lev.start[i] as usize..lev.start[i + 1] as usize {
                    let x = lev.byte[k];
                    let a = top.prob(&s, x).log2();
                    let b = low.prob(&s[1..], x).log2();
                    sum += lev.count[k] as f64 * (a - b);
                    mag += lev.count[k] as f64 * (a.abs() + b.abs());
                }
                let u = (lev.start[i + 1] - lev.start[i]) as usize;
                let bound = 2.0 * gam(u + 2) * mag;
                let d = (again[l][i] - sum).abs();
                assert!(d <= bound, "after {target} removals, length {l}, context {i}: formed again {} by KQ's reader {sum}, {d:e} over {bound:e}", again[l][i]);
                worst = worst.max(d / bound.max(f64::MIN_POSITIVE));
                n_kept += 1;
            }
        }
        last = again;
    }
    assert!(n_pass > 0, "a kept context with no entry in the cut's first file must be read");
    let gone0 = rem.done.clone();
    let ratio2 = ncost::ratio_of(&last, &bytes);
    rem.reprice(ratio2.clone());
    let mut tail = Vec::new();
    while let Some((l, i)) = rem.next() {
        tail.push(rem.tuple(l, i));
    }
    let n = brute_from(&t, &ratio2, &gone0, &tail);
    seq.extend_from_slice(&tail);
    assert_eq!(seq.len(), all, "every context removed once");
    let rank = nprune::ranks(&t, C, &seq);
    assert_eq!(nprune::order_breaks(&t, C, &rank), 0, "the order formed again breaks the closure");
    println!("{n_kept} costs formed again equal to KQ's reader, worst at {worst:.3} of the bound ({n_pass} read through a context not in the file, {zero} of zero bytes); {n} removals after the repricing checked by brute force");
}

/// (8) Part (ii) of a reproduction (`kr reproduce`, `kr bar`): the cut's two files written to disk, read back from the
/// paths alone, give each window within 1e-9 of the reading in memory, the files' sizes on disk are the build's, and a
/// file on disk with one count changed (the count of an entry the windows read, its context's sum with it) is read
/// outside 1e-9: the read-back reads the files, not the cut.
#[test]
fn eight_files_read_back_from_disk() {
    const C: usize = 5;
    let text = made(52, 12_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    let k = ncost::build(&t, full_size(&t) / 2).unwrap();
    let kq = &k.built.kq;
    let s = made(5252, 20_000, "");
    let starts: Vec<usize> = (0..40).map(|i| i * 400).collect();
    let mine: Vec<f64> = starts.iter().map(|&p| ntable::mean(&kq.window_bits(&s, p))).collect();
    let dir = std::env::temp_dir().join(format!("kr_ncost_eight_{}", std::process::id()));
    let (f, back) = ncost::reread(kq, &dir, "cut", &s, &starts).unwrap();
    assert_eq!(std::fs::metadata(&f.first_path).unwrap().len() as usize, k.built.first_bytes, "first file on disk");
    assert_eq!(std::fs::metadata(&f.plain_path).unwrap().len() as usize, k.built.plain_bytes, "second file on disk");
    let (w, m) = ncost::gaps(&mine, &back);
    assert!(w <= 1e-9 && m <= 1e-9, "files read back: worst {w:e}, mean {m:e}");
    // one count changed in the first file on disk
    let mut bad = nprune::Kq { c: kq.c, first: kq.first.clone(), plain: kq.plain.clone(), disc: kq.disc.clone(), disc_plain: kq.disc_plain.clone() };
    let mut changed = None;
    'find: for &p in &starts {
        for tt in C..crate_t() {
            let key = ntable::ctx_key(&s[p + tt + 1 - C..p + tt + 1]);
            let lev = &mut bad.first.levels[C];
            if let Some(i) = lev.find(key) {
                let a = lev.start[i] as usize;
                lev.count[a] += 1;
                lev.total[i] += 1;
                changed = Some((p, tt));
                break 'find;
            }
        }
    }
    assert!(changed.is_some(), "an entry the windows read");
    let bad_files = ncost::write_files(&bad, &dir, "bad").unwrap();
    std::fs::copy(&bad_files.first_path, &f.first_path).unwrap();
    let back2 = ncost::read_files(&f.first_path, &f.plain_path, &s, &starts).unwrap();
    let (w2, _) = ncost::gaps(&mine, &back2);
    std::fs::remove_dir_all(&dir).unwrap();
    assert!(w2 > 1e-9, "a file with one count changed is read within 1e-9 ({w2:e}): the read-back does not read the file");
    println!("40 windows read back from disk within {w:e} (mean {m:e}); one count changed at {changed:?}: worst {w2:e}");
}

fn crate_t() -> usize {
    holon_reason_train::train::T
}

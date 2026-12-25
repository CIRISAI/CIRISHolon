//! R43, KQ: the cut made for the reading (`src/nprune.rs`). Each test has a planted fault in `plants_kq.sh`.
//!
//! Every test reads made texts: stories of a small vocabulary drawn by SplitMix64, the first text (counted) opening
//! with "the cat sat on the mat. " so that its first entry at length `C - 1 = 4`, ("the ", 'c'), is counted many times
//! (the test that needs it checks it), and a second text of another seed for the places read.
//!
//! The bound on a sum of 256 values, `SUM_TOL = (8 (C + 1) + 256) 2^-53`, from K's own operations. At a length each
//! value is `(a + g p) / n` with `a = cnt - D` (one rounding), `g = D1 N1 + D2 N2 + D3+ N3+` (three products and two
//! sums of positive terms, five roundings), then one product, one sum of positive terms and one quotient: the value's
//! relative error grows by at most `8 * 2^-53` a length, from the exact 1/256, through `C + 1` lengths. The exact
//! values with the discounts as stored sum to one (`sum_x max(a_x - D(a_x), 0) + g = a(s)` since every stored `D(i)`
//! is at most `i`), and the sum in byte order adds at most `255 * 2^-53`; one more `2^-53` holds the second-order terms
//! (`(8 * 9 * 2^-53)^2` is far under `2^-53`).

use holon_reason_train::nescape::{Disc, DiscForm, Escape, Reading};
use holon_reason_train::nprune::{self, KqFiles, Kq};
use holon_reason_train::ntable::{self, NTable, CMAX};
use holon_reason_train::rng::SplitMix64;
use std::collections::{BTreeMap, BTreeSet, HashMap};

const C: usize = 5;
const SUM_TOL: f64 = (8.0 * (C as f64 + 1.0) + 256.0) / 9_007_199_254_740_992.0;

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

fn counted() -> (Vec<u8>, NTable) {
    let text = made(43, 24_000, "the cat sat on the mat. ");
    let t = ntable::count(&[&text], 0, C);
    (text, t)
}

fn places() -> Vec<u8> {
    made(4343, 6_000, "")
}

/// The two files' bytes together, from packing them.
fn packed(kq: &Kq) -> usize {
    ntable::pack(&kq.first, kq.c).len() + ntable::pack(&kq.plain, kq.plain.order()).len()
}

fn full_size(t: &NTable) -> usize {
    let none: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    packed(&nprune::cut_with(t, &nprune::k_counts(t), &none))
}

/// (1) Nothing removed: KQ is nescape's K on the uncut table bit for bit at every place with at least C bytes known
/// and at every place with 0 to 3 bytes known (the top on the plain counts, as KE's place rule reads it). At 4 bytes
/// known (4 to C - 1) KQ reads the top on the first file's continuation counts, nescape on the plain counts: they
/// differ there, and the test sees them differ.
#[test]
fn one_nothing_removed_is_nescape_k() {
    let (_, t) = counted();
    let b = nprune::build(&t, usize::MAX).unwrap();
    assert_eq!(b.m, 0);
    let e = Escape::new(&t);
    let s = places();
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    let (mut same, mut differ_at_4) = (0usize, 0usize);
    for p in (8..s.len()).step_by(7) {
        for h in 0..=8usize {
            let hist = &s[p - h..p];
            b.kq.dist(hist, &mut d1);
            e.dist(Reading::K, hist, C, &mut d2);
            let eq = d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits());
            if h >= C || h <= 3 {
                assert!(eq, "h {h} at {p}: KQ with nothing removed differs from nescape's K");
                same += 1;
            } else if !eq {
                differ_at_4 += 1;
            }
        }
    }
    println!("nothing removed: {same} places equal bit for bit; at 4 bytes known {differ_at_4} places differ (the place rule)");
    assert!(differ_at_4 > 0);
}

/// (2) Every context of length C removed: the revised counts at C - 1 are the table's plain n(s', x) at every entry but
/// the one at the text's first place, (text[0..C-1], text[C-1]), which has no byte before it and holds n - 1; and KQ
/// at C is nescape's K at C - 1 on the uncut table bit for bit at every place with at least C bytes known whose last
/// C - 1 bytes are not text[0..C-1].
#[test]
fn two_every_context_of_c_removed_gives_k_at_c_minus_1() {
    let (text, t) = counted();
    let mut removed: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    removed[C].iter_mut().for_each(|r| *r = true);
    let kq = nprune::cut_with(&t, &nprune::k_counts(&t), &removed);
    assert!(kq.first.levels[C].ctx.is_empty());
    let mut want = t.levels[C - 1].clone();
    let s0 = ntable::ctx_key(&text[..C - 1]);
    let i = want.find(s0).unwrap();
    let k = want.start[i] as usize + want.byte[want.start[i] as usize..want.start[i + 1] as usize].binary_search(&text[C - 1]).unwrap();
    assert!(want.count[k] >= 6, "the first entry is counted {} times: the made text must count it 6 or more", want.count[k]);
    want.count[k] -= 1;
    want.total[i] -= 1;
    assert_eq!(kq.first.levels[C - 1], want, "the revised counts at C - 1 are the plain counts (the first entry less one)");
    let e = Escape::new(&t);
    assert_eq!(kq.disc[C - 1], e.disc_raw[C - 1], "the counts of counts at C - 1 are the plain ones");
    let s = places();
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    let (mut same, mut first_ctx) = (0usize, 0usize);
    for p in 8..s.len() {
        let hist = &s[p - (C + p % 4).min(8)..p];
        kq.dist(hist, &mut d1);
        e.dist(Reading::K, hist, C - 1, &mut d2);
        let eq = d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits());
        if ntable::ctx_key(&hist[hist.len() - (C - 1)..]) == s0 {
            first_ctx += 1;
            assert!(!eq, "the first entry's context reads its own count less one");
        } else {
            assert!(eq, "at {p}: KQ at C with every C removed differs from K at C - 1");
            same += 1;
        }
    }
    println!("every context of C removed: {same} places equal bit for bit to K at C - 1; {first_ctx} places in the first entry's context differ");
    assert!(first_ctx > 0);
}

/// (3) Conservation, by an enumeration of the text of its own. With `Y(s', x)` the different bytes `y` for which
/// `y s' x` occurs in the text, the original count K reads at a length `l` under `C` is `|Y(s', x)|`. The revision adds,
/// for each removed `y s'` with an entry at `x` (`a(y s', x) >= 1`), `a(y s', x) - 1`. So
/// `a(s', x) = sum over y in Y(s', x) of [y s' kept] + [y s' removed] max(a(y s', x), 1)`:
/// a removed `y s'` with no entry at `x` (`a = 0`, every `y s' x` at the text's first place) still counts its one `y`.
/// The test forms `n` and `Y` from the text, the removed set as KN's order's first `m` contexts (its own sort), `a` at
/// `C` as `n` and below by that identity from `C` down, and checks the first file equal to the kept contexts' nonzero
/// `a` exactly: the same contexts, bytes, counts and sums. It checks the made budget gives chains (a removed context
/// under `C` with a removed longer one) and kept contexts that receive returns.
#[test]
fn three_conservation_by_enumeration() {
    let (text, t) = counted();
    let budget = full_size(&t) * 55 / 100;
    let b = nprune::build(&t, budget).unwrap();
    // n(s, x) at every length, from the text
    let mut n: Vec<BTreeMap<Vec<u8>, BTreeMap<u8, u64>>> = vec![BTreeMap::new(); C + 1];
    for l in 0..=C {
        for j in l..text.len() {
            *n[l].entry(text[j - l..j].to_vec()).or_default().entry(text[j]).or_default() += 1;
        }
    }
    // KN's order: least n(s), the longest first, then by place (length, bytes)
    let mut order: Vec<(u64, usize, usize, Vec<u8>)> = Vec::new();
    for l in 1..=C {
        for (s, m) in &n[l] {
            order.push((m.values().sum(), CMAX - l, l, s.clone()));
        }
    }
    order.sort();
    let removed: BTreeSet<Vec<u8>> = order[..b.m].iter().map(|o| o.3.clone()).collect();
    // Y(s', x) at lengths 0 to C - 1
    let mut y: Vec<HashMap<(Vec<u8>, u8), BTreeSet<u8>>> = vec![HashMap::new(); C];
    for l in 0..C {
        for j in l + 1..text.len() {
            y[l].entry((text[j - l..j].to_vec(), text[j])).or_default().insert(text[j - l - 1]);
        }
    }
    // a, from C down
    let mut a: Vec<BTreeMap<Vec<u8>, BTreeMap<u8, u64>>> = vec![BTreeMap::new(); C + 1];
    a[C] = n[C].clone();
    // a chain: a removed context whose suffix is removed too, so a return passes through a removed context under C
    let chains = removed.iter().filter(|z| z.len() >= 2 && removed.contains(&z[1..].to_vec())).count();
    let mut received = 0usize;
    for l in (0..C).rev() {
        for ((s, x), ys) in &y[l] {
            let mut v = 0u64;
            let mut gets = false;
            for &yy in ys {
                let mut ys_ = vec![yy];
                ys_.extend_from_slice(s);
                if removed.contains(&ys_) {
                    let up = a[l + 1].get(&ys_).and_then(|m| m.get(x)).copied().unwrap_or(0);
                    v += up.max(1);
                    gets |= up > 1;
                } else {
                    v += 1;
                }
            }
            if gets && !removed.contains(s) {
                received += 1;
            }
            if v > 0 {
                a[l].entry(s.clone()).or_default().insert(*x, v);
            }
        }
    }
    for l in 0..=C {
        let lev = &b.kq.first.levels[l];
        let want: Vec<(&Vec<u8>, &BTreeMap<u8, u64>)> = a[l].iter().filter(|(s, _)| l == 0 || !removed.contains(*s)).collect();
        assert_eq!(lev.ctx.len(), want.len(), "length {l}: contexts kept");
        for (i, (s, m)) in want.iter().enumerate() {
            assert_eq!(lev.ctx[i], ntable::ctx_key(s), "length {l}: context {i}");
            let got: Vec<(u8, u64)> =
                (lev.start[i] as usize..lev.start[i + 1] as usize).map(|k| (lev.byte[k], lev.count[k] as u64)).collect();
            let want: Vec<(u8, u64)> = m.iter().map(|(&x, &v)| (x, v)).collect();
            assert_eq!(got, want, "length {l}: the counts of {s:?}");
            assert_eq!(lev.total[i], m.values().sum::<u64>(), "length {l}: a(s) of {s:?}");
        }
    }
    let by_len: Vec<usize> = (0..=C).map(|l| removed.iter().filter(|s| s.len() == l).count()).collect();
    assert_eq!(by_len, b.removed_at, "the removed set by length");
    println!("conservation: {} contexts removed {by_len:?}; {chains} returns pass through a removed context under C; {received} kept contexts receive more than one", b.m);
    assert!(chains > 0 && received > 0, "the made budget must give chains and returns");
}

/// (4) The closure and the budget: the order never puts a context before a longer one that ends in it; every removed
/// set's longer contexts are removed; the two files together are within the budget, and one context fewer removed is
/// over it.
#[test]
fn four_closure_and_budget() {
    let (_, t) = counted();
    let kc = nprune::k_counts(&t);
    let order = nprune::context_order(&t, C);
    let rank = nprune::ranks(&t, C, &order);
    assert_eq!(nprune::order_breaks(&t, C, &rank), 0, "the order breaks the closure");
    let full = full_size(&t);
    for pct in [95usize, 80, 65, 50, 40, 30] {
        let budget = full * pct / 100;
        let b = nprune::build(&t, budget).unwrap();
        let mask = nprune::removed_mask(&t, C, &rank, b.m);
        assert_eq!(nprune::mask_breaks(&t, C, &mask), 0);
        let both = packed(&b.kq);
        assert_eq!(both, b.first_bytes + b.plain_bytes);
        assert!(both <= budget, "{pct}%: the two files are {both} bytes, over {budget}");
        assert!(b.m > 0);
        let less = nprune::removed_mask(&t, C, &rank, b.m - 1);
        let over = packed(&nprune::cut_with(&t, &kc, &less));
        assert!(over > budget, "{pct}%: one context fewer removed gives {over} bytes, within {budget}");
        // the budget's edge: a budget equal to the packed size found stops at the same prefix (within means at or under)
        let edge = nprune::build(&t, both).unwrap();
        assert_eq!(edge.m, b.m, "{pct}%: a budget of exactly {both} bytes, the size of the prefix of {}, is met by it", b.m);
        assert_eq!(packed(&edge.kq), both);
        println!("{pct}% of {full}: {} contexts removed, {both} bytes within {budget}; one fewer {over}; at a budget of exactly {both} the same prefix", b.m);
    }
}

/// (5) Each distribution sums to one within SUM_TOL at 2,000 places (0 to 8 bytes known), every value finite and over
/// zero, and one byte's probability is the distribution's entry bit for bit.
#[test]
fn five_sums_to_one() {
    let (_, t) = counted();
    let b = nprune::build(&t, full_size(&t) / 2).unwrap();
    let s = places();
    let mut d = [0f64; 256];
    let mut worst = 0f64;
    for k in 0..2000 {
        let p = 8 + k * 2;
        let h = k % 9;
        let hist = &s[p - h..p];
        b.kq.dist(hist, &mut d);
        let mut sum = 0.0;
        for x in 0..256 {
            assert!(d[x].is_finite() && d[x] > 0.0, "p({x}) = {} at {p}", d[x]);
            sum += d[x];
        }
        worst = worst.max((sum - 1.0).abs());
        assert!((sum - 1.0).abs() <= SUM_TOL, "at {p}, h {h}: sum {sum:e}");
        let x = s[p];
        assert_eq!(b.kq.prob(hist, x).to_bits(), d[x as usize].to_bits());
    }
    println!("2,000 places: worst |sum - 1| = {worst:e} against {SUM_TOL:e}");
}

/// (6) The two files written in KNT1 and read back in place: the discounts formed from the files alone and every
/// distribution and probability equal to the in-memory read bit for bit.
#[test]
fn six_files_read_back_equal() {
    // the stories' cut, and a cut of 8,000 bytes drawn from 64 letters: each is counted about 125 times at length 0,
    // so the empty context's n(s) takes two bytes and its counts one, and a sum read at the count's width is seen
    let mut r = SplitMix64(4344);
    let wide: Vec<u8> = (0..8000).map(|_| b'0' + (r.next() % 64) as u8).collect();
    let more: Vec<u8> = (0..3000).map(|_| b'0' + (r.next() % 64) as u8).collect();
    let (_, stories) = counted();
    files_equal(&stories, &places());
    assert!(files_equal(&ntable::count(&[&wide], 0, C), &more), "the 64-letter cut must hold a length whose two widths differ");
}

/// (7) The window's read, KN's protocol formed here in its own loop: the window at `start` predicts its bytes
/// `start + 1 .. start + 129`, place `t` (0 to 127) with exactly the `t + 1` bytes `start ..= start + t` known, none
/// from before the window. `Kq::window_bits` and `KqFiles::window_bits` equal it bit for bit at 40 windows that start
/// 8 or more bytes in, and place 1 (one byte known) reads differently from the same byte with the 4 bytes before the
/// window added, at some window.
#[test]
fn seven_window_bits_by_the_protocol() {
    let (_, t) = counted();
    let b = nprune::build(&t, full_size(&t) * 6 / 10).unwrap();
    let back = KqFiles::open(ntable::pack(&b.kq.first, C), ntable::pack(&b.kq.plain, b.kq.plain.order())).unwrap();
    let s = places();
    let mut d = [0f64; 256];
    let mut first_differs = 0usize;
    for w in 0..40usize {
        let start = 8 + w * 131;
        let mut want = Vec::with_capacity(128);
        for p in 0..128usize {
            let hist = &s[start..start + p + 1];
            assert_eq!(hist.len(), p + 1);
            b.kq.dist(hist, &mut d);
            want.push(-d[s[start + p + 1] as usize].log2());
        }
        let got = b.kq.window_bits(&s, start);
        let got_files = back.window_bits(&s, start);
        assert_eq!(got.len(), 128);
        for p in 0..128 {
            assert_eq!(got[p].to_bits(), want[p].to_bits(), "window at {start}, place {}: Kq::window_bits", p + 1);
            assert_eq!(got_files[p].to_bits(), want[p].to_bits(), "window at {start}, place {}: KqFiles::window_bits", p + 1);
        }
        b.kq.dist(&s[start - 4..start + 1], &mut d);
        if (-d[s[start + 1] as usize].log2()).to_bits() != want[0].to_bits() {
            first_differs += 1;
        }
    }
    println!("40 windows: window_bits equal to the protocol's own loop; place 1 differs from a read with 4 bytes before the window at {first_differs}");
    assert!(first_differs > 0, "the made windows must show the window's first place read on one byte");
}

/// (8) KN's cut on the bar's other side (`nprune::cut_contexts`, lane/kn's): KN's order formed here from the text
/// (least `n(s)`, the longest first on a tie, then the context's bytes, oldest most significant), the removed set the
/// first `m` of it, every kept context with every count it had; the plain file of that cut within the budget and the
/// one with the first `m - 1` removed over it. At four budgets.
#[test]
fn eight_kn_cut_by_its_own_order() {
    let (text, t) = counted();
    let mut n: Vec<BTreeMap<Vec<u8>, u64>> = vec![BTreeMap::new(); C + 1];
    for l in 1..=C {
        for j in l..text.len() {
            *n[l].entry(text[j - l..j].to_vec()).or_default() += 1;
        }
    }
    let mut order: Vec<(u64, usize, Vec<u8>)> = Vec::new();
    for l in 1..=C {
        for (s, &v) in &n[l] {
            order.push((v, CMAX - l, s.clone()));
        }
    }
    order.sort();
    let keep = |m: usize| -> NTable {
        let gone: BTreeSet<(usize, u64)> = order[..m].iter().map(|o| (o.2.len(), ntable::ctx_key(&o.2))).collect();
        let levels = t
            .levels
            .iter()
            .enumerate()
            .map(|(l, lev)| {
                let mut kept = ntable::Level::default();
                for i in 0..lev.ctx.len() {
                    if gone.contains(&(l, lev.ctx[i])) {
                        continue;
                    }
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[a..b]);
                    kept.count.extend_from_slice(&lev.count[a..b]);
                }
                kept.start.push(kept.byte.len() as u32);
                kept
            })
            .collect();
        NTable { levels }
    };
    let full = ntable::packed_size(&t, C);
    for pct in [90usize, 70, 50, 35] {
        let budget = full * pct / 100;
        let (cut, m) = nprune::cut_contexts(&t, C, budget);
        assert!(m > 0);
        assert_eq!(cut, keep(m), "{pct}%: the cut is KN's order's first {m} contexts removed, the rest as counted");
        let size = ntable::packed_size(&cut, C);
        assert!(size <= budget, "{pct}%: {size} bytes over {budget}");
        let over = ntable::packed_size(&keep(m - 1), C);
        assert!(over > budget, "{pct}%: one context fewer removed gives {over} bytes, within {budget}");
        println!("KN's cut at {pct}% of {full}: {m} contexts removed, {size} bytes; one fewer {over}");
    }
}

/// (9) The discounts formed from a file alone follow `Disc::of`'s rule for discounts out of range, on a table made by
/// hand: counts of counts `n1 = 1, n2 = 1, n3 = 5, n4 = 0` give `Y = 1/3`, `D1 = 1/3`, `D2 = 2 - 3 (1/3) 5 = -3`, `D3+ =
/// 3`. At length 0 one context holds counts 1, 2, 3, 3, 3, 3, 3: `gamma = 1/3 - 3 + 15 > 0`, so the three are kept
/// (out of range). At length 1 a context holding the one count 2 has `gamma = -3`, so the plain `Y = 1/3` serves.
#[test]
fn nine_file_discounts_out_of_range() {
    fn level(ctxs: &[(u64, &[(u8, u32)])]) -> ntable::Level {
        let mut lev = ntable::Level::default();
        for (key, e) in ctxs {
            lev.ctx.push(*key);
            lev.start.push(lev.byte.len() as u32);
            lev.total.push(e.iter().map(|x| x.1 as u64).sum());
            for &(x, v) in e.iter() {
                lev.byte.push(x);
                lev.count.push(v);
            }
        }
        lev.start.push(lev.byte.len() as u32);
        lev
    }
    let seven: &[(u8, u32)] = &[(b'a', 1), (b'b', 2), (b'c', 3), (b'd', 3), (b'e', 3), (b'f', 3), (b'g', 3)];
    let t = NTable {
        levels: vec![
            level(&[(0, seven)]),
            level(&[(b'a' as u64, &[(b'b', 2)]), (b'b' as u64, &[(b'a', 1), (b'c', 3), (b'd', 3), (b'e', 3), (b'f', 3), (b'g', 3)])]),
        ],
    };
    let want: Vec<Disc> = t.levels.iter().map(Disc::of).collect();
    assert_eq!(want[0].form, DiscForm::OutOfRange);
    assert_eq!((want[0].d[1], want[0].d[2]), (-3.0, 3.0));
    // D1 = 1 - 2 Y with Y = 1/3 rounded once: within the one rounding of 1/3 doubled, under 2^-52
    assert!((want[0].d[0] - 1.0 / 3.0).abs() <= f64::EPSILON);
    assert_eq!(want[1].form, DiscForm::OutOfRangePlain);
    assert_eq!(want[1].d, [1.0 / 3.0; 3]);
    let f = nprune::InPlace(ntable::Packed::open(ntable::pack(&t, 1)).unwrap());
    assert_eq!(f.discounts(), want, "the file's discounts by Disc::of's rule");
}

/// (10) The ablation (`nprune::cut_ablated`): with both parts on it is the cut bit for bit; with the returns off every
/// kept entry holds K's count on the uncut table and every kept context its uncut sum, and the removed contexts are
/// gone; with the discounts not set again they are `Disc::of` on K's uncut counts; and each part changes the reading.
#[test]
fn ten_ablation_one_part_at_a_time() {
    let (_, t) = counted();
    let kc = nprune::k_counts(&t);
    let b = nprune::build(&t, full_size(&t) / 2).unwrap();
    let rank = nprune::ranks(&t, C, &nprune::context_order(&t, C));
    let mask = nprune::removed_mask(&t, C, &rank, b.m);
    let both = nprune::cut_ablated(&t, &kc, &mask, true, true);
    assert_eq!(both.first, b.kq.first);
    assert_eq!(both.disc, b.kq.disc);
    let off = nprune::cut_ablated(&t, &kc, &mask, false, true);
    for l in 0..=C {
        let (lev, k) = (&off.first.levels[l], &kc[l]);
        let mut kept = 0usize;
        for i in 0..k.ctx.len() {
            let ti = t.levels[l].find(k.ctx[i]).unwrap();
            if mask[l][ti] {
                assert!(lev.find(k.ctx[i]).is_none(), "length {l}: a removed context is gone");
                continue;
            }
            kept += 1;
            let j = lev.find(k.ctx[i]).expect("a kept context stays");
            assert_eq!(lev.total[j], k.total[i]);
            let (a, z) = (k.start[i] as usize, k.start[i + 1] as usize);
            let (ja, jz) = (lev.start[j] as usize, lev.start[j + 1] as usize);
            assert_eq!((&lev.byte[ja..jz], &lev.count[ja..jz]), (&k.byte[a..z], &k.count[a..z]), "length {l}: uncut counts");
        }
        assert_eq!(lev.ctx.len(), kept);
    }
    let stale = nprune::cut_ablated(&t, &kc, &mask, true, false);
    assert_eq!(stale.first, b.kq.first);
    assert_eq!(stale.disc, kc.iter().map(Disc::of).collect::<Vec<_>>());
    let s = places();
    let bits = |k: &Kq| -> Vec<u64> { (0..10).flat_map(|w| k.window_bits(&s, 8 + w * 300)).map(f64::to_bits).collect() };
    let full = bits(&both);
    assert_ne!(bits(&off), full, "the returns change the reading");
    assert_ne!(bits(&stale), full, "the discounts set again change the reading");
}

/// Packs a cut of `t`, reads it back in place and compares at every place of `s`; returns whether some length's n(s)
/// width differs from its count width.
fn files_equal(t: &NTable, s: &[u8]) -> bool {
    let b = nprune::build(t, full_size(t) * 6 / 10).unwrap();
    let f1 = ntable::pack(&b.kq.first, C);
    let f2 = ntable::pack(&b.kq.plain, b.kq.plain.order());
    let dirs = |f: &[u8]| ntable::Packed::open(f.to_vec()).unwrap().dir;
    let differ = dirs(&f1).iter().chain(dirs(&f2).iter()).any(|e| e[3] != e[4]);
    let back = KqFiles::open(f1, f2).unwrap();
    assert_eq!(back.disc, b.kq.disc);
    assert_eq!(back.disc_plain, b.kq.disc_plain);
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    for p in 8..s.len() {
        let hist = &s[p - p % 9..p];
        b.kq.dist(hist, &mut d1);
        back.dist(hist, &mut d2);
        assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "at {p}");
        assert_eq!(back.prob(hist, s[p]).to_bits(), d1[s[p] as usize].to_bits());
    }
    differ
}

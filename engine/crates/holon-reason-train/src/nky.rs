//! R49, KY: the cut by cost on the tree (REASON.md part 6.3, row "KY the cut by cost on the tree").
//!
//! KY composes what stands and changes none of it. The table is counted at `C` bytes of context on the training text.
//!
//! **The cost** is KR's ([`crate::ncost`]): `cost(s)` formed once on the uncut table by [`ncost::k_plain`] and
//! [`ncost::cost_from`], unchanged.
//!
//! **The bytes** are the tree's ([`crate::ntree`]): `bytes(s) = 3 + (1 + W_l) e(s)`, the context's record of three bytes
//! (the byte it adds, its number of kept children, its number of entries less one) and, for each of its `e(s)` entries
//! in the first tree, the byte and its count in `W_l` bytes. `W_l` is the width KZ's writer takes for length `l` on the
//! UNCUT first tree (K's counts on the uncut table, [`nprune::k_counts`]), by ntree's own rule ([`ntree::dirs`]). The
//! sums (8 bytes every 64 records), the side lists and the header are not in `bytes(s)`: they are in the trees' true
//! size, which the stop uses. A context with no entry in the first tree (the text's first place alone gives it a plain
//! count) is not written in the tree and takes 0 bytes, as KR takes it: its ratio is minus infinity and it goes first
//! once removable; its removal changes neither tree nor reading.
//!
//! **The order** is KR's rule with that `bytes(s)`: [`ncost::ratio_of`] and [`ncost::removal_order`], unchanged: a
//! context is removable when no kept context one byte longer ends in it; of the removable ones the least
//! `cost(s) / bytes(s)` goes first; ties by the least `n(s)`, then the longest, then the least key.
//!
//! **The stop** is KZ's: [`ntree::scan`] of that order (KQ's returns applied removal by removal, the first tree's size
//! formed from its tallies after every removal) and [`ntree::prefix_for`], the shortest prefix after which the two trees
//! together are within the budget; the cut by [`ntree::cut_at`] (KQ's returns, the discounts set again from the cut
//! table, the second tree of plain counts at 0 to 3 bytes), checked against the scan's size.
//!
//! **The reading** is [`ntree::TreeKq`] on the two packed trees, beside nprune's [`nprune::Kq`] in memory on the same
//! cut table, compared bit for bit at every place (the example does it at ORIGIN-1's 51,200 places).

use crate::ncost;
use crate::nprune;
use crate::ntable::{Level, NTable};
use crate::ntree::{self, Scan};

/// The order of removals: `(n(s), CMAX - l, l, index)`, every context of lengths 1 to `C` once.
pub type Order = Vec<(u64, u8, u32, u32)>;

/// The bytes of a context's record in the tree.
pub const RECORD: usize = 3;

/// `W_l` at lengths 0 to `C`: the widths ntree's writer takes for the uncut first tree `kc`.
pub fn widths_of(kc: &[Level]) -> Vec<usize> {
    let tab = NTable { levels: kc.to_vec() };
    ntree::dirs(&tab).iter().map(|d| d.w).collect()
}

/// `bytes(s) = rec[l] + (1 + w[l]) e(s)` at every context of `t` (index on `t.levels[l]`), `e(s)` its entries in the
/// first file `kc`; 0 where the context has no entry there.
pub fn bytes_with(t: &NTable, kc: &[Level], rec: &[usize], w: &[usize]) -> Vec<Vec<usize>> {
    (0..=t.order())
        .map(|l| {
            let lev = &kc[l];
            t.levels[l]
                .ctx
                .iter()
                .map(|&key| match lev.find(key) {
                    Some(i) => rec[l] + (1 + w[l]) * (lev.start[i + 1] - lev.start[i]) as usize,
                    None => 0,
                })
                .collect()
        })
        .collect()
}

/// The tree's `bytes(s)` and the widths `W_l` taken.
pub fn tree_bytes(t: &NTable, kc: &[Level]) -> (Vec<Vec<usize>>, Vec<usize>) {
    let w = widths_of(kc);
    let rec = vec![RECORD; t.order() + 1];
    (bytes_with(t, kc, &rec, &w), w)
}

/// KY's order on the uncut table `t`, with the cost and the bytes that made it.
pub struct KyOrder {
    pub order: Order,
    pub cost: Vec<Vec<f64>>,
    pub bytes: Vec<Vec<usize>>,
    pub widths: Vec<usize>,
}

/// The cost (KR's), the tree's bytes and the order of the least `cost(s) / bytes(s)` first.
pub fn order_of(t: &NTable, kc: &[Level]) -> KyOrder {
    let cost = {
        let kp = ncost::k_plain(t);
        ncost::cost_from(t, &kp)
    };
    let (bytes, widths) = tree_bytes(t, kc);
    let order = ncost::removal_order(t, ncost::ratio_of(&cost, &bytes));
    KyOrder { order, cost, bytes, widths }
}

/// An order on the tree: its ranks and the trees' sizes after each removal.
pub struct OnTree {
    pub rank: Vec<Vec<u32>>,
    pub sc: Scan,
}

/// The scan of `order` onto the tree, the closure checked.
pub fn on_tree(t: &NTable, kc: &[Level], order: &[(u64, u8, u32, u32)]) -> Result<OnTree, String> {
    let c = t.order();
    let all: usize = t.levels[1..=c].iter().map(|l| l.ctx.len()).sum();
    if order.len() != all {
        return Err(format!("the order holds {} contexts, the table {all}", order.len()));
    }
    let rank = nprune::ranks(t, c, order);
    let breaks = nprune::order_breaks(t, c, &rank);
    if breaks > 0 {
        return Err(format!("the order breaks the closure at {breaks} pairs: a row problem; STOP"));
    }
    let sc = ntree::scan(t, kc, order);
    Ok(OnTree { rank, sc })
}

/// The stop: the shortest prefix after which the two trees are within `budget`.
pub fn stop(ot: &OnTree, budget: usize) -> Result<usize, String> {
    let m = ntree::prefix_for(&ot.sc, budget).ok_or("no prefix of the order fits the budget")?;
    Ok(m)
}

/// The cut after the first `m` removals, the trees' sizes checked against the scan.
pub fn cut(t: &NTable, kc: &[Level], ot: &OnTree, m: usize) -> Result<ntree::Built, String> {
    ntree::cut_at(t, kc, &ot.rank, &ot.sc, m)
}

/// The cut of `order` on the tree within `budget`: the stop and the cut, the two trees within the budget.
pub fn build_with_order(t: &NTable, kc: &[Level], order: &[(u64, u8, u32, u32)], budget: usize) -> Result<(ntree::Built, OnTree), String> {
    let ot = on_tree(t, kc, order)?;
    let m = stop(&ot, budget)?;
    let b = cut(t, kc, &ot, m)?;
    if b.first_bytes + b.plain_bytes > budget {
        return Err(format!("the trees are {} + {} bytes, over {budget}", b.first_bytes, b.plain_bytes));
    }
    Ok((b, ot))
}

/// KY's cut of the uncut table `t` within `budget` bytes of the two trees.
pub fn build(t: &NTable, budget: usize) -> Result<(ntree::Built, KyOrder, OnTree), String> {
    let kc = nprune::k_counts(t);
    let ko = order_of(t, &kc);
    let (b, ot) = build_with_order(t, &kc, &ko.order, budget)?;
    Ok((b, ko, ot))
}

#[cfg(test)]
mod tests {
    //! Each test has a planted fault in `plants_ky.sh`. Made texts: stories of a small vocabulary drawn by SplitMix64,
    //! as `tests/ncost.rs` draws them.
    //!
    //! **Bound of test 4.** `u = 2^-53`, `gamma_m = m u / (1 - m u)`. The cost of a context is a sum of `e` terms
    //! `n (log2 a - log2 b)`, each formed with two roundings; two routes that read the same probabilities bit for bit
    //! (test 4 checks that first) differ only by their sums, within `2 gamma_{e+2} sum |n| (|log2 a| + |log2 b|)`
    //! (Higham, 2nd ed., section 4.2 and lemma 3.1).
    use super::*;
    use crate::nescape::{Escape, Reading};
    use crate::ntable::{self, CMAX};
    use crate::ntree::TreeKq;
    use crate::rng::SplitMix64;

    const U: f64 = 1.0 / 9_007_199_254_740_992.0;

    fn gam(m: usize) -> f64 {
        let mu = m as f64 * U;
        mu / (1.0 - mu)
    }

    fn made(seed: u64, n: usize, opening: &str) -> Vec<u8> {
        const W: [&str; 24] = [
            "the", "cat", "sat", "on", "mat", "dog", "ran", "to", "a", "big", "red", "sun", "and", "her", "mom", "said",
            "hi", "play", "Lily", "Tom", "saw", "tree", "happy", "box",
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

    /// A text whose plain counts at the longest length cross 255 at more than one entry in a thousand (a phrase said
    /// 600 times after the stories), so the widths differ between lengths: 2 at `C`, 1 under it.
    fn table(c: usize) -> (Vec<u8>, NTable) {
        let mut text = made(49, 40_000, "the cat sat on the mat. ");
        for _ in 0..600 {
            text.extend_from_slice(b"Lily and Tom saw a red tree. ");
        }
        let t = ntable::count(&[&text], 0, c);
        (text, t)
    }

    /// (1) `bytes(s)` is what the context takes in the uncut first tree: `3 + (1 + W_l) e(s)` with `W_l` the
    /// directory's width, formed here in the test's own terms; and summed over every context of the uncut first tree
    /// the bytes are the tree's size less its header, its sums and its side lists, read from ntree's directory.
    #[test]
    fn bytes_are_the_trees() {
        const C: usize = 6;
        let (_, t) = table(C);
        let kc = nprune::k_counts(&t);
        let (bytes, w) = tree_bytes(&t, &kc);
        let tab = NTable { levels: kc.clone() };
        let dir = ntree::dirs(&tab);
        assert_eq!(w, dir.iter().map(|d| d.w).collect::<Vec<_>>());
        assert!(w.iter().any(|&x| x > 1) && w.iter().any(|&x| x == 1), "the made text must give two widths: {w:?}");
        let mut sum = 0usize;
        let mut zero = 0usize;
        for l in 0..=C {
            for (i, &key) in t.levels[l].ctx.iter().enumerate() {
                let want = match kc[l].find(key) {
                    Some(j) => 3 + (1 + dir[l].w) * (kc[l].start[j + 1] - kc[l].start[j]) as usize,
                    None => {
                        zero += 1;
                        0
                    }
                };
                assert_eq!(bytes[l][i], want, "length {l}, context {i}");
                sum += bytes[l][i];
            }
        }
        let header = 8 + 24 * (C + 1);
        let sums: usize = dir.iter().map(|d| 8 * d.nsums()).sum();
        let side: usize = dir.iter().map(|d| 8 * (d.sc + d.se + d.sn)).sum();
        assert_eq!(sum, ntree::size(&tab) - header - sums - side, "the bytes are not the tree's");
        assert_eq!(sum, ntree::pack(&tab).unwrap().len() - header - sums - side);
        println!("widths {w:?}; {zero} contexts with no entry in the first tree; bytes {sum}");
    }

    /// (2) KY's order differs from KR's where the bytes differ, and equals it when the widths are forced equal: with
    /// the KNT1 file's record (`key + 4 + sum width`) and count width in [`bytes_with`], the bytes are ncost's
    /// `bytes_of` at every context and the order is ncost's `order_of` exactly; with the tree's they are not.
    #[test]
    fn order_differs_where_bytes_differ() {
        const C: usize = 5;
        let (_, t) = table(C);
        let kc = nprune::k_counts(&t);
        let (kr_order, kr_cost, kr_bytes, kr_w) = ncost::order_of(&t);
        let rec: Vec<usize> = kr_w.iter().map(|&(kw, _, _)| kw + 4).zip(kr_w.iter().map(|&(_, tw, _)| tw)).map(|(a, b)| a + b).collect();
        let cw: Vec<usize> = kr_w.iter().map(|&(_, _, cw)| cw).collect();
        let forced = bytes_with(&t, &kc, &rec, &cw);
        assert_eq!(forced, kr_bytes, "the KNT1 widths do not give KR's bytes");
        assert_eq!(ncost::removal_order(&t, ncost::ratio_of(&kr_cost, &forced)), kr_order);
        let ko = order_of(&t, &kc);
        assert_eq!(ko.cost, kr_cost);
        let differ: usize = ko.bytes.iter().zip(&kr_bytes).map(|(a, b)| a.iter().zip(b).filter(|(x, y)| x != y).count()).sum();
        assert!(differ > 0);
        let first = ko.order.iter().zip(&kr_order).position(|(a, b)| a != b);
        assert!(first.is_some(), "the tree's bytes give KR's order");
        println!("{differ} contexts with bytes that differ; the orders part at removal {}", first.unwrap());
    }

    /// The order by a second route: at each step every kept context with no kept child is examined and the least by
    /// (ratio, n(s), longest, key) goes.
    fn naive_order(t: &NTable, ratio: &[Vec<f64>]) -> Vec<(usize, usize)> {
        let c = t.order();
        let mut kept: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![true; l.ctx.len()]).collect();
        let mut kids: Vec<Vec<usize>> = t.levels.iter().map(|l| vec![0; l.ctx.len()]).collect();
        let par = |l: usize, i: usize| t.levels[l - 1].find(nprune::suffix(t.levels[l].ctx[i], l)).unwrap();
        for l in 2..=c {
            for i in 0..t.levels[l].ctx.len() {
                kids[l - 1][par(l, i)] += 1;
            }
        }
        let all: usize = t.levels[1..=c].iter().map(|l| l.ctx.len()).sum();
        let mut out = Vec::with_capacity(all);
        while out.len() < all {
            let mut best: Option<(usize, usize)> = None;
            for l in 1..=c {
                for i in 0..t.levels[l].ctx.len() {
                    if !kept[l][i] || kids[l][i] > 0 {
                        continue;
                    }
                    let better = match best {
                        None => true,
                        Some((bl, bi)) => {
                            let (r, br) = (ratio[l][i], ratio[bl][bi]);
                            let (n, bn) = (t.levels[l].total[i], t.levels[bl].total[bi]);
                            r < br || (r == br && (n < bn || (n == bn && (l > bl || (l == bl && t.levels[l].ctx[i] < t.levels[bl].ctx[bi])))))
                        }
                    };
                    if better {
                        best = Some((l, i));
                    }
                }
            }
            let (l, i) = best.unwrap();
            kept[l][i] = false;
            if l >= 2 {
                kids[l - 1][par(l, i)] -= 1;
            }
            out.push((l, i));
        }
        out
    }

    /// (3) The tie rule: with every ratio forced equal the order is the least `n(s)` first, then the longest, then the
    /// least key, among the removable contexts; and with the tree's ratios the order is the second route's.
    #[test]
    fn ties_by_least_n_then_longest_then_least_key() {
        const C: usize = 4;
        let text = made(53, 6_000, "the cat sat on the mat. ");
        let t = ntable::count(&[&text], 0, C);
        let kc = nprune::k_counts(&t);
        let flat: Vec<Vec<f64>> = t.levels.iter().map(|l| vec![0.0; l.ctx.len()]).collect();
        let got: Vec<(usize, usize)> = ncost::removal_order(&t, flat.clone()).iter().map(|&(_, _, l, i)| (l as usize, i as usize)).collect();
        assert_eq!(got, naive_order(&t, &flat), "forced ties");
        let ko = order_of(&t, &kc);
        let ratio = ncost::ratio_of(&ko.cost, &ko.bytes);
        let got: Vec<(usize, usize)> = ko.order.iter().map(|&(_, _, l, i)| (l as usize, i as usize)).collect();
        assert_eq!(got, naive_order(&t, &ratio), "the tree's ratios");
        // the tuple KQ's build reads
        for &(n, lf, l, i) in &ko.order {
            assert_eq!((n, lf as usize), (t.levels[l as usize].total[i as usize], CMAX - l as usize));
        }
    }

    /// (4) The cost with its sign, by a second route: for every context, the sum over its entries of
    /// `n(s, x) (log2 K_l(x | s) - log2 K_{l-1}(x | s'))` with both probabilities from nescape's reading K, within
    /// the bound of the module's head; and the costs under zero and over zero both occur.
    #[test]
    fn cost_with_its_sign() {
        const C: usize = 4;
        let text = made(45, 4_000, "the cat sat on the mat. ");
        let t = ntable::count(&[&text], 0, C);
        let kc = nprune::k_counts(&t);
        let ko = order_of(&t, &kc);
        let e = Escape::new(&t);
        let (mut neg, mut pos) = (0usize, 0usize);
        for l in 1..=C {
            let lev = &t.levels[l];
            for i in 0..lev.ctx.len() {
                let s: Vec<u8> = (0..l).rev().map(|b| (lev.ctx[i] >> (8 * b)) as u8).collect();
                let (mut sum, mut mag) = (0f64, 0f64);
                for k in lev.start[i] as usize..lev.start[i + 1] as usize {
                    let a = e.prob(Reading::K, &s, lev.byte[k], l).log2();
                    let b = e.prob(Reading::K, &s[1..], lev.byte[k], l - 1).log2();
                    sum += lev.count[k] as f64 * (a - b);
                    mag += lev.count[k] as f64 * (a.abs() + b.abs());
                }
                let u = (lev.start[i + 1] - lev.start[i]) as usize;
                let d = (ko.cost[l][i] - sum).abs();
                assert!(d <= 2.0 * gam(u + 2) * mag, "length {l} context {i}: cost {} against {sum}", ko.cost[l][i]);
                neg += (sum < 0.0) as usize;
                pos += (sum > 0.0) as usize;
            }
        }
        assert!(neg > 0 && pos > 0, "the made text must give costs of both signs: {neg} under, {pos} over");
    }

    /// (5) The stop is the shortest prefix: at a budget between the trees' sizes, every shorter prefix of KY's order is
    /// over the budget (one fewer removal included, packed and measured), and the prefix taken is within it, the
    /// packed trees' bytes equal to the scan's.
    #[test]
    fn stop_is_the_shortest_prefix() {
        const C: usize = 5;
        let (_, t) = table(C);
        let kc = nprune::k_counts(&t);
        let ko = order_of(&t, &kc);
        let ot = on_tree(&t, &kc, &ko.order).unwrap();
        let plain = ot.sc.plain;
        let full = ot.sc.sizes[0] as usize + plain;
        for budget in [full * 3 / 5, full / 3, full - 1] {
            let m = stop(&ot, budget).unwrap();
            assert!(m > 0);
            for k in 0..m {
                assert!(ot.sc.sizes[k] as usize + plain > budget, "budget {budget}: prefix {k} of {m} is within it");
            }
            let b = cut(&t, &kc, &ot, m).unwrap();
            let (f1, f2) = (ntree::pack(&b.kq.first).unwrap(), ntree::pack(&b.kq.plain).unwrap());
            assert_eq!((f1.len(), f2.len()), (ot.sc.sizes[m] as usize, plain));
            assert!(f1.len() + f2.len() <= budget, "budget {budget}: the trees are {} + {}", f1.len(), f2.len());
            let less = cut(&t, &kc, &ot, m - 1).unwrap();
            let over = ntree::pack(&less.kq.first).unwrap().len() + ntree::pack(&less.kq.plain).unwrap().len();
            assert!(over > budget, "budget {budget}: one fewer removal packs to {over}");
            let (bb, _) = build_with_order(&t, &kc, &ko.order, budget).unwrap();
            assert_eq!(bb.m, m);
        }
    }

    /// (6) The packed trees of KY's cut and of KR's order on the tree are within the budget and read equal by bits to
    /// the reading in memory of the same cut table, the whole distribution at every place of windows of a second text.
    #[test]
    fn trees_read_equal_by_bits_to_memory() {
        const C: usize = 6;
        let (_, t) = table(C);
        let score = made(7, 20_000, "Lily saw a big red box. ");
        let kc = nprune::k_counts(&t);
        let full = ntree::size(&NTable { levels: kc.clone() }) + ntree::size(&t.upto(3));
        let budget = full / 2;
        let ko = order_of(&t, &kc);
        let (kr_order, _, _, _) = ncost::order_of(&t);
        let mut places = 0usize;
        for order in [&ko.order, &kr_order] {
            let (b, _) = build_with_order(&t, &kc, order, budget).unwrap();
            let (f1, f2) = (ntree::pack(&b.kq.first).unwrap(), ntree::pack(&b.kq.plain).unwrap());
            assert!(f1.len() + f2.len() <= budget);
            let trees = TreeKq::open(f1, f2).unwrap();
            let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
            for s in (0..score.len() - 130).step_by(997) {
                for p in 0..128 {
                    let hist = &score[s..s + p + 1];
                    trees.dist(hist, &mut d1);
                    b.kq.dist(hist, &mut d2);
                    assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "window {s}, place {p}");
                    assert_eq!(trees.prob(hist, score[s + p + 1]).to_bits(), d2[score[s + p + 1] as usize].to_bits());
                    places += 1;
                }
            }
        }
        assert!(places > 2_000);
    }

    /// (7) A context is never removed before a kept longer context that ends in it: in KY's order every context of
    /// length 2 to `C` comes before the context one byte shorter that ends it, and every prefix's removed set is closed.
    #[test]
    fn never_before_a_kept_longer_context() {
        const C: usize = 5;
        let (_, t) = table(C);
        let kc = nprune::k_counts(&t);
        let ko = order_of(&t, &kc);
        let rank = nprune::ranks(&t, C, &ko.order);
        for l in 2..=C {
            for (i, &key) in t.levels[l].ctx.iter().enumerate() {
                let j = t.levels[l - 1].find(nprune::suffix(key, l)).unwrap();
                assert!(rank[l][i] < rank[l - 1][j], "length {l}, context {i} after its suffix");
            }
        }
        let n = ko.order.len();
        for m in [n / 7, n / 3, n / 2, 4 * n / 5] {
            assert_eq!(nprune::mask_breaks(&t, C, &nprune::removed_mask(&t, C, &rank, m)), 0, "prefix {m}");
        }
    }
}

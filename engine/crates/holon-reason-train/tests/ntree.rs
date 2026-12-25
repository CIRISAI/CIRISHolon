//! R46, KZ: the packing (`src/ntree.rs`). Each test has a planted fault in `plants_kz.sh`.
//!
//! Made tables hold each edge of the layout (a context of 256 entries; parents of 255 and 256 children; counts one
//! under, at and one over the largest value of a field of one and of two bytes; a length with no context; the root
//! alone; 63, 64 and 65 contexts at a length, the sums' edge). Made texts are stories of a small vocabulary drawn by
//! SplitMix64. The real tests count the whole of TinyStories-valid to 8 bytes and read ORIGIN-1's scoring text; they
//! need the two texts at their paths and about 2.5 GB.

use holon_reason_train::data::Text;
use holon_reason_train::nescape::{Disc, DiscForm};
use holon_reason_train::nprune::{self, KqFiles};
use holon_reason_train::ntable::{self, ctx_key, Level, Mode, NTable};
use holon_reason_train::ntree::{self, Node, Tree, TreeError, TreeKq};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::{score_starts, T};
use std::collections::BTreeMap;
use std::path::Path;

type Map = BTreeMap<Vec<u8>, BTreeMap<u8, u32>>;

/// A table from contexts (oldest byte first) and their entries, lengths 0 to `c`; a context's missing parents are
/// added with the one entry (0, 1).
fn table(mut m: Map, c: usize) -> NTable {
    let keys: Vec<Vec<u8>> = m.keys().cloned().collect();
    for k in keys {
        for d in 1..=k.len() {
            m.entry(k[d..].to_vec()).or_insert_with(|| BTreeMap::from([(0u8, 1u32)]));
        }
    }
    m.entry(vec![]).or_insert_with(|| BTreeMap::from([(0u8, 1u32)]));
    let mut levels: Vec<Level> = (0..=c).map(|_| Level::default()).collect();
    let mut rows: Vec<(usize, u64, &BTreeMap<u8, u32>)> = m.iter().map(|(k, v)| (k.len(), ctx_key(k), v)).collect();
    rows.sort_by_key(|r| (r.0, r.1));
    for (l, key, v) in rows {
        let lev = &mut levels[l];
        lev.ctx.push(key);
        lev.start.push(lev.byte.len() as u32);
        lev.total.push(v.values().map(|&x| x as u64).sum());
        for (&x, &n) in v {
            lev.byte.push(x);
            lev.count.push(n);
        }
    }
    for lev in &mut levels {
        lev.start.push(lev.byte.len() as u32);
    }
    NTable { levels }
}

/// The edges: a context of 256 entries, parents of 256 and 255 children, counts at the one-byte and two-byte edges.
fn edges() -> NTable {
    let mut m: Map = BTreeMap::new();
    m.insert(vec![], (0..=255u8).map(|x| (x, 2)).collect()); // the root: 256 entries
    for y in 0..=255u8 {
        m.insert(vec![y], BTreeMap::from([(1u8, 1u32)])); // the root: 256 children
    }
    m.insert(vec![7], (0..=255u8).map(|x| (x, 1)).collect()); // 256 entries
    for y in 0..=255u8 {
        // 256 children of [9], 255 of [10]; five entries each (2,555 at length 2)
        m.insert(vec![y, 9], (0..5u8).map(|x| (x, 1 + (y as u32 + x as u32) % 7)).collect());
        if y < 255 {
            m.insert(vec![y, 10], (0..5u8).map(|x| (x, 1 + x as u32)).collect());
        }
    }
    // counts one under, at and one over the largest one-byte field (254; 255 = all ones): two of 2,555 over at length 2
    m.get_mut(&vec![3u8, 9]).unwrap().insert(0, 254);
    m.get_mut(&vec![4u8, 9]).unwrap().insert(0, 255);
    m.get_mut(&vec![5u8, 9]).unwrap().insert(0, 256);
    // length 3: 600 contexts of 4 entries, 600 counts of 300 (w = 1 refused), then 65,534, 65,535, 65,536
    for z in 0..=255u8 {
        for y in 0..3u8 {
            if (z as usize) * 3 + (y as usize) < 600 {
                m.insert(vec![z, y, 9], (0..4u8).map(|x| (x, if x == 0 { 300 } else { 1 + x as u32 })).collect());
            }
        }
    }
    m.get_mut(&vec![0u8, 0, 9]).unwrap().insert(1, 65_534);
    m.get_mut(&vec![1u8, 0, 9]).unwrap().insert(1, 65_535);
    m.get_mut(&vec![2u8, 0, 9]).unwrap().insert(1, 65_536);
    table(m, 3)
}

/// `n` contexts at length 1, each with two children.
fn sums_edge(n: usize) -> NTable {
    let mut m: Map = BTreeMap::new();
    for y in 0..n {
        m.insert(vec![y as u8], BTreeMap::from([(1, 2), (2, 1)]));
        m.insert(vec![40, y as u8], BTreeMap::from([(3, 1)]));
        m.insert(vec![41, y as u8], BTreeMap::from([(4, 3), (5, 1)]));
    }
    table(m, 2)
}

fn made_tables() -> Vec<(&'static str, NTable)> {
    let mut no_top = edges();
    no_top.levels.push(Level { start: vec![0], ..Level::default() }); // length 4 with no context
    let root = table(BTreeMap::from([(vec![], BTreeMap::from([(b'a', 3u32), (b'b', 1)]))]), 2);
    // length 1: counts of counts n1 = 10, n2 = 1, n3 = 100, so D2 = 2 - 3 Y n3 / n2 is under zero and the context whose
    // one entry is a 2 gets gamma(s) <= 0: the plain form serves at that length (nescape's Disc::of)
    let mut g: Map = BTreeMap::new();
    for y in 0..10u8 {
        g.insert(vec![y], BTreeMap::from([(1u8, 1u32)]));
    }
    g.insert(vec![10], BTreeMap::from([(1u8, 2u32)]));
    for y in 11..111u8 {
        g.insert(vec![y], BTreeMap::from([(1u8, 3u32)]));
    }
    vec![
        ("gamma at zero", table(g, 1)),
        ("edges", edges()),
        ("a length with no context", no_top),
        ("the root alone", root),
        ("63 contexts", sums_edge(63)),
        ("64 contexts", sums_edge(64)),
        ("65 contexts", sums_edge(65)),
    ]
}

fn made(seed: u64, n: usize) -> Vec<u8> {
    const W: [&str; 24] = [
        "the", "cat", "sat", "on", "mat", "dog", "ran", "to", "a", "big", "red", "sun", "and", "her", "mom", "said", "hi",
        "play", "Lily", "Tom", "saw", "tree", "happy", "box",
    ];
    let mut r = SplitMix64(seed);
    let mut t: Vec<u8> = Vec::new();
    while t.len() < n {
        let k = 3 + (r.next() % 6) as usize;
        for i in 0..k {
            t.extend_from_slice(W[(r.next() % W.len() as u64) as usize].as_bytes());
            t.push(if i + 1 == k { b'.' } else { b' ' });
        }
        t.push(b' ');
    }
    t.truncate(n);
    t
}

fn round_trip(name: &str, t: &NTable) -> Vec<u8> {
    let bytes = ntree::pack(t).unwrap();
    assert_eq!(bytes.len(), ntree::size(t), "{name}: size() differs from the bytes written");
    let back = Tree::open(bytes.clone()).unwrap_or_else(|e| panic!("{name}: refused: {e}"));
    let got = back.to_table();
    for l in 0..=t.order() {
        assert_eq!(got.levels[l], t.levels[l], "{name}: length {l} differs after the round trip");
    }
    bytes
}

/// (1) Round trip on the made tables: every context's entries and counts out of the tree equal the table's, the
/// discounts formed from the tree equal nescape's `Disc::of` (one made table reaches its plain form, a context with
/// `gamma(s) <= 0` under the formula's discounts), and the edges land where the statement puts them (side lists,
/// widths, sums).
#[test]
fn one_round_trip_made() {
    for (name, t) in made_tables() {
        let bytes = round_trip(name, &t);
        let want: Vec<Disc> = t.levels.iter().map(Disc::of).collect();
        assert_eq!(Tree::open(bytes).unwrap().discounts(), want, "{name}: the discounts from the tree differ from Disc::of");
    }
    let g = &made_tables()[0].1;
    assert_eq!(Disc::of(&g.levels[1]).form, DiscForm::OutOfRangePlain, "the made table must reach the plain form");
    let d = ntree::dirs(&edges());
    assert_eq!((d[0].sc, d[0].se), (1, 1), "the root: 256 children and 256 entries go to the side lists");
    assert_eq!((d[1].sc, d[1].se), (2, 1), "[9] with 256 children, [10] with 255, [7] with 256 entries");
    assert_eq!((d[2].w, d[2].sn), (1, 2), "length 2: one byte, the counts 255 and 256 in the side list");
    assert_eq!((d[3].w, d[3].sn), (2, 2), "length 3: two bytes, the counts 65,535 and 65,536 in the side list");
    for (n, sums) in [(63usize, 1usize), (64, 1), (65, 2)] {
        assert_eq!(ntree::dirs(&sums_edge(n))[1].nsums(), sums, "{n} contexts");
    }
}

/// (2) The walk, by brute force on a made text cut by KZ: at every place it yields exactly the kept contexts that end
/// there, the shortest first, with their entries, and never a context the cut removed.
#[test]
fn two_walk_brute_force() {
    let text = made(46, 30_000);
    let t = ntable::count(&[&text], 0, 5);
    let full = ntree::size(&t.upto(5)); // a scale for the budget
    let b = ntree::build(&t, full / 2).unwrap();
    assert!(b.m > 0);
    let (_, order, rank) = ntree::prepare(&t).unwrap();
    drop(order);
    let mask = nprune::removed_mask(&t, 5, &rank, b.m);
    let tree = Tree::open(ntree::pack(&b.kq.first).unwrap()).unwrap();
    let s = made(4646, 8_000);
    let mut nodes = [Node::default(); 9];
    let (mut yielded, mut stopped_short) = (0usize, 0usize);
    for p in 8..s.len() {
        let hist = &s[p - 8..p];
        let got = tree.walk(hist, 5, &mut nodes);
        let mut want = 0;
        for l in 0..=5usize {
            let key = ctx_key(&hist[8 - l..]);
            if let Some(i) = b.kq.first.levels[l].find(key) {
                assert_eq!(want, l, "a kept context of length {l} with a shorter one missing at {p}");
                let lev = &b.kq.first.levels[l];
                let nd = nodes[l];
                assert!(l < got, "at {p}: the walk missed the kept context of length {l}");
                assert_eq!(nd.l, l);
                assert_eq!(nd.ne, (lev.start[i + 1] - lev.start[i]) as usize, "at {p}, length {l}: entries");
                for (k, q) in (nd.ea..nd.ea + nd.ne).zip(lev.start[i] as usize..) {
                    assert_eq!((tree.byte(l, k), tree.count(l, k)), (lev.byte[q], lev.count[q]), "at {p}, length {l}");
                }
                want = l + 1;
            }
            if l < got {
                let ti = t.levels[l].find(key).expect("a yielded context is counted");
                assert!(!mask[l][ti], "at {p}: the walk yielded a removed context of length {l}");
            }
        }
        assert_eq!(got, want, "at {p}: the walk yields {got} contexts, {want} are kept");
        yielded += got;
        stopped_short += (got < 6) as usize;
    }
    println!("walk: {yielded} contexts yielded over {} places; {stopped_short} walks stopped before length 5", s.len() - 8);
    assert!(stopped_short > 0);
}

/// (3) The size and the budget on a made text: size() equals the bytes written; KZ's cut is within its budget and
/// one removal fewer is over it, at six budgets.
#[test]
fn three_size_and_budget() {
    let text = made(4600, 30_000);
    let t = ntable::count(&[&text], 0, 5);
    let (kc, _, rank) = ntree::prepare(&t).unwrap();
    let none: Vec<Vec<bool>> = t.levels.iter().map(|l| vec![false; l.ctx.len()]).collect();
    let k0 = nprune::cut_with(&t, &kc, &none);
    let full = ntree::size(&k0.first) + ntree::size(&k0.plain);
    for pct in [95usize, 80, 65, 50, 40, 30] {
        let budget = full * pct / 100;
        let b = ntree::build(&t, budget).unwrap();
        let w1 = ntree::pack(&b.kq.first).unwrap().len();
        let w2 = ntree::pack(&b.kq.plain).unwrap().len();
        assert_eq!((w1, w2), (b.first_bytes, b.plain_bytes), "{pct}%: size() differs from the bytes written");
        assert!(w1 + w2 <= budget, "{pct}%: {} over {budget}", w1 + w2);
        let less = nprune::removed_mask(&t, 5, &rank, b.m - 1);
        let k = nprune::cut_with(&t, &kc, &less);
        let over = ntree::size(&k.first) + ntree::size(&k.plain);
        assert!(over > budget, "{pct}%: one removal fewer is {over}, within {budget}");
        println!("{pct}% of {full}: {} removed, {} bytes; one fewer {over}", b.m, w1 + w2);
    }
}

/// (4) The reading on the made text: the trees read bit for bit as nprune's reader on the KNT1 files of the same cut,
/// every place with 0 to 8 bytes known, the whole distribution and one byte's probability.
#[test]
fn four_read_equals_knt1_made() {
    let text = made(4601, 30_000);
    let t = ntable::count(&[&text], 0, 5);
    let b = ntree::build(&t, ntree::size(&t) * 4 / 10).unwrap();
    let k = &b.kq;
    let tr = TreeKq::open(ntree::pack(&k.first).unwrap(), ntree::pack(&k.plain).unwrap()).unwrap();
    let kn = KqFiles::open(ntable::pack(&k.first, 5), ntable::pack(&k.plain, k.plain.order())).unwrap();
    assert_eq!(tr.disc, kn.disc);
    assert_eq!(tr.disc_plain, kn.disc_plain);
    let s = made(46011, 6_000);
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    for p in 8..s.len() {
        let hist = &s[p - p % 9..p];
        tr.dist(hist, &mut d1);
        kn.dist(hist, &mut d2);
        assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "at {p}, {} bytes known", hist.len());
        assert_eq!(tr.prob(hist, s[p]).to_bits(), kn.prob(hist, s[p]).to_bits(), "at {p}");
    }
}

/// (5) Refusals, each with its own error: a file cut short, a bad magic, sums that fall, a side list out of order.
#[test]
fn five_refusals() {
    let good = ntree::pack(&edges()).unwrap();
    let tree = Tree::open(good.clone()).unwrap();
    let mut short = good.clone();
    short.truncate(good.len() - 1);
    assert!(matches!(Tree::open(short), Err(TreeError::RunsPast(Some(3)))));
    assert!(matches!(Tree::open(good[..20].to_vec()), Err(TreeError::RunsPast(None))));
    let mut magic = good.clone();
    magic[3] = b'1';
    assert_eq!(Tree::open(magic).err(), Some(TreeError::BadMagic));
    // length 2 has 2,555 + ... records: pair 2's entries set under pair 1's
    let at = tree.off[2][1];
    let mut fall = good.clone();
    let e1 = u32::from_le_bytes(fall[at + 12..at + 16].try_into().unwrap());
    fall[at + 20..at + 24].copy_from_slice(&(e1 - 1).to_le_bytes());
    assert_eq!(Tree::open(fall).err(), Some(TreeError::SumsFall { length: 2, pair: 2 }));
    // the two children's side entries of length 1 swapped
    let sc = tree.off[1][3];
    let mut side = good.clone();
    let (x, y) = (side[sc..sc + 8].to_vec(), side[sc + 8..sc + 16].to_vec());
    side[sc..sc + 8].copy_from_slice(&y);
    side[sc + 8..sc + 16].copy_from_slice(&x);
    assert_eq!(Tree::open(side).err(), Some(TreeError::SideOrder { length: 1, list: "children" }));
}

/// (6) The real cut: KQ's cut at 8 bytes of context within 4,400,248 KNT1 bytes, written as the two trees: the
/// round trip context for context and entry for entry, size() equal to the bytes written, and the trees' reading
/// equal bit for bit to nprune's reader on the KNT1 files at all 51,200 places of the 400 windows and at 2,000 places
/// of the scoring text read as a stream (8 bytes of context, places 200,000 to 201,999).
#[test]
fn six_real_cut() {
    let train = Text::valid(Path::new("/home/user/data/tinystories-valid/TinyStories-valid.txt"));
    let score = Text::score(Path::new("/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin"));
    let t = ntable::count_mode(&train, Mode::Whole, 8);
    drop(train);
    let b = nprune::build(&t, 4_400_248).unwrap();
    drop(t);
    let k = &b.kq;
    assert_eq!((b.first_bytes, b.plain_bytes), (3_895_896, 504_352));
    let f1 = round_trip("the real cut's first file", &k.first);
    let f2 = round_trip("the real cut's second file", &k.plain);
    let tr = TreeKq::open(f1, f2).unwrap();
    let kn = KqFiles::open(ntable::pack(&k.first, 8), ntable::pack(&k.plain, k.plain.order())).unwrap();
    let (mut d1, mut d2) = ([0f64; 256], [0f64; 256]);
    let mut n = 0usize;
    for s in score_starts(score.bytes.len(), 400) {
        let s = s as usize;
        for p in 0..T {
            let hist = &score.bytes[s..s + p + 1];
            tr.dist(hist, &mut d1);
            kn.dist(hist, &mut d2);
            assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "window {s}, place {p}");
            n += 1;
        }
    }
    for i in 200_000..202_000 {
        let hist = &score.bytes[i - 8..i];
        tr.dist(hist, &mut d1);
        kn.dist(hist, &mut d2);
        assert!(d1.iter().zip(&d2).all(|(x, y)| x.to_bits() == y.to_bits()), "stream place {i}");
        assert_eq!(tr.prob(hist, score.bytes[i]).to_bits(), kn.prob(hist, score.bytes[i]).to_bits());
        n += 1;
    }
    assert_eq!(n, 53_200);
}

/// (7) The scan's sizes, every removal: on a made text in which "q" follows each of the 256 bytes once, after "w" (a parent of
/// 256 children that the order thins below 255) and stories around it, the first tree's size the scan forms after
/// each of the first removals of KQ's order equals the size of the cut made with those contexts removed.
#[test]
fn seven_scan_every_removal() {
    let story = made(4602, 6_000);
    let mut segs: Vec<Vec<u8>> = vec![story];
    for y in 0..=255u8 {
        segs.push(vec![b'w', y, b'q', b'z']);
    }
    let refs: Vec<&[u8]> = segs.iter().map(|s| s.as_slice()).collect();
    let t = ntable::count(&refs, 0, 3);
    let (kc, order, rank) = ntree::prepare(&t).unwrap();
    let sc = ntree::scan(&t, &kc, &order);
    let q = kc[1].find(b'q' as u64).unwrap();
    let kids = ntree::children(&NTable { levels: kc.clone() }).unwrap();
    assert!(kids[1][q] >= 256, "\"q\" has {} children", kids[1][q]);
    let mut crossed = false;
    let mut m = 0;
    while m <= order.len().min(4_000) {
        let mask = nprune::removed_mask(&t, 3, &rank, m);
        let k = nprune::cut_with(&t, &kc, &mask);
        assert_eq!(sc.sizes[m] as usize, ntree::size(&k.first), "after {m} removals");
        if let Some(i) = k.first.levels[1].find(b'q' as u64) {
            crossed |= ntree::children(&k.first).unwrap()[1][i] < 255;
        }
        m += 1;
    }
    assert!(crossed, "the made text must thin \"q\" below 255 children");
}


/// (8) The other refusals of the statement, each with its own error, on the edges' file (lane/kz's mend after the
/// attacker's findings): bytes after the last part; a `C` over 8; a `W` outside 1..4; a length 0 of two records; sums
/// that disagree with the records; entries and children that do not add up; a side list that misses a field of all
/// ones, names a field that is not all ones, or holds a value its field could hold; children of one parent and entries
/// of one context out of order; a count of 0. None of these files stops the reader with a panic.
#[test]
fn eight_more_refusals() {
    let good = ntree::pack(&edges()).unwrap();
    let tree = Tree::open(good.clone()).unwrap();
    fn u32_at(b: &[u8], at: usize) -> u32 {
        u32::from_le_bytes(b[at..at + 4].try_into().unwrap())
    }
    // the layout the flips rely on, formed again here
    assert_eq!(tree.c, 3);
    assert_eq!((tree.dir[0].n, tree.dir[0].w, tree.dir[0].sc, tree.dir[0].se), (1, 1, 1, 1));
    assert_eq!((tree.dir[1].n, tree.dir[1].sc, tree.dir[1].se), (256, 2, 1));
    assert_eq!((tree.dir[2].n, tree.dir[2].e, tree.dir[2].w, tree.dir[2].sn), (511, 2_555, 1, 2));
    assert_eq!((tree.dir[3].n, tree.dir[3].e, tree.dir[3].w), (600, 2_400, 2));
    let sc1 = tree.off[1][3];
    assert_eq!((u32_at(&good, sc1), u32_at(&good, sc1 + 4), u32_at(&good, sc1 + 8)), (9, 256, 10));
    let r3 = tree.off[3][0] + 3 * 599; // the last record of length 3: four entries, field 3
    assert_eq!(good[r3 + 2], 3);
    let r2 = tree.off[2][0] + 3 * 510; // the last record of length 2: no children
    assert_eq!(good[r2 + 1], 0);
    let e2 = tree.off[2][2]; // entry 0 of length 2: byte 0, count 1, in no side list
    assert_eq!((good[e2], good[e2 + 1]), (0, 1));
    let flip = |f: &dyn Fn(&mut Vec<u8>)| {
        let mut b = good.clone();
        f(&mut b);
        Tree::open(b).err()
    };
    assert_eq!(flip(&|b| b.push(0)), Some(TreeError::Trailing(1)));
    assert_eq!(flip(&|b| b[4..8].copy_from_slice(&9u32.to_le_bytes())), Some(TreeError::BadHeader("C = 9".into())));
    assert_eq!(flip(&|b| b[16..20].copy_from_slice(&0u32.to_le_bytes())), Some(TreeError::BadHeader("length 0: W = 0".into())));
    assert_eq!(flip(&|b| b[88..92].copy_from_slice(&5u32.to_le_bytes())), Some(TreeError::BadHeader("length 3: W = 5".into())));
    // two records at length 0, the file's parts kept whole (the sums of length 0 are one pair for one or two records)
    let root0 = tree.off[0][0];
    assert_eq!(
        flip(&|b| {
            b[8..12].copy_from_slice(&2u32.to_le_bytes());
            b.splice(root0 + 3..root0 + 3, [0u8, 0, 0]).for_each(drop);
        }),
        Some(TreeError::Root)
    );
    // pair 1 of length 2's sums: one entry more than the records before record 64
    let p1 = tree.off[2][1] + 8;
    assert_eq!(
        flip(&|b| {
            let v = u32_at(b, p1 + 4) + 1;
            b[p1 + 4..p1 + 8].copy_from_slice(&v.to_le_bytes())
        }),
        Some(TreeError::SumsWrong { length: 2, pair: 1 })
    );
    assert_eq!(flip(&|b| b[r3 + 2] = 2), Some(TreeError::CountsWrong(3)));
    assert_eq!(flip(&|b| b[r2 + 1] = 1), Some(TreeError::CountsWrong(2)));
    assert_eq!(flip(&|b| b[r3 + 2] = 255), Some(TreeError::SideMismatch { length: 3, list: "entries" }));
    assert_eq!(flip(&|b| b[e2 + 1] = 255), Some(TreeError::SideMismatch { length: 2, list: "counts" }));
    assert_eq!(
        flip(&|b| b[sc1 + 8..sc1 + 12].copy_from_slice(&11u32.to_le_bytes())),
        Some(TreeError::SideMismatch { length: 1, list: "children" })
    );
    assert_eq!(
        flip(&|b| b[sc1 + 4..sc1 + 8].copy_from_slice(&200u32.to_le_bytes())),
        Some(TreeError::SideMismatch { length: 1, list: "children" })
    );
    let e0 = tree.off[0][2]; // the root's entries 0 and 1 (bytes 0 and 1, count 2 each)
    assert_eq!(flip(&|b| b.swap(e0, e0 + 2)), Some(TreeError::Order { length: 0, part: "entries" }));
    let a1 = tree.off[1][0]; // the added bytes of records 0 and 1 of length 1 (0 and 1)
    assert_eq!(flip(&|b| b.swap(a1, a1 + 3)), Some(TreeError::Order { length: 1, part: "children" }));
    assert_eq!(flip(&|b| b[e2 + 1] = 0), Some(TreeError::ZeroCount { length: 2, entry: 0 }));
}

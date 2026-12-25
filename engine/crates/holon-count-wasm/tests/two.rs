//! REASON R50, KF: the `kf_` exports, natively, on small tables of two files. The reading the module gives is held
//! against [`Hand`], this file's own statement of it on this file's own counts, and against the trainer's `Kq` in memory.
//! Plants: `engine/kernel/reason/plants_kf.sh`.

use holon_count_wasm::two::kf::*;
use holon_count_wasm::two::{NOT_A_PAIR, NO_SECOND, SECOND};
use holon_count_wasm::*;
use holon_reason_train::nprune::{self, Kq};
use holon_reason_train::ntable::{self, NTable};
use holon_reason_train::rng::SplitMix64;
use std::collections::{BTreeMap, BTreeSet};

/// A text with repeats at every length: words drawn from a short list, and now and then a byte of its own.
fn text(n: usize, seed: u64) -> Vec<u8> {
    let words = ["the ", "cat ", "sat ", "on ", "a ", "mat. ", "then ", "cats ", "at ", "that ", "Tom ", "said, ", "\"no\" ", "tomato "];
    let mut r = SplitMix64(seed);
    let mut b = Vec::new();
    while b.len() < n {
        b.extend_from_slice(words[r.below(words.len() as u64) as usize].as_bytes());
        if r.below(12) == 0 {
            b.push(33 + r.below(90) as u8);
        }
    }
    b.truncate(n);
    b
}

/// Context (its bytes in their order) to byte to count.
type Counts = BTreeMap<Vec<u8>, BTreeMap<u8, u32>>;

/// Reading K by KQ's place rule, stated here again from REASON.md's row KQ: the first counts at every length, the plain
/// counts at the longest length where a place has 0 to 3 bytes of history and fewer than `c`.
struct Hand {
    c: usize,
    first: Vec<Counts>,
    plain: Vec<Counts>,
}

fn plain_counts(t: &[u8], c: usize) -> Vec<Counts> {
    (0..=c)
        .map(|l| {
            let mut m = Counts::new();
            for j in l..t.len() {
                *m.entry(t[j - l..j].to_vec()).or_default().entry(t[j]).or_default() += 1;
            }
            m
        })
        .collect()
}

/// Chen and Goodman's three discounts of a length from its counts of counts, KE's rule for the cases out of range.
fn discounts(m: &Counts) -> [f64; 3] {
    let mut n = [0f64; 5];
    for &k in m.values().flat_map(|e| e.values()) {
        if k <= 4 {
            n[k as usize] += 1.0;
        }
    }
    if n[1] == 0.0 || n[2] == 0.0 {
        return [0.5; 3];
    }
    let y = n[1] / (n[1] + 2.0 * n[2]);
    if n[3] == 0.0 {
        return [y; 3];
    }
    let d = [1.0 - 2.0 * y * n[2] / n[1], 2.0 - 3.0 * y * n[3] / n[2], 3.0 - 4.0 * y * n[4] / n[3]];
    if d.iter().enumerate().any(|(i, &v)| v <= 0.0 || v > (i + 1) as f64) {
        return [y; 3];
    }
    d
}

impl Hand {
    /// The uncut table: at `c` the counts of the text, at each shorter length the number of different bytes seen
    /// before the context with the byte after it.
    fn uncut(t: &[u8], c: usize) -> Hand {
        let plain = plain_counts(t, c);
        let mut first: Vec<Counts> = (0..c)
            .map(|l| {
                let mut before: BTreeMap<(Vec<u8>, u8), BTreeSet<u8>> = BTreeMap::new();
                for j in l + 1..t.len() {
                    before.entry((t[j - l..j].to_vec(), t[j])).or_default().insert(t[j - l - 1]);
                }
                let mut m = Counts::new();
                for ((s, x), y) in before {
                    m.entry(s).or_default().insert(x, y.len() as u32);
                }
                m
            })
            .collect();
        first.push(plain[c].clone());
        Hand { c, first, plain }
    }
    /// The counts a cut holds.
    fn of(kq: &Kq) -> Hand {
        let un = |t: &NTable| -> Vec<Counts> {
            t.levels
                .iter()
                .enumerate()
                .map(|(l, lev)| {
                    (0..lev.ctx.len())
                        .map(|i| {
                            let s = lev.ctx[i].to_be_bytes()[8 - l..].to_vec();
                            let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                            (s, (a..b).map(|k| (lev.byte[k], lev.count[k])).collect())
                        })
                        .collect()
                })
                .collect()
        };
        Hand { c: kq.c, first: un(&kq.first), plain: un(&kq.plain) }
    }
    fn dist(&self, hist: &[u8]) -> Vec<f64> {
        let h = hist.len();
        let top = h.min(self.c);
        let mut p = vec![1.0 / 256.0; 256];
        for l in 0..=top {
            let m = if l == h && h < self.c && h < 4 { &self.plain[l] } else { &self.first[l] };
            let Some(e) = m.get(&hist[h - l..]) else { continue };
            let d = discounts(m);
            let n: u32 = e.values().sum();
            let of = |k: u32| (e.values().filter(|&&v| v.min(3) == k).count()) as f64;
            let g = d[0] * of(1) + d[1] * of(2) + d[2] * of(3);
            for x in 0..=255u8 {
                let v = e.get(&x).map_or(0.0, |&k| k as f64 - d[k.min(3) as usize - 1]);
                p[x as usize] = (v + g * p[x as usize]) / n as f64;
            }
        }
        p
    }
}

fn give(b: &[u8]) -> *mut u8 {
    let p = cw_alloc(b.len());
    unsafe { std::ptr::copy_nonoverlapping(b.as_ptr(), p, b.len()) };
    p
}

fn open(f: &[u8], s: &[u8]) -> i32 {
    unsafe { kf_open(give(f), f.len(), give(s), s.len()) }
}

/// The cut of a text's table at `c` bytes within `budget`, and its two files.
fn cut(t: &[u8], c: usize, budget: usize) -> (Kq, Vec<u8>, Vec<u8>) {
    let b = nprune::build(&ntable::count(&[t], 0, c), budget).unwrap();
    assert_eq!(b.m == 0, budget == usize::MAX, "the budget {budget} cuts");
    let k = b.kq;
    let (f, s) = (ntable::pack(&k.first, c), ntable::pack(&k.plain, k.plain.order()));
    (k, f, s)
}

/// The module at a place of the stream: the whole distribution, and the byte's probability; the byte joins.
fn place(out: *mut f64, x: u8) -> (Vec<f64>, f64) {
    unsafe { kf_dist(out) };
    (unsafe { std::slice::from_raw_parts(out, 256) }.to_vec(), kf_prob(x as u32))
}

fn same(a: &[f64], b: &[f64]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(x, y)| x.to_bits() == y.to_bits())
}

/// On the uncut table, whose counts this file forms from the text alone, every probability is the statement's bit for
/// bit, at every place of streams of 40 bytes: a stream's first 8 places and those after them.
#[test]
fn the_reading_is_the_rows_on_the_texts_own_counts() {
    let train = text(6_000, 1);
    let score = text(400, 2);
    for c in [2, 3, 5, 8] {
        let (_, f, s) = cut(&train, c, usize::MAX);
        assert_eq!(open(&f, &s), 1);
        assert_eq!(kf_order(), c as i32);
        let hand = Hand::uncut(&train, c);
        let out = cw_alloc(2048) as *mut f64;
        for w in score.chunks_exact(40) {
            kf_reset();
            for j in 0..w.len() {
                let (d, p) = place(out, w[j]);
                let want = hand.dist(&w[..j]);
                assert!(same(&d, &want), "context {c}, {j} bytes known: the distribution is not the row's");
                assert_eq!(p.to_bits(), want[w[j] as usize].to_bits(), "context {c}, {j} bytes known: the byte's probability");
            }
        }
    }
}

/// On a cut table the module's bits are the trainer's `Kq` in memory and the statement's on the cut's counts, at every
/// place; and a window's bits are those of its 128 predictions, whatever the stream has read.
#[test]
fn the_bits_are_the_trainers_kq() {
    let train = text(40_000, 1);
    let score = text(1_000, 2);
    for c in [3, 6, 8] {
        let uncut = cut(&train, c, usize::MAX).1.len();
        let (kq, f, s) = cut(&train, c, s_len(&train, c) + uncut / 2);
        assert_eq!(open(&f, &s), 1);
        let hand = Hand::of(&kq);
        let out = cw_alloc(2048) as *mut f64;
        for w in score.chunks_exact(129) {
            kf_reset();
            let (mut b, mut k) = (0.0, [0f64; 256]);
            for j in 0..w.len() {
                let (d, p) = place(out, w[j]);
                kq.dist(&w[..j], &mut k);
                assert!(same(&d, &k), "context {c}, {j} bytes known: dist is not Kq's");
                assert!(same(&d, &hand.dist(&w[..j])), "context {c}, {j} bytes known: dist is not the row's");
                assert_eq!(p.to_bits(), kq.prob(&w[..j], w[j]).to_bits(), "context {c}, {j} bytes known: prob is not Kq's");
                if j > 0 {
                    b += -libm::log2(p);
                }
            }
            let got = unsafe { kf_window_bits(give(w)) };
            assert_eq!(got.to_bits(), (b / 128.0).to_bits(), "context {c}: a window's bits");
            let std = unsafe { kf_window_bits_std(give(w)) };
            assert_eq!(std.to_bits(), ntable::mean(&kq.window_bits(w, 0)).to_bits(), "context {c}: by the trainer's window");
        }
    }
}

fn s_len(train: &[u8], c: usize) -> usize {
    let p = c.min(3);
    ntable::packed_size(&ntable::count(&[train], 0, p), p)
}

/// The distribution sums to one within `g(6L + 255)` and its entry for the byte that came is `prob` bit for bit.
///
/// With `u = 2^-53` and `g(k) = k u / (1 - k u)`: at a length found, the entry is `fl(fl(a_x + fl(G p)) / n)`, `a_x =
/// fl(count - D)`, `G = fl(fl(D1 N1 + D2 N2) + D3 N3)` with each product rounded. Every discount is in `(0, i]` at a
/// count of `i`, so every term is nonnegative and `max(., 0)` changes none; the counts and `n` are whole numbers under
/// `2^53`, exact. The share of `p` carries at most six roundings a length (a product, two sums, the product with `p`,
/// the sum, the quotient) and `a_x` three. The exact values, the discounts taken as the f64 they are, sum to one: the
/// counts of a context sum to `n`, and what the discounts take is `G`. After `L <= C + 1` lengths, from `1/256` exact,
/// each entry is within `g(6L)` of its exact value, and 255 roundings of the sum follow.
#[test]
fn the_distribution_sums_to_one_and_holds_prob() {
    let g = |k: usize| {
        let ku = k as f64 * (2f64).powi(-53);
        ku / (1.0 - ku)
    };
    let train = text(40_000, 1);
    let score = text(2_000, 3);
    for c in [3, 8] {
        let (_, f, s) = cut(&train, c, usize::MAX);
        assert_eq!(open(&f, &s), 1);
        let out = cw_alloc(2048) as *mut f64;
        for (i, &x) in score.iter().enumerate() {
            let (d, p) = place(out, x);
            let sum: f64 = d.iter().sum();
            assert!((sum - 1.0).abs() <= g(6 * (c + 1) + 255), "context {c} place {i}: sum {sum}");
            assert_eq!(d[x as usize].to_bits(), p.to_bits(), "context {c} place {i}: prob is not dist's entry");
        }
    }
}

/// Each refusal by its code; a refused pair's bytes stay the host's, so the same pointers are refused by the same code
/// again and, mended in place, open; the table held before stands.
#[test]
fn a_bad_pair_is_refused_and_its_bytes_stay_the_hosts() {
    let (_, f, s) = cut(&text(10_000, 1), 5, usize::MAX);
    assert!(kf_prob(97).is_nan());
    let with = |b: &[u8], at: usize, v: u8| {
        let mut b = b.to_vec();
        b[at] = v;
        b
    };
    let two = ntable::pack(&ntable::count(&[&text(10_000, 1)], 0, 2), 2);
    let cases: Vec<(&str, Vec<u8>, Vec<u8>, i32)> = vec![
        ("the first's magic", with(&f, 3, b'2'), s.clone(), Refusal::Magic as i32),
        ("the first short", f[..f.len() - 1].to_vec(), s.clone(), Refusal::Size as i32),
        ("the first of nine bytes", with(&f, 4, 9), s.clone(), Refusal::Context as i32),
        ("the second's magic", f.clone(), with(&s, 0, 0), Refusal::Magic as i32 + SECOND),
        ("the second short", f.clone(), s[..s.len() - 8].to_vec(), Refusal::Size as i32 + SECOND),
        ("the second missing", f.clone(), Vec::new(), NO_SECOND),
        ("the second of two bytes", f.clone(), two, NOT_A_PAIR),
        ("the first twice", f.clone(), f.clone(), NOT_A_PAIR),
    ];
    for opened in [false, true] {
        assert_eq!(kf_order(), if opened { 5 } else { -1 });
        for (what, a, b, want) in &cases {
            let (p, q) = (give(a), give(b));
            for _ in 0..2 {
                assert_eq!(unsafe { kf_open(p, a.len(), q, b.len()) }, *want, "{what}");
            }
            assert_eq!(unsafe { std::slice::from_raw_parts(p, a.len()) }, &a[..], "{what}: the first's bytes");
            assert_eq!(unsafe { std::slice::from_raw_parts(q, b.len()) }, &b[..], "{what}: the second's bytes");
        }
        // one allocation given as both files, and a pointer that is no allocation
        let p = give(&s);
        assert_eq!(unsafe { kf_open(p, s.len(), p, s.len()) }, Refusal::Buffer as i32 + SECOND);
        assert_eq!(unsafe { kf_open(p.wrapping_add(1), s.len() - 1, p, s.len()) }, Refusal::Buffer as i32);
        // refused, mended in place, open
        let (p, q) = (give(&with(&f, 0, 0)), give(&s));
        assert_eq!(unsafe { kf_open(p, f.len(), q, s.len()) }, Refusal::Magic as i32);
        unsafe { *p = b'K' };
        assert_eq!(unsafe { kf_open(p, f.len(), q, s.len()) }, 1);
        assert_eq!(unsafe { kf_open(p, f.len(), q, s.len()) }, Refusal::Buffer as i32, "the module took them");
    }
}

/// A stream read inside the module gives the sum of the same stream read a call a byte, bit for bit, both ways, the
/// bits by `libm::log2`; and the module's count is every byte that joined the context, over two tables.
#[test]
fn a_stream_inside_is_the_stream_by_calls() {
    let score = text(3_000, 4);
    let (_, f, s) = cut(&text(40_000, 1), 8, usize::MAX);
    assert_eq!(open(&f, &s), 1);
    let p = give(&score);
    let out = cw_alloc(2048) as *mut f64;
    let (mut a, mut d) = (0.0, 0.0);
    for &x in &score {
        a += -libm::log2(kf_prob(x as u32));
    }
    assert_eq!(open(&f, &s), 1);
    for &x in &score {
        unsafe { kf_dist(out) };
        d += -libm::log2(unsafe { *out.add(x as usize) });
        kf_push(x as u32);
    }
    kf_reset();
    assert_eq!(unsafe { kf_stream_prob(p, score.len()) }.to_bits(), a.to_bits());
    kf_reset();
    assert_eq!(unsafe { kf_stream_dist(p, score.len()) }.to_bits(), d.to_bits());
    assert_eq!(kf_seen(), 4.0 * score.len() as f64);
}

/// The logarithm is `libm`'s on every build: on 200,000 probabilities, among them ones where the build's own parts.
#[test]
fn the_logarithm_is_libms() {
    for k in 1..200_000u32 {
        let p = k as f64 / 200_003.0;
        assert_eq!(cw_bits(p).to_bits(), (-libm::log2(p)).to_bits(), "{k} of 200003");
    }
}

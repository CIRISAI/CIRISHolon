//! REASON R44, KW: the crate's exports, natively, on tables counted in memory from a drawn text. The same calls through
//! Node, on the three tables of row KW, are `table_time.mjs check`'s. Plants: `engine/kernel/reason/table_plants.sh`.

use holon_count_wasm::*;
use holon_reason_train::ntable::{self, NTable, Predict};
use holon_reason_train::rng::SplitMix64;

/// A text with repeats at every length: words drawn from a short list.
fn text(n: usize, seed: u64) -> Vec<u8> {
    let words = ["the ", "cat ", "sat ", "on ", "a ", "mat. ", "then ", "cats ", "at ", "that ", "Tom ", "said, ", "\"no\" ", "tomato "];
    let mut r = SplitMix64(seed);
    let mut b = Vec::new();
    while b.len() < n {
        b.extend_from_slice(words[r.below(words.len() as u64) as usize].as_bytes());
    }
    b.truncate(n);
    b
}

fn table(c: usize) -> (NTable, Vec<u8>) {
    let t = ntable::count(&[&text(40_000, 1)], 0, c);
    let b = ntable::pack(&t, c);
    (t, b)
}

fn give(b: &[u8]) -> *mut u8 {
    let p = cw_alloc(b.len());
    unsafe { std::ptr::copy_nonoverlapping(b.as_ptr(), p, b.len()) };
    p
}

fn open(b: &[u8]) -> i32 {
    unsafe { cw_open(give(b), b.len()) }
}

/// A byte's probability read from the file equals the count table's in memory, and a window's bits are those of the 128
/// predictions with no byte before the window, whatever the stream has read.
#[test]
fn window_bits_are_the_tables() {
    let score = text(5_000, 2);
    for c in [0, 3, 5, 7, 8] {
        let (t, b) = table(c);
        assert_eq!(open(&b), 1);
        assert_eq!(cw_order(), c as i32);
        for w in score.chunks_exact(129) {
            let mut s = 0.0;
            for j in 1..129 {
                s += bits(t.prob(&w[..j], w[j], c));
            }
            cw_push(b't' as u32);
            let got = unsafe { cw_window_bits(give(w)) };
            assert_eq!(got.to_bits(), (s / 128.0).to_bits(), "context {c}");
        }
    }
}

/// `prob` and `dist` round in different orders. With `u = 2^-53`, at each length found `prob` forms
/// `fl(fl(n_x + fl(u_s p)) / d)` and `dist` `fl(fl(fl(u_s v) / d) + fl(n_x / d))`, `d` a whole number under 2^53 and so
/// exact, every term nonnegative: each carries at most three roundings a length onto what it inherits from the exact
/// value they share, `1/256` exact at the start. After `L <= C + 1` lengths each is within `g(3L)` of that value,
/// `g(k) = k u / (1 - k u)`, so they differ by at most `2 g / (1 - g)` of either. The exact distribution sums to one,
/// and summing 256 of them rounds 255 times: the sum is within `g(3L + 255)` of one.
#[test]
fn dist_sums_to_one_and_holds_prob() {
    let g = |k: usize| {
        let ku = k as f64 * (2f64).powi(-53);
        ku / (1.0 - ku)
    };
    let score = text(2_000, 3);
    for c in [3, 5, 7] {
        let (_, b) = table(c);
        assert_eq!(open(&b), 1);
        let out = cw_alloc(2048) as *mut f64;
        cw_reset();
        for (i, &x) in score.iter().enumerate() {
            unsafe { cw_dist(out) };
            let v = unsafe { std::slice::from_raw_parts(out, 256) };
            let s: f64 = v.iter().sum();
            assert!((s - 1.0).abs() <= g(3 * (c + 1) + 255), "context {c} place {i}: sum {s}");
            let d = v[x as usize];
            let p = cw_prob(x as u32);
            let k = g(3 * (c + 1));
            assert!((p - d).abs() <= 2.0 * k / (1.0 - k) * p, "context {c} place {i}: prob {p} dist {d}");
        }
    }
}

/// Each refusal by its name, the table held before standing after it.
#[test]
fn a_bad_file_is_refused() {
    let (_, good) = table(5);
    let alter = |f: &dyn Fn(&mut Vec<u8>)| {
        let mut b = good.clone();
        f(&mut b);
        open(&b)
    };
    assert!(cw_prob(97).is_nan());
    assert_eq!(alter(&|b| b[3] = b'2'), Refusal::Magic as i32);
    assert_eq!(alter(&|b| b.truncate(3)), Refusal::Magic as i32);
    assert_eq!(alter(&|b| b.truncate(12)), Refusal::Size as i32);
    assert_eq!(alter(&|b| b.truncate(1_000)), Refusal::Size as i32);
    let n = good.len();
    assert_eq!(alter(&|b| b.truncate(n - 1)), Refusal::Size as i32);
    assert_eq!(alter(&|b| b.truncate(n - 8)), Refusal::Size as i32);
    assert_eq!(alter(&|b| b.extend([0; 8])), Refusal::Size as i32);
    assert_eq!(alter(&|b| b[4] = 9), Refusal::Context as i32);
    assert_eq!(alter(&|b| b[4] = 4), Refusal::Size as i32);
    let dir = u32::from_le_bytes(good[12..16].try_into().unwrap()) as usize;
    // a count of pairs, a key's width, an array's offset
    for (at, v) in [(4, 0xffu8), (8, 8), (20, 1)] {
        assert_eq!(alter(&|b| b[dir + at] = v), Refusal::Size as i32, "directory byte {at}");
    }
    assert_eq!(cw_order(), -1);
    assert_eq!(open(&good), 1);
    assert_eq!(alter(&|b| b[0] = 0), Refusal::Magic as i32);
    assert_eq!(cw_order(), 5);
    let p = give(&good);
    assert_eq!(unsafe { cw_open(p.wrapping_add(1), n - 1) }, Refusal::Buffer as i32);
    // a refused file's bytes stay the host's: the same pointer is refused by the same name again
    let mut b = good.clone();
    b[0] = 0;
    let p = give(&b);
    assert_eq!(unsafe { cw_open(p, n) }, Refusal::Magic as i32);
    assert_eq!(unsafe { cw_open(p, n) }, Refusal::Magic as i32);
}

/// A stream read inside the module gives the sum of the same stream read a call a byte, bit for bit, both ways, and the
/// module's count is every byte that joined the context.
#[test]
fn a_stream_inside_is_the_stream_by_calls() {
    let score = text(3_000, 4);
    let (_, b) = table(5);
    assert_eq!(open(&b), 1);
    let p = give(&score);
    let out = cw_alloc(2048) as *mut f64;
    let (mut s, mut d) = (0.0, 0.0);
    for &x in &score {
        s += cw_bits(cw_prob(x as u32));
    }
    cw_reset();
    for &x in &score {
        unsafe { cw_dist(out) };
        d += cw_bits(unsafe { *out.add(x as usize) });
        cw_push(x as u32);
    }
    cw_reset();
    assert_eq!(unsafe { cw_stream_prob(p, score.len()) }.to_bits(), s.to_bits());
    cw_reset();
    assert_eq!(unsafe { cw_stream_dist(p, score.len()) }.to_bits(), d.to_bits());
    assert_eq!(cw_seen(), 4.0 * score.len() as f64);
}

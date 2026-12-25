//! R22, K0: the table alone (REASON.md part 6.2). Two tables made by counting, each count plus one half:
//!
//! - the byte table `p(y) = (n_y + 1/2) / (n + 128)`;
//! - the byte-pair table `p(y | x) = (n_xy + 1/2) / (n_x + 128)`, `n_x = sum over y of n_xy`.
//!
//! What is counted: pairs `(x, y)` of adjacent bytes, and for the byte table the second byte `y` of each counted
//! pair, so `n` is the count of pairs. On the whole training text every adjacent pair is counted (`len - 1` of
//! them); with windows, the 128 pairs of each of the `16 x STEPS` windows of 129 bytes the training stream
//! `(SEED, "windows")` draws through [`crate::train::draw_full`]. Counts are whole numbers.
//!
//! What is read: on the 400 scoring windows ([`crate::train::score_starts`]) the 128 predictions of each, the byte
//! table predicting `win[t + 1]` alone and the pair table reading the byte before, `win[t]`. Bits are f64: the mean of
//! `-log2 p` over the 51,200 predictions, overall and by the classes of [`crate::split`].

use crate::data::Text;
use crate::rng::{stream_seed, SplitMix64};
use crate::split::row_class;
use crate::train::{draw_full, score_starts, RECIPE, T};

/// The half added to every count.
pub const HALF: f64 = 0.5;

pub struct Tables {
    /// `n_y`
    pub uni: Vec<u64>,
    /// `n`
    pub n: u64,
    /// `n_xy` at `256 x + y`
    pub pair: Vec<u64>,
    /// `n_x`
    pub nx: Vec<u64>,
}

impl Tables {
    fn empty() -> Tables {
        Tables { uni: vec![0; 256], n: 0, pair: vec![0; 256 * 256], nx: vec![0; 256] }
    }
    fn add(&mut self, x: u8, y: u8) {
        self.uni[y as usize] += 1;
        self.n += 1;
        self.pair[256 * x as usize + y as usize] += 1;
        self.nx[x as usize] += 1;
    }
    pub fn p_byte(&self, y: u8) -> f64 {
        (self.uni[y as usize] as f64 + HALF) / (self.n as f64 + 128.0)
    }
    pub fn p_pair(&self, x: u8, y: u8) -> f64 {
        (self.pair[256 * x as usize + y as usize] as f64 + HALF) / (self.nx[x as usize] as f64 + 128.0)
    }
}

/// Every adjacent pair of `bytes`.
pub fn count_whole(bytes: &[u8]) -> Tables {
    let mut tb = Tables::empty();
    for i in 0..bytes.len().saturating_sub(1) {
        tb.add(bytes[i], bytes[i + 1]);
    }
    tb
}

/// The 128 pairs of each window the stream `(seed, "windows")` draws in `steps` steps of the recipe's batch.
pub fn count_windows(text: &Text, seed: u64, steps: usize) -> Tables {
    let mut tb = Tables::empty();
    let mut rng = SplitMix64(stream_seed(seed, "windows"));
    for _ in 0..steps * RECIPE.batch {
        let w = draw_full(text, &mut rng);
        for t in 0..T {
            tb.add(w[t], w[t + 1]);
        }
    }
    tb
}

/// One table's bits on the scoring windows: overall, then by class, each with its count.
#[derive(Clone, Debug, Default)]
pub struct Read {
    pub n: u64,
    pub bits: f64,
    pub count: [u64; 3],
    pub class_bits: [f64; 3],
}

impl Read {
    pub fn mean(&self) -> f64 {
        self.bits / self.n as f64
    }
    pub fn class_mean(&self, c: usize) -> f64 {
        self.class_bits[c] / self.count[c] as f64
    }
    fn add(&mut self, c: usize, b: f64) {
        self.n += 1;
        self.bits += b;
        self.count[c] += 1;
        self.class_bits[c] += b;
    }
}

pub struct K0 {
    pub tables: Tables,
    pub byte: Read,
    pub pair: Read,
}

/// K0 on the training text (whole, or the windows `(seed, steps)`), read on the scoring text's 400 windows.
pub fn k0(train: &Text, windows: Option<(u64, usize)>, score: &Text) -> K0 {
    let tables = match windows {
        None => count_whole(&train.bytes),
        Some((seed, steps)) => count_windows(train, seed, steps),
    };
    let (mut byte, mut pair) = (Read::default(), Read::default());
    for s in score_starts(score.bytes.len(), 400) {
        let w = score.window(s as usize, T + 1);
        for t in 0..T {
            let c = row_class(w, t);
            byte.add(c, -tables.p_byte(w[t + 1]).log2());
            pair.add(c, -tables.p_pair(w[t], w[t + 1]).log2());
        }
    }
    K0 { tables, byte, pair }
}

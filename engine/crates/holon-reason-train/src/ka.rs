//! R41, KA: a small arm on the table (REASON.md part 6.3, row "KA a small arm on the table").
//!
//! Arm (f) ([`crate::beat`], `Arm::Frame`) at the width the build's feature gives (`d24`, `d36`, `d48`, `d96`; 192
//! with none), its logits added to the natural-log probabilities of KN's table before the soft-max:
//!
//! ```text
//! log q(x) = log p_T(x) + z_x - log Z
//! ```
//!
//! `T` is KN's table at 5 bytes of context, counted on the first 3,072,000 bytes of TinyStories-valid
//! ([`crate::ntable::count_mode`] with `Mode::First(FIRST)`), fixed. Its context for a prediction is the window's
//! own bytes before the predicted byte, cut at the window's first byte, as KN's protocol reads it: arm (f) predicts
//! symbol `j` of a window (`1 ..= n - 1`) at read `(j - 1) mod 3` of position `(j - 1) / 3`, and the table's row for
//! that prediction is `ln p_5(. | win[..j])`, so in a scoring window of 129 bytes prediction `j` is KN's place
//! `t = j - 1`. The rows go into [`Net::bias`]; the read path forms the soft-max of the sum in f64 and its reverse
//! pass takes the soft-max of the sum less the one-hot.
//!
//! **The training windows** are the trainer's own: the stream `(seed, "windows")`, arm (f)'s window of 385 symbols by
//! [`train::window_start`]'s rule; a start under [`FIRST`] is refused and the next draw of the same stream taken
//! ([`draw_after`], through [`TrainWindows`], which the cells' command calls), so no training window holds a byte
//! the table counted. The cell with no table draws its windows by the same rule from the same stream and starts from
//! the same weights. It differs from the cell on the table in the table and in one piece of arithmetic: with no
//! table the read path keeps the default build's soft-max in f32 and [`Scoring::places`] reads `-log2` of the f32
//! probabilities; with the table the soft-max of the sum is formed in f64 and the bits are read from the f64 nats.
//!
//! **The cost**, from the shapes: an attention write at the `T`-th position is `4 D^2 + 2 T D` multiply-adds with the
//! earlier keys and values kept, a feed-forward write `8 D^2`, a read-out `256 D`; a position of three symbols is
//! nine attention writes, six feed-forward writes and three read-outs, so a byte is `28 D^2 + 6 T D + 256 D`
//! ([`madds_per_byte`]). The code's own count ([`crate::beat::madds_take`]) of a forward over `t` built positions is
//! `t (84 D^2 + 768 D) + 18 t^2 D`: the same projection and read-out terms a position, and the whole `t x t` table
//! of scores, of which the causal count keeps `t (t + 1) / 2` entries ([`madds_forward`]).

use crate::beat::{Arm, Net, D, V};
use crate::data::Text;
use crate::ntable::{self, Mode, NTable, Predict};
use crate::rng::{stream_seed, SplitMix64};
use crate::train::{self, Model, T};

/// The bytes the table counts: the first 3,072,000 of TinyStories-valid.
pub const FIRST: usize = 3_072_000;
/// The table's context.
pub const C: usize = 5;

/// The multiply-adds a byte at the `t`-th position of a window at width `d` (REASON.md part 6.3, row KA).
pub fn madds_per_byte(d: usize, t: usize) -> usize {
    28 * d * d + 6 * t * d + 256 * d
}

/// The multiply-adds of arm (f)'s forward pass over `t` built positions at width `d`, as its matrix products make
/// them: nine attention writes of `4 d^2 t + 2 t^2 d`, six feed-forward writes of `8 d^2 t`, three read-outs of
/// `256 d t`.
pub fn madds_forward(d: usize, t: usize) -> usize {
    9 * (4 * d * d * t + 2 * t * t * d) + 6 * 8 * d * d * t + 3 * 256 * d * t
}

/// KN's table: 5 bytes of context counted on the first [`FIRST`] bytes of `train`.
pub fn table(train: &Text) -> NTable {
    ntable::count_mode(train, Mode::First(FIRST), C)
}

/// The table's rows for a window of `n` symbols: `(n - 1) x 256` natural logs, row `j - 1` the distribution of the
/// prediction of `win[j]` with the context `win[..j]`, read at `c` bytes.
pub fn rows<P: Predict>(tab: &P, win: &[u8], c: usize) -> Vec<f64> {
    let n = win.len();
    let mut out = vec![0f64; (n - 1) * V];
    let mut d = [0f64; 256];
    for j in 1..n {
        tab.dist(&win[..j], c, &mut d);
        for v in 0..V {
            out[(j - 1) * V + v] = d[v].ln();
        }
    }
    out
}

/// A start of a window of `n` symbols on a text of `len` symbols from `rng`, by [`train::window_start`]'s rule; a
/// start under `from` is refused and the next draw taken. Returns the start and the count of starts refused.
pub fn draw_after(len: usize, rng: &mut SplitMix64, n: usize, from: usize) -> (usize, usize) {
    assert!(from + n + 4 * (T + 1) < len, "no start at or after {from} on {len} symbols");
    let mut refused = 0;
    loop {
        let (a, _) = train::window_start(len, rng, n, 1);
        if a >= from {
            return (a, refused);
        }
        refused += 1;
    }
}

/// The training windows of a cell: the stream `(seed, "windows")`, windows of `n` symbols on a text of `len`, each
/// start by [`draw_after`] from [`FIRST`] on, with the counts the cell's log prints.
pub struct TrainWindows {
    rng: SplitMix64,
    len: usize,
    n: usize,
    /// Windows drawn.
    pub drawn: usize,
    /// Starts under [`FIRST`] refused.
    pub refused: usize,
    /// The least start drawn.
    pub least: usize,
}

impl TrainWindows {
    pub fn new(seed: u64, len: usize, n: usize) -> TrainWindows {
        TrainWindows { rng: SplitMix64(stream_seed(seed, "windows")), len, n, drawn: 0, refused: 0, least: usize::MAX }
    }
    /// The next window's start.
    pub fn next_start(&mut self) -> usize {
        let (s, f) = draw_after(self.len, &mut self.rng, self.n, FIRST);
        self.drawn += 1;
        self.refused += f;
        self.least = self.least.min(s);
        s
    }
}

/// Arm (f) with the table under its logits, or with none.
pub struct OnTable {
    pub net: Net,
    pub table: Option<NTable>,
}

impl OnTable {
    /// Arm (f) at its start from the stream `(seed, "init")`, as `run::run` draws it.
    pub fn new(seed: u64, table: Option<NTable>) -> OnTable {
        OnTable { net: Net::new(Arm::Frame, &mut SplitMix64(stream_seed(seed, "init"))), table }
    }
    fn set_rows(&mut self, win: &[u8]) {
        self.net.bias = match &self.table {
            Some(t) => rows(t, win, C),
            None => Vec::new(),
        };
    }
}

impl Model for OnTable {
    fn params(&mut self) -> &mut [Vec<f32>] {
        self.net.params()
    }
    fn names(&self) -> Vec<String> {
        self.net.names()
    }
    fn decay(&self) -> Vec<bool> {
        self.net.decay()
    }
    fn loss_grad(&mut self, win: &[u8], grads: &mut [Vec<f32>]) -> f64 {
        self.set_rows(win);
        self.net.loss_grad(win, grads)
    }
    fn nats(&mut self, win: &[u8]) -> f64 {
        self.set_rows(win);
        self.net.nats(win)
    }
    fn sync(&mut self) {
        Model::sync(&mut self.net);
    }
}

/// ORIGIN-1's 400 scoring windows with the table's rows formed once a window.
pub struct Scoring {
    pub starts: Vec<usize>,
    pub wins: Vec<Vec<u8>>,
    /// The table's rows of each window (empty with no table).
    pub rows: Vec<Vec<f64>>,
}

impl Scoring {
    pub fn new(score: &Text, table: Option<&NTable>) -> Scoring {
        let starts: Vec<usize> = train::score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
        Scoring::from_starts(score, starts, table)
    }

    /// The windows of 129 bytes of `score` at `starts`, with the table's rows when there is a table.
    pub fn from_starts(score: &Text, starts: Vec<usize>, table: Option<&NTable>) -> Scoring {
        let wins: Vec<Vec<u8>> = starts.iter().map(|&s| score.window(s, T + 1).to_vec()).collect();
        let rows = match table {
            Some(t) => wins.iter().map(|w| rows(t, w, C)).collect(),
            None => Vec::new(),
        };
        Scoring { starts, wins, rows }
    }

    /// The bits of each of the 128 places of each window (place `t` predicts `win[t + 1]`), with the table's rows
    /// under the logits when there are rows. With no rows the bits are the f32 probabilities' `-log2`.
    pub fn places(&self, net: &mut Net) -> Vec<[f64; T]> {
        let mut out = Vec::with_capacity(self.wins.len());
        for (i, w) in self.wins.iter().enumerate() {
            let mut pl = [0f64; T];
            if self.rows.is_empty() {
                net.bias.clear();
                net.forward_reads(w);
                for (t, p) in pl.iter_mut().enumerate() {
                    *p = -(net.pred_probs(t + 1)[w[t + 1] as usize] as f64).log2();
                }
            } else {
                net.bias = self.rows[i].clone();
                net.forward_reads(w);
                for (t, p) in pl.iter_mut().enumerate() {
                    *p = net.pred_nats[t] / std::f64::consts::LN_2;
                }
                net.bias.clear();
            }
            out.push(pl);
        }
        out
    }
}

/// A window's mean over its places `lo ..= hi` (place 1 is `t` = 0).
pub fn band(w: &[f64; T], lo: usize, hi: usize) -> f64 {
    w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64
}

/// KP's far statistic window by window: `m(9..32) - m(65..128)`.
pub fn far_g(p: &[[f64; T]]) -> Vec<f64> {
    p.iter().map(|w| band(w, 9, 32) - band(w, 65, 128)).collect()
}

/// Each window's mean bits.
pub fn window_means(p: &[[f64; T]]) -> Vec<f64> {
    p.iter().map(|w| w.iter().sum::<f64>() / T as f64).collect()
}

/// The table's own bits at each place of each window, KN's path (`ntable::window_bits`).
pub fn table_places(tab: &NTable, score: &Text, starts: &[usize]) -> Vec<[f64; T]> {
    starts
        .iter()
        .map(|&s| {
            let v = ntable::window_bits(tab, &score.bytes, s, C);
            let mut a = [0f64; T];
            a.copy_from_slice(&v);
            a
        })
        .collect()
}

/// `MET` when the mean is over zero and the ratio over three.
pub fn verdict(m: f64, ratio: f64) -> &'static str {
    if m > 0.0 && ratio > 3.0 {
        "MET"
    } else {
        "MISSED"
    }
}

/// The places file: `KAP1`, u32 windows, u32 places, then the f64 bits little-endian, window by window.
pub fn write_places(path: &std::path::Path, p: &[[f64; T]]) {
    let mut b = Vec::with_capacity(12 + p.len() * T * 8);
    b.extend_from_slice(b"KAP1");
    b.extend_from_slice(&(p.len() as u32).to_le_bytes());
    b.extend_from_slice(&(T as u32).to_le_bytes());
    for w in p {
        for x in w {
            b.extend_from_slice(&x.to_le_bytes());
        }
    }
    std::fs::write(path, b).expect("write places file");
}

/// Reads what [`write_places`] wrote.
pub fn read_places(path: &std::path::Path) -> Vec<[f64; T]> {
    let b = std::fs::read(path).expect("read places file");
    assert_eq!(&b[..4], b"KAP1", "{}: not a places file", path.display());
    let n = u32::from_le_bytes(b[4..8].try_into().unwrap()) as usize;
    assert_eq!(u32::from_le_bytes(b[8..12].try_into().unwrap()) as usize, T);
    assert_eq!(b.len(), 12 + n * T * 8);
    (0..n)
        .map(|i| {
            let mut a = [0f64; T];
            for (t, x) in a.iter_mut().enumerate() {
                let o = 12 + (i * T + t) * 8;
                *x = f64::from_le_bytes(b[o..o + 8].try_into().unwrap());
            }
            a
        })
        .collect()
}

/// The width this build was made at.
pub fn width() -> usize {
    D
}

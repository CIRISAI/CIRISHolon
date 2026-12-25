//! R51, KL: the counted table on seven scripts (REASON.md part 6.3, row "KL the table on seven scripts").
//!
//! A composition of what stands: the table is ntable's counts of U1's training text (`u1_train.txt`, by digest) as its
//! UTF-8 bytes, cut by cost ([`crate::ncost::build`], KR's order and KQ's stop) and read by reading K with KQ's place
//! rule ([`crate::nprune::Kq`], or the two files read in place, [`crate::nprune::KqFiles`]). This file adds what the
//! row's read needs and nothing else:
//!
//! - [`blocks`]: the rows of `u1_blocks.tsv` of one file, each checked against that file's bytes: a block starts and
//!   ends on a character, its characters are the row's count, and the blocks follow one another from byte 0.
//! - [`count_train`]: the table's counts of the training text, refused when its digest is the held text's.
//! - [`windows`]: a block cut by `u1::layout(u1::utf8_lens(block), 128, block bytes)`.
//! - [`window_sums`]: each window's counted characters `c_i` and their summed bits `b_i`: at prediction `j` of a window
//!   starting at byte `s` the reader sees `block[s ..= s + j]` (the window's own earlier bytes and no more) and is
//!   charged `-log2 p(block[s + j + 1])`; with `stream` the reader sees `block[..= s + j]`, the history running across
//!   windows from the block's first byte. Only the predictions of counted characters are read.
//! - [`line`]: `B = sum b_i / sum c_i` and `se = sqrt(n / (n - 1) * sum (b_i - B c_i)^2) / sum c_i`, printed
//!   `KL <table> <script>: chars <C> windows <N> bits <B, six decimals> se <S, six decimals>`.
//!
//! The held text is never counted: [`count_train`] refuses it by digest, and the counts at length 0 sum to the bytes
//! of the text counted (a test checks it).

use crate::ntable::{self, NTable};
use crate::nprune::{Kq, KqFiles};
use crate::sha256;
use crate::u1::{self, Window};

/// The row's predictions a window: windows of 129 bytes.
pub const W: usize = 128;

/// One row of `u1_blocks.tsv`.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Row {
    pub script: String,
    pub offset: usize,
    pub bytes: usize,
    pub chars: usize,
}

/// The rows of `file` (`train` or `held`) of the table `tsv`, each checked against `text`, that file's bytes.
pub fn blocks(tsv: &str, file: &str, text: &[u8]) -> Result<Vec<Row>, String> {
    let mut rows = Vec::new();
    for (k, l) in tsv.lines().enumerate() {
        if k == 0 {
            if !l.starts_with("file\tscript\toffset\tbytes\tchars") {
                return Err(format!("the header is not the blocks table's: {l:?}"));
            }
            continue;
        }
        let f: Vec<&str> = l.split('\t').collect();
        if f.len() < 5 {
            return Err(format!("row {k}: {} fields", f.len()));
        }
        if f[0] != file {
            continue;
        }
        let num = |s: &str| s.parse::<usize>().map_err(|e| format!("row {k}: {s:?}: {e}"));
        rows.push(Row { script: f[1].to_string(), offset: num(f[2])?, bytes: num(f[3])?, chars: num(f[4])? });
    }
    let mut at = 0usize;
    for r in &rows {
        if r.offset != at {
            return Err(format!("{}: the block starts at {}, the one before ends at {at}", r.script, r.offset));
        }
        let end = r.offset + r.bytes;
        if end > text.len() {
            return Err(format!("{}: the block ends at {end}, past the file's {} bytes", r.script, text.len()));
        }
        let s = std::str::from_utf8(&text[r.offset..end])
            .map_err(|e| format!("{}: the block does not start and end on a character: {e}", r.script))?;
        let n = s.chars().count();
        if n != r.chars {
            return Err(format!("{}: the block holds {n} characters, the row says {}", r.script, r.chars));
        }
        at = end;
    }
    if at != text.len() {
        return Err(format!("the blocks end at {at}, the file at {}", text.len()));
    }
    Ok(rows)
}

/// The counts of `train` at lengths 0 to `c`, contiguous; refused when `train`'s digest is `held`'s.
pub fn count_train(train: &[u8], held: &[u8], c: usize) -> Result<NTable, String> {
    if sha256::hex(train) == sha256::hex(held) {
        return Err("the text to count is the held text (its digest): refused".into());
    }
    Ok(ntable::count(&[train], 0, c))
}

/// The row's windows over a block: `u1::layout` with each character's UTF-8 bytes, 128 predictions, the block alone.
pub fn windows(block: &str) -> Vec<Window> {
    u1::layout(&u1::utf8_lens(block), W, block.len())
}

/// A reader of a byte's distribution after a history.
pub trait Reader {
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]);
}

impl Reader for Kq {
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        Kq::dist(self, hist, out)
    }
}

impl Reader for KqFiles {
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        KqFiles::dist(self, hist, out)
    }
}

/// One window's read: its start (bytes from the block's start), its counted characters and their summed bits.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sum {
    pub start: usize,
    pub chars: usize,
    pub bits: f64,
}

/// Each window's counted characters and summed bits (the module's rule); `stream` runs the history across windows.
pub fn window_sums<R: Reader>(r: &R, block: &[u8], wins: &[Window], stream: bool) -> Vec<Sum> {
    let mut d = [0f64; 256];
    wins.iter()
        .map(|w| {
            let mut bits = 0f64;
            for (_, range) in &w.chars {
                for j in range.clone() {
                    let p = w.start + j; // the last byte seen
                    let from = if stream { 0 } else { w.start };
                    r.dist(&block[from..=p], &mut d);
                    bits += -d[block[p + 1] as usize].log2();
                }
            }
            Sum { start: w.start, chars: w.chars.len(), bits }
        })
        .collect()
}

/// `(sum c_i, n, B, se)` of the windows' sums.
pub fn stats(sums: &[Sum]) -> (usize, usize, f64, f64) {
    let n = sums.len();
    let c: usize = sums.iter().map(|s| s.chars).sum();
    let b: f64 = sums.iter().map(|s| s.bits).sum();
    let cf = c as f64;
    let big_b = b / cf;
    let ss: f64 = sums.iter().map(|s| (s.bits - big_b * s.chars as f64).powi(2)).sum();
    let se = (n as f64 / (n as f64 - 1.0) * ss).sqrt() / cf;
    (c, n, big_b, se)
}

/// The row's line for `table` and `script` (`all` for the seven together).
pub fn line(table: &str, script: &str, sums: &[Sum]) -> String {
    let (c, n, b, se) = stats(sums);
    format!("KL {table} {script}: chars {c} windows {n} bits {b:.6} se {se:.6}")
}

/// The per-window file: one line a window, its start, its counted characters and its bits (f64 round trip).
pub fn win_text(sums: &[Sum]) -> String {
    let mut s = String::new();
    for x in sums {
        s.push_str(&format!("{}\t{}\t{:?}\n", x.start, x.chars, x.bits));
    }
    s
}

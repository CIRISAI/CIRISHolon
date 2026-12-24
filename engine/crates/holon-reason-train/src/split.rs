//! R22, the split of a score by the class of the predicted byte `y = win[t + 1]`, read against the byte before it,
//! `x = win[t]`:
//!
//! - **inside**: `y` an ASCII letter after an ASCII letter;
//! - **start**: `y` an ASCII letter after a space (0x20);
//! - **other**: everything else.
//!
//! The classes partition the `N x 128` predictions, so their counts sum to `N x 128` and the count-weighted mean of
//! their bits is the overall mean.

use crate::beat::V;
use crate::logp::target;
use crate::train::T;

pub const INSIDE: usize = 0;
pub const START: usize = 1;
pub const OTHER: usize = 2;
pub const NAMES: [&str; 3] = ["inside", "start", "other"];

/// The class of predicting `y` after `x`.
pub fn class(x: u8, y: u8) -> usize {
    if !y.is_ascii_alphabetic() {
        OTHER
    } else if x.is_ascii_alphabetic() {
        INSIDE
    } else if x == b' ' {
        START
    } else {
        OTHER
    }
}

/// The class of row `t` of a 129-byte window.
pub fn row_class(win: &[u8], t: usize) -> usize {
    class(win[t], target(win, t) as u8)
}

#[derive(Clone, Debug, Default)]
pub struct Split {
    /// predictions a class
    pub count: [u64; 3],
    /// the sum of the predictions' bits a class
    pub bits: [f64; 3],
    pub n: u64,
    pub total_bits: f64,
}

impl Split {
    pub fn mean(&self, c: usize) -> f64 {
        self.bits[c] / self.count[c] as f64
    }
    pub fn overall(&self) -> f64 {
        self.total_bits / self.n as f64
    }
}

/// The split of `n` windows: `win` is `n x 129` bytes, `lp` `n x 128 x 256` natural logs.
pub fn split(win: &[u8], lp: &[f32], n: usize) -> Result<Split, String> {
    if win.len() != n * (T + 1) || lp.len() != n * T * V {
        return Err(format!(
            "{} window bytes and {} logp numbers do not make {n} windows of 129 bytes and 128 x 256 numbers",
            win.len(),
            lp.len()
        ));
    }
    let mut s = Split::default();
    let ln2 = std::f64::consts::LN_2;
    for j in 0..n {
        let w = &win[j * (T + 1)..(j + 1) * (T + 1)];
        let l = &lp[j * T * V..(j + 1) * T * V];
        for t in 0..T {
            let c = row_class(w, t);
            let b = -(l[t * V + target(w, t)] as f64) / ln2;
            s.count[c] += 1;
            s.bits[c] += b;
            s.n += 1;
            s.total_bits += b;
        }
    }
    Ok(s)
}

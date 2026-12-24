//! R22, the log-probability writer: for each window, the natural log of the probability of every byte at each of the
//! 128 positions, computed in f64 from the net's probabilities ([`Net::probs`]) and stored as f32.
//!
//! Files: `win.u8`, `N x 129` bytes (the window and the byte after); `logp.f32`, `N x 128 x 256` f32 little-endian,
//! row `t` of window `j` the log-probabilities of the byte after `win[..= t]`, so its target is `win[t + 1]`.
//!
//! Two means are returned. `bits_logp`: the mean over windows of the window's mean of minus the stored logp at the
//! target, over ln 2. `bits_forward`: the mean over windows of [`Net::forward`]'s nats, over ln 2, summed in the order
//! [`crate::train::score`] sums them, so on the `score400` rule it is that function's number bit for bit.

use crate::armio::{put_f32, W};
use crate::beat::{Net, V};
use crate::data::Text;
use crate::train::T;
use std::io::Write;
use std::path::Path;

/// The byte row `t` of a window predicts.
pub fn target(win: &[u8], t: usize) -> usize {
    win[t + 1] as usize
}

/// After [`Net::forward`]: the 128 x 256 log-probabilities, `ln` taken in f64 and stored as f32.
pub fn rows(net: &Net, out: &mut [f32]) {
    let p = net.probs();
    for (o, &q) in out.iter_mut().zip(p.iter()) {
        *o = (q as f64).ln() as f32;
    }
}

/// The mean over a window's 128 rows of minus the stored logp at the target, in nats.
pub fn window_nats(win: &[u8], lp: &[f32]) -> f64 {
    let mut s = 0.0f64;
    for t in 0..T {
        s -= lp[t * V + target(win, t)] as f64;
    }
    s / T as f64
}

pub struct Run {
    pub n: usize,
    pub bits_logp: f64,
    pub bits_forward: f64,
}

/// Writes `win.u8` and `logp.f32` into `dir` for the windows at `starts`.
pub fn write(net: &mut Net, text: &Text, starts: &[usize], dir: &Path) -> std::io::Result<Run> {
    std::fs::create_dir_all(dir)?;
    let mut fw = std::io::BufWriter::new(std::fs::File::create(dir.join("win.u8"))?);
    let mut fl = std::io::BufWriter::new(std::fs::File::create(dir.join("logp.f32"))?);
    let mut lp = vec![0f32; T * V];
    let (mut nl, mut nf) = (0.0f64, 0.0f64);
    for &s in starts {
        let win = text.window(s, W);
        nf += net.forward(win);
        rows(net, &mut lp);
        nl += window_nats(win, &lp);
        fw.write_all(win)?;
        put_f32(&mut fl, &lp)?;
    }
    fw.flush()?;
    fl.flush()?;
    let n = starts.len();
    let ln2 = std::f64::consts::LN_2;
    Ok(Run { n, bits_logp: nl / n as f64 / ln2, bits_forward: nf / n as f64 / ln2 })
}

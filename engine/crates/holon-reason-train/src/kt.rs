//! R36, KT: the kernel's process on a counted table (`engine/kernel/briefs/REASON.md` part 6.3, row KT).
//!
//! **The sum.** For a window of 129 bytes, KD's protocol (`kproc`'s head): the chart is reset to `c0`, byte 0 is
//! stepped, then for `t = 1 .. 128` the logits `lg = w0 + W c` are formed, then `z[x] = off[t][x] + lg[x]` with
//! `off[t][x] = ln p_C(x | win[.. t])`, the counted table's probability of byte `x` after the window's bytes before
//! `t`, at most `C` of them, the context cut at the window's first byte as in KN (`ntable::window_bits`); the
//! cross-entropy of byte `t` is taken under the soft-max of `z`, then byte `t` is stepped (the step of byte 128 is not
//! taken). So `ln q(x) = ln p_C(x | s) + (W c)_x + w0_x - ln Z`, `Z` the sum over the 256 bytes. The loss is the mean
//! of the 128 cross-entropies in nats.
//!
//! **The reverse pass** is `Tables::loss_grad`'s with `softmax(z) - onehot` at the logits in place of
//! `softmax(lg) - onehot`: `z - lg` is the table's, a constant of the descent, so `dz/dlg` is the identity and every
//! later line of the reverse pass is unchanged. Only the process's tables move; the table is fixed.
//!
//! **The descent** is `kproc::train_span`'s, line for line (ORIGIN-1's recipe in f64, AdamW, the clip, the decay on
//! `E`, `A`, `W`), with the window's offsets given beside the window. With every offset zero the trainer here gives
//! `kproc::train_span`'s tables bit for bit (tests/kt.rs, test (c)): `0.0 + lg` is `lg` for every finite `lg`.
//!
//! **The windows** are drawn by the trainer's own sampler (`train::draw_full`) on the training text from byte
//! [`ntable::FIRST`] = 3,072,000 on ([`rest`]), so no training window holds a byte the table counted.
//!
//! **A table probability of zero** is refused, not clamped: the reading of `ntable` gives every byte at least
//! `p_{-1} = 1/256` times the product of the escape weights, which is over zero.

use crate::data::Text;
use crate::kproc::{cross_entropy, softmax_grad, turn_back, Adam, Line, Tables, TURN_AT, WIN};
use crate::ntable::{self, Mode, NTable, Predict, FIRST};
use crate::rng::SplitMix64;
use crate::train::{self, draw_full, score_starts, Recipe, T};

/// The training text from byte [`FIRST`] on: the range KT's training windows are drawn from.
pub fn rest(valid: &Text) -> Text {
    Text { bytes: valid.bytes[FIRST..].to_vec(), source: valid.source, offset: valid.offset + FIRST as u64 }
}

/// KT's counted table: TinyStories-valid's first [`FIRST`] bytes at lengths 0 to `c` (`Mode::First`), KN's reading.
pub fn counted(valid: &Text, c: usize) -> NTable {
    ntable::count_mode(valid, Mode::First(FIRST), c)
}

/// ORIGIN-1's 400 scoring starts on the scoring text (`train::score_starts`).
pub fn scoring_starts(score: &Text) -> Vec<usize> {
    score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect()
}

/// The wiring of `kt train` in one place, so that tests/kt.rs (test (g)) reads what the example runs: the table
/// [`counted`] at `c`, the windows drawn on [`rest`], each window's offsets the table's `ln p` at context `c`, or every
/// offset zero for the ablation (`--zero`).
pub struct Wiring {
    pub table: NTable,
    pub rest: Text,
    pub c: usize,
    pub zero: bool,
}

impl Wiring {
    pub fn new(valid: &Text, c: usize, zero: bool) -> Wiring {
        Wiring { table: counted(valid, c), rest: rest(valid), c, zero }
    }
    /// One training window: its first byte's place in the file, its bytes ([`draw`]'s) and its offsets.
    pub fn item(&self, rng: &mut SplitMix64) -> (u64, Vec<u8>, Vec<f64>) {
        let (at, w) = draw(&self.rest, rng);
        let off = if self.zero { vec![0.0; T * 256] } else { offsets(&self.table, &w, self.c) };
        (at, w, off)
    }
}

/// The ablation of trained tables `kt score --zero-w` reads: every number of `W` set to zero after the descent, `w0`,
/// the chart's tables and the start left as trained. The read-out is then `w0` alone at every place. It is an
/// ablation of the tables the joint descent left, not a descent with `W` held at zero.
pub fn zero_w(tb: &mut Tables) {
    let o = tb.shape.offsets();
    for v in &mut tb.x[o[4]..o[5]] {
        *v = 0.0;
    }
}

/// One training window from `text` by the trainer's sampler, with its first byte's place in the file
/// (`text.offset` plus its place in `text`). The window is `draw_full`'s, unchanged.
pub fn draw(text: &Text, rng: &mut SplitMix64) -> (u64, Vec<u8>) {
    let before = rng.0;
    let w = draw_full(text, rng);
    // the start draw_full drew, read again from the same stream state
    let mut again = SplitMix64(before);
    let a = again.below((text.bytes.len() - 4 * (T + 1)) as u64);
    debug_assert_eq!(&text.bytes[a as usize..a as usize + WIN], &w[..]);
    (text.offset + a, w)
}

/// The table's offsets on a window: `off[(t - 1) * 256 + x] = ln p_c(x | win[.. t])`, `t = 1 .. 128`, the context
/// cut at the window's first byte. Panics on a probability that is not over zero.
pub fn offsets<P: Predict>(table: &P, win: &[u8], c: usize) -> Vec<f64> {
    assert_eq!(win.len(), WIN);
    let mut off = vec![0.0; T * 256];
    let mut d = [0.0f64; 256];
    for t in 1..WIN {
        table.dist(&win[..t], c, &mut d);
        let row = &mut off[(t - 1) * 256..t * 256];
        for x in 0..256 {
            assert!(d[x] > 0.0, "the table gives byte {x} probability {} at place {t}: refused", d[x]);
            row[x] = d[x].ln();
        }
    }
    off
}

/// The window's mean nats under the sum, `off` as [`offsets`] lays it out.
pub fn nats(tb: &Tables, win: &[u8], off: &[f64]) -> f64 {
    assert_eq!(win.len(), WIN);
    assert_eq!(off.len(), T * 256);
    let k = tb.shape.k;
    let o = tb.shape.offsets();
    let mut c = tb.x[o[0]..o[0] + k].to_vec();
    let mut x = vec![0.0; k];
    let mut lg = vec![0.0; 256];
    let mut z = vec![0.0; 256];
    let mut s = 0usize;
    tb.step(&mut c, &mut x, &mut s, win[0]);
    let mut tot = 0.0;
    for t in 1..WIN {
        tb.logits(&c, &mut lg);
        let row = &off[(t - 1) * 256..t * 256];
        for v in 0..256 {
            z[v] = row[v] + lg[v];
        }
        tot += cross_entropy(&z, win[t]);
        if t < WIN - 1 {
            tb.step(&mut c, &mut x, &mut s, win[t]);
        }
    }
    tot / (WIN - 1) as f64
}

/// Adds d(the window's mean nats under the sum)/d(each number of the process) into `grad`; returns the mean nats.
/// `Tables::loss_grad` line for line, the soft-max taken of `z = off + lg`.
pub fn loss_grad(tb: &Tables, win: &[u8], off: &[f64], grad: &mut [f64]) -> f64 {
    assert_eq!(win.len(), WIN);
    assert_eq!(off.len(), T * 256);
    let sh = tb.shape;
    let (k, n, o) = (sh.k, sh.n, sh.offsets());
    let pos = WIN - 1;
    let nsub = pos * n;
    let mut tape = vec![0.0; (nsub + 1) * k];
    tape[..k].copy_from_slice(&tb.x[o[0]..o[0] + k]);
    let mut x = vec![0.0; k];
    let mut c = tape[..k].to_vec();
    let mut s = 0usize;
    for t in 0..pos {
        for q in 0..n {
            tb.substep(&mut c, &mut x, s, if q == 0 { Some(win[t]) } else { None });
            s = (s + 1) % sh.period();
            let r = t * n + q + 1;
            tape[r * k..(r + 1) * k].copy_from_slice(&c);
        }
    }
    let mut lg = vec![0.0; 256];
    let mut z = vec![0.0; 256];
    let mut dl = vec![0.0; 256];
    let mut gc = vec![0.0; k];
    let mut gx = vec![0.0; k];
    let mut gn = vec![0.0; k];
    let mut ce = vec![0.0; pos + 1];
    let inv = 1.0 / pos as f64;
    for t in (1..=pos).rev() {
        let ct = &tape[t * n * k..(t * n + 1) * k];
        tb.logits(ct, &mut lg);
        let row = &off[(t - 1) * 256..t * 256];
        for v in 0..256 {
            z[v] = row[v] + lg[v];
        }
        ce[t] = cross_entropy(&z, win[t]);
        softmax_grad(&z, win[t], inv, &mut dl);
        for v in 0..256 {
            let d = dl[v];
            grad[o[5] + v] += d;
            let wr = o[4] + v * k;
            for m in 0..k {
                grad[wr + m] += d * ct[m];
                gc[m] += d * tb.x[wr + m];
            }
        }
        for q in (0..n).rev() {
            let r = (t - 1) * n + q;
            let j = sh.residue(r % sh.period());
            if sh.mode == 0 && j == TURN_AT {
                turn_back(sh.g, &gc, &mut gx);
            } else {
                gx.copy_from_slice(&gc);
            }
            let cp = &tape[r * k..(r + 1) * k];
            for i in 0..k {
                grad[o[1] + j * k + i] += gx[i];
            }
            if q == 0 {
                let er = o[2] + win[t - 1] as usize * k;
                for i in 0..k {
                    grad[er + i] += gx[i];
                }
            }
            gn.iter_mut().for_each(|v| *v = 0.0);
            let ab = o[3] + j * k * k;
            for i in 0..k {
                let gi = gx[i];
                let row = ab + i * k;
                for m in 0..k {
                    grad[row + m] += gi * cp[m];
                    gn[m] += tb.x[row + m] * gi;
                }
            }
            gc.copy_from_slice(&gn);
        }
    }
    for i in 0..k {
        grad[o[0] + i] += gc[i];
    }
    let mut tot = 0.0;
    for t in 1..=pos {
        tot += ce[t];
    }
    tot * inv
}

/// The descent's steps `step0 .. steps_to` of a run of `r.steps`: `kproc::train_span` line for line, the loss and
/// gradient of each window [`loss_grad`]'s under the offsets `draw` gives beside it.
pub fn train_span(
    tb: &mut Tables,
    adam: &mut Adam,
    r: &Recipe,
    step0: usize,
    steps_to: usize,
    mut draw: impl FnMut() -> (Vec<u8>, Vec<f64>),
    mut log: impl FnMut(Line),
) {
    let len = tb.x.len();
    let decay = tb.decay_mask();
    let mut grad = vec![0.0; len];
    let t0 = std::time::Instant::now();
    for step in step0..steps_to.min(r.steps) {
        grad.iter_mut().for_each(|z| *z = 0.0);
        let mut tot = 0.0;
        for _ in 0..r.batch {
            let (win, off) = draw();
            tot += loss_grad(tb, &win, &off, &mut grad);
        }
        let inv = 1.0 / r.batch as f64;
        grad.iter_mut().for_each(|z| *z *= inv);
        let norm = grad.iter().map(|z| z * z).sum::<f64>().sqrt();
        if norm > r.clip {
            let c = r.clip / norm;
            grad.iter_mut().for_each(|z| *z *= c);
        }
        let lr = train::rate(r, step);
        let c1 = 1.0 - r.beta1.powf(step as f64 + 1.0);
        let c2 = 1.0 - r.beta2.powf(step as f64 + 1.0);
        for q in 0..len {
            let g = grad[q];
            adam.m[q] = r.beta1 * adam.m[q] + (1.0 - r.beta1) * g;
            adam.v[q] = r.beta2 * adam.v[q] + (1.0 - r.beta2) * g * g;
            let mh = adam.m[q] / c1;
            let vh = adam.v[q] / c2;
            let mut upd = mh / (vh.sqrt() + 1e-8);
            if decay[q] {
                upd += r.wd * tb.x[q];
            }
            tb.x[q] -= lr * upd;
        }
        if step % 25 == 0 || step == r.steps - 1 {
            log((step, tot * inv / std::f64::consts::LN_2, norm, t0.elapsed().as_secs_f64()));
        }
    }
}

/// Each scoring window's mean bits under the sum: the window at `start` of `text`, its offsets from `table` at `c`.
pub fn window_bits<P: Predict>(tb: &Tables, table: &P, c: usize, text: &[u8], starts: &[usize]) -> Vec<f64> {
    starts
        .iter()
        .map(|&s| {
            let w = &text[s..s + WIN];
            nats(tb, w, &offsets(table, w, c)) / std::f64::consts::LN_2
        })
        .collect()
}

/// The table alone on the same windows, by KN's own reader (`ntable::window_bits`, one byte's probability by
/// `Predict::prob`).
pub fn table_bits<P: Predict>(table: &P, c: usize, text: &[u8], starts: &[usize]) -> Vec<f64> {
    starts.iter().map(|&s| ntable::mean(&ntable::window_bits(table, text, s, c))).collect()
}

/// The bar of row KT at one cell: the table's bits less the sum's, window by window; mean, standard error, ratio and
/// verdict (`ntable::verdict`: met when the mean is over zero by more than three standard errors).
pub fn kt_bar(table: &[f64], sum: &[f64]) -> (f64, f64, f64, &'static str) {
    let (m, se, r) = ntable::paired(table, sum);
    (m, se, r, ntable::verdict(m, r))
}

/// The size of the read-out against the table at each place of the windows: the mean over places of the spread
/// (largest less least over the 256 bytes) of `lg = w0 + W c` and of `ln p`, and the mean of `|lg[y] - mean lg|` at
/// the byte that came, all in nats. Returns (spread of lg, spread of ln p, |lg at y less the mean lg|,
/// mean over places of the standard deviation of lg over the 256 bytes).
pub fn readout_size<P: Predict>(tb: &Tables, table: &P, c: usize, text: &[u8], starts: &[usize]) -> (f64, f64, f64, f64) {
    let k = tb.shape.k;
    let o = tb.shape.offsets();
    let (mut sl, mut sp, mut ay, mut sd, mut n) = (0.0, 0.0, 0.0, 0.0, 0.0);
    let mut lg = vec![0.0; 256];
    for &st in starts {
        let w = &text[st..st + WIN];
        let off = offsets(table, w, c);
        let mut ch = tb.x[o[0]..o[0] + k].to_vec();
        let mut x = vec![0.0; k];
        let mut s = 0usize;
        tb.step(&mut ch, &mut x, &mut s, w[0]);
        for t in 1..WIN {
            tb.logits(&ch, &mut lg);
            let row = &off[(t - 1) * 256..t * 256];
            let (lmx, lmn) = lg.iter().fold((f64::MIN, f64::MAX), |a, &v| (a.0.max(v), a.1.min(v)));
            let (pmx, pmn) = row.iter().fold((f64::MIN, f64::MAX), |a, &v| (a.0.max(v), a.1.min(v)));
            let mean = lg.iter().sum::<f64>() / 256.0;
            let var = lg.iter().map(|v| (v - mean) * (v - mean)).sum::<f64>() / 256.0;
            sl += lmx - lmn;
            sp += pmx - pmn;
            ay += (lg[w[t] as usize] - mean).abs();
            sd += var.sqrt();
            n += 1.0;
            if t < WIN - 1 {
                tb.step(&mut ch, &mut x, &mut s, w[t]);
            }
        }
    }
    (sl / n, sp / n, ay / n, sd / n)
}

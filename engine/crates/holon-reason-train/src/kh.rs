//! KH: the byte's map on a counted table (`engine/kernel/briefs/REASON.md` part 6.3, row "KH the byte's map on a
//! counted table", written at `6ab01d322`).
//!
//! **The sum.** KG's process ([`crate::kg`]) with its read-out added to the natural logarithm of a fixed counted
//! table's probability and the sum normalised: `log q(x) = off[t][x] + (w0 + W c)_x - log Z`. For a window of 129
//! bytes, KG's protocol: the chart is reset to `c0`, byte 0 is stepped, then for `t = 1 .. 128` the logits
//! `lg[v] = w0[v] + sum over m ascending of W[v][m] c[m]` ([`Kg::logits`]), then `z[v] = off[t][v] + lg[v]` for `v`
//! ascending, the cross-entropy of byte `t` under the soft-max of `z` ([`kproc::cross_entropy`]), then byte `t` is
//! stepped (the step of byte 128 is not taken). The loss is the sum of the 128 cross-entropies in `t` ascending times
//! `1 / 128`, in nats. Only the process's tables move: the offset is a constant of the descent.
//!
//! **The offset.** `off[t][x] = ln p_T(x | h_t)` with `h_t` the window's bytes before place `t`, at most `C` of them,
//! the context cut at the window's first byte: `h_t = window[t - min(t, C) .. t]`. A reader `dist(h, out)` fills the
//! 256 values of `p_T(. | h)`; [`fill_offsets`] takes the logarithm (`f64::ln`) of each, and refuses a zero, a
//! negative or a non-finite logarithm with the window's start and the place named. Layout: `off[(t - 1) * 256 + x]`,
//! `t = 1 .. 128`, `x = 0 .. 255` (window, place, byte order in a file of many windows).
//!
//! **The reverse pass** ([`loss_grad_off`]) is KG's (`Kg::loss_grad`), written again here operation for operation in
//! KG's order, with `softmax(z) - onehot` ([`kproc::softmax_grad`] on `z`) at the logits. With every offset zero,
//! `z[v] = 0.0 + lg[v]` equals `lg[v]` bit for bit, and the loss and gradient are `Kg::loss_grad`'s bit for bit
//! (`tests/kh.rs`).
//!
//! **The descent** ([`train_off`]) is `kg::train`'s: 16 windows a step, the mean gradient, the whole norm clipped to
//! 1.0, `train::rate`, AdamW with bias correction and `1e-8` beside the root, the decay mask `Kg::decay_mask`, a log
//! line every 25 steps and at the last; a step whose batch loss is not finite stops the run (`kg::NotFinite`). The
//! draw gives a window and fills its offsets.
//!
//! **The sampler on a range** ([`range_start`], [`Range::draw`]): the trainer's start rule (`train::draw_full`:
//! `start = below(len - 4 * 129)` from one draw of the stream) applied to the sub-slice `text[lo .. hi]` as if it
//! were the whole text: `start = lo + below((hi - lo) - 516)`. The bytes that can be drawn are
//! `[lo, hi - 516 - 1 + 128] = [lo, hi - 389]`: no window holds a byte under `lo` or at or over `hi - 388`. The
//! held-out windows of a range ([`Range::heldout`]) are `kg::heldout_starts(hi - lo, seed, steps)` plus `lo`: KG's
//! sweep rule on the sub-slice, so none shares a byte with the `16 * steps` windows the run of `steps` steps draws.
//!
//! **The bits.** [`window_bits_off`]: each window's sum, its 128 cross-entropies summed in `t` ascending, over 128,
//! over ln 2. [`table_bits`]: the table alone from the SAME offsets: `- off[t][x_t] / ln 2` summed in `t` ascending,
//! over 128. [`by_place`]: the mean bits at each place over the windows, for both, and KP's `G = m(9..32) -
//! m(65..128)`, `m(a..b)` the mean of the place means `a` to `b`.
//!
//! **The bar** ([`bar`]): `d_i = table_i - sum_i` window by window; the mean, the standard error (the sample standard
//! deviation, `n - 1`, over `sqrt n`), their ratio, and met when the mean is positive and the ratio over 3.

use crate::kg::{Form, KShape, Kg, NotFinite};
use crate::kproc::{self, cross_entropy, softmax_grad, WIN};
use crate::rng::SplitMix64;
use crate::train::{self, Recipe};

/// The predictions of a window.
pub const POS: usize = WIN - 1;
/// The numbers of one window's offsets.
pub const OFF_LEN: usize = POS * 256;
/// The trainer's start rule leaves `4 * 129` bytes after the last start.
pub const TAIL: usize = 4 * WIN;
/// KT's tables are counted on the first 3,072,000 bytes of TinyStories-valid; the process trains on the rest.
pub const KT_RANGE: (usize, usize) = (3_072_000, crate::data::VALID_LEN);
/// TinyStories-train's bytes 0 to 79,999,999: the frontier's training range.
pub const TRAIN80: (usize, usize) = (0, 80_000_000);

/// Fills one window's offsets: `off[(t - 1) * 256 + x] = ln p(x | text[start + t - min(t, c) .. start + t])`.
/// Refused when a logarithm is not finite (a zero, a negative or a non-finite probability).
pub fn fill_offsets(
    text: &[u8],
    start: usize,
    c: usize,
    dist: &mut dyn FnMut(&[u8], &mut [f64; 256]),
    off: &mut [f64],
) -> Result<(), String> {
    assert_eq!(off.len(), OFF_LEN);
    let mut d = [0f64; 256];
    for t in 1..=POS {
        let h = &text[start + t - t.min(c)..start + t];
        dist(h, &mut d);
        let row = &mut off[(t - 1) * 256..t * 256];
        for x in 0..256 {
            let l = d[x].ln();
            if !l.is_finite() {
                return Err(format!("window at {start}, place {t}, byte {x}: p = {:e}, ln p = {l}", d[x]));
            }
            row[x] = l;
        }
    }
    Ok(())
}

/// `z = off_t + lg`, `v` ascending.
#[inline]
fn add_off(off_t: &[f64], lg: &[f64], z: &mut [f64]) {
    for v in 0..256 {
        z[v] = off_t[v] + lg[v];
    }
}

/// The window's mean nats of the sum.
pub fn nats_off(t: &Kg, win: &[u8], off: &[f64]) -> f64 {
    assert_eq!(win.len(), WIN);
    assert_eq!(off.len(), OFF_LEN);
    let (k, r, o) = (t.shape.k, t.shape.r(), t.shape.offsets());
    let mut c = t.x[o[0]..o[0] + k].to_vec();
    let (mut x, mut h0, mut h) = (vec![0.0; k], vec![0.0; r], vec![0.0; r]);
    let mut lg = vec![0.0; 256];
    let mut z = vec![0.0; 256];
    t.step(&mut c, &mut x, &mut h0, &mut h, win[0]);
    let mut tot = 0.0;
    for p in 1..WIN {
        t.logits(&c, &mut lg);
        add_off(&off[(p - 1) * 256..p * 256], &lg, &mut z);
        tot += cross_entropy(&z, win[p]);
        if p < WIN - 1 {
            t.step(&mut c, &mut x, &mut h0, &mut h, win[p]);
        }
    }
    tot / POS as f64
}

/// The cross-entropy of the sum at each of the window's 128 places, in nats.
pub fn place_nats_off(t: &Kg, win: &[u8], off: &[f64]) -> Vec<f64> {
    let (k, r, o) = (t.shape.k, t.shape.r(), t.shape.offsets());
    let mut c = t.x[o[0]..o[0] + k].to_vec();
    let (mut x, mut h0, mut h) = (vec![0.0; k], vec![0.0; r], vec![0.0; r]);
    let (mut lg, mut z) = (vec![0.0; 256], vec![0.0; 256]);
    t.step(&mut c, &mut x, &mut h0, &mut h, win[0]);
    let mut out = Vec::with_capacity(POS);
    for p in 1..WIN {
        t.logits(&c, &mut lg);
        add_off(&off[(p - 1) * 256..p * 256], &lg, &mut z);
        out.push(cross_entropy(&z, win[p]));
        if p < WIN - 1 {
            t.step(&mut c, &mut x, &mut h0, &mut h, win[p]);
        }
    }
    out
}

/// The read-out `w0 + W c` at each of the window's 128 places (128 x 256), for the size of what the process adds.
pub fn readouts(t: &Kg, win: &[u8]) -> Vec<f64> {
    let (k, r, o) = (t.shape.k, t.shape.r(), t.shape.offsets());
    let mut c = t.x[o[0]..o[0] + k].to_vec();
    let (mut x, mut h0, mut h) = (vec![0.0; k], vec![0.0; r], vec![0.0; r]);
    let mut lg = vec![0.0; 256];
    t.step(&mut c, &mut x, &mut h0, &mut h, win[0]);
    let mut out = Vec::with_capacity(OFF_LEN);
    for p in 1..WIN {
        t.logits(&c, &mut lg);
        out.extend_from_slice(&lg);
        if p < WIN - 1 {
            t.step(&mut c, &mut x, &mut h0, &mut h, win[p]);
        }
    }
    out
}

/// Adds d(the window's mean nats of the sum)/d(each number) into `grad`; returns the mean nats. KG's reverse pass
/// (`Kg::loss_grad`) in KG's order, with the soft-max taken on `z = off_t + lg`.
pub fn loss_grad_off(t: &Kg, win: &[u8], off: &[f64], grad: &mut [f64]) -> f64 {
    assert_eq!(win.len(), WIN);
    assert_eq!(off.len(), OFF_LEN);
    let sh = t.shape;
    let (k, r, o) = (sh.k, sh.r(), sh.offsets());
    let use_h = matches!(sh.form, Form::Factored(_)) && !t.frozen;
    let pos = POS;
    let mut tape = vec![0.0; (pos + 1) * k];
    let mut htape0 = vec![0.0; pos * r];
    let mut htape = vec![0.0; pos * r];
    tape[..k].copy_from_slice(&t.x[o[0]..o[0] + k]);
    let mut x = vec![0.0; k];
    let (mut h0, mut h) = (vec![0.0; r], vec![0.0; r]);
    let mut c = tape[..k].to_vec();
    for p in 0..pos {
        t.step(&mut c, &mut x, &mut h0, &mut h, win[p]);
        tape[(p + 1) * k..(p + 2) * k].copy_from_slice(&c);
        if use_h {
            htape0[p * r..(p + 1) * r].copy_from_slice(&h0);
            htape[p * r..(p + 1) * r].copy_from_slice(&h);
        }
    }
    let mut lg = vec![0.0; 256];
    let mut z = vec![0.0; 256];
    let mut dl = vec![0.0; 256];
    let mut gc = vec![0.0; k];
    let mut gx = vec![0.0; k];
    let mut gn = vec![0.0; k];
    let mut dh = vec![0.0; r];
    let mut dh0 = vec![0.0; r];
    let mut ce = vec![0.0; pos + 1];
    let inv = 1.0 / pos as f64;
    for p in (1..=pos).rev() {
        let ct = &tape[p * k..(p + 1) * k];
        t.logits(ct, &mut lg);
        add_off(&off[(p - 1) * 256..p * 256], &lg, &mut z);
        ce[p] = cross_entropy(&z, win[p]);
        softmax_grad(&z, win[p], inv, &mut dl);
        for v in 0..256usize {
            let d = dl[v];
            grad[o[5] + v] += d;
            let wr = o[4] + v * k;
            for m in 0..k {
                grad[wr + m] += d * ct[m];
                gc[m] += d * t.x[wr + m];
            }
        }
        // undo byte p - 1
        let v = win[p - 1] as usize;
        gx.copy_from_slice(&gc);
        let cp = &tape[(p - 1) * k..p * k];
        for i in 0..k {
            grad[o[1] + i] += gx[i];
        }
        let er = o[2] + v * k;
        for i in 0..k {
            grad[er + i] += gx[i];
        }
        gn.iter_mut().for_each(|q| *q = 0.0);
        let ab = match sh.form {
            Form::Factored(_) => o[3],
            Form::Whole => o[3] + v * k * k,
        };
        for i in 0..k {
            let gi = gx[i];
            let row = ab + i * k;
            for m in 0..k {
                grad[row + m] += gi * cp[m];
                gn[m] += t.x[row + m] * gi;
            }
        }
        if use_h {
            let (hb0, hb) = (&htape0[(p - 1) * r..p * r], &htape[(p - 1) * r..p * r]);
            dh.iter_mut().for_each(|q| *q = 0.0);
            for i in 0..k {
                let gi = gx[i];
                let ur = o[6] + i * r;
                for j in 0..r {
                    grad[ur + j] += gi * hb[j];
                    dh[j] += t.x[ur + j] * gi;
                }
            }
            let gr = o[8] + v * r;
            for j in 0..r {
                grad[gr + j] += dh[j] * hb0[j];
                dh0[j] = t.x[gr + j] * dh[j];
            }
            for j in 0..r {
                let vr = o[7] + j * k;
                for m in 0..k {
                    grad[vr + m] += dh0[j] * cp[m];
                    gn[m] += t.x[vr + m] * dh0[j];
                }
            }
        }
        gc.copy_from_slice(&gn);
    }
    for i in 0..k {
        grad[o[0] + i] += gc[i];
    }
    let mut tot = 0.0;
    for p in 1..=pos {
        tot += ce[p];
    }
    tot * inv
}

/// KG's descent (`kg::train`) on the sum: `draw` gives the next window and fills its offsets.
pub fn train_off(
    t: &mut Kg,
    r: &Recipe,
    mut draw: impl FnMut(&mut [f64]) -> Vec<u8>,
    mut log: impl FnMut(kproc::Line),
) -> Result<(), NotFinite> {
    let len = t.x.len();
    let decay = t.decay_mask();
    let mut m1 = vec![0.0; len];
    let mut m2 = vec![0.0; len];
    let mut grad = vec![0.0; len];
    let mut off = vec![0.0; OFF_LEN];
    let t0 = std::time::Instant::now();
    for step in 0..r.steps {
        grad.iter_mut().for_each(|q| *q = 0.0);
        let mut tot = 0.0;
        for _ in 0..r.batch {
            let win = draw(&mut off);
            tot += loss_grad_off(t, &win, &off, &mut grad);
        }
        if !tot.is_finite() {
            return Err(NotFinite(step));
        }
        let inv = 1.0 / r.batch as f64;
        grad.iter_mut().for_each(|q| *q *= inv);
        let norm = grad.iter().map(|q| q * q).sum::<f64>().sqrt();
        if norm > r.clip {
            let c = r.clip / norm;
            grad.iter_mut().for_each(|q| *q *= c);
        }
        let lr = train::rate(r, step);
        let c1 = 1.0 - r.beta1.powf(step as f64 + 1.0);
        let c2 = 1.0 - r.beta2.powf(step as f64 + 1.0);
        for q in 0..len {
            let g = grad[q];
            m1[q] = r.beta1 * m1[q] + (1.0 - r.beta1) * g;
            m2[q] = r.beta2 * m2[q] + (1.0 - r.beta2) * g * g;
            let mh = m1[q] / c1;
            let vh = m2[q] / c2;
            let mut upd = mh / (vh.sqrt() + 1e-8);
            if decay[q] {
                upd += r.wd * t.x[q];
            }
            t.x[q] -= lr * upd;
        }
        if step % 25 == 0 || step == r.steps - 1 {
            log((step, tot * inv / std::f64::consts::LN_2, norm, t0.elapsed().as_secs_f64()));
        }
    }
    Ok(())
}

/// The trainer's start rule on the sub-slice `[lo, hi)`: `lo + below((hi - lo) - 4 * 129)`.
pub fn range_start(lo: usize, hi: usize, rng: &mut SplitMix64) -> usize {
    assert!(hi > lo + TAIL, "a range of {} bytes: the least is {}", hi - lo, TAIL + 1);
    lo + rng.below((hi - lo - TAIL) as u64) as usize
}

/// A training range of a text.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Range {
    pub lo: usize,
    pub hi: usize,
}

impl Range {
    pub fn new(lo: usize, hi: usize, text_len: usize) -> Range {
        assert!(hi <= text_len, "range end {hi} over the text's {text_len} bytes");
        assert!(hi > lo + TAIL, "a range of {} bytes: the least is {}", hi - lo, TAIL + 1);
        Range { lo, hi }
    }
    /// The next window's start from the run's stream (`seed`, "kd windows").
    pub fn draw(&self, rng: &mut SplitMix64) -> usize {
        range_start(self.lo, self.hi, rng)
    }
    /// The 400 held-out starts of a run of `steps` steps of `seed`: KG's sweep rule on the sub-slice, plus `lo`; and
    /// the count drawn.
    pub fn heldout(&self, seed: u64, steps: usize) -> (Vec<usize>, usize) {
        let (h, drawn) = crate::kg::heldout_starts(self.hi - self.lo, seed, steps);
        (h.into_iter().map(|s| s + self.lo).collect(), drawn)
    }
    /// The training starts of a run of `steps` steps of `seed`, replayed.
    pub fn train_starts(&self, seed: u64, steps: usize) -> Vec<usize> {
        let mut r = SplitMix64(crate::rng::stream_seed(seed, "kd windows"));
        (0..steps * train::RECIPE.batch).map(|_| self.draw(&mut r)).collect()
    }
}

/// Each window's bits of the sum: its mean nats over ln 2.
pub fn window_bits_off(t: &Kg, wins: &[&[u8]], offs: &[f64]) -> Vec<f64> {
    assert_eq!(offs.len(), wins.len() * OFF_LEN);
    wins.iter().enumerate().map(|(i, w)| nats_off(t, w, &offs[i * OFF_LEN..(i + 1) * OFF_LEN]) / std::f64::consts::LN_2).collect()
}

/// Each window's bits of the table alone from the same offsets: `- off[t][x_t] / ln 2` summed in `t` ascending, over
/// 128.
pub fn table_bits(offs: &[f64], wins: &[&[u8]]) -> Vec<f64> {
    assert_eq!(offs.len(), wins.len() * OFF_LEN);
    wins.iter()
        .enumerate()
        .map(|(i, w)| {
            let o = &offs[i * OFF_LEN..(i + 1) * OFF_LEN];
            let mut s = 0.0;
            for p in 1..WIN {
                s += -o[(p - 1) * 256 + w[p] as usize] / std::f64::consts::LN_2;
            }
            s / POS as f64
        })
        .collect()
}

/// The table's bits at each place of each window (`- off / ln 2`).
pub fn table_place_bits(off: &[f64], win: &[u8]) -> Vec<f64> {
    (1..WIN).map(|p| -off[(p - 1) * 256 + win[p] as usize] / std::f64::consts::LN_2).collect()
}

/// The mean of each place over the windows (`places[i][p]`, `p = 0 .. 127` for places 1 .. 128), and KP's `G`.
pub fn by_place(places: &[Vec<f64>]) -> (Vec<f64>, f64) {
    let n = places.len() as f64;
    let mut m = vec![0.0; POS];
    for w in places {
        for p in 0..POS {
            m[p] += w[p];
        }
    }
    for x in &mut m {
        *x /= n;
    }
    let band = |a: usize, b: usize| m[a - 1..b].iter().sum::<f64>() / (b - a + 1) as f64;
    let g = band(9, 32) - band(65, 128);
    (m, g)
}

/// KP's bands `m(1..8)`, `m(9..32)`, `m(33..64)`, `m(65..128)` of the place means.
pub fn bands(m: &[f64]) -> [f64; 4] {
    let band = |a: usize, b: usize| m[a - 1..b].iter().sum::<f64>() / (b - a + 1) as f64;
    [band(1, 8), band(9, 32), band(33, 64), band(65, 128)]
}

/// The bar's read: `d_i = table_i - sum_i`; the mean, the standard error (sample deviation, `n - 1`, over
/// `sqrt n`), the ratio, and met (mean positive, ratio over 3).
pub fn bar(table: &[f64], sum: &[f64]) -> (f64, f64, f64, bool) {
    assert_eq!(table.len(), sum.len());
    assert!(table.len() >= 2);
    let n = table.len() as f64;
    let d: Vec<f64> = table.iter().zip(sum).map(|(a, b)| a - b).collect();
    let m = d.iter().sum::<f64>() / n;
    let v = d.iter().map(|x| (x - m) * (x - m)).sum::<f64>() / (n - 1.0);
    let se = v.sqrt() / n.sqrt();
    let r = m / se;
    (m, se, r, m > 0.0 && r > 3.0)
}

/// A per-window file: one number a line, 17 significant digits.
pub fn win_file(vals: &[f64]) -> String {
    vals.iter().map(|v| format!("{v:.16e}\n")).collect()
}

/// Reads a per-window file of [`win_file`]'s form.
pub fn read_win_file(s: &str) -> Result<Vec<f64>, String> {
    s.lines().enumerate().map(|(i, l)| l.trim().parse::<f64>().map_err(|e| format!("line {}: {l}: {e}", i + 1))).collect()
}

/// A KGT1 file at any `k` (`Kg::from_bytes` refuses `k` over 32; the layout is the same, `engine/kernel/reason/
/// KG_SHEET.md`): refused unless the magic is "KGT1", the header's count is the shape's and the size is the header's
/// and the numbers'.
pub fn kg_from_bytes(b: &[u8]) -> Result<Kg, String> {
    if b.len() < crate::kg::HEADER || &b[..4] != crate::kg::MAGIC {
        return Err("not a KGT1 file".into());
    }
    let h: Vec<i32> = (0..4).map(|q| i32::from_le_bytes(b[4 + 4 * q..8 + 4 * q].try_into().unwrap())).collect();
    if h.iter().any(|&x| x < 0) || h[1] < 1 {
        return Err(format!("header {h:?}"));
    }
    let form = match (h[0], h[2]) {
        (0, r) if r >= 1 => Form::Factored(r as usize),
        (1, 0) => Form::Whole,
        _ => return Err(format!("header {h:?}: form and rank")),
    };
    let sh = KShape { k: h[1] as usize, form };
    if h[3] as usize != sh.numbers() || b.len() != crate::kg::HEADER + 8 * sh.numbers() {
        return Err(format!("header {h:?}: {} numbers for {}, {} bytes", sh.numbers(), sh.tag(), b.len()));
    }
    let x = (0..sh.numbers())
        .map(|q| f64::from_le_bytes(b[crate::kg::HEADER + 8 * q..crate::kg::HEADER + 8 + 8 * q].try_into().unwrap()))
        .collect();
    Ok(Kg { shape: sh, x, frozen: false })
}

/// KR's cell's context length and budget (`examples/kr.rs`, `kr_cell`).
pub const KR_C: usize = 8;
/// The two files of KR's cell within 4,400,248 bytes.
pub const KR_BUDGET: usize = 4_400_248;

/// KR's cell, made as `examples/kr.rs` makes it: the whole of `valid` counted to 8 bytes of context, cut by cost
/// within 4,400,248 bytes (`ncost::build`), read by the cut's own reading (`nprune::Kq`).
pub fn kr_cell(valid: &crate::data::Text) -> Result<crate::ncost::KrBuilt, String> {
    let n = crate::ntable::count_mode(valid, crate::ntable::Mode::Whole, KR_C);
    crate::ncost::build(&n, KR_BUDGET)
}

/// Part (i) of the reproduction of KR's cell: KR's own reader on the table (`Kq::window_bits`, each window's mean by
/// `ntable::mean`, as `examples/kr.rs`'s `cell_of` and `Cell::win` form it) printed in KR's per-window format
/// (`win_text`: the start, a tab, the value by `{:?}`, a newline). Equal to KR's pinned file byte for byte when the
/// table is the record's.
pub fn kr_record_text(kq: &crate::nprune::Kq, text: &[u8], starts: &[usize]) -> String {
    let mut s = String::new();
    for &st in starts {
        let b = crate::ntable::mean(&kq.window_bits(text, st));
        s.push_str(&format!("{st}\t{b:?}\n"));
    }
    s
}

/// The values of a per-window file in KR's format (start, tab, value).
pub fn read_kr_text(s: &str) -> Result<(Vec<usize>, Vec<f64>), String> {
    let mut st = Vec::new();
    let mut v = Vec::new();
    for (i, l) in s.lines().enumerate() {
        let mut f = l.split('\t');
        let (a, b) = (f.next().unwrap_or(""), f.next().unwrap_or(""));
        st.push(a.parse::<usize>().map_err(|e| format!("line {}: {l}: {e}", i + 1))?);
        v.push(b.parse::<f64>().map_err(|e| format!("line {}: {l}: {e}", i + 1))?);
    }
    Ok((st, v))
}

/// The tolerance of part (ii), the context's: each window and the mean within 1e-9 of the record.
pub const REPRO_TOL: f64 = 1e-9;

/// Part (ii): `own` (the offsets' per-window bits) against `rec` (the record's): the window with the largest
/// difference, that difference, the difference of the means, and whether every window and the mean are within `tol`.
pub fn within(own: &[f64], rec: &[f64], tol: f64) -> (usize, f64, f64, bool) {
    assert_eq!(own.len(), rec.len());
    let (mut wi, mut w) = (0, 0.0f64);
    for i in 0..own.len() {
        let d = (own[i] - rec[i]).abs();
        if !(d <= w) {
            wi = i;
            w = d;
        }
    }
    let n = own.len() as f64;
    let dm = (own.iter().sum::<f64>() / n - rec.iter().sum::<f64>() / n).abs();
    (wi, w, dm, w <= tol && dm <= tol)
}

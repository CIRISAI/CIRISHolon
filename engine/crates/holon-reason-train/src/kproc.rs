//! KD: the kernel's process trained by descent on its own tables (`engine/kernel/briefs/REASON.md` part 6.3, row KD).
//!
//! **The process** is part 4.2's, in f64, one operation at a time, every sum in the order written:
//!
//! - **A sub-step** with residue `j` (`j = s mod 5` in mode 0, `j = s mod P` in mode 1): for `i = 0 .. k - 1` in order,
//!   `acc = b[j][i]`; in the byte's first sub-step `acc = acc + E[v][i]`; then for `m = 0 .. k - 1` in order
//!   `acc = acc + A[j][i][m] * c[m]`; `x[i] = acc`. In mode 0 at `j = 4` the groups turn, a copy:
//!   `c[g + i] = x[i]`, `c[2 g + i] = x[g + i]`, `c[i] = x[2 g + i]` for `i = 0 .. g - 1`; else `c = x`. Then
//!   `s = (s + 1) mod 15` in mode 0 and `mod P` in mode 1.
//! - **A byte** is `n` sub-steps, `E[v]` added in the first only.
//! - **The logits** (R6): `lg[v] = w0[v] + sum over m ascending of W[v][m] * c[m]`.
//!
//! **A window** of 129 bytes, by the arms' protocol: reset (`c = c0`, `s = 0`); step byte 0; then for `t = 1 .. 128`:
//! the logits, the cross-entropy of byte `t`, step byte `t`. The step of byte 128 moves nothing any logit reads, so
//! it is not taken. The loss is the mean over the 128 cross-entropies, in nats.
//!
//! **The reverse pass** is exact: every sub-step's state is kept on a tape, and the sub-steps are undone from the
//! last; the turn's reverse is the inverse copy (`gx[i] = gc[g + i]`, `gx[g + i] = gc[2 g + i]`, `gx[2 g + i] = gc[i]`);
//! a map used at several sub-steps gets the sum of its uses' gradients; `E[v]`'s gradient is taken at the first
//! sub-step of each byte `v` only.
//!
//! **The descent** is ORIGIN-1's recipe (`train::RECIPE`) in f64: 16 windows a step, each drawn by the trainer's
//! own sampler (`train::draw_full`) from its own stream; the gradient the mean of the 16; its whole norm clipped to
//! 1.0; the rate `train::rate` with the run's own rate and step count (warm-up 100 steps, the cosine over the run);
//! AdamW with betas 0.9 and 0.95, bias correction at `step + 1`, `1e-8` beside the root; the weight decay 0.1 acts on
//! the three tables that multiply (`E`, `A`, `W`), as ORIGIN-1 decays every weight matrix and the byte table, and not
//! on the offsets `c0`, `b`, `w0`, as it does not decay biases.
//!
//! **The start** ([`Tables::init`]): `c0`, `b` and `w0` zero; `E[v][i]` then `W[v][m]`, in that order, each
//! `0.1 * normal()` of the run's SplitMix64 stream; every `A_j = a I` with `a = 0.9^(1/n)`, so a byte multiplies the
//! chart by 0.9 whatever `n` is: the recurrence starts stable, a state forgotten by half in about 6.6 bytes. In mode 0
//! the turn is a permutation and keeps every length, so it does not move that rate.
//!
//! **The tables file** is the sheet's (`engine/kernel/reason/SHEET.md` section 2): eight i32 little-endian (`mode`,
//! `k`, `P`, `n`, `g`, `nV`, 0, 0), then f64 little-endian `c0`, `b`, `E`, `A`, `W`, `w0`, then `nV` i32. A table
//! trained by descent carries no byte-table constraint (section 5.1), so `nV = 0` and nothing follows `w0`.

use crate::rng::SplitMix64;
use crate::train::{self, Recipe, RECIPE};
use std::io::Write;
use std::path::Path;

/// The bytes of a window: one byte read first and the 128 it predicts.
pub const WIN: usize = 129;
/// The residue at which mode 0 turns its groups.
pub const TURN_AT: usize = 4;

/// The process's shape: part 4.2's `mode`, `k`, `P`, `n` and `g`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Shape {
    pub mode: u32,
    pub k: usize,
    pub p: usize,
    pub n: usize,
    pub g: usize,
}

impl Shape {
    /// R2's rule: refused (with its code's cause) unless `mode` is 0 or 1, `1 <= k <= 32`, `1 <= P <= 32`, `n` is 1, 5
    /// or 15, and in mode 0 `P = 5` and `k = 3 g`.
    pub fn new(mode: u32, k: usize, p: usize, n: usize) -> Result<Shape, String> {
        if mode > 1 {
            return Err(format!("mode {mode}: 0 or 1 (code 8)"));
        }
        if !(1..=32).contains(&k) || !(1..=32).contains(&p) || ![1, 5, 15].contains(&n) {
            return Err(format!("k {k}, P {p}, n {n}: 1 <= k, P <= 32 and n in 1, 5, 15 (code 2)"));
        }
        if mode == 0 && (p != 5 || k % 3 != 0) {
            return Err(format!("mode 0 with k {k}, P {p}: P = 5 and k = 3 g (code 2)"));
        }
        Ok(Shape { mode, k, p, n, g: if mode == 0 { k / 3 } else { 0 } })
    }
    /// The sub-steps of one turn of the residues: 15 in mode 0, `P` in mode 1.
    pub fn period(&self) -> usize {
        if self.mode == 0 {
            15
        } else {
            self.p
        }
    }
    /// The residue of sub-step `s`.
    pub fn residue(&self, s: usize) -> usize {
        if self.mode == 0 {
            s % 5
        } else {
            s % self.p
        }
    }
    /// The count of numbers held: `c0`, `b`, `E`, `A`, `W`, `w0`.
    pub fn numbers(&self) -> usize {
        let (k, p) = (self.k, self.p);
        k + p * k + 256 * k + p * k * k + 256 * k + 256
    }
    /// The multiply-adds of a byte, as part 6.3 counts them: `n k^2` for the steps and `256 k` for the read-out.
    pub fn madds(&self) -> usize {
        self.n * self.k * self.k + 256 * self.k
    }
    /// The offsets of `c0`, `b`, `E`, `A`, `W`, `w0` in the flat vector, and its length.
    pub fn offsets(&self) -> [usize; 7] {
        let (k, p) = (self.k, self.p);
        let c0 = 0;
        let b = c0 + k;
        let e = b + p * k;
        let a = e + 256 * k;
        let w = a + p * k * k;
        let w0 = w + 256 * k;
        [c0, b, e, a, w, w0, w0 + 256]
    }
    /// A name for files and logs: `m<mode>_k<k>_P<P>_n<n>`.
    pub fn tag(&self) -> String {
        format!("m{}_k{}_P{}_n{}", self.mode, self.k, self.p, self.n)
    }
}

/// The process's tables in one flat vector, in the sheet's order: `c0`, `b[j][i]`, `E[v][i]`, `A[j][i][m]`,
/// `W[v][m]`, `w0[v]`.
#[derive(Clone, Debug, PartialEq)]
pub struct Tables {
    pub shape: Shape,
    pub x: Vec<f64>,
}

/// The mode-0 turn, a copy: `c[g + i] = x[i]`, `c[2 g + i] = x[g + i]`, `c[i] = x[2 g + i]`.
pub fn turn(g: usize, x: &[f64], c: &mut [f64]) {
    for i in 0..g {
        c[g + i] = x[i];
        c[2 * g + i] = x[g + i];
        c[i] = x[2 * g + i];
    }
}

/// The turn's reverse, the inverse copy: `gx[i] = gc[g + i]`, `gx[g + i] = gc[2 g + i]`, `gx[2 g + i] = gc[i]`.
pub fn turn_back(g: usize, gc: &[f64], gx: &mut [f64]) {
    for i in 0..g {
        gx[i] = gc[g + i];
        gx[g + i] = gc[2 * g + i];
        gx[2 * g + i] = gc[i];
    }
}

impl Tables {
    /// Every table zero.
    pub fn zero(shape: Shape) -> Tables {
        Tables { shape, x: vec![0.0; shape.offsets()[6]] }
    }

    /// The start stated in the module's head.
    pub fn init(shape: Shape, rng: &mut SplitMix64) -> Tables {
        let mut t = Tables::zero(shape);
        let o = shape.offsets();
        let k = shape.k;
        for x in &mut t.x[o[2]..o[3]] {
            *x = 0.1 * rng.normal();
        }
        for x in &mut t.x[o[4]..o[5]] {
            *x = 0.1 * rng.normal();
        }
        let a = 0.9f64.powf(1.0 / shape.n as f64);
        for j in 0..shape.p {
            for i in 0..k {
                t.x[o[3] + (j * k + i) * k + i] = a;
            }
        }
        t
    }

    /// Which numbers the weight decay acts on: `E`, `A` and `W`.
    pub fn decay_mask(&self) -> Vec<bool> {
        let o = self.shape.offsets();
        (0..o[6]).map(|q| (o[2]..o[5]).contains(&q)).collect()
    }

    /// One sub-step from `c`, at sub-step `s`, the byte `v` added when given; `x` is scratch of `k`.
    pub fn substep(&self, c: &mut [f64], x: &mut [f64], s: usize, v: Option<u8>) {
        let sh = &self.shape;
        let (k, o) = (sh.k, sh.offsets());
        let j = sh.residue(s);
        let (b, a) = (&self.x[o[1] + j * k..o[1] + (j + 1) * k], &self.x[o[3] + j * k * k..o[3] + (j + 1) * k * k]);
        for i in 0..k {
            let mut acc = b[i];
            if let Some(v) = v {
                acc = acc + self.x[o[2] + v as usize * k + i];
            }
            let row = &a[i * k..(i + 1) * k];
            for m in 0..k {
                acc = acc + row[m] * c[m];
            }
            x[i] = acc;
        }
        if sh.mode == 0 && j == TURN_AT {
            turn(sh.g, x, c);
        } else {
            c.copy_from_slice(&x[..k]);
        }
    }

    /// A byte: `n` sub-steps from sub-step `*s`, `E[v]` in the first; `*s` moves on.
    pub fn step(&self, c: &mut [f64], x: &mut [f64], s: &mut usize, v: u8) {
        for q in 0..self.shape.n {
            self.substep(c, x, *s, if q == 0 { Some(v) } else { None });
            *s = (*s + 1) % self.shape.period();
        }
    }

    /// R6's logits from `c` into `lg`.
    pub fn logits(&self, c: &[f64], lg: &mut [f64]) {
        let (k, o) = (self.shape.k, self.shape.offsets());
        for v in 0..256 {
            let mut acc = self.x[o[5] + v];
            let row = &self.x[o[4] + v * k..o[4] + (v + 1) * k];
            for m in 0..k {
                acc = acc + row[m] * c[m];
            }
            lg[v] = acc;
        }
    }

    /// The window's mean nats over its 128 predictions.
    pub fn nats(&self, win: &[u8]) -> f64 {
        assert_eq!(win.len(), WIN);
        let k = self.shape.k;
        let o = self.shape.offsets();
        let mut c = self.x[o[0]..o[0] + k].to_vec();
        let mut x = vec![0.0; k];
        let mut lg = vec![0.0; 256];
        let mut s = 0usize;
        self.step(&mut c, &mut x, &mut s, win[0]);
        let mut tot = 0.0;
        for t in 1..WIN {
            self.logits(&c, &mut lg);
            tot += cross_entropy(&lg, win[t]);
            if t < WIN - 1 {
                self.step(&mut c, &mut x, &mut s, win[t]);
            }
        }
        tot / (WIN - 1) as f64
    }

    /// Adds d(the window's mean nats)/d(each number) into `grad` (the flat layout); returns the mean nats.
    pub fn loss_grad(&self, win: &[u8], grad: &mut [f64]) -> f64 {
        assert_eq!(win.len(), WIN);
        let sh = self.shape;
        let (k, n, o) = (sh.k, sh.n, sh.offsets());
        let pos = WIN - 1;
        // the tape: the chart before each sub-step of bytes 0 .. 127 and after the last, (128 n + 1) charts
        let nsub = pos * n;
        let mut tape = vec![0.0; (nsub + 1) * k];
        tape[..k].copy_from_slice(&self.x[o[0]..o[0] + k]);
        let mut x = vec![0.0; k];
        let mut c = tape[..k].to_vec();
        let mut s = 0usize;
        for t in 0..pos {
            for q in 0..n {
                self.substep(&mut c, &mut x, s, if q == 0 { Some(win[t]) } else { None });
                s = (s + 1) % sh.period();
                let r = t * n + q + 1;
                tape[r * k..(r + 1) * k].copy_from_slice(&c);
            }
        }
        // the logits at t = 1 .. 128 read the chart after byte t - 1, tape index t n
        let mut lg = vec![0.0; 256];
        let mut dl = vec![0.0; 256];
        let mut gc = vec![0.0; k];
        let mut gx = vec![0.0; k];
        let mut gn = vec![0.0; k];
        let mut ce = vec![0.0; pos + 1];
        let inv = 1.0 / pos as f64;
        for t in (1..=pos).rev() {
            let ct = &tape[t * n * k..(t * n + 1) * k];
            self.logits(ct, &mut lg);
            ce[t] = cross_entropy(&lg, win[t]);
            softmax_grad(&lg, win[t], inv, &mut dl);
            for v in 0..256 {
                let d = dl[v];
                grad[o[5] + v] += d;
                let wr = o[4] + v * k;
                for m in 0..k {
                    grad[wr + m] += d * ct[m];
                    gc[m] += d * self.x[wr + m];
                }
            }
            // undo byte t - 1's sub-steps, the last first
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
                gn.iter_mut().for_each(|z| *z = 0.0);
                let ab = o[3] + j * k * k;
                for i in 0..k {
                    let gi = gx[i];
                    let row = ab + i * k;
                    for m in 0..k {
                        grad[row + m] += gi * cp[m];
                        gn[m] += self.x[row + m] * gi;
                    }
                }
                gc.copy_from_slice(&gn);
            }
        }
        for i in 0..k {
            grad[o[0] + i] += gc[i];
        }
        // the loss summed in the forward's order, so that it is the forward's to the bit
        let mut tot = 0.0;
        for t in 1..=pos {
            tot += ce[t];
        }
        tot * inv
    }

    /// Writes the sheet's tables file.
    pub fn save(&self, path: &Path) {
        std::fs::write(path, self.to_bytes()).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
    }

    /// The tables file's bytes.
    pub fn to_bytes(&self) -> Vec<u8> {
        let sh = self.shape;
        let mut b = Vec::with_capacity(32 + 8 * self.x.len());
        for h in [sh.mode as i32, sh.k as i32, sh.p as i32, sh.n as i32, sh.g as i32, 0, 0, 0] {
            b.write_all(&h.to_le_bytes()).unwrap();
        }
        for x in &self.x {
            b.write_all(&x.to_le_bytes()).unwrap();
        }
        b
    }

    /// Reads a tables file; refused unless its header names a shape R2 takes, its size fits it and `nV` is 0.
    pub fn from_bytes(b: &[u8]) -> Result<Tables, String> {
        if b.len() < 32 {
            return Err(format!("{} bytes: shorter than the header", b.len()));
        }
        let h: Vec<i32> = (0..8).map(|q| i32::from_le_bytes(b[4 * q..4 * q + 4].try_into().unwrap())).collect();
        if h.iter().take(5).any(|&x| x < 0) {
            return Err(format!("header {h:?}: a negative count"));
        }
        let sh = Shape::new(h[0] as u32, h[1] as usize, h[2] as usize, h[3] as usize)?;
        if h[4] as usize != sh.g || h[5] != 0 || h[6] != 0 || h[7] != 0 {
            return Err(format!("header {h:?}: g is {}, nV and the last two are 0 here", sh.g));
        }
        let len = sh.offsets()[6];
        if b.len() != 32 + 8 * len {
            return Err(format!("{} bytes, {} for {}", b.len(), 32 + 8 * len, sh.tag()));
        }
        let x = (0..len).map(|q| f64::from_le_bytes(b[32 + 8 * q..40 + 8 * q].try_into().unwrap())).collect();
        Ok(Tables { shape: sh, x })
    }

    pub fn load(path: &Path) -> Tables {
        let b = std::fs::read(path).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
        Tables::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", path.display()))
    }
}

/// `-ln softmax(lg)[y]`, by the sheet's rule (section 7.8): the largest logit, the sum of `exp(lg[v] - mx)` in
/// ascending `v`, then `ln(se) - (lg[y] - mx)`.
pub fn cross_entropy(lg: &[f64], y: u8) -> f64 {
    let mut mx = lg[0];
    for &l in &lg[1..256] {
        if l > mx {
            mx = l;
        }
    }
    let mut se = 0.0;
    for &l in &lg[..256] {
        se += (l - mx).exp();
    }
    se.ln() - (lg[y as usize] - mx)
}

/// `scale * (softmax(lg) - onehot(y))` into `dl`.
pub fn softmax_grad(lg: &[f64], y: u8, scale: f64, dl: &mut [f64]) {
    let mut mx = lg[0];
    for &l in &lg[1..256] {
        if l > mx {
            mx = l;
        }
    }
    let mut se = 0.0;
    for v in 0..256 {
        dl[v] = (lg[v] - mx).exp();
        se += dl[v];
    }
    for v in 0..256 {
        dl[v] = scale * (dl[v] / se - if v == y as usize { 1.0 } else { 0.0 });
    }
}

/// AdamW's state, in f64.
pub struct Adam {
    pub m: Vec<f64>,
    pub v: Vec<f64>,
}

/// One logged line: step, the batch's mean bits a byte, the gradient's norm before the clip, seconds so far.
pub type Line = (usize, f64, f64, f64);

/// The recipe of a run: ORIGIN-1's with its rate and its length changed and nothing else.
pub fn recipe(steps: usize, lr: f64) -> Recipe {
    Recipe { steps, lr, ..RECIPE }
}

/// The descent of the module's head, from step 0 to `r.steps`; `draw` gives the next window.
pub fn train(t: &mut Tables, r: &Recipe, draw: impl FnMut() -> Vec<u8>, log: impl FnMut(Line)) {
    let mut adam = Adam::new(t);
    train_span(t, &mut adam, r, 0, r.steps, draw, log);
}

impl Adam {
    pub fn new(t: &Tables) -> Adam {
        Adam { m: vec![0.0; t.x.len()], v: vec![0.0; t.x.len()] }
    }
}

/// The descent's steps `step0 .. steps_to` of a run of `r.steps`: a run cut into spans gives the bits of the run
/// made whole, when each span starts from the tables, the moments and the window stream the last one left.
pub fn train_span(
    t: &mut Tables,
    adam: &mut Adam,
    r: &Recipe,
    step0: usize,
    steps_to: usize,
    mut draw: impl FnMut() -> Vec<u8>,
    mut log: impl FnMut(Line),
) {
    let len = t.x.len();
    let decay = t.decay_mask();
    let mut grad = vec![0.0; len];
    let t0 = std::time::Instant::now();
    for step in step0..steps_to.min(r.steps) {
        grad.iter_mut().for_each(|z| *z = 0.0);
        let mut tot = 0.0;
        for _ in 0..r.batch {
            let win = draw();
            tot += t.loss_grad(&win, &mut grad);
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
                upd += r.wd * t.x[q];
            }
            t.x[q] -= lr * upd;
        }
        if step % 25 == 0 || step == r.steps - 1 {
            log((step, tot * inv / std::f64::consts::LN_2, norm, t0.elapsed().as_secs_f64()));
        }
    }
}

/// Bits a character of the tables on the given windows: the mean over windows of each window's mean nats, over ln 2.
pub fn score(t: &Tables, wins: &[&[u8]]) -> f64 {
    let mut nats = 0.0;
    for w in wins {
        nats += t.nats(w);
    }
    nats / wins.len() as f64 / std::f64::consts::LN_2
}

/// K0's two tables (part 6.2): the count of each byte and of each pair of neighbouring bytes over a text.
pub struct Counts {
    pub one: Vec<u64>,
    pub pair: Vec<u64>,
    /// `from[u]`: the count of pairs whose first byte is `u`.
    pub from: Vec<u64>,
    pub total: u64,
}

impl Counts {
    pub fn count(text: &[u8]) -> Counts {
        let mut one = vec![0u64; 256];
        let mut pair = vec![0u64; 65_536];
        let mut from = vec![0u64; 256];
        for &b in text {
            one[b as usize] += 1;
        }
        for w in text.windows(2) {
            pair[w[0] as usize * 256 + w[1] as usize] += 1;
            from[w[0] as usize] += 1;
        }
        Counts { one, pair, from, total: text.len() as u64 }
    }
    /// The byte table's bits of `v`, each count plus one half: `log2(total + 128) - log2(one[v] + 0.5)`.
    pub fn one_bits(&self, v: u8) -> f64 {
        ((self.total as f64 + 128.0).ln() - (self.one[v as usize] as f64 + 0.5).ln()) / std::f64::consts::LN_2
    }
    /// The pair table's bits of `v` after `u`, each count plus one half: `log2(from[u] + 128) - log2(pair[u][v] + 0.5)`.
    pub fn pair_bits(&self, u: u8, v: u8) -> f64 {
        ((self.from[u as usize] as f64 + 128.0).ln() - (self.pair[u as usize * 256 + v as usize] as f64 + 0.5).ln())
            / std::f64::consts::LN_2
    }
    /// (the byte table's, the pair table's) bits a character on the windows, over the same 128 bytes a window the
    /// process predicts (bytes 1 to 128, the pair conditioned on the byte before): the mean over windows of each
    /// window's mean.
    pub fn score(&self, wins: &[&[u8]]) -> (f64, f64) {
        let (mut a, mut b) = (0.0, 0.0);
        for w in wins {
            let (wa, wb) = self.window_bits(w);
            a += wa;
            b += wb;
        }
        (a / wins.len() as f64, b / wins.len() as f64)
    }
    /// (the byte table's, the pair table's) mean bits over one window's 128 predicted bytes.
    pub fn window_bits(&self, w: &[u8]) -> (f64, f64) {
        let (mut wa, mut wb) = (0.0, 0.0);
        for t in 1..WIN {
            wa += self.one_bits(w[t]);
            wb += self.pair_bits(w[t - 1], w[t]);
        }
        (wa / (WIN - 1) as f64, wb / (WIN - 1) as f64)
    }
}

/// Part 6.3's KD read on the windows: the mean over windows of `d = pair bits - process bits` (each a window's mean
/// over its 128 bytes), its standard error (the deviation dividing by `N - 1`, over `sqrt N`), and whether the mean
/// is over three standard errors. Returns (mean d, standard error, met).
pub fn paired(pair: &[f64], process: &[f64]) -> (f64, f64, bool) {
    assert_eq!(pair.len(), process.len());
    let n = pair.len() as f64;
    let d: Vec<f64> = pair.iter().zip(process).map(|(a, b)| a - b).collect();
    let mean = d.iter().sum::<f64>() / n;
    let sd = (d.iter().map(|x| (x - mean) * (x - mean)).sum::<f64>() / (n - 1.0)).sqrt();
    let se = sd / n.sqrt();
    (mean, se, mean > 3.0 * se)
}

/// A run cut into spans: its step, its window stream, its tables and its moments, written between spans.
pub struct State {
    pub step: usize,
    pub rng: u64,
    pub tables: Tables,
    pub adam: Adam,
}

impl State {
    /// "KDS1", the step and the stream (u64 each), the tables file's length (u64) and bytes, then the moments `m` and
    /// `v` as f64, little-endian.
    pub fn to_bytes(&self) -> Vec<u8> {
        let tb = self.tables.to_bytes();
        let mut b = b"KDS1".to_vec();
        b.extend_from_slice(&(self.step as u64).to_le_bytes());
        b.extend_from_slice(&self.rng.to_le_bytes());
        b.extend_from_slice(&(tb.len() as u64).to_le_bytes());
        b.extend_from_slice(&tb);
        for x in self.adam.m.iter().chain(self.adam.v.iter()) {
            b.extend_from_slice(&x.to_le_bytes());
        }
        b
    }
    pub fn from_bytes(b: &[u8]) -> Result<State, String> {
        if b.len() < 28 || &b[..4] != b"KDS1" {
            return Err("not a KDS1 state".into());
        }
        let u = |o: usize| u64::from_le_bytes(b[o..o + 8].try_into().unwrap());
        let (step, rng, tl) = (u(4) as usize, u(12), u(20) as usize);
        let tables = Tables::from_bytes(b.get(28..28 + tl).ok_or("short")?)?;
        let len = tables.x.len();
        if b.len() != 28 + tl + 16 * len {
            return Err(format!("{} bytes, {} for the state", b.len(), 28 + tl + 16 * len));
        }
        let f = |q: usize| f64::from_le_bytes(b[28 + tl + 8 * q..36 + tl + 8 * q].try_into().unwrap());
        let adam = Adam { m: (0..len).map(f).collect(), v: (len..2 * len).map(f).collect() };
        Ok(State { step, rng, tables, adam })
    }
}
